/**
 * Ela no Controle - Security Module
 * Decoy mode, escape button, auto-logout, screen protection
 */

window.Security = (function() {
    'use strict';

    let inactivityTimer = null;
    let autoLogoutMinutes = 2;
    let escapeRedirectUrl = 'https://www.google.com';
    let decoyTheme = 'weather'; // weather, notes, calculator
    let isDecoyActive = false;
    let decoyPinHash = null;
    let speechSynthesis = window.speechSynthesis;
    let currentUtterance = null;

    // Decoy mode content generators
    const decoyContent = {
        weather: {
            title: 'Clima',
            icon: 'cloud-sun',
            generate: () => {
                const conditions = ['Ensolarado', 'Parcialmente nublado', 'Nublado', 'Chuva leve', 'Chuva'];
                const temp = Math.floor(Math.random() * 15) + 18; // 18-32°C
                const condition = conditions[Math.floor(Math.random() * conditions.length)];
                const humidity = Math.floor(Math.random() * 40) + 40;
                const wind = Math.floor(Math.random() * 20) + 5;

                return `
                    <div class="decoy-weather">
                        <div class="weather-main">
                            <div class="weather-temp">${temp}°C</div>
                            <div class="weather-condition">${condition}</div>
                        </div>
                        <div class="weather-details">
                            <div class="weather-detail">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/></svg>
                                <span>${humidity}% Umidade</span>
                            </div>
                            <div class="weather-detail">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 18a5 5 0 00-10 0"/></svg>
                                <span>${wind} km/h Vento</span>
                            </div>
                        </div>
                        <div class="weather-forecast">
                            ${[1,2,3,4,5].map(day => `
                                <div class="forecast-day">
                                    <span class="day-name">${getDayName(day)}</span>
                                    <span class="day-temp">${Math.floor(Math.random() * 10) + 15}°/${Math.floor(Math.random() * 10) + 22}°</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }
        },
        notes: {
            title: 'Bloco de Notas',
            icon: 'file-text',
            generate: () => {
                const savedNotes = JSON.parse(localStorage.getItem('decoy_notes') || '[]');
                return `
                    <div class="decoy-notes">
                        <div class="notes-toolbar">
                            <button class="btn-ghost btn-sm" data-action="new-note">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                            </button>
                        </div>
                        <div class="notes-list" id="decoy-notes-list">
                            ${savedNotes.map((note, i) => `
                                <div class="note-item" data-index="${i}">
                                    <div class="note-preview">${escapeHtml(note.content.substring(0, 100))}</div>
                                    <div class="note-meta">${formatDate(note.updated)}</div>
                                </div>
                            `).join('')}
                            ${savedNotes.length === 0 ? '<div class="empty-state"><p>Nenhuma nota ainda</p></div>' : ''}
                        </div>
                        <div class="note-editor hidden" id="decoy-note-editor">
                            <textarea id="decoy-note-content" placeholder="Digite sua nota..."></textarea>
                            <div class="editor-actions">
                                <button class="btn-ghost btn-sm" data-action="cancel-edit">${window.I18n.t('common.cancel')}</button>
                                <button class="btn-primary btn-sm" data-action="save-note">${window.I18n.t('common.save')}</button>
                            </div>
                        </div>
                    </div>
                `;
            }
        },
        calculator: {
            title: 'Calculadora',
            icon: 'calculator',
            generate: () => {
                return `
                    <div class="decoy-calculator">
                        <div class="calc-display" id="calc-display">0</div>
                        <div class="calc-buttons">
                            <button class="calc-btn calc-btn-wide" data-action="clear">C</button>
                            <button class="calc-btn" data-action="backspace">⌫</button>
                            <button class="calc-btn" data-action="percent">%</button>
                            <button class="calc-btn calc-btn-op" data-action="divide">÷</button>
                            <button class="calc-btn" data-value="7">7</button>
                            <button class="calc-btn" data-value="8">8</button>
                            <button class="calc-btn" data-value="9">9</button>
                            <button class="calc-btn calc-btn-op" data-action="multiply">×</button>
                            <button class="calc-btn" data-value="4">4</button>
                            <button class="calc-btn" data-value="5">5</button>
                            <button class="calc-btn" data-value="6">6</button>
                            <button class="calc-btn calc-btn-op" data-action="subtract">−</button>
                            <button class="calc-btn" data-value="1">1</button>
                            <button class="calc-btn" data-value="2">2</button>
                            <button class="calc-btn" data-value="3">3</button>
                            <button class="calc-btn calc-btn-op" data-action="add">+</button>
                            <button class="calc-btn calc-btn-wide" data-value="0">0</button>
                            <button class="calc-btn" data-value=".">.</button>
                            <button class="calc-btn calc-btn-equals" data-action="equals">=</button>
                        </div>
                    </div>
                `;
            }
        }
    };

    let calculatorState = {
        display: '0',
        firstOperand: null,
        operator: null,
        waitingForSecond: false
    };

    function init() {
        loadPreferences();
        setupEscapeButton();
        setupAutoLogout();
        setupScreenProtection();
        setupDecoyMode();
        setupCalculator();
    }

    function loadPreferences() {
        const prefs = JSON.parse(localStorage.getItem('elanc_prefs') || '{}');
        autoLogoutMinutes = prefs.auto_logout_minutos || 2;
        escapeRedirectUrl = prefs.redirecionar_fuga_para || 'https://www.google.com';
        decoyTheme = prefs.tema_camufado || 'weather';
    }

    function savePreferences(prefs) {
        localStorage.setItem('elanc_prefs', JSON.stringify(prefs));
        loadPreferences();
    }

    // ========== ESCAPE BUTTON ==========
    function setupEscapeButton() {
        const escapeBtn = document.getElementById('escape-btn');
        if (escapeBtn) {
            escapeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                emergencyExit();
            });

            // Also add keyboard shortcut: triple-tap Escape key
            let escapeCount = 0;
            let escapeTimer = null;
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    escapeCount++;
                    if (escapeCount >= 3) {
                        emergencyExit();
                        escapeCount = 0;
                    }
                    clearTimeout(escapeTimer);
                    escapeTimer = setTimeout(() => escapeCount = 0, 1000);
                }
            });
        }
    }

    function emergencyExit() {
        // Clear sensitive data
        sessionStorage.clear();
        // Clear any form inputs
        document.querySelectorAll('input[type="password"], input[type="text"][autocomplete="off"]').forEach(input => {
            input.value = '';
        });
        // replace() so Back doesn't return to the app
        window.location.replace(escapeRedirectUrl);
    }

    // ========== AUTO LOGOUT ==========
    function setupAutoLogout() {
        const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

        function resetTimer() {
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                forceLogout();
            }, autoLogoutMinutes * 60 * 1000);
        }

        activityEvents.forEach(event => {
            document.addEventListener(event, resetTimer, { passive: true });
        });

        // Also reset on visibility change (tab focus)
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                resetTimer();
            }
        });

        resetTimer();
    }

    function forceLogout() {
        // Clear tokens and redirect to login
        window.Api.clearTokens();
        window.Auth.logout();
        window.Toast.warning('Sessão encerrada por inatividade');
    }

    function extendSession() {
        clearTimeout(inactivityTimer);
        setupAutoLogout();
    }

    // ========== SCREEN PROTECTION ==========
    function setupScreenProtection() {
        // Prevent screenshots on mobile (best effort)
        if ('mediaSession' in navigator) {
            navigator.mediaSession.setActionHandler('previoustrack', () => {});
            navigator.mediaSession.setActionHandler('nexttrack', () => {});
        }

        // Blur content when app loses focus (prevents overview/screenshot leaks)
        window.addEventListener('blur', () => {
            document.body.classList.add('app-blurred');
        });

        window.addEventListener('focus', () => {
            document.body.classList.remove('app-blurred');
        });

        // Disable context menu on sensitive elements
        document.addEventListener('contextmenu', (e) => {
            if (e.target.closest('[data-sensitive]')) {
                e.preventDefault();
            }
        }, { passive: false });

        // Disable drag/drop on sensitive elements
        document.addEventListener('dragstart', (e) => {
            if (e.target.closest('[data-sensitive]')) {
                e.preventDefault();
            }
        });

        // Prevent text selection on sensitive elements
        document.addEventListener('selectstart', (e) => {
            if (e.target.closest('[data-sensitive]')) {
                e.preventDefault();
            }
        });
    }

    // ========== DECOY MODE ==========
    function setupDecoyMode() {
        // Check if we should start in decoy mode
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('decoy') === '1') {
            activateDecoy();
        }

        // Listen for coercion PIN entry
        const coercionForm = document.getElementById('coercion-form');
        if (coercionForm) {
            coercionForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const pin = coercionForm.pin_coacao.value;
                if (await verifyCoercionPin(pin)) {
                    activateDecoy();
                } else {
                    window.Toast.error('PIN incorreto');
                }
            });
        }
    }

    async function verifyCoercionPin(pin) {
        try {
            const data = await window.Api.auth.coercionCheck(pin);
            return data.modo_manequim === true;
        } catch {
            return false;
        }
    }

    function activateDecoy() {
        isDecoyActive = true;
        document.body.classList.add('decoy-mode');
        const app = document.getElementById('app');
        const decoyApp = document.getElementById('decoy-app');

        if (app) app.classList.add('hidden');
        if (!decoyApp) {
            createDecoyApp();
        } else {
            decoyApp.classList.remove('hidden');
        }

        renderDecoyContent();
    }

    function deactivateDecoy() {
        isDecoyActive = false;
        document.body.classList.remove('decoy-mode');
        document.getElementById('app')?.classList.remove('hidden');
        document.getElementById('decoy-app')?.classList.add('hidden');
    }

    function createDecoyApp() {
        const decoy = document.createElement('div');
        decoy.id = 'decoy-app';
        decoy.className = 'decoy-app min-h-screen bg-decoy-bg';
        decoy.innerHTML = `
            <header class="decoy-header sticky top-0 z-20 bg-decoy-card border-b border-blue-100 safe-top">
                <div class="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-decoy-accent/20 flex items-center justify-center">
                            <svg class="w-6 h-6 decoy-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${getDecoyIconPath()}"/>
                            </svg>
                        </div>
                        <h1 class="text-xl font-bold decoy-text">${decoyContent[decoyTheme].title}</h1>
                    </div>
                    <button id="decoy-exit" class="btn-ghost p-2 rounded-xl decoy-text" aria-label="Sair">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                </div>
            </header>
            <main id="decoy-content" class="p-4 pb-20"></main>
            <div id="decoy-pin-modal" class="hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div class="bg-white dark:bg-gray-900 rounded-lg shadow-xl p-6 w-full max-w-sm">
                    <h2 class="text-xl font-bold mb-4">${decoyContent[decoyTheme].title}</h2>
                    <p class="text-gray-600 dark:text-gray-400 mb-4">Digite o PIN para acessar o app completo</p>
                    <form id="decoy-pin-form">
                        <input type="password" name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="input text-center text-2xl tracking-widest" placeholder="• • • •" autocomplete="off" required autofocus>
                        <div class="flex gap-2 mt-4">
                            <button type="button" class="btn-secondary btn-block" id="decoy-pin-cancel">${window.I18n.t('common.cancel')}</button>
                            <button type="submit" class="btn-primary btn-block">${window.I18n.t('common.confirm')}</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(decoy);

        // Bind decoy events
        decoy.querySelector('#decoy-exit')?.addEventListener('click', emergencyExit);
        decoy.querySelector('#decoy-pin-cancel')?.addEventListener('click', () => {
            decoy.querySelector('#decoy-pin-modal').classList.add('hidden');
        });
        decoy.querySelector('#decoy-pin-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pin = e.target.pin.value;
            if (await verifyCoercionPin(pin)) {
                deactivateDecoy();
                window.Auth.checkSession();
            } else {
                window.Toast.error('PIN incorreto');
                e.target.pin.value = '';
            }
        });
    }

    function getDecoyIconPath() {
        switch (decoyTheme) {
            case 'weather': return 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z';
            case 'notes': return 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z';
            case 'calculator': return 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z';
        }
    }

    function renderDecoyContent() {
        const contentEl = document.getElementById('decoy-content');
        if (contentEl && decoyContent[decoyTheme]) {
            contentEl.innerHTML = decoyContent[decoyTheme].generate();
            bindDecoyInteractions();
        }
    }

    function bindDecoyInteractions() {
        // Weather - just static display, maybe refresh on pull
        // Notes
        const notesList = document.getElementById('decoy-notes-list');
        const noteEditor = document.getElementById('decoy-note-editor');
        const noteContent = document.getElementById('decoy-note-content');

        notesList?.addEventListener('click', (e) => {
            const item = e.target.closest('.note-item');
            if (item) {
                const index = parseInt(item.dataset.index);
                editNote(index);
            }
        });

        document.querySelector('[data-action="new-note"]')?.addEventListener('click', () => {
            noteEditor?.classList.remove('hidden');
            notesList?.classList.add('hidden');
            if (noteContent) noteContent.focus();
        });

        document.querySelector('[data-action="cancel-edit"]')?.addEventListener('click', () => {
            noteEditor?.classList.add('hidden');
            notesList?.classList.remove('hidden');
            if (noteContent) noteContent.value = '';
        });

        document.querySelector('[data-action="save-note"]')?.addEventListener('click', () => {
            if (noteContent?.value.trim()) {
                saveNote(noteContent.value.trim());
                noteContent.value = '';
                noteEditor?.classList.add('hidden');
                notesList?.classList.remove('hidden');
                renderDecoyContent();
            }
        });

        // Calculator
        bindCalculator();
    }

    function saveNote(content) {
        const notes = JSON.parse(localStorage.getItem('decoy_notes') || '[]');
        notes.unshift({
            content,
            created: Date.now(),
            updated: Date.now()
        });
        localStorage.setItem('decoy_notes', JSON.stringify(notes.slice(0, 50)));
    }

    function editNote(index) {
        const notes = JSON.parse(localStorage.getItem('decoy_notes') || '[]');
        const note = notes[index];
        if (note) {
            const noteEditor = document.getElementById('decoy-note-editor');
            const notesList = document.getElementById('decoy-notes-list');
            const noteContent = document.getElementById('decoy-note-content');
            if (noteContent) noteContent.value = note.content;
            noteEditor?.classList.remove('hidden');
            notesList?.classList.add('hidden');
            noteContent?.focus();

            // Change save to update
            const saveBtn = document.querySelector('[data-action="save-note"]');
            if (saveBtn) {
                saveBtn.dataset.editing = index;
                saveBtn.textContent = window.I18n.t('common.save');
            }
        }
    }

    // Calculator logic
    function setupCalculator() {
        // Bound in bindDecoyInteractions
    }

    function bindCalculator() {
        const display = document.getElementById('calc-display');
        if (!display) return;

        document.querySelectorAll('.calc-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const value = btn.dataset.value;
                const action = btn.dataset.action;
                handleCalculatorInput(value, action);
                updateCalculatorDisplay();
            });
        });
    }

    function handleCalculatorInput(value, action) {
        if (value !== undefined) {
            inputNumber(value);
        } else if (action) {
            switch (action) {
                case 'clear': clearCalculator(); break;
                case 'backspace': backspaceCalculator(); break;
                case 'percent': percentCalculator(); break;
                case 'add': setOperator('+'); break;
                case 'subtract': setOperator('-'); break;
                case 'multiply': setOperator('*'); break;
                case 'divide': setOperator('/'); break;
                case 'equals': calculate(); break;
            }
        }
    }

    function inputNumber(num) {
        if (calculatorState.waitingForSecond) {
            calculatorState.display = num;
            calculatorState.waitingForSecond = false;
        } else {
            calculatorState.display = calculatorState.display === '0' ? num : calculatorState.display + num;
        }
    }

    function setOperator(op) {
        if (calculatorState.firstOperand === null) {
            calculatorState.firstOperand = parseFloat(calculatorState.display);
        } else if (!calculatorState.waitingForSecond) {
            calculate();
        }
        calculatorState.operator = op;
        calculatorState.waitingForSecond = true;
    }

    function calculate() {
        if (calculatorState.operator && calculatorState.firstOperand !== null && !calculatorState.waitingForSecond) {
            const secondOperand = parseFloat(calculatorState.display);
            let result;
            switch (calculatorState.operator) {
                case '+': result = calculatorState.firstOperand + secondOperand; break;
                case '-': result = calculatorState.firstOperand - secondOperand; break;
                case '*': result = calculatorState.firstOperand * secondOperand; break;
                case '/': result = secondOperand !== 0 ? calculatorState.firstOperand / secondOperand : 'Erro'; break;
            }
            calculatorState.display = typeof result === 'number' ? String(Math.round(result * 100000000) / 100000000) : result;
            calculatorState.firstOperand = typeof result === 'number' ? result : null;
            calculatorState.operator = null;
            calculatorState.waitingForSecond = true;
        }
    }

    function clearCalculator() {
        calculatorState = {
            display: '0',
            firstOperand: null,
            operator: null,
            waitingForSecond: false
        };
    }

    function backspaceCalculator() {
        if (calculatorState.display.length > 1) {
            calculatorState.display = calculatorState.display.slice(0, -1);
        } else {
            calculatorState.display = '0';
        }
    }

    function percentCalculator() {
        calculatorState.display = String(parseFloat(calculatorState.display) / 100);
    }

    function updateCalculatorDisplay() {
        const display = document.getElementById('calc-display');
        if (display) display.textContent = calculatorState.display;
    }

    // ========== SPEECH SYNTHESIS (Screen Reader) ==========
    function speak(text, lang = 'pt-BR') {
        if (!speechSynthesis) return Promise.resolve();

        return new Promise((resolve) => {
            stopSpeech();
            currentUtterance = new SpeechSynthesisUtterance(text);
            currentUtterance.lang = lang;
            currentUtterance.rate = 1;
            currentUtterance.pitch = 1;
            currentUtterance.onend = resolve;
            currentUtterance.onerror = resolve;
            speechSynthesis.speak(currentUtterance);
        });
    }

    function stopSpeech() {
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        }
        currentUtterance = null;
    }

    function speakPage() {
        const main = document.getElementById('main-content');
        if (main) {
            const text = main.innerText || main.textContent;
            speak(text, window.I18n.getLanguage());
        }
    }

    // ========== PUBLIC API ==========
    return {
        init,
        loadPreferences,
        savePreferences,
        emergencyExit,
        forceLogout,
        extendSession,
        activateDecoy,
        deactivateDecoy,
        isDecoyActive: () => isDecoyActive,
        setDecoyTheme: (theme) => {
            decoyTheme = theme;
            if (isDecoyActive) renderDecoyContent();
        },
        speak,
        stopSpeech,
        speakPage
    };
})();

// Helpers
function getDayName(offset) {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const today = new Date().getDay();
    return days[(today + offset) % 7];
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}