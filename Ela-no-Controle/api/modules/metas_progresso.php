<?php
/**
 * Ela no Controle - Metas Progresso Module
 * POST /metas/{id}/progresso - Update goal progress
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class MetasProgressoHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $params = $_REQUEST['api_params'] ?? [];
        $id = (int)($params['id'] ?? 0);
        $userId = $this->getCurrentUserId();
        
        if (!$id) {
            Response::validationError(['id' => 'ID invÃ¡lido']);
        }
        
        if (!$this->checkOwnership('metas_financeiras', $id, $userId)) {
            Response::notFound('Meta nÃ£o encontrada');
        }
        
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        
        $valor = Validator::currency($input['valor'] ?? 0);
        $operacao = Validator::enum($input['operacao'] ?? 'adicionar', ['adicionar', 'definir']);
        
        if ($valor === null || $valor < 0) {
            Response::validationError(['valor' => 'Valor invÃ¡lido']);
        }
        
        $pdo = Database::getInstance();
        
        try {
            // Get current goal
            $stmt = $pdo->prepare("SELECT * FROM metas_financeiras WHERE id = ?");
            $stmt->execute([$id]);
            $meta = $stmt->fetch();
            
            if (!$meta) {
                Response::notFound('Meta nÃ£o encontrada');
            }
            
            $valorAtual = (float)$meta['valor_atual'];
            $valorObjetivo = (float)$meta['valor_objetivo'];
            
            if ($operacao === 'adicionar') {
                $novoValor = $valorAtual + $valor;
            } else {
                $novoValor = $valor;
            }
            
            // Cap at objective
            $novoValor = min($novoValor, $valorObjetivo);
            
            $concluida = $novoValor >= $valorObjetivo && !$meta['concluida'] ? 1 : 0;
            $dataConclusao = $concluida ? 'NOW()' : 'NULL';
            
            $stmt = $pdo->prepare(
                "UPDATE metas_financeiras SET valor_atual = ?, concluida = ?, data_conclusao = $dataConclusao, updated_at = NOW() WHERE id = ?"
            );
            $stmt->execute([$novoValor, $concluida, $id]);
            
            $percentual = round(($novoValor / $valorObjetivo) * 100, 1);
            
            $this->logActivity($userId, 'update_meta_progresso', 'metas', 
                "Atualizou progresso da meta: {$meta['titulo']} - $percentual%", [
                'id' => $id,
                'valor_anterior' => $valorAtual,
                'valor_atual' => $novoValor,
                'valor_adicionado' => $valor,
                'operacao' => $operacao,
            ]);
            
            if ($concluida) {
                $this->logActivity($userId, 'concluir_meta', 'metas', 
                    "Concluiu meta: {$meta['titulo']}", ['id' => $id]);
            }
            
            Response::success([
                'id' => $id,
                'valor_atual' => $novoValor,
                'valor_objetivo' => $valorObjetivo,
                'percentual_progresso' => $percentual,
                'concluida' => (bool)$concluida,
            ], 'Progresso atualizado');
            
        } catch (Throwable $e) {
            error_log("Metas progresso error: " . $e->getMessage());
            Response::error('Erro ao atualizar progresso', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new MetasProgressoHandler();
$handler->handle();
