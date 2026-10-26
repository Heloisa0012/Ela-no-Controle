/**
 * Ela no Controle - Funil Sociodemográfico Module (Onboarding)
 */

window.Funil = (function() {
    'use strict';

    let currentStep = 1;
    let formData = {};
    const totalSteps = 5;

    const steps = [
        {
            id: 'profile',
            title: 'Perfil',
            fields: [
                { name: 'raca_cor', label: 'Raça/Cor', type: 'select', required: true, options: [
                    { value: 'branca', label: 'Branca' },
                    { value: 'preta', label: 'Preta' },
                    { value: 'parda', label: 'Parda' },
                    { value: 'amarela', label: 'Amarela' },
                    { value: 'indigena', label: 'Indígena' },
                    { value: 'prefiro_nao_dizer', label: 'Prefiro não dizer' }
                ]},
                { name: 'escolaridade', label: 'Escolaridade', type: 'select', options: [
                    { value: 'sem_instrucao', label: 'Sem instrução' },
                    { value: 'fundamental_incompleto', label: 'Fundamental incompleto' },
                    { value: 'fundamental_completo', label: 'Fundamental completo' },
                    { value: 'medio_incompleto', label: 'Médio incompleto' },
                    { value: 'medio_completo', label: 'Médio completo' },
                    { value: 'superior_incompleto', label: 'Superior incompleto' },
                    { value: 'superior_completo', label: 'Superior completo' },
                    { value: 'pos_graduacao', label: 'Pós-graduação' }
                ]},
                { name: 'ocupacao', label: 'Ocupação', type: 'text', placeholder: 'Ex: Estudante, Autônoma, CLT...' },
                { name: 'renda_familiar', label: 'Renda familiar (R$)', type: 'number', step: '0.01', min: '0' }
            ]
        },
        {
            id: 'family',
            title: 'Família',
            fields: [
                { name: 'composicao_familiar', label: 'Composição familiar', type: 'select', required: true, options: [
                    { value: 'sozinha', label: 'Mora sozinha' },
                    { value: 'com_parceiro', label: 'Com parceiro(a)' },
                    { value: 'com_filhos', label: 'Com filhos' },
                    { value: 'com_pais', label: 'Com pais' },
                    { value: 'outros', label: 'Outros' }
                ]},
                { name: 'quantidade_filhos', label: 'Quantidade de filhos', type: 'number', min: '0', max: '20', value: '0' },
                { name: 'possui_deficiencia', label: 'Possui deficiência?', type: 'checkbox', boolean: true },
                { name: 'tipo_deficiencia', label: 'Tipo de deficiência', type: 'text', placeholder: 'Descreva se aplicável', showIf: 'possui_deficiencia' }
            ]
        },
        {
            id: 'benefits',
            title: 'Benefícios',
            fields: [
                { name: 'recebe_beneficio', label: 'Recebe algum benefício governamental?', type: 'checkbox', boolean: true },
                { name: 'tipo_beneficio', label: 'Qual benefício?', type: 'text', placeholder: 'Ex: Bolsa Família, BPC, Auxílio...', showIf: 'recebe_beneficio' },
                { name: 'moradia', label: 'Situação de moradia', type: 'select', required: true, options: [
                    { value: 'propria', label: 'Própria' },
                    { value: 'alugada', label: 'Alugada' },
                    { value: 'cedida', label: 'Cedida' },
                    { value: 'ocupacao', label: 'Ocupação' },
                    { value: 'situacao_rua', label: 'Situação de rua' }
                ]},
                { name: 'acesso_internet', label: 'Acesso à internet', type: 'select', required: true, options: [
                    { value: 'wifi_casa', label: 'Wi-Fi em casa' },
                    { value: 'dados_moveis', label: 'Dados móveis' },
                    { value: 'lan_house', label: 'Lan house' },
                    { value: 'inexistente', label: 'Inexistente' }
                ]}
            ]
        },
        {
            id: 'rights',
            title: 'Direitos',
            fields: [
                { name: 'conhece_direitos', label: 'Conhece seus direitos?', type: 'checkbox', boolean: true },
                { name: 'ja_sofreu_violencia', label: 'Já sofreu algum tipo de violência?', type: 'checkbox', boolean: true },
                { name: 'tipo_violencia', label: 'Tipo(s) de violência', type: 'multiselect', options: [
                    { value: 'fisica', label: 'Física' },
                    { value: 'psicologica', label: 'Psicológica' },
                    { value: 'sexual', label: 'Sexual' },
                    { value: 'patrimonial', label: 'Patrimonial' },
                    { value: 'moral', label: 'Moral' }
                ], showIf: 'ja_sofreu_violencia' },
                { name: 'possui_medida_protetiva', label: 'Possui medida protetiva?', type: 'checkbox', boolean: true }
            ]
        },
        {
            id: 'finish',
            title: 'Finalizar',
            fields: [],
            isFinal: true
        }
    ];

    function render() {
        const step = steps[currentStep - 1];
        const progress = (currentStep / totalSteps) * 100;

        return `
            <div class="page-content">
                <!-- Progress Bar -->
                <section class="mb-6" aria-label="Progresso do onboarding">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-sm font-medium text-gray-900 dark:text-white">${window.I18n.t('funil.step', { current: currentStep, total: totalSteps })}</span>
                        <span class="text-sm text-gray-500 dark:text-gray-400">${Math.round(progress)}%</span>
                    </div>
                    <div class="progress" style="height: 6px;">
                        <div class="progress-bar" style="width: ${progress}%"></div>
                    </div>
                    <div class="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                        ${steps.map((s, i) => `
                            <span class="${i < currentStep - 1 ? 'text-green-600' : i === currentStep - 1 ? 'text-primary-600 font-medium' : ''}">${s.title}</span>
                        `).join('')}
                    </div>
                </section>

                <form id="funil-form" class="space-y-6">
                    ${!step.isFinal ? `
                        <header class="text-center mb-4">
                            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${step.title}</h1>
                        </header>

                        <div class="space-y-4" id="step-fields">
                            ${renderFields(step.fields)}
                        </div>

                        <div class="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            ${currentStep > 1 ? `<button type="button" class="btn-secondary flex-1" data-action="prev-step">${window.I18n.t('common.back')}</button>` : '<div class="flex-1"></div>'}
                            <button type="button" class="btn-primary flex-1" data-action="next-step">${currentStep < totalSteps ? window.I18n.t('funil.next') : window.I18n.t('funil.finish')}</button>
                        </div>
                    ` : `
                        <div class="card p-8 text-center">
                            <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <svg class="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                            </div>
                            <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Onboarding Concluído!</h1>
                            <p class="text-gray-500 dark:text-gray-400 mb-6">Obrigado por compartilhar suas informações. Isso nos ajuda a personalizar sua experiência e conectar você aos melhores recursos.</p>
                            <button type="button" class="btn-primary" data-action="finish-funil">${window.I18n.t('common.continue')}</button>
                        </div>
                    `}
                </form>
            </div>
        `;
    }

    function renderFields(fields) {
        return fields.map(field => {
            const showCondition = field.showIf ? `data-show-if="${field.showIf}"` : '';
            const value = formData[field.name] || field.value || '';
            const required = field.required ? 'required' : '';

            switch (field.type) {
                case 'select':
                    return `
                        <div class="form-field" ${showCondition}>
                            <label class="label">${field.label}${field.required ? ' *' : ''}</label>
                            <select name="${field.name}" class="input select" ${required}>
                                <option value="">Selecione</option>
                                ${field.options.map(opt => `<option value="${opt.value}" ${value === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
                            </select>
                        </div>
                    `;
                case 'checkbox':
                    return `
                        <div class="form-field" ${showCondition}>
                            <label class="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" name="${field.name}" class="checkbox" ${value ? 'checked' : ''} ${required}>
                                <span>${field.label}${field.required ? ' *' : ''}</span>
                            </label>
                        </div>
                    `;
                case 'multiselect':
                    return `
                        <div class="form-field" ${showCondition}>
                            <label class="label">${field.label}${field.required ? ' *' : ''}</label>
                            <div class="flex flex-wrap gap-2">
                                ${field.options.map(opt => {
                                    const selected = Array.isArray(value) ? value.includes(opt.value) : false;
                                    return `
                                        <label class="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="${field.name}" value="${opt.value}" class="checkbox" ${selected ? 'checked' : ''}>
                                            <span>${opt.label}</span>
                                        </label>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    `;
                default:
                    return `
                        <div class="form-field" ${showCondition}>
                            <label class="label">${field.label}${field.required ? ' *' : ''}</label>
                            <input type="${field.type}" name="${field.name}" class="input" placeholder="${field.placeholder || ''}" value="${value}" ${required} ${field.step ? `step="${field.step}"` : ''} ${field.min ? `min="${field.min}"` : ''} ${field.max ? `max="${field.max}"` : ''}>
                        </div>
                    `;
            }
        }).join('');
    }

    async function init() {
        await loadExistingData();
        bindEvents();
        updateConditionalFields();
    }

    async function loadExistingData() {
        try {
            const res = await window.Api.funil.get();
            if (res) {
                formData = res;
                currentStep = res.etapa_atual || 1;
                if (res.concluido) {
                    currentStep = totalSteps;
                }
            }
        } catch (error) {
            console.log('No existing funil data');
        }
    }

    function bindEvents() {
        // Next/Prev buttons
        document.querySelector('[data-action="next-step"]')?.addEventListener('click', async () => {
            if (await validateStep()) {
                saveStepData();
                if (currentStep < totalSteps) {
                    currentStep++;
                    await goToStep(currentStep);
                }
            }
        });

        document.querySelector('[data-action="prev-step"]')?.addEventListener('click', () => {
            saveStepData();
            if (currentStep > 1) {
                currentStep--;
                goToStep(currentStep);
            }
        });

        document.querySelector('[data-action="finish-funil"]')?.addEventListener('click', finishFunil);

        // Conditional fields
        document.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                updateConditionalFields();
            }
        });
    }

    async function goToStep(step) {
        currentStep = step;
        // Re-render the page
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = render();
            bindEvents();
            updateConditionalFields();
            populateFields();
        }
    }

    function populateFields() {
        // Fill form with saved data
        Object.keys(formData).forEach(key => {
            const value = formData[key];
            const field = document.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox') {
                    field.checked = Boolean(value);
                } else if (field.type === 'radio') {
                    (document.querySelector(`[name="${key}"][value="${value}"]`) || {}).checked = true;
                } else if (Array.isArray(value)) {
                    value.forEach(v => {
                        (document.querySelector(`[name="${key}"][value="${v}"]`) || {}).checked = true;
                    });
                } else {
                    field.value = value;
                }
            }
        });
    }

    function updateConditionalFields() {
        document.querySelectorAll('[data-show-if]').forEach(field => {
            const condition = field.dataset.showIf;
            const trigger = document.querySelector(`[name="${condition}"]`);
            if (trigger) {
                const show = trigger.checked || (trigger.type === 'select-one' && trigger.value);
                field.style.display = show ? 'block' : 'none';
                field.querySelectorAll('input, select, textarea').forEach(input => {
                    input.required = show && input.hasAttribute('required');
                });
            }
        });
    }

    function saveStepData() {
        const form = document.getElementById('funil-form');
        if (!form) return;

        const formDataObj = new FormData(form);
        formDataObj.forEach((value, key) => {
            if (formData[key] !== undefined && Array.isArray(formData[key])) {
                // Handle multiselect
                const existing = formDataObj.getAll(key);
                if (existing.length > 0) {
                    formData[key] = existing;
                }
            } else {
                formData[key] = value;
            }
        });

        // Also save checkboxes that might be unchecked
        form.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            if (!formDataObj.has(cb.name)) {
                formData[cb.name] = cb.checked;
            }
        });
    }

    async function validateStep() {
        const step = steps[currentStep - 1];
        const form = document.getElementById('funil-form');
        if (!form) return true;

        const requiredFields = form.querySelectorAll('[required]');
        for (const field of requiredFields) {
            if (field.type === 'checkbox') {
                if (!field.checked) {
                    field.focus();
                    window.Toast.error(`Preencha o campo: ${field.labels[0]?.textContent || 'obrigatório'}`);
                    return false;
                }
            } else if (!field.value.trim()) {
                field.focus();
                window.Toast.error(`Preencha o campo: ${field.labels[0]?.textContent || 'obrigatório'}`);
                return false;
            }
        }
        return true;
    }

    async function finishFunil() {
        formData.concluido = true;
        formData.etapa_atual = totalSteps;

        try {
            await window.Api.funil.update(formData);
            window.Toast.success('Onboarding concluído!');
            window.App.navigateTo('dashboard');
        } catch (error) {
            window.Toast.error(error.message);
        }
    }

    function destroy() {
        currentStep = 1;
        formData = {};
    }

    return { render, init, destroy };
})();