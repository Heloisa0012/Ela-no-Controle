/**
 * Ela no Controle - Mural Module
 */

window.Mural = (function() {
    'use strict';

    let opportunities = [];
    let currentFilter = 'all';

    const typeLabels = {
        vaga_afirmativa: 'Vaga afirmativa',
        curso_gratuito: 'Curso gratuito',
        workshop: 'Workshop',
        mentoria: 'Mentoria',
        feira_emprego: 'Feira de emprego'
    };

    const typeIcons = {
        vaga_afirmativa: 'briefcase',
        curso_gratuito: 'graduation-cap',
        workshop: 'hammer',
        mentoria: 'users',
        feira_emprego: 'building-2'
    };

    const audienceLabels = {
        mulheres: 'Mulheres',
        mulheres_negras: 'Mulheres negras',
        mulheres_trans: 'Mulheres trans',
        lgbtqia: 'LGBTQIA+',
        pcd: 'PCD',
        maes_solo: 'Mães solo',
        geral: 'Geral'
    };

    function render() {
        return `
            <div class="page-content space-y-6">
                <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('mural.title')}</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('mural.subtitle')}</p>
                    </div>
                </header>

                <!-- Filter Tabs -->
                <div class="tabs" role="tablist" aria-label="Filtrar por tipo">
                    <button class="tab active" data-filter="all" role="tab" aria-selected="true">Todas</button>
                    ${Object.entries(typeLabels).map(([k, v]) => `
                        <button class="tab" data-filter="${k}" role="tab" aria-selected="false">${v}</button>
                    `).join('')}
                </div>

                <!-- List -->
                <section aria-labelledby="opportunities-title">
                    <h2 id="opportunities-title" class="sr-only">Oportunidades</h2>
                    <div id="opportunities-list" class="space-y-3">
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

    async function loadData(filter = 'all') {
        try {
            currentFilter = filter;
            const res = await window.Api.mural.list({ tipo: filter !== 'all' ? filter : undefined });
            opportunities = res.data || [];
            updateUI();
        } catch (error) {
            console.error('Failed to load mural:', error);
        }
    }

    function updateUI() {
        // Update tabs
        document.querySelectorAll('.tab[data-filter]').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === currentFilter);
            tab.setAttribute('aria-selected', tab.dataset.filter === currentFilter);
        });

        const container = document.getElementById('opportunities-list');
        if (!container) return;

        if (opportunities.length === 0) {
            container.innerHTML = `
                <div class="card p-8 text-center">
                    <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 3.15l-6 6"/></svg>
                    <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhuma oportunidade</h3>
                    <p class="text-gray-500 dark:text-gray-400">Nenhuma oportunidade encontrada para este filtro</p>
                </div>
            `;
        } else {
            container.innerHTML = opportunities.map(opp => renderOpportunityCard(opp)).join('');
        }
    }

    function renderOpportunityCard(opp) {
        const icon = typeIcons[opp.tipo] || 'briefcase';
        const isRemote = opp.remoto;
        const isFeatured = opp.destacado;
        const deadline = opp.prazo_inscricao ? `Até ${formatDate(opp.prazo_inscricao)}` : null;

        return `
            <article class="card p-4 ${isFeatured ? 'ring-2 ring-amber-500' : ''}" ${opp.destacado ? 'data-sensitive' : ''}>
                ${isFeatured ? '<div class="absolute top-2 right-2"><span class="badge badge-warning">Destaque</span></div>' : ''}
                <div class="flex items-start gap-3">
                    <div class="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                        <svg class="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-lucide="${icon}"></svg>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1">
                            <h4 class="font-semibold text-gray-900 dark:text-white truncate">${opp.titulo}</h4>
                            <span class="badge badge-primary">${typeLabels[opp.tipo] || opp.tipo}</span>
                        </div>
                        <p class="text-sm text-gray-500 dark:text-gray-400 mb-2">${opp.instituicao || 'Instituição não informada'}</p>
                        <p class="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">${opp.descricao}</p>

                        <div class="flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
                            ${opp.cidade ? `<span class="flex items-center gap-1"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>${opp.cidade}${opp.estado ? `/${opp.estado}` : ''}</span>` : ''}
                            ${isRemote ? '<span class="flex items-center gap-1"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9"/></svg>Remoto</span>' : ''}
                            <span class="flex items-center gap-1"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>${audienceLabels[opp.publico_alvo] || opp.publico_alvo}</span>
                            ${deadline ? `<span class="flex items-center gap-1 ${isDeadlineSoon(opp.prazo_inscricao) ? 'text-yellow-600' : ''}"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>${deadline}</span>` : ''}
                        </div>

                        ${opp.requisitos ? `<p class="text-xs text-gray-500 dark:text-gray-400 mt-2"><strong>Requisitos:</strong> ${opp.requisitos}</p>` : ''}
                        ${opp.beneficios ? `<p class="text-xs text-gray-500 dark:text-gray-400 mt-1"><strong>Benefícios:</strong> ${opp.beneficios}</p>` : ''}
                    </div>
                </div>
                <div class="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <a href="${opp.link_inscricao}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-sm w-full sm:w-auto">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                        ${window.I18n.t('mural.apply')}
                    </a>
                </div>
            </article>
        `;
    }

    function bindEvents() {
        document.querySelectorAll('.tab[data-filter]').forEach(tab => {
            tab.addEventListener('click', () => loadData(tab.dataset.filter));
        });
    }

    function isDeadlineSoon(deadline) {
        if (!deadline) return false;
        const diff = new Date(deadline) - new Date();
        return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000; // 7 days
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('pt-BR');
    }

    function destroy() {}

    return { render, init, destroy };
})();