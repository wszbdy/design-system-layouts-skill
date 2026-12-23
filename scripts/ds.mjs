#!/usr/bin/env node
/**
 * design-system-layouts deterministic engine (zero external deps, Node >= 18).
 * Commands:
 *   spec [system]
 *   emit <system> [--format css|tailwind|scss|ts|json] [--out <file>]
 *   audit <system> <path...> [--format text|json] [--max-issues N] [--snap-max-delta N] [--root-px 16] [--fix] [--apply]
 *   effects [library|slot|palettes|fonts|styles] [--format text|json]
 *   compose [scenario] [--system auto|<id>] [--style auto|apple-minimal|studio-showcase] [--mood subtle|balanced|expressive] [--theme light|dark|auto] [--palette auto|<id>] [--font auto|<id>] [--library all|<lib>] [--seed N] [--format text|json]
 *   generate [scenario] [--system auto|<id>] [--style auto|apple-minimal|studio-showcase] [--mood ...] [--theme ...] [--palette auto|<id>] [--font auto|<id>] [--no-webfonts] [--brand "..."] [--title "..."] [--out <file.html>] [--audit]
 *   check-dom <url-or-file> <system> [--breakpoints a,b]
 *   init-hook <system> [--dir <workspace>]
 *   self-test
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { SLOT_ORDER, STYLE_ORDER, PALETTE_ORDER, FONT_ORDER, composeRecipe, evaluateRecipe, generateSiteHtml } from './composer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(__dirname, '..');
const SPECS_PATH = path.join(SKILL_ROOT, 'specs.json');
const EFFECTS_PATH = path.join(SKILL_ROOT, 'effects.json');
const SKILL_MD_PATH = path.join(SKILL_ROOT, 'SKILL.md');

const SPECS = JSON.parse(fs.readFileSync(SPECS_PATH, 'utf8'));
const EFFECTS = fs.existsSync(EFFECTS_PATH) ? JSON.parse(fs.readFileSync(EFFECTS_PATH, 'utf8')) : null;

function resolveSystem(input) {
  if (!input) return null;
  const key = String(input).trim().toLowerCase();
  for (const sys of Object.values(SPECS.systems)) {
    if (sys.id === key || (sys.aliases && sys.aliases.includes(key))) return sys;
  }
  return null;
}

function parseFlags(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        flags[a.slice(2)] = argv[++i];
      } else {
        flags[a.slice(2)] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function getAllowedMaps(sys) {
  const posMap = new Map(); // px -> { name, css }
  for (const [name, info] of Object.entries(sys.spacing)) {
    posMap.set(info.px, { name, css: info.css, px: info.px });
  }
  const negMap = new Map();
  for (const [name, info] of Object.entries(sys.negativeSpacing || {})) {
    negMap.set(info.px, { name, css: info.css, px: info.px });
  }
  const posVals = [...posMap.keys()].sort((a, b) => a - b);
  const negVals = [...negMap.keys()].sort((a, b) => b - a);
  const maxPos = posVals[posVals.length - 1] ?? 64;
  const minNeg = negVals.length ? negVals[negVals.length - 1] : 0;
  return { posMap, negMap, posVals, negVals, maxPos, minNeg };
}

function nearestToken(val, sys, maps, snapMaxDelta) {
  if (val === 0) return { ok: true };
  if (val > 0) {
    if (maps.posMap.has(val)) return { ok: true };
    if (val > maps.maxPos) {
      return { ok: false, kind: 'layout-offset', px: val };
    }
    let best = maps.posVals[0];
    let bestD = Infinity;
    for (const c of maps.posVals) {
      if (c === 0) continue;
      const d = Math.abs(c - val);
      if (d < bestD || (d === bestD && c > best)) {
        bestD = d;
        best = c;
      }
    }
    const tok = maps.posMap.get(best);
    return {
      ok: false,
      kind: bestD <= snapMaxDelta ? 'off-scale' : 'off-scale-large',
      px: val,
      suggestPx: best,
      suggestToken: tok.css,
      delta: bestD
    };
  } else {
    // Negative value
    if (maps.negMap.has(val)) return { ok: true };
    const absV = Math.abs(val);
    // Systems without explicit negative tokens: allow negative mirror only if user explicitly opts in? No — check against negative scale or flag
    if (maps.negVals.length > 0) {
      if (val < maps.minNeg) return { ok: false, kind: 'layout-offset', px: val };
      let best = maps.negVals[0];
      let bestD = Infinity;
      for (const c of maps.negVals) {
        const d = Math.abs(c - val);
        if (d < bestD) { bestD = d; best = c; }
      }
      const tok = maps.negMap.get(best);
      return {
        ok: false,
        kind: bestD <= snapMaxDelta ? 'off-scale' : 'off-scale-large',
        px: val,
        suggestPx: best,
        suggestToken: tok.css,
        delta: bestD
      };
    } else {
      // No formal negative tokens: mirror positive scale for compliance check, never auto-replace with non-existent negative var
      if (maps.posMap.has(absV)) return { ok: true };
      if (absV > maps.maxPos) return { ok: false, kind: 'layout-offset', px: val };
      let best = maps.posVals[0];
      let bestD = Infinity;
      for (const c of maps.posVals) {
        if (c === 0) continue;
        const d = Math.abs(c - absV);
        if (d < bestD) { bestD = d; best = c; }
      }
      const tok = maps.posMap.get(best);
      return {
        ok: false,
        kind: bestD <= snapMaxDelta ? 'off-scale' : 'off-scale-large',
        px: val,
        suggestPx: -best,
        suggestToken: `calc(-1 * var(${tok.css}))`,
        delta: bestD
      };
    }
  }
}

/* ---------- Comment stripping preserving exact offsets & line numbers ---------- */
function stripCommentsPreserveOffsets(src, allowLineComments) {
  const out = src.split('');
  let i = 0;
  const n = src.length;
  let inStr = null;
  while (i < n) {
    const ch = src[i];
    const next = src[i + 1];
    if (inStr) {
      if (ch === '\\' && i + 1 < n) { i += 2; continue; }
      if (ch === inStr) inStr = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || (allowLineComments && ch === '`')) {
      inStr = ch;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      out[i] = ' '; out[i + 1] = ' '; i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] !== '\n' && src[i] !== '\r') out[i] = ' ';
        i++;
      }
      if (i + 1 < n) { out[i] = ' '; out[i + 1] = ' '; i += 2; }
      continue;
    }
    if (allowLineComments && ch === '/' && next === '/') {
      while (i < n && src[i] !== '\n' && src[i] !== '\r') { out[i] = ' '; i++; }
      continue;
    }
    i++;
  }
  return out.join('');
}

function buildLineIndex(src) {
  const starts = [0];
  for (let i = 0; i < src.length; i++) {
    if (src[i] === '\n') starts.push(i + 1);
  }
  return (offset) => {
    let lo = 0, hi = starts.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (starts[mid] <= offset) lo = mid + 1;
      else hi = mid - 1;
    }
    return hi + 1;
  };
}

/**
 * Strip functional expressions like calc(...), var(...), env(...), min(...), max(...), clamp(...)
 * preserving offsets so remaining standalone px/rem literals can be safely inspected & replaced.
 */
function maskCssFunctions(val) {
  const out = val.split('');
  const fnRe = /\b(?:calc|var|env|min|max|clamp|attr)\s*\(/gi;
  let m;
  while ((m = fnRe.exec(val)) !== null) {
    let depth = 0;
    let i = m.index;
    while (i < val.length) {
      if (val[i] === '(') depth++;
      else if (val[i] === ')') {
        depth--;
        if (depth === 0) { out[i] = ' '; i++; break; }
      }
      if (val[i] !== '\n' && val[i] !== '\r') out[i] = ' ';
      i++;
    }
    fnRe.lastIndex = i;
  }
  return out.join('');
}

/* ---------- File Discovery ---------- */
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'cache', '.turbo', 'coverage']);
const SUPPORTED_EXTS = new Set(['.css', '.scss', '.less', '.html', '.htm', '.tsx', '.jsx', '.ts', '.js']);

function collectFiles(targets) {
  const files = [];
  function walk(p) {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isFile()) {
      if (SUPPORTED_EXTS.has(path.extname(p).toLowerCase())) files.push(p);
      return;
    }
    if (st.isDirectory()) {
      for (const ent of fs.readdirSync(p, { withFileTypes: true })) {
        if (ent.isDirectory()) {
          if (!SKIP_DIRS.has(ent.name)) walk(path.join(p, ent.name));
        } else if (SUPPORTED_EXTS.has(path.extname(ent.name).toLowerCase())) {
          files.push(path.join(p, ent.name));
        }
      }
    }
  }
  for (const t of targets) walk(path.resolve(t));
  return files;
}

/* ---------- Audit Engine ---------- */
const CSS_SPACING_RE = /(?:^|[;{\s])(padding(?:-(?:top|right|bottom|left|inline(?:-(?:start|end))?|block(?:-(?:start|end))?))?|margin(?:-(?:top|right|bottom|left|inline(?:-(?:start|end))?|block(?:-(?:start|end))?))?|gap|row-gap|column-gap)\s*:\s*([^;{}]+)/gi;
const CSS_MEDIA_RE = /@media\s*([^{]+)\{/gi;
const CSS_HIT_RULE_RE = /([^{};@]+)\{([^{}]+)\}/g;
const INTERACTIVE_SEL_RE = /(?:^|[\s,>+~])(?:button|a(?![a-z-])|input|select|\.btn\b|\.button\b|\[role=["']?button["']?\])/i;
const TSX_SPACING_PROP_RE = /\b(padding(?:Top|Right|Bottom|Left|Inline(?:Start|End)?|Block(?:Start|End)?)?|margin(?:Top|Right|Bottom|Left|Inline(?:Start|End)?|Block(?:Start|End)?)?|gap|rowGap|columnGap)\s*:\s*(?:(-?\d+(?:\.\d+)?)\b|(["'])([^"'`]+)\3)/g;

function getAllowedBreakpoints(sys) {
  const set = new Set();
  for (const bp of Object.values(sys.breakpoints)) {
    if (typeof bp.min === 'number' && bp.min > 0) set.add(bp.min);
    if (typeof bp.max === 'number' && bp.max > 0) {
      set.add(bp.max);
      set.add(bp.max + 1);
    }
  }
  if (sys.heightBreakpoints) {
    for (const v of Object.values(sys.heightBreakpoints)) set.add(v);
  }
  return set;
}

function isAllowedBreakpoint(px, allowedSet) {
  for (const bp of allowedSet) {
    if (Math.abs(px - bp) <= 1) return true; // allow bp, bp-1, bp-0.02
  }
  return false;
}

function auditFile(filePath, sys, opts) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const ext = path.extname(filePath).toLowerCase();
  const isScript = ext === '.tsx' || ext === '.jsx' || ext === '.ts' || ext === '.js';
  const isHtml = ext === '.html' || ext === '.htm';
  const lineAt = buildLineIndex(raw);
  const maps = getAllowedMaps(sys);
  const allowedBps = getAllowedBreakpoints(sys);

  const stats = { decls: 0, literals: 0 };
  const issues = [];
  const edits = []; // { start, end, from, to, line, prop }

  function checkCssChunk(chunk, baseOffset, allowLineComments) {
    const clean = stripCommentsPreserveOffsets(chunk, allowLineComments);

    // 1. Spacing declarations
    CSS_SPACING_RE.lastIndex = 0;
    let m;
    while ((m = CSS_SPACING_RE.exec(clean)) !== null) {
      const prop = m[1];
      const valRaw = m[2];
      const valOffset = baseOffset + m.index + m[0].length - valRaw.length;
      stats.decls++;
      const masked = maskCssFunctions(valRaw);
      const numRe = /(-?\d+(?:\.\d+)?)(px|rem)\b/gi;
      let nm;
      while ((nm = numRe.exec(masked)) !== null) {
        const rawNum = parseFloat(nm[1]);
        const unit = nm[2].toLowerCase();
        const px = unit === 'rem' ? Math.round(rawNum * opts.rootPx * 100) / 100 : rawNum;
        stats.literals++;
        const res = nearestToken(px, sys, maps, opts.snapMaxDelta);
        if (!res.ok) {
          const absStart = valOffset + nm.index;
          const absEnd = absStart + nm[0].length;
          const line = lineAt(absStart);
          issues.push({
            file: filePath,
            line,
            prop,
            kind: res.kind,
            value: nm[0],
            px,
            suggestPx: res.suggestPx,
            suggestToken: res.suggestToken
          });
          if (res.kind === 'off-scale' && unit === 'px' && typeof res.suggestPx === 'number') {
            edits.push({
              start: absStart,
              end: absEnd,
              from: nm[0],
              to: `${res.suggestPx}px`,
              line,
              prop
            });
          }
        }
      }
    }

    // 2. @media breakpoints
    CSS_MEDIA_RE.lastIndex = 0;
    while ((m = CSS_MEDIA_RE.exec(clean)) !== null) {
      const expr = m[1];
      const exprOff = baseOffset + m.index;
      const bpRe = /(?:min|max)-width\s*:\s*(\d+(?:\.\d+)?)(px|rem|em)/gi;
      let bm;
      while ((bm = bpRe.exec(expr)) !== null) {
        const val = parseFloat(bm[1]);
        const unit = bm[2].toLowerCase();
        const px = unit === 'px' ? val : Math.round(val * opts.rootPx);
        if (!isAllowedBreakpoint(px, allowedBps)) {
          issues.push({
            file: filePath,
            line: lineAt(exprOff),
            prop: '@media',
            kind: 'media-mismatch',
            value: bm[0],
            px,
            suggestToken: `valid: ${[...allowedBps].sort((a, b) => a - b).join('/')}`
          });
        }
      }
    }

    // 3. Interactive hit-target height advisory
    if (opts.checkHitTargets) {
      CSS_HIT_RULE_RE.lastIndex = 0;
      while ((m = CSS_HIT_RULE_RE.exec(clean)) !== null) {
        const sel = m[1].trim();
        if (!INTERACTIVE_SEL_RE.test(sel)) continue;
        const body = m[2];
        const hm = /(?:^|[;\s])(?:min-)?height\s*:\s*(\d+(?:\.\d+)?)px\b/i.exec(body);
        if (hm) {
          const h = parseFloat(hm[1]);
          const minDesktop = sys.hitTarget.desktop || sys.hitTarget.touch;
          if (h > 0 && h < minDesktop) {
            issues.push({
              file: filePath,
              line: lineAt(baseOffset + m.index),
              prop: sel.slice(0, 40),
              kind: 'hit-warn',
              value: `${h}px`,
              px: h,
              suggestPx: minDesktop,
              suggestToken: `min ${minDesktop}px (touch ${sys.hitTarget.touch}px)`
            });
          }
        }
      }
    }
  }

  if (isHtml) {
    // <style>...</style>
    const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
    let sm;
    while ((sm = styleRe.exec(raw)) !== null) {
      const innerOff = sm.index + sm[0].indexOf(sm[1]);
      checkCssChunk(sm[1], innerOff, false);
    }
    // style="..."
    const inlineRe = /\bstyle\s*=\s*(["'])([^"']+)\1/gi;
    while ((sm = inlineRe.exec(raw)) !== null) {
      const innerOff = sm.index + sm[0].indexOf(sm[2]);
      checkCssChunk(sm[2], innerOff, false);
    }
  } else if (isScript) {
    const clean = stripCommentsPreserveOffsets(raw, true);
    TSX_SPACING_PROP_RE.lastIndex = 0;
    let m;
    while ((m = TSX_SPACING_PROP_RE.exec(clean)) !== null) {
      const prop = m[1];
      stats.decls++;
      if (m[2] !== undefined) {
        // Numeric literal e.g. padding: 14
        const px = parseFloat(m[2]);
        const numOff = m.index + m[0].lastIndexOf(m[2]);
        stats.literals++;
        const res = nearestToken(px, sys, maps, opts.snapMaxDelta);
        if (!res.ok) {
          const line = lineAt(numOff);
          issues.push({
            file: filePath,
            line,
            prop,
            kind: res.kind,
            value: String(px),
            px,
            suggestPx: res.suggestPx,
            suggestToken: res.suggestToken
          });
          if (res.kind === 'off-scale' && typeof res.suggestPx === 'number') {
            edits.push({
              start: numOff,
              end: numOff + m[2].length,
              from: m[2],
              to: String(res.suggestPx),
              line,
              prop
            });
          }
        }
      } else if (m[4] !== undefined) {
        // String literal e.g. padding: "12px 18px"
        const strVal = m[4];
        const strOff = m.index + m[0].indexOf(strVal);
        const masked = maskCssFunctions(strVal);
        const numRe = /(-?\d+(?:\.\d+)?)(px|rem)\b/gi;
        let nm;
        while ((nm = numRe.exec(masked)) !== null) {
          const rawNum = parseFloat(nm[1]);
          const unit = nm[2].toLowerCase();
          const px = unit === 'rem' ? Math.round(rawNum * opts.rootPx * 100) / 100 : rawNum;
          stats.literals++;
          const res = nearestToken(px, sys, maps, opts.snapMaxDelta);
          if (!res.ok) {
            const absStart = strOff + nm.index;
            const line = lineAt(absStart);
            issues.push({
              file: filePath,
              line,
              prop,
              kind: res.kind,
              value: nm[0],
              px,
              suggestPx: res.suggestPx,
              suggestToken: res.suggestToken
            });
            if (res.kind === 'off-scale' && unit === 'px' && typeof res.suggestPx === 'number') {
              edits.push({
                start: absStart,
                end: absStart + nm[0].length,
                from: nm[0],
                to: `${res.suggestPx}px`,
                line,
                prop
              });
            }
          }
        }
      }
    }
  } else {
    checkCssChunk(raw, 0, ext === '.scss' || ext === '.less');
  }

  return { raw, stats, issues, edits };
}

function applyEdits(raw, edits) {
  if (!edits.length) return raw;
  const sorted = [...edits].sort((a, b) => b.start - a.start);
  let out = raw;
  for (const e of sorted) {
    out = out.slice(0, e.start) + e.to + out.slice(e.end);
  }
  return out;
}

/* ---------- Emitters ---------- */
function emitTokens(sys, format) {
  const fmt = (format || 'css').toLowerCase();
  if (fmt === 'json') {
    return JSON.stringify(sys, null, 2) + '\n';
  }
  if (fmt === 'css') {
    const lines = [`/* ${sys.name} (${sys.url}) — generated by ds.mjs */`, ':root {'];
    for (const [k, v] of Object.entries(sys.spacing)) {
      lines.push(`  ${v.css}: ${v.px}px;`);
      if (v.cssV) lines.push(`  ${v.cssV}: ${v.px}px;`);
    }
    for (const [k, v] of Object.entries(sys.negativeSpacing || {})) {
      lines.push(`  ${v.css}: ${v.px}px;`);
    }
    for (const [k, v] of Object.entries(sys.layoutTokens || {})) {
      lines.push(`  ${v.css}: ${v.px}px;`);
    }
    lines.push('}');
    const bpLine = Object.entries(sys.breakpoints)
      .map(([k, b]) => `${k}: ${b.min}px${b.cols ? ` (${b.cols}col)` : ''}`)
      .join(' | ');
    lines.push(`/* Breakpoints: ${bpLine} */`);
    return lines.join('\n') + '\n';
  }
  if (fmt === 'tailwind') {
    const lines = [`/* ${sys.name} Tailwind v4 @theme — generated by ds.mjs */`, '@theme {'];
    for (const [k, v] of Object.entries(sys.spacing)) {
      const slug = k.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      lines.push(`  --spacing-${sys.id}-${slug}: ${v.px}px;`);
    }
    for (const [k, b] of Object.entries(sys.breakpoints)) {
      if (b.min > 0) lines.push(`  --breakpoint-${k}: ${b.min}px;`);
    }
    lines.push('}');
    return lines.join('\n') + '\n';
  }
  if (fmt === 'scss') {
    const lines = [`// ${sys.name} SCSS tokens — generated by ds.mjs`];
    for (const [k, v] of Object.entries(sys.spacing)) {
      const slug = k.replace(/\./g, '-');
      lines.push(`$${sys.id}-${slug}: ${v.px}px;`);
    }
    for (const [k, v] of Object.entries(sys.negativeSpacing || {})) {
      const slug = k.replace(/\./g, '-');
      lines.push(`$${sys.id}-${slug}: ${v.px}px;`);
    }
    for (const [k, v] of Object.entries(sys.layoutTokens || {})) {
      lines.push(`$${sys.id}-${k}: ${v.px}px;`);
    }
    return lines.join('\n') + '\n';
  }
  if (fmt === 'ts') {
    const obj = {
      id: sys.id,
      name: sys.name,
      base: sys.base,
      spacing: Object.fromEntries(Object.entries(sys.spacing).map(([k, v]) => [k, v.px])),
      negativeSpacing: Object.fromEntries(Object.entries(sys.negativeSpacing || {}).map(([k, v]) => [k, v.px])),
      layout: Object.fromEntries(Object.entries(sys.layoutTokens || {}).map(([k, v]) => [k, v.px])),
      breakpoints: sys.breakpoints,
      hitTarget: sys.hitTarget
    };
    return `// ${sys.name} TS tokens — generated by ds.mjs\nexport const ${sys.id}Tokens = ${JSON.stringify(obj, null, 2)} as const;\n`;
  }
  throw new Error(`Unsupported format: ${format}. Use css|tailwind|scss|ts|json.`);
}

/* ---------- Commands ---------- */
function cmdSpec(pos) {
  if (!pos[0] || pos[0] === 'all') {
    for (const s of Object.values(SPECS.systems)) {
      const vals = Object.values(s.spacing).map((x) => x.px).join(',');
      const bps = Object.entries(s.breakpoints).map(([k, b]) => `${k}:${b.min}`).join(',');
      console.log(`${s.id.padEnd(9)} | base=${s.base}${s.unit} | scale=[${vals}] | bp=[${bps}] | hit=${s.hitTarget.touch}${s.unit}`);
    }
    return 0;
  }
  const sys = resolveSystem(pos[0]);
  if (!sys) { console.error(`Unknown system: ${pos[0]}`); return 2; }
  const vals = Object.entries(sys.spacing).map(([k, v]) => `${k}=${v.px}(${v.css})`).join(', ');
  const bps = Object.entries(sys.breakpoints)
    .map(([k, b]) => `${k}:${b.min}${b.max ? `-${b.max}` : '+'}${b.cols ? `/${b.cols}col` : ''}${b.margin !== undefined ? `/m${b.margin}` : ''}`)
    .join(', ');
  console.log(`${sys.name} [${sys.id}] ${sys.url}`);
  console.log(`spacing: ${vals}`);
  if (Object.keys(sys.negativeSpacing || {}).length) {
    console.log(`negative: ${Object.entries(sys.negativeSpacing).map(([k, v]) => `${k}=${v.px}`).join(', ')}`);
  }
  console.log(`breakpoints: ${bps}`);
  console.log(`hitTarget: ${JSON.stringify(sys.hitTarget)} | readableMax: ${sys.readableMaxWidth}px`);
  for (const r of sys.rules) console.log(`- ${r}`);
  return 0;
}

function cmdEmit(pos, flags) {
  const sys = resolveSystem(pos[0]);
  if (!sys) { console.error(`Unknown system: ${pos[0]}`); return 2; }
  const out = emitTokens(sys, flags.format || 'css');
  if (flags.out) {
    const dest = path.resolve(flags.out);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, out, 'utf8');
    console.log(`Emitted ${sys.id} (${flags.format || 'css'}) -> ${dest} (${Buffer.byteLength(out)} bytes)`);
  } else {
    process.stdout.write(out);
  }
  return 0;
}

function cmdAudit(pos, flags) {
  const t0 = performance.now();
  const sys = resolveSystem(pos[0]);
  if (!sys) { console.error(`Unknown system: ${pos[0]}`); return 2; }
  const targets = pos.slice(1);
  if (!targets.length) { console.error('Usage: ds.mjs audit <system> <path...>'); return 2; }

  const files = collectFiles(targets);
  const opts = {
    snapMaxDelta: flags['snap-max-delta'] ? Number(flags['snap-max-delta']) : 4,
    rootPx: flags['root-px'] ? Number(flags['root-px']) : 16,
    checkHitTargets: flags['no-hit-check'] ? false : true
  };
  const maxIssues = flags['max-issues'] === 'all' ? Infinity : Number(flags['max-issues'] || 15);
  const wantFix = Boolean(flags.fix);
  const wantApply = Boolean(flags.apply);

  let totalDecls = 0, totalLiterals = 0;
  const allIssues = [];
  const allEdits = [];
  let fixedCount = 0;
  let fixedFiles = 0;

  for (const f of files) {
    const r = auditFile(f, sys, opts);
    totalDecls += r.stats.decls;
    totalLiterals += r.stats.literals;
    allIssues.push(...r.issues);
    if (wantFix && r.edits.length) {
      fixedCount += r.edits.length;
      fixedFiles++;
      for (const e of r.edits) allEdits.push({ file: f, ...e });
      if (wantApply) {
        fs.writeFileSync(f, applyEdits(r.raw, r.edits), 'utf8');
      }
    }
  }

  const elapsedMs = Math.round(performance.now() - t0);
  const counts = { 'off-scale': 0, 'off-scale-large': 0, 'layout-offset': 0, 'media-mismatch': 0, 'hit-warn': 0 };
  for (const it of allIssues) counts[it.kind] = (counts[it.kind] || 0) + 1;
  const hardErrors = counts['off-scale'] + counts['off-scale-large'] + counts['media-mismatch'];

  if (flags.format === 'json') {
    console.log(JSON.stringify({
      system: sys.id,
      elapsedMs,
      files: files.length,
      decls: totalDecls,
      literals: totalLiterals,
      counts,
      fixable: wantFix ? fixedCount : undefined,
      applied: wantFix && wantApply ? true : undefined,
      issues: allIssues.slice(0, maxIssues)
    }, null, 2));
    return hardErrors > 0 ? 1 : 0;
  }

  if (allIssues.length === 0) {
    console.log(`OK [${sys.id}] files=${files.length} decls=${totalDecls} literals=${totalLiterals} (${elapsedMs}ms)`);
    return 0;
  }

  console.log(
    `[audit:${sys.id}] files=${files.length} decls=${totalDecls} literals=${totalLiterals} ` +
    `off-scale=${counts['off-scale'] + counts['off-scale-large']} media=${counts['media-mismatch']} ` +
    `layout-offset=${counts['layout-offset']} hit-warn=${counts['hit-warn']} (${elapsedMs}ms)`
  );

  // Compact frequency table for off-scale spacing values
  const freq = new Map();
  for (const it of allIssues) {
    if (it.kind !== 'off-scale' && it.kind !== 'off-scale-large') continue;
    const k = `${it.value} -> ${it.suggestPx}px (${it.suggestToken})`;
    const entry = freq.get(k) || { count: 0, samples: [] };
    entry.count++;
    if (entry.samples.length < 3) entry.samples.push(`${path.basename(it.file)}:L${it.line}`);
    freq.set(k, entry);
  }
  const topFreq = [...freq.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, maxIssues);
  if (topFreq.length) {
    console.log('Top off-scale spacing:');
    for (const [label, info] of topFreq) {
      console.log(`  x${String(info.count).padEnd(3)} ${label}  [${info.samples.join(', ')}]`);
    }
  }

  const nonSpacing = allIssues.filter((i) => i.kind === 'media-mismatch' || i.kind === 'hit-warn').slice(0, 8);
  if (nonSpacing.length) {
    console.log('Breakpoints / Hit-targets:');
    for (const it of nonSpacing) {
      console.log(`  [${it.kind}] ${path.basename(it.file)}:L${it.line} ${it.prop}: ${it.value} (${it.suggestToken})`);
    }
  }

  if (counts['layout-offset'] > 0) {
    const offs = [...new Set(allIssues.filter((i) => i.kind === 'layout-offset').map((i) => i.value))].slice(0, 8);
    const maxScale = getAllowedMaps(sys).maxPos;
    console.log(`Protected layout-offsets (not auto-snapped, >maxScale ${maxScale}px): ${offs.join(', ')}`);
  }

  if (wantFix) {
    const mode = wantApply ? 'APPLIED' : 'DRY-RUN (pass --apply to write)';
    console.log(`[fix:${mode}] ${fixedCount} safe snap edits across ${fixedFiles} file(s).`);
    for (const e of allEdits.slice(0, 8)) {
      console.log(`  ${path.basename(e.file)}:L${e.line} ${e.prop}: ${e.from} -> ${e.to}`);
    }
  }

  return hardErrors > 0 ? 1 : 0;
}

async function cmdCheckDom(pos, flags) {
  const target = pos[0];
  const sys = resolveSystem(pos[1]);
  if (!target || !sys) {
    console.error('Usage: ds.mjs check-dom <url-or-html-file> <system> [--breakpoints a,b]');
    return 2;
  }
  // Locate locally installed playwright-core (walking ancestors) without installing anything
  const req = createRequire(import.meta.url);
  const searchDirs = [];
  for (const base of [process.cwd(), path.dirname(path.resolve(target)), SKILL_ROOT]) {
    let cur = base;
    for (let i = 0; i < 6; i++) {
      if (!searchDirs.includes(cur)) searchDirs.push(cur);
      const parent = path.dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
  }
  let pw = null;
  for (const dir of searchDirs) {
    try {
      const resolved = req.resolve('playwright-core', { paths: [dir] });
      pw = req(resolved);
      break;
    } catch {}
  }
  if (!pw || !pw.chromium) {
    console.error('check-dom skipped: playwright-core not found in local workspace node_modules.');
    return 2;
  }

  const url = /^https?:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
  const bpFilter = flags.breakpoints ? new Set(String(flags.breakpoints).split(',')) : null;
  const viewports = [];
  for (const [k, b] of Object.entries(sys.breakpoints)) {
    if (bpFilter && !bpFilter.has(k)) continue;
    const w = b.min > 0 ? b.min : 375;
    viewports.push({ name: k, width: w, height: 844 });
  }

  // Prefer locally installed system browsers (zero extra download), then playwright default
  const candidateBins = [
    process.env.CHROME_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome'
  ].filter((p) => p && fs.existsSync(p));

  const launchAttempts = [
    ...candidateBins.map((executablePath) => ({ executablePath })),
    { channel: 'msedge' },
    { channel: 'chrome' },
    {}
  ];
  let browser = null;
  for (const opt of launchAttempts) {
    try {
      browser = await pw.chromium.launch({ headless: true, ...opt });
      break;
    } catch {}
  }
  if (!browser) {
    console.error('check-dom failed: no Chromium/Edge/Chrome executable available.');
    return 2;
  }

  let totalFail = 0;
  try {
    const page = await browser.newPage();
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      const res = await page.evaluate(({ hitMin, readableMax, isTouch }) => {
        const overflowX = document.documentElement.scrollWidth - window.innerWidth;
        const smallHits = [];
        const interactive = document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, [role="button"]');
        for (const el of interactive) {
          const r = el.getBoundingClientRect();
          const st = getComputedStyle(el);
          if (r.width === 0 || r.height === 0 || st.visibility === 'hidden' || st.display === 'none') continue;
          if (r.width < hitMin || r.height < hitMin) {
            smallHits.push({ tag: el.tagName.toLowerCase(), cls: (el.className || '').toString().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) });
          }
        }
        const wideText = [];
        for (const el of document.querySelectorAll('p, article')) {
          const r = el.getBoundingClientRect();
          if (r.width > readableMax && (el.textContent || '').trim().length > 120) {
            wideText.push({ tag: el.tagName.toLowerCase(), w: Math.round(r.width) });
          }
        }
        return { overflowX: Math.round(overflowX), smallHitsCount: smallHits.length, sampleHits: smallHits.slice(0, 3), wideTextCount: wideText.length, isTouch };
      }, {
        hitMin: vp.width < 768 ? sys.hitTarget.touch : (sys.hitTarget.desktop || sys.hitTarget.touch),
        readableMax: sys.readableMaxWidth || 960,
        isTouch: vp.width < 768
      });
      const bad = res.overflowX > 1 || res.smallHitsCount > 0 || res.wideTextCount > 0;
      if (bad) totalFail++;
      console.log(
        `[dom:${sys.id}@${vp.name}(${vp.width}px)] overflowX=${res.overflowX}px smallHits=${res.smallHitsCount} wideText=${res.wideTextCount}` +
        (res.sampleHits.length ? ` samples=${res.sampleHits.map((h) => `${h.tag}(${h.w}x${h.h})`).join(',')}` : '')
      );
    }
  } finally {
    await browser.close();
  }
  return totalFail > 0 ? 1 : 0;
}

function cmdInitHook(pos, flags) {
  const sys = resolveSystem(pos[0]);
  if (!sys) { console.error(`Unknown system: ${pos[0]}`); return 2; }
  const wsDir = path.resolve(flags.dir || process.cwd());
  const agentsDir = path.join(wsDir, '.agents');
  const hookScript = path.join(agentsDir, 'ds-hook.mjs');
  const hooksJsonPath = path.join(agentsDir, 'hooks.json');
  const dsScriptAbs = path.join(__dirname, 'ds.mjs').replace(/\\/g, '/');

  const wrapper = `import { execFileSync } from 'node:child_process';
import path from 'node:path';
const input = JSON.parse(await new Promise((r) => { let d=''; process.stdin.on('data',c=>d+=c); process.stdin.on('end',()=>r(d||'{}')); }));
const target = input?.toolCall?.args?.Path || '';
if (!/\\.(?:css|scss|less|html|tsx|jsx)$/i.test(target)) { console.log('{}'); process.exit(0); }
try {
  execFileSync(process.execPath, [${JSON.stringify(dsScriptAbs)}, 'audit', ${JSON.stringify(sys.id)}, target, '--max-issues', '6'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  console.log('{}');
} catch (err) {
  const out = (err.stdout || '').trim();
  console.log(JSON.stringify({ overwriteResult: 'Edit succeeded. [design-system-layouts hook violation]\\n' + out }));
}
`;
  const hooksObj = {
    'design-system-audit': {
      PostToolUse: [
        {
          matcher: 'edit_file|write_file',
          hooks: [{ type: 'command', command: 'node ./ds-hook.mjs', timeout: 10 }]
        }
      ]
    }
  };
  if (flags['dry-run']) {
    console.log(`DRY-RUN would write ${hooksJsonPath} and ${hookScript}`);
    return 0;
  }
  fs.mkdirSync(agentsDir, { recursive: true });
  fs.writeFileSync(hookScript, wrapper, 'utf8');
  fs.writeFileSync(hooksJsonPath, JSON.stringify(hooksObj, null, 2) + '\n', 'utf8');
  console.log(`Initialized project hook (${sys.id}) at ${hooksJsonPath}`);
  return 0;
}

/* ---------- Effects, Auto-Compose & Auto-Generate ---------- */
function cmdEffects(pos, flags) {
  if (!EFFECTS) { console.error('effects.json not found.'); return 2; }
  const filter = (pos[0] || 'all').toLowerCase();
  if (filter === 'palettes') {
    const pals = Object.values(EFFECTS.palettes || {});
    if (flags.format === 'json') {
      console.log(JSON.stringify({ count: pals.length, palettes: pals }, null, 2));
      return 0;
    }
    for (const p of pals) {
      console.log(`${p.id.padEnd(16)} | ${p.swatches.join(' / ').padEnd(28)} | ${p.name} (${p.en})`);
    }
    console.log(`Total: ${pals.length} colorway palette(s).`);
    return 0;
  }
  if (filter === 'fonts') {
    const fonts = Object.values(EFFECTS.fonts || {});
    if (flags.format === 'json') {
      console.log(JSON.stringify({ count: fonts.length, fonts }, null, 2));
      return 0;
    }
    for (const f of fonts) {
      console.log(`${f.id.padEnd(16)} | ${f.tag.padEnd(7)} | ${f.en.padEnd(36)} | ${f.name}`);
    }
    console.log(`Total: ${fonts.length} curated bilingual font pairing(s).`);
    return 0;
  }
  if (filter === 'styles') {
    const styles = Object.values(EFFECTS.styles || {});
    if (flags.format === 'json') {
      console.log(JSON.stringify({ count: styles.length, styles }, null, 2));
      return 0;
    }
    for (const st of styles) {
      console.log(`${st.id.padEnd(16)} | ${st.en.padEnd(28)} | ${st.name}`);
    }
    console.log(`Total: ${styles.length} architectural style(s).`);
    return 0;
  }
  let list = EFFECTS.effects;
  if (filter !== 'all') {
    list = list.filter((e) => e.library === filter || e.slot.toLowerCase() === filter || e.id === filter);
  }
  if (flags.format === 'json') {
    console.log(JSON.stringify({ libraries: EFFECTS.libraries, styles: EFFECTS.styles, palettes: EFFECTS.palettes, fonts: EFFECTS.fonts, count: list.length, effects: list }, null, 2));
    return 0;
  }
  if (!list.length) {
    console.error(`No effects matched filter: ${filter}. Libraries: ${Object.keys(EFFECTS.libraries).join(', ')} | palettes | fonts | styles`);
    return 2;
  }
  for (const e of list) {
    console.log(`${e.id.padEnd(21)} | ${e.library.padEnd(19)} | ${e.slot.padEnd(12)} | cost=${e.cost} | ${e.energy.padEnd(10)} | ${e.zhName} (${e.name})`);
  }
  console.log(`Total: ${list.length} curated effect(s) across ${new Set(list.map((e) => e.library)).size} library/libraries + ${Object.keys(EFFECTS.palettes || {}).length} palettes + ${Object.keys(EFFECTS.fonts || {}).length} fonts + ${Object.keys(EFFECTS.styles || {}).length} styles.`);
  return 0;
}

function cmdCompose(pos, flags) {
  if (!EFFECTS) { console.error('effects.json not found.'); return 2; }
  const recipe = composeRecipe(SPECS, EFFECTS, {
    scenario: pos[0] || flags.scenario || 'product-launch',
    system: flags.system || 'auto',
    style: flags.style || 'auto',
    mood: flags.mood || 'auto',
    theme: flags.theme || 'auto',
    palette: flags.palette || 'auto',
    font: flags.font || 'auto',
    library: flags.library || 'all',
    seed: flags.seed ? Number(flags.seed) : 0
  });
  if (flags.format === 'json') {
    console.log(JSON.stringify(recipe, null, 2));
    return 0;
  }
  console.log(`[compose] scenario=${recipe.scenarioId} (${recipe.scenarioName}) | style=${recipe.style} | system=${recipe.systemId} | mood=${recipe.mood} | theme=${recipe.theme} | palette=${recipe.paletteId} (${recipe.paletteName}) | font=${recipe.fontId} (${recipe.fontName})`);
  console.log(`Score: ${recipe.score}/100 | Motion Cost: ${recipe.totalCost}/${recipe.maxCost} | Libraries: ${recipe.librariesUsed.join(', ')}`);
  for (const slot of SLOT_ORDER) {
    const eff = recipe.effects.find((e) => e.slot === slot);
    if (!eff) continue;
    console.log(`  ${slot.padEnd(12)} -> ${eff.id.padEnd(21)} [${eff.library}] ${eff.zhName} (${eff.name}) | cost=${eff.cost}`);
    if (recipe.rationale?.[slot]) console.log(`                  ${recipe.rationale[slot]}`);
  }
  if (recipe.conflicts.length) console.log(`Conflicts: ${recipe.conflicts.join('; ')}`);
  if (recipe.warnings.length) console.log(`Warnings: ${recipe.warnings.join('; ')}`);
  return recipe.conflicts.length > 0 ? 1 : 0;
}

function cmdGenerate(pos, flags) {
  if (!EFFECTS) { console.error('effects.json not found.'); return 2; }
  const recipe = composeRecipe(SPECS, EFFECTS, {
    scenario: pos[0] || flags.scenario || 'product-launch',
    system: flags.system || 'auto',
    style: flags.style || 'auto',
    mood: flags.mood || 'auto',
    theme: flags.theme || 'auto',
    palette: flags.palette || 'auto',
    font: flags.font || 'auto',
    library: flags.library || 'all',
    seed: flags.seed ? Number(flags.seed) : 0
  });
  const html = generateSiteHtml(SPECS, EFFECTS, recipe, {
    style: flags.style || recipe.style,
    brand: flags.brand,
    headline: flags.title || flags.headline,
    subhead: flags.subhead,
    ctaPrimary: flags.cta,
    includeWebfonts: !flags['no-webfonts']
  });

  if (flags.out) {
    const dest = path.resolve(flags.out);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, html, 'utf8');
    console.log(
      `Generated [${recipe.scenarioId}/${recipe.style}/${recipe.systemId}/${recipe.theme}/${recipe.paletteId}/${recipe.fontId}] score=${recipe.score}/100 cost=${recipe.totalCost}/${recipe.maxCost} -> ${dest} (${Buffer.byteLength(html)} bytes)`
    );
    if (flags.audit) {
      const sys = SPECS.systems[recipe.systemId];
      const r = auditFile(dest, sys, { snapMaxDelta: 4, rootPx: 16, checkHitTargets: true });
      const bad = r.issues.filter((i) => i.kind !== 'layout-offset');
      console.log(`Auto-audit [${sys.id}]: decls=${r.stats.decls} issues=${bad.length}`);
      if (bad.length > 0) {
        for (const it of bad.slice(0, 8)) console.log(`  [${it.kind}] L${it.line} ${it.prop}: ${it.value}`);
        return 1;
      }
    }
  } else {
    process.stdout.write(html);
  }
  return 0;
}

/* ---------- Self-Test & Drift Guard ---------- */
function cmdSelfTest() {
  const t0 = performance.now();
  const assert = (cond, msg) => { if (!cond) throw new Error(`FAIL: ${msg}`); };

  // 1. Verify all 6 systems & key official constants
  const ids = Object.keys(SPECS.systems);
  assert(ids.length === 6, `Expected 6 systems, got ${ids.length}`);
  assert(SPECS.systems.hig.hitTarget.touch === 44 && SPECS.systems.hig.hitTarget.spatial === 60, 'HIG hit targets');
  assert(SPECS.systems.m3.breakpoints.expanded.min === 840 && SPECS.systems.m3.hitTarget.touch === 48, 'M3 specs');
  assert(SPECS.systems.fluent.spacing.SNudge.px === 6 && SPECS.systems.fluent.spacing.MNudge.px === 10, 'Fluent nudges');
  assert(SPECS.systems.carbon.spacing['spacing-01'].px === 2 && SPECS.systems.carbon.spacing['spacing-13'].px === 160 && SPECS.systems.carbon.breakpoints.md.min === 672, 'Carbon specs');
  assert(SPECS.systems.atlassian.spacing['space.100'].px === 8 && SPECS.systems.atlassian.negativeSpacing['space.negative.400'].px === -32 && SPECS.systems.atlassian.breakpoints.xl.min === 1768, 'Atlassian specs');
  assert(SPECS.systems.antd.breakpoints.xxl.min === 1600 && SPECS.systems.antd.breakpoints.xxl.cols === 24 && SPECS.systems.antd.spacing.paddingMD.px === 20, 'AntD specs');

  // 2. Verify all emitters (6 systems x 5 formats = 30 artifacts)
  for (const sys of Object.values(SPECS.systems)) {
    for (const fmt of ['css', 'tailwind', 'scss', 'ts', 'json']) {
      const out = emitTokens(sys, fmt);
      assert(out.length > 50, `emit ${sys.id}/${fmt} non-empty`);
      if (fmt === 'json') JSON.parse(out);
      if (fmt === 'css') assert(out.includes(':root {'), `css ${sys.id}`);
      if (fmt === 'tailwind') assert(out.includes('@theme {'), `tailwind ${sys.id}`);
      if (fmt === 'ts') assert(out.includes('as const;'), `ts ${sys.id}`);
    }
  }

  // 3. Verify parser edge cases + fix dry-run/apply idempotence + auto-generate audit in temp dir
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-test-'));
  try {
    const cssFile = path.join(tmp, 'sample.css');
    const cssSample = [
      '/* padding: 13px; margin: 17px; should be ignored */',
      '.ok { padding: 0; margin: auto; gap: calc(100% - 13px); padding-top: env(safe-area-inset-top); margin-left: var(--ds-space-200); }',
      '.neg-ok { margin-top: -8px; margin-bottom: -16px; }',
      '.bad { padding: 13px 16px; gap: 7px; margin-left: 540px; }',
      '@media (min-width: 700px) { .a { padding: 16px; } }',
      '@media (min-width: 768px) { .b { padding: 16px; } }',
      'button.tiny { height: 24px; }'
    ].join('\n');
    fs.writeFileSync(cssFile, cssSample, 'utf8');

    const r1 = auditFile(cssFile, SPECS.systems.atlassian, { snapMaxDelta: 4, rootPx: 16, checkHitTargets: true });
    const offScale = r1.issues.filter((i) => i.kind === 'off-scale');
    const offsets = r1.issues.filter((i) => i.kind === 'layout-offset');
    const media = r1.issues.filter((i) => i.kind === 'media-mismatch');
    const hits = r1.issues.filter((i) => i.kind === 'hit-warn');
    assert(offScale.length === 2, `Expected 2 off-scale (13px, 7px), got ${offScale.length}`);
    assert(offScale[0].line === 4 && offScale[0].suggestPx === 12, `Line 4 13px -> 12px`);
    assert(offScale[1].line === 4 && offScale[1].suggestPx === 8, `Line 4 7px -> 8px`);
    assert(offsets.length === 1 && offsets[0].px === 540, '540px protected as layout-offset');
    assert(media.length === 1 && media[0].px === 700, '700px media mismatch caught, 768px allowed');
    assert(hits.length === 1 && hits[0].px === 24, '24px button hit-warn caught');

    const fixedCss = applyEdits(r1.raw, r1.edits);
    assert(fixedCss.includes('padding: 12px 16px; gap: 8px; margin-left: 540px;'), 'Safe snap & 540px preserved');
    assert(fixedCss.includes('/* padding: 13px;'), 'Comments preserved');
    assert(fixedCss.includes('calc(100% - 13px)'), 'calc() preserved');
    fs.writeFileSync(cssFile, fixedCss, 'utf8');
    const r2 = auditFile(cssFile, SPECS.systems.atlassian, { snapMaxDelta: 4, rootPx: 16, checkHitTargets: true });
    assert(r2.issues.filter((i) => i.kind === 'off-scale').length === 0, 'Idempotent after apply');

    const tsxFile = path.join(tmp, 'Card.tsx');
    fs.writeFileSync(tsxFile, `// padding: 13\nexport const C = () => <div style={{ padding: 13, gap: "16px 7px", marginLeft: 540 }} />;`, 'utf8');
    const rTsx = auditFile(tsxFile, SPECS.systems.carbon, { snapMaxDelta: 4, rootPx: 16, checkHitTargets: false });
    assert(rTsx.issues.filter((i) => i.kind === 'off-scale').length === 2, 'TSX numeric + string spacing detected');
    assert(rTsx.issues.filter((i) => i.kind === 'layout-offset').length === 1, 'TSX 540 protected');

    // 4. Verify v5.0 curated effects.json (4 libs, 20 FX, 7 palettes, 6 fonts, 2 styles), auto-pairing & 0-violation generated sites
    assert(EFFECTS && Object.keys(EFFECTS.libraries).length === 4, `Expected 4 curated UI libraries, got ${Object.keys(EFFECTS.libraries).length}`);
    assert(EFFECTS.effects.length === 20, `Expected 20 curated effects, got ${EFFECTS.effects.length}`);
    assert(Object.keys(EFFECTS.palettes || {}).length === 7, `Expected 7 colorway palettes, got ${Object.keys(EFFECTS.palettes || {}).length}`);
    assert(Object.keys(EFFECTS.fonts || {}).length === 6, `Expected 6 bilingual font pairings, got ${Object.keys(EFFECTS.fonts || {}).length}`);
    assert(Object.keys(EFFECTS.styles || {}).length === 2, `Expected 2 architectural styles, got ${Object.keys(EFFECTS.styles || {}).length}`);
    const effIds = new Set(EFFECTS.effects.map((e) => e.id));
    for (const eff of EFFECTS.effects) {
      assert(EFFECTS.libraries[eff.library], `Valid library ${eff.library}`);
      assert(SLOT_ORDER.includes(eff.slot), `Valid slot ${eff.slot}`);
      for (const cid of eff.conflictsWith || []) {
        assert(effIds.has(cid), `Conflict ref ${cid} exists in effects.json`);
      }
    }
    const scenarioIds = Object.keys(EFFECTS.scenarios);
    for (const scId of scenarioIds) {
      for (const mood of ['subtle', 'balanced', 'expressive']) {
        const rec = composeRecipe(SPECS, EFFECTS, { scenario: scId, mood });
        assert(rec.effects.length === SLOT_ORDER.length, `Compose ${scId}/${mood} fills ${SLOT_ORDER.length} slots`);
        assert(rec.conflicts.length === 0, `Compose ${scId}/${mood} has 0 conflicts`);
        assert(rec.budgetOk, `Compose ${scId}/${mood} respects budget (${rec.totalCost}/${rec.maxCost})`);
        assert(EFFECTS.palettes[rec.paletteId], `Valid colorway palette ${rec.paletteId}`);
        assert(EFFECTS.fonts[rec.fontId], `Valid bilingual font ${rec.fontId}`);
        assert(STYLE_ORDER.includes(rec.style), `Valid style ${rec.style}`);
      }
    }
    // Verify BOTH apple-minimal and studio-showcase across ALL 6 design systems (12 audited sites + JS syntax checks)
    for (const style of STYLE_ORDER) {
      for (let i = 0; i < ids.length; i++) {
        const sysId = ids[i];
        const scId = style === 'apple-minimal' && i === 0 ? 'product-launch' : scenarioIds[i % scenarioIds.length];
        const palId = PALETTE_ORDER[i % PALETTE_ORDER.length];
        const fontId = FONT_ORDER[i % FONT_ORDER.length];
        const rec = composeRecipe(SPECS, EFFECTS, {
          scenario: scId,
          system: sysId,
          style,
          mood: style === 'apple-minimal' ? 'subtle' : (i % 2 === 0 ? 'balanced' : 'expressive'),
          palette: palId,
          font: fontId
        });
        const htmlOnline = generateSiteHtml(SPECS, EFFECTS, rec, { style, includeWebfonts: true });
        const htmlOffline = generateSiteHtml(SPECS, EFFECTS, rec, { style, includeWebfonts: false });
        assert(htmlOnline.includes('fonts.googleapis.com'), `Generated ${style} online HTML includes Google Fonts for ${fontId}`);
        assert(!htmlOffline.includes('fonts.googleapis.com'), `Generated ${style} offline HTML omits Google Fonts for ${fontId}`);
        assert(htmlOnline.includes('--font-display:'), `Generated ${style} HTML sets --font-display for ${fontId}`);
        if (style === 'apple-minimal') {
          assert(htmlOnline.includes('data-lg-group') && htmlOnline.includes('lg-thumb'), `apple-minimal embeds Apple Liquid Glass sliding controls`);
        }
        const scriptMatch = htmlOnline.match(/<script>([\s\S]*?)<\/script>/);
        assert(scriptMatch && scriptMatch[1], `Generated ${style}/${sysId} has inline script`);
        new vm.Script(scriptMatch[1]);
        const genPath = path.join(tmp, `gen-${style}-${sysId}.html`);
        fs.writeFileSync(genPath, htmlOnline, 'utf8');
        const ar = auditFile(genPath, SPECS.systems[sysId], { snapMaxDelta: 4, rootPx: 16, checkHitTargets: true });
        const hard = ar.issues.filter((x) => x.kind !== 'layout-offset');
        assert(hard.length === 0, `Generated ${style} site for ${sysId}/${palId}/${fontId} failed audit: ${JSON.stringify(hard.slice(0, 3))}`);
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // 5. Verify SKILL.md <-> specs.json & effects.json zero-drift check
  if (fs.existsSync(SKILL_MD_PATH)) {
    const md = fs.readFileSync(SKILL_MD_PATH, 'utf8');
    for (const id of ids) {
      assert(md.includes(`\`${id}\``), `SKILL.md lists system id \`${id}\``);
    }
    if (EFFECTS) {
      for (const libId of Object.keys(EFFECTS.libraries)) {
        assert(md.includes(`\`${libId}\``), `SKILL.md lists effect library \`${libId}\``);
      }
      for (const fontId of Object.keys(EFFECTS.fonts || {})) {
        assert(md.includes(`\`${fontId}\``), `SKILL.md lists font pairing \`${fontId}\``);
      }
      for (const stId of Object.keys(EFFECTS.styles || {})) {
        assert(md.includes(`\`${stId}\``), `SKILL.md lists architectural style \`${stId}\``);
      }
    }
    assert(/^---\r?\n[\s\S]+?\r?\n---/.test(md), 'SKILL.md has valid YAML frontmatter');
  }

  console.log(`SELF-TEST PASS: 6 systems, 30 emit formats, 4 curated libs (20 FX) x 7 palettes x 6 fonts x 2 styles, 21 auto-recipes, 12 generated sites 0-violation audited (${Math.round(performance.now() - t0)}ms)`);
  return 0;
}

/* ---------- Main ---------- */
const { pos, flags } = parseFlags(process.argv.slice(2));
const cmd = pos[0];
const rest = pos.slice(1);

let code = 0;
try {
  if (cmd === 'spec') code = cmdSpec(rest);
  else if (cmd === 'emit') code = cmdEmit(rest, flags);
  else if (cmd === 'audit') code = cmdAudit(rest, flags);
  else if (cmd === 'effects') code = cmdEffects(rest, flags);
  else if (cmd === 'compose') code = cmdCompose(rest, flags);
  else if (cmd === 'generate') code = cmdGenerate(rest, flags);
  else if (cmd === 'check-dom') code = await cmdCheckDom(rest, flags);
  else if (cmd === 'init-hook') code = cmdInitHook(rest, flags);
  else if (cmd === 'self-test') code = cmdSelfTest();
  else {
    console.log('Usage: node ds.mjs <spec|emit|audit|effects|compose|generate|check-dom|init-hook|self-test> [args...]');
    code = cmd ? 2 : 0;
  }
} catch (err) {
  console.error(err.message || err);
  code = 1;
}
process.exit(code);
