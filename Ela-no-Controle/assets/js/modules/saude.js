/**
 * Ela no Controle - Saúde Module
 */

window.Saude = (function() {
    'use strict';

    let records = [];
    let calendarData = null;
    let currentView = 'list'; // list, calendar
    let editingId = null;

    const typeLabels = {
        ciclo_menstrual: 'Ciclo menstrual',
        sintoma: 'Sintoma',
        consulta: 'Consulta',
        exame: 'Exame',
        medicamento: 'Medicamento',
        contraceptivo: 'Contraceptivo',
        gravidez: 'Gravidez',
        outro: 'Outro'
    };

    const typeIcons = {
        ciclo_menstrual: 'calendar-days',
        sintoma: 'heart-pulse',
        consulta: 'stethoscope',
        exame: 'microscope',
        medicamento: 'pill',
        contraceptivo: 'shield-check',
        gravidez: 'baby',
        outro: 'file-text'
    };

    const symptoms = [
        { id: 'cramps', label: 'Cólicas' },
        { id: 'pms', label: 'TPM' },
        { id: 'acne', label: 'Acne' },
        { id: 'bloating', label: 'Inchaço' },
        { id: 'headache', label: 'Dor de cabeça' },
        { id: 'mood', label: 'Mudança de humor' },
        { id: 'fatigue', label: 'Fadiga' },
        { id: 'breastPain', label: 'Dor nos seios' }
    ];

    const moodLabels = {
        veryBad: 'Muito ruim',
        bad: 'Ruim',
        neutral: 'Neutro',
        good: 'Bom',
        veryGood: 'Muito bom'
    };

    const flowLabels = {
        light: 'Leve',
        moderate: 'Moderado',
        heavy: 'Intenso',
        veryHeavy: 'Muito intenso'
    };

    function render() {
        return `
            <div class="page-content space-y-6">
                <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('saude.title')}</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('saude.subtitle')}</p>
                    </div>
                    <div class="flex gap-2">
                        <button class="btn-secondary" data-action="switch-view" data-view="calendar">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                            <span>${window.I18n.t('saude.calendar')}</span>
                        </button>
                        <button class="btn-primary" data-action="create-record">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                            <span>${window.I18n.t('saude.addRecord')}</span>
                        </button>
                    </div>
                </header>

                <!-- Calendar View -->
                <section id="calendar-view" class="hidden" aria-labelledby="calendar-title">
                    <h2 id="calendar-title" class="sr-only">Calendário menstrual</h2>
                    <div class="card p-4">
                        <div id="menstrual-calendar"></div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                        <article class="card p-4 text-center">
                            <p class="text-sm text-gray-500 dark:text-gray-400">Próxima menstruação</p>
                            <p class="text-2xl font-bold text-red-500 mt-1" id="next-period">—</p>
                        </article>
                        <article class="card p-4 text-center">
                            <p class="text-sm text-gray-500 dark:text-gray-400">Janela fértil</p>
                            <p class="text-2xl font-bold text-green-500 mt-1" id="fertile-window">—</p>
                        </article>
                        <article class="card p-4 text-center">
                            <p class="text-sm text-gray-500 dark:text-gray-400">Ovulação</p>
                            <p class="text-2xl font-bold text-blue-500 mt-1" id="ovulation">—</p>
                        </article>
                    </div>
                </section>

                <!-- List View -->
                <section id="list-view" aria-labelledby="records-title">
                    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                        <h2 id="records-title" class="text-lg font-semibold text-gray-900 dark:text-white">${window.I18n.t('saude.records')}</h2>
                        <div class="flex gap-2">
                            <select id="health-filter-type" class="input select w-auto">
                                <option value="">Todos os tipos</option>
                                ${Object.entries(typeLabels).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div id="records-list" class="space-y-3">
                        <!-- Filled by JS -->
                    </div>
                </section>

                <!-- Quick Actions -->
                <section class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button class="card p-4 text-center" data-action="sus-appointments">
                        <svg class="w-10 h-10 mx-auto text-blue-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        <h3 class="font-semibold text-gray-900 dark:text-white">Agendamento SUS</h3>
                        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Marcar consultas ginecológicas</p>
                    </button>
                    <button class="card p-4 text-center" data-action="request-contraceptive">
                        <svg class="w-10 h-10 mx-auto text-pink-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                        <h3 class="font-semibold text-gray-900 dark:text-white">Contraceptivos</h3>
                        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Solicitar métodos gratuitos</p>
                    </button>
                </section>
            </div>
        `;
    }

    async function init() {
        await loadData();
        bindEvents();
        updateUI();
        if (currentView === 'calendar') renderCalendar();
    }

    async function loadData() {
        try {
            const [recordsRes, calendarRes] = await Promise.all([
                window.Api.saude.list({ limit: 50, order: 'desc' }),
                window.Api.saude.calendar({})
            ]);
            records = recordsRes.data || [];
            calendarData = calendarRes;
        } catch (error) {
            console.error('Failed to load health data:', error);
        }
    }

    function updateUI() {
        // Update calendar predictions
        if (calendarData) {
            (document.getElementById('next-period') || {}).textContent = calendarData.next_period ? formatDate(calendarData.next_period) : '—';
            (document.getElementById('fertile-window') || {}).textContent = calendarData.fertile_window ? `${formatDate(calendarData.fertile_window.start)} - ${formatDate(calendarData.fertile_window.end)}` : '—';
            (document.getElementById('ovulation') || {}).textContent = calendarData.ovulation ? formatDate(calendarData.ovulation) : '—';
        }

        // Update records list
        const container = document.getElementById('records-list');
        const filter = document.getElementById('health-filter-type')?.value;
        const filtered = filter ? records.filter(r => r.tipo_registro === filter) : records;

        if (container) {
            if (filtered.length === 0) {
                container.innerHTML = `
                    <div class="card p-8 text-center">
                        <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhum registro</h3>
                        <p class="text-gray-500 dark:text-gray-400 mb-4">${filter ? 'Nenhum registro deste tipo' : 'Comece acompanhando sua saúde íntima'}</p>
                        <button class="btn-primary" data-action="create-record">${window.I18n.t('saude.addRecord')}</button>
                    </div>
                `;
            } else {
                container.innerHTML = filtered.map(record => renderRecordCard(record)).join('');
            }
        }

        // Show/hide views
        document.getElementById('calendar-view')?.classList.toggle('hidden', currentView !== 'calendar');
        document.getElementById('list-view')?.classList.toggle('hidden', currentView !== 'list');
    }

    function renderRecordCard(record) {
        const isCycle = record.tipo_registro === 'ciclo_menstrual';
        const hasEndDate = record.data_fim && record.data_fim !== record.data_inicio;

        return `
            <article class="card p-4 list-item" data-id="${record.id}" data-sensitive>
                <div class="list-item-icon bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <div class="list-item-content flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <h4 class="list-item-title">${typeLabels[record.tipo_registro] || record.tipo_registro}</h4>
                        ${record.lembrete_ativo ? '<span class="badge badge-warning">Lembrete ativo</span>' : ''}
                    </div>
                    <p class="list-item-subtitle">
                        ${formatDate(record.data_inicio)}${hasEndDate ? ` - ${formatDate(record.data_fim)}` : ''}
                        ${record.observacoes ? ` • ${record.observacoes}` : ''}
                    </p>
                    ${isCycle && record.duracao_ciclo ? `
                        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Ciclo: ${record.duracao_ciclo} dias • Menstruação: ${record.duracao_menstruacao || '?'} dias • Fluxo: ${flowLabels[record.fluxo] || '—'}
                        </p>
                    ` : ''}
                    ${record.sintomas?.length ? `
                        <div class="flex flex-wrap gap-1 mt-2">
                            ${record.sintomas.map(s => `<span class="badge badge-gray">${symptoms.find(sy => sy.id === s)?.label || s}</span>`).join('')}
                        </div>
                    ` : ''}
                    ${record.humor ? `
                        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Humor: ${moodLabels[record.humor] || record.humor}</p>
                    ` : ''}
                </div>
                <div class="list-item-action flex gap-1">
                    <button class="btn-ghost btn-sm btn-icon" data-action="edit-record" data-id="${record.id}" aria-label="Editar">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                    <button class="btn-ghost btn-sm btn-icon text-red-600" data-action="delete-record" data-id="${record.id}" aria-label="Excluir">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                </div>
            </article>
        `;
    }

    function bindEvents() {
        // View switch
        document.querySelectorAll('[data-action="switch-view"]').forEach(btn => {
            btn.addEventListener('click', () => {
                currentView = btn.dataset.view;
                updateUI();
                if (currentView === 'calendar') renderCalendar();
            });
        });

        // Create record
        document.querySelectorAll('[data-action="create-record"]').forEach(btn => {
            btn.addEventListener('click', () => openRecordModal());
        });

        // Edit record
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action="edit-record"]');
            if (btn) openRecordModal(btn.dataset.id);
        });

        // Delete record
        document.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action="delete-record"]');
            if (btn && confirm(window.I18n.t('modal.confirmDelete'))) {
                try {
                    await window.Api.saude.delete(btn.dataset.id);
                    window.Toast.success(window.I18n.t('toast.deleted'));
                    loadData().then(updateUI);
                } catch (error) {
                    window.Toast.error(error.message);
                }
            }
        });

        // Filter
        document.getElementById('health-filter-type')?.addEventListener('change', updateUI);

        // Quick actions
        document.querySelector('[data-action="sus-appointments"]')?.addEventListener('click', () => {
            window.App.navigateTo('mais');
            // Could open specific modal
        });
        document.querySelector('[data-action="request-contraceptive"]')?.addEventListener('click', () => {
            openRecordModal(null, 'contraceptivo');
        });
    }

    function openRecordModal(id = null, defaultType = null) {
        editingId = id;
        const record = id ? records.find(r => r.id == id) : null;
        const type = record?.tipo_registro || defaultType || 'ciclo_menstrual';

        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${id ? window.I18n.t('common.edit') : window.I18n.t('saude.addRecord')}</h3>
            </div>
            <form id="record-form" class="modal-body space-y-4 max-h-[70vh] overflow-y-auto">
                <div>
                    <label class="label">${window.I18n.t('saude.type')}</label>
                    <select name="tipo_registro" id="record-type" class="input select" required>
                        ${Object.entries(typeLabels).map(([k, v]) => `<option value="${k}" ${type === k ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="label">${window.I18n.t('saude.startDate')}</label>
                        <input type="date" name="data_inicio" class="input" required value="${record?.data_inicio || new Date().toISOString().split('T')[0]}">
                    </div>
                    <div id="end-date-group">
                        <label class="label">${window.I18n.t('saude.endDate')}</label>
                        <input type="date" name="data_fim" class="input" value="${record?.data_fim || ''}">
                    </div>
                </div>

                <!-- Cycle specific fields -->
                <fieldset id="cycle-fields" class="${type !== 'ciclo_menstrual' ? 'hidden' : ''}">
                    <legend class="label">Detalhes do ciclo</legend>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="label">${window.I18n.t('saude.cycleLength')}</label>
                            <input type="number" name="duracao_ciclo" min="15" max="45" class="input" value="${record?.duracao_ciclo || ''}">
                        </div>
                        <div>
                            <label class="label">${window.I18n.t('saude.periodLength')}</label>
                            <input type="number" name="duracao_menstruacao" min="1" max="15" class="input" value="${record?.duracao_menstruacao || ''}">
                        </div>
                    </div>
                    <div>
                        <label class="label">${window.I18n.t('saude.flow')}</label>
                        <select name="fluxo" class="input select">
                            <option value="">Selecione</option>
                            ${Object.entries(flowLabels).map(([k, v]) => `<option value="${k}" ${record?.fluxo === k ? 'selected' : ''}>${v}</option>`).join('')}
                        </select>
                    </div>
                </fieldset>

                <!-- Symptoms -->
                <fieldset id="symptoms-fields" class="${type !== 'sintoma' && type !== 'ciclo_menstrual' ? 'hidden' : ''}">
                    <legend class="label">${window.I18n.t('saude.symptoms')}</legend>
                    <div class="flex flex-wrap gap-2">
                        ${symptoms.map(s => `
                            <label class="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" name="sintomas" value="${s.id}" class="checkbox" ${record?.sintomas?.includes(s.id) ? 'checked' : ''}>
                                <span>${s.label}</span>
                            </label>
                        `).join('')}
                    </div>
                </fieldset>

                <!-- Mood -->
                <fieldset id="mood-fields" class="${type !== 'ciclo_menstrual' ? 'hidden' : ''}">
                    <legend class="label">${window.I18n.t('saude.mood')}</legend>
                    <select name="humor" class="input select">
                        <option value="">Selecione</option>
                        ${Object.entries(moodLabels).map(([k, v]) => `<option value="${k}" ${record?.humor === k ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                </fieldset>

                <!-- Basal temperature -->
                <fieldset id="temp-fields" class="${type !== 'ciclo_menstrual' ? 'hidden' : ''}">
                    <legend class="label">${window.I18n.t('saude.basalTemp')}</legend>
                    <input type="number" name="temperatura_basal" step="0.01" min="35" max="42" class="input" placeholder="Ex: 36.50" value="${record?.temperatura_basal || ''}">
                </fieldset>

                <!-- Reminder -->
                <fieldset id="reminder-fields" class="${!['consulta', 'exame', 'medicamento'].includes(type) ? 'hidden' : ''}">
                    <legend class="label">Lembrete</legend>
                    <div class="flex items-center gap-3">
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="lembrete_ativo" class="checkbox" id="reminder-active" ${record?.lembrete_ativo ? 'checked' : ''}>
                            <span>${window.I18n.t('saude.reminder')}</span>
                        </label>
                    </div>
                    <div id="reminder-date-group" class="${record?.lembrete_ativo ? '' : 'hidden'} mt-3">
                        <label class="label">${window.I18n.t('saude.reminderDate')}</label>
                        <input type="datetime-local" name="data_lembrete" class="input" value="${record?.data_lembrete ? record.data_lembrete.slice(0, 16) : ''}">
                    </div>
                </fieldset>

                <!-- Notes -->
                <div>
                    <label class="label">${window.I18n.t('saude.notes')}</label>
                    <textarea name="observacoes" class="input" rows="3" placeholder="${window.I18n.t('saude.notes')}">${record?.observacoes || ''}</textarea>
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="record-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'record-modal', size: 'xl' });

        // Dynamic field visibility
        const typeSelect = document.getElementById('record-type');
        typeSelect?.addEventListener('change', (e) => {
            const t = e.target.value;
            document.getElementById('cycle-fields')?.classList.toggle('hidden', t !== 'ciclo_menstrual');
            document.getElementById('symptoms-fields')?.classList.toggle('hidden', t !== 'sintoma' && t !== 'ciclo_menstrual');
            document.getElementById('mood-fields')?.classList.toggle('hidden', t !== 'ciclo_menstrual');
            document.getElementById('temp-fields')?.classList.toggle('hidden', t !== 'ciclo_menstrual');
            document.getElementById('reminder-fields')?.classList.toggle('hidden', !['consulta', 'exame', 'medicamento'].includes(t));
            document.getElementById('end-date-group')?.classList.toggle('hidden', !['ciclo_menstrual', 'gravidez'].includes(t));
        });

        document.getElementById('reminder-active')?.addEventListener('change', (e) => {
            document.getElementById('reminder-date-group')?.classList.toggle('hidden', !e.target.checked);
        });

        // Form submit
        document.getElementById('record-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);

            const data = {
                tipo_registro: formData.get('tipo_registro'),
                data_inicio: formData.get('data_inicio'),
                data_fim: formData.get('data_fim') || null,
                duracao_ciclo: formData.get('duracao_ciclo') ? parseInt(formData.get('duracao_ciclo')) : null,
                duracao_menstruacao: formData.get('duracao_menstruacao') ? parseInt(formData.get('duracao_menstruacao')) : null,
                fluxo: formData.get('fluxo') || null,
                sintomas: formData.getAll('sintomas'),
                humor: formData.get('humor') || null,
                temperatura_basal: formData.get('temperatura_basal') ? parseFloat(formData.get('temperatura_basal')) : null,
                observacoes: formData.get('observacoes') || null,
                lembrete_ativo: formData.get('lembrete_ativo') === 'on',
                data_lembrete: formData.get('data_lembrete') || null
            };

            try {
                if (editingId) {
                    await window.Api.saude.update(editingId, data);
                    window.Toast.success(window.I18n.t('toast.updated'));
                } else {
                    await window.Api.saude.create(data);
                    window.Toast.success(window.I18n.t('toast.saved'));
                }
                window.App.closeModal('record-modal');
                loadData().then(updateUI);
            } catch (error) {
                window.Toast.error(error.message);
            }
        });
    }

    function renderCalendar() {
        const container = document.getElementById('menstrual-calendar');
        if (!container) return;

        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        // Get cycle records for calendar
        const cycles = records.filter(r => r.tipo_registro === 'ciclo_menstrual');

        // Simple calendar rendering
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

        const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

        let html = `
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold">${monthNames[currentMonth]} ${currentYear}</h3>
            </div>
            <div class="grid grid-cols-7 gap-1 text-center text-sm">
                ${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => `<div class="font-medium text-gray-500 dark:text-gray-400 py-2">${d}</div>`).join('')}
        `;

        // Empty cells before first day
        for (let i = 0; i < firstDay; i++) {
            html += '<div class="py-2"></div>';
        }

        // Days
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = day === today.getDate() && currentMonth === today.getMonth();
            const hasCycle = cycles.some(c => {
                const start = new Date(c.data_inicio);
                const end = c.data_fim ? new Date(c.data_fim) : start;
                const check = new Date(dateStr);
                return check >= start && check <= end;
            });

            html += `
                <div class="relative py-2 ${isToday ? 'bg-primary-100 dark:bg-primary-900/30 rounded-full' : ''} ${hasCycle ? 'bg-red-100 dark:bg-red-900/30 rounded-full' : ''}"> <!-- unslop-ignore: calendar day circle -->
                    ${day}
                </div>
            `;
        }

        html += '</div>';
        container.innerHTML = html;
    }

    function destroy() {
        editingId = null;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('pt-BR');
    }

    return {
        render,
        init,
        destroy
    };
})();