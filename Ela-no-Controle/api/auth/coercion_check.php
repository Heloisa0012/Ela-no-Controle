<?php
/**
 * Ela no Controle - Coercion Check Endpoint
 * Verifies if a PIN is the coercion/panic PIN without logging in
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

$input = json_decode(file_get_contents('php://input'), true) ?? [];

$email = Validator::email($input['email'] ?? '');
$pin = $input['pin'] ?? '';

if (!$email || !$pin) {
    Response::validationError(['email' => 'Email e PIN são obrigatórios']);
}

$pdo = Database::getInstance();

try {
    $stmt = $pdo->prepare("SELECT pin_coacao_hash FROM usuarios WHERE email = ? AND deleted_at IS NULL");
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    
    // Always return same response to prevent enumeration
    $isCoercion = false;
    
    if ($user && $user['pin_coacao_hash']) {
        $isCoercion = Security::verifyPassword($pin, $user['pin_coacao_hash']);
    }
    
    // Log attempt (without revealing if user exists)
    Security::logActivity(0, 'coercion_check', 'auth', 'Verificação de PIN de coação', [
        'email_provided' => !empty($email),
        'result' => $isCoercion ? 'coercion' : 'normal',
    ]);
    
    Response::success([
        'is_coercion' => $isCoercion,
        'decoy_type' => Constants::DEFAULT_DECOY_MODE,
    ], 'Verificação concluída');
    
} catch (Throwable $e) {
    error_log("Coercion check error: " . $e->getMessage());
    Response::error('Erro interno do servidor', Constants::ERROR_CODES['SERVER_ERROR']);
}