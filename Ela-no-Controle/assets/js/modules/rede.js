/**
 * Ela no Controle - Rede de Apoio Module
 */

window.Rede = (function() {
    'use strict';

    let supportPoints = [];
    let userLocation = null;
    let currentFilter = 'all';
    let watchingPosition = false;

    const typeLabels = {
        delegacia: 'Delegacia da Mulher',
        abrigo: 'Abrigo',
        ubs: 'UBS / Posto de Saúde',
        cras: 'CRAS',
        creas: 'CREAS',
        defensoria: 'Defensoria Pública',
        mp: 'Ministério Público',
        ong: 'ONG',
        disque_180: 'Disque 180',
        outro: 'Outro'
    };

    const typeIcons = {
        delegacia: 'shield-check',
        abrigo: 'home',
        ubs: 'stethoscope',
        cras: 'users',
        creas: 'users',
        defensoria: 'scale',
        mp: 'scale',
        ong: 'heart',
        disque_180: 'phone',
        outro: 'map-pin'
    };

    const serviceLabels = {
        boletim_ocorrencia: 'Boletim de ocorrência',
        medida_protetiva: 'Medida protetiva',
        acompanhamento_juridico: 'Acompanhamento jurídico',
        encaminhamento_abrigo: 'Encaminhamento para abrigo',
        abrigo_emergencial: 'Abrigo emergencial',
        atendimento_psicologico: 'Atendimento psicológico',
        atendimento_juridico: 'Atendimento jurídico',
        capacitacao_profissional: 'Capacitação profissional',
        creche: 'Creche',
        consulta_ginecologica: 'Consulta ginecológica',
        pre_natal: 'Pré-natal',
        planejamento_familiar: 'Planejamento familiar',
        preventivo: 'Exame preventivo',
        teste_ist: 'Teste IST',
        vacinas: 'Vacinas',
        cadastro_unico: 'Cadastro Único',
        bolsa_familia: 'Bolsa Família',
        beneficio_prestacao_continuada: 'BPC',
        servico_convivencia: 'Serviço de convivência',
        orientacao_juridica: 'Orientação jurídica',
        assistencia_juridica_gratuita: 'Assistência jurídica gratuita',
        divorcio: 'Divórcio',
        guarda: 'Guarda',
        alimentos: 'Alimentos'
    };

    const accessibilityLabels = {
        rampa: 'Rampa',
        elevador: 'Elevador',
        banheiro_adaptado: 'Banheiro adaptado',
        libras: 'Libras',
        braille: 'Braille'
    };

    function render() {
        return `
            <div class="page-content space-y-6">
                <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('rede.title')}</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('rede.subtitle')}</p>
                    </div>
                    <div class="flex gap-2">
                        <button class="btn-primary" data-action="locate-me">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                            <span>${window.I18n.t('rede.search')}</span>
                        </button>
                    </div>
                </header>

                <!-- Emergency Banner -->
                <section class="emergency-banner" aria-label="Contatos de emergência">
                    <div class="card p-4 border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20">
                        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div class="flex items-start gap-3">
                                <div class="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                                    <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                                </div>
                                <div>
                                    <h3 class="font-semibold text-red-800 dark:text-red-200">${window.I18n.t('rede.emergency')}</h3>
                                    <p class="text-sm text-red-700 dark:text-red-300 mt-1">${window.I18n.t('rede.disque180Desc')}</p>
                                </div>
                            </div>
                            <div class="flex gap-2 flex-wrap">
                                <a href="tel:180" class="btn-danger btn-sm">${window.I18n.t('rede.disque180')}</a>
                                <a href="tel:190" class="btn-secondary btn-sm">Polícia 190</a>
                                <a href="tel:192" class="btn-secondary btn-sm">SAMU 192</a>
                                <a href="tel:193" class="btn-secondary btn-sm">Bombeiros 193</a>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Filter Tabs -->
                <section class="space-y-4">
                    <div class="tabs" role="tablist" aria-label="Filtrar por tipo">
                        <button class="tab active" data-filter="all" role="tab" aria-selected="true">${window.I18n.t('common.search')}</button>
                        ${Object.entries(typeLabels).filter(([k]) => k !== 'disque_180').map(([k, v]) => `
                            <button class="tab" data-filter="${k}" role="tab" aria-selected="false">${v}</button>
                        `).join('')}
                    </div>

                    <!-- Results -->
                    <div id="support-list" class="space-y-3">
                        <!-- Filled by JS -->
                    </div>

                    <!-- Loading -->
                    <div id="support-loading" class="hidden flex items-center justify-center py-8">
                        <div class="flex flex-col items-center gap-3">
                            <div class="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                            <p class="text-gray-500 dark:text-gray-400">${window.I18n.t('rede.loading')}</p>
                        </div>
                    </div>
                </section>
            </div>
        `;
    }

    async function init() {
        bindEvents();
        await loadData();
    }

    async function loadData(filter = 'all') {
        try {
            currentFilter = filter;
            document.getElementById('support-loading')?.classList.remove('hidden');
            document.getElementById('support-list')?.classList.add('hidden');

            // Try nearby if we have location
            if (userLocation) {
                const res = await window.Api.rede.nearby({
                    lat: userLocation.lat,
                    lng: userLocation.lng,
                    tipo: filter !== 'all' ? filter : undefined,
                    radius: 10000 // 10km
                });
                supportPoints = res.data || [];
            } else {
                // Load all or filtered
                const res = await window.Api.rede.list({
                    tipo: filter !== 'all' ? filter : undefined,
                    limit: 50
                });
                supportPoints = res.data || [];
            }

            updateUI();
        } catch (error) {
            console.error('Failed to load support network:', error);
            window.Toast.error(window.I18n.t('toast.error'));
        } finally {
            document.getElementById('support-loading')?.classList.add('hidden');
            document.getElementById('support-list')?.classList.remove('hidden');
        }
    }

    function updateUI() {
        const container = document.getElementById('support-list');
        if (!container) return;

        // Update active tab
        document.querySelectorAll('.tab[data-filter]').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === currentFilter);
            tab.setAttribute('aria-selected', tab.dataset.filter === currentFilter);
        });

        if (supportPoints.length === 0) {
            container.innerHTML = `
                <div class="card p-8 text-center">
                    <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">${userLocation ? 'Nenhum local encontrado próximo' : 'Ative a localização para buscar apoio próximo'}</h3>
                    <p class="text-gray-500 dark:text-gray-400 mb-4">${userLocation ? 'Tente ampliar o raio de busca ou filtrar por outro tipo' : 'Toque no botão "Buscar perto de mim" para encontrar ajuda próxima'}</p>
                    ${!userLocation ? '<button class="btn-primary" data-action="locate-me">' + window.I18n.t('rede.search') + '</button>' : ''}
                </div>
            `;
        } else {
            container.innerHTML = supportPoints.map(point => renderSupportCard(point)).join('');
        }
    }

    function renderSupportCard(point) {
        const distance = point.distance ? `${Number(point.distance).toFixed(1)} km` : null;
        const icon = typeIcons[point.tipo] || 'map-pin';

        return `
            <article class="card p-4 list-item" data-sensitive>
                <div class="list-item-icon bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-lucide="${icon}"></svg>
                </div>
                <div class="list-item-content flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <h4 class="list-item-title">${point.nome}</h4>
                        <span class="badge badge-primary">${typeLabels[point.tipo] || point.tipo}</span>
                    </div>
                    <p class="list-item-subtitle">${point.endereco}${point.bairro ? `, ${point.bairro}` : ''}${point.cidade ? ` - ${point.cidade}/${point.estado}` : ''}</p>
                    ${point.telefone ? `<p class="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>${point.telefone}</p>` : ''}
                    ${distance ? `<p class="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>${distance}</p>` : ''}
                    ${point.servicos_oferecidos?.length ? `
                        <div class="flex flex-wrap gap-1 mt-2">
                            ${point.servicos_oferecidos.slice(0, 4).map(s => `<span class="badge badge-gray">${serviceLabels[s] || s}</span>`).join('')}
                            ${point.servicos_oferecidos.length > 4 ? `<span class="badge badge-gray">+${point.servicos_oferecidos.length - 4} mais</span>` : ''}
                        </div>
                    ` : ''}
                    ${point.acessibilidade?.length ? `
                        <div class="flex flex-wrap gap-1 mt-2">
                            ${point.acessibilidade.map(a => `<span class="badge badge-gray">${accessibilityLabels[a] || a}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
                <div class="list-item-action flex flex-col gap-1">
                    ${point.telefone ? `<a href="tel:${point.telefone.replace(/\D/g, '')}" class="btn-primary btn-sm">${window.I18n.t('rede.call')}</a>` : ''}
                    ${(point.latitude && point.longitude) ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${point.latitude},${point.longitude}" target="_blank" rel="noopener noreferrer" class="btn-secondary btn-sm">${window.I18n.t('rede.directions')}</a>` : ''}
                </div>
            </article>
        `;
    }

    function bindEvents() {
        // Filter tabs
        document.querySelectorAll('.tab[data-filter]').forEach(tab => {
            tab.addEventListener('click', () => loadData(tab.dataset.filter));
        });

        // Locate me
        document.querySelectorAll('[data-action="locate-me"]').forEach(btn => {
            btn.addEventListener('click', getUserLocation);
        });
    }

    function getUserLocation() {
        if (!navigator.geolocation) {
            window.Toast.error('Geolocalização não suportada');
            return;
        }

        const btn = document.querySelector('[data-action="locate-me"]');
        const originalHtml = btn?.innerHTML;
        if (btn) {
            btn.innerHTML = '<svg class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>';
            btn.disabled = true;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                localStorage.setItem('elanc_location', JSON.stringify(userLocation));
                window.Toast.success('Localização obtida');
                loadData(currentFilter);
            },
            (error) => {
                let msg = 'Erro ao obter localização';
                if (error.code === error.PERMISSION_DENIED) msg = 'Permissão de localização negada';
                else if (error.code === error.TIMEOUT) msg = 'Tempo esgotado';
                window.Toast.error(msg);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
        ).finally(() => {
            if (btn) {
                btn.innerHTML = originalHtml;
                btn.disabled = false;
            }
        });
    }

    function destroy() {
        userLocation = null;
    }

    return {
        render,
        init,
        destroy
    };
})();