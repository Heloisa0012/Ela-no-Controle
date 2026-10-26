<?php
/**
 * Ela no Controle - Rede de Apoio PrÃ³ximos Module
 * GET /rede-apoio/proximos - Find nearby locations using geolocation
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class RedeApoioProximosHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $lat = $_GET['lat'] ?? '';
        $lng = $_GET['lng'] ?? '';
        $raio = min(100, max(1, (float)($_GET['raio'] ?? 10))); // km
        $tipo = $_GET['tipo'] ?? '';
        $limit = min(50, max(1, (int)($_GET['limit'] ?? 20)));
        
        if (!$lat || !$lng) {
            Response::validationError(['coords' => 'Latitude e longitude sÃ£o obrigatÃ³rias']);
        }
        
        $coords = Validator::coordinates($lat, $lng);
        if (!$coords) {
            Response::validationError(['coords' => 'Coordenadas invÃ¡lidas']);
        }
        
        $pdo = Database::getInstance();
        
        $where = ["ativo = 1", "latitude IS NOT NULL", "longitude IS NOT NULL"];
        $params = [];
        
        if ($tipo && in_array($tipo, Constants::SUPPORT_NETWORK_TYPES, true)) {
            $where[] = "tipo = ?";
            $params[] = $tipo;
        }
        
        $whereClause = implode(' AND ', $where);
        
        // Haversine formula for distance calculation
        // Note: For production with large datasets, use PostGIS or MySQL spatial extensions
        $stmt = $pdo->prepare(
            "SELECT *,
                    (6371 * acos(
                        cos(radians(?)) * cos(radians(latitude)) * 
                        cos(radians(longitude) - radians(?)) + 
                        sin(radians(?)) * sin(radians(latitude))
                    )) AS distancia_km
             FROM rede_apoios 
             WHERE $whereClause
             HAVING distancia_km <= ?
             ORDER BY distancia_km ASC
             LIMIT ?"
        );
        
        $params = array_merge([$coords['lat'], $coords['lng'], $coords['lat']], $params, [$raio, $limit]);
        $stmt->execute($params);
        $items = $stmt->fetchAll();
        
        // Parse JSON fields
        foreach ($items as &$item) {
            $item['servicos_oferecidos'] = $item['servicos_oferecidos'] ? json_decode($item['servicos_oferecidos'], true) : [];
            $item['acessibilidade'] = $item['acessibilidade'] ? json_decode($item['acessibilidade'], true) : [];
            $item['latitude'] = (float)$item['latitude'];
            $item['longitude'] = (float)$item['longitude'];
            $item['distancia_km'] = round((float)$item['distancia_km'], 2);
        }
        
        Response::success($items, 'Locais prÃ³ximos encontrados');
    }
}

$handler = new RedeApoioProximosHandler();
$handler->handle();
