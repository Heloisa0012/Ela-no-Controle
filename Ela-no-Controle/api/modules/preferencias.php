<?php
/**
 * Ela no Controle - PreferÃªncias Module
 * GET /preferencias - Get user preferences
 * PUT /preferencias - Update user preferences
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class PreferenciasHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $method = $_SERVER['REQUEST_METHOD'];
        $userId = $this->getCurrentUserId();
        
        if ($method === 'GET') {
            $this->get($userId);
        } elseif ($method === 'PUT') {
            $this->update($userId);
        } else {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
    }
    
    private function get(int $userId): void
    {
        $preferences = $this->getUserPreferences($userId);
        Response::success($preferences, 'PreferÃªncias recuperadas');
    }
    
    private function update(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $allowedFields = [
            'idioma' => fn($v) => Validator::enum($v, Constants::SUPPORTED_LANGUAGES),
            'tema' => fn($v) => Validator::enum($v, Constants::THEMES),
            'modo_camuflagem' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'tema_camufado' => fn($v) => Validator::enum($v, Constants::DECOY_MODES),
            'fonte_tamanho' => fn($v) => Validator::enum($v, Constants::FONT_SIZES),
            'alto_contraste' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'reduzir_movimento' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'leitor_tela_ativo' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'notificacoes_push' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'notificacoes_email' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'notificacoes_sms' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'auto_logout_minutos' => fn($v) => Validator::positiveInt($v, 60),
            'redirecionar_fuga_para' => fn($v) => Validator::sanitize($v, 255),
            'biometria_ativa' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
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
        
        $params[] = $userId;
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "UPDATE preferencias_usuario SET " . implode(', ', $updates) . ", updated_at = NOW() WHERE usuario_id = ?"
            );
            $stmt->execute($params);
            
            $this->logActivity($userId, 'update_preferences', 'preferencias', 'PreferÃªncias atualizadas', $input);
            
            $preferences = $this->getUserPreferences($userId);
            Response::success($preferences, 'PreferÃªncias atualizadas com sucesso');
            
        } catch (Throwable $e) {
            error_log("Preferences update error: " . $e->getMessage());
            Response::error('Erro ao atualizar preferÃªncias', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new PreferenciasHandler();
$handler->handle();
