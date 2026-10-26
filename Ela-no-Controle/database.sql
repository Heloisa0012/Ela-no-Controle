-- =====================================================
-- ELA NO CONTROLE - DATABASE SCHEMA
-- Projeto Governamental para Autonomia da Mulher
-- Versão: 1.0.0 | Compatível com MySQL 8.0+ / MariaDB 10.5+
-- =====================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";

-- -----------------------------------------------------
-- DATABASE CREATION
-- -----------------------------------------------------
CREATE DATABASE IF NOT EXISTS `ela_no_controle` 
    DEFAULT CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;

USE `ela_no_controle`;

-- -----------------------------------------------------
-- TABLE: usuarios (Core Authentication & Profile)
-- -----------------------------------------------------
CREATE TABLE `usuarios` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `uuid` CHAR(36) NOT NULL DEFAULT (UUID()),
    `nome_completo` VARCHAR(180) NOT NULL,
    `nome_social` VARCHAR(180) DEFAULT NULL,
    `email` VARCHAR(255) DEFAULT NULL,
    `telefone` VARCHAR(20) DEFAULT NULL,
    `senha_hash` VARCHAR(255) NOT NULL,
    `pin_coacao_hash` VARCHAR(255) DEFAULT NULL COMMENT 'Hash do PIN de pânico (Modo Manequim)',
    `data_nascimento` DATE DEFAULT NULL,
    `cpf_hash` VARCHAR(255) DEFAULT NULL COMMENT 'CPF hashmado para LGPD',
    `foto_perfil` LONGTEXT DEFAULT NULL COMMENT 'Base64 da foto',
    `ativo` TINYINT(1) NOT NULL DEFAULT 1,
    `ultimo_login` TIMESTAMP NULL DEFAULT NULL,
    `tentativas_login` TINYINT(1) NOT NULL DEFAULT 0,
    `bloqueado_ate` TIMESTAMP NULL DEFAULT NULL,
    `modo_manequim_ativo` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_usuarios_uuid` (`uuid`),
    UNIQUE KEY `uk_usuarios_email` (`email`),
    KEY `idx_usuarios_ativo` (`ativo`),
    KEY `idx_usuarios_deleted` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela principal de usuários';

-- -----------------------------------------------------
-- TABLE: funil_sociodemografico (Onboarding Data)
-- -----------------------------------------------------
CREATE TABLE `funil_sociodemografico` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `raca_cor` ENUM('branca','preta','parda','amarela','indigena','prefiro_nao_dizer') DEFAULT 'prefiro_nao_dizer',
    `escolaridade` ENUM('sem_instrucao','fundamental_incompleto','fundamental_completo','medio_incompleto','medio_completo','superior_incompleto','superior_completo','pos_graduacao') DEFAULT NULL,
    `ocupacao` VARCHAR(120) DEFAULT NULL,
    `renda_familiar` DECIMAL(12,2) DEFAULT NULL,
    `composicao_familiar` ENUM('sozinha','com_parceiro','com_filhos','com_pais','outros') DEFAULT NULL,
    `quantidade_filhos` TINYINT UNSIGNED DEFAULT 0,
    `possui_deficiencia` TINYINT(1) DEFAULT 0,
    `tipo_deficiencia` VARCHAR(100) DEFAULT NULL,
    `recebe_beneficio` TINYINT(1) DEFAULT 0,
    `tipo_beneficio` VARCHAR(100) DEFAULT NULL,
    `moradia` ENUM('propria','alugada','cedida','ocupacao','situacao_rua') DEFAULT NULL,
    `acesso_internet` ENUM('wifi_casa','dados_moveis','lan_house','inexistente') DEFAULT NULL,
    `conhece_direitos` TINYINT(1) DEFAULT 0,
    `ja_sofreu_violencia` TINYINT(1) DEFAULT 0,
    `tipo_violencia` SET('fisica','psicologica','sexual','patrimonial','moral') DEFAULT NULL,
    `possui_medida_protetiva` TINYINT(1) DEFAULT 0,
    `etapa_atual` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1 a 5 - progresso do onboarding',
    `concluido` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_funil_usuario` (`usuario_id`),
    CONSTRAINT `fk_funil_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Dados sociodemográficos do funil de onboarding';

-- -----------------------------------------------------
-- TABLE: preferencias_usuario (Settings & Accessibility)
-- -----------------------------------------------------
CREATE TABLE `preferencias_usuario` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `idioma` ENUM('pt-BR','en-US','es-ES') NOT NULL DEFAULT 'pt-BR',
    `tema` ENUM('light','dark','system') NOT NULL DEFAULT 'system',
    `modo_camuflagem` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Ativa interface disfarçada',
    `tema_camufado` ENUM('clima','bloco_notas','calculadora') DEFAULT 'clima',
    `fonte_tamanho` ENUM('pequeno','medio','grande','extra_grande') NOT NULL DEFAULT 'medio',
    `alto_contraste` TINYINT(1) NOT NULL DEFAULT 0,
    `reduzir_movimento` TINYINT(1) NOT NULL DEFAULT 0,
    `leitor_tela_ativo` TINYINT(1) NOT NULL DEFAULT 0,
    `notificacoes_push` TINYINT(1) NOT NULL DEFAULT 1,
    `notificacoes_email` TINYINT(1) NOT NULL DEFAULT 0,
    `notificacoes_sms` TINYINT(1) NOT NULL DEFAULT 0,
    `auto_logout_minutos` TINYINT UNSIGNED NOT NULL DEFAULT 2 COMMENT 'Tempo de inatividade para logout (minutos)',
    `redirecionar_fuga_para` VARCHAR(255) NOT NULL DEFAULT 'https://www.google.com',
    `biometria_ativa` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_prefs_usuario` (`usuario_id`),
    CONSTRAINT `fk_prefs_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Preferências de acessibilidade, idioma e segurança';

-- -----------------------------------------------------
-- TABLE: financas_caixa_transicao (Financial Module)
-- -----------------------------------------------------
CREATE TABLE `financas_caixa_transicao` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `tipo` ENUM('entrada','saida') NOT NULL,
    `categoria` ENUM('alimentacao','transporte','moradia','saude','educacao','lazer','outros','beneficio','trabalho','doacao') NOT NULL,
    `subcategoria` VARCHAR(80) DEFAULT NULL,
    `descricao` VARCHAR(255) NOT NULL,
    `valor` DECIMAL(12,2) NOT NULL,
    `data_lancamento` DATE NOT NULL,
    `data_vencimento` DATE DEFAULT NULL,
    `pago` TINYINT(1) NOT NULL DEFAULT 0,
    `recorrente` TINYINT(1) NOT NULL DEFAULT 0,
    `frequencia_recorrencia` ENUM('diaria','semanal','quinzenal','mensal','anual') DEFAULT NULL,
    `comprovante_base64` LONGTEXT DEFAULT NULL COMMENT 'Nota fiscal/comprovante em Base64',
    `tags` JSON DEFAULT NULL,
    `observacoes` TEXT DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `idx_financas_usuario_data` (`usuario_id`, `data_lancamento`),
    KEY `idx_financas_tipo_categoria` (`tipo`, `categoria`),
    KEY `idx_financas_deleted` (`deleted_at`),
    CONSTRAINT `fk_financas_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Caixa de Transição - Controle financeiro';

-- -----------------------------------------------------
-- TABLE: metas_financeiras (Gamified Goals)
-- -----------------------------------------------------
CREATE TABLE `metas_financeiras` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `titulo` VARCHAR(120) NOT NULL,
    `descricao` TEXT DEFAULT NULL,
    `valor_objetivo` DECIMAL(12,2) NOT NULL,
    `valor_atual` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `data_inicio` DATE NOT NULL,
    `data_fim` DATE NOT NULL,
    `categoria` ENUM('emergencia','educacao','saude','moradia','empreendedorismo','livre') NOT NULL DEFAULT 'livre',
    `icone` VARCHAR(50) DEFAULT 'target',
    `cor` VARCHAR(7) DEFAULT '#3B82F6',
    `concluida` TINYINT(1) NOT NULL DEFAULT 0,
    `data_conclusao` TIMESTAMP NULL DEFAULT NULL,
    `recompensa` VARCHAR(255) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `idx_metas_usuario` (`usuario_id`),
    KEY `idx_metas_concluida` (`concluida`),
    KEY `idx_metas_deleted` (`deleted_at`),
    CONSTRAINT `fk_metas_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Micro-metas gamificadas para autonomia financeira';

-- -----------------------------------------------------
-- TABLE: saude_intima (Health Module)
-- -----------------------------------------------------
CREATE TABLE `saude_intima` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `tipo_registro` ENUM('ciclo_menstrual','sintoma','consulta','exame','medicamento','contraceptivo','gravidez','outro') NOT NULL,
    `data_inicio` DATE NOT NULL,
    `data_fim` DATE DEFAULT NULL,
    `duracao_ciclo` TINYINT UNSIGNED DEFAULT NULL COMMENT 'Dias do ciclo',
    `duracao_menstruacao` TINYINT UNSIGNED DEFAULT NULL COMMENT 'Dias da menstruação',
    `fluxo` ENUM('leve','moderado','intenso','muito_intenso') DEFAULT NULL,
    `sintomas` JSON DEFAULT NULL COMMENT 'Array de sintomas: colicas, tpm, acne, etc',
    `humor` ENUM('muito_ruim','ruim','neutro','bom','muito_bom') DEFAULT NULL,
    `temperatura_basal` DECIMAL(4,2) DEFAULT NULL,
    `observacoes` TEXT DEFAULT NULL,
    `lembrete_ativo` TINYINT(1) DEFAULT 0,
    `data_lembrete` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `idx_saude_usuario_data` (`usuario_id`, `data_inicio`),
    KEY `idx_saude_tipo` (`tipo_registro`),
    KEY `idx_saude_deleted` (`deleted_at`),
    CONSTRAINT `fk_saude_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Saúde íntima: ciclo menstrual, SUS, consultas, medicamentos';

-- -----------------------------------------------------
-- TABLE: rede_apoios (Support Network - Delegacias, Abrigos, UBS)
-- -----------------------------------------------------
CREATE TABLE `rede_apoios` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tipo` ENUM('delegacia','abrigo','ubs','cras','creas','defensoria','mp','ong','disque_180','outro') NOT NULL,
    `nome` VARCHAR(200) NOT NULL,
    `endereco` TEXT NOT NULL,
    `bairro` VARCHAR(100) DEFAULT NULL,
    `cidade` VARCHAR(100) NOT NULL,
    `estado` CHAR(2) NOT NULL,
    `cep` VARCHAR(9) DEFAULT NULL,
    `latitude` DECIMAL(10,8) DEFAULT NULL,
    `longitude` DECIMAL(11,8) DEFAULT NULL,
    `telefone` VARCHAR(20) DEFAULT NULL,
    `telefone_24h` VARCHAR(20) DEFAULT NULL,
    `email` VARCHAR(255) DEFAULT NULL,
    `site` VARCHAR(255) DEFAULT NULL,
    `horario_funcionamento` VARCHAR(255) DEFAULT NULL,
    `servicos_oferecidos` JSON DEFAULT NULL COMMENT 'Array de serviços: ["acompanhamento_juridico","abrigo_emergencial","atendimento_psicologico",...]',
    `acessibilidade` JSON DEFAULT NULL COMMENT 'rampa, elevador, banheiro_adaptado, libras, braille',
    `publico_alvo` ENUM('mulheres','lgbtqia','idosos','criancas','geral') DEFAULT 'mulheres',
    `ativo` TINYINT(1) NOT NULL DEFAULT 1,
    `verificado` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_rede_tipo_cidade` (`tipo`, `cidade`, `estado`),
    KEY `idx_rede_ativo` (`ativo`),
    KEY `idx_rede_geo` (`latitude`, `longitude`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Rede de apoio: delegacias, abrigos, UBS, CRAS, etc.';

-- -----------------------------------------------------
-- TABLE: mural_capacitacao (Job & Courses Board)
-- -----------------------------------------------------
CREATE TABLE `mural_capacitacao` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tipo` ENUM('vaga_afirmativa','curso_gratuito','workshop','mentoria','feira_emprego') NOT NULL,
    `titulo` VARCHAR(200) NOT NULL,
    `descricao` TEXT NOT NULL,
    `instituicao` VARCHAR(150) DEFAULT NULL,
    `link_inscricao` VARCHAR(500) NOT NULL,
    `cidade` VARCHAR(100) DEFAULT NULL,
    `estado` CHAR(2) DEFAULT NULL,
    `remoto` TINYINT(1) DEFAULT 0,
    `publico_alvo` ENUM('mulheres','mulheres_negras','mulheres_trans','lgbtqia','pcd','maes_solo','geral') DEFAULT 'mulheres',
    `requisitos` TEXT DEFAULT NULL,
    `beneficios` TEXT DEFAULT NULL,
    `data_inicio` DATE DEFAULT NULL,
    `data_fim` DATE DEFAULT NULL,
    `prazo_inscricao` DATE DEFAULT NULL,
    `ativo` TINYINT(1) NOT NULL DEFAULT 1,
    `destacado` TINYINT(1) DEFAULT 0,
    `imagem_base64` LONGTEXT DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_mural_tipo_ativo` (`tipo`, `ativo`),
    KEY `idx_mural_local` (`cidade`, `estado`),
    KEY `idx_mural_publico` (`publico_alvo`),
    KEY `idx_mural_prazo` (`prazo_inscricao`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Mural de capacitação: vagas afirmativas e cursos gratuitos';

-- -----------------------------------------------------
-- TABLE: logistica_transporte (Transport Benefits)
-- -----------------------------------------------------
CREATE TABLE `logistica_transporte` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `tipo_beneficio` ENUM('passe_livre','bilhete_unico','gratuidade_idoso','gratuidade_pcd','meia_passagem','outro') NOT NULL,
    `numero_cartao` VARCHAR(50) DEFAULT NULL,
    `validade` DATE DEFAULT NULL,
    `status` ENUM('ativo','vencido','bloqueado','solicitado','negado') NOT NULL DEFAULT 'solicitado',
    `orgao_emissor` VARCHAR(150) DEFAULT NULL,
    `documentos_comprovantes` JSON DEFAULT NULL COMMENT 'Array de Base64 dos documentos',
    `observacoes` TEXT DEFAULT NULL,
    `data_solicitacao` DATE NOT NULL DEFAULT (CURDATE()),
    `data_aprovacao` DATE DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `idx_logistica_usuario` (`usuario_id`),
    KEY `idx_logistica_status` (`status`),
    KEY `idx_logistica_deleted` (`deleted_at`),
    CONSTRAINT `fk_logistica_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Painel de logística: benefícios de transporte';

-- -----------------------------------------------------
-- TABLE: cofre_documentos (Secure Document Vault)
-- -----------------------------------------------------
CREATE TABLE `cofre_documentos` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `tipo_documento` ENUM('rg','cpf','certidao_nascimento','certidao_casamento','certidao_divorcio','comprovante_residencia','titulo_eleitor','carteira_trabalho','cnh','laudo_medico','medida_protetiva','boletim_ocorrencia','outro') NOT NULL,
    `nome_arquivo` VARCHAR(255) NOT NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `tamanho_bytes` BIGINT UNSIGNED NOT NULL,
    `conteudo_base64` LONGTEXT NOT NULL COMMENT 'Arquivo criptografado em Base64',
    `hash_integridade` CHAR(64) NOT NULL COMMENT 'SHA-256 para verificação de integridade',
    `criptografado` TINYINT(1) NOT NULL DEFAULT 1,
    `tags` JSON DEFAULT NULL,
    `observacoes` TEXT DEFAULT NULL,
    `data_validade` DATE DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `idx_cofre_usuario_tipo` (`usuario_id`, `tipo_documento`),
    KEY `idx_cofre_deleted` (`deleted_at`),
    CONSTRAINT `fk_cofre_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Cofre de documentos: upload seguro Base64 criptografado';

-- -----------------------------------------------------
-- TABLE: sessoes (Session Management)
-- -----------------------------------------------------
CREATE TABLE `sessoes` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED NOT NULL,
    `token` CHAR(64) NOT NULL,
    `ip_address` VARCHAR(45) DEFAULT NULL,
    `user_agent` TEXT DEFAULT NULL,
    `dispositivo` VARCHAR(255) DEFAULT NULL,
    `modo_manequim` TINYINT(1) NOT NULL DEFAULT 0,
    `ultima_atividade` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `expira_em` TIMESTAMP NOT NULL,
    `revogada` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_sessoes_token` (`token`),
    KEY `idx_sessoes_usuario` (`usuario_id`),
    KEY `idx_sessoes_expira` (`expira_em`),
    KEY `idx_sessoes_revogada` (`revogada`),
    CONSTRAINT `fk_sessoes_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Gestão de sessões e tokens JWT-like';

-- -----------------------------------------------------
-- TABLE: logs_atividade (Audit Trail)
-- -----------------------------------------------------
CREATE TABLE `logs_atividade` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `usuario_id` BIGINT UNSIGNED DEFAULT NULL,
    `acao` VARCHAR(100) NOT NULL,
    `modulo` VARCHAR(50) NOT NULL,
    `descricao` TEXT DEFAULT NULL,
    `ip_address` VARCHAR(45) DEFAULT NULL,
    `user_agent` TEXT DEFAULT NULL,
    `dados_adicionais` JSON DEFAULT NULL,
    `sucesso` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_logs_usuario` (`usuario_id`),
    KEY `idx_logs_acao_modulo` (`acao`, `modulo`),
    KEY `idx_logs_created` (`created_at`),
    CONSTRAINT `fk_logs_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Trilha de auditoria para segurança e compliance';

-- -----------------------------------------------------
-- TABLE: tentativas_login (Brute Force Protection)
-- -----------------------------------------------------
CREATE TABLE `tentativas_login` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) DEFAULT NULL,
    `ip_address` VARCHAR(45) NOT NULL,
    `sucesso` TINYINT(1) NOT NULL DEFAULT 0,
    `motivo_falha` VARCHAR(100) DEFAULT NULL,
    `user_agent` TEXT DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_tentativas_email` (`email`),
    KEY `idx_tentativas_ip` (`ip_address`),
    KEY `idx_tentativas_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Controle de tentativas de login para proteção contra brute force';

-- =====================================================
-- MOCK DATA & TEST USER
-- =====================================================

-- Usuário de teste: maria@ela.com / senha: Ela@2026! / PIN Coação: 1234
-- Senha hashmada com password_hash() - BCRYPT cost 12
-- PIN de coação hashmado: 1234

INSERT INTO `usuarios` (
    `uuid`, `nome_completo`, `nome_social`, `email`, `telefone`, 
    `senha_hash`, `pin_coacao_hash`, `data_nascimento`, 
    `ativo`, `ultimo_login`
) VALUES (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Maria Heloísa Silva Santos',
    'Maria Heloísa',
    'maria@ela.com',
    '(11) 99999-8888',
    '$2y$12$Ce.pguomOGjrpzOGIsEFs.jnECKmnt64aLrF6vF7NdVefIFZvBUDG', -- Ela@2026!
    '$2y$12$qiBnvbUwiftH.i.amjcqye3sbPr1S2kji.GEx6XDBRcFqcHxnLgjC', -- PIN de coação 1234
    '1995-03-15',
    1,
    NOW()
);

-- Preferências do usuário de teste
INSERT INTO `preferencias_usuario` (
    `usuario_id`, `idioma`, `tema`, `modo_camuflagem`, `tema_camufado`,
    `fonte_tamanho`, `alto_contraste`, `auto_logout_minutos`
) VALUES (
    1, 'pt-BR', 'system', 0, 'clima', 'medio', 0, 2
);

-- Dados sociodemográficos do usuário de teste
INSERT INTO `funil_sociodemografico` (
    `usuario_id`, `raca_cor`, `escolaridade`, `ocupacao`, `renda_familiar`,
    `composicao_familiar`, `quantidade_filhos`, `possui_deficiencia`,
    `recebe_beneficio`, `tipo_beneficio`, `moradia`, `acesso_internet`,
    `conhece_direitos`, `ja_sofreu_violencia`, `tipo_violencia`,
    `possui_medida_protetiva`, `etapa_atual`, `concluido`
) VALUES (
    1, 'parda', 'superior_incompleto', 'Estudante', 1800.00,
    'com_parceiro', 1, 0, 1, 'Bolsa Família', 'alugada', 'wifi_casa',
    1, 1, 'psicologica,patrimonial', 0, 5, 1
);

-- Dados financeiros de exemplo
INSERT INTO `financas_caixa_transicao` (`usuario_id`, `tipo`, `categoria`, `subcategoria`, `descricao`, `valor`, `data_lancamento`, `pago`, `tags`) VALUES
(1, 'entrada', 'beneficio', 'bolsa_familia', 'Bolsa Família - Janeiro', 600.00, '2026-01-05', 1, '["governo", "mensal"]'),
(1, 'entrada', 'trabalho', 'freelance', 'Design gráfico - Projeto 1', 450.00, '2026-01-10', 1, '["trabalho", "extra"]'),
(1, 'saida', 'alimentacao', 'supermercado', 'Compras do mês', 380.00, '2026-01-03', 1, '["essencial", "familia"]'),
(1, 'saida', 'transporte', 'onibus', 'Passagens ônibus', 180.00, '2026-01-02', 1, '["essencial", "trabalho"]'),
(1, 'saida', 'saude', 'farmacia', 'Medicamentos contínuos', 120.00, '2026-01-08', 1, '["essencial", "saude"]'),
(1, 'saida', 'moradia', 'aluguel', 'Aluguel janeiro', 800.00, '2026-01-01', 1, '["essencial", "fixo"]'),
(1, 'entrada', 'doacao', 'ong', 'Doação ONG Apoio Mulher', 200.00, '2026-01-15', 1, '["apoio", "emergencial"]'),
(1, 'saida', 'educacao', 'curso', 'Curso de informática', 150.00, '2026-01-20', 0, '["capacitacao", "futuro"]');

-- Metas financeiras gamificadas
INSERT INTO `metas_financeiras` (`usuario_id`, `titulo`, `descricao`, `valor_objetivo`, `valor_atual`, `data_inicio`, `data_fim`, `categoria`, `icone`, `cor`, `recompensa`) VALUES
(1, 'Reserva de Emergência', 'Juntar 3 meses de despesas essenciais', 3000.00, 850.00, '2026-01-01', '2026-06-30', 'emergencia', 'shield', '#EF4444', 'Curso de capacitação gratuito'),
(1, 'Curso Profissionalizante', 'Pagar curso de Design Digital', 1200.00, 300.00, '2026-02-01', '2026-05-31', 'educacao', 'graduation-cap', '#3B82F6', 'Notebook para estudos'),
(1, 'Reforma do Quarto do Filho', 'Pintura e móveis novos', 2000.00, 100.00, '2026-03-01', '2026-12-31', 'moradia', 'home', '#10B981', 'Dia de spa caseiro');

-- Saúde íntima - registros de exemplo
INSERT INTO `saude_intima` (`usuario_id`, `tipo_registro`, `data_inicio`, `data_fim`, `duracao_ciclo`, `duracao_menstruacao`, `fluxo`, `sintomas`, `humor`, `temperatura_basal`, `observacoes`, `lembrete_ativo`, `data_lembrete`) VALUES
(1, 'ciclo_menstrual', '2026-01-01', '2026-01-05', 28, 5, 'moderado', '["colicas", "tpm", "dor_cabeca"]', 'ruim', NULL, NULL, 1, NULL),
(1, 'ciclo_menstrual', '2026-01-29', '2026-02-02', 28, 5, 'moderado', '["colicas", "inchaço"]', 'neutro', NULL, NULL, 1, NULL),
(1, 'consulta', '2026-01-15', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'UBS Central - Preventivo', 0, NULL),
(1, 'medicamento', '2026-01-01', '2026-12-31', NULL, NULL, NULL, NULL, NULL, NULL, 'Anticoncepcional - Tomar 21h', 1, NULL),
(1, 'exame', '2026-02-10', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Ultrassom transvaginal agendado', 1, NULL);

-- Rede de apoio - dados de exemplo (São Paulo/SP)
INSERT INTO `rede_apoios` (`tipo`, `nome`, `endereco`, `bairro`, `cidade`, `estado`, `cep`, `latitude`, `longitude`, `telefone`, `telefone_24h`, `horario_funcionamento`, `servicos_oferecidos`, `acessibilidade`, `publico_alvo`, `verificado`) VALUES
('delegacia', 'DDM - Delegacia de Defesa da Mulher', 'Rua da Consolação, 243', 'Consolação', 'São Paulo', 'SP', '01301-000', -23.5558, -46.6567, '(11) 3255-1200', '(11) 3255-1200', '24h', '["boletim_ocorrencia","medida_protetiva","acompanhamento_juridico","encaminhamento_abrigo"]', '["rampa","elevador","banheiro_adaptado"]', 'mulheres', 1),
('abrigo', 'Casa da Mulher Brasileira - SP', 'Rua Barra Funda, 171', 'Barra Funda', 'São Paulo', 'SP', '01152-000', -23.5267, -46.6689, '(11) 3397-0200', '(11) 3397-0200', '24h', '["abrigo_emergencial","atendimento_psicologico","atendimento_juridico","capacitacao_profissional","creche"]', '["rampa","elevador","banheiro_adaptado","libras"]', 'mulheres', 1),
('ubs', 'UBS Vila Mariana', 'Rua Domingos de Morais, 2564', 'Vila Mariana', 'São Paulo', 'SP', '04035-000', -23.5989, -46.6345, '(11) 5081-5000', NULL, 'Seg-Sex 7h-19h', '["consulta_ginecologica","pre_natal","planejamento_familiar","preventivo","teste_ist","vacinas"]', '["rampa","banheiro_adaptado"]', 'geral', 1),
('cras', 'CRAS Vila Mariana', 'Rua Vergueiro, 2345', 'Vila Mariana', 'São Paulo', 'SP', '04101-000', -23.5856, -46.6389, '(11) 5083-4500', NULL, 'Seg-Sex 8h-17h', '["cadastro_unico","bolsa_familia","beneficio_prestacao_continuada","servico_convivencia","orientacao_juridica"]', '["rampa","banheiro_adaptado"]', 'geral', 1),
('disque_180', 'Central de Atendimento à Mulher - Disque 180', 'Atendimento Nacional', NULL, 'Brasília', 'DF', '70040-020', NULL, NULL, '180', '180', '24h - Ligação gratuita', '["orientacao_juridica","encaminhamento_rede","denuncia_violencia","apoio_psicologico"]', '["libras","braille"]', 'mulheres', 1),
('defensoria', 'Defensoria Pública - Núcleo de Defesa da Mulher', 'Rua Boa Vista, 200', 'Centro', 'São Paulo', 'SP', '01014-001', -23.5489, -46.6388, '(11) 3243-5000', NULL, 'Seg-Sex 9h-17h', '["assistencia_juridica_gratuita","medida_protetiva","divorcio","guarda","alimentos"]', '["rampa","elevador","banheiro_adaptado"]', 'mulheres', 1);

-- Mural de capacitação - vagas e cursos
INSERT INTO `mural_capacitacao` (`tipo`, `titulo`, `descricao`, `instituicao`, `link_inscricao`, `cidade`, `estado`, `remoto`, `publico_alvo`, `requisitos`, `beneficios`, `data_inicio`, `data_fim`, `prazo_inscricao`, `destacado`) VALUES
('curso_gratuito', 'Programação para Mulheres - Iniciante', 'Curso gratuito de lógica de programação e Python para mulheres em vulnerabilidade', 'Instituto PrograMaria', 'https://programaria.org/cursos', 'São Paulo', 'SP', 1, 'mulheres', 'Ensino médio completo', 'Certificado, mentoria, encaminhamento para estágio', '2026-02-01', '2026-04-30', '2026-01-25', 1),
('vaga_afirmativa', 'Estágio em Design Gráfico - Vaga Afirmativa', 'Vaga exclusiva para mulheres negras e trans em agência de publicidade', 'Agência Criativa SP', 'https://agenciacriativa.vagas.com.br', 'São Paulo', 'SP', 0, 'mulheres_negras', 'Cursando Design, portfólio básico', 'Bolsa R$ 1.500 + VT + VR + mentoria', '2026-02-15', NULL, '2026-02-10', 1),
('workshop', 'Empreendedorismo Feminino: Do Zero ao Primeiro Cliente', 'Workshop prático para mulheres que querem abrir seu negócio', 'SEBRAE Mulher', 'https://sebrae.com.br/mulheres', 'São Paulo', 'SP', 1, 'mulheres', 'Nenhum', 'Material didático, certificado, rede de contatos', '2026-02-20', '2026-02-22', '2026-02-18', 0),
('curso_gratuito', 'Auxiliar Administrativo - Certificação Google', 'Curso online gratuito com certificado reconhecido', 'Google Career Certificates', 'https://grow.google/certificates', NULL, NULL, 1, 'mulheres', 'Ensino médio completo, computador com internet', 'Certificado Google, suporte de carreira', '2026-01-15', '2026-07-15', '2026-06-30', 1),
('mentoria', 'Mentoria Mulheres em Tech', 'Programa de mentoria 1:1 com profissionais seniores de tecnologia', 'Women in Tech Brasil', 'https://womenintechbrasil.org/mentoria', 'São Paulo', 'SP', 1, 'mulheres', 'Interesse em tecnologia', '6 meses de mentoria, networking, vagas exclusivas', '2026-03-01', '2026-09-01', '2026-02-20', 0);

-- Logística de transporte - exemplo
INSERT INTO `logistica_transporte` (`usuario_id`, `tipo_beneficio`, `numero_cartao`, `validade`, `status`, `orgao_emissor`, `data_solicitacao`) VALUES
(1, 'passe_livre', 'PL-2026-SP-001234', '2026-12-31', 'ativo', 'SPTrans - São Paulo Transporte', '2026-01-10');

-- Cofre de documentos - exemplo (Base64 placeholder)
INSERT INTO `cofre_documentos` (`usuario_id`, `tipo_documento`, `nome_arquivo`, `mime_type`, `tamanho_bytes`, `conteudo_base64`, `hash_integridade`, `tags`, `observacoes`) VALUES
(1, 'rg', 'rg_maria_heloisa.jpg', 'image/jpeg', 245760, 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '["identidade", "urgente"]', 'RG original - válido até 2030'),
(1, 'cpf', 'cpf_maria_heloisa.pdf', 'application/pdf', 102400, 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nL1BhZ2VzIDIgMCBSPj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZS9QYWdlcy9Db3VudCAxPj4KZW5kb2JqCjMgMCBvYmoKPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgNjEyIDc5Ml0+PgplbmRvYmoKeHJlZgowIDQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNzkgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSA0Ci9Sb290IDEgMCBSCj4+CnN0YXJ0eHJlZgoxNDUKJSVFT0YK', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '["identidade", "cpf"]', 'CPF regular'),
(1, 'certidao_nascimento', 'certidao_nascimento_maria.pdf', 'application/pdf', 153600, 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nL1BhZ2VzIDIgMCBSPj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZS9QYWdlcy9Db3VudCAxPj4KZW5kb2JqCjMgMCBvYmoKPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgNjEyIDc5Ml0+PgplbmRvYmoKeHJlZgowIDQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNzkgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSA0Ci9Sb290IDEgMCBSCj4+CnN0YXJ0eHJlZgoxNDUKJSVFT0YK', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '["certidao", "nascimento"]', 'Certidão de nascimento - cartório SP');

-- Logs de atividade de exemplo
INSERT INTO `logs_atividade` (`usuario_id`, `acao`, `modulo`, `descricao`, `ip_address`, `sucesso`) VALUES
(1, 'login', 'auth', 'Login realizado com sucesso', '127.0.0.1', 1),
(1, 'view_dashboard', 'dashboard', 'Visualizou dashboard principal', '127.0.0.1', 1),
(1, 'create_financa', 'financas', 'Lançou entrada: Bolsa Família', '127.0.0.1', 1),
(1, 'create_meta', 'metas', 'Criou meta: Reserva de Emergência', '127.0.0.1', 1),
(1, 'view_saude', 'saude', 'Visualizou calendário menstrual', '127.0.0.1', 1),
(1, 'search_rede_apoi', 'rede_apoio', 'Buscou delegacias próximas', '127.0.0.1', 1);

COMMIT;

-- =====================================================
-- VIEWS ÚTEIS PARA RELATÓRIOS
-- =====================================================

-- View: Resumo financeiro mensal
CREATE OR REPLACE VIEW `v_resumo_financeiro_mensal` AS
SELECT 
    u.id AS usuario_id,
    u.nome_social,
    DATE_FORMAT(f.data_lancamento, '%Y-%m') AS mes_ano,
    SUM(CASE WHEN f.tipo = 'entrada' THEN f.valor ELSE 0 END) AS total_entradas,
    SUM(CASE WHEN f.tipo = 'saida' THEN f.valor ELSE 0 END) AS total_saidas,
    SUM(CASE WHEN f.tipo = 'entrada' THEN f.valor ELSE -f.valor END) AS saldo,
    COUNT(*) AS total_lancamentos
FROM `usuarios` u
LEFT JOIN `financas_caixa_transicao` f ON u.id = f.usuario_id AND f.deleted_at IS NULL
WHERE u.deleted_at IS NULL
GROUP BY u.id, mes_ano
ORDER BY mes_ano DESC;

-- View: Próximas consultas/exames de saúde
CREATE OR REPLACE VIEW `v_proximos_cuidados_saude` AS
SELECT 
    s.usuario_id,
    u.nome_social,
    s.tipo_registro,
    s.data_inicio,
    s.observacoes AS descricao_observacoes,
    s.lembrete_ativo
FROM `saude_intima` s
JOIN `usuarios` u ON s.usuario_id = u.id
WHERE s.deleted_at IS NULL 
  AND u.deleted_at IS NULL
  AND s.data_inicio >= CURDATE()
  AND s.tipo_registro IN ('consulta', 'exame', 'medicamento')
ORDER BY s.data_inicio ASC;

-- View: Metas com progresso calculado
CREATE OR REPLACE VIEW `v_metas_progresso` AS
SELECT 
    m.*,
    u.nome_social,
    ROUND((m.valor_atual / m.valor_objetivo) * 100, 1) AS percentual_progresso,
    DATEDIFF(m.data_fim, CURDATE()) AS dias_restantes,
    CASE 
        WHEN m.concluida = 1 THEN 'concluida'
        WHEN m.valor_atual >= m.valor_objetivo THEN 'atingida'
        WHEN DATEDIFF(m.data_fim, CURDATE()) < 0 THEN 'vencida'
        WHEN DATEDIFF(m.data_fim, CURDATE()) <= 7 THEN 'urgente'
        WHEN DATEDIFF(m.data_fim, CURDATE()) <= 30 THEN 'atencao'
        ELSE 'no_prazo'
    END AS status_meta
FROM `metas_financeiras` m
JOIN `usuarios` u ON m.usuario_id = u.id
WHERE m.deleted_at IS NULL AND u.deleted_at IS NULL;

-- =====================================================
-- STORED PROCEDURES ÚTEIS
-- =====================================================

DELIMITER //

-- Procedure: Registrar tentativa de login
CREATE PROCEDURE `sp_registrar_tentativa_login`(
    IN p_email VARCHAR(255),
    IN p_ip VARCHAR(45),
    IN p_sucesso TINYINT(1),
    IN p_motivo VARCHAR(100),
    IN p_user_agent TEXT
)
BEGIN
    INSERT INTO `tentativas_login` (`email`, `ip_address`, `sucesso`, `motivo_falha`, `user_agent`)
    VALUES (p_email, p_ip, p_sucesso, p_motivo, p_user_agent);
    
    -- Se falhou, incrementar contador no usuário
    IF p_sucesso = 0 THEN
        UPDATE `usuarios` 
        SET `tentativas_login` = `tentativas_login` + 1,
            `bloqueado_ate` = CASE 
                WHEN `tentativas_login` + 1 >= 5 THEN DATE_ADD(NOW(), INTERVAL 15 MINUTE)
                ELSE `bloqueado_ate`
            END
        WHERE `email` = p_email;
    ELSE
        -- Se sucesso, zerar tentativas
        UPDATE `usuarios` 
        SET `tentativas_login` = 0, `bloqueado_ate` = NULL, `ultimo_login` = NOW()
        WHERE `email` = p_email;
    END IF;
END //

-- Procedure: Limpar sessões expiradas
CREATE PROCEDURE `sp_limpar_sessoes_expiradas`()
BEGIN
    DELETE FROM `sessoes` WHERE `expira_em` < NOW() OR `revogada` = 1;
END //

-- Procedure: Log de atividade
CREATE PROCEDURE `sp_log_atividade`(
    IN p_usuario_id BIGINT UNSIGNED,
    IN p_acao VARCHAR(100),
    IN p_modulo VARCHAR(50),
    IN p_descricao TEXT,
    IN p_ip VARCHAR(45),
    IN p_user_agent TEXT,
    IN p_dados JSON,
    IN p_sucesso TINYINT(1)
)
BEGIN
    INSERT INTO `logs_atividade` (`usuario_id`, `acao`, `modulo`, `descricao`, `ip_address`, `user_agent`, `dados_adicionais`, `sucesso`)
    VALUES (p_usuario_id, p_acao, p_modulo, p_descricao, p_ip, p_user_agent, p_dados, p_sucesso);
END //

DELIMITER ;

-- =====================================================
-- TRIGGERS PARA AUDITORIA AUTOMÁTICA
-- =====================================================

DELIMITER //

-- Trigger: Log automático em inserção de finanças
CREATE TRIGGER `trg_financas_after_insert` AFTER INSERT ON `financas_caixa_transicao`
FOR EACH ROW
BEGIN
    CALL sp_log_atividade(NEW.usuario_id, 'create_financa', 'financas', 
        CONCAT('Lançou ', NEW.tipo, ': ', NEW.descricao, ' - R$ ', NEW.valor),
        NULL, NULL, JSON_OBJECT('id', NEW.id, 'tipo', NEW.tipo, 'categoria', NEW.categoria, 'valor', NEW.valor), 1);
END //

-- Trigger: Log automático em inserção de meta
CREATE TRIGGER `trg_metas_after_insert` AFTER INSERT ON `metas_financeiras`
FOR EACH ROW
BEGIN
    CALL sp_log_atividade(NEW.usuario_id, 'create_meta', 'metas', 
        CONCAT('Criou meta: ', NEW.titulo, ' - R$ ', NEW.valor_objetivo),
        NULL, NULL, JSON_OBJECT('id', NEW.id, 'valor_objetivo', NEW.valor_objetivo), 1);
END //

-- Trigger: Log automático em atualização de meta (progresso)
CREATE TRIGGER `trg_metas_after_update` AFTER UPDATE ON `metas_financeiras`
FOR EACH ROW
BEGIN
    IF NEW.valor_atual != OLD.valor_atual THEN
        CALL sp_log_atividade(NEW.usuario_id, 'update_meta_progresso', 'metas', 
            CONCAT('Atualizou progresso da meta: ', NEW.titulo, ' - ', ROUND((NEW.valor_atual/NEW.valor_objetivo)*100,1), '%'),
            NULL, NULL, JSON_OBJECT('id', NEW.id, 'valor_anterior', OLD.valor_atual, 'valor_atual', NEW.valor_atual), 1);
    END IF;
    
    IF NEW.concluida = 1 AND OLD.concluida = 0 THEN
        CALL sp_log_atividade(NEW.usuario_id, 'concluir_meta', 'metas', 
            CONCAT('Concluiu meta: ', NEW.titulo),
            NULL, NULL, JSON_OBJECT('id', NEW.id), 1);
    END IF;
END //

DELIMITER ;

-- =====================================================
-- ÍNDICES ADICIONAIS PARA PERFORMANCE
-- =====================================================

-- Índice composto para busca de rede de apoio por proximidade (aproximada)
ALTER TABLE `rede_apoios` ADD INDEX `idx_rede_geo_ativo` (`ativo`, `latitude`, `longitude`);

-- Índice para busca de documentos por validade
ALTER TABLE `cofre_documentos` ADD INDEX `idx_cofre_validade` (`data_validade`, `deleted_at`);

-- Índice para logs por data (limpeza automática)
ALTER TABLE `logs_atividade` ADD INDEX `idx_logs_created_modulo` (`created_at`, `modulo`);

-- =====================================================
-- COMENTÁRIOS FINAIS
-- =====================================================
/*
INSTRUÇÕES DE IMPORTAÇÃO NO XAMPP:

1. Abra o phpMyAdmin (http://localhost/phpmyadmin)
2. Clique em "Importar" no menu superior
3. Selecione este arquivo database.sql
4. Clique em "Executar" / "Go"

CREDENCIAIS DE TESTE:
- Email: maria@ela.com
- Senha: Ela@2026!
- PIN de Coação (Modo Manequim): 1234

ESTRUTURA DE DIRETÓRIOS PARA XAMPP:
htdocs/
└── ela-no-controle/
    ├── index.html (entry point)
    ├── manifest.json
    ├── sw.js (service worker)
    ├── assets/
    │   ├── css/
    │   ├── js/
    │   ├── images/
    │   └── icons/
    ├── pages/
    │   ├── auth/
    │   ├── dashboard/
    │   ├── modules/
    │   └── profile/
    └── api/
        ├── config/
        ├── auth/
        ├── modules/
        └── utils/

SEGURANÇA IMPLEMENTADA:
✅ Prepared Statements (PDO) - Anti SQL Injection
✅ Password Hashing (BCRYPT cost 12)
✅ Rate Limiting (tentativas_login table)
✅ Session Tokens seguros (64 chars)
✅ CORS Headers configurados
✅ Soft Delete (deleted_at)
✅ Audit Trail completo
✅ PIN de Coação (Modo Manequim)
✅ Auto-logout por inatividade
✅ Botão de fuga (camuflagem)
✅ Upload Base64 com hash de integridade
✅ Criptografia simulada no cofre
✅ LGPD: CPF hashmado, dados sensíveis protegidos
*/