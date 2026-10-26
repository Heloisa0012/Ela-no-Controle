<?php
/**
 * Ela no Controle - SaÃºde CalendÃ¡rio Module
 * GET /saude/calendario - Get menstrual calendar data
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

require_once __DIR__ . '/../../utils/auth_trait.php';

class SaudeCalendarioHandler {
    use \ElaNoControle\Utils\AuthTrait;
    
    public function handle(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('MÃ©todo nÃ£o permitido', Constants::ERROR_CODES['VALIDATION_ERROR'], 405);
        }
        
        $userId = $this->getCurrentUserId();
        
        // Default to last 6 months
        $meses = min(12, max(1, (int)($_GET['meses'] ?? 6)));
        $dataFim = new DateTime();
        $dataInicio = (clone $dataFim)->modify("-$meses months")->format('Y-m-d');
        $dataFim = $dataFim->format('Y-m-d');
        
        $pdo = Database::getInstance();
        
        try {
            // Get cycles
            $stmt = $pdo->prepare(
                "SELECT * FROM saude_intima 
                 WHERE usuario_id = ? AND deleted_at IS NULL 
                 AND tipo_registro = 'ciclo_menstrual'
                 AND data_inicio BETWEEN ? AND ?
                 ORDER BY data_inicio ASC"
            );
            $stmt->execute([$userId, $dataInicio, $dataFim]);
            $ciclos = $stmt->fetchAll();
            
            // Get symptoms
            $stmt = $pdo->prepare(
                "SELECT data_inicio, sintomas, humor FROM saude_intima 
                 WHERE usuario_id = ? AND deleted_at IS NULL 
                 AND tipo_registro = 'sintoma'
                 AND data_inicio BETWEEN ? AND ?
                 ORDER BY data_inicio ASC"
            );
            $stmt->execute([$userId, $dataInicio, $dataFim]);
            $sintomas = $stmt->fetchAll();
            
            // Get upcoming appointments/reminders
            $stmt = $pdo->prepare(
                "SELECT * FROM saude_intima 
                 WHERE usuario_id = ? AND deleted_at IS NULL 
                 AND tipo_registro IN ('consulta', 'exame', 'medicamento')
                 AND data_inicio >= CURDATE()
                 ORDER BY data_inicio ASC LIMIT 20"
            );
            $stmt->execute([$userId]);
            $proximos = $stmt->fetchAll();
            
            // Calculate cycle stats
            $estatisticas = $this->calculateCycleStats($ciclos);
            
            // Generate calendar days
            $calendario = $this->generateCalendar($dataInicio, $dataFim, $ciclos, $sintomas);
            
            Response::success([
                'periodo' => ['inicio' => $dataInicio, 'fim' => $dataFim],
                'calendario' => $calendario,
                'ciclos' => $ciclos,
                'sintomas' => $sintomas,
                'proximos_cuidados' => $proximos,
                'estatisticas' => $estatisticas,
            ], 'CalendÃ¡rio menstrual recuperado');
            
        } catch (Throwable $e) {
            error_log("Saude calendario error: " . $e->getMessage());
            Response::error('Erro ao buscar calendÃ¡rio', Constants::ERROR_CODES['SERVER_ERROR']);
        }
    }
    
    private function calculateCycleStats(array $ciclos): array
    {
        if (empty($ciclos)) {
            return [
                'total_ciclos' => 0,
                'media_ciclo' => null,
                'media_menstruacao' => null,
                'ultimo_ciclo' => null,
                'proxima_previsao' => null,
            ];
        }
        
        $totalCiclos = count($ciclos);
        $somaCiclo = 0;
        $somaMenstruacao = 0;
        $countCiclo = 0;
        $countMenstruacao = 0;
        
        foreach ($ciclos as $ciclo) {
            if ($ciclo['duracao_ciclo']) {
                $somaCiclo += $ciclo['duracao_ciclo'];
                $countCiclo++;
            }
            if ($ciclo['duracao_menstruacao']) {
                $somaMenstruacao += $ciclo['duracao_menstruacao'];
                $countMenstruacao++;
            }
        }
        
        $ultimoCiclo = end($ciclos);
        $proximaPrevisao = null;
        
        if ($ultimoCiclo && $ultimoCiclo['duracao_ciclo']) {
            $proximaPrevisao = (new DateTime($ultimoCiclo['data_inicio']))
                ->modify("+{$ultimoCiclo['duracao_ciclo']} days")
                ->format('Y-m-d');
        }
        
        return [
            'total_ciclos' => $totalCiclos,
            'media_ciclo' => $countCiclo > 0 ? round($somaCiclo / $countCiclo, 1) : null,
            'media_menstruacao' => $countMenstruacao > 0 ? round($somaMenstruacao / $countMenstruacao, 1) : null,
            'ultimo_ciclo' => $ultimoCiclo ? [
                'inicio' => $ultimoCiclo['data_inicio'],
                'fim' => $ultimoCiclo['data_fim'],
                'duracao_ciclo' => $ultimoCiclo['duracao_ciclo'],
                'duracao_menstruacao' => $ultimoCiclo['duracao_menstruacao'],
                'fluxo' => $ultimoCiclo['fluxo'],
            ] : null,
            'proxima_previsao' => $proximaPrevisao,
        ];
    }
    
    private function generateCalendar(string $inicio, string $fim, array $ciclos, array $sintomas): array
    {
        $calendario = [];
        $dataAtual = new DateTime($inicio);
        $dataFinal = new DateTime($fim);
        
        // Index cycles and symptoms by date
        $ciclosPorData = [];
        foreach ($ciclos as $ciclo) {
            $inicioCiclo = new DateTime($ciclo['data_inicio']);
            $fimCiclo = $ciclo['data_fim'] ? new DateTime($ciclo['data_fim']) : (clone $inicioCiclo)->modify("+{$ciclo['duracao_menstruacao']} days");
            
            for ($d = clone $inicioCiclo; $d <= $fimCiclo; $d->modify('+1 day')) {
                $key = $d->format('Y-m-d');
                if (!isset($ciclosPorData[$key])) {
                    $ciclosPorData[$key] = [];
                }
                $ciclosPorData[$key][] = [
                    'tipo' => 'menstruacao',
                    'fluxo' => $ciclo['fluxo'],
                    'ciclo_id' => $ciclo['id'],
                ];
            }
        }
        
        $sintomasPorData = [];
        foreach ($sintomas as $sintoma) {
            $key = $sintoma['data_inicio'];
            if (!isset($sintomasPorData[$key])) {
                $sintomasPorData[$key] = [];
            }
            $sintomasPorData[$key][] = [
                'sintomas' => json_decode($sintoma['sintomas'] ?? '[]', true),
                'humor' => $sintoma['humor'],
            ];
        }
        
        while ($dataAtual <= $dataFinal) {
            $key = $dataAtual->format('Y-m-d');
            $dia = [
                'data' => $key,
                'dia_semana' => $dataAtual->format('w'),
                'eventos' => [],
            ];
            
            if (isset($ciclosPorData[$key])) {
                $dia['eventos'] = array_merge($dia['eventos'], $ciclosPorData[$key]);
            }
            
            if (isset($sintomasPorData[$key])) {
                $dia['eventos'] = array_merge($dia['eventos'], $sintomasPorData[$key]);
            }
            
            $calendario[] = $dia;
            $dataAtual->modify('+1 day');
        }
        
        return $calendario;
    }
}

$handler = new SaudeCalendarioHandler();
$handler->handle();
