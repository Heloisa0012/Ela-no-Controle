<?php
/**
 * Ela no Controle - Cofre Item Module
 * GET /cofre/{id} - Get document metadata (without content)
 * DELETE /cofre/{id} - Delete document (soft delete)
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class CofreItemHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        $userId = $this->getCurrentUserId();
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        if (!$this->checkOwnership('cofre_documentos', $id, $userId)) {
            Response::notFound('Documento nÃ£o encontrado');
        }
        
        $method = $_SERVER['REQUEST_METHOD'];
        
        if ($method === 'GET') {
            $this->get($id);
        } elseif ($method === 'DELETE') {
            $this->delete($id, $userId);
        } else {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
    }
    
    private function get(int $id): void
    {
        $pdo = Database::getInstance();
        
        // Return metadata only (not the base64 content)
        $stmt = $pdo->prepare(
            "SELECT id, usuario_id, tipo_documento, nome_arquivo, mime_type, tamanho_bytes, 
                    hash_integridade, criptografado, tags, observacoes, data_validade, created_at, updated_at
             FROM cofre_documentos WHERE id = ? AND deleted_at IS NULL"
        );
        $stmt->execute([$id]);
        $item = $stmt->fetch();
        
        if (!$item) {
            Response::notFound('Documento nÃ£o encontrado');
        }
        
        $item['tags'] = $item['tags'] ? json_decode($item['tags'], true) : [];
        $item['tamanho_bytes'] = (int)$item['tamanho_bytes'];
        $item['tamanho_formatado'] = $this->formatBytes($item['tamanho_bytes']);
        
        Response::success($item, 'Metadados do documento recuperados');
    }
    
    private function delete(int $id, int $userId): void
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("UPDATE cofre_documentos SET deleted_at = NOW() WHERE id = ?");
            $stmt->execute([$id]);
            
            $this->logActivity($userId, 'delete_documento', 'cofre', "Removeu documento #$id", ['id' => $id]);
            
            Response::success(null, 'Documento removido com sucesso');
            
        } catch (Throwable $e) {
            error_log("Cofre delete error: " . $e->getMessage());
            Response::error('Erro ao remover documento', Constants::ERROR_CODES['SERVER_ERROR']);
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

$handler = new CofreItemHandler();
$handler->handle();
