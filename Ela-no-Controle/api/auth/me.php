<?php
/**
 * Ela no Controle - Get Current User Endpoint
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

$authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

if (!str_starts_with($authHeader, 'Bearer ')) {
    Response::unauthorized('Token não fornecido');
}

$token = substr($authHeader, 7);
$session = Security::validateSession($token);

if (!$session) {
    Response::unauthorized('Token inválido ou expirado');
}

$pdo = Database::getInstance();

try {
    // Get user data
    $stmt = $pdo->prepare(
        "SELECT id, uuid, nome_completo, nome_social, email, telefone, data_nascimento, 
                foto_perfil, modo_manequim_ativo, ultimo_login, created_at
         FROM usuarios WHERE id = ? AND deleted_at IS NULL"
    );
    $stmt->execute([$session['usuario_id']]);
    $user = $stmt->fetch();
    
    if (!$user) {
        Response::unauthorized('Usuário não encontrado');
    }
    
    // Get preferences
    $stmt = $pdo->prepare("SELECT * FROM preferencias_usuario WHERE usuario_id = ?");
    $stmt->execute([$session['usuario_id']]);
    $preferences = $stmt->fetch() ?? [];
    
    // Get funil progress
    $stmt = $pdo->prepare("SELECT etapa_atual, concluido FROM funil_sociodemografico WHERE usuario_id = ?");
    $stmt->execute([$session['usuario_id']]);
    $funil = $stmt->fetch() ?? ['etapa_atual' => 1, 'concluido' => 0];
    
    // Get counts for dashboard
    $counts = [];
    
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM financas_caixa_transicao WHERE usuario_id = ? AND deleted_at IS NULL");
    $stmt->execute([$session['usuario_id']]);
    $counts['financas'] = (int)$stmt->fetchColumn();
    
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM metas_financeiras WHERE usuario_id = ? AND deleted_at IS NULL AND concluida = 0");
    $stmt->execute([$session['usuario_id']]);
    $counts['metas_ativas'] = (int)$stmt->fetchColumn();
    
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM saude_intima WHERE usuario_id = ? AND deleted_at IS NULL AND data_inicio >= CURDATE()");
    $stmt->execute([$session['usuario_id']]);
    $counts['proximos_cuidados'] = (int)$stmt->fetchColumn();
    
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM cofre_documentos WHERE usuario_id = ? AND deleted_at IS NULL");
    $stmt->execute([$session['usuario_id']]);
    $counts['documentos'] = (int)$stmt->fetchColumn();
    
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM logistica_transporte WHERE usuario_id = ? AND deleted_at IS NULL AND status = 'ativo'");
    $stmt->execute([$session['usuario_id']]);
    $counts['beneficios_ativos'] = (int)$stmt->fetchColumn();
    
    Response::success([
        'user' => [
            'id' => $user['id'],
            'uuid' => $user['uuid'],
            'nome_completo' => $user['nome_completo'],
            'nome_social' => $user['nome_social'],
            'email' => $user['email'],
            'telefone' => $user['telefone'],
            'data_nascimento' => $user['data_nascimento'],
            'foto_perfil' => $user['foto_perfil'],
            'modo_manequim_ativo' => (bool)$user['modo_manequim_ativo'],
            'ultimo_login' => $user['ultimo_login'],
            'created_at' => $user['created_at'],
        ],
        'preferences' => $preferences,
        'funil' => $funil,
        'counts' => $counts,
        'session' => [
            'modo_manequim' => (bool)$session['modo_manequim'],
            'expires_at' => $session['expira_em'],
        ],
    ], 'Dados do usuário recuperados');
    
} catch (Throwable $e) {
    error_log("Me error: " . $e->getMessage());
    Response::error('Erro interno do servidor', Constants::ERROR_CODES['SERVER_ERROR']);
}