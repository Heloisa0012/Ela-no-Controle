<?php
/**
 * Ela no Controle - LogÃ­stica Item Module
 * GET /logistica/{id} - Get single benefit
 * PUT /logistica/{id} - Update benefit
 * DELETE /logistica/{id} - Delete benefit (soft delete)
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class LogisticaItemHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        $userId = $this->getCurrentUserId();
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        if (!$this->checkOwnership('logistica_transporte', $id, $userId)) {
            Response::notFound('BenefÃ­cio nÃ£o encontrado');
        }
        
        $method = $_SERVER['REQUEST_METHOD'];
        
        if ($method === 'GET') {
            $this->get($id);
        } elseif ($method === 'PUT') {
            $this->update($id, $userId);
        } elseif ($method === 'DELETE') {
            $this->delete($id, $userId);
        } else {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
    }
    
    private function get(int $id): void
    {
        $pdo = Database::getInstance();
        
        $stmt = $pdo->prepare("SELECT * FROM logistica_transporte WHERE id = ? AND deleted_at IS NULL");
        $stmt->execute([$id]);
        $item = $stmt->fetch();
        
        if (!$item) {
            Response::notFound('BenefÃ­cio nÃ£o encontrado');
        }
        
        $item['documentos_comprovantes'] = $item['documentos_comprovantes'] ? json_decode($item['documentos_comprovantes'], true) : [];
        
        Response::success($item, 'BenefÃ­cio recuperado');
    }
    
    private function update(int $id, int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $allowedFields = [
            'tipo_beneficio' => fn($v) => Validator::enum($v, Constants::TRANSPORT_BENEFITS),
            'numero_cartao' => fn($v) => Validator::sanitize($v, 50),
            'validade' => fn($v) => Validator::date($v),
            'status' => fn($v) => Validator::enum($v, ['ativo','vencido','bloqueado','solicitado','negado']),
            'orgao_emissor' => fn($v) => Validator::sanitize($v, 150),
            'documentos_comprovantes' => fn($v) => is_array($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : null,
            'observacoes' => fn($v) => Validator::sanitize($v, 1000),
        ];
        
        $updates = [];
        $params = [];
        
        foreach ($allowedFields as $field => $validator) {
            if (array_key_exists($field, $input)) {
                $value = $validator($input[$field]);
                if ($value !== null) {
                    $updates[] = "`$field` = ?";
                    $params[] = $value;
                }
            }
        }
        
        if (empty($updates)) {
            Response::validationError(['_general' => 'Nenhum campo vÃ¡lido para atualizaÃ§Ã£o']);
        }
        
        // If status changed to ativo, set data_aprovacao
        if (isset($input['status']) && $input['status'] === 'ativo') {
            $updates[] = "`data_aprovacao` = CURDATE()";
        }
        
        $params[] = $id;
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "UPDATE logistica_transporte SET " . implode(', ', $updates) . ", updated_at = NOW() WHERE id = ?"
            );
            $stmt->execute($params);
            
            $this->logActivity($userId, 'update_logistica', 'logistica', "Atualizou benefÃ­cio #$id", ['id' => $id]);
            
            $this->get($id);
            
        } catch (Throwable $e) {
            error_log("Logistica update error: " . $e->getMessage());
            Response::error('Erro ao atualizar benefÃ­cio', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
    
    private function delete(int $id, int $userId): void
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("UPDATE logistica_transporte SET deleted_at = NOW() WHERE id = ?");
            $stmt->execute([$id]);
            
            $this->logActivity($userId, 'delete_logistica', 'logistica', "Removeu benefÃ­cio #$id", ['id' => $id]);
            
            Response::success(null, 'BenefÃ­cio removido com sucesso');
            
        } catch (Throwable $e) {
            error_log("Logistica delete error: " . $e->getMessage());
            Response::error('Erro ao remover benefÃ­cio', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new LogisticaItemHandler();
$handler->handle();
