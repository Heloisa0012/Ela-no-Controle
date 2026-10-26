<?php
/**
 * Ela no Controle - Refresh Token Endpoint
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

// Create new session with same remember_me setting
$expiresAt = new DateTime($session['expira_em']);
$now = new DateTime();
$hoursLeft = ($expiresAt->getTimestamp() - $now->getTimestamp()) / 3600;
$rememberMe = $hoursLeft > Constants::TOKEN_EXPIRY_HOURS;

$newToken = Security::createSession(
    $session['usuario_id'],
    Security::getClientIp(),
    Security::getUserAgent(),
    $rememberMe,
    (bool)$session['modo_manequim']
);

if (!$newToken) {
    Response::error('Erro ao renovar sessão', Constants::ERROR_CODES['SERVER_ERROR']);
}

// Revoke old session
Security::revokeSession($token);

Response::success([
    'token' => $newToken,
    'expires_in' => $rememberMe ? Constants::TOKEN_EXPIRY_REMEMBER_HOURS * 3600 : Constants::TOKEN_EXPIRY_HOURS * 3600,
], 'Sessão renovada');