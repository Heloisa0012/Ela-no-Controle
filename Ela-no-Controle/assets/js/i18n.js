/**
 * Ela no Controle - Internationalization System
 * Supports pt-BR, en-US, es-ES
 */

window.I18n = (function() {
    'use strict';

    const translations = {
        'pt-BR': {
            // Navigation
            'nav.dashboard': 'Início',
            'nav.financas': 'Finanças',
            'nav.saude': 'Saúde',
            'nav.rede': 'Rede',
            'nav.mais': 'Mais',

            // Common
            'common.save': 'Salvar',
            'common.cancel': 'Cancelar',
            'common.delete': 'Excluir',
            'common.edit': 'Editar',
            'common.add': 'Adicionar',
            'common.search': 'Buscar',
            'common.loading': 'Carregando...',
            'common.error': 'Erro',
            'common.success': 'Sucesso',
            'common.confirm': 'Confirmar',
            'common.close': 'Fechar',
            'common.back': 'Voltar',
            'common.next': 'Próximo',
            'common.previous': 'Anterior',
            'common.done': 'Concluído',
            'common.skip': 'Pular',
            'common.continue': 'Continuar',

            // Auth
            'auth.login': 'Entrar',
            'auth.register': 'Cadastrar',
            'auth.logout': 'Sair',
            'auth.email': 'E-mail',
            'auth.password': 'Senha',
            'auth.pin': 'PIN',
            'auth.forgotPassword': 'Esqueci a senha',
            'auth.createAccount': 'Criar conta',
            'auth.alreadyHaveAccount': 'Já tem conta?',
            'auth.dontHaveAccount': 'Não tem conta?',
            'auth.enterEmail': 'Digite seu e-mail',
            'auth.enterPassword': 'Digite sua senha',
            'auth.enterPin': 'Digite seu PIN',
            'auth.invalidCredentials': 'Credenciais inválidas',
            'auth.accountLocked': 'Conta bloqueada. Tente novamente em 15 minutos.',
            'auth.coercionPinLabel': 'PIN de Coação (Modo Manequim)',
            'auth.coercionPinHelp': 'Use este PIN se estiver sendo forçada a abrir o app. Ele abrirá um app falso funcional.',

            // Dashboard
            'dashboard.title': 'Ela no Controle',
            'dashboard.subtitle': 'Sua autonomia, sua segurança',
            'dashboard.welcome': 'Olá, {name}',
            'dashboard.quickActions': 'Ações rápidas',
            'dashboard.financialSummary': 'Resumo financeiro',
            'dashboard.healthAlerts': 'Alertas de saúde',
            'dashboard.upcomingAppointments': 'Próximas consultas',
            'dashboard.goalsProgress': 'Progresso das metas',
            'dashboard.recentTransactions': 'Transações recentes',
            'dashboard.noTransactions': 'Nenhuma transação recente',
            'dashboard.noGoals': 'Nenhuma meta criada',
            'dashboard.viewAll': 'Ver tudo',

            // Finances
            'financas.title': 'Finanças',
            'financas.subtitle': 'Caixa de Transição',
            'financas.addTransaction': 'Nova transação',
            'financas.type': 'Tipo',
            'financas.type.income': 'Entrada',
            'financas.type.expense': 'Saída',
            'financas.category': 'Categoria',
            'financas.category.alimentacao': 'Alimentação',
            'financas.category.transporte': 'Transporte',
            'financas.category.moradia': 'Moradia',
            'financas.category.saude': 'Saúde',
            'financas.category.educacao': 'Educação',
            'financas.category.lazer': 'Lazer',
            'financas.category.outros': 'Outros',
            'financas.category.beneficio': 'Benefício',
            'financas.category.trabalho': 'Trabalho',
            'financas.category.doacao': 'Doação',
            'financas.description': 'Descrição',
            'financas.value': 'Valor',
            'financas.date': 'Data',
            'financas.dueDate': 'Data de vencimento',
            'financas.paid': 'Pago',
            'financas.recurring': 'Recorrente',
            'financas.frequency': 'Frequência',
            'financas.frequency.daily': 'Diária',
            'financas.frequency.weekly': 'Semanal',
            'financas.frequency.biweekly': 'Quinzenal',
            'financas.frequency.monthly': 'Mensal',
            'financas.frequency.yearly': 'Anual',
            'financas.receipt': 'Comprovante',
            'financas.tags': 'Tags',
            'financas.notes': 'Observações',
            'financas.totalIncome': 'Total de entradas',
            'financas.totalExpense': 'Total de saídas',
            'financas.balance': 'Saldo',
            'financas.thisMonth': 'Este mês',
            'financas.lastMonth': 'Mês passado',
            'financas.filter': 'Filtrar',
            'financas.export': 'Exportar',

            // Goals
            'metas.title': 'Metas Financeiras',
            'metas.subtitle': 'Micro-metas para sua autonomia',
            'metas.create': 'Nova meta',
            'metas.titleLabel': 'Título da meta',
            'metas.description': 'Descrição',
            'metas.targetValue': 'Valor objetivo',
            'metas.currentValue': 'Valor atual',
            'metas.startDate': 'Data de início',
            'metas.endDate': 'Data de fim',
            'metas.category': 'Categoria',
            'metas.category.emergencia': 'Emergência',
            'metas.category.educacao': 'Educação',
            'metas.category.saude': 'Saúde',
            'metas.category.moradia': 'Moradia',
            'metas.category.empreendedorismo': 'Empreendedorismo',
            'metas.category.livre': 'Livre',
            'metas.icon': 'Ícone',
            'metas.color': 'Cor',
            'metas.reward': 'Recompensa',
            'metas.progress': 'Progresso',
            'metas.completed': 'Concluída',
            'metas.daysLeft': '{days} dias restantes',
            'metas.overdue': 'Vencida',
            'metas.urgent': 'Urgente',
            'metas.addProgress': 'Adicionar progresso',

            // Health
            'saude.title': 'Saúde Íntima',
            'saude.subtitle': 'Seu ciclo, suas regras',
            'saude.calendar': 'Calendário',
            'saude.records': 'Registros',
            'saude.addRecord': 'Novo registro',
            'saude.type': 'Tipo de registro',
            'saude.type.cycle': 'Ciclo menstrual',
            'saude.type.symptom': 'Sintoma',
            'saude.type.appointment': 'Consulta',
            'saude.type.exam': 'Exame',
            'saude.type.medication': 'Medicamento',
            'saude.type.contraceptive': 'Contraceptivo',
            'saude.type.pregnancy': 'Gravidez',
            'saude.type.other': 'Outro',
            'saude.startDate': 'Data de início',
            'saude.endDate': 'Data de fim',
            'saude.cycleLength': 'Duração do ciclo (dias)',
            'saude.periodLength': 'Duração da menstruação (dias)',
            'saude.flow': 'Fluxo',
            'saude.flow.light': 'Leve',
            'saude.flow.moderate': 'Moderado',
            'saude.flow.heavy': 'Intenso',
            'saude.flow.veryHeavy': 'Muito intenso',
            'saude.symptoms': 'Sintomas',
            'saude.symptoms.cramps': 'Cólicas',
            'saude.symptoms.pms': 'TPM',
            'saude.symptoms.acne': 'Acne',
            'saude.symptoms.bloating': 'Inchaço',
            'saude.symptoms.headache': 'Dor de cabeça',
            'saude.symptoms.mood': 'Mudança de humor',
            'saude.symptoms.fatigue': 'Fadiga',
            'saude.symptoms.breastPain': 'Dor nos seios',
            'saude.mood': 'Humor',
            'saude.mood.veryBad': 'Muito ruim',
            'saude.mood.bad': 'Ruim',
            'saude.mood.neutral': 'Neutro',
            'saude.mood.good': 'Bom',
            'saude.mood.veryGood': 'Muito bom',
            'saude.basalTemp': 'Temperatura basal',
            'saude.reminder': 'Lembrete ativo',
            'saude.reminderDate': 'Data do lembrete',
            'saude.notes': 'Observações',
            'saude.nextPeriod': 'Próxima menstruação prevista',
            'saude.fertileWindow': 'Janela fértil',
            'saude.ovulation': 'Ovulação prevista',
            'saude.susAppointments': 'Agendamento SUS',
            'saude.contraceptives': 'Métodos contraceptivos',
            'saude.requestContraceptive': 'Solicitar contraceptivo',

            // Support Network
            'rede.title': 'Rede de Apoio',
            'rede.subtitle': 'Ajuda próxima, discreta e segura',
            'rede.search': 'Buscar perto de mim',
            'rede.types': 'Tipos de apoio',
            'rede.type.delegacia': 'Delegacia da Mulher',
            'rede.type.abrigo': 'Abrigo',
            'rede.type.ubs': 'UBS / Posto de Saúde',
            'rede.type.cras': 'CRAS',
            'rede.type.creas': 'CREAS',
            'rede.type.defensoria': 'Defensoria Pública',
            'rede.type.mp': 'Ministério Público',
            'rede.type.ong': 'ONG',
            'rede.type.disque180': 'Disque 180',
            'rede.type.outro': 'Outro',
            'rede.services': 'Serviços oferecidos',
            'rede.accessibility': 'Acessibilidade',
            'rede.distance': 'Distância',
            'rede.call': 'Ligar',
            'rede.directions': 'Como chegar',
            'rede.emergency': 'Emergência',
            'rede.disque180': 'Disque 180 - 24h gratuito',
            'rede.disque180Desc': 'Central de Atendimento à Mulher',
            'rede.noResults': 'Nenhum resultado encontrado',
            'rede.loading': 'Buscando apoio próximo...',

            // Mural
            'mural.title': 'Mural de Capacitação',
            'mural.subtitle': 'Vagas afirmativas e cursos gratuitos',
            'mural.types': 'Tipos',
            'mural.type.job': 'Vaga afirmativa',
            'mural.type.course': 'Curso gratuito',
            'mural.type.workshop': 'Workshop',
            'mural.type.mentorship': 'Mentoria',
            'mural.type.fair': 'Feira de emprego',
            'mural.institution': 'Instituição',
            'mural.link': 'Link de inscrição',
            'mural.remote': 'Remoto',
            'mural.targetAudience': 'Público-alvo',
            'mural.requirements': 'Requisitos',
            'mural.benefits': 'Benefícios',
            'mural.startDate': 'Início',
            'mural.endDate': 'Fim',
            'mural.deadline': 'Prazo de inscrição',
            'mural.featured': 'Destaque',
            'mural.apply': 'Inscrever-se',

            // Logistics
            'logistica.title': 'Logística & Transporte',
            'logistica.subtitle': 'Seus benefícios de mobilidade',
            'logistica.addBenefit': 'Novo benefício',
            'logistica.type': 'Tipo de benefício',
            'logistica.type.freePass': 'Passe livre',
            'logistica.type.singleTicket': 'Bilhete único',
            'logistica.type.elderlyFree': 'Gratuidade idoso',
            'logistica.type.pcdFree': 'Gratuidade PCD',
            'logistica.type.halfFare': 'Meia passagem',
            'logistica.type.other': 'Outro',
            'logistica.cardNumber': 'Número do cartão',
            'logistica.validity': 'Validade',
            'logistica.status': 'Status',
            'logistica.status.active': 'Ativo',
            'logistica.status.expired': 'Vencido',
            'logistica.status.blocked': 'Bloqueado',
            'logistica.status.requested': 'Solicitado',
            'logistica.status.denied': 'Negado',
            'logistica.issuer': 'Órgão emissor',
            'logistica.documents': 'Documentos comprobatórios',
            'logistica.requestDate': 'Data da solicitação',
            'logistica.approvalDate': 'Data da aprovação',

            // Safe Vault (Cofre)
            'cofre.title': 'Cofre Seguro',
            'cofre.subtitle': 'Seus documentos, criptografados e só seus',
            'cofre.addDocument': 'Adicionar documento',
            'cofre.type': 'Tipo de documento',
            'cofre.type.rg': 'RG',
            'cofre.type.cpf': 'CPF',
            'cofre.type.birthCert': 'Certidão de nascimento',
            'cofre.type.marriageCert': 'Certidão de casamento',
            'cofre.type.divorceCert': 'Certidão de divórcio',
            'cofre.type.addressProof': 'Comprovante de residência',
            'cofre.type.voterCard': 'Título de eleitor',
            'cofre.type.workCard': 'Carteira de trabalho',
            'cofre.type.cnh': 'CNH',
            'cofre.type.medicalReport': 'Laudo médico',
            'cofre.type.protectiveOrder': 'Medida protetiva',
            'cofre.type.policeReport': 'Boletim de ocorrência',
            'cofre.type.other': 'Outro',
            'cofre.fileName': 'Nome do arquivo',
            'cofre.fileSize': 'Tamanho',
            'cofre.expiryDate': 'Data de validade',
            'cofre.tags': 'Tags',
            'cofre.notes': 'Observações',
            'cofre.download': 'Baixar',
            'cofre.delete': 'Excluir',
            'cofre.encrypted': 'Criptografado',
            'cofre.decrypt': 'Descriptografar para visualizar',
            'cofre.enterPassword': 'Digite a senha mestra para descriptografar',

            // Preferences
            'preferencias.title': 'Preferências',
            'preferencias.subtitle': 'Personalize sua experiência',
            'preferencias.language': 'Idioma',
            'preferencias.theme': 'Tema',
            'preferencias.theme.light': 'Claro',
            'preferencias.theme.dark': 'Escuro',
            'preferencias.theme.system': 'Sistema',
            'preferencias.camouflage': 'Modo Camuflagem',
            'preferencias.camouflageTheme': 'Tema camuflado',
            'preferencias.camouflageTheme.weather': 'Clima',
            'preferencias.camouflageTheme.notes': 'Bloco de notas',
            'preferencias.camouflageTheme.calculator': 'Calculadora',
            'preferencias.fontSize': 'Tamanho da fonte',
            'preferencias.fontSize.small': 'Pequena',
            'preferencias.fontSize.medium': 'Média',
            'preferencias.fontSize.large': 'Grande',
            'preferencias.fontSize.extraLarge': 'Extra grande',
            'preferencias.highContrast': 'Alto contraste',
            'preferencias.reduceMotion': 'Reduzir movimento',
            'preferencias.screenReader': 'Leitor de tela',
            'preferencias.pushNotifications': 'Notificações push',
            'preferencias.emailNotifications': 'Notificações por e-mail',
            'preferencias.smsNotifications': 'Notificações por SMS',
            'preferencias.autoLogout': 'Logout automático (minutos)',
            'preferencias.escapeRedirect': 'Redirecionar fuga para',
            'preferencias.biometrics': 'Biometria',
            'preferencias.security': 'Segurança',
            'preferencias.changePassword': 'Alterar senha',
            'preferencias.changePin': 'Alter PIN',
            'preferencias.coercionPin': 'PIN de coação',
            'preferencias.dataPrivacy': 'Privacidade de dados',
            'preferencias.exportData': 'Exportar meus dados',
            'preferencias.deleteAccount': 'Excluir conta',

            // Onboarding (Funil)
            'funil.title': 'Conheça seus direitos',
            'funil.subtitle': 'Informações para sua autonomia',
            'funil.step': 'Etapa {current} de {total}',
            'funil.race': 'Raça/Cor',
            'funil.education': 'Escolaridade',
            'funil.occupation': 'Ocupação',
            'funil.income': 'Renda familiar',
            'funil.familyComposition': 'Composição familiar',
            'funil.children': 'Quantidade de filhos',
            'funil.disability': 'Possui deficiência',
            'funil.disabilityType': 'Tipo de deficiência',
            'funil.benefit': 'Recebe benefício',
            'funil.benefitType': 'Tipo de benefício',
            'funil.housing': 'Moradia',
            'funil.internet': 'Acesso à internet',
            'funil.knowsRights': 'Conhece seus direitos',
            'funil.experiencedViolence': 'Já sofreu violência',
            'funil.violenceType': 'Tipo de violência',
            'funil.protectiveOrder': 'Possui medida protetiva',
            'funil.next': 'Próximo',
            'funil.finish': 'Finalizar',

            // Accessibility
            'a11y.fontSmall': 'Fonte Pequena',
            'a11y.fontMedium': 'Fonte Média',
            'a11y.fontLarge': 'Fonte Grande',
            'a11y.fontXLarge': 'Fonte Extra Grande',
            'a11y.highContrast': 'Alto Contraste',
            'a11y.reduceMotion': 'Reduzir Movimento',
            'a11y.screenReader': 'Leitor de Tela',
            'a11y.speakPage': 'Ouvir Tela',
            'a11y.stopSpeech': 'Parar Leitura',

            // Toasts
            'toast.saved': 'Salvo com sucesso',
            'toast.deleted': 'Excluído com sucesso',
            'toast.updated': 'Atualizado com sucesso',
            'toast.error': 'Ocorreu um erro',
            'toast.networkError': 'Erro de conexão',
            'toast.unauthorized': 'Sessão expirada. Faça login novamente.',
            'toast.offline': 'Você está offline. Dados salvos localmente.',

            // Modals
            'modal.confirmDelete': 'Tem certeza que deseja excluir?',
            'modal.confirmLogout': 'Deseja sair da conta?',
            'modal.confirmDeleteAccount': 'Esta ação é irreversível. Tem certeza?',

            // Escape / Decoy
            'escape.button': 'Sair rápido',
            'decoy.title': 'Clima',
            'decoy.weather': 'Clima',
            'decoy.notes': 'Bloco de Notas',
            'decoy.calculator': 'Calculadora',
            'decoy.enterPin': 'Digite o PIN para acessar o app real',

            // Pluggy Integration
            'pluggy.title': 'Conexão Bancária',
            'pluggy.subtitle': 'Conecte sua conta para sincronizar transações automaticamente',
            'pluggy.connect': 'Conectar banco',
            'pluggy.connected': 'Conectado',
            'pluggy.disconnect': 'Desconectar',
            'pluggy.sync': 'Sincronizar agora',
            'pluggy.lastSync': 'Última sincronização',
            'pluggy.institutions': 'Bancos disponíveis',
            'pluggy.selectBank': 'Selecione seu banco',
            'pluggy.credentials': 'Credenciais bancárias',
            'pluggy.mfa': 'Autenticação de dois fatores',
            'pluggy.waiting': 'Aguardando autorização no app do banco...',
            'pluggy.success': 'Conta conectada com sucesso!',
            'pluggy.error': 'Erro ao conectar. Tente novamente.',
        },
        'en-US': {
            'nav.dashboard': 'Home',
            'nav.financas': 'Finances',
            'nav.saude': 'Health',
            'nav.rede': 'Network',
            'nav.mais': 'More',
            'common.save': 'Save',
            'common.cancel': 'Cancel',
            'common.delete': 'Delete',
            'common.edit': 'Edit',
            'common.add': 'Add',
            'common.search': 'Search',
            'common.loading': 'Loading...',
            'common.error': 'Error',
            'common.success': 'Success',
            'auth.login': 'Login',
            'auth.register': 'Register',
            'auth.logout': 'Logout',
            'auth.email': 'Email',
            'auth.password': 'Password',
            'auth.pin': 'PIN',
            'dashboard.title': 'Ela no Controle',
            'dashboard.subtitle': 'Your autonomy, your safety',
            'financas.title': 'Finances',
            'financas.subtitle': 'Transition Fund',
            'metas.title': 'Financial Goals',
            'saude.title': 'Intimate Health',
            'rede.title': 'Support Network',
            'cofre.title': 'Secure Vault',
            'preferencias.title': 'Preferences',
            'escape.button': 'Quick Exit',
        },
        'es-ES': {
            'nav.dashboard': 'Inicio',
            'nav.financas': 'Finanzas',
            'nav.saude': 'Salud',
            'nav.rede': 'Red',
            'nav.mais': 'Más',
            'common.save': 'Guardar',
            'common.cancel': 'Cancelar',
            'common.delete': 'Eliminar',
            'common.edit': 'Editar',
            'common.add': 'Añadir',
            'common.search': 'Buscar',
            'common.loading': 'Cargando...',
            'common.error': 'Error',
            'common.success': 'Éxito',
            'auth.login': 'Entrar',
            'auth.register': 'Registrarse',
            'auth.logout': 'Salir',
            'auth.email': 'Correo',
            'auth.password': 'Contraseña',
            'auth.pin': 'PIN',
            'dashboard.title': 'Ella en Control',
            'dashboard.subtitle': 'Tu autonomía, tu seguridad',
            'financas.title': 'Finanzas',
            'financas.subtitle': 'Fondo de Transición',
            'metas.title': 'Metas Financieras',
            'saude.title': 'Salud Íntima',
            'rede.title': 'Red de Apoyo',
            'cofre.title': 'Caja Fuerte',
            'preferencias.title': 'Preferencias',
            'escape.button': 'Salida Rápida',
        }
    };

    let currentLang = 'pt-BR';
    let observers = [];

    function init() {
        const saved = localStorage.getItem('elanc_lang');
        if (saved && translations[saved]) {
            currentLang = saved;
        } else {
            const browserLang = navigator.language || navigator.userLanguage;
            if (translations[browserLang]) {
                currentLang = browserLang;
            }
        }
        applyLanguage(currentLang);
        document.documentElement.lang = currentLang;
    }

    function applyLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('elanc_lang', lang);
        document.documentElement.lang = lang;

        // Update all elements with data-i18n
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = t(key);
            if (text !== key) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = text;
                } else {
                    el.textContent = text;
                }
            }
        });

        // Update select options with data-i18n
        document.querySelectorAll('option[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = t(key);
        });

        notifyObservers(lang);
    }

    function t(key, params = {}) {
        // Keys are flat ('dashboard.welcome'), not nested
        const result = translations[currentLang]?.[key] ?? translations['pt-BR'][key];

        // Replace parameters
        if (typeof result === 'string') {
            return result.replace(/{(\w+)}/g, (match, p1) => params[p1] || match);
        }
        return key;
    }

    function setLanguage(lang) {
        if (translations[lang]) {
            applyLanguage(lang);
        }
    }

    function getLanguage() {
        return currentLang;
    }

    function getAvailableLanguages() {
        return Object.keys(translations);
    }

    function onLanguageChange(callback) {
        observers.push(callback);
        return () => {
            observers = observers.filter(cb => cb !== callback);
        };
    }

    function notifyObservers(lang) {
        observers.forEach(cb => cb(lang));
    }

    // Expose globally
    return {
        init,
        t,
        setLanguage,
        getLanguage,
        getAvailableLanguages,
        onLanguageChange
    };
})();

// Auto-init if not using module system
if (typeof module === 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        window.I18n.init();
    });
}