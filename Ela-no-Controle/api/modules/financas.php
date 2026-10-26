<?php
/**
 * Ela no Controle - FinanÃ§as Module (Caixa de TransiÃ§Ã£o)
 * GET /financas - List transactions with filters
 * POST /financas - Create transaction
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '\/..\/utils/auth_trait.php';

class FinancasHandler {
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
        $page = (int)($_GET['page'] ?? 1);
        $perPage = min(50, max(1, (int)($_GET['per_page'] ?? 20)));
        $tipo = $_GET['tipo'] ?? '';
        $categoria = $_GET['categoria'] ?? '';
        $dataInicio = $_GET['data_inicio'] ?? '';
        $dataFim = $_GET['data_fim'] ?? '';
        $pago = isset($_GET['pago']) ? filter_var($_GET['pago'], FILTER_VALIDATE_BOOLEAN) : null;
        
        $pdo = Database::getInstance();
        
        $where = ["usuario_id = ?", "deleted_at IS NULL"];
        $params = [$userId];
        
        if ($tipo && in_array($tipo, ['entrada', 'saida'], true)) {
            $where[] = "tipo = ?";
            $params[] = $tipo;
        }
        
        if ($categoria) {
            $where[] = "categoria = ?";
            $params[] = $categoria;
        }
        
        if ($dataInicio && Validator::date($dataInicio)) {
            $where[] = "data_lancamento >= ?";
            $params[] = $dataInicio;
        }
        
        if ($dataFim && Validator::date($dataFim)) {
            $where[] = "data_lancamento <= ?";
            $params[] = $dataFim;
        }
        
        if ($pago !== null) {
            $where[] = "pago = ?";
            $params[] = $pago ? 1 : 0;
        }
        
        $whereClause = implode(' AND ', $where);
        
        // Count total
        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM financas_caixa_transicao WHERE $whereClause");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();
        
        // Get data
        $offset = ($page - 1) * $perPage;
        $params[] = $perPage;
        $params[] = $offset;
        
        $stmt = $pdo->prepare(
            "SELECT * FROM financas_caixa_transicao WHERE $whereClause ORDER BY data_lancamento DESC, created_at DESC LIMIT ? OFFSET ?"
        );
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        // Parse JSON fields
        foreach ($items as &$item) {
            $item['tags'] = $item['tags'] ? json_decode($item['tags'], true) : [];
            $item['valor'] = (float)$item['valor'];
        }
        
        Response::paginated($items, $total, $page, $perPage, 'LanÃ§amentos recuperados');
    }
    
    private function create(int $userId): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $tipo = Validator::enum($input['tipo'] ?? '', ['entrada', 'saida']);
        $categoria = Validator::sanitize($input['categoria'] ?? '', 50);
        $subcategoria = Validator::sanitize($input['subcategoria'] ?? '', 80);
        $descricao = Validator::sanitize($input['descricao'] ?? '', 255);
        $valor = Validator::currency($input['valor'] ?? 0);
        $dataLancamento = Validator::date($input['data_lancamento'] ?? date('Y-m-d'));
        $dataVencimento = Validator::date($input['data_vencimento'] ?? '');
        $pago = filter_var($input['pago'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
        $recorrente = filter_var($input['recorrente'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
        $frequenciaRecorrencia = Validator::enum($input['frequencia_recorrencia'] ?? '', ['diaria','semanal','quinzenal','mensal','anual']);
        $comprovanteBase64 = $input['comprovante_base64'] ?? null;
        $tags = $input['tags'] ?? [];
        $observacoes = Validator::sanitize($input['observacoes'] ?? '', 1000);
        
        $errors = [];
        if (!$tipo) $errors['tipo'] = 'Tipo invÃ¡lido (entrada/saida)';
        if (!$categoria) $errors['categoria'] = 'Categoria obrigatÃ³ria';
        if (!$descricao) $errors['descricao'] = 'DescriÃ§Ã£o obrigatÃ³ria';
        if ($valor === null || $valor <= 0) $errors['valor'] = 'Valor deve ser maior que zero';
        if (!$dataLancamento) $errors['data_lancamento'] = 'Data de lanÃ§amento invÃ¡lida';
        if ($dataVencimento && !Validator::date($dataVencimento)) $errors['data_vencimento'] = 'Data de vencimento invÃ¡lida';
        
        if (!empty($errors)) {
            Response::validationError($errors);
        }
        
        // Validate comprovante if provided
        if ($comprovanteBase64) {
            $decoded = base64_decode($comprovanteBase64, true);
            if ($decoded === false || strlen($decoded) > Constants::MAX_FILE_SIZE) {
                Response::validationError(['comprovante_base64' => 'Arquivo invÃ¡lido ou muito grande']);
            }
        }
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "INSERT INTO financas_caixa_transicao 
                 (usuario_id, tipo, categoria, subcategoria, descricao, valor, data_lancamento, data_vencimento, pago, recorrente, frequencia_recorrencia, comprovante_base64, tags, observacoes)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            );
            
            $stmt->execute([
                $userId,
                $tipo,
                $categoria,
                $subcategoria ?: null,
                $descricao,
                $valor,
                $dataLancamento,
                $dataVencimento ?: null,
                $pago,
                $recorrente,
                $frequenciaRecorrencia ?: null,
                $comprovanteBase64,
                json_encode($tags, JSON_UNESCAPED_UNICODE),
                $observacoes ?: null,
            ]);
            
            $id = $pdo->lastInsertId();
            
            $this->logActivity($userId, 'create_financa', 'financas', "LanÃ§ou $tipo: $descricao - R$ $valor", [
                'id' => $id,
                'tipo' => $tipo,
                'categoria' => $categoria,
                'valor' => $valor,
            ]);
            
            Response::success(['id' => $id], 'LanÃ§amento criado com sucesso', Constants::HTTP_CREATED);
            
        } catch (Throwable $e) {
            error_log("Financas create error: " . $e->getMessage());
            Response::error('Erro ao criar lanÃ§amento', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new FinancasHandler();
$handler->handle();
