# Surevia — Design System MASTER

> **Source of Truth** pour toutes les décisions UI.
> Les overrides par page vivent dans `design-system/pages/*.md`.
> Stack : **Next.js 14 App Router + TypeScript + Tailwind CSS 3.4**
> Généré + enrichi : 2026-04-17 | Skill : ui-ux-pro-max

---

## 1. Identité produit

| Attribut | Valeur |
|---|---|
| **Type** | SaaS IA anti-arnaque — Cybersécurité / Protection familiale |
| **Pattern** | Trust & Authority + Conversion |
| **Style** | Dark Glassmorphism — Minimalisme sécuritaire |
| **Audience** | Familles francophones, 30–70 ans, privacy-conscious |
| **Ton** | Protecteur · Rassurant · Moderne · Digne de confiance |
| **Langue** | Français (tout le copy UI) |
| **Valeurs clés** | Vie privée · Rapidité · Famille · RGPD · IA |

---

## 2. Système de couleurs — Dark Theme

> Surevia est **exclusivement dark**. Ne pas utiliser de fond blanc sauf exception auth.

### Fond de page

```css
/* Gradient de page (toujours appliqué au root) */
background: linear-gradient(to bottom, #0f172a, #172554, #0f172a);
/* Tailwind : bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900 */

/* Dashboard (pas de gradient — conserve énergie pour l'app) */
background: #0f172a; /* bg-slate-900 */
```

### Palette primaire — Bleu Confiance

| Token | Hex | Tailwind | Usage |
|---|---|---|---|
| `primary-300` | `#93c5fd` | `blue-300` | Texte d'accentuation léger |
| `primary-400` | `#60a5fa` | `blue-400` | Hover glow, icônes info |
| `primary-500` | `#3b82f6` | `blue-500` | Logo, icônes actives |
| `primary-600` | `#2563eb` | `blue-600` | **CTA primaire** (boutons) |
| `primary-700` | `#1d4ed8` | `blue-700` | Hover CTA |
| `primary-950` | `#172554` | `blue-950` | Gradient mid-point fond |

### Surfaces & Bordures

```css
--card-bg:          rgba(255,255,255,0.05)  /* bg-white/5 */
--card-bg-hover:    rgba(255,255,255,0.08)  /* bg-white/8 */
--border:           rgba(255,255,255,0.10)  /* border-white/10 */
--border-subtle:    rgba(255,255,255,0.05)  /* border-white/5 */
--border-strong:    rgba(255,255,255,0.20)  /* border-white/20 */
```

### Couleurs sémantiques (Verdicts)

```css
/* ARNAQUE — Danger */
--danger-bg:     rgba(239,68,68,0.10)    /* red-500/10 */
--danger-border: rgba(239,68,68,0.20)    /* red-500/20 */
--danger-text:   #fca5a5                 /* red-300 */
--danger-icon:   #f87171                 /* red-400 */
--danger-solid:  #ef4444                 /* red-500 */
--danger-bar:    linear-gradient(to right, #dc2626, #f87171)

/* SUSPECT — Warning */
--warning-bg:     rgba(245,158,11,0.10)
--warning-border: rgba(245,158,11,0.20)
--warning-text:   #fcd34d               /* amber-300 */
--warning-solid:  #f59e0b               /* amber-500 */
--warning-bar:    linear-gradient(to right, #d97706, #fbbf24)

/* LÉGITIME — Success */
--success-bg:     rgba(34,197,94,0.10)
--success-border: rgba(34,197,94,0.20)
--success-text:   #86efac              /* green-300 */
--success-icon:   #4ade80              /* green-400 */
--success-solid:  #22c55e             /* green-500 */
--success-bar:    linear-gradient(to right, #16a34a, #4ade80)

/* INFO — Conseil */
--info-bg:     rgba(59,130,246,0.10)
--info-border: rgba(59,130,246,0.20)
--info-text:   #93c5fd               /* blue-300 */
```

### Hiérarchie textuelle

```css
--text-primary:   #ffffff   /* Titres, données importantes */
--text-secondary: #cbd5e1   /* slate-300 — Corps de texte */
--text-tertiary:  #94a3b8   /* slate-400 — Labels, captions */
--text-muted:     #64748b   /* slate-500 — Placeholders, disabled */
```

### Recettes de gradients

```css
/* Gradient texte héro */
background: linear-gradient(to right, #60a5fa, #93c5fd, #a5b4fc);
-webkit-background-clip: text; -webkit-text-fill-color: transparent;
/* Tailwind : bg-gradient-to-r from-blue-400 via-blue-300 to-indigo-400 bg-clip-text text-transparent */

/* Glow ambient héro */
background: radial-gradient(ellipse at 50% 0%, rgba(59,130,246,0.15) 0%, transparent 70%);

/* CTA bouton primaire */
background: #2563eb; /* hover: #3b82f6 */
box-shadow: 0 10px 25px rgba(37,99,235,0.30);

/* Pricing card highlight */
background: #2563eb;
border: 2px solid #60a5fa;
box-shadow: 0 0 40px rgba(59,130,246,0.30), 0 25px 50px rgba(0,0,0,0.50);
```

---

## 3. Typographie

### Police

```css
font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
```

> **Pourquoi Plus Jakarta Sans** : Recommandée par le skill pour SaaS B2B enterprise. Plus premium et lisible qu'Inter sur les titres bold. Idéale pour les dashboards et landing pages de confiance.

```css
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap');
```

### Échelle typographique

| Token | Tailwind | Taille | Poids | Interligne | Usage |
|---|---|---|---|---|---|
| `display` | `text-5xl lg:text-6xl` | 48–60px | `font-extrabold` 800 | 1.1 | Héro titre |
| `h1` | `text-4xl sm:text-5xl` | 36–48px | `font-bold` 700 | 1.2 | Titres de page |
| `h2` | `text-3xl` | 30px | `font-bold` 700 | 1.25 | Sections |
| `h3` | `text-xl` | 20px | `font-bold` 700 | 1.3 | Cards/sous-sections |
| `h4` | `text-lg` | 18px | `font-semibold` 600 | 1.4 | Labels importants |
| `body-lg` | `text-lg` | 18px | `font-normal` 400 | 1.6 | Lead text, sous-titre héro |
| `body` | `text-base` | 16px | `font-normal` 400 | 1.6 | Corps standard |
| `body-sm` | `text-sm` | 14px | `font-medium` 500 | 1.5 | Nav links, secondaire |
| `caption` | `text-xs` | 12px | `font-medium` 500 | 1.4 | Badges, méta, légal |

**Règles** :
- Minimum **16px** sur mobile (évite l'auto-zoom iOS)
- Jamais `text-xs` pour du body copy
- Poids max : `font-extrabold` (800)

---

## 4. Espacement

Base : **4px**. Tous les espacements sont multiples de 4.

| Token | Valeur | Tailwind | Usage |
|---|---|---|---|
| `xs` | 4px | `p-1` | Icon padding, badges serrés |
| `sm` | 8px | `p-2` | Gaps inline, chips |
| `md` | 12px | `p-3` | Bouton vertical padding |
| `lg` | 16px | `p-4` | Card inner, list items |
| `xl` | 24px | `p-6` | Card padding standard |
| `2xl` | 32px | `p-8` | Large card padding |
| `3xl` | 48px | `py-12` | Section inner |
| `4xl` | 64px | `py-16` | Section gaps |
| `5xl` | 80px | `py-20` | Hero padding |

---

## 5. Border Radius

| Token | Valeur | Tailwind | Usage |
|---|---|---|---|
| `sm` | 8px | `rounded-lg` | Icon containers, éléments petits |
| `md` | 12px | `rounded-xl` | Boutons, inputs |
| `lg` | 16px | `rounded-2xl` | Cards, modals |
| `xl` | 24px | `rounded-3xl` | Hero glass cards |
| `full` | 9999px | `rounded-full` | Badges, pills, avatars |

> Ne jamais mixer `rounded-xl` et `rounded-2xl` au même niveau hiérarchique.

---

## 6. Ombres & Élévation

```css
/* Niveau 1 — Cards */       box-shadow: 0 1px 3px rgba(0,0,0,0.3);
/* Niveau 2 — Flottants */   box-shadow: 0 4px 6px rgba(0,0,0,0.4);
/* Niveau 3 — Modals */      box-shadow: 0 25px 50px rgba(0,0,0,0.5);
/* CTA bouton */             box-shadow: 0 10px 25px rgba(37,99,235,0.30);
/* CTA hover */              box-shadow: 0 20px 40px rgba(37,99,235,0.40);
/* Pricing featured */       box-shadow: 0 0 40px rgba(59,130,246,0.15), 0 25px 50px rgba(0,0,0,0.5);
```

---

## 7. Animations (tailwind.config.ts)

```ts
animation: {
  'fade-in':    'fadeIn 0.5s ease-out forwards',
  'slide-up':   'slideUp 0.4s ease-out forwards',
  'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
  'glow':       'glow 2.5s ease-in-out infinite alternate',
  'float':      'float 4s ease-in-out infinite',
},
keyframes: {
  fadeIn:  { '0%': { opacity:'0', transform:'translateY(8px)' },  '100%': { opacity:'1', transform:'translateY(0)' } },
  slideUp: { '0%': { opacity:'0', transform:'translateY(20px)' }, '100%': { opacity:'1', transform:'translateY(0)' } },
  glow:    { '0%': { boxShadow:'0 0 20px rgba(59,130,246,0.15)' }, '100%': { boxShadow:'0 0 50px rgba(59,130,246,0.40)' } },
  float:   { '0%,100%': { transform:'translateY(0)' }, '50%': { transform:'translateY(-10px)' } },
},
```

| Règle | Valeur |
|---|---|
| Micro-interactions | 150–200ms `ease-out` |
| Révélation contenu | 300–500ms `ease-in-out` |
| Press bouton | `active:scale-[0.98]` |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` obligatoire |

---

## 8. Iconographie

- **Librairie** : Heroicons inline SVG — pas d'emoji, pas de dépendance npm
- **Style** : Outline 1.5px (défaut) / Solid (état actif)

| Contexte | Taille |
|---|---|
| Nav / inline | `w-4 h-4` |
| Bouton | `w-5 h-5` |
| Card feature | `w-7 h-7` dans container `w-14 h-14` |
| Verdict | `w-8 h-8` |

---

## 9. Composants clés

### Bouton primaire
```tsx
className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-6 rounded-xl
           shadow-lg shadow-blue-600/30 transition-all duration-200
           active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
```

### Card glass
```tsx
className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 hover:border-white/15 transition-all"
```

### Input dark
```tsx
className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white
           placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500
           focus:border-transparent transition-all"
```

### Stat card dashboard (avec accent)
```tsx
className="bg-white/5 border border-white/10 border-l-2 border-l-{color}-500 rounded-2xl p-4"
```

### Label de section
```tsx
className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20
           rounded-full px-4 py-1.5 text-blue-400 text-xs font-semibold uppercase tracking-widest"
```

---

## 10. Structure des pages

### Landing (`/`)
1. Navbar fixe
2. Héro (gradient title + badge animé + analyzer)
3. Problem Statement (stats arnaques, fond rouge/sombre)
4. Social Proof Stats (4 métriques avec icônes SVG)
5. How It Works (3 étapes numérotées + connecteur)
6. Testimonials (3 cartes étoiles + quote + avatar)
7. Pricing (3 plans, Famille highlighted)
8. CTA Final (gradient blue)
9. Footer

### Dashboard (`/dashboard`)
- Fond : `bg-slate-900` (pas de gradient)
- Stats 4 colonnes avec border-left colorées
- Tabs avec icônes SVG
- Modals sur fond `bg-black/60 backdrop-blur-sm`

### Auth (`/login`, `/signup`)
- Même gradient + orbs que landing
- Card `max-w-md bg-white/5 backdrop-blur-sm rounded-3xl`
- Trust badges (HTTPS, Données UE, RGPD) en bas

---

## 11. Orbs décoratifs

```tsx
<div className="fixed inset-0 pointer-events-none overflow-hidden">
  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-blue-500/10 rounded-full blur-[120px]" />
  <div className="absolute top-1/3 -left-40 w-80 h-80 bg-indigo-600/8 rounded-full blur-3xl" />
  <div className="absolute top-1/3 -right-40 w-80 h-80 bg-blue-700/8 rounded-full blur-3xl" />
</div>
```

---

## 12. Anti-patterns

| ❌ Interdit | ✅ Alternative |
|---|---|
| Emoji comme icônes | SVG Heroicons inline |
| Fond blanc sur pages app | Dark slate uniquement |
| `text-gray-*` | `text-slate-*` |
| Mixer radius au même niveau | Un seul radius par niveau |
| `font-black` (900) | Max `font-extrabold` (800) |
| Info par couleur seule | Icône + texte + couleur |
| Hover sans transition | `transition-all duration-200` |
| Bouton sans `cursor-pointer` | Règle CSS globale appliquée |
| Animation décorative infinie | Uniquement loaders/pulse |

---

## 13. Checklist pré-livraison

- [ ] Dark gradient fond appliqué
- [ ] Cards glass `bg-white/5 border border-white/10`
- [ ] Aucun emoji — SVG uniquement
- [ ] `cursor-pointer` sur tous les interactifs
- [ ] `active:scale-[0.98]` sur CTA
- [ ] Focus rings visibles `ring-2 ring-blue-500`
- [ ] Targets ≥ 44×44px
- [ ] Testé 375px / 768px / 1440px
- [ ] `prefers-reduced-motion` respecté
- [ ] Badges confiance visibles (HTTPS, RGPD)

---

*Généré via ui-ux-pro-max skill + analyse codebase Surevia · 2026-04-17*
*Page overrides : `design-system/pages/landing.md` · `dashboard.md` · `auth.md`*
