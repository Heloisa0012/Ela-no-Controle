/**
 * Ela no Controle - Finanças Module (Caixa de Transição)
 */

window.Financas = (function() {
    'use strict';

    let transactions = [];
    let summary = null;
    let currentFilters = { page: 1, limit: 20 };
    let editingId = null;

    const categories = {
        entrada: ['beneficio', 'trabalho', 'doacao'],
        saida: ['alimentacao', 'transporte', 'moradia', 'saude', 'educacao', 'lazer', 'outros']
    };

    const categoryLabels = {
        alimentacao: 'Alimentação',
        transporte: 'Transporte',
        moradia: 'Moradia',
        saude: 'Saúde',
        educacao: 'Educação',
        lazer: 'Lazer',
        outros: 'Outros',
        beneficio: 'Benefício',
        trabalho: 'Trabalho',
        doacao: 'Doação'
    };

    const frequencies = {
        daily: 'Diária',
        weekly: 'Semanal',
        biweekly: 'Quinzenal',
        monthly: 'Mensal',
        yearly: 'Anual'
    };

    function render() {
        return `
            <div class="page-content space-y-6">
                <!-- Header -->
                <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('financas.title')}</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('financas.subtitle')}</p>
                    </div>
                    <div class="flex gap-2">
                        <button class="btn-primary" data-action="create-transaction">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                            <span>${window.I18n.t('financas.addTransaction')}</span>
                        </button>
                    </div>
                </header>

                <!-- Summary Cards -->
                <section aria-labelledby="summary-title" class="space-y-4">
                    <h2 id="summary-title" class="sr-only">Resumo financeiro</h2>
                    <!-- Same balance-first pattern as the dashboard -->
                    <article class="rounded-2xl bg-ink text-white p-5 sm:p-6 dark:bg-gray-900 dark:ring-1 dark:ring-gray-800" data-sensitive>
                        <p class="text-sm text-white/70">${window.I18n.t('financas.balance')} · ${window.I18n.t('financas.thisMonth')}</p>
                        <p class="font-display text-4xl font-semibold tracking-tight mt-1 tabular-nums" id="summary-balance">R$ 0,00</p>
                        <div class="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-white/10">
                            <div>
                                <p class="text-sm text-white/70">${window.I18n.t('financas.totalIncome')}</p>
                                <p class="text-lg font-semibold mt-0.5 tabular-nums" id="summary-income">R$ 0,00</p>
                                <p class="text-sm text-white/60" id="summary-income-count">0 lançamentos</p>
                            </div>
                            <div>
                                <p class="text-sm text-white/70">${window.I18n.t('financas.totalExpense')}</p>
                                <p class="text-lg font-semibold mt-0.5 tabular-nums" id="summary-expense">R$ 0,00</p>
                                <p class="text-sm text-white/60" id="summary-expense-count">0 lançamentos</p>
                            </div>
                        </div>
                    </article>
                </section>

                <!-- Filters -->
                <section class="card p-4 space-y-4">
                    <div class="flex flex-col sm:flex-row gap-3">
                        <div class="flex-1">
                            <label class="label">${window.I18n.t('common.search')}</label>
                            <input type="text" id="finance-search" class="input" placeholder="${window.I18n.t('common.search')}...">
                        </div>
                        <div>
                            <label class="label">${window.I18n.t('financas.filter')}</label>
                            <select id="finance-filter-type" class="input select">
                                <option value="">Todos</option>
                                <option value="entrada">${window.I18n.t('financas.type.income')}</option>
                                <option value="saida">${window.I18n.t('financas.type.expense')}</option>
                            </select>
                        </div>
                        <div>
                            <label class="label">${window.I18n.t('financas.category')}</label>
                            <select id="finance-filter-category" class="input select">
                                <option value="">Todas</option>
                            </select>
                        </div>
                        <div class="sm:w-48">
                            <label class="label">${window.I18n.t('financas.date')}</label>
                            <input type="month" id="finance-filter-month" class="input">
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <button class="btn-secondary btn-sm" data-action="export-csv">${window.I18n.t('financas.export')}</button>
                        <button class="btn-secondary btn-sm" data-action="import-csv">Importar</button>
                    </div>
                </section>

                <!-- Transactions List -->
                <section aria-labelledby="transactions-title">
                    <div class="flex items-center justify-between mb-4">
                        <h2 id="transactions-title" class="text-lg font-semibold text-gray-900 dark:text-white">${window.I18n.t('financas.recentTransactions')}</h2>
                        <div class="flex items-center gap-2">
                            <span class="text-sm text-gray-500 dark:text-gray-400" id="transactions-count">0 transações</span>
                        </div>
                    </div>
                    <div id="transactions-list" class="space-y-2">
                        <!-- Filled by JS -->
                    </div>
                    <div id="transactions-pagination" class="flex justify-center gap-2 mt-4">
                        <!-- Pagination -->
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
            const [summaryRes, transactionsRes] = await Promise.all([
                window.Api.financas.summary({ period: 'month' }),
                window.Api.financas.list({ ...currentFilters, order: 'desc' })
            ]);
            summary = summaryRes;
            transactions = transactionsRes.data || [];
            currentFilters.page = transactionsRes.page || 1;
        } catch (error) {
            console.error('Failed to load finances:', error);
            window.Toast.error(window.I18n.t('toast.error'));
        }
    }

    function updateUI() {
        // Update summary
        if (summary) {
            (document.getElementById('summary-income') || {}).textContent = formatCurrency(summary.total_entradas || 0);
            (document.getElementById('summary-expense') || {}).textContent = formatCurrency(summary.total_saidas || 0);
            (document.getElementById('summary-balance') || {}).textContent = formatCurrency(summary.saldo || 0);
            (document.getElementById('summary-income-count') || {}).textContent = `${summary.entradas_count || 0} lançamentos`;
            (document.getElementById('summary-expense-count') || {}).textContent = `${summary.saidas_count || 0} lançamentos`;
        }

        // Update category filter
        const categorySelect = document.getElementById('finance-filter-category');
        if (categorySelect) {
            const type = document.getElementById('finance-filter-type')?.value;
            const cats = type ? categories[type] : [...categories.entrada, ...categories.saida];
            categorySelect.innerHTML = '<option value="">Todas</option>' +
                cats.map(c => `<option value="${c}">${categoryLabels[c]}</option>`).join('');
        }

        // Update transactions list
        const container = document.getElementById('transactions-list');
        if (container) {
            if (transactions.length === 0) {
                container.innerHTML = `
                    <div class="card p-8 text-center">
                        <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9"/></svg>
                        <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhuma transação</h3>
                        <p class="text-gray-500 dark:text-gray-400 mb-4">${currentFilters.page > 1 ? 'Nenhuma transação nesta página' : 'Comece adicionando sua primeira transação'}</p>
                        <button class="btn-primary" data-action="create-transaction">${window.I18n.t('financas.addTransaction')}</button>
                    </div>
                `;
            } else {
                container.innerHTML = transactions.map(tx => renderTransactionRow(tx)).join('');
            }
        }

        // Update count
        (document.getElementById('transactions-count') || {}).textContent = `${transactions.length} transações`;

        // Update pagination
        renderPagination();
    }

    function renderTransactionRow(tx) {
        const isIncome = tx.tipo === 'entrada';
        return `
            <article class="card p-3 list-item transition-all" data-id="${tx.id}" data-sensitive>
                <div class="list-item-icon ${isIncome ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${isIncome ? 'M12 6v6m0 0v6m0-6h6m-6 0H6' : 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9'}"/>
                    </svg>
                </div>
                <div class="list-item-content flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <h4 class="list-item-title truncate">${tx.descricao}</h4>
                        <span class="badge ${isIncome ? 'badge-success' : 'badge-danger'}">${isIncome ? window.I18n.t('financas.type.income') : window.I18n.t('financas.type.expense')}</span>
                    </div>
                    <p class="list-item-subtitle">${categoryLabels[tx.categoria] || tx.categoria} • ${formatDate(tx.data_lancamento)}${tx.recorrente ? ` • ${window.I18n.t('financas.recurring')} (${frequencies[tx.frequencia_recorrencia]})` : ''}</p>
                </div>
                <div class="list-item-action flex items-center gap-2">
                    <span class="font-semibold ${isIncome ? 'text-green-600' : 'text-red-600'} whitespace-nowrap">${isIncome ? '+' : '-'} ${formatCurrency(tx.valor)}</span>
                    <div class="flex gap-1">
                        <button class="btn-ghost btn-sm btn-icon" data-action="edit-transaction" data-id="${tx.id}" aria-label="Editar">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                        </button>
                        <button class="btn-ghost btn-sm btn-icon text-red-600" data-action="delete-transaction" data-id="${tx.id}" aria-label="Excluir">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        </button>
                    </div>
                </div>
            </article>
        `;
    }

    function renderPagination() {
        const container = document.getElementById('transactions-pagination');
        if (!container) return;

        // Simple pagination - in real app would use total from API
        container.innerHTML = `
            <button class="btn-ghost btn-sm" data-action="prev-page" ${currentFilters.page <= 1 ? 'disabled' : ''}>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
            </button>
            <span class="flex items-center px-3 text-sm text-gray-500 dark:text-gray-400">Página ${currentFilters.page}</span>
            <button class="btn-ghost btn-sm" data-action="next-page" ${transactions.length < currentFilters.limit ? 'disabled' : ''}>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </button>
        `;
    }

    function bindEvents() {
        // Create transaction
        document.querySelectorAll('[data-action="create-transaction"]').forEach(btn => {
            btn.addEventListener('click', () => openTransactionModal());
        });

        // Edit transaction
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action="edit-transaction"]');
            if (btn) openTransactionModal(btn.dataset.id);
        });

        // Delete transaction
        document.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action="delete-transaction"]');
            if (btn) {
                const id = btn.dataset.id;
                if (confirm(window.I18n.t('modal.confirmDelete'))) {
                    try {
                        await window.Api.financas.delete(id);
                        window.Toast.success(window.I18n.t('toast.deleted'));
                        loadData().then(updateUI);
                    } catch (error) {
                        window.Toast.error(error.message);
                    }
                }
            }
        });

        // Search
        let searchTimeout;
        document.getElementById('finance-search')?.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentFilters.search = e.target.value;
                currentFilters.page = 1;
                loadData().then(updateUI);
            }, 300);
        });

        // Filter type
        document.getElementById('finance-filter-type')?.addEventListener('change', (e) => {
            currentFilters.tipo = e.target.value || undefined;
            currentFilters.page = 1;
            loadData().then(updateUI);
        });

        // Filter category
        document.getElementById('finance-filter-category')?.addEventListener('change', (e) => {
            currentFilters.categoria = e.target.value || undefined;
            currentFilters.page = 1;
            loadData().then(updateUI);
        });

        // Filter month
        document.getElementById('finance-filter-month')?.addEventListener('change', (e) => {
            currentFilters.mes = e.target.value || undefined;
            currentFilters.page = 1;
            loadData().then(updateUI);
        });

        // Pagination
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-action="prev-page"]') && currentFilters.page > 1) {
                currentFilters.page--;
                loadData().then(updateUI);
            }
            if (e.target.closest('[data-action="next-page"]')) {
                currentFilters.page++;
                loadData().then(updateUI);
            }
        });

        // Export CSV
        document.querySelector('[data-action="export-csv"]')?.addEventListener('click', exportCSV);
    }

    function openTransactionModal(id = null) {
        editingId = id;
        const tx = id ? transactions.find(t => t.id == id) : null;
        const isIncome = tx?.tipo === 'entrada' || !id;

        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${id ? window.I18n.t('common.edit') : window.I18n.t('financas.addTransaction')}</h3>
            </div>
            <form id="transaction-form" class="modal-body space-y-4">
                <div>
                    <label class="label">${window.I18n.t('financas.type')}</label>
                    <div class="flex gap-3">
                        <label class="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer ${isIncome ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}">
                            <input type="radio" name="tipo" value="entrada" class="radio" ${isIncome ? 'checked' : ''}>
                            <span>${window.I18n.t('financas.type.income')}</span>
                        </label>
                        <label class="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer ${!isIncome ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}">
                            <input type="radio" name="tipo" value="saida" class="radio" ${!isIncome ? 'checked' : ''}>
                            <span>${window.I18n.t('financas.type.expense')}</span>
                        </label>
                    </div>
                </div>

                <div>
                    <label class="label">${window.I18n.t('financas.category')}</label>
                    <select name="categoria" id="tx-category" class="input select" required>
                        <option value="">Selecione</option>
                    </select>
                </div>

                <div>
                    <label class="label">${window.I18n.t('financas.description')}</label>
                    <input type="text" name="descricao" class="input" placeholder="Ex: Supermercado, Salário, Aluguel..." required value="${tx?.descricao || ''}">
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="label">${window.I18n.t('financas.value')}</label>
                        <input type="number" name="valor" step="0.01" min="0.01" class="input" required value="${tx?.valor || ''}">
                    </div>
                    <div>
                        <label class="label">${window.I18n.t('financas.date')}</label>
                        <input type="date" name="data_lancamento" class="input" required value="${tx?.data_lancamento || new Date().toISOString().split('T')[0]}">
                    </div>
                </div>

                <div>
                    <label class="label">${window.I18n.t('financas.dueDate')}</label>
                    <input type="date" name="data_vencimento" class="input" value="${tx?.data_vencimento || ''}">
                </div>

                <div class="flex items-center gap-3">
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="pago" class="checkbox" ${tx?.pago ? 'checked' : ''}>
                        <span>${window.I18n.t('financas.paid')}</span>
                    </label>
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="recorrente" class="checkbox" id="tx-recurring" ${tx?.recorrente ? 'checked' : ''}>
                        <span>${window.I18n.t('financas.recurring')}</span>
                    </label>
                </div>

                <div id="tx-frequency-group" class="${tx?.recorrente ? '' : 'hidden'}">
                    <label class="label">${window.I18n.t('financas.frequency')}</label>
                    <select name="frequencia_recorrencia" class="input select">
                        <option value="daily" ${tx?.frequencia_recorrencia === 'daily' ? 'selected' : ''}>${window.I18n.t('financas.frequency.daily')}</option>
                        <option value="weekly" ${tx?.frequencia_recorrencia === 'weekly' ? 'selected' : ''}>${window.I18n.t('financas.frequency.weekly')}</option>
                        <option value="biweekly" ${tx?.frequencia_recorrencia === 'biweekly' ? 'selected' : ''}>${window.I18n.t('financas.frequency.biweekly')}</option>
                        <option value="monthly" ${tx?.frequencia_recorrencia === 'monthly' ? 'selected' : ''}>${window.I18n.t('financas.frequency.monthly')}</option>
                        <option value="yearly" ${tx?.frequencia_recorrencia === 'yearly' ? 'selected' : ''}>${window.I18n.t('financas.frequency.yearly')}</option>
                    </select>
                </div>

                <div>
                    <label class="label">${window.I18n.t('financas.tags')}</label>
                    <input type="text" name="tags" class="input" placeholder="ex: essencial, fixo, trabalho" value="${tx?.tags?.join(', ') || ''}">
                    <p class="helper-text">Separe por vírgula</p>
                </div>

                <div>
                    <label class="label">${window.I18n.t('financas.notes')}</label>
                    <textarea name="observacoes" class="input" rows="3" placeholder="${window.I18n.t('financas.notes')}">${tx?.observacoes || ''}</textarea>
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="transaction-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'transaction-modal', size: 'lg' });

        // Populate categories based on type
        function updateCategories() {
            const type = document.querySelector('input[name="tipo"]:checked')?.value;
            const select = document.getElementById('tx-category');
            if (select && type) {
                const cats = categories[type];
                select.innerHTML = '<option value="">Selecione</option>' +
                    cats.map(c => `<option value="${c}" ${tx?.categoria === c ? 'selected' : ''}>${categoryLabels[c]}</option>`).join('');
            }
        }

        updateCategories();
        document.querySelectorAll('input[name="tipo"]').forEach(radio => {
            radio.addEventListener('change', updateCategories);
        });

        // Toggle frequency
        document.getElementById('tx-recurring')?.addEventListener('change', (e) => {
            document.getElementById('tx-frequency-group')?.classList.toggle('hidden', !e.target.checked);
        });

        // Form submit
        document.getElementById('transaction-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);

            const data = {
                tipo: formData.get('tipo'),
                categoria: formData.get('categoria'),
                descricao: formData.get('descricao'),
                valor: parseFloat(formData.get('valor')),
                data_lancamento: formData.get('data_lancamento'),
                data_vencimento: formData.get('data_vencimento') || null,
                pago: formData.get('pago') === 'on',
                recorrente: formData.get('recorrente') === 'on',
                frequencia_recorrencia: formData.get('recorrente') === 'on' ? formData.get('frequencia_recorrencia') : null,
                tags: formData.get('tags')?.split(',').map(t => t.trim()).filter(Boolean) || [],
                observacoes: formData.get('observacoes') || null
            };

            try {
                if (editingId) {
                    await window.Api.financas.update(editingId, data);
                    window.Toast.success(window.I18n.t('toast.updated'));
                } else {
                    await window.Api.financas.create(data);
                    window.Toast.success(window.I18n.t('toast.saved'));
                }
                window.App.closeModal('transaction-modal');
                loadData().then(updateUI);
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function exportCSV() {
        if (transactions.length === 0) {
            window.Toast.warning('Nenhuma transação para exportar');
            return;
        }

        const headers = ['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor', 'Pago', 'Recorrente', 'Observações'];
        const rows = transactions.map(tx => [
            tx.data_lancamento,
            tx.tipo === 'entrada' ? 'Entrada' : 'Saída',
            categoryLabels[tx.categoria] || tx.categoria,
            tx.descricao,
            Number(tx.valor).toFixed(2), // DECIMAL arrives as string
            tx.pago ? 'Sim' : 'Não',
            tx.recorrente ? 'Sim' : 'Não',
            tx.observacoes || ''
        ]);

        const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `financas-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        window.Toast.success('CSV exportado');
    }

    function destroy() {
        editingId = null;
    }

    function formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('pt-BR');
    }

    return {
        render,
        init,
        destroy,
        openCreateModal: () => openTransactionModal(),
        openCreateGoalModal: () => {} // Will be implemented in Metas module
    };
})();