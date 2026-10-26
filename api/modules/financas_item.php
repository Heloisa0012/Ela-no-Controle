<?php
/**
 * Ela no Controle - FinanÃ§as Item Module
 * GET /financas/{id} - Get single transaction
 * PUT /financas/{id} - Update transaction
 * DELETE /financas/{id} - Delete transaction (soft delete)
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class FinancasItemHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        $userId = $this->getCurrentUserId();
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        // Check ownership
        if (!$this->checkOwnership('financas_caixa_transicao', $id, $userId)) {
            Response::notFound('LanÃ§amento nÃ£o encontrado');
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
        
        $stmt = $pdo->prepare("SELECT * FROM financas_caixa_transicao WHERE id = ? AND deleted_at IS NULL");
        $stmt->execute([$id]);
        $item = $stmt->fetch();
        
        if (!$item) {
            Response::notFound('LanÃ§amento nÃ£o encontrado');
        }
        
        $item['tags'] = $item['tags'] ? json_decode($item['tags'], true) : [];
        $item['valor'] = (float)$item['valor'];
        
        Response::success($item, 'LanÃ§amento recuperado');
    }
    
    private function update(int $id, int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $allowedFields = [
            'tipo' => fn($v) => Validator::enum($v, ['entrada', 'saida']),
            'categoria' => fn($v) => Validator::sanitize($v, 50),
            'subcategoria' => fn($v) => Validator::sanitize($v, 80),
            'descricao' => fn($v) => Validator::sanitize($v, 255),
            'valor' => fn($v) => Validator::currency($v),
            'data_lancamento' => fn($v) => Validator::date($v),
            'data_vencimento' => fn($v) => Validator::date($v),
            'pago' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'recorrente' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'frequencia_recorrencia' => fn($v) => Validator::enum($v, ['diaria','semanal','quinzenal','mensal','anual']),
            'comprovante_base64' => fn($v) => $v, // Already base64
            'tags' => fn($v) => is_array($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : null,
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
        
        $params[] = $id;
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "UPDATE financas_caixa_transicao SET " . implode(', ', $updates) . ", updated_at = NOW() WHERE id = ?"
            );
            $stmt->execute($params);
            
            $this->logActivity($userId, 'update_financa', 'financas', "Atualizou lanÃ§amento #$id", ['id' => $id, 'changes' => array_keys($input)]);
            
            $this->get($id);
            
        } catch (Throwable $e) {
            error_log("Financas update error: " . $e->getMessage());
            Response::error('Erro ao atualizar lanÃ§amento', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
    
    private function delete(int $id, int $userId): void
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("UPDATE financas_caixa_transicao SET deleted_at = NOW() WHERE id = ?");
            $stmt->execute([$id]);
            
            $this->logActivity($userId, 'delete_financa', 'financas', "Removeu lanÃ§amento #$id", ['id' => $id]);
            
            Response::success(null, 'LanÃ§amento removido com sucesso');
            
        } catch (Throwable $e) {
            error_log("Financas delete error: " . $e->getMessage());
            Response::error('Erro ao remover lanÃ§amento', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new FinancasItemHandler();
$handler->handle();
