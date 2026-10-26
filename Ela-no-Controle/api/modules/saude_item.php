<?php
/**
 * Ela no Controle - SaÃºde Item Module
 * GET /saude/{id} - Get single record
 * PUT /saude/{id} - Update record
 * DELETE /saude/{id} - Delete record (soft delete)
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class SaudeItemHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        $userId = $this->getCurrentUserId();
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        if (!$this->checkOwnership('saude_intima', $id, $userId)) {
            Response::notFound('Registro nÃ£o encontrado');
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
        
        $stmt = $pdo->prepare("SELECT * FROM saude_intima WHERE id = ? AND deleted_at IS NULL");
        $stmt->execute([$id]);
        $item = $stmt->fetch();
        
        if (!$item) {
            Response::notFound('Registro nÃ£o encontrado');
        }
        
        $item['sintomas'] = $item['sintomas'] ? json_decode($item['sintomas'], true) : [];
        
        Response::success($item, 'Registro recuperado');
    }
    
    private function update(int $id, int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $allowedFields = [
            'tipo_registro' => fn($v) => Validator::enum($v, Constants::HEALTH_RECORD_TYPES),
            'data_inicio' => fn($v) => Validator::date($v),
            'data_fim' => fn($v) => Validator::date($v),
            'duracao_ciclo' => fn($v) => Validator::positiveInt($v, 60),
            'duracao_menstruacao' => fn($v) => Validator::positiveInt($v, 15),
            'fluxo' => fn($v) => Validator::enum($v, ['leve', 'moderado', 'intenso', 'muito_intenso']),
            'sintomas' => fn($v) => is_array($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : null,
            'humor' => fn($v) => Validator::enum($v, ['muito_ruim', 'ruim', 'neutro', 'bom', 'muito_bom']),
            'temperatura_basal' => fn($v) => $v !== '' ? (float)$v : null,
            'observacoes' => fn($v) => Validator::sanitize($v, 1000),
            'lembrete_ativo' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'data_lembrete' => fn($v) => Validator::date($v, 'Y-m-d H:i:s'),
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
                "UPDATE saude_intima SET " . implode(', ', $updates) . ", updated_at = NOW() WHERE id = ?"
            );
            $stmt->execute($params);
            
            $this->logActivity($userId, 'update_saude', 'saude', "Atualizou registro de saÃºde #$id", ['id' => $id]);
            
            $this->get($id);
            
        } catch (Throwable $e) {
            error_log("Saude update error: " . $e->getMessage());
            Response::error('Erro ao atualizar registro', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
    
    private function delete(int $id, int $userId): void
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("UPDATE saude_intima SET deleted_at = NOW() WHERE id = ?");
            $stmt->execute([$id]);
            
            $this->logActivity($userId, 'delete_saude', 'saude', "Removeu registro de saÃºde #$id", ['id' => $id]);
            
            Response::success(null, 'Registro removido com sucesso');
            
        } catch (Throwable $e) {
            error_log("Saude delete error: " . $e->getMessage());
            Response::error('Erro ao remover registro', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new SaudeItemHandler();
$handler->handle();
