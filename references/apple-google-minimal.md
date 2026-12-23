# Apple × Google Minimalist & Liquid Glass Specification (`apple-minimal`)

Distilled reference combining **Apple.com (`apple/DESIGN.md`)**, **Apple HIG Liquid Glass**, and **Google `gemini-frontend-design`** restraint laws. Load this reference whenever building flagship product pages, AI/developer launches, or minimalist brand sites (`--style apple-minimal`).

---

## 1. Radical Subtraction Laws (Anti-Clutter Guardrails)

Remove every element that competes with the primary subject before adding any decoration:

1. **No `01 / 02` Eyebrow Prefixes or Kicker Chips**: Start sections with a crisp centered display `<h2>` and a single calm lead sentence. Never stack eyebrow labels, status badges, or pill tags above headings.
2. **No Hero Split Cards or Bottom Telemetry Strips**: Use a monumental centered Hero on pure `#000000` (headline + concise lead + single Liquid Glass Tinted Pill + single text link + one clean focal visual) that fits cleanly above the `1440×900` fold.
3. **No Nested Bordered Cards**: Separate sections by **full-bleed surface alternation** (`#000000` ↔ `#ffffff` ↔ `#f5f5f7`), not heavy strokes or drop shadows. Use borderless `#f5f5f7` stage containers on `#ffffff` (and `1px` hairlines `#d2d2d7` / `rgba(255,255,255,0.16)` for open metric columns).
4. **No Production Chrome Bloat**: Never inject floating Docks, top palette/font switcher toolbars, or rainbow glow blobs on flagship product launches. Reserve `backdrop-filter` frosted glass strictly for:
   - the ultra-slim `52px` scroll-synced sticky header (`.site-header.is-scrolled`), and
   - interactive **Apple Liquid Glass** controls (`.lg-track` / `.lg-thumb`).
5. **Single Accent Discipline**: Use one action accent (`#0071e3` on light, `#2997ff` on dark) for primary CTAs and links. Keep 90%+ of pixels pure monochrome (`#000000`, `#161617`, `#ffffff`, `#f5f5f7`, `#1d1d1f`, `#6e6e73`, `#a1a1a6`).
6. **Typographic Restraint**: One sans family (`apple-neo` / system SF Pro + PingFang SC) with `font-variant-numeric: tabular-nums`; monospace strictly inside code blocks and CLI identifiers. Only 3 body sizes below the hero: Display `h2` (`clamp(32px, 4.4vw, 48px)`), Body (`17px`), and Caption (`14px`).

---

## 2. Apple Liquid Glass Sliding Switch (`lg-segmented-switch`)

Use zero-dependency optical sliding segmented controls on every interactive switcher (modes, tiers, tabs, billing toggles, code language selectors):

### Anatomy & Optical Physics
- **Track (`.lg-track`)**: Recessed translucent pill (`border-radius: 980px`, `padding: var(--s-1)`), light frosted tint on light chapters and smoked obsidian glass on `#000000` chapters. Tracks pointer position (`--lg-mx`, `--lg-my`, `--lg-hover`) for a subtle radial specular glaze.
- **Sliding Lens Thumb (`.lg-thumb`)**: Positioned behind buttons (`pointer-events: none`), animated with spring-overshoot curves:
  - `transform 0.42s cubic-bezier(0.32, 1.22, 0.42, 1)`
  - `width 0.38s cubic-bezier(0.32, 1.22, 0.42, 1)`
  - `::before` curved upper specular meniscus highlight (cool white-to-icy-blue tint).
  - Brief `.is-morphing` (`320ms`) luminous sheen during transition.
- **Transform-Safe Zero-Drift Measurement**: Always position `.lg-thumb` from `active.offsetLeft`, `active.offsetTop`, `active.offsetWidth`, `active.offsetHeight` inside `position: relative` `.lg-track` — immune to parent scroll-reveal transforms and supports 2D X+Y glides (e.g., 2×2 mobile grids at `390px`).
- **Auto-Resync & Accessibility**: Re-sync instantaneously (`is-instant`) via `ResizeObserver`, `window.resize`, and `document.fonts.ready`. Always maintain `>= 44px` (`48dp` on M3) button hit targets and disable motion under `@media (prefers-reduced-motion: reduce)`.

---

## 3. Pre-Ship Verification Checklist

1. **Static Design-System Audit**: `node scripts/ds.mjs audit <system> <file.html>` must report **0 off-scale literals**, **0 media mismatches**, and **0 hit-target warnings**.
2. **Desktop `1440×900` Fold**: Opening Hero fits above `900px` with balanced dark void below the focal artwork; sticky header flips seamlessly between dark (`.is-scrolled`) and light (`.is-on-light.is-scrolled`) chapters.
3. **Mobile `390×844` Zero Overflow**: `0px` horizontal overflow (`scrollWidth <= innerWidth`), single-line code bar (`CLI / Python / JS` + `复制`), and 4-tab controls fit comfortably or wrap cleanly to a 2×2 Liquid Glass tile.
