<?php
/**
 * Ela no Controle - LogÃ­stica de Transporte Module
 * GET /logistica - List transport benefits
 * POST /logistica - Create transport benefit request
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class LogisticaHandler {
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
        $status = $_GET['status'] ?? '';
        
        $pdo = Database::getInstance();
        
        $where = ["usuario_id = ?", "deleted_at IS NULL"];
        $params = [$userId];
        
        if ($status && in_array($status, ['ativo','vencido','bloqueado','solicitado','negado'], true)) {
            $where[] = "status = ?";
            $params[] = $status;
        }
        
        $whereClause = implode(' AND ', $where);
        
        $stmt = $pdo->prepare(
            "SELECT * FROM logistica_transporte WHERE $whereClause ORDER BY data_solicitacao DESC"
        );
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        // Parse JSON fields
        foreach ($items as &$item) {
            $item['documentos_comprovantes'] = $item['documentos_comprovantes'] ? json_decode($item['documentos_comprovantes'], true) : [];
        }
        
        Response::success($items, 'BenefÃ­cios de transporte recuperados');
    }
    
    private function create(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $tipoBeneficio = Validator::enum($input['tipo_beneficio'] ?? '', Constants::TRANSPORT_BENEFITS);
        $numeroCartao = Validator::sanitize($input['numero_cartao'] ?? '', 50);
        $validade = Validator::date($input['validade'] ?? '');
        $orgaoEmissor = Validator::sanitize($input['orgao_emissor'] ?? '', 150);
        $documentos = $input['documentos_comprovantes'] ?? [];
        $observacoes = Validator::sanitize($input['observacoes'] ?? '', 1000);
        
        $errors = [];
        if (!$tipoBeneficio) $errors['tipo_beneficio'] = 'Tipo de benefÃ­cio obrigatÃ³rio';
        if ($validade && !Validator::date($validade)) $errors['validade'] = 'Data de validade invÃ¡lida';
        
        if (!empty($errors)) {
            Response::validationError($errors);
        }
        
        // Validate document Base64s
        $docBase64s = [];
        foreach ($documentos as $doc) {
            if (isset($doc['base64'])) {
                $decoded = base64_decode($doc['base64'], true);
                if ($decoded === false || strlen($decoded) > Constants::MAX_FILE_SIZE) {
                    Response::validationError(['documentos_comprovantes' => 'Arquivo invÃ¡lido ou muito grande']);
                }
                $docBase64s[] = [
                    'nome' => Validator::sanitize($doc['nome'] ?? 'documento', 100),
                    'mime_type' => Validator::sanitize($doc['mime_type'] ?? 'application/pdf', 100),
                    'base64' => $doc['base64'],
                ];
            }
        }
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "INSERT INTO logistica_transporte 
                 (usuario_id, tipo_beneficio, numero_cartao, validade, status, orgao_emissor, documentos_comprovantes, observacoes, data_solicitacao)
                 VALUES (?, ?, ?, ?, 'solicitado', ?, ?, ?, CURDATE())"
            );
            
            $stmt->execute([
                $userId,
                $tipoBeneficio,
                $numeroCartao ?: null,
                $validade ?: null,
                $orgaoEmissor ?: null,
                json_encode($docBase64s, JSON_UNESCAPED_UNICODE),
                $observacoes ?: null,
            ]);
            
            $id = $pdo->lastInsertId();
            
            $this->logActivity($userId, 'create_logistica', 'logistica', "Solicitou benefÃ­cio: $tipoBeneficio", [
                'id' => $id,
                'tipo' => $tipoBeneficio,
            ]);
            
            Response::success(['id' => $id], 'SolicitaÃ§Ã£o enviada com sucesso', Constants::HTTP_CREATED);
            
        } catch (Throwable $e) {
            error_log("Logistica create error: " . $e->getMessage());
            Response::error('Erro ao criar solicitaÃ§Ã£o', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new LogisticaHandler();
$handler->handle();
