/**
 * Ela no Controle - Dashboard Module
 */

window.Dashboard = (function() {
    'use strict';

    let userData = null;
    let financeSummary = null;
    let healthAlerts = [];
    let goalsProgress = [];
    let recentTransactions = [];

    function render() {
        return `
            <div class="page-content space-y-6">
                <!-- Welcome Header -->
                <section class="welcome-section" aria-label="Boas-vindas">
                    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">
                                ${window.I18n.t('dashboard.welcome', { name: userData?.nome_social || 'Usuária' })}
                            </h1>
                            <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('dashboard.subtitle')}</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <button class="btn-primary" data-action="quick-add-transaction">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                                <span>${window.I18n.t('financas.addTransaction')}</span>
                            </button>
                        </div>
                    </div>
                </section>

                <!-- Financial Summary Cards -->
                <section aria-labelledby="finance-summary-title" class="space-y-4">
                    <h2 id="finance-summary-title" class="sr-only">${window.I18n.t('dashboard.financialSummary')}</h2>
                    <!-- Balance leads; income/expense are supporting figures -->
                    <article class="rounded-2xl bg-ink text-white p-5 sm:p-6 dark:bg-gray-900 dark:ring-1 dark:ring-gray-800" data-sensitive>
                        <p class="text-sm text-white/70">${window.I18n.t('financas.balance')}</p>
                        <p class="font-display text-4xl font-semibold tracking-tight mt-1 tabular-nums" id="balance">R$ 0,00</p>
                        <div class="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-white/10">
                            <div>
                                <p class="flex items-center gap-1.5 text-sm text-white/70">
                                    <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 17L17 7m0 0H8m9 0v9"/></svg>
                                    ${window.I18n.t('financas.totalIncome')}
                                </p>
                                <p class="text-lg font-semibold mt-0.5 tabular-nums" id="total-income">R$ 0,00</p>
                            </div>
                            <div>
                                <p class="flex items-center gap-1.5 text-sm text-white/70">
                                    <svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 7L7 17m0 0h9m-9 0V8"/></svg>
                                    ${window.I18n.t('financas.totalExpense')}
                                </p>
                                <p class="text-lg font-semibold mt-0.5 tabular-nums" id="total-expense">R$ 0,00</p>
                            </div>
                        </div>
                    </article>
                </section>

                <!-- Quick Actions -->
                <section aria-labelledby="quick-actions-title" class="space-y-4">
                    <h2 id="quick-actions-title" class="text-lg font-semibold text-gray-900 dark:text-white">${window.I18n.t('dashboard.quickActions')}</h2>
                    <div class="grid grid-cols-2 gap-3">
                        <button class="card p-4 quick-action-btn text-left" data-action="nav-financas">
                            <div class="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-3">
                                <svg class="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                            </div>
                            <h3 class="font-semibold text-gray-900 dark:text-white">${window.I18n.t('nav.financas')}</h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('financas.subtitle')}</p>
                        </button>

                        <button class="card p-4 quick-action-btn text-left" data-action="nav-saude">
                            <div class="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-3">
                                <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                            </div>
                            <h3 class="font-semibold text-gray-900 dark:text-white">${window.I18n.t('nav.saude')}</h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('saude.subtitle')}</p>
                        </button>

                        <button class="card p-4 quick-action-btn text-left" data-action="nav-rede">
                            <div class="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-3">
                                <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                            </div>
                            <h3 class="font-semibold text-gray-900 dark:text-white">${window.I18n.t('nav.rede')}</h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('rede.subtitle')}</p>
                        </button>

                        <button class="card p-4 quick-action-btn text-left" data-action="nav-cofre">
                            <div class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3">
                                <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                            </div>
                            <h3 class="font-semibold text-gray-900 dark:text-white">${window.I18n.t('cofre.title')}</h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('cofre.subtitle')}</p>
                        </button>
                    </div>
                </section>

                <!-- Goals Progress -->
                <section aria-labelledby="goals-title" class="space-y-4">
                    <div class="flex items-center justify-between">
                        <h2 id="goals-title" class="text-lg font-semibold text-gray-900 dark:text-white">${window.I18n.t('dashboard.goalsProgress')}</h2>
                        <button class="btn-ghost btn-sm" data-action="nav-metas">${window.I18n.t('common.viewAll')}</button>
                    </div>
                    <div id="goals-list" class="space-y-3">
                        <div class="card p-4 text-center py-8">
                            <svg class="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                            <p class="text-gray-500 dark:text-gray-400">${window.I18n.t('dashboard.noGoals')}</p>
                            <button class="btn-primary btn-sm mt-3" data-action="create-goal">${window.I18n.t('metas.create')}</button>
                        </div>
                    </div>
                </section>

                <!-- Recent Transactions -->
                <section aria-labelledby="transactions-title" class="space-y-4">
                    <div class="flex items-center justify-between">
                        <h2 id="transactions-title" class="text-lg font-semibold text-gray-900 dark:text-white">${window.I18n.t('dashboard.recentTransactions')}</h2>
                        <button class="btn-ghost btn-sm" data-action="nav-financas">${window.I18n.t('common.viewAll')}</button>
                    </div>
                    <div id="transactions-list" class="space-y-2">
                        <div class="card p-4 text-center py-8">
                            <p class="text-gray-500 dark:text-gray-400">${window.I18n.t('dashboard.noTransactions')}</p>
                            <button class="btn-primary btn-sm mt-3" data-action="quick-add-transaction">${window.I18n.t('financas.addTransaction')}</button>
                        </div>
                    </div>
                </section>

                <!-- Health Alerts -->
                <section aria-labelledby="health-title" class="space-y-4" id="health-section">
                    <div class="flex items-center justify-between">
                        <h2 id="health-title" class="text-lg font-semibold text-gray-900 dark:text-white">${window.I18n.t('dashboard.healthAlerts')}</h2>
                        <button class="btn-ghost btn-sm" data-action="nav-saude">${window.I18n.t('common.viewAll')}</button>
                    </div>
                    <div id="health-alerts-list" class="space-y-2">
                        <div class="card p-4 text-center py-8">
                            <p class="text-gray-500 dark:text-gray-400">Nenhum alerta de saúde no momento</p>
                        </div>
                    </div>
                </section>

                <!-- Emergency Banner -->
                <section class="emergency-banner" aria-label="Contatos de emergência">
                    <div class="card p-4 border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20">
                        <div class="flex items-start gap-3">
                            <div class="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                                <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                            </div>
                            <div class="flex-1">
                                <h3 class="font-semibold text-red-800 dark:text-red-200">${window.I18n.t('rede.emergency')}</h3>
                                <p class="text-sm text-red-700 dark:text-red-300 mt-1">${window.I18n.t('rede.disque180Desc')}</p>
                                <div class="flex gap-2 mt-3">
                                    <a href="tel:180" class="btn-danger btn-sm">${window.I18n.t('rede.disque180')}</a>
                                    <a href="tel:190" class="btn-secondary btn-sm">Polícia 190</a>
                                    <a href="tel:192" class="btn-secondary btn-sm">SAMU 192</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        `;
    }

    async function init() {
        await loadData();
        bindEvents();
        updateUI();
    }

    async function loadData() {
        try {
            userData = window.Auth.getUser();

            // Load finance summary
            const financeData = await window.Api.financas.summary({ period: 'month' });
            financeSummary = financeData;

            // Load recent transactions
            const transactions = await window.Api.financas.list({ limit: 5, order: 'desc' });
            recentTransactions = transactions.data || [];

            // Load goals
            const goals = await window.Api.metas.list({ limit: 3 });
            goalsProgress = goals.data || [];

            // Load health alerts
            const health = await window.Api.saude.list({ limit: 3 });
            healthAlerts = health.data || [];
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        }
    }

    function updateUI() {
        // Update finance summary
        if (financeSummary) {
            (document.getElementById('total-income') || {}).textContent = formatCurrency(financeSummary.total_entradas || 0);
            (document.getElementById('total-expense') || {}).textContent = formatCurrency(financeSummary.total_saidas || 0);
            (document.getElementById('balance') || {}).textContent = formatCurrency(financeSummary.saldo || 0);
        }

        // Update goals
        const goalsContainer = document.getElementById('goals-list');
        if (goalsContainer && goalsProgress.length > 0) {
            goalsContainer.innerHTML = goalsProgress.map(goal => `
                <article class="card p-4" data-sensitive>
                    <div class="flex items-start justify-between gap-3">
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2 mb-2">
                                <span class="badge badge-primary">${goal.categoria}</span>
                                <span class="text-xs text-gray-500 dark:text-gray-400">${formatDate(goal.data_fim)}</span>
                            </div>
                            <h3 class="font-semibold text-gray-900 dark:text-white truncate">${goal.titulo}</h3>
                            <div class="mt-2">
                                <div class="flex justify-between text-sm mb-1">
                                    <span class="text-gray-500 dark:text-gray-400">${formatCurrency(goal.valor_atual)} / ${formatCurrency(goal.valor_objetivo)}</span>
                                    <span class="font-medium">${goal.percentual_progresso || 0}%</span>
                                </div>
                                <div class="progress">
                                    <div class="progress-bar" style="width: ${goal.percentual_progresso || 0}%"></div>
                                </div>
                            </div>
                        </div>
                        <button class="btn-ghost btn-sm btn-icon" data-action="add-progress" data-goal-id="${goal.id}" aria-label="Adicionar progresso">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                        </button>
                    </div>
                </article>
            `).join('');
        }

        // Update transactions
        const txContainer = document.getElementById('transactions-list');
        if (txContainer && recentTransactions.length > 0) {
            txContainer.innerHTML = recentTransactions.map(tx => `
                <article class="card p-3 list-item" data-sensitive>
                    <div class="list-item-icon ${tx.tipo === 'entrada' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${tx.tipo === 'entrada' ? 'M12 6v6m0 0v6m0-6h6m-6 0H6' : 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9'}"/>
                        </svg>
                    </div>
                    <div class="list-item-content">
                        <h4 class="list-item-title">${tx.descricao}</h4>
                        <p class="list-item-subtitle">${tx.categoria} • ${formatDate(tx.data_lancamento)}</p>
                    </div>
                    <div class="list-item-action">
                        <span class="font-semibold ${tx.tipo === 'entrada' ? 'text-green-600' : 'text-red-600'}">
                            ${tx.tipo === 'entrada' ? '+' : '-'} ${formatCurrency(tx.valor)}
                        </span>
                    </div>
                </article>
            `).join('');
        }

        // Update health alerts
        const healthContainer = document.getElementById('health-alerts-list');
        if (healthContainer && healthAlerts.length > 0) {
            healthContainer.innerHTML = healthAlerts.map(alert => `
                <article class="card p-3 list-item">
                    <div class="list-item-icon bg-blue-100 text-blue-600">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    </div>
                    <div class="list-item-content">
                        <h4 class="list-item-title">${getHealthTypeLabel(alert.tipo_registro)}</h4>
                        <p class="list-item-subtitle">${formatDate(alert.data_inicio)} ${alert.observacoes ? '• ' + alert.observacoes : ''}</p>
                    </div>
                </article>
            `).join('');
        }
    }

    function bindEvents() {
        // Quick action buttons
        document.querySelectorAll('[data-action="nav-financas"]').forEach(btn => {
            btn.addEventListener('click', () => window.App.navigateTo('financas'));
        });
        document.querySelectorAll('[data-action="nav-saude"]').forEach(btn => {
            btn.addEventListener('click', () => window.App.navigateTo('saude'));
        });
        document.querySelectorAll('[data-action="nav-rede"]').forEach(btn => {
            btn.addEventListener('click', () => window.App.navigateTo('rede'));
        });
        document.querySelectorAll('[data-action="nav-cofre"]').forEach(btn => {
            btn.addEventListener('click', () => window.App.navigateTo('mais')); // Cofre is under Mais
        });
        document.querySelectorAll('[data-action="nav-metas"]').forEach(btn => {
            btn.addEventListener('click', () => window.App.navigateTo('financas')); // Metas under Finanças
        });

        // Quick add transaction
        document.querySelectorAll('[data-action="quick-add-transaction"]').forEach(btn => {
            btn.addEventListener('click', () => {
                window.App.navigateTo('financas');
                setTimeout(() => {
                    window.Financas?.openCreateModal?.();
                }, 100);
            });
        });

        // Create goal
        document.querySelectorAll('[data-action="create-goal"]').forEach(btn => {
            btn.addEventListener('click', () => {
                window.App.navigateTo('financas');
                setTimeout(() => {
                    window.Financas?.openCreateGoalModal?.();
                }, 100);
            });
        });

        // Add progress to goal
        document.querySelectorAll('[data-action="add-progress"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const goalId = e.currentTarget.dataset.goalId;
                openAddProgressModal(goalId);
            });
        });
    }

    function openAddProgressModal(goalId) {
        const goal = goalsProgress.find(g => g.id == goalId);
        if (!goal) return;

        window.App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${window.I18n.t('metas.addProgress')}: ${goal.titulo}</h3>
            </div>
            <form id="add-progress-form" class="modal-body space-y-4">
                <div>
                    <label class="label">${window.I18n.t('metas.currentValue')}</label>
                    <input type="number" name="valor" step="0.01" min="0" max="${goal.valor_objetivo}" class="input" required value="${goal.valor_atual}">
                </div>
                <div>
                    <label class="label">${window.I18n.t('metas.reward')}</label>
                    <input type="text" name="recompensa" class="input" placeholder="${window.I18n.t('metas.reward')}">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="add-progress-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `, { id: 'add-progress-modal' });

        document.getElementById('add-progress-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const valor = parseFloat(form.valor.value);

            try {
                await window.Api.metas.progress(goalId, valor);
                window.Toast.success(window.I18n.t('toast.updated'));
                window.App.closeModal('add-progress-modal');
                loadData().then(updateUI);
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function destroy() {
        // Cleanup if needed
    }

    function formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('pt-BR');
    }

    function getHealthTypeLabel(type) {
        const labels = {
            ciclo_menstrual: 'Ciclo menstrual',
            sintoma: 'Sintoma',
            consulta: 'Consulta',
            exame: 'Exame',
            medicamento: 'Medicamento',
            contraceptivo: 'Contraceptivo',
            gravidez: 'Gravidez',
            outro: 'Outro'
        };
        return labels[type] || type;
    }

    return {
        render,
        init,
        destroy
    };
})();