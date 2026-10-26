/**
 * Ela no Controle - Cofre Module (Secure Document Vault)
 * Client-side AES-256-GCM encryption
 */

window.Cofre = (function() {
    'use strict';

    let documents = [];
    let masterKey = null;
    let isUnlocked = false;
    let editingId = null;

    const typeLabels = {
        rg: 'RG',
        cpf: 'CPF',
        certidao_nascimento: 'Certidão de nascimento',
        certidao_casamento: 'Certidão de casamento',
        certidao_divorcio: 'Certidão de divórcio',
        comprovante_residencia: 'Comprovante de residência',
        titulo_eleitor: 'Título de eleitor',
        carteira_trabalho: 'Carteira de trabalho',
        cnh: 'CNH',
        laudo_medico: 'Laudo médico',
        medida_protetiva: 'Medida protetiva',
        boletim_ocorrencia: 'Boletim de ocorrência',
        outro: 'Outro'
    };

    const acceptedTypes = 'image/*,application/pdf';

    // Crypto helpers
    async function deriveKey(password, salt) {
        const encoder = new TextEncoder();
        const keyMaterial = await crypto.subtle.importKey(
            'raw',
            encoder.encode(password),
            { name: 'PBKDF2' },
            false,
            ['deriveKey']
        );
        return crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000,
                hash: 'SHA-256'
            },
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
    }

    async function encryptFile(file, password) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(password, salt);

        const fileBuffer = await file.arrayBuffer();
        const encrypted = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv },
            key,
            fileBuffer
        );

        // Combine salt + iv + encrypted data
        const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
        combined.set(salt, 0);
        combined.set(iv, salt.length);
        combined.set(new Uint8Array(encrypted), salt.length + iv.length);

        // Calculate integrity hash
        const hashBuffer = await crypto.subtle.digest('SHA-256', combined);
        const hash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

        return {
            data: combined,
            hash,
            mimeType: file.type,
            size: file.size
        };
    }

    async function decryptFile(encryptedData, password) {
        const salt = encryptedData.slice(0, 16);
        const iv = encryptedData.slice(16, 28);
        const data = encryptedData.slice(28);
        const key = await deriveKey(password, salt);

        const decrypted = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv },
            key,
            data
        );

        return decrypted;
    }

    function arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    function base64ToArrayBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes.buffer;
    }

    function render() {
        return `
            <div class="page-content space-y-6">
                <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">${window.I18n.t('cofre.title')}</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">${window.I18n.t('cofre.subtitle')}</p>
                    </div>
                    <div class="flex gap-2">
                        <button class="btn-primary" data-action="add-document" ${!isUnlocked ? 'disabled' : ''}>
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                            <span>${window.I18n.t('cofre.addDocument')}</span>
                        </button>
                    </div>
                </header>

                <!-- Lock/Unlock Section -->
                <section id="cofre-lock" class="${isUnlocked ? 'hidden' : ''}" aria-labelledby="lock-title">
                    <div class="card p-8 text-center">
                        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                            <svg class="w-8 h-8 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                        </div>
                        <h2 id="lock-title" class="text-xl font-semibold text-gray-900 dark:text-white mb-2">Cofre Bloqueado</h2>
                        <p class="text-gray-500 dark:text-gray-400 mb-6">Digite sua senha mestra para acessar seus documentos criptografados</p>
                        <form id="unlock-form" class="max-w-sm mx-auto space-y-4">
                            <div>
                                <label class="label">${window.I18n.t('cofre.enterPassword')}</label>
                                <input type="password" name="password" class="input" required autocomplete="current-password" placeholder="Senha mestra">
                            </div>
                            <button type="submit" class="btn-primary btn-block">${window.I18n.t('cofre.decrypt')}</button>
                        </form>
                        <p class="text-xs text-gray-400 dark:text-gray-500 mt-4">A senha não é armazenada. Se perder, não há recuperação.</p>
                    </div>
                </section>

                <!-- Unlocked Content -->
                <section id="cofre-unlocked" class="${!isUnlocked ? 'hidden' : ''}" aria-labelledby="unlocked-title">
                    <div class="flex items-center justify-between mb-4">
                        <h2 id="unlocked-title" class="text-lg font-semibold text-gray-900 dark:text-white">Meus Documentos</h2>
                        <button class="btn-danger btn-sm" data-action="lock-cofre">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                            Bloquear
                        </button>
                    </div>

                    <div id="documents-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <!-- Filled by JS -->
                    </div>
                </section>

                <!-- Empty State -->
                <section id="cofre-empty" class="${isUnlocked && documents.length > 0 ? 'hidden' : ''}" aria-labelledby="empty-title">
                    <div class="card p-8 text-center">
                        <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                        <h3 id="empty-title" class="text-lg font-medium text-gray-900 dark:text-white mb-2">${isUnlocked ? 'Nenhum documento' : 'Cofre bloqueado'}</h3>
                        <p class="text-gray-500 dark:text-gray-400 mb-4">${isUnlocked ? 'Adicione seus primeiros documentos criptografados' : 'Desbloqueie o cofre para ver seus documentos'}</p>
                        ${isUnlocked ? '<button class="btn-primary" data-action="add-document">' + window.I18n.t('cofre.addDocument') + '</button>' : ''}
                    </div>
                </section>
            </div>
        `;
    }

    async function init() {
        bindEvents();
        await loadDocuments();
    }

    async function loadDocuments() {
        try {
            const res = await window.Api.cofre.list();
            documents = res.data || [];
            updateUI();
        } catch (error) {
            console.error('Failed to load documents:', error);
        }
    }

    function updateUI() {
        // Show/hide sections
        document.getElementById('cofre-lock')?.classList.toggle('hidden', isUnlocked);
        document.getElementById('cofre-unlocked')?.classList.toggle('hidden', !isUnlocked);
        document.getElementById('cofre-empty')?.classList.toggle('hidden', !isUnlocked || documents.length > 0);

        // Update add button
        (document.querySelector('[data-action="add-document"]') || {}).disabled = !isUnlocked;

        // Render documents
        const container = document.getElementById('documents-grid');
        if (container && isUnlocked) {
            if (documents.length === 0) {
                container.innerHTML = '';
            } else {
                container.innerHTML = documents.map(doc => renderDocumentCard(doc)).join('');
            }
        }
    }

    function renderDocumentCard(doc) {
        const isImage = doc.mime_type?.startsWith('image/');
        const isPDF = doc.mime_type === 'application/pdf';
        const expiryClass = doc.data_validade && new Date(doc.data_validade) < new Date() ? 'text-red-600' : 'text-gray-500';

        return `
            <article class="card p-4 document-card" data-id="${doc.id}" data-sensitive>
                <div class="flex items-start justify-between gap-3 mb-3">
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 rounded-xl ${isImage ? 'bg-blue-100 dark:bg-blue-900/30' : isPDF ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-gray-800'} flex items-center justify-center flex-shrink-0">
                            ${isImage ? `
                                <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                            ` : isPDF ? `
                                <svg class="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
                            ` : `
                                <svg class="w-6 h-6 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
                            `}
                        </div>
                        <div class="flex-1 min-w-0">
                            <h4 class="font-semibold text-gray-900 dark:text-white truncate">${doc.nome_arquivo}</h4>
                            <p class="text-sm text-gray-500 dark:text-gray-400">${typeLabels[doc.tipo_documento] || doc.tipo_documento}</p>
                        </div>
                    </div>
                    <span class="badge badge-success">${window.I18n.t('cofre.encrypted')}</span>
                </div>

                <div class="space-y-2 text-sm">
                    <p class="text-gray-500 dark:text-gray-400">${formatFileSize(doc.tamanho_bytes)}</p>
                    ${doc.data_validade ? `<p class="${expiryClass}">Validade: ${formatDate(doc.data_validade)}</p>` : ''}
                    ${doc.tags?.length ? `<div class="flex flex-wrap gap-1">${doc.tags.map(t => `<span class="badge badge-gray">${t}</span>`).join('')}</div>` : ''}
                </div>

                <div class="flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <button class="btn-primary btn-sm flex-1" data-action="download-doc" data-id="${doc.id}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                        ${window.I18n.t('cofre.download')}
                    </button>
                    <button class="btn-ghost btn-sm" data-action="delete-doc" data-id="${doc.id}" aria-label="Excluir">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                </div>
            </article>
        `;
    }

    function bindEvents() {
        // Unlock form
        document.getElementById('unlock-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const password = e.target.password.value;
            await unlockCofre(password);
        });

        // Lock cofre
        document.querySelectorAll('[data-action="lock-cofre"]').forEach(btn => {
            btn.addEventListener('click', lockCofre);
        });

        // Add document
        document.querySelectorAll('[data-action="add-document"]').forEach(btn => {
            btn.addEventListener('click', () => openAddDocumentModal());
        });

        // Download document
        document.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action="download-doc"]');
            if (btn) await downloadDocument(btn.dataset.id);
        });

        // Delete document
        document.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action="delete-doc"]');
            if (btn && confirm(window.I18n.t('modal.confirmDelete'))) {
                try {
                    await window.Api.cofre.delete(btn.dataset.id);
                    window.Toast.success(window.I18n.t('toast.deleted'));
                    loadDocuments();
                } catch (error) {
                    window.Toast.error(error.message);
                }
            }
        });
    }

    async function unlockCofre(password) {
        try {
            // Test the password by trying to decrypt one document
            // In a real app, we'd have a key verification mechanism
            masterKey = password;
            isUnlocked = true;
            window.Toast.success('Cofre desbloqueado');
            updateUI();
            loadDocuments();
        } catch (error) {
            window.Toast.error('Senha incorreta');
        }
    }

    function lockCofre() {
        masterKey = null;
        isUnlocked = false;
        documents = [];
        updateUI();
        window.Toast.info('Cofre bloqueado');
    }

    function openAddDocumentModal() {
        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${window.I18n.t('cofre.addDocument')}</h3>
            </div>
            <form id="document-form" class="modal-body space-y-4">
                <div>
                    <label class="label">${window.I18n.t('cofre.type')}</label>
                    <select name="tipo_documento" class="input select" required>
                        <option value="">Selecione</option>
                        ${Object.entries(typeLabels).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
                    </select>
                </div>

                <div>
                    <label class="label">Arquivo</label>
                    <input type="file" name="arquivo" id="doc-file" class="input" accept="${acceptedTypes}" required>
                    <p class="helper-text">Imagens (JPG, PNG) ou PDF. Máx. 10MB</p>
                </div>

                <div>
                    <label class="label">${window.I18n.t('cofre.tags')}</label>
                    <input type="text" name="tags" class="input" placeholder="ex: identidade, urgente, medico">
                    <p class="helper-text">Separe por vírgula</p>
                </div>

                <div>
                    <label class="label">${window.I18n.t('cofre.notes')}</label>
                    <textarea name="observacoes" class="input" rows="3" placeholder="${window.I18n.t('cofre.notes')}"></textarea>
                </div>

                <div>
                    <label class="label">${window.I18n.t('cofre.expiryDate')}</label>
                    <input type="date" name="data_validade" class="input">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="document-form" class="btn-primary">${window.I18n.t('common.save')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'document-modal', size: 'lg' });

        // File validation
        const fileInput = document.getElementById('doc-file');
        fileInput?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file && file.size > 10 * 1024 * 1024) {
                window.Toast.error('Arquivo muito grande (máx. 10MB)');
                e.target.value = '';
            }
        });

        document.getElementById('document-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);
            const file = formData.get('arquivo');

            if (!file || file.size === 0) {
                window.Toast.error('Selecione um arquivo');
                return;
            }

            try {
                // Show loading
                const submitBtn = form.querySelector('button[type="submit"]');
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<svg class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> Criptografando...';

                // Encrypt client-side
                const { data, hash } = await encryptFile(file, masterKey);
                const base64 = arrayBufferToBase64(data);

                // Upload
                const uploadData = new FormData();
                uploadData.append('tipo_documento', formData.get('tipo_documento'));
                uploadData.append('nome_arquivo', file.name);
                uploadData.append('mime_type', file.type);
                uploadData.append('tamanho_bytes', file.size);
                uploadData.append('conteudo_base64', base64);
                uploadData.append('hash_integridade', hash);
                uploadData.append('tags', formData.get('tags')?.split(',').map(t => t.trim()).filter(Boolean) || []);
                uploadData.append('observacoes', formData.get('observacoes') || '');
                uploadData.append('data_validade', formData.get('data_validade') || null);

                await window.Api.cofre.create(uploadData);

                window.Toast.success(window.I18n.t('toast.saved'));
                window.App.closeModal('document-modal');
                loadDocuments();
            } catch (error) {
                console.error('Upload error:', error);
                window.Toast.error(error.message || 'Erro ao salvar documento');
            }
        });
    }

    async function downloadDocument(id) {
        const doc = documents.find(d => d.id == id);
        if (!doc) return;

        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title" id="modal-title">${window.I18n.t('cofre.decrypt')}</h3>
            </div>
            <form id="decrypt-form" class="modal-body space-y-4">
                <p class="text-gray-500 dark:text-gray-400">Digite a senha mestra para descriptografar <strong>${doc.nome_arquivo}</strong></p>
                <div>
                    <label class="label">Senha mestra</label>
                    <input type="password" name="password" class="input" required autocomplete="current-password">
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-close-modal>${window.I18n.t('common.cancel')}</button>
                <button type="submit" form="decrypt-form" class="btn-primary">${window.I18n.t('cofre.download')}</button>
            </div>
        `;

        window.App.openModal(modalContent, { id: 'decrypt-modal' });

        document.getElementById('decrypt-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const password = e.target.password.value;

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                submitBtn.disabled = true;
                submitBtn.textContent = 'Descriptografando...';

                // Download encrypted file
                const res = await window.Api.cofre.download(id, password);
                const encryptedBase64 = res.conteudo_base64;
                const encryptedData = base64ToArrayBuffer(encryptedBase64);

                // Decrypt
                const decrypted = await decryptFile(new Uint8Array(encryptedData), password);

                // Trigger download
                const blob = new Blob([decrypted], { type: doc.mime_type });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = doc.nome_arquivo;
                a.click();
                URL.revokeObjectURL(url);

                window.Toast.success('Download iniciado');
                window.App.closeModal('decrypt-modal');
            } catch (error) {
                window.Toast.error('Senha incorreta ou arquivo corrompido');
            }
        });
    }

    function destroy() {
        lockCofre();
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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