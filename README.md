# design-system-layouts-skill

将 6 家主流设计系统的官方布局、间距、栅格与响应式断点规范沉淀为 **单一真相源（`specs.json`）+ 零依赖确定性引擎（`scripts/ds.mjs`）**，可直接作为 Antigravity / Agent Skills 技能安装使用。

## 覆盖的 6 大设计系统

| ID | 设计系统 | 基准与刻度 | 栅格 / 断点核心 | 官方规范 |
| :--- | :--- | :--- | :--- | :--- |
| `hig` | **Apple HIG** | `8pt/4pt`（`4–48pt`） | Compact `<672` / Regular `672+` / Wide `1024+`；安全区 + 可读宽度 `680px` + `44pt/60pt` 热区 | https://developer.apple.com/design/human-interface-guidelines/ |
| `m3` | **Google Material Design 3** | `8dp/4dp`（`4–64dp`） | 5 档 Window Size Classes（`600/840/1200/1600dp`）+ List-Detail / Supporting Pane / Feed + `48dp` 热区 | https://m3.material.io/foundations/layout |
| `fluent` | **Microsoft Fluent 2** | `4px` 含光学微调（`2/6/10px`） | 12 栏栅格（`320/480/640/1024/1366/1920px`）+ 水平/垂直独立间距 Token | https://fluent2.microsoft.design/layout |
| `carbon` | **IBM Carbon** | `8px` 封闭 13 档（`2–160px`） | 2x Grid（`4/8/16` 列，`320/672/1056/1312/1584px`）+ Wide `32` / Narrow `16` / Condensed `1` Gutter | https://carbondesignsystem.com/building-blocks/spacing/ |
| `atlassian` | **Atlassian Design System** | `8px` 百分比命名（`space.0`–`1000` + 负值） | 6 档断点（`0/480/768/1024/1440/1768px`）+ `Stack`/`Inline`/`Box` 父控间距 | https://atlassian.design/foundations/spacing/ |
| `antd` | **Ant Design** | `8px`（`sizeUnit: 4`，`4–32px`） | 24 栏栅格（`576/768/992/1200/1600px`）+ Gutter `16+8n` + 顶栏 `48+8n` / 侧栏 `200+8n` | https://ant.design/docs/spec/layout |

## 架构亮点（为什么不是纯 Markdown 文档）

- **单次读取完备**：精简 `SKILL.md`（2.7 KB，34 行，222 字符 Frontmatter）直接内联 6 家决策微表，无需多轮读取大段参考文档。
- **单一真相源（Single Source of Truth）**：6 家规范数值全部集中在 `specs.json`，Token 生成、样式审计与文档漂移检测共享同一份数据。
- **零外部依赖，毫秒级确定性执行**：`scripts/ds.mjs` 仅依赖内置 Node.js（>= 18）：
  - **Token 直接生成（`emit`）**：支持 `css` / `tailwind`（v4 `@theme`）/ `scss` / `ts` / `json`，0 手抄错误、0 LLM 输出 token 浪费。
  - **多语法静态审计（`audit`）**：支持 `.css` / `.scss` / `.less` / `.html` / `.tsx` / `.jsx`，自动跳过注释与 `calc()`/`var()`/`env()`，并对超出刻度的布局偏移（如 `540px`）提供有界保护，不误伤版面；实测扫描 3,835 行 / 64.4 KB CSS 仅需 **~8 ms**。
  - **安全批量吸附（`--fix`）**：默认 `--dry-run` 预览 diff，显式传 `--apply` 才写入。
  - **真实视口盒模型检测（`check-dom`）**：复用项目已有 `playwright-core` + 本机 Edge/Chrome（零额外下载），按官方断点检查真实 `overflow-x`、计算后的交互热区尺寸和超长文本行宽。
  - **按需项目级 Hook（`init-hook`）**：可选为单个前端工作区生成 `.agents/hooks.json`，不污染全局环境。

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
# 1. 查看 6 家规范速查
node scripts/ds.mjs spec all
node scripts/ds.mjs spec carbon

# 2. 生成设计令牌（支持 css | tailwind | scss | ts | json）
node scripts/ds.mjs emit fluent --format css --out src/tokens.css
node scripts/ds.mjs emit carbon --format tailwind --out src/theme.css
node scripts/ds.mjs emit atlassian --format ts --out src/tokens.ts

# 3. 审计项目样式（违规返回 exit code 1）
node scripts/ds.mjs audit fluent src/styles.css
node scripts/ds.mjs audit carbon src/ --max-issues 20

# 4. 安全吸附偏离栅格的间距（先预览，确认后再 --apply）
node scripts/ds.mjs audit fluent src/styles.css --fix
node scripts/ds.mjs audit fluent src/styles.css --fix --apply

# 5. 可选：按官方断点检查真实渲染 DOM（复用本地 playwright-core）
node scripts/ds.mjs check-dom index.html hig --breakpoints compact,wide

# 6. 可选：为当前工作区初始化 PostToolUse 自动审计 Hook
node scripts/ds.mjs init-hook carbon --dir .

# 7. 运行内置自检与零漂移测试
node scripts/ds.mjs self-test
```

## License

MIT
