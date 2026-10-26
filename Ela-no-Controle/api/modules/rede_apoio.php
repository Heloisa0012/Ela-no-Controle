<?php
/**
 * Ela no Controle - Rede de Apoio Module
 * GET /rede-apoio - List support network locations
 * GET /rede-apoio/proximos - Find nearby locations
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../utils/auth_trait.php';

class RedeApoioHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $tipo = $_GET['tipo'] ?? '';
        $cidade = $_GET['cidade'] ?? '';
        $estado = $_GET['estado'] ?? '';
        $publicoAlvo = $_GET['publico_alvo'] ?? '';
        $limit = min(100, max(1, (int)($_GET['limit'] ?? 50)));
        
        $pdo = Database::getInstance();
        
        $where = ["ativo = 1"];
        $params = [];
        
        if ($tipo && in_array($tipo, Constants::SUPPORT_NETWORK_TYPES, true)) {
            $where[] = "tipo = ?";
            $params[] = $tipo;
        }
        
        if ($cidade) {
            $where[] = "cidade LIKE ?";
            $params[] = "%$cidade%";
        }
        
        if ($estado) {
            $where[] = "estado = ?";
            $params[] = strtoupper($estado);
        }
        
        if ($publicoAlvo && in_array($publicoAlvo, Constants::TARGET_AUDIENCES, true)) {
            $where[] = "(publico_alvo = ? OR publico_alvo = 'geral')";
            $params[] = $publicoAlvo;
        }
        
        $whereClause = implode(' AND ', $where);
        
        $stmt = $pdo->prepare(
            "SELECT * FROM rede_apoios WHERE $whereClause ORDER BY verificado DESC, tipo ASC, nome ASC LIMIT ?"
        );
        $params[] = $limit;
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        // Parse JSON fields
        foreach ($items as &$item) {
            $item['servicos_oferecidos'] = $item['servicos_oferecidos'] ? json_decode($item['servicos_oferecidos'], true) : [];
            $item['acessibilidade'] = $item['acessibilidade'] ? json_decode($item['acessibilidade'], true) : [];
            $item['latitude'] = $item['latitude'] ? (float)$item['latitude'] : null;
            $item['longitude'] = $item['longitude'] ? (float)$item['longitude'] : null;
        }
        
        Response::success($items, 'Rede de apoio recuperada');
    }
}

$handler = new RedeApoioHandler();
$handler->handle();
