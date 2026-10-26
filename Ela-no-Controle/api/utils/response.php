<?php
/**
 * Ela no Controle - API Response Helper
 * Standardized JSON responses
 */

declare(strict_types=1);

namespace ElaNoControle\Utils;

use ElaNoControle\Config\Constants;

class Response
{
    /**
     * Send successful response
     */
    public static function success(
        mixed $data = null,
        string $message = 'Operação realizada com sucesso',
        int $statusCode = Constants::HTTP_OK,
        array $meta = []
    ): void {
        self::send([
            'success' => true,
            'message' => $message,
            'data' => $data,
            'meta' => $meta,
        ], $statusCode);
    }

    /**
     * Send error response
     */
    public static function error(
        string $message = 'Erro interno do servidor',
        string $code = Constants::ERROR_CODES['SERVER_ERROR'],
        int $statusCode = Constants::HTTP_INTERNAL_ERROR,
        mixed $details = null
    ): void {
        self::send([
            'success' => false,
            'message' => $message,
            'error' => [
                'code' => $code,
                'details' => $details,
            ],
        ], $statusCode);
    }

    /**
     * Send validation error response
     */
    public static function validationError(
        array $errors,
        string $message = 'Dados inválidos'
    ): void {
        self::send([
            'success' => false,
            'message' => $message,
            'error' => [
                'code' => Constants::ERROR_CODES['VALIDATION_ERROR'],
                'details' => $errors,
            ],
        ], Constants::HTTP_UNPROCESSABLE);
    }

    /**
     * Send unauthorized response
     */
    public static function unauthorized(string $message = 'Não autorizado'): void
    {
        self::error($message, Constants::ERROR_CODES['UNAUTHORIZED'], Constants::HTTP_UNAUTHORIZED);
    }

    /**
     * Send forbidden response
     */
    public static function forbidden(string $message = 'Acesso negado'): void
    {
        self::error($message, Constants::ERROR_CODES['FORBIDDEN'], Constants::HTTP_FORBIDDEN);
    }

    /**
     * Send not found response
     */
    public static function notFound(string $message = 'Recurso não encontrado'): void
    {
        self::error($message, Constants::ERROR_CODES['NOT_FOUND'], Constants::HTTP_NOT_FOUND);
    }

    /**
     * Send conflict response
     */
    public static function conflict(string $message = 'Conflito de dados'): void
    {
        self::error($message, Constants::ERROR_CODES['CONFLICT'], Constants::HTTP_CONFLICT);
    }

    /**
     * Send rate limited response
     */
    public static function rateLimited(string $message = 'Muitas requisições. Tente novamente mais tarde.'): void
    {
        self::error($message, Constants::ERROR_CODES['RATE_LIMITED'], Constants::HTTP_TOO_MANY_REQUESTS);
    }

    /**
     * Send paginated response
     */
    public static function paginated(
        array $data,
        int $total,
        int $page,
        int $perPage,
        string $message = 'Lista recuperada com sucesso'
    ): void {
        $totalPages = (int)ceil($total / $perPage);
        
        self::send([
            'success' => true,
            'message' => $message,
            'data' => $data,
            'meta' => [
                'pagination' => [
                    'current_page' => $page,
                    'per_page' => $perPage,
                    'total' => $total,
                    'total_pages' => $totalPages,
                    'has_next' => $page < $totalPages,
                    'has_prev' => $page > 1,
                ],
            ],
        ], Constants::HTTP_OK, [
            'X-Total-Count' => (string)$total,
            'X-Page-Count' => (string)$totalPages,
            'X-Current-Page' => (string)$page,
        ]);
    }

    /**
     * Send coercion mode response (fake data for panic PIN)
     */
    public static function coercionMode(array $decoyData = []): void
    {
        self::send([
            'success' => true,
            'message' => 'Bem-vinda ao Modo Manequim',
            'data' => $decoyData,
            'meta' => [
                'coercion_mode' => true,
                'decoy_type' => 'clima',
            ],
        ], Constants::HTTP_OK);
    }

    /**
     * Internal send method
     */
    private static function send(array $payload, int $statusCode, array $headers = []): void
    {
        // Apply CORS headers
        \ElaNoControle\Config\Cors::apply();
        
        // Set custom headers
        foreach ($headers as $key => $value) {
            header("$key: $value");
        }
        
        // Set content type and status
        header('Content-Type: application/json; charset=utf-8');
        http_response_code($statusCode);
        
        // Encode and output
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }
}