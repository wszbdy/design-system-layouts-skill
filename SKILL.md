---
name: design-system-layouts
description: >-
  Layout, spacing, grid & breakpoint specs (6 systems) + Apple × Google
  minimalism rules (apple/DESIGN.md × gemini-frontend-design) + 20 curated UI
  components (Apple Liquid Glass, React Bits, Aceternity UI, Motion Primitives)
  across 7 palettes, 6 bilingual fonts & 2 styles with deterministic token
  emission, auto-pairing composer, full website generator & CSS/TSX auditor
  (六大布局规范/苹果谷歌极简风/液态玻璃滑动切换器/20精选组件/全自动网站生成与审计).
---

# Design System Layouts, Minimalism & Liquid Glass (`specs.json` + `effects.json` + `scripts/ds.mjs`)

Single source of truth: [specs.json](./specs.json) (6 design systems) & [effects.json](./effects.json) (4 curated libraries, 20 components × 7 colorway palettes × 6 bilingual font pairings × 2 styles). Minimalism craft spec: [references/apple-google-minimal.md](./references/apple-google-minimal.md). Deterministic zero-dep engine (Node >= 18): [scripts/ds.mjs](./scripts/ds.mjs) + [scripts/composer.mjs](./scripts/composer.mjs). Never hand-transcribe token files or pile up noisy effects—use `ds.mjs`.

## 1. Layout System Matrix (Single-Read)

| ID | Base & Scale | Breakpoints / Grid | Core Rules |
| :--- | :--- | :--- | :--- |
| `hig` | `8pt/4pt`: 4..48 | `<672`(m16) `672+`(m20) `1024+`(m28) | Touch `44pt`/visionOS `60pt`; `env(safe-area-inset-*)`; readable max `680px`; `R_out=R_in+pad` |
| `m3` | `8dp/4dp`: 4..64; spacer `24dp` | `<600`(1p/Bar) `600`(Rail80) `840`(2p) `1200`(Drawer360) `1600`(3p) | Touch `48dp`; List-Detail `360`/`412dp`; Supporting 70/30; logical CSS props |
| `fluent` | `4px`+nudges: 0,2,4,**6**,8,**10**,12..32 | 12-col: 320/480/640/1024/1366/1920 | `--spacingHorizontal*`/`--spacingVertical*`; `M(12px)` pad; `SNudge(6)`/`MNudge(10)` |
| `carbon` | `8px` 13-step: 2..160 | 2x: `sm`320(4) `md`672(8) `lg`1056 `xlg`1312 `max`1584(16) | Inner `01–05`, Layout `05–13`; Gutter Wide `32` / Narrow `16` / Condensed `1` |
| `atlassian` | `8px`(`space.100`): 0..80 + neg `-2..-32` | `xxs`0 `xs`480 `sm`768 `md`1024 `lg`1440 `xl`1768 | Parent gap (`Stack`/`Inline`/`Box`); `--ds-space-*` & `--ds-space-negative-*` |
| `antd` | `8px`(`sizeUnit:4`): 4..32 | 24-col: `xs`<576 `sm`576 `md`768 `lg`992 `xl`1200 `xxl`1600 | Gutter `16+8n`(8/16/24/32); Nav `48+8n`; Sider `200+8n`; Space 8/16/24 |

**Default pick**: Flagship product/AI/minimal launch → `hig` + `--style apple-minimal`; admin/tables → `antd`; data consoles → `carbon`/`fluent`; team SaaS → `atlassian`; adaptive/mobile → `m3` (always match installed UI lib first).

## 2. Two Architectural Styles & Apple × Google Minimalism Guardrails

- **`apple-minimal`** (Default for `product-launch` & `--mood subtle`; see [references/apple-google-minimal.md](./references/apple-google-minimal.md)):
  - **Radical subtraction**: NO `01/02` eyebrow prefixes, NO hero KPI cards or telemetry strips, NO nested bordered cards, NO floating Dock or top palette/font switcher bars on production launches, NO multi-accent gradients.
  - **Surface grammar**: Full-bleed alternating `#000000` ↔ `#ffffff` ↔ `#f5f5f7` chapters as natural dividers; single accent (`#0071e3` / `#2997ff`); 1 sans family + mono for code only; 3 body sizes (`h2` display, `17px` body, `14px` caption) + `tabular-nums`.
  - **Restrained Liquid Glass**: Translucent frosted glass ONLY on the `52px` scroll-synced sticky header (adapts `.is-on-light` automatically) and interactive **Apple Liquid Glass sliding segmented controls** (`lg-segmented-switch` + `lg-tinted-pill`).
- **`studio-showcase`** (For interactive FX playgrounds, portfolios & creative demos): Full 5-slot motion showcase with live 7-palette × 6-font switching stage.

## 3. Curated Libraries (20 Components), 7 Palettes & 6 Bilingual Fonts (`effects.json`)

| Library ID | Source | Curated Components (20 Total Across 5 Slots) |
| :--- | :--- | :--- |
| `apple-liquid-glass` (2) | Apple HIG / Built-in | Liquid Glass Switch (`lg-segmented-switch`), Liquid Glass Pill (`lg-tinted-pill`) |
| `react-bits` (12) | `reactbits.dev` | Aurora, Silk, Liquid Chrome, Split Text, Blur Text, Shiny Text, Glass Surface, Spotlight Card, Gooey Nav, Dock, Magnet, Click Spark |
| `aceternity` (4) | `ui.aceternity.com` | Aurora Background, Liquid Glass, Card Spotlight, Moving Border |
| `motion-primitives` (2) | `motion-primitives.com` | Dock, Spotlight |

- **7 Colorway Palettes (`--palette`)**: `apple-keynote` (苹果极简蓝×纯黑白灰), `cyan-amber`, `emerald-teal`, `cobalt-ice`, `coral-gold`, `obsidian-chrome`, `rose-indigo`.
- **6 Bilingual Font Pairings (`--font`)**:
  - `apple-neo`: SF Pro / Plus Jakarta × PingFang SC + SF Mono (`product-launch`, `mobile-app`, `hig`/`m3`)
  - `tech-grotesk`: Space Grotesk × Noto Sans SC + JetBrains Mono (`ai-product`, `hig`/`m3`/`fluent`)
  - `editorial-serif`: Instrument Serif × Noto Serif SC + IBM Plex Mono (`editorial`, `hig`/`antd`/`atlassian`)
  - `ibm-precision`: IBM Plex Sans × IBM Plex Mono + `tabular-nums` (`console`, `carbon`/`antd`/`fluent`)
  - `fluent-humanist`: Segoe UI / Outfit × Source Han Sans + Fira Code (`saas`, `fluent`/`atlassian`/`antd`)
  - `cyber-mono`: JetBrains Mono Display × IBM Plex Sans (`portfolio`, `carbon`/`hig`/`fluent`)

**Choreography rules**: 1 effect per slot (`background`, `heroText`, `surfaceCard`, `navigation`, `ctaControl`), cap GPU cost (`subtle<=7`, `balanced<=9`, `expressive<=12`), block shader overload (`rb-liquid-chrome` conflicts with `ac-liquid-glass`/`ac-card-spotlight`), always honor `prefers-reduced-motion`.

## 4. CLI Workflow (`$DS = ~/.gemini/config/skills/design-system-layouts/scripts/ds.mjs`)

1. **Emit layout tokens**: `node $DS emit <id> --format css|tailwind|scss|ts|json --out <file>`
2. **Browse components, styles, palettes & fonts**: `node $DS effects [all|apple-liquid-glass|react-bits|aceternity|motion-primitives|styles|palettes|fonts]`
3. **Auto-pair recipe**: `node $DS compose <scenario> [--style auto|apple-minimal|studio-showcase] [--system auto|<id>] [--mood subtle|balanced|expressive] [--palette auto|<id>] [--font auto|<id>]`
4. **Generate audited website**:
   - Minimalist Apple × Google + Liquid Glass: `node $DS generate product-launch --style apple-minimal --system hig --palette apple-keynote --font apple-neo --brand "Brand" --out index.html --audit`
   - Full FX Showcase: `node $DS generate ai-product --style studio-showcase --palette cyan-amber --font tech-grotesk --out index.html --audit`
5. **Audit & safe snap**: `node $DS audit <id> <path...> [--fix] [--apply]`
6. **Live DOM check / Hook / Self-test**: `node $DS check-dom <url> <id>` | `node $DS init-hook <id>` | `node $DS self-test`
