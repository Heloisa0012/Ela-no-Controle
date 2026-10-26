<?php
/**
 * Ela no Controle - Authentication Trait
 * Shared authentication logic for API endpoints
 */

declare(strict_types=1);

namespace ElaNoControle\Utils;

use ElaNoControle\Config\Database;
use ElaNoControle\Config\Constants;

trait AuthTrait
{
    /**
     * Get authenticated user from Authorization header
     */
    protected function getAuthenticatedUser(): ?array
    {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        
        if (!str_starts_with($authHeader, 'Bearer ')) {
            return null;
        }
        
        $token = substr($authHeader, 7);
        return Security::validateSession($token);
    }

    /**
     * Require authentication (throws exception if not authenticated)
     */
    protected function requireAuth(): array
    {
        $user = $this->getAuthenticatedUser();
        
        if (!$user) {
            \ElaNoControle\Utils\Response::unauthorized('Token inválido ou expirado');
        }
        
        return $user;
    }

    /**
     * Get current user ID
     */
    protected function getCurrentUserId(): int
    {
        $user = $this->requireAuth();
        return (int)$user['usuario_id'];
    }

    /**
     * Check if user is in decoy/coercion mode
     */
    protected function isDecoyMode(): bool
    {
        $user = $this->getAuthenticatedUser();
        return $user && (bool)($user['modo_manequim'] ?? false);
    }

    /**
     * Get user preferences
     */
    protected function getUserPreferences(int $userId): array
    {
        $pdo = Database::getInstance();
        
        $stmt = $pdo->prepare("SELECT * FROM preferencias_usuario WHERE usuario_id = ?");
        $stmt->execute([$userId]);
        $prefs = $stmt->fetch();
        
        return $prefs ?? [
            'idioma' => Constants::DEFAULT_LANGUAGE,
            'tema' => Constants::DEFAULT_THEME,
            'modo_camuflagem' => 0,
            'tema_camufado' => Constants::DEFAULT_DECOY_MODE,
            'fonte_tamanho' => Constants::DEFAULT_FONT_SIZE,
            'alto_contraste' => 0,
            'reduzir_movimento' => 0,
            'leitor_tela_ativo' => 0,
            'auto_logout_minutos' => Constants::SESSION_INACTIVITY_MINUTES,
            'redirecionar_fuga_para' => Constants::COERCION_REDIRECT_URL,
        ];
    }

    /**
     * Log activity
     */
    protected function logActivity(
        int $userId,
        string $acao,
        string $modulo,
        string $descricao = '',
        array $dados = []
    ): void {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "INSERT INTO logs_atividade (usuario_id, acao, modulo, descricao, ip_address, user_agent, dados_adicionais, sucesso) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, 1)"
            );
            $stmt->execute([
                $userId,
                $acao,
                $modulo,
                $descricao,
                Security::getClientIp(),
                Security::getUserAgent(),
                json_encode($dados, JSON_UNESCAPED_UNICODE),
            ]);
        } catch (\PDOException $e) {
            error_log("Failed to log activity: " . $e->getMessage());
        }
    }

    /**
     * Check if user owns resource
     */
    protected function checkOwnership(string $table, int $resourceId, int $userId): bool
    {
        $pdo = Database::getInstance();
        
        $allowedTables = ['financas_caixa_transicao', 'metas_financeiras', 'saude_intima', 'logistica_transporte', 'cofre_documentos'];
        if (!in_array($table, $allowedTables, true)) {
            return false;
        }
        
        try {
            $stmt = $pdo->prepare("SELECT 1 FROM {$table} WHERE id = ? AND usuario_id = ? AND deleted_at IS NULL");
            $stmt->execute([$resourceId, $userId]);
            return (bool)$stmt->fetch();
        } catch (\PDOException $e) {
            error_log("Ownership check failed: " . $e->getMessage());
            return false;
        }
    }
}