<?php
/**
 * Ela no Controle - Funil SociodemogrÃ¡fico Module
 * GET /funil - Get onboarding data
 * POST /funil - Create onboarding data
 * PUT /funil - Update onboarding data
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class FunilHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        $method = $_SERVER['REQUEST_METHOD'];
        $userId = $this->getCurrentUserId();
        
        if ($method === 'GET') {
            $this->get($userId);
        } elseif ($method === 'POST') {
            $this->create($userId);
        } elseif ($method === 'PUT') {
            $this->update($userId);
        } else {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
    }
    
    private function get(int $userId): void
    {
        $pdo = Database::getInstance();
        
        $stmt = $pdo->prepare("SELECT * FROM funil_sociodemografico WHERE usuario_id = ?");
        $stmt->execute([$userId]);
        $funil = $stmt->fetch();
        
        if (!$funil) {
            // Return empty structure
            $funil = [
                'usuario_id' => $userId,
                'etapa_atual' => 1,
                'concluido' => 0,
            ];
        }
        
        Response::success($funil, 'Dados do funil recuperados');
    }
    
    private function create(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $this->saveFunil($userId, $input, false);
    }
    
    private function update(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $this->saveFunil($userId, $input, true);
    }
    
    private function saveFunil(int $userId, array $input, bool $isUpdate): void
    {
        $allowedFields = [
            'raca_cor' => fn($v) => Validator::enum($v, ['branca','preta','parda','amarela','indigena','prefiro_nao_dizer']),
            'escolaridade' => fn($v) => Validator::enum($v, ['sem_instrucao','fundamental_incompleto','fundamental_completo','medio_incompleto','medio_completo','superior_incompleto','superior_completo','pos_graduacao']),
            'ocupacao' => fn($v) => Validator::sanitize($v, 120),
            'renda_familiar' => fn($v) => Validator::currency($v),
            'composicao_familiar' => fn($v) => Validator::enum($v, ['sozinha','com_parceiro','com_filhos','com_pais','outros']),
            'quantidade_filhos' => fn($v) => Validator::positiveInt($v, 20),
            'possui_deficiencia' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'tipo_deficiencia' => fn($v) => Validator::sanitize($v, 100),
            'recebe_beneficio' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'tipo_beneficio' => fn($v) => Validator::sanitize($v, 100),
            'moradia' => fn($v) => Validator::enum($v, ['propria','alugada','cedida','ocupacao','situacao_rua']),
            'acesso_internet' => fn($v) => Validator::enum($v, ['wifi_casa','dados_moveis','lan_house','inexistente']),
            'conhece_direitos' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'ja_sofreu_violencia' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'tipo_violencia' => fn($v) => $this->validateViolenciaTypes($v),
            'possui_medida_protetiva' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
            'etapa_atual' => fn($v) => Validator::positiveInt($v, 5),
            'concluido' => fn($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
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
            Response::validationError(['_general' => 'Nenhum campo vÃ¡lido']);
        }
        
        $params[] = $userId;
        
        $pdo = Database::getInstance();
        
        try {
            if ($isUpdate) {
                $stmt = $pdo->prepare(
                    "UPDATE funil_sociodemografico SET " . implode(', ', $updates) . ", updated_at = NOW() WHERE usuario_id = ?"
                );
            } else {
                // Check if exists
                $stmt = $pdo->prepare("SELECT 1 FROM funil_sociodemografico WHERE usuario_id = ?");
                $stmt->execute([$userId]);
                if ($stmt->fetch()) {
                    Response::conflict('Funil jÃ¡ existe. Use PUT para atualizar.');
                }
                
                $fields = array_map(fn($f) => "`$f`", array_keys(array_intersect_key($allowedFields, $input)));
                $placeholders = implode(', ', array_fill(0, count($fields), '?'));
                
                $stmt = $pdo->prepare(
                    "INSERT INTO funil_sociodemografico (usuario_id, " . implode(', ', $fields) . ") VALUES (?, " . $placeholders . ")"
                );
                // Reorder params: userId first, then field values
                $params = array_merge([$userId], array_slice($params, 0));
            }
            
            $stmt->execute($params);
            
            $this->logActivity($userId, $isUpdate ? 'update_funil' : 'create_funil', 'funil', 'Dados sociodemogrÃ¡ficos ' . ($isUpdate ? 'atualizados' : 'criados'), $input);
            
            $this->get($userId);
            
        } catch (Throwable $e) {
            error_log("Funil save error: " . $e->getMessage());
            Response::error('Erro ao salvar dados', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
    
    private function validateViolenciaTypes(mixed $value): ?string
    {
        if (!is_array($value)) return null;
        
        $allowed = ['fisica', 'psicologica', 'sexual', 'patrimonial', 'moral'];
        $filtered = array_filter($value, fn($v) => in_array($v, $allowed, true));
        
        return empty($filtered) ? null : implode(',', $filtered);
    }
}

$handler = new FunilHandler();
$handler->handle();
