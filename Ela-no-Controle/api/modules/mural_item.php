<?php
/**
 * Ela no Controle - Mural Item Module
 * GET /mural/{id} - Get single opportunity
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class MuralItemHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("SELECT * FROM mural_capacitacao WHERE id = ? AND ativo = 1");
            $stmt->execute([$id]);
            $item = $stmt->fetch();
            
            if (!$item) {
                Response::notFound('Oportunidade nÃ£o encontrada');
            }
            
            // Check if expired
            if ($item['prazo_inscricao'] && new DateTime($item['prazo_inscricao']) < new DateTime()) {
                $item['expirada'] = true;
            }
            
            Response::success($item, 'Oportunidade recuperada');
            
        } catch (Throwable $e) {
            error_log("Mural item error: " . $e->getMessage());
            Response::error('Erro ao buscar oportunidade', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new MuralItemHandler();
$handler->handle();
