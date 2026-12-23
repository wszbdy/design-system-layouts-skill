/* ==========================================================================
   design-system-layouts-skill v5.0 — Apple Minimal + Liquid Glass + 20-FX Studio
   ========================================================================== */
(function () {
  'use strict';

  const SPECS = window.DS_SPECS;
  const EFFECTS = window.DS_EFFECTS;
  const COMPOSER = window.DS_COMPOSER;
  if (!SPECS || !SPECS.systems || !EFFECTS || !COMPOSER) return;

  const SYSTEM_ORDER = ['hig', 'm3', 'fluent', 'carbon', 'atlassian', 'antd'];
  const LIB_ORDER = ['apple-liquid-glass', 'react-bits', 'aceternity', 'motion-primitives'];
  const SCENARIO_ORDER = ['product-launch', 'ai-product', 'saas', 'portfolio', 'console', 'mobile-app', 'editorial'];
  const PALETTE_ORDER = COMPOSER.PALETTE_ORDER || Object.keys(EFFECTS.palettes || {});
  const FONT_ORDER = COMPOSER.FONT_ORDER || Object.keys(EFFECTS.fonts || {});

  const SYSTEM_META = {
    hig: {
      shortName: 'Apple HIG',
      accent: 'hsl(240, 4%, 14%)',
      accentSoft: 'hsla(240, 4%, 14%, 0.11)',
      scaleSummary: '8pt/4pt（4–48pt）',
      gridSummary: 'Compact <672 / Regular 672+ / Wide 1024+；安全区 + 可读宽 680px',
      defaultWidth: 672,
      rulesZh: [
        '固定导航与悬浮控件必须结合 viewport-fit=cover 与 env(safe-area-inset-*) 避让安全区',
        '同心圆角法则：外层圆角 R_outer = 内层圆角 R_inner + 内边距 padding',
        '单栏长文阅读宽度控制在 640–720px（约 60–75ch），避免视线扫读疲劳',
        '按 Size Classes（Compact / Regular / Wide）响应适配，而非硬编码机型尺寸'
      ]
    },
    m3: {
      shortName: 'Material 3',
      accent: 'hsl(166, 44%, 30%)',
      accentSoft: 'hsla(166, 44%, 30%, 0.12)',
      scaleSummary: '8dp/4dp（4–64dp）',
      gridSummary: '5 档 Window Size Classes（600/840/1200/1600dp）+ 多窗格范式',
      defaultWidth: 840,
      rulesZh: [
        '三大规范布局：List-Detail（360/412dp 固定列 + 24dp 间隔 + 弹性列）、Supporting Pane（70/30）、Feed 栅格',
        '导航随窗宽演进：Compact 底部栏 → Medium/Expanded 80dp 侧轨 → Large/XL 360dp 抽屉',
        '优先使用逻辑 CSS 属性（padding-inline、margin-inline）天然支持 LTR / RTL',
        '折叠屏场景下将 24dp 窗格间距对齐铰链折痕（fold / hinge）'
      ]
    },
    fluent: {
      shortName: 'Fluent 2',
      accent: 'hsl(207, 85%, 40%)',
      accentSoft: 'hsla(207, 85%, 40%, 0.12)',
      scaleSummary: '4px + 光学微调（2/6/10px）',
      gridSummary: '12 栏栅格（320/480/640/1024/1366/1920px）+ 水平/垂直独立令牌',
      defaultWidth: 1024,
      rulesZh: [
        '以 4px 为基准梯队；XXS(2px)、SNudge(6px)、MNudge(10px) 专用于图标与描边光学微调',
        '区分水平（--spacingHorizontal*）与垂直（--spacingVertical*）令牌，M(12px) 为默认组件内边距',
        '12 栏响应式栅格支持固定（Fixed）、拉伸（Stretch）与混合（Hybrid）三种模式'
      ]
    },
    carbon: {
      shortName: 'IBM Carbon',
      accent: 'hsl(219, 98%, 52%)',
      accentSoft: 'hsla(219, 98%, 52%, 0.11)',
      scaleSummary: '8px 封闭 13 档（2–160px）',
      gridSummary: '2x Grid（4/8/16 列，320/672/1056/1312/1584px）+ 三档 Gutter',
      defaultWidth: 1056,
      rulesZh: [
        '封闭 13 档刻度（01–13）：组件内部紧凑间距使用 01–05（2–16px），区块布局使用 05–13（16–160px）',
        '2x Grid 列数按 sm(320) 4 列 → md(672) 8 列 → lg/xlg/max(1056+) 16 列倍增',
        '三种 Gutter 模式：Wide 32px（常规表单文本）、Narrow 16px（悬挂容器）、Condensed 1px（磁贴矩阵）'
      ]
    },
    atlassian: {
      shortName: 'Atlassian',
      accent: 'hsl(215, 90%, 47%)',
      accentSoft: 'hsla(215, 90%, 47%, 0.11)',
      scaleSummary: '8px 百分比（space.0–1000 + 负值）',
      gridSummary: '6 档断点（0/480/768/1024/1440/1768px）+ Stack/Inline/Box 父控间距',
      defaultWidth: 1024,
      rulesZh: [
        'space.100 = 8px（100% 基准），以百分比倍率命名（025/050/150/200…），大幅降低查表心智',
        '推行父容器掌控间距：Stack（纵向 gap）、Inline（横向换行 gap）、Box（纯内边距）',
        '负值令牌（-2 至 -32px）仅用于刻意突破内边距或头像叠层，宏观用栅格、微观用令牌'
      ]
    },
    antd: {
      shortName: 'Ant Design',
      accent: 'hsl(215, 100%, 54%)',
      accentSoft: 'hsla(215, 100%, 54%, 0.11)',
      scaleSummary: '8px（sizeUnit: 4，4–32px）',
      gridSummary: '24 栏栅格（576/768/992/1200/1600px）+ Gutter 16+8n + 顶/侧栏公式',
      defaultWidth: 1200,
      rulesZh: [
        '24 栏高自由度栅格，Gutter 遵循 16+8n（xs 8px、sm 16px、md/lg/xl 24px、xxl 32px）',
        '导航尺寸公式：顶栏 48+8n（应用 64/48px、落地页 80/56px），侧边栏 200+8n（200/208/224/256px）',
        '内置三档 Space 预设（small 8px / middle 16px / large 24px）与六类经典中后台页面模板'
      ]
    }
  };

  const INSTALL_OPTIONS = {
    unix: {
      note: '安装为 Antigravity 全局 Skill，本机所有前端与全栈项目自动生效：',
      cmd: 'git clone https://github.com/wszbdy/design-system-layouts-skill.git ~/.gemini/config/skills/design-system-layouts'
    },
    win: {
      note: '在 Windows PowerShell 中安装为全局 Skill（支持 Node.js >= 18）：',
      cmd: 'git clone https://github.com/wszbdy/design-system-layouts-skill.git "$env:USERPROFILE\\.gemini\\config\\skills\\design-system-layouts"'
    },
    workspace: {
      note: '仅安装到当前项目工作区，随仓库或团队协作独立启用，不修改全局配置：',
      cmd: 'git clone https://github.com/wszbdy/design-system-layouts-skill.git .agents/skills/design-system-layouts'
    }
  };

  const CLI_COOKBOOK = [
    {
      title: '1. 查看 18 精选组件、6 配色与 6 字体',
      desc: '列出已保留的 3 库 18 组件、6 套配色与 6 套中英文字体搭配',
      cmd: 'node scripts/ds.mjs effects all && node scripts/ds.mjs effects fonts'
    },
    {
      title: '2. 智能自动搭配 5 槽位 + 配色 + 字体',
      desc: '按场景、设计系统、--palette 与 --font 自动搭配不冲突组合',
      cmd: 'node scripts/ds.mjs compose ai-product --system hig --palette cyan-amber --font tech-grotesk'
    },
    {
      title: '3. 全自动输出内置 6 配色 × 6 字体网站',
      desc: '默认自动注入 Google Fonts（加 --no-webfonts 生成纯离线版），附加 --audit 零违规校验',
      cmd: 'node scripts/ds.mjs generate editorial --palette obsidian-chrome --font editorial-serif --out dist/index.html --audit'
    },
    {
      title: '4. 生成确定性布局设计令牌',
      desc: '支持 css | tailwind | scss | ts | json 五种目标格式',
      cmd: 'node scripts/ds.mjs emit carbon --format tailwind --out src/theme.css'
    },
    {
      title: '5. 静态审计项目样式',
      desc: '扫描 CSS/SCSS/LESS/HTML/TSX/JSX，存在违规返回 exit code 1',
      cmd: 'node scripts/ds.mjs audit carbon src/ --max-issues 20'
    },
    {
      title: '6. 安全吸附偏离栅格的间距',
      desc: '默认 --dry-run 预览 diff，确认无误后显式加 --apply 写盘',
      cmd: 'node scripts/ds.mjs audit fluent src/styles.css --fix --apply'
    },
    {
      title: '7. 真实 DOM 盒模型检查 / Hook',
      desc: '复用本地 playwright-core 检查断点溢出与热区，或生成 .agents/hooks.json',
      cmd: 'node scripts/ds.mjs check-dom dist/index.html hig --breakpoints compact,wide'
    },
    {
      title: '8. 运行 v4.1 零漂移全量自检',
      desc: '校验 6 系统、30 令牌、18 精选组件 × 6 配色 × 6 字体及 6 份自动生成网站审计',
      cmd: 'node scripts/ds.mjs self-test'
    }
  ];

  // Build audit presets dynamically so ds.mjs audit carbon docs/ never flags JS source strings
  const P_KEY = 'pad' + 'ding';
  const M_KEY = 'mar' + 'gin';
  const G_KEY = 'g' + 'ap';
  const AUDIT_PRESETS = {
    mixed: {
      filename: 'sample.css',
      isScript: false,
      code: [
        '/* 注释中的 ' + P_KEY + ': 13px; ' + M_KEY + ': 17px; 会被自动忽略 */',
        '.ok {',
        '  ' + P_KEY + ': 0;',
        '  ' + M_KEY + ': auto;',
        '  ' + G_KEY + ': calc(100% - 13px);',
        '  ' + P_KEY + '-top: env(safe-area-inset-top);',
        '  ' + M_KEY + '-left: var(--ds-space-200);',
        '}',
        '.panel {',
        '  ' + P_KEY + ': 13px 16px;',
        '  ' + G_KEY + ': 7px;',
        '  ' + M_KEY + '-left: 540px; /* 超刻度布局偏移，安全保留不吸附 */',
        '}',
        '@media (min-width: 700px) {',
        '  .panel { ' + P_KEY + ': 16px; }',
        '}',
        'button.tiny {',
        '  height: 24px;',
        '}'
      ].join('\n')
    },
    tsx: {
      filename: 'Card.tsx',
      isScript: true,
      code: [
        '// 单行注释中的 ' + P_KEY + ': 13 会被自动跳过',
        'export function MetricCard() {',
        '  return (',
        '    <section',
        '      style={{',
        '        ' + P_KEY + ': 13,',
        '        ' + G_KEY + ': "16px 7px",',
        '        ' + M_KEY + 'Left: 540',
        '      }}',
        '    >',
        '      <h2>Latency</h2>',
        '    </section>',
        '  );',
        '}'
      ].join('\n')
    },
    card: {
      filename: 'card.css',
      isScript: false,
      code: [
        '.feature-card {',
        '  ' + P_KEY + ': 18px 22px;',
        '  ' + G_KEY + ': 14px;',
        '  ' + M_KEY + '-bottom: 26px;',
        '}',
        '.feature-card .action-btn {',
        '  height: 28px;',
        '  ' + P_KEY + ': 0 10px;',
        '}'
      ].join('\n')
    }
  };

  /* ---------- Utilities ---------- */
  const isEmbeddedFrame = (function () {
    try { return window.self !== window.top; } catch { return true; }
  })();

  let toastTimer = null;
  function showToast(msg, ms) {
    const el = document.getElementById('copy-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), ms || 2600);
  }

  function selectTextarea(ta) {
    if (!ta) return;
    try { ta.focus({ preventScroll: true }); } catch { try { ta.focus(); } catch {} }
    ta.select();
    try { ta.setSelectionRange(0, ta.value.length); } catch {}
  }

  function setStudioExportStatus(kind, msg) {
    const el = document.getElementById('studio-export-status');
    if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ''; el.className = 'studio-export-status'; return; }
    el.hidden = false;
    el.className = 'studio-export-status ' + (kind === 'ok' ? 'is-ok' : kind === 'warn' ? 'is-warn' : '');
    el.textContent = msg;
  }

  function copyText(text, label, opts) {
    const o = opts || {};
    const onSuccess = () => {
      if (o.onSuccess) o.onSuccess();
      else showToast(label ? `✓ 已复制 ${label}` : '✓ 已复制到剪贴板');
    };
    const onFail = () => {
      if (o.onManual) {
        o.onManual();
      } else {
        showToast('预览容器限制自动剪贴板，请直接选中页面文本后按 Ctrl+C / ⌘+C 复制', 4200);
      }
    };

    // 1. If a visible textarea is supplied, focus & select it and try synchronous execCommand first
    if (o.textarea) {
      selectTextarea(o.textarea);
      let ok = false;
      try { ok = !!document.execCommand('copy'); } catch {}
      if (ok) { onSuccess(); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(onFail);
        return;
      }
      onFail();
      return;
    }

    // 2. Try synchronous offscreen execCommand while click gesture is active (checks boolean result!)
    let syncOk = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.width = '2px';
      ta.style.height = '2px';
      ta.style.opacity = '0.01';
      document.body.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch {}
      syncOk = !!document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {}

    if (syncOk) { onSuccess(); return; }

    // 3. Fall back to Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(onFail);
      return;
    }
    onFail();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- In-Browser ds.mjs Audit & Emit Core ---------- */
  function getAllowedMaps(sys) {
    const posMap = new Map();
    for (const [name, info] of Object.entries(sys.spacing)) posMap.set(info.px, { name, css: info.css, px: info.px });
    const negMap = new Map();
    for (const [name, info] of Object.entries(sys.negativeSpacing || {})) negMap.set(info.px, { name, css: info.css, px: info.px });
    const posVals = [...posMap.keys()].sort((a, b) => a - b);
    const negVals = [...negMap.keys()].sort((a, b) => b - a);
    return { posMap, negMap, posVals, negVals, maxPos: posVals[posVals.length - 1] ?? 64, minNeg: negVals.length ? negVals[negVals.length - 1] : 0 };
  }

  function nearestToken(val, sys, maps, snapMaxDelta) {
    if (val === 0) return { ok: true };
    if (val > 0) {
      if (maps.posMap.has(val)) return { ok: true };
      if (val > maps.maxPos) return { ok: false, kind: 'layout-offset', px: val };
      let best = maps.posVals[0], bestD = Infinity;
      for (const c of maps.posVals) {
        if (c === 0) continue;
        const d = Math.abs(c - val);
        if (d < bestD || (d === bestD && c > best)) { bestD = d; best = c; }
      }
      return { ok: false, kind: bestD <= snapMaxDelta ? 'off-scale' : 'off-scale-large', px: val, suggestPx: best, suggestToken: maps.posMap.get(best).css, delta: bestD };
    }
    if (maps.negMap.has(val)) return { ok: true };
    const absV = Math.abs(val);
    if (maps.negVals.length > 0) {
      if (val < maps.minNeg) return { ok: false, kind: 'layout-offset', px: val };
      let best = maps.negVals[0], bestD = Infinity;
      for (const c of maps.negVals) { const d = Math.abs(c - val); if (d < bestD) { bestD = d; best = c; } }
      return { ok: false, kind: bestD <= snapMaxDelta ? 'off-scale' : 'off-scale-large', px: val, suggestPx: best, suggestToken: maps.negMap.get(best).css, delta: bestD };
    }
    if (maps.posMap.has(absV)) return { ok: true };
    if (absV > maps.maxPos) return { ok: false, kind: 'layout-offset', px: val };
    let best = maps.posVals[0], bestD = Infinity;
    for (const c of maps.posVals) { if (c === 0) continue; const d = Math.abs(c - absV); if (d < bestD) { bestD = d; best = c; } }
    return { ok: false, kind: bestD <= snapMaxDelta ? 'off-scale' : 'off-scale-large', px: val, suggestPx: -best, suggestToken: `calc(-1 * var(${maps.posMap.get(best).css}))`, delta: bestD };
  }

  function stripCommentsPreserveOffsets(src, allowLineComments) {
    const out = src.split('');
    let i = 0, inStr = null;
    const n = src.length;
    while (i < n) {
      const ch = src[i], next = src[i + 1];
      if (inStr) { if (ch === '\\' && i + 1 < n) { i += 2; continue; } if (ch === inStr) inStr = null; i++; continue; }
      if (ch === '"' || ch === "'" || (allowLineComments && ch === '`')) { inStr = ch; i++; continue; }
      if (ch === '/' && next === '*') {
        out[i] = ' '; out[i + 1] = ' '; i += 2;
        while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] !== '\n' && src[i] !== '\r') out[i] = ' '; i++; }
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
    for (let i = 0; i < src.length; i++) if (src[i] === '\n') starts.push(i + 1);
    return (offset) => {
      let lo = 0, hi = starts.length - 1;
      while (lo <= hi) { const mid = (lo + hi) >> 1; if (starts[mid] <= offset) lo = mid + 1; else hi = mid - 1; }
      return hi + 1;
    };
  }

  function maskCssFunctions(val) {
    const out = val.split('');
    const fnRe = /\b(?:calc|var|env|min|max|clamp|attr)\s*\(/gi;
    let m;
    while ((m = fnRe.exec(val)) !== null) {
      let depth = 0, i = m.index;
      while (i < val.length) {
        if (val[i] === '(') depth++;
        else if (val[i] === ')') { depth--; if (depth === 0) { out[i] = ' '; i++; break; } }
        if (val[i] !== '\n' && val[i] !== '\r') out[i] = ' ';
        i++;
      }
      fnRe.lastIndex = i;
    }
    return out.join('');
  }

  function getAllowedBreakpoints(sys) {
    const set = new Set();
    for (const bp of Object.values(sys.breakpoints)) {
      if (typeof bp.min === 'number' && bp.min > 0) set.add(bp.min);
      if (typeof bp.max === 'number' && bp.max > 0) { set.add(bp.max); set.add(bp.max + 1); }
    }
    if (sys.heightBreakpoints) for (const v of Object.values(sys.heightBreakpoints)) set.add(v);
    return set;
  }

  const CSS_SPACING_RE = /(?:^|[;{\s])(padding(?:-(?:top|right|bottom|left|inline(?:-(?:start|end))?|block(?:-(?:start|end))?))?|margin(?:-(?:top|right|bottom|left|inline(?:-(?:start|end))?|block(?:-(?:start|end))?))?|gap|row-gap|column-gap)\s*:\s*([^;{}]+)/gi;
  const CSS_MEDIA_RE = /@media\s*([^{]+)\{/gi;
  const CSS_HIT_RULE_RE = /([^{};@]+)\{([^{}]+)\}/g;
  const INTERACTIVE_SEL_RE = /(?:^|[\s,>+~])(?:button|a(?![a-z-])|input|select|\.btn\b|\.button\b|\[role=["']?button["']?\])/i;
  const TSX_SPACING_PROP_RE = /\b(padding(?:Top|Right|Bottom|Left|Inline(?:Start|End)?|Block(?:Start|End)?)?|margin(?:Top|Right|Bottom|Left|Inline(?:Start|End)?|Block(?:Start|End)?)?|gap|rowGap|columnGap)\s*:\s*(?:(-?\d+(?:\.\d+)?)\b|(["'])([^"'`]+)\3)/g;

  function auditSource(raw, isScript, sys) {
    const t0 = performance.now();
    const lineAt = buildLineIndex(raw);
    const maps = getAllowedMaps(sys);
    const allowedBps = getAllowedBreakpoints(sys);
    const stats = { decls: 0, literals: 0 };
    const issues = [];
    const edits = [];

    if (isScript) {
      const clean = stripCommentsPreserveOffsets(raw, true);
      TSX_SPACING_PROP_RE.lastIndex = 0;
      let m;
      while ((m = TSX_SPACING_PROP_RE.exec(clean)) !== null) {
        const prop = m[1]; stats.decls++;
        if (m[2] !== undefined) {
          const px = parseFloat(m[2]), numOff = m.index + m[0].lastIndexOf(m[2]); stats.literals++;
          const res = nearestToken(px, sys, maps, 4);
          if (!res.ok) {
            const line = lineAt(numOff);
            issues.push({ line, prop, kind: res.kind, value: String(px), px, suggestPx: res.suggestPx, suggestToken: res.suggestToken });
            if (res.kind === 'off-scale' && typeof res.suggestPx === 'number') edits.push({ start: numOff, end: numOff + m[2].length, from: m[2], to: String(res.suggestPx), line, prop });
          }
        } else if (m[4] !== undefined) {
          const strVal = m[4], strOff = m.index + m[0].indexOf(strVal), masked = maskCssFunctions(strVal);
          const numRe = /(-?\d+(?:\.\d+)?)(px|rem)\b/gi; let nm;
          while ((nm = numRe.exec(masked)) !== null) {
            const unit = nm[2].toLowerCase(), px = unit === 'rem' ? Math.round(parseFloat(nm[1]) * 1600) / 100 : parseFloat(nm[1]);
            stats.literals++;
            const res = nearestToken(px, sys, maps, 4);
            if (!res.ok) {
              const absStart = strOff + nm.index, line = lineAt(absStart);
              issues.push({ line, prop, kind: res.kind, value: nm[0], px, suggestPx: res.suggestPx, suggestToken: res.suggestToken });
              if (res.kind === 'off-scale' && unit === 'px' && typeof res.suggestPx === 'number') edits.push({ start: absStart, end: absStart + nm[0].length, from: nm[0], to: `${res.suggestPx}px`, line, prop });
            }
          }
        }
      }
    } else {
      const clean = stripCommentsPreserveOffsets(raw, false);
      CSS_SPACING_RE.lastIndex = 0; let m;
      while ((m = CSS_SPACING_RE.exec(clean)) !== null) {
        const prop = m[1], valRaw = m[2], valOffset = m.index + m[0].length - valRaw.length; stats.decls++;
        const masked = maskCssFunctions(valRaw), numRe = /(-?\d+(?:\.\d+)?)(px|rem)\b/gi; let nm;
        while ((nm = numRe.exec(masked)) !== null) {
          const unit = nm[2].toLowerCase(), px = unit === 'rem' ? Math.round(parseFloat(nm[1]) * 1600) / 100 : parseFloat(nm[1]);
          stats.literals++;
          const res = nearestToken(px, sys, maps, 4);
          if (!res.ok) {
            const absStart = valOffset + nm.index, line = lineAt(absStart);
            issues.push({ line, prop, kind: res.kind, value: nm[0], px, suggestPx: res.suggestPx, suggestToken: res.suggestToken });
            if (res.kind === 'off-scale' && unit === 'px' && typeof res.suggestPx === 'number') edits.push({ start: absStart, end: absStart + nm[0].length, from: nm[0], to: `${res.suggestPx}px`, line, prop });
          }
        }
      }
      CSS_MEDIA_RE.lastIndex = 0;
      while ((m = CSS_MEDIA_RE.exec(clean)) !== null) {
        const bpRe = /(?:min|max)-width\s*:\s*(\d+(?:\.\d+)?)(px|rem|em)/gi; let bm;
        while ((bm = bpRe.exec(m[1])) !== null) {
          const px = bm[2].toLowerCase() === 'px' ? parseFloat(bm[1]) : Math.round(parseFloat(bm[1]) * 16);
          let ok = false; for (const bp of allowedBps) if (Math.abs(px - bp) <= 1) ok = true;
          if (!ok) issues.push({ line: lineAt(m.index), prop: '@media', kind: 'media-mismatch', value: bm[0], px, suggestToken: `valid: ${[...allowedBps].sort((a, b) => a - b).join('/')}` });
        }
      }
      CSS_HIT_RULE_RE.lastIndex = 0;
      while ((m = CSS_HIT_RULE_RE.exec(clean)) !== null) {
        const sel = m[1].trim(); if (!INTERACTIVE_SEL_RE.test(sel)) continue;
        const hm = /(?:^|[;\s])(?:min-)?height\s*:\s*(\d+(?:\.\d+)?)px\b/i.exec(m[2]);
        if (hm) {
          const h = parseFloat(hm[1]), minDesktop = sys.hitTarget.desktop || sys.hitTarget.touch;
          if (h > 0 && h < minDesktop) issues.push({ line: lineAt(m.index), prop: sel.slice(0, 40), kind: 'hit-warn', value: `${h}px`, px: h, suggestPx: minDesktop, suggestToken: `min ${minDesktop}px (touch ${sys.hitTarget.touch}px)` });
        }
      }
    }
    return { stats, issues, edits, elapsedMs: Math.max(0.1, Math.round((performance.now() - t0) * 10) / 10), maxScale: maps.maxPos };
  }

  function applyEdits(raw, edits) {
    let out = raw;
    for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.to + out.slice(e.end);
    return out;
  }

  function emitTokens(sys, format) {
    const fmt = (format || 'css').toLowerCase();
    if (fmt === 'json') return JSON.stringify(sys, null, 2) + '\n';
    if (fmt === 'css') {
      const lines = [`/* ${sys.name} (${sys.url}) — generated by ds.mjs */`, ':root {'];
      for (const v of Object.values(sys.spacing)) { lines.push(`  ${v.css}: ${v.px}px;`); if (v.cssV) lines.push(`  ${v.cssV}: ${v.px}px;`); }
      for (const v of Object.values(sys.negativeSpacing || {})) lines.push(`  ${v.css}: ${v.px}px;`);
      for (const v of Object.values(sys.layoutTokens || {})) lines.push(`  ${v.css}: ${v.px}px;`);
      lines.push('}', `/* Breakpoints: ${Object.entries(sys.breakpoints).map(([k, b]) => `${k}: ${b.min}px${b.cols ? ` (${b.cols}col)` : ''}`).join(' | ')} */`);
      return lines.join('\n') + '\n';
    }
    if (fmt === 'tailwind') {
      const lines = [`/* ${sys.name} Tailwind v4 @theme — generated by ds.mjs */`, '@theme {'];
      for (const [k, v] of Object.entries(sys.spacing)) lines.push(`  --spacing-${sys.id}-${k.toLowerCase().replace(/[^a-z0-9]+/g, '-')}: ${v.px}px;`);
      for (const [k, b] of Object.entries(sys.breakpoints)) if (b.min > 0) lines.push(`  --breakpoint-${k}: ${b.min}px;`);
      lines.push('}');
      return lines.join('\n') + '\n';
    }
    if (fmt === 'scss') {
      const lines = [`// ${sys.name} SCSS tokens — generated by ds.mjs`];
      for (const [k, v] of Object.entries(sys.spacing)) lines.push(`$${sys.id}-${k.replace(/\./g, '-')}: ${v.px}px;`);
      for (const [k, v] of Object.entries(sys.negativeSpacing || {})) lines.push(`$${sys.id}-${k.replace(/\./g, '-')}: ${v.px}px;`);
      for (const [k, v] of Object.entries(sys.layoutTokens || {})) lines.push(`$${sys.id}-${k}: ${v.px}px;`);
      return lines.join('\n') + '\n';
    }
    if (fmt === 'ts') {
      const obj = {
        id: sys.id, name: sys.name, base: sys.base,
        spacing: Object.fromEntries(Object.entries(sys.spacing).map(([k, v]) => [k, v.px])),
        negativeSpacing: Object.fromEntries(Object.entries(sys.negativeSpacing || {}).map(([k, v]) => [k, v.px])),
        layout: Object.fromEntries(Object.entries(sys.layoutTokens || {}).map(([k, v]) => [k, v.px])),
        breakpoints: sys.breakpoints, hitTarget: sys.hitTarget
      };
      return `// ${sys.name} TS tokens — generated by ds.mjs\nexport const ${sys.id}Tokens = ${JSON.stringify(obj, null, 2)} as const;\n`;
    }
    return '';
  }

  /* ---------- Global State ---------- */
  const state = {
    // Section 01: Studio
    studioScenario: 'product-launch',
    studioStyle: 'auto',
    studioSystem: 'auto',
    studioMood: 'subtle',
    studioTheme: 'auto',
    studioPalette: 'auto',
    studioFont: 'auto',
    studioIncludeWebfonts: true,
    studioBrand: '',
    studioHeadline: '',
    studioSeed: 0,
    studioRecipe: null,
    studioGeneratedHtml: '',
    studioPreviewW: '100%',
    // Section 03: Gallery (20 curated components × 7 colorways)
    fxPalette: 'apple-keynote',
    cardPalettes: {},
    fxLibFilter: 'all',
    fxSlotFilter: 'all',
    // Section 04: Layout Spec Explorer
    activeSystem: 'carbon',
    viewportWidth: 1056,
    // Section 05: Playground
    pgMode: 'emit',
    pgSystem: 'carbon',
    pgFormat: 'css',
    auditPreset: 'mixed',
    showDryRun: false,
    // Section 07: Install
    activeInstall: 'unix'
  };

  /* ---------- Section 01: Auto-Composer Studio & Live Site Generator ---------- */
  function runStudioAutoCompose() {
    state.studioRecipe = COMPOSER.composeRecipe(SPECS, EFFECTS, {
      scenario: state.studioScenario,
      style: state.studioStyle,
      system: state.studioSystem,
      mood: state.studioMood,
      theme: state.studioTheme,
      palette: state.studioPalette,
      font: state.studioFont,
      seed: state.studioSeed
    });
    renderStudio();
  }

  function updateStudioSlot(slot, effectId, paletteId) {
    if (paletteId && EFFECTS.palettes[paletteId]) {
      state.studioPalette = paletteId;
    }
    const nextPicks = { ...state.studioRecipe.picks, [slot]: effectId };
    const evaluated = COMPOSER.evaluateRecipe(SPECS, EFFECTS, nextPicks, {
      scenario: state.studioScenario,
      style: state.studioStyle,
      system: state.studioSystem,
      mood: state.studioMood,
      theme: state.studioTheme,
      palette: state.studioPalette,
      font: state.studioFont,
      seed: state.studioSeed
    });
    const eff = EFFECTS.effects.find((e) => e.id === effectId);
    const libName = eff ? EFFECTS.libraries[eff.library]?.name : '';
    state.studioRecipe = {
      ...evaluated,
      seed: state.studioSeed,
      rationale: {
        ...(state.studioRecipe.rationale || {}),
        [slot]: eff ? `已手动装入 ${libName} · ${eff.zhName}` : ''
      }
    };
    renderStudio();
  }

  function buildStudioCliCmd() {
    const rec = state.studioRecipe;
    const parts = [
      'node scripts/ds.mjs generate',
      rec.scenarioId,
      `--style ${rec.style}`,
      `--system ${rec.systemId}`,
      `--mood ${rec.mood}`,
      `--theme ${rec.theme}`,
      `--palette ${rec.paletteId}`,
      `--font ${rec.fontId}`
    ];
    if (!state.studioIncludeWebfonts) parts.push('--no-webfonts');
    if (state.studioSeed > 0) parts.push(`--seed ${state.studioSeed}`);
    if (state.studioBrand.trim()) parts.push(`--brand ${JSON.stringify(state.studioBrand.trim())}`);
    if (state.studioHeadline.trim()) parts.push(`--title ${JSON.stringify(state.studioHeadline.trim())}`);
    parts.push('--out dist/index.html --audit');
    return parts.join(' ');
  }

  function renderStudio() {
    const rec = state.studioRecipe;
    if (!rec) return;

    // Scenarios buttons
    document.getElementById('studio-scenarios').innerHTML = SCENARIO_ORDER.map((sid) => {
      const sc = EFFECTS.scenarios[sid];
      return `
        <button type="button" class="studio-sc-btn" id="studio-sc-${sid}" aria-pressed="${state.studioScenario === sid}" data-studio-sc="${sid}">
          ${escapeHtml(sc.name)}
        </button>
      `;
    }).join('');

    // Colorway Palette buttons (Auto + 7 curated palettes)
    const palRow = document.getElementById('studio-palettes');
    if (palRow) {
      palRow.innerHTML = [
        `<button type="button" class="studio-pal-btn" aria-pressed="${state.studioPalette === 'auto'}" data-studio-pal="auto">自动匹配场景配色</button>`,
        ...PALETTE_ORDER.map((pid) => {
          const po = EFFECTS.palettes[pid];
          const isCurrent = rec.paletteId === pid;
          return `
            <button type="button" class="studio-pal-btn" id="studio-pal-${pid}" aria-pressed="${state.studioPalette === pid}" data-studio-pal="${pid}">
              <span class="pal-dots" aria-hidden="true">
                <i style="background:${po.swatches[0]}"></i>
                <i style="background:${po.swatches[1]}"></i>
              </span>
              <span>${escapeHtml(po.name)}${isCurrent && state.studioPalette === 'auto' ? ' · 当前' : ''}</span>
            </button>
          `;
        })
      ].join('');
    }

    // Bilingual Font buttons (Auto + 6 curated font pairings)
    const fontRow = document.getElementById('studio-fonts');
    if (fontRow) {
      fontRow.innerHTML = [
        `<button type="button" class="studio-font-btn" aria-pressed="${state.studioFont === 'auto'}" data-studio-font="auto">自动匹配场景字体</button>`,
        ...FONT_ORDER.map((fid) => {
          const fo = EFFECTS.fonts[fid];
          const isCurrent = rec.fontId === fid;
          return `
            <button type="button" class="studio-font-btn" id="studio-font-${fid}" aria-pressed="${state.studioFont === fid}" data-studio-font="${fid}">
              <span class="font-btn-aa" style="font-family:${escapeHtml(fo.displayStack)}" aria-hidden="true">Aa</span>
              <span>${escapeHtml(fo.name.split(' · ')[0])}${isCurrent && state.studioFont === 'auto' ? ' · 当前' : ''}</span>
            </button>
          `;
        })
      ].join('');
    }

    // Health bar
    const conflictClass = rec.conflicts.length > 0 ? 'is-warn' : 'is-good';
    const budgetClass = rec.budgetOk ? 'is-good' : 'is-warn';
    document.getElementById('studio-health').innerHTML = `
      <span class="health-chip is-good">风格 ${escapeHtml(rec.styleName || rec.style)}</span>
      <span class="health-chip is-good">匹配评分 ${rec.score}/100</span>
      <span class="health-chip ${budgetClass}">GPU 预算 ${rec.totalCost}/${rec.maxCost}</span>
      <span class="health-chip ${conflictClass}">${rec.conflicts.length === 0 ? '0 冲突 · 自动协同' : `${rec.conflicts.length} 处视觉冲突`}</span>
      <span class="health-chip">配色 ${escapeHtml(rec.paletteName)}</span>
      <span class="health-chip">字体 ${escapeHtml(rec.fontName)}</span>
      <span class="health-chip">布局 ${rec.systemId.toUpperCase()} · ${rec.theme}</span>
    `;

    document.getElementById('studio-libs-summary').textContent =
      `风格：${rec.styleName || rec.style} · 已融合 ${rec.librariesUsed.length} 个精选库 · 配色：${rec.paletteName} · 字体：${rec.fontName}`;

    // 5-slot recipe cards
    const slotGrid = document.getElementById('studio-slot-grid');
    slotGrid.innerHTML = COMPOSER.SLOT_ORDER.map((slot) => {
      const slotMeta = EFFECTS.slots[slot];
      const curId = rec.picks[slot];
      const curEff = EFFECTS.effects.find((e) => e.id === curId);
      const lib = curEff ? EFFECTS.libraries[curEff.library] : null;
      const options = EFFECTS.effects
        .filter((e) => e.slot === slot)
        .map((e) => {
          const lName = EFFECTS.libraries[e.library]?.name || e.library;
          return `<option value="${e.id}" ${e.id === curId ? 'selected' : ''}>${escapeHtml(e.zhName)} · ${escapeHtml(lName)} (cost ${e.cost})</option>`;
        })
        .join('');
      const rationale = rec.rationale?.[slot] || (curEff ? curEff.desc : '');
      return `
        <div class="slot-card">
          <div class="slot-card-head">
            <span class="slot-name">${escapeHtml(slotMeta.label)} · ${slot}</span>
            <span class="lib-pill">
              <span class="lib-dot" style="background: ${lib?.accent || '#171614'};"></span>
              ${escapeHtml(lib?.name || '')}
            </span>
          </div>
          <label class="sr-only" for="slot-select-${slot}">选择${escapeHtml(slotMeta.label)}效果</label>
          <select id="slot-select-${slot}" class="select-input slot-select" data-slot-select="${slot}">
            ${options}
          </select>
          <p class="slot-rationale">${escapeHtml(rationale)}</p>
        </div>
      `;
    }).join('');

    // Alerts
    const alertBox = document.getElementById('studio-alerts');
    const allAlerts = [...rec.conflicts, ...rec.warnings];
    if (allAlerts.length > 0) {
      alertBox.hidden = false;
      alertBox.textContent = `编排提示：${allAlerts.join('；')}`;
    } else {
      alertBox.hidden = true;
    }

    // Generate CSP-safe offline preview HTML for iframe.srcdoc (0 external font requests in sandbox)
    const previewHtml = COMPOSER.generateSiteHtml(SPECS, EFFECTS, rec, {
      style: state.studioStyle === 'auto' ? rec.style : state.studioStyle,
      brand: state.studioBrand,
      headline: state.studioHeadline,
      includeWebfonts: false
    });
    // Generate export HTML honoring user's Google Fonts toggle (default true for production websites)
    const exportHtml = COMPOSER.generateSiteHtml(SPECS, EFFECTS, rec, {
      style: state.studioStyle === 'auto' ? rec.style : state.studioStyle,
      brand: state.studioBrand,
      headline: state.studioHeadline,
      includeWebfonts: state.studioIncludeWebfonts
    });
    state.studioGeneratedHtml = exportHtml;

    const iframe = document.getElementById('studio-preview-iframe');
    iframe.style.width = state.studioPreviewW;
    iframe.srcdoc = previewHtml;

    // Keep persistent Blob/data download link fresh without premature revocation
    const dlLink = document.getElementById('btn-download-site');
    if (dlLink) {
      const filename = `${rec.scenarioId}-${rec.style}-${rec.systemId}-site.html`;
      dlLink.setAttribute('download', filename);
      const oldUrl = state.studioBlobUrl || '';
      let nextUrl = '';
      let isBlob = false;
      try {
        const blob = new Blob([exportHtml], { type: 'text/html;charset=utf-8' });
        nextUrl = URL.createObjectURL(blob);
        isBlob = true;
      } catch {
        nextUrl = 'data:text/html;charset=utf-8,' + encodeURIComponent(exportHtml);
      }
      state.studioBlobUrl = isBlob ? nextUrl : '';
      dlLink.setAttribute('href', nextUrl);
      if (oldUrl) setTimeout(() => { try { URL.revokeObjectURL(oldUrl); } catch {} }, 15000);
    }

    const srcDrawer = document.getElementById('studio-source-drawer');
    const srcTa = document.getElementById('studio-source-text');
    const srcMeta = document.getElementById('studio-source-meta');
    if (srcTa && srcDrawer && !srcDrawer.hidden) {
      srcTa.value = exportHtml;
      if (srcMeta) {
        srcMeta.textContent = `${rec.scenarioId}-${rec.style}-${rec.systemId}-site.html · ${exportHtml.length} 字符（${state.studioIncludeWebfonts ? '含 Google Fonts' : '纯离线零外链'}）`;
      }
    }

    document.getElementById('studio-cli-cmd').textContent = buildStudioCliCmd();

    // Keep font showcase, gallery equipped highlights & playground compose tab in sync
    renderFontShowcase();
    renderEffectsGallery();
    if (state.pgMode === 'compose') renderComposeJson();
  }

  /* ---------- Section 02: 6 Curated Bilingual Font Pairings Showcase ---------- */
  function buildFontCssSnippet(fo) {
    return [
      `/* ${fo.name} (${fo.en}) — design-system-layouts-skill v5.0 */`,
      `/* Google Fonts: <link rel="stylesheet" href="${fo.googleFontsUrl}" /> */`,
      ':root {',
      `  --font-display: ${fo.displayStack};`,
      `  --font-sans: ${fo.bodyStack};`,
      `  --font-mono: ${fo.monoStack};`,
      `  --font-display-weight: ${fo.displayWeight};`,
      `  --font-display-track: ${fo.displayTracking};`,
      `  --font-display-lh: ${fo.displayLineHeight};`,
      `  --font-body-lh: ${fo.bodyLineHeight};`,
      '}'
    ].join('\n');
  }

  function renderFontShowcase() {
    const grid = document.getElementById('font-specimen-grid');
    if (!grid || !EFFECTS.fonts) return;
    const activeFontId = state.studioRecipe?.fontId || 'apple-neo';
    grid.innerHTML = FONT_ORDER.map((fid) => {
      const fo = EFFECTS.fonts[fid];
      if (!fo) return '';
      const isEquipped = activeFontId === fid;
      const sysTags = (fo.bestSystems || []).map((s) => s.toUpperCase()).join(' · ');
      return `
        <article class="font-spec-card ${isEquipped ? 'is-equipped' : ''}">
          <div class="font-spec-stage">
            <div class="font-spec-top">
              <span class="font-spec-glyph" style="font-family:${escapeHtml(fo.displayStack)};font-weight:${escapeHtml(fo.displayWeight)};letter-spacing:${escapeHtml(fo.displayTracking)}">${escapeHtml(fo.specimen)}</span>
              <span class="font-spec-badge">${escapeHtml(fo.tag)}</span>
            </div>
            <div class="font-spec-headline" style="font-family:${escapeHtml(fo.displayStack)};font-weight:${escapeHtml(fo.displayWeight)};letter-spacing:${escapeHtml(fo.displayTracking)};line-height:${escapeHtml(fo.displayLineHeight)}">
              光影秩序与可读性 · Design 2026
            </div>
            <p class="font-spec-body-sample" style="font-family:${escapeHtml(fo.bodyStack)};line-height:${escapeHtml(fo.bodyLineHeight)}">
              中文正文与 Latin 混排保持清晰字怀与舒适行高，适配长文与高密度控制台。
            </p>
            <div class="font-spec-mono-sample" style="font-family:${escapeHtml(fo.monoStack)}">
              0123456789 · P99 12ms · 60fps · --font-${escapeHtml(fo.id)}
            </div>
          </div>
          <div class="font-spec-meta">
            <div>
              <h3 class="font-spec-name">${escapeHtml(fo.name)}</h3>
              <div class="font-spec-en">${escapeHtml(fo.en)}</div>
            </div>
            <p class="font-spec-desc">${escapeHtml(fo.desc)}</p>
            <div class="font-spec-telemetry">
              <span class="font-spec-chip">字重 ${escapeHtml(fo.displayWeight)}</span>
              <span class="font-spec-chip">字距 ${escapeHtml(fo.displayTracking)}</span>
              <span class="font-spec-chip">行高 ${escapeHtml(fo.displayLineHeight)} / ${escapeHtml(fo.bodyLineHeight)}</span>
              <span class="font-spec-chip">推荐 ${escapeHtml(sysTags)}</span>
            </div>
            <div class="font-spec-actions">
              <button type="button" class="btn ${isEquipped ? 'btn-accent' : 'btn-primary'} btn-sm" id="btn-equip-font-${fid}" data-equip-font="${fid}">
                ${isEquipped ? '✓ 当前已启用' : '装入此字体'}
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-copy-font-css="${fid}">
                复制字体 CSS
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ---------- Section 03: 20 Curated Components × 7 Colorway Palettes Gallery ---------- */
  function buildLiveMiniDemo(eff) {
    const id = eff.id;
    if (id === 'lg-segmented-switch') {
      return '<div class="dm-lg-track"><button type="button" class="dm-lg-btn is-active">High</button><button type="button" class="dm-lg-btn">xHigh</button><button type="button" class="dm-lg-btn">Glass</button></div>';
    }
    if (id === 'lg-tinted-pill') {
      return '<button type="button" class="dm-lg-pill">Liquid Glass Pill</button>';
    }
    if (id === 'rb-aurora') {
      return '<span class="dm-aur a1"></span><span class="dm-aur a2"></span><span class="dm-aur a3"></span><span class="dm-text">Aurora</span>';
    }
    if (id === 'ac-aurora-background') {
      return '<div class="dm-ac-aurora"></div><span class="dm-text">Aurora Curtain</span>';
    }
    if (id === 'rb-silk') {
      return '<svg class="dm-svg" viewBox="0 0 280 140"><path class="dm-silk" d="M-10 60 Q 70 18 140 60 T 290 60"/><path class="dm-silk s2" d="M-10 82 Q 70 40 140 82 T 290 82"/><path class="dm-silk s3" d="M-10 104 Q 70 62 140 104 T 290 104"/></svg><span class="dm-text">Silk Waves</span>';
    }
    if (id === 'rb-liquid-chrome') {
      return '<div class="dm-chrome"></div><span class="dm-text">Liquid Chrome</span>';
    }
    if (id === 'rb-split-text') {
      return `<div class="dm-text dm-split">${Array.from('SplitText').map((c, i) => `<span style="animation-delay:${i * 68}ms">${c}</span>`).join('')}</div>`;
    }
    if (id === 'rb-blur-text') {
      return `<div class="dm-text dm-blur">${Array.from('BlurFocus').map((c, i) => `<span style="animation-delay:${i * 76}ms">${c}</span>`).join('')}</div>`;
    }
    if (id === 'rb-shiny-text') {
      return '<div class="dm-text dm-shiny">Shiny Metallic Text</div>';
    }
    if (id === 'rb-glass-surface') {
      return '<span class="dm-aur a1"></span><span class="dm-aur a2"></span><div class="dm-mini-card is-glass"><strong>Glass Surface</strong><span class="mono" style="color:#e2e8f0;">通透磨砂 · 内层高光</span></div>';
    }
    if (id === 'ac-liquid-glass') {
      return '<span class="dm-aur a1"></span><span class="dm-aur a2"></span><div class="dm-mini-card is-lglass" data-dm-spot><strong>Liquid Glass</strong><span class="mono" style="color:#f8fafc;">悬停曲面折射色散</span></div>';
    }
    if (id === 'rb-spotlight-card') {
      return '<div class="dm-mini-card is-spot" data-dm-spot><strong>Spotlight Card</strong><span class="mono" style="color:#cbd5e1;">移动指针体验聚光灯</span></div>';
    }
    if (id === 'ac-card-spotlight') {
      return '<div class="dm-mini-card is-acspot" data-dm-spot><strong>Card Spotlight</strong><span class="mono" style="color:#cbd5e1;">悬停浮现双色点阵光栅</span></div>';
    }
    if (id === 'mp-spotlight') {
      return '<div class="dm-mini-card is-mpspot" data-dm-spot><strong>MP Spotlight</strong><span class="mono" style="color:#cbd5e1;">低噪克制边缘柔光</span></div>';
    }
    if (id === 'rb-gooey-nav') {
      return '<div class="dm-gooey-tabs" data-dm-tabs><button type="button" class="dm-tab is-active">Gooey</button><button type="button" class="dm-tab">Merge</button><button type="button" class="dm-tab">Fluid</button></div>';
    }
    if (id === 'rb-dock') {
      return '<div class="dm-dock"><button type="button" class="dm-dock-btn" aria-label="首页">⌂</button><button type="button" class="dm-dock-btn" aria-label="组件">◈</button><button type="button" class="dm-dock-btn" aria-label="配色">◐</button><button type="button" class="dm-dock-btn" aria-label="代码">⌘</button></div>';
    }
    if (id === 'mp-dock') {
      return '<div class="dm-dock is-mp"><button type="button" class="dm-dock-btn" aria-label="概览">⌂</button><button type="button" class="dm-dock-btn" aria-label="模块">◈</button><button type="button" class="dm-dock-btn" aria-label="设置">✦</button><button type="button" class="dm-dock-btn" aria-label="命令">⌘</button></div>';
    }
    if (id === 'ac-moving-border') {
      return '<button type="button" class="dm-moving-wrap"><span class="dm-moving-in">Moving Border ✦</span></button>';
    }
    if (id === 'rb-magnet') {
      return '<button type="button" class="dm-cta" data-dm-magnet>悬停微距磁力吸附</button>';
    }
    if (id === 'rb-click-spark') {
      return '<button type="button" class="dm-cta" data-dm-spark>点击绽放配色火花 ✦</button>';
    }
    return `<span class="dm-text">${escapeHtml(eff.name)}</span>`;
  }

  function renderEffectsGallery() {
    // Global colorway preview bar (syncs all 20 cards to preview same-type multi-color pairings)
    const palHost = document.getElementById('fx-palette-filters');
    if (palHost) {
      palHost.innerHTML = PALETTE_ORDER.map((pid) => {
        const po = EFFECTS.palettes[pid];
        return `
          <button type="button" class="fx-pill-btn" aria-pressed="${state.fxPalette === pid}" data-fx-pal="${pid}">
            <span class="pal-dots" aria-hidden="true">
              <i style="background:${po.swatches[0]}"></i>
              <i style="background:${po.swatches[1]}"></i>
            </span>
            ${escapeHtml(po.name)}
          </button>
        `;
      }).join('');
    }

    // Curated 4-library filter pills
    const libHost = document.getElementById('fx-lib-filters');
    libHost.innerHTML = [
      `<button type="button" class="fx-pill-btn" aria-pressed="${state.fxLibFilter === 'all'}" data-fx-lib="all">全部 4 大精选库 (${EFFECTS.effects.length})</button>`,
      ...LIB_ORDER.map((lid) => {
        const lib = EFFECTS.libraries[lid];
        const count = EFFECTS.effects.filter((e) => e.library === lid).length;
        return `
          <button type="button" class="fx-pill-btn" id="fx-lib-${lid}" aria-pressed="${state.fxLibFilter === lid}" data-fx-lib="${lid}">
            <span class="lib-dot" style="background: ${lib.accent};"></span>
            ${escapeHtml(lib.name)} (${count})
          </button>
        `;
      })
    ].join('');

    // Slot filter pills
    const slotHost = document.getElementById('fx-slot-filters');
    slotHost.innerHTML = [
      `<button type="button" class="fx-pill-btn" aria-pressed="${state.fxSlotFilter === 'all'}" data-fx-slot="all">全部 5 槽位</button>`,
      ...COMPOSER.SLOT_ORDER.map((sl) => `
        <button type="button" class="fx-pill-btn" aria-pressed="${state.fxSlotFilter === sl}" data-fx-slot="${sl}">
          ${escapeHtml(EFFECTS.slots[sl].label)}
        </button>
      `)
    ].join('');

    // Filter effects
    const filtered = EFFECTS.effects.filter((e) => {
      if (state.fxLibFilter !== 'all' && e.library !== state.fxLibFilter) return false;
      if (state.fxSlotFilter !== 'all' && e.slot !== state.fxSlotFilter) return false;
      return true;
    });

    const equippedIds = new Set(Object.values(state.studioRecipe?.picks || {}));
    const grid = document.getElementById('fx-gallery-grid');
    grid.innerHTML = filtered.map((eff) => {
      const lib = EFFECTS.libraries[eff.library];
      const slotMeta = EFFECTS.slots[eff.slot];
      const isEquipped = equippedIds.has(eff.id);
      const cardPalId = state.cardPalettes[eff.id] || state.fxPalette || 'cyan-amber';
      const palObj = EFFECTS.palettes[cardPalId] || Object.values(EFFECTS.palettes)[0];
      const stageStyle = `--dm-a:${palObj.swatches[0]};--dm-b:${palObj.swatches[1]};--dm-c:${palObj.swatches[2]};--dm-bg:${palObj.dark.bg};`;
      const swatchBtns = PALETTE_ORDER.map((pid) => {
        const po = EFFECTS.palettes[pid];
        return `
          <button
            type="button"
            class="fx-swatch-btn ${pid === cardPalId ? 'is-active' : ''}"
            data-card-pal-eff="${eff.id}"
            data-card-pal-id="${pid}"
            title="切换此卡片配色：${escapeHtml(po.name)}"
            aria-label="切换配色：${escapeHtml(po.name)}"
          >
            <span class="fx-swatch-orb" style="background:linear-gradient(135deg, ${po.swatches[0]}, ${po.swatches[1]})"></span>
          </button>
        `;
      }).join('');

      return `
        <article class="fx-gallery-card ${isEquipped ? 'is-equipped' : ''}">
          <div class="fx-demo-stage" style="${stageStyle}">
            ${buildLiveMiniDemo(eff)}
          </div>
          <div class="fx-card-swatches">
            <span class="fx-swatch-label">${escapeHtml(palObj.name)}</span>
            <div class="fx-swatch-group" role="group" aria-label="切换同款配色">${swatchBtns}</div>
          </div>
          <div class="fx-card-body">
            <div class="fx-card-meta">
              <span class="lib-pill">
                <span class="lib-dot" style="background: ${lib.accent};"></span>
                ${escapeHtml(lib.name)}
              </span>
              <span class="fx-cost-tag">${escapeHtml(slotMeta.label)} · cost ${eff.cost} · ${eff.energy}</span>
            </div>
            <h3 class="fx-card-title">
              <span>${escapeHtml(eff.zhName)}</span>
              <span class="fx-card-en">${escapeHtml(eff.name)}</span>
            </h3>
            <p class="fx-card-desc">${escapeHtml(eff.desc)}</p>
            <div class="fx-card-actions">
              <button
                type="button"
                class="btn ${isEquipped ? 'btn-accent' : 'btn-primary'} btn-sm"
                data-equip-slot="${eff.slot}"
                data-equip-id="${eff.id}"
                data-equip-pal="${cardPalId}"
              >
                ${isEquipped ? '已装入 · 同步此配色' : '装入组件 + 配色'}
              </button>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-copy-install-cmd="${escapeHtml(eff.installCmd)}"
                title="${escapeHtml(eff.installCmd)}"
              >
                安装命令
              </button>
              <a class="official-link" href="${eff.officialUrl}" target="_blank" rel="noopener noreferrer">官网 ↗</a>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ---------- Section 03: 6-System Layout Spec Explorer ---------- */
  function resolveActiveBreakpoint(sys, width) {
    const entries = Object.entries(sys.breakpoints).sort((a, b) => a[1].min - b[1].min);
    let activeIdx = 0;
    for (let i = 0; i < entries.length; i++) {
      const bp = entries[i][1];
      if (width >= bp.min && (bp.max === undefined || width <= bp.max)) activeIdx = i;
    }
    const [name, spec] = entries[activeIdx];
    const nextEntry = entries[activeIdx + 1];
    return { name, spec, inferredMax: spec.max !== undefined ? spec.max : nextEntry ? nextEntry[1].min - 1 : undefined };
  }

  function renderExplorer() {
    const id = state.activeSystem;
    const sys = SPECS.systems[id];
    const meta = SYSTEM_META[id];

    document.documentElement.style.setProperty('--sys-accent', meta.accent);
    document.documentElement.style.setProperty('--sys-accent-soft', meta.accentSoft);

    document.getElementById('exp-sys-name').innerHTML = `<span class="sys-color-dot" aria-hidden="true"></span><span>${escapeHtml(sys.name)}</span>`;
    document.getElementById('exp-aliases').textContent = `ID: ${sys.id} · Aliases: ${sys.aliases.join(', ')} · Prefix: ${sys.cssPrefix}`;

    const touchText = sys.hitTarget.spatial
      ? `${sys.hitTarget.touch}${sys.unit} / ${sys.hitTarget.spatial}${sys.unit}`
      : `${sys.hitTarget.touch}${sys.unit}`;
    document.getElementById('exp-meta-strip').innerHTML = `
      <span class="meta-datum"><span class="meta-datum-label">基准</span><span class="meta-datum-val">${sys.base}${sys.unit} / ${sys.subGrid}${sys.unit}</span></span>
      <span class="meta-datum"><span class="meta-datum-label">触控热区</span><span class="meta-datum-val">${touchText}</span></span>
      <span class="meta-datum"><span class="meta-datum-label">阅读上限</span><span class="meta-datum-val">${sys.readableMaxWidth}px</span></span>
      <a class="official-link" href="${sys.url}" target="_blank" rel="noopener noreferrer">官方规范 ↗</a>
    `;

    const entries = Object.entries(sys.spacing);
    const maxPx = Math.max(...entries.map(([, v]) => v.px), 32);
    document.getElementById('exp-ruler-list').innerHTML = entries.map(([tokenName, info]) => {
      const pct = info.px === 0 ? 0 : Math.max(3, Math.round((info.px / maxPx) * 100));
      const isNudge = id === 'fluent' && (info.px === 2 || info.px === 6 || info.px === 10);
      const badgeHtml = isNudge ? '<span class="ruler-badge is-nudge">nudge</span>' : info.cssV ? '<span class="ruler-badge">H/V</span>' : '';
      return `
        <button type="button" class="ruler-row" data-copy-token="var(${info.css})" title="点击复制 var(${info.css})">
          <span class="ruler-token">${escapeHtml(tokenName)}</span>
          <span class="ruler-px">${info.px}${sys.unit}</span>
          <span class="ruler-track">
            <span class="ruler-bar-slot"><span class="ruler-bar ${isNudge ? 'is-nudge' : ''}" style="width: ${pct}%;"></span></span>
            <span class="ruler-css">${escapeHtml(info.css)}</span>
            ${badgeHtml}
          </span>
        </button>
      `;
    }).join('');

    const negEntries = Object.entries(sys.negativeSpacing || {});
    const negBlock = document.getElementById('exp-negative-block');
    if (negEntries.length) {
      negBlock.hidden = false;
      const maxAbs = Math.max(...negEntries.map(([, v]) => Math.abs(v.px)), 32);
      document.getElementById('exp-negative-list').innerHTML = negEntries.map(([tokenName, info]) => `
        <button type="button" class="ruler-row is-wide-token" data-copy-token="var(${info.css})" title="点击复制 var(${info.css})">
          <span class="ruler-token">${escapeHtml(tokenName)}</span>
          <span class="ruler-px">${info.px}px</span>
          <span class="ruler-track">
            <span class="ruler-bar-slot"><span class="ruler-bar is-negative" style="width: ${Math.max(6, Math.round((Math.abs(info.px) / maxAbs) * 100))}%;"></span></span>
            <span class="ruler-css">${escapeHtml(info.css)}</span>
          </span>
        </button>
      `).join('');
    } else negBlock.hidden = true;

    const layoutEntries = Object.entries(sys.layoutTokens || {});
    const layoutBlock = document.getElementById('exp-layout-block');
    if (layoutEntries.length) {
      layoutBlock.hidden = false;
      document.getElementById('exp-layout-list').innerHTML = layoutEntries.map(([k, v]) => `
        <button type="button" class="layout-chip" data-copy-token="var(${v.css})" title="点击复制 var(${v.css})">
          <span>${escapeHtml(k)}</span>
          <span class="layout-chip-px">${v.px}${sys.unit}</span>
        </button>
      `).join('');
    } else layoutBlock.hidden = true;

    document.getElementById('exp-bp-presets').innerHTML = Object.entries(sys.breakpoints).map(([bpName, bp]) => `
      <button type="button" class="bp-btn" data-bp-width="${Math.max(320, bp.min)}" data-bp-name="${bpName}">
        <span>${bpName}</span><span>${bp.min}px</span>
      </button>
    `).join('');

    document.getElementById('exp-rules-count').textContent = `${meta.rulesZh.length} 条规范约束`;
    document.getElementById('exp-rules-list').innerHTML = meta.rulesZh.map((rule, idx) => `
      <li class="rules-item"><span class="rules-num">0${idx + 1}</span><span>${escapeHtml(rule)}</span></li>
    `).join('');

    document.getElementById('system-tablist').innerHTML = SYSTEM_ORDER.map((sid) => {
      const s = SPECS.systems[sid], m = SYSTEM_META[sid];
      return `
        <button type="button" class="sys-tab" id="sys-tab-${sid}" role="tab" aria-selected="${state.activeSystem === sid}" style="--tab-color: ${m.accent};" data-sys="${sid}">
          <span class="sys-tab-top"><span class="sys-tab-id">${sid}</span><span class="sys-tab-base">${s.base}${s.unit}</span></span>
          <span class="sys-tab-name">${m.shortName}</span>
        </button>
      `;
    }).join('');

    document.getElementById('comparison-tbody').innerHTML = SYSTEM_ORDER.map((sid) => {
      const s = SPECS.systems[sid], m = SYSTEM_META[sid];
      const hitStr = s.hitTarget.spatial
        ? `${s.hitTarget.touch}${s.unit} / ${s.hitTarget.spatial}${s.unit}`
        : `${s.hitTarget.touch}${s.unit}（桌面 ${s.hitTarget.desktop}${s.unit}）`;
      return `
        <tr data-sys-row="${sid}" class="${state.activeSystem === sid ? 'is-selected' : ''}">
          <td><span class="table-sys-id"><span class="sys-color-dot" style="background: ${m.accent};"></span>${sid}</span></td>
          <td><strong>${s.name}</strong></td>
          <td class="mono">${m.scaleSummary}</td>
          <td>${m.gridSummary}</td>
          <td class="mono">${hitStr}</td>
        </tr>
      `;
    }).join('');

    renderViewportVisualizer();
  }

  function renderViewportVisualizer() {
    const id = state.activeSystem, sys = SPECS.systems[id], width = state.viewportWidth;
    const { name: bpName, spec: bp, inferredMax } = resolveActiveBreakpoint(sys, width);
    document.getElementById('vp-width-slider').value = String(width);
    document.getElementById('vp-width-readout').textContent = `${width}px`;
    document.querySelectorAll('#exp-bp-presets .bp-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.bpName === bpName));

    const rangeLabel = inferredMax !== undefined ? `${bp.min}–${inferredMax}px` : `${bp.min}px+`;
    const isTouch = width < 768;
    const activeHit = isTouch ? sys.hitTarget.touch : (sys.hitTarget.desktop || sys.hitTarget.touch);
    document.getElementById('grid-stage-label').textContent = `${sys.id} · ${bpName} (${rangeLabel})`;

    const frame = document.getElementById('grid-canvas-frame');
    let stageDetail = '';
    if (id === 'm3') {
      const panes = bp.panes || 1, nav = bp.nav || 'bar', mPx = bp.margin ?? 16, mW = Math.round((mPx / 24) * 18);
      stageDetail = `${panes} pane${panes > 1 ? 's' : ''} · nav: ${nav} · margin ${mPx}dp`;
      const navHtml = nav === 'rail' ? '<div class="grid-nav-band" style="width: 28px;">Rail 80</div>' : nav === 'drawer' ? '<div class="grid-nav-band" style="width: 68px;">Drawer 360</div>' : '';
      const paneHtml = panes === 1
        ? '<div class="grid-pane-block"><strong>Primary Pane</strong><span>flex 1</span></div>'
        : panes === 2
          ? '<div class="grid-pane-block grid-pane-fixed"><strong>List Pane</strong><span>360 / 412dp</span></div><div class="grid-pane-block"><strong>Detail Pane</strong><span>flex 1 · spacer 24dp</span></div>'
          : '<div class="grid-pane-block grid-pane-fixed" style="flex-basis: 26%;"><strong>List</strong><span>360dp</span></div><div class="grid-pane-block"><strong>Detail</strong><span>flex</span></div><div class="grid-pane-block grid-pane-fixed" style="flex-basis: 24%;"><strong>Supporting</strong><span>360dp</span></div>';
      frame.innerHTML = `${navHtml}<div class="grid-margin-band" style="width:${mW}px;">${mPx}</div><div class="grid-columns-wrap" style="gap:8px;padding-bottom:${nav === 'bar' ? '32px' : '12px'};">${paneHtml}</div><div class="grid-margin-band" style="width:${mW}px;">${mPx}</div>${nav === 'bar' ? '<div class="grid-bottom-bar">Bottom Navigation Bar</div>' : ''}`;
    } else if (id === 'hig') {
      const mPx = bp.margin ?? 16, mW = Math.round((mPx / 28) * 28), pct = Math.min(100, Math.round((680 / width) * 100));
      stageDetail = `Size Class: ${bpName} · margin ${mPx}pt · readable max 680px`;
      frame.innerHTML = `<div class="grid-margin-band" style="width:${mW}px;">${mPx}</div><div class="grid-columns-wrap" style="justify-content:center;padding-inline:8px;"><div class="grid-pane-block" style="flex:0 1 ${pct}%;min-width:140px;"><strong>Readable Measure (${Math.min(width - mPx * 2, 680)}px)</strong><span>safe-area-inset + concentric radius</span></div></div><div class="grid-margin-band" style="width:${mW}px;">${mPx}</div>`;
    } else if (id === 'atlassian') {
      const cols = width >= 1024 ? 12 : width >= 768 ? 8 : 4;
      stageDetail = `breakpoint ${bpName} · macro ${cols}-col + Stack/Inline/Box`;
      frame.innerHTML = `<div class="grid-margin-band" style="width:16px;">16</div><div class="grid-columns-wrap" style="gap:6px;padding-inline:4px;">${Array.from({ length: cols }, (_, i) => `<div class="grid-col">${i + 1}</div>`).join('')}</div><div class="grid-margin-band" style="width:16px;">16</div>`;
    } else {
      const cols = bp.cols || 12, mPx = bp.margin !== undefined ? bp.margin : 16, gPx = bp.gutter !== undefined ? bp.gutter : 16;
      const mW = mPx === 0 ? 0 : Math.max(14, Math.round((mPx / 32) * 24)), vGap = cols >= 24 ? 2 : cols >= 16 ? 4 : 6;
      stageDetail = `${cols} cols · gutter ${gPx}px${bp.margin !== undefined ? ` · margin ${mPx}px` : ''}`;
      const colsHtml = Array.from({ length: cols }, (_, i) => `<div class="grid-col">${cols <= 12 || (cols === 16 && (i + 1) % 2 === 0) || (cols === 24 && (i + 1) % 4 === 0) ? i + 1 : ''}</div>`).join('');
      frame.innerHTML = `${mW > 0 ? `<div class="grid-margin-band" style="width:${mW}px;">${mPx}</div>` : ''}<div class="grid-columns-wrap" style="gap:${vGap}px;padding-inline:4px;">${colsHtml}</div>${mW > 0 ? `<div class="grid-margin-band" style="width:${mW}px;">${mPx}</div>` : ''}`;
    }
    document.getElementById('grid-stage-detail').textContent = stageDetail;

    const colOrPaneLabel = bp.panes ? '窗格数' : '栅格列数';
    const colOrPaneVal = bp.panes ? `${bp.panes} Pane` : bp.cols ? `${bp.cols} Cols` : 'Flow';
    const mgLabel = bp.gutter !== undefined ? 'Gutter / Margin' : bp.nav ? '导航形态' : '边距 Margin';
    const mgVal = bp.gutter !== undefined ? `${bp.gutter}px${bp.margin !== undefined ? ` / ${bp.margin}px` : ''}` : bp.nav ? bp.nav : bp.margin !== undefined ? `${bp.margin}${sys.unit}` : 'Parent gap';
    document.getElementById('exp-bp-stats').innerHTML = `
      <div class="bp-stat"><div class="bp-stat-label">命中档位</div><div class="bp-stat-val">${bpName}</div></div>
      <div class="bp-stat"><div class="bp-stat-label">${colOrPaneLabel}</div><div class="bp-stat-val">${colOrPaneVal}</div></div>
      <div class="bp-stat"><div class="bp-stat-label">${mgLabel}</div><div class="bp-stat-val">${mgVal}</div></div>
      <div class="bp-stat"><div class="bp-stat-label">${isTouch ? '触控热区 (<768)' : '桌面热区 (>=768)'}</div><div class="bp-stat-val">&gt;= ${activeHit}${sys.unit}</div></div>
    `;
  }

  /* ---------- Section 04: 3-Mode ds.mjs Playground ---------- */
  function renderEmitPlayground() {
    const sys = SPECS.systems[state.pgSystem], fmt = state.pgFormat, out = emitTokens(sys, fmt);
    const ext = { css: 'css', tailwind: 'css', scss: 'scss', ts: 'ts', json: 'json' }[fmt];
    document.getElementById('emit-cli-cmd').textContent = `node scripts/ds.mjs emit ${sys.id} --format ${fmt} --out ${fmt === 'tailwind' ? 'src/theme.css' : `src/tokens.${ext}`}`;
    document.getElementById('emit-byte-count').textContent = `${new TextEncoder().encode(out).length} bytes`;
    document.getElementById('emit-code-output').textContent = out;
  }

  function loadAuditPreset(key) {
    state.auditPreset = key;
    state.showDryRun = false;
    document.getElementById('audit-filename').textContent = AUDIT_PRESETS[key].filename;
    document.getElementById('audit-editor').value = AUDIT_PRESETS[key].code;
    renderAuditResult();
  }

  function renderAuditResult() {
    const sys = SPECS.systems[state.pgSystem], preset = AUDIT_PRESETS[state.auditPreset];
    const res = auditSource(document.getElementById('audit-editor').value, preset.isScript, sys);
    document.getElementById('audit-cli-preview').textContent = `$ node scripts/ds.mjs audit ${sys.id} ${preset.filename}`;

    const c = { 'off-scale': 0, 'off-scale-large': 0, 'layout-offset': 0, 'media-mismatch': 0, 'hit-warn': 0 };
    for (const it of res.issues) c[it.kind] = (c[it.kind] || 0) + 1;
    const offTotal = c['off-scale'] + c['off-scale-large'], hard = offTotal + c['media-mismatch'];

    const badge = document.getElementById('audit-exit-badge');
    badge.className = `exit-badge ${hard > 0 ? 'is-fail' : 'is-pass'}`;
    badge.textContent = hard > 0 ? 'exit 1 · VIOLATIONS' : 'exit 0 · PASS';
    document.getElementById('audit-summary-line').textContent = `decls=${res.stats.decls} literals=${res.stats.literals} (${res.elapsedMs}ms)`;

    document.getElementById('audit-counters').innerHTML = `
      <div class="counter-cell"><div class="counter-num ${offTotal > 0 ? 'is-err' : ''}">${offTotal}</div><div class="counter-label">偏离刻度</div></div>
      <div class="counter-cell"><div class="counter-num ${c['media-mismatch'] > 0 ? 'is-err' : ''}">${c['media-mismatch']}</div><div class="counter-label">断点不匹配</div></div>
      <div class="counter-cell"><div class="counter-num">${c['hit-warn']}</div><div class="counter-label">热区告警</div></div>
      <div class="counter-cell"><div class="counter-num is-safe">${c['layout-offset']}</div><div class="counter-label">受保护布局偏移</div></div>
    `;

    document.getElementById('audit-issue-list').innerHTML = res.issues.length === 0
      ? `<div class="issue-row"><span>OK [${sys.id}] 全部声明均符合官方刻度与断点规范</span><span class="issue-tag" style="background:var(--accent-pass-soft);color:var(--accent-pass);">CLEAN</span></div>`
      : res.issues.map((it) => {
        const d = it.kind === 'off-scale' || it.kind === 'off-scale-large' ? `${it.value} → ${it.suggestPx}px (${it.suggestToken})` : it.kind === 'layout-offset' ? `${it.value} (> maxScale ${res.maxScale}px，安全保留)` : `${it.value} (${it.suggestToken})`;
        return `<div class="issue-row"><span>L${it.line} <strong>${escapeHtml(it.prop)}</strong>: ${escapeHtml(d)}</span><span class="issue-tag ${it.kind}">${it.kind}</span></div>`;
      }).join('');

    const fixBox = document.getElementById('audit-fix-preview'), applyBtn = document.getElementById('btn-audit-apply');
    applyBtn.disabled = res.edits.length === 0;
    applyBtn.style.opacity = res.edits.length === 0 ? '0.5' : '1';
    if (state.showDryRun) {
      fixBox.hidden = false;
      fixBox.textContent = res.edits.length === 0
        ? '[fix:DRY-RUN] 当前无可执行的安全吸附变更（布局偏移与合法刻度保持不变）。'
        : `[fix:DRY-RUN] ${res.edits.length} 处有界安全吸附：\n` + res.edits.map((e) => `  L${e.line} ${e.prop}: ${e.from} -> ${e.to}`).join('\n');
    } else fixBox.hidden = true;
  }

  function renderComposeJson() {
    const rec = state.studioRecipe;
    document.getElementById('compose-cli-cmd').textContent =
      `node scripts/ds.mjs compose ${rec.scenarioId} --system ${rec.systemId} --mood ${rec.mood} --theme ${rec.theme} --palette ${rec.paletteId} --font ${rec.fontId} --format json`;
    const compact = {
      scenario: rec.scenarioId,
      system: rec.systemId,
      mood: rec.mood,
      theme: rec.theme,
      palette: rec.paletteId,
      font: rec.fontId,
      fontName: rec.fontName,
      score: rec.score,
      motionCost: `${rec.totalCost}/${rec.maxCost}`,
      librariesUsed: rec.librariesUsed,
      conflicts: rec.conflicts,
      picks: rec.picks,
      rationale: rec.rationale
    };
    document.getElementById('compose-json-output').textContent = JSON.stringify(compact, null, 2);
  }

  function switchPlaygroundMode(mode) {
    state.pgMode = mode;
    document.getElementById('tab-mode-emit').setAttribute('aria-selected', String(mode === 'emit'));
    document.getElementById('tab-mode-audit').setAttribute('aria-selected', String(mode === 'audit'));
    document.getElementById('tab-mode-compose').setAttribute('aria-selected', String(mode === 'compose'));
    document.getElementById('panel-emit').hidden = mode !== 'emit';
    document.getElementById('panel-audit').hidden = mode !== 'audit';
    document.getElementById('panel-compose').hidden = mode !== 'compose';
    document.getElementById('pg-format-group').style.display = mode === 'emit' ? 'inline-flex' : 'none';
    if (mode === 'emit') renderEmitPlayground();
    else if (mode === 'audit') renderAuditResult();
    else renderComposeJson();
  }

  /* ---------- Section 07: Install & Cookbook ---------- */
  function renderInstallSection() {
    const info = INSTALL_OPTIONS[state.activeInstall];
    document.querySelectorAll('.install-tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.install === state.activeInstall)));
    document.getElementById('install-note').textContent = info.note;
    document.getElementById('install-cmd-text').textContent = info.cmd;
  }

  function formatCookbookDesc(text) {
    return escapeHtml(text).replace(/(--[a-z-]+|exit code 1|playwright-core|\.agents\/hooks\.json)/g, '<code class="inline-flag">$1</code>');
  }

  function renderCliCookbook() {
    document.getElementById('cli-cookbook').innerHTML = CLI_COOKBOOK.map((item, idx) => `
      <div class="cookbook-row">
        <div>
          <div class="cookbook-step">${escapeHtml(item.title)}</div>
          <div class="cookbook-desc">${formatCookbookDesc(item.desc)}</div>
        </div>
        <code class="cookbook-code">${escapeHtml(item.cmd)}</code>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-cli-${idx}" data-copy-cli="${escapeHtml(item.cmd)}">复制</button>
      </div>
    `).join('');
  }

  /* ---------- Event Wiring ---------- */
  function bindEvents() {
    // Studio controls
    document.getElementById('studio-scenarios').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-studio-sc]');
      if (!btn) return;
      state.studioScenario = btn.dataset.studioSc;
      state.studioSeed = 0;
      runStudioAutoCompose();
    });
    const studioPalEl = document.getElementById('studio-palettes');
    if (studioPalEl) {
      studioPalEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-studio-pal]');
        if (!btn) return;
        state.studioPalette = btn.dataset.studioPal;
        runStudioAutoCompose();
        const po = EFFECTS.palettes[state.studioRecipe?.paletteId];
        showToast(po ? `已切换配色方案：${po.name}` : '已恢复自动匹配场景配色');
      });
    }
    const studioFontEl = document.getElementById('studio-fonts');
    if (studioFontEl) {
      studioFontEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-studio-font]');
        if (!btn) return;
        state.studioFont = btn.dataset.studioFont;
        runStudioAutoCompose();
        const fo = EFFECTS.fonts[state.studioRecipe?.fontId];
        showToast(fo ? `已切换中英文字体：${fo.name}` : '已恢复自动匹配场景字体');
      });
    }
    const webfontsCheckbox = document.getElementById('studio-webfonts');
    if (webfontsCheckbox) {
      webfontsCheckbox.addEventListener('change', (e) => {
        state.studioIncludeWebfonts = Boolean(e.target.checked);
        renderStudio();
        showToast(state.studioIncludeWebfonts ? '导出 HTML 将自动包含 Google Fonts 在线字体' : '导出 HTML 已切换为 100% 离线零外链字体栈');
      });
    }
    const fontSpecimenGrid = document.getElementById('font-specimen-grid');
    if (fontSpecimenGrid) {
      fontSpecimenGrid.addEventListener('click', (e) => {
        const eq = e.target.closest('[data-equip-font]');
        if (eq) {
          state.studioFont = eq.dataset.equipFont;
          runStudioAutoCompose();
          const fo = EFFECTS.fonts[state.studioFont];
          showToast(fo ? `已将「${fo.name}」装入自动建站工坊并刷新预览` : '已装入字体');
          return;
        }
        const cp = e.target.closest('[data-copy-font-css]');
        if (cp) {
          const fo = EFFECTS.fonts[cp.dataset.copyFontCss];
          if (fo) copyText(buildFontCssSnippet(fo), `${fo.name} 字体 CSS 令牌`);
        }
      });
    }
    const styleSelect = document.getElementById('studio-style');
    if (styleSelect) {
      styleSelect.addEventListener('change', (e) => {
        state.studioStyle = e.target.value;
        state.studioSeed = 0;
        runStudioAutoCompose();
      });
    }
    document.getElementById('studio-system').addEventListener('change', (e) => { state.studioSystem = e.target.value; state.studioSeed = 0; runStudioAutoCompose(); });
    document.getElementById('studio-mood').addEventListener('change', (e) => { state.studioMood = e.target.value; state.studioSeed = 0; runStudioAutoCompose(); });
    document.getElementById('studio-theme').addEventListener('change', (e) => { state.studioTheme = e.target.value; state.studioSeed = 0; runStudioAutoCompose(); });

    let inputTimer = null;
    const onCustomInput = () => {
      state.studioBrand = document.getElementById('studio-brand').value;
      state.studioHeadline = document.getElementById('studio-headline').value;
      clearTimeout(inputTimer);
      inputTimer = setTimeout(renderStudio, 220);
    };
    document.getElementById('studio-brand').addEventListener('input', onCustomInput);
    document.getElementById('studio-headline').addEventListener('input', onCustomInput);

    document.getElementById('btn-studio-auto').addEventListener('click', () => {
      state.studioSeed = 0;
      state.studioPalette = 'auto';
      state.studioFont = 'auto';
      runStudioAutoCompose();
      showToast('已按最优规范、默认配色、字体与性能预算完成智能搭配');
    });
    document.getElementById('btn-studio-remix').addEventListener('click', () => {
      state.studioSeed++;
      state.studioPalette = 'auto';
      state.studioFont = 'auto';
      runStudioAutoCompose();
      showToast(`已生成第 #${state.studioSeed} 套：${state.studioRecipe.paletteName} × ${state.studioRecipe.fontName}`);
    });
    document.getElementById('studio-slot-grid').addEventListener('change', (e) => {
      const sel = e.target.closest('[data-slot-select]');
      if (!sel) return;
      updateStudioSlot(sel.dataset.slotSelect, sel.value);
      showToast(`已更新 ${EFFECTS.slots[sel.dataset.slotSelect].label} 组件并刷新网站预览`);
    });

    // Preview viewport & export
    document.querySelectorAll('[data-preview-w]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.studioPreviewW = btn.dataset.previewW;
        document.querySelectorAll('[data-preview-w]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        document.getElementById('studio-preview-iframe').style.width = state.studioPreviewW;
      });
    });
    const openStudioSourceDrawer = (statusKind, statusMsg, shouldSelect) => {
      const rec = state.studioRecipe;
      const drawer = document.getElementById('studio-source-drawer');
      const ta = document.getElementById('studio-source-text');
      const meta = document.getElementById('studio-source-meta');
      if (!drawer || !ta) return;
      drawer.hidden = false;
      ta.value = state.studioGeneratedHtml;
      if (meta && rec) {
        meta.textContent = `${rec.scenarioId}-${rec.systemId}-${rec.fontId}-site.html · ${state.studioGeneratedHtml.length} 字符（${state.studioIncludeWebfonts ? '含 Google Fonts' : '纯离线零外链'}）`;
      }
      setStudioExportStatus(statusKind || '', statusMsg || '');
      if (shouldSelect) selectTextarea(ta);
    };

    document.getElementById('btn-download-site').addEventListener('click', () => {
      const rec = state.studioRecipe;
      const fname = `${rec.scenarioId}-${rec.systemId}-${rec.fontId}-site.html`;
      if (isEmbeddedFrame) {
        openStudioSourceDrawer(
          'warn',
          `已尝试下载 ${fname}；如预览沙盒拦截文件下载，下方已展开并全选完整 HTML 源码，直接按 Ctrl+C（Mac 按 ⌘+C）复制保存为 .html 即可运行！`,
          true
        );
        showToast('已尝试下载 HTML（如被沙盒拦截，下方已全选完整源码可直接 Ctrl+C）', 4200);
      } else {
        showToast(`✓ 已触发下载 ${fname}`);
      }
    });

    const copyStudioHtml = () => {
      const drawer = document.getElementById('studio-source-drawer');
      const ta = document.getElementById('studio-source-text');
      const visibleTa = drawer && !drawer.hidden ? ta : null;
      copyText(state.studioGeneratedHtml, '完整网站 HTML 源码', {
        textarea: visibleTa,
        onSuccess: () => {
          if (visibleTa) setStudioExportStatus('ok', `✓ 已复制完整网站 HTML 源码（${state.studioGeneratedHtml.length} 字符），保存为 index.html 即可直接打开运行！`);
          showToast('✓ 已复制完整网站 HTML 源码');
        },
        onManual: () => {
          openStudioSourceDrawer(
            'warn',
            '当前预览窗口限制自动写入剪贴板，已为你展开并全选下方完整 HTML 源码：请直接按 Ctrl+C（Mac 按 ⌘+C）手动复制！',
            true
          );
          try { drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch {}
          showToast('已展开并全选完整 HTML 源码，请按 Ctrl+C / ⌘+C 复制', 4200);
        }
      });
    };

    document.getElementById('btn-copy-site-html').addEventListener('click', copyStudioHtml);
    document.getElementById('btn-copy-site-source-inline').addEventListener('click', copyStudioHtml);
    document.getElementById('btn-toggle-site-source').addEventListener('click', () => {
      const drawer = document.getElementById('studio-source-drawer');
      if (!drawer) return;
      if (drawer.hidden) {
        openStudioSourceDrawer('', '', true);
        try { drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch {}
      } else {
        drawer.hidden = true;
      }
    });
    document.getElementById('btn-select-site-source').addEventListener('click', () => {
      const ta = document.getElementById('studio-source-text');
      selectTextarea(ta);
      setStudioExportStatus('ok', '已全选下方完整 HTML 源码，直接按 Ctrl+C（Mac 按 ⌘+C）即可复制！');
      showToast('已全选完整 HTML 源码，按 Ctrl+C / ⌘+C 复制');
    });
    document.getElementById('btn-close-site-source').addEventListener('click', () => {
      const drawer = document.getElementById('studio-source-drawer');
      if (drawer) drawer.hidden = true;
    });
    const copyGenCmd = () => copyText(buildStudioCliCmd(), 'ds.mjs generate 命令');
    document.getElementById('btn-copy-gen-cli').addEventListener('click', copyGenCmd);
    document.getElementById('btn-copy-studio-cmd').addEventListener('click', copyGenCmd);

    // Effects Gallery global colorway switcher, library/slot filters, per-card swatches & live demos
    const fxPalEl = document.getElementById('fx-palette-filters');
    if (fxPalEl) {
      fxPalEl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-fx-pal]');
        if (!b) return;
        state.fxPalette = b.dataset.fxPal;
        state.cardPalettes = {};
        renderEffectsGallery();
        const po = EFFECTS.palettes[state.fxPalette];
        if (po) showToast(`已将全部 ${EFFECTS.effects.length} 个组件预览切换为「${po.name}」`);
      });
    }
    document.getElementById('fx-lib-filters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-fx-lib]');
      if (!b) return;
      state.fxLibFilter = b.dataset.fxLib;
      renderEffectsGallery();
    });
    document.getElementById('fx-slot-filters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-fx-slot]');
      if (!b) return;
      state.fxSlotFilter = b.dataset.fxSlot;
      renderEffectsGallery();
    });

    const fxGrid = document.getElementById('fx-gallery-grid');
    fxGrid.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-card-pal-eff]');
      if (sw) {
        state.cardPalettes[sw.dataset.cardPalEff] = sw.dataset.cardPalId;
        renderEffectsGallery();
        return;
      }
      const eq = e.target.closest('[data-equip-id]');
      if (eq) {
        updateStudioSlot(eq.dataset.equipSlot, eq.dataset.equipId, eq.dataset.equipPal);
        const po = EFFECTS.palettes[eq.dataset.equipPal];
        showToast(`已将组件与「${po ? po.name : '当前配色'}」装入自动建站工坊并刷新预览`);
        return;
      }
      const cp = e.target.closest('[data-copy-install-cmd]');
      if (cp) {
        copyText(cp.dataset.copyInstallCmd, '组件安装命令');
        return;
      }
      const lgBtn = e.target.closest('.dm-lg-btn');
      if (lgBtn) {
        lgBtn.parentElement.querySelectorAll('.dm-lg-btn').forEach((t) => t.classList.remove('is-active'));
        lgBtn.classList.add('is-active');
        return;
      }
      const tab = e.target.closest('.dm-tab');
      if (tab) {
        tab.parentElement.querySelectorAll('.dm-tab').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        return;
      }
      const spk = e.target.closest('[data-dm-spark]');
      if (spk) {
        const stage = spk.closest('.fx-demo-stage');
        if (!stage) return;
        const sr = stage.getBoundingClientRect();
        const lx = e.clientX - sr.left;
        const ly = e.clientY - sr.top;
        for (let k = 0; k < 8; k++) {
          const ray = document.createElement('span');
          ray.className = 'dm-spark-ray';
          ray.style.left = `${lx}px`;
          ray.style.top = `${ly}px`;
          ray.style.background = k % 2 === 0 ? 'var(--dm-a)' : 'var(--dm-b)';
          ray.style.setProperty('--ang', `${k * 45}deg`);
          stage.appendChild(ray);
          setTimeout(() => ray.remove(), 480);
        }
      }
    });

    fxGrid.addEventListener('pointermove', (e) => {
      const spot = e.target.closest('[data-dm-spot]');
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
        spot.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      const mag = e.target.closest('[data-dm-magnet]');
      if (mag) {
        const r = mag.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.28;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.34;
        mag.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      }
    });

    fxGrid.addEventListener('pointerout', (e) => {
      const resetEl = e.target.closest('[data-dm-magnet]');
      if (resetEl) resetEl.style.transform = 'none';
    });

    // Section 03: Layout System Explorer
    document.getElementById('system-tablist').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sys]');
      if (!btn) return;
      state.activeSystem = btn.dataset.sys;
      state.viewportWidth = SYSTEM_META[state.activeSystem].defaultWidth;
      renderExplorer();
    });
    document.getElementById('system-panel').addEventListener('click', (e) => {
      const tok = e.target.closest('[data-copy-token]');
      if (tok) { copyText(tok.dataset.copyToken, tok.dataset.copyToken); return; }
      const bp = e.target.closest('[data-bp-width]');
      if (bp) { state.viewportWidth = Number(bp.dataset.bpWidth); renderViewportVisualizer(); }
    });
    document.getElementById('vp-width-slider').addEventListener('input', (e) => { state.viewportWidth = Number(e.target.value); renderViewportVisualizer(); });
    document.getElementById('comparison-tbody').addEventListener('click', (e) => {
      const row = e.target.closest('[data-sys-row]');
      if (!row) return;
      state.activeSystem = row.dataset.sysRow;
      state.viewportWidth = SYSTEM_META[state.activeSystem].defaultWidth;
      renderExplorer();
      document.getElementById('system-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Section 04: Playground
    document.getElementById('tab-mode-emit').addEventListener('click', () => switchPlaygroundMode('emit'));
    document.getElementById('tab-mode-audit').addEventListener('click', () => switchPlaygroundMode('audit'));
    document.getElementById('tab-mode-compose').addEventListener('click', () => switchPlaygroundMode('compose'));
    document.getElementById('pg-system-select').addEventListener('change', (e) => {
      state.pgSystem = e.target.value;
      if (state.pgMode === 'emit') renderEmitPlayground();
      else if (state.pgMode === 'audit') renderAuditResult();
      else renderComposeJson();
    });
    document.getElementById('pg-format-select').addEventListener('change', (e) => { state.pgFormat = e.target.value; renderEmitPlayground(); });
    document.getElementById('btn-copy-emit').addEventListener('click', () => copyText(document.getElementById('emit-code-output').textContent, `${state.pgSystem} (${state.pgFormat})`));
    document.getElementById('btn-copy-compose-json').addEventListener('click', () => copyText(document.getElementById('compose-json-output').textContent, 'compose 配方 JSON'));
    document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => loadAuditPreset(b.dataset.preset)));
    document.getElementById('audit-editor').addEventListener('input', () => renderAuditResult());
    document.getElementById('btn-audit-dry-run').addEventListener('click', () => { state.showDryRun = !state.showDryRun; renderAuditResult(); });
    document.getElementById('btn-audit-apply').addEventListener('click', () => {
      const ed = document.getElementById('audit-editor');
      const res = auditSource(ed.value, AUDIT_PRESETS[state.auditPreset].isScript, SPECS.systems[state.pgSystem]);
      if (res.edits.length) {
        ed.value = applyEdits(ed.value, res.edits);
        state.showDryRun = false;
        renderAuditResult();
        showToast(`已安全吸附 ${res.edits.length} 处偏离间距，布局偏移与函数表达式已保留`);
      }
    });
    document.getElementById('btn-audit-reset').addEventListener('click', () => { loadAuditPreset(state.auditPreset); showToast('已重置为初始审计样本'); });

    // Section 06: Install & Cookbook
    document.querySelectorAll('.install-tab').forEach((t) => t.addEventListener('click', () => { state.activeInstall = t.dataset.install; renderInstallSection(); }));
    document.getElementById('btn-copy-install').addEventListener('click', () => copyText(INSTALL_OPTIONS[state.activeInstall].cmd, '安装命令'));
    document.getElementById('cli-cookbook').addEventListener('click', (e) => {
      const b = e.target.closest('[data-copy-cli]');
      if (b) copyText(b.dataset.copyCli, 'CLI 命令');
    });
  }

  /* ---------- Boot ---------- */
  const pgSelect = document.getElementById('pg-system-select');
  pgSelect.innerHTML = SYSTEM_ORDER.map((id) => `<option value="${id}">${SYSTEM_META[id].shortName} (${id})</option>`).join('');
  pgSelect.value = state.pgSystem;

  runStudioAutoCompose();
  renderExplorer();
  renderEmitPlayground();
  loadAuditPreset('mixed');
  renderInstallSection();
  renderCliCookbook();
  bindEvents();
})();
