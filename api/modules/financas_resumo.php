<?php
/**
 * Ela no Controle - FinanÃ§as Resumo Module
 * GET /financas/resumo - Get financial summary
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class FinancasResumoHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $userId = $this->getCurrentUserId();
        $mesAno = $_GET['mes'] ?? date('Y-m');
        
        if (!preg_match('/^\d{4}-\d{2}$/', $mesAno)) {
            Response::validationError(['mes' => 'Formato invÃ¡lido. Use YYYY-MM']);
        }
        
        $pdo = Database::getInstance();
        
        try {
            // Monthly summary
            $stmt = $pdo->prepare(
                "SELECT 
                    tipo,
                    categoria,
                    SUM(valor) as total,
                    COUNT(*) as count
                 FROM financas_caixa_transicao
                 WHERE usuario_id = ? AND deleted_at IS NULL AND DATE_FORMAT(data_lancamento, '%Y-%m') = ?
                 GROUP BY tipo, categoria"
            );
            $stmt->execute([$userId, $mesAno]);
            $porCategoria = $stmt->fetchAll();
            
            // Totals
            $stmt = $pdo->prepare(
                "SELECT 
                    SUM(CASE WHEN tipo = 'entrada' THEN valor ELSE 0 END) as total_entradas,
                    SUM(CASE WHEN tipo = 'saida' THEN valor ELSE 0 END) as total_saidas,
                    COUNT(*) as total_lancamentos
                 FROM financas_caixa_transicao
                 WHERE usuario_id = ? AND deleted_at IS NULL AND DATE_FORMAT(data_lancamento, '%Y-%m') = ?"
            );
            $stmt->execute([$userId, $mesAno]);
            $totais = $stmt->fetch();
            
            // Upcoming due
            $stmt = $pdo->prepare(
                "SELECT * FROM financas_caixa_transicao
                 WHERE usuario_id = ? AND deleted_at IS NULL AND pago = 0 AND data_vencimento >= CURDATE()
                 ORDER BY data_vencimento ASC LIMIT 10"
            );
            $stmt->execute([$userId]);
            $proximosVencimentos = $stmt->fetchAll();
            
            // Recurring
            $stmt = $pdo->prepare(
                "SELECT * FROM financas_caixa_transicao
                 WHERE usuario_id = ? AND deleted_at IS NULL AND recorrente = 1
                 ORDER BY data_lancamento DESC"
            );
            $stmt->execute([$userId]);
            $recorrentes = $stmt->fetchAll();
            
            Response::success([
                'mes' => $mesAno,
                'totais' => [
                    'entradas' => (float)($totais['total_entradas'] ?? 0),
                    'saidas' => (float)($totais['total_saidas'] ?? 0),
                    'saldo' => (float)(($totais['total_entradas'] ?? 0) - ($totais['total_saidas'] ?? 0)),
                    'lancamentos' => (int)($totais['total_lancamentos'] ?? 0),
                ],
                'por_categoria' => $porCategoria,
                'proximos_vencimentos' => $proximosVencimentos,
                'recorrentes' => $recorrentes,
            ], 'Resumo financeiro recuperado');
            
        } catch (Throwable $e) {
            error_log("Financas resumo error: " . $e->getMessage());
            Response::error('Erro ao buscar resumo', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
}

$handler = new FinancasResumoHandler();
$handler->handle();
