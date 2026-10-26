/**
 * Ela no Controle - Metas Module (Micro-metas gamificadas)
 */

window.Metas = (function() {
    'use strict';

    let goals = [];
    let editingId = null;

    const categoryLabels = {
        emergencia: 'Emergência',
        educacao: 'Educação',
        saude: 'Saúde',
        moradia: 'Moradia',
        empreendedorismo: 'Empreendedorismo',
        livre: 'Livre'
    };

    const categoryIcons = {
        emergencia: 'shield',
        educacao: 'graduation-cap',
        saude: 'heart-pulse',
        moradia: 'home',
        empreendedorismo: 'briefcase',
        livre: 'target'
    };

    const categoryColors = {
        emergencia: '#DC2626',
        educacao: '#0369A1',
        saude: '#EC4899',
        moradia: '#16A34A',
        empreendedorismo: '#0F172A',
        livre: '#1E40AF'
    };

    function render() {
        return `
            <div class="page-content space-y-6">
                <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('metas.title')}</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('metas.subtitle')}</p>
                    </div>
                    <button class="btn-primary" data-action="create-goal">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                        <span>${window.I18n.t('metas.create')}</span>
                    </button>
                </header>

                <section aria-labelledby="goals-list-title">
                    <h2 id="goals-list-title" class="sr-only">Suas metas</h2>
                    <div id="goals-grid" class="space-y-4">
                        <!-- Filled by JS -->
                    </div>
                </section>

                <!-- Completed Goals -->
                <section id="completed-section" class="hidden" aria-labelledby="completed-title">
                    <h2 id="completed-title" class="text-lg font-semibold text-gray-900 dark:text-white mb-4">${window.I18n.t('metas.completed')}</h2>
                    <div id="completed-goals" class="space-y-3"></div>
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
            const res = await window.Api.metas.list({ limit: 50 });
            goals = res.data || [];
        } catch (error) {
            console.error('Failed to load goals:', error);
            window.Toast.error(window.I18n.t('toast.error'));
        }
    }

    function updateUI() {
        const container = document.getElementById('goals-grid');
        const completedContainer = document.getElementById('completed-goals');
        const completedSection = document.getElementById('completed-section');

        if (!container) return;

        const activeGoals = goals.filter(g => !g.concluida);
        const completedGoals = goals.filter(g => g.concluida);

        if (activeGoals.length === 0 && completedGoals.length === 0) {
            container.innerHTML = `
                <div class="card p-8 text-center">
                    <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                    <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">${window.I18n.t('dashboard.noGoals')}</h3>
                    <p class="text-gray-500 dark:text-gray-400 mb-6">Crie sua primeira meta financeira para começar a construir sua autonomia</p>
                    <button class="btn-primary" data-action="create-goal">${window.I18n.t('metas.create')}</button>
                </div>
            `;
        } else {
            container.innerHTML = activeGoals.map(goal => renderGoalCard(goal)).join('');
        }

        if (completedGoals.length > 0) {
            completedSection?.classList.remove('hidden');
            completedContainer.innerHTML = completedGoals.map(goal => renderCompletedGoal(goal)).join('');
        } else {
            completedSection?.classList.add('hidden');
        }
    }

    function renderGoalCard(goal) {
        const progress = goal.valor_objetivo > 0 ? Math.min(100, Math.round((goal.valor_atual / goal.valor_objetivo) * 100)) : 0;
        const daysLeft = goal.data_fim ? Math.ceil((new Date(goal.data_fim) - new Date()) / (1000 * 60 * 60 * 24)) : null;
        const isUrgent = daysLeft !== null && daysLeft <= 7 && daysLeft >= 0;
        const isOverdue = daysLeft !== null && daysLeft < 0;
        const color = categoryColors[goal.categoria] || '#1E40AF';

        return `
            <article class="card p-4 goal-card" data-id="${goal.id}" style="border-left: 4px solid ${color};">
                <!-- Mobile-first: badges + edit on top, full-width content, primary action at the bottom -->
                <div class="flex items-start justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="badge" style="background: ${color}20; color: ${color};">${categoryLabels[goal.categoria] || goal.categoria}</span>
                        ${isOverdue ? `<span class="badge badge-danger">${window.I18n.t('metas.overdue')}</span>` : ''}
                        ${isUrgent ? `<span class="badge badge-warning">${window.I18n.t('metas.urgent')}</span>` : ''}
                    </div>
                    <button class="btn-ghost btn-sm !min-h-0 !p-2 -mt-1 -mr-1 shrink-0" data-action="edit-goal" data-goal-id="${goal.id}" aria-label="Editar meta">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                </div>

                <h3 class="font-semibold text-gray-900 dark:text-white mt-2">${goal.titulo}</h3>
                ${goal.descricao ? `<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">${goal.descricao}</p>` : ''}

                <div class="mt-3">
                    <div class="flex items-baseline justify-between gap-3 text-sm mb-1.5">
                        <span class="text-gray-500 dark:text-gray-400 tabular-nums">${formatCurrency(goal.valor_atual)} de ${formatCurrency(goal.valor_objetivo)}</span>
                        <span class="font-semibold tabular-nums text-gray-900 dark:text-white">${progress}%</span>
                    </div>
                    <div class="progress" style="height: 8px;">
                        <div class="progress-bar" style="width: ${progress}%; background: ${color};"></div>
                    </div>
                </div>

                ${(daysLeft !== null || goal.recompensa) ? `
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-sm text-gray-500 dark:text-gray-400">
                    ${daysLeft !== null ? `
                        <span class="flex items-center gap-1 ${isOverdue ? 'text-red-600 dark:text-red-400' : isUrgent ? 'text-amber-700 dark:text-amber-400' : ''}">
                            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                            ${isOverdue ? `${Math.abs(daysLeft)} dias atrasado` : window.I18n.t('metas.daysLeft', { days: daysLeft })}
                        </span>
                    ` : ''}
                    ${goal.recompensa ? `
                        <span class="flex items-center gap-1">
                            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 119.5 8H12m-7 7h14"/></svg>
                            ${goal.recompensa}
                        </span>
                    ` : ''}
                </div>` : ''}

                <button class="btn-secondary btn-block mt-4" data-action="add-progress" data-goal-id="${goal.id}">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                    ${window.I18n.t('metas.addProgress')}
                </button>
            </article>
        `;
    }

    function renderCompletedGoal(goal) {
        const color = categoryColors[goal.categoria] || '#1E40AF';
        return `
            <article class="card p-4" style="border-left: 4px solid ${color};">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background: ${color}20;">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color: ${color};"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        </div>
                        <div>
                            <h4 class="font-semibold text-gray-900 dark:text-white">${goal.titulo}</h4>
                            <p class="text-sm text-gray-500 dark:text-gray-400">${categoryLabels[goal.categoria] || goal.categoria} • Concluída em ${goal.data_conclusao ? formatDate(goal.data_conclusao) : '—'}</p>
                        </div>
                    </div>
                    <span class="badge badge-success">${window.I18n.t('metas.completed')}</span>
                </div>
            </article>
        `;
    }

    function bindEvents() {
        document.querySelectorAll('[data-action="create-goal"]').forEach(btn => {
            btn.addEventListener('click', () => openGoalModal());
        });

        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action="edit-goal"]');
            if (btn) openGoalModal(btn.dataset.goalId);
        });

        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action="add-progress"]');
            if (btn) openAddProgressModal(btn.dataset.goalId);
        });
    }

    function openGoalModal(id = null) {
        editingId = id;
        const goal = id ? goals.find(g => g.id == id) : null;
        const color = goal?.cor || '#1E40AF';

        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${id ? window.I18n.t('common.edit') : window.I18n.t('metas.create')}</h3>
            </div>
            <form id="goal-form" class="modal-body space-y-4">
                <div>
                    <label class="label">${window.I18n.t('metas.titleLabel')}</label>
                    <input type="text" name="titulo" class="input" required value="${goal?.titulo || ''}" placeholder="Ex: Reserva de Emergência">
                </div>

                <div>
                    <label class="label">${window.I18n.t('metas.description')}</label>
                    <textarea name="descricao" class="input" rows="3" placeholder="${window.I18n.t('metas.description')}">${goal?.descricao || ''}</textarea>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="label">${window.I18n.t('metas.targetValue')}</label>
                        <input type="number" name="valor_objetivo" step="0.01" min="1" class="input" required value="${goal?.valor_objetivo || ''}">
                    </div>
                    <div>
                        <label class="label">${window.I18n.t('metas.currentValue')}</label>
                        <input type="number" name="valor_atual" step="0.01" min="0" class="input" value="${goal?.valor_atual || '0'}">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="label">${window.I18n.t('metas.startDate')}</label>
                        <input type="date" name="data_inicio" class="input" required value="${goal?.data_inicio || new Date().toISOString().split('T')[0]}">
                    </div>
                    <div>
                        <label class="label">${window.I18n.t('metas.endDate')}</label>
                        <input type="date" name="data_fim" class="input" required value="${goal?.data_fim || ''}">
                    </div>
                </div>

                <div>
                    <label class="label">${window.I18n.t('metas.category')}</label>
                    <select name="categoria" class="input select" required>
                        <option value="">Selecione</option>
                        ${Object.entries(categoryLabels).map(([k, v]) => `<option value="${k}" ${goal?.categoria === k ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                </div>

                <div>
                    <label class="label">${window.I18n.t('metas.icon')}</label>
                    <select name="icone" class="input select">
                        <option value="target" ${goal?.icone === 'target' ? 'selected' : ''}>Alvo</option>
                        <option value="shield" ${goal?.icone === 'shield' ? 'selected' : ''}>Escudo</option>
                        <option value="graduation-cap" ${goal?.icone === 'graduation-cap' ? 'selected' : ''}>Formatura</option>
                        <option value="heart-pulse" ${goal?.icone === 'heart-pulse' ? 'selected' : ''}>Coração</option>
                        <option value="home" ${goal?.icone === 'home' ? 'selected' : ''}>Casa</option>
                        <option value="briefcase" ${goal?.icone === 'briefcase' ? 'selected' : ''}>Maleta</option>
                        <option value="piggy-bank" ${goal?.icone === 'piggy-bank' ? 'selected' : ''}>Cofrinho</option>
                    </select>
                </div>

                <div>
                    <label class="label">${window.I18n.t('metas.color')}</label>
                    <div class="flex items-center gap-3">
                        <input type="color" name="cor" class="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer" value="${color}">
                        <input type="text" name="cor_hex" class="input flex-1" value="${color}" placeholder="#RRGGBB">
                    </div>
                </div>

                <div>
                    <label class="label">${window.I18n.t('metas.reward')}</label>
                    <input type="text" name="recompensa" class="input" placeholder="${window.I18n.t('metas.reward')}" value="${goal?.recompensa || ''}">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="goal-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'goal-modal', size: 'lg' });

        // Sync color inputs
        const colorPicker = document.querySelector('input[name="cor"]');
        const colorHex = document.querySelector('input[name="cor_hex"]');
        colorPicker?.addEventListener('input', (e) => { colorHex.value = e.target.value; });
        colorHex?.addEventListener('input', (e) => { colorPicker.value = e.target.value; });

        document.getElementById('goal-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);

            const data = {
                titulo: formData.get('titulo'),
                descricao: formData.get('descricao') || null,
                valor_objetivo: parseFloat(formData.get('valor_objetivo')),
                valor_atual: parseFloat(formData.get('valor_atual') || '0'),
                data_inicio: formData.get('data_inicio'),
                data_fim: formData.get('data_fim'),
                categoria: formData.get('categoria'),
                icone: formData.get('icone'),
                cor: formData.get('cor_hex'),
                recompensa: formData.get('recompensa') || null
            };

            try {
                if (editingId) {
                    await window.Api.metas.update(editingId, data);
                    window.Toast.success(window.I18n.t('toast.updated'));
                } else {
                    await window.Api.metas.create(data);
                    window.Toast.success(window.I18n.t('toast.saved'));
                }
                window.App.closeModal('goal-modal');
                loadData().then(updateUI);
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function openAddProgressModal(goalId) {
        const goal = goals.find(g => g.id == goalId);
        if (!goal) return;

        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${window.I18n.t('metas.addProgress')}: ${goal.titulo}</h3>
            </div>
            <form id="progress-form" class="modal-body space-y-4">
                <div>
                    <label class="label">${window.I18n.t('metas.currentValue')}</label>
                    <input type="number" name="valor" step="0.01" min="0" max="${goal.valor_objetivo}" class="input" required value="${goal.valor_atual}">
                </div>
                <div>
                    <label class="label">${window.I18n.t('metas.reward')}</label>
                    <input type="text" name="recompensa" class="input" placeholder="${window.I18n.t('metas.reward')}" value="${goal.recompensa || ''}">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="progress-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'progress-modal' });

        document.getElementById('progress-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const valor = parseFloat(form.valor.value);

            try {
                await window.Api.metas.progress(goalId, valor);
                if (form.recompensa.value.trim()) {
                    await window.Api.metas.update(goalId, { recompensa: form.recompensa.value.trim() });
                }
                window.Toast.success(window.I18n.t('toast.updated'));
                window.App.closeModal('progress-modal');
                loadData().then(updateUI);
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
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
        openCreateModal: () => openGoalModal()
    };
})();