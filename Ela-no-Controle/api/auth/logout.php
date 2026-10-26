<?php
/**
 * Ela no Controle - Logout Endpoint
 */

use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Security;

$authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

if (str_starts_with($authHeader, 'Bearer ')) {
    $token = substr($authHeader, 7);
    Security::revokeSession($token);
}

Response::success(null, 'Logout realizado com sucesso');