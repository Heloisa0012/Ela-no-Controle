<?php
/**
 * Ela no Controle - Application Constants
 * Centralized configuration values
 */

declare(strict_types=1);

namespace ElaNoControle\Config;

class Constants
{
    // JWT/Token Configuration
    public const TOKEN_LENGTH = 64;
    public const TOKEN_EXPIRY_HOURS = 24;
    public const TOKEN_EXPIRY_REMEMBER_HOURS = 720; // 30 days
    public const REFRESH_TOKEN_EXPIRY_DAYS = 30;
    
    // Security
    public const BCRYPT_COST = 12;
    public const MAX_LOGIN_ATTEMPTS = 5;
    public const LOCKOUT_DURATION_MINUTES = 15;
    public const SESSION_INACTIVITY_MINUTES = 2;
    
    // Pagination
    public const DEFAULT_PAGE_SIZE = 20;
    public const MAX_PAGE_SIZE = 100;
    
    // File Upload
    public const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    public const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    public const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'doc', 'docx'];
    
    // Encryption
    public const ENCRYPTION_ALGO = 'aes-256-gcm';
    public const ENCRYPTION_KEY_LENGTH = 32;
    public const IV_LENGTH = 16;
    public const TAG_LENGTH = 16;
    
    // Hash Verification
    public const HASH_ALGO = 'sha256';
    
    // API Versioning
    public const API_VERSION = 'v1';
    public const API_PREFIX = '/api/' . self::API_VERSION;
    
    // Module Names
    public const MODULES = [
        'auth' => 'Autenticação',
        'financas' => 'Caixa de Transição',
        'metas' => 'Micro-Metas',
        'saude' => 'Saúde Íntima',
        'rede_apoio' => 'Rede de Apoio',
        'mural' => 'Mural de Capacitação',
        'logistica' => 'Logística de Transporte',
        'cofre' => 'Cofre de Documentos',
        'preferencias' => 'Preferências',
        'funil' => 'Funil Sociodemográfico',
    ];
    
    // Error Codes
    public const ERROR_CODES = [
        'VALIDATION_ERROR' => 'VALIDATION_ERROR',
        'UNAUTHORIZED' => 'UNAUTHORIZED',
        'FORBIDDEN' => 'FORBIDDEN',
        'NOT_FOUND' => 'NOT_FOUND',
        'CONFLICT' => 'CONFLICT',
        'RATE_LIMITED' => 'RATE_LIMITED',
        'SERVER_ERROR' => 'SERVER_ERROR',
        'DB_ERROR' => 'DB_ERROR',
        'TOKEN_EXPIRED' => 'TOKEN_EXPIRED',
        'TOKEN_INVALID' => 'TOKEN_INVALID',
        'FILE_TOO_LARGE' => 'FILE_TOO_LARGE',
        'INVALID_FILE_TYPE' => 'INVALID_FILE_TYPE',
        'ENCRYPTION_ERROR' => 'ENCRYPTION_ERROR',
        'COERCION_MODE' => 'COERCION_MODE',
    ];
    
    // HTTP Status Codes
    public const HTTP_OK = 200;
    public const HTTP_CREATED = 201;
    public const HTTP_NO_CONTENT = 204;
    public const HTTP_BAD_REQUEST = 400;
    public const HTTP_UNAUTHORIZED = 401;
    public const HTTP_FORBIDDEN = 403;
    public const HTTP_NOT_FOUND = 404;
    public const HTTP_CONFLICT = 409;
    public const HTTP_UNPROCESSABLE = 422;
    public const HTTP_TOO_MANY_REQUESTS = 429;
    public const HTTP_INTERNAL_ERROR = 500;
    public const HTTP_SERVICE_UNAVAILABLE = 503;
    
    // Coercion/Panic Mode
    public const COERCION_REDIRECT_URL = 'https://www.google.com';
    public const DECOY_MODES = ['clima', 'bloco_notas', 'calculadora'];
    public const DEFAULT_DECOY_MODE = 'clima';
    
    // Languages
    public const SUPPORTED_LANGUAGES = ['pt-BR', 'en-US', 'es-ES'];
    public const DEFAULT_LANGUAGE = 'pt-BR';
    
    // Themes
    public const THEMES = ['light', 'dark', 'system'];
    public const DEFAULT_THEME = 'system';
    
    // Font Sizes
    public const FONT_SIZES = ['pequeno', 'medio', 'grande', 'extra_grande'];
    public const DEFAULT_FONT_SIZE = 'medio';
    
    // Financial Categories
    public const FINANCE_CATEGORIES = [
        'entrada' => ['beneficio', 'trabalho', 'doacao', 'outros'],
        'saida' => ['alimentacao', 'transporte', 'moradia', 'saude', 'educacao', 'lazer', 'outros'],
    ];
    
    // Health Record Types
    public const HEALTH_RECORD_TYPES = [
        'ciclo_menstrual',
        'sintoma',
        'consulta',
        'exame',
        'medicamento',
        'contraceptivo',
        'gravidez',
        'outro',
    ];
    
    // Support Network Types
    public const SUPPORT_NETWORK_TYPES = [
        'delegacia',
        'abrigo',
        'ubs',
        'cras',
        'creas',
        'defensoria',
        'mp',
        'ong',
        'disque_180',
        'outro',
    ];
    
    // Document Types
    public const DOCUMENT_TYPES = [
        'rg',
        'cpf',
        'certidao_nascimento',
        'certidao_casamento',
        'certidao_divorcio',
        'comprovante_residencia',
        'titulo_eleitor',
        'carteira_trabalho',
        'cnh',
        'laudo_medico',
        'medida_protetiva',
        'boletim_ocorrencia',
        'outro',
    ];
    
    // Goal Categories
    public const GOAL_CATEGORIES = [
        'emergencia',
        'educacao',
        'saude',
        'moradia',
        'empreendedorismo',
        'livre',
    ];
    
    // Transport Benefits
    public const TRANSPORT_BENEFITS = [
        'passe_livre',
        'bilhete_unico',
        'gratuidade_idoso',
        'gratuidade_pcd',
        'meia_passagem',
        'outro',
    ];
    
    // Mural Types
    public const MURAL_TYPES = [
        'vaga_afirmativa',
        'curso_gratuito',
        'workshop',
        'mentoria',
        'feira_emprego',
    ];
    
    // Target Audiences
    public const TARGET_AUDIENCES = [
        'mulheres',
        'mulheres_negras',
        'mulheres_trans',
        'lgbtqia',
        'pcd',
        'maes_solo',
        'geral',
    ];
}