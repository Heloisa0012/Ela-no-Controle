<?php
/**
 * Ela no Controle - Metas Financeiras Module (Micro-Metas Gamificadas)
 * GET /metas - List goals
 * POST /metas - Create goal
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class MetasHandler {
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
        $concluida = isset($_GET['concluida']) ? filter_var($_GET['concluida'], FILTER_VALIDATE_BOOLEAN) : null;
        $categoria = $_GET['categoria'] ?? '';
        
        $pdo = Database::getInstance();
        
        $where = ["usuario_id = ?", "deleted_at IS NULL"];
        $params = [$userId];
        
        if ($concluida !== null) {
            $where[] = "concluida = ?";
            $params[] = $concluida ? 1 : 0;
        }
        
        if ($categoria && in_array($categoria, Constants::GOAL_CATEGORIES, true)) {
            $where[] = "categoria = ?";
            $params[] = $categoria;
        }
        
        $whereClause = implode(' AND ', $where);
        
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
             WHERE $whereClause 
             ORDER BY 
                CASE 
                    WHEN concluida = 1 THEN 3
                    WHEN valor_atual >= valor_objetivo THEN 0
                    WHEN DATEDIFF(data_fim, CURDATE()) < 0 THEN 1
                    ELSE 2
                END,
                data_fim ASC"
        );
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        // Format values
        foreach ($items as &$item) {
            $item['valor_objetivo'] = (float)$item['valor_objetivo'];
            $item['valor_atual'] = (float)$item['valor_atual'];
            $item['percentual_progresso'] = (float)$item['percentual_progresso'];
            $item['dias_restantes'] = (int)$item['dias_restantes'];
        }
        
        Response::success($items, 'Metas recuperadas');
    }
    
    private function create(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $titulo = Validator::sanitize($input['titulo'] ?? '', 120);
        $descricao = Validator::sanitize($input['descricao'] ?? '', 500);
        $valorObjetivo = Validator::currency($input['valor_objetivo'] ?? 0);
        $valorAtual = Validator::currency($input['valor_atual'] ?? 0);
        $dataInicio = Validator::date($input['data_inicio'] ?? date('Y-m-d'));
        $dataFim = Validator::date($input['data_fim'] ?? '');
        $categoria = Validator::enum($input['categoria'] ?? 'livre', Constants::GOAL_CATEGORIES);
        $icone = Validator::sanitize($input['icone'] ?? 'target', 50);
        $cor = Validator::sanitize($input['cor'] ?? '#3B82F6', 7);
        $recompensa = Validator::sanitize($input['recompensa'] ?? '', 255);
        
        $errors = [];
        if (!$titulo) $errors['titulo'] = 'TÃ­tulo obrigatÃ³rio';
        if ($valorObjetivo === null || $valorObjetivo <= 0) $errors['valor_objetivo'] = 'Valor objetivo deve ser maior que zero';
        if ($valorAtual === null || $valorAtual < 0) $errors['valor_atual'] = 'Valor atual nÃ£o pode ser negativo';
        if (!$dataInicio) $errors['data_inicio'] = 'Data de inÃ­cio invÃ¡lida';
        if (!$dataFim) $errors['data_fim'] = 'Data de fim obrigatÃ³ria';
        if (strtotime($dataFim) <= strtotime($dataInicio)) $errors['data_fim'] = 'Data de fim deve ser posterior Ã  data de inÃ­cio';
        if ($valorAtual > $valorObjetivo) $errors['valor_atual'] = 'Valor atual nÃ£o pode exceder o objetivo';
        
        if (!empty($errors)) {
            Response::validationError($errors);
        }
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "INSERT INTO metas_financeiras 
                 (usuario_id, titulo, descricao, valor_objetivo, valor_atual, data_inicio, data_fim, categoria, icone, cor, recompensa)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            );
            
            $stmt->execute([
                $userId,
                $titulo,
                $descricao ?: null,
                $valorObjetivo,
                $valorAtual,
                $dataInicio,
                $dataFim,
                $categoria,
                $icone,
                $cor,
                $recompensa ?: null,
            ]);
            
            $id = $pdo->lastInsertId();
            
            $this->logActivity($userId, 'create_meta', 'metas', "Criou meta: $titulo - R$ $valorObjetivo", [
                'id' => $id,
                'valor_objetivo' => $valorObjetivo,
                'categoria' => $categoria,
            ]);
            
            Response::success(['id' => $id], 'Meta criada com sucesso', Constants::HTTP_CREATED);
            
        } catch (Throwable $e) {
            error_log("Metas create error: " . $e->getMessage());
            Response::error('Erro ao criar meta', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new MetasHandler();
$handler->handle();
