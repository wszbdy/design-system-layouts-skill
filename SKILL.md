---
name: design-system-layouts
description: >-
  Layout, spacing, grid, breakpoint specs + token generator & CSS/TSX auditor
  for Apple HIG, Material Design 3, Fluent 2, Carbon, Atlassian, and Ant Design
  (页面布局/间距/栅格/样式审计).
---

# Design System Layouts (`specs.json` + `scripts/ds.mjs`)

Single source of truth: [specs.json](./specs.json). Deterministic engine (zero deps, Node): [scripts/ds.mjs](./scripts/ds.mjs). Never hand-transcribe token files or visually eyeball large CSS/TSX—use `ds.mjs`.

## System Matrix (Single-Read)

| ID | Base & Scale | Breakpoints / Grid | Core Rules |
| :--- | :--- | :--- | :--- |
| `hig` | `8pt/4pt`: 4,8,12,16,20,24,28,32,40,48 | `<672`(m16) `672+`(m20) `1024+`(m28) | Touch `44pt`/visionOS `60pt`; `env(safe-area-inset-*)`; readable max `680px`; `R_out=R_in+pad` |
| `m3` | `8dp/4dp`: 4..64; spacer `24dp` | `<600`(1p/Bar) `600`(Rail80) `840`(2p) `1200`(Drawer360) `1600`(3p) | Touch `48dp`; List-Detail fixed `360`/`412dp`; Supporting 70/30; logical CSS props |
| `fluent` | `4px`+nudges: 0,2,4,**6**,8,**10**,12,16,20,24,32 | 12-col: 320/480/640/1024/1366/1920 | `--spacingHorizontal*`/`--spacingVertical*`; `M(12px)` pad; `SNudge(6)`/`MNudge(10)` |
| `carbon` | `8px` 13-step: 2,4,8,12,16,24,32,40,48,64,80,96,160 | 2x: `sm`320(4/m0) `md`672(8/m16) `lg`1056 `xlg`1312 `max`1584(16/m24) | Inner `01–05`, Layout `05–13`; Gutter Wide `32` / Narrow `16` / Condensed `1` |
| `atlassian` | `8px`(`space.100`): 0,2,4,6,8,12,16,20,24,32,40,48,64,80 + neg `-2..-32` | `xxs`0 `xs`480 `sm`768 `md`1024 `lg`1440 `xl`1768 | Parent gap (`Stack`/`Inline`/`Box`); `--ds-space-*` & `--ds-space-negative-*` |
| `antd` | `8px`(`sizeUnit:4`): 4,8,12,16,20,24,32 | 24-col: `xs`<576 `sm`576 `md`768 `lg`992 `xl`1200 `xxl`1600 | Gutter `16+8n`(8/16/24/32); Nav `48+8n`(64/48); Sider `200+8n`; Space 8/16/24 |

**Default pick**: Admin/tables → `antd`; data consoles → `carbon`/`fluent`; team SaaS → `atlassian`; adaptive/mobile → `m3`; consumer/minimal → `hig` (always match installed UI lib first).

## CLI Workflow (`$DS = ~/.gemini/config/skills/design-system-layouts/scripts/ds.mjs`)

1. **Emit tokens** (0 transcription tokens): `node $DS emit <id> --format css|tailwind|scss|ts|json --out <file>`
2. **Audit CSS/SCSS/HTML/TSX** (exit 1 on violations): `node $DS audit <id> <path...>`
   - Safe bounded snap preview: add `--fix` (dry-run); pass `--fix --apply` only after review.
3. **Live DOM check** (optional, uses local `playwright-core`): `node $DS check-dom <url-or-html> <id>`
4. **Opt-in project hook** (workspace `.agents/hooks.json`, never global): `node $DS init-hook <id> --dir <ws>`
5. **Spec lookup / Self-test**: `node $DS spec <id>` | `node $DS self-test`
