<?php
/**
 * Ela no Controle - SaÃºde Ãntima Module
 * GET /saude - List health records
 * POST /saude - Create health record
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class SaudeHandler {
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
        $dataInicio = $_GET['data_inicio'] ?? '';
        $dataFim = $_GET['data_fim'] ?? '';
        $limit = min(100, max(1, (int)($_GET['limit'] ?? 50)));
        
        $pdo = Database::getInstance();
        
        $where = ["usuario_id = ?", "deleted_at IS NULL"];
        $params = [$userId];
        
        if ($tipo && in_array($tipo, Constants::HEALTH_RECORD_TYPES, true)) {
            $where[] = "tipo_registro = ?";
            $params[] = $tipo;
        }
        
        if ($dataInicio && Validator::date($dataInicio)) {
            $where[] = "data_inicio >= ?";
            $params[] = $dataInicio;
        }
        
        if ($dataFim && Validator::date($dataFim)) {
            $where[] = "data_inicio <= ?";
            $params[] = $dataFim;
        }
        
        $whereClause = implode(' AND ', $where);
        
        $stmt = $pdo->prepare(
            "SELECT * FROM saude_intima WHERE $whereClause ORDER BY data_inicio DESC, created_at DESC LIMIT ?"
        );
        $params[] = $limit;
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        // Parse JSON fields
        foreach ($items as &$item) {
            $item['sintomas'] = $item['sintomas'] ? json_decode($item['sintomas'], true) : [];
        }
        
        Response::success($items, 'Registros de saÃºde recuperados');
    }
    
    private function create(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $tipoRegistro = Validator::enum($input['tipo_registro'] ?? '', Constants::HEALTH_RECORD_TYPES);
        $dataInicio = Validator::date($input['data_inicio'] ?? date('Y-m-d'));
        $dataFim = Validator::date($input['data_fim'] ?? '');
        $duracaoCiclo = $input['duracao_ciclo'] !== '' ? Validator::positiveInt($input['duracao_ciclo'], 60) : null;
        $duracaoMenstruacao = $input['duracao_menstruacao'] !== '' ? Validator::positiveInt($input['duracao_menstruacao'], 15) : null;
        $fluxo = Validator::enum($input['fluxo'] ?? '', ['leve', 'moderado', 'intenso', 'muito_intenso']);
        $sintomas = $input['sintomas'] ?? [];
        $humor = Validator::enum($input['humor'] ?? '', ['muito_ruim', 'ruim', 'neutro', 'bom', 'muito_bom']);
        $temperaturaBasal = $input['temperatura_basal'] !== '' ? (float)$input['temperatura_basal'] : null;
        $observacoes = Validator::sanitize($input['observacoes'] ?? '', 1000);
        $lembreteAtivo = filter_var($input['lembrete_ativo'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
        $dataLembrete = Validator::date($input['data_lembrete'] ?? '', 'Y-m-d H:i:s');
        
        $errors = [];
        if (!$tipoRegistro) $errors['tipo_registro'] = 'Tipo de registro obrigatÃ³rio';
        if (!$dataInicio) $errors['data_inicio'] = 'Data de inÃ­cio invÃ¡lida';
        
        if (!empty($errors)) {
            Response::validationError($errors);
        }
        
        // Validate specific fields based on type
        if ($tipoRegistro === 'ciclo_menstrual') {
            if (!$duracaoCiclo) $errors['duracao_ciclo'] = 'DuraÃ§Ã£o do ciclo obrigatÃ³ria para ciclo menstrual';
            if (!$duracaoMenstruacao) $errors['duracao_menstruacao'] = 'DuraÃ§Ã£o da menstruaÃ§Ã£o obrigatÃ³ria para ciclo menstrual';
            if (!$fluxo) $errors['fluxo'] = 'Fluxo obrigatÃ³rio para ciclo menstrual';
        }
        
        if (!empty($errors)) {
            Response::validationError($errors);
        }
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "INSERT INTO saude_intima 
                 (usuario_id, tipo_registro, data_inicio, data_fim, duracao_ciclo, duracao_menstruacao, fluxo, sintomas, humor, temperatura_basal, observacoes, lembrete_ativo, data_lembrete)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            );
            
            $stmt->execute([
                $userId,
                $tipoRegistro,
                $dataInicio,
                $dataFim ?: null,
                $duracaoCiclo,
                $duracaoMenstruacao,
                $fluxo ?: null,
                json_encode($sintomas, JSON_UNESCAPED_UNICODE),
                $humor ?: null,
                $temperaturaBasal,
                $observacoes ?: null,
                $lembreteAtivo,
                $dataLembrete ?: null,
            ]);
            
            $id = $pdo->lastInsertId();
            
            $this->logActivity($userId, 'create_saude', 'saude', "Registrou $tipoRegistro em $dataInicio", [
                'id' => $id,
                'tipo' => $tipoRegistro,
            ]);
            
            Response::success(['id' => $id], 'Registro de saÃºde criado com sucesso', Constants::HTTP_CREATED);
            
        } catch (Throwable $e) {
            error_log("Saude create error: " . $e->getMessage());
            Response::error('Erro ao criar registro', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new SaudeHandler();
$handler->handle();
