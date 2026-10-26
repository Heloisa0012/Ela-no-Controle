/**
 * Ela no Controle - Preferências Module
 */

window.Preferencias = (function() {
    'use strict';

    let preferences = {};
    let userData = null;

    function render() {
        return `
            <div class="page-content space-y-6">
                <header>
                    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('preferencias.title')}</h1>
                    <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('preferencias.subtitle')}</p>
                </header>

                <!-- Language & Region -->
                <section class="card p-4 space-y-4" aria-labelledby="lang-title">
                    <h2 id="lang-title" class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/></svg>
                        ${window.I18n.t('preferencias.language')}
                    </h2>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label class="label">${window.I18n.t('preferencias.language')}</label>
                            <select id="pref-language" class="input select">
                                <option value="pt-BR">Português (Brasil)</option>
                                <option value="en-US">English (US)</option>
                                <option value="es-ES">Español</option>
                            </select>
                        </div>
                    </div>
                </section>

                <!-- Appearance -->
                <section class="card p-4 space-y-4" aria-labelledby="appearance-title">
                    <h2 id="appearance-title" class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                        ${window.I18n.t('preferencias.theme')}
                    </h2>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label class="label">${window.I18n.t('preferencias.theme')}</label>
                            <select id="pref-theme" class="input select">
                                <option value="light">${window.I18n.t('preferencias.theme.light')}</option>
                                <option value="dark">${window.I18n.t('preferencias.theme.dark')}</option>
                                <option value="system">${window.I18n.t('preferencias.theme.system')}</option>
                            </select>
                        </div>
                        <div>
                            <label class="label">${window.I18n.t('preferencias.fontSize')}</label>
                            <select id="pref-font-size" class="input select">
                                <option value="small">${window.I18n.t('preferencias.fontSize.small')}</option>
                                <option value="medium">${window.I18n.t('preferencias.fontSize.medium')}</option>
                                <option value="large">${window.I18n.t('preferencias.fontSize.large')}</option>
                                <option value="extra_large">${window.I18n.t('preferencias.fontSize.extraLarge')}</option>
                            </select>
                        </div>
                    </div>
                </section>

                <!-- Camouflage Mode -->
                <section class="card p-4 space-y-4 border-l-4 border-amber-500" aria-labelledby="camouflage-title">
                    <h2 id="camouflage-title" class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                        ${window.I18n.t('preferencias.camouflage')}
                    </h2>
                    <div class="flex items-center gap-3">
                        <label class="flex items-center gap-2 cursor-pointer flex-1">
                            <input type="checkbox" id="pref-camouflage" class="switch-input">
                            <span class="switch-slider"></span>
                        </label>
                        <span class="text-sm text-gray-500 dark:text-gray-400">${window.I18n.t('preferencias.camouflage')}</span>
                    </div>
                    <div id="camouflage-options" class="hidden">
                        <label class="label">${window.I18n.t('preferencias.camouflageTheme')}</label>
                        <select id="pref-camouflage-theme" class="input select">
                            <option value="weather">${window.I18n.t('preferencias.camouflageTheme.weather')}</option>
                            <option value="notes">${window.I18n.t('preferencias.camouflageTheme.notes')}</option>
                            <option value="calculator">${window.I18n.t('preferencias.camouflageTheme.calculator')}</option>
                        </select>
                    </div>
                </section>

                <!-- Accessibility -->
                <section class="card p-4 space-y-4" aria-labelledby="a11y-title">
                    <h2 id="a11y-title" class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                        ${window.I18n.t('nav.mais')} > Acessibilidade
                    </h2>
                    <div class="space-y-3">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="pref-high-contrast" class="checkbox">
                            <span>${window.I18n.t('a11y.highContrast')}</span>
                        </label>
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="pref-reduce-motion" class="checkbox">
                            <span>${window.I18n.t('a11y.reduceMotion')}</span>
                        </label>
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="pref-screen-reader" class="checkbox">
                            <span>${window.I18n.t('a11y.screenReader')}</span>
                        </label>
                    </div>
                </section>

                <!-- Notifications -->
                <section class="card p-4 space-y-4" aria-labelledby="notif-title">
                    <h2 id="notif-title" class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
                        Notificações
                    </h2>
                    <div class="space-y-3">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="pref-push-notifications" class="checkbox">
                            <span>${window.I18n.t('preferencias.pushNotifications')}</span>
                        </label>
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="pref-email-notifications" class="checkbox">
                            <span>${window.I18n.t('preferencias.emailNotifications')}</span>
                        </label>
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="pref-sms-notifications" class="checkbox">
                            <span>${window.I18n.t('preferencias.smsNotifications')}</span>
                        </label>
                    </div>
                </section>

                <!-- Security -->
                <section class="card p-4 space-y-4 border-l-4 border-red-500" aria-labelledby="security-title">
                    <h2 id="security-title" class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                        ${window.I18n.t('preferencias.security')}
                    </h2>
                    <div class="space-y-3">
                        <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                            <div>
                                <p class="font-medium text-gray-900 dark:text-white">${window.I18n.t('preferencias.autoLogout')}</p>
                                <p class="text-sm text-gray-500 dark:text-gray-400">Tempo de inatividade para logout automático</p>
                            </div>
                            <select id="pref-auto-logout" class="input select w-auto">
                                <option value="1">1 minuto</option>
                                <option value="2">2 minutos</option>
                                <option value="5">5 minutos</option>
                                <option value="10">10 minutos</option>
                                <option value="30">30 minutos</option>
                            </select>
                        </div>
                        <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                            <div>
                                <p class="font-medium text-gray-900 dark:text-white">${window.I18n.t('preferencias.biometrics')}</p>
                                <p class="text-sm text-gray-500 dark:text-gray-400">Usar digital/face para desbloquear</p>
                            </div>
                            <label class="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" id="pref-biometrics" class="switch-input">
                                <span class="switch-slider"></span>
                            </label>
                        </div>
                        <button class="btn-secondary w-full" data-action="change-password">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                            ${window.I18n.t('preferencias.changePassword')}
                        </button>
                        <button class="btn-secondary w-full" data-action="change-pin">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                            ${window.I18n.t('preferencias.changePin')}
                        </button>
                        <button class="btn-secondary w-full" data-action="change-coercion-pin">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                            ${window.I18n.t('preferencias.coercionPin')}
                        </button>
                    </div>
                </section>

                <!-- Data Privacy -->
                <section class="card p-4 space-y-4 border-l-4 border-blue-500" aria-labelledby="privacy-title">
                    <h2 id="privacy-title" class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                        ${window.I18n.t('preferencias.dataPrivacy')}
                    </h2>
                    <div class="space-y-3">
                        <button class="btn-secondary w-full text-left" data-action="export-data">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                            ${window.I18n.t('preferencias.exportData')}
                        </button>
                        <button class="btn-danger w-full text-left" data-action="delete-account">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            ${window.I18n.t('preferencias.deleteAccount')}
                        </button>
                    </div>
                </section>

                <!-- App Info -->
                <section class="card p-5 flex items-start gap-4">
                    <div class="brand-tile w-11 h-11 shrink-0">
                        <svg class="w-7 h-7" aria-hidden="true"><use href="#brand-mark"/></svg>
                    </div>
                    <div class="space-y-1">
                        <p class="font-display font-semibold text-gray-900 dark:text-white">Ela no Controle <span class="font-sans font-normal text-sm text-gray-500 dark:text-gray-400">v1.0.0</span></p>
                        <p class="text-sm text-gray-500 dark:text-gray-400">Autonomia digital, com segurança e acessibilidade.</p>
                        <p class="text-sm text-gray-500 dark:text-gray-400">Desenvolvido por Maria Heloísa, [Nome 2], [Nome 3] e [Nome 4].</p>
                    </div>
                </section>
            </div>
        `;
    }

    async function init() {
        await loadPreferences();
        bindEvents();
        updateUI();
    }

    async function loadPreferences() {
        try {
            userData = window.Auth.getUser();
            const res = await window.Api.preferencias.get();
            preferences = res || {};
        } catch (error) {
            console.error('Failed to load preferences:', error);
        }
    }

    function updateUI() {
        // Language
        const set = (id, prop, val) => { const el = document.getElementById(id); if (el) el[prop] = val; };
        set('pref-language', 'value', preferences.idioma || 'pt-BR');

        // Theme
        set('pref-theme', 'value', preferences.tema || 'system');
        set('pref-font-size', 'value', preferences.fonte_tamanho || 'medium');

        // Camouflage
        set('pref-camouflage', 'checked', preferences.modo_camuflagem || false);
        set('pref-camouflage-theme', 'value', preferences.tema_camufado || 'weather');
        document.getElementById('camouflage-options')?.classList.toggle('hidden', !preferences.modo_camuflagem);

        // Accessibility
        set('pref-high-contrast', 'checked', preferences.alto_contraste || false);
        set('pref-reduce-motion', 'checked', preferences.reduzir_movimento || false);
        set('pref-screen-reader', 'checked', preferences.leitor_tela_ativo || false);

        // Notifications
        set('pref-push-notifications', 'checked', preferences.notificacoes_push !== false);
        set('pref-email-notifications', 'checked', preferences.notificacoes_email || false);
        set('pref-sms-notifications', 'checked', preferences.notificacoes_sms || false);

        // Security
        set('pref-auto-logout', 'value', preferences.auto_logout_minutos || 2);
        set('pref-biometrics', 'checked', preferences.biometria_ativa || false);

        // Apply accessibility settings
        applyAccessibilitySettings();
    }

    function applyAccessibilitySettings() {
        const root = document.documentElement;

        // High contrast
        root.classList.toggle('high-contrast', preferences.alto_contraste);

        // Reduce motion
        root.classList.toggle('reduce-motion', preferences.reduzir_movimento);

        // Font size
        root.classList.remove('font-small', 'font-medium', 'font-large', 'font-xl');
        const sizeMap = {
            small: 'font-small',
            medium: 'font-medium',
            large: 'font-large',
            extra_large: 'font-xl'
        };
        if (sizeMap[preferences.fonte_tamanho]) {
            root.classList.add(sizeMap[preferences.fonte_tamanho]);
        }

        // Screen reader announcements
        if (preferences.leitor_tela_ativo) {
            root.setAttribute('data-screen-reader', 'true');
        } else {
            root.removeAttribute('data-screen-reader');
        }
    }

    function bindEvents() {
        // Language change
        document.getElementById('pref-language')?.addEventListener('change', async (e) => {
            await savePreference('idioma', e.target.value);
            window.I18n.setLanguage(e.target.value);
            window.Toast.success('Idioma alterado');
        });

        // Theme change
        document.getElementById('pref-theme')?.addEventListener('change', async (e) => {
            await savePreference('tema', e.target.value);
            applyTheme(e.target.value);
            window.Toast.success('Tema alterado');
        });

        // Font size
        document.getElementById('pref-font-size')?.addEventListener('change', async (e) => {
            await savePreference('fonte_tamanho', e.target.value);
            applyAccessibilitySettings();
        });

        // Camouflage
        document.getElementById('pref-camouflage')?.addEventListener('change', async (e) => {
            await savePreference('modo_camuflagem', e.target.checked);
            document.getElementById('camouflage-options')?.classList.toggle('hidden', !e.target.checked);
            window.Security.savePreferences({ modo_camuflagem: e.target.checked });
        });

        document.getElementById('pref-camouflage-theme')?.addEventListener('change', async (e) => {
            await savePreference('tema_camufado', e.target.value);
            window.Security.setDecoyTheme(e.target.value);
        });

        // Accessibility
        document.getElementById('pref-high-contrast')?.addEventListener('change', async (e) => {
            await savePreference('alto_contraste', e.target.checked);
            applyAccessibilitySettings();
        });

        document.getElementById('pref-reduce-motion')?.addEventListener('change', async (e) => {
            await savePreference('reduzir_movimento', e.target.checked);
            applyAccessibilitySettings();
        });

        document.getElementById('pref-screen-reader')?.addEventListener('change', async (e) => {
            await savePreference('leitor_tela_ativo', e.target.checked);
            applyAccessibilitySettings();
        });

        // Notifications
        document.getElementById('pref-push-notifications')?.addEventListener('change', async (e) => {
            await savePreference('notificacoes_push', e.target.checked);
        });

        document.getElementById('pref-email-notifications')?.addEventListener('change', async (e) => {
            await savePreference('notificacoes_email', e.target.checked);
        });

        document.getElementById('pref-sms-notifications')?.addEventListener('change', async (e) => {
            await savePreference('notificacoes_sms', e.target.checked);
        });

        // Security
        document.getElementById('pref-auto-logout')?.addEventListener('change', async (e) => {
            await savePreference('auto_logout_minutos', parseInt(e.target.value));
            window.Security.loadPreferences();
        });

        document.getElementById('pref-biometrics')?.addEventListener('change', async (e) => {
            await savePreference('biometria_ativa', e.target.checked);
        });

        // Action buttons
        document.querySelector('[data-action="change-password"]')?.addEventListener('click', () => openChangePasswordModal());
        document.querySelector('[data-action="change-pin"]')?.addEventListener('click', () => openChangePinModal());
        document.querySelector('[data-action="change-coercion-pin"]')?.addEventListener('click', () => openChangeCoercionPinModal());
        document.querySelector('[data-action="export-data"]')?.addEventListener('click', exportData);
        document.querySelector('[data-action="delete-account"]')?.addEventListener('click', confirmDeleteAccount);
    }

    async function savePreference(key, value) {
        preferences[key] = value;
        try {
            await window.Api.preferencias.update({ [key]: value });
        } catch (error) {
            console.error('Failed to save preference:', error);
            // Revert on error
            loadPreferences().then(updateUI);
        }
    }

    function applyTheme(theme) {
        const root = document.documentElement;
        root.classList.remove('dark');
        if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            root.classList.add('dark');
        }
        localStorage.setItem('elanc_theme', theme);
    }

    function openChangePasswordModal() {
        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${window.I18n.t('preferencias.changePassword')}</h3>
            </div>
            <form id="change-password-form" class="modal-body space-y-4">
                <div>
                    <label class="label">Senha atual</label>
                    <input type="password" name="current_password" class="input" required autocomplete="current-password">
                </div>
                <div>
                    <label class="label">Nova senha</label>
                    <input type="password" name="new_password" class="input" required autocomplete="new-password" minlength="8">
                </div>
                <div>
                    <label class="label">Confirmar nova senha</label>
                    <input type="password" name="confirm_password" class="input" required autocomplete="new-password">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="change-password-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'change-password-modal' });

        document.getElementById('change-password-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            if (form.new_password.value !== form.confirm_password.value) {
                window.Toast.error('As senhas não conferem');
                return;
            }
            if (form.new_password.value.length < 8) {
                window.Toast.error('A senha deve ter pelo menos 8 caracteres');
                return;
            }

            try {
                // This would call an API endpoint to change password
                // For now, just show success
                window.Toast.success('Senha alterada (implementar API)');
                window.App.closeModal('change-password-modal');
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function openChangePinModal() {
        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${window.I18n.t('preferencias.changePin')}</h3>
            </div>
            <form id="change-pin-form" class="modal-body space-y-4">
                <div>
                    <label class="label">PIN atual (4 dígitos)</label>
                    <input type="password" name="current_pin" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="input text-center text-2xl tracking-widest" required autocomplete="off">
                </div>
                <div>
                    <label class="label">Novo PIN (4 dígitos)</label>
                    <input type="password" name="new_pin" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="input text-center text-2xl tracking-widest" required autocomplete="off">
                </div>
                <div>
                    <label class="label">Confirmar novo PIN</label>
                    <input type="password" name="confirm_pin" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="input text-center text-2xl tracking-widest" required autocomplete="off">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="change-pin-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'change-pin-modal' });

        document.getElementById('change-pin-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            if (form.new_pin.value !== form.confirm_pin.value) {
                window.Toast.error('Os PINs não conferem');
                return;
            }
            if (form.new_pin.value.length !== 4) {
                window.Toast.error('O PIN deve ter 4 dígitos');
                return;
            }

            try {
                window.Toast.success('PIN alterado (implementar API)');
                window.App.closeModal('change-pin-modal');
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function openChangeCoercionPinModal() {
        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${window.I18n.t('preferencias.coercionPin')}</h3>
            </div>
            <form id="change-coercion-pin-form" class="modal-body space-y-4">
                <p class="text-gray-500 dark:text-gray-400 text-sm">${window.I18n.t('auth.coercionPinHelp')}</p>
                <div>
                    <label class="label">PIN de coação atual (4 dígitos)</label>
                    <input type="password" name="current_pin" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="input text-center text-2xl tracking-widest" required autocomplete="off">
                </div>
                <div>
                    <label class="label">Novo PIN de coação (4 dígitos)</label>
                    <input type="password" name="new_pin" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="input text-center text-2xl tracking-widest" required autocomplete="off">
                </div>
                <div>
                    <label class="label">Confirmar novo PIN</label>
                    <input type="password" name="confirm_pin" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="input text-center text-2xl tracking-widest" required autocomplete="off">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="change-coercion-pin-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'change-coercion-pin-modal' });

        document.getElementById('change-coercion-pin-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            if (form.new_pin.value !== form.confirm_pin.value) {
                window.Toast.error('Os PINs não conferem');
                return;
            }
            if (form.new_pin.value.length !== 4) {
                window.Toast.error('O PIN deve ter 4 dígitos');
                return;
            }

            try {
                window.Toast.success('PIN de coação alterado (implementar API)');
                window.App.closeModal('change-coercion-pin-modal');
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    async function exportData() {
        if (!confirm('Exportar todos os seus dados? Isso criará um arquivo JSON com todas as suas informações.')) return;

        try {
            window.Toast.info('Preparando exportação...');
            // In a real implementation, this would call an export API
            // For now, create a local export
            const exportData = {
                user: userData,
                preferences: preferences,
                exportDate: new Date().toISOString(),
                version: '1.0.0'
            };

            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ela-no-controle-export-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);

            window.Toast.success('Dados exportados com sucesso');
        } catch (error) {
            window.Toast.error('Erro ao exportar dados');
        }
    }

    function confirmDeleteAccount() {
        if (!confirm(window.I18n.t('modal.confirmDeleteAccount'))) return;

        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title text-red-600" id="modal-title">Confirmar exclusão</h3>
            </div>
            <div class="modal-body space-y-4">
                <p class="text-gray-500 dark:text-gray-400">Esta ação é <strong>irreversível</strong>. Todos os seus dados serão permanentemente excluídos:</p>
                <ul class="list-disc list-inside space-y-1 text-gray-500 dark:text-gray-400">
                    <li>Conta e perfil</li>
                    <li>Transações financeiras</li>
                    <li>Metas e progresso</li>
                    <li>Registros de saúde</li>
                    <li>Documentos do cofre</li>
                    <li>Benefícios de transporte</li>
                    <li>Histórico de atividade</li>
                </ul>
                <p class="text-red-600 dark:text-red-400 text-sm">Digite "EXCLUIR" para confirmar:</p>
                <input type="text" id="delete-confirmation" class="input" placeholder="EXCLUIR" autocomplete="off">
            </div>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="button" class="btn-danger" id="confirm-delete-btn" disabled>${window.I18n.t('preferencias.deleteAccount')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'delete-account-modal' });

        const input = document.getElementById('delete-confirmation');
        const btn = document.getElementById('confirm-delete-btn');
        input?.addEventListener('input', () => {
            btn.disabled = input.value !== 'EXCLUIR';
        });
        btn?.addEventListener('click', async () => {
            try {
                // Call delete account API
                window.Toast.success('Conta excluída (implementar API)');
                window.App.closeModal('delete-account-modal');
                window.Auth.logout();
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function destroy() {
        // Cleanup
    }

    return {
        render,
        init,
        destroy
    };
})();