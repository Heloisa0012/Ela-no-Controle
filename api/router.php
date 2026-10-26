<?php
/**
 * Ela no Controle - API Router
 * Main entry point for all API requests
 */

declare(strict_types=1);

use ElaNoControle\Config\Constants;

// Bootstrap
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/constants.php';
require_once __DIR__ . '/utils/response.php';
require_once __DIR__ . '/utils/validator.php';
require_once __DIR__ . '/utils/security.php';
require_once __DIR__ . '/utils/auth_trait.php';

// Fix for Authorization header not being passed by Apache
if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
    // Already set
} elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
    $_SERVER['HTTP_AUTHORIZATION'] = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
} elseif (function_exists('apache_request_headers')) {
    $headers = apache_request_headers();
    if (isset($headers['Authorization'])) {
        $_SERVER['HTTP_AUTHORIZATION'] = $headers['Authorization'];
    }
}

// Handle CORS preflight
\ElaNoControle\Config\Cors::handlePreflight();

// Apply CORS headers
\ElaNoControle\Config\Cors::apply();

// Set JSON content type
header('Content-Type: application/json; charset=utf-8');

// Get request method and path
$method = $_SERVER['REQUEST_METHOD'];
$requestUri = $_SERVER['REQUEST_URI'];
$path = parse_url($requestUri, PHP_URL_PATH);

// Direct access (.../router.php/auth/login) works from any install folder via PATH_INFO
if (!empty($_SERVER['PATH_INFO'])) {
    $path = Constants::API_PREFIX . $_SERVER['PATH_INFO'];
}

// Remove API prefix
$apiPrefix = Constants::API_PREFIX;
if (str_starts_with($path, $apiPrefix)) {
    $path = substr($path, strlen($apiPrefix));
}

// Remove version prefix (v1, v2, etc.) if present
if (preg_match('~^/v\d+/~', $path)) {
    $path = preg_replace('~^/v\d+/~', '', $path);
}

// Remove trailing slash
$path = rtrim($path, '/');

// Remove leading slash
$path = ltrim($path, '/');

// Parse path into segments
$segments = array_filter(explode('/', $path), fn($s) => $s !== '');

// Route mapping
$routes = [
    // Auth routes
    'auth/login' => ['file' => 'auth/login.php', 'methods' => ['POST']],
    'auth/register' => ['file' => 'auth/register.php', 'methods' => ['POST']],
    'auth/logout' => ['file' => 'auth/logout.php', 'methods' => ['POST']],
    'auth/refresh' => ['file' => 'auth/refresh.php', 'methods' => ['POST']],
    'auth/me' => ['file' => 'auth/me.php', 'methods' => ['GET']],
    'auth/coercion-check' => ['file' => 'auth/coercion_check.php', 'methods' => ['POST']],
    
    // User preferences
    'preferencias' => ['file' => 'modules/preferencias.php', 'methods' => ['GET', 'PUT']],
    
    // Funil sociodemográfico
    'funil' => ['file' => 'modules/funil.php', 'methods' => ['GET', 'POST', 'PUT']],
    
    // Finanças - Caixa de Transição
    'financas' => ['file' => 'modules/financas.php', 'methods' => ['GET', 'POST']],
    'financas/resumo' => ['file' => 'modules/financas_resumo.php', 'methods' => ['GET']],
    'financas/(?P<id>\d+)' => ['file' => 'modules/financas_item.php', 'methods' => ['GET', 'PUT', 'DELETE']],
    
    // Metas Financeiras
    'metas' => ['file' => 'modules/metas.php', 'methods' => ['GET', 'POST']],
    'metas/(?P<id>\d+)' => ['file' => 'modules/metas_item.php', 'methods' => ['GET', 'PUT', 'DELETE']],
    'metas/(?P<id>\d+)/progresso' => ['file' => 'modules/metas_progresso.php', 'methods' => ['POST']],
    
    // Saúde Íntima
    'saude' => ['file' => 'modules/saude.php', 'methods' => ['GET', 'POST']],
    'saude/(?P<id>\d+)' => ['file' => 'modules/saude_item.php', 'methods' => ['GET', 'PUT', 'DELETE']],
    'saude/calendario' => ['file' => 'modules/saude_calendario.php', 'methods' => ['GET']],
    
    // Rede de Apoio
    'rede-apoio' => ['file' => 'modules/rede_apoio.php', 'methods' => ['GET']],
    'rede-apoio/proximos' => ['file' => 'modules/rede_apoio_proximos.php', 'methods' => ['GET']],
    
    // Mural de Capacitação
    'mural' => ['file' => 'modules/mural.php', 'methods' => ['GET']],
    'mural/(?P<id>\d+)' => ['file' => 'modules/mural_item.php', 'methods' => ['GET']],
    
    // Logística de Transporte
    'logistica' => ['file' => 'modules/logistica.php', 'methods' => ['GET', 'POST']],
    'logistica/(?P<id>\d+)' => ['file' => 'modules/logistica_item.php', 'methods' => ['GET', 'PUT', 'DELETE']],
    
    // Cofre de Documentos
    'cofre' => ['file' => 'modules/cofre.php', 'methods' => ['GET', 'POST']],
    'cofre/(?P<id>\d+)' => ['file' => 'modules/cofre_item.php', 'methods' => ['GET', 'DELETE']],
    'cofre/(?P<id>\d+)/download' => ['file' => 'modules/cofre_download.php', 'methods' => ['GET']],
    
    // Health check
    'health' => ['file' => 'health.php', 'methods' => ['GET']],
];

// Find matching route
$matchedRoute = null;
$params = [];

foreach ($routes as $pattern => $route) {
    // Convert pattern to regex
    $regex = '#^' . preg_replace('/\(\?P<(\w+)>[^)]+\)/', '(?P<$1>[^/]+)', $pattern) . '$#';
    
    if (preg_match($regex, $path, $matches)) {
        $matchedRoute = $route;
        // Extract named params
        foreach ($matches as $key => $value) {
            if (is_string($key)) {
                $params[$key] = $value;
            }
        }
        break;
    }
}

if (!$matchedRoute) {
    \ElaNoControle\Utils\Response::notFound('Endpoint não encontrado: ' . $path);
}

// Check method
if (!in_array($method, $matchedRoute['methods'], true)) {
    \ElaNoControle\Utils\Response::error(
        'Método não permitido',
        \ElaNoControle\Config\Constants::ERROR_CODES['VALIDATION_ERROR'],
        405
    );
}

// Rate limiting (skip for health check)
if ($path !== 'health') {
    $ip = \ElaNoControle\Utils\Security::getClientIp();
    if (!\ElaNoControle\Utils\Security::checkRateLimit($ip, 120, 60)) {
        \ElaNoControle\Utils\Response::rateLimited();
    }
}

// Set params in $_REQUEST for easy access
$_REQUEST['api_params'] = $params;

// Include and execute route handler
$routeFile = __DIR__ . '/' . $matchedRoute['file'];

if (!file_exists($routeFile)) {
    error_log("Route file not found: $routeFile");
    \ElaNoControle\Utils\Response::error('Erro interno do servidor', \ElaNoControle\Config\Constants::ERROR_CODES['SERVER_ERROR']);
}

require_once $routeFile;