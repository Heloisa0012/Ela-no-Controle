<?php
/**
 * Ela no Controle - Register Endpoint
 * Creates new user with onboarding data
 */

use ElaNoControle\Config\Database;
use ElaNoControle\Utils\Response;
use ElaNoControle\Utils\Validator;
use ElaNoControle\Utils\Security;
use ElaNoControle\Config\Constants;

$input = json_decode(file_get_contents('php://input'), true) ?? [];

// Validate required fields
$nomeCompleto = Validator::name($input['nome_completo'] ?? '');
$email = Validator::email($input['email'] ?? '');
$password = $input['password'] ?? '';
$passwordConfirm = $input['password_confirm'] ?? '';
$telefone = Validator::phone($input['telefone'] ?? '');
$dataNascimento = Validator::date($input['data_nascimento'] ?? '');
$pinCoacao = $input['pin_coacao'] ?? '';

$errors = [];

if (!$nomeCompleto) $errors['nome_completo'] = 'Nome completo é obrigatório';
if (!$email) $errors['email'] = 'Email inválido';
if ($password !== $passwordConfirm) $errors['password_confirm'] = 'Senhas não coincidem';
$pwdCheck = Validator::password($password);
if (!$pwdCheck['valid']) $errors['password'] = $pwdCheck['errors'];
if ($telefone && !$telefone) $errors['telefone'] = 'Telefone inválido (use DDD + número)';
if ($dataNascimento && !$dataNascimento) $errors['data_nascimento'] = 'Data inválida (YYYY-MM-DD)';
if ($pinCoacao && !Validator::pin($pinCoacao)) $errors['pin_coacao'] = 'PIN de coação deve ter 4-6 dígitos';

if (!empty($errors)) {
    Response::validationError($errors);
}

$pdo = Database::getInstance();

try {
    // Check if email exists
    $stmt = $pdo->prepare("SELECT 1 FROM usuarios WHERE email = ? AND deleted_at IS NULL");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        Response::conflict('Email já cadastrado');
    }
    
    // Hash passwords
    $passwordHash = Security::hashPassword($password);
    $pinHash = $pinCoacao ? Security::hashPassword($pinCoacao) : null;
    
    // Begin transaction
    Database::beginTransaction();
    
    // Insert user
    $stmt = $pdo->prepare(
        "INSERT INTO usuarios (nome_completo, email, telefone, senha_hash, pin_coacao_hash, data_nascimento) 
         VALUES (?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$nomeCompleto, $email, $telefone, $passwordHash, $pinHash, $dataNascimento]);
    $userId = $pdo->lastInsertId();
    
    // Insert default preferences
    $stmt = $pdo->prepare(
        "INSERT INTO preferencias_usuario (usuario_id, idioma, tema, auto_logout_minutos) 
         VALUES (?, ?, ?, ?)"
    );
    $stmt->execute([$userId, Constants::DEFAULT_LANGUAGE, Constants::DEFAULT_THEME, Constants::SESSION_INACTIVITY_MINUTES]);
    
    // Insert empty funil record
    $stmt = $pdo->prepare("INSERT INTO funil_sociodemografico (usuario_id, etapa_atual) VALUES (?, 1)");
    $stmt->execute([$userId]);
    
    Database::commit();
    
    // Log activity
    Security::logActivity($userId, 'register', 'auth', 'Nova conta criada', ['email' => $email]);
    
    // Create session
    $token = Security::createSession($userId, Security::getClientIp(), Security::getUserAgent(), true);
    
    Response::success([
        'user' => [
            'id' => $userId,
            'nome_completo' => $nomeCompleto,
            'email' => $email,
        ],
        'token' => $token,
        'expires_in' => Constants::TOKEN_EXPIRY_REMEMBER_HOURS * 3600,
    ], 'Conta criada com sucesso', Constants::HTTP_CREATED);
    
} catch (Throwable $e) {
    Database::rollback();
    error_log("Register error: " . $e->getMessage());
    Response::error('Erro ao criar conta', Constants::ERROR_CODES['SERVER_ERROR']);
}