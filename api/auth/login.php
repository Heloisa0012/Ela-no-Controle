<?php
/**
 * Ela no Controle - Login Endpoint
 * Handles authentication with coercion/panic PIN support
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

$input = json_decode(file_get_contents('php://input'), true) ?? [];

// Validate input
$email = Validator::email($input['email'] ?? '');
$password = $input['password'] ?? '';
$rememberMe = !empty($input['remember_me']);

if (!$email || empty($password)) {
    Response::validationError(['email' => 'Email e senha são obrigatórios']);
}

// Rate limiting per IP
$ip = Security::getClientIp();
if (!Security::checkRateLimit("login:$ip", 10, 300)) {
    Response::rateLimited('Muitas tentativas de login. Tente novamente em 5 minutos.');
}

$pdo = Database::getInstance();

try {
    // Get user
    $stmt = $pdo->prepare(
        "SELECT id, uuid, nome_completo, nome_social, email, senha_hash, pin_coacao_hash, 
                ativo, tentativas_login, bloqueado_ate, modo_manequim_ativo
         FROM usuarios WHERE email = ? AND deleted_at IS NULL"
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    
    // Log attempt
    $logStmt = $pdo->prepare(
        "INSERT INTO tentativas_login (email, ip_address, sucesso, motivo_falha, user_agent) VALUES (?, ?, ?, ?, ?)"
    );
    
    if (!$user) {
        $logStmt->execute([$email, $ip, 0, 'user_not_found', Security::getUserAgent()]);
        // Don't reveal if user exists
        usleep(500000); // 500ms delay to prevent timing attacks
        Response::unauthorized('Credenciais inválidas');
    }
    
    // Check if account is locked
    if ($user['bloqueado_ate'] && new DateTime($user['bloqueado_ate']) > new DateTime()) {
        $logStmt->execute([$email, $ip, 0, 'account_locked', Security::getUserAgent()]);
        Response::error(
            'Conta temporariamente bloqueada. Tente novamente mais tarde.',
            Constants::ERROR_CODES['RATE_LIMITED'],
            Constants::HTTP_TOO_MANY_REQUESTS
        );
    }
    
    // Check if account is active
    if (!$user['ativo']) {
        $logStmt->execute([$email, $ip, 0, 'account_inactive', Security::getUserAgent()]);
        Response::unauthorized('Conta desativada');
    }
    
    // Check for coercion/panic PIN
    $isCoercion = false;
    if ($user['pin_coacao_hash'] && Security::verifyPassword($password, $user['pin_coacao_hash'])) {
        $isCoercion = true;
    } elseif (!Security::verifyPassword($password, $user['senha_hash'])) {
        // Invalid password
        $newAttempts = $user['tentativas_login'] + 1;
        $lockUntil = null;
        if ($newAttempts >= Constants::MAX_LOGIN_ATTEMPTS) {
            $dt = new DateTime();
            $dt->modify("+" . Constants::LOCKOUT_DURATION_MINUTES . " minutes");
            $lockUntil = $dt->format('Y-m-d H:i:s');
        }
        
        $pdo->prepare(
            "UPDATE usuarios SET tentativas_login = ?, bloqueado_ate = ? WHERE id = ?"
        )->execute([$newAttempts, $lockUntil, $user['id']]);
        
        $logStmt->execute([$email, $ip, 0, 'invalid_password', Security::getUserAgent()]);
        Response::unauthorized('Credenciais inválidas');
    }
    
    // Success - reset attempts
    $pdo->prepare("UPDATE usuarios SET tentativas_login = 0, bloqueado_ate = NULL, ultimo_login = NOW() WHERE id = ?")
        ->execute([$user['id']]);
    
    $logStmt->execute([$email, $ip, 1, null, Security::getUserAgent()]);
    
    // Create session
    $token = Security::createSession(
        $user['id'],
        $ip,
        Security::getUserAgent(),
        $rememberMe,
        $isCoercion
    );
    
    if (!$token) {
        Response::error('Erro ao criar sessão', Constants::ERROR_CODES['SERVER_ERROR']);
    }
    
    // Get user preferences
    $prefsStmt = $pdo->prepare("SELECT * FROM preferencias_usuario WHERE usuario_id = ?");
    $prefsStmt->execute([$user['id']]);
    $preferences = $prefsStmt->fetch() ?? [];
    
    // Prepare user data
    $userData = [
        'id' => $user['id'],
        'uuid' => $user['uuid'],
        'nome_completo' => $user['nome_completo'],
        'nome_social' => $user['nome_social'],
        'email' => $user['email'],
        'preferences' => $preferences,
        'modo_manequim' => $isCoercion,
    ];
    
    // If coercion mode, return decoy data
    if ($isCoercion) {
        $decoyData = generateDecoyData($preferences['tema_camufado'] ?? Constants::DEFAULT_DECOY_MODE);
        Response::coercionMode($decoyData);
    }
    
    Response::success([
        'user' => $userData,
        'token' => $token,
        'expires_in' => $rememberMe ? Constants::TOKEN_EXPIRY_REMEMBER_HOURS * 3600 : Constants::TOKEN_EXPIRY_HOURS * 3600,
    ], 'Login realizado com sucesso');
    
} catch (Throwable $e) {
    error_log("Login error: " . $e->getMessage());
    Response::error('Erro interno do servidor', Constants::ERROR_CODES['SERVER_ERROR']);
}

/**
 * Generate decoy data for coercion mode
 */
function generateDecoyData(string $decoyType): array
{
    $now = new DateTime();
    
    switch ($decoyType) {
        case 'clima':
            return [
                'type' => 'weather',
                'data' => [
                    'city' => 'São Paulo, SP',
                    'temperature' => rand(18, 30),
                    'condition' => ['Ensolarado', 'Parcialmente nublado', 'Nublado', 'Chuva leve'][array_rand(['Ensolarado', 'Parcialmente nublado', 'Nublado', 'Chuva leve'])],
                    'humidity' => rand(40, 90),
                    'wind' => rand(5, 25) . ' km/h',
                    'updated_at' => $now->format('H:i'),
                    'forecast' => [
                        ['day' => 'Hoje', 'min' => rand(16, 22), 'max' => rand(25, 32), 'icon' => 'sun'],
                        ['day' => 'Amanhã', 'min' => rand(17, 23), 'max' => rand(26, 33), 'icon' => 'cloud-sun'],
                        ['day' => 'Depois', 'min' => rand(15, 21), 'max' => rand(24, 30), 'icon' => 'cloud-rain'],
                    ],
                ],
            ];
            
        case 'bloco_notas':
            return [
                'type' => 'notes',
                'data' => [
                    'notes' => [
                        ['id' => 1, 'title' => 'Lista de compras', 'content' => 'Arroz, feijão, óleo, açúcar, café', 'updated' => '2 horas atrás'],
                        ['id' => 2, 'title' => 'Lembretes', 'content' => 'Pagar conta de luz até dia 15\nLigar para mãe\nComprar remédio da vó', 'updated' => 'Ontem'],
                        ['id' => 3, 'title' => 'Ideias', 'content' => 'Fazer curso de manicure\nProcurar vaga no CRAS\nOrganizar documentos', 'updated' => '3 dias atrás'],
                    ],
                ],
            ];
            
        case 'calculadora':
            return [
                'type' => 'calculator',
                'data' => [
                    'display' => '0',
                    'memory' => 0,
                    'history' => [],
                ],
            ];
            
        default:
            return generateDecoyData('clima');
    }
}