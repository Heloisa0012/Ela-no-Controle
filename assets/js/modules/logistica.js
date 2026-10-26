/**
 * Ela no Controle - Logística Module
 */

window.Logistica = (function() {
    'use strict';

    let benefits = [];
    let editingId = null;

    const typeLabels = {
        passe_livre: 'Passe livre',
        bilhete_unico: 'Bilhete único',
        gratuidade_idoso: 'Gratuidade idoso',
        gratuidade_pcd: 'Gratuidade PCD',
        meia_passagem: 'Meia passagem',
        outro: 'Outro'
    };

    const statusLabels = {
        ativo: 'Ativo',
        vencido: 'Vencido',
        bloqueado: 'Bloqueado',
        solicitado: 'Solicitado',
        negado: 'Negado'
    };

    const statusColors = {
        ativo: 'badge-success',
        vencido: 'badge-danger',
        bloqueado: 'badge-warning',
        solicitado: 'badge-info',
        negado: 'badge-danger'
    };

    function render() {
        return `
            <div class="page-content space-y-6">
                <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('logistica.title')}</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('logistica.subtitle')}</p>
                    </div>
                    <button class="btn-primary" data-action="create-benefit">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                        <span>${window.I18n.t('logistica.addBenefit')}</span>
                    </button>
                </header>

                <section aria-labelledby="benefits-title">
                    <h2 id="benefits-title" class="sr-only">Seus benefícios</h2>
                    <div id="benefits-list" class="space-y-3">
                        <!-- Filled by JS -->
                    </div>
                </section>
            </div>
        `;
    }

    async function init() {
        bindEvents();
        await loadData();
    }

    async function loadData() {
        try {
            const res = await window.Api.logistica.list();
            benefits = res.data || [];
            updateUI();
        } catch (error) {
            console.error('Failed to load logistics:', error);
        }
    }

    function updateUI() {
        const container = document.getElementById('benefits-list');
        if (!container) return;

        if (benefits.length === 0) {
            container.innerHTML = `
                <div class="card p-8 text-center">
                    <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7h16M8 14h16M8 21h16M3 7v14a2 2 0 002 2h14M11 7v14"/></svg>
                    <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhum benefício cadastrado</h3>
                    <p class="text-gray-500 dark:text-gray-400 mb-4">Adicione seus benefícios de transporte para acompanhar validades e status</p>
                    <button class="btn-primary" data-action="create-benefit">${window.I18n.t('logistica.addBenefit')}</button>
                </div>
            `;
        } else {
            container.innerHTML = benefits.map(benefit => renderBenefitCard(benefit)).join('');
        }
    }

    function renderBenefitCard(benefit) {
        const isExpired = benefit.validade && new Date(benefit.validade) < new Date();
        const status = isExpired && benefit.status === 'ativo' ? 'vencido' : benefit.status;

        return `
            <article class="card p-4 list-item" data-id="${benefit.id}" data-sensitive>
                <div class="list-item-icon bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h16M8 14h16M8 21h16M3 7v14a2 2 0 002 2h14M11 7v14"/></svg>
                </div>
                <div class="list-item-content flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <h4 class="list-item-title">${typeLabels[benefit.tipo_beneficio] || benefit.tipo_beneficio}</h4>
                        <span class="badge ${statusColors[status] || 'badge-gray'}">${statusLabels[status] || status}</span>
                    </div>
                    ${benefit.numero_cartao ? `<p class="list-item-subtitle font-mono">${benefit.numero_cartao}</p>` : ''}
                    <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        ${benefit.orgao_emissor ? `${benefit.orgao_emissor} • ` : ''}
                        ${benefit.validade ? `Validade: ${formatDate(benefit.validade)}${isExpired ? ' (VENCIDO)' : ''}` : ''}
                    </p>
                    ${benefit.observacoes ? `<p class="text-xs text-gray-500 dark:text-gray-400 mt-1">${benefit.observacoes}</p>` : ''}
                </div>
                <div class="list-item-action flex flex-col gap-1">
                    <button class="btn-ghost btn-sm btn-icon" data-action="edit-benefit" data-id="${benefit.id}" aria-label="Editar">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                    <button class="btn-ghost btn-sm btn-icon text-red-600" data-action="delete-benefit" data-id="${benefit.id}" aria-label="Excluir">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                </div>
            </article>
        `;
    }

    function bindEvents() {
        document.querySelectorAll('[data-action="create-benefit"]').forEach(btn => {
            btn.addEventListener('click', () => openBenefitModal());
        });

        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action="edit-benefit"]');
            if (btn) openBenefitModal(btn.dataset.id);
        });

        document.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action="delete-benefit"]');
            if (btn && confirm(window.I18n.t('modal.confirmDelete'))) {
                try {
                    await window.Api.logistica.delete(btn.dataset.id);
                    window.Toast.success(window.I18n.t('toast.deleted'));
                    loadData();
                } catch (error) {
                    window.Toast.error(error.message);
                }
            }
        });
    }

    function openBenefitModal(id = null) {
        editingId = id;
        const benefit = id ? benefits.find(b => b.id == id) : null;

        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${id ? window.I18n.t('common.edit') : window.I18n.t('logistica.addBenefit')}</h3>
            </div>
            <form id="benefit-form" class="modal-body space-y-4">
                <div>
                    <label class="label">${window.I18n.t('logistica.type')}</label>
                    <select name="tipo_beneficio" class="input select" required>
                        <option value="">Selecione</option>
                        ${Object.entries(typeLabels).map(([k, v]) => `<option value="${k}" ${benefit?.tipo_beneficio === k ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                </div>

                <div>
                    <label class="label">${window.I18n.t('logistica.cardNumber')}</label>
                    <input type="text" name="numero_cartao" class="input" placeholder="Número do cartão" value="${benefit?.numero_cartao || ''}">
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="label">${window.I18n.t('logistica.validity')}</label>
                        <input type="date" name="validade" class="input" value="${benefit?.validade || ''}">
                    </div>
                    <div>
                        <label class="label">${window.I18n.t('logistica.status')}</label>
                        <select name="status" class="input select" required>
                            ${Object.entries(statusLabels).map(([k, v]) => `<option value="${k}" ${benefit?.status === k ? 'selected' : ''}>${v}</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div>
                    <label class="label">${window.I18n.t('logistica.issuer')}</label>
                    <input type="text" name="orgao_emissor" class="input" placeholder="Órgão emissor" value="${benefit?.orgao_emissor || ''}">
                </div>

                <div>
                    <label class="label">${window.I18n.t('logistica.documents')}</label>
                    <input type="file" name="documentos" class="input" accept="image/*,application/pdf" multiple>
                    <p class="helper-text">Comprovantes (imagens ou PDF)</p>
                </div>

                <div>
                    <label class="label">${window.I18n.t('logistica.notes')}</label>
                    <textarea name="observacoes" class="input" rows="3" placeholder="${window.I18n.t('logistica.notes')}">${benefit?.observacoes || ''}</textarea>
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="benefit-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'benefit-modal', size: 'lg' });

        document.getElementById('benefit-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);

            const data = {
                tipo_beneficio: formData.get('tipo_beneficio'),
                numero_cartao: formData.get('numero_cartao') || null,
                validade: formData.get('validade') || null,
                status: formData.get('status'),
                orgao_emissor: formData.get('orgao_emissor') || null,
                observacoes: formData.get('observacoes') || null
            };

            try {
                if (editingId) {
                    await window.Api.logistica.update(editingId, data);
                    window.Toast.success(window.I18n.t('toast.updated'));
                } else {
                    await window.Api.logistica.create(data);
                    window.Toast.success(window.I18n.t('toast.saved'));
                }
                window.App.closeModal('benefit-modal');
                loadData();
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function destroy() {
        editingId = null;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('pt-BR');
    }

    return { render, init, destroy };
})();