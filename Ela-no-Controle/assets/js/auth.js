/**
 * Ela no Controle - Authentication Module
 * Handles login, register, session, coercion detection
 */

window.Auth = (function() {
    'use strict';

    let currentUser = null;
    let isCoercionMode = false;
    let authStateListeners = [];

    // DOM Elements
    const elements = {
        loginForm: null,
        registerForm: null,
        coercionForm: null,
        appRoot: null,
        authPages: null
    };

    function cacheElements() {
        elements.loginForm = document.getElementById('login-form');
        elements.registerForm = document.getElementById('register-form');
        elements.coercionForm = document.getElementById('coercion-form');
        elements.appRoot = document.getElementById('app');
        elements.authPages = document.querySelectorAll('.auth-page');
    }

    function init() {
        cacheElements();
        bindEvents();
        checkSession();
    }

    function bindEvents() {
        // Login form
        if (elements.loginForm) {
            elements.loginForm.addEventListener('submit', handleLogin);
        }

        // Register form
        if (elements.registerForm) {
            elements.registerForm.addEventListener('submit', handleRegister);
        }

        // Coercion form
        if (elements.coercionForm) {
            elements.coercionForm.addEventListener('submit', handleCoercion);
        }

        // Switch between login/register
        document.querySelectorAll('[data-switch-auth]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.currentTarget.dataset.switchAuth;
                showAuthPage(target);
            });
        });

        // Show/hide password
        document.querySelectorAll('[data-toggle-password]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetId = e.currentTarget.dataset.togglePassword;
                const input = document.getElementById(targetId);
                if (input) {
                    input.type = input.type === 'password' ? 'text' : 'password';
                    e.currentTarget.querySelector('svg').classList.toggle('hidden');
                }
            });
        });
    }

    async function checkSession() {
        const token = localStorage.getItem('elanc_token');
        if (!token) {
            showAuthPage('login');
            return;
        }

        try {
            const { data } = await window.Api.auth.me();
            if (data?.user) {
                currentUser = data.user;
                isCoercionMode = data.modo_manequim || false;
                notifyAuthStateChange(true);
                window.App.showApp();
                return;
            }
        } catch (e) {
            console.warn('Session check failed:', e);
        }

        // Token invalid
        window.Api.clearTokens();
        showAuthPage('login');
    }

    async function handleLogin(e) {
        e.preventDefault();
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const email = form.email.value.trim();
        const password = form.password.value;
        const pinCoacao = form.pin_coacao?.value || null;

        setLoading(submitBtn, true);
        clearErrors(form);

        try {
            // API envelope: { success, message, data: { user, token } }
            const { data } = await window.Api.auth.login(email, password, pinCoacao);
            window.Api.setTokens(data.token, data.refresh_token);
            currentUser = data.user;
            isCoercionMode = data.modo_manequim || false;

            // Check if coercion PIN was used
            if (pinCoacao) {
                isCoercionMode = true;
                activateDecoyMode();
            }

            notifyAuthStateChange(true);
            window.App.showApp();
            window.Toast.success(window.I18n.t('common.success'));
        } catch (error) {
            // Only server messages reach the user; JS exceptions get a human fallback
            showError(form, (error.name === 'ApiError' && error.message) || 'Não foi possível entrar. Tente de novo.');
            if (error.status === 429) {
                showError(form, window.I18n.t('auth.accountLocked'));
            }
        } finally {
            setLoading(submitBtn, false);
        }
    }

    async function handleRegister(e) {
        e.preventDefault();
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const data = {
            nome_completo: form.nome_completo.value.trim(),
            nome_social: form.nome_social?.value.trim() || null,
            email: form.email.value.trim(),
            telefone: form.telefone?.value.trim() || null,
            senha: form.senha.value,
            pin_coacao: form.pin_coacao?.value || null,
            data_nascimento: form.data_nascimento?.value || null
        };

        // Validate passwords match
        if (form.senha.value !== form.confirmar_senha?.value) {
            showError(form, 'As senhas não conferem');
            return;
        }

        setLoading(submitBtn, true);
        clearErrors(form);

        try {
            await window.Api.auth.register(data);
            window.Toast.success('Conta criada! Faça login.');
            showAuthPage('login');
            form.reset();
        } catch (error) {
            showError(form, (error.name === 'ApiError' && error.message) || 'Não foi possível criar a conta. Tente de novo.');
        } finally {
            setLoading(submitBtn, false);
        }
    }

    async function handleCoercion(e) {
        e.preventDefault();
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const pin = form.pin_coacao.value;

        setLoading(submitBtn, true);
        clearErrors(form);

        try {
            const { data } = await window.Api.auth.coercionCheck(pin);
            if (data?.modo_manequim) {
                isCoercionMode = true;
                activateDecoyMode();
            }
        } catch (error) {
            showError(form, 'PIN incorreto');
        } finally {
            setLoading(submitBtn, false);
        }
    }

    function activateDecoyMode() {
        document.body.classList.add('decoy-mode');
        document.getElementById('app')?.classList.add('hidden');
        document.getElementById('decoy-app')?.classList.remove('hidden');
        window.Security.activateDecoy();
    }

    function deactivateDecoyMode() {
        document.body.classList.remove('decoy-mode');
        document.getElementById('app')?.classList.remove('hidden');
        document.getElementById('decoy-app')?.classList.add('hidden');
        isCoercionMode = false;
    }

    function logout() {
        window.Api.auth.logout().catch(() => {});
        window.Api.clearTokens();
        currentUser = null;
        isCoercionMode = false;
        deactivateDecoyMode();
        notifyAuthStateChange(false);
        window.App.showAuth();
    }

    function getUser() {
        return currentUser;
    }

    function isLoggedIn() {
        return !!currentUser;
    }

    function isDecoyMode() {
        return isCoercionMode;
    }

    function showAuthPage(page) {
        elements.appRoot?.classList.add('hidden');
        elements.authPages?.forEach(p => p.classList.add('hidden'));
        document.getElementById(`auth-${page}`)?.classList.remove('hidden');
    }

    function showApp() {
        elements.authPages?.forEach(p => p.classList.add('hidden'));
        elements.appRoot?.classList.remove('hidden');
    }

    function showAuth() {
        elements.appRoot?.classList.add('hidden');
        showAuthPage('login');
    }

    function notifyAuthStateChange(loggedIn) {
        authStateListeners.forEach(cb => cb(loggedIn, currentUser));
    }

    function onAuthStateChange(callback) {
        authStateListeners.push(callback);
        return () => {
            authStateListeners = authStateListeners.filter(cb => cb !== callback);
        };
    }

    function setLoading(btn, loading) {
        if (!btn) return;
        btn.disabled = loading;
        const text = btn.querySelector('.btn-text');
        const spinner = btn.querySelector('.btn-spinner');
        if (loading) {
            text?.classList.add('hidden');
            spinner?.classList.remove('hidden');
        } else {
            text?.classList.remove('hidden');
            spinner?.classList.add('hidden');
        }
    }

    function showError(form, message) {
        let errorEl = form.querySelector('.form-error');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'form-error text-red-600 dark:text-red-400 text-sm mt-2 flex items-center gap-1';
            form.prepend(errorEl);
        }
        errorEl.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>${message}`;
    }

    function clearErrors(form) {
        form.querySelectorAll('.form-error').forEach(el => el.remove());
        form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    }

    // Password visibility toggle
    function setupPasswordToggles() {
        document.querySelectorAll('[data-toggle-password]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.togglePassword;
                const input = document.getElementById(targetId);
                if (input) {
                    input.type = input.type === 'password' ? 'text' : 'password';
                    btn.querySelectorAll('svg').forEach(svg => svg.classList.toggle('hidden'));
                }
            });
        });
    }

    return {
        init,
        login: handleLogin,
        register: handleRegister,
        logout,
        getUser,
        isLoggedIn,
        isDecoyMode,
        showAuthPage,
        showApp,
        showAuth,
        onAuthStateChange,
        activateDecoyMode,
        deactivateDecoyMode
    };
})();