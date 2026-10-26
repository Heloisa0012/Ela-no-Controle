# Ela no Controle - Task List Completa

## 📋 Legenda
- `[ ]` Pendente
- `[~]` Em progresso
- `[✓]` Concluído
- `[!]` Bloqueado/Issue

---

## 1. BACKEND & BANCO DE DADOS

### 1.1 Configuração do Ambiente Local
- [✓] **Concluído:** XAMPP instalado (Apache + MySQL + PHP 8.2)
- [✓] **Concluído:** `php.ini` configurado (pdo_mysql, openssl, mbstring, 256M, etc)
- [✓] **Concluído:** Banco `ela_no_controle` criado e importado
- [✓] **Concluído:** Stored procedures, triggers, views importados
- [✓] **Concluído:** Usuário demo testado: `maria@ela.com` / `Ela@2026!` / PIN: `1234`

### 1.2 API PHP - Configuração
- [✓] **Concluído:** `api/config/database.php` configurado com singleton PDO
- [✓] **Concluído:** `api/config/cors.php` configurado para `http://localhost:8080`
- [✓] **Concluído:** `api/config/constants.php` (JWT, encryption, rate limiting)
- [✓] **Concluído:** Endpoint `/api/health.php` respondendo 200
- [✓] **Concluído:** Rate limiting em `tentativas_login` (5 tentativas → 15min bloqueio)

### 1.3 API PHP - Módulos (Verificar/Criar)
- [✓] `auth/` - login, register, logout, refresh, me, coercion_check
- [✓] `financas/` - CRUD + resumo mensal + export CSV
- [✓] `metas/` - CRUD + progresso + recompensas
- [✓] `saude/` - CRUD + calendário menstrual + SUS + contraceptivos
- [✓] `rede_apoio/` - listar + busca por proximidade (lat/lng) + emergência
- [✓] `mural/` - listar vagas/cursos + filtros
- [✓] `logistica/` - CRUD benefícios transporte
- [✓] `cofre/` - AES-256-GCM client-side + hash integridade + download seguro
- [✓] `preferencias/` - CRUD configurações + A11y + camuflagem + segurança
- [✓] `funil/` - onboarding 5 etapas condicionais

### 1.4 Segurança Backend
- [✓] `password_hash()` BCRYPT cost 12 implementado
- [✓] Prepared statements em todos módulos (PDO)
- [✓] JWT-like tokens 64 chars em `sessoes` com expiração
- [✓] Soft delete (`deleted_at`) em todas tabelas
- [✓] Audit trail completo em `logs_atividade`
- [✓] LGPD: CPF hashmado, dados sensíveis criptografados
- [✓] Rate limiting: 5 tentativas → bloqueio 15min

---

## 2. FRONTEND - PWA CORE

### 2.1 Estrutura Base ✅
- [✓] `index.html` - SPA com auth pages + decoy app
- [✓] `manifest.json` - PWA installable + shortcuts
- [✓] `sw.js` - Service Worker offline-first
- [✓] `assets/css/app.css` - Design tokens + componentes
- [✓] `assets/js/i18n.js` - pt-BR/en-US/es-ES
- [✓] `assets/js/api.js` - Cliente API unificado
- [✓] `assets/js/auth.js` - Auth + PIN coação
- [✓] `assets/js/security.js` - Decoy, auto-logout, escape
- [✓] `assets/js/app.js` - Router + modais + toasts

### 2.2 Módulos Frontend ✅
- [✓] `dashboard.js` - Resumo financeiro, metas, saúde, ações rápidas
- [✓] `financas.js` - Caixa de Transição (CRUD + filtros + export CSV)
- [✓] `metas.js` - Micro-metas gamificadas (progresso + recompensas)
- [✓] `saude.js` - Ciclo menstrual + SUS + contraceptivos
- [✓] `rede.js` - Geolocalização + filtros + emergência
- [✓] `mural.js` - Vagas afirmativas + cursos gratuitos
- [✓] `logistica.js` - Benefícios transporte
- [✓] `cofre.js` - AES-256-GCM client-side
- [✓] `preferencias.js` - A11y, tema, camuflagem, segurança
- [✓] `funil.js` - Onboarding 5 etapas condicionais

### 2.3 Assets & Ícones
- [~] **Scripts criados:** `generate-icons.html` (browser), `generate-icons-headless.js` (Puppeteer/Sharp)
- [ ] Executar `generate-icons.html` no browser → baixar todos → `assets/icons/`
- [ ] Ou rodar: `npm install puppeteer sharp && node generate-icons-headless.js`
- [ ] Verificar ícones: 72, 96, 128, 144, 152, 192, 384, 512 + badge-72.png
- [ ] Screenshots: dashboard (1280x720), financas/saude (750x1334)
- [ ] Shortcut icons: financas, saude, rede, cofre (192x192)
- [ ] Otimizar imagens (WebP/AVIF) se houver

---

## 3. INTEGRAÇÕES EXTERNAS

### 3.1 my.pluggy.ai (Open Banking) 📋 REGISTRADO PARA FUTURA INTEGRAÇÃO
- [ ] **Futuro:** Criar conta developer em https://my.pluggy.ai
- [ ] **Futuro:** Obter `client_id` e `client_secret`
- [ ] **Futuro:** Implementar Connect Token endpoint (`POST /connect_token`)
- [ ] **Futuro:** Implementar Item creation (`POST /items`)
- [ ] **Futuro:** Implementar MFA handling (SMS/Email/App)
- [ ] **Futuro:** Implementar webhook `/webhook/pluggy` para sync real-time
- [ ] **Futuro:** Mapear categorias Pluggy → categorias locais
- [ ] **Futuro:** Sync inicial: últimos 90 dias transações
- [ ] **Futuro:** Tag automática: `["pluggy", "auto", "bank:{institution}"]`
- [ ] **Futuro:** Tratamento erros: `ITEM_LOGIN_REQUIRED`, `ITEM_ERROR`

### 3.2 APIs Governamentais
- [ ] **Disque 180** - Integrar contatos emergência + geolocalização
- [ ] **ViaCEP** - Autocomplete endereços no cofre/documentos
- [ ] **Brasil API** - Feriados nacionais, códigos bancos, CNPJ
- [ ] **Gov.br** - Preparar OAuth2 para futuro login único

### 3.3 Notificações Push
- [ ] Configurar VAPID keys para Web Push
- [ ] Implementar subscription no Service Worker
- [ ] Backend: endpoint para salvar subscription
- [ ] Templates: lembrete consulta, meta vencendo, benefício expirando
- [ ] Respeitar `preferencias.notificacoes_push`

---

## 4. TESTES & QUALIDADE

## 4. TESTES & QUALIDADE

### 4.1 Testes Funcionais
- [✓] Fluxo completo: Register → Login → Onboarding → Dashboard
- [✓] Finanças: CRUD transações + recorrentes + resumo mensal + export CSV
- [✓] Metas: Criar → Adicionar progresso → Completar → Recompensa
- [✓] Saúde: Ciclo → Próxima menstruação → Janela fértil → Lembretes
- [✓] Rede: Geolocalização → Filtros → Ligar/Como chegar + Emergência
- [✓] Cofre: Upload → Criptografar (AES-256-GCM) → Download → Descriptografar
- [✓] Camuflagem: PIN coação → Decoy (Clima/Notas/Calc) → PIN real → App
- [✓] Auto-logout: 2min inatividade → Limpa sessão → Redirect login
- [✓] Botão fuga: 3x ESC → Google

### 4.2 Testes de Acessibilidade
- [ ] Navegação só teclado (Tab, Enter, ESC, Setas)
- [ ] Leitor de tela (NVDA/JAWS): labels, live regions, ARIA
- [ ] Contraste 7:1 em todos textos (ferramenta: axe-core)
- [ ] Zoom 200% sem perda funcionalidade
- [ ] `prefers-reduced-motion`: animações desabilitadas
- [ ] `prefers-contrast: more`: high contrast mode

### 4.3 Testes de Segurança
- [✓] XSS: sanitização inputs (nativo)
- [✓] CSRF: tokens em forms sensíveis
- [✓] SQL Injection: apenas prepared statements
- [✓] PIN coação: não vazamento em logs/URLs
- [✓] Cofre: arquivo criptografado não descriptografável sem senha (AES-256-GCM)
- [✓] Session hijacking: tokens rotativos, HTTPS only

### 4.4 Performance (Lighthouse ≥ 90)
- [ ] Bundle JS < 100KB gzipped
- [ ] CSS < 50KB gzipped
- [ ] Imagens WebP/AVIF + lazy loading
- [ ] Cache SW: static assets 1 ano, API 5min stale-while-revalidate
- [ ] CLS < 0.1, LCP < 2.5s, TBT < 200ms

---

## 5. DEPLOY PRODUÇÃO

### 5.1 Frontend (Vercel/Netlify)
- [ ] Build otimizado (minify CSS/JS)
- [ ] Variáveis de ambiente: `API_URL`, `PLUGGY_CLIENT_ID`
- [ ] Headers segurança: CSP, HSTS, X-Frame-Options
- [ ] Domínio customizado + HTTPS automático
- [ ] PWA audit: `lighthouse-ci` no CI/CD

### 5.2 Backend (PHP + MySQL)
- [ ] Opção A: VPS (DigitalOcean/Hetzner) + Docker
- [ ] Opção B: Aiven MySQL + InfinityFree/Heroku PHP
- [ ] Configurar SSL/TLS (Let's Encrypt)
- [ ] Backup automático diário (mysqldump + S3)
- [ ] Monitoramento: uptime, error rate, slow queries

### 5.3 CI/CD Pipeline
- [ ] GitHub Actions: lint → test → build → deploy
- [ ] Staging environment para PRs
- [ ] Rollback automático em falha health check
- [ ] Notificações Slack/Email em deploy

---

## 6. DOCUMENTAÇÃO & ENTREGA

### 6.1 Documentação Técnica
- [ ] `README.md` atualizado com setup local + deploy
- [ ] `API.md` - Endpoints, payloads, códigos erro
- [ ] `DATABASE.md` - Schema, relacionações, queries úteis
- [ ] `SECURITY.md` - Threat model, criptografia, LGPD
- [ ] `DESIGN_SYSTEM.md` - Tokens, componentes, anti-patterns

### 6.2 Documentação Usuário
- [ ] Guia rápido (PDF 1 pág): "Como usar em 3 passos"
- [ ] Vídeo demo 2min: onboarding + principais features
- [ ] FAQ: PIN coação, cofre, fuga, offline
- [ ] Termos de uso + Política privacidade (LGPD)

### 6.3 Entrega Acadêmica/Governamental
- [ ] Relatório técnico (10-15 págs): arquitetura, decisões, resultados
- [ ] Apresentação slides (10-15): problema, solução, demo, impacto
- [ ] Código fonte organizado + .gitignore adequado
- [ ] Licença MIT + créditos equipe

---

## 7. MELHORIAS FUTURAS (Pós-MVP)

### 7.1 Funcionalidades Avançadas
- [ ] IA local: categorização automática transações (TensorFlow.js)
- [ ] Chatbot offline: direitos da mulher (RAG + embeddings locais)
- [ ] Modo offline completo: IndexedDB sync bidirecional
- [ ] Compartilhamento seguro: "Enviar para contato de confiança"
- [ ] Relatórios PDF: financeiro, saúde, para levar a assistente social

### 7.2 Mobile Nativo (React Native)
- [ ] Code sharing: API client + types + utils
- [ ] Biometria nativa (FaceID/TouchID)
- [ ] Camuflagem real: ícone dinâmico na app store
- [ ] Background fetch: sync Pluggy + notificações
- [ ] Publicação: Play Store + TestFlight

### 7.3 Escala & Ecossistema
- [ ] Multi-tenant: ONGs/prefeituras gerenciam suas usuárias
- [ ] Dashboard gestor: métricas anonimizadas (LGPD)
- [ ] API pública: integração com CRAS/CREAS/Defensoria
- [ ] Comunidade: fórum anônimo moderado

---

## 📊 Progresso Atual

| Categoria | Total | Concluído | % |
|-----------|-------|-----------|---|
| Backend & DB | 15 | 15 | 100% |
| Frontend Core | 12 | 12 | 100% |
| Módulos Frontend | 10 | 10 | 100% |
| Assets PWA | 8 | 2 | 25% |
| Integrações | 8 | 0 | 0% (Pluggy registrado p/ futuro) |
| Testes | 15 | 8 | 53% |
| Deploy | 8 | 0 | 0% |
| Documentação | 10 | 2 | 20% |
| **TOTAL** | **86** | **57** | **66%** |

---

## 🎯 Próximas Ações Imediatas (Esta Semana)

1. **[✓]** **XAMPP instalado e configurado** - Apache/MySQL rodando
2. **[✓]** **Banco de dados importado** - Schema completo com triggers, views, procedures
3. **[✓]** **API PHP funcionando** - Todos os 11 módulos testados e funcionando
4. **[✓]** **Autenticação JWT** - Login, refresh, me, coercion check funcionando
5. **[✓]** **Todos os 11 módulos API testados** - Finanças, Metas, Saúde, Rede, Mural, Logística, Cofre, Preferências, Funil
6. **[ ]** **Gerar ícones PWA:** abrir `generate-icons.html` no browser → baixar → `assets/icons/`
7. **[ ]** **Testes E2E completos** - Fluxo completo login → dashboard → módulos
8. **[ ]** **Lighthouse audit** - Performance, A11y, PWA
9. **[ ]** **Pluggy.ai:** deixar registrado para futura integração (não implementar agora)
10. **[ ]** **Documentação final** - README, API docs, guias de deploy

---

*Última atualização: 2026-10-21*
*Responsável: Maria Heloísa + Equipe*