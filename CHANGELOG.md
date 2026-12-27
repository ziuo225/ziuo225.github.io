# 更新日志

本文件记录项目的主要版本变更、作品接入与验证摘要。日期均为北京时间（UTC+8）。

## [未发布] - 2026-12-27

### 修复 · 启动时序与移动端首屏

- 新增类 Windows 启动加载层（`#bootScreen`）：改编 DawnUI **Blocks Scale**（四块顺时针呼吸）与 **Progress Bar**（双段不定进度条），首次进入先展示 3 秒启动动画（`src/js/99-boot.js` 中 `BOOT_MIN_MS = 3000`），初始化完成后再揭开锁屏，不再先露出桌面或任务栏。
- 修复首屏闪烁：未初始化阶段隐藏除启动层外的全部页面节点；锁屏在启动层下以完整不透明状态就位后再淡出启动层，避免“桌面先出现、锁屏随后淡入覆盖”。
- 修复移动端卡在「壁纸 + 原始任务栏」半成品画面的问题：根因是首屏只隐藏了 `.os`，任务栏与锁屏等兄弟节点在 2.4 MB 内联脚本解析完成前就可见；现由纯 CSS 启动层在 HTML 解析期间就覆盖首屏。
- 初始化步骤彼此隔离并补齐兜底：单个模块异常不再中断整页启动；锁屏交互提前绑定；新增 15 秒看门狗与运行时错误兜底，主脚本异常时也能落到锁屏；手机端开机首次进入不自动聚焦密码框，避免键盘遮挡锁屏。
- 适配 `prefers-reduced-motion` 与 `data-motion="off"`（保留静态四格标识与进度轨道）；无 JavaScript 环境仍展示原有 `<noscript>` 静态简介。
- 锁屏密码显示优化：把原输入框下方的 8 枚密码点动画（含逐位弹入、错误抖动、成功弹跳）移入输入框内，直接覆盖/替代系统密码圆点；空值时仍显示“输入密码”占位，点击小眼睛切换明文时自动让位显示文字，错误时密码点先抖动再由错误文案接管，并兼容自动填充场景。

### 新增 · 任务视图内直接关闭窗口

- 任务视图的每张窗口卡片右上角新增关闭按钮（30px、反缩放绘制，不随卡片变小）：悬停、键盘聚焦或触控设备时显示，点击后在卡片原位淡出，不再需要退回桌面或切回窗口再关闭。
- 在任务视图内关闭窗口后保持任务视图：剩余卡片自动重排并平滑补位，焦点移到下一张卡片；关闭最后一张卡片时自动退出任务视图并清理激活状态，不会误聚焦已关闭窗口。
- 键盘操作同步补齐：`Tab` 在窗口卡片与关闭按钮间循环，`Enter` / `Space` 触发关闭，`Delete` / `Backspace` 关闭当前聚焦卡片；顶部提示更新为「点击窗口切换 · 右上角 × 可关闭 · Esc 退出」。
- 验证：`npm run check` 通过（产物 sha256 `96b120262e75`，2452 KB）；无头 Edge 三窗口实测鼠标关闭、键盘 Tab+Enter 关闭、Delete 关闭最后一张并自动退出任务视图，全部通过且无 JS 运行时错误。

## [2.1.0] - 2026-12-27

### 变更 · 品牌统一为大写 ZIUO

- 全站界面、文案、元数据与文档中的品牌标识统一为大写 `ZIUO`：`ZIUO OS 11`、`ZIUO Browser`、`ZIUO-SURFACE`、`ZIUO Terminal`、`ZIUO 记事本`、`ZIUO 空间`、vCard 昵称等；网站 URL 与 GitHub 用户名 `ziuo225` 保持原有小写形式。
- Browser 站内协议显示为 `ZIUO://`（解析保持大小写不敏感），终端提示符与 neofetch 用户名改为 `ZIUO@studio`，关于页代码示例改为 `const ZIUO`，Pulse 片段示例改为 `Hello, ZIUO`。
- 锁屏品牌、浏览器新标签页页脚与站内文档页脚均直接显示大写 `ZIUO`，不再使用小写品牌写法。
- 本地存储键（`zjs-win11-*`）、备份格式标识 `zjs-space-backup` 与演示密码 `zjs2026` 保持不变，不影响已有本地数据与登录。
- `projects/mono-web-ide/dawnui-lab.html` 内嵌 base64 媒体数据中的偶然字符未做改动，避免损坏内嵌资源。

### 新增 · 开源发布文档

- 重写 `README.md` 为面向 GitHub 仓库的正式说明：涵盖项目简介、快速体验、精选预览、功能特性、作品一览、技术架构、目录结构、本地开发、部署到 GitHub Pages、数据与隐私、已知限制、第三方许可、常见问题与更新记录；开发过程记录与改进清单迁入本文件。
- 新增 `CHANGELOG.md`，集中记录 v2.1.0 的品牌统一、新作品接入、首轮 16 项改进落地情况与验证摘要。
- `.gitignore` 新增 `*.zip`，避免本地打包产物被误提交。
- 重做 1200×630 分享封面 `assets/og-cover.png`：更新为 `ZIUO OS 11` 品牌、7 件可体验作品与最新桌面实拍界面，并作为 README 首图展示。

### 新增 · 接入「霓虹崩解」与「MONO Web IDE」

- 接入 **霓虹崩解 NEON FRACTURE v14.0**（`projects/neon-fracture/index.html`）：单文件 Breakout Roguelike，4 模式、7 防区、68 遗物、11 芯片、五轮首领，v14.0 深井重构；分类「游戏实验」。
- 接入 **MONO Web IDE v1.0.0**（`projects/mono-web-ide/mono-web-ide.html`）：浏览器端单文件 IDE，资源管理器、多标签与分屏、实时预览、命令面板、历史 A/B 对比、4 套主题、DawnUI 382 个组件目录与 36 个布局动效资产；分类「开发工具」。
- 随附 **DawnUI 布局动效实验室**（`projects/mono-web-ide/dawnui-lab.html`），可离线打开，含 36 张布局动效卡与 RAW / OPT 对照。
- 新增封面截图 `assets/works/neon.webp`、`assets/works/monoide.webp`；站点全部计数（关于、作品集、访客栏、导览、简历、vCard、JSON-LD、noscript、manifest）统一为 7 件。
- 新增分类「开发工具」「游戏实验」；作品总览为 全部 7 / 产品设计 1 / 小工具 2 / 开发工具 1 / 设计实验 2 / 游戏实验 1。
- 任务栏默认仅固定 5 个系统应用，霓虹崩解与 MONO IDE 默认不固定、运行时显示，支持右键手动固定；`TASKBAR_PREFS_V` 升至 3，旧 v2 偏好自动把两个新应用补入 `unpinnedApps`。
- iframe 承载窗口统一提供重新加载（附带 `wp_reload` 时间戳）、全屏、新标签打开与实验室入口，含加载遮罩、10 秒兜底与错误提示；`build.mjs` 将 `projects/` 整体复制到 `dist/`。
- 霓虹崩解嵌入适配：`projects/neon-fracture/index.html` 在矮屏媒体查询中为 `.menu-brief` 增加 `max-height:calc(100vh - 28px);overflow-y:auto`，避免较短 iframe 中协议长文把「开始远征」挤出首屏。
- 访客白名单、搜索别名（`霓虹崩解` / `霓虹` / `neon` / `MONO` / `IDE` / `编辑器` 等）、通知标签与简历文案同步补齐。

### 修复

- Browser 站内页旧计数：`5 PROJECTS` → `7 PROJECTS`；作品页标题「五个概念作品」→「七个概念作品」；Lumen 页面旧「五个作品」表述同步移除。
- `.github/workflows/pages.yml` 冒烟步骤名残留的 `5 works` 更正为 `7 works`。
- 关于卡片提示条 `.pc-strip` 遮挡问题：缩短为「霓虹崩解 v14.0 与 MONO Web IDE 已上线，7 件作品即点即玩。」并调整间距与内边距。
- 首轮改进（对应《改进点清单》16 条）：

| 优先级 | 改进点 | 落地情况 |
| --- | --- | --- |
| P0 | 单文件巨石、缺构建流程 | `src/` 拆分为 8 个 CSS + 14 个 JS 模块与模板；零依赖 `build.mjs` 生成单文件并校验字节一致性；CI + README + `package.json` |
| P0 | 首屏过重、未按需加载 | 作品截图（现 7 张）提取为 WebP 外链、全国地区表移到 JSON 数据块首次打开时解析、内嵌 base64 截图移除、`content-visibility` 长内容懒渲染 |
| P0 | 移动端访客栏遮挡窗口 | 访客窗口顶部 58px 安全区、手机访客栏图标化且 ≤360px 隐藏次要按钮（实测 360px 无溢出）、导览 toast 避让、底部安全区 |
| P0 | 游客能看不能玩 | `GUEST_APP_IDS` 开放全部作品；访客栏与导览文案统一为「7 件作品全部开放体验」，作品详情可直接点「打开体验」 |
| P0 | 小字过多、对比度不足 | `--text-4` 提对比、语义色补充；主要界面辅助文字 / 表单标签 / 卡片说明统一 ≥11px，主界面可见小字审计由 48 处降到 0 |
| P0 | 锁屏非访问控制 | 文案与 README 明确定位为「本机演示锁屏 / 非安全边界」，访客按钮与设置说明同步，新增隐私说明块 |
| P1 | SEO 与可发现性 | 丰富 `<noscript>` 静态简介与作品清单、JSON-LD（Person / WebSite / 7 个 CreativeWork）、`robots.txt`、`sitemap.xml`、PWA manifest 与图标 |
| P1 | 外部依赖与隐私 | 字体自托管；IP 定位收敛为 ipapi.is → ipwho.is 并缓存 24h；跨域请求 `omit` + `no-referrer`；设置「隐私说明」列明外部服务 |
| P1 | 工程质量保障 | 零依赖静态闸门 + Playwright 冒烟 + GitHub Actions 构建部署；ESLint / stylelint 未强上，原因见 README「已知限制」 |
| P1 | CSS 维护成本 | 新增 z-index / 语义色 / glass token，清理悬空 `--glass-6`；全量替换历史魔法数留待后续渐进重构 |
| P1 | 多标签覆盖、备份提醒 | `BroadcastChannel + storage` 同步总线（偏好实时同步、数据变更提示刷新）；记录上次导出时间，超过 14 天未备份在解锁后 toast + 通知提醒 |
| P1 | AudioContext 自动播放警告 | 首次真实用户手势前不创建 AudioContext，手势后再创建 / resume；实测首屏创建次数 0 → 手势后 1，无自动播放警告 |
| P1 | 毛玻璃与动效开销 | 低端设备 / 省流量 / 减少动效自动性能模式；首屏低帧率自动降级；最小化窗口 FPS rAF 暂停（实测增量 0）；`content-visibility` 与 `backdrop-filter` 实色回退 |
| P2 | 招聘方转化路径 | 下载简历（自动生成 Markdown）、复制 vCard、复制仓库地址；联系表单主路径为「生成并自动复制信件」，辅以 QQ 邮箱 / `.eml` / 邮件客户端 / 记事本 |
| P2 | 国际化与分享物料 | 中 / 英切换（核心界面 + 动态标题）；分享封面 `og-cover.png` 与站点元数据统一维护；站点 URL / 邮箱 / 仓库收敛到 `data/site.json` 并在检查脚本中校验 |
| P2 | 第三方许可 | 保留 DawnUI 许可声明，README 显著说明仅非商业使用及商业化前需替换 / 授权 |

### 验证

- `npm run build && npm run check` 通过：最新构建产物主 HTML 约 2436 KB；静态一致性、语法、资源引用、站点配置、PWA manifest、JSON-LD 全部通过。
- 静态审计：286 个 `id` 无重复；ARIA、`href`、本地资源、118 个 SVG symbol、76 处 JS 图标引用均无缺失；`dist/` 与根目录产物逐文件哈希一致。
- 浏览器回归（无头 Edge / CDP，41 项 + 品牌专项 10 项全部通过）：访客与登录双态 7 件作品详情 → 实时体验 → 关闭、作品分类筛选与搜索、7 张 WebP 案例截图加载、详情翻页、全屏演示模式、登录态 20 个应用逐个开窗、中 / 英 / 中语言切换、360×800 访客移动端、`projects/` 三个单文件离线直开、登录态与访客态深链接（`#project/neon`、`?guest=1#works` 等）、deep link 回退；均无 JS 异常。
- `scripts/smoke.mjs` 已同步更新为 7 件作品与 iframe 校验，并通过 `node --check`；CI 中由 Playwright 执行。