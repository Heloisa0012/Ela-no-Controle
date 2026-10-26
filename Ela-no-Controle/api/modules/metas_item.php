<?php
/**
 * Ela no Controle - Metas Item Module
 * GET /metas/{id} - Get single goal
 * PUT /metas/{id} - Update goal
 * DELETE /metas/{id} - Delete goal (soft delete)
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class MetasItemHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        $userId = $this->getCurrentUserId();
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        if (!$this->checkOwnership('metas_financeiras', $id, $userId)) {
            Response::notFound('Meta nÃ£o encontrada');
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
        
        $stmt = $pdo->prepare(
            "SELECT *, 
                    ROUND((valor_atual / valor_objetivo) * 100, 1) as percentual_progresso,
                    DATEDIFF(data_fim, CURDATE()) as dias_restantes,
                    CASE 
                        WHEN concluida = 1 THEN 'concluida'
                        WHEN valor_atual >= valor_objetivo THEN 'atingida'
                        WHEN DATEDIFF(data_fim, CURDATE()) < 0 THEN 'vencida'
                        WHEN DATEDIFF(data_fim, CURDATE()) <= 7 THEN 'urgente'
                        WHEN DATEDIFF(data_fim, CURDATE()) <= 30 THEN 'atencao'
                        ELSE 'no_prazo'
                    END as status_meta
             FROM metas_financeiras 
             WHERE id = ? AND deleted_at IS NULL"
        );
        $stmt->execute([$id]);
        $item = $stmt->fetch();
        
        if (!$item) {
            Response::notFound('Meta nÃ£o encontrada');
        }
        
        $item['valor_objetivo'] = (float)$item['valor_objetivo'];
        $item['valor_atual'] = (float)$item['valor_atual'];
        $item['percentual_progresso'] = (float)$item['percentual_progresso'];
        $item['dias_restantes'] = (int)$item['dias_restantes'];
        
        Response::success($item, 'Meta recuperada');
    }
    
    private function update(int $id, int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $allowedFields = [
            'titulo' => fn($v) => Validator::sanitize($v, 120),
            'descricao' => fn($v) => Validator::sanitize($v, 500),
            'valor_objetivo' => fn($v) => Validator::currency($v),
            'valor_atual' => fn($v) => Validator::currency($v),
            'data_inicio' => fn($v) => Validator::date($v),
            'data_fim' => fn($v) => Validator::date($v),
            'categoria' => fn($v) => Validator::enum($v, Constants::GOAL_CATEGORIES),
            'icone' => fn($v) => Validator::sanitize($v, 50),
            'cor' => fn($v) => Validator::sanitize($v, 7),
            'recompensa' => fn($v) => Validator::sanitize($v, 255),
            'concluida' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
        ];
        
        $updates = [];
        $params = [];
        $oldValues = [];
        
        // Get current values for logging
        $pdo = Database::getInstance();
        $stmt = $pdo->prepare("SELECT * FROM metas_financeiras WHERE id = ?");
        $stmt->execute([$id]);
        $current = $stmt->fetch();
        
        foreach ($allowedFields as $field => $validator) {
            if (array_key_exists($field, $input)) {
                $value = $validator($input[$field]);
                if ($value !== null) {
                    $updates[] = "`$field` = ?";
                    $params[] = $value;
                    $oldValues[$field] = $current[$field] ?? null;
                }
            }
        }
        
        // Validate valor_atual <= valor_objetivo
        $newValorObjetivo = $params[array_search('`valor_objetivo` = ?', $updates)] ?? $current['valor_objetivo'];
        $newValorAtual = $params[array_search('`valor_atual` = ?', $updates)] ?? $current['valor_atual'];
        
        if ($newValorAtual > $newValorObjetivo) {
            Response::validationError(['valor_atual' => 'Valor atual nÃ£o pode exceder o objetivo']);
        }
        
        // Auto-complete if valor_atual >= valor_objetivo
        if ($newValorAtual >= $newValorObjetivo && !$current['concluida']) {
            $updates[] = "`concluida` = 1";
            $updates[] = "`data_conclusao` = NOW()";
        }
        
        if (empty($updates)) {
            Response::validationError(['_general' => 'Nenhum campo vÃ¡lido para atualizaÃ§Ã£o']);
        }
        
        $params[] = $id;
        
        try {
            $stmt = $pdo->prepare(
                "UPDATE metas_financeiras SET " . implode(', ', $updates) . ", updated_at = NOW() WHERE id = ?"
            );
            $stmt->execute($params);
            
            $changes = array_keys($input);
            $this->logActivity($userId, 'update_meta', 'metas', "Atualizou meta #$id", [
                'id' => $id,
                'changes' => $changes,
                'old_values' => $oldValues,
            ]);
            
            // Check if completed
            if (in_array('concluida', $changes) && ($input['concluida'] ?? false)) {
                $this->logActivity($userId, 'concluir_meta', 'metas', "Concluiu meta #$id", ['id' => $id]);
            }
            
            $this->get($id);
            
        } catch (Throwable $e) {
            error_log("Metas update error: " . $e->getMessage());
            Response::error('Erro ao atualizar meta', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
    
    private function delete(int $id, int $userId): void
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("UPDATE metas_financeiras SET deleted_at = NOW() WHERE id = ?");
            $stmt->execute([$id]);
            
            $this->logActivity($userId, 'delete_meta', 'metas', "Removeu meta #$id", ['id' => $id]);
            
            Response::success(null, 'Meta removida com sucesso');
            
        } catch (Throwable $e) {
            error_log("Metas delete error: " . $e->getMessage());
            Response::error('Erro ao remover meta', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new MetasItemHandler();
$handler->handle();
