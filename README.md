# 朱嘉硕的个人空间 · ZJS OS 11

> 以 Windows 11 桌面为灵感的黑白灰个人作品集：锁屏、窗口管理、任务栏、7 件可直接体验的实时作品，以及一套完整的本地数据与备份机制。**构建产物把全部 CSS/JS 内联进单个 HTML，离线双击即可运行；图片、自托管字体与 `projects/` 下的可体验作品位于同级目录，拷贝或部署时请整体带上。**

- 在线地址：https://ziuo225.github.io/ziuo.github.io/
- 源码仓库：https://github.com/ziuo225/ziuo.github.io
- 联系邮箱：2822563319@qq.com
- 本地直接打开：在 `D:\dbapp`（或完整站点文件夹）中双击 `朱嘉硕的个人空间.html` 或根目录 `index.html`（两者内容完全一致，请勿单独移动 HTML 而丢下 `assets/`）

---

## 1. 功能地图

| 模块 | 说明 |
| --- | --- |
| 锁屏 / 访客模式 | 本机演示锁屏（演示密码 `zjs2026`，公开写在源码里，**不是安全边界**）；访客模式开放「关于我 / 作品集 / 能力图谱 / 联系我」+ 7 件作品直接体验，个人数据类应用（记事本、画图、设置、终端、资源管理器等）隐藏。 |
| 桌面与窗口管理 | 双击图标开窗、拖动 / 吸附贴靠（2×4 布局）、贴靠交界线双窗口联动缩放、最大化 / 最小化动画、任务视图、多桌面文件夹、回收站、窗口记忆。 |
| 7 件实时作品 | **霓虹崩解 NEON FRACTURE**、**MONO Web IDE**、**Lumen** 学习仪表盘、**Flow** 番茄专注、**Orbit** 灵感画布、**Pulse** 代码片段库、**Morrow** 轻天气。全部可在访客模式下打开并体验。 |
| 霓虹崩解 | 单文件 Breakout Roguelike：4 种模式、7 大防区、68 件遗物、11 枚芯片与五轮首领；v14.0「深井重构」加入无尽深井、强化点连选、每 5 层快照与试炼场，支持键盘 / 鼠标 / 触屏 / 手柄，离线即开。 |
| MONO Web IDE | 单文件浏览器端 IDE：多文件编辑、实时预览室、命令面板、历史 A/B 对比、4 套主题与 DawnUI 382 组件目录；随站附带可离线打开的 DawnUI 布局动效实验室（36 张布局卡）。实时拉取 DawnUI 组件需在本机启动原项目网关。 |
| Morrow 轻天气 | 浏览器 GPS 精准定位（拒绝或不可用时自动降级 IP 网络定位并标注来源）、Open-Meteo 实时天气 / 空气质量 / 分钟级降水、全国城市检索、未来 3/7/14 天气温区间带（DawnUI Forecast Band）。 |
| 联系与转化 | 表单生成并自动复制信件；支持去 QQ 邮箱、复制信件、下载 `.eml`、唤起邮件客户端、存到记事本；一键复制 vCard 名片、下载自动生成的 Markdown 简历、复制仓库地址。 |
| 中 / 英切换 | 设置 → 个性化 →「语言与地区」可切换核心界面（锁屏、访客栏、桌面、关于、作品集、联系、设置等）为英文；作品正文、案例复盘与长说明保留中文。 |
| 数据与备份 | 全站设置 / 笔记 / 任务 / 灵感 / 待办保存在 `localStorage` + `IndexedDB`；支持一键导出 JSON 备份、导入校验预览、自动快照回滚、按应用清理；超过 14 天未备份会在解锁后提醒。 |
| 多标签页同步 | `BroadcastChannel + storage` 事件：偏好类设置（主题 / 壁纸 / 语言 / 性能模式等）跨标签实时同步；笔记 / 任务等数据变更会提示其他标签页刷新。 |
| 性能与降级 | 低端设备 / `saveData` / 减少动效偏好自动进入性能模式；首屏 3 秒低帧率自动降级；不可见 / 最小化窗口的 rAF 与采样自动暂停；长内容 `content-visibility: auto`；地区表与作品截图懒加载。 |
| 可访问性与双语 | 辅助说明字号下限 11px、辅助色对比度提升、`prefers-reduced-motion`、`@supports not backdrop-filter` 实色回退、键盘操作与跳过导航链接、`aria-*` 状态同步。 |
| 工程化与 SEO | 源码按 `src/styles` + `src/js` 拆分；`npm run build` 生成单文件；`npm run check` 静态闸门；`npm run smoke` 端到端冒烟；JSON-LD（Person / WebSite / CreativeWork）、`<noscript>` 静态简介、`robots.txt`、`sitemap.xml`、PWA manifest、图标、自托管拉丁子集字体。 |

---

## 2. 目录结构

```text
.
├── src/                          # 唯一源码编辑区
│   ├── index.template.html       # HTML 模板（含 <style> / 主脚本占位符）
│   ├── styles/                   # 8 个 CSS 模块（按文件名顺序拼接）
│   │   ├── 00-tokens-base.css    # 语义色 / z-index / glass / 字体 / 基础
│   │   ├── 10-shell.css          # 桌面 / 图标 / 窗口框架 / 任务栏
│   │   ├── 20-flyouts.css        # 开始 / 快速设置 / 通知 / 小组件 / 锁屏
│   │   ├── 30-apps-core.css      # Flow 与通用应用样式
│   │   ├── 40-morrow.css         # Morrow 天气全版式
│   │   ├── 45-lumen-orbit.css    # Lumen / Orbit
│   │   ├── 50-system-apps.css    # 系统应用 / 画图 / 日历 / Pulse / DawnUI 动效
│   │   └── 60-features.css       # 2026.12 打磨层（安全区 / 可读性 / 多语种）
│   └── js/                       # 14 个 JS 模块（按文件名顺序拼接进同一个 IIFE）
│       ├── 00-core.js            # 状态、PROJECTS/SKILLS/TIMELINE、公共工具
│       ├── 05-lumen.js … 08-morrow.js
│       ├── 10-app-mounts.js      # 关于/作品/能力/联系/设置等应用挂载 + 备份导入
│       ├── 20-window-manager.js  # 打开 / 关闭 / 拖拽 / 贴靠 / 交界线缩放 / 深链
│       ├── 25-flyouts.js         # 开始菜单 / 命令中心 / 快捷指南
│       ├── 30-clock-lock.js      # 时钟日历 / 通知中心 / 锁屏
│       ├── 35-desktop-icons.js   # 桌面图标 / 磁吸 / 框选 / 右键菜单
│       ├── 40-files-events.js    # 桌面文件 / IndexedDB / 记事本 / 事件委托
│       ├── 45-paint.js           # 画图（DawnUI Colour Wheel）等第五轮应用
│       ├── 50-feature-pack.js    # 访客 / 全局搜索 / 作品演示 / 备份 / 小组件 / 多语种 / 自动性能
│       └── 99-boot.js            # init() 与启动编排
├── scripts/
│   ├── build.mjs                 # 零依赖构建：src → dist/index.html / index.html / 同名 HTML
│   ├── check.mjs                 # 静态质量闸门（语法 / CSS / 资源 / PWA / SEO / 配置）
│   └── smoke.mjs                 # Playwright 冒烟：锁屏 → 访客 → 7 件作品 → 关窗 → 登录 → 桌面入口
├── assets/
│   ├── fonts/manrope-latin-var.woff2   # 自托管 Manrope 可变字体（拉丁子集 24 KB）
│   ├── works/*.webp              # 7 张作品卡截图
│   ├── og-cover.png              # 1200×630 分享封面（180 KB 量化 PNG）
│   ├── icon-192.png / icon-512.png / favicon.svg
├── data/
│   ├── site.json                 # 站点配置单一事实来源
│   └── regions.json              # 全国 34 省级地区数据（与内嵌 JSON 同源）
├── projects/                     # 站内可体验作品的运行文件（单文件、离线可用）
│   ├── neon-fracture/index.html  # 霓虹崩解 v14.0
│   └── mono-web-ide/
│       ├── mono-web-ide.html     # MONO Web IDE v1.0.0
│       └── dawnui-lab.html       # DawnUI 布局动效实验室（离线版）
├── dist/                         # 构建产物（含 assets / data / projects 副本，GitHub Pages 部署目录）
├── index.html                    # 构建产物：仓库根入口（与 朱嘉硕的个人空间.html 相同）
├── 朱嘉硕的个人空间.html           # 构建产物：本地双击使用的同名文件
├── site.webmanifest / robots.txt / sitemap.xml
└── .github/workflows/pages.yml   # CI：构建 → 静态检查 → Playwright 冒烟 → 部署 Pages
```

> **不要直接修改根目录的 HTML 或 `dist/` 里的文件**，它们是构建产物；改 `src/` 后重新 `npm run build`。

---

## 3. 本地开发

环境：Node.js ≥ 20（无需安装依赖即可构建与静态检查）。

```bash
# 1) 构建单文件（同步写入 dist/index.html、index.html、朱嘉硕的个人空间.html）
npm run build

# 2) 校验产物与源码一致 + 运行静态质量闸门（零依赖）
npm run check

# 3) 可选：运行 Playwright 端到端冒烟
npm install
npx playwright install chromium
npm run smoke
```

为什么不需要打包器：本站是纯 HTML + CSS + 原生 JS（无 ESM 运行时依赖），`scripts/build.mjs` 按文件名顺序拼接后注入模板，并整文件内联进单个 HTML；占位符替换使用函数回调，避免代码里的 `$&` 被误当替换模式。所有模块共享同一个 IIFE 作用域，这样既保留单文件离线可用的优势，又能按功能分文件维护。

### 如何修改作品

1. 作品的基础信息（标题、简介、标签、亮点、案例复盘、实时应用 ID）集中在 `src/js/00-core.js` 的 `PROJECTS` 中。关于页、作品集、访客栏、简历与 JSON-LD 的作品数均按 `PROJECTS.length` 与模板同步维护，当前为 7 件。
2. 卡片截图放在 `assets/works/<id>.webp`，在对应项目对象的 `shot` 字段引用。
3. 访客模式可体验的作品 ID 白名单在 `src/js/50-feature-pack.js` 的 `GUEST_APP_IDS`。
4. 新增一个可体验作品时，还需在 `src/js/00-core.js` 注册应用到 `APPS`，在 `src/index.template.html` 补齐桌面图标 / 任务栏按钮 / SVG symbol，在 `src/js/10-app-mounts.js / 20-window-manager.js / 25-flyouts.js` 补充显示名与图标映射，并加入访客打开守卫。
5. 若作品是独立单文件（如霓虹崩解、MONO Web IDE），把运行文件放进 `projects/<name>/`，在 `APPS.<id>` 配置 `url`、`frameTitle`、`frameHint`（可选 `extraLinks` 与 `size`），`mountWebProject` 会自动用统一的 iframe 承载窗口（重新加载 / 全屏 / 新标签打开）；`scripts/build.mjs` 会把整个 `projects/` 复制到 `dist/`。
6. 修改后执行 `npm run build && npm run check && npm run smoke`。

---

## 4. 部署到 GitHub Pages

仓库已包含 `.github/workflows/pages.yml`：

1. 把项目推送到 `https://github.com/ziuo225/ziuo.github.io`（`main` 或 `master` 分支）。
2. 打开仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 推送后 CI 自动执行：`npm run build` → `npm run check` → Playwright 冒烟（`npm run smoke`）→ 上传 `dist/` → 部署到 https://ziuo225.github.io/ziuo.github.io/ 。

也可以不用 Actions：直接选择 `Deploy from a branch`，根目录的 `index.html` 已是可用的单文件产物；但推荐 Actions 以获得构建与测试保障。

若以后绑定自定义域名：需要同步修改 `data/site.json` 的 `url`、`sitemap.xml`、`robots.txt` 以及页面 `<head>` 中的 canonical / OG / JSON-LD 链接，再重新构建。

---

## 5. 站点配置、外部服务与隐私

- **站点配置**：`data/site.json` 记录姓名、URL、仓库、邮箱、演示密码、构建日期与外部服务清单；`scripts/check.mjs` 会校验邮箱与 URL 和页面 / sitemap 是否一致。
- **联系方式**：邮箱 `2822563319@qq.com`、GitHub `https://github.com/ziuo225/ziuo.github.io` 在页面与自动生成的简历 / vCard 中统一使用。
- **不会上传的数据**：表单信件只在本机生成并复制，不上传任何服务器；笔记、任务、灵感、待办、快照与桌面文件全部保存在当前浏览器的 `localStorage` + `IndexedDB`，不会离开设备（除非你主动导出备份）。
- **页面可能发起的外部请求**（仅在用到对应功能时；跨域请求均 `credentials: 'omit'`、`referrerPolicy: 'no-referrer'`）：

| 服务 | 域名 | 触发场景 | 说明 |
| --- | --- | --- | --- |
| Open-Meteo 天气 | `api.open-meteo.com` | 打开 Morrow | 按当前坐标 / 所选城市获取天气与预报 |
| Open-Meteo 空气质量 | `air-quality-api.open-meteo.com` | 打开 Morrow | 独立加载，不阻塞主天气 |
| IP 网络定位（主） | `ipapi.is` | 未授权 GPS 或获取失败时的降级 | 结果缓存 24 小时 |
| IP 网络定位（备） | `ipwho.is` | 主服务失败时 | 结果缓存 24 小时 |
| 逆地理编码 | `api.bigdatacloud.net` | GPS 精确定位后把经纬度映射为城市名 | 仅上传当前坐标用于反查地名 |
| GitHub API | `api.github.com` | 读取公开仓库信息的展示位 | 未鉴权调用受 60 次/时/IP 限制，失败时降级为静态信息 |

- **已移除的外部依赖**：原 `miaoda.feishu.cn` 字体 CSS 已替换为自托管 Manrope 拉丁子集（`assets/fonts/manrope-latin-var.woff2`），页面不再请求第三方字体 / CDN；`src/index.template.html` 中仅保留 `dns-prefetch` 预解析提示。
- **浏览器内嵌限制**：ZJS Browser 对设置了 `X-Frame-Options` / `CSP frame-ancestors` 的站点（如百度）无法内嵌，会显示清晰的拦截提示并提供「新标签页打开」；这是浏览器安全策略，不是本站 bug。
- **本地数据隔离说明**：访客模式只通过界面隐藏个人应用，仍与作者本机使用同一份浏览器本地存储；不要把敏感内容当作受保护数据。清理浏览器缓存 / 重装系统前请先到 **设置 → 数据 → 导出备份**。

---

## 6. 锁屏与演示密码

- 锁屏密码 `zjs2026` 以明文存在于 JS 中，所有内容都在单文件源码里；它的作用是还原 Windows 11 的解锁仪式感与访客入口，**不是访问控制，也不构成安全边界**。
- 网站不存放任何隐私数据；若未来需要真正的私密内容，应放到服务端鉴权之后，而不是前端隐藏。

---

## 7. 质量保障与已知限制

**已落地**
- `npm run check`：内联脚本语法编译、JSON 数据块解析、CSS 花括号与语义 token 闭环、禁止第三方字体 / CDN、本地资源引用存在性、站点配置与 sitemap 一致、PWA manifest、JSON-LD 结构、JS 模块中禁止裸 `</script>`、`src` 与产物一致。
- `npm run smoke`：Playwright 冒烟覆盖「访客进入 → 作品集渲染 7 张卡片并逐一打开 7 件作品（含两个新项目的 iframe 载入）→ 关闭 → 账号登录与关窗 → 桌面新项目入口启动」。需先 `npm install && npx playwright install chromium`（CI 中自动执行）。
- GitHub Actions 在部署前运行以上检查。

**已知限制（如实记录）**
- 历史样式仍保留较多 `!important`（约 185 处）与直接 `z-index` 声明；已建立 `--z-*` 层级 token 与 `--glass-*` / `--text-4` 语义色 token，并在新增样式中优先使用，但彻底重构需要逐组件回归，暂未一次性替换。
- 中英切换覆盖核心界面与主要入口；作品正文、案例复盘、部分 toast 与长说明保留中文，避免机械翻译失真。
- 作品截图已转为独立 WebP 文件（20–105 KB，共 7 张），但为了保持本地 `file://` 双击可用，HTML 仍内嵌了地区表与样式 / 脚本；全国实时天气与 GitHub 数据仍是运行时按需获取，未在构建期静态化。
- 霓虹崩解与 MONO Web IDE 作为 `projects/` 下的独立单文件运行，通过站点 iframe 窗口打开；入口地址依赖相对路径 `projects/...`，因此本地单文件 HTML 需与 `projects/`、`assets/` 保持同级，部署时整站 `dist/` 一并发布。
- MONO Web IDE 的编辑、预览、主题与离线 DawnUI 实验室开箱即用；「实时拉取 DawnUI 组件」依赖原项目在本机 `127.0.0.1:8787` 启动的本地网关，纯静态站点无法也不应替代该本机服务，界面会如实显示离线状态。
- 原页头保留 DawnUI 许可声明（见下）。

---

## 8. 第三方组件与许可

- 桌面动效与部分交互组件改编自 **DawnUI** 开源项目，许可为 **PolyForm-Noncommercial-1.0.0（仅限非商业用途）**。本站保留了 `<head>` 中的许可声明。
- 已接入 / 改编的 DawnUI 组件：Forecast Band（Morrow 气温区间带）、Colour Wheel（画图色相环）、Snap Stack（Flow 待办磁吸排序），以及 Morph Pill、Toast Stack、Badge、Elastic Switch、Icon Magnetic 等动效思路。
- 如果以后要在本站接广告、售卖模板或进行其他商业化，请先替换相关组件或向 DawnUI 取得商业授权。MONO Web IDE 内置的 DawnUI 组件目录 / 布局动效资产同样适用该许可；后续若把它的源码公开，请保留对应许可说明。
- 霓虹崩解为自包含 Canvas 游戏，画面与 BGM / 音效均由代码现场生成（Web Audio），不依赖第三方美术或音频素材。
- 字体：Manrope（SIL Open Font License 1.1），自托管拉丁子集。

---

## 9. 2026.12.27 改进摘要（对应《改进点清单》16 条）

| 优先级 | 改进点 | 落地情况 |
| --- | --- | --- |
| P0 | 单文件巨石、缺构建流程 | ✅ `src/` 拆分为 8 个 CSS + 14 个 JS 模块与模板；零依赖 `build.mjs` 生成单文件并校验字节一致性；CI + README + package.json |
| P0 | 首屏过重、未按需加载 | ✅ 作品截图（现 7 张）提取为 WebP 外链、全国地区表移到 JSON 数据块首次打开时解析、内嵌 base64 截图移除、`content-visibility` 长内容懒渲染 |
| P0 | 移动端访客栏遮挡窗口 | ✅ 访客窗口顶部 58px 安全区、手机访客栏图标化且 ≤360px 隐藏次要按钮（实测 360px 无溢出）、导览 toast 避让、底部安全区 |
| P0 | 游客能看不能玩 | ✅ `GUEST_APP_IDS` 开放全部作品（该轮为 Lumen / Flow / Orbit / Pulse / Morrow，现已扩为 7 件并加入霓虹崩解 / MONO Web IDE），访客栏与导览文案统一为“7 件作品全部开放体验”，作品详情可直接点「打开体验」 |
| P0 | 小字过多、对比度不足 | ✅ `--text-4` 提对比、语义色补充；主要界面辅助文字 / 表单标签 / 卡片说明统一 ≥11px，可见小字审计由 48 处降到 0（主界面） |
| P0 | 锁屏非访问控制 | ✅ 文案、README 明确定位“本机演示锁屏 / 非安全边界”，访客按钮与设置说明同步；隐私说明块 |
| P1 | SEO 与可发现性 | ✅ 丰富 `<noscript>` 静态简介与作品清单、JSON-LD（Person / WebSite / 7 个 CreativeWork）、`robots.txt`、`sitemap.xml`、PWA manifest 与图标 |
| P1 | 外部依赖与隐私 | ✅ 字体自托管；IP 定位收敛为 ipapi.is → ipwho.is 并缓存 24h；跨域请求 `omit` + `no-referrer`；设置「隐私说明」列明外部服务 |
| P1 | 工程质量保障 | ✅ 零依赖静态闸门 + Playwright 冒烟 + GitHub Actions 构建部署 + README（结构 / 加作品 / 部署）；ESLint / stylelint 未强上，原因见已知限制 |
| P1 | CSS 维护成本 | ✅ 新增 z-index / 语义色 / glass token，清理悬空 `--glass-6`；全量替换历史魔法数留待后续渐进重构 |
| P1 | 多标签覆盖、备份提醒 | ✅ BroadcastChannel + storage 同步总线（偏好实时同步、数据变更提示刷新）；记录上次导出时间、设置页显示、超过 14 天解锁后 toast + 通知提醒 |
| P1 | AudioContext 自动播放警告 | ✅ 首次真实用户手势前不创建 AudioContext，手势后再创建 / resume；实测首屏创建次数 0 → 手势后 1，无自动播放警告 |
| P1 | 毛玻璃与动效开销 | ✅ 低端设备 / 省流量 / 减少动效自动性能模式；首屏低帧率自动降级；最小化窗口 FPS rAF 暂停（实测增量 0）；`content-visibility` 与 `backdrop-filter` 实色回退 |
| P2 | 招聘方转化路径 | ✅ 下载简历（自动生成 Markdown）、复制 vCard、复制仓库地址；联系表单主路径改为“生成并自动复制信件”，辅以 QQ 邮箱 / `.eml` / 邮件客户端 / 记事本 |
| P2 | 国际化与分享物料 | ✅ 中 / 英切换（核心界面 + 动态标题）；`og-cover.png` 从 485 KB 压到 180 KB；站点 URL / 邮箱 / 仓库收敛到 `data/site.json` 并在检查脚本中校验 |
| P2 | 第三方许可 | ✅ 保留 DawnUI 许可声明，README 显著说明仅非商业使用及商业化前需替换 / 授权 |

---

## 10. 常见问题

- **为什么打开天气一直定位不到？** 浏览器在 `file://` 或未授权时可能拒绝 GPS；在快速设置里打开「定位」开关，首次会请求浏览器授权，拒绝后自动降级 IP 定位；网络屏蔽 Open-Meteo 时会显示明确的离线错误与重试提示。
- **为什么访客模式看不到设置 / 记事本？** 访客展示只开放展示页与 7 件作品，个人数据类应用被隐藏；点击「账号登录」并输入演示密码可回到完整桌面。
- **霓虹崩解 / MONO Web IDE 从哪里打开？** 三种入口等价：访客或登录状态下的「作品集」→ 对应作品卡 → 详情页主按钮；登录后桌面左侧第二列的「霓虹崩解」「MONO IDE」图标；开始菜单 / 搜索（`Ctrl K`）输入 `霓虹`、`霓虹崩解`、`MONO`、`IDE` 等别名。
- **改了根目录 HTML 为什么不生效？** 根目录 HTML 是构建产物，请改 `src/` 后 `npm run build`。
- **换设备 / 清缓存数据会丢吗？** 会。所有数据都在当前浏览器本地，请定期到设置 → 数据导出备份。

---

## 11. 2026.12.27 新增作品：霓虹崩解 & MONO Web IDE

| 项目 | 运行文件 | 入口 | 简介与亮点 |
| --- | --- | --- | --- |
| **霓虹崩解 NEON FRACTURE v14.0** | `projects/neon-fracture/index.html`（约 856 KB 单文件） | 作品集首卡 / 桌面「霓虹崩解」/ 任务栏（打开后） | 单文件 Breakout Roguelike：4 模式、7 防区、68 遗物、11 芯片、五轮首领；v14.0 深井重构。键盘 `A/D` 或 `←/→` 移动、`空格` 发射、`1/2/3` 选遗物、`R` 重开、`P/Esc` 暂停；支持鼠标、触屏与手柄。仅在 `?debug=1` 时暴露 `window.NF_DEBUG`。分类并入「游戏实验」。 |
| **MONO Web IDE v1.0.0** | `projects/mono-web-ide/mono-web-ide.html`（约 2.1 MB 单文件） | 作品集第二卡 / 桌面「MONO IDE」/ 任务栏（打开后） | 浏览器端单文件 IDE：资源管理器、多标签与分屏、HTML/CSS/JS 高亮补全、实时预览室、命令面板、历史 A/B 对比、主题切换、工作区导入导出；内置 DawnUI 382 个组件目录与 36 个布局动效资产。分类并入「开发工具」。 |
| DawnUI 布局动效实验室（随附） | `projects/mono-web-ide/dawnui-lab.html`（约 2.65 MB） | MONO 作品窗口顶部工具栏「布局动效实验室」 | 从原项目附带实验室复制而来，可离线打开：36 张布局动效卡、全库搜索与 RAW / OPT 对照；不依赖本地网关。 |

**这次接入做了什么**

- 数据：`src/js/00-core.js` 的 `PROJECTS` 顶部新增 `neon`、`monoide` 两个完整作品对象（简介、角色、工具、亮点、案例复盘、代码片段、真实截图与手绘 SVG 封面），并新增「开发工具」「游戏实验」两个分类；所有作品计数（关于、作品集灵感存储、访客栏、导览、简历、vCard、JSON-LD、noscript、manifest）统一为 7 件或按 `PROJECTS.length` 动态计算。
- 桌面与任务栏：`src/index.template.html` 桌面图标区新增 `data-open="neon"`、`data-open="monoide"`，任务栏新增对应 `.tb-app` 按钮、新增 `i-neon` / `i-ide` 图标 symbol；登录后桌面第二列可直接看到两个新图标。任务栏默认只固定 5 个系统应用，霓虹崩解与 MONO IDE 默认不固定、仅在运行时显示图标，仍可右键手动固定。`TASKBAR_PREFS_V` 升到 3：对旧 v2 偏好把这两个新应用补进 `unpinnedApps`，避免已有本地存储把新项目误当“已固定”。访客模式下与其它作品一致，桌面只保留四个展示入口，作品仍全部通过作品集打开。
- iframe 承载：`APPS.neon` / `APPS.monoide` 配置 `url / frameTitle / frameHint / size` 与 `monoide.extraLinks`；`webProjectHTML()` + `mountWebProject()` 提供统一作品工具栏（重新加载追加 `wp_reload` 时间戳、全屏、新标签打开、实验室入口）与加载遮罩、10 秒兜底、错误提示、全屏状态同步，窗口关闭时自动清理监听。
- 访客开放：`GUEST_APP_IDS`、`LIVE_PROJECTS`、`LIVE_PROJECT_SUB`、`LIVE_PROJECT_CTA`、`RECOMMEND_PROJECTS`、`APP_ALIASES`（`霓虹崩解` / `霓虹` / `neon` / `MONO` / `IDE` / `编辑器` 等）、通知标签与简历文案同步补齐。
- 构建：`scripts/build.mjs` 的 `STATIC_DIRS` 增加 `projects`，`dist/projects/` 会随构建复制；`scripts/smoke.mjs` 与 `README.md` 更新为 7 件作品。
- 替换方式：以后更新这两个项目时，直接覆盖 `projects/` 下对应单文件，并视需要替换 `assets/works/neon.webp` / `monoide.webp` 与 `PROJECTS` 中的版本说明即可，无需改动承载逻辑。
- 嵌入适配：`projects/neon-fracture/index.html` 只改了一处原有矮屏媒体查询（`min-width:981px and max-height:800px`）：给 `.menu-brief` 补上 `max-height:calc(100vh - 28px);overflow-y:auto`。原先右侧协议长文会把左栏「开始远征」等主操作挤出较短 iframe 视口；现在右栏独立滚动、五个模式按钮首屏可见（桌面压缩包原件未改动）。

**本次验证**：`npm run build && npm run check` 通过（构建后主 HTML 的 sha256 前 12 位为 `a4c65e74343c`，约 2436 KB；静态一致性 / 语法 / 资源 / JSON-LD 全部通过）；另用无头 Edge（CDP）实测：1440×900 登录后桌面 19 个图标无重叠、访客栏「7 件作品全部开放体验」、作品集 7 卡与筛选计数正确、开始菜单搜索「霓虹 / MONO」返回对应作品、霓虹崩解 / MONO 详情页可打开、iframe 窗口载入真实游戏与 IDE、重新加载按钮与全屏兜底生效、任务栏运行态图标随窗口开关显隐、默认仅固定 5 个系统应用（全新偏好与旧 v2 偏好均不固定霓虹 / MONO，v3 中手动固定会被保留）、霓虹崩解矮屏主菜单五个模式首屏可见且点击「开始远征 → 选弹芯」可进入游戏画面、360×800 手机宽访客作品集与霓虹窗口可用。Playwright 冒烟脚本已同步更新并通过 `node --check`，但本机未安装 Playwright，未在本地执行。

**全量自检（同日）**：静态审计 286 个 `id` 无重复、ARIA / `href` / 本地资源 / 118 个 SVG symbol / 76 处 JS 图标引用均无缺失；`dist` 与根目录产物逐文件哈希一致；`build.mjs --verify` 与 `check.mjs` 全部通过。浏览器审计 41 项全部通过：访客与登录双态 7 件作品详情→实时体验→关闭、作品分类筛选与搜索、案例复盘 7 张 WebP 截图真实加载、详情翻页、全屏演示模式、登录态 20 个应用逐个开窗、中 / 英 / 中语言切换、360×800 访客移动端、三个 `projects/` 单文件离线直开、登录态与访客态深链接（`#project/neon`、`?guest=1#works` 等）均无 JS 异常。另修正 `.github/workflows/pages.yml` 冒烟步骤名残留的「5 works」为「7 works」，并同步本 README 的截图数量描述。