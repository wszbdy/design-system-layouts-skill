/* Auto-synced from ../scripts/composer.mjs — zero-drift browser engine */
(function () {
/**
 * design-system-layouts v5 — Curated 20-Component Auto-Pairing, Apple × Google Minimalist Mode & Apple Liquid Glass Engine
 * Curated libraries: Apple Liquid Glass (2), React Bits (12), Aceternity UI (4), Motion Primitives (2) + 7 Palettes + 6 Bilingual Fonts + 2 Styles.
 * Zero external dependencies. Pure isomorphic ES module usable in both Node CLI and browser.
 */

const SLOT_ORDER = [
  'background',
  'heroText',
  'surfaceCard',
  'navigation',
  'ctaControl'
];

const STYLE_ORDER = [
  'apple-minimal',
  'studio-showcase'
];

const PALETTE_ORDER = [
  'apple-keynote',
  'cyan-amber',
  'emerald-teal',
  'cobalt-ice',
  'coral-gold',
  'obsidian-chrome',
  'rose-indigo'
];

const FONT_ORDER = [
  'tech-grotesk',
  'editorial-serif',
  'apple-neo',
  'ibm-precision',
  'fluent-humanist',
  'cyber-mono'
];

const MOOD_BUDGETS = {
  subtle: { maxCost: 7, targetEnergy: 'subtle', label: '克制 Subtle' },
  balanced: { maxCost: 9, targetEnergy: 'balanced', label: '均衡 Balanced' },
  expressive: { maxCost: 12, targetEnergy: 'expressive', label: '张力 Expressive' }
};

const ENERGY_RANK = { subtle: 0, balanced: 1, expressive: 2 };

/**
 * Resolve a scenario by id or free-text keywords (Chinese or English).
 */
function resolveScenario(effectsData, input) {
  const scenarios = effectsData.scenarios;
  if (!input) return scenarios['product-launch'] || scenarios['ai-product'];
  const q = String(input).trim().toLowerCase();
  if (scenarios[q]) return scenarios[q];
  const kwMap = [
    ['product-launch', ['launch', 'keynote', 'apple', 'neon', 'gemini', 'flagship', '发布', '旗舰', '苹果', '极简官网']],
    ['ai-product', ['ai', 'agent', 'llm', 'bot', 'aurora', '智能', '大模型', '极光']],
    ['console', ['console', 'cloud', 'monitor', 'dashboard', 'data', '云', '监控', '控制台', '数据', '运维']],
    ['portfolio', ['portfolio', 'studio', 'creative', 'chrome', 'design', '作品', '创意', '工作室', '画廊']],
    ['mobile-app', ['mobile', 'app', 'ios', 'android', 'glass', '移动', '手机', '跨端', '玻璃']],
    ['editorial', ['editorial', 'blog', 'brand', 'shop', 'minimal', '消费', '阅读', '极简', '品牌', '杂志']],
    ['saas', ['saas', 'team', 'workflow', 'b2b', 'admin', '团队', '协作', '后台', '办公']]
  ];
  for (const [id, words] of kwMap) {
    if (scenarios[id] && words.some((w) => q.includes(w))) return scenarios[id];
  }
  return scenarios['ai-product'] || Object.values(scenarios)[0];
}

function resolveStyle(effectsData, input, scenario, mood) {
  const styles = effectsData.styles || {};
  const req = String(input || '').trim().toLowerCase();
  if (req && req !== 'auto' && styles[req]) return styles[req];
  if (scenario?.defaultStyle && styles[scenario.defaultStyle]) return styles[scenario.defaultStyle];
  if (mood === 'subtle' && styles['apple-minimal']) return styles['apple-minimal'];
  return styles['studio-showcase'] || { id: 'studio-showcase', name: '多配色动效交互舞台', en: 'Curated Motion Showcase' };
}

function resolveSystemFromSpecs(specs, input, fallbackId) {
  const key = String(input || '').trim().toLowerCase();
  if (key && key !== 'auto') {
    for (const sys of Object.values(specs.systems)) {
      if (sys.id === key || (sys.aliases && sys.aliases.includes(key))) return sys;
    }
  }
  return specs.systems[fallbackId] || specs.systems.carbon;
}

function resolvePalette(effectsData, input, scenario, seed = 0) {
  const palettes = effectsData.palettes || {};
  const keys = Object.keys(palettes);
  const req = String(input || '').trim().toLowerCase();
  if (req && req !== 'auto' && palettes[req]) return palettes[req];
  const baseId = scenario?.defaultPalette && palettes[scenario.defaultPalette] ? scenario.defaultPalette : keys[0];
  if (seed > 0 && keys.length > 0) {
    const startIdx = Math.max(0, keys.indexOf(baseId));
    return palettes[keys[(startIdx + seed) % keys.length]];
  }
  return palettes[baseId] || Object.values(palettes)[0];
}

function resolveFont(effectsData, input, scenario, sys, seed = 0) {
  const fonts = effectsData.fonts || {};
  const keys = Object.keys(fonts);
  const req = String(input || '').trim().toLowerCase();
  if (req && req !== 'auto' && fonts[req]) return fonts[req];
  let baseId = scenario?.defaultFont && fonts[scenario.defaultFont] ? scenario.defaultFont : keys[0];
  if (!scenario?.defaultFont && sys) {
    const sysMatch = Object.values(fonts).find((f) => (f.bestSystems || []).includes(sys.id));
    if (sysMatch) baseId = sysMatch.id;
  }
  if (seed > 0 && keys.length > 0) {
    const startIdx = Math.max(0, keys.indexOf(baseId));
    return fonts[keys[(startIdx + seed) % keys.length]];
  }
  return fonts[baseId] || Object.values(fonts)[0];
}

function deterministicHash(str, seed) {
  let h = (2166136261 ^ (seed || 0)) >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/**
 * Evaluate compatibility, GPU motion budget, colorway, font & style harmony for any 5-slot recipe.
 */
function evaluateRecipe(specs, effectsData, picksBySlot, opts = {}) {
  const scenario = resolveScenario(effectsData, opts.scenario);
  const sys = resolveSystemFromSpecs(specs, opts.system, scenario.defaultSystem);
  const mood = MOOD_BUDGETS[opts.mood] ? opts.mood : (scenario.defaultMood || 'balanced');
  const styleObj = resolveStyle(effectsData, opts.style, scenario, mood);
  const theme = opts.theme === 'light' || opts.theme === 'dark' ? opts.theme : scenario.defaultTheme;
  const paletteObj = resolvePalette(effectsData, opts.palette, scenario, Number(opts.seed || 0));
  const fontObj = resolveFont(effectsData, opts.font, scenario, sys, Number(opts.seed || 0));
  const budget = MOOD_BUDGETS[mood];

  const byId = new Map(effectsData.effects.map((e) => [e.id, e]));
  const pickedList = SLOT_ORDER.map((slot) => byId.get(picksBySlot[slot])).filter(Boolean);

  let totalCost = 0;
  const conflicts = [];
  const warnings = [];
  const libsUsed = new Set();
  let score = 70;

  for (const eff of pickedList) {
    totalCost += eff.cost;
    libsUsed.add(eff.library);

    if (eff.bestScenarios.includes(scenario.id)) score += 3;
    if (eff.bestSystems.includes(sys.id)) score += 2;
    if (eff.themes.includes(theme)) {
      score += 1;
    } else {
      warnings.push(`${eff.zhName}（${eff.name}）主要针对 ${eff.themes.join('/')} 主题调优`);
      score -= 4;
    }
    const energyDiff = Math.abs(ENERGY_RANK[eff.energy] - ENERGY_RANK[mood]);
    if (energyDiff === 0) score += 1;
    else if (energyDiff >= 2) score -= 2;
  }

  // Pairwise conflict checks
  const pickedIds = new Set(pickedList.map((e) => e.id));
  for (const eff of pickedList) {
    for (const cid of eff.conflictsWith || []) {
      if (pickedIds.has(cid) && eff.id < cid) {
        const other = byId.get(cid);
        conflicts.push(`${eff.zhName} 与 ${other ? other.zhName : cid} 视觉通道过载冲突`);
        score -= 14;
      }
    }
  }

  // Budget check
  if (totalCost > budget.maxCost) {
    warnings.push(`动效开销 ${totalCost} 超出 ${budget.label} 上限 ${budget.maxCost}，建议切换更克制的背景或卡片`);
    score -= (totalCost - budget.maxCost) * 4;
  }

  // Library synergy & minimalist Apple Liquid Glass harmony bonus
  if (libsUsed.size >= 3) score += 5;
  else if (libsUsed.size >= 2) score += 3;
  if (styleObj.id === 'apple-minimal' && pickedIds.has('lg-segmented-switch')) score += 4;
  if (styleObj.id === 'apple-minimal' && pickedIds.has('lg-tinted-pill')) score += 2;

  if (paletteObj?.bestScenarios?.includes(scenario.id)) score += 2;
  if (fontObj?.bestScenarios?.includes(scenario.id) || fontObj?.bestSystems?.includes(sys.id)) score += 1;

  score = Math.max(45, Math.min(99, Math.round(score)));

  return {
    scenarioId: scenario.id,
    scenarioName: scenario.name,
    systemId: sys.id,
    systemName: sys.name,
    style: styleObj.id,
    styleName: styleObj.name,
    mood,
    moodLabel: budget.label,
    theme,
    paletteId: paletteObj.id,
    paletteName: paletteObj.name,
    swatches: paletteObj.swatches,
    fontId: fontObj.id,
    fontName: fontObj.name,
    fontEn: fontObj.en,
    fontTag: fontObj.tag,
    picks: picksBySlot,
    effects: pickedList,
    totalCost,
    maxCost: budget.maxCost,
    budgetOk: totalCost <= budget.maxCost,
    librariesUsed: [...libsUsed],
    conflicts,
    warnings,
    score
  };
}

/**
 * Deterministically auto-pair 5 harmonious curated effect components + colorway palette + typography + architectural style.
 */
function composeRecipe(specs, effectsData, opts = {}) {
  const scenario = resolveScenario(effectsData, opts.scenario);
  const sys = resolveSystemFromSpecs(specs, opts.system, scenario.defaultSystem);
  const mood = MOOD_BUDGETS[opts.mood] ? opts.mood : (scenario.defaultMood || 'balanced');
  const styleObj = resolveStyle(effectsData, opts.style, scenario, mood);
  const theme = opts.theme === 'light' || opts.theme === 'dark' ? opts.theme : scenario.defaultTheme;
  const budget = MOOD_BUDGETS[mood];
  const seed = Number(opts.seed || 0);
  const preferredLib = opts.library && opts.library !== 'all' ? opts.library : null;
  const paletteObj = resolvePalette(effectsData, opts.palette, scenario, seed);
  const fontObj = resolveFont(effectsData, opts.font, scenario, sys, seed);

  const picks = {};
  const chosen = [];
  const usedLibs = new Set();
  let runningCost = 0;

  // Order slots by visual anchor priority so background & card govern GPU budget
  const anchorOrder = ['background', 'surfaceCard', 'navigation', 'ctaControl', 'heroText'];

  for (let sIdx = 0; sIdx < anchorOrder.length; sIdx++) {
    const slot = anchorOrder[sIdx];
    const remainingSlots = anchorOrder.length - sIdx - 1;
    const minReserve = remainingSlots * 1;
    const candidates = effectsData.effects.filter((e) => e.slot === slot);

    const scored = candidates.map((eff) => {
      let pts = 50;
      if (eff.bestScenarios.includes(scenario.id)) pts += 24;
      if (eff.bestSystems.includes(sys.id)) pts += 16;
      if (eff.themes.includes(theme)) pts += 12;
      else pts -= 25;

      const energyDist = Math.abs(ENERGY_RANK[eff.energy] - ENERGY_RANK[mood]);
      if (energyDist === 0) pts += 14;
      else if (energyDist === 1) pts += 4;
      else pts -= 14;

      if (styleObj.id === 'apple-minimal') {
        if (eff.library === 'apple-liquid-glass') pts += 34;
        else if (eff.energy === 'subtle') pts += 12;
        else if (eff.energy === 'expressive') pts -= 18;
      }

      if (preferredLib) {
        if (eff.library === preferredLib) pts += 26;
      } else {
        if (!usedLibs.has(eff.library)) pts += 12;
        else pts -= 4;
      }

      const hasConflict = chosen.some(
        (c) => (c.conflictsWith || []).includes(eff.id) || (eff.conflictsWith || []).includes(c.id)
      );
      if (hasConflict) pts -= 200;

      if (runningCost + eff.cost + minReserve > budget.maxCost) {
        pts -= 90;
      }

      if (seed > 0) {
        const jitter = (deterministicHash(eff.id + ':' + scenario.id + ':' + sys.id + ':' + styleObj.id, seed) % 29) - 10;
        pts += jitter;
      }

      return { eff, pts };
    });

    scored.sort((a, b) => b.pts - a.pts || a.eff.id.localeCompare(b.eff.id));
    const winner = scored[0].eff;
    picks[slot] = winner.id;
    chosen.push(winner);
    usedLibs.add(winner.library);
    runningCost += winner.cost;
  }

  const evaluation = evaluateRecipe(specs, effectsData, picks, {
    scenario: scenario.id,
    system: sys.id,
    style: styleObj.id,
    mood,
    theme,
    palette: paletteObj.id,
    font: fontObj.id,
    seed
  });

  const rationale = {};
  for (const eff of evaluation.effects) {
    const libName = effectsData.libraries[eff.library]?.name || eff.library;
    const reasons = [];
    if (styleObj.id === 'apple-minimal' && eff.library === 'apple-liquid-glass') {
      reasons.push('Apple × Google 极简模式首选液态玻璃原语');
    }
    if (eff.bestScenarios.includes(scenario.id)) reasons.push(`契合「${scenario.name}」场景`);
    if (eff.bestSystems.includes(sys.id)) reasons.push(`匹配 ${sys.id.toUpperCase()} 布局节奏`);
    if (eff.energy === mood) reasons.push(`符合 ${budget.label} 强度`);
    if (!reasons.length) reasons.push(`平衡多库协同与 ${budget.maxCost} 点性能预算`);
    rationale[eff.slot] = `${libName}：${reasons.join('，')}`;
  }

  return {
    ...evaluation,
    seed,
    rationale
  };
}

/* ---------- Helper: Build Design-System-Compliant Spacing & Breakpoint Tokens ---------- */
function nearestCssVar(sys, targetPx) {
  let best = null;
  let bestD = Infinity;
  for (const v of Object.values(sys.spacing)) {
    if (v.px <= 0) continue;
    const d = Math.abs(v.px - targetPx);
    if (d < bestD || (d === bestD && v.px > (best?.px || 0))) {
      bestD = d;
      best = v;
    }
  }
  return best ? `var(${best.css})` : '0';
}

function emitSystemCssTokens(sys) {
  const lines = [`/* ${sys.name} (${sys.url}) — emitted by ds.mjs */`, ':root {'];
  for (const v of Object.values(sys.spacing)) {
    lines.push(`  ${v.css}: ${v.px}px;`);
    if (v.cssV) lines.push(`  ${v.cssV}: ${v.px}px;`);
  }
  for (const v of Object.values(sys.negativeSpacing || {})) {
    lines.push(`  ${v.css}: ${v.px}px;`);
  }
  for (const v of Object.values(sys.layoutTokens || {})) {
    lines.push(`  ${v.css}: ${v.px}px;`);
  }
  lines.push(`  --s-1: ${nearestCssVar(sys, 4)};`);
  lines.push(`  --s-2: ${nearestCssVar(sys, 8)};`);
  lines.push(`  --s-3: ${nearestCssVar(sys, 12)};`);
  lines.push(`  --s-4: ${nearestCssVar(sys, 16)};`);
  lines.push(`  --s-5: ${nearestCssVar(sys, 24)};`);
  lines.push(`  --s-6: ${nearestCssVar(sys, 32)};`);
  lines.push(`  --s-7: ${nearestCssVar(sys, 48)};`);
  lines.push(`  --s-8: ${nearestCssVar(sys, 64)};`);
  lines.push('}');
  return lines.join('\n');
}

function pickSystemBreakpoints(sys) {
  const mins = Object.values(sys.breakpoints)
    .map((b) => b.min)
    .filter((m) => typeof m === 'number' && m >= 480)
    .sort((a, b) => a - b);
  const md = mins.find((m) => m >= 600 && m <= 840) || mins[0] || 672;
  const lg = mins.find((m) => m >= 992 && m <= 1200) || mins[mins.length - 1] || 1024;
  return { md, lg };
}

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generate a museum-grade Apple.com (apple/DESIGN.md) × Google (gemini-frontend-design) minimalist HTML site
 * with full-bleed alternating #000000 / #ffffff / #f5f5f7 chapters, zero visual clutter, and Apple Liquid Glass sliding switches.
 */
function generateAppleMinimalHtml(specs, effectsData, recipe, custom = {}) {
  const scenario = effectsData.scenarios[recipe.scenarioId] || effectsData.scenarios['product-launch'] || effectsData.scenarios['ai-product'];
  const sys = specs.systems[recipe.systemId] || specs.systems.hig;
  const paletteObj = effectsData.palettes[recipe.paletteId] || effectsData.palettes['apple-keynote'] || Object.values(effectsData.palettes)[0];
  const palLight = paletteObj.light || paletteObj.dark;
  const palDark = paletteObj.dark || paletteObj.light;
  const fontObj = (effectsData.fonts && effectsData.fonts[recipe.fontId]) || effectsData.fonts?.['apple-neo'] || Object.values(effectsData.fonts || {})[0];
  const includeWebfonts = custom.includeWebfonts !== false;
  const { md: bpMd, lg: bpLg } = pickSystemBreakpoints(sys);
  const hitMin = Math.max(44, sys.hitTarget?.touch || 44);

  const brand = custom.brand?.trim() || scenario.brand;
  const headline = custom.headline?.trim() || scenario.headline;
  const subhead = custom.subhead?.trim() || scenario.subhead;
  const ctaPrimary = custom.ctaPrimary?.trim() || scenario.ctaPrimary;
  const ctaSecondary = custom.ctaSecondary?.trim() || scenario.ctaSecondary;

  const tokensCss = emitSystemCssTokens(sys);
  const webfontsHeadMarkup =
    includeWebfonts && fontObj?.googleFontsUrl
      ? `  <link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n  <link id="ds-webfonts-link" rel="stylesheet" href="${escHtml(fontObj.googleFontsUrl)}" />\n`
      : '';

  const features = scenario.features || [];
  const metrics = scenario.metrics || [];
  const accentBlue = palLight.accent || '#0071E3';
  const accentDark = palDark.accent || '#2997FF';

  const modesData = features.map((f, idx) => ({
    id: `m${idx}`,
    label: f.tag || `模式 ${idx + 1}`,
    title: f.title,
    copy: f.desc,
    m1: metrics[idx] ? `${metrics[idx].value}${metrics[idx].suffix || ''}` : `${(idx + 1) * 32}%`,
    c1: metrics[idx] ? metrics[idx].label : '关键指标表现',
    m2: `${sys.id.toUpperCase()} · ${sys.base}${sys.unit}`,
    c2: '官方布局与间距刻度',
    m3: `${recipe.systemId}-${recipe.paletteId}`,
    c3: '零违规设计令牌标识'
  }));

  const stagesData = [
    {
      lit: 'left',
      label: '极简叙事',
      summary: '纯黑、纯白与浅灰满屏章节自然分隔页面节奏，去除一切多余描边、编号前缀与卡片嵌套。'
    },
    {
      lit: 'right',
      label: '液态玻璃切换',
      summary: '每个交互切换组均采用弹簧阻尼液态折射滑块，结合顶部镜面弧光与指针径向追光，深浅底色自动适配。'
    },
    {
      lit: 'left',
      label: '零违规交付',
      summary: `所有间距、断点与 ${hitMin}px 触控热区均绑定 ${sys.name} 官方令牌，单文件即可部署并通过静态审计。`
    }
  ];

  const codeData = {
    cli: `# 一键生成 Apple × Google 极简液态玻璃网站并自动审计\nnode scripts/ds.mjs generate ${scenario.id} \\\n  --style apple-minimal --system ${sys.id} \\\n  --palette ${paletteObj.id} --font ${fontObj?.id || 'apple-neo'} \\\n  --brand ${JSON.stringify(brand)} --out dist/index.html --audit`,
    css: `/* Apple Liquid Glass 滑动切换器核心光学层次 */\n.lg-track { backdrop-filter: blur(18px) saturate(170%); border-radius: 980px; }\n.lg-thumb {\n  backdrop-filter: blur(20px) saturate(200%);\n  transition: transform 0.42s cubic-bezier(0.32, 1.22, 0.42, 1),\n              width 0.38s cubic-bezier(0.32, 1.22, 0.42, 1);\n}`,
    html: `<div class="lg-track" data-lg-group role="tablist">\n  <span class="lg-thumb" aria-hidden="true"></span>\n  <button class="lg-btn" role="tab" aria-selected="true">标准模式</button>\n  <button class="lg-btn" role="tab" aria-selected="false">深度模式</button>\n</div>`
  };

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escHtml(brand)} — ${escHtml(headline)}</title>
  <meta name="description" content="${escHtml(subhead)}" />
${webfontsHeadMarkup}  <style>
${tokensCss}

:root {
  --black: #000000;
  --black-tile: #161617;
  --white: #ffffff;
  --parchment: #f5f5f7;
  --ink: #1d1d1f;
  --ink-muted: #6e6e73;
  --ink-dark: #ffffff;
  --ink-dark-muted: #a1a1a6;
  --hairline-light: #d2d2d7;
  --hairline-dark: rgba(255, 255, 255, 0.16);
  --accent: ${accentBlue};
  --accent-dark: ${accentDark};
  --hit-min: ${hitMin}px;
  --font-sans: ${fontObj?.bodyStack || "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', system-ui, sans-serif"};
  --font-display: ${fontObj?.displayStack || "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', system-ui, sans-serif"};
  --font-code: ${fontObj?.monoStack || "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"};
  --text-h2: clamp(32px, 4.4vw, 48px);
  --text-body: 17px;
  --text-sm: 14px;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  padding: 0;
  font-family: var(--font-sans);
  font-size: var(--text-body);
  line-height: 1.52;
  color: var(--ink);
  background: var(--black);
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
h1, h2, h3, p, pre, figure { margin: 0; }
a { color: inherit; text-decoration: none; }
button { font: inherit; color: inherit; }
a:focus-visible, button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.num { font-variant-numeric: tabular-nums; }

.container {
  width: 100%;
  max-width: 980px;
  margin-inline: auto;
  padding-inline: var(--s-4);
}
@media (min-width: ${bpLg}px) {
  .container { padding-inline: var(--s-5); }
}

/* ---------- Ultra-Slim Translucent Header ---------- */
.site-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  padding-top: env(safe-area-inset-top);
  background: rgba(0, 0, 0, 0);
  border-bottom: 1px solid transparent;
  transition: background-color 0.24s var(--ease), border-color 0.24s var(--ease);
}
.site-header.is-scrolled {
  background: rgba(22, 22, 23, 0.78);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-bottom-color: rgba(255, 255, 255, 0.12);
}
.site-header.is-on-light.is-scrolled {
  background: rgba(255, 255, 255, 0.82);
  border-bottom-color: rgba(0, 0, 0, 0.08);
  color: var(--ink);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-4);
  min-height: 52px;
  color: var(--ink-dark);
}
.site-header.is-on-light.is-scrolled .header-inner { color: var(--ink); }
.wordmark {
  display: inline-flex;
  align-items: center;
  min-height: var(--hit-min);
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.02em;
  white-space: nowrap;
}
.header-nav { display: none; align-items: center; gap: var(--s-5); }
@media (min-width: ${bpMd}px) { .header-nav { display: inline-flex; } }
.nav-a {
  display: inline-flex;
  align-items: center;
  min-height: var(--hit-min);
  font-size: var(--text-sm);
  opacity: 0.8;
  white-space: nowrap;
  transition: opacity 0.18s var(--ease);
}
.nav-a:hover { opacity: 1; }
.nav-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--hit-min);
  padding-inline: var(--s-2);
  font-size: var(--text-sm);
  white-space: nowrap;
}
.nav-cta-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--s-1) var(--s-3);
  border-radius: 980px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 82%, #ffffff), var(--accent));
  color: var(--white);
  box-shadow: inset 0 1px 0.5px rgba(255, 255, 255, 0.44), inset 0 -1px 1px rgba(0, 0, 0, 0.22), 0 2px 8px color-mix(in srgb, var(--accent) 32%, transparent);
  transition: filter 0.18s var(--ease), transform 0.16s var(--ease);
}
.nav-cta:hover .nav-cta-pill { filter: brightness(1.07); }
.nav-cta:active .nav-cta-pill { transform: scale(0.95); }

/* ---------- Chapter 1: Monumental Centered Black Hero ---------- */
.chapter-hero {
  background: var(--black);
  color: var(--ink-dark);
  padding-top: calc(var(--s-7) * 2 + var(--s-4));
  padding-bottom: calc(var(--s-7) + var(--s-5));
  text-align: center;
}
@media (min-width: ${bpLg}px) {
  .chapter-hero {
    padding-top: calc(var(--s-7) * 2 + var(--s-5));
    padding-bottom: calc(var(--s-7) * 2);
  }
}
.hero-h1 {
  font-family: var(--font-display);
  font-size: clamp(40px, 6.4vw, 72px);
  font-weight: 600;
  line-height: 1.06;
  letter-spacing: -0.032em;
  color: var(--ink-dark);
  margin-bottom: var(--s-4);
  text-wrap: balance;
}
.hero-sub {
  font-size: var(--text-body);
  color: var(--ink-dark-muted);
  max-width: 560px;
  margin-inline: auto;
  margin-bottom: var(--s-5);
}
@media (min-width: ${bpMd}px) {
  .hero-sub { font-size: 21px; line-height: 1.42; max-width: 640px; }
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--s-5);
  margin-bottom: var(--s-6);
}
.btn-pill {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--hit-min);
  padding-inline: var(--s-5);
  border-radius: 980px;
  border: 0;
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 80%, #ffffff), var(--accent));
  color: var(--white);
  font-size: var(--text-body);
  cursor: pointer;
  box-shadow: inset 0 1px 0.5px rgba(255, 255, 255, 0.46), inset 0 -1px 1.5px rgba(0, 0, 0, 0.25), 0 4px 16px color-mix(in srgb, var(--accent) 34%, transparent);
  transition: filter 0.2s var(--ease), transform 0.22s cubic-bezier(0.32, 1.24, 0.42, 1);
}
.btn-pill::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 48%);
  pointer-events: none;
}
.btn-pill:hover { filter: brightness(1.06); }
.btn-pill:active { transform: scale(0.96); }

.text-link {
  display: inline-flex;
  align-items: center;
  gap: var(--s-1);
  min-height: var(--hit-min);
  font-size: var(--text-body);
  color: var(--accent);
}
.text-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.is-dark .text-link { color: var(--accent-dark); }

.hero-prism-wrap { max-width: 780px; margin-inline: auto; }
.hero-prism-svg { display: block; width: 100%; height: auto; }

/* ---------- Shared Museum Chapter Rhythm ---------- */
.chapter { padding-block: calc(var(--s-7) + var(--s-6)); }
@media (min-width: ${bpLg}px) { .chapter { padding-block: calc(var(--s-7) * 2 + var(--s-4)); } }
.chapter-white { background: var(--white); color: var(--ink); }
.chapter-parchment { background: var(--parchment); color: var(--ink); }
.chapter-black { background: var(--black); color: var(--ink-dark); }
.chapter-head { text-align: center; max-width: 680px; margin-inline: auto; margin-bottom: var(--s-7); }
.chapter-h2 {
  font-family: var(--font-display);
  font-size: var(--text-h2);
  font-weight: 600;
  line-height: 1.09;
  letter-spacing: -0.028em;
  margin-bottom: var(--s-4);
  text-wrap: balance;
}
.chapter-lead { font-size: var(--text-body); color: var(--ink-muted); }
.chapter-black .chapter-lead { color: var(--ink-dark-muted); }

/* ---------- Apple Liquid Glass Sliding Segmented Control ---------- */
.seg-wrap { display: flex; justify-content: center; margin-bottom: var(--s-6); }
.lg-track {
  position: relative;
  isolation: isolate;
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: auto;
  padding: var(--s-1);
  border-radius: 980px;
  max-width: 100%;
  background: linear-gradient(180deg, rgba(118, 118, 128, 0.14) 0%, rgba(118, 118, 128, 0.09) 100%);
  backdrop-filter: blur(18px) saturate(170%);
  -webkit-backdrop-filter: blur(18px) saturate(170%);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.07), inset 0 -1px 0 rgba(255, 255, 255, 0.72), 0 0 0 0.5px rgba(0, 0, 0, 0.06);
  --lg-mx: 50%;
  --lg-my: 50%;
  --lg-hover: 0;
}
@media (min-width: ${bpMd}px) { .lg-track { grid-auto-columns: 1fr; } }
.lg-track::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 0;
  opacity: var(--lg-hover);
  background: radial-gradient(140px circle at var(--lg-mx) var(--lg-my), rgba(255, 255, 255, 0.52), transparent 68%);
  transition: opacity 0.24s var(--ease);
}
.lg-thumb {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  border-radius: 980px;
  pointer-events: none;
  will-change: transform, width, height;
  opacity: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.72) 52%, rgba(240, 245, 255, 0.86) 100%);
  backdrop-filter: blur(20px) saturate(200%);
  -webkit-backdrop-filter: blur(20px) saturate(200%);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 1), inset 0 -1px 1.5px rgba(0, 0, 0, 0.05), 0 0 0 0.5px rgba(255, 255, 255, 0.9), 0 4px 14px rgba(0, 0, 0, 0.09), 0 1px 3px rgba(0, 0, 0, 0.06);
  transition: transform 0.42s cubic-bezier(0.32, 1.22, 0.42, 1), width 0.38s cubic-bezier(0.32, 1.22, 0.42, 1), height 0.38s cubic-bezier(0.32, 1.22, 0.42, 1), opacity 0.16s var(--ease);
}
.lg-thumb::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(90deg, transparent 8%, rgba(255, 255, 255, 0.92) 32%, rgba(198, 224, 255, 0.55) 66%, transparent 92%);
  mask-image: linear-gradient(180deg, #000 0%, transparent 32%);
  -webkit-mask-image: linear-gradient(180deg, #000 0%, transparent 32%);
  pointer-events: none;
}
.lg-thumb.is-ready { opacity: 1; }
.lg-thumb.is-instant { transition: none !important; }
.lg-thumb.is-morphing { filter: brightness(1.04) saturate(1.18); }

.chapter-black .lg-track, .lg-track.lg-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.05) 100%);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.55), inset 0 0 0 0.5px rgba(255, 255, 255, 0.16), 0 8px 24px rgba(0, 0, 0, 0.36);
}
.chapter-black .lg-track::after, .lg-track.lg-dark::after {
  background: radial-gradient(140px circle at var(--lg-mx) var(--lg-my), rgba(255, 255, 255, 0.22), transparent 68%);
}
.chapter-black .lg-thumb, .lg-track.lg-dark .lg-thumb {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.11) 54%, rgba(210, 232, 255, 0.17) 100%);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.52), inset 0 -1px 1.5px rgba(0, 0, 0, 0.45), 0 0 0 0.5px rgba(255, 255, 255, 0.26), 0 6px 18px rgba(0, 0, 0, 0.50);
}
.chapter-black .lg-thumb::before, .lg-track.lg-dark .lg-thumb::before {
  background: linear-gradient(90deg, transparent 8%, rgba(255, 255, 255, 0.65) 30%, rgba(130, 198, 255, 0.52) 68%, transparent 92%);
}

.lg-btn {
  position: relative;
  z-index: 2;
  min-height: var(--hit-min);
  padding-inline: var(--s-3);
  border: 0;
  border-radius: 980px;
  background: transparent;
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--ink-muted);
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.22s var(--ease), transform 0.16s var(--ease);
}
@media (min-width: ${bpMd}px) { .lg-btn { padding-inline: var(--s-5); } }
.lg-btn:hover { color: var(--ink); }
.lg-btn:active { transform: scale(0.96); }
.lg-btn[aria-selected="true"] { color: var(--ink); font-weight: 600; }
.chapter-black .lg-btn, .lg-track.lg-dark .lg-btn { color: var(--ink-dark-muted); }
.chapter-black .lg-btn:hover, .lg-track.lg-dark .lg-btn:hover,
.chapter-black .lg-btn[aria-selected="true"], .lg-track.lg-dark .lg-btn[aria-selected="true"] { color: var(--white); }

/* ---------- Stage, Metrics, Dark Flow & Code ---------- */
.stage-sheet {
  background: var(--parchment);
  border-radius: 24px;
  padding: var(--s-6);
  text-align: center;
}
@media (min-width: ${bpMd}px) { .stage-sheet { padding: var(--s-7); } }
.stage-title { font-size: var(--text-body); font-weight: 600; margin-bottom: var(--s-3); }
.stage-copy { font-size: var(--text-body); color: var(--ink-muted); max-width: 600px; margin-inline: auto; margin-bottom: var(--s-6); }

.metric-trio {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s-5);
  padding-top: var(--s-6);
  border-top: 1px solid var(--hairline-light);
}
@media (min-width: ${bpMd}px) { .metric-trio { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.metric-col { display: flex; flex-direction: column; align-items: center; gap: var(--s-1); }
.metric-big { font-size: clamp(24px, 3vw, 32px); font-weight: 600; letter-spacing: -0.025em; line-height: 1.15; }
.metric-code { font-family: var(--font-code); font-size: 15px; font-weight: 600; padding-block: var(--s-1); }
.metric-cap { font-size: var(--text-sm); color: var(--ink-muted); }

.open-metrics {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s-6);
}
@media (min-width: ${bpMd}px) { .open-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.open-col { padding-top: var(--s-5); border-top: 1px solid var(--hairline-light); display: flex; flex-direction: column; gap: var(--s-2); }
.open-num { font-size: clamp(36px, 4.6vw, 52px); font-weight: 600; letter-spacing: -0.03em; line-height: 1.06; }
.open-label { font-size: var(--text-body); font-weight: 600; }
.open-sub { font-size: var(--text-sm); color: var(--ink-muted); }

.flow-panel { max-width: 720px; margin-inline: auto; text-align: center; }
.flow-nodes { display: flex; align-items: center; justify-content: center; gap: var(--s-4); margin-bottom: var(--s-5); flex-wrap: wrap; }
.flow-node { font-size: var(--text-body); font-weight: 600; color: var(--ink-dark-muted); transition: color 0.22s var(--ease); }
.flow-node.is-lit { color: var(--white); }
.flow-beam { width: 72px; height: 1px; background: var(--hairline-dark); position: relative; overflow: hidden; }
.flow-beam::after {
  content: '';
  position: absolute;
  top: 0;
  left: -36px;
  width: 36px;
  height: 1px;
  background: var(--accent-dark);
  animation: beamRun 2.2s var(--ease) infinite;
}
@keyframes beamRun { 0% { transform: translateX(0); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateX(108px); opacity: 0; } }
.flow-copy { font-size: var(--text-body); color: var(--ink-dark-muted); max-width: 580px; margin-inline: auto; }

.code-window { max-width: 780px; margin-inline: auto; border-radius: 18px; background: var(--ink); color: #f5f5f7; overflow: hidden; margin-bottom: var(--s-6); }
.code-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--s-2); padding: var(--s-2) var(--s-3); border-bottom: 1px solid rgba(255, 255, 255, 0.12); }
@media (min-width: ${bpMd}px) { .code-bar { gap: var(--s-4); padding: var(--s-2) var(--s-5); } }
.code-copy-btn { min-height: var(--hit-min); padding-inline: var(--s-3); border: 0; background: transparent; font-size: var(--text-sm); color: var(--accent-dark); cursor: pointer; white-space: nowrap; flex-shrink: 0; }
.code-copy-btn:hover { text-decoration: underline; }
.code-pre { padding: var(--s-5); overflow-x: auto; font-family: var(--font-code); font-size: var(--text-sm); line-height: 1.65; color: #f5f5f7; }

.site-footer { background: var(--parchment); color: var(--ink-muted); padding-bottom: var(--s-6); font-size: var(--text-sm); }
.footer-inner { padding-top: var(--s-5); border-top: 1px solid var(--hairline-light); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--s-4); }

@media (prefers-reduced-motion: reduce) {
  .flow-beam::after { animation: none; }
  .lg-thumb { transition: none !important; }
  *, *::before, *::after { transition-duration: 0.01ms !important; }
}
  </style>
</head>
<body>
  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a href="#top" class="wordmark">${escHtml(brand)}</a>
      <nav class="header-nav" aria-label="主导航">
        <a href="#modes" class="nav-a">核心体验</a>
        <a href="#metrics" class="nav-a">关键指标</a>
        <a href="#flow" class="nav-a">液态交互</a>
      </nav>
      <a href="#quickstart" class="nav-cta"><span class="nav-cta-pill">${escHtml(ctaPrimary)}</span></a>
    </div>
  </header>

  <main id="top">
    <section class="chapter-hero is-dark" data-surface="dark">
      <div class="container">
        <h1 class="hero-h1">${escHtml(headline)}</h1>
        <p class="hero-sub">${escHtml(subhead)}</p>
        <div class="hero-actions">
          <a href="#quickstart" class="btn-pill" id="primary-cta">${escHtml(ctaPrimary)}</a>
          <a href="#modes" class="text-link">${escHtml(ctaSecondary)}</a>
        </div>
        <figure class="hero-prism-wrap" aria-hidden="true">
          <svg class="hero-prism-svg" viewBox="0 0 800 300" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="prismFace" x1="120" y1="60" x2="680" y2="240" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16" />
                <stop offset="50%" stop-color="#ffffff" stop-opacity="0.04" />
                <stop offset="100%" stop-color="#ffffff" stop-opacity="0.12" />
              </linearGradient>
              <linearGradient id="prismBeam" x1="160" y1="185" x2="640" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.95" />
                <stop offset="52%" stop-color="#ffffff" stop-opacity="0.95" />
                <stop offset="100%" stop-color="${escHtml(accentDark)}" stop-opacity="0.95" />
              </linearGradient>
              <filter id="beamGlow" x="-20%" y="-80%" width="140%" height="260%">
                <feGaussianBlur stdDeviation="7" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <polygon points="150,215 215,96 635,66 655,178" fill="url(#prismFace)" stroke="rgba(255,255,255,0.22)" stroke-width="1" />
            <polygon points="150,215 225,232 655,178 215,96" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" />
            <line x1="175" y1="188" x2="632" y2="128" stroke="url(#prismBeam)" stroke-width="2.4" stroke-linecap="round" filter="url(#beamGlow)" />
            <ellipse cx="410" cy="246" rx="260" ry="18" fill="${escHtml(accentDark)}" opacity="0.10" />
          </svg>
        </figure>
      </div>
    </section>

    <section class="chapter chapter-white" id="modes" data-surface="light">
      <div class="container">
        <div class="chapter-head">
          <h2 class="chapter-h2">核心体验，按需切换。</h2>
          <p class="chapter-lead">使用 Apple Liquid Glass 滑动折射控件，在核心能力与设计规格间丝滑切换。</p>
        </div>
        <div class="seg-wrap">
          <div class="lg-track" data-lg-group role="tablist" aria-label="切换核心能力" id="lg-mode-tabs">
            <span class="lg-thumb" aria-hidden="true"></span>
            ${modesData.map((m, idx) => `<button type="button" class="lg-btn" role="tab" aria-selected="${idx === 0}" data-mode-idx="${idx}">${escHtml(m.label)}</button>`).join('')}
          </div>
        </div>
        <div class="stage-sheet" aria-live="polite">
          <h3 class="stage-title" id="mode-title">${escHtml(modesData[0]?.title || '')}</h3>
          <p class="stage-copy" id="mode-copy">${escHtml(modesData[0]?.copy || '')}</p>
          <div class="metric-trio">
            <div class="metric-col"><span class="metric-big num" id="mode-m1">${escHtml(modesData[0]?.m1 || '')}</span><span class="metric-cap" id="mode-c1">${escHtml(modesData[0]?.c1 || '')}</span></div>
            <div class="metric-col"><span class="metric-big num" id="mode-m2">${escHtml(modesData[0]?.m2 || '')}</span><span class="metric-cap" id="mode-c2">${escHtml(modesData[0]?.c2 || '')}</span></div>
            <div class="metric-col"><span class="metric-code" id="mode-m3">${escHtml(modesData[0]?.m3 || '')}</span><span class="metric-cap" id="mode-c3">${escHtml(modesData[0]?.c3 || '')}</span></div>
          </div>
        </div>
      </div>
    </section>

    <section class="chapter chapter-parchment" id="metrics" data-surface="light">
      <div class="container">
        <div class="chapter-head">
          <h2 class="chapter-h2">清晰尺度，一眼可读。</h2>
          <p class="chapter-lead">摒弃冗余边框卡片，以苹果官网开放式大字与发丝分隔线呈现核心指标。</p>
        </div>
        <div class="open-metrics">
          ${metrics.map((m, i) => `<div class="open-col"><div class="open-num num">${escHtml(m.value)}${escHtml(m.suffix || '')}</div><div class="open-label">${escHtml(m.label)}</div><p class="open-sub">${escHtml(features[i]?.desc || sys.name)}</p></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="chapter chapter-black is-dark" id="flow" data-surface="dark">
      <div class="container">
        <div class="chapter-head">
          <h2 class="chapter-h2">深浅材质，自动适配。</h2>
          <p class="chapter-lead">黑曜石章节中的液态玻璃控件自动切换冷蓝折射弧边与深色磨砂轨道。</p>
        </div>
        <div class="flow-panel">
          <div class="seg-wrap">
            <div class="lg-track" data-lg-group role="tablist" aria-label="查看设计原则阶段" id="lg-stage-tabs">
              <span class="lg-thumb" aria-hidden="true"></span>
              ${stagesData.map((s, idx) => `<button type="button" class="lg-btn" role="tab" aria-selected="${idx === 0}" data-stage-idx="${idx}">${escHtml(s.label)}</button>`).join('')}
            </div>
          </div>
          <div class="flow-nodes" aria-hidden="true">
            <span class="flow-node is-lit" id="flow-left">${escHtml(sys.name)} · 空间秩序</span>
            <span class="flow-beam"></span>
            <span class="flow-node" id="flow-right">Apple Liquid Glass · 折射交互</span>
          </div>
          <p class="flow-copy" id="flow-copy">${escHtml(stagesData[0].summary)}</p>
        </div>
      </div>
    </section>

    <section class="chapter chapter-parchment" id="quickstart" data-surface="light">
      <div class="container">
        <div class="chapter-head">
          <h2 class="chapter-h2">一条命令，零违规交付。</h2>
          <p class="chapter-lead">使用 design-system-layouts-skill v5.0 直接生成并审计你的极简液态玻璃页面。</p>
        </div>
        <div class="code-window">
          <div class="code-bar">
            <div class="lg-track lg-dark" data-lg-group role="tablist" aria-label="选择代码片段" id="lg-code-tabs">
              <span class="lg-thumb" aria-hidden="true"></span>
              <button type="button" class="lg-btn" role="tab" aria-selected="true" data-code-key="cli">CLI</button>
              <button type="button" class="lg-btn" role="tab" aria-selected="false" data-code-key="css">CSS</button>
              <button type="button" class="lg-btn" role="tab" aria-selected="false" data-code-key="html">HTML</button>
            </div>
            <button type="button" class="code-copy-btn" id="btn-copy-code">复制</button>
          </div>
          <pre class="code-pre"><code id="code-display">${escHtml(codeData.cli)}</code></pre>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>Generated by <strong>design-system-layouts-skill v5.0</strong> · Style: <code>apple-minimal</code> · System: <code>${sys.id}</code> · Palette: <code>${paletteObj.id}</code> · Font: <code>${fontObj?.id || 'apple-neo'}</code></span>
      <span>Apple Liquid Glass · Audited 0 violations</span>
    </div>
  </footer>

  <script>
  (function () {
    'use strict';
    var MODES = ${JSON.stringify(modesData)};
    var STAGES = ${JSON.stringify(stagesData)};
    var CODE = ${JSON.stringify(codeData)};
    var activeCode = 'cli';
    var timers = new WeakMap();

    function syncLG(track, instant) {
      if (!track) return;
      var thumb = track.querySelector('.lg-thumb');
      var act = track.querySelector('[aria-selected="true"]');
      if (!thumb || !act || !act.offsetWidth) return;
      if (instant) {
        thumb.classList.add('is-instant');
      } else {
        thumb.classList.remove('is-instant');
        thumb.classList.add('is-morphing');
        clearTimeout(timers.get(track));
        timers.set(track, setTimeout(function () { thumb.classList.remove('is-morphing'); }, 320));
      }
      thumb.style.width = act.offsetWidth + 'px';
      thumb.style.height = act.offsetHeight + 'px';
      thumb.style.transform = 'translate3d(' + act.offsetLeft + 'px,' + act.offsetTop + 'px,0)';
      thumb.classList.add('is-ready');
      if (instant) { void thumb.offsetWidth; thumb.classList.remove('is-instant'); }
    }

    var tracks = Array.from(document.querySelectorAll('[data-lg-group]'));
    var syncAll = function () { tracks.forEach(function (tr) { syncLG(tr, true); }); };
    tracks.forEach(function (tr) {
      tr.addEventListener('pointermove', function (e) {
        var r = tr.getBoundingClientRect();
        tr.style.setProperty('--lg-mx', (e.clientX - r.left).toFixed(1) + 'px');
        tr.style.setProperty('--lg-my', (e.clientY - r.top).toFixed(1) + 'px');
        tr.style.setProperty('--lg-hover', '1');
      }, { passive: true });
      tr.addEventListener('pointerleave', function () { tr.style.setProperty('--lg-hover', '0'); }, { passive: true });
    });

    document.getElementById('lg-mode-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-mode-idx]');
      if (!b) return;
      var idx = Number(b.dataset.modeIdx), m = MODES[idx];
      if (!m) return;
      this.querySelectorAll('[data-mode-idx]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      syncLG(this, false);
      document.getElementById('mode-title').textContent = m.title;
      document.getElementById('mode-copy').textContent = m.copy;
      document.getElementById('mode-m1').textContent = m.m1;
      document.getElementById('mode-c1').textContent = m.c1;
      document.getElementById('mode-m2').textContent = m.m2;
      document.getElementById('mode-c2').textContent = m.c2;
      document.getElementById('mode-m3').textContent = m.m3;
      document.getElementById('mode-c3').textContent = m.c3;
    });

    document.getElementById('lg-stage-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-stage-idx]');
      if (!b) return;
      var s = STAGES[Number(b.dataset.stageIdx)];
      if (!s) return;
      this.querySelectorAll('[data-stage-idx]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      syncLG(this, false);
      document.getElementById('flow-left').classList.toggle('is-lit', s.lit === 'left');
      document.getElementById('flow-right').classList.toggle('is-lit', s.lit === 'right');
      document.getElementById('flow-copy').textContent = s.summary;
    });

    document.getElementById('lg-code-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-code-key]');
      if (!b) return;
      activeCode = b.dataset.codeKey;
      this.querySelectorAll('[data-code-key]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      syncLG(this, false);
      document.getElementById('code-display').textContent = CODE[activeCode] || '';
    });

    document.getElementById('btn-copy-code').addEventListener('click', function (e) {
      var btn = e.currentTarget, txt = CODE[activeCode] || '', ok = false;
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0.01';
        document.body.appendChild(ta); ta.select(); ok = !!document.execCommand('copy'); document.body.removeChild(ta);
      } catch {}
      var done = function () { btn.textContent = '已复制'; setTimeout(function () { btn.textContent = '复制'; }, 1800); };
      if (ok) done();
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(function () {});
    });

    var header = document.getElementById('site-header');
    var sections = Array.from(document.querySelectorAll('main > section[data-surface]'));
    var syncHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      var onLight = false;
      for (var i = 0; i < sections.length; i++) {
        var r = sections[i].getBoundingClientRect();
        if (r.top <= 48 && r.bottom > 48) { onLight = sections[i].dataset.surface === 'light'; break; }
      }
      header.classList.toggle('is-on-light', onLight);
    };
    syncHeader();
    syncAll();
    requestAnimationFrame(syncAll);
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('resize', function () { syncHeader(); syncAll(); }, { passive: true });
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function (entries) { entries.forEach(function (en) { syncLG(en.target, true); }); });
      tracks.forEach(function (tr) { ro.observe(tr); });
    }
  })();
  </script>
</body>
</html>
`;
}

/**
 * Fully automatically generate a complete, self-contained, interactive, audit-passing HTML website.
 * Dispatches between 'apple-minimal' (Apple × Google minimalist + Liquid Glass switches) and 'studio-showcase' (curated 20-FX interactive stage).
 */
function generateSiteHtml(specs, effectsData, recipe, custom = {}) {
  const effectiveStyle = custom.style && custom.style !== 'auto' ? custom.style : (recipe.style || 'studio-showcase');
  if (effectiveStyle === 'apple-minimal') {
    return generateAppleMinimalHtml(specs, effectsData, recipe, custom);
  }

  const scenario = effectsData.scenarios[recipe.scenarioId] || effectsData.scenarios['ai-product'];
  const sys = specs.systems[recipe.systemId] || specs.systems.carbon;
  const paletteObj = effectsData.palettes[recipe.paletteId] || Object.values(effectsData.palettes)[0];
  const pal = paletteObj[recipe.theme] || paletteObj.dark;
  const fontObj = (effectsData.fonts && effectsData.fonts[recipe.fontId]) || Object.values(effectsData.fonts || {})[0];
  const includeWebfonts = custom.includeWebfonts !== false;
  const { md: bpMd, lg: bpLg } = pickSystemBreakpoints(sys);
  const hitMin = Math.max(44, sys.hitTarget?.touch || 44);
  const readableMax = Math.min(760, sys.readableMaxWidth || 720);

  const brand = custom.brand?.trim() || scenario.brand;
  const headline = custom.headline?.trim() || scenario.headline;
  const subhead = custom.subhead?.trim() || scenario.subhead;
  const ctaPrimary = custom.ctaPrimary?.trim() || scenario.ctaPrimary;
  const ctaSecondary = custom.ctaSecondary?.trim() || scenario.ctaSecondary;

  const p = recipe.picks;
  const byId = new Map(effectsData.effects.map((e) => [e.id, e]));
  const recipeBadges = SLOT_ORDER.map((slot) => {
    const eff = byId.get(p[slot]);
    const lib = eff ? effectsData.libraries[eff.library] : null;
    return eff ? `${effectsData.slots[slot].label}: ${eff.name} (${lib?.name || eff.library})` : '';
  }).filter(Boolean);
  if (fontObj) {
    recipeBadges.push(`中英文字体: ${fontObj.name} (${fontObj.en})`);
  }

  const tokensCss = emitSystemCssTokens(sys);
  const webfontsHeadMarkup =
    includeWebfonts && fontObj?.googleFontsUrl
      ? `  <link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n  <link id="ds-webfonts-link" rel="stylesheet" href="${escHtml(fontObj.googleFontsUrl)}" />\n`
      : '';

  // Build Background Markup (4 curated backgrounds)
  const bgMarkup =
    p.background === 'rb-aurora'
      ? `<div class="fx-bg fx-aurora" aria-hidden="true"><span class="aur-blob a1"></span><span class="aur-blob a2"></span><span class="aur-blob a3"></span></div>`
      : p.background === 'ac-aurora-background'
        ? `<div class="fx-bg fx-ac-aurora" aria-hidden="true"><div class="ac-aurora-sheet"></div><div class="ac-aurora-sheet s2"></div></div>`
        : p.background === 'rb-silk'
          ? `<div class="fx-bg fx-silk" aria-hidden="true"><svg viewBox="0 0 1200 440" preserveAspectRatio="none"><path class="silk-l s1" d="M-40 210 Q 280 80 600 210 T 1240 210" /><path class="silk-l s2" d="M-40 260 Q 300 130 620 260 T 1240 260" /><path class="silk-l s3" d="M-40 310 Q 320 180 640 310 T 1240 310" /><path class="silk-l s4" d="M-40 160 Q 260 40 580 160 T 1240 160" /></svg></div>`
          : `<canvas class="fx-bg fx-chrome-canvas" id="fx-chrome-canvas" aria-hidden="true"></canvas>`;

  // Build Navigation Markup (4 curated navigations: lg-segmented-switch, rb-gooey-nav, rb-dock, mp-dock)
  const navMarkup =
    p.navigation === 'lg-segmented-switch'
      ? `<header class="site-nav-wrap">
          <div class="container nav-row">
            <strong class="brand-text">${escHtml(brand)}</strong>
            <nav class="lg-nav-track" id="lg-header-nav" aria-label="主导航">
              <span class="lg-nav-thumb" id="lg-nav-thumb" aria-hidden="true"></span>
              <a href="#features" class="nav-a is-active">核心能力</a>
              <a href="#colorways" class="nav-a">配色与字体</a>
              <a href="#metrics" class="nav-a">关键指标</a>
              <a href="#recipe" class="nav-a">搭配清单</a>
            </nav>
          </div>
        </header>`
      : p.navigation === 'rb-gooey-nav'
        ? `<header class="site-nav-wrap">
            <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="gooey-nav-filter"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="atop"/></filter></defs></svg>
            <div class="container nav-row">
              <strong class="brand-text">${escHtml(brand)}</strong>
              <nav class="gooey-nav" id="gooey-nav" aria-label="主导航">
                <div class="gooey-blobs" aria-hidden="true"><span class="gooey-indicator" id="gooey-ind"></span><span class="gooey-trail" id="gooey-trail"></span></div>
                <a href="#features" class="nav-a is-active" data-nav-idx="0">核心能力</a>
                <a href="#colorways" class="nav-a" data-nav-idx="1">配色与字体</a>
                <a href="#metrics" class="nav-a" data-nav-idx="2">关键指标</a>
                <a href="#recipe" class="nav-a" data-nav-idx="3">搭配清单</a>
              </nav>
            </div>
          </header>`
        : `<header class="site-nav-wrap">
            <div class="container nav-row">
              <strong class="brand-text">${escHtml(brand)}</strong>
              <nav class="top-links" aria-label="主导航">
                <a href="#features" class="nav-a is-active">核心能力</a>
                <a href="#colorways" class="nav-a">配色与字体</a>
                <a href="#metrics" class="nav-a">关键指标</a>
                <a href="#recipe" class="nav-a">搭配清单</a>
              </nav>
            </div>
          </header>`;

  const dockMarkup =
    p.navigation === 'rb-dock' || p.navigation === 'mp-dock'
      ? `<nav class="floating-dock ${p.navigation === 'mp-dock' ? 'is-mp-dock' : 'is-rb-dock'}" id="floating-dock" data-dock-kind="${p.navigation}" aria-label="悬浮停靠导航">
          <a href="#top" class="dock-item" data-tip="顶部"><span>⌂</span></a>
          <a href="#features" class="dock-item" data-tip="能力"><span>◈</span></a>
          <a href="#colorways" class="dock-item" data-tip="配色字体"><span>◐</span></a>
          <a href="#metrics" class="dock-item" data-tip="指标"><span>▤</span></a>
          <a href="#recipe" class="dock-item" data-tip="清单"><span>⌘</span></a>
        </nav>`
      : '';

  // Hero Headline Markup (3 curated hero texts: rb-split-text, rb-blur-text, rb-shiny-text)
  const heroTitleMarkup = `<h1 class="hero-h1" data-text-fx="${p.heroText}" data-raw="${escHtml(headline)}">${escHtml(headline)}</h1>`;

  // Primary CTA Markup (4 curated CTAs: lg-tinted-pill, ac-moving-border, rb-magnet, rb-click-spark)
  const ctaPrimaryMarkup =
    p.ctaControl === 'ac-moving-border'
      ? `<button type="button" class="cta-moving-wrap" id="primary-cta" data-cta-fx="ac-moving-border">
          <span class="cta-moving-inner">${escHtml(ctaPrimary)}</span>
        </button>`
      : `<button type="button" class="cta-btn cta-primary fx-cta-${p.ctaControl}" id="primary-cta" data-cta-fx="${p.ctaControl}">
          <span class="cta-label">${escHtml(ctaPrimary)}</span>
        </button>`;

  // Live Colorway + Typography Runtime Maps
  const palettesRuntime = {};
  for (const pid of Object.keys(effectsData.palettes)) {
    const po = effectsData.palettes[pid];
    palettesRuntime[pid] = {
      id: po.id,
      name: po.name,
      swatches: po.swatches,
      tokens: po[recipe.theme] || po.dark
    };
  }

  const fontsRuntime = {};
  for (const fid of Object.keys(effectsData.fonts || {})) {
    const fo = effectsData.fonts[fid];
    fontsRuntime[fid] = {
      id: fo.id,
      name: fo.name,
      en: fo.en,
      tag: fo.tag,
      displayStack: fo.displayStack,
      bodyStack: fo.bodyStack,
      monoStack: fo.monoStack,
      displayWeight: fo.displayWeight,
      displayTracking: fo.displayTracking,
      displayLineHeight: fo.displayLineHeight,
      bodyLineHeight: fo.bodyLineHeight,
      googleFontsUrl: includeWebfonts ? fo.googleFontsUrl : ''
    };
  }

  const heroStageCardMarkup = `
    <div class="fx-card fx-card-${p.surfaceCard} hero-stage-card" tabindex="0">
      <div class="fx-card-inner">
        <div class="stage-head">
          <span class="card-tag">${escHtml(byId.get(p.surfaceCard)?.name || p.surfaceCard)} · ${escHtml(sys.id.toUpperCase())}</span>
          <span class="mono stage-pal-name" id="live-palette-name">${escHtml(paletteObj.name)}</span>
        </div>
        <h2 class="stage-title">多配色 × 中英文字体实时联动舞台</h2>
        <p class="card-desc">点选下方 6 套配色与 6 套中英文字体，整站背景（${escHtml(byId.get(p.background)?.name)}）、材质卡片、大标题字形与等宽数据同步切换。</p>
        <div class="swatch-grid" id="live-palette-switcher" role="group" aria-label="实时切换配色方案">
          ${Object.values(effectsData.palettes)
            .map(
              (po) => `<button type="button" class="swatch-btn ${po.id === paletteObj.id ? 'is-active' : ''}" data-pal-id="${po.id}" aria-pressed="${po.id === paletteObj.id}">
                <span class="swatch-dots" aria-hidden="true">
                  <i style="background:${po.swatches[0]}"></i>
                  <i style="background:${po.swatches[1]}"></i>
                </span>
                <span>${escHtml(po.name.split(' × ')[0])}</span>
              </button>`
            )
            .join('')}
        </div>
        <div class="stage-subhead">
          <span class="card-tag">TYPOGRAPHY · 6 套字族</span>
          <span class="mono stage-pal-name" id="live-font-name">${escHtml(fontObj?.name || '')}</span>
        </div>
        <div class="font-pill-grid" id="live-font-switcher" role="group" aria-label="实时切换中英文字体">
          ${Object.values(effectsData.fonts || {})
            .map(
              (fo) => `<button type="button" class="font-pill-btn ${fo.id === fontObj?.id ? 'is-active' : ''}" data-font-id="${fo.id}" aria-pressed="${fo.id === fontObj?.id}">
                <span class="font-pill-aa" style="font-family:${escHtml(fo.displayStack)}">Aa</span>
                <span>${escHtml(fo.name.split(' · ')[0])}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>
    </div>`;

  const featureCardsHtml = scenario.features
    .map(
      (f, idx) => `
      <article class="fx-card fx-card-${p.surfaceCard}" tabindex="0">
        <div class="fx-card-inner">
          <span class="card-tag">${escHtml(f.tag)} · 0${idx + 1}</span>
          <h3 class="card-title">${escHtml(f.title)}</h3>
          <p class="card-desc">${escHtml(f.desc)}</p>
          <span class="card-more">${escHtml(byId.get(p.surfaceCard)?.zhName || p.surfaceCard)} · 悬停体验 →</span>
        </div>
      </article>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escHtml(brand)} — ${escHtml(headline)}</title>
${webfontsHeadMarkup}  <style>
${tokensCss}

:root {
  --bg: ${pal.bg};
  --surface: ${pal.surface};
  --surface-2: ${pal.surface2};
  --ink: ${pal.ink};
  --muted: ${pal.muted};
  --hairline: ${pal.hairline};
  --hairline-strong: ${pal.hairlineStrong};
  --accent: ${pal.accent};
  --accent-2: ${pal.accent2};
  --accent-3: ${pal.accent3 || pal.accent};
  --accent-ink: ${pal.accentInk};
  --glass: ${pal.glass};
  --hit-min: ${hitMin}px;
  --readable-max: ${readableMax}px;
  --font-display: ${fontObj?.displayStack || "'IBM Plex Sans', 'Noto Sans SC', system-ui, sans-serif"};
  --font-sans: ${fontObj?.bodyStack || "'IBM Plex Sans', 'Noto Sans SC', system-ui, sans-serif"};
  --font-mono: ${fontObj?.monoStack || "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"};
  --font-display-weight: ${fontObj?.displayWeight || '700'};
  --font-display-track: ${fontObj?.displayTracking || '-0.025em'};
  --font-display-lh: ${fontObj?.displayLineHeight || '1.15'};
  --font-body-lh: ${fontObj?.bodyLineHeight || '1.65'};
  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  padding: 0;
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: var(--font-body-lh);
  color: var(--ink);
  background: var(--bg);
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
  transition: background-color 0.35s var(--ease-spring), color 0.35s var(--ease-spring);
}
h1, h2, h3, p, ul { margin: 0; }
a { color: inherit; text-decoration: none; }
button { font: inherit; color: inherit; }
.mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.container { width: 100%; max-width: 1184px; margin-inline: auto; padding-inline: var(--s-4); }
@media (min-width: ${bpMd}px) { .container { padding-inline: var(--s-5); } }
@media (min-width: ${bpLg}px) { .container { padding-inline: var(--s-6); } }

/* Scroll Progress */
.scroll-progress { position: fixed; top: 0; left: 0; height: 3px; width: 0; background: linear-gradient(90deg, var(--accent), var(--accent-2)); z-index: 60; transition: width 0.08s linear; }

/* Navigation (Gooey Nav / Dock companion header) */
.site-nav-wrap { position: sticky; top: 0; z-index: 40; padding-block: var(--s-3); background: var(--glass); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-bottom: 1px solid var(--hairline); }
.nav-row { display: flex; align-items: center; justify-content: space-between; gap: var(--s-4); flex-wrap: wrap; }
.brand-text { font-family: var(--font-display); font-size: 16px; font-weight: var(--font-display-weight); letter-spacing: var(--font-display-track); }
.top-links { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-1); }
.nav-a { display: inline-flex; align-items: center; min-height: var(--hit-min); padding-inline: var(--s-3); font-size: 13px; font-weight: 500; color: var(--muted); border-radius: 999px; position: relative; z-index: 2; transition: color 0.2s var(--ease-spring); }
.nav-a:hover, .nav-a.is-active { color: var(--ink); }

.gooey-nav { position: relative; display: inline-flex; align-items: center; gap: var(--s-1); padding: var(--s-1); border-radius: 999px; border: 1px solid var(--hairline-strong); background: var(--surface-2); }
.gooey-blobs { position: absolute; inset: 0; filter: url(#gooey-nav-filter); pointer-events: none; z-index: 1; }
.gooey-indicator, .gooey-trail { position: absolute; top: 4px; bottom: 4px; left: 4px; width: 76px; border-radius: 999px; background: linear-gradient(90deg, var(--accent), var(--accent-2)); opacity: 0.34; transition: transform 0.34s var(--ease-spring), width 0.34s var(--ease-spring); }
.gooey-trail { transition-duration: 0.58s; opacity: 0.22; }

/* Apple Liquid Glass Sliding Header Nav */
.lg-nav-track { position: relative; isolation: isolate; display: inline-flex; flex-wrap: wrap; align-items: center; padding: var(--s-1); border-radius: 980px; background: color-mix(in srgb, var(--surface-2) 76%, transparent); backdrop-filter: blur(18px) saturate(180%); -webkit-backdrop-filter: blur(18px) saturate(180%); box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.22), inset 0 0 0 0.5px var(--hairline-strong); }
.lg-nav-thumb { position: absolute; top: 0; left: 0; z-index: 1; border-radius: 980px; pointer-events: none; background: linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, #ffffff), color-mix(in srgb, var(--surface) 74%, var(--accent))); backdrop-filter: blur(20px) saturate(190%); -webkit-backdrop-filter: blur(20px) saturate(190%); box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.6), 0 4px 14px rgba(0, 0, 0, 0.14); transition: transform 0.42s cubic-bezier(0.32, 1.22, 0.42, 1), width 0.38s cubic-bezier(0.32, 1.22, 0.42, 1), height 0.38s cubic-bezier(0.32, 1.22, 0.42, 1); }

/* Floating Dock (React Bits wide magnification vs Motion Primitives crisp spring) */
.floating-dock {
  position: fixed; left: 50%; bottom: var(--s-4); transform: translateX(-50%); z-index: 45;
  display: inline-flex; align-items: flex-end; gap: var(--s-2); padding: var(--s-2) var(--s-3);
  background: var(--glass); backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid var(--hairline-strong); border-radius: 20px;
  box-shadow: 0 18px 42px -14px rgba(0, 0, 0, 0.38);
}
.floating-dock.is-mp-dock { border-radius: 14px; gap: var(--s-1); }
.dock-item {
  position: relative; min-width: var(--hit-min); min-height: var(--hit-min);
  display: grid; place-items: center; border-radius: 12px;
  background: var(--surface); border: 1px solid var(--hairline);
  font-size: 17px; transition: transform 0.2s var(--ease-spring), border-color 0.2s, color 0.2s;
  transform-origin: bottom center;
}
.dock-item:hover { border-color: var(--accent); color: var(--accent); }
.dock-item::after {
  content: attr(data-tip); position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%) translateY(4px);
  padding: var(--s-1) var(--s-2); border-radius: 6px; background: var(--surface); border: 1px solid var(--hairline-strong);
  font-size: 11px; color: var(--ink); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 0.16s, transform 0.16s;
}
.dock-item:hover::after { opacity: 1; transform: translateX(-50%) translateY(0); }

/* Hero & 4 Curated Ambient Backgrounds */
.hero { position: relative; overflow: hidden; padding-block: var(--s-7); border-bottom: 1px solid var(--hairline); }
@media (min-width: ${bpLg}px) { .hero { padding-block: var(--s-8); } }
.fx-bg { position: absolute; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }

/* 1. React Bits Aurora */
.aur-blob { position: absolute; border-radius: 50%; filter: blur(78px); opacity: 0.32; animation: aurDrift 13s ease-in-out infinite alternate; }
.aur-blob.a1 { width: 460px; height: 460px; left: -90px; top: -110px; background: var(--accent); }
.aur-blob.a2 { width: 400px; height: 400px; right: -70px; top: 20px; background: var(--accent-2); animation-delay: -4.5s; }
.aur-blob.a3 { width: 340px; height: 340px; left: 36%; bottom: -130px; background: var(--accent-3); opacity: 0.24; animation-delay: -8.5s; }
@keyframes aurDrift { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(48px, -30px) scale(1.16); } }

/* 2. Aceternity Aurora Background (tilted north-lights curtains) */
.fx-ac-aurora { mask-image: radial-gradient(ellipse 85% 75% at 50% 25%, #000 35%, transparent 100%); -webkit-mask-image: radial-gradient(ellipse 85% 75% at 50% 25%, #000 35%, transparent 100%); }
.ac-aurora-sheet {
  position: absolute; inset: -35%;
  background: repeating-linear-gradient(108deg, transparent 0%, var(--accent) 12%, var(--accent-2) 24%, var(--accent-3) 34%, transparent 48%);
  background-size: 260% 260%; filter: blur(46px); opacity: 0.34;
  animation: acAuroraSlide 16s ease-in-out infinite alternate;
}
.ac-aurora-sheet.s2 { opacity: 0.22; animation-duration: 22s; animation-direction: alternate-reverse; transform: rotate(-8deg); }
@keyframes acAuroraSlide { 0% { background-position: 0% 50%; transform: translateX(-4%); } 100% { background-position: 100% 50%; transform: translateX(4%); } }

/* 3. React Bits Silk */
.fx-silk svg { width: 100%; height: 100%; }
.silk-l { fill: none; stroke: var(--accent); stroke-width: 1.75; opacity: 0.3; animation: silkWave 7.5s ease-in-out infinite alternate; }
.silk-l.s2 { stroke: var(--accent-2); opacity: 0.24; animation-delay: -2.2s; }
.silk-l.s3 { stroke: var(--accent-3); opacity: 0.19; animation-delay: -4.4s; }
.silk-l.s4 { stroke: var(--accent); opacity: 0.14; animation-delay: -6.1s; }
@keyframes silkWave { from { transform: translateY(-14px); } to { transform: translateY(16px); } }

/* 4. React Bits Liquid Chrome */
.fx-chrome-canvas { width: 100%; height: 100%; display: block; opacity: 0.44; }

.hero-inner { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-6); align-items: center; }
@media (min-width: ${bpLg}px) { .hero-inner { grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr); } }
.kicker { font-family: var(--font-mono); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent); margin-bottom: var(--s-3); }
.hero-h1 { font-family: var(--font-display); font-size: clamp(30px, 4.4vw, 50px); font-weight: var(--font-display-weight); line-height: var(--font-display-lh); letter-spacing: var(--font-display-track); margin-bottom: var(--s-4); }
.hero-sub { font-size: 16px; color: var(--muted); max-width: var(--readable-max); margin-bottom: var(--s-5); }
.hero-cta-row { display: flex; flex-wrap: wrap; gap: var(--s-3); align-items: center; }

/* 3 Curated Hero Text FX */
.split-char { display: inline-block; opacity: 0; transform: translateY(18px); animation: splitIn 0.62s var(--ease-spring) forwards; }
@keyframes splitIn { to { opacity: 1; transform: translateY(0); } }
.blur-word { display: inline-block; filter: blur(11px); opacity: 0; animation: blurIn 0.85s var(--ease-spring) forwards; }
@keyframes blurIn { to { filter: blur(0); opacity: 1; } }
[data-text-fx="rb-shiny-text"] {
  background: linear-gradient(112deg, var(--ink) 32%, var(--accent) 46%, var(--accent-2) 54%, var(--ink) 68%);
  background-size: 240% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: shinySweep 3.4s linear infinite;
}
@keyframes shinySweep { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }

/* 4 Curated CTA Controls */
.cta-btn {
  position: relative; display: inline-flex; align-items: center; justify-content: center;
  min-height: var(--hit-min); padding-inline: var(--s-5); border-radius: 11px;
  font-weight: 600; font-size: 14px; border: 1px solid transparent; cursor: pointer;
  overflow: visible; transition: transform 0.22s var(--ease-spring), border-color 0.2s, box-shadow 0.2s;
}
.cta-primary { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: var(--accent-ink); box-shadow: 0 10px 28px -12px var(--accent); }
.fx-cta-lg-tinted-pill { border-radius: 980px; background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 80%, #ffffff), var(--accent)); box-shadow: inset 0 1px 0.5px rgba(255, 255, 255, 0.48), inset 0 -1px 1px rgba(0, 0, 0, 0.22), 0 6px 20px -6px var(--accent); }
.fx-cta-lg-tinted-pill:active { transform: scale(0.96); }
.cta-secondary { background: var(--glass); backdrop-filter: blur(12px); color: var(--ink); border-color: var(--hairline-strong); }
.cta-secondary:hover { border-color: var(--accent); }

.cta-moving-wrap {
  position: relative; display: inline-flex; padding: calc(var(--s-1) * 0.5);
  border-radius: 13px; border: 0; background: var(--hairline-strong); cursor: pointer; overflow: hidden;
  min-height: var(--hit-min);
}
.cta-moving-wrap::before {
  content: ''; position: absolute; inset: -120%;
  background: conic-gradient(from 0deg, transparent 220deg, var(--accent) 300deg, var(--accent-2) 345deg, transparent 360deg);
  animation: spinSlow 2.8s linear infinite;
}
.cta-moving-inner {
  position: relative; z-index: 2; display: inline-flex; align-items: center; justify-content: center;
  min-height: var(--hit-min); padding-inline: var(--s-5); border-radius: 11px;
  background: var(--surface); color: var(--ink); font-weight: 600; font-size: 14px;
}
@keyframes spinSlow { to { transform: rotate(360deg); } }

.spark-ray {
  position: fixed; width: 12px; height: 2px; border-radius: 99px; pointer-events: none; z-index: 95;
  transform-origin: left center; animation: sparkShoot 0.48s var(--ease-spring) forwards;
}
@keyframes sparkShoot {
  0% { opacity: 1; transform: rotate(var(--ang)) translateX(4px) scaleX(0.6); }
  100% { opacity: 0; transform: rotate(var(--ang)) translateX(38px) scaleX(1.3); }
}

/* 5 Curated Surface Cards */
.band { padding-block: var(--s-7); border-bottom: 1px solid var(--hairline); }
.band-head { margin-bottom: var(--s-5); display: flex; flex-direction: column; gap: var(--s-2); }
.band-title { font-family: var(--font-display); font-size: clamp(22px, 2.8vw, 32px); font-weight: var(--font-display-weight); line-height: var(--font-display-lh); letter-spacing: var(--font-display-track); }
.band-sub-title { font-family: var(--font-display); font-size: 18px; font-weight: var(--font-display-weight); margin-top: var(--s-6); margin-bottom: var(--s-3); }
.card-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-5); }
@media (min-width: ${bpMd}px) { .card-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }

.fx-card {
  position: relative; border-radius: 16px; background: var(--surface); border: 1px solid var(--hairline);
  transition: transform 0.26s var(--ease-spring), border-color 0.26s, box-shadow 0.26s; overflow: hidden;
}
.fx-card-inner { position: relative; z-index: 2; padding: var(--s-5); display: flex; flex-direction: column; gap: var(--s-3); height: 100%; }
.card-tag { font-family: var(--font-mono); font-size: 11px; color: var(--accent); letter-spacing: 0.06em; }
.card-title, .stage-title { font-family: var(--font-display); font-size: 18px; font-weight: var(--font-display-weight); letter-spacing: var(--font-display-track); line-height: 1.25; }
.card-desc { font-size: 14px; color: var(--muted); }
.card-more { margin-top: auto; font-size: 12px; font-family: var(--font-mono); color: var(--accent); }

/* 1. React Bits Glass Surface */
.fx-card-rb-glass-surface {
  background: var(--glass); backdrop-filter: blur(18px) saturate(155%); -webkit-backdrop-filter: blur(18px) saturate(155%);
  border: 1px solid color-mix(in srgb, var(--accent) 26%, var(--hairline-strong));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 14px 36px -22px rgba(0, 0, 0, 0.35);
}
.fx-card-rb-glass-surface:hover { transform: translateY(-2px); border-color: var(--accent); }

/* 2. Aceternity Liquid Glass (refractive chromatic edge + specular follow) */
.fx-card-ac-liquid-glass {
  background: linear-gradient(140deg, color-mix(in srgb, var(--accent) 14%, var(--glass)), color-mix(in srgb, var(--accent-2) 10%, var(--glass)));
  backdrop-filter: blur(22px) saturate(185%); -webkit-backdrop-filter: blur(22px) saturate(185%);
  border: 1px solid color-mix(in srgb, var(--accent) 40%, var(--hairline-strong));
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.34), inset 0 -1px 1px color-mix(in srgb, var(--accent-2) 30%, transparent), 0 20px 44px -22px color-mix(in srgb, var(--accent) 40%, transparent);
}
.fx-card-ac-liquid-glass::before {
  content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background: radial-gradient(240px circle at var(--mx, 28%) var(--my, 24%), rgba(255, 255, 255, 0.24), color-mix(in srgb, var(--accent) 18%, transparent) 38%, transparent 70%);
  transition: opacity 0.25s;
}

/* 3. React Bits Spotlight Card */
.fx-card-rb-spotlight-card::before {
  content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 0.24s;
  background: radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--accent) 26%, transparent), transparent 66%);
}
.fx-card-rb-spotlight-card:hover::before { opacity: 1; }
.fx-card-rb-spotlight-card:hover { border-color: color-mix(in srgb, var(--accent) 55%, var(--hairline)); }

/* 4. Aceternity Card Spotlight (dot-matrix cursor reveal) */
.fx-card-ac-card-spotlight::before {
  content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 0.28s;
  background-image: radial-gradient(var(--accent) 1.15px, transparent 1.15px), radial-gradient(var(--accent-2) 1.15px, transparent 1.15px);
  background-size: 16px 16px; background-position: 0 0, 8px 8px;
  mask-image: radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), #000 0%, transparent 72%);
  -webkit-mask-image: radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), #000 0%, transparent 72%);
}
.fx-card-ac-card-spotlight::after {
  content: ''; position: absolute; inset: 0; z-index: 0; pointer-events: none; opacity: 0; transition: opacity 0.28s;
  background: radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--accent-2) 18%, transparent), transparent 72%);
}
.fx-card-ac-card-spotlight:hover::before, .fx-card-ac-card-spotlight:hover::after { opacity: 1; }
.fx-card-ac-card-spotlight:hover { border-color: var(--accent); }

/* 5. Motion Primitives Spotlight (subtle refined edge aura) */
.fx-card-mp-spotlight::before {
  content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 0.3s var(--ease-spring);
  background: radial-gradient(190px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--accent) 16%, transparent), transparent 68%);
}
.fx-card-mp-spotlight:hover::before { opacity: 1; }
.fx-card-mp-spotlight:hover { border-color: color-mix(in srgb, var(--accent) 45%, var(--hairline)); transform: translateY(-2px); }

/* Hero Colorway & Typography Switcher inside stage card */
.stage-head, .stage-subhead { display: flex; align-items: center; justify-content: space-between; gap: var(--s-2); flex-wrap: wrap; }
.stage-subhead { margin-top: var(--s-2); padding-top: var(--s-3); border-top: 1px solid var(--hairline); }
.stage-pal-name { font-size: 11.5px; color: var(--accent-2); }
.swatch-grid, .font-pill-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-2); margin-top: var(--s-1); }
@media (min-width: ${bpMd}px) { .swatch-grid, .font-pill-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.swatch-btn, .font-pill-btn {
  display: inline-flex; align-items: center; gap: var(--s-2); min-height: var(--hit-min); padding-inline: var(--s-3);
  border-radius: 10px; border: 1px solid var(--hairline-strong); background: var(--surface-2);
  font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.18s var(--ease-spring);
}
.swatch-btn:hover, .swatch-btn.is-active, .font-pill-btn:hover, .font-pill-btn.is-active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, var(--surface)); }
.swatch-dots { display: inline-flex; align-items: center; gap: var(--s-1); }
.swatch-dots i { display: block; width: 10px; height: 10px; border-radius: 50%; }
.font-pill-aa { font-size: 14px; font-weight: 700; color: var(--accent); }

/* Colorways & Fonts Showcase Matrix */
.pal-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-4); }
@media (min-width: ${bpMd}px) { .pal-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.pal-card, .font-card-btn {
  padding: var(--s-4); border-radius: 14px; background: var(--surface); border: 1px solid var(--hairline);
  display: flex; flex-direction: column; gap: var(--s-2); cursor: pointer; text-align: left; min-height: var(--hit-min);
  transition: border-color 0.2s, transform 0.2s var(--ease-spring);
}
.pal-card:hover, .pal-card.is-active, .font-card-btn:hover, .font-card-btn.is-active { border-color: var(--accent); transform: translateY(-2px); }
.pal-bar { height: 8px; border-radius: 99px; width: 100%; }
.font-card-sample { font-size: 26px; line-height: 1.15; color: var(--ink); }
.font-card-meta { font-size: 11px; color: var(--muted); }

/* Metrics & Recipe */
.metrics-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-4); }
@media (min-width: ${bpMd}px) { .metrics-row { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.metric-card { padding: var(--s-5); background: var(--surface); border: 1px solid var(--hairline); border-radius: 14px; display: flex; flex-direction: column; gap: var(--s-1); }
.metric-val { font-family: var(--font-mono); font-size: 34px; font-weight: 700; color: var(--accent); line-height: 1.1; }
.metric-lbl { font-size: 13px; color: var(--muted); }

.recipe-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-3); list-style: none; padding: 0; }
@media (min-width: ${bpMd}px) { .recipe-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.recipe-item { padding: var(--s-3) var(--s-4); background: var(--surface); border: 1px solid var(--hairline); border-radius: 10px; font-family: var(--font-mono); font-size: 12px; color: var(--muted); }

.site-foot { padding-block: var(--s-6); padding-bottom: var(--s-8); font-size: 12px; color: var(--muted); }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
  </style>
</head>
<body>
  <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
  ${navMarkup}
  <main id="top">
    <section class="hero">
      ${bgMarkup}
      <div class="container hero-inner">
        <div>
          <p class="kicker">${escHtml(sys.name)} · Curated 18 FX · <span id="live-kicker-pal">${escHtml(paletteObj.name)}</span> · <span id="live-kicker-font">${escHtml(fontObj?.name || '')}</span></p>
          ${heroTitleMarkup}
          <p class="hero-sub">${escHtml(subhead)}</p>
          <div class="hero-cta-row">
            ${ctaPrimaryMarkup}
            <a href="#features" class="cta-btn cta-secondary">${escHtml(ctaSecondary)}</a>
          </div>
        </div>
        <div>${heroStageCardMarkup}</div>
      </div>
    </section>

    <section class="band" id="features">
      <div class="container">
        <div class="band-head">
          <span class="kicker">01 / SURFACE &amp; MATERIAL CHOREOGRAPHY</span>
          <h2 class="band-title">核心能力与材质交互</h2>
        </div>
        <div class="card-grid">${featureCardsHtml}</div>
      </div>
    </section>

    <section class="band" id="colorways">
      <div class="container">
        <div class="band-head">
          <span class="kicker">02 / MULTI-COLORWAY &amp; BILINGUAL TYPOGRAPHY · 6 × 6</span>
          <h2 class="band-title">6 套高质感配色 × 6 套中英文字体自由切换</h2>
        </div>
        <div class="pal-cards" id="pal-cards">
          ${Object.values(effectsData.palettes)
            .map(
              (po) => `<button type="button" class="pal-card ${po.id === paletteObj.id ? 'is-active' : ''}" data-pal-id="${po.id}">
                <span class="pal-bar" style="background:linear-gradient(90deg, ${po.swatches[0]}, ${po.swatches[1]}, ${po.swatches[2]})"></span>
                <strong>${escHtml(po.name)}</strong>
                <span class="mono font-card-meta">${escHtml(po.en)}</span>
              </button>`
            )
            .join('')}
        </div>
        <h3 class="band-sub-title">中英文字体搭配（标题 · 正文 · 等宽数据）</h3>
        <div class="pal-cards" id="font-cards">
          ${Object.values(effectsData.fonts || {})
            .map(
              (fo) => `<button type="button" class="font-card-btn ${fo.id === fontObj?.id ? 'is-active' : ''}" data-font-id="${fo.id}">
                <span class="font-card-sample" style="font-family:${escHtml(fo.displayStack)};font-weight:${escHtml(fo.displayWeight)};letter-spacing:${escHtml(fo.displayTracking)}">${escHtml(fo.specimen)} · ${escHtml(fo.tag)}</span>
                <strong>${escHtml(fo.name)}</strong>
                <span class="mono font-card-meta">${escHtml(fo.en)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="band" id="metrics">
      <div class="container">
        <div class="band-head">
          <span class="kicker">03 / PERFORMANCE TELEMETRY</span>
          <h2 class="band-title">关键运行指标</h2>
        </div>
        <div class="metrics-row">
          ${scenario.metrics.map((m) => `<div class="metric-card"><strong class="metric-val count-num" data-target="${m.value}" data-suffix="${escHtml(m.suffix)}">${m.value}${escHtml(m.suffix)}</strong><span class="metric-lbl">${escHtml(m.label)}</span></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="band" id="recipe">
      <div class="container">
        <div class="band-head">
          <span class="kicker">04 / AUTO-PAIRED RECIPE · MOTION COST ${recipe.totalCost}/${recipe.maxCost}</span>
          <h2 class="band-title">本页自动搭配的 5 槽位组件与字体</h2>
        </div>
        <ul class="recipe-list">${recipeBadges.map((b) => `<li class="recipe-item">${escHtml(b)}</li>`).join('')}</ul>
      </div>
    </section>
  </main>

  <footer class="site-foot">
    <div class="container">
      <span>Generated automatically by <strong>design-system-layouts-skill v5.0</strong> · Style: <code>studio-showcase</code> · System: <code>${sys.id}</code> · Palette: <code id="foot-palette-id">${paletteObj.id}</code> · Font: <code id="foot-font-id">${fontObj?.id || 'tech-grotesk'}</code> · Audited 0 violations</span>
    </div>
  </footer>
  ${dockMarkup}

  <script>
  (function(){
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var PALETTES = ${JSON.stringify(palettesRuntime)};
    var FONTS = ${JSON.stringify(fontsRuntime)};
    var INCLUDE_WEBFONTS = ${JSON.stringify(includeWebfonts)};
    var activePalId = ${JSON.stringify(paletteObj.id)};
    var activeFontId = ${JSON.stringify(fontObj?.id || 'tech-grotesk')};

    function applyPalette(pid) {
      var entry = PALETTES[pid];
      if (!entry) return;
      activePalId = pid;
      var t = entry.tokens, root = document.documentElement.style;
      root.setProperty('--bg', t.bg);
      root.setProperty('--surface', t.surface);
      root.setProperty('--surface-2', t.surface2);
      root.setProperty('--ink', t.ink);
      root.setProperty('--muted', t.muted);
      root.setProperty('--hairline', t.hairline);
      root.setProperty('--hairline-strong', t.hairlineStrong);
      root.setProperty('--accent', t.accent);
      root.setProperty('--accent-2', t.accent2);
      root.setProperty('--accent-3', t.accent3 || t.accent);
      root.setProperty('--accent-ink', t.accentInk);
      root.setProperty('--glass', t.glass);
      var lbl = document.getElementById('live-palette-name');
      if (lbl) lbl.textContent = entry.name;
      var kp = document.getElementById('live-kicker-pal');
      if (kp) kp.textContent = entry.name;
      var fl = document.getElementById('foot-palette-id');
      if (fl) fl.textContent = pid;
      document.querySelectorAll('[data-pal-id]').forEach(function(el){
        var on = el.dataset.palId === pid;
        el.classList.toggle('is-active', on);
        if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', String(on));
      });
    }

    function applyFont(fid) {
      var f = FONTS[fid];
      if (!f) return;
      activeFontId = fid;
      var root = document.documentElement.style;
      root.setProperty('--font-display', f.displayStack);
      root.setProperty('--font-sans', f.bodyStack);
      root.setProperty('--font-mono', f.monoStack);
      root.setProperty('--font-display-weight', f.displayWeight);
      root.setProperty('--font-display-track', f.displayTracking);
      root.setProperty('--font-display-lh', f.displayLineHeight);
      root.setProperty('--font-body-lh', f.bodyLineHeight);
      if (INCLUDE_WEBFONTS && f.googleFontsUrl) {
        var lnk = document.getElementById('ds-webfonts-link');
        if (!lnk) {
          lnk = document.createElement('link');
          lnk.id = 'ds-webfonts-link';
          lnk.rel = 'stylesheet';
          document.head.appendChild(lnk);
        }
        if (lnk.href !== f.googleFontsUrl) lnk.href = f.googleFontsUrl;
      }
      var lbl = document.getElementById('live-font-name');
      if (lbl) lbl.textContent = f.name;
      var kf = document.getElementById('live-kicker-font');
      if (kf) kf.textContent = f.name;
      var ff = document.getElementById('foot-font-id');
      if (ff) ff.textContent = fid;
      document.querySelectorAll('[data-font-id]').forEach(function(el){
        var on = el.dataset.fontId === fid;
        el.classList.toggle('is-active', on);
        if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', String(on));
      });
    }

    document.querySelectorAll('[data-pal-id]').forEach(function(btn){
      btn.addEventListener('click', function(){ applyPalette(btn.dataset.palId); });
    });
    document.querySelectorAll('[data-font-id]').forEach(function(btn){
      btn.addEventListener('click', function(){ applyFont(btn.dataset.fontId); });
    });

    // Scroll Progress
    var prog = document.getElementById('scroll-progress');
    window.addEventListener('scroll', function() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (prog) prog.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + '%';
    }, { passive: true });

    // Hero Text FX (Split Text / Blur Text / Shiny Text)
    var h1 = document.querySelector('.hero-h1');
    if (h1 && !reduced) {
      var fx = h1.dataset.textFx, raw = h1.dataset.raw || h1.textContent;
      if (fx === 'rb-split-text') {
        h1.innerHTML = Array.from(raw).map(function(ch, i){ return '<span class="split-char" style="animation-delay:' + (i * 28) + 'ms">' + (ch === ' ' ? '&nbsp;' : ch) + '</span>'; }).join('');
      } else if (fx === 'rb-blur-text') {
        h1.innerHTML = Array.from(raw).map(function(ch, i){ return '<span class="blur-word" style="animation-delay:' + (i * 34) + 'ms">' + (ch === ' ' ? '&nbsp;' : ch) + '</span>'; }).join('');
      }
    }

    // Liquid Chrome Canvas Background
    var chCv = document.getElementById('fx-chrome-canvas');
    if (chCv && !reduced) {
      var ctx = chCv.getContext('2d'), t = 0, mx = 0.5, my = 0.5;
      var resize = function(){ chCv.width = Math.min(960, chCv.offsetWidth || 720); chCv.height = Math.min(480, chCv.offsetHeight || 360); };
      resize(); window.addEventListener('resize', resize);
      window.addEventListener('pointermove', function(e){ mx = e.clientX / (window.innerWidth || 1); my = e.clientY / (window.innerHeight || 1); }, { passive: true });
      var drawChrome = function(){
        t += 0.014;
        var w = chCv.width, h = chCv.height;
        var cur = PALETTES[activePalId].tokens;
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < 6; i++) {
          var cx = w * (0.15 + 0.7 * (0.5 + 0.45 * Math.sin(t * (0.7 + i * 0.13) + i * 1.4))) + (mx - 0.5) * 40;
          var cy = h * (0.2 + 0.6 * (0.5 + 0.45 * Math.cos(t * (0.6 + i * 0.11) + i))) + (my - 0.5) * 30;
          var rad = Math.max(w, h) * (0.26 + (i % 3) * 0.08);
          var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
          g.addColorStop(0, i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? cur.accent : cur.accent2);
          g.addColorStop(0.45, i % 2 === 0 ? cur.accent : (cur.accent3 || cur.accent2));
          g.addColorStop(1, 'transparent');
          ctx.globalAlpha = 0.34;
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
        }
        requestAnimationFrame(drawChrome);
      };
      drawChrome();
    }

    // Apple Liquid Glass Sliding Header Nav
    var lgNav = document.getElementById('lg-header-nav'), lgThumb = document.getElementById('lg-nav-thumb');
    if (lgNav && lgThumb) {
      var lgLinks = lgNav.querySelectorAll('.nav-a');
      var syncLgNav = function(el){
        if (!el) return;
        lgThumb.style.width = el.offsetWidth + 'px';
        lgThumb.style.height = el.offsetHeight + 'px';
        lgThumb.style.transform = 'translate3d(' + el.offsetLeft + 'px,' + el.offsetTop + 'px,0)';
      };
      if (lgLinks[0]) setTimeout(function(){ syncLgNav(lgLinks[0]); }, 30);
      lgLinks.forEach(function(a){
        a.addEventListener('click', function(){ lgLinks.forEach(function(x){ x.classList.remove('is-active'); }); a.classList.add('is-active'); syncLgNav(a); });
      });
      window.addEventListener('resize', function(){ syncLgNav(lgNav.querySelector('.nav-a.is-active') || lgLinks[0]); }, { passive: true });
    }

    // Gooey Nav slider
    var gNav = document.getElementById('gooey-nav'), gInd = document.getElementById('gooey-ind'), gTrail = document.getElementById('gooey-trail');
    if (gNav && gInd) {
      var links = gNav.querySelectorAll('.nav-a');
      var move = function(el){
        gInd.style.width = el.offsetWidth + 'px';
        gInd.style.transform = 'translateX(' + (el.offsetLeft - 4) + 'px)';
        if (gTrail) { gTrail.style.width = el.offsetWidth + 'px'; gTrail.style.transform = 'translateX(' + (el.offsetLeft - 4) + 'px)'; }
      };
      if (links[0]) setTimeout(function(){ move(links[0]); }, 40);
      links.forEach(function(a){
        a.addEventListener('click', function(){ links.forEach(function(x){ x.classList.remove('is-active'); }); a.classList.add('is-active'); move(a); });
      });
    }

    // Floating Dock (rb-dock wide magnification vs mp-dock subtle magnification)
    var dock = document.getElementById('floating-dock');
    if (dock && !reduced) {
      var items = dock.querySelectorAll('.dock-item');
      var maxScale = dock.dataset.dockKind === 'mp-dock' ? 1.24 : 1.48;
      var radius = dock.dataset.dockKind === 'mp-dock' ? 105 : 155;
      dock.addEventListener('pointermove', function(e){
        items.forEach(function(it){
          var r = it.getBoundingClientRect(), dist = Math.abs(e.clientX - (r.left + r.width / 2));
          var sc = Math.max(1, maxScale - (dist / radius) * (maxScale - 1));
          it.style.transform = 'scale(' + sc.toFixed(2) + ')';
        });
      });
      dock.addEventListener('pointerleave', function(){ items.forEach(function(it){ it.style.transform = 'scale(1)'; }); });
    }

    // Surface Card pointer spotlight & liquid glass reflection
    document.querySelectorAll('.fx-card').forEach(function(card){
      card.addEventListener('pointermove', function(e){
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    // CTA FX: Magnet & Click Spark
    var cta = document.getElementById('primary-cta');
    function spawnSparks(cx, cy) {
      var cur = PALETTES[activePalId].tokens;
      for (var k = 0; k < 10; k++) {
        var ray = document.createElement('span');
        ray.className = 'spark-ray';
        ray.style.left = cx + 'px';
        ray.style.top = cy + 'px';
        ray.style.background = k % 2 === 0 ? cur.accent : cur.accent2;
        ray.style.setProperty('--ang', (k * 36) + 'deg');
        document.body.appendChild(ray);
        setTimeout((function(el){ return function(){ el.remove(); }; })(ray), 500);
      }
    }
    if (cta) {
      if (cta.dataset.ctaFx === 'rb-magnet' && !reduced) {
        cta.addEventListener('pointermove', function(e){
          var r = cta.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) * 0.28, dy = (e.clientY - (r.top + r.height / 2)) * 0.34;
          cta.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
        });
        cta.addEventListener('pointerleave', function(){ cta.style.transform = 'none'; });
      }
      if (cta.dataset.ctaFx === 'rb-click-spark' && !reduced) {
        cta.addEventListener('click', function(e){ spawnSparks(e.clientX, e.clientY); });
        document.addEventListener('click', function(e){
          if (e.target.closest('.fx-card, .swatch-btn, .pal-card, .font-pill-btn, .font-card-btn')) spawnSparks(e.clientX, e.clientY);
        });
      }
    }

    // Counting Metrics
    document.querySelectorAll('.count-num').forEach(function(el){
      var target = Number(el.dataset.target || 0), suffix = el.dataset.suffix || '';
      if (reduced || !target) { el.textContent = target + suffix; return; }
      var cur = 0, step = Math.max(1, Math.ceil(target / 24));
      var iv = setInterval(function(){ cur = Math.min(target, cur + step); el.textContent = cur + suffix; if (cur >= target) clearInterval(iv); }, 30);
    });
  })();
  </script>
</body>
</html>
`;
}

window.DS_COMPOSER = { SLOT_ORDER, STYLE_ORDER, PALETTE_ORDER, FONT_ORDER, MOOD_BUDGETS, resolveScenario, resolveStyle, resolvePalette, resolveFont, evaluateRecipe, composeRecipe, generateAppleMinimalHtml, generateSiteHtml };
})();
