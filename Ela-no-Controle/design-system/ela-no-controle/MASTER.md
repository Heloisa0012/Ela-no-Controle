# Design System Master File — Ela no Controle

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Ela no Controle  
**Updated:** 2026-10-21  
**Category:** Government/Public Service — Women's Safety & Autonomy  
**Design Intent:** Accessible & Ethical + Minimalist Swiss Style — deliberate, trustworthy, safety-first  
**Reference Apps:** bSafe, Life360, gov.br, Disque 180 — real safety/government apps, not templates

---

## Global Rules

### Color Palette — Government/Public Service (deliberate choice, not default)

| Role | Hex | CSS Variable | Rationale |
|------|-----|--------------|-----------|
| Primary | `#0F172A` | `--color-primary` | Deep navy — authority, trust, night safety |
| On Primary | `#FFFFFF` | `--color-on-primary` | Accessible contrast |
| Primary Light | `#1E40AF` | `--color-primary-light` | Blue for interactive elements |
| Secondary | `#334155` | `--color-secondary` | Slate for secondary actions |
| On Secondary | `#FFFFFF` | `--color-on-secondary` | |
| Accent/CTA | `#0369A1` | `--color-accent` | Sky blue — action, help, emergency |
| On Accent | `#FFFFFF` | `--color-on-accent` | |
| Success | `#16A34A` | `--color-success` | Green — confirmed, safe, completed |
| Warning | `#F59E0B` | `--color-warning` | Amber — attention, pending |
| Destructive | `#DC2626` | `--color-destructive` | Red — danger, delete, emergency exit |
| Background | `#F8FAFC` | `--color-background` | Near-white — clean, clinical, trustworthy |
| Foreground | `#020617` | `--color-foreground` | Near-black — maximum readability |
| Card | `#FFFFFF` | `--color-card` | Pure white cards |
| Card Foreground | `#020617` | `--color-card-foreground` | |
| Muted | `#E8ECF1` | `--color-muted` | Subtle borders, dividers |
| Muted Foreground | `#475569` | `--color-muted-foreground` | Secondary text |
| Border | `#E2E8F0` | `--color-border` | Hairline borders |
| Ring | `#0369A1` | `--color-ring` | Focus rings — matches accent |

**Color Notes:** Navy primary + sky blue accent + service green success. No purple, no gradients on text. High contrast (7:1 target) for safety-critical UI.

### Typography — Corporate Trust (Lexend + Source Sans 3)

- **Heading Font:** **Lexend** — designed for readability, variable font, excellent accessibility
- **Body Font:** **Source Sans 3** — clean, legible, wide language support
- **Mood:** Trustworthy, readable, professional, accessible
- **Google Fonts:** [Lexend + Source Sans 3](https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&family=Source+Sans+3:wght@300;400;500;600;700&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&family=Source+Sans+3:wght@300;400;500;600;700&display=swap');
```

**Tailwind Config:**
```js
fontFamily: {
  heading: ['Lexend', 'sans-serif'],
  body: ['Source Sans 3', 'sans-serif'],
  sans: ['Source Sans 3', 'sans-serif'],
}
```

**Type Scale (clamp for fluid responsive):**

| Token | Value | Usage |
|-------|-------|-------|
| `--text-xs` | `clamp(0.75rem, 0.7rem + 0.25vw, 0.8125rem)` | Labels, captions |
| `--text-sm` | `clamp(0.8125rem, 0.75rem + 0.3125vw, 0.875rem)` | Helper text, badges |
| `--text-base` | `clamp(0.9375rem, 0.875rem + 0.3125vw, 1rem)` | Body copy |
| `--text-lg` | `clamp(1.0625rem, 1rem + 0.3125vw, 1.125rem)` | Emphasized body |
| `--text-xl` | `clamp(1.25rem, 1.125rem + 0.625vw, 1.5rem)` | Subheadings |
| `--text-2xl` | `clamp(1.5rem, 1.25rem + 1.25vw, 2rem)` | Section titles |
| `--text-3xl` | `clamp(2rem, 1.5rem + 2.5vw, 3rem)` | Page titles |
| `--text-4xl` | `clamp(2.5rem, 2rem + 2.5vw, 4rem)` | Hero headlines |

**Line heights:** `--leading-tight: 1.2`, `--leading-normal: 1.5`, `--leading-relaxed: 1.75`

### Spacing Scale — Standard Density (6/10)

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | `4px` / `0.25rem` | Tight gaps, icon inline |
| `--space-2` | `8px` / `0.5rem` | Icon gaps, button padding X |
| `--space-3` | `12px` / `0.75rem` | Small component gaps |
| `--space-4` | `16px` / `1rem` | **Base unit** — standard padding |
| `--space-5` | `20px` / `1.25rem` | Medium gaps |
| `--space-6` | `24px` / `1.5rem` | Section padding, card padding |
| `--space-8` | `32px` / `2rem` | Large gaps, section margins |
| `--space-10` | `40px` / `2.5rem` | Hero vertical rhythm |
| `--space-12` | `48px` / `3rem` | Page section spacing |

### Radius Scale — Intentional, Not Uniform

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-none` | `0` | Tables, full-bleed elements |
| `--radius-sm` | `4px` | Badges, tags, small chips |
| `--radius-md` | `8px` | **Default** — inputs, buttons, cards |
| `--radius-lg` | `12px` | Modals, larger containers |
| `--radius-xl` | `16px` | Featured cards, hero containers |
| `--radius-full` | `9999px` | **Only** for: avatar, pill CTA, progress bars |

**Rule:** Do not apply `rounded-2xl` or `rounded-full` everywhere. Use the scale above with intent.

### Shadow Depths — Subtle, Purposeful

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-xs` | `0 1px 2px rgba(15,23,42,0.03)` | Subtle card lift |
| `--shadow-sm` | `0 1px 3px rgba(15,23,42,0.05)` | Default cards, buttons |
| `--shadow-md` | `0 4px 8px rgba(15,23,42,0.08)` | Hover cards, dropdowns |
| `--shadow-lg` | `0 12px 24px rgba(15,23,42,0.12)` | Modals, sheets |
| `--shadow-xl` | `0 20px 40px rgba(15,23,42,0.15)` | Full-screen overlays |

**No neumorphism, no double shadows, no glow.** Clean, single-direction shadows.

---

## Component Specs

### Buttons

```css
/* Base button — all variants inherit */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  font-family: var(--font-body);
  font-size: var(--text-base);
  font-weight: 600;
  line-height: var(--leading-normal);
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease, transform 100ms ease;
  min-height: 48px;           /* 44x44 minimum touch target */
  min-width: 48px;
  white-space: nowrap;
  text-decoration: none;
}

.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn:active:not(:disabled) { transform: scale(0.98); }

/* Primary — main CTA, emergency actions */
.btn-primary {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
.btn-primary:hover:not(:disabled) { background: #0284C7; }
.btn-primary:focus-visible { box-shadow: 0 0 0 3px var(--color-ring); outline: none; }

/* Secondary — alternative actions */
.btn-secondary {
  background: var(--color-secondary);
  color: var(--color-on-secondary);
}
.btn-secondary:hover:not(:disabled) { background: #475569; }

/* Ghost — subtle, inline actions */
.btn-ghost {
  background: transparent;
  color: var(--color-primary);
}
.btn-ghost:hover:not(:disabled) { background: var(--color-primary-light); color: var(--color-on-primary); }

/* Danger — destructive, emergency exit */
.btn-danger {
  background: var(--color-destructive);
  color: var(--color-on-destructive);
}
.btn-danger:hover:not(:disabled) { background: #B91C1C; }

/* Outline — bordered, lower emphasis */
.btn-outline {
  background: transparent;
  border: 2px solid var(--color-primary);
  color: var(--color-primary);
}
.btn-outline:hover:not(:disabled) { background: var(--color-primary); color: var(--color-on-primary); }

/* Sizes */
.btn-sm { padding: var(--space-1) var(--space-3); font-size: var(--text-sm); min-height: 40px; }
.btn-lg { padding: var(--space-3) var(--space-6); font-size: var(--text-lg); min-height: 56px; }
.btn-block { width: 100%; }
.btn-icon { padding: var(--space-2); min-width: 48px; }
```

### Cards

```css
.card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  transition: box-shadow 200ms ease, border-color 200ms ease;
}

.card:hover {
  box-shadow: var(--shadow-sm);
  border-color: var(--color-primary-light);
}

.card-interactive {
  cursor: pointer;
}
.card-interactive:active { transform: scale(0.99); }

.card-header { padding: var(--space-4) var(--space-4) 0; }
.card-body { padding: var(--space-4); }
.card-footer { padding: var(--space-3) var(--space-4); border-top: 1px solid var(--color-border); }
```

### Inputs

```css
.input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  color: var(--color-foreground);
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: border-color 150ms ease, box-shadow 150ms ease;
  min-height: 48px;
}

.input::placeholder { color: var(--color-muted-foreground); opacity: 0.8; }

.input:hover { border-color: var(--color-muted-foreground); }

.input:focus {
  outline: none;
  border-color: var(--color-ring);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-ring) 20%, transparent);
}

.input:disabled { opacity: 0.5; cursor: not-allowed; background: var(--color-muted); }

.input-error { border-color: var(--color-destructive); }
.input-error:focus { box-shadow: 0 0 0 3px rgba(220,38,38,0.15); }
```

### Badges — Only Pill for Status, Not Everything

```css
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1;
  border-radius: var(--radius-sm);  /* NOT full — only status pills use full */
}

.badge-status { border-radius: var(--radius-full); }  /* Only for status pills */

.badge-primary { background: #EFF6FF; color: #1E40AF; }
.badge-success { background: #DCFCE7; color: #166534; }
.badge-warning { background: #FEF3C7; color: #92400E; }
.badge-danger { background: #FEE2E2; color: #991B1B; }
.badge-neutral { background: var(--color-muted); color: var(--color-muted-foreground); }

.dark .badge-primary { background: #1E3A5F; color: #BFDBFE; }
.dark .badge-success { background: #14532D; color: #BBF7D0; }
.dark .badge-warning { background: #78350F; color: #FDE68A; }
.dark .badge-danger { background: #7F1D1D; color: #FCA5A5; }
```

### Progress Bars

```css
.progress {
  height: 6px;
  background: var(--color-muted);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 400ms ease-out;
  background: var(--color-accent);
}

.progress-success .progress-bar { background: var(--color-success); }
.progress-warning .progress-bar { background: var(--color-warning); }
.progress-danger .progress-bar { background: var(--color-destructive); }
```

### Modals / Sheets

```css
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(2,6,23,0.5);
  backdrop-filter: blur(4px);
  z-index: 40;
  display: flex; align-items: center; justify-content: center;
  padding: var(--space-4);
  animation: fadeIn 150ms ease;
}

.modal-content {
  background: var(--color-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  max-width: 480px;
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  animation: slideUp 200ms ease;
}

.modal-header { padding: var(--space-4); border-bottom: 1px solid var(--color-border); display: flex; align-items: center; justify-content: space-between; }
.modal-title { font-size: var(--text-xl); font-weight: 600; font-family: var(--font-heading); }
.modal-close { padding: var(--space-2); border-radius: var(--radius-sm); color: var(--color-muted-foreground); background: none; border: none; cursor: pointer; }
.modal-close:hover { background: var(--color-muted); color: var(--color-foreground); }
.modal-body { padding: var(--space-4); }
.modal-footer { padding: var(--space-3) var(--space-4); border-top: 1px solid var(--color-border); display: flex; justify-content: flex-end; gap: var(--space-2); }
```

### Toasts

```css
.toast-container { position: fixed; bottom: var(--space-4); right: var(--space-4); z-index: 50; display: flex; flex-direction: column; gap: var(--space-2); max-width: 360px; }

.toast {
  display: flex; align-items: flex-start; gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  background: var(--color-card);
  border: 1px solid var(--color-border);
  animation: slideInRight 200ms ease;
  min-width: 280px;
}

.toast.hide { animation: slideOutRight 150ms ease forwards; }
.toast-icon { flex-shrink: 0; width: 20px; height: 20px; margin-top: 2px; }
.toast-content { flex: 1; min-width: 0; }
.toast-title { font-weight: 600; font-size: var(--text-sm); color: var(--color-foreground); }
.toast-message { font-size: var(--text-sm); color: var(--color-muted-foreground); margin-top: var(--space-1); }
.toast-close { flex-shrink: 0; padding: var(--space-1); color: var(--color-muted-foreground); background: none; border: none; cursor: pointer; border-radius: var(--radius-sm); }
.toast-close:hover { background: var(--color-muted); color: var(--color-foreground); }

.toast-success { border-left: 4px solid var(--color-success); }
.toast-error { border-left: 4px solid var(--color-destructive); }
.toast-warning { border-left: 4px solid var(--color-warning); }
.toast-info { border-left: 4px solid var(--color-accent); }
```

---

## Layout & Navigation Patterns

### Tab Bar (Bottom Navigation) — ≤5 Items, Clear Hierarchy

```css
.tab-bar {
  position: fixed; bottom: 0; left: 0; right: 0;
  background: var(--color-card);
  border-top: 1px solid var(--color-border);
  z-index: 30;
  padding-bottom: env(safe-area-inset-bottom);
  display: grid; grid-template-columns: repeat(5, 1fr);
}

.tab-item {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: var(--space-2) var(--space-1);
  font-size: 11px; font-weight: 500; font-family: var(--font-body);
  color: var(--color-muted-foreground);
  background: none; border: none; cursor: pointer;
  min-height: 56px; /* Safe touch target */
  transition: color 150ms ease;
}

.tab-item.active { color: var(--color-accent); }
.tab-item:focus-visible { outline: none; box-shadow: inset 0 -2px 0 var(--color-ring); }
```

### App Header — Sticky, Minimal

```css
.app-header {
  position: sticky; top: 0; z-index: 20;
  background: rgba(248,250,252,0.9);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--color-border);
  padding-top: env(safe-area-inset-top);
}

.dark .app-header { background: rgba(2,6,23,0.9); }
```

### Escape Button — Always Visible, Clear Purpose

```css
.escape-btn {
  position: fixed; bottom: 80px; right: var(--space-4); z-index: 40;
  width: 48px; height: 48px;
  border-radius: var(--radius-full);
  background: var(--color-destructive);
  color: var(--color-on-destructive);
  display: flex; align-items: center; justify-content: center;
  box-shadow: var(--shadow-lg);
  border: none; cursor: pointer;
  animation: pulseSoft 2s infinite;
  transition: transform 100ms ease, box-shadow 150ms ease;
}
.escape-btn:hover { box-shadow: var(--shadow-xl); }
.escape-btn:active { transform: scale(0.95); }
.escape-btn:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--color-ring), var(--shadow-lg); }
```

---

## Motion — Purposeful, Restrained

| Motion | Duration | Easing | Use For |
|--------|----------|--------|---------|
| `--motion-fast` | 100ms | `ease-out` | Button press, toggle |
| `--motion-normal` | 200ms | `ease-out` | Hover, focus, simple transitions |
| `--motion-slow` | 300ms | `ease-out` | Modal enter, sheet slide |
| `--motion-stagger` | 60ms/item | `ease-out` | List/item entrance |

**GSAP Stagger (only when meaningful):**
```js
// Use ONLY for list entrance on first load, not every scroll
gsap.from('.stagger-item', {
  opacity: 0, y: 12, duration: 0.3,
  stagger: { each: 0.06, from: 'start' },
  ease: 'power2.out'
});
ScrollTrigger.matchMedia({ '(prefers-reduced-motion: reduce)': () => { /* skip */ } });
```

**Rules:**
- Motion communicates state change or guides attention — never decoration
- Always honor `prefers-reduced-motion`
- No `animate-*` on every section
- No hover `scale(1.05)` on cards — use shadow/border change instead

---

## Icon System — Lucide (SVG, Consistent)

- **Library:** Lucide — clean, consistent stroke, tree-shakeable
- **Sizes:** 16, 20, 24, 28, 32px — match to context
- **Stroke width:** 2px (default), 1.5px for 16px
- **Usage:** `aria-hidden="true"` when decorative; accessible label when meaningful
- **No emojis as UI icons** — ever

**Key Icons for This App:**
- Shield → Safety, protection
- Home → Dashboard
- Wallet → Finances
- Heart-pulse → Health
- Users → Rede de apoio
- Target → Metas
- File-text → Cofre/Documentos
- Settings → Preferências
- Log-out → Escape/Sair
- Menu → More

---

## Accessibility — Non-Negotiable (WCAG 2.1 AA Enhanced)

- **Contrast:** 7:1 for text (enhanced), 4.5:1 minimum
- **Focus:** 3px solid `var(--color-ring)` on `:focus-visible`, never removed
- **Touch targets:** 44×44px minimum — all interactive elements
- **Text size:** 16px base minimum, user-scalable to 200%
- **Keyboard:** Full navigation, visible skip link, logical tab order
- **Screen reader:** Semantic HTML, ARIA labels on icon-only buttons, live regions for toasts
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables all non-essential animation
- **Language:** `lang="pt-BR"` on html, `lang` on i18n switches

---

## Anti-Patterns (Explicitly Forbidden)

| Pattern | Why | Fix |
|---------|-----|-----|
| ❌ Purple/violet/indigo as primary | AI default (Tailwind indigo) | Use navy + sky blue |
| ❌ Gradient text on headings | Strongest AI tell | Solid color only |
| ❌ `rounded-2xl` / `rounded-full` everywhere | Default radius | Use radius scale above |
| ❌ Emojis as icons (🚀 ✨ ⚡ 🔒) | Generated default | Lucide SVG |
| ❌ Inter/Geist/Roboto as only font | "No choice made" | Lexend + Source Sans 3 |
| ❌ Centered hero + 3 cards + CTA | Template skeleton | Asymmetric, content-first |
| ❌ Neon glow on dark mode | Unprompted default | Clean contrast only |
| ❌ Fade-in on every section | Motion overload | Stagger only on meaningful lists |
| ❌ Cream/beige + serif + sage | 2026 "tasteful default" | Deliberate navy/blue/green |
| ❌ `bg-gradient-to-*` on many surfaces | Gradient everywhere | Solid fills, one accent max |

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (Lucide SVG only)
- [ ] All icons from Lucide, consistent stroke weight
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover/focus states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 7:1 target (4.5:1 minimum)
- [ ] Dark mode: text contrast 7:1 target (4.5:1 minimum)
- [ ] Focus states visible (3px ring) for keyboard navigation
- [ ] `prefers-reduced-motion` respected — all non-essential motion disabled
- [ ] Responsive tested: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars (safe-area insets)
- [ ] No horizontal scroll on mobile
- [ ] Touch targets ≥ 44×44px
- [ ] Base font size ≥ 16px
- [ ] No gradient text on headings or body copy
- [ ] Radius scale applied intentionally (not everything `rounded-2xl`)
- [ ] Color palette matches Master (no purple, no unapproved colors)
- [ ] Typography uses Lexend (headings) + Source Sans 3 (body)

---

## Integration Notes

### my.pluggy.ai (Open Banking)
- Use Pluggy's official SDK for account aggregation
- Store encrypted `item_id` + `access_token` in user preferences
- Sync transactions → `financas_caixa_transicao` with `tags: ["pluggy", "auto"]`
- Categorize via Pluggy's categories + local mapping
- Webhook for real-time updates → background job

### Other Integrations
- **Disque 180 API** — emergency contacts, geolocation
- **ViaCEP** — address autocomplete for cofre documents
- **Brasil API** — holidays, bank codes, CNPJ validation
- **Gov.br** — future auth integration (LGPD compliant)

---

## Code Quality Targets

- **Zero hardcoded colors** — all via CSS variables
- **Zero hardcoded spacing** — all via `--space-*` tokens
- **Zero hardcoded radii** — all via `--radius-*` tokens
- **Zero `!important`** — except utilities (sr-only, skip-link)
- **Bundle size:** < 50KB gzipped CSS, < 100KB JS (vanilla, no frameworks)
- **Lighthouse:** Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90

---

## Logo / Brand Mark

**Concept:** an open dial ring with one accent dot in the gap: "in control", like a knob turned on. Deliberately abstract (no shield, lock or female symbol) so the home-screen icon doesn't announce what the app is.
**Geometry (24 grid):** ring r=7.5, stroke 2.5, round caps, 60° gap at 1 o'clock; dot r=1.6 at -60°.
**Colors:** tile navy `#0B1B33`, ring white, dot `#38BDF8`. Dark UI inverts the tile (white tile, navy ring, dot `#0369A1`).
**Sources:** `<symbol id="brand-mark">` in `index.html` (every in-app logo uses `<use href="#brand-mark">`), `assets/icons/icon-512.svg` (maskable master, mark at 56%), `assets/icons/favicon.svg` (rounded tile). PNGs in `assets/icons/` are rendered from the same geometry.
**Wordmark:** "Ela no Controle" in Lexend 600, tracking -0.01em.

---

## Pages Override Directory

When building a specific page, create `design-system/ela-no-controle/pages/[page].md` with page-specific rules that override this Master.

Example structure:
```
design-system/ela-no-controle/
├── MASTER.md           ← This file (global rules)
└── pages/
    ├── dashboard.md    ← Dashboard-specific overrides
    ├── financas.md     ← Finanças module rules
    ├── saude.md        ← Saúde module rules
    ├── rede.md         ← Rede de apoio rules
    ├── cofre.md        ← Cofre rules
    └── login.md        ← Auth flow rules
```

---

*This design system is a living document. Every deviation must be a deliberate choice with rationale documented in the page override.*