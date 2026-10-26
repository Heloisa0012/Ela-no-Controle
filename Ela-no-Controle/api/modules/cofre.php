<?php
/**
 * Ela no Controle - Cofre de Documentos Module
 * GET /cofre - List documents
 * POST /cofre - Upload document (Base64)
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class CofreHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $method = $_SERVER['REQUEST_METHOD'];
        $userId = $this->getCurrentUserId();
        
        if ($method === 'GET') {
            $this->list($userId);
        } elseif ($method === 'POST') {
            $this->create($userId);
        } else {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
    }
    
    private function list(int $userId): void
    {
        $tipo = $_GET['tipo'] ?? '';
        
        $pdo = Database::getInstance();
        
        $where = ["usuario_id = ?", "deleted_at IS NULL"];
        $params = [$userId];
        
        if ($tipo && in_array($tipo, Constants::DOCUMENT_TYPES, true)) {
            $where[] = "tipo_documento = ?";
            $params[] = $tipo;
        }
        
        $whereClause = implode(' AND ', $where);
        
        // Don't return the base64 content in list view for performance
        $stmt = $pdo->prepare(
            "SELECT id, usuario_id, tipo_documento, nome_arquivo, mime_type, tamanho_bytes, 
                    hash_integridade, criptografado, tags, observacoes, data_validade, created_at, updated_at
             FROM cofre_documentos WHERE $whereClause ORDER BY created_at DESC"
        );
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        // Parse JSON fields
        foreach ($items as &$item) {
            $item['tags'] = $item['tags'] ? json_decode($item['tags'], true) : [];
            $item['tamanho_bytes'] = (int)$item['tamanho_bytes'];
            $item['tamanho_formatado'] = $this->formatBytes($item['tamanho_bytes']);
        }
        
        Response::success($items, 'Documentos recuperados');
    }
    
    private function create(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $tipoDocumento = Validator::enum($input['tipo_documento'] ?? '', Constants::DOCUMENT_TYPES);
        $nomeArquivo = Validator::sanitize($input['nome_arquivo'] ?? '', 255);
        $mimeType = Validator::sanitize($input['mime_type'] ?? '', 100);
        $conteudoBase64 = $input['conteudo_base64'] ?? '';
        $tags = $input['tags'] ?? [];
        $observacoes = Validator::sanitize($input['observacoes'] ?? '', 1000);
        $dataValidade = Validator::date($input['data_validade'] ?? '');
        
        $errors = [];
        if (!$tipoDocumento) $errors['tipo_documento'] = 'Tipo de documento obrigatÃ³rio';
        if (!$nomeArquivo) $errors['nome_arquivo'] = 'Nome do arquivo obrigatÃ³rio';
        if (!$mimeType) $errors['mime_type'] = 'Tipo MIME obrigatÃ³rio';
        if (!$conteudoBase64) $errors['conteudo_base64'] = 'ConteÃºdo do arquivo obrigatÃ³rio';
        
        // Validate Base64
        $decoded = base64_decode($conteudoBase64, true);
        if ($decoded === false) {
            $errors['conteudo_base64'] = 'Base64 invÃ¡lido';
        } else {
            $tamanhoBytes = strlen($decoded);
            if ($tamanhoBytes > Constants::MAX_FILE_SIZE) {
                $errors['conteudo_base64'] = 'Arquivo excede tamanho mÃ¡ximo de ' . (Constants::MAX_FILE_SIZE / 1024 / 1024) . 'MB';
            }
            
            // Validate MIME matches content (basic check)
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $detectedMime = finfo_buffer($finfo, $decoded);
            finfo_close($finfo);
            
            $allowedMimes = [
                'image/jpeg', 'image/png', 'image/webp',
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            ];
            
            if (!in_array($detectedMime, $allowedMimes, true)) {
                $errors['mime_type'] = 'Tipo de arquivo nÃ£o permitido: ' . $detectedMime;
            }
        }
        
        if (!empty($errors)) {
            Response::validationError($errors);
        }
        
        // Generate integrity hash
        $hashIntegridade = Security::hashData($decoded);
        
        // Encrypt content (in production, use proper key management)
        $encryptionKey = Security::deriveKey('ELA_NO_CONTROLE_DOC_KEY_2026_' . $userId);
        $key = Security::extractKey($encryptionKey);
        $conteudoCriptografado = Security::encrypt($conteudoBase64, $key);
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "INSERT INTO cofre_documentos 
                 (usuario_id, tipo_documento, nome_arquivo, mime_type, tamanho_bytes, conteudo_base64, hash_integridade, criptografado, tags, observacoes, data_validade)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)"
            );
            
            $stmt->execute([
                $userId,
                $tipoDocumento,
                $nomeArquivo,
                $mimeType,
                $tamanhoBytes,
                $conteudoCriptografado,
                $hashIntegridade,
                json_encode($tags, JSON_UNESCAPED_UNICODE),
                $observacoes ?: null,
                $dataValidade ?: null,
            ]);
            
            $id = $pdo->lastInsertId();
            
            $this->logActivity($userId, 'create_documento', 'cofre', "Upload: $nomeArquivo ($tipoDocumento)", [
                'id' => $id,
                'tipo' => $tipoDocumento,
                'tamanho' => $tamanhoBytes,
                'hash' => $hashIntegridade,
            ]);
            
            Response::success(['id' => $id], 'Documento salvo com seguranÃ§a', Constants::HTTP_CREATED);
            
        } catch (Throwable $e) {
            error_log("Cofre create error: " . $e->getMessage());
            Response::error('Erro ao salvar documento', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
    
    private function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $i = 0;
        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }
        return round($bytes, 2) . ' ' . $units[$i];
    }
}

$handler = new CofreHandler();
$handler->handle();
