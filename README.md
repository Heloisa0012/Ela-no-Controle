# 🛡️ Ela no Controle - Autonomia Digital para Mulheres em Vulnerabilidade

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PHP 8.1+](https://img.shields.io/badge/PHP-8.1+-777BB4?logo=php&logoColor=white)](https://php.net)
[![MySQL 8.0+](https://img.shields.io/badge/MySQL-8.0+-4479A1?logo=mysql&logoColor=white)](https://mysql.com)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![React Native 0.73](https://img.shields.io/badge/React_Native-0.73-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![Security First](https://img.shields.io/badge/Security-First-red?logo=shield&logoColor=white)](#-segurança-extrema)
[![WCAG 2.1 AA](https://img.shields.io/badge/WCAG-2.1_AA-blue?logo=accessibility&logoColor=white)](#-acessibilidade-wcag-21-aa)

> **Projeto Governamental** | **Faculdade [NOME]** | **Curso [CURSO]** | **2024.2**
> 
> *Desenvolvido por: Maria Heloísa e [Nome 2]*

---

## 📋 Sumário

- [Visão Geral](#-visão-geral)
- [Stack Tecnológica](#-stack-tecnológica)
- [Arquitetura do Sistema](#-arquitetura-do-sistema)
- [Banco de Dados](#-banco-de-dados)
- [API RESTful](#-api-restful)
- [Segurança Extrema](#-segurança-extrema)
- [Acessibilidade (WCAG 2.1 AA)](#-acessibilidade-wcag-21-aa)
- [PWA & Mobile](#-pwa--mobile)
- [Guia de Instalação Local (XAMPP)](#-guia-de-instalação-local-xampp)
- [Deploy Gratuito em Produção](#-deploy-gratuito-em-produção)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Scripts Úteis](#-scripts-úteis)
- [Licença](#-licença)

---

## 🎯 Visão Geral

**Ela no Controle** é um ecossistema digital (Web PWA + Mobile React Native + API PHP) projetado para **garantir autonomia financeira, corporal e documental** a mulheres em situação de vulnerabilidade social, com foco em **segurança extrema contra coação**.

### Problema Real
- 60% das vítimas de violência doméstica têm o celular monitorado/controlado pelo agressor
- Falta de ferramentas que protejam a **privacidade sob coação física**
- Dificuldade de acesso a direitos (finanças, saúde, documentos, rede de apoio) em um só lugar

### Solução
Um **colete à prova de balas digital** com:
1. **Modo Manequim (Plausible Deniability)** - PIN de pânico carrega app falso funcional (Clima/Calculadora/Notas)
2. **Cofre Criptografado** - Documentos em AES-256-GCM client-side (servidor nunca vê arquivo plano)
3. **Auto-Logout + Botão de Fuga** - 2 min inatividade → limpa sessão → redireciona para Google
4. **PWA Offline-First** + **Mobile Nativo** com camuflagem de ícone na loja

---

## 🛠 Stack Tecnológica

| Camada | Tecnologia | Versão | Justificativa |
|--------|------------|--------|---------------|
| **Backend** | PHP | 8.1+ | Nativo, barato, hospedagem universal, PDO nativo |
| **Banco** | MySQL | 8.0+ | JSON nativo, CTEs, Window Functions, GIS para geo |
| **Frontend Web** | HTML5 + Tailwind CSS + JS Vanilla | ES2022 | Zero build, performance, PWA nativo, 0 dependências |
| **Mobile** | React Native | 0.73 | Code sharing com API, biometria nativa, camuflagem real |
| **Cache/Offline** | Service Worker + IndexedDB | - | Cache First/Network First strategies |
| **Criptografia** | Web Crypto API / OpenSSL | AES-256-GCM | Authenticated Encryption, hardware accelerated |
| **Auth** | JWT-like + BCRYPT | Cost 12 | Stateless, revogável, resistente a rainbow tables |
| **Deploy** | Vercel + Aiven + InfinityFree | Free Tier | Custo zero, HTTPS automático, CI/CD nativo |

---

## 🏗 Arquitetura do Sistema

```mermaid
graph TB
    subgraph "Client Layer"
        PWA[PWA Web App<br/>HTML/JS/Tailwind]
        RN[React Native App<br/>iOS/Android]
    end
    
    subgraph "API Layer"
        GW[API Gateway<br/>Router PHP]
        AUTH[Auth Module<br/>Login/Coercion/Refresh]
        FIN[Finances Module<br/>Caixa Transição]
        HLTH[Health Module<br/>Ciclo/SUS/Meds]
        DOC[Documents Module<br/>Cofre AES-256]
        NET[Support Network<br/>Geo + Filtros]
        GOAL[Goals Module<br/>Gamificação]
    end
    
    subgraph "Data Layer"
        DB[(MySQL 8.0<br/>11 Tabelas)]
        REDIS[(Rate Limit<br/>File-based)]
        FILES[Base64 Encrypted<br/>No Blob Storage]
    end
    
    PWA --> GW
    RN --> GW
    GW --> AUTH
    GW --> FIN
    GW --> HLTH
    GW --> DOC
    GW --> NET
    GW --> GOAL
    AUTH --> DB
    FIN --> DB
    HLTH --> DB
    DOC --> DB
    NET --> DB
    GOAL --> DB
    AUTH --> REDIS

## 🗄 Banco de Dados

Importe sempre com o charset explícito. Sem `--default-character-set=utf8mb4`, o cliente MySQL lê o arquivo na página de código do console (CP850 no Windows) e grava acentos corrompidos (`ç` vira `├º`):

```bash
mysql -u root --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS ela_no_controle CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -u root --default-character-set=utf8mb4 ela_no_controle < database.sql
```

Não use `Get-Content database.sql | mysql` no PowerShell: o pipe recodifica o texto antes de chegar ao MySQL.
