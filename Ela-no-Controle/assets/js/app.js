/**
 * Ela no Controle - Main App Router
 * Handles navigation, page rendering, module lifecycle
 */

window.App = (function() {
    'use strict';

    let currentPage = 'dashboard';
    let currentModule = null;
    let modules = {};
    let pageCache = {};

    // Page definitions
    const pages = {
        dashboard: {
            title: 'Início',
            icon: 'home',
            requiresAuth: true
        },
        financas: {
            title: 'Finanças',
            icon: 'wallet',
            requiresAuth: true
        },
        saude: {
            title: 'Saúde',
            icon: 'heart-pulse',
            requiresAuth: true
        },
        rede: {
            title: 'Rede',
            icon: 'users',
            requiresAuth: true
        },
        mais: {
            title: 'Mais',
            icon: 'more-horizontal',
            requiresAuth: true
        },
        // Reached from "Mais"; no tab of their own
        metas: { title: 'Metas', requiresAuth: true },
        mural: { title: 'Mural', requiresAuth: true },
        logistica: { title: 'Logística', requiresAuth: true },
        cofre: { title: 'Cofre', requiresAuth: true },
        preferencias: { title: 'Preferências', requiresAuth: true }
    };

    function init() {
        bindNavigation();
        bindModals();
        bindToasts();
        // No page load here: Auth calls showApp() once the session is confirmed
    }

    function bindNavigation() {
        // Tab bar navigation
        document.querySelectorAll('.tab-item[data-page]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                navigateTo(page);
            });
        });

        // Handle hash changes for deep linking
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.slice(1);
            if (hash && pages[hash]) {
                navigateTo(hash, false);
            }
        });

        // Initial hash
        if (window.location.hash) {
            const hash = window.location.hash.slice(1);
            if (pages[hash]) {
                currentPage = hash;
            }
        }
    }

    function bindModals() {
        // Close modal on overlay click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                closeAllModals();
            }
        });

        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeAllModals();
            }
        });
    }

    function bindToasts() {
        // Toast container is in HTML
    }

    function navigateTo(page, pushState = true) {
        if (!pages[page]) return;

        // Check auth
        if (pages[page].requiresAuth && !window.Auth.isLoggedIn()) {
            window.Auth.showAuth();
            return;
        }

        // Update active tab
        document.querySelectorAll('.tab-item').forEach(tab => {
            // Pages opened from "Mais" keep that tab lit
            const tabPage = document.querySelector(`.tab-item[data-page="${page}"]`) ? page : 'mais';
            tab.classList.toggle('active', tab.dataset.page === tabPage);
            tab.setAttribute('aria-selected', tab.dataset.page === tabPage);
        });

        // Update URL
        if (pushState) {
            window.location.hash = page;
        }

        // Load page
        loadPage(page);
    }

    async function loadPage(page) {
        currentPage = page;

        // Show loading
        showPageLoading(true);

        try {
            // Destroy current module
            if (currentModule && typeof currentModule.destroy === 'function') {
                currentModule.destroy();
            }

            // Load module if not cached
            if (!modules[page]) {
                await loadModule(page);
            }

            currentModule = modules[page];

            // Render page
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.innerHTML = currentModule.render ? currentModule.render() : '';

                // Initialize module
                if (typeof currentModule.init === 'function') {
                    currentModule.init();
                }
            }

            // Update page title
            document.title = `${pages[page].title} - Ela no Controle`;

            // Announce for screen readers
            announcePageChange(pages[page].title);
        } catch (error) {
            console.error('Failed to load page:', error);
            showPageError(page, error.message);
        } finally {
            showPageLoading(false);
        }
    }

    async function loadModule(page) {
        // Dynamic import would be ideal but we're using script tags
        // Modules are loaded via script tags in index.html
        const moduleName = page.charAt(0).toUpperCase() + page.slice(1);
        if (window[moduleName] && typeof window[moduleName].init === 'function') {
            modules[page] = window[moduleName];
        } else {
            // Create minimal module
            modules[page] = createDefaultModule(page);
        }
    }

    function createDefaultModule(page) {
        return {
            render: () => `
                <div class="page-content">
                    <div class="empty-state" style="padding-top: 60px;">
                        <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                        </svg>
                        <h3 class="empty-state-title">${pages[page].title}</h3>
                        <p class="empty-state-message">Esta funcionalidade está em desenvolvimento.</p>
                    </div>
                </div>
            `,
            init: () => {},
            destroy: () => {}
        };
    }

    function showPageLoading(show) {
        const mainContent = document.getElementById('main-content');
        if (!mainContent) return;

        if (show) {
            mainContent.innerHTML = `
                <div class="page-content flex items-center justify-center min-h-[300px]">
                    <div class="flex flex-col items-center gap-4">
                        <div class="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                        <p class="text-gray-500 dark:text-gray-400">${window.I18n.t('common.loading')}</p>
                    </div>
                </div>
            `;
        }
    }

    function showPageError(page, message) {
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = `
                <div class="page-content">
                    <div class="empty-state" style="padding-top: 60px;">
                        <svg class="empty-state-icon text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                        </svg>
                        <h3 class="empty-state-title">Erro ao carregar</h3>
                        <p class="empty-state-message">${message}</p>
                        <button class="btn-primary" onclick="window.App.loadPage('${page}')">${window.I18n.t('common.continue')}</button>
                    </div>
                </div>
            `;
        }
    }

    function announcePageChange(title) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = `${title}, carregado`;
        }
    }

    // ========== MODAL MANAGEMENT ==========
    function openModal(content, options = {}) {
        const container = document.getElementById('modals-container');
        if (!container) return;

        const id = options.id || `modal-${Date.now()}`;
        const size = options.size || 'md'; // sm, md, lg, xl, full

        const sizeClasses = {
            sm: 'max-w-sm',
            md: 'max-w-md',
            lg: 'max-w-lg',
            xl: 'max-w-xl',
            full: 'max-w-4xl'
        };

        const modalHtml = `
            <div class="modal-overlay" data-modal-id="${id}" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
                <div class="modal-content ${sizeClasses[size]} w-full">
                    ${options.showClose !== false ? `
                        <button class="modal-close absolute top-4 right-4 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                    ` : ''}
                    ${content}
                </div>
            </div>
        `;

        container.insertAdjacentHTML('beforeend', modalHtml);

        const modal = container.querySelector(`[data-modal-id="${id}"]`);
        const closeBtn = modal?.querySelector('.modal-close');

        closeBtn?.addEventListener('click', () => closeModal(id));
        modal?.querySelector('.modal-overlay')?.addEventListener('click', (e) => {
            if (e.target === e.currentTarget) closeModal(id);
        });

        // Focus trap
        trapFocus(modal);

        return id;
    }

    function closeModal(id) {
        const container = document.getElementById('modals-container');
        const modal = container?.querySelector(`[data-modal-id="${id}"]`);
        if (modal) {
            modal.querySelector('.modal-content')?.classList.add('animate-fade-in');
            modal.classList.add('animate-fade-in');
            setTimeout(() => modal.remove(), 150);
        }
    }

    function closeAllModals() {
        const container = document.getElementById('modals-container');
        container?.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.remove();
        });
    }

    function trapFocus(modal) {
        const focusable = modal?.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        first.focus();

        modal?.addEventListener('keydown', function handleTab(e) {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                }
            } else {
                if (document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
    }

    // ========== TOAST NOTIFICATIONS ==========
    function showToast(message, type = 'info', duration = 4000) {
        const container = document.getElementById('toasts-container');
        if (!container) return;

        const icons = {
            success: '<svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
            error: '<svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
            warning: '<svg class="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>',
            info: '<svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
        };

        const toast = document.createElement('div');
        toast.className = `toast toast-${type} animate-slide-up`;
        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || icons.info}</div>
            <div class="toast-content flex-1">
                <p class="toast-message">${message}</p>
            </div>
            <button class="toast-close" aria-label="Fechar">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
        `;

        toast.querySelector('.toast-close')?.addEventListener('click', () => hideToast(toast));
        container.appendChild(toast);

        if (duration > 0) {
            setTimeout(() => hideToast(toast), duration);
        }

        return toast;
    }

    function hideToast(toast) {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 150);
    }

    // Toast convenience methods
    const Toast = {
        success: (msg, dur) => showToast(msg, 'success', dur),
        error: (msg, dur) => showToast(msg, 'error', dur),
        warning: (msg, dur) => showToast(msg, 'warning', dur),
        info: (msg, dur) => showToast(msg, 'info', dur)
    };

    // ========== APP STATE ==========
    function showApp() {
        document.getElementById('app')?.classList.remove('hidden');
        document.querySelectorAll('.auth-page').forEach(p => p.classList.add('hidden'));
        navigateTo(currentPage, false); // also syncs the active tab
    }

    function showAuth() {
        document.getElementById('app')?.classList.add('hidden');
        document.querySelectorAll('.auth-page').forEach(p => p.classList.add('hidden'));
        document.getElementById('auth-login')?.classList.remove('hidden');
    }

    function getCurrentPage() {
        return currentPage;
    }

    function getCurrentModule() {
        return currentModule;
    }

    // Register a module (for lazy-loaded modules)
    function registerModule(name, module) {
        modules[name] = module;
    }

    return {
        init,
        navigateTo,
        loadPage,
        showApp,
        showAuth,
        getCurrentPage,
        getCurrentModule,
        registerModule,
        openModal,
        closeModal,
        closeAllModals,
        Toast
    };
})();

window.Toast = window.App.Toast;

// "Mais" tab: index of the modules that don't fit in the tab bar
window.Mais = {
    items: [
        ['metas', 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'],
        ['cofre', 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'],
        ['mural', 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'],
        ['logistica', 'M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0'],
        ['preferencias', 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z']
    ],
    render() {
        const t = window.I18n.t;
        return `
            <div class="page-content space-y-6">
                <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Mais</h1>
                <nav class="card divide-y divide-gray-200 dark:divide-gray-800" aria-label="Outros módulos">
                    ${this.items.map(([page, d]) => `
                        <button class="w-full flex items-center gap-4 px-4 py-3.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors" data-goto="${page}">
                            <span class="w-10 h-10 shrink-0 rounded-lg bg-gray-100 dark:bg-gray-800 text-ink dark:text-white flex items-center justify-center">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>
                            </span>
                            <span class="flex-1 min-w-0">
                                <span class="block font-semibold text-gray-900 dark:text-white">${t(page + '.title')}</span>
                                <span class="block text-sm text-gray-500 dark:text-gray-400 truncate">${t(page + '.subtitle')}</span>
                            </span>
                            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                        </button>`).join('')}
                </nav>
            </div>`;
    },
    init() {
        document.querySelectorAll('[data-goto]').forEach(b =>
            b.addEventListener('click', () => window.App.navigateTo(b.dataset.goto)));
    }
};
