<?php
/**
 * Ela no Controle - Health Check Endpoint
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Config\Constants;

try {
    $dbOk = Database::testConnection();
    
    Response::success([
        'status' => $dbOk ? 'healthy' : 'degraded',
        'version' => '1.0.0',
        'timestamp' => (new DateTime())->format('c'),
        'database' => $dbOk ? 'connected' : 'disconnected',
        'php_version' => PHP_VERSION,
        'api_version' => Constants::API_VERSION,
    ], 'Sistema operacional');
} catch (Throwable $e) {
    Response::error('Sistema indisponível', Constants::ERROR_CODES['SERVER_ERROR'], Constants::HTTP_SERVICE_UNAVAILABLE);
}