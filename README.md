<div align="center">

# 朱嘉硕的个人空间 · ZIUO OS 11

**以 Windows 11 桌面为灵感的黑白灰个人作品集 —— 纯前端、零运行时依赖、单文件离线可运行。**

[在线体验](https://ziuo225.github.io/) · [源码仓库](https://github.com/ziuo225/ziuo225.github.io) · [问题反馈](https://github.com/ziuo225/ziuo225.github.io/issues) · [联系作者](mailto:2822563319@qq.com)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-222222?style=flat-square&logo=githubpages&logoColor=white)

<p>
  <a href="https://ziuo225.github.io/">
    <img src="assets/og-cover.png" alt="ZIUO OS 11 —— 朱嘉硕的个人空间" width="100%">
  </a>
</p>

</div>

---

## 项目简介

**朱嘉硕的个人空间 · ZIUO OS 11** 是一个以 Windows 11 桌面为交互原型的个人作品集网站：把锁屏、桌面、窗口管理、任务栏、开始菜单、系统应用与作品集装进一个可在浏览器中直接运行的个人空间。它既是作者的在线简历与作品展示页，也是一个用来验证前端交互、动效与产品细节的实验场。

项目使用原生 **HTML + CSS + JavaScript** 编写，没有运行时框架、没有后端服务、没有第三方字体或 CDN 依赖。构建脚本会把全部样式与脚本内联进单个 HTML 文件，离线双击即可打开；站内 7 件可体验作品（游戏、IDE、学习工具、专注工具、画布、代码片段库与天气应用）全部可以在访客模式下直接打开并体验。

- **在线地址**：<https://ziuo225.github.io/>
- **源码仓库**：<https://github.com/ziuo225/ziuo225.github.io>
- **联系邮箱**：<2822563319@qq.com>
- **当前版本**：v2.1.0（2026.12.27）

## 快速体验

打开 <https://ziuo225.github.io/>，或在本地双击项目根目录的 `index.html`（或 `朱嘉硕的个人空间.html`，两者内容一致）。

| 入口 | 使用方式 |
| --- | --- |
| **访客体验** | 锁屏页点击「访客体验」，直接进入展示桌面；开放「关于我 / 作品集 / 能力图谱 / 联系我」与 7 件作品的实时体验，个人数据类应用自动隐藏。 |
| **完整桌面** | 锁屏页点击「账号登录」，输入演示密码 `zjs2026`（源码明文，仅用于还原锁屏体验，**不构成访问控制或安全边界**）。 |
| **本地运行** | 建议使用本地静态服务器（如 `python -m http.server 8080`）访问 `http://localhost:8080/`；直接通过 `file://` 打开也可用，但浏览器 GPS 定位在 `file://` 下可能被限制，会自动降级为 IP 网络定位。 |

## 精选预览

| 霓虹崩解 NEON FRACTURE | MONO Web IDE |
| :---: | :---: |
| ![霓虹崩解游戏界面](assets/works/neon.webp) | ![MONO Web IDE 工作台界面](assets/works/monoide.webp) |
| 单文件 Breakout Roguelike · 4 模式 / 7 防区 / 68 遗物 | 浏览器端单文件 IDE · 实时预览 / DawnUI 组件目录 |

## 功能特性

| 模块 | 说明 |
| --- | --- |
| **桌面与窗口管理** | 双击图标开窗，支持窗口拖拽、边缘吸附、2×4 贴靠布局、贴靠交界线双窗口联动缩放、最大化 / 最小化、任务视图、窗口记忆、多桌面文件夹与回收站。 |
| **7 件实时作品** | 霓虹崩解、MONO Web IDE、Lumen、Flow、Orbit、Pulse、Morrow 均可在站内直接打开体验；详情页提供设计亮点、案例复盘与源码片段。 |
| **系统应用与工具** | 作品集、浏览器、文件资源管理器、记事本、画图、日历、计算器、任务管理器、终端、设置等 20 个可打开应用，支持桌面组件、通知中心、快速设置与全局搜索（`Ctrl K`）。 |
| **主题与界面** | 晨雾白 / 午夜墨色双主题、多种壁纸与动态氛围壁纸、毛玻璃材质、实时天气桌面小组件；桌面图标支持磁吸网格、框选与自由摆放。 |
| **数据与备份** | 设置、笔记、任务、灵感、待办等保存在浏览器 `localStorage` 与 `IndexedDB`；支持 JSON 全站备份导出 / 导入校验、自动快照回滚、按应用清理，超过 14 天未备份会提醒。 |
| **多标签页同步** | 基于 `BroadcastChannel + storage` 事件同步偏好设置（主题、壁纸、语言、性能模式等）；数据类变更会提示其他标签页刷新。 |
| **性能与降级** | 识别低端设备 / `saveData` / `prefers-reduced-motion` 自动进入性能模式；首屏低帧率自动降级；不可见或最小化窗口暂停 rAF 与采样；长内容 `content-visibility: auto`；地区表与作品截图懒加载。 |
| **可访问性与双语** | 辅助文字字号下限 11px、对比度优化、键盘操作、跳转导航、`aria-*` 状态同步；设置中可在中文 / English 间切换核心界面文案（作品正文与长说明保留中文）。 |
| **工程化与 SEO** | 源码按 CSS / JS 模块拆分；`npm run build` 生成单文件产物；`npm run check` 静态质量闸门；`npm run smoke` 端到端冒烟；内置 JSON-LD、`<noscript>` 静态简介、`robots.txt`、`sitemap.xml`、PWA manifest 与自托管字体。 |

## 作品一览

| 作品 | 分类 | 形态 | 简介 |
| --- | --- | --- | --- |
| **霓虹崩解 NEON FRACTURE** `v14.0` | 游戏实验 | 独立单文件 | Breakout Roguelike：4 种模式、7 大防区、68 件遗物、11 枚芯片与五轮首领；v14.0「深井重构」加入无尽深井、强化点连选、每 5 层快照与试炼场，支持键盘 / 鼠标 / 触屏 / 手柄。 |
| **MONO Web IDE** `v1.0.0` | 开发工具 | 独立单文件 | 浏览器端单文件 IDE：资源管理器、多标签与分屏、HTML/CSS/JS 高亮补全、实时预览室、命令面板、历史 A/B 对比、4 套主题与工作区导入导出；内置 DawnUI 382 个组件目录与 36 张布局动效资产。 |
| **Lumen 学习仪表盘** | 产品设计 | 站内应用 | 每日任务、专注节奏、科目投入、学习目标与 8 周趋势，一屏查看学习状态。 |
| **Flow 番茄专注** | 小工具 | 站内应用 | 番茄计时、今日待办与 7 天节奏记录；含 DawnUI Snap Stack 待办磁吸排序，并与全站专注状态联动。 |
| **Orbit 灵感画布** | 设计实验 | 站内应用 | 自由白板、便签、清单、灰阶色卡、摘录与多画布草稿，用来整理零散想法。 |
| **Pulse 代码片段库** | 小工具 | 站内应用 | 代码片段收藏、标签筛选、收藏置顶与自定义片段管理，支持一键复制。 |
| **Morrow 轻天气** | 设计实验 | 站内应用 | GPS 精准定位（失败自动降级 IP 网络定位并标注来源）、Open-Meteo 实时天气 / 空气质量 / 分钟级降水、全国城市检索与 3 / 7 / 14 天气温区间带。 |

> **随附项目**：`projects/mono-web-ide/dawnui-lab.html` 为可离线打开的 **DawnUI 布局动效实验室**，包含 36 张布局动效卡、全库搜索与 RAW / OPT 对照，可从 MONO 作品窗口顶部工具栏进入。

## 技术架构

- **前端**：原生 HTML5、CSS3、JavaScript（无框架、无运行时依赖、无构建期第三方包）；字体为自托管 Manrope 拉丁子集（24 KB）。
- **单文件构建**：`scripts/build.mjs` 按文件名顺序拼接 `src/styles/`（8 个 CSS 模块）与 `src/js/`（14 个 JS 模块）并注入 `src/index.template.html`，生成约 2.4 MB 的单个 HTML；所有模块共享同一个 IIFE 作用域。产物同步写入 `dist/index.html`、根目录 `index.html` 与 `朱嘉硕的个人空间.html`，并把 `assets/`、`data/`、`projects/` 复制到 `dist/`。
- **数据层**：全部用户数据保存在浏览器本地（`localStorage` + `IndexedDB`），无后端、无账号系统、无遥测；多标签同步使用 `BroadcastChannel` 与 `storage` 事件。
- **网络请求**：仅在打开对应功能时按需请求公开第三方 API（天气、定位、GitHub 仓库信息），跨域请求使用 `credentials: 'omit'` 与 `referrerPolicy: 'no-referrer'`。
- **自动化**：零依赖静态检查（语法、资源引用、SVG symbol、JSON-LD、PWA manifest、站点配置一致性等）+ Playwright 端到端冒烟 + GitHub Actions 自动构建并部署到 GitHub Pages。

## 目录结构

```text
.
├── src/                              # 唯一源码编辑区
│   ├── index.template.html           # HTML 模板（meta / SEO / SVG symbol / 桌面 / 任务栏 / 窗口模板）
│   ├── styles/                       # 8 个 CSS 模块（按文件名顺序拼接）
│   │   ├── 00-tokens-base.css        # 设计 token / 字体 / 基础
│   │   ├── 10-shell.css              # 桌面 / 图标 / 窗口框架 / 任务栏
│   │   ├── 20-flyouts.css            # 开始菜单 / 快速设置 / 通知 / 锁屏 / 关于 / 作品集
│   │   ├── 30-apps-core.css          # 通用应用 / Flow
│   │   ├── 40-morrow.css             # Morrow 轻天气
│   │   ├── 45-lumen-orbit.css        # Lumen / Orbit
│   │   ├── 50-system-apps.css        # 系统应用 / 画图 / 日历 / Pulse / 浏览器 / 终端
│   │   └── 60-features.css           # 功能增强与可访问性样式
│   └── js/                           # 14 个 JS 模块（按文件名顺序拼接进同一个 IIFE）
│       ├── 00-core.js                # 站点数据（PROJECTS / SKILLS / TIMELINE）与公共工具
│       ├── 05-lumen.js … 08-morrow.js # Lumen / Flow / Orbit / Pulse / Morrow 应用逻辑
│       ├── 10-app-mounts.js          # 应用挂载 / 设置 / 终端 / 记事本等
│       ├── 20-window-manager.js      # 窗口管理 / 贴靠 / 交界线缩放 / 深链
│       ├── 25-flyouts.js             # 开始菜单 / 搜索 / 快捷指南
│       ├── 30-clock-lock.js          # 时钟 / 日历 / 通知中心 / 锁屏
│       ├── 35-desktop-icons.js       # 桌面图标 / 磁吸 / 框选
│       ├── 40-files-events.js        # 桌面文件 / IndexedDB / 事件委托
│       ├── 45-paint.js               # 画图（DawnUI Colour Wheel）
│       ├── 50-feature-pack.js        # 访客 / 全局搜索 / 作品演示 / 备份 / 小组件 / 多语种
│       └── 99-boot.js                # 初始化与启动编排
├── projects/                         # 可体验作品的独立运行文件（离线可用）
│   ├── neon-fracture/index.html      # 霓虹崩解 v14.0
│   └── mono-web-ide/
│       ├── mono-web-ide.html         # MONO Web IDE v1.0.0
│       └── dawnui-lab.html           # DawnUI 布局动效实验室（离线版）
├── scripts/
│   ├── build.mjs                     # 零依赖构建脚本
│   ├── check.mjs                     # 静态质量闸门
│   └── smoke.mjs                     # Playwright 端到端冒烟
├── assets/
│   ├── fonts/manrope-latin-var.woff2 # 自托管 Manrope 可变字体
│   ├── works/*.webp                  # 7 张作品截图
│   ├── og-cover.png                  # 1200×630 分享封面
│   └── icon-192.png / icon-512.png / favicon.svg
├── data/
│   ├── site.json                     # 站点配置单一事实来源
│   └── regions.json                  # 全国 34 个省级地区数据
├── dist/                             # 构建产物（GitHub Pages 部署目录）
├── .github/workflows/pages.yml       # CI：构建 → 静态检查 → 冒烟 → 部署 Pages
├── index.html                        # 构建产物：站点根入口
├── 朱嘉硕的个人空间.html              # 构建产物：本地双击入口（与 index.html 相同）
├── site.webmanifest / robots.txt / sitemap.xml
├── CHANGELOG.md                      # 更新日志
├── package.json
└── README.md
```

> 根目录 HTML 与 `dist/` 均为构建产物，**请勿直接修改**；修改 `src/` 后重新运行 `npm run build`。

## 本地开发

环境要求：**Node.js ≥ 20**（构建与静态检查零依赖）；运行浏览器需支持 ES2020、CSS Container Queries 与 `backdrop-filter`（建议使用最新版 Chrome / Edge）。

```bash
# 1. 克隆仓库
git clone https://github.com/ziuo225/ziuo225.github.io.git
cd ziuo.github.io

# 2. 构建单文件产物（写入 dist/index.html、index.html、朱嘉硕的个人空间.html）
npm run build

# 3. 校验产物一致性并运行静态质量闸门（无需安装依赖）
npm run check

# 4. 可选：运行 Playwright 端到端冒烟
npm install
npx playwright install chromium
npm run smoke

# 5. 可选：本地预览构建结果
python -m http.server 8080
```

| 命令 | 作用 |
| --- | --- |
| `npm run build` | 拼接 `src/` 模块并生成单文件 HTML，同时复制静态资源到 `dist/`。 |
| `npm run check` | 校验构建产物与源码一致、内联脚本语法、JSON 数据块、CSS 变量与花括号、本地资源引用、SVG symbol、站点配置、PWA manifest、JSON-LD 等。 |
| `npm run smoke` | 使用 Playwright 覆盖「锁屏 → 访客 → 作品集 7 件作品逐一打开与 iframe 载入 → 登录 → 桌面新项目入口」核心路径。 |
| `npm test` | 等同于 `npm run check`。 |

### 修改或新增作品

1. 作品基础信息（标题、简介、标签、亮点、案例复盘、截图与实时应用 ID）集中在 `src/js/00-core.js` 的 `PROJECTS`；作品总数由 `PROJECTS.length` 动态计算。
2. 作品截图放在 `assets/works/<id>.webp`，并在 `PROJECTS` 对应对象的 `caseStudy.shot` 中引用。
3. 新增站内应用时，在 `src/js/00-core.js` 的 `APPS` 注册，在 `src/index.template.html` 补齐桌面图标、任务栏按钮与 SVG symbol，并在 `src/js/10-app-mounts.js`、`src/js/20-window-manager.js`、`src/js/25-flyouts.js` 补充显示名与图标映射；若需对访客开放，同时更新 `src/js/50-feature-pack.js` 的 `GUEST_APP_IDS`。
4. 新增独立单文件作品时，把运行文件放入 `projects/<name>/`，在 `APPS.<id>` 配置 `url`、`frameTitle`、`frameHint`（可选 `extraLinks`、`size`）；`mountWebProject` 会以统一 iframe 窗口承载，构建脚本会把 `projects/` 整体复制到 `dist/`。
5. 修改后执行 `npm run build && npm run check`，条件允许时再运行 `npm run smoke`。

## 部署到 GitHub Pages

仓库已内置工作流 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)：

1. 将代码推送到 `https://github.com/ziuo225/ziuo225.github.io` 的 `main` 或 `master` 分支（也支持手动触发 `workflow_dispatch`）。
2. 打开仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 推送后工作流自动执行：`npm run build` → `npm run check` → 安装 Playwright 与 Chromium → `npm run smoke` → 上传 `dist/` → 部署到 <https://ziuo225.github.io/>。

若不使用 Actions，也可以在 Pages 中选择 **Deploy from a branch** 并发布根目录：根目录 `index.html` 已是可运行的构建产物，但其内容需与 `assets/`、`data/`、`projects/` 一起提交。推荐使用 Actions，以获得构建一致性与自动化检查保障。

若绑定自定义域名，需要同步修改 `data/site.json` 中的 `url`、`sitemap.xml`、`robots.txt` 以及 `src/index.template.html` 中的 canonical / Open Graph / JSON-LD 链接，然后重新构建。

## 数据、隐私与外部服务

- **无后端、无遥测**：本站为纯静态前端，没有服务器端存储、统计脚本或广告；除下方列出的外部 API 外，不会向第三方发送请求。
- **本地数据**：设置、笔记、画板、番茄记录、代码片段、备份快照、桌面文件等全部保存在当前浏览器的 `localStorage` 与 `IndexedDB` 中，不会离开设备（除非主动导出备份）。清理浏览器数据或更换设备后不会同步，请定期在 **设置 → 数据** 中导出备份。
- **联系表单**：表单内容只在本机生成信件草稿并复制到剪贴板 / 下载 `.eml` / 写入记事本，不经过任何服务器。
- **演示锁屏**：密码 `zjs2026` 明文写在源码中，仅用于还原 Windows 11 锁屏仪式感与区分访客入口，**不是安全边界**；访客模式只通过界面隐藏个人应用，仍与作者共用同一份浏览器本地存储，请勿在桌面应用中存放敏感信息。
- **外部服务清单**：

| 服务 | 域名 | 触发场景 | 说明 |
| --- | --- | --- | --- |
| Open-Meteo 天气 | `api.open-meteo.com` | 打开 Morrow、桌面天气小组件 | 按当前坐标或所选城市获取实时天气与预报 |
| Open-Meteo 空气质量 | `air-quality-api.open-meteo.com` | 打开 Morrow | 独立加载，不阻塞主天气请求 |
| IP 网络定位（主） | `ipapi.is` | 未授权 GPS 或定位失败时的降级方案 | 结果缓存 24 小时 |
| IP 网络定位（备） | `ipwho.is` | 主服务失败时 | 结果缓存 24 小时 |
| 逆地理编码 | `api.bigdatacloud.net` | GPS 精确定位后 | 仅上传当前坐标用于反查地名 |
| GitHub API | `api.github.com` | 设置 → 关于本机 → 检查 GitHub 更新 | 未鉴权调用受限，失败时降级为静态信息 |

- **浏览器内嵌限制**：站内浏览器对设置了 `X-Frame-Options` 或 `CSP frame-ancestors` 的站点（如百度）无法内嵌，会显示清晰的拦截提示并提供「新标签页打开」；这是浏览器安全策略，并非站点缺陷。
- **字体**：已移除第三方字体 CSS，仅保留自托管的 Manrope 拉丁子集；页面 `<head>` 中只保留 `dns-prefetch` 预解析提示，不会在未使用对应功能时建立连接。

## 已知限制

- **纯前端本地优先**：没有账号系统与云端同步，数据仅保存在当前浏览器；演示锁屏与访客模式不是安全隔离机制。
- **多语言范围**：中 / 英切换覆盖锁屏、访客栏、桌面入口、关于、作品集、联系、设置等核心界面；作品正文、案例复盘与部分长说明保留中文。
- **独立作品依赖相对路径**：霓虹崩解、MONO Web IDE 与 DawnUI 实验室位于 `projects/`，通过相对路径由 iframe 加载；移动 HTML 时需同时保留 `assets/`、`data/`、`projects/` 目录结构。
- **DawnUI 实时组件网关**：MONO Web IDE 的编辑、预览、主题与离线 DawnUI 实验室开箱即用；「实时拉取 DawnUI 组件」依赖原项目在本机 `127.0.0.1:8787` 启动的网关，纯静态站点不包含该服务，界面会如实显示离线状态。
- **样式历史包袱**：历史样式中仍保留一定数量的 `!important` 与直接 `z-index` 声明；已建立 `--z-*` 层级 token 与 `--glass-*` / `--text-*` 语义色 token，新增样式优先使用 token，全面重构留待后续渐进推进。
- **移动端定位**：`file://` 协议或未授权定位时浏览器可能拒绝 GPS，Morrow 会自动降级为 IP 网络定位并标注来源；如网络屏蔽 Open-Meteo，会显示明确的离线提示与重试入口。

## 第三方组件与许可

> **请在使用或分发前阅读本节。** 本项目包含受非商业许可约束的第三方组件。

- **DawnUI**：桌面动效与部分交互组件改编自 DawnUI 开源项目，许可为 **PolyForm-Noncommercial-1.0.0（仅限非商业用途）**。本站保留了 `<head>` 中的许可声明；MONO Web IDE 内置的 DawnUI 组件目录与布局动效资产同样适用该许可。已接入或借鉴的组件包括 Forecast Band（Morrow 气温区间带）、Colour Wheel（画图色相环）、Snap Stack（Flow 待办磁吸排序），以及 Morph Pill、Toast Stack、Badge、Elastic Switch、Icon Magnetic 等动效思路。
- **商业使用**：如果需要在项目中接广告、售卖模板或进行其他商业化，请先移除 / 替换相关 DawnUI 组件，或向 DawnUI 原作者取得商业授权。
- **霓虹崩解**：自包含 Canvas 游戏，画面、BGM 与音效均由代码现场生成（Canvas + Web Audio），不依赖第三方美术或音频素材。
- **字体**：Manrope，SIL Open Font License 1.1，自托管拉丁子集（`assets/fonts/manrope-latin-var.woff2`）。
- **自有内容**：除上述第三方组件与字体外，本站的界面设计、文案、站点源码与原创作品版权归朱嘉硕所有；仓库当前未附带单独的开源许可证文件，如需转载或复用请先联系作者。

## 常见问题

<details>
<summary><b>为什么打开天气后定位不到？</b></summary>

浏览器在 `file://` 协议或未授权定位时可能拒绝 GPS。请在快速设置中打开「定位」开关，首次会请求浏览器授权；拒绝或失败后会自动降级为 IP 网络定位；若网络无法访问 Open-Meteo，会显示离线提示与重试按钮。
</details>

<details>
<summary><b>为什么访客模式看不到设置、记事本等应用？</b></summary>

访客展示模式只开放「关于我 / 作品集 / 能力图谱 / 联系我」与 7 件可体验作品，个人数据类应用（记事本、画图、设置、终端、资源管理器等）会隐藏。点击访客栏的「账号登录」并输入演示密码即可返回完整桌面。
</details>

<details>
<summary><b>修改了根目录 HTML 为什么不生效？</b></summary>

根目录 `index.html`、`朱嘉硕的个人空间.html` 与 `dist/` 都是构建产物。请修改 `src/` 下的模板、样式或脚本，再执行 `npm run build` 重新生成。
</details>

<details>
<summary><b>换设备或清理浏览器缓存后数据还在吗？</b></summary>

不在。所有数据都保存在当前浏览器本地，不会自动同步。请在 **设置 → 数据 → 导出备份** 中保存 JSON 备份，并在新设备上导入恢复。
</details>

## 更新记录

版本变更、接入记录与历史验证摘要见 [CHANGELOG.md](CHANGELOG.md)。

---

<div align="center">
<sub>© 2026 朱嘉硕 · ziuo225 · 以原生 HTML / CSS / JavaScript 构建</sub>
</div>