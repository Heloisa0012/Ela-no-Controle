<?php
/**
 * Ela no Controle - Security Utilities
 * Encryption, Token Generation, Hash Verification
 */

declare(strict_types=1);

namespace ElaNoControle\Utils;

use ElaNoControle\Config\Constants;
use ElaNoControle\Config\Database;

class Security
{
    /**
     * Generate secure random token
     */
    public static function generateToken(int $length = Constants::TOKEN_LENGTH): string
    {
        return bin2hex(random_bytes($length / 2));
    }

    /**
     * Generate secure random string (alphanumeric)
     */
    public static function generateRandomString(int $length = 32): string
    {
        $chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        $bytes = random_bytes($length);
        $result = '';
        for ($i = 0; $i < $length; $i++) {
            $result .= $chars[$bytes[$i] % strlen($chars)];
        }
        return $result;
    }

    /**
     * Hash password using BCRYPT
     */
    public static function hashPassword(string $password): string
    {
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => Constants::BCRYPT_COST]);
    }

    /**
     * Verify password against hash
     */
    public static function verifyPassword(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    /**
     * Check if password hash needs rehash
     */
    public static function needsRehash(string $hash): bool
    {
        return password_needs_rehash($hash, PASSWORD_BCRYPT, ['cost' => Constants::BCRYPT_COST]);
    }

    /**
     * Rehash password if needed
     */
    public static function rehashPassword(string $password, string $currentHash): ?string
    {
        if (self::needsRehash($currentHash)) {
            return self::hashPassword($password);
        }
        return null;
    }

    /**
     * Encrypt data using AES-256-GCM
     */
    public static function encrypt(string $data, string $key): string
    {
        $iv = random_bytes(Constants::IV_LENGTH);
        $ciphertext = openssl_encrypt(
            $data,
            Constants::ENCRYPTION_ALGO,
            $key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag
        );
        
        if ($ciphertext === false) {
            throw new \RuntimeException('Encryption failed');
        }
        
        // Return IV + Ciphertext + Tag (all Base64 encoded)
        return base64_encode($iv . $ciphertext . $tag);
    }

    /**
     * Decrypt data using AES-256-GCM
     */
    public static function decrypt(string $encryptedData, string $key): string
    {
        $data = base64_decode($encryptedData, true);
        if ($data === false) {
            throw new \RuntimeException('Invalid encrypted data');
        }
        
        $iv = substr($data, 0, Constants::IV_LENGTH);
        $tag = substr($data, -Constants::TAG_LENGTH);
        $ciphertext = substr($data, Constants::IV_LENGTH, -Constants::TAG_LENGTH);
        
        $plaintext = openssl_decrypt(
            $ciphertext,
            Constants::ENCRYPTION_ALGO,
            $key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag
        );
        
        if ($plaintext === false) {
            throw new \RuntimeException('Decryption failed - data may be corrupted or key is wrong');
        }
        
        return $plaintext;
    }

    /**
     * Generate encryption key from password (PBKDF2)
     */
    public static function deriveKey(string $password, string $salt = ''): string
    {
        if (empty($salt)) {
            $salt = random_bytes(32);
        }
        
        $key = hash_pbkdf2('sha256', $password, $salt, 100000, Constants::ENCRYPTION_KEY_LENGTH, true);
        return base64_encode($salt . $key);
    }

    /**
     * Extract key from derived key string
     */
    public static function extractKey(string $derivedKey): string
    {
        $data = base64_decode($derivedKey, true);
        return substr($data, 32, Constants::ENCRYPTION_KEY_LENGTH);
    }

    /**
     * Hash data for integrity verification (SHA-256)
     */
    public static function hashData(string $data): string
    {
        return hash(Constants::HASH_ALGO, $data);
    }

    /**
     * Verify data integrity
     */
    public static function verifyIntegrity(string $data, string $expectedHash): bool
    {
        return hash_equals(hash(Constants::HASH_ALGO, $data), $expectedHash);
    }

    /**
     * Constant-time string comparison
     */
    public static function compareStrings(string $a, string $b): bool
    {
        return hash_equals($a, $b);
    }

    /**
     * Create session token and store in database
     */
    public static function createSession(
        int $userId,
        string $ipAddress = '',
        string $userAgent = '',
        bool $rememberMe = false,
        bool $decoyMode = false
    ): ?string {
        $pdo = Database::getInstance();
        $token = self::generateToken();
        $expiryHours = $rememberMe ? Constants::TOKEN_EXPIRY_REMEMBER_HOURS : Constants::TOKEN_EXPIRY_HOURS;
        $expiresAt = (new \DateTime())->modify("+{$expiryHours} hours")->format('Y-m-d H:i:s');
        
        try {
            $stmt = $pdo->prepare(
                "INSERT INTO sessoes (usuario_id, token, ip_address, user_agent, modo_manequim, expira_em) 
                 VALUES (?, ?, ?, ?, ?, ?)"
            );
            $stmt->execute([$userId, $token, $ipAddress, $userAgent, $decoyMode ? 1 : 0, $expiresAt]);
            return $token;
        } catch (\PDOException $e) {
            error_log("Failed to create session: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Validate session token
     */
    public static function validateSession(string $token): ?array
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare(
                "SELECT s.*, u.ativo, u.modo_manequim_ativo 
                 FROM sessoes s 
                 JOIN usuarios u ON s.usuario_id = u.id 
                 WHERE s.token = ? AND s.revogada = 0 AND s.expira_em > NOW() AND u.ativo = 1"
            );
            $stmt->execute([$token]);
            $session = $stmt->fetch();
            
            if ($session) {
                // Update last activity
                $pdo->prepare("UPDATE sessoes SET ultima_atividade = NOW() WHERE token = ?")->execute([$token]);
            }
            
            return $session ?: null;
        } catch (\PDOException $e) {
            error_log("Session validation failed: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Revoke session (logout)
     */
    public static function revokeSession(string $token): bool
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("UPDATE sessoes SET revogada = 1 WHERE token = ?");
            return $stmt->execute([$token]);
        } catch (\PDOException $e) {
            error_log("Failed to revoke session: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Revoke all user sessions except current
     */
    public static function revokeOtherSessions(int $userId, string $currentToken): bool
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("UPDATE sessoes SET revogada = 1 WHERE usuario_id = ? AND token != ?");
            return $stmt->execute([$userId, $currentToken]);
        } catch (\PDOException $e) {
            error_log("Failed to revoke other sessions: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Clean expired sessions
     */
    public static function cleanExpiredSessions(): int
    {
        $pdo = Database::getInstance();
        
        try {
            $stmt = $pdo->prepare("DELETE FROM sessoes WHERE expira_em < NOW() OR revogada = 1");
            $stmt->execute();
            return $stmt->rowCount();
        } catch (\PDOException $e) {
            error_log("Failed to clean sessions: " . $e->getMessage());
            return 0;
        }
    }

    /**
     * Get client IP address
     */
    public static function getClientIp(): string
    {
        $headers = ['HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'HTTP_CLIENT_IP'];
        
        foreach ($headers as $header) {
            if (!empty($_SERVER[$header])) {
                $ips = explode(',', $_SERVER[$header]);
                return trim($ips[0]);
            }
        }
        
        return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    }

    /**
     * Get user agent
     */
    public static function getUserAgent(): string
    {
        return $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
    }

    /**
     * Generate device fingerprint
     */
    public static function generateDeviceFingerprint(): string
    {
        $components = [
            $_SERVER['HTTP_USER_AGENT'] ?? '',
            $_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '',
            $_SERVER['HTTP_ACCEPT_ENCODING'] ?? '',
            $_SERVER['HTTP_ACCEPT'] ?? '',
        ];
        
        return hash('sha256', implode('|', $components));
    }

    /**
     * Check if request is from trusted origin
     */
    public static function isTrustedOrigin(): bool
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        return \ElaNoControle\Config\Cors::isLocalNetwork($origin) || in_array($origin, \ElaNoControle\Config\Cors::ALLOWED_ORIGINS, true);
    }

    /**
     * Rate limiting check (simple in-memory, use Redis in production)
     */
    public static function checkRateLimit(string $key, int $maxRequests = 60, int $windowSeconds = 60): bool
    {
        // For production, use Redis or database
        // This is a simple file-based implementation for XAMPP
        $cacheFile = sys_get_temp_dir() . '/rate_limit_' . hash('sha256', $key) . '.json';
        
        $now = time();
        $data = ['requests' => [], 'window_start' => $now];
        
        if (file_exists($cacheFile)) {
            $content = file_get_contents($cacheFile);
            $data = json_decode($content, true) ?? $data;
        }
        
        // Clean old requests
        $data['requests'] = array_filter($data['requests'], fn($ts) => $now - $ts < $windowSeconds);
        
        if (count($data['requests']) >= $maxRequests) {
            return false;
        }
        
        $data['requests'][] = $now;
        file_put_contents($cacheFile, json_encode($data), LOCK_EX);
        
        return true;
    }

    /**
     * Sanitize filename for secure storage
     */
    public static function sanitizeFilename(string $filename): string
    {
        $filename = basename($filename);
        $filename = preg_replace('/[^a-zA-Z0-9._-]/', '_', $filename);
        $filename = substr($filename, 0, 255);
        
        // Prevent double extensions
        $parts = explode('.', $filename);
        if (count($parts) > 2) {
            $ext = array_pop($parts);
            $filename = implode('.', $parts) . '.' . $ext;
        }
        
        return $filename;
    }
}