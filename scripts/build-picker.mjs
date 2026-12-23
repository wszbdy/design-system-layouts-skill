#!/usr/bin/env node
/**
 * Build self-contained interactive Visual Component Triage & Picker Board (docs/picker.html)
 * from docs/catalog-all.json (615 real components across all 6 websites).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/catalog-all.json'), 'utf8'));
const TOKENS_CSS = fs.readFileSync(path.join(ROOT, 'docs/tokens.css'), 'utf8');

const HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>6 大组件库全量可视化筛选看板（${CATALOG.total} 个官方组件）</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23171614'/%3E%3Crect x='5' y='5' width='9' height='9' stroke='%23FDFCFA' stroke-width='2' fill='none'/%3E%3Crect x='18' y='5' width='9' height='9' fill='%23FDFCFA'/%3E%3Crect x='5' y='18' width='9' height='9' fill='%23C84326'/%3E%3Crect x='18' y='18' width='9' height='9' stroke='%23FDFCFA' stroke-width='2' fill='none'/%3E%3C/svg%3E" />
  <style>
${TOKENS_CSS}
:root {
  --bg: hsl(42, 24%, 94%);
  --surface: hsl(40, 38%, 99%);
  --surface-2: hsl(40, 18%, 89%);
  --surface-hover: hsl(40, 22%, 96%);
  --ink: hsl(36, 10%, 9%);
  --ink-2: hsl(36, 7%, 31%);
  --muted: hsl(36, 6%, 45%);
  --line: hsl(38, 14%, 83%);
  --line-strong: hsl(36, 12%, 72%);
  --keep: hsl(154, 62%, 30%);
  --keep-soft: hsla(154, 62%, 30%, 0.12);
  --drop: hsl(11, 70%, 46%);
  --drop-soft: hsla(11, 70%, 46%, 0.11);
  --star: hsl(35, 86%, 40%);
  --star-soft: hsla(35, 86%, 40%, 0.14);
  --font-sans: 'IBM Plex Sans', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0; padding: 0;
  font-family: var(--font-sans); font-size: 14px; line-height: 1.55;
  color: var(--ink); background: var(--bg); overflow-x: clip;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, p { margin: 0; }
button, input, select { font: inherit; color: inherit; }
a { color: inherit; text-decoration: none; }
.mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.wrap { width: 100%; max-width: 1320px; margin-inline: auto; padding-inline: var(--cds-spacing-05); }
@media (min-width: 672px) { .wrap { padding-inline: var(--cds-spacing-06); } }

/* Sticky Triage Bar */
.topbar {
  position: sticky; top: 0; z-index: 40;
  background: hsla(42, 24%, 94%, 0.92); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);
  padding-block: var(--cds-spacing-04);
}
.top-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--cds-spacing-04); }
.title-grp { display: flex; flex-direction: column; gap: var(--cds-spacing-01); min-width: 0; }
.page-h1 { font-size: clamp(18px, 2.2vw, 24px); font-weight: 700; letter-spacing: -0.025em; }
.page-sub { font-size: 12.5px; color: var(--ink-2); }
.stat-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cds-spacing-02); }
.stat-pill {
  display: inline-flex; align-items: center; gap: var(--cds-spacing-02);
  padding: var(--cds-spacing-02) var(--cds-spacing-04); border-radius: 6px;
  font-family: var(--font-mono); font-size: 12px; font-weight: 600;
  background: var(--surface); border: 1px solid var(--line);
}
.stat-pill.is-keep { background: var(--keep-soft); border-color: transparent; color: var(--keep); }
.stat-pill.is-drop { background: var(--drop-soft); border-color: transparent; color: var(--drop); }

.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--cds-spacing-02);
  min-height: 38px; padding: 0 var(--cds-spacing-04); border-radius: 6px;
  border: 1px solid var(--line-strong); background: var(--surface);
  font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap;
  transition: all 0.16s var(--ease);
}
@media (max-width: 671px) { .btn { min-height: 44px; } }
.btn:hover { border-color: var(--ink); transform: translateY(-1px); }
.btn-primary { background: var(--ink); color: var(--surface); border-color: var(--ink); }
.btn-primary:hover { background: hsl(36, 10%, 20%); }
.btn-keep-solid { background: var(--keep); color: #fff; border-color: var(--keep); }
.btn-keep-solid:hover { background: hsl(154, 62%, 25%); border-color: hsl(154, 62%, 25%); }
.btn-drop-solid { background: var(--drop); color: #fff; border-color: var(--drop); }

/* Filters Area */
.filters-panel {
  margin-top: var(--cds-spacing-05); margin-bottom: var(--cds-spacing-05);
  background: var(--surface); border: 1px solid var(--line); border-radius: 10px;
  padding: var(--cds-spacing-05); display: flex; flex-direction: column; gap: var(--cds-spacing-04);
}
.lib-tabs { display: flex; flex-wrap: wrap; gap: var(--cds-spacing-02); }
.lib-tab {
  display: inline-flex; align-items: center; gap: var(--cds-spacing-02);
  min-height: 38px; padding: 0 var(--cds-spacing-04); border-radius: 6px;
  border: 1px solid var(--line); background: var(--surface-hover);
  font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.15s;
}
@media (max-width: 671px) { .lib-tab { min-height: 44px; } }
.lib-tab[aria-pressed="true"] { background: var(--ink); color: var(--surface); border-color: var(--ink); }
.lib-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.lib-cnt { font-family: var(--font-mono); font-size: 11px; opacity: 0.78; }

.sub-filter-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cds-spacing-03); }
.search-box {
  flex: 1; min-width: 210px; min-height: 38px; padding: 0 var(--cds-spacing-04);
  border: 1px solid var(--line-strong); border-radius: 6px; background: var(--surface);
}
@media (max-width: 671px) { .search-box { min-height: 44px; } }
.select-box {
  min-height: 38px; padding: 0 var(--cds-spacing-04); border: 1px solid var(--line-strong);
  border-radius: 6px; background: var(--surface); font-size: 13px; cursor: pointer;
}
@media (max-width: 671px) { .select-box { min-height: 44px; } }
.batch-row {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: var(--cds-spacing-03); padding-top: var(--cds-spacing-04); border-top: 1px solid var(--line);
}
.batch-btns { display: flex; flex-wrap: wrap; gap: var(--cds-spacing-02); }
.result-hint { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }

/* Component Grid */
.grid {
  display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--cds-spacing-05);
  padding-bottom: var(--cds-spacing-08);
}
@media (min-width: 672px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1056px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (min-width: 1312px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }

.card {
  content-visibility: auto; contain-intrinsic-size: 310px;
  background: var(--surface); border: 1.5px solid var(--line); border-radius: 10px;
  overflow: hidden; display: flex; flex-direction: column; min-width: 0;
  transition: border-color 0.18s var(--ease), opacity 0.2s, transform 0.18s var(--ease), box-shadow 0.18s;
}
.card:hover { border-color: var(--line-strong); box-shadow: 0 10px 28px -18px rgba(23,22,20,0.22); }
.card.is-keep { border-color: var(--keep); box-shadow: 0 0 0 1px var(--keep); }
.card.is-drop { opacity: 0.46; border-color: var(--line); }
.card.is-drop:hover { opacity: 0.85; }

/* Live Visual Demo Stage */
.stage {
  position: relative; height: 136px; overflow: hidden;
  background: #0e1017; color: #f4f3ee; border-bottom: 1px solid var(--line);
  display: grid; place-items: center; padding: var(--cds-spacing-03);
  --hue-a: #22d3ee; --hue-b: #f59e0b;
}
.stage.is-light { background: #f2efe7; color: #171614; }
.rec-star {
  position: absolute; top: 8px; left: 8px; z-index: 5;
  padding: 2px var(--cds-spacing-02); border-radius: 4px;
  background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.45);
  color: #fbbf24; font-family: var(--font-mono); font-size: 10px; font-weight: 600;
}
.stage.is-light .rec-star { background: var(--star-soft); color: var(--star); border-color: hsla(35,86%,40%,0.35); }
.stage-lib-tag {
  position: absolute; top: 8px; right: 8px; z-index: 5;
  padding: 2px var(--cds-spacing-02); border-radius: 4px;
  background: rgba(14, 16, 23, 0.72); border: 1px solid rgba(255,255,255,0.14);
  color: #cbd5e1; font-family: var(--font-mono); font-size: 10px;
}
.stage.is-light .stage-lib-tag { background: rgba(255,255,255,0.85); color: #57534c; border-color: var(--line); }

.card-body { padding: var(--cds-spacing-04); display: flex; flex-direction: column; gap: var(--cds-spacing-02); flex: 1; }
.card-meta { display: flex; align-items: center; justify-content: space-between; gap: var(--cds-spacing-02); font-family: var(--font-mono); font-size: 11px; color: var(--muted); }
.card-title { font-size: 14.5px; font-weight: 600; color: var(--ink); line-height: 1.3; }
.card-desc { font-size: 12.5px; color: var(--ink-2); line-height: 1.48; }
.card-foot {
  margin-top: auto; padding-top: var(--cds-spacing-03); border-top: 1px solid var(--line);
  display: grid; grid-template-columns: 1fr 1fr auto; gap: var(--cds-spacing-02); align-items: center;
}
.pick-btn {
  min-height: 36px; border-radius: 6px; border: 1px solid var(--line-strong);
  background: var(--surface-hover); font-size: 12.5px; font-weight: 600; cursor: pointer;
  transition: all 0.14s var(--ease);
}
@media (max-width: 671px) { .pick-btn { min-height: 44px; } }
.pick-btn.keep:hover, .card.is-keep .pick-btn.keep { background: var(--keep); color: #fff; border-color: var(--keep); }
.pick-btn.drop:hover, .card.is-drop .pick-btn.drop { background: var(--drop); color: #fff; border-color: var(--drop); }
.ext-link {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 36px; padding-inline: var(--cds-spacing-03); border-radius: 6px;
  font-size: 12px; color: var(--muted); border: 1px solid transparent;
}
.ext-link:hover { color: var(--ink); background: var(--surface-2); }

.load-more-wrap { display: flex; justify-content: center; gap: var(--cds-spacing-03); padding-bottom: var(--cds-spacing-09); }

/* Inline Export Drawer (never clipped by iframe or auto-height containers) */
.export-drawer {
  margin-top: var(--cds-spacing-05);
  scroll-margin-top: 84px;
  background: var(--surface);
  border: 2px solid var(--ink);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 48px -24px rgba(23, 22, 20, 0.34);
}
.export-drawer[hidden] { display: none; }
.export-head {
  padding: var(--cds-spacing-04) var(--cds-spacing-05);
  background: var(--surface-hover);
  border-bottom: 1px solid var(--line);
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--cds-spacing-03);
}
.export-head-title { display: flex; flex-direction: column; gap: var(--cds-spacing-01); min-width: 0; }
.export-body {
  padding: var(--cds-spacing-05);
  display: flex; flex-direction: column; gap: var(--cds-spacing-04);
}
.export-tabs { display: flex; flex-wrap: wrap; gap: var(--cds-spacing-02); }
.export-tab {
  min-height: 36px; padding: 0 var(--cds-spacing-04); border-radius: 6px;
  border: 1px solid var(--line-strong); background: var(--surface-hover);
  font-size: 12.5px; font-weight: 600; cursor: pointer; transition: all 0.14s var(--ease);
}
@media (max-width: 671px) { .export-tab { min-height: 44px; } }
.export-tab[aria-pressed="true"] { background: var(--ink); color: var(--surface); border-color: var(--ink); }
.export-status {
  padding: var(--cds-spacing-03) var(--cds-spacing-04);
  border-radius: 8px;
  font-size: 12.5px; font-weight: 500; line-height: 1.5;
  border: 1px solid var(--line); background: var(--surface-hover); color: var(--ink);
}
.export-status[hidden] { display: none; }
.export-status.is-ok { background: var(--keep-soft); border-color: var(--keep); color: var(--keep); }
.export-status.is-warn { background: var(--star-soft); border-color: var(--star); color: hsl(32, 88%, 28%); }
.export-area {
  width: 100%; min-height: 240px; padding: var(--cds-spacing-04);
  background: #14161d; color: #f1f5f9; border: 1px solid #262a36; border-radius: 8px;
  font-family: var(--font-mono); font-size: 12px; line-height: 1.6; resize: vertical;
  user-select: text; -webkit-user-select: text;
}
.export-area:focus { outline: 2px solid var(--keep); outline-offset: 2px; }
.export-foot {
  padding: var(--cds-spacing-04) var(--cds-spacing-05);
  border-top: 1px solid var(--line);
  background: var(--surface-hover);
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--cds-spacing-03);
}
.export-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cds-spacing-02); }
.export-meta { font-family: var(--font-mono); font-size: 11.5px; color: var(--muted); }

/* Toast */
.toast {
  position: fixed; right: var(--cds-spacing-06); bottom: var(--cds-spacing-06); z-index: 90;
  max-width: min(460px, calc(100vw - 32px));
  padding: var(--cds-spacing-03) var(--cds-spacing-05); border-radius: 6px;
  background: var(--ink); color: var(--surface); font-family: var(--font-mono); font-size: 12px; line-height: 1.45;
  opacity: 0; transform: translateY(8px); pointer-events: none; transition: all 0.2s var(--ease);
}
.toast.show { opacity: 1; transform: translateY(0); }

/* ---------- 35 Bespoke Live Mini-Demo Visuals ---------- */
@keyframes kSpin { to { transform: rotate(360deg); } }
@keyframes kPulse { 0%,100% { transform: scale(0.93); } 50% { transform: scale(1.08); } }
@keyframes kDrift { from { transform: translate(-12px,-6px) scale(1); } to { transform: translate(16px,10px) scale(1.18); } }
@keyframes kBeam { from { stroke-dashoffset: 300; } to { stroke-dashoffset: 0; } }
@keyframes kBlink { 0%,100% { opacity: 0.2; transform: scale(0.6); } 50% { opacity: 1; transform: scale(1.2); } }
@keyframes kWave { from { transform: translateY(-5px); } to { transform: translateY(6px); } }
@keyframes kRise { 0% { opacity: 0; transform: translateY(10px); } 25%,80% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(-5px); } }
@keyframes kBlur { 0%,100% { filter: blur(6px); opacity: 0.25; } 35%,75% { filter: blur(0); opacity: 1; } }
@keyframes kShim { from { background-position: 100% 0; } to { background-position: -100% 0; } }
@keyframes kBar { from { height: 8px; opacity: 0.45; } to { height: 42px; opacity: 1; } }
@keyframes kMq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes kGoo { 0%,100% { transform: translateX(-16px); } 50% { transform: translateX(16px); } }
@keyframes kMetal { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
@keyframes kScan { 0%,100% { transform: translateY(-28px); } 50% { transform: translateY(28px); } }

.v-orb { position: relative; width: 68px; height: 68px; display: grid; place-items: center; }
.v-orb i { position: absolute; inset: 0; border-radius: 50%; border: 2px solid transparent; border-top-color: var(--hue-a); border-right-color: var(--hue-b); animation: kSpin 2.4s linear infinite; }
.v-orb i.r2 { inset: 7px; animation-direction: reverse; animation-duration: 1.5s; border-top-color: var(--hue-b); border-bottom-color: var(--hue-a); border-right-color: transparent; }
.v-orb b { width: 42px; height: 42px; border-radius: 50%; background: radial-gradient(circle at 30% 28%, #fff, var(--hue-a) 45%, var(--hue-b) 88%); box-shadow: 0 0 26px var(--hue-a); animation: kPulse 2.1s ease-in-out infinite; }

.v-voice { display: flex; align-items: center; gap: 4px; position: relative; z-index: 2; }
.v-voice i { width: 4px; border-radius: 99px; background: var(--hue-a); animation: kBar 0.9s ease-in-out infinite alternate; }
.v-voice-glow { position: absolute; left: 16%; right: 16%; bottom: -16px; height: 42px; border-radius: 50%; background: radial-gradient(circle, var(--hue-a), transparent 72%); filter: blur(12px); opacity: 0.7; }

.v-bot { width: 64px; height: 64px; border-radius: 20px; background: radial-gradient(circle at 30% 20%, color-mix(in srgb, var(--hue-a) 35%, #161923), #161923); border: 2px solid var(--hue-a); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--cds-spacing-03); }
.v-bot-eyes { display: flex; gap: var(--cds-spacing-04); }
.v-bot-eye { width: 13px; height: 15px; border-radius: 50%; background: #f8fafc; display: grid; place-items: center; }
.v-bot-eye i { width: 6px; height: 6px; border-radius: 50%; background: #0e1017; transition: transform 0.08s; }
.v-bot-m { width: 16px; height: 4px; border-radius: 99px; background: var(--hue-a); }

.v-goo-wrap { position: relative; width: 130px; height: 56px; display: grid; place-items: center; filter: url(#pk-goo); }
.v-goo-a, .v-goo-b { position: absolute; width: 34px; height: 34px; border-radius: 50%; background: var(--hue-a); }
.v-goo-b { background: var(--hue-b); animation: kGoo 2.4s ease-in-out infinite; }

.v-metal-pill {
  padding: var(--cds-spacing-03) var(--cds-spacing-05); border-radius: 999px;
  background: linear-gradient(130deg, #f3f4f6, #9ca3af 30%, #ffffff 52%, #64748b 78%, #f3f4f6);
  background-size: 220% 220%; animation: kMetal 3.2s linear infinite;
  color: #111318; font-weight: 700; font-size: 12px; font-family: var(--font-mono);
  box-shadow: inset 0 1px 1px #fff, 0 8px 20px -10px rgba(0,0,0,0.6);
}

.v-aur { position: absolute; width: 96px; height: 96px; border-radius: 50%; filter: blur(26px); opacity: 0.65; animation: kDrift 5.5s ease-in-out infinite alternate; }
.v-aur.a1 { background: var(--hue-a); left: 16%; top: 10%; }
.v-aur.a2 { background: var(--hue-b); right: 16%; bottom: 8%; animation-delay: -2.4s; }
.v-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.v-beam { fill: none; stroke: var(--hue-a); stroke-width: 2; stroke-dasharray: 72 220; animation: kBeam 3.2s linear infinite; }
.v-beam.b2 { stroke: var(--hue-b); animation-duration: 4.6s; animation-direction: reverse; }
.v-wave { fill: none; stroke: var(--hue-a); stroke-width: 1.6; opacity: 0.65; animation: kWave 3.6s ease-in-out infinite alternate; }
.v-wave.w2 { stroke: var(--hue-b); opacity: 0.45; animation-delay: -1.6s; }
.v-star { position: absolute; width: 3.5px; height: 3.5px; border-radius: 50%; background: var(--hue-a); animation: kBlink 2s ease-in-out infinite; }
.v-rad-r { position: absolute; border-radius: 50%; border: 1px solid rgba(255,255,255,0.18); }
.v-rad-sw { position: absolute; width: 104px; height: 104px; border-radius: 50%; background: conic-gradient(from 0deg, transparent 285deg, color-mix(in srgb, var(--hue-a) 55%, transparent) 360deg); animation: kSpin 3.6s linear infinite; }
.v-mosaic { display: grid; grid-template-columns: repeat(7, 13px); gap: var(--cds-spacing-02); }
.v-mosaic i { display: block; width: 13px; height: 13px; border-radius: 2px; animation: kBlink 2.6s ease-in-out infinite; }

.v-txt { position: relative; z-index: 2; font-size: 16px; font-weight: 700; letter-spacing: -0.02em; text-align: center; max-width: 92%; }
.v-txt-split span { display: inline-block; animation: kRise 2.6s var(--ease) infinite; }
.v-txt-blur span { display: inline-block; animation: kBlur 3s var(--ease) infinite; }
.v-txt-shim { background: linear-gradient(110deg, #94a3b8 34%, #ffffff 50%, #94a3b8 66%); background-size: 240% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: kShim 2.6s linear infinite; }
.v-txt-flip { display: inline-block; padding: var(--cds-spacing-01) var(--cds-spacing-03); border-radius: 6px; background: rgba(255,255,255,0.09); border: 1px solid var(--hue-a); color: var(--hue-a); font-family: var(--font-mono); font-size: 13px; }
.v-txt-type { font-family: var(--font-mono); font-size: 13.5px; border-right: 2px solid var(--hue-a); padding-right: var(--cds-spacing-02); }
.v-circle-svg { width: 92px; height: 92px; animation: kSpin 11s linear infinite; }
.v-counter { font-family: var(--font-mono); font-size: 26px; font-weight: 700; color: var(--hue-a); }

.v-card { position: relative; width: 156px; height: 82px; border-radius: 9px; background: #191d27; border: 1px solid rgba(255,255,255,0.16); padding: var(--cds-spacing-03); display: flex; flex-direction: column; justify-content: space-between; font-size: 11px; overflow: hidden; transition: transform 0.18s var(--ease); }
.v-card.is-spot::before { content: ''; position: absolute; inset: 0; background: radial-gradient(96px circle at var(--mx,50%) var(--my,50%), color-mix(in srgb, var(--hue-a) 38%, transparent), transparent 70%); pointer-events: none; }
.v-card.is-beam { padding: var(--cds-spacing-01); border: 0; background: transparent; }
.v-card.is-beam::before { content: ''; position: absolute; inset: -70%; background: conic-gradient(from 0deg, transparent 280deg, var(--hue-a) 330deg, var(--hue-b) 360deg); animation: kSpin 3.2s linear infinite; }
.v-card-in { position: relative; z-index: 2; width: 100%; height: 100%; background: #151822; border-radius: 7px; padding: var(--cds-spacing-03); display: flex; flex-direction: column; justify-content: space-between; }
.v-card.is-tex { background: #e8e3d8; color: #171614; border: 1px solid #cbc5b7; padding: var(--cds-spacing-02); }
.v-card.is-tex .v-card-in { background: #fdfcfa; border: 1px solid #ddd7ca; color: #171614; }
.v-card.is-shift span:last-child { color: var(--hue-a); transform: translateY(6px); opacity: 0.55; transition: all 0.2s var(--ease); }
.v-card.is-shift:hover span:last-child { transform: translateY(0); opacity: 1; }

.v-island { background: #07080b; border: 1px solid rgba(255,255,255,0.22); border-radius: 999px; padding: var(--cds-spacing-02) var(--cds-spacing-04); font-family: var(--font-mono); font-size: 11px; display: inline-flex; align-items: center; gap: var(--cds-spacing-03); cursor: pointer; color: #f4f3ee; transition: all 0.24s var(--ease); }
.v-island.open { border-radius: 12px; padding: var(--cds-spacing-03) var(--cds-spacing-05); border-color: var(--hue-a); }
.v-dock { display: inline-flex; align-items: flex-end; gap: var(--cds-spacing-03); padding: var(--cds-spacing-03); background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); border-radius: 12px; }
.v-dock span { width: 28px; height: 28px; border-radius: 7px; background: #1d2230; display: grid; place-items: center; font-size: 13px; transition: transform 0.18s var(--ease); transform-origin: bottom; }
.v-dock span:hover { transform: scale(1.34); background: var(--hue-a); color: #0b0c10; }
.v-tabs { display: inline-flex; gap: var(--cds-spacing-02); padding: var(--cds-spacing-02); background: rgba(255,255,255,0.09); border-radius: 8px; }
.v-tabs b { padding: var(--cds-spacing-02) var(--cds-spacing-03); border-radius: 6px; font-size: 11px; font-weight: 500; color: #94a3b8; cursor: pointer; }
.v-tabs b.on { background: var(--hue-a); color: #0b0c10; font-weight: 700; }

.v-btn { position: relative; padding: var(--cds-spacing-03) var(--cds-spacing-05); border-radius: 7px; border: 1px solid var(--hue-a); background: var(--hue-a); color: #0b0c10; font-size: 12px; font-weight: 700; cursor: pointer; overflow: hidden; transition: transform 0.18s var(--ease); }
.v-btn.is-liq { background: transparent; color: #f4f3ee; }
.v-btn.is-liq::before { content: ''; position: absolute; inset: 0; background: var(--hue-a); transform: translateY(102%); transition: transform 0.3s var(--ease); z-index: 0; }
.v-btn.is-liq:hover::before { transform: translateY(0); }
.v-btn.is-liq:hover { color: #0b0c10; }
.v-btn.is-liq span { position: relative; z-index: 1; }
.v-rip { position: absolute; border-radius: 50%; background: rgba(255,255,255,0.55); transform: scale(0); animation: kRip 0.55s ease-out forwards; pointer-events: none; }
@keyframes kRip { to { transform: scale(3.5); opacity: 0; } }

.v-switch { width: 48px; height: 26px; border-radius: 99px; background: rgba(255,255,255,0.16); padding: var(--cds-spacing-02); cursor: pointer; display: flex; align-items: center; transition: background 0.2s; }
.v-switch i { width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform 0.22s var(--ease); }
.v-switch.on { background: var(--hue-a); }
.v-switch.on i { transform: translateX(22px); }

.v-cursor-ret { width: 46px; height: 46px; border-radius: 50%; border: 1.5px dashed var(--hue-a); display: grid; place-items: center; animation: kSpin 6s linear infinite; }
.v-cursor-ret i { width: 8px; height: 8px; border-radius: 50%; background: var(--hue-b); }

.v-mq-wrap { width: 100%; overflow: hidden; mask-image: linear-gradient(to right, transparent, black 16%, black 84%, transparent); -webkit-mask-image: linear-gradient(to right, transparent, black 16%, black 84%, transparent); }
.v-mq { display: flex; gap: var(--cds-spacing-03); width: max-content; animation: kMq 9s linear infinite; }
.v-mq span { padding: var(--cds-spacing-03) var(--cds-spacing-04); border-radius: 6px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); font-family: var(--font-mono); font-size: 11px; white-space: nowrap; }

.v-mock { width: 176px; border-radius: 8px; background: #141720; border: 1px solid rgba(255,255,255,0.16); overflow: hidden; font-family: var(--font-mono); font-size: 10px; }
.v-mock-top { padding: var(--cds-spacing-02) var(--cds-spacing-03); background: #1c202c; display: flex; gap: var(--cds-spacing-02); }
.v-mock-top i { width: 6px; height: 6px; border-radius: 50%; background: #475569; }
.v-mock-b { padding: var(--cds-spacing-03); color: #94a3b8; line-height: 1.5; }
.v-drawer-box { width: 168px; border-radius: 9px; background: #181c26; border: 1px solid rgba(255,255,255,0.16); padding: var(--cds-spacing-03) var(--cds-spacing-04); font-size: 11px; cursor: pointer; }
.v-drawer-sub { margin-top: var(--cds-spacing-03); padding-top: var(--cds-spacing-03); border-top: 1px dashed rgba(255,255,255,0.16); color: var(--hue-a); font-size: 10.5px; }
  </style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs><filter id="pk-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs>
  </svg>

  <header class="topbar">
    <div class="wrap top-row">
      <div class="title-grp">
        <h1 class="page-h1">6 大动效网站全量组件筛选看板（${CATALOG.total} 个）</h1>
        <p class="page-sub">React Bits · Aceternity UI · Motion Primitives · Cult UI · Animate UI · Libraries.dev — 直观预览并勾选「要 / 不要」</p>
      </div>
      <div class="stat-row">
        <span class="stat-pill is-keep" id="stat-keep">✓ 要: 0</span>
        <span class="stat-pill is-drop" id="stat-drop">✕ 不要: 0</span>
        <span class="stat-pill" id="stat-todo">○ 未定: ${CATALOG.total}</span>
        <button type="button" class="btn btn-primary" id="btn-open-export">导出我的筛选清单</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <!-- Inline Export & Import Drawer (works in any iframe/webview without fixed-position clipping) -->
    <section class="export-drawer" id="export-panel" hidden aria-label="导出我的组件筛选清单">
      <div class="export-head">
        <div class="export-head-title">
          <strong>我的组件筛选结果（复制或下载后发回对话，即可按你的清单装配）</strong>
          <p class="page-sub" id="export-summary-line"></p>
        </div>
        <button type="button" class="btn" id="btn-close-export">收起面板 ✕</button>
      </div>
      <div class="export-body">
        <div class="export-tabs" id="export-tabs" role="group" aria-label="导出格式切换">
          <button type="button" class="export-tab" data-export-tab="text" aria-pressed="true">文本清单（推荐发回 AI）</button>
          <button type="button" class="export-tab" data-export-tab="json" aria-pressed="false">JSON 完整格式</button>
          <button type="button" class="export-tab" data-export-tab="ids" aria-pressed="false">仅组件 ID</button>
          <button type="button" class="export-tab" data-export-tab="import" aria-pressed="false">恢复 / 导入清单</button>
        </div>
        <div class="export-status" id="export-status" hidden role="status" aria-live="polite"></div>
        <textarea id="export-text" class="export-area" readonly spellcheck="false" aria-label="导出清单内容"></textarea>
      </div>
      <div class="export-foot">
        <span class="export-meta" id="export-meta"></span>
        <div class="export-actions" id="export-actions-export">
          <button type="button" class="btn" id="btn-select-export">全选内容</button>
          <a class="btn" id="link-download-txt" download="my-selected-components.txt" href="#">下载 TXT</a>
          <a class="btn" id="link-download-json" download="my-selected-components.json" href="#">下载 JSON</a>
          <button type="button" class="btn btn-keep-solid" id="btn-copy-export">一键复制当前内容</button>
        </div>
        <div class="export-actions" id="export-actions-import" hidden>
          <button type="button" class="btn btn-keep-solid" id="btn-apply-import">从上方内容恢复勾选</button>
        </div>
      </div>
    </section>

    <section class="filters-panel" aria-label="筛选与批量操作">
      <div class="lib-tabs" id="lib-tabs" role="group" aria-label="按来源网站筛选"></div>

      <div class="sub-filter-row">
        <input type="search" id="search-input" class="search-box" placeholder="搜索组件英文名、中文效果或原分类（如 orb / 3d / dock / 灵动岛 / 极光）…" aria-label="搜索组件" />
        <select id="group-select" class="select-box" aria-label="按功能分类筛选"></select>
        <select id="status-select" class="select-box" aria-label="按筛选状态筛选">
          <option value="all">全部状态</option>
          <option value="recommended">★ 仅看精选推荐 (${CATALOG.items.filter((i) => i.recommended).length})</option>
          <option value="keep">✓ 仅看已选「要」</option>
          <option value="drop">✕ 仅看已排「不要」</option>
          <option value="undecided">○ 仅看「未决定」</option>
        </select>
      </div>

      <div class="batch-row">
        <span class="result-hint" id="result-hint"></span>
        <div class="batch-btns">
          <button type="button" class="btn" id="btn-preset-rec">★ 预选 ${CATALOG.items.filter((i) => i.recommended).length} 个旗舰精选</button>
          <button type="button" class="btn" id="btn-batch-keep">当前筛选全选「要」</button>
          <button type="button" class="btn" id="btn-batch-drop">当前筛选全标「不要」</button>
          <button type="button" class="btn" id="btn-reset-all">清空全部选择</button>
        </div>
      </div>
    </section>

    <section class="grid" id="card-grid" aria-live="polite"></section>
    <div class="load-more-wrap" id="load-more-wrap" hidden>
      <button type="button" class="btn btn-primary" id="btn-load-more">继续加载 48 个</button>
      <button type="button" class="btn" id="btn-load-all">一次展开当前全部</button>
    </div>
  </main>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>
  window.ALL_CATALOG = ${JSON.stringify(CATALOG)};
  (function () {
    'use strict';
    const CAT = window.ALL_CATALOG;
    const LIB_ORDER = ['react-bits', 'aceternity', 'motion-primitives', 'cult-ui', 'animate-ui', 'libraries-dev'];
    const STORAGE_KEY = 'ds-layouts-component-triage-v1';

    const PALETTES = [
      ['#22d3ee', '#f59e0b'],
      ['#38bdf8', '#34d399'],
      ['#fb7185', '#f59e0b'],
      ['#60a5fa', '#2dd4bf'],
      ['#f97316', '#fde047'],
      ['#34d399', '#38bdf8']
    ];

    function hashStr(s) {
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return h;
    }

    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    let decisions = {};
    try { decisions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch {}

    function saveDecisions() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions)); } catch {}
    }

    const state = {
      lib: 'all',
      group: 'all',
      status: 'all',
      query: '',
      limit: 48,
      exportTab: 'text'
    };

    const isEmbeddedFrame = (function () {
      try { return window.self !== window.top; } catch { return true; }
    })();

    let toastTimer = null;
    function toast(msg, ms) {
      const el = document.getElementById('toast');
      el.textContent = msg; el.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2600);
    }

    function setExportStatus(kind, msg) {
      const el = document.getElementById('export-status');
      if (!el) return;
      if (!msg) { el.hidden = true; el.textContent = ''; el.className = 'export-status'; return; }
      el.hidden = false;
      el.className = 'export-status ' + (kind === 'ok' ? 'is-ok' : kind === 'warn' ? 'is-warn' : '');
      el.textContent = msg;
    }

    function selectTextarea(ta) {
      if (!ta) return;
      try {
        ta.focus({ preventScroll: true });
      } catch {
        try { ta.focus(); } catch {}
      }
      ta.select();
      try { ta.setSelectionRange(0, ta.value.length); } catch {}
    }

    function copyFromTextarea(ta, label) {
      if (!ta) return;
      const text = ta.value || '';
      selectTextarea(ta);

      const onSuccess = () => {
        const msg = '✓ 已复制 ' + label + '（共 ' + text.length + ' 字符），可直接粘贴发回对话！';
        setExportStatus('ok', msg);
        toast('✓ 已复制 ' + label);
      };
      const onManual = () => {
        selectTextarea(ta);
        const msg = '当前预览窗口限制自动写入剪贴板，已为你自动全选下方内容：请直接按 Ctrl+C（Mac 按 ⌘+C）手动复制！';
        setExportStatus('warn', msg);
        toast('已全选下方内容，请按 Ctrl+C / ⌘+C 复制', 4200);
      };

      // 1. Try synchronous execCommand('copy') on the visible focused textarea first while user gesture is active
      let execOk = false;
      try { execOk = !!document.execCommand('copy'); } catch {}
      if (execOk) { onSuccess(); return; }

      // 2. Fall back to async Clipboard API if available
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(onManual);
        return;
      }

      // 3. Honest manual selection fallback (never claim copied when blocked)
      onManual();
    }

    function renderStageHtml(it) {
      const v = it.visual;
      const shortTitle = esc(it.name.length > 18 ? it.name.slice(0, 17) + '…' : it.name);
      if (v === 'orb') return '<div class="v-orb"><i></i><i class="r2"></i><b></b></div>';
      if (v === 'voice') return '<div class="v-voice">' + Array.from({ length: 9 }, (_, i) => '<i style="animation-delay:' + (i * 0.09).toFixed(2) + 's"></i>').join('') + '</div><div class="v-voice-glow"></div>';
      if (v === 'bot') return '<div class="v-bot" data-bot><div class="v-bot-eyes"><span class="v-bot-eye"><i></i></span><span class="v-bot-eye"><i></i></span></div><span class="v-bot-m"></span></div>';
      if (v === 'gooey') return '<div class="v-goo-wrap"><span class="v-goo-a"></span><span class="v-goo-b"></span></div>';
      if (v === 'metal') return '<span class="v-metal-pill">' + shortTitle + '</span>';
      if (v === 'aurora') return '<span class="v-aur a1"></span><span class="v-aur a2"></span><span class="v-txt">' + shortTitle + '</span>';
      if (v === 'beams') return '<svg class="v-svg" viewBox="0 0 260 120"><path class="v-beam" d="M-10 105 C 70 10, 170 115, 270 15"/><path class="v-beam b2" d="M-10 30 C 90 115, 180 10, 270 85"/></svg><span class="v-txt">' + shortTitle + '</span>';
      if (v === 'stars') {
        const pts = [[14,26],[28,72],[44,22],[62,78],[78,34],[88,68],[22,82],[52,48],[70,18],[36,44]];
        return pts.map(([x, y], i) => '<span class="v-star" style="left:' + x + '%;top:' + y + '%;animation-delay:' + (i * 0.2).toFixed(1) + 's"></span>').join('') + '<span class="v-txt">' + shortTitle + '</span>';
      }
      if (v === 'waves') return '<svg class="v-svg" viewBox="0 0 260 120"><path class="v-wave" d="M0 64 Q 65 24 130 64 T 260 64"/><path class="v-wave w2" d="M0 84 Q 65 44 130 84 T 260 84"/></svg><span class="v-txt">' + shortTitle + '</span>';
      if (v === 'radar') return '<span class="v-rad-r" style="width:46px;height:46px"></span><span class="v-rad-r" style="width:88px;height:88px"></span><span class="v-rad-sw"></span><span class="v-txt mono" style="font-size:11px">' + shortTitle + '</span>';
      if (v === 'grid-mosaic') {
        const h = hashStr(it.id);
        return '<div class="v-mosaic">' + Array.from({ length: 21 }, (_, i) => '<i style="background:' + ((i + h) % 3 === 0 ? 'var(--hue-a)' : (i + h) % 2 === 0 ? 'var(--hue-b)' : '#334155') + ';animation-delay:' + ((i % 7) * 0.25).toFixed(2) + 's"></i>').join('') + '</div>';
      }
      if (v === 'text-scramble') return '<button type="button" class="v-island" data-scramble="' + shortTitle + '">' + shortTitle + '</button>';
      if (v === 'text-shimmer') return '<span class="v-txt v-txt-shim">' + shortTitle + '</span>';
      if (v === 'text-type') return '<span class="v-txt v-txt-type">' + shortTitle + '</span>';
      if (v === 'text-flip') return '<span class="v-txt-flip">' + shortTitle + '</span>';
      if (v === 'text-blur') return '<span class="v-txt v-txt-blur">' + Array.from(shortTitle.slice(0, 12)).map((c, i) => '<span style="animation-delay:' + (i * 65) + 'ms">' + (c === ' ' ? '&nbsp;' : c) + '</span>').join('') + '</span>';
      if (v === 'text-split') return '<span class="v-txt v-txt-split">' + Array.from(shortTitle.slice(0, 12)).map((c, i) => '<span style="animation-delay:' + (i * 60) + 'ms">' + (c === ' ' ? '&nbsp;' : c) + '</span>').join('') + '</span>';
      if (v === 'text-circle') {
        const pid = 'cp-' + hashStr(it.id);
        return '<svg class="v-circle-svg" viewBox="0 0 100 100"><defs><path id="' + pid + '" d="M 50,50 m -34,0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0"/></defs><text fill="var(--hue-a)" font-size="10.5" font-family="monospace" letter-spacing="2.2"><textPath href="#' + pid + '">SPINNING • MOTION • TEXT • </textPath></text></svg>';
      }
      if (v === 'counter') return '<span class="v-counter">9,482+</span>';
      if (v === 'border-beam') return '<div class="v-card is-beam"><div class="v-card-in"><strong>' + shortTitle + '</strong><span class="mono" style="color:var(--hue-a)">Border Beam</span></div></div>';
      if (v === 'card-3d') return '<div class="v-card" data-tilt><strong>' + shortTitle + '</strong><span class="mono" style="color:#94a3b8">悬停体验 3D 透视</span></div>';
      if (v === 'card-spotlight') return '<div class="v-card is-spot" data-spot><strong>' + shortTitle + '</strong><span class="mono" style="color:#94a3b8">悬停体验聚光灯</span></div>';
      if (v === 'card-texture') return '<div class="v-card is-tex"><div class="v-card-in"><strong>' + shortTitle + '</strong><span class="mono" style="color:#78736a">质感表面容器</span></div></div>';
      if (v === 'card-shift') return '<div class="v-card is-shift"><strong>' + shortTitle + '</strong><span class="mono">悬停平滑展开 →</span></div>';
      if (v === 'island') return '<button type="button" class="v-island" data-island><span style="width:7px;height:7px;border-radius:50%;background:var(--hue-a);display:inline-block"></span><span>点击展开 · ' + shortTitle + '</span></button>';
      if (v === 'dock') return '<div class="v-dock"><span>⌂</span><span>◈</span><span>✦</span><span>⌘</span></div>';
      if (v === 'tabs') return '<div class="v-tabs" data-tabs><b class="on">Tab 1</b><b>Tab 2</b><b>Tab 3</b></div>';
      if (v === 'btn-ripple') return '<button type="button" class="v-btn" data-ripple>点击水波 · ' + shortTitle.slice(0, 10) + '</button>';
      if (v === 'btn-liquid') return '<button type="button" class="v-btn is-liq"><span>悬停液态填充</span></button>';
      if (v === 'btn-magnet') return '<button type="button" class="v-btn" data-magnet>悬停磁力吸附</button>';
      if (v === 'btn-control') return '<div class="v-switch on" data-sw role="switch" aria-checked="true" tabindex="0"><i></i></div>';
      if (v === 'cursor') return '<div class="v-cursor-ret"><i></i></div>';
      if (v === 'globe') return '<svg width="78" height="78" viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="30" stroke="var(--hue-a)" stroke-width="1.4"/><ellipse cx="40" cy="40" rx="14" ry="30" stroke="var(--hue-a)" stroke-width="1" opacity="0.6"/><ellipse cx="40" cy="40" rx="30" ry="12" stroke="var(--hue-b)" stroke-width="1" opacity="0.7"/><circle cx="52" cy="28" r="3" fill="var(--hue-b)"/></svg>';
      if (v === 'marquee') return '<div class="v-mq-wrap"><div class="v-mq"><span>' + shortTitle + '</span><span>60fps</span><span>Motion</span><span>' + shortTitle + '</span><span>60fps</span><span>Motion</span></div></div>';
      if (v === 'mockup') return '<div class="v-mock"><div class="v-mock-top"><i></i><i></i><i></i></div><div class="v-mock-b"><div style="color:var(--hue-a)">$ ' + shortTitle.toLowerCase().slice(0, 14) + '</div><div>ready in 12ms ✓</div></div></div>';
      if (v === 'drawer') return '<div class="v-drawer-box" data-dr><strong>' + shortTitle + '</strong><div class="v-drawer-sub">点击展开/收起交互面板 ▾</div></div>';
      return '<span class="v-island">' + shortTitle + '</span>';
    }

    function getFiltered() {
      const q = state.query.trim().toLowerCase();
      return CAT.items.filter((it) => {
        if (state.lib !== 'all' && it.library !== state.lib) return false;
        if (state.group !== 'all' && it.group !== state.group) return false;
        const d = decisions[it.id] || '';
        if (state.status === 'recommended' && !it.recommended) return false;
        if (state.status === 'keep' && d !== 'keep') return false;
        if (state.status === 'drop' && d !== 'drop') return false;
        if (state.status === 'undecided' && d !== '') return false;
        if (q) {
          const hay = (it.name + ' ' + it.summary + ' ' + it.origCategory + ' ' + CAT.libraries[it.library].name + ' ' + CAT.groups[it.group]).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function renderStatsAndTabs() {
      let keep = 0, drop = 0;
      const keepByLib = {};
      for (const it of CAT.items) {
        const d = decisions[it.id];
        if (d === 'keep') { keep++; keepByLib[it.library] = (keepByLib[it.library] || 0) + 1; }
        else if (d === 'drop') drop++;
      }
      document.getElementById('stat-keep').textContent = '✓ 要: ' + keep;
      document.getElementById('stat-drop').textContent = '✕ 不要: ' + drop;
      document.getElementById('stat-todo').textContent = '○ 未定: ' + (CAT.total - keep - drop);

      document.getElementById('lib-tabs').innerHTML = [
        '<button type="button" class="lib-tab" aria-pressed="' + (state.lib === 'all') + '" data-lib="all">全部网站 <span class="lib-cnt">(' + keep + '/' + CAT.total + ')</span></button>',
        ...LIB_ORDER.map((lid) => {
          const lib = CAT.libraries[lid];
          const tot = CAT.items.filter((x) => x.library === lid).length;
          const kp = keepByLib[lid] || 0;
          return '<button type="button" class="lib-tab" id="tab-lib-' + lid + '" aria-pressed="' + (state.lib === lid) + '" data-lib="' + lid + '"><span class="lib-dot" style="background:' + lib.accent + '"></span>' + esc(lib.name) + ' <span class="lib-cnt">(' + kp + '/' + tot + ')</span></button>';
        })
      ].join('');
    }

    function renderGrid() {
      renderStatsAndTabs();
      const list = getFiltered();
      const shown = list.slice(0, state.limit);
      document.getElementById('result-hint').textContent = '当前筛选命中 ' + list.length + ' 个组件（已展示 ' + shown.length + ' 个）';

      const grid = document.getElementById('card-grid');
      if (shown.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1;padding:48px 16px;text-align:center;color:var(--muted);">没有匹配当前筛选条件的组件，可清空搜索词或切换状态筛选。</div>';
      } else {
        grid.innerHTML = shown.map((it) => {
          const d = decisions[it.id] || '';
          const lib = CAT.libraries[it.library];
          const pal = PALETTES[hashStr(it.id) % PALETTES.length];
          const isLight = it.visual === 'card-texture';
          return (
            '<article class="card ' + (d ? 'is-' + d : '') + '" data-card-id="' + it.id + '">' +
              '<div class="stage ' + (isLight ? 'is-light' : '') + '" style="--hue-a:' + pal[0] + ';--hue-b:' + pal[1] + '">' +
                (it.recommended ? '<span class="rec-star">★ 精选</span>' : '') +
                '<span class="stage-lib-tag">' + esc(lib.name) + '</span>' +
                renderStageHtml(it) +
              '</div>' +
              '<div class="card-body">' +
                '<div class="card-meta"><span>' + esc(CAT.groups[it.group]) + '</span><span>' + esc(it.origCategory) + '</span></div>' +
                '<h3 class="card-title">' + esc(it.name) + '</h3>' +
                '<p class="card-desc">' + esc(it.summary) + '</p>' +
                '<div class="card-foot">' +
                  '<button type="button" class="pick-btn keep" data-act="keep" data-id="' + it.id + '">✓ 要</button>' +
                  '<button type="button" class="pick-btn drop" data-act="drop" data-id="' + it.id + '">✕ 不要</button>' +
                  '<a class="ext-link" href="' + it.url + '" target="_blank" rel="noopener noreferrer" title="打开官方网站查看原版效果">官网 ↗</a>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }

      const moreWrap = document.getElementById('load-more-wrap');
      if (list.length > shown.length) {
        moreWrap.hidden = false;
        document.getElementById('btn-load-more').textContent = '继续加载 48 个（剩余 ' + (list.length - shown.length) + ' 个）';
      } else {
        moreWrap.hidden = true;
      }
    }

    let blobUrlJson = '';
    let blobUrlTxt = '';
    let lastBlobSig = '';

    function makeDownloadHref(content, mime) {
      try {
        const blob = new Blob([content], { type: mime + ';charset=utf-8' });
        return { url: URL.createObjectURL(blob), isBlob: true };
      } catch {
        return { url: 'data:' + mime + ';charset=utf-8,' + encodeURIComponent(content), isBlob: false };
      }
    }

    function buildExportReport() {
      const kept = [], dropped = [];
      for (const it of CAT.items) {
        if (decisions[it.id] === 'keep') kept.push(it);
        else if (decisions[it.id] === 'drop') dropped.push(it);
      }
      const undecided = CAT.total - kept.length - dropped.length;
      const lines = ['【我的 6 大组件库筛选结果】共保留 ' + kept.length + ' 个，排除 ' + dropped.length + ' 个，未决定 ' + undecided + ' 个：'];

      if (kept.length > 0) {
        lines.push('', '### ✓ 保留（要）：' + kept.length + ' 个');
        for (const lid of LIB_ORDER) {
          const sub = kept.filter((x) => x.library === lid);
          if (!sub.length) continue;
          lines.push('- ' + CAT.libraries[lid].name + ' (' + sub.length + '): ' + sub.map((x) => x.name).join(', '));
        }
      }
      if (dropped.length > 0) {
        lines.push('', '### ✕ 排除（不要）：' + dropped.length + ' 个');
        for (const lid of LIB_ORDER) {
          const sub = dropped.filter((x) => x.library === lid);
          if (!sub.length) continue;
          lines.push('- ' + CAT.libraries[lid].name + ' (' + sub.length + '): ' + sub.map((x) => x.name).join(', '));
        }
      }
      if (kept.length === 0 && dropped.length === 0) {
        lines.push('', '（尚未勾选任何「✓ 要」或「✕ 不要」的组件，可先点击卡片按钮，或点击「★ 预选旗舰精选」作为起点）');
      }

      const payload = {
        exportedAt: new Date().toISOString(),
        total: CAT.total,
        keepCount: kept.length,
        dropCount: dropped.length,
        undecidedCount: undecided,
        keep: kept.map((x) => ({ id: x.id, library: x.library, name: x.name, group: x.group, url: x.url })),
        drop: dropped.map((x) => x.id)
      };

      const idLines = [];
      if (kept.length > 0) idLines.push('KEEP (' + kept.length + '): ' + kept.map((x) => x.id).join(', '));
      if (dropped.length > 0) idLines.push('DROP (' + dropped.length + '): ' + dropped.map((x) => x.id).join(', '));
      if (!idLines.length) idLines.push('（尚未勾选任何组件）');

      const sig = kept.map((x) => x.id).join(',') + '|' + dropped.map((x) => x.id).join(',');

      return {
        kept,
        dropped,
        undecided,
        sig,
        text: lines.join('\\n'),
        jsonText: JSON.stringify(payload, null, 2),
        idsText: idLines.join('\\n')
      };
    }

    function refreshExportPanel(preserveStatus) {
      const panel = document.getElementById('export-panel');
      if (!panel || panel.hidden) return;
      const rep = buildExportReport();
      document.getElementById('export-summary-line').textContent =
        '已保留 ' + rep.kept.length + ' 个 · 已排除 ' + rep.dropped.length + ' 个 · 未决定 ' + rep.undecided + ' 个（在下方勾选卡片会实时同步）';

      document.querySelectorAll('[data-export-tab]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.exportTab === state.exportTab));
      });

      const ta = document.getElementById('export-text');
      const actExport = document.getElementById('export-actions-export');
      const actImport = document.getElementById('export-actions-import');

      // Rebuild Blob/data download links only when selection changes; delay revoking old URLs so clicks never race
      if (rep.sig !== lastBlobSig || !blobUrlJson) {
        const oldJson = blobUrlJson;
        const oldTxt = blobUrlTxt;
        const jHref = makeDownloadHref(rep.jsonText, 'application/json');
        const tHref = makeDownloadHref(rep.text, 'text/plain');
        blobUrlJson = jHref.isBlob ? jHref.url : '';
        blobUrlTxt = tHref.isBlob ? tHref.url : '';
        lastBlobSig = rep.sig;
        document.getElementById('link-download-json').setAttribute('href', jHref.url);
        document.getElementById('link-download-txt').setAttribute('href', tHref.url);
        if (oldJson) setTimeout(() => { try { URL.revokeObjectURL(oldJson); } catch {} }, 15000);
        if (oldTxt) setTimeout(() => { try { URL.revokeObjectURL(oldTxt); } catch {} }, 15000);
      }

      if (!preserveStatus) setExportStatus('', '');

      if (state.exportTab === 'import') {
        ta.readOnly = false;
        if (!preserveStatus) ta.value = '';
        ta.placeholder = '在此粘贴之前导出的 JSON、文本清单或组件 ID（如 rb:aurora, ac:3d-card-effect），然后点击右下角「从上方内容恢复勾选」…';
        actExport.hidden = true;
        actImport.hidden = false;
        document.getElementById('export-meta').textContent = '支持 JSON / 文本清单 / 组件 ID 导入';
        return;
      }

      ta.readOnly = true;
      ta.placeholder = '';
      actExport.hidden = false;
      actImport.hidden = true;
      const content = state.exportTab === 'json' ? rep.jsonText : state.exportTab === 'ids' ? rep.idsText : rep.text;
      ta.value = content;
      const lineCount = content ? content.split('\\n').length : 0;
      document.getElementById('export-meta').textContent = content.length + ' 字符 · ' + lineCount + ' 行';
    }

    function applyImportFromText(raw) {
      const trimmed = String(raw || '').trim();
      if (!trimmed) {
        setExportStatus('warn', '请先在上方文本框粘贴导出的 JSON、文本清单或组件 ID。');
        return;
      }
      const byId = new Map(CAT.items.map((x) => [x.id, x]));
      const byLibName = new Map(CAT.items.map((x) => [CAT.libraries[x.library].name.toLowerCase() + '::' + x.name.toLowerCase(), x.id]));
      const byName = new Map();
      for (const it of CAT.items) {
        const k = it.name.toLowerCase();
        if (!byName.has(k)) byName.set(k, it.id);
      }
      const next = {};
      let matchedKeep = 0, matchedDrop = 0;

      // 1. Try JSON payload first
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          const keepArr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.keep) ? parsed.keep : []);
          const dropArr = !Array.isArray(parsed) && Array.isArray(parsed.drop) ? parsed.drop : [];
          for (const entry of keepArr) {
            const id = typeof entry === 'string' ? entry : (entry && entry.id);
            if (id && byId.has(id)) { next[id] = 'keep'; matchedKeep++; }
          }
          for (const entry of dropArr) {
            const id = typeof entry === 'string' ? entry : (entry && entry.id);
            if (id && byId.has(id)) { next[id] = 'drop'; matchedDrop++; }
          }
        } catch {}
      }

      // 2. Fall back to text report or ID list parsing
      if (matchedKeep === 0 && matchedDrop === 0) {
        let mode = 'keep';
        for (const rawLine of trimmed.split(/\\r?\\n/)) {
          const line = rawLine.trim();
          if (!line) continue;
          if (/^###.*排除|不要|^DROP\\b/i.test(line)) { mode = 'drop'; }
          else if (/^###.*保留|要|^KEEP\\b/i.test(line)) { mode = 'keep'; }

          const m = line.match(/^[-*]\\s*([^(]+?)\\s*\\(\\d+\\)\\s*:\\s*(.+)$/);
          if (m) {
            const libKey = m[1].trim().toLowerCase();
            for (const part of m[2].split(/[,，]/)) {
              const nm = part.trim().toLowerCase();
              const id = byLibName.get(libKey + '::' + nm) || byName.get(nm);
              if (id) {
                next[id] = mode;
                if (mode === 'keep') matchedKeep++; else matchedDrop++;
              }
            }
            continue;
          }
          for (const tok of line.replace(/^(KEEP|DROP)\\s*(\\(\\d+\\))?\\s*:/i, '').split(/[\\s,;，；]+/)) {
            const id = tok.trim();
            if (byId.has(id)) {
              next[id] = mode;
              if (mode === 'keep') matchedKeep++; else matchedDrop++;
            }
          }
        }
      }

      if (matchedKeep === 0 && matchedDrop === 0) {
        setExportStatus('warn', '未能识别有效组件，请确认粘贴的是本看板导出的 JSON、文本清单或组件 ID。');
        return;
      }
      decisions = next;
      saveDecisions();
      state.exportTab = 'text';
      renderGrid();
      refreshExportPanel(true);
      setExportStatus('ok', '✓ 已成功恢复勾选：保留 ' + matchedKeep + ' 个，排除 ' + matchedDrop + ' 个！');
      toast('已恢复 ' + (matchedKeep + matchedDrop) + ' 项组件选择');
    }

    // Init group select
    const gs = document.getElementById('group-select');
    gs.innerHTML = '<option value="all">全部功能分类 (' + CAT.total + ')</option>' +
      Object.entries(CAT.groups).map(([k, lbl]) => {
        const cnt = CAT.items.filter((x) => x.group === k).length;
        return '<option value="' + k + '">' + esc(lbl) + ' (' + cnt + ')</option>';
      }).join('');

    // Wire events
    document.getElementById('lib-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-lib]'); if (!b) return;
      state.lib = b.dataset.lib; state.limit = 48; renderGrid();
    });
    document.getElementById('group-select').addEventListener('change', (e) => { state.group = e.target.value; state.limit = 48; renderGrid(); });
    document.getElementById('status-select').addEventListener('change', (e) => { state.status = e.target.value; state.limit = 48; renderGrid(); });
    document.getElementById('search-input').addEventListener('input', (e) => { state.query = e.target.value; state.limit = 48; renderGrid(); });

    document.getElementById('btn-preset-rec').addEventListener('click', () => {
      for (const it of CAT.items) { if (it.recommended) decisions[it.id] = 'keep'; }
      saveDecisions(); renderGrid(); refreshExportPanel(false);
      toast('已预选全部 ' + CAT.items.filter((x) => x.recommended).length + ' 个旗舰精选组件，可继续增删');
    });
    document.getElementById('btn-batch-keep').addEventListener('click', () => {
      const list = getFiltered();
      for (const it of list) decisions[it.id] = 'keep';
      saveDecisions(); renderGrid(); refreshExportPanel(false);
      toast('已将当前筛选的 ' + list.length + ' 个组件全部标记为「要」');
    });
    document.getElementById('btn-batch-drop').addEventListener('click', () => {
      const list = getFiltered();
      for (const it of list) decisions[it.id] = 'drop';
      saveDecisions(); renderGrid(); refreshExportPanel(false);
      toast('已将当前筛选的 ' + list.length + ' 个组件全部标记为「不要」');
    });
    document.getElementById('btn-reset-all').addEventListener('click', () => {
      decisions = {}; saveDecisions(); renderGrid(); refreshExportPanel(false);
      toast('已清空全部选择');
    });
    document.getElementById('btn-load-more').addEventListener('click', () => { state.limit += 48; renderGrid(); });
    document.getElementById('btn-load-all').addEventListener('click', () => { state.limit = 9999; renderGrid(); });

    // Card Keep/Drop + Interactive Stage Demos
    const gridEl = document.getElementById('card-grid');
    gridEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (btn) {
        const id = btn.dataset.id, act = btn.dataset.act;
        decisions[id] = decisions[id] === act ? '' : act;
        if (!decisions[id]) delete decisions[id];
        saveDecisions();
        const card = btn.closest('.card');
        if (card) {
          card.classList.toggle('is-keep', decisions[id] === 'keep');
          card.classList.toggle('is-drop', decisions[id] === 'drop');
        }
        renderStatsAndTabs();
        if (state.status !== 'all') renderGrid();
        refreshExportPanel(true);
        return;
      }
      const isl = e.target.closest('[data-island]');
      if (isl) { isl.classList.toggle('open'); return; }
      const sw = e.target.closest('[data-sw]');
      if (sw) { const on = sw.classList.toggle('on'); sw.setAttribute('aria-checked', String(on)); return; }
      const tb = e.target.closest('[data-tabs] b');
      if (tb) { tb.parentElement.querySelectorAll('b').forEach((x) => x.classList.remove('on')); tb.classList.add('on'); return; }
      const dr = e.target.closest('[data-dr]');
      if (dr) { const s = dr.querySelector('.v-drawer-sub'); if (s) s.textContent = s.textContent.includes('展开') ? '已展开内容视图 ✓（再点收起）' : '点击展开/收起交互面板 ▾'; return; }
      const rp = e.target.closest('[data-ripple]');
      if (rp) {
        const r = rp.getBoundingClientRect(), d = document.createElement('span');
        d.className = 'v-rip'; d.style.width = d.style.height = Math.max(r.width, r.height) + 'px';
        d.style.left = (e.clientX - r.left - Math.max(r.width, r.height) / 2) + 'px';
        d.style.top = (e.clientY - r.top - Math.max(r.width, r.height) / 2) + 'px';
        rp.appendChild(d); setTimeout(() => d.remove(), 580); return;
      }
      const scr = e.target.closest('[data-scramble]');
      if (scr) {
        const tgt = scr.dataset.scramble, g = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#*';
        let f = 0; const iv = setInterval(() => { f++; scr.textContent = Array.from(tgt).map((c, i) => i < f ? c : g[Math.floor(Math.random() * g.length)]).join(''); if (f >= tgt.length) clearInterval(iv); }, 32);
      }
    });

    gridEl.addEventListener('pointermove', (e) => {
      const tilt = e.target.closest('[data-tilt]');
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        tilt.style.transform = 'perspective(460px) rotateX(' + (((e.clientY - r.top) / r.height - 0.5) * -18).toFixed(1) + 'deg) rotateY(' + (((e.clientX - r.left) / r.width - 0.5) * 18).toFixed(1) + 'deg)';
      }
      const spot = e.target.closest('[data-spot]');
      if (spot) { const r = spot.getBoundingClientRect(); spot.style.setProperty('--mx', (e.clientX - r.left) + 'px'); spot.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
      const mag = e.target.closest('[data-magnet]');
      if (mag) { const r = mag.getBoundingClientRect(); mag.style.transform = 'translate(' + ((e.clientX - (r.left + r.width / 2)) * 0.25).toFixed(1) + 'px,' + ((e.clientY - (r.top + r.height / 2)) * 0.3).toFixed(1) + 'px)'; }
      const bot = e.target.closest('[data-bot]');
      if (bot) {
        const r = bot.getBoundingClientRect();
        const dx = Math.max(-3, Math.min(3, (e.clientX - (r.left + r.width / 2)) / 12));
        const dy = Math.max(-3, Math.min(3, (e.clientY - (r.top + r.height / 2)) / 12));
        bot.querySelectorAll('.v-bot-eye i').forEach((p) => { p.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; });
      }
    });
    gridEl.addEventListener('pointerout', (e) => {
      const el = e.target.closest('[data-tilt],[data-magnet]');
      if (el) el.style.transform = 'none';
    });

    // Inline Export Drawer controls
    const exportPanel = document.getElementById('export-panel');
    const exportTa = document.getElementById('export-text');

    document.getElementById('btn-open-export').addEventListener('click', () => {
      const wasHidden = exportPanel.hidden;
      exportPanel.hidden = false;
      if (state.exportTab === 'import') state.exportTab = 'text';
      refreshExportPanel(false);
      try { exportPanel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch {}
      if (wasHidden) selectTextarea(exportTa);
    });
    document.getElementById('btn-close-export').addEventListener('click', () => {
      exportPanel.hidden = true;
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !exportPanel.hidden) exportPanel.hidden = true;
    });
    document.getElementById('export-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-export-tab]'); if (!b) return;
      state.exportTab = b.dataset.exportTab;
      refreshExportPanel(false);
      if (state.exportTab !== 'import') selectTextarea(exportTa);
      else exportTa.focus();
    });
    document.getElementById('btn-select-export').addEventListener('click', () => {
      selectTextarea(exportTa);
      setExportStatus('ok', '已全选下方全部内容，直接按 Ctrl+C（Mac 按 ⌘+C）即可复制！');
      toast('已全选下方内容，按 Ctrl+C / ⌘+C 复制');
    });
    document.getElementById('btn-copy-export').addEventListener('click', () => {
      const label = state.exportTab === 'json' ? 'JSON 筛选清单' : state.exportTab === 'ids' ? '组件 ID 清单' : '组件筛选文本清单';
      copyFromTextarea(exportTa, label);
    });
    document.getElementById('link-download-json').addEventListener('click', () => {
      if (isEmbeddedFrame) {
        state.exportTab = 'json';
        refreshExportPanel(true);
        selectTextarea(exportTa);
        setExportStatus('warn', '已尝试下载 my-selected-components.json；若预览窗口拦截文件下载，下方已自动切换为完整 JSON 并全选，按 Ctrl+C（Mac 按 ⌘+C）即可直接复制！');
        toast('已尝试下载 JSON（如被沙盒拦截，可直接 Ctrl+C 复制下方 JSON）', 4200);
      } else {
        setExportStatus('ok', '✓ 已触发下载 my-selected-components.json（也可随时在「JSON 完整格式」标签直接复制）。');
        toast('已触发下载 my-selected-components.json');
      }
    });
    document.getElementById('link-download-txt').addEventListener('click', () => {
      if (isEmbeddedFrame) {
        state.exportTab = 'text';
        refreshExportPanel(true);
        selectTextarea(exportTa);
        setExportStatus('warn', '已尝试下载 my-selected-components.txt；若预览窗口拦截文件下载，下方已全选完整文本清单，按 Ctrl+C（Mac 按 ⌘+C）即可直接复制！');
        toast('已尝试下载 TXT（如被沙盒拦截，可直接 Ctrl+C 复制下方文本）', 4200);
      } else {
        setExportStatus('ok', '✓ 已触发下载 my-selected-components.txt。');
        toast('已触发下载 my-selected-components.txt');
      }
    });
    document.getElementById('btn-apply-import').addEventListener('click', () => {
      applyImportFromText(exportTa.value);
    });

    renderGrid();
  })();
  </script>
</body>
</html>
`;

const outDocs = path.join(ROOT, 'docs/picker.html');
fs.writeFileSync(outDocs, HTML, 'utf8');
console.log('Built docs/picker.html (' + Buffer.byteLength(HTML) + ' bytes, ' + CATALOG.total + ' components)');
