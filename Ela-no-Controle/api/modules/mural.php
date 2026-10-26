<?php
/**
 * Ela no Controle - Mural de CapacitaÃ§Ã£o Module
 * GET /mural - List opportunities
 * GET /mural/{id} - Get single opportunity
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class MuralHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $userId = $this->getCurrentUserId();
        
        $tipo = $_GET['tipo'] ?? '';
        $publicoAlvo = $_GET['publico_alvo'] ?? '';
        $cidade = $_GET['cidade'] ?? '';
        $estado = $_GET['estado'] ?? '';
        $remoto = isset($_GET['remoto']) ? filter_var($_GET['remoto'], FILTER_VALIDATE_BOOLEAN) : null;
        $destacado = isset($_GET['destacado']) ? filter_var($_GET['destacado'], FILTER_VALIDATE_BOOLEAN) : null;
        $page = max(1, (int)($_GET['page'] ?? 1));
        $perPage = min(50, max(1, (int)($_GET['per_page'] ?? 20)));
        
        $pdo = Database::getInstance();
        
        $where = ["ativo = 1"];
        $params = [];
        
        if ($tipo && in_array($tipo, Constants::MURAL_TYPES, true)) {
            $where[] = "tipo = ?";
            $params[] = $tipo;
        }
        
        if ($publicoAlvo && in_array($publicoAlvo, Constants::TARGET_AUDIENCES, true)) {
            $where[] = "(publico_alvo = ? OR publico_alvo = 'geral')";
            $params[] = $publicoAlvo;
        }
        
        if ($cidade) {
            $where[] = "cidade LIKE ?";
            $params[] = "%$cidade%";
        }
        
        if ($estado) {
            $where[] = "estado = ?";
            $params[] = strtoupper($estado);
        }
        
        if ($remoto !== null) {
            $where[] = "remoto = ?";
            $params[] = $remoto ? 1 : 0;
        }
        
        if ($destacado !== null) {
            $where[] = "destacado = ?";
            $params[] = $destacado ? 1 : 0;
        }
        
        // Filter expired
        $where[] = "(prazo_inscricao IS NULL OR prazo_inscricao >= CURDATE())";
        
        $whereClause = implode(' AND ', $where);
        
        // Count
        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM mural_capacitacao WHERE $whereClause");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();
        
        // Get data
        $offset = ($page - 1) * $perPage;
        $params[] = $perPage;
        $params[] = $offset;
        
        $stmt = $pdo->prepare(
            "SELECT * FROM mural_capacitacao WHERE $whereClause ORDER BY destacado DESC, data_inicio ASC, created_at DESC LIMIT ? OFFSET ?"
        );
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        Response::paginated($items, $total, $page, $perPage, 'Oportunidades recuperadas');
    }
}

$handler = new MuralHandler();
$handler->handle();
