<?php
/**
 * Ela no Controle - Input Validator
 * Server-side validation with sanitization
 */

declare(strict_types=1);

namespace ElaNoControle\Utils;

class Validator
{
    /**
     * Validate and sanitize email
     */
    public static function email(string $email): ?string
    {
        $email = trim(strtolower($email));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return null;
        }
        if (strlen($email) > 255) {
            return null;
        }
        return $email;
    }

    /**
     * Validate password strength
     */
    public static function password(string $password): array
    {
        $errors = [];
        
        if (strlen($password) < 8) {
            $errors[] = 'Senha deve ter no mínimo 8 caracteres';
        }
        if (strlen($password) > 128) {
            $errors[] = 'Senha deve ter no máximo 128 caracteres';
        }
        if (!preg_match('/[A-Z]/', $password)) {
            $errors[] = 'Senha deve conter pelo menos uma letra maiúscula';
        }
        if (!preg_match('/[a-z]/', $password)) {
            $errors[] = 'Senha deve conter pelo menos uma letra minúscula';
        }
        if (!preg_match('/[0-9]/', $password)) {
            $errors[] = 'Senha deve conter pelo menos um número';
        }
        if (!preg_match('/[^A-Za-z0-9]/', $password)) {
            $errors[] = 'Senha deve conter pelo menos um caractere especial';
        }
        
        return [
            'valid' => empty($errors),
            'errors' => $errors,
        ];
    }

    /**
     * Validate PIN (4-6 digits)
     */
    public static function pin(string $pin): bool
    {
        return preg_match('/^\d{4,6}$/', $pin) === 1;
    }

    /**
     * Validate name
     */
    public static function name(string $name, int $maxLength = 180): ?string
    {
        $name = trim($name);
        $name = preg_replace('/\s+/', ' ', $name); // Normalize whitespace
        
        if (empty($name) || strlen($name) > $maxLength) {
            return null;
        }
        
        // Allow letters, spaces, hyphens, accents
        if (!preg_match('/^[\p{L}\s\-\'\.]+$/u', $name)) {
            return null;
        }
        
        return $name;
    }

    /**
     * Validate phone (Brazilian format)
     */
    public static function phone(string $phone): ?string
    {
        $phone = preg_replace('/\D/', '', $phone);
        
        // Brazilian phone: 10 or 11 digits (with DDD)
        if (strlen($phone) !== 10 && strlen($phone) !== 11) {
            return null;
        }
        
        // Valid DDDs (11-99)
        $ddd = (int)substr($phone, 0, 2);
        if ($ddd < 11 || $ddd > 99) {
            return null;
        }
        
        return $phone;
    }

    /**
     * Validate CPF (Brazilian ID) - returns hashed version for storage
     */
    public static function cpf(string $cpf): ?string
    {
        $cpf = preg_replace('/\D/', '', $cpf);
        
        if (strlen($cpf) !== 11) {
            return null;
        }
        
        // Check for all same digits
        if (preg_match('/^(\d)\1{10}$/', $cpf)) {
            return null;
        }
        
        // Validate check digits
        for ($t = 9; $t < 11; $t++) {
            $sum = 0;
            for ($i = 0; $i < $t; $i++) {
                $sum += (int)$cpf[$i] * ($t + 1 - $i);
            }
            $digit = ($sum * 10) % 11;
            $digit = $digit === 10 ? 0 : $digit;
            if ((int)$cpf[$t] !== $digit) {
                return null;
            }
        }
        
        // Return hash for LGPD compliance
        return hash('sha256', $cpf . 'ELA_NO_CONTROLE_SALT_2026');
    }

    /**
     * Validate date
     */
    public static function date(string $date, string $format = 'Y-m-d'): ?string
    {
        $d = \DateTime::createFromFormat($format, $date);
        if (!$d || $d->format($format) !== $date) {
            return null;
        }
        return $date;
    }

    /**
     * Validate positive decimal (currency)
     */
    public static function currency(string|float $value): ?float
    {
        $value = (float)str_replace(',', '.', (string)$value);
        if ($value < 0 || !is_finite($value)) {
            return null;
        }
        return round($value, 2);
    }

    /**
     * Validate positive integer
     */
    public static function positiveInt(int|string $value, int $max = PHP_INT_MAX): ?int
    {
        $value = (int)$value;
        if ($value <= 0 || $value > $max) {
            return null;
        }
        return $value;
    }

    /**
     * Validate enum value
     */
    public static function enum(string $value, array $allowedValues): ?string
    {
        $value = strtolower(trim($value));
        return in_array($value, $allowedValues, true) ? $value : null;
    }

    /**
     * Validate JSON string
     */
    public static function json(string $json): ?array
    {
        $decoded = json_decode($json, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            return null;
        }
        return $decoded;
    }

    /**
     * Validate Base64 string
     */
    public static function base64(string $base64): ?string
    {
        // Remove data URI prefix if present
        if (str_starts_with($base64, 'data:')) {
            $base64 = preg_replace('/^data:[^;]+;base64,/', '', $base64);
        }
        
        $decoded = base64_decode($base64, true);
        if ($decoded === false) {
            return null;
        }
        
        // Re-encode to normalize
        return base64_encode($decoded);
    }

    /**
     * Validate file upload
     */
    public static function file(array $file, array $allowedTypes = [], int $maxSize = 0): array
    {
        $errors = [];
        
        if ($file['error'] !== UPLOAD_ERR_OK) {
            $errors[] = 'Erro no upload do arquivo';
            return ['valid' => false, 'errors' => $errors];
        }
        
        if ($maxSize > 0 && $file['size'] > $maxSize) {
            $errors[] = 'Arquivo excede o tamanho máximo permitido';
        }
        
        if (!empty($allowedTypes)) {
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $mimeType = finfo_file($finfo, $file['tmp_name']);
            finfo_close($finfo);
            
            if (!in_array($mimeType, $allowedTypes, true)) {
                $errors[] = 'Tipo de arquivo não permitido';
            }
        }
        
        // Check extension
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'doc', 'docx'], true)) {
            $errors[] = 'Extensão de arquivo não permitida';
        }
        
        return [
            'valid' => empty($errors),
            'errors' => $errors,
            'mime_type' => $mimeType ?? '',
            'extension' => $extension,
        ];
    }

    /**
     * Sanitize string for safe output
     */
    public static function sanitize(string $string, int $maxLength = 0): string
    {
        $string = trim($string);
        $string = htmlspecialchars($string, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        
        if ($maxLength > 0 && strlen($string) > $maxLength) {
            $string = mb_substr($string, 0, $maxLength, 'UTF-8');
        }
        
        return $string;
    }

    /**
     * Sanitize for database (remove null bytes, control chars)
     */
    public static function sanitizeDb(string $string): string
    {
        $string = str_replace("\0", '', $string);
        $string = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $string);
        return $string;
    }

    /**
     * Validate UUID v4
     */
    public static function uuid(string $uuid): ?string
    {
        $pattern = '/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i';
        return preg_match($pattern, $uuid) === 1 ? strtolower($uuid) : null;
    }

    /**
     * Validate pagination params
     */
    public static function pagination(int|string $page = 1, int|string $perPage = 20, int $maxPerPage = 100): array
    {
        $page = max(1, (int)$page);
        $perPage = min(max(1, (int)$perPage), $maxPerPage);
        
        return ['page' => $page, 'per_page' => $perPage];
    }

    /**
     * Validate coordinates (lat, lng)
     */
    public static function coordinates(float|string $lat, float|string $lng): ?array
    {
        $lat = (float)$lat;
        $lng = (float)$lng;
        
        if ($lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
            return null;
        }
        
        return ['lat' => $lat, 'lng' => $lng];
    }
}