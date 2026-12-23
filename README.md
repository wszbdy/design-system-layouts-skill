# design-system-layouts-skill (v5.0)

将 **6 家主流设计系统**（layout/spacing/grid/breakpoints）、**Apple × Google 极简美学规范（`apple/DESIGN.md` × `gemini-frontend-design`）**、**20 个精选动效与液态玻璃组件**（含零依赖 **Apple Liquid Glass 滑动切换器**）、**7 套多配色方案** 与 **6 套中英文字体搭配** 沉淀为 **单一真相源（`specs.json` + `effects.json`）+ 零依赖确定性引擎（`scripts/ds.mjs` + `scripts/composer.mjs`）**，支持**极简旗舰发布页与多配色动效舞台双模式全自动建站**，导出即通过零违规设计系统审计，可直接作为 Antigravity / Codex / Muse / Agent Skills 安装使用。

## 1. 覆盖的 6 大设计系统（`specs.json`）

| ID | 设计系统 | 基准与刻度 | 栅格 / 断点核心 | 官方规范 |
| :--- | :--- | :--- | :--- | :--- |
| `hig` | **Apple HIG** | `8pt/4pt`（`4–48pt`） | Compact `<672` / Regular `672+` / Wide `1024+`；安全区 + 可读宽度 `680px` + `44pt/60pt` 热区 | https://developer.apple.com/design/human-interface-guidelines/ |
| `m3` | **Google Material Design 3** | `8dp/4dp`（`4–64dp`） | 5 档 Window Size Classes（`600/840/1200/1600dp`）+ List-Detail / Supporting Pane / Feed + `48dp` 热区 | https://m3.material.io/foundations/layout |
| `fluent` | **Microsoft Fluent 2** | `4px` 含光学微调（`2/6/10px`） | 12 栏栅格（`320/480/640/1024/1366/1920px`）+ 水平/垂直独立间距 Token | https://fluent2.microsoft.design/layout |
| `carbon` | **IBM Carbon** | `8px` 封闭 13 档（`2–160px`） | 2x Grid（`4/8/16` 列，`320/672/1056/1312/1584px`）+ Wide `32` / Narrow `16` / Condensed `1` Gutter | https://carbondesignsystem.com/building-blocks/spacing/ |
| `atlassian` | **Atlassian Design System** | `8px` 百分比命名（`space.0`–`1000` + 负值） | 6 档断点（`0/480/768/1024/1440/1768px`）+ `Stack`/`Inline`/`Box` 父控间距 | https://atlassian.design/foundations/spacing/ |
| `antd` | **Ant Design** | `8px`（`sizeUnit: 4`，`4–32px`） | 24 栏栅格（`576/768/992/1200/1600px`）+ Gutter `16+8n` + 顶栏 `48+8n` / 侧栏 `200+8n` | https://ant.design/docs/spec/layout |

## 2. 双架构风格：Apple × Google 极简模式 + 动效舞台模式（v5.0 新增）

| Style ID | 风格模式 | 核心特性 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `apple-minimal` | **苹果 × 谷歌极简叙事** | 融合 `apple/DESIGN.md` 与 `gemini-frontend-design` 减法法则（详见 [references/apple-google-minimal.md](./references/apple-google-minimal.md)）：纯黑 `#000000` / 纯白 `#ffffff` / 浅灰 `#f5f5f7` 满屏章节自然分隔、零 `01/02` 编号前缀、零嵌套描边卡片与顶栏杂讯，全部切换按钮内置 **Apple Liquid Glass 滑动折射玻璃滑块** 与滚动自适应 52px 磨砂顶栏。 | 旗舰产品发布页、AI 模型官网、极简品牌站（默认用于 `product-launch` 与 `--mood subtle`） |
| `studio-showcase` | **多配色动效交互舞台** | 完整呈现极光 / 丝绸 / 液态铬背景、玻璃 / 聚光卡片、粘滞导航 / Dock 与内置 7 配色 × 6 字体实时切换舞台。 | 创意作品集、动效演示站、交互设计工坊 |

## 3. 精选 4 大组件库（20 核心组件）× 7 套配色 × 6 套中英文字体（`effects.json`）

| Library ID | 组件库 | 收录的精选组件（共 20 个） | 官网 / 实现 |
| :--- | :--- | :--- | :--- |
| `apple-liquid-glass` | **Apple Liquid Glass (2)** | **Liquid Glass Switch**（弹簧滑动液态玻璃切换器，支持深浅自适应、指针追光与移动端 2×2 二维滑移）、**Liquid Glass Pill**（液态折射主按钮） | 零依赖内置原语（`ds.mjs` 直接生成） |
| `react-bits` | **React Bits (12)** | Aurora、Silk、Liquid Chrome、Split Text、Blur Text、Shiny Text、Glass Surface、Spotlight Card、Gooey Nav、Dock、Magnet、Click Spark | https://reactbits.dev/ |
| `aceternity` | **Aceternity UI (4)** | Aurora Background、Liquid Glass、Card Spotlight、Moving Border | https://ui.aceternity.com/components |
| `motion-primitives` | **Motion Primitives (2)** | Dock、Spotlight | https://motion-primitives.com/docs |

**7 套同类型配色方案（`--palette`，深浅双主题联动）**：
- `apple-keynote`（苹果极简蓝 × 纯黑白灰，`#0071E3` / `#2997FF` / `#1D1D1F`）
- `cyan-amber`（极光青 × 琥珀金） · `emerald-teal`（翡翠绿 × 冰川青） · `cobalt-ice`（钴蓝 × 冰银铬）
- `coral-gold`（珊瑚橘 × 落日金） · `obsidian-chrome`（曜石液银 × 铂金光） · `rose-indigo`（霓虹玫红 × 湛蓝极光）

**6 套中英文字体搭配（`--font`，支持 `--no-webfonts` 纯离线降级）**：
- `apple-neo`（SF Pro × PingFang SC + SF Mono） · `tech-grotesk`（Space Grotesk × Noto Sans SC + JetBrains Mono）
- `editorial-serif`（Instrument Serif × Noto Serif SC + IBM Plex Mono） · `ibm-precision`（IBM Plex Sans × IBM Plex Mono）
- `fluent-humanist`（Segoe UI / Outfit × Source Han Sans + Fira Code） · `cyber-mono`（JetBrains Mono × IBM Plex Sans）

## 快速安装

### Antigravity 全局 Skill（所有项目生效）
```bash
git clone https://github.com/wszbdy/design-system-layouts-skill.git ~/.gemini/config/skills/design-system-layouts
```

Windows PowerShell：
```powershell
git clone https://github.com/wszbdy/design-system-layouts-skill.git "$env:USERPROFILE\.gemini\config\skills\design-system-layouts"
```

### 仅当前工作区生效
```bash
git clone https://github.com/wszbdy/design-system-layouts-skill.git .agents/skills/design-system-layouts
```

## CLI 用法

```bash
# 1. 查看 6 家布局规范 / 20 个精选组件 / 2 种架构风格 / 7 套配色 / 6 套字体
node scripts/ds.mjs spec all
node scripts/ds.mjs effects all
node scripts/ds.mjs effects styles
node scripts/ds.mjs effects palettes
node scripts/ds.mjs effects fonts

# 2. 一键生成 Apple × Google 极简风 + Apple Liquid Glass 滑动切换器旗舰官网（零违规审计）
node scripts/ds.mjs generate product-launch --style apple-minimal --system hig --palette apple-keynote --font apple-neo --brand "Gemini 4 Neon" --out dist/neon.html --audit

# 3. 按场景、风格、配色与字体智能自动搭配 5 槽位组件
node scripts/ds.mjs compose ai-product --style studio-showcase --system hig --palette cyan-amber --font tech-grotesk
node scripts/ds.mjs compose product-launch --style apple-minimal --format json

# 4. 生成多配色动效舞台版完整网站（加 --no-webfonts 生成纯离线版）
node scripts/ds.mjs generate editorial --style studio-showcase --palette obsidian-chrome --font editorial-serif --brand "Atelier" --out dist/editorial.html --audit

# 5. 生成设计令牌（css | tailwind | scss | ts | json）与静态规范审计
node scripts/ds.mjs emit hig --format css --out src/tokens.css
node scripts/ds.mjs audit hig dist/neon.html
node scripts/ds.mjs audit fluent src/styles.css --fix --apply

# 6. 运行 v5.0 全量自检（6 系统 × 双模式 12 份整站零违规审计 + 内联 JS 校验 + SKILL.md 零漂移守卫）
node scripts/ds.mjs self-test
```

## License

MIT
