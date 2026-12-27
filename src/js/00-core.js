  'use strict';

  /* =========================================================
     Data
     ========================================================= */
  const EMAIL = '2822563319@qq.com';
  const GITHUB_URL = 'https://github.com/ziuo225/ziuo225.github.io';
  const SITE_URL = 'https://ziuo225.github.io/';
  const ACCOUNT_PASSWORD = 'zjs2026';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const icon = (name, cls) => '<svg class="ico' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const svgEl = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach((key) => el.setAttribute(key, String(attrs[key])));
    return el;
  };

  const WEEK_FULL = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const WEEK_SHORT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const THEME_INFO = {
    light: { name: '晨雾白', mode: '浅色', desc: '明亮、清透的银白雾面' },
    dusk: { name: '午夜墨色', mode: '深色', desc: '深色、沉浸的黑灰玻璃' }
  };
  const WALLPAPER_INFO = {
    fog: { name: '晨雾', desc: '柔和的银白雾面与层叠的静态光带' },
    silk: { name: '丝绸', desc: '更有秩序的黑白灰丝带与同心圆' },
    dune: { name: '沙丘', desc: '横向铺开的银色沙丘，安静、开阔' },
    minimal: { name: '极简', desc: '只保留一层微光和淡淡的轮廓' }
  };

  const CATEGORIES = [
    { key: 'all', label: '全部作品', icon: 'grid', hint: '全部' },
    { key: 'product', label: '产品设计', icon: 'compass', hint: '产品' },
    { key: 'tool', label: '小工具', icon: 'terminal', hint: '工具' },
    { key: 'dev', label: '开发工具', icon: 'code', hint: '开发' },
    { key: 'visual', label: '设计实验', icon: 'palette', hint: '实验' },
    { key: 'game', label: '游戏实验', icon: 'sparkles', hint: '游戏' }
  ];

  const PROJECTS = [
    {
      id: 'neon', title: '霓虹崩解 NEON FRACTURE', category: '游戏实验', categoryKey: 'game', year: '2026',
      subtitle: '把弹球、肉鸽构筑和深井首领，一起塞进一个离线可玩的单文件里。',
      desc: '霓虹崩解（NEON FRACTURE）是一款可以从头玩到尾的单文件 Breakout Roguelike：控制挡板接住弹珠、击碎砖块、三选一搭出遗物构筑，再带着 11 枚芯片去挑战 7 大防区与五轮首领。v14.0「深井重构」新增了无尽深井、强化点连选、中途快照、试炼场与手柄支持；现在它已经完整搬进个人空间，点一下就能开始一局。',
      role: '玩法设计 · 系统与数值 · 前端实现', duration: '2026 · v14.0 深井重构',
      tools: ['HTML5 Canvas', 'Web Audio', 'LocalStorage', 'Gamepad API'], tags: ['Roguelike', 'Breakout', 'Game Design'],
      highlights: [
        '4 种模式、7 大防区、68 件遗物与 11 枚芯片，每局从三选一开始搭出完全不同的构筑',
        '无尽深井：60 层起轮换 4 类深井异常，首领携带 3 种专属招式；强化点改成可连选、可暂存的胶囊',
        '中途快照每 5 层自动落盘，刷新或切后台后都能「继续上局」；每日挑战用日期种子让同一天所有人面对同一局',
        '试炼场自由搭配遗物、新手教练分步引导、手柄 / 触屏 / 键盘全支持，另有 42 项 headless 自检兜底'
      ],
      caseStudy: {
        problem: '很多网页小游戏赢在“点开就能玩”，却输在“没有下一局”：单局太短、成长不可见、刷新即清零，更别说让玩家在一次次失败里学到新东西。',
        approach: [
          '用“破砖 → 掉落金币 → 三选一遗物”把每一次击打都接到构筑上，让数值成长肉眼可见，再以首领和深井异常持续改写规则。',
          '把后期成长从弹窗打断改成强化点制：无尽每 5 层 +1 点，HUD 出现可连选的胶囊；点数可退回、可自动按稀有度选择，不打断当前操作。',
          '状态全部放进带版本号的 localStorage 存档，并加入中途快照、迁移函数与损坏备份；刷新、切后台或关页面后都能接着上一局。',
          '用可复现的种子随机数驱动玩法，配每日挑战与 42 项 headless 冒烟测试；帧时 governor 再根据设备自动控制特效预算，低端机也能玩。'
        ],
        tradeoffs: [
          { gave: '游戏引擎、美术素材包与联机对战', got: '零依赖单文件 Canvas 游戏，双击离线可玩；所有 BGM 与音效都由 Web Audio 现场合成。' },
          { gave: '多文件模块化工程', got: '一个 HTML 装下玩法、UI、存档与测试钩子；调试接口收进 ?debug=1 门控，正常游玩不被调试面板干扰。' }
        ],
        snippet: {
          lang: 'JavaScript', title: '日期种子：让每日挑战可复现', file: 'daily-seed.js',
          code: `function dailyRunSeed() {
  const k = todayKey();
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 99999989) + 1;
}
function todayKey() {
  const d = new Date();
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, '0')}-\${String(d.getDate()).padStart(2, '0')}\`;
}
/* 玩法随机统一走 mulberry32(seed)；同一天所有开局共用一个日期种子 */`
        },
        shot: 'assets/works/neon.webp',
        shotCaption: '霓虹崩解 v14.0 实拍：无尽深井第 73 层的首领战、左侧作战终端与右侧本局构筑'
      },
      art: `
        <span class="cover-chip">游戏实验</span><span class="cover-year">2026</span>
        <div class="nfr-win" aria-hidden="true">
          <div class="nfr-hud"><b>霓虹崩解 <i>v14.0</i></b><span>深井 · 第 73 层</span><em>×20 COMBO</em></div>
          <div class="nfr-field">
            <div class="nfr-boss"><span>精英 · 虚空耳语</span><b>334 / 334</b></div>
            <div class="nfr-bricks">
              <i></i><i></i><i class="soft"></i><i></i><i class="ghost"></i><i></i>
              <i class="soft"></i><i></i><i></i><i class="ghost"></i><i></i><i class="soft"></i>
              <i></i><i class="ghost"></i><i></i><i class="soft"></i><i></i><i class="ghost"></i>
              <i class="ghost"></i><i></i><i class="soft"></i><i></i><i class="ghost"></i><i></i>
            </div>
            <span class="nfr-trail"></span>
            <span class="nfr-ball"></span>
            <span class="nfr-paddle"></span>
            <span class="nfr-tip">点击 / 空格 发射弹珠</span>
          </div>
        </div>`
    },
    {
      id: 'monoide', title: 'MONO Web IDE', category: '开发工具', categoryKey: 'dev', year: '2026',
      subtitle: '黑白灰的浏览器端单文件 IDE，把编辑、实时预览与 DawnUI 组件库收进一个窗口。',
      desc: 'MONO Web IDE 是一个可以直接在浏览器里打开的单文件 IDE：资源管理器、多标签与分屏编辑、HTML / CSS / JS 语法高亮与补全、实时预览室、命令面板、历史 A/B 对比和工作区导入导出都在同一页完成。它深度集成了 DawnUI 的 382 个组件目录与 36 个布局动效资产，支持 RAW / OPT / 并排对比预览；可离线打开的 DawnUI 布局动效实验室也已随站附带。嵌入个人空间后，编辑、预览与四套主题开箱即用；实时拉取 DawnUI 组件需按原项目说明在本机启动网关。',
      role: '产品构思 · 界面设计 · 前端工程', duration: '2026 · v1.0.0 正式版',
      tools: ['HTML', 'CSS', 'JavaScript', 'Canvas', 'DawnUI'], tags: ['IDE', 'Developer Tools', 'DawnUI'],
      highlights: [
        '多文件标签、下方 / 右侧 / 经典四分屏、Markdown / HTML / CSS / JS 语法高亮、自动补全、诊断、搜索替换与 Minimap 一应俱全',
        '实时预览室支持桌面 / 手机画幅、控制台与元素检查，配合历史 A/B 对比、工作区导入导出、快捷键自定义与 4 套主题',
        '深度集成 DawnUI：382 个组件目录、36 个布局动效资产，RAW 原始 / OPT 优化 / 并排对比三种预览与实时 FPS、深链分享、最近与收藏',
        '随站附带可离线打开的 DawnUI 布局动效实验室（36 张布局卡、全库搜索、RAW / OPT 对照），可从作品窗口顶部直接打开'
      ],
      caseStudy: {
        problem: '在浏览器里写前端 demo，往往要在编辑器、本地服务器、预览窗口和组件文档之间来回切；想认真做一点界面实验，又被安装依赖、配置构建和找不到合适参考组件拖慢。',
        approach: [
          '把编辑器、预览室与检查器收进一个单文件 HTML：输入即时映射到右侧 iframe，预览画幅、控制台、元素检查与预览 URL 共用同一套状态。',
          '自己实现轻量编辑器关键链路：语法高亮与输入层完全对齐（中文粗体、自定义行高也不例外）、括号 / 标签配对、自动补全、诊断与多光标。',
          '把 DawnUI 做成可插拔的组件抽屉：本地网关代理公开 MCP，组件目录与优化资产留在本机；RAW / OPT / 并排三种模式共享一套深链与收藏状态。',
          '用 4 套主题与 prefers-reduced-motion 适配不同偏好；命令面板、快捷键自定义、工作区导入导出、历史 A/B diff 都能纯前端离线使用。'
        ],
        tradeoffs: [
          { gave: 'Electron / VS Code 级别的完整语言服务与扩展生态', got: '一个双击即开的单文件 IDE，核心编辑与预览体验零安装；复杂语言能力按需由浏览器端运行时补齐。' },
          { gave: '内置云端组件服务与账号同步', got: 'DawnUI 网关只监听本机 127.0.0.1，组件资产和代码留在本地；没有网关时界面给出离线状态，编辑与预览照常可用。' }
        ],
        snippet: {
          lang: 'JavaScript', title: '光标对齐：非 ASCII 加粗字重隔离', file: 'editor-highlight.js',
          code: `/* 加粗 token 只对 ASCII 加粗，非 ASCII 段包进 .tok-light（强制 400 字重）。 */
const HL_WEIGHTED_TOKEN = { 'tok-tag': 1, 'tok-keyword': 1, 'tok-atom': 1 };
function highlightWeightSafe(cls, raw) {
  if (!HL_WEIGHTED_TOKEN[cls]) return escapeHtml(raw);
  let out = '';
  const re = /[\\x00-\\x7F]+|[^\\x00-\\x7F]+/g;
  let m;
  while ((m = re.exec(raw))) {
    if (/^[\\x00-\\x7F]+$/.test(m[0])) out += escapeHtml(m[0]);
    else out += '<span class="tok-light">' + escapeHtml(m[0]) + '</span>';
  }
  return out;
}`
        },
        shot: 'assets/works/monoide.webp',
        shotCaption: 'MONO Web IDE v1.0.0 实拍：左侧多文件编辑与 Minimap、右侧实时预览室和控制台'
      },
      art: `
        <span class="cover-chip">开发工具</span><span class="cover-year">2026</span>
        <div class="mide-app" aria-hidden="true">
          <div class="mide-rail"><b>M</b><i class="on"></i><i></i><i></i><i></i><span></span></div>
          <div class="mide-editor">
            <div class="mide-tabs"><span>index.html</span><i></i><i></i><em>HTML</em></div>
            <div class="mide-code">
              <p><em>01</em><b>&lt;main</b> <u>class</u>=<q>"hero"</q><b>&gt;</b></p>
              <p><em>02</em>&nbsp;<b>&lt;h1&gt;</b><span>少即是多，</span></p>
              <p><em>03</em>&nbsp;<span>代码即作品。</span><b>&lt;/h1&gt;</b></p>
              <p><em>04</em>&nbsp;<b>&lt;button&gt;</b><span>获取灵感</span><b>&lt;/button&gt;</b></p>
              <p><em>05</em><b>&lt;/main&gt;</b><i class="mide-caret"></i></p>
            </div>
            <div class="mide-mini"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          </div>
          <div class="mide-preview">
            <div class="mide-pvbar"><i></i><i></i><i></i><span>实时预览</span><b>100%</b></div>
            <div class="mide-pvbody">
              <small>MONO<sup>®</sup></small>
              <strong>少即是多，<br>代码即作品。</strong>
              <span class="mide-orb"></span>
              <div class="mide-run"><i></i><span>运行</span><kbd>Ctrl ↵</kbd></div>
            </div>
          </div>
        </div>`
    },
    {
      id: 'lumen', title: 'Lumen 学习仪表盘', category: '产品设计', categoryKey: 'product', year: '2026',
      subtitle: '把每天的学习进度，变成一眼就能读懂的轻量仪表盘。',
      desc: 'Lumen 是一块安静的学习仪表盘：把每日任务、近 7 天专注节奏、科目投入与长期趋势放进同一张桌面，让“今天该做什么、学到了哪里”一眼可读。它已经从封面里的概念图完整落地为可直接使用的应用——任务、统计、目标、主动回忆复习与设置都会保存在本地，还能和 Flow 番茄专注联动。',
      role: '产品设计 · 界面设计 · 前端实现', duration: '2026.11–12 · 迭代为可体验应用',
      tools: ['HTML', 'CSS Grid', 'JavaScript', 'LocalStorage'], tags: ['Dashboard', 'Productivity', 'Data Viz'],
      highlights: [
        '四块核心卡片组成完整工作台：本周专注、目标环、今日计划与科目投入一眼可见',
        '计划、统计、设置等子页支持增删任务、目标调节、8 周趋势、56 天热力图与动态学习洞察',
        '新增「主动回忆」复习页：10 张高频知识闪卡、三档掌握度评估、间隔复习建议与学习进度持久化',
        '与 Flow 番茄专注双向联动：完成 25 分钟专注会自动记入今日时长、科目投入与近 7 天趋势'
      ],
      caseStudy: {
        problem: '学习数据散落在课本、便签、计时器和脑子里：“今天学了多久、哪一科最薄弱、明天先做什么”没有一处能一眼看清；但为一个课程项目引入后端、账号与数据库又太重。',
        approach: [
          '把首页压缩成四块核心卡片：本周专注、目标环、今日计划、科目投入；统计、主动回忆、设置收进子页，避免仪表盘变信息垃圾场。',
          '全部状态集中在 lumenState，每次任务增删、目标调整、闪卡自评都即时写入 localStorage；v2 数据结构只保留真实数据，首次打开就是一张白纸，不预置假任务。',
          '与 Flow 共享“完成一轮专注”事件：把分钟数写进当天趋势、对应科目投入与学习日志，两个应用的数据可以互相对账。',
          '洞察文案随数据变化：全空时只给入手引导，有记录后才根据完成率、科目占比与复习掌握度给建议，不编造结论。'
        ],
        tradeoffs: [
          { gave: '云端账号与跨设备同步', got: '零后端、离线可用、数据只留在本机；换设备靠整站 JSON 备份导出 / 导入。' },
          { gave: '图表库与重型 UI 框架', got: '手写 SVG 环图、CSS 柱状图与 56 天热力网格，单文件即可运行，首屏不额外拉依赖。' }
        ],
        snippet: {
          lang: 'JavaScript', title: '状态读取与版本迁移入口', file: 'lumen-state.js',
          code: `const LUMEN_KEY = 'zjs-win11-lumen';

function lumenLoadState(){
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(LUMEN_KEY) || 'null');
  } catch (e) { raw = null; }
  /* v1 内置示例任务不载入；只有 v2 才恢复用户自己的 tasks / recall */
  return lumenSanitizeState(raw);
}

function saveLumenState(){
  try {
    localStorage.setItem(LUMEN_KEY, JSON.stringify(lumenState));
    return true;
  } catch (e) { return false; }
}`
        },
        shot: 'assets/works/lumen.webp',
        shotCaption: 'Lumen 学习仪表盘实拍：四块核心卡片与周专注趋势（本地真实状态）'
      },
      art: `
        <span class="cover-chip">产品设计</span><span class="cover-year">2026</span>
        <div class="lumen-app" aria-hidden="true">
          <div class="lumen-side"><i class="on"></i><i></i><i></i><i></i><b></b></div>
          <div class="lumen-main">
            <div class="lumen-head">
              <div><small>早上好，嘉硕</small><b>今天也在稳步前进</b></div>
              <span class="lumen-ava"></span>
            </div>
            <div class="lumen-cards">
              <div class="lumen-card big">
                <small>本周专注</small>
                <strong>12.5<em>h</em></strong>
                <div class="lumen-bars"><i style="--h:36%"></i><i style="--h:58%"></i><i style="--h:44%"></i><i style="--h:76%"></i><i style="--h:52%"></i><i style="--h:84%"></i><i style="--h:64%"></i></div>
              </div>
              <div class="lumen-col">
                <div class="lumen-card ring"><span class="mini-ring"><b>78%</b></span><small>本周目标</small></div>
                <div class="lumen-card task"><i></i><i></i></div>
              </div>
            </div>
          </div>
        </div>`
    },
    {
      id: 'flow', title: 'Flow 番茄专注', category: '小工具', categoryKey: 'tool', year: '2026',
      subtitle: '一个不打扰你的 25 分钟专注计时器。',
      desc: 'Flow 想解决的是“开始学习前先被工具分散注意力”这件事。界面只保留计时环、当前任务和开始按钮，只用黑、白、灰三种语言组织信息，让专注本身成为视觉中心。现在它还拥有专注数据与声景两条内嵌面板：最近 7 天节奏、每日目标、今日任务清单、成就、专注记录，以及用 Web Audio 实时合成的雨声、咖啡馆、海浪和深空环境声。',
      role: '产品构思 · 视觉设计 · 交互实现', duration: '2026.10 · 约 1 周',
      tools: ['HTML', 'CSS', 'JavaScript'], tags: ['Minimal', 'Timer', 'Micro-interaction'],
      highlights: [
        '用单一圆形进度环代替多层面板，减少决策成本；大号数字与柔和环线远看也能快速读取',
        '「专注数据」面板：最近 7 天节奏柱状图、连续专注天数、每日目标调节、任务清单与成就徽章',
        '「专注声景」面板：雨声 / 咖啡馆 / 海浪 / 深空 4 种本地实时合成环境声，可调音量并随专注自动播放',
        '与 Lumen 学习仪表盘联动：完成专注自动记录学习时长、今日任务与最近专注日志'
      ],
      caseStudy: {
        problem: '想专注 25 分钟，却总在“先调个好看的计时器”里分心：工具越复杂，启动成本越高；而且计时器响了，系统通知、背景音乐和任务栏依然在打扰你。',
        approach: [
          '首屏只留三样东西：圆形进度环、当前任务、开始按钮；大号等宽数字与单一环线让 25:00 在远处也能读清。',
          '用 Web Audio 实时合成环境声与提示音，不加载任何音频文件；共享一个 AudioContext 与总音量节点，系统音量滑杆、静音、声景走同一条增益链。',
          '专注护航：开始时按开关自动打开免打扰、压低系统声，并记录“是 Flow 打开的”，暂停 / 重置 / 完成时只恢复自己改过的项，不覆盖用户原本的手动设置。',
          '任务栏按钮实时显示剩余分钟倒计时；每 200ms 的 tick 同时驱动 UI、倒计时徽标与结束判定，完成时写通知并同步 Lumen。',
          '专注任务清单最多 8 项，空时只显示引导；历史与 7 天节奏只统计真实完成的轮次，不预填示例柱状图。'
        ],
        tradeoffs: [
          { gave: '复杂甘特图、标签体系和账号云同步', got: '一个打开即用的 25 分钟计时器；数据在本机 localStorage，记录真实但不打扰。' },
          { gave: '音频素材包', got: 'Web Audio 本地合成雨声、咖啡馆、海浪、深空四套声景，单文件离线也能响，体积几乎为零。' }
        ],
        snippet: {
          lang: 'JavaScript', title: '专注护航：自动免打扰 + 压低系统声', file: 'flow-focus.js',
          code: `function applyFlowFocusQuiet(enter, silent) {
  let changed = false;
  if (enter) {
    if (flowState.mode !== 'focus') return;
    if (flowState.autoDnd !== false && !prefs.dnd) {
      prefs.dnd = true; flowAutoDndArmed = true; changed = true;
    }
    if (flowState.autoMute !== false && !focusAudioMuted) {
      focusAudioMuted = true; flowAutoMuteArmed = true; changed = true;
    }
  } else {
    if (flowAutoDndArmed) { if (prefs.dnd) prefs.dnd = false; flowAutoDndArmed = false; changed = true; }
    if (flowAutoMuteArmed) { focusAudioMuted = false; flowAutoMuteArmed = false; changed = true; }
  }
  if (changed) {
    applyPrefs(); syncQuickUI(); applySystemVolume();
    if (!silent) showToast(enter ? '已进入专注护航' : '专注暂停 · 已恢复免打扰与音量设置');
  }
}`
        },
        shot: 'assets/works/flow.webp',
        shotCaption: 'Flow 番茄专注实拍：专注进行中的计时环、当前任务与第 1 轮进度（本地真实状态）'
      },
      art: `
        <span class="cover-chip">小工具</span><span class="cover-year">2026</span>
        <span class="flow-orb o1" aria-hidden="true"></span><span class="flow-orb o2" aria-hidden="true"></span>
        <div class="flow-win" aria-hidden="true">
          <div class="flow-top"><b>Flow</b><span><i></i><i></i><i></i></span></div>
          <div class="flow-body">
            <div class="flow-ring"><div class="flow-ring-inner"><b>25:00</b><small>专注中</small></div></div>
            <div class="flow-side">
              <div class="flow-pill"><small>当前任务</small><b>自由专注</b></div>
              <div class="flow-pill dark"><small>今日完成</small><b>03 / 06</b></div>
              <div class="flow-pill"><small>休息一下</small><b>05:00</b></div>
            </div>
          </div>
          <div class="flow-tags"><span><i></i>开始</span><span><i></i>暂停</span><span><i></i>重置</span></div>
        </div>`
    },
    {
      id: 'orbit', title: 'Orbit 灵感画布', category: '设计实验', categoryKey: 'visual', year: '2026',
      subtitle: '把散落的灵感，贴在一块会呼吸的数字白板上。',
      desc: 'Orbit 已经从封面里的概念图完整落地为一块可直接使用的数字白板：便签、清单、灰阶色卡与摘录四类灵感卡片可以自由贴上画布、拖动摆放、缩放整理；支持多画布、跨画布搜索、撤销重做、JSON 导入导出与本地自动保存；内置四象限、头脑风暴、周复盘、阅读笔记 4 套灵感模板，一键生成排好版的新画布，全部只使用黑白灰与透明玻璃质感。',
      role: '视觉概念 · 产品设计 · 前端实现', duration: '2026.09–12 · 迭代为可体验应用',
      tools: ['HTML', 'CSS', 'JavaScript', 'LocalStorage'], tags: ['Whiteboard', 'Canvas', 'Monochrome'],
      highlights: [
        '四类灵感卡片：便签、可勾选清单、可复制 HEX 的灰阶色卡与摘录，内容全部本地自动保存',
        '多画布与完整操作：新建 / 重命名 / 复制 / 删除、跨画布搜索定位、撤销重做、整理排版与 JSON 备份',
        '支持拖拽摆放、滚轮与双指缩放、随机抽一张、键盘快捷键，桌面与手机都能顺手使用',
        '4 套灵感模板：四象限、头脑风暴、周复盘、阅读笔记，一键新建对应画布并自动排好便签'
      ],
      caseStudy: {
        problem: '灵感来得零散：便签、清单、色卡、摘录散在不同软件里；想要一块随手就能贴、能拖动、能撤销，刷新后东西还在的白板，而不是又一个需要注册的协作工具。',
        approach: [
          '把灵感抽象成四类卡片：便签、可勾选清单、可复制 HEX 的灰阶色卡与摘录；每张卡片都是普通可序列化对象，渲染与数据分离。',
          '每张画布保存为独立 board 数组，叠加缩放与平移坐标；拖动、整理、模板排版都只改数据后重绘，自动保存到 localStorage。',
          '撤销 / 重做采用“整板 JSON 快照”而不是命令日志：每次操作前压栈（最多 24 步），结构简单、任何新操作都不用补写反向命令。',
          '4 套模板（四象限、头脑风暴、周复盘、阅读笔记）只是预排好坐标与颜色的初始 board，一键新建即可继续编辑，不做死内容。'
        ],
        tradeoffs: [
          { gave: '矢量绘图、自由画笔与实时协作', got: '结构化卡片 + 平移缩放 + 多画布搜索，交互更稳定，手机触控也不容易误操作。' },
          { gave: '增量 diff 存储', got: '整板序列化与快照栈：换来几乎零 Bug 的撤销重做和 JSON 导入导出，代价是超大白板时内存占用更高。' }
        ],
        snippet: {
          lang: 'JavaScript', title: '撤销 / 重做：整板 JSON 快照', file: 'orbit-history.js',
          code: `function orbitSnapshot(label) {
  orbitUndoStack.push({
    label: label || '操作',
    data: JSON.stringify({ boards: orbitState.boards, activeBoardId: orbitState.activeBoardId })
  });
  if (orbitUndoStack.length > 24) orbitUndoStack.shift();
  orbitRedoStack = [];
  orbitRefreshHistoryButtons();
}

function orbitUndo() {
  if (!orbitUndoStack.length) return;
  const cur = JSON.stringify({ boards: orbitState.boards, activeBoardId: orbitState.activeBoardId });
  const snap = orbitUndoStack.pop();
  orbitRedoStack.push({ label: snap.label, data: cur });
  orbitRestoreSnapshot(snap.data); // 内部会 orbitSave() + orbitRepaint(true)
}`
        },
        shot: 'assets/works/orbit.webp',
        shotCaption: 'Orbit 灵感画布实拍：便签、色卡与画布工具条（本地真实状态）'
      },
      art: `
        <span class="cover-chip">设计实验</span><span class="cover-year">2026</span>
        <span class="orbit-canvas" aria-hidden="true"></span>
        <span class="orbit-loop l1" aria-hidden="true"></span><span class="orbit-loop l2" aria-hidden="true"></span>
        <div class="note note-1" aria-hidden="true"><b>灵感 #014</b><i></i><i></i><i></i></div>
        <div class="note note-2" aria-hidden="true"><b>本周想做</b><i></i><i></i><i></i></div>
        <div class="note note-3" aria-hidden="true">
          <b>今日色阶</b>
          <div class="swatch-row"><span style="background:#111214"></span><span style="background:#6a6f77"></span><span style="background:#c2c5ca"></span></div>
        </div>
        <div class="note note-4" aria-hidden="true"><b>随手记</b><i></i><i></i></div>
        <span class="cursor-tag ct-1" aria-hidden="true">嘉硕</span>
        <span class="cursor-tag ct-2" aria-hidden="true">灵感 +1</span>`
    },
    {
      id: 'pulse', title: 'Pulse 代码片段库', category: '小工具', categoryKey: 'tool', year: '2026',
      subtitle: '写给自己的代码片段收集器，快、安静、随时能搜。',
      desc: 'Pulse 原来只是作品集里的一张概念封面，现在已经完整落地成可以直接使用的代码片段库：深色编辑器界面里收纳 79 条常用片段——JavaScript 41 条、CSS 19 条、HTML 8 条、终端 11 条，命令面板一搜即达，支持一键复制、收藏、新建 / 编辑与本地自动保存——是我对“工具应该顺手”的一次回答。',
      role: '概念构思 · 界面设计 · 交互实现', duration: '2026.12 · 迭代为可体验应用',
      tools: ['HTML', 'CSS', 'JavaScript', 'LocalStorage'], tags: ['Developer Tool', 'Command Palette', 'Dark UI'],
      highlights: [
        '深色编辑器三栏布局：语言与收藏筛选、片段列表、代码详情一眼可见，代码带行号与轻量语法着色',
        '命令面板代替层层菜单：Ctrl K 或 / 唤起，按标题、标签、语言甚至代码内容搜索，↑↓ 选择、Enter 打开',
        '完整片段管理：新建、编辑、收藏、两步确认删除与一键复制，全部自动保存在本机；N / C / E / F 快捷键直达',
        '内置 79 条常用片段，四类一键筛选：JavaScript 41 条（防抖、节流、深拷贝、请求重试、并发控制、事件总线、剪贴板、日期格式化……）、CSS 19 条（Grid 布局、毛玻璃、暗色变量、骨架屏、滚动条……）、HTML 8 条、终端 11 条（Git 分支 / 撤销 / 变基、npm、curl、端口排查）'
      ],
      caseStudy: {
        problem: '常用代码片段散在聊天记录、旧项目和收藏夹里；真正要复制时只能靠记忆搜索。想要一个打开就能搜、搜到就能复制、完全在本地、不依赖账号的片段库。',
        approach: [
          '三栏布局：左侧语言与收藏筛选、中间片段列表、右侧带行号与轻量着色的代码详情；信息密度高但视线路径固定。',
          '命令面板（Ctrl K 或 /）统一入口：把“新建、复制当前、导出、导入、恢复内置”等动作和片段放进同一个结果列表。',
          '搜索不只看标题：拼出“标题 + 标签 + 语言 + 备注 + 代码全文”的搜索串，并按标题命中 3 分、标签 2 分、正文 1 分排序，同分再按收藏与更新时间。',
          '内置 79 条常用片段并允许删除 / 自建 / 导入导出 JSON；加载时对旧版本和缺失字段做校验与迁移，自建片段数量单独设上限，避免撑爆 localStorage。'
        ],
        tradeoffs: [
          { gave: '云端同步与团队共享片段', got: '纯本地存储 + JSON 导入导出，隐私可控、离线可用；分享靠导出文件。' },
          { gave: '引入 Monaco / CodeMirror 等编辑器', got: '自写轻量语法着色与行号渲染，保持单文件零依赖，代价是只支持常用语言的基础高亮。' }
        ],
        snippet: {
          lang: 'JavaScript', title: '命令面板的全文搜索与加权排序', file: 'pulse-palette.js',
          code: `function pulsePaletteItems() {
  const q = (pulsePalette ? pulsePalette.query : '').trim().toLowerCase();
  const hits = [];
  pulseState.snippets.forEach((s) => {
    const L = PULSE_LANGS[s.lang] || PULSE_LANGS.js;
    const titleL = s.title.toLowerCase();
    const hay = (s.title + ' ' + s.tags.join(' ') + ' ' + L.label + ' ' + L.short + ' ' + s.note + ' ' + s.code).toLowerCase();
    if (!q || hay.includes(q)) {
      const score = !q ? 0 : titleL.includes(q) ? 3 : s.tags.some((t) => t.toLowerCase().includes(q)) ? 2 : 1;
      hits.push({ kind: 'snippet', id: s.id, snippet: s, score });
    }
  });
  if (q) hits.sort((a, b) => b.score - a.score || (Number(b.snippet.fav) - Number(a.snippet.fav)) || (b.snippet.updatedAt - a.snippet.updatedAt));
  return { actions: [], snippets: hits.slice(0, 40) };
}`
        },
        shot: 'assets/works/pulse.webp',
        shotCaption: 'Pulse 代码片段库实拍：三栏布局、语言与类型筛选，以及防抖 debounce 片段（本地真实状态）'
      },
      art: `
        <span class="cover-chip">小工具</span><span class="cover-year">2026</span>
        <div class="pulse-win" aria-hidden="true">
          <div class="pulse-top">
            <span class="pulse-dots"><i></i><i></i><i></i></span>
            <span class="pulse-tab">snippets /</span>
          </div>
          <div class="pulse-body">
            <div class="pulse-side"><i></i><i></i><i></i><i></i><i></i></div>
            <div class="pulse-code">
              <div class="pl"><em>1</em><span><b>const</b> <q>debounce</q> = (<q>fn</q>, <q>wait</q>) =&gt; {</span></div>
              <div class="pl"><em>2</em><span>&nbsp;&nbsp;<b>let</b> timer = <u>null</u>;</span></div>
              <div class="pl"><em>3</em><span>&nbsp;&nbsp;<b>return</b> (...args) =&gt; {</span></div>
              <div class="pl"><em>4</em><span>&nbsp;&nbsp;&nbsp;&nbsp;clearTimeout(timer);</span></div>
              <div class="pl"><em>5</em><span>&nbsp;&nbsp;&nbsp;&nbsp;timer = setTimeout(() =&gt; {</span></div>
              <div class="pl"><em>6</em><span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;fn.<s>apply</s>(<u>this</u>, args);</span></div>
              <div class="pl"><em>7</em><span>&nbsp;&nbsp;&nbsp;&nbsp;}, wait);</span></div>
              <div class="pl"><em>8</em><span>&nbsp;&nbsp;};</span></div>
              <div class="pl"><em>9</em><span>};</span></div>
            </div>
          </div>
        </div>
        <div class="cmd-pop" aria-hidden="true">
          <span><svg class="ico" style="font-size:2.5cqw"><use href="#i-search"/></svg></span>
          <span>搜索片段…</span><kbd>⌘ K</kbd>
        </div>`
    },
    {
      id: 'morrow', title: 'Morrow · 轻天气', category: '设计实验', categoryKey: 'visual', year: '2026',
      subtitle: '把天气和今天的安排，放进同一张会呼吸的卡片。',
      desc: 'Morrow 是一张会随时间改变氛围的天气卡片。从全国 3,200+ 城市与区县中任选一地，实时获取天气、逐小时预报与近 7 天趋势，还有空气质量、气压与全国 384 城实时总览。',
      role: '视觉概念 · 前端实现', duration: '2026.10 · 约 1 周',
      tools: ['HTML', 'CSS', 'JavaScript'], tags: ['Weather', 'Glassmorphism', 'Widget'],
      highlights: [
        '让温度数字成为主视觉，信息层级清晰直接',
        '用多层云雾和柔光灰度营造天气氛围，而非堆叠图标',
        '支持近 7 天预报、空气质量、气压与全国 3,200+ 城市区县拼音搜索，并实时同步 384 城市天气'
      ],
      caseStudy: {
        problem: '普通天气应用只告诉你“今天有雨”，却说不清“下班前这半小时会不会下”。想做一个既好看、又能给出未来 2 小时分钟级降水趋势，并且打开前不浪费任何网络请求的天气卡片。',
        approach: [
          '以当前城市为中心组装 Open-Meteo 请求：current、hourly、daily、minutely_15 与 air-quality 分开按需请求；启动时只读本地缓存，真正打开 Morrow 才发请求。',
          '把 minutely_15 的 8 个 15 分钟槽解析成统一结构（时间、降水概率、降水量、天气码），按概率阈值生成一句人话趋势，并在概率 ≥55% 或降水量 ≥0.2mm 时推送一次去重通知。',
          '天气状态映射为整页 CSS 变量（天空渐变、云层、雨雪雾粒子、日夜色），同一份数据同时驱动主卡片、桌面小组件、动态氛围壁纸与任务栏天气。',
          '缓存带 schema 版本号与 3 分钟新鲜度判断：字段升级自动失效旧缓存，离线时回退最近一次真实缓存并标注来源，不绘制估算数值。'
        ],
        tradeoffs: [
          { gave: '一次请求拿全所有数据', got: '把分钟级降水、空气质量与全国视图拆成按需请求，首屏请求数从多次降为 0，打开 Morrow 后只发当前城市所需请求。' },
          { gave: '自建天气数据源', got: '直接对接 Open-Meteo 免费接口，数据真实、无需密钥；代价是必须处理跨域失败、限流与缓存陈旧。' },
          { gave: '一次请求 16 天全部要素，慢到转圈', got: '保留 16 天逐日与 72 小时逐小时，但把 minutely_15 从 1,632 条裁剪到 12 条、过去小时清零，单次响应从约 76 KB 降到约 10 KB；主天气与空气质量再拆成独立请求，实测稳定在 1 秒内出结果，失败才自动重试。' }
        ],
        snippet: {
          lang: 'JavaScript', title: '解析 minutely_15：未来 2 小时、每 15 分钟一格', file: 'morrow-minutely.js',
          code: `const mi = (json && json.minutely_15) || {};
const miTimes = Array.isArray(mi.time) ? mi.time : [];
const miPrec = Array.isArray(mi.precipitation) ? mi.precipitation : [];
const miProb = Array.isArray(mi.precipitation_probability) ? mi.precipitation_probability : [];
const baseMs = Date.parse(current.time) || Date.now();
const minutely = [];

for (let i = 0; i < miTimes.length && minutely.length < 8; i++) {
  const ts = Date.parse(String(miTimes[i]));
  if (!Number.isFinite(ts) || ts < baseMs - 20 * 60000) continue;
  const pv = rawNum(miPrec[i]);
  const pvProb = rawNum(miProb[i]);
  minutely.push({
    time: String(miTimes[i]).slice(11, 16),
    ts,
    precip: Number.isFinite(pv) ? Math.max(0, pv) : 0,
    prob: Number.isFinite(pvProb) ? clamp(Math.round(pvProb), 0, 100) : 0
  });
}`
        },
        shot: 'assets/works/morrow.webp',
        shotCaption: 'Morrow 轻天气实拍（窗口最大化）：邢台实时天气、7 天预报、逐小时曲线与底部未来 2 小时分钟级降水条（Open-Meteo 实时数据）'
      },
      art: `
        <span class="cover-chip">设计实验</span><span class="cover-year">2026</span>
        <span class="morrow-sun" aria-hidden="true"></span>
        <span class="cloud cloud-a" aria-hidden="true"></span><span class="cloud cloud-b" aria-hidden="true"></span>
        <div class="mor-card" aria-hidden="true">
          <div class="mor-loc"><i></i>河北 · 邢台</div>
          <div class="mor-temp">18<span>°</span></div>
          <div class="mor-desc">晴间多云 · 适合出门走走</div>
          <div class="mor-mini">
            <div><small>体感</small><b>17°</b></div>
            <div><small>湿度</small><b>46%</b></div>
            <div><small>风力</small><b>2级</b></div>
          </div>
        </div>
        <div class="mor-side" aria-hidden="true">
          <div class="mor-hour"><small>现在</small><b>18°</b></div>
          <div class="mor-hour"><small>14:00</small><b>20°</b></div>
          <div class="mor-hour"><small>17:00</small><b>16°</b></div>
        </div>`
    }
  ];

  const SKILLS = [
    { name: 'HTML 结构', short: 'HTML', value: 78, icon: 'code', desc: '语义化标签 · 页面骨架 · 可访问性意识' },
    { name: 'CSS 与布局', short: 'CSS', value: 72, icon: 'palette', desc: 'Flex / Grid · 响应式 · 玻璃质感与动效' },
    { name: 'JavaScript', short: 'JS', value: 52, icon: 'terminal', desc: 'DOM 交互 · 事件逻辑 · 正在补齐基础' },
    { name: '交互与界面', short: '界面', value: 58, icon: 'compass', desc: '信息层级 · 动效节奏 · 从使用场景出发' },
    { name: '工具与协作', short: '工具', value: 42, icon: 'layers', desc: 'Git 起步中 · 设计工具 · 把反馈变成改动' },
    { name: '学习与好奇', short: '好奇', value: 88, icon: 'bulb', desc: '拆解问题 · 主动查文档 · 先做出来再优化' }
  ];
  const UNLOCKING = ['Git & GitHub', '组件化思维', '动效设计', '英文文档阅读', '把想法说清楚'];

  const TIMELINE = [
    { date: '2026.09', title: '新的起点', tag: '起点', now: false, text: '走进大学，成为软件技术专业的一名大一新生。第一次认真思考：除了应付考试，我到底想用这门专业做出什么？', chips: ['软件技术', '大一上', '新的开始'] },
    { date: '2026.10', title: '写下第一行界面', tag: '打基础', now: false, text: '从最基础的标签、盒模型和布局开始，第一次发现原来屏幕上每一块留白、每一个圆角，都可以被自己亲手写出来。', chips: ['HTML', 'CSS', '响应式布局'] },
    { date: '2026.11', title: '做完第一个小作品', tag: '从想法到成品', now: false, text: '开始把零散的练习整理成完整的小项目：先画结构，再调视觉，最后补上交互。慢慢明白，“做完”比“想到”更重要。', chips: ['JavaScript', '界面设计', '完整项目'] },
    { date: '2026.12 · NOW', title: '个人空间 2.0 上线', tag: '现在', now: true, text: '把大一上的碎片整理成一座可以“打开窗口”的数字桌面：作品集不只有封面，Lumen、Flow、Morrow、Orbit、Pulse、霓虹崩解与 MONO Web IDE 都能直接打开使用；还内嵌了浏览器、记事本与完整的桌面交互。', chips: ['Windows 11 桌面', '可体验作品', '持续迭代'] },
    { date: '2027 →', title: '下一站：更深的 JavaScript', tag: '计划中', now: false, text: '继续打牢基础，学习 Git 与前端工程化，尝试更多真实可用的小工具。也希望能和志同道合的同学，一起做点真正被人使用的东西。', chips: ['JavaScript 进阶', 'Git / 工程化', '团队协作'] }
  ];

  /* =========================================================
     Renderers
     ========================================================= */
  function renderAbout() {
    return `
      <div class="about-app">
        <div class="about-copy">
          <div class="kicker"><i></i>HELLO, WORLD <span>/</span> 2026</div>
          <h1 class="about-hello">
            <span data-i18n-en="Hi, I'm">你好，我是</span>
            <strong class="about-name">朱嘉硕<span class="name-dot">.</span></strong>
          </h1>
          <div class="about-latin">ZHU JIASHUO <i></i> SOFTWARE TECHNOLOGY</div>
          <p class="about-tagline" data-i18n-en="Turning curiosity into code,<br>and ideas into <span class=&quot;grad-text&quot;>work you can see</span>.">把好奇心写成代码，<br>把想法做成<span class="grad-text">能被看见</span>的作品。</p>
          <div class="about-actions">
            <button class="btn btn-primary" type="button" data-open="works">${icon('grid')}<span>查看作品集</span>${icon('arrow-right')}</button>
            <button class="btn btn-glass" type="button" data-action="download-resume">${icon('download')}<span>下载简历</span></button>
            <button class="btn btn-glass" type="button" data-action="copy-email">${icon('copy')}<span>复制邮箱</span></button>
            <button class="btn btn-glass btn-ico" type="button" data-open="contact" aria-label="打开联系我" title="联系我">${icon('mail')}</button>
          </div>
          <div class="about-contact" aria-label="联系方式快捷入口">
            <div class="hr-chip">
              ${icon('mail')}
              <b><em>EMAIL</em><span>${EMAIL}</span></b>
              <button class="hr-chip-copy" type="button" data-action="copy-email">复制</button>
            </div>
            <div class="hr-chip">
              ${icon('github')}
              <b><em>GITHUB</em><span>ziuo225/ziuo225.github.io</span></b>
              <button class="hr-chip-copy" type="button" data-action="copy-github-url" title="复制仓库地址">复制</button>
              <a class="hr-chip-copy" href="${GITHUB_URL}" target="_blank" rel="noopener">打开</a>
            </div>
          </div>
          <div class="about-meta">
            <div class="about-socials">
              <a class="social-btn" href="${GITHUB_URL}" target="_blank" rel="noopener" aria-label="GitHub 仓库" title="GitHub · ziuo225/ziuo225.github.io">${icon('github')}</a>
              <a class="social-btn" href="mailto:${EMAIL}" aria-label="发送邮件" title="发邮件 · ${EMAIL}">${icon('mail')}</a>
            </div>
          </div>
        </div>
        <div class="about-visual" aria-hidden="true">
          <span class="av-glow"></span>
          <span class="av-dots"></span>
          <div class="profile-card">
            <div class="pc-top"><span class="pc-status"><i></i>ONLINE · 开放交流</span><span class="pc-year">2026</span></div>
            <div class="pc-ava">朱</div>
            <div class="pc-name">朱嘉硕</div>
            <div class="pc-role">Software Technology · Freshman</div>
            <div class="pc-loc">${icon('pin')}中国 · 河北 · 邢台</div>
            <div class="pc-stats">
              <div><b>${pad2(PROJECTS.length)}</b><small>可体验作品</small></div>
              <div><b>06</b><small>能力维度</small></div>
              <div><b>05</b><small>持续迭代中</small></div>
            </div>
            <div class="pc-strip">${icon('sparkles')}<span>霓虹崩解 v14.0 与 MONO Web IDE 已上线，${PROJECTS.length} 件作品即点即玩。</span></div>
          </div>
          <div class="code-float">
            <div class="cf-head"><span class="cf-dots"><i></i><i></i><i></i></span>profile.js</div>
            <pre><span class="c-key">const</span> ZIUO = {
  role: <span class="c-str">"software student"</span>,
  base: <span class="c-str">"Xingtai, Hebei"</span>,
  focus: [<span class="c-str">"UI"</span>, <span class="c-str">"Web"</span>, <span class="c-str">"Curiosity"</span>],
  status: () =&gt; <span class="c-str">"building in public"</span> <span class="c-dim">// 2026</span>
};</pre>
          </div>
          <div class="orbit-chip oc-1">${icon('bulb')}好奇驱动</div>
          <div class="orbit-chip oc-2">${icon('sparkles')}先做出来，再优化</div>
        </div>
      </div>`;
  }

  function projectCardHTML(project, index) {
    return `
      <article class="proj-card work-card" tabindex="0" role="button" data-open-project="${project.id}" data-category="${project.categoryKey}" aria-label="打开作品：${esc(project.title)}" style="--i:${index}">
        <div class="work-visual cover-${project.id}">${project.art}</div>
        <div class="proj-row">
          <div class="proj-text">
            <h3>${esc(project.title)}</h3>
            <p class="proj-desc">${esc(project.subtitle)}</p>
            <div class="proj-meta"><span>${esc(project.category)}</span><i>·</i><span>${project.year}</span>${isLiveProject(project.id) ? '<b class="proj-live"><em></em>可体验</b>' : ''}</div>
          </div>
          <span class="proj-go" aria-hidden="true">${icon('arrow-up-right')}</span>
        </div>
      </article>`;
  }

  function renderWorks() {
    const nav = CATEGORIES.map((cat) => {
      const count = cat.key === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.categoryKey === cat.key).length;
      return `<button class="exp-link${cat.key === 'all' ? ' is-active' : ''}" type="button" data-filter-btn="${cat.key}">${icon(cat.icon)}<span>${cat.label}</span><em>${count}</em></button>`;
    }).join('');
    const cards = PROJECTS.map(projectCardHTML).join('');
    return `
      <div class="explorer" id="explorer" data-view="grid">
        <aside class="exp-side" aria-label="作品分类">
          <div class="exp-side-title">作品集</div>
          <nav class="exp-nav">${nav}</nav>
          <div class="exp-sep"></div>
          <div class="exp-side-title">快速访问</div>
          <nav class="exp-nav">
            <button class="exp-link exp-quick" type="button" data-open="about">${icon('user')}<span>关于我</span></button>
            <button class="exp-link exp-quick" type="button" data-open="skills">${icon('layers')}<span>能力图谱</span></button>
            ${isGuestMode() ? '' : `<button class="exp-link exp-quick" type="button" data-open="journey">${icon('clock')}<span>成长足迹</span></button>`}
            <button class="exp-link exp-quick" type="button" data-open="contact">${icon('mail')}<span>联系我</span></button>
          </nav>
          <div class="exp-storage">
            <div class="es-head"><span>灵感存储</span><b>${PROJECTS.length} / 24</b></div>
            <div class="es-bar"><i style="width:${(PROJECTS.length / 24 * 100).toFixed(2)}%"></i></div>
            <small>概念作品 · 持续更新中</small>
          </div>
        </aside>
        <section class="exp-main-wrap" aria-label="作品列表">
          <header class="exp-toolbar">
            <div class="exp-crumb">${icon('folder')}<span>作品集</span><i>/</i><b id="worksCrumb">全部作品</b><em id="worksCount">${PROJECTS.length} 个项目</em></div>
            <div class="exp-tools">
              <label class="exp-search" id="worksSearchWrap">
                ${icon('search')}
                <input id="worksSearch" type="text" placeholder="搜索作品…" autocomplete="off" spellcheck="false" aria-label="搜索作品">
                <button id="worksSearchClear" type="button" aria-label="清空搜索">${icon('close')}</button>
              </label>
              <button class="exp-present" type="button" data-action="project-present" title="全屏演示作品" aria-label="进入作品全屏演示模式">${icon('monitor')}<span>演示模式</span></button>
              <div class="exp-view-toggle" role="group" aria-label="视图切换">
                <button type="button" data-view-btn="grid" class="is-active" aria-label="网格视图" title="网格视图">${icon('grid')}</button>
                <button type="button" data-view-btn="list" aria-label="列表视图" title="列表视图">${icon('list')}</button>
              </div>
            </div>
          </header>
          <div class="exp-main" id="worksGrid">
            <div class="exp-grid" id="worksCards">${cards}</div>
            <div class="exp-empty" id="worksEmpty">
              <span class="icon-tile">${icon('search')}</span>
              <b>没有找到匹配的作品</b>
              <p>换一个关键词试试，或者回到全部作品。</p>
              <button class="btn btn-glass btn-sm" type="button" data-action="clear-works-filter">清除筛选</button>
            </div>
          </div>
        </section>
      </div>`;
  }

  function renderProjectCase(project) {
    const cs = project.caseStudy;
    if (!cs) return '';
    const shot = cs.shot && cs.shot.indexOf('__SHOT_') !== 0 ? cs.shot : '';
    const img = shot
      ? `<img src="${shot}" alt="${esc(cs.shotCaption || project.title + ' 界面截图')}" loading="lazy" decoding="async">`
      : `<div class="pj-case-shot-fallback">${icon('monitor')}<span>${esc(project.title)} 实拍截图待嵌入</span></div>`;
    return `
      <section class="pj-case" aria-label="案例复盘">
        <div class="pj-case-head">
          <div class="kicker"><i></i>CASE STUDY <span>/</span> 案例复盘</div>
          <h2>${esc(project.title)} 是怎么做出来的</h2>
          <p>从真实问题出发，把设计决策、实现要点、踩过的取舍和关键代码摆在一页里。</p>
        </div>
        <div class="pj-case-grid">
          <div class="pj-case-main">
            <div class="pj-case-block">
              <h3><span>01</span>问题是什么</h3>
              <p class="pj-case-problem">${esc(cs.problem)}</p>
            </div>
            <div class="pj-case-block">
              <h3><span>02</span>实现要点</h3>
              <ol class="pj-approach">${cs.approach.map((text, i) => `<li><i>${pad2(i + 1)}</i><p>${esc(text)}</p></li>`).join('')}</ol>
            </div>
            <figure class="pj-case-shot${shot ? '' : ' is-empty'}">${img}<figcaption>${esc(cs.shotCaption || '')}</figcaption></figure>
          </div>
          <div class="pj-case-side">
            <div class="pj-case-block">
              <h3><span>03</span>难点与取舍</h3>
              <ul class="pj-tradeoffs">${cs.tradeoffs.map((t) => `<li><em>放弃</em><b>${esc(t.gave)}</b><span>${esc(t.got)}</span></li>`).join('')}</ul>
            </div>
            <div class="pj-case-block pj-case-code">
              <div class="pj-code-head">
                <div><small>关键源码 · ${esc(cs.snippet.file)}</small><b>${esc(cs.snippet.title)}</b></div>
                <button class="pj-copy-code" type="button" data-action="copy-case-code">${icon('copy')}<span>复制</span></button>
              </div>
              <pre><code>${esc(cs.snippet.code)}</code></pre>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderProject(project) {
    const index = PROJECTS.findIndex((p) => p.id === project.id);
    return `
      <div class="project-app">
        <div class="pj-preview">
          <div class="pj-cover">
            <div class="work-visual cover-${project.id} modal-cover-visual">${project.art}</div>
          </div>
          <div class="pj-facts">
            <div><small>ROLE / 角色</small><b>${esc(project.role)}</b></div>
            <div><small>TIME / 时间</small><b>${esc(project.duration)}</b></div>
            <div><small>TOOLS / 工具</small><b>${esc(project.tools.join(' · '))}</b></div>
          </div>
          <div class="pj-tags">${project.tags.map((tag) => `<span>${esc(tag)}</span>`).join('')}</div>
        </div>
        <div class="pj-info">
          <div class="kicker"><i></i>SELECTED WORK <span>/</span> ${pad2(index + 1)} — ${project.year}</div>
          <h1>${esc(project.title)}</h1>
          <p class="pj-sub">${esc(project.subtitle)}</p>
          <p class="pj-desc">${esc(project.desc)}</p>
          <div class="pj-highlights">
            <h4>设计亮点 <span>HIGHLIGHTS</span></h4>
            <ol>${project.highlights.map((text, i) => `<li><i>${pad2(i + 1)}</i><p>${esc(text)}</p></li>`).join('')}</ol>
          </div>
          <div class="pj-foot">
            <div class="pj-actions">
              ${isLiveProject(project.id) ? `<button class="btn btn-primary btn-sm btn-project-live" type="button" data-open="${project.id}">${icon(LIVE_PROJECT_CTA[project.id][0])}<span>${LIVE_PROJECT_CTA[project.id][1]}</span></button>` : ''}
              <button class="btn btn-glass btn-sm" type="button" data-action="project-present">${icon('monitor')}<span>全屏演示</span></button>
              <button class="btn ${isLiveProject(project.id) ? 'btn-glass' : 'btn-primary'} btn-sm" type="button" data-open="works">${icon('grid')}<span>打开全部作品</span></button>
            </div>
            <div class="pj-pager">
              <button type="button" data-action="project-prev" aria-label="上一个作品" title="上一个作品">${icon('chevron-left')}</button>
              <span>${index + 1} / ${PROJECTS.length}</span>
              <button type="button" data-action="project-next" aria-label="下一个作品" title="下一个作品">${icon('chevron-right')}</button>
            </div>
          </div>
        </div>
        ${renderProjectCase(project)}
      </div>`;
  }

  function renderSkills() {
    const rows = SKILLS.map((skill, i) => `
      <button class="skill-row" type="button" data-axis="${i}">
        <span class="skill-idx">${pad2(i + 1)}</span>
        <span class="skill-ico">${icon(skill.icon)}</span>
        <span class="skill-copy"><strong>${skill.name}</strong><small>${skill.desc}</small></span>
        <span class="skill-meter" aria-hidden="true"><i style="--v:${skill.value}%"></i></span>
      </button>`).join('');
    return `
      <div class="skills-app">
        <div class="sk-left">
          <div class="kicker"><i></i>TOOLBOX <span>/</span> 能力星图</div>
          <h2>正在把基础，<br>一块块变成<span class="grad-text">手感</span>。</h2>
          <p class="sk-lead">比起给自己贴标签，我更愿意把能力看成一张持续生长的星图：知道自己在哪儿，也知道下一步想往哪里走。</p>
          <div class="sk-list" id="skillList">${rows}</div>
          <div class="sk-unlock"><span>正在解锁 →</span>${UNLOCKING.map((item) => `<span class="chip"><i></i>${item}</span>`).join('')}</div>
        </div>
        <aside class="radar-panel" aria-label="能力雷达图">
          <div class="radar-head">
            <span class="kicker">SKILL RADAR</span>
            <div class="radar-readout" id="radarReadout">悬停 / 点击条目<br>查看对应维度</div>
          </div>
          <svg class="radar-svg" id="radarSvg" viewBox="0 0 360 312" role="img" aria-label="能力自评雷达图：HTML 结构 78，CSS 与布局 72，JavaScript 52，交互与界面 58，工具与协作 42，学习与好奇 88"></svg>
          <p class="radar-note">* 自评仅作展示，会随着学习持续更新，不是绝对标准。</p>
        </aside>
      </div>`;
  }

  function renderJourney() {
    const items = TIMELINE.map((item) => `
      <div class="jr-item${item.now ? ' is-now' : ''}">
        <time class="jr-date">${item.date}</time>
        <span class="jr-rail" aria-hidden="true"><i class="jr-dot"></i></span>
        <div class="jr-card">
          <div class="jr-head"><h3>${item.title}</h3><span class="jr-tag">${item.tag}</span></div>
          <p>${item.text}</p>
          <div class="jr-tags">${item.chips.map((chip) => `<span>${chip}</span>`).join('')}</div>
        </div>
      </div>`).join('');
    return `
      <div class="journey-app">
        <aside class="jr-side">
          <div class="kicker"><i></i>JOURNEY <span>/</span> 成长足迹</div>
          <h2>故事才写到<br>第一页。</h2>
          <p>大一上学期像是一个“开机画面”：开始认识专业，开始把课堂里的知识变成能跑起来的东西，也开始认真想——未来想成为什么样的创作者。</p>
          <div class="jr-quote">“先完成，再完美；<br>先动手，再等灵感。”</div>
          <div class="jr-progress"><span>2026 · 大一上</span><div><i></i></div><span>2027 →</span></div>
        </aside>
        <div class="jr-timeline" aria-label="成长时间线">${items}</div>
      </div>`;
  }

  function renderContact() {
    return `
      <div class="contact-app">
        <div class="ct-copy">
          <div class="kicker"><i></i>CONTACT <span>/</span> 联系我</div>
          <h2 data-i18n-en="Have an idea?<br>Let’s build <span class=&quot;grad-text&quot;>it together</span>.">有想法，<br>就一起<span class="grad-text">做出来</span>。</h2>
          <p data-i18n-en="Whether it's a course project, a club website, or a random little idea — you're welcome to reach out. I'm still learning, but I'll take every collaboration seriously.">无论是课程项目、社团网站，还是某个突然冒出来的小点子，都欢迎来找我聊聊。我可能还在学习，但很愿意认真对待每一次合作。</p>
          <div class="ct-mailcard">
            <span class="icon-tile is-ink">${icon('mail')}</span>
            <div><small>EMAIL · 来信请寄</small><b>${EMAIL}</b></div>
            <button class="btn btn-glass btn-sm" type="button" data-action="copy-email">${icon('copy')}<span>复制</span></button>
          </div>
          <div class="ct-quick-actions">
            <button class="btn btn-glass btn-sm" type="button" data-action="copy-vcard">${icon('user')}<span>复制我的名片</span></button>
            <button class="btn btn-glass btn-sm" type="button" data-action="download-resume">${icon('download')}<span>下载简历</span></button>
            <button class="btn btn-glass btn-sm" type="button" data-action="copy-github-url">${icon('github')}<span>复制仓库地址</span></button>
          </div>
          <div class="ct-socials">
            <button type="button" data-action="social" data-social="GitHub">${icon('github')}<span>GitHub 仓库</span>${icon('arrow-up-right')}</button>
            <a class="ct-linkbtn" href="${GITHUB_URL}" target="_blank" rel="noopener">${icon('external')}<span>浏览源码</span></a>
          </div>
          <p class="ct-note">* 我的邮箱是 ${EMAIL}，GitHub 仓库里是这个个人空间的全部源码，欢迎 Star、提 Issue，或直接来信聊聊合作与实习机会。</p>
        </div>
        <div class="ct-card">
          <div class="ctc-head">
            <span class="kicker">NEW MESSAGE <span>/</span> 写封信</span>
            <span class="ctc-badge"><i></i>开放交流中</span>
          </div>
          <form class="ct-form" id="contactForm" novalidate>
            <label><span>怎么称呼你</span><input name="name" type="text" placeholder="你的名字或昵称" maxlength="24" autocomplete="name" required></label>
            <label><span>怎么联系你</span><input name="email" type="email" placeholder="name@example.com" maxlength="60" autocomplete="email" required></label>
            <label><span>想聊点什么</span><textarea name="message" rows="3" placeholder="一个课程项目、一个网站，或者只是一个突然冒出来的小点子…" maxlength="600" required></textarea></label>
            <button class="btn btn-primary ct-send" type="submit">${icon('send')}<span>生成并复制信件</span>${icon('arrow-right')}</button>
            <small class="ct-form-note">信件只在本机生成并自动复制，不会上传到任何服务器；收件人是 ${EMAIL}。随后可去 QQ 邮箱粘贴发送、下载 .eml 或交给邮件客户端。</small>
          </form>
          <div class="ct-success" hidden>
            <span class="ok-orb">${icon('check')}</span>
            <h3>信已经准备好了。</h3>
            <p id="ctSuccessText">已自动复制到剪贴板，去 QQ 邮箱粘贴就能发出；也可以下载 .eml 文件，用任意邮件客户端打开。收件人：${EMAIL}</p>
            <div class="ct-success-actions">
              <a class="btn btn-primary btn-sm" id="ctOpenQQ" href="https://mail.qq.com/" target="_blank" rel="noopener">${icon('external')}<span>去 QQ 邮箱写信</span></a>
              <button class="btn btn-glass btn-sm" type="button" data-action="copy-letter">${icon('copy')}<span>复制信件</span></button>
              <button class="btn btn-glass btn-sm" type="button" data-action="download-letter">${icon('download')}<span>下载 .eml</span></button>
              <a class="btn btn-glass btn-sm" id="ctOpenMail" href="mailto:${EMAIL}">${icon('mail')}<span>打开邮件客户端</span></a>
              <button class="btn btn-glass btn-sm" type="button" data-action="save-letter">${icon('notepad')}<span>存到记事本</span></button>
              <button class="btn btn-glass btn-sm" type="button" data-action="reset-contact">${icon('refresh')}<span>再写一封</span></button>
            </div>
            <p class="ct-success-note">如果没有任何弹窗，说明这台设备没有配置默认邮件客户端——复制信件粘贴到 <a href="https://mail.qq.com/" target="_blank" rel="noopener">mail.qq.com</a> 或下载 .eml 最稳妥。</p>
          </div>
        </div>
      </div>`;
  }

  function switchRow(key, title, desc) {
    return `<div class="set-row">
      <div class="set-row-text"><b>${title}</b><small>${desc}</small></div>
      <button class="switch" type="button" role="switch" data-setting="${key}" aria-checked="true" aria-label="${title}"></button>
    </div>`;
  }

  function renderSettings() {
    const themeCards = ['light', 'dusk'].map((key) => `
      <button class="theme-card" type="button" data-set-theme="${key}" aria-pressed="false">
        <span class="tc-preview tc-${key === 'light' ? 'light' : 'dark'}"><i class="tw"></i><i class="tb"></i><i class="tl"></i><i class="tl2"></i></span>
        <span><b>${THEME_INFO[key].name}</b><small>${THEME_INFO[key].desc}</small></span>
      </button>`).join('');
    const wpCards = Object.keys(WALLPAPER_INFO).map((key) => `
      <button class="wp-card" type="button" data-set-wallpaper="${key}" aria-pressed="false">
        <span class="wc-thumb" data-wp="${key}"></span><span>${WALLPAPER_INFO[key].name}</span>
      </button>`).join('');
    return `
      <div class="settings-app">
        <aside class="set-side">
          <div class="set-user"><span class="ava">朱</span><div><b>朱嘉硕</b><small>本机演示锁屏 · 非安全帐户</small></div></div>
          <nav class="set-nav" aria-label="设置分类">
            <button type="button" data-set-tab="personal" class="is-active">${icon('palette')}<span>个性化</span></button>
            <button type="button" data-set-tab="system">${icon('monitor')}<span>系统</span></button>
            <button type="button" data-set-tab="data">${icon('layers')}<span>数据</span></button>
            <button type="button" data-set-tab="about">${icon('info')}<span>关于本机</span></button>
          </nav>
          <div class="set-side-foot"><b>ZIUO OS 11</b>Personal OS · Build 2026.12</div>
        </aside>
        <section class="set-main" id="setMain" aria-live="polite">
          <div class="set-pane is-active" data-pane="personal">
            <h2>个性化</h2>
            <p class="set-lead">让这个空间更像你。所有设置都会保存在这台设备上，也会同步到桌面、任务栏和每个窗口。</p>
            <div class="set-preview">
              <div class="set-mini" aria-hidden="true"><span class="mw"><i></i><b></b><b></b></span><span class="mtb"></span></div>
              <div class="set-preview-info">
                <b id="setPreviewTitle">晨雾白 · 晨雾壁纸</b>
                <p>当前使用晨雾白模式。窗口、任务栏与菜单共享同一套黑、白、灰与透明玻璃材质。</p>
                <span class="chip is-glass" id="setPreviewChip">浅色模式</span>
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>语言与地区</h3><small>中文 / English 切换核心界面文案；作品正文与案例复盘暂保留中文</small></div>
              <div class="set-rows">
                <div class="set-row">
                  <div class="set-row-text"><b>界面语言</b><small>切换锁屏、访客栏、关于、作品集、联系与设置等核心文案，不影响本地数据</small></div>
                  <div class="set-size" data-lang-set role="radiogroup" aria-label="界面语言">
                    <button type="button" role="radio" data-set-lang="zh" aria-checked="true">中文</button>
                    <button type="button" role="radio" data-set-lang="en" aria-checked="false">EN</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>选择模式</h3><small>浅色或深色，随你此刻的心情</small></div>
              <div class="theme-grid">${themeCards}</div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>壁纸</h3><small>四种黑白灰的雾面质感，也可以用自己的图片</small></div>
              <div class="wp-grid">${wpCards}</div>
              <div class="wp-custom-slot" id="wpCustomSlot"></div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>锁屏壁纸</h3><small>默认跟随桌面壁纸与主题，和站内风格保持一致；也可以上传自己的图片</small></div>
              <div class="lockwp-slot" id="lockWpSlot"></div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>材质与动效</h3><small>可以随时关掉，让画面更安静</small></div>
              <div class="set-rows">
                ${switchRow('glass', '透明效果', '窗口、任务栏与菜单使用液态玻璃材质')}
                <div class="set-row set-row-range">
                  <div class="set-row-text"><b>任务栏透明度</b><small>拖动滑块调整任务栏底色的通透程度：0% 完全不透明，100% 完全通透；默认跟随当前模式</small></div>
                  <div class="set-opacity">
                    ${icon('layers')}
                    <input type="range" id="tbOpacityRange" data-taskbar-opacity min="0" max="100" step="1" value="54" aria-label="任务栏透明度">
                    <output id="tbOpacityOut" for="tbOpacityRange">54%</output>
                    <button class="set-opacity-reset" type="button" data-action="reset-taskbar-opacity" title="恢复当前模式的默认透明度" aria-label="恢复默认任务栏透明度">${icon('refresh')}</button>
                  </div>
                </div>
                ${switchRow('ambient', '动态氛围壁纸', '跟随本地时间与 Morrow 实时天气，叠加晨昏光影与雨、雪、雾粒子；自定义背景图时自动让位')}
                ${switchRow('motion', '动态光效', '窗口、菜单与按钮保持柔和流畅的过渡动画')}
                ${switchRow('perfMode', '性能模式', '关闭玻璃模糊、壁纸粒子与重阴影，优先保证低配设备或远控环境流畅')}
                ${switchRow('uiSound', '系统音效', '解锁、打开关闭窗口与切换开关时播放轻微合成提示音，音量跟随快速设置')}
                ${switchRow('welcome', '开机欢迎提示', '进入桌面时显示一次简短的欢迎提醒')}
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>桌面图标</h3><small>大小、排列与网格对齐，和右键「查看」实时同步</small></div>
              <div class="set-rows">
                <div class="set-row">
                  <div class="set-row-text"><b>图标大小</b><small>大图标、中等图标或小图标，桌面名称与图标同步缩放</small></div>
                  <div class="set-size" role="radiogroup" aria-label="桌面图标大小">
                    <button type="button" role="radio" aria-checked="false" data-icon-size-set="lg">大</button>
                    <button type="button" role="radio" aria-checked="true" data-icon-size-set="md">中</button>
                    <button type="button" role="radio" aria-checked="false" data-icon-size-set="sm">小</button>
                  </div>
                </div>
                ${switchRow('autoArrange', '自动排列图标', '图标自动按列排满桌面；关闭后可以自由拖动')}
                ${switchRow('alignGrid', '将图标与网格对齐', '拖动图标后平滑吸附到最近的网格位置')}
                ${switchRow('icons', '显示桌面图标', '关闭后桌面图标隐藏，进入专注模式')}
              </div>
            </div>
          </div>

          <div class="set-pane" data-pane="system">
            <h2>系统</h2>
            <p class="set-lead">调节这个空间的响应方式。所有选项都是即时生效的，不需要保存或重启。</p>
            <div class="set-stat-grid">
              <div class="set-stat"><small>DISPLAY</small><b data-stat="resolution">1440 × 900</b><span>当前窗口</span></div>
              <div class="set-stat"><small>THEME</small><b data-stat="theme">晨雾白</b><span>当前模式</span></div>
              <div class="set-stat"><small>MOTION</small><b data-stat="motion">已开启</b><span>动态光效</span></div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>窗口与交互</h3><small>像使用一台真正的 Windows 11 电脑</small></div>
              <div class="set-rows">
                ${switchRow('snap', '窗口贴靠', '拖动窗口到屏幕上边缘时弹出 8 种贴靠布局，悬停最大化按钮也可选择；相邻贴靠窗口的交界处可拖动同时调整两侧大小')}
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>键盘快捷键</h3><small>记住这几个，桌面会更顺手</small></div>
              <div class="set-rows">
                <div class="set-keyrow"><span>打开命令中心（搜索、动作、计算）</span><div><span class="kbd">Ctrl</span><span>+</span><span class="kbd">K</span></div></div>
                <div class="set-keyrow"><span>切换已打开的窗口</span><div><span class="kbd">Ctrl</span><span>+</span><span class="kbd">&#96;</span></div></div>
                <div class="set-keyrow"><span>打开快捷键与手势指南</span><div><span class="kbd">?</span></div></div>
                <div class="set-keyrow"><span>新建桌面文件夹</span><div><span class="kbd">Ctrl</span><span>+</span><span class="kbd">Shift</span><span>+</span><span class="kbd">N</span></div></div>
                <div class="set-keyrow"><span>最大化 / 还原当前窗口</span><div><span class="kbd">双击标题栏</span></div></div>
                <div class="set-keyrow"><span>分屏贴靠</span><div><span class="kbd">拖到屏幕上 / 左 / 右边缘</span></div></div>
                <div class="set-keyrow"><span>切换图标大小（大 / 中 / 小）</span><div><span class="kbd">Ctrl</span><span>+</span><span class="kbd">Shift</span><span>+</span><span class="kbd">2 / 3 / 4</span></div></div>
                <div class="set-keyrow"><span>刷新桌面</span><div><span class="kbd">F5</span></div></div>
                <div class="set-keyrow"><span>关闭浮层或当前面板</span><div><span class="kbd">Esc</span></div></div>
              </div>
              <div class="sys-actions">
                <button class="btn btn-glass btn-sm" type="button" data-action="shortcut-guide">${icon('monitor')}<span>打开快捷键与手势指南</span></button>
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>桌面小组件</h3><small>默认关闭，按需开启；开启后可在桌面拖动、切换内容与尺寸</small></div>
              <div class="set-rows">
                <div class="set-row">
                  <div class="set-row-text"><b>Morrow · 天气</b><small>当前天气、逐小时或未来 7 天；数据实时来自 Open-Meteo（请求已精简，主天气与空气质量独立加载）</small></div>
                  <button class="switch" type="button" role="switch" data-action="toggle-desk-widget" data-dw="weather" aria-checked="${dwIsOn('weather') ? 'true' : 'false'}" aria-label="桌面天气小组件"></button>
                </div>
                <div class="set-row">
                  <div class="set-row-text"><b>Lumen · 学习</b><small>今日已学、本周节奏或专注数据，与学习仪表盘保持同步</small></div>
                  <button class="switch" type="button" role="switch" data-action="toggle-desk-widget" data-dw="study" aria-checked="${dwIsOn('study') ? 'true' : 'false'}" aria-label="桌面学习小组件"></button>
                </div>
                <div class="set-row">
                  <div class="set-row-text"><b>今日待办</b><small>与 Flow 任务清单共用数据，可添加、勾选、删除与拖拽排序</small></div>
                  <button class="switch" type="button" role="switch" data-action="toggle-desk-widget" data-dw="todo" aria-checked="${dwIsOn('todo') ? 'true' : 'false'}" aria-label="桌面待办小组件"></button>
                </div>
                <div class="set-row">
                  <div class="set-row-text"><b>系统状态 · 实测面板</b><small>实时 FPS、打开窗口数、本机存储占用、天气更新时间与在线状态，全部来自浏览器运行时测量</small></div>
                  <button class="switch" type="button" role="switch" data-action="toggle-desk-widget" data-dw="system" aria-checked="${dwIsOn('system') ? 'true' : 'false'}" aria-label="桌面系统状态小组件"></button>
                </div>
              </div>
              <div class="sys-actions" style="margin-top:10px">
                <button class="btn btn-glass btn-sm" type="button" data-action="desk-widgets-all" data-dw-all="1">${icon('layout')}<span>全部显示到桌面</span></button>
                <button class="btn btn-glass btn-sm" type="button" data-action="desk-widgets-all" data-dw-all="0">${icon('close')}<span>全部关闭</span></button>
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>展示与数据</h3><small>访客展示模式与全站备份，数据只保存在本机</small></div>
              <div class="set-rows">
                <div class="set-row">
                  <div class="set-row-text"><b>访客 / 展示模式</b><small>开放关于我、作品集、能力图谱、联系我，以及全部 ${PROJECTS.length} 件可体验作品；自动隐藏个人应用、桌面文件与小组件，访客操作只保存在当前浏览器。演示入口用于分享展示与锁屏仪式感，不是隐私安全边界；退出访客需演示密码</small></div>
                  <div class="bk-row-actions"><button class="btn btn-glass btn-sm" type="button" data-action="toggle-guest">${icon('eye')}<span>切换访客模式</span></button><button class="btn btn-glass btn-sm" type="button" data-action="copy-guest-link">${icon('copy')}<span>复制访客链接</span></button></div>
                </div>
                <div class="set-row">
                  <div class="set-row-text"><b>全站数据备份</b><small>导出或恢复全部本地设置、应用数据与桌面文件（IndexedDB），恢复前会校验并预览。建议每 14 天导出一次，清浏览器缓存或重装系统前务必先备份。<br><span id="setBackupLast">上次备份：尚未导出</span></small></div>
                  <div class="bk-row-actions"><button class="btn btn-glass btn-sm" type="button" data-action="backup-export">${icon('download')}<span>导出备份</span></button><button class="btn btn-glass btn-sm" type="button" data-action="backup-import">${icon('refresh')}<span>导入恢复</span></button></div>
                </div>
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>重置</h3><small>回到最初的晨雾白</small></div>
              <div class="sys-actions">
                <button class="btn btn-glass btn-sm" type="button" data-action="reset-settings">${icon('refresh')}<span>恢复默认设置</span></button>
              </div>
            </div>
          </div>

          <div class="set-pane" data-pane="data">
            <h2>数据</h2>
            <p class="set-lead">这里只统计当前浏览器真正保存下来的数据。清理前会自动创建一份本地快照，随时可以回滚；页面不会上传这些数据到任何服务器。</p>
            <div class="data-overview" id="dataOverview"></div>
            <div class="set-block">
              <div class="set-block-head"><h3>按应用清理</h3><small>逐项显示占用；清理前自动建立快照，桌面大文件不进入快照</small></div>
              <div class="data-apps" id="dataApps"></div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>外部请求域名</h3><small>页面只会在对应功能被真正使用时连接以下域名</small></div>
              <div class="data-domains">
                <div><b>api.open-meteo.com</b><span>Morrow 实时天气、逐小时预报与 15 分钟级降水（天气请求已节流，低频自动刷新）</span><em>仅打开 Morrow 或手动刷新时</em></div>
                <div><b>air-quality-api.open-meteo.com</b><span>空气质量（美国 AQI 与 PM2.5 等污染物）</span><em>仅打开 Morrow 或手动刷新时</em></div>
                <div><b>ipapi.is / ipwho.is</b><span>未授权浏览器定位时的网络定位回退：先 ipapi.is，失败或超时才尝试 ipwho.is；结果缓存 24 小时，也可随时关闭定位或手动选城市</span><em>仅点击「精准定位」、开启定位开关或手动刷新定位时</em></div>
                <div><b>api.bigdatacloud.net</b><span>把浏览器经纬度反查为省 / 市 / 区名称</span><em>仅浏览器定位成功后</em></div>
                <div><b>api.github.com</b><span>「关于本机 → 检查 GitHub 更新」读取仓库最新提交</span><em>仅点击检查更新时</em></div>
                <div><b>本地字体 · 无第三方字体 CDN</b><span>Manrope 可变字体已自托管为 assets/fonts/manrope-latin-var.woff2（约 24 KB），中文回退系统字体；页面加载不请求任何字体 CDN</span><em>页面加载时仅同源静态资源</em></div>
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>隐私说明</h3><small>一句话：数据留在本机，外部请求只在你主动使用对应功能时发生</small></div>
              <p class="set-lead" style="margin:0">所有作品数据、笔记、任务、灵感与设置只保存在当前浏览器的 localStorage / IndexedDB，不会上传到任何服务器；本站不接入统计、广告或追踪脚本。外部请求仅限上表列出的天气、定位与 GitHub 更新服务，定位结果与网络定位缓存 24 小时。锁屏密码写在前端源码中，只是演示仪式感锁屏，<b>不构成安全边界</b>；访客 / 展示模式是分享用的展示视图，请勿在访客模式下处理敏感内容。</p>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>自动快照与回滚</h3><small>最多保留 3 份清理前快照（仅 localStorage，不含 IndexedDB 桌面文件）</small></div>
              <div id="dataSnapshots"></div>
            </div>
          </div>

          <div class="set-pane" data-pane="about">
            <h2>关于本机</h2>
            <p class="set-lead">这是一台名为 ZIUO-SURFACE 的个人工作站，硬件规格取自作者日常使用的机械革命蛟龙系列笔记本；桌面系统则是一个用 HTML、CSS 与原生 JavaScript 手写的网页概念。</p>
            <div class="sys-hero">
              <span class="sys-logo">Z</span>
              <div>
                <h3>ZIUO OS 11</h3>
                <p>朱嘉硕的个人空间 · Windows 11 Concept</p>
                <div class="sys-chips"><span>Monochrome</span><span>Liquid Glass</span><span>Single File</span></div>
              </div>
            </div>
            <div class="set-block">
              <div class="set-block-head"><h3>设备规格</h3><small>ZIUO-SURFACE · 机械革命 蛟龙系列</small></div>
              <div class="spec-grid">
                <div class="spec"><small>设备名称</small><b>ZIUO-SURFACE</b></div>
                <div class="spec"><small>处理器</small><b>AMD Ryzen 9 9955HX（16 核 32 线程）</b></div>
                <div class="spec"><small>内存</small><b>16 GB DDR5 · 5600 MHz</b></div>
                <div class="spec"><small>存储</small><b>约 1 TB（C: 300 GB / D: 652 GB）</b></div>
                <div class="spec"><small>图形</small><b>NVIDIA GeForce RTX 5060 Laptop GPU</b></div>
                <div class="spec"><small>系统版本</small><b>ZIUO OS 11 · Build 2026.12</b></div>
                <div class="spec"><small>显示分辨率</small><b data-spec="resolution">1440 × 900</b></div>
                <div class="spec"><small>当前主题</small><b data-spec="theme">晨雾白 · 浅色</b></div>
              </div>
            </div>
            <div class="sys-actions">
              <button class="btn btn-primary btn-sm" type="button" data-action="check-update">${icon('refresh')}<span>检查 GitHub 更新</span></button>
              <button class="btn btn-glass btn-sm" type="button" data-action="copy-sysinfo">${icon('copy')}<span>复制系统信息</span></button>
              <button class="btn btn-glass btn-sm" type="button" data-action="toggle-terminal">${icon('terminal')}<span>打开终端</span></button>
              <a class="btn btn-glass btn-sm" href="${GITHUB_URL}" target="_blank" rel="noopener">${icon('github')}<span>GitHub 仓库</span></a>
              <button class="btn btn-glass btn-sm" type="button" data-open="contact">${icon('mail')}<span>联系我</span></button>
            </div>
            <p class="sys-foot">这是一个用 HTML、CSS 与原生 JavaScript 手写的单文件个人空间，没有使用任何框架。桌面、窗口管理、贴靠布局、开始菜单、命令面板与终端都是真实可交互的；源码公开在 <a href="${GITHUB_URL}" target="_blank" rel="noopener">github.com/ziuo225/ziuo225.github.io</a>，联系邮箱 <a href="mailto:${EMAIL}">${EMAIL}</a>。</p>
          </div>
        </section>
      </div>
      <input type="file" id="wpBgPicker" accept="image/*" hidden aria-hidden="true" tabindex="-1">`;
  }

  function renderTerminal() {
    return `
      <div class="terminal-app">
        <div class="term-screen" id="termScreen" role="log" aria-live="polite"></div>
        <div class="term-input-row">
          <span class="tp">ZIUO@studio ~ %</span>
          <input id="termInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="终端命令输入">
          <span class="term-hint">Enter 运行 · ↑↓ 历史 · help</span>
        </div>
      </div>`;
  }

  /* Recycle bin: deleted desktop files and folders wait here before permanent deletion */
  function formatTrashTime(ts) {
    const d = new Date(Number(ts) || Date.now());
    if (Number.isNaN(d.getTime())) return '—';
    return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function getTrashItems() {
    const items = [];
    const trashedFolderIds = new Set(state.trashFolders.map((f) => f.id));
    state.trashFiles.forEach((f) => {
      if (f.folderId && trashedFolderIds.has(f.folderId)) return;
      const parent = f.folderId ? getFolder(f.folderId) : null;
      items.push({ key: 'file:' + f.id, kind: 'file', id: f.id, name: f.name, type: f.type || '', size: Number(f.size) || 0, createdAt: f.createdAt, deletedAt: f.deletedAt, folderId: f.folderId || null, parentName: parent ? parent.name : '' });
    });
    const trashFolderCount = (fid, seen) => {
      const guard = seen || new Set();
      if (guard.has(fid)) return 0;
      const f = state.trashFolders.find((x) => x.id === fid);
      if (!f) return 0;
      guard.add(fid);
      let n = (f.items || []).length + state.files.filter((file) => file.folderId === fid).length;
      state.trashFolders.forEach((c) => { if (c.parentId === fid && c.id !== fid) n += 1 + trashFolderCount(c.id, guard); });
      return n;
    };
    state.trashFolders.forEach((f) => {
      const count = trashFolderCount(f.id);
      const parent = f.parentId ? (state.folders.find((x) => x.id === f.parentId) || state.trashFolders.find((x) => x.id === f.parentId)) : null;
      items.push({ key: 'folder:' + f.id, kind: 'folder', id: f.id, name: f.name, createdAt: f.createdAt, deletedAt: f.deletedAt, count, parentName: parent ? parent.name : '' });
    });
    return items.sort((a, b) => (Number(b.deletedAt) || 0) - (Number(a.deletedAt) || 0));
  }
  function renderRecycle() {
    const items = getTrashItems();
    const count = items.length;
    const confirm = count ? (state.recycleConfirm || null) : null;
    const emptyConfirm = !!(confirm && confirm.type === 'empty');
    const head = `
      <header class="rc-head">
        <div class="rc-head-copy">
          <span class="rc-kicker">RECYCLE BIN · 此电脑</span>
          <div class="rc-title-row"><h2>回收站</h2><span class="rc-count" aria-label="${count} 个项目">${count}</span></div>
          <p>删除的桌面文件与文件夹会先来到这里。确认不再需要后，再彻底删除。</p>
        </div>
        <button class="btn btn-glass btn-sm rc-empty-btn" type="button" data-rc-act="ask-empty"${count ? '' : ' disabled'}>${icon('trash')}<span>清空回收站</span></button>
      </header>`;
    const confirmBar = emptyConfirm ? `
      <div class="rc-confirmbar" role="alert">
        <span>${icon('info')}彻底删除后无法恢复，确定清空这 ${count} 个项目吗？</span>
        <div class="rc-confirm-actions">
          <button class="btn btn-primary btn-sm" type="button" data-rc-act="confirm-empty">${icon('trash')}<span>确认清空</span></button>
          <button class="btn btn-glass btn-sm" type="button" data-rc-act="cancel-confirm">取消</button>
        </div>
      </div>` : '';
    if (!count) {
      return `
        <div class="rc-app">
          ${head}
          <div class="rc-empty">
            <span class="recycle-orb">${icon('trash')}</span>
            <h3>回收站是空的</h3>
            <p>从桌面删除的文件或文件夹不会立刻消失，而是先来到这里。你可以随时还原，或决定彻底删除。</p>
            <div class="rc-empty-tip">${icon('upload')}<span>把电脑里的文件直接拖到桌面，就能保存到这个网站里。</span></div>
            <div class="rc-empty-actions">
              <button class="btn btn-primary btn-sm" type="button" data-open="works">${icon('folder')}<span>去作品集看看</span></button>
              <button class="btn btn-glass btn-sm" type="button" data-action="close-window">${icon('check')}<span>回到桌面</span></button>
            </div>
          </div>
          <footer class="rc-foot"><span>${icon('info')}这里的操作只影响当前浏览器的本地数据</span><span>0 个项目</span></footer>
        </div>`;
    }
    const rows = items.map((item) => {
      const isFile = item.kind === 'file';
      const info = isFile ? fileKindInfo(item) : { icon: 'folder', label: '文件夹' };
      const meta = isFile
        ? `${info.label} · ${formatBytes(item.size)}${item.parentName ? ' · 来自「' + esc(item.parentName) + '」' : ''} · ${formatTrashTime(item.deletedAt)} 删除`
        : `文件夹${item.count ? ' · 含 ' + item.count + ' 个项目' : ''} · ${item.parentName ? '原位于「' + esc(item.parentName) + '」' : '原位于桌面'} · ${formatTrashTime(item.deletedAt)} 删除`;
      const confirming = !!(confirm && confirm.type === 'item' && confirm.key === item.key);
      const safeKey = esc(item.key);
      const actions = confirming
        ? `<div class="rc-confirm"><span>确定彻底删除？</span><button class="rc-btn" type="button" data-rc-act="cancel-confirm">取消</button><button class="rc-btn is-danger" type="button" data-rc-act="confirm-item" data-rc-key="${safeKey}">${icon('trash')}确认删除</button></div>`
        : `<div class="rc-actions"><button class="rc-btn" type="button" data-rc-act="restore" data-rc-key="${safeKey}" title="还原到原位置">${icon('undo')}还原</button><button class="rc-btn is-danger" type="button" data-rc-act="ask-item" data-rc-key="${safeKey}" title="彻底删除">${icon('trash')}彻底删除</button></div>`;
      return `
        <div class="rc-item${confirming ? ' is-confirming' : ''}" role="listitem" data-rc-item="${safeKey}">
          <span class="rc-ico" data-kind="${item.kind}">${icon(info.icon)}</span>
          <div class="rc-main"><b title="${esc(item.name)}">${esc(item.name)}</b><small title="${esc(meta)}">${esc(meta)}</small></div>
          ${actions}
        </div>`;
    }).join('');
    return `
      <div class="rc-app">
        ${head}
        ${confirmBar}
        <div class="rc-list" role="list" aria-label="回收站中的项目">${rows}</div>
        <footer class="rc-foot"><span>${icon('info')}还原后回到原位置 · 文件保存在当前浏览器</span><span>${count} 个项目</span></footer>
      </div>`;
  }
  function mountRecycle(body) {
    if (!body || body._rcBound) return;
    body._rcBound = true;
    body.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const btn = target.closest('[data-rc-act]');
      if (!btn || !body.contains(btn)) return;
      const act = btn.dataset.rcAct || '';
      const key = btn.dataset.rcKey || '';
      if (act === 'ask-empty') { state.recycleConfirm = { type: 'empty' }; refreshRecycleWindows(); return; }
      if (act === 'cancel-confirm') { state.recycleConfirm = null; refreshRecycleWindows(); return; }
      if (act === 'ask-item') { if (key) { state.recycleConfirm = { type: 'item', key }; refreshRecycleWindows(); } return; }
      if (act === 'confirm-empty') { emptyRecycleBin(); return; }
      if (!key) return;
      const sep = key.indexOf(':');
      const kind = sep > 0 ? key.slice(0, sep) : '';
      const id = sep > 0 ? key.slice(sep + 1) : '';
      if (!id) return;
      if (act === 'restore') {
        if (kind === 'folder') restoreFolderFromTrash(id);
        else if (kind === 'file') restoreFileFromTrash(id);
        return;
      }
      if (act === 'confirm-item') {
        if (kind === 'folder') purgeFolder(id);
        else if (kind === 'file') purgeFile(id);
      }
    });
  }
  function refreshRecycleWindows() {
    const rec = state.windows.get('recycle');
    if (!rec || !rec.el || !rec.el.isConnected || rec.el.classList.contains('is-closing')) return;
    const body = $('.win-body', rec.el);
    if (!body) return;
    const scroll = $('.rc-list', body);
    if (!scroll) {
      body.innerHTML = renderRecycle(rec.el);
      return;
    }
    const top = scroll.scrollTop;
    body.innerHTML = renderRecycle(rec.el);
    const nextList = $('.rc-list', body);
    if (nextList) nextList.scrollTop = top;
  }

  /* Desktop folders: tiny local file-explorer windows */
  function formatFolderDate(ts) {
    const d = new Date(Number(ts) || Date.now());
    if (Number.isNaN(d.getTime())) return '—';
    return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
  }
  function folderAppItems(folder) {
    const seen = new Set();
    const out = [];
    ((folder && folder.items) || []).forEach((it) => {
      if (!it || it.kind !== 'app' || seen.has(it.id)) return;
      const def = APPS[it.id];
      if (!def) return;
      seen.add(it.id);
      out.push({ kind: 'app', id: it.id, name: def.name, icon: def.icon, tone: def.tone || 'light', sub: '应用 · ' + (def.sub || '桌面快捷方式') });
    });
    return out;
  }
  function folderFileItems(folder) {
    if (!folder) return [];
    return state.files.filter((f) => f.folderId === folder.id).map((file) => {
      const info = fileKindInfo(file);
      return { kind: 'file', id: file.id, name: file.name, icon: info.icon, tone: 'light', sub: info.label + ' · ' + formatBytes(file.size || 0) };
    });
  }
  function folderChildItems(folder) {
    if (!folder) return [];
    return state.folders.filter((f) => f.parentId === folder.id).map((f) => {
      const count = folderItemCount(f);
      return { kind: 'folder', id: f.id, name: f.name, icon: 'folder', tone: 'light', sub: '文件夹' + (count ? ' · ' + count + ' 个项目' : ' · 空') };
    });
  }
  function folderEntries(folder) {
    return folderChildItems(folder).concat(folderAppItems(folder)).concat(folderFileItems(folder));
  }
  function folderItemCount(folder, seen) {
    if (!folder) return 0;
    const guard = seen || new Set();
    if (guard.has(folder.id)) return 0;
    guard.add(folder.id);
    let n = folderAppItems(folder).length + state.files.filter((f) => f.folderId === folder.id).length;
    state.folders.forEach((f) => { if (f.parentId === folder.id) n += 1 + folderItemCount(f, guard); });
    return n;
  }
  function folderItemHTML(item) {
    const key = item.kind + ':' + item.id;
    const isFolder = item.kind === 'folder';
    const removeFile = item.kind === 'file'
      ? `<button class="fd-mini fd-danger" type="button" data-fd-act="remove-file" data-fd-file="${esc(item.id)}" title="移到回收站" aria-label="把 ${esc(item.name)} 移到回收站">${icon('trash')}</button>`
      : '';
    const renameBtn = (item.kind === 'file' || isFolder)
      ? `<button class="fd-mini" type="button" data-fd-act="rename-item" data-fd-kind="${item.kind}" data-fd-id="${esc(item.id)}" title="重命名" aria-label="重命名 ${esc(item.name)}">${icon('edit')}</button>`
      : '';
    const ejectLabel = isFolder ? '移出到桌面' : '移回桌面';
    const openLabel = isFolder ? '打开文件夹' : '打开';
    return `<div class="fd-item" data-fd-item="${esc(key)}" data-kind="${item.kind}" data-tone="${item.tone}"${item.kind === 'app' ? ` data-app="${esc(item.id)}"` : ''}>
      <button class="fd-item-main" type="button" data-fd-act="open-item" data-fd-kind="${item.kind}" data-fd-id="${esc(item.id)}" title="${openLabel} ${esc(item.name)}" aria-label="${openLabel} ${esc(item.name)}">
        <span class="fd-item-ico">${icon(item.icon)}</span>
        <span class="fd-item-copy"><span class="fd-item-name">${esc(item.name)}</span><span class="fd-item-sub">${esc(item.sub)}</span></span>
      </button>
      <span class="fd-item-acts">
        ${renameBtn}
        <button class="fd-mini" type="button" data-fd-act="eject-item" data-fd-kind="${item.kind}" data-fd-id="${esc(item.id)}" title="${ejectLabel}" aria-label="把 ${esc(item.name)} ${ejectLabel}">${icon('undo')}</button>
        ${removeFile}
      </span>
    </div>`;
  }
  function refreshFolderWindows(fid) {
    if (!state.windows || typeof state.windows.forEach !== 'function') return;
    state.windows.forEach((rec, id) => {
      if (!rec || rec.appId !== 'folder' || !rec.el || !rec.el.isConnected || rec.el.classList.contains('is-closing')) return;
      const thisFid = String(id).indexOf('folder-') === 0 ? String(id).slice(7) : '';
      if (!thisFid || (fid && thisFid !== fid) || !getFolder(thisFid)) return;
      const body = $('.win-body', rec.el);
      if (!body) return;
      body.innerHTML = renderFolder(thisFid);
      mountFolder(body, rec.el, thisFid);
    });
  }
  async function persistFileFolder(fileId, folderId) {
    try {
      const rec = await idbGet(fileId);
      if (!rec) return false;
      if (folderId) rec.folderId = folderId;
      else delete rec.folderId;
      await idbPut(rec);
      return true;
    } catch (err) { return false; }
  }
  function renderFolder(fid) {
    const folder = getFolder(fid);
    if (!folder) return '';
    const entries = folderEntries(folder);
    const count = entries.length;
    const created = formatFolderDate(folder.createdAt);
    const parent = folder.parentId ? getFolder(folder.parentId) : null;
    const locName = parent ? parent.name : '桌面';
    const crumbNames = [];
    {
      let cur = folder, hops = 0;
      while (cur && hops < 24) { crumbNames.unshift(cur.name); cur = cur.parentId ? getFolder(cur.parentId) : null; hops += 1; }
    }
    const crumbParts = [];
    crumbNames.forEach((name, i) => {
      const last = i === crumbNames.length - 1;
      if (i === 0) crumbParts.push(`<span class="fd-chip">${icon('monitor')}<span>桌面</span></span>`);
      crumbParts.push(`<span class="fd-chev" aria-hidden="true">${icon('chevron-right')}</span>`);
      crumbParts.push(last
        ? `<span class="fd-chip is-current">${icon('folder')}<b data-fd-name>${esc(name)}</b></span>`
        : `<span class="fd-chip">${icon('folder')}<span>${esc(name)}</span></span>`);
    });
    const content = count
      ? `<div class="fd-content">
          <div class="fd-summary">
            <div class="fd-summary-copy"><b>${count}</b><span>个项目收在这里</span></div>
            <span class="fd-summary-tip">${icon('info')}点击卡片打开 · 右侧可重命名或移回桌面</span>
          </div>
          <div class="fd-grid" role="list" aria-label="文件夹内容">${entries.map(folderItemHTML).join('')}</div>
          <div class="fd-hint">${icon('folder')}<span>继续把桌面上的应用图标、文件或文件夹拖到「${esc(folder.name)}」上，就会自动收进这里；子文件夹也可以在这里直接打开或移出到桌面。</span></div>
        </div>`
      : `<div class="fd-stage">
          <span class="fd-orb">${icon('folder')}</span>
          <div class="fd-kicker">EMPTY FOLDER · 空文件夹</div>
          <h2><span data-fd-name>${esc(folder.name)}</span> 还是空的</h2>
          <p>把桌面上的应用图标、文件或文件夹直接拖到「${esc(folder.name)}」上，松手就会收进来；也可以点击上方「新建文档」在这里直接创建一份 .txt 文本文档。</p>
          <div class="fd-meta">
            <span><small>LOCATION · 位置</small><b>${esc(locName)}</b></span>
            <span><small>ITEMS · 项目</small><b>0 个</b></span>
            <span><small>CREATED · 创建</small><b>${created}</b></span>
          </div>
        </div>`;
    return `
      <div class="folder-app" data-folder-window="${folder.id}">
        <div class="fd-bar">
          <div class="fd-crumbs" aria-label="当前位置">${crumbParts.join('')}</div>
          <div class="fd-tools">
            <button class="fd-tool" type="button" data-fd-act="new-text" aria-label="在此新建空白文档" title="新建空白文档（.txt）">${icon('file')}<span>新建文档</span></button>
            <button class="fd-tool" type="button" data-fd-act="rename" aria-label="重命名文件夹" title="重命名">${icon('edit')}<span>重命名</span></button>
            <button class="fd-tool fd-danger" type="button" data-fd-act="delete" aria-label="删除文件夹" title="删除">${icon('trash')}<span>删除</span></button>
          </div>
        </div>
        <div class="fd-renamebar" hidden>
          <label>${icon('edit')}<input class="fd-rename-input" type="text" maxlength="24" autocomplete="off" spellcheck="false" aria-label="文件夹名称" value="${esc(folder.name)}"></label>
          <button class="btn btn-primary btn-sm" type="button" data-fd-act="save-rename">${icon('check')}<span>保存</span></button>
          <button class="btn btn-glass btn-sm" type="button" data-fd-act="cancel-rename">取消</button>
        </div>
        ${content}
        <footer class="fd-foot">
          <span>${icon('folder')} ${count} 个项目</span>
          <span>与桌面同步 · 刷新页面后仍在</span>
        </footer>
      </div>`;
  }
  function folderDef(folder) {
    const parent = folder && folder.parentId ? getFolder(folder.parentId) : null;
    return {
      appId: 'folder', name: folder.name, sub: parent ? '文件夹 · ' + parent.name : '文件夹 · 桌面', icon: 'folder', tone: 'light', tileTone: 'light',
      size: [760, 512], min: [420, 340], group: 'works',
      render: () => renderFolder(folder.id),
      mount: (el, win) => mountFolder(el, win, folder.id)
    };
  }
  /* 文件夹窗口里的行内重命名：文件（改名 + 写回 IndexedDB）与子文件夹（updateFolderUI 同步到桌面/父窗口） */
  function startFolderItemRename(row, kind, itemId) {
    if (!row || row.classList.contains('is-renaming') || !itemId) return;
    const target = kind === 'folder' ? getFolder(itemId) : state.files.find((f) => f.id === itemId);
    if (!target) return;
    const copy = $('.fd-item-copy', row);
    const nameEl = $('.fd-item-name', copy);
    if (!copy || !nameEl) return;
    row.classList.add('is-renaming');
    const input = document.createElement('input');
    input.className = 'fd-item-input';
    input.type = 'text';
    input.maxLength = kind === 'folder' ? 24 : 120;
    input.value = target.name;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', kind === 'folder' ? '文件夹名称' : '文件名称');
    nameEl.replaceWith(input);
    let done = false;
    const finish = (commit) => {
      if (done) return;
      done = true;
      const raw = input.value;
      if (commit) {
        if (kind === 'folder') renameFolder(itemId, raw);
        else renameFile(itemId, raw);
      }
      refreshFolderWindows();
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('dblclick', (e) => e.stopPropagation());
    requestAnimationFrame(() => {
      if (!input.isConnected) return;
      input.focus({ preventScroll: true });
      input.select();
    });
  }
  function mountFolder(body, win, fid) {
    const app = $('.folder-app', body);
    if (!app) return;
    const renamebar = $('.fd-renamebar', app);
    const input = $('.fd-rename-input', app);
    const openRename = () => {
      if (!renamebar || !input) return;
      const folder = getFolder(fid);
      if (!folder) return;
      input.value = folder.name;
      renamebar.hidden = false;
      requestAnimationFrame(() => {
        if (!input.isConnected) return;
        input.focus({ preventScroll: true });
        input.select();
      });
    };
    const closeRename = () => { if (renamebar) renamebar.hidden = true; };
    const saveRename = () => {
      if (!input) return;
      renameFolder(fid, input.value);
      closeRename();
    };
    app.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fd-act]');
      if (!btn) return;
      const act = btn.dataset.fdAct;
      if (act === 'rename') openRename();
      else if (act === 'cancel-rename') closeRename();
      else if (act === 'save-rename') saveRename();
      else if (act === 'delete') handleFolderAction('delete', fid);
      else if (act === 'new-text') createBlankDocument({ folderId: fid });
      else if (act === 'open-item') {
        const kind = btn.dataset.fdKind;
        const itemId = btn.dataset.fdId;
        if (kind === 'app' && itemId) openApp(itemId);
        else if (kind === 'folder' && itemId && getFolder(itemId)) openFolder(itemId);
        else if (kind === 'file' && itemId) openFileWindow(itemId);
      }
      else if (act === 'eject-item') removeFolderItem(fid, btn.dataset.fdKind, btn.dataset.fdId);
      else if (act === 'rename-item') startFolderItemRename(btn.closest('.fd-item'), btn.dataset.fdKind, btn.dataset.fdId);
      else if (act === 'remove-file') deleteFileToTrash(btn.dataset.fdFile);
    });
    if (input) {
      input.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') { e.preventDefault(); saveRename(); }
        else if (e.key === 'Escape') { e.preventDefault(); closeRename(); }
      });
    }
  }

/* =========================================================
     ZIUO Browser — embedded browser app
     ========================================================= */
  const browserSession = { tabs: [], activeId: null, seq: 0, pendingUrl: null, open: null };
  const BROWSER_MAX_TABS = 8;
  const BROWSER_NEWTAB = 'ZIUO://newtab';
  const BROWSER_SITE_TITLES = { 'baidu.com': '百度', 'sogou.com': '搜狗搜索', 'example.com': 'Example Domain', 'cn.bing.com': '必应', 'bing.com': '必应' };
  /* Known to refuse framing (X-Frame-Options / CSP); skip the iframe and offer a clean fallback. */
  const BROWSER_BLOCKED_HOSTS = ['baidu.com', 'sogou.com', 'so.com', '360.cn', 'bing.com', 'google.com', 'github.com', 'youtube.com', 'zhihu.com', 'weibo.com', 'weibo.cn', 'taobao.com', 'tmall.com', 'jd.com', 'bilibili.com', 'douyin.com', 'xiaohongshu.com', 'qq.com', '163.com', 'sina.com.cn', 'sohu.com', 'csdn.net', 'juejin.cn', 'gitee.com', 'douban.com', 'meituan.com', 'dianping.com', '12306.cn', 'ctrip.com', 'pinduoduo.com', 'toutiao.com', 'kuaishou.com', 'wechat.com', 'feishu.cn', 'notion.so', 'stackoverflow.com', 'openai.com', 'chatgpt.com', 'claude.ai', 'reddit.com', 'discord.com', 'facebook.com', 'instagram.com', 'x.com', 'twitter.com', 'linkedin.com', 'tiktok.com', 'netflix.com', 'spotify.com', 'wikipedia.org', 'amazon.com', 'apple.com', 'microsoft.com'];
  const BROWSER_SHORTCUTS = [
    { url: 'ZIUO://about', name: '关于我', desc: '个人介绍与联系方式', icon: 'user', ink: true },
    { url: 'ZIUO://works', name: '作品集', desc: `${PROJECTS.length} 个可体验作品`, icon: 'folder', ink: true },
    { url: 'ZIUO://skills', name: '能力图谱', desc: '6 个成长维度', icon: 'layers', ink: false },
    { url: 'ZIUO://journey', name: '成长足迹', desc: '故事才写到第一页', icon: 'clock', ink: false },
    { url: 'ZIUO://contact', name: '联系我', desc: '开放交流与合作', icon: 'mail', ink: true },
    { url: 'ZIUO://now', name: '现在', desc: '最近在做、在学、在想', icon: 'sparkles', ink: false }
  ];
  const BROWSER_EXT_LINKS = [
    { url: 'https://www.baidu.com/', name: '百度', host: 'www.baidu.com', fav: 'B' },
    { url: 'https://www.sogou.com/', name: '搜狗搜索', host: 'www.sogou.com', fav: 'S' },
    { url: 'https://example.com/', name: 'Example Domain', host: 'example.com', fav: 'E' }
  ];
  const BROWSER_PAGES = [
    { url: 'ZIUO://now', title: '现在', icon: 'sparkles', desc: '一份持续更新的近况：正在做的项目、正在学的内容、最近在想的话和这个月的小目标。', keywords: '现在 近况 now 正在做 正在学 目标 动态' },
    { url: 'ZIUO://about', title: '关于我', icon: 'user', desc: '个人介绍与联系方式。', keywords: '关于我 朱嘉硕 个人介绍 about' },
    { url: 'ZIUO://works', title: '作品集', icon: 'folder', desc: `${PROJECTS.length} 个可体验作品：${PROJECTS.map((p) => p.title).join('、')}。`, keywords: `作品集 作品 项目 设计 works portfolio ${PROJECTS.map((p) => p.id).join(' ')} neon monoide 霓虹崩解 mono web ide dawnui` },
    { url: 'ZIUO://skills', title: '能力图谱', icon: 'layers', desc: 'HTML、CSS、JavaScript、交互、工具与学习力自评。', keywords: '能力 技能 图谱 雷达 html css javascript 交互 工具 学习 skills' },
    { url: 'ZIUO://journey', title: '成长足迹', icon: 'clock', desc: '从 2026.09 走进大学，到个人空间 2.0 上线。', keywords: '成长 足迹 时间线 经历 大学生活 journey timeline' },
    { url: 'ZIUO://contact', title: '联系我', icon: 'mail', desc: `邮箱 ${EMAIL} · 开放交流与合作。`, keywords: '联系 邮箱 邮件 合作 contact email' },
    { url: 'ZIUO://search', title: '站内搜索', icon: 'search', desc: '搜索作品、页面、技能与成长足迹。', keywords: '搜索 search 查找' }
  ];

  function browserIsExternal(url) { return /^https?:\/\//i.test(String(url || '')); }
  function browserExternalHost(url) {
    try { return new URL(url).hostname.replace(/^www\./i, '') || '外部网页'; } catch (err) { return '外部网页'; }
  }
  function browserIsBlockedHost(url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
      return BROWSER_BLOCKED_HOSTS.some((d) => host === d || host.endsWith('.' + d));
    } catch (err) { return false; }
  }
  function browserSafeDecode(value) {
    try { return decodeURIComponent(value); } catch (err) { return String(value || ''); }
  }
  function browserParseRoute(url) {
    const raw = String(url || BROWSER_NEWTAB);
    const m = raw.match(/^ZIUO:\/\/([^/?#]*)([^?#]*)(?:\?([^#]*))?/i);
    let host = (m && m[1] ? m[1] : 'newtab').toLowerCase();
    const path = browserSafeDecode((m && m[2]) || '').replace(/^\/+|\/+$/g, '');
    const params = new URLSearchParams((m && m[3]) || '');
    if (host === 'home' || host === '') host = 'newtab';
    return { host, path, params };
  }
  function browserResolveInput(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return { error: '输入网址或搜索词' };
    if (/^ZIUO:\/\//i.test(text)) {
      const r = browserParseRoute(text);
      if (r.host === 'newtab') return { kind: 'internal', url: BROWSER_NEWTAB };
      if (r.host === 'about' || r.host === 'works' || r.host === 'skills' || r.host === 'journey' || r.host === 'contact' || r.host === 'now') return { kind: 'internal', url: 'ZIUO://' + r.host };
      if (r.host === 'project') return { kind: 'internal', url: r.path ? 'ZIUO://project/' + encodeURIComponent(r.path) : 'ZIUO://works' };
      if (r.host === 'search') {
        const q = (r.params.get('q') || '').trim();
        return { kind: 'internal', url: 'ZIUO://search' + (q ? '?q=' + encodeURIComponent(q) : '') };
      }
      return { kind: 'internal', url: 'ZIUO://' + r.host + (r.path ? '/' + encodeURIComponent(r.path) : '') };
    }
    if (/^https?:\/\//i.test(text)) {
      try {
        const u = new URL(text);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return { error: '只支持 http / https 网页' };
        return { kind: 'external', url: u.href };
      } catch (err) { return { error: '网址格式不正确，请检查后再试' }; }
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return { error: '为了安全，只支持 http / https 网页与 ZIUO:// 站内页面' };
    const noSpace = !/\s/.test(text);
    const domainLike = noSpace && (
      /^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?(\/.*)?$/i.test(text) ||
      /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(:\d+)?([\/?#].*)?$/i.test(text)
    );
    if (domainLike) {
      try {
        const u = new URL('https://' + text);
        return { kind: 'external', url: u.href };
      } catch (err) {}
    }
    return { kind: 'search', url: 'ZIUO://search?q=' + encodeURIComponent(text) };
  }
  function browserTitleFor(url) {
    if (browserIsExternal(url)) {
      const host = browserExternalHost(url);
      if (BROWSER_SITE_TITLES[host]) return BROWSER_SITE_TITLES[host];
      return host || '外部网页';
    }
    const r = browserParseRoute(url);
    if (r.host === 'newtab') return '新标签页';
    if (r.host === 'about') return '关于我';
    if (r.host === 'now') return '现在';
    if (r.host === 'works') return '作品集';
    if (r.host === 'skills') return '能力图谱';
    if (r.host === 'journey') return '成长足迹';
    if (r.host === 'contact') return '联系我';
    if (r.host === 'search') {
      const q = (r.params.get('q') || '').trim();
      return q ? q + ' - 站内搜索' : '站内搜索';
    }
    if (r.host === 'project') {
      const p = PROJECTS.find((item) => item.id === r.path);
      return p ? p.title : '作品未找到';
    }
    return '页面未找到';
  }
  function browserFavIcon(url) {
    if (browserIsExternal(url)) {
      const host = browserExternalHost(url);
      const ch = (host.replace(/[^a-z0-9]/gi, '')[0] || 'W').toUpperCase();
      return `<span class="bw-fav" aria-hidden="true">${esc(ch)}</span>`;
    }
    const r = browserParseRoute(url);
    const map = { about: 'user', works: 'folder', skills: 'layers', journey: 'clock', contact: 'mail', search: 'search', project: 'grid' };
    return `<span class="bw-fav is-internal" aria-hidden="true">${icon(map[r.host] || 'compass')}</span>`;
  }
  function browserTabsHTML(tabs, activeId) {
    return tabs.map((tab) => `<div class="bw-tab${tab.id === activeId ? ' is-active' : ''}" role="tab" aria-selected="${tab.id === activeId}" tabindex="0" data-bw-tab="${tab.id}" title="${esc(tab.title)}">
      ${browserFavIcon(tab.url)}
      <span class="bw-tab-title">${esc(tab.title)}</span>
      <button class="bw-tab-close" type="button" data-bw-tab-close="${tab.id}" aria-label="关闭 ${esc(tab.title)}" title="关闭标签页">${icon('close')}</button>
    </div>`).join('');
  }
  function bwTile(name, ink) {
    return `<span class="bw-tile${ink ? ' is-ink' : ''}">${icon(name)}</span>`;
  }
  function bwDocShell(page, inner, extraClass) {
    return `<div class="bw-pane bw-doc${extraClass ? ' ' + extraClass : ''}" data-bw-page="${page}"><div class="bw-doc-wrap">${inner}</div></div>`;
  }

  function renderBwNewtab() {
    const shortcuts = BROWSER_SHORTCUTS.map((item) => `<button class="bw-shortcut" type="button" data-bw-go="${esc(item.url)}" aria-label="打开 ${esc(item.name)}">
      ${bwTile(item.icon, item.ink)}
      <div><b>${esc(item.name)}</b><small>${esc(item.desc)}</small></div>
      ${icon('arrow-up-right')}
    </button>`).join('');
    const extLinks = BROWSER_EXT_LINKS.map((item) => `<button class="bw-ext-link" type="button" data-bw-newtab-url="${esc(item.url)}" aria-label="在新标签页打开 ${esc(item.name)}">
      <span class="bw-fav" aria-hidden="true">${esc(item.fav)}</span>
      <div><b>${esc(item.name)}</b><small>${esc(item.host)}</small></div>
      ${icon('external')}
    </button>`).join('');
    return `<div class="bw-pane bw-nt-view" data-bw-page="newtab">
      <div class="bw-nt-inner">
        <header class="bw-nt-head">
          <div class="bw-nt-brand"><span class="bw-nt-mark">${icon('compass')}</span><div><b>ZIUO Browser</b><small>Embedded Browser · 0.1</small></div></div>
          <span class="bw-nt-status"><i></i>本地运行 · 单文件</span>
        </header>
        <section class="bw-nt-hero">
          <div class="kicker"><i></i>GO SOMEWHERE INTERESTING <span>/</span> 2026</div>
          <h1>想去哪里，<span>看看？</span></h1>
          <p>输入网址打开外部网页，或者搜索这座桌面里的作品、技能与故事。</p>
          <form class="bw-nt-search" data-bw-search-form role="search">
            ${icon('search')}
            <input type="text" name="q" placeholder="搜索站内内容，或输入网址…" aria-label="搜索或输入网址" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
            <button class="bw-nt-go" type="submit"><span>前往</span>${icon('arrow-right')}</button>
          </form>
          <div class="bw-nt-chips">
            <button class="bw-nt-chip" type="button" data-bw-go="ZIUO://search?q=Lumen">Lumen</button>
            <button class="bw-nt-chip" type="button" data-bw-go="ZIUO://search?q=JavaScript">JavaScript</button>
            <button class="bw-nt-chip" type="button" data-bw-go="ZIUO://search?q=作品集">作品集</button>
            <button class="bw-nt-chip" type="button" data-bw-newtab-url="https://www.baidu.com/">百度</button>
            <button class="bw-nt-chip" type="button" data-bw-go="https://example.com/">example.com</button>
          </div>
        </section>
        <section class="bw-nt-section">
          <div class="bw-sec-head"><h2>站内页面</h2><span>INTERNAL PAGES</span></div>
          <div class="bw-shortcuts">${shortcuts}</div>
        </section>
        <section class="bw-nt-section">
          <div class="bw-sec-head"><h2>外部站点直达</h2><span>OPEN IN NEW TAB</span></div>
          <div class="bw-ext-links">${extLinks}</div>
          <p class="bw-nt-note">${icon('info')}<span>受浏览器安全策略和目标网站限制，百度、搜狗等大多数网站不能嵌在小窗口里显示。点上面的卡片会在新标签页或系统浏览器里直接打开，不受内嵌限制；页面内的天气、定位等数据接口仍然可以正常访问外部网络。</span></p>
        </section>
        <footer class="bw-nt-foot"><span>ZIUO BROWSER — 运行在个人空间里的轻量浏览器</span><span>HTML · CSS · JAVASCRIPT</span></footer>
      </div>
    </div>`;
  }

  function renderBwAbout() {
    const inner = `<div class="bw-about">
      <div class="bw-about-grid">
        <div>
          <div class="kicker"><i></i>INTERNAL PAGE <span>/</span> 关于我</div>
          <h1>你好，我是<br><span>朱嘉硕.</span></h1>
          <p class="bw-about-lede">把好奇心写成代码，<br>把想法做成能被看见的作品。</p>
          <div class="bw-stats">
            <div class="bw-stat"><b>05</b><small>概念作品</small></div>
            <div class="bw-stat"><b>06</b><small>能力维度</small></div>
            <div class="bw-stat"><b>2026</b><small>大一在读</small></div>
          </div>
          <div class="bw-cta-row">
            <button class="btn btn-primary btn-sm" type="button" data-bw-go="ZIUO://works">${icon('grid')}<span>查看作品集</span>${icon('arrow-right')}</button>
            <button class="btn btn-glass btn-sm" type="button" data-bw-go="ZIUO://contact">${icon('mail')}<span>联系我</span></button>
          </div>
        </div>
        <aside class="bw-profile" aria-label="个人名片">
          <div class="bw-prof-top"><span>ONLINE · 开放交流</span><span>2026</span></div>
          <div class="bw-prof-ava">朱</div>
          <b>朱嘉硕</b>
          <small>Software Technology · Freshman</small>
          <div class="bw-prof-loc">中国 · 河北 · 邢台</div>
          <div class="bw-prof-quote">“先把第一步做出来，剩下的会在路上慢慢清楚。”</div>
        </aside>
      </div>
      <div class="bw-doc-foot"><span>ZIUO://ABOUT</span><button class="bw-textbtn" type="button" data-bw-open-app="about">在桌面打开完整「关于我」${icon('arrow-up-right')}</button></div>
    </div>`;
    return bwDocShell('about', inner, 'bw-about');
  }

  function renderBwNow() {
    const buildingList = [
      { id:'neon', icon:'neon', name:'霓虹崩解 NEON FRACTURE', meta:'v14.0 深井重构 · 68 件遗物 · 42 项自检', state:'已上线' },
      { id:'monoide', icon:'ide', name:'MONO Web IDE', meta:'382 个 DawnUI 组件 · 36 个布局动效资产', state:'已上线' },
      { id:'pulse', icon:'code', name:'Pulse 代码片段库', meta:'命令面板 · 79 条常用片段 · 新建 / 收藏 / 本地保存', state:'已上线' },
      { id:'lumen', icon:'layout', name:'Lumen 学习仪表盘', meta:'主动回忆复习页 · 10 张高频知识闪卡', state:'持续迭代' },
      { id:'flow', icon:'pomodoro', name:'Flow 番茄专注', meta:'专注数据面板 + 4 种本地合成声景', state:'已上线' },
      { id:'orbit', icon:'sparkles', name:'Orbit 灵感画布', meta:'四象限 / 头脑风暴 / 周复盘 / 阅读笔记模板', state:'已上线' }
    ];
    const building = buildingList.map((x) => `<button class="bw-now-build" type="button" data-bw-open-app="${x.id}" aria-label="在桌面打开 ${esc(x.name)}"><span class="bw-now-build-ic">${icon(x.icon)}</span><span class="bw-now-build-tx"><b>${esc(x.name)}</b><small>${esc(x.meta)}</small></span><em>${esc(x.state)}</em></button>`).join('');
    const learning = [
      ['CSS 布局与动效', 76, 'Flex / Grid · 玻璃质感 · 过渡节奏'],
      ['JavaScript 异步模型', 58, '事件循环 · Promise · 手写练习'],
      ['英语技术文档阅读', 46, '每天一段官方文档 · 记 5 个词'],
      ['Git & GitHub', 34, '分支 · 提交规范 · 协作流程']
    ].map(([name, val, desc]) => `<div class="bw-now-learn-row"><div class="bw-now-learn-top"><b>${esc(name)}</b><em>${val}%</em></div><div class="bw-now-bar" aria-hidden="true"><i style="width:${val}%"></i></div><small style="font:550 9px/1.4 var(--font);color:var(--text-3,#8b8f96)">${esc(desc)}</small></div>`).join('');
    const goals = [
      ['把 7 件作品做成可以直接打开的应用', true],
      ['给 Lumen 加上主动回忆复习页', true],
      ['把 Pulse 从概念封面做成可体验应用', true],
      ['把每个作品的设计故事写清楚', false],
      ['整理一次完整的作品集演示流程', false]
    ].map(([text, done]) => `<div class="bw-now-goal${done ? ' is-done' : ''}"><i>${done ? icon('check') : ''}</i><span>${esc(text)}</span></div>`).join('');
    const inner = `<div class="bw-now">
      <div class="bw-doc-head">
        <div><div class="kicker"><i></i>NOW <span>/</span> 现在</div><h1>此刻，我正在做这些。</h1><p class="bw-doc-lead">一份持续更新的近况：手上的项目、正在补的短板、最近在想的句子，以及这个月的小目标。</p></div>
        <div class="bw-doc-actions"><button class="btn btn-primary btn-sm" type="button" data-bw-open-app="flow">${icon('pomodoro')}<span>开始一轮专注</span>${icon('arrow-right')}</button></div>
      </div>
      <div class="bw-now-grid">
        <section class="bw-now-card"><div class="bw-now-head"><b>正在做 / BUILDING</b><span>${buildingList.length} 个项目</span></div><div class="bw-now-building">${building}</div></section>
        <section class="bw-now-card"><div class="bw-now-head"><b>正在学 / LEARNING</b><span>每周更新</span></div><div class="bw-now-learn">${learning}</div></section>
        <section class="bw-now-card is-dark"><div class="bw-now-head"><b>最近在想 / THINKING</b><span>NOTE 014</span></div><p class="bw-now-quote">“工具不该比要做的事更显眼。好的界面，是让人更快忘记界面，直接进入内容。”</p><div class="bw-now-quote-by"><i></i>写在 Lumen 与 Flow 的改版之后</div></section>
        <section class="bw-now-card"><div class="bw-now-head"><b>这个月的小目标 / THIS MONTH</b><span>3 / 5 完成</span></div><div class="bw-now-goals">${goals}</div><div class="bw-now-updated"><i></i>最后更新 · 2026 年 12 月</div></section>
      </div>
      <div class="bw-doc-foot"><span>ZIUO://NOW · UPDATED 2026.12</span><button class="bw-textbtn" type="button" data-bw-go="ZIUO://contact">有想法？来聊聊${icon('arrow-right')}</button></div>
    </div>`;
    return bwDocShell('now', inner);
  }

  function renderBwWorks() {
    const cards = PROJECTS.map((p, i) => `<button class="bw-work" type="button" data-bw-go="ZIUO://project/${esc(p.id)}" aria-label="查看作品 ${esc(p.title)}">
      <span class="bw-work-no">${pad2(i + 1)}</span>
      <span class="bw-work-body">
        <span class="bw-work-meta">${esc(p.category)} · ${esc(p.year)}</span>
        <strong>${esc(p.title)}</strong>
        <small>${esc(p.subtitle)}</small>
        <span class="bw-work-tags">${p.tags.slice(0, 3).map((tag) => `<span>${esc(tag)}</span>`).join('')}</span>
      </span>
      <span class="bw-work-arrow">${icon('arrow-up-right')}</span>
    </button>`).join('');
    const inner = `<div class="bw-doc-head">
      <div><div class="kicker"><i></i>WORKS <span>/</span> 作品集</div><h1>七个概念作品，<em>七次把想法做出来。</em></h1><p class="bw-doc-lead">从学习仪表盘到代码片段库，每一件都从一个具体的小问题出发。点开任意一个，在浏览器里读完它的设计故事。</p></div>
      <div class="bw-doc-actions"><button class="btn btn-glass btn-sm" type="button" data-bw-open-app="works">${icon('monitor')}<span>在桌面打开</span></button></div>
    </div>
    <div class="bw-work-list">${cards}</div>
    <div class="bw-doc-foot"><span>ZIUO://WORKS · 7 PROJECTS</span><button class="bw-textbtn" type="button" data-bw-go="ZIUO://contact">有想法？一起做出来${icon('arrow-right')}</button></div>`;
    return bwDocShell('works', inner);
  }

  function renderBwProject(id) {
    const index = PROJECTS.findIndex((p) => p.id === id);
    if (index < 0) return renderBwNotFound('ZIUO://project/' + id);
    const p = PROJECTS[index];
    const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
    const next = PROJECTS[(index + 1) % PROJECTS.length];
    const inner = `<button class="bw-back" type="button" data-bw-go="ZIUO://works">${icon('arrow-left')}<span>全部作品</span></button>
      <div class="bw-pj-head">
        <div class="kicker"><i></i>SELECTED WORK <span>/</span> ${pad2(index + 1)} — ${esc(p.year)}</div>
        <h1>${esc(p.title)}</h1>
        <p class="bw-pj-sub">${esc(p.subtitle)}</p>
      </div>
      <div class="bw-pj-grid">
        <article class="bw-pj-main">
          <p>${esc(p.desc)}</p>
          <h3>设计亮点 <small>HIGHLIGHTS</small></h3>
          <ol class="bw-highlights">${p.highlights.map((text, i) => `<li><i>${pad2(i + 1)}</i><p>${esc(text)}</p></li>`).join('')}</ol>
        </article>
        <aside>
          <div class="bw-pj-card">
            <div class="bw-meta-row"><small>CATEGORY / 分类</small><b>${esc(p.category)} · ${esc(p.year)}</b></div>
            <div class="bw-meta-row"><small>ROLE / 角色</small><b>${esc(p.role)}</b></div>
            <div class="bw-meta-row"><small>TIME / 时间</small><b>${esc(p.duration)}</b></div>
            <div class="bw-meta-row"><small>TOOLS / 工具</small><b>${esc(p.tools.join(' · '))}</b></div>
          </div>
          <button class="btn btn-primary btn-sm bw-wide" type="button" data-bw-open-project="${esc(p.id)}">${icon('grid')}<span>在桌面窗口打开</span></button>
          <div class="bw-pj-pager">
            <button type="button" data-bw-go="ZIUO://project/${esc(prev.id)}" aria-label="上一个作品：${esc(prev.title)}" title="${esc(prev.title)}">${icon('chevron-left')}</button>
            <span>${pad2(index + 1)} / ${pad2(PROJECTS.length)}</span>
            <button type="button" data-bw-go="ZIUO://project/${esc(next.id)}" aria-label="下一个作品：${esc(next.title)}" title="${esc(next.title)}">${icon('chevron-right')}</button>
          </div>
        </aside>
      </div>
      <div class="bw-doc-foot"><span>ZIUO://PROJECT/${esc(p.id.toUpperCase())}</span><span>ZIUO BROWSER · INTERNAL VIEW</span></div>`;
    return bwDocShell('project', inner, 'bw-project');
  }

  function renderBwSkills() {
    const cards = SKILLS.map((s) => `<div class="bw-skill">
      <div class="bw-skill-top">${bwTile(s.icon, false)}<div class="bw-skill-names"><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></div><span class="bw-skill-score">${s.value}<em>/100</em></span></div>
      <div class="bw-meter" aria-hidden="true"><i style="--v:${s.value}%"></i></div>
    </div>`).join('');
    const inner = `<div class="bw-doc-head">
      <div><div class="kicker"><i></i>TOOLBOX <span>/</span> 能力图谱</div><h1>正在把基础，<em>一块块变成手感。</em></h1><p class="bw-doc-lead">比起给自己贴标签，我更愿意把能力看成一张持续生长的星图：知道自己在哪儿，也知道下一步想往哪里走。</p></div>
      <div class="bw-doc-actions"><button class="btn btn-glass btn-sm" type="button" data-bw-open-app="skills">${icon('monitor')}<span>在桌面打开</span></button></div>
    </div>
    <div class="bw-skill-list">${cards}</div>
    <div class="bw-unlock"><b>正在解锁 →</b>${UNLOCKING.map((item) => `<span class="chip">${esc(item)}</span>`).join('')}</div>
    <div class="bw-doc-foot"><span>ZIUO://SKILLS · SELF ASSESSMENT</span><span>自评仅作展示，会随着学习持续更新</span></div>`;
    return bwDocShell('skills', inner);
  }

  function renderBwJourney() {
    const items = TIMELINE.map((item) => `<div class="bw-jr-item${item.now ? ' is-now' : ''}">
      <div class="bw-jr-date">${esc(item.date)}</div>
      <div class="bw-jr-rail" aria-hidden="true"><i class="bw-jr-dot"></i></div>
      <div class="bw-jr-card">
        <div class="bw-jr-card-head"><h3>${esc(item.title)}</h3><span class="chip">${esc(item.tag)}</span></div>
        <p>${esc(item.text)}</p>
        <div class="bw-jr-tags">${item.chips.map((chip) => `<span>${esc(chip)}</span>`).join('')}</div>
      </div>
    </div>`).join('');
    const inner = `<div class="bw-doc-head">
      <div><div class="kicker"><i></i>JOURNEY <span>/</span> 成长足迹</div><h1>故事才写到<em>第一页。</em></h1><p class="bw-doc-lead">大一上学期像是一个“开机画面”：开始认识专业，开始把课堂里的知识变成能跑起来的东西，也开始认真想——未来想成为什么样的创作者。</p></div>
      <div class="bw-doc-actions"><button class="btn btn-glass btn-sm" type="button" data-bw-open-app="journey">${icon('monitor')}<span>在桌面打开</span></button></div>
    </div>
    <div class="bw-jr">${items}</div>
    <div class="bw-doc-foot"><span>ZIUO://JOURNEY · 2026 →</span><span>先完成，再完美；先动手，再等灵感</span></div>`;
    return bwDocShell('journey', inner);
  }

  function renderBwContact() {
    const inner = `<div class="bw-doc-head">
      <div><div class="kicker"><i></i>CONTACT <span>/</span> 联系我</div><h1>有想法，<em>就一起做出来。</em></h1><p class="bw-doc-lead">无论是课程项目、社团网站，还是某个突然冒出来的小点子，都欢迎来找我聊聊。我可能还在学习，但很愿意认真对待每一次合作。</p></div>
      <div class="bw-doc-actions"><button class="btn btn-glass btn-sm" type="button" data-bw-open-app="contact">${icon('monitor')}<span>在桌面打开</span></button></div>
    </div>
    <div class="bw-ct-grid">
      <div class="bw-ct-card bw-ct-main">
        ${bwTile('mail', true)}
        <small>EMAIL · 来信请寄</small>
        <b class="bw-ct-email">${esc(EMAIL)}</b>
        <p>可以直接复制邮箱发信；它也会同步出现在桌面「联系我」里，桌面端还可以直接唤起邮件客户端写信。</p>
        <button class="btn btn-primary btn-sm bw-ct-cta" type="button" data-bw-copy="${esc(EMAIL)}">${icon('copy')}<span>复制邮箱</span></button>
      </div>
      <div class="bw-ct-card">
        <h3>源码与近况都在 GitHub</h3>
        <p>这个个人空间的全部源码、提交记录与后续更新都公开在 GitHub 仓库里。欢迎来看、来 Star，或者提一个 Issue 告诉我哪里还能更好。</p>
        <div class="bw-ct-socials">
          <button type="button" data-bw-ext="${GITHUB_URL}">${icon('github')}<span>ziuo225/ziuo225.github.io</span>${icon('arrow-up-right')}</button>
        </div>
        <button class="btn btn-glass btn-sm bw-ct-cta" type="button" data-bw-open-app="contact">${icon('message')}<span>打开完整联系表单</span></button>
      </div>
    </div>
    <div class="bw-doc-foot"><span>ZIUO://CONTACT</span><span>通常 1–2 天内回复邮件</span></div>`;
    return bwDocShell('contact', inner);
  }

  function browserSearchAll(raw) {
    const q = String(raw || '').trim();
    if (!q) return { q, projects: [], pages: [], skills: [], timeline: [] };
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = (...values) => { const hay = values.join(' ').toLowerCase(); return tokens.every((t) => hay.includes(t)); };
    const projects = PROJECTS.filter((p) => hit(p.title, p.subtitle, p.desc, p.category, p.tags.join(' '), p.tools.join(' '), p.id));
    const pages = BROWSER_PAGES.filter((pg) => hit(pg.title, pg.desc, pg.keywords));
    const skills = SKILLS.filter((s) => hit(s.name, s.short, s.desc));
    const timeline = TIMELINE.filter((t) => hit(t.date, t.title, t.tag, t.text, t.chips.join(' ')));
    return { q, projects, pages, skills, timeline };
  }

  function renderBwSearch(q) {
    const data = browserSearchAll(q);
    const total = data.projects.length + data.pages.length + data.skills.length + data.timeline.length;
    const enc = encodeURIComponent(data.q);
    const suggestions = '<div class="bw-nt-chips"><button class="bw-nt-chip" type="button" data-bw-go="ZIUO://search?q=Lumen">Lumen</button><button class="bw-nt-chip" type="button" data-bw-go="ZIUO://search?q=JavaScript">JavaScript</button><button class="bw-nt-chip" type="button" data-bw-go="ZIUO://search?q=作品集">作品集</button><button class="bw-nt-chip" type="button" data-bw-go="ZIUO://search?q=联系">联系</button></div>';
    let results = '';
    if (!data.q) {
      results = `<div class="bw-empty">${bwTile('search', true)}<b>搜索作品、页面、能力与足迹</b><span>输入关键词，或者直接在上方地址栏输入网址打开外部网页。</span>${suggestions}</div>`;
    } else if (!total) {
      results = `<div class="bw-empty">${bwTile('search', false)}<b>站内没有找到 “${esc(data.q)}”</b><span>换一个更短的关键词试试，或者直接使用下面的网络搜索。</span>${suggestions}</div>`;
    } else {
      const sec = (title, en, items) => items.length ? `<section class="bw-res-sec"><div class="bw-res-sec-head"><h3>${title}</h3><span>${en}</span><em>${items.length}</em></div><div class="bw-res-list">${items.join('')}</div></section>` : '';
      const projItems = data.projects.map((p) => `<button class="bw-res" type="button" data-bw-go="ZIUO://project/${esc(p.id)}">
        ${bwTile(PROJECT_TILE_ICONS[p.id] || 'grid', true)}
        <span class="bw-res-copy"><b>${esc(p.title)}</b><small>${esc(p.subtitle)}</small></span>
        <span class="bw-res-url">${esc(p.category)} · ${esc(p.year)}</span>${icon('chevron-right')}
      </button>`);
      const pageItems = data.pages.map((pg) => `<button class="bw-res" type="button" data-bw-go="${esc(pg.url)}">
        ${bwTile(pg.icon, false)}
        <span class="bw-res-copy"><b>${esc(pg.title)}</b><small>${esc(pg.desc)}</small></span>
        <span class="bw-res-url">${esc(pg.url)}</span>${icon('chevron-right')}
      </button>`);
      const skillItems = data.skills.map((s) => `<button class="bw-res" type="button" data-bw-go="ZIUO://skills">
        ${bwTile(s.icon, false)}
        <span class="bw-res-copy"><b>${esc(s.name)} · ${s.value}/100</b><small>${esc(s.desc)}</small></span>
        <span class="bw-res-url">ZIUO://skills</span>${icon('chevron-right')}
      </button>`);
      const timelineItems = data.timeline.map((t) => `<button class="bw-res" type="button" data-bw-go="ZIUO://journey">
        ${bwTile('clock', false)}
        <span class="bw-res-copy"><b>${esc(t.title)} · ${esc(t.date)}</b><small>${esc(t.text)}</small></span>
        <span class="bw-res-url">ZIUO://journey</span>${icon('chevron-right')}
      </button>`);
      results = sec('作品', 'PROJECTS', projItems) + sec('页面', 'PAGES', pageItems) + sec('能力', 'SKILLS', skillItems) + sec('成长足迹', 'JOURNEY', timelineItems);
    }
    const baiduUrl = data.q ? 'https://www.baidu.com/s?wd=' + enc : 'https://www.baidu.com/';
    const sogouUrl = data.q ? 'https://www.sogou.com/web?query=' + enc : 'https://www.sogou.com/';
    const bingUrl = data.q ? 'https://cn.bing.com/search?q=' + enc : 'https://cn.bing.com/';
    const webCard = `<div class="bw-webcard">
      <div><b>去外面找找</b><small>外部网站通常禁止被内嵌，点下面按钮可在新标签页或系统浏览器打开搜索。</small></div>
      <div class="bw-webcard-btns">
        <button class="btn btn-glass btn-sm" type="button" data-bw-go="${esc(baiduUrl)}">${icon('search')}<span>百度搜索</span></button>
        <button class="btn btn-glass btn-sm" type="button" data-bw-go="${esc(sogouUrl)}">${icon('search')}<span>搜狗搜索</span></button>
        <button class="btn btn-glass btn-sm" type="button" data-bw-newtab-url="${esc(bingUrl)}">${icon('external')}<span>在新标签页打开 Bing</span></button>
      </div>
    </div>`;
    const summary = data.q ? `找到 <b>${total}</b> 个站内结果` : '输入关键词开始搜索';
    const inner = `<div class="bw-doc-head">
      <div><div class="kicker"><i></i>SEARCH <span>/</span> 站内搜索</div><h1>${data.q ? `关于 “<em>${esc(data.q)}</em>”` : '搜索这座桌面'}</h1><p class="bw-doc-lead">在作品、页面、能力与成长足迹里查找；也可以直接输入网址，让浏览器打开外部网页。</p>
        <form class="bw-searchbox" data-bw-search-form role="search">${icon('search')}<input type="text" name="q" value="${esc(data.q)}" placeholder="搜索作品、页面、技能与成长足迹…" aria-label="站内搜索" autocomplete="off" spellcheck="false"><button class="bw-search-submit" type="submit">搜索</button></form>
      </div>
    </div>
    <div class="bw-search-summary"><span>${summary}</span>${data.q && total ? '<span>按 Enter 可在地址栏重新搜索</span>' : ''}</div>
    ${results}
    ${webCard}
    <div class="bw-doc-foot"><span>ZIUO://SEARCH</span><span>站内搜索 · 不走网络</span></div>`;
    return bwDocShell('search', inner);
  }

  function renderBwNotFound(url) {
    const inner = `<div class="bw-notfound">
      <span class="bw-big-orb" aria-hidden="true">${icon('compass')}</span>
      <div class="kicker"><i></i>404 <span>/</span> PAGE NOT FOUND</div>
      <h1>这个站内页面还没有被写出来。</h1>
      <p>可能是地址输入有误，或者页面已经移动。回到新标签页，或者去作品集里逛逛。</p>
      <span class="bw-inline-code">${esc(url)}</span>
      <div class="bw-cta-row"><button class="btn btn-primary btn-sm" type="button" data-bw-go="ZIUO://newtab">${icon('home')}<span>回到新标签页</span></button><button class="btn btn-glass btn-sm" type="button" data-bw-go="ZIUO://works">${icon('grid')}<span>看看作品集</span></button></div>
    </div>`;
    return bwDocShell('notfound', inner);
  }

  function renderBrowserInternal(url) {
    const route = browserParseRoute(url);
    if (route.host === 'newtab') return renderBwNewtab();
    if (route.host === 'about') return renderBwAbout();
    if (route.host === 'works') return renderBwWorks();
    if (route.host === 'project') return renderBwProject(route.path);
    if (route.host === 'skills') return renderBwSkills();
    if (route.host === 'journey') return renderBwJourney();
    if (route.host === 'contact') return renderBwContact();
    if (route.host === 'now') return renderBwNow();
    if (route.host === 'search') return renderBwSearch(route.params.get('q') || '');
    return renderBwNotFound(url);
  }

  function renderBrowserExternalShell(url, host, blockedNow) {
    return `<div class="bw-frame-wrap">
      ${blockedNow ? '' : `<iframe class="bw-frame" title="外部网页 ${esc(host)}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-modals" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}
      <div class="bw-loading" data-bw-loading${blockedNow ? ' hidden' : ''}><span class="bw-spinner" aria-hidden="true"></span><b>正在连接 ${esc(host)}</b><small>${esc(url)}</small></div>
      <div class="bw-blocked" data-bw-blocked${blockedNow ? '' : ' hidden'}>
        <span class="bw-big-orb" aria-hidden="true">${icon('compass')}</span>
        <div class="kicker"><i></i>EMBED BLOCKED <span>/</span> 无法内嵌</div>
        <h2>这个网站不能嵌在窗口里显示</h2>
        <p>大多数网站（以及部分宿主浏览器）会通过 X-Frame-Options / CSP 等安全策略，禁止其他页面把它嵌进 iframe 显示，所以这里会提示“拒绝连接”——这不是断网。点下面的按钮到新标签页或系统浏览器里即可正常访问。</p>
        <div class="bw-blocked-url">${icon('lock')}<span>${esc(url)}</span></div>
        <div class="bw-cta-row">
          <a class="btn btn-primary btn-sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon('external')}<span>在新标签页打开</span></a>
          <button class="btn btn-glass btn-sm" type="button" data-bw-copy-link>${icon('copy')}<span>复制链接</span></button>
          <button class="btn btn-glass btn-sm" type="button" data-bw-go="ZIUO://newtab">${icon('home')}<span>返回主页</span></button>
        </div>
      </div>
    </div>
    <div class="bw-extbar">
      <span class="bw-extbar-host">${icon('lock')}<b>${esc(host)}</b><span>外部网页由目标站点独立提供</span></span>
      <span class="bw-extbar-actions"><span class="bw-extbar-hint">${blockedNow ? '该站点已禁止被内嵌' : '页面空白或显示拒绝连接？'}</span><button type="button" data-bw-act="external">${icon('external')}<span>新标签页打开</span></button></span>
    </div>`;
  }

  function renderBrowser() {
    return `<div class="browser-app" data-browser-app tabindex="-1">
      <div class="bw-tabsbar">
        <div class="bw-tabs" role="tablist" aria-label="浏览器标签页"></div>
        <button class="bw-newtab" type="button" data-bw-newtab aria-label="新建标签页" title="新建标签页 (Ctrl+T)">${icon('plus')}</button>
        <span class="bw-tabs-brand" aria-hidden="true">${icon('compass')} ZIUO BROWSER</span>
      </div>
      <div class="bw-toolbar">
        <div class="bw-nav">
          <button class="bw-icon-btn" type="button" data-bw-act="back" aria-label="后退" title="后退">${icon('arrow-left')}</button>
          <button class="bw-icon-btn" type="button" data-bw-act="forward" aria-label="前进" title="前进">${icon('arrow-right')}</button>
          <button class="bw-icon-btn" type="button" data-bw-act="reload" aria-label="刷新当前页面" title="刷新当前页面 (F5)">${icon('refresh')}</button>
          <button class="bw-icon-btn" type="button" data-bw-act="home" aria-label="新标签页" title="新标签页">${icon('home')}</button>
        </div>
        <form class="bw-omnibox" data-bw-omniform role="search">
          <span class="bw-omni-ico" data-bw-omni-ico>${icon('search')}</span>
          <input type="text" data-bw-omnibox placeholder="搜索站内内容，或输入网址…" aria-label="地址与搜索" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
          <button class="bw-omni-go" type="submit" aria-label="前往" title="前往">${icon('arrow-right')}</button>
        </form>
        <div class="bw-tools">
          <button class="bw-icon-btn" type="button" data-bw-act="copy" aria-label="复制链接" title="复制链接">${icon('copy')}</button>
          <button class="bw-icon-btn" type="button" data-bw-act="external" aria-label="在新标签页打开" title="在新标签页打开">${icon('external')}</button>
        </div>
      </div>
      <div class="bw-progress" aria-hidden="true"><i></i></div>
      <div class="bw-viewport" data-bw-viewport></div>
    </div>`;
  }

  function mountBrowser(el, win) {
    const root = $('.browser-app', el);
    if (!root) return;
    const tabsEl = $('.bw-tabs', root);
    const viewport = $('[data-bw-viewport]', root);
    const omnibox = $('[data-bw-omnibox]', root);
    const omniIco = $('[data-bw-omni-ico]', root);
    const backBtn = $('[data-bw-act="back"]', root);
    const fwdBtn = $('[data-bw-act="forward"]', root);
    const copyBtn = $('[data-bw-act="copy"]', root);
    const extBtn = $('[data-bw-act="external"]', root);
    if (!tabsEl || !viewport || !omnibox) return;
    const ui = { seq: 0, timer: null };

    function browserCreateTab(startUrl) {
      const url = startUrl || BROWSER_NEWTAB;
      browserSession.seq += 1;
      return { id: 'bt-' + browserSession.seq + '-' + Math.floor(Math.random() * 1296).toString(36), title: browserTitleFor(url), url, history: [url], index: 0 };
    }
    function tabById(id) { return browserSession.tabs.find((t) => t.id === id) || null; }
    function activeTab() { return tabById(browserSession.activeId) || browserSession.tabs[0] || null; }

    if (!browserSession.tabs.length) browserSession.tabs.push(browserCreateTab(BROWSER_NEWTAB));
    if (!tabById(browserSession.activeId)) browserSession.activeId = browserSession.tabs[0].id;

    function syncChrome(tab) {
      const current = tab || activeTab();
      if (!current) return;
      tabsEl.innerHTML = browserTabsHTML(browserSession.tabs, current.id);
      const activeEl = $('.bw-tab.is-active', tabsEl);
      if (activeEl) {
        const left = activeEl.offsetLeft;
        const right = left + activeEl.offsetWidth;
        if (left < tabsEl.scrollLeft) tabsEl.scrollLeft = left;
        else if (right > tabsEl.scrollLeft + tabsEl.clientWidth) tabsEl.scrollLeft = right - tabsEl.clientWidth + 4;
      }
      const external = browserIsExternal(current.url);
      const route = external ? null : browserParseRoute(current.url);
      const isNew = !!(route && route.host === 'newtab');
      omnibox.value = isNew ? '' : current.url;
      omniIco.innerHTML = external ? icon('lock') : (isNew ? icon('search') : icon('compass'));
      backBtn.disabled = current.index <= 0;
      fwdBtn.disabled = current.index >= current.history.length - 1;
      copyBtn.disabled = isNew;
      extBtn.disabled = !external;
      copyBtn.title = external ? '复制网页链接' : '复制站内地址';
      root.dataset.kind = external ? 'external' : 'internal';
      root.dataset.page = external ? 'external' : route.host;
    }

    function renderActive(opts) {
      opts = opts || {};
      const tab = activeTab();
      if (!tab) return;
      tab.url = tab.history[tab.index] || tab.url;
      tab.title = browserTitleFor(tab.url);
      ui.seq += 1;
      const seq = ui.seq;
      clearTimeout(ui.timer);
      syncChrome(tab);
      if (browserIsExternal(tab.url)) {
        const host = browserExternalHost(tab.url);
        const preBlocked = browserIsBlockedHost(tab.url);
        viewport.innerHTML = renderBrowserExternalShell(tab.url, host, preBlocked);
        if (preBlocked) {
          root.classList.remove('is-loading');
          viewport.scrollTop = 0;
          return;
        }
        const iframe = $('.bw-frame', viewport);
        const loading = $('[data-bw-loading]', viewport);
        const blocked = $('[data-bw-blocked]', viewport);
        let done = false;
        const showBlocked = (permanent) => {
          if (seq !== ui.seq || !root.isConnected) return;
          clearTimeout(ui.timer);
          root.classList.remove('is-loading');
          if (loading) loading.hidden = true;
          if (blocked) blocked.hidden = false;
          if (permanent) done = true;
        };
        const settle = () => {
          if (done || seq !== ui.seq || !root.isConnected) return;
          done = true;
          clearTimeout(ui.timer);
          root.classList.remove('is-loading');
          if (loading) loading.hidden = true;
          if (blocked) blocked.hidden = true;
        };
        ui.timer = setTimeout(() => showBlocked(false), 5200);
        if (iframe) {
          iframe.addEventListener('load', () => {
            if (seq !== ui.seq) return;
            let bad = false;
            try {
              const doc = iframe.contentDocument;
              if (doc && (doc.URL === 'about:blank' || /^chrome-error:/i.test(doc.URL || ''))) bad = true;
            } catch (err) {}
            if (bad) showBlocked(true); else settle();
          });
          root.classList.add('is-loading');
          iframe.src = tab.url;
        }
      } else {
        root.classList.remove('is-loading');
        viewport.innerHTML = renderBrowserInternal(tab.url);
        if (opts.focusSelector) {
          const target = $(opts.focusSelector, viewport);
          if (target) requestAnimationFrame(() => { if (target.isConnected) target.focus({ preventScroll: true }); });
        }
      }
    }

    function copyActiveUrl() {
      const tab = activeTab();
      if (!tab) return;
      if (tab.url === BROWSER_NEWTAB) { showToast('新标签页没有可复制的链接', 2000, 'info'); return; }
      copyText(tab.url);
      showToast('链接已复制', 2200, 'copy');
    }

    function openExternalWindow(url) {
      if (!url) return;
      let popup = null;
      try { popup = window.open(url, '_blank'); } catch (err) {}
      if (popup) {
        try { popup.opener = null; } catch (err) {}
        showToast('已在新标签页打开外部网页', 2000, 'external');
        return;
      }
      try {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {}
      copyText(url);
      showToast('若没有弹出新标签页，链接已复制，可粘贴到浏览器打开', 3600, 'external');
    }

    function navigate(raw) {
      const tab = activeTab();
      if (!tab) return;
      const resolved = browserResolveInput(raw);
      if (resolved.error) { showToast(resolved.error, 2600, 'info'); return; }
      const target = resolved.url;
      const unchanged = target === tab.url;
      if (!unchanged) {
        tab.history = tab.history.slice(0, tab.index + 1);
        tab.history.push(target);
        if (tab.history.length > 60) tab.history.shift();
        tab.index = tab.history.length - 1;
      }
      tab.url = target;
      tab.title = browserTitleFor(target);
      renderActive();
    }

    function stepHistory(delta) {
      const tab = activeTab();
      if (!tab) return;
      const next = tab.index + delta;
      if (next < 0 || next >= tab.history.length) return;
      tab.index = next;
      tab.url = tab.history[next];
      tab.title = browserTitleFor(tab.url);
      renderActive();
    }

    function switchTab(id) {
      if (!tabById(id) || browserSession.activeId === id) return;
      browserSession.activeId = id;
      renderActive();
    }

    function addTab(url) {
      if (browserSession.tabs.length >= BROWSER_MAX_TABS) { showToast(`最多同时打开 ${BROWSER_MAX_TABS} 个标签页`, 2400, 'info'); return; }
      const tab = browserCreateTab(url || BROWSER_NEWTAB);
      browserSession.tabs.push(tab);
      browserSession.activeId = tab.id;
      renderActive();
    }

    function closeTab(id) {
      const idx = browserSession.tabs.findIndex((t) => t.id === id);
      if (idx < 0) return;
      const wasActive = browserSession.activeId === id;
      browserSession.tabs.splice(idx, 1);
      if (!browserSession.tabs.length) browserSession.tabs.push(browserCreateTab(BROWSER_NEWTAB));
      if (wasActive) {
        const next = browserSession.tabs[Math.min(idx, browserSession.tabs.length - 1)];
        browserSession.activeId = next.id;
        renderActive();
      } else {
        syncChrome(activeTab());
      }
    }

    root.addEventListener('pointerdown', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      if (t.closest('input,textarea,select,button,a,[contenteditable],[tabindex],label')) return;
      root.focus({ preventScroll: true });
    });

    root.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const tabClose = target.closest('[data-bw-tab-close]');
      if (tabClose && root.contains(tabClose)) { e.preventDefault(); e.stopPropagation(); closeTab(tabClose.dataset.bwTabClose); return; }
      const tabEl = target.closest('[data-bw-tab]');
      if (tabEl && tabsEl.contains(tabEl)) { e.preventDefault(); switchTab(tabEl.dataset.bwTab); return; }
      if (target.closest('[data-bw-newtab]')) { e.preventDefault(); addTab(BROWSER_NEWTAB); return; }
      const actEl = target.closest('[data-bw-act]');
      if (actEl) {
        e.preventDefault();
        const act = actEl.dataset.bwAct;
        if (act === 'back') stepHistory(-1);
        else if (act === 'forward') stepHistory(1);
        else if (act === 'reload') renderActive({ reload: true });
        else if (act === 'home') navigate(BROWSER_NEWTAB);
        else if (act === 'copy') copyActiveUrl();
        else if (act === 'external') { const tab = activeTab(); if (tab && browserIsExternal(tab.url)) openExternalWindow(tab.url); }
        return;
      }
      if (target.closest('[data-bw-copy-link]')) { e.preventDefault(); copyActiveUrl(); return; }
      const copyEl = target.closest('[data-bw-copy]');
      if (copyEl) {
        e.preventDefault();
        const val = copyEl.dataset.bwCopy || '';
        copyText(val);
        showToast('已复制：' + val, 2400, 'copy');
        return;
      }
      const newWinEl = target.closest('[data-bw-newtab-url]');
      if (newWinEl) { e.preventDefault(); openExternalWindow(newWinEl.dataset.bwNewtabUrl); return; }
      const openAppEl = target.closest('[data-bw-open-app]');
      if (openAppEl) { e.preventDefault(); openApp(openAppEl.dataset.bwOpenApp); return; }
      const openProjEl = target.closest('[data-bw-open-project]');
      if (openProjEl) { e.preventDefault(); openProject(openProjEl.dataset.bwOpenProject); return; }
      const extEl = target.closest('[data-bw-ext]');
      if (extEl) { e.preventDefault(); window.open(extEl.dataset.bwExt || GITHUB_URL, '_blank', 'noopener,noreferrer'); showToast('已在新标签页打开外部链接', 1800, 'external'); return; }
      const socialEl = target.closest('[data-bw-demo-social]');
      if (socialEl) { e.preventDefault(); window.open(GITHUB_URL, '_blank', 'noopener,noreferrer'); return; }
      const goEl = target.closest('[data-bw-go]');
      if (goEl) { e.preventDefault(); navigate(goEl.dataset.bwGo); return; }
    });

    root.addEventListener('submit', (e) => {
      const form = e.target instanceof Element ? e.target : null;
      if (!form || !form.matches('form')) return;
      if (form.matches('[data-bw-omniform]')) {
        e.preventDefault();
        const value = omnibox.value.trim();
        if (!value) { omnibox.focus(); return; }
        navigate(value);
        omnibox.blur();
        return;
      }
      if (form.matches('[data-bw-search-form]')) {
        e.preventDefault();
        const input = $('input[name="q"]', form);
        const value = input ? input.value.trim() : '';
        const tab = activeTab();
        if (!value) {
          const route = tab && !browserIsExternal(tab.url) ? browserParseRoute(tab.url) : null;
          if (route && route.host === 'search') navigate('ZIUO://search');
          else if (input) input.focus();
          return;
        }
        navigate(value);
      }
    });

    root.addEventListener('keydown', (e) => {
      const key = e.key;
      if (key === 'Escape' && e.target === omnibox) {
        const tab = activeTab();
        if (tab) {
          const isNew = !browserIsExternal(tab.url) && browserParseRoute(tab.url).host === 'newtab';
          omnibox.value = isNew ? '' : tab.url;
        }
        omnibox.blur();
        e.stopPropagation();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === 'l') {
        e.preventDefault(); e.stopPropagation();
        omnibox.focus(); omnibox.select();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === 't') {
        e.preventDefault(); e.stopPropagation();
        addTab(BROWSER_NEWTAB);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === 'k') {
        e.preventDefault(); e.stopPropagation();
        omnibox.focus(); omnibox.select();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === 'r') {
        e.preventDefault(); e.stopPropagation();
        renderActive({ reload: true });
        return;
      }
      if (key === 'F5') {
        e.preventDefault(); e.stopPropagation();
        renderActive({ reload: true });
        return;
      }
      if (key === 'Enter' || key === ' ') {
        const t = e.target instanceof Element ? e.target : null;
        const tabEl = t ? t.closest('[data-bw-tab]') : null;
        if (tabEl && tabsEl.contains(tabEl) && !t.closest('button')) {
          e.preventDefault();
          switchTab(tabEl.dataset.bwTab);
        }
      }
    });

    /* 从桌面网址快捷方式进入：如果当前停在新标签页就直接打开，否则新开标签页；标签页满时复用当前页 */
    function openFromSystem(target) {
      const resolved = browserResolveInput(target);
      if (resolved.error) { showToast(resolved.error, 2400, 'info'); return; }
      const url = resolved.url;
      const cur = activeTab();
      const curIsNew = !cur || (!browserIsExternal(cur.url) && browserParseRoute(cur.url).host === 'newtab');
      if (cur && curIsNew) { browserSession.activeId = cur.id; navigate(url); return; }
      if (browserSession.tabs.length < BROWSER_MAX_TABS) { addTab(url); return; }
      if (cur) { browserSession.activeId = cur.id; navigate(url); }
    }
    browserSession.open = { win: win, open: (target) => openFromSystem(target) };
    if (browserSession.pendingUrl) {
      const pending = browserSession.pendingUrl;
      browserSession.pendingUrl = null;
      openFromSystem(pending);
    } else {
      renderActive();
    }
  }

/* =========================================================
     System Apps · Shared helpers
     ========================================================= */
  function zjsStorageBytes() {
    let local = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const val = localStorage.getItem(key) || '';
        local += (String(key || '').length + val.length) * 2;
      }
    } catch (err) {}
    let files = 0;
    (state.files || []).forEach((f) => { files += Number(f.size) || 0; });
    (state.trashFiles || []).forEach((f) => { files += Number(f.size) || 0; });
    return local + files;
  }
  function sysToneIsInk(tone) { return tone === 'ink' || tone === 'dark'; }
  function sysDateText(ts) {
    const n = Number(ts) || 0;
    if (!n) return '系统应用';
    const d = new Date(n);
    if (Number.isNaN(d.getTime())) return '系统应用';
    const now = new Date();
    const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    if (sameDay) return '今天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (d.getFullYear() === now.getFullYear()) return (d.getMonth() + 1) + '月' + d.getDate() + '日';
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
  }

  /* =========================================================
     System App · 文件资源管理器 (File Explorer)
     ========================================================= */
  function ensureExplorerState() {
    if (!state.explorer) state.explorer = { view: 'all', query: '', sort: 'name', layout: 'grid' };
    return state.explorer;
  }
  function exAppItems() {
    const out = [];
    $$('#desktopIcons .d-icon[data-open]:not([hidden])').forEach((el) => {
      const appId = el.dataset.open;
      const def = APPS[appId];
      if (!def) return;
      const labelEl = $('.d-label', el);
      out.push({
        kind: 'app', id: appId, name: (labelEl && labelEl.textContent.trim()) || def.name,
        sub: '应用快捷方式 · ' + (def.sub || '应用'), icon: def.icon, tone: def.tileTone || def.tone || 'light', date: 0
      });
    });
    return out;
  }
  function exFolderItems() {
    /* 桌面视图只列出顶层文件夹；子文件夹在所属文件夹窗口里查看 */
    return state.folders.filter((f) => !f.parentId).map((f) => {
      const count = folderItemCount(f);
      return {
        kind: 'folder', id: f.id, name: f.name, sub: '文件夹' + (count ? ' · ' + count + ' 个项目' : ' · 空文件夹') + ' · ' + sysDateText(f.createdAt),
        icon: 'folder', tone: 'light', date: Number(f.createdAt) || 0
      };
    });
  }
  function exFileItems() {
    return state.files.filter((f) => !f.folderId).map((f) => {
      const info = fileKindInfo(f);
      return {
        kind: 'file', id: f.id, name: f.name, sub: info.label + ' · ' + formatBytes(f.size || 0),
        icon: info.icon, tone: 'light', date: Number(f.createdAt) || 0
      };
    });
  }
  function exCounts() {
    let apps = 0;
    $$('#desktopIcons .d-icon[data-open]:not([hidden])').forEach(() => { apps += 1; });
    return { apps, folders: state.folders.filter((f) => !f.parentId).length, files: state.files.filter((f) => !f.folderId).length };
  }
  function exTitleFor(view) {
    return view === 'folders' ? '桌面文件夹' : view === 'files' ? '桌面文件' : view === 'recent' ? '最近添加' : '桌面';
  }
  function exVisibleItems(ex) {
    let items;
    if (ex.view === 'folders') items = exFolderItems();
    else if (ex.view === 'files') items = exFileItems();
    else if (ex.view === 'recent') {
      items = exFolderItems().concat(exFileItems()).sort((a, b) => (b.date - a.date) || a.name.localeCompare(b.name, 'zh-Hans-CN')).slice(0, 6);
      if (items.length > 1) items.sort((a, b) => exCompareItems(a, b, ex.sort));
    } else items = exAppItems().concat(exFolderItems()).concat(exFileItems());
    const q = String(ex.query || '').trim().toLowerCase();
    if (q) items = items.filter((it) => (it.name + ' ' + it.sub).toLowerCase().includes(q));
    return items.sort((a, b) => exCompareItems(a, b, ex.sort));
  }
  function exCompareItems(a, b, sort) {
    if (sort === 'time') return (b.date - a.date) || a.name.localeCompare(b.name, 'zh-Hans-CN') || a.kind.localeCompare(b.kind);
    if (sort === 'type') {
      const order = { app: 0, folder: 1, file: 2 };
      return (order[a.kind] - order[b.kind]) || a.name.localeCompare(b.name, 'zh-Hans-CN');
    }
    return a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' }) || a.kind.localeCompare(b.kind);
  }
  function exStoragePct(bytes) {
    const cap = 5 * 1024 * 1024;
    return Math.max(4, Math.min(100, Math.round((bytes / cap) * 100)));
  }
  function exEmptyHTML(ex) {
    const q = String(ex.query || '').trim();
    if (q) {
      return `<div class="ex-empty">${icon('search')}<b>没有找到与「${esc(q)}」匹配的项目</b><span>换个关键词，或清除搜索查看桌面上的所有内容。</span><button class="ex-btn" type="button" data-ex-clear-search>清除搜索</button></div>`;
    }
    if (ex.view === 'files') {
      return `<div class="ex-empty">${icon('file')}<b>桌面上还没有文件</b><span>把文件拖到桌面，或点击右上角的「上传」保存到浏览器本地。</span><button class="ex-btn is-primary" type="button" data-ex-upload data-ex-empty-upload>${icon('upload')}<span>上传文件</span></button></div>`;
    }
    if (ex.view === 'folders') {
      return `<div class="ex-empty">${icon('folder')}<b>还没有桌面文件夹</b><span>回到桌面，在空白处右键选择「新建 → 新建文件夹」，或按 Ctrl + Shift + N。新文件夹会立刻出现在这里。</span></div>`;
    }
    return `<div class="ex-empty">${icon('clock')}<b>最近还没有新增内容</b><span>上传文件或新建桌面文件夹后，会在这里按时间排列。</span></div>`;
  }
  function exItemHTML(it) {
    const ink = sysToneIsInk(it.tone) ? ' is-ink' : '';
    const labelVerb = it.kind === 'app' ? '打开' : it.kind === 'folder' ? '打开文件夹' : '预览文件';
    const actions = [];
    if (it.kind === 'file') {
      actions.push(`<button class="ex-act" type="button" data-ex-act="download" data-ex-id="${esc(it.id)}" title="下载 ${esc(it.name)}" aria-label="下载 ${esc(it.name)}">${icon('download')}</button>`);
      actions.push(`<button class="ex-act" type="button" data-ex-act="delete-file" data-ex-id="${esc(it.id)}" title="移到回收站：${esc(it.name)}" aria-label="移到回收站 ${esc(it.name)}">${icon('trash')}</button>`);
    } else if (it.kind === 'folder') {
      actions.push(`<button class="ex-act" type="button" data-ex-act="delete-folder" data-ex-id="${esc(it.id)}" title="移到回收站：${esc(it.name)}" aria-label="移到回收站 ${esc(it.name)}">${icon('trash')}</button>`);
    }
    return `<div class="ex-item${actions.length ? ' has-actions' : ''}" data-ex-kind="${it.kind}" data-ex-id="${esc(it.id)}">
      <button class="ex-open" type="button" data-ex-open="${it.kind}" data-ex-id="${esc(it.id)}" aria-label="${labelVerb} ${esc(it.name)}" title="${esc(it.name)}">
        <span class="ex-ico${ink}">${icon(it.icon)}</span>
        <span class="ex-copy"><b>${esc(it.name)}</b><small>${esc(it.sub)}</small></span>
      </button>
      ${actions.length ? `<span class="ex-item-actions">${actions.join('')}</span>` : ''}
    </div>`;
  }
  function exBodyHTML(ex) {
    const items = exVisibleItems(ex);
    if (!items.length) return exEmptyHTML(ex);
    const grid = ex.layout === 'grid';
    const headTitle = exTitleFor(ex.view) + (ex.query.trim() ? ' · 搜索' : '');
    return `<div class="ex-sec-head"><b class="ex-sec-title">${esc(headTitle)}</b><span class="ex-sec-meta">${items.length} 个项目</span></div>
      <div class="${grid ? 'ex-grid' : 'ex-list'}" role="list" aria-label="${esc(exTitleFor(ex.view))}">${items.map(exItemHTML).join('')}</div>`;
  }
  function renderExplorer() {
    const ex = ensureExplorerState();
    const counts = exCounts();
    const used = zjsStorageBytes();
    const recentCount = Math.min(6, counts.folders + counts.files);
    const trashCount = state.files ? (state.trashFiles.length + state.trashFolders.length) : 0;
    const nav = [
      { id: 'all', label: '桌面', icon: 'monitor', count: counts.apps + counts.folders + counts.files },
      { id: 'folders', label: '文件夹', icon: 'folder', count: counts.folders },
      { id: 'files', label: '文件', icon: 'file', count: counts.files },
      { id: 'recent', label: '最近添加', icon: 'clock', count: recentCount }
    ];
    const visible = exVisibleItems(ex);
    return `<div class="ex-app" data-ex-app>
      <aside class="ex-side" aria-label="快速访问">
        <div class="ex-side-title">快速访问</div>
        <nav class="ex-nav">
          ${nav.map((n) => `<button type="button" class="ex-nav-btn${ex.view === n.id ? ' is-active' : ''}" data-ex-view="${n.id}" aria-pressed="${ex.view === n.id}">${icon(n.icon)}<span>${n.label}</span><em>${n.count}</em></button>`).join('')}
        </nav>
        <div class="ex-side-title">系统</div>
        <nav class="ex-nav">
          <button type="button" class="ex-nav-btn" data-ex-recycle>${icon('trash')}<span>回收站</span><em>${trashCount}</em></button>
        </nav>
        <div class="ex-side-card">
          <small>本地存储</small>
          <b data-ex-storage>${formatBytes(used)}</b>
          <div class="ex-bar" aria-hidden="true"><i data-ex-storage-bar style="width:${exStoragePct(used)}%"></i></div>
          <small>桌面文件保存在浏览器本机，不上传云端。</small>
        </div>
      </aside>
      <section class="ex-main">
        <header class="ex-top">
          <div class="ex-crumbs">
            <span class="ex-crumb">${icon('explorer')}<span id="exTitle">${esc(exTitleFor(ex.view))}</span></span>
            <span class="ex-count" id="exCount">${visible.length} 个项目</span>
          </div>
          <div class="ex-toolbar" role="toolbar" aria-label="资源管理器工具栏">
            <label class="ex-search">${icon('search')}<input id="exSearch" type="search" placeholder="搜索桌面" autocomplete="off" spellcheck="false" aria-label="搜索桌面" value="${esc(ex.query)}"></label>
            <select class="ex-select" id="exSort" aria-label="排序方式">
              <option value="name"${ex.sort === 'name' ? ' selected' : ''}>按名称</option>
              <option value="type"${ex.sort === 'type' ? ' selected' : ''}>按类型</option>
              <option value="time"${ex.sort === 'time' ? ' selected' : ''}>按修改时间</option>
            </select>
            <button class="ex-btn is-icon" type="button" data-ex-layout="grid" aria-label="网格视图" aria-pressed="${ex.layout === 'grid'}" title="网格视图">${icon('grid')}</button>
            <button class="ex-btn is-icon" type="button" data-ex-layout="list" aria-label="列表视图" aria-pressed="${ex.layout === 'list'}" title="列表视图">${icon('list')}</button>
            <button class="ex-btn is-icon" type="button" data-ex-new-folder title="在桌面新建文件夹" aria-label="在桌面新建文件夹">${icon('folder-plus')}</button>
            <button class="ex-btn is-icon" type="button" data-ex-new-text title="新建空白文档（.txt 记事本）" aria-label="新建空白文档">${icon('file')}</button>
            <button class="ex-btn is-icon" type="button" data-ex-new-note title="新建笔记并打开记事本" aria-label="新建笔记并打开记事本">${icon('notepad')}</button>
            <button class="ex-btn is-primary" type="button" data-ex-upload title="上传文件到桌面" aria-label="上传文件到桌面">${icon('upload')}<span class="ex-btn-label">上传</span></button>
          </div>
        </header>
        <div class="ex-body" id="exBody">${exBodyHTML(ex)}</div>
        <footer class="ex-status"><span>${counts.apps} 个应用快捷方式 · ${counts.folders} 个文件夹 · ${counts.files} 个文件</span><span>${state.filesLoaded === false ? '正在读取本地文件…' : '桌面内容已同步'}</span></footer>
      </section>
    </div>`;
  }
  function exRefreshList(scope) {
    if (!scope) return;
    const ex = ensureExplorerState();
    const body = $('#exBody', scope);
    if (body) body.innerHTML = exBodyHTML(ex);
    const count = $('#exCount', scope);
    if (count) count.textContent = exVisibleItems(ex).length + ' 个项目';
    $$('[data-ex-layout]', scope).forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.exLayout === ex.layout)));
  }
  function exRefreshShell(body, focusSearch, caret) {
    if (!body || !body.isConnected) return;
    const ex = ensureExplorerState();
    const prev = $('#exSearch', body);
    const hadSearchFocus = document.activeElement === prev;
    const scroll = ($('#exBody', body) || {}).scrollTop || 0;
    const pos = prev ? prev.selectionStart : (caret || 0);
    body.innerHTML = renderExplorer();
    const nextBody = $('#exBody', body);
    if (nextBody) nextBody.scrollTop = scroll;
    if (focusSearch) {
      const input = $('#exSearch', body);
      if (input) {
        input.focus({ preventScroll: true });
        const p = Math.min(typeof pos === 'number' ? pos : input.value.length, input.value.length);
        try { input.setSelectionRange(p, p); } catch (err) {}
      }
    } else if (hadSearchFocus) {
      const input = $('#exSearch', body);
      if (input) input.focus({ preventScroll: true });
    }
  }
  function refreshExplorerWindows() {
    $$('.window[data-app="explorer"]').forEach((win) => {
      if (!win.isConnected || win.classList.contains('is-closing')) return;
      const body = $('.win-body', win);
      if (!body) return;
      const search = $('#exSearch', body);
      const active = document.activeElement;
      const focusSearch = active === search;
      const scroller = $('#exBody', body);
      const scrollTop = scroller ? scroller.scrollTop : 0;
      let pos = 0;
      try { if (search) pos = search.selectionStart || 0; } catch (err) {}
      body.innerHTML = renderExplorer();
      const nextScroller = $('#exBody', body);
      if (nextScroller) nextScroller.scrollTop = scrollTop;
      if (focusSearch) {
        const input = $('#exSearch', body);
        if (input) {
          input.focus({ preventScroll: true });
          try { input.setSelectionRange(pos, pos); } catch (err) {}
        }
      }
    });
  }
  function mountExplorer(body, win) {
    ensureExplorerState();
    const getScope = () => $('.ex-app', body) || body;
    body.addEventListener('click', async (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const navBtn = t.closest('[data-ex-view]');
      if (navBtn) {
        const ex = ensureExplorerState();
        ex.view = navBtn.dataset.exView;
        ex.query = '';
        exRefreshShell(body, false);
        return;
      }
      if (t.closest('[data-ex-recycle]')) { openApp('recycle'); return; }
      if (t.closest('[data-ex-new-folder]')) { runCommand('new-folder'); return; }
      if (t.closest('[data-ex-new-text]')) { createBlankDocument(); return; }
      if (t.closest('[data-ex-new-note]')) { openApp('notepad'); return; }
      if (t.closest('[data-ex-upload]')) {
        const picker = $('#filePicker');
        if (picker) { picker.value = ''; picker.click(); }
        return;
      }
      if (t.closest('[data-ex-clear-search]')) {
        const ex = ensureExplorerState();
        ex.query = '';
        exRefreshShell(body, true);
        return;
      }
      const layoutBtn = t.closest('[data-ex-layout]');
      if (layoutBtn) {
        const ex = ensureExplorerState();
        ex.layout = layoutBtn.dataset.exLayout === 'list' ? 'list' : 'grid';
        exRefreshList(getScope());
        return;
      }
      const actBtn = t.closest('[data-ex-act]');
      if (actBtn) {
        e.preventDefault();
        e.stopPropagation();
        const act = actBtn.dataset.exAct;
        const id = actBtn.dataset.exId;
        if (act === 'download') {
          downloadDesktopFile(id);
        } else if (act === 'delete-file') {
          const file = state.files.find((f) => f.id === id);
          const ok = await deleteFileToTrash(id);
          if (ok && file) pushNotification({ title: '文件已移到回收站', body: '「' + file.name + '」可在回收站中还原或彻底删除。', icon: 'trash', tone: 'paper', app: 'recycle' });
        } else if (act === 'delete-folder') {
          const folder = getFolder(id);
          const removed = trashFolder(id);
          if (removed) {
            refreshRecycleWindows();
            refreshExplorerWindows();
            showToast('已移到回收站「' + removed.name + '」', 2500, 'trash');
            pushNotification({ title: '文件夹已移到回收站', body: '「' + removed.name + '」可以在回收站中还原或彻底删除。', icon: 'trash', tone: 'paper', app: 'recycle' });
          }
        }
        return;
      }
      const openBtn = t.closest('[data-ex-open]');
      if (openBtn) {
        e.preventDefault();
        const kind = openBtn.dataset.exOpen;
        const id = openBtn.dataset.exId;
        if (kind === 'app') openApp(id);
        else if (kind === 'folder') openFolder(id);
        else if (kind === 'file') openFileWindow(id);
      }
    });
    body.addEventListener('input', (e) => {
      const t = e.target;
      if (t instanceof HTMLInputElement && t.id === 'exSearch') {
        const ex = ensureExplorerState();
        ex.query = t.value;
        exRefreshList(getScope());
      }
    });
    body.addEventListener('change', (e) => {
      const t = e.target;
      if (t instanceof HTMLSelectElement && t.id === 'exSort') {
        const ex = ensureExplorerState();
        ex.sort = t.value;
        exRefreshList(getScope());
      }
    });
  }

/* =========================================================
     System App · 计算器 (Calculator)
     ========================================================= */
  const CALC_STORE_KEY = 'zjs-win11-calc-state';
  const CALC_MAX_HISTORY = 12;
  let calcWork = null;

  function calcResetWork() {
    calcWork = { cur: '0', acc: null, op: null, waiting: true, lastExpr: '', justEvaluated: false, error: null, bExpr: null };
    return calcWork;
  }
  function ensureCalcState() {
    if (!state.calc) {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(CALC_STORE_KEY) || 'null'); } catch (err) { saved = null; }
      let history = [];
      if (saved && Array.isArray(saved.history)) {
        history = saved.history.filter((h) => h && typeof h.expr === 'string' && typeof h.result === 'string')
          .map((h) => ({ expr: String(h.expr).slice(0, 120), result: String(h.result).slice(0, 60), ts: Number(h.ts) || Date.now() }))
          .slice(0, CALC_MAX_HISTORY);
      }
      const mode = saved && saved.mode === 'scientific' ? 'scientific' : 'standard';
      const angle = saved && saved.angle === 'RAD' ? 'RAD' : 'DEG';
      const memory = saved && typeof saved.memory === 'number' && Number.isFinite(saved.memory) ? saved.memory : 0;
      state.calc = { mode, angle, history, memory, historyOpen: true };
    }
    if (!calcWork) calcResetWork();
    return state.calc;
  }
  function saveCalcStore() {
    const ca = ensureCalcState();
    try {
      localStorage.setItem(CALC_STORE_KEY, JSON.stringify({
        mode: ca.mode, angle: ca.angle, memory: Number.isFinite(ca.memory) ? ca.memory : 0,
        history: ca.history.slice(0, CALC_MAX_HISTORY)
      }));
    } catch (err) {}
  }
  function caFormat(n) {
    if (typeof n !== 'number' || !Number.isFinite(n)) return null;
    if (Object.is(n, -0)) n = 0;
    const abs = Math.abs(n);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
      let s = n.toExponential(8).replace(/\.?0+e/, 'e').replace('e+', 'e');
      return s;
    }
    let s = String(parseFloat(n.toPrecision(12)));
    if (s === '-0') s = '0';
    return s;
  }
  function caOpSym(op) { return op === '+' ? '+' : op === '-' ? '−' : op === '*' ? '×' : op === '/' ? '÷' : op === '^' ? '^' : op; }
  function caSetError(msg) {
    const w = calcWork;
    w.cur = msg || '错误';
    w.error = w.cur;
    w.acc = null;
    w.op = null;
    w.waiting = true;
    w.justEvaluated = true;
    w.lastExpr = '';
    w.bExpr = null;
  }
  function caDigitsLength(s) { return String(s || '').replace('-', '').replace('.', '').length; }
  function calcInputDigit(d) {
    const w = calcWork;
    if (w.error) calcResetWork();
    if (calcWork.justEvaluated && calcWork.op === null) calcResetWork();
    const cur = calcWork;
    cur.bExpr = null;
    if (cur.waiting) { cur.cur = d; cur.waiting = false; cur.justEvaluated = false; }
    else if (cur.cur === '0') cur.cur = d;
    else if (cur.cur === '-0') cur.cur = '-' + d;
    else if (caDigitsLength(cur.cur) < 15) cur.cur += d;
  }
  function calcInputDot() {
    let w = calcWork;
    if (w.error) { calcResetWork(); w = calcWork; }
    if (w.justEvaluated && w.op === null) { calcResetWork(); w = calcWork; }
    w.bExpr = null;
    if (w.waiting) { w.cur = '0.'; w.waiting = false; w.justEvaluated = false; }
    else if (!w.cur.includes('.')) w.cur += '.';
  }
  function calcToggleSign() {
    const w = calcWork;
    if (w.error) return;
    if (w.cur === '0' || w.cur === '0.') return;
    w.cur = w.cur.startsWith('-') ? w.cur.slice(1) : '-' + w.cur;
    w.waiting = false;
    w.justEvaluated = false;
    w.bExpr = null;
  }
  function calcBackspace() {
    let w = calcWork;
    if (w.error) { calcResetWork(); return; }
    if (w.waiting) return;
    if (w.cur.length <= 1 || (w.cur.length === 2 && w.cur[0] === '-')) { w.cur = '0'; w.waiting = true; }
    else {
      w.cur = w.cur.slice(0, -1);
      if (w.cur === '' || w.cur === '-') { w.cur = '0'; w.waiting = true; }
    }
    w.bExpr = null;
    w.justEvaluated = false;
  }
  function calcClearEntry() {
    const w = calcWork;
    if (w.error) { calcResetWork(); return; }
    w.cur = '0';
    w.waiting = true;
    w.justEvaluated = false;
    w.bExpr = null;
    if (w.op === null) w.lastExpr = '';
  }
  function calcClearAll() {
    const ca = ensureCalcState();
    const mem = ca.memory;
    calcResetWork();
    ca.memory = mem;
  }
  function caApplyBinary(a, b, op) {
    let res;
    if (op === '+') res = a + b;
    else if (op === '-') res = a - b;
    else if (op === '*') res = a * b;
    else if (op === '/') {
      if (b === 0) return { error: '除数不能为零' };
      res = a / b;
    } else if (op === '^') res = Math.pow(a, b);
    else return { error: '无法计算' };
    if (!Number.isFinite(res)) return { error: '结果超出范围' };
    const text = caFormat(res);
    if (text == null) return { error: '结果超出范围' };
    return { value: res, text };
  }
  function calcBinary(op) {
    const w = calcWork;
    if (w.error) return;
    if (w.op !== null && !w.waiting) {
      const a = w.acc;
      const b = parseFloat(w.cur);
      const out = caApplyBinary(a, b, w.op);
      if (out.error) { caSetError(out.error); return; }
      w.acc = out.value;
      w.cur = out.text;
    } else if (w.op === null) {
      const v = parseFloat(w.cur);
      if (!Number.isFinite(v)) { caSetError('输入无效'); return; }
      w.acc = v;
    }
    w.op = op;
    w.waiting = true;
    w.justEvaluated = false;
    w.lastExpr = '';
    w.bExpr = null;
  }
  function caPushHistory(expr, result) {
    const ca = ensureCalcState();
    ca.history.unshift({ expr: String(expr).slice(0, 120), result: String(result).slice(0, 60), ts: Date.now() });
    ca.history = ca.history.slice(0, CALC_MAX_HISTORY);
    saveCalcStore();
  }
  function calcEquals() {
    const w = calcWork;
    if (w.error) { calcResetWork(); return; }
    if (w.op === null) {
      w.justEvaluated = true;
      w.waiting = true;
      return;
    }
    const a = w.acc;
    const b = parseFloat(w.cur);
    const out = caApplyBinary(a, b, w.op);
    if (out.error) { caSetError(out.error); return; }
    const aText = caFormat(a) || '0';
    const bText = w.bExpr || caFormat(b) || '0';
    const expr = aText + ' ' + caOpSym(w.op) + ' ' + bText + ' =';
    w.lastExpr = expr;
    w.cur = out.text;
    w.acc = null;
    w.op = null;
    w.waiting = true;
    w.justEvaluated = true;
    w.bExpr = null;
    w.error = null;
    caPushHistory(expr, out.text);
  }
  function calcPercent() {
    const w = calcWork;
    if (w.error) return;
    const v = parseFloat(w.cur);
    if (!Number.isFinite(v)) { caSetError('输入无效'); return; }
    if (w.op !== null && w.acc !== null) {
      let next;
      if (w.op === '+' || w.op === '-') next = w.acc * v / 100;
      else if (w.op === '*' || w.op === '/') next = v / 100;
      else next = v / 100;
      const text = caFormat(next);
      if (text == null) { caSetError('结果超出范围'); return; }
      w.cur = text;
      w.bExpr = caFormat(v) + '%';
      w.waiting = false;
      w.justEvaluated = false;
    } else {
      const val = v / 100;
      const text = caFormat(val);
      if (text == null) { caSetError('结果超出范围'); return; }
      const expr = caFormat(v) + '% =';
      w.cur = text;
      w.waiting = true;
      w.justEvaluated = false;
      w.lastExpr = expr;
      w.bExpr = null;
      caPushHistory(expr, text);
    }
  }
  function caUnaryExpr(kind, text) {
    if (kind === 'sqrt') return '√(' + text + ')';
    if (kind === 'sqr') return '(' + text + ')²';
    if (kind === 'recip') return '1/(' + text + ')';
    if (kind === 'fact') return '(' + text + ')!';
    if (kind === 'sin') return 'sin(' + text + ')';
    if (kind === 'cos') return 'cos(' + text + ')';
    if (kind === 'tan') return 'tan(' + text + ')';
    if (kind === 'log') return 'log(' + text + ')';
    if (kind === 'ln') return 'ln(' + text + ')';
    return text;
  }
  function calcUnary(kind) {
    const w = calcWork;
    if (w.error) { calcResetWork(); return; }
    const ca = ensureCalcState();
    const oldVal = parseFloat(w.cur);
    if (!Number.isFinite(oldVal)) { caSetError('输入无效'); return; }
    const oldTxt = w.bExpr || caFormat(oldVal) || '0';
    let res = null;
    let err = '';
    if (kind === 'sqrt') {
      if (oldVal < 0) err = '负数不能开平方';
      else res = Math.sqrt(oldVal);
    } else if (kind === 'sqr') {
      res = oldVal * oldVal;
    } else if (kind === 'recip') {
      if (oldVal === 0) err = '不能除以零';
      else res = 1 / oldVal;
    } else if (kind === 'fact') {
      if (!Number.isInteger(oldVal) || oldVal < 0) err = '阶乘仅支持非负整数';
      else if (oldVal > 170) err = '结果超出范围';
      else { res = 1; for (let i = 2; i <= oldVal; i++) res *= i; }
    } else if (kind === 'sin' || kind === 'cos' || kind === 'tan') {
      let rad = oldVal;
      if (ca.angle === 'DEG') rad = oldVal * Math.PI / 180;
      if (kind === 'sin') res = Math.sin(rad);
      else if (kind === 'cos') res = Math.cos(rad);
      else {
        if (Math.abs(Math.cos(rad)) < 1e-10) err = '该角度的正切值未定义';
        else res = Math.tan(rad);
      }
      if (res != null && Number.isFinite(res)) {
        if (Math.abs(res) < 1e-12) res = 0;
        const round = Math.round(res);
        if (Math.abs(res - round) < 1e-12) res = round;
      }
    } else if (kind === 'log') {
      if (oldVal <= 0) err = '对数的真数必须大于 0';
      else res = Math.log10(oldVal);
    } else if (kind === 'ln') {
      if (oldVal <= 0) err = '对数的真数必须大于 0';
      else res = Math.log(oldVal);
    }
    if (err) { caSetError(err); return; }
    if (res == null || !Number.isFinite(res)) { caSetError('结果超出范围'); return; }
    const text = caFormat(res);
    if (text == null) { caSetError('结果超出范围'); return; }
    const expr = caUnaryExpr(kind, oldTxt);
    if (w.op !== null && w.acc !== null) {
      w.bExpr = expr;
      w.cur = text;
      w.waiting = false;
      w.justEvaluated = false;
    } else {
      w.cur = text;
      w.acc = null;
      w.op = null;
      w.waiting = true;
      w.justEvaluated = false;
      w.lastExpr = expr + ' =';
      w.bExpr = null;
      caPushHistory(expr + ' =', text);
    }
  }
  function calcConst(name) {
    let w = calcWork;
    if (w.error) { calcResetWork(); w = calcWork; }
    if (w.justEvaluated && w.op === null) { calcResetWork(); w = calcWork; }
    const text = caFormat(name === 'pi' ? Math.PI : Math.E);
    if (!text) return;
    w.cur = text;
    w.waiting = false;
    w.justEvaluated = false;
    w.bExpr = name === 'pi' ? 'π' : 'e';
  }
  function calcMemory(kind) {
    const ca = ensureCalcState();
    const w = calcWork;
    const curVal = w.error ? 0 : parseFloat(w.cur);
    const valid = Number.isFinite(curVal);
    if (kind === 'mc') { ca.memory = 0; saveCalcStore(); }
    else if (kind === 'mr') {
      if (!ca.memory) return;
      calcResetWork();
      calcWork.cur = caFormat(ca.memory) || '0';
      calcWork.waiting = true;
      calcWork.lastExpr = '';
    } else if (kind === 'ms') {
      if (!valid) return;
      ca.memory = curVal;
      saveCalcStore();
      showToast('已存入计算器存储器', 1900, 'check');
    } else if (kind === 'mplus') {
      if (!valid) return;
      ca.memory = (Number(ca.memory) || 0) + curVal;
      saveCalcStore();
      showToast('已累加到存储器', 1900, 'check');
    } else if (kind === 'mminus') {
      if (!valid) return;
      ca.memory = (Number(ca.memory) || 0) - curVal;
      saveCalcStore();
      showToast('已从存储器减去', 1900, 'check');
    }
  }
  function caExprText(w) {
    if (w.op !== null && w.acc !== null) {
      let s = (caFormat(w.acc) || '0') + ' ' + caOpSym(w.op);
      if (!w.waiting) s += ' ' + (w.bExpr || w.cur);
      return s;
    }
    return w.lastExpr || '';
  }
  function caKeyHTML(act, label, cls, val, aria) {
    return `<button type="button" class="ca-key ${cls || ''}" data-ca="${act}"${val != null ? ` data-ca-val="${esc(val)}"` : ''} aria-label="${esc(aria || label)}">${label}</button>`;
  }
  function caHistHTML(ca) {
    if (!ca.history.length) return `<div class="ca-hist-empty">${icon('clock')}<span>还没有计算记录<br>完成一次计算后会自动保存在这里</span></div>`;
    return ca.history.map((h, i) => `<button type="button" class="ca-hist-item" data-ca-hist="${i}" title="点击把结果放回显示区"><small>${esc(h.expr)}</small><b>${esc(h.result)}</b></button>`).join('');
  }
  function calcPadHTML(ca) {
    if (ca.mode === 'scientific') {
      return [
        caKeyHTML('unary', 'sin', 'is-fn', 'sin', '正弦 sin'), caKeyHTML('unary', 'cos', 'is-fn', 'cos', '余弦 cos'), caKeyHTML('unary', 'tan', 'is-fn', 'tan', '正切 tan'), caKeyHTML('const', 'π', 'is-fn', 'pi', '圆周率 π'), caKeyHTML('const', 'e', 'is-fn', 'e', '自然常数 e'),
        caKeyHTML('op', 'xʸ', 'is-op', '^', '幂运算'), caKeyHTML('unary', 'x²', 'is-fn', 'sqr', '平方'), caKeyHTML('unary', '√', 'is-fn', 'sqrt', '平方根'), caKeyHTML('unary', 'log', 'is-fn', 'log', '常用对数 log'), caKeyHTML('unary', 'ln', 'is-fn', 'ln', '自然对数 ln'),
        caKeyHTML('unary', 'n!', 'is-fn', 'fact', '阶乘'), caKeyHTML('unary', '1/x', 'is-fn', 'recip', '倒数'), caKeyHTML('percent', '%', 'is-fn', null, '百分比'), caKeyHTML('clear-entry', 'CE', 'is-clear', null, '清除当前输入'), caKeyHTML('clear', 'C', 'is-clear', null, '全部清除'),
        caKeyHTML('digit', '7', '', '7'), caKeyHTML('digit', '8', '', '8'), caKeyHTML('digit', '9', '', '9'), caKeyHTML('op', '÷', 'is-op', '/', '除以'), caKeyHTML('backspace', '⌫', 'is-clear', null, '退格'),
        caKeyHTML('digit', '4', '', '4'), caKeyHTML('digit', '5', '', '5'), caKeyHTML('digit', '6', '', '6'), caKeyHTML('op', '×', 'is-op', '*', '乘以'), caKeyHTML('sign', '±', 'is-fn', null, '正负号'),
        caKeyHTML('digit', '1', '', '1'), caKeyHTML('digit', '2', '', '2'), caKeyHTML('digit', '3', '', '3'), caKeyHTML('op', '−', 'is-op', '-', '减去'), caKeyHTML('digit', '0', '', '0'),
        caKeyHTML('dot', '.', '', null, '小数点'), caKeyHTML('op', '+', 'is-op', '+', '加上'), caKeyHTML('equals', '=', 'is-eq is-wide', null, '等于')
      ].join('');
    }
    return [
      caKeyHTML('percent', '%', 'is-fn', null, '百分比'), caKeyHTML('clear-entry', 'CE', 'is-clear', null, '清除当前输入'), caKeyHTML('clear', 'C', 'is-clear', null, '全部清除'), caKeyHTML('backspace', '⌫', 'is-clear', null, '退格'),
      caKeyHTML('unary', '1/x', 'is-fn', 'recip', '倒数'), caKeyHTML('unary', 'x²', 'is-fn', 'sqr', '平方'), caKeyHTML('unary', '√x', 'is-fn', 'sqrt', '平方根'), caKeyHTML('op', '÷', 'is-op', '/', '除以'),
      caKeyHTML('digit', '7', '', '7'), caKeyHTML('digit', '8', '', '8'), caKeyHTML('digit', '9', '', '9'), caKeyHTML('op', '×', 'is-op', '*', '乘以'),
      caKeyHTML('digit', '4', '', '4'), caKeyHTML('digit', '5', '', '5'), caKeyHTML('digit', '6', '', '6'), caKeyHTML('op', '−', 'is-op', '-', '减去'),
      caKeyHTML('digit', '1', '', '1'), caKeyHTML('digit', '2', '', '2'), caKeyHTML('digit', '3', '', '3'), caKeyHTML('op', '+', 'is-op', '+', '加上'),
      caKeyHTML('sign', '±', 'is-fn', null, '正负号'), caKeyHTML('digit', '0', '', '0'), caKeyHTML('dot', '.', '', null, '小数点'), caKeyHTML('equals', '=', 'is-eq', null, '等于')
    ].join('');
  }
  function renderCalc() {
    const ca = ensureCalcState();
    const w = calcWork;
    const expr = caExprText(w);
    const sci = ca.mode === 'scientific';
    const val = String(w.cur == null ? '0' : w.cur);
    const resultCls = 'ca-result' + (w.error ? ' is-error' : '') + (!w.error && val.length > 10 ? ' is-small' : '');
    const mem = Number(ca.memory) || 0;
    const memActive = mem !== 0;
    return `<div class="ca-app${ca.historyOpen ? ' is-history-open' : ''}" data-ca-app data-ca-mode="${ca.mode}">
      <button class="ca-hist-scrim" type="button" data-ca="history" aria-label="关闭历史记录" tabindex="-1"></button>
      <section class="ca-main">
        <header class="ca-top">
          <div class="ca-modes" role="tablist" aria-label="计算器模式">
            <button type="button" role="tab" aria-selected="${!sci}" class="${!sci ? 'is-active' : ''}" data-ca-mode-btn="standard">标准</button>
            <button type="button" role="tab" aria-selected="${sci}" class="${sci ? 'is-active' : ''}" data-ca-mode-btn="scientific">科学</button>
          </div>
          <span class="ca-top-spacer"></span>
          <button class="ca-top-btn" type="button" data-ca="copy" aria-label="复制当前结果" title="复制当前结果">${icon('copy')}</button>
          <button class="ca-top-btn" type="button" data-ca="history" aria-label="${ca.historyOpen ? '收起历史记录' : '展开历史记录'}" title="历史记录" aria-pressed="${ca.historyOpen}">${icon('clock')}${ca.history.length ? `<span class="ca-hist-dot">${ca.history.length}</span>` : ''}</button>
        </header>
        <div class="ca-display" aria-live="off">
          <div class="ca-display-meta">
            ${sci ? `<button class="ca-badge ca-angle" type="button" data-ca="angle" title="切换角度单位：${ca.angle === 'DEG' ? '角度 DEG' : '弧度 RAD'}">${ca.angle}</button>` : ''}
            ${memActive ? `<span class="ca-badge" title="计算器存储器">M</span>` : ''}
            <span class="ca-mode-label">${sci ? '科学模式' : '标准模式'}</span>
          </div>
          <div class="ca-expr" id="caExpr">${esc(expr)}</div>
          <div class="${resultCls}" id="caResult" role="status" aria-live="polite" aria-label="计算结果 ${esc(val)}">${esc(val)}</div>
        </div>
        <div class="ca-mem" aria-label="存储器功能">
          <button type="button" class="ca-mem-btn" data-ca="memory" data-ca-val="mc"${!memActive ? ' disabled' : ''} title="清除存储器">MC</button>
          <button type="button" class="ca-mem-btn" data-ca="memory" data-ca-val="mr"${!memActive ? ' disabled' : ''} title="读取存储器">MR</button>
          <button type="button" class="ca-mem-btn" data-ca="memory" data-ca-val="ms" title="存入当前值">MS</button>
          <button type="button" class="ca-mem-btn" data-ca="memory" data-ca-val="mplus" title="当前值加到存储器">M+</button>
          <button type="button" class="ca-mem-btn" data-ca="memory" data-ca-val="mminus" title="从存储器减去当前值">M−</button>
        </div>
        <div class="ca-pad${sci ? ' is-sci' : ''}" role="group" aria-label="计算器键盘">${calcPadHTML(ca)}</div>
        <p class="ca-hint">支持键盘输入：数字 · 运算符 · Enter 等于 · Backspace 退格 · Esc 清除</p>
      </section>
      <aside class="ca-history" aria-label="历史记录">
        <div class="ca-hist-head"><b>历史记录</b><button type="button" data-ca="clear-history"${!ca.history.length ? ' disabled' : ''} title="清除全部历史记录">清除</button></div>
        <div class="ca-hist-list" id="caHistList">${caHistHTML(ca)}</div>
      </aside>
    </div>`;
  }
  function calcRefreshUI(win, pulse) {
    if (!win || !win.isConnected || win.classList.contains('is-closing')) return;
    const body = $('.win-body', win);
    if (!body) return;
    const prevVal = win._caPrevVal;
    const prevMode = win._caPrevMode;
    body.innerHTML = renderCalc();
    const appEl = $('.ca-app', body);
    const res = $('#caResult', body);
    const nextVal = res ? res.textContent : '';
    const nextMode = appEl ? appEl.dataset.caMode : '';
    if (dawnMotion()) {
      /* DawnUI Key Press：显示区数字像滚轮一样落定 */
      if (prevVal !== undefined && nextVal !== prevVal && nextMode === prevMode) {
        dawnAnimate(res, [
          { transform: 'translateY(7px) scale(.955)', opacity: .25 },
          { transform: 'translateY(-1px) scale(1.006)', opacity: 1, offset: .7 },
          { transform: 'none', opacity: 1 }
        ], { duration: 280, easing: 'cubic-bezier(.2,1.16,.3,1)' });
      }
      /* 按下的那颗键重新渲染后再补一遍“按下 → 回弹”的行程 */
      if (pulse && pulse.act) {
        const valSel = pulse.val != null && pulse.val !== '' ? `[data-ca-val="${String(pulse.val).replace(/["\\]/g, '\\$&')}"]` : '';
        const key = body.querySelector(`.ca-key[data-ca="${pulse.act}"]${valSel}`);
        dawnAnimate(key, [
          { transform: 'translateY(-1px) scale(1.012)', filter: 'brightness(1.04)' },
          { transform: 'translateY(2.6px) scale(.948)', filter: 'brightness(.9)', offset: .28 },
          { transform: 'translateY(-.8px) scale(1.01)', filter: 'brightness(1.02)', offset: .62 },
          { transform: 'none', filter: 'brightness(1)' }
        ], { duration: 320, easing: 'cubic-bezier(.3,.7,.3,1)' });
      }
    }
    win._caPrevVal = nextVal;
    win._caPrevMode = nextMode;
    if (state.activeId === win.dataset.winId) {
      try { win.focus({ preventScroll: true }); } catch (err) {}
    }
  }
  function mountCalc(body, win) {
    const ca = ensureCalcState();
    if (isMobile()) ca.historyOpen = false;
    body.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const modeBtn = t.closest('[data-ca-mode-btn]');
      if (modeBtn) {
        const next = modeBtn.dataset.caModeBtn === 'scientific' ? 'scientific' : 'standard';
        if (next !== ca.mode) { ca.mode = next; saveCalcStore(); calcRefreshUI(win); }
        return;
      }
      const histBtn = t.closest('[data-ca-hist]');
      if (histBtn) {
        const h = ca.history[Number(histBtn.dataset.caHist)];
        if (!h) return;
        calcResetWork();
        calcWork.cur = h.result;
        calcWork.waiting = true;
        calcWork.lastExpr = h.expr;
        calcRefreshUI(win);
        return;
      }
      const btn = t.closest('[data-ca]');
      if (!btn) return;
      const act = btn.dataset.ca;
      const val = btn.dataset.caVal || '';
      let changed = true;
      if (act === 'digit') calcInputDigit(val);
      else if (act === 'dot') calcInputDot();
      else if (act === 'sign') calcToggleSign();
      else if (act === 'backspace') calcBackspace();
      else if (act === 'clear-entry') calcClearEntry();
      else if (act === 'clear') calcClearAll();
      else if (act === 'op') calcBinary(val);
      else if (act === 'equals') calcEquals();
      else if (act === 'percent') calcPercent();
      else if (act === 'unary') calcUnary(val);
      else if (act === 'const') calcConst(val);
      else if (act === 'memory') calcMemory(val);
      else if (act === 'angle') { ca.angle = ca.angle === 'DEG' ? 'RAD' : 'DEG'; saveCalcStore(); }
      else if (act === 'history') { ca.historyOpen = !ca.historyOpen; }
      else if (act === 'copy') {
        changed = false;
        const text = calcWork.error ? '' : String(calcWork.cur || '');
        if (!text) { showToast('当前没有可复制的结果', 2000, 'info'); return; }
        copyText(text);
        showToast('已复制结果 · ' + text, 2000, 'copy');
      } else if (act === 'clear-history') {
        ca.history = [];
        saveCalcStore();
      } else changed = false;
      if (changed) calcRefreshUI(win, { act, val: btn.dataset.caVal || null });
    });
    win.addEventListener('keydown', (e) => {
      if (state.activeId !== win.dataset.winId) return;
      const k = e.key;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const onControl = e.target instanceof Element && !!e.target.closest('button, input, select, textarea, a');
      if (onControl && (k === 'Enter' || k === ' ')) return;
      let handled = true;
      let pulse = null;
      if (k.length === 1 && k >= '0' && k <= '9') { calcInputDigit(k); pulse = { act: 'digit', val: k }; }
      else if (k === '.' || k === '。') { calcInputDot(); pulse = { act: 'dot', val: null }; }
      else if (k === '+' || k === '-' || k === '*' || k === 'x' || k === 'X') {
        if (k === 'x' || k === 'X') { calcBinary('*'); pulse = { act: 'op', val: '*' }; } else { calcBinary(k); pulse = { act: 'op', val: k }; }
      }
      else if (k === '/') { calcBinary('/'); pulse = { act: 'op', val: '/' }; }
      else if (k === '^') { calcBinary('^'); pulse = { act: 'op', val: '^' }; }
      else if (k === 'Enter' || k === '=') { calcEquals(); pulse = { act: 'equals', val: null }; }
      else if (k === 'Backspace') { calcBackspace(); pulse = { act: 'backspace', val: null }; }
      else if (k === 'Escape') { calcClearAll(); pulse = { act: 'clear', val: null }; }
      else if (k === 'Delete') { calcClearEntry(); pulse = { act: 'clear-entry', val: null }; }
      else if (k === '%') { calcPercent(); pulse = { act: 'percent', val: null }; }
      else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
        calcRefreshUI(win, pulse);
      }
    });
    if (isMobile()) calcRefreshUI(win);
  }

/* =========================================================
     System App · 记事本 (Notepad)
     ========================================================= */
  const NOTES_KEY = 'zjs-win11-notes';
  let notesStore = null;
  let notesSaveTimer = null;
  const notesUi = { query: '', listOpen: false, deleteArmed: null, deleteTimer: null, saveState: 'saved' };
  const NOTES_WELCOME = `欢迎使用 ZIUO 记事本

这是一块只属于你的安静书写区，所有内容都保存在浏览器本地。

· 内容会自动保存，刷新页面或关闭窗口后仍然在。
· 左侧可以新建、搜索和切换多篇笔记。
· 写完后点击「保存到桌面」，会生成一个 .txt 文件放到桌面，也会出现在文件资源管理器里。
· 顶部支持自动换行、复制全文、导出 .txt 和删除笔记。

试着删掉这段文字，写下你此刻想记下的第一件事。`;
  function npUid() {
    return 'note-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0');
  }
  function npTitleFromContent(content) {
    const lines = String(content || '').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].replace(/\s+/g, ' ').trim();
      if (t) return t.slice(0, 24);
    }
    return '未命名笔记';
  }
  function npPreview(content) {
    const text = String(content || '').replace(/\s+/g, ' ').trim();
    if (!text) return '空白笔记';
    return text.length > 42 ? text.slice(0, 42) + '…' : text;
  }
  function npTimeText(ts) {
    const d = new Date(Number(ts) || Date.now());
    const now = new Date();
    const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    if (sameDay) return '今天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (d.getFullYear() === now.getFullYear()) return (d.getMonth() + 1) + '/' + d.getDate();
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
  }
  function npStatsText(content) {
    const text = String(content || '');
    const chars = text.length;
    const lines = text ? text.split(/\r?\n/).length : 1;
    let bytes = chars;
    try { bytes = new Blob([text]).size; } catch (err) {}
    return chars + ' 字 · ' + lines + ' 行 · ' + formatBytes(bytes);
  }
  function npSafeName(raw) {
    const clean = String(raw || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    return clean || '未命名笔记';
  }
  function ensureNotesStore() {
    if (notesStore) return notesStore;
    let data = null;
    try { data = JSON.parse(localStorage.getItem(NOTES_KEY) || 'null'); } catch (err) { data = null; }
    const now = Date.now();
    if (!data || !Array.isArray(data.notes)) {
      data = {
        notes: [{ id: npUid(), title: '欢迎使用 ZIUO 记事本', content: NOTES_WELCOME, createdAt: now, updatedAt: now }],
        activeId: null, wrap: true
      };
    }
    const seen = new Set();
    const notes = [];
    data.notes.forEach((n) => {
      if (!n || typeof n !== 'object') return;
      let id = String(n.id || npUid());
      while (seen.has(id)) id = npUid();
      seen.add(id);
      const content = String(n.content == null ? '' : n.content).slice(0, 200000);
      const created = Number(n.createdAt) || now;
      notes.push({
        id, title: String(n.title || npTitleFromContent(content)).slice(0, 40), content,
        createdAt: created, updatedAt: Number(n.updatedAt) || created
      });
    });
    if (!notes.length) notes.push({ id: npUid(), title: '欢迎使用 ZIUO 记事本', content: NOTES_WELCOME, createdAt: now, updatedAt: now });
    data.notes = notes.slice(0, 40);
    if (!data.notes.some((n) => n.id === data.activeId)) data.activeId = data.notes[0].id;
    data.wrap = data.wrap !== false;
    notesStore = data;
    return notesStore;
  }
  function npActive() {
    const st = ensureNotesStore();
    return st.notes.find((n) => n.id === st.activeId) || st.notes[0];
  }
  function npSortedNotes() {
    const st = ensureNotesStore();
    const q = notesUi.query.trim().toLowerCase();
    return st.notes.slice().filter((n) => !q || (n.title + ' ' + n.content).toLowerCase().includes(q))
      .sort((a, b) => (b.updatedAt - a.updatedAt) || (b.createdAt - a.createdAt));
  }
  function saveNotesNow() {
    if (!notesStore) return true;
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notesStore));
      notesUi.saveState = 'saved';
      return true;
    } catch (err) {
      notesUi.saveState = 'error';
      showToast('记事本保存失败 · 本地存储空间可能不足', 2800, 'info');
      return false;
    }
  }
  function npSaveStatusText() {
    return notesUi.saveState === 'saving' ? '正在保存…' : notesUi.saveState === 'error' ? '保存失败' : '已保存';
  }
  function npDeleteLabel() {
    const active = npActive();
    return notesUi.deleteArmed === active.id ? '再点一次确认' : '删除';
  }
  function npRenderItem(n) {
    const st = ensureNotesStore();
    return `<button type="button" class="np-item${n.id === st.activeId ? ' is-active' : ''}" data-np-note="${esc(n.id)}">
      <b>${esc(n.title || '未命名笔记')}</b>
      <small>${esc(npPreview(n.content))}</small>
      <time>${esc(npTimeText(n.updatedAt))}</time>
    </button>`;
  }
  function npListHTML() {
    const items = npSortedNotes();
    if (!items.length) return `<div class="np-empty">${icon('search')}<span>没有找到匹配的笔记</span></div>`;
    return items.map(npRenderItem).join('');
  }
  const NP_TEMPLATES = {
    weekly: { label:'周计划', title:'本周计划', content:'本周计划\n\n三件最重要的事\n1. \n2. \n3. \n\n每日推进\n周一：\n周二：\n周三：\n周四：\n周五：\n\n周末复盘\n· 做得好的：\n· 可以更好：\n· 下周调整：' },
    reading: { label:'读书笔记', title:'读书笔记', content:'读书笔记\n\n书名：\n作者：\n\n一句话总结\n\n\n核心观点\n1. \n2. \n\n关键摘录\n“”\n\n我的行动\n□ \n□ ' },
    idea: { label:'灵感速记', title:'灵感速记', content:'灵感速记\n\n一句话想法：\n\n它解决什么问题：\n\n为什么是现在：\n\n最小可行的一步：\n\n可以借鉴的参考：' },
    meeting: { label:'会议纪要', title:'会议 / 讨论记录', content:'会议 / 讨论记录\n\n时间：\n参与人：\n\n议题\n1. \n\n讨论要点\n· \n\n结论\n· \n\n待办\n□ 事项 — 负责人 / 截止时间' }
  };
  function renderNotepad() {
    const st = ensureNotesStore();
    const active = npActive();
    const deleteArmed = notesUi.deleteArmed === active.id;
    return `<div class="np-app${notesUi.listOpen ? ' is-list-open' : ''}" data-np-app>
      <button class="np-backdrop" type="button" data-np="close-list" aria-label="关闭笔记列表" tabindex="-1"></button>
      <aside class="np-side" aria-label="笔记列表">
        <div class="np-side-head">
          <b>我的笔记</b>
          <button class="np-new" type="button" data-np="new" title="新建笔记">${icon('plus')}<span>新建</span></button>
        </div>
        <label class="np-search">${icon('search')}<input id="npSearch" type="search" placeholder="搜索笔记" autocomplete="off" spellcheck="false" aria-label="搜索笔记" value="${esc(notesUi.query)}"></label>
        <div class="np-tpls" aria-label="从模板新建笔记"><span>模板</span><button type="button" data-np-tpl="weekly" title="新建一份周计划">周计划</button><button type="button" data-np-tpl="reading" title="新建一份读书笔记">读书</button><button type="button" data-np-tpl="idea" title="新建一条灵感速记">灵感</button><button type="button" data-np-tpl="meeting" title="新建一份会议纪要">纪要</button></div>
        <div class="np-list" id="npList">${npListHTML()}</div>
        <div class="np-side-foot"><span>${st.notes.length} 篇笔记</span><span>自动保存在本机</span></div>
      </aside>
      <section class="np-main">
        <header class="np-bar">
          <div class="np-heading">
            <button class="np-btn np-list-toggle" type="button" data-np="toggle-list" aria-label="打开笔记列表" title="笔记列表">${icon('list')}</button>
            <span class="np-status-dot" aria-hidden="true"></span>
            <b id="npTitle" title="${esc(active.title)}">${esc(active.title)}</b>
          </div>
          <div class="np-actions">
            <button class="np-btn" type="button" data-np="wrap" aria-pressed="${st.wrap}" title="${st.wrap ? '关闭自动换行' : '开启自动换行'}" aria-label="自动换行">${icon('read')}<span>换行</span></button>
            <button class="np-btn" type="button" data-np="copy" title="复制全文" aria-label="复制全文">${icon('copy')}<span>复制</span></button>
            <button class="np-btn" type="button" data-np="export" title="导出为 .txt" aria-label="导出为 .txt">${icon('download')}<span>导出</span></button>
            <button class="np-btn is-primary" type="button" data-np="to-desktop" title="保存为 .txt 到桌面" aria-label="保存到桌面">${icon('upload')}<span>保存到桌面</span></button>
            <button class="np-btn is-danger${deleteArmed ? ' is-confirm' : ''}" type="button" data-np="delete" title="${deleteArmed ? '再次点击确认删除当前笔记' : '删除当前笔记'}" aria-label="删除当前笔记">${icon('trash')}<span>${npDeleteLabel()}</span></button>
          </div>
        </header>
        <textarea class="np-editor${st.wrap ? '' : ' wrap-off'}" id="npEditor" spellcheck="false" placeholder="从这里开始写…" aria-label="笔记内容" wrap="${st.wrap ? 'soft' : 'off'}">
${esc(active.content)}</textarea>
        <footer class="np-foot"><span id="npStats">${esc(npStatsText(active.content))}</span><span><span id="npSaveState">${npSaveStatusText()}</span> · 本地存储</span></footer>
      </section>
    </div>`;
  }
  function npRefreshEditorChrome(win) {
    const active = npActive();
    const st = ensureNotesStore();
    const titleEl = $('#npTitle', win);
    if (titleEl) { titleEl.textContent = active.title; titleEl.title = active.title; }
    const statsEl = $('#npStats', win);
    if (statsEl) statsEl.textContent = npStatsText(active.content);
    const saveEl = $('#npSaveState', win);
    if (saveEl) saveEl.textContent = npSaveStatusText();
    const deleteBtn = $('[data-np="delete"]', win);
    if (deleteBtn) {
      const armed = notesUi.deleteArmed === active.id;
      deleteBtn.classList.toggle('is-confirm', armed);
      const span = $('span', deleteBtn);
      if (span) span.textContent = npDeleteLabel();
      deleteBtn.title = armed ? '再次点击确认删除当前笔记' : '删除当前笔记';
    }
    const wrapBtn = $('[data-np="wrap"]', win);
    if (wrapBtn) {
      wrapBtn.setAttribute('aria-pressed', String(st.wrap));
      wrapBtn.title = st.wrap ? '关闭自动换行' : '开启自动换行';
    }
  }
  function npRerender(win, focusEditor) {
    const body = $('.win-body', win);
    if (!body) return;
    body.innerHTML = renderNotepad();
    if (focusEditor) {
      requestAnimationFrame(() => {
        const ta = $('#npEditor', body);
        if (ta) { ta.focus({ preventScroll: true }); const len = ta.value.length; try { ta.setSelectionRange(len, len); } catch (err) {} }
      });
    }
  }
  function mountNotepad(body, win) {
    const st = ensureNotesStore();
    notesUi.deleteArmed = null;
    notesUi.listOpen = false;
    notesUi.saveState = 'saved';
    if (notesSaveTimer) { clearTimeout(notesSaveTimer); notesSaveTimer = null; }
    const setSaveState = (state) => {
      notesUi.saveState = state;
      const el = $('#npSaveState', win);
      if (el) el.textContent = npSaveStatusText();
    };
    const flush = () => {
      if (notesSaveTimer) { clearTimeout(notesSaveTimer); notesSaveTimer = null; }
      const ok = saveNotesNow();
      setSaveState(ok ? 'saved' : 'error');
    };
    const clearDeleteArm = () => {
      if (notesUi.deleteTimer) { clearTimeout(notesUi.deleteTimer); notesUi.deleteTimer = null; }
      notesUi.deleteArmed = null;
    };
    body.addEventListener('click', async (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const noteBtn = t.closest('[data-np-note]');
      if (noteBtn) {
        flush();
        clearDeleteArm();
        st.activeId = noteBtn.dataset.npNote;
        notesUi.listOpen = false;
        saveNotesNow();
        npRerender(win, false);
        return;
      }
      const tplBtn = t.closest('[data-np-tpl]');
      if (tplBtn) {
        const tpl = NP_TEMPLATES[tplBtn.dataset.npTpl];
        if (!tpl) return;
        flush();
        clearDeleteArm();
        const now = Date.now();
        const note = { id: npUid(), title: tpl.title, content: tpl.content, createdAt: now, updatedAt: now };
        st.notes.unshift(note);
        st.activeId = note.id;
        notesUi.query = '';
        notesUi.listOpen = false;
        saveNotesNow();
        npRerender(win, false);
        const ta = $('#npEditor', body);
        if (ta) setTimeout(() => { try { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (err) {} }, 60);
        showToast('已从「' + tpl.label + '」模板新建笔记', 2000, 'notepad');
        return;
      }
      const btn = t.closest('[data-np]');
      if (!btn) return;
      const act = btn.dataset.np;
      if (act === 'toggle-list') { notesUi.listOpen = !notesUi.listOpen; const app = $('.np-app', body); if (app) app.classList.toggle('is-list-open', notesUi.listOpen); return; }
      if (act === 'close-list') { notesUi.listOpen = false; const app = $('.np-app', body); if (app) app.classList.toggle('is-list-open', false); return; }
      if (act === 'new') {
        flush();
        clearDeleteArm();
        const now = Date.now();
        const note = { id: npUid(), title: '未命名笔记', content: '', createdAt: now, updatedAt: now };
        st.notes.unshift(note);
        st.activeId = note.id;
        notesUi.query = '';
        notesUi.listOpen = false;
        saveNotesNow();
        npRerender(win, true);
        return;
      }
      if (act === 'wrap') {
        st.wrap = !st.wrap;
        saveNotesNow();
        const ta = $('#npEditor', body);
        if (ta) { ta.classList.toggle('wrap-off', !st.wrap); ta.setAttribute('wrap', st.wrap ? 'soft' : 'off'); }
        npRefreshEditorChrome(win);
        return;
      }
      if (act === 'copy') {
        flush();
        const active = npActive();
        if (!active.content) { showToast('当前笔记是空的，没有可复制的内容', 2100, 'info'); return; }
        copyText(active.content);
        showToast('已复制全文 · ' + active.content.length + ' 字', 2100, 'copy');
        return;
      }
      if (act === 'export') {
        flush();
        const active = npActive();
        try {
          const blob = new Blob([active.content], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = npSafeName(active.title) + '.txt';
          a.rel = 'noopener';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => { try { URL.revokeObjectURL(url); } catch (err) {} }, 1500);
          showToast('已导出「' + npSafeName(active.title) + '.txt」', 2400, 'download');
        } catch (err) {
          showToast('当前环境无法导出，请尝试复制全文', 2400, 'info');
        }
        return;
      }
      if (act === 'to-desktop') {
        flush();
        const active = npActive();
        if (!active.content.trim()) { showToast('先写点内容，再保存到桌面', 2200, 'info'); return; }
        const label = $('span', btn);
        const oldLabel = label ? label.textContent : '';
        btn.disabled = true;
        if (label) label.textContent = '保存中…';
        try {
          const fileName = npSafeName(active.title) + '.txt';
          const blob = new Blob([active.content], { type: 'text/plain;charset=utf-8' });
          const file = new File([blob], fileName, { type: 'text/plain' });
          await handleIncomingFiles([file]);
        } catch (err) {
          showToast('保存到桌面失败，请重试', 2600, 'info');
        } finally {
          if (btn.isConnected) {
            btn.disabled = false;
            if (label) label.textContent = oldLabel || '保存到桌面';
          }
        }
        return;
      }
      if (act === 'delete') {
        const active = npActive();
        if (notesUi.deleteArmed !== active.id) {
          notesUi.deleteArmed = active.id;
          npRefreshEditorChrome(win);
          if (notesUi.deleteTimer) clearTimeout(notesUi.deleteTimer);
          notesUi.deleteTimer = setTimeout(() => {
            notesUi.deleteTimer = null;
            if (notesUi.deleteArmed === active.id) { notesUi.deleteArmed = null; if (win.isConnected) npRefreshEditorChrome(win); }
          }, 2800);
          return;
        }
        clearDeleteArm();
        flush();
        if (st.notes.length <= 1) {
          active.title = '未命名笔记';
          active.content = '';
          active.updatedAt = Date.now();
          notesUi.query = '';
          saveNotesNow();
          npRerender(win, true);
          showToast('已清空当前笔记', 2100, 'trash');
          return;
        }
        const idx = st.notes.findIndex((n) => n.id === active.id);
        st.notes.splice(idx, 1);
        st.activeId = st.notes[Math.min(idx, st.notes.length - 1)].id;
        notesUi.query = '';
        saveNotesNow();
        npRerender(win, false);
        showToast('已删除笔记', 2100, 'trash');
      }
    });
    body.addEventListener('input', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) return;
      if (t.id === 'npEditor') {
        const active = npActive();
        if (!active) return;
        active.content = t.value;
        active.title = npTitleFromContent(t.value);
        active.updatedAt = Date.now();
        const titleEl = $('#npTitle', win);
        if (titleEl) { titleEl.textContent = active.title; titleEl.title = active.title; }
        const statsEl = $('#npStats', win);
        if (statsEl) statsEl.textContent = npStatsText(t.value);
        const item = $$('#npList .np-item', win).find((el) => el.dataset.npNote === active.id);
        if (item) {
          const b = $('b', item); if (b) b.textContent = active.title;
          const s = $('small', item); if (s) s.textContent = npPreview(active.content);
          const time = $('time', item); if (time) time.textContent = npTimeText(active.updatedAt);
        }
        setSaveState('saving');
        if (notesSaveTimer) clearTimeout(notesSaveTimer);
        notesSaveTimer = setTimeout(() => {
          notesSaveTimer = null;
          const ok = saveNotesNow();
          setSaveState(ok ? 'saved' : 'error');
        }, 280);
      } else if (t.id === 'npSearch') {
        notesUi.query = t.value;
        const list = $('#npList', win);
        if (list) list.innerHTML = npListHTML();
      }
    });
    body.addEventListener('keydown', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.id === 'npEditor' && e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        const start = t.selectionStart;
        const end = t.selectionEnd;
        t.value = t.value.slice(0, start) + '\t' + t.value.slice(end);
        t.selectionStart = t.selectionEnd = start + 1;
        t.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (t.id === 'npSearch' && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        t.value = '';
        notesUi.query = '';
        const list = $('#npList', win);
        if (list) list.innerHTML = npListHTML();
      }
    });
  }
  window.addEventListener('pagehide', () => {
    if (notesSaveTimer) { clearTimeout(notesSaveTimer); notesSaveTimer = null; }
    if (notesStore) { try { localStorage.setItem(NOTES_KEY, JSON.stringify(notesStore)); } catch (err) {} }
  });

/* =========================================================
     System App · 任务管理器 (Task Manager)
     ========================================================= */
  /* 任务管理器只展示浏览器能真实测量的指标：窗口、DOM 节点、运行时长、帧率、JS 堆、存储；不再伪造 CPU / 进程内存 */
  function tmFormatDuration(ms) {
    const total = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    return h ? (h + ':' + pad2(m) + ':' + pad2(s)) : (pad2(m) + ':' + pad2(s));
  }
  function tmMemoryBytes() {
    try {
      const m = performance.memory;
      if (m && Number.isFinite(Number(m.usedJSHeapSize)) && m.usedJSHeapSize > 0) return Number(m.usedJSHeapSize);
    } catch (err) {}
    return null;
  }
  function tmDeviceMemoryText() {
    const gb = typeof navigator !== 'undefined' ? Number(navigator.deviceMemory) : 0;
    return gb > 0 ? gb + ' GB（浏览器披露）' : '浏览器未提供';
  }
  function tmBrowserLabel() {
    try {
      const ua = navigator.userAgent || '';
      const edg = ua.match(/Edg\/([\d.]+)/);
      if (edg) return 'Edge ' + String(edg[1]).split('.')[0];
      const opr = ua.match(/OPR\/([\d.]+)/);
      if (opr) return 'Opera ' + String(opr[1]).split('.')[0];
      const m = ua.match(/(Firefox|Chrome)\/([\d.]+)/);
      if (!m) return '未知内核';
      return m[1] + ' ' + String(m[2]).split('.')[0];
    } catch (err) { return '未知内核'; }
  }
  function tmLogicalCores() {
    const n = (typeof navigator !== 'undefined' && Number(navigator.hardwareConcurrency)) || 8;
    return Math.max(1, Math.min(64, Math.round(n)));
  }
  function ensureTaskMgrState() {
    if (!state.taskmgr || !state.taskmgr.samples || !state.taskmgr.samples.fps) {
      /* 采样从 0 开始，只记录打开任务管理器之后的真实测量值，不预填任何历史曲线 */
      state.taskmgr = { tab: 'process', query: '', confirmKill: null, runOpen: false, fps: 0, samples: { fps: [], heap: [], storage: [], windows: [] } };
    }
    return state.taskmgr;
  }
  function tmOpenWindowRecords() {
    const list = [];
    state.windows.forEach((rec) => {
      if (!rec.el || !rec.el.isConnected) return;
      if (rec.el.classList.contains('is-closing')) return;
      list.push(rec);
    });
    return list;
  }
  function tmWindowLabel(rec, idx) {
    const win = rec.el;
    const nameEl = win ? $('.win-name', win) : null;
    const name = (nameEl && nameEl.textContent.trim()) || (rec.def && rec.def.name) || rec.id;
    const def = rec.def || {};
    const subPrefix = rec.projectId ? '作品窗口' : def.appId === 'folder' ? '文件夹窗口' : def.appId === 'file' ? '文件预览' : '应用窗口';
    let openText = '';
    if (rec.openedAt) {
      const d = new Date(rec.openedAt);
      openText = ' · 打开于 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }
    return {
      id: rec.id, name,
      sub: subPrefix + openText,
      icon: def.icon || 'grid', tone: def.tileTone || def.tone || 'light',
      system: false, rec
    };
  }
  function tmProcessRows(t) {
    const records = tmOpenWindowRecords();
    const winRows = records.map((rec, idx) => {
      const meta = tmWindowLabel(rec, idx);
      const isActive = state.activeId === rec.id;
      const minimized = rec.el.classList.contains('is-minimized');
      let nodes = 0;
      try { nodes = rec.el.querySelectorAll('*').length + 1; } catch (err) { nodes = 0; }
      return Object.assign(meta, {
        nodes,
        uptime: Math.max(0, t - (Number(rec.openedAt) || t)),
        active: isActive,
        status: isActive ? '正在使用' : minimized ? '已最小化' : '运行中'
      });
    });
    // Keep the active window at the top, then preserve open order.
    winRows.sort((a, b) => (Number(b.active) - Number(a.active)));
    return { windows: winRows, system: [] };
  }
  function tmStorageBytes() { return zjsStorageBytes(); }
  function tmMetrics(t) {
    const tm = ensureTaskMgrState();
    const wins = tmOpenWindowRecords();
    const fps = Number(tm.fps) > 0 ? Number(tm.fps) : (typeof sysPerf !== 'undefined' && sysPerf.fps > 0 ? sysPerf.fps : 0);
    const heap = tmMemoryBytes();
    const storage = tmStorageBytes();
    const net = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 0 : 1;
    return { fps, heap, storage, net, windowCount: wins.length };
  }
  function tmPushSamples(metrics) {
    const tm = ensureTaskMgrState();
    ['fps', 'heap', 'storage', 'windows'].forEach((key) => {
      const v = metrics[key === 'windows' ? 'windowCount' : key];
      if ((key === 'fps' || key === 'heap') && !(v > 0)) return;
      tm.samples[key].push(Number(v) || 0);
      if (tm.samples[key].length > 40) tm.samples[key] = tm.samples[key].slice(-40);
    });
  }
  function tmSparkData(samples) {
    const list = Array.isArray(samples) && samples.length ? samples : [0, 0];
    const n = list.length;
    let min = Math.min.apply(null, list);
    let max = Math.max.apply(null, list);
    if (!Number.isFinite(min) || !Number.isFinite(max)) { min = 0; max = 1; }
    let range = max - min;
    if (range < 1e-9) { min -= Math.max(1, Math.abs(max) * 0.02); max += Math.max(1, Math.abs(max) * 0.02); range = max - min; }
    const pts = list.map((v, i) => {
      const x = n === 1 ? 150 : (i / (n - 1)) * 300;
      const y = 86 - ((v - min) / range) * 74;
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    const line = pts.join(' ');
    return { line, area: '0,92 ' + line + ' 300,92' };
  }
  function tmChartHTML(key) {
    const tm = ensureTaskMgrState();
    const data = tmSparkData(tm.samples[key]);
    return `<svg class="tm-chart" viewBox="0 0 300 92" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <line class="tm-grid-line" x1="0" y1="30" x2="300" y2="30" vector-effect="non-scaling-stroke"/>
      <line class="tm-grid-line" x1="0" y1="60" x2="300" y2="60" vector-effect="non-scaling-stroke"/>
      <polygon class="tm-area" data-tm-area="${key}" points="${data.area}"/>
      <polyline class="tm-line" data-tm-line="${key}" points="${data.line}" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }
  function tmRowHTML(row) {
    const tm = ensureTaskMgrState();
    const ink = sysToneIsInk(row.tone) ? ' is-ink' : '';
    const confirm = tm.confirmKill === row.id;
    let action;
    if (row.system) action = `<button class="tm-kill" type="button" disabled title="系统进程受保护，无法结束">系统必需</button>`;
    else if (confirm) action = `<button class="tm-kill is-confirm" type="button" data-tm-kill="${esc(row.id)}" title="再次点击结束这个窗口">确认结束</button><button class="tm-kill is-cancel" type="button" data-tm-cancel-kill title="取消">取消</button>`;
    else action = `<button class="tm-kill" type="button" data-tm-kill="${esc(row.id)}" title="结束任务：${esc(row.name)}">结束任务</button>`;
    const statusCls = 'tm-status' + (row.active ? ' is-active' : '') + (row.system ? ' is-sys' : '');
    return `<div class="tm-row${row.active ? ' is-current' : ''}" data-tm-row="${esc(row.id)}" data-tm-sys="${row.system ? '1' : '0'}">
      <div class="tm-col-name tm-name">
        <span class="tm-ico${ink}">${icon(row.icon)}</span>
        <span class="tm-name-txt"><b title="${esc(row.name)}">${esc(row.name)}</b><small>${esc(row.sub)}</small></span>
      </div>
      <div class="tm-col-status"><span class="${statusCls}"><i></i>${esc(row.status)}</span></div>
      <div class="tm-col-cpu tm-num" data-tm-row-nodes title="该窗口内部实时 DOM 节点数">${row.nodes ? row.nodes.toLocaleString('en-US') : '--'}</div>
      <div class="tm-col-mem tm-num" data-tm-row-uptime title="窗口从打开到现在的真实运行时长">${tmFormatDuration(row.uptime)}</div>
      <div class="tm-col-act tm-act">${action}</div>
    </div>`;
  }
  function tmListHTML() {
    const tm = ensureTaskMgrState();
    const q = tm.query.trim().toLowerCase();
    const rows = tmProcessRows(Date.now());
    const filter = (row) => !q || (row.name + ' ' + row.sub).toLowerCase().includes(q);
    const apps = rows.windows.filter(filter);
    const sys = rows.system.filter(filter);
    const cols = `<div class="tm-cols" aria-hidden="true"><span class="tm-col-name">名称</span><span class="tm-col-status">状态</span><span class="tm-col-cpu tm-num">节点</span><span class="tm-col-mem tm-num">已运行</span><span class="tm-col-act tm-act">操作</span></div>`;
    let html = `<div class="tm-listwrap" id="tmList">${cols}`;
    if (apps.length) html += apps.map(tmRowHTML).join('');
    else if (q) {
      html += `<div class="tm-empty">${icon('search')}<b>没有匹配「${esc(tm.query.trim())}」的窗口</b><span>换个关键词试试看，或清空搜索查看全部窗口。</span></div>`;
    } else html += `<div class="tm-empty">${icon('monitor')}<b>还没有打开的窗口</b><span>从开始菜单或桌面打开应用，或者点击右上角「运行新任务」。</span></div>`;
    const env = [
      ['逻辑处理器', tmLogicalCores() + ' 个', 'hardwareConcurrency', 'monitor'],
      ['设备内存', tmDeviceMemoryText(), 'deviceMemory', 'layers'],
      ['当前视口', window.innerWidth + ' × ' + window.innerHeight, 'window.innerWidth / Height', 'grid'],
      ['浏览器内核', tmBrowserLabel(), 'navigator.userAgent', 'compass']
    ];
    html += `<div class="tm-env" aria-label="当前浏览器运行环境（只读实测）">${env.map((e) => `<div class="tm-env-item">${icon(e[3])}<div><small>${esc(e[0])}</small><b>${esc(e[1])}</b><em>${esc(e[2])}</em></div></div>`).join('')}</div>`;
    html += '</div>';
    return html;
  }
  function tmPerfCardHTML(key, title, iconName, sub) {
    return `<section class="tm-perf-card" aria-label="${title}">
      <div class="tm-perf-head"><b>${icon(iconName)}<span>${title}</span></b><span data-tm-perf-sub="${key}">${esc(sub)}</span></div>
      <div class="tm-perf-val" data-tm-perf-val="${key}">--</div>
      <div class="tm-perf-sub" data-tm-perf-caption="${key}">打开后开始实测</div>
      ${tmChartHTML(key)}
    </section>`;
  }
  function renderTaskMgr() {
    const tm = ensureTaskMgrState();
    const rows = tmProcessRows(Date.now());
    const totalProcs = rows.windows.length + rows.system.length;
    return `<div class="tm-app" data-tm-app>
      <header class="tm-top">
        <div class="tm-tabs" role="tablist" aria-label="任务管理器页面">
          <button type="button" role="tab" class="tm-tab${tm.tab === 'process' ? ' is-active' : ''}" data-tm-tab="process" aria-selected="${tm.tab === 'process'}">进程</button>
          <button type="button" role="tab" class="tm-tab${tm.tab === 'performance' ? ' is-active' : ''}" data-tm-tab="performance" aria-selected="${tm.tab === 'performance'}">性能</button>
        </div>
        <span class="tm-top-spacer"></span>
        <button class="tm-run-btn" type="button" data-tm-run-toggle aria-haspopup="dialog" aria-expanded="${tm.runOpen}">${icon('plus')}<span>运行新任务</span></button>
        <form class="tm-run${tm.runOpen ? ' is-open' : ''}" aria-label="运行新任务" novalidate>
          <label>${icon('terminal')}<input id="tmRunInput" type="text" placeholder="输入应用名，如 calc、notepad、explorer" autocomplete="off" spellcheck="false" aria-label="输入要运行的应用或作品"></label>
          <div class="tm-run-foot">
            <span class="tm-run-msg" id="tmRunMsg">例如 calc / notepad / settings</span>
            <span class="tm-run-actions"><button class="tm-btn" type="button" data-tm-run-close>取消</button><button class="tm-btn is-primary" type="submit">运行</button></span>
          </div>
        </form>
      </header>
      <section class="tm-pane${tm.tab === 'process' ? ' is-active' : ''}" data-tm-pane="process" role="tabpanel" aria-label="进程">
        <div class="tm-cards">
          <div class="tm-card"><small>${icon('gauge')}实时帧率</small><b data-tm-stat="fps">采样中</b><span data-tm-stat-sub="fps">requestAnimationFrame 实测</span></div>
          <div class="tm-card"><small>${icon('layers')}JS 堆内存</small><b data-tm-stat="heap">--</b><span data-tm-stat-sub="heap">performance.memory 实测</span></div>
          <div class="tm-card"><small>${icon('file')}本地存储</small><b data-tm-stat="storage">--</b><span data-tm-stat-sub="storage">浏览器本机占用</span></div>
          <div class="tm-card"><small>${icon('grid')}打开窗口</small><b data-tm-stat="windows">--</b><span data-tm-stat-sub="windows">当前应用与作品窗口</span></div>
        </div>
        <div class="tm-proc-head">
          <div class="tm-title"><b>应用与窗口</b><small id="tmProcCount" data-tm-proc-count>共 ${totalProcs} 个窗口</small></div>
          <label class="tm-search">${icon('search')}<input id="tmSearch" type="search" placeholder="搜索进程" autocomplete="off" spellcheck="false" aria-label="搜索进程" value="${esc(tm.query)}"></label>
        </div>
        ${tmListHTML()}
        <p class="tm-note">列表与「结束任务」对应本机真实窗口；节点数、运行时长、帧率、JS 堆与存储均为浏览器当前实测，不展示估算的 CPU 或进程内存。</p>
      </section>
      <section class="tm-pane${tm.tab === 'performance' ? ' is-active' : ''}" data-tm-pane="performance" role="tabpanel" aria-label="性能">
        <div class="tm-perf-grid">
          ${tmPerfCardHTML('fps', '实时帧率', 'gauge', '每秒采样')}
          ${tmPerfCardHTML('heap', 'JS 堆内存', 'layers', 'performance.memory')}
          ${tmPerfCardHTML('storage', '本地存储', 'file', 'LocalStorage + IndexedDB')}
          ${tmPerfCardHTML('windows', '打开窗口', 'grid', '当前窗口数量')}
        </div>
        <div class="tm-perf-foot">
          <span>页面运行时间 <b data-tm-uptime>--</b></span>
          <span>活动窗口 <b data-tm-wincount>${rows.windows.length}</b></span>
          <span>窗口总数 <b data-tm-proc-total>${totalProcs}</b></span>
          <span>页面 <b>ZIUO OS 11 · Build 2026.12</b></span>
        </div>
        <p class="tm-note">曲线每秒采集一次，只记录打开任务管理器之后的真实数据：帧率来自 requestAnimationFrame，堆内存来自 performance.memory，存储来自 localStorage 与 IndexedDB 占用。</p>
      </section>
    </div>`;
  }
  function tmSigFor() {
    const recs = tmOpenWindowRecords();
    return recs.map((rec) => rec.id + ':' + (state.activeId === rec.id ? '1' : '0') + ':' + (rec.el.classList.contains('is-minimized') ? '1' : '0')).join('|');
  }
  function tmRefreshList(win) {
    const tm = ensureTaskMgrState();
    const old = $('#tmList', win);
    if (!old) return;
    const temp = document.createElement('div');
    temp.innerHTML = tmListHTML();
    const next = temp.firstElementChild;
    if (next) old.replaceWith(next);
    win._tmSig = tmSigFor();
  }
  function tmFormattedUptime() {
    const ms = Math.max(0, (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now() - (state.taskmgrStart || Date.now()));
    const total = Math.floor(ms / 1000);
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }
  function updateTaskMgrLive(win) {
    if (!win || !win.isConnected || win.classList.contains('is-closing')) return;
    const tm = ensureTaskMgrState();
    const now = Date.now();
    const m = tmMetrics(now);
    tmPushSamples(m);
    const rows = tmProcessRows(now);
    const totalProcs = rows.windows.length + rows.system.length;
    const fmtUsed = formatBytes(m.storage);
    const fpsText = m.fps ? (m.fps + ' FPS') : '采样中';
    const heapText = m.heap == null ? '未提供' : formatBytes(m.heap);
    let heapPct = '0.0';
    try { const pm = performance.memory; if (m.heap != null && pm && Number(pm.jsHeapSizeLimit) > 0) heapPct = ((Number(pm.usedJSHeapSize) / Number(pm.jsHeapSizeLimit)) * 100).toFixed(1); } catch (err) {}
    let activeName = '—';
    try { const ar = state.windows.get(state.activeId); if (ar && ar.el) activeName = (($('.win-name', ar.el) || {}).textContent || '').trim() || activeName; } catch (err) {}
    // Process summary cards
    $$('[data-tm-stat="fps"]', win).forEach((el) => { el.textContent = fpsText; });
    $$('[data-tm-stat="heap"]', win).forEach((el) => { el.textContent = heapText; });
    $$('[data-tm-stat="storage"]', win).forEach((el) => { el.textContent = fmtUsed; });
    $$('[data-tm-stat="windows"]', win).forEach((el) => { el.textContent = String(m.windowCount); });
    $$('[data-tm-stat-sub="fps"]', win).forEach((el) => { el.textContent = m.fps ? 'requestAnimationFrame 实测' : '正在采样帧率…'; });
    $$('[data-tm-stat-sub="heap"]', win).forEach((el) => { el.textContent = m.heap == null ? '当前浏览器未提供 performance.memory' : ('performance.memory · 已用 ' + heapPct + '%'); });
    $$('[data-tm-stat-sub="storage"]', win).forEach((el) => { el.textContent = state.files.length + ' 个文件 / ' + state.folders.length + ' 个文件夹'; });
    $$('[data-tm-stat-sub="windows"]', win).forEach((el) => { el.textContent = '活动：' + activeName; });
    // Performance pane
    $$('[data-tm-perf-val="fps"]', win).forEach((el) => { el.textContent = fpsText; });
    $$('[data-tm-perf-val="heap"]', win).forEach((el) => { el.textContent = heapText; });
    $$('[data-tm-perf-val="storage"]', win).forEach((el) => { el.textContent = fmtUsed; });
    $$('[data-tm-perf-val="windows"]', win).forEach((el) => { el.textContent = String(m.windowCount) + ' 个'; });
    $$('[data-tm-perf-caption="fps"]', win).forEach((el) => { el.textContent = m.fps ? '最近 40 秒 · 每秒实测' : '正在采样帧率…'; });
    $$('[data-tm-perf-caption="heap"]', win).forEach((el) => { el.textContent = m.heap == null ? '当前浏览器未提供 performance.memory' : ('已用 ' + heapPct + '% · 每 1 秒采样'); });
    $$('[data-tm-perf-caption="storage"]', win).forEach((el) => { el.textContent = state.files.length + ' 个文件 · ' + state.folders.length + ' 个文件夹'; });
    $$('[data-tm-perf-caption="windows"]', win).forEach((el) => { el.textContent = '活动：' + activeName; });
    $$('[data-tm-uptime]', win).forEach((el) => { el.textContent = tmFormattedUptime(); });
    $$('[data-tm-wincount]', win).forEach((el) => { el.textContent = String(m.windowCount); });
    $$('[data-tm-proc-total]', win).forEach((el) => { el.textContent = String(totalProcs); });
    $$('[data-tm-proc-count]', win).forEach((el) => { el.textContent = '共 ' + totalProcs + ' 个窗口'; });
    Object.keys(tm.samples).forEach((key) => {
      const data = tmSparkData(tm.samples[key]);
      $$('[data-tm-line="' + key + '"]', win).forEach((el) => el.setAttribute('points', data.line));
      $$('[data-tm-area="' + key + '"]', win).forEach((el) => el.setAttribute('points', data.area));
    });
    // Update per-row numbers without rebuilding the table
    const rowMap = new Map();
    rows.windows.concat(rows.system).forEach((row) => rowMap.set(row.id, row));
    $$('[data-tm-row]', win).forEach((rowEl) => {
      const row = rowMap.get(rowEl.dataset.tmRow);
      if (!row) return;
      const nodesEl = $('[data-tm-row-nodes]', rowEl);
      if (nodesEl) nodesEl.textContent = row.nodes ? row.nodes.toLocaleString('en-US') : '--';
      const upEl = $('[data-tm-row-uptime]', rowEl);
      if (upEl) upEl.textContent = tmFormatDuration(row.uptime);
    });
    const sig = tmSigFor();
    if (win._tmSig !== sig) {
      const wasConfirm = tm.confirmKill;
      tm.confirmKill = win._tmSig === undefined ? wasConfirm : null;
      const old = $('#tmList', win);
      if (old) {
        const temp = document.createElement('div');
        temp.innerHTML = tmListHTML();
        const next = temp.firstElementChild;
        if (next) old.replaceWith(next);
      }
    }
    win._tmSig = sig;
  }
  function tmCloseRunForm(win) {
    const tm = ensureTaskMgrState();
    tm.runOpen = false;
    const form = $('.tm-run', win);
    if (form) form.classList.remove('is-open');
    const toggle = $('[data-tm-run-toggle]', win);
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
  function tmOpenRunForm(win) {
    const tm = ensureTaskMgrState();
    tm.runOpen = true;
    const form = $('.tm-run', win);
    if (form) form.classList.add('is-open');
    const toggle = $('[data-tm-run-toggle]', win);
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    const input = $('#tmRunInput', win);
    const msg = $('#tmRunMsg', win);
    if (msg) { msg.textContent = '例如 calc / notepad / settings'; msg.classList.remove('is-error'); }
    if (input) { input.value = ''; requestAnimationFrame(() => { if (input.isConnected) input.focus({ preventScroll: true }); }); }
  }
  function tmRunNewTask(win, raw) {
    const query = String(raw || '').replace(/^\s*(open|start|运行)\s+/i, '').trim().toLowerCase();
    const msg = $('#tmRunMsg', win);
    const fail = (text) => {
      if (msg) { msg.textContent = text; msg.classList.add('is-error'); }
      const input = $('#tmRunInput', win);
      if (input) input.focus({ preventScroll: true });
    };
    if (!query) { fail('先输入要运行的应用或作品名称'); return false; }
    let appId = APP_ALIASES[query] || null;
    if (!appId) {
      appId = Object.keys(APPS).find((id) => {
        const def = APPS[id];
        return id.toLowerCase() === query || def.name.toLowerCase() === query || def.name.toLowerCase().includes(query);
      }) || null;
    }
    if (appId) {
      tmCloseRunForm(win);
      openApp(appId);
      showToast('已启动「' + APPS[appId].name + '」', 2200, 'play');
      return true;
    }
    const project = PROJECTS.find((p) => p.id.toLowerCase() === query || p.title.toLowerCase().includes(query) || p.title.replace(/\s*·.*$/, '').toLowerCase() === query);
    if (project) {
      tmCloseRunForm(win);
      openProject(project.id);
      showToast('已启动作品「' + project.title + '」', 2200, 'play');
      return true;
    }
    fail('找不到这个任务，试试 calc、notepad、explorer、settings 或 天气');
    return false;
  }
  function mountTaskMgr(body, win) {
    const tm = ensureTaskMgrState();
    tm.runOpen = false;
    tm.confirmKill = null;
    tm.fps = 0;
    tmCloseRunForm(win);
    win._tmSig = '';
    tmRefreshList(win);
    /* 真实帧率采样：仅当窗口可见且未最小化时运行 rAF，最小化 / 后台标签 / 任务视图自动暂停 */
    let fpsRaf = 0, fpsFrames = 0, fpsLast = performance.now();
    const fpsLoop = (ts) => {
      if (!win.isConnected || win.classList.contains('is-closing')) { fpsRaf = 0; return; }
      if (document.hidden || win.classList.contains('is-minimized') || win.classList.contains('is-taskview')) { fpsRaf = 0; fpsFrames = 0; fpsLast = ts; return; }
      fpsFrames += 1;
      const elapsed = ts - fpsLast;
      if (elapsed >= 1000) {
        tm.fps = Math.max(1, Math.round((fpsFrames * 1000) / elapsed));
        fpsFrames = 0; fpsLast = ts;
      }
      fpsRaf = requestAnimationFrame(fpsLoop);
    };
    const ensureFpsLoop = () => {
      if (!win.isConnected || win.classList.contains('is-closing')) {
        if (fpsRaf) cancelAnimationFrame(fpsRaf);
        fpsRaf = 0;
        if (win._tmFpsTimer) { clearInterval(win._tmFpsTimer); win._tmFpsTimer = 0; }
        return;
      }
      if (fpsRaf || document.hidden || win.classList.contains('is-minimized') || win.classList.contains('is-taskview')) return;
      fpsFrames = 0; fpsLast = performance.now();
      fpsRaf = requestAnimationFrame(fpsLoop);
    };
    win._tmFpsTimer = setInterval(ensureFpsLoop, 800);
    ensureFpsLoop();
    body.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      if (tm.runOpen && !t.closest('.tm-run') && !t.closest('[data-tm-run-toggle]')) tmCloseRunForm(win);
      const tabBtn = t.closest('[data-tm-tab]');
      if (tabBtn) {
        const next = tabBtn.dataset.tmTab === 'performance' ? 'performance' : 'process';
        tm.tab = next;
        $$('.tm-tab', body).forEach((b) => {
          const on = b.dataset.tmTab === next;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
        $$('.tm-pane', body).forEach((p) => p.classList.toggle('is-active', p.dataset.tmPane === next));
        updateTaskMgrLive(win);
        return;
      }
      if (t.closest('[data-tm-run-toggle]')) {
        if (tm.runOpen) tmCloseRunForm(win); else tmOpenRunForm(win);
        return;
      }
      if (t.closest('[data-tm-run-close]')) { tmCloseRunForm(win); return; }
      if (t.closest('[data-tm-cancel-kill]')) {
        tm.confirmKill = null;
        tmRefreshList(win);
        return;
      }
      const killBtn = t.closest('[data-tm-kill]');
      if (killBtn) {
        const id = killBtn.dataset.tmKill;
        if (id.startsWith('sys-')) return;
        if (tm.confirmKill !== id) {
          tm.confirmKill = id;
          tmRefreshList(win);
          const nextConfirm = $$('[data-tm-kill]', win).find((b) => b.dataset.tmKill === id);
          if (nextConfirm) { try { nextConfirm.focus({ preventScroll: true }); } catch (err) {} }
          return;
        }
        const rec = state.windows.get(id);
        const name = rec ? (($('.win-name', rec.el) || {}).textContent || (rec.def && rec.def.name) || id) : id;
        tm.confirmKill = null;
        closeWindow(id);
        if (id !== win.dataset.winId) {
          tmRefreshList(win);
          updateTaskMgrLive(win);
          showToast('已结束任务「' + String(name).trim() + '」', 2300, 'close');
        }
        return;
      }
    });
    body.addEventListener('input', (e) => {
      const t = e.target;
      if (t instanceof HTMLInputElement && t.id === 'tmSearch') {
        tm.query = t.value;
        const search = t.value;
        const wrap = $('#tmList', win);
        if (wrap) {
          const temp = document.createElement('div');
          temp.innerHTML = tmListHTML();
          const next = temp.firstElementChild;
          if (next) wrap.replaceWith(next);
        }
        const scroller = $('.tm-pane.is-active', win);
        if (scroller) scroller.scrollTop = 0;
      }
    });
    body.addEventListener('submit', (e) => {
      const form = e.target instanceof Element ? e.target.closest('.tm-run') : null;
      if (!form) return;
      e.preventDefault();
      const input = $('#tmRunInput', form);
      tmRunNewTask(win, input ? input.value : '');
    });
    win.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && tm.runOpen) {
        e.preventDefault();
        e.stopPropagation();
        tmCloseRunForm(win);
        const toggle = $('[data-tm-run-toggle]', win);
        if (toggle) { try { toggle.focus({ preventScroll: true }); } catch (err) {} }
      } else if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'f' && state.activeId === win.dataset.winId) {
        if (tm.tab !== 'process') return;
        const search = $('#tmSearch', win);
        if (search) { e.preventDefault(); e.stopPropagation(); search.focus({ preventScroll: true }); search.select(); }
      }
    });
    updateTaskMgrLive(win);
    const timer = setInterval(() => {
      if (!win.isConnected || win.classList.contains('is-closing')) return;
      updateTaskMgrLive(win);
    }, 1000);
    win._cleanup = () => {
      clearInterval(timer);
      if (fpsRaf) { cancelAnimationFrame(fpsRaf); fpsRaf = 0; }
      tm.runOpen = false;
      tm.confirmKill = null;
    };
  }

  /* =========================================================
     App registry
     ========================================================= */
  const APPS = {
    about: { name: '关于我', sub: '关于 · 朱嘉硕', icon: 'user', tone: 'dark', tileTone: 'ink', size: [930, 604], min: [560, 470], group: 'about', render: renderAbout },
    works: { name: '作品集', sub: `${PROJECTS.length} 个作品 · 全部可体验`, icon: 'folder', tone: 'dark', tileTone: 'ink', size: [1010, 642], min: [620, 470], group: 'works', render: renderWorks, mount: (el, win) => mountWorks(el, win) },
    neon: { name: '霓虹崩解 NEON FRACTURE', sub: '可体验作品 · 单文件弹球肉鸽', icon: 'neon', tone: 'dark', tileTone: 'ink', size: [1160, 740], min: [560, 470], group: 'neon', render: () => webProjectHTML('neon'), mount: (el, win) => mountWebProject(el, win, 'neon'), url: 'projects/neon-fracture/index.html', frameTitle: '霓虹崩解 v14.0', frameHint: '点击画面后可用键盘 / 鼠标 / 触屏操作 · 离线可玩' },
    monoide: { name: 'MONO Web IDE', sub: '可体验作品 · 浏览器端单文件 IDE', icon: 'ide', tone: 'dark', tileTone: 'ink', size: [1240, 780], min: [600, 480], group: 'monoide', render: () => webProjectHTML('monoide'), mount: (el, win) => mountWebProject(el, win, 'monoide'), url: 'projects/mono-web-ide/mono-web-ide.html', frameTitle: 'MONO Web IDE × DawnUI', frameHint: '离线可直接编辑与预览 · 实验室可另开一页', extraLinks: [{ href: 'projects/mono-web-ide/dawnui-lab.html', label: '布局动效实验室', icon: 'sparkles' }] },
    browser: { name: '浏览器', sub: 'ZIUO Browser · 内嵌视图', icon: 'compass', tone: 'light', tileTone: 'light', size: [1060, 690], min: [460, 360], group: 'browser', render: renderBrowser, mount: (el, win) => mountBrowser(el, win) },
    explorer: { name: '文件资源管理器', sub: '此电脑 · 桌面', icon: 'explorer', tone: 'light', tileTone: 'light', size: [940, 620], min: [460, 420], group: 'explorer', render: renderExplorer, mount: (el, win) => mountExplorer(el, win) },
    notepad: { name: '记事本', sub: '本地笔记 · 自动保存', icon: 'notepad', tone: 'dark', tileTone: 'ink', size: [920, 600], min: [400, 400], group: 'notepad', render: renderNotepad, mount: (el, win) => mountNotepad(el, win) },
    calc: { name: '计算器', sub: '标准 / 科学', icon: 'calculator', tone: 'light', tileTone: 'light', size: [660, 626], min: [330, 470], group: 'calc', render: renderCalc, mount: (el, win) => mountCalc(el, win) },
    paint: { name: '画图', sub: '轻量画板 · 导出 PNG 到桌面', icon: 'paint', tone: 'light', tileTone: 'light', size: [1000, 680], min: [540, 480], group: 'paint', render: renderPaint, mount: (el, win) => mountPaint(el, win) },
    calendar: { name: '日历', sub: '月历 · 日程安排', icon: 'calendar', tone: 'dark', tileTone: 'ink', size: [980, 648], min: [560, 480], group: 'calendar', render: renderCalendar, mount: (el, win) => mountCalendar(el, win) },
    taskmgr: { name: '任务管理器', sub: '进程与性能', icon: 'taskmgr', tone: 'dark', tileTone: 'ink', size: [930, 640], min: [540, 430], group: 'taskmgr', render: renderTaskMgr, mount: (el, win) => mountTaskMgr(el, win) },
    flow: { name: 'Flow 番茄专注', sub: '不打扰的 25 分钟', icon: 'pomodoro', tone: 'light', tileTone: 'light', size: [820, 566], min: [520, 470], group: 'flow', render: renderFlow, mount: (el, win) => mountFlow(el, win) },
    morrow: { name: 'Morrow · 轻天气', sub: '全国实时天气，和今天的安排放在一起', icon: 'morrow', tone: 'light', tileTone: 'light', size: [1240, 800], min: [560, 500], group: 'morrow', render: renderMorrow, mount: (el, win) => mountMorrow(el, win) },
    lumen: { name: 'Lumen · 学习仪表盘', sub: '把每天的学习进度，变成一眼读懂的仪表盘', icon: 'lumen', tone: 'light', tileTone: 'light', size: [1000, 660], min: [560, 500], group: 'lumen', render: renderLumen, mount: (el, win) => mountLumen(el, win) },
    orbit: { name: 'Orbit · 灵感画布', sub: '把散落的灵感，贴在一块会呼吸的数字白板上', icon: 'orbit', tone: 'light', tileTone: 'light', size: [1080, 690], min: [560, 500], group: 'orbit', render: renderOrbit, mount: (el, win) => mountOrbit(el, win) },
    pulse: { name: 'Pulse · 代码片段库', sub: '写给自己的代码片段收集器，快、安静、随时能搜', icon: 'code', tone: 'light', tileTone: 'light', size: [1020, 656], min: [560, 480], group: 'pulse', render: renderPulse, mount: (el, win) => mountPulse(el, win) },
    skills: { name: '能力图谱', sub: 'toolbox.exe', icon: 'layers', tone: 'light', tileTone: 'light', size: [910, 606], min: [560, 470], group: 'skills', render: renderSkills, mount: (el) => mountSkills(el) },
    journey: { name: '成长足迹', sub: '故事才写到第一页', icon: 'clock', tone: 'light', tileTone: 'light', size: [860, 622], min: [540, 470], group: 'journey', render: renderJourney },
    contact: { name: '联系我', sub: '新消息', icon: 'mail', tone: 'dark', tileTone: 'ink', size: [884, 608], min: [560, 480], group: 'contact', render: renderContact, mount: (el) => mountContact(el) },
    settings: { name: '设置', sub: '个性化', icon: 'settings', tone: 'light', tileTone: 'light', size: [900, 614], min: [560, 480], group: 'settings', render: renderSettings, mount: (el, win) => mountSettings(el, win) },
    terminal: { name: '终端', sub: 'zsh · ZIUO@studio', icon: 'terminal', tone: 'dark', tileTone: 'ink', size: [724, 452], min: [440, 300], group: 'terminal', render: renderTerminal, mount: (el, win) => mountTerminal(el, win) },
    recycle: { name: '回收站', sub: '此电脑', icon: 'trash', tone: 'light', tileTone: 'light', size: [620, 446], min: [360, 300], group: 'recycle', render: renderRecycle, mount: (el, win) => mountRecycle(el, win) }
  };
  const PROJECT_TILE_ICONS = { neon: 'neon', monoide: 'ide', lumen: 'lumen', flow: 'pomodoro', orbit: 'orbit', pulse: 'code', morrow: 'morrow' };
  const LIVE_PROJECTS = ['neon', 'monoide', 'flow', 'morrow', 'lumen', 'orbit', 'pulse'];
  const LIVE_PROJECT_SUB = { neon: '可体验作品 · 单文件弹球肉鸽', monoide: '可体验作品 · 浏览器端单文件 IDE', flow: '可体验作品 · 实时番茄钟', morrow: '可体验作品 · 全国实时天气', lumen: '可体验作品 · 学习仪表盘', orbit: '可体验作品 · 灵感画布', pulse: '可体验作品 · 代码片段库' };
  const LIVE_PROJECT_CTA = { neon: ['neon', '打开霓虹崩解'], monoide: ['ide', '打开 MONO IDE'], flow: ['pomodoro', '打开番茄专注'], morrow: ['morrow', '打开轻天气'], lumen: ['lumen', '打开学习仪表盘'], orbit: ['orbit', '打开灵感画布'], pulse: ['code', '打开代码片段库'] };
  const isLiveProject = (id) => LIVE_PROJECTS.includes(id);
  const START_PROJECTS = ['lumen', 'morrow', 'orbit', 'pulse'];
  const RECOMMEND_PROJECTS = ['neon', 'monoide', 'pulse', 'morrow'];
  const APP_ALIASES = {
    about: 'about', me: 'about', works: 'works', projects: 'works', work: 'works', portfolio: 'works', skills: 'skills', skill: 'skills',
    journey: 'journey', timeline: 'journey', contact: 'contact', mail: 'contact', settings: 'settings', setting: 'settings', preferences: 'settings',
    browser: 'browser', web: 'browser', browse: 'browser', internet: 'browser',
    explorer: 'explorer', fileexplorer: 'explorer', files: 'explorer', filemanager: 'explorer', 资源管理器: 'explorer', 文件资源管理器: 'explorer', 此电脑: 'explorer', 文件管理: 'explorer',
    notepad: 'notepad', note: 'notepad', 记事本: 'notepad', 文本: 'notepad', 写笔记: 'notepad', 便笺: 'notepad', 笔记: 'notepad',
    calc: 'calc', calculator: 'calc', 计算器: 'calc', 计算: 'calc', 算数: 'calc',
    paint: 'paint', painter: 'paint', draw: 'paint', drawing: 'paint', 画图: 'paint', 画板: 'paint', 绘图: 'paint', 画画: 'paint', 涂鸦: 'paint',
    calendar: 'calendar', cal: 'calendar', date: 'calendar', schedule: 'calendar', 日历: 'calendar', 日程: 'calendar', 日期: 'calendar', 农历: 'calendar', 计划表: 'calendar',
    taskmgr: 'taskmgr', taskmanager: 'taskmgr', task: 'taskmgr', 任务管理器: 'taskmgr', 任务管理: 'taskmgr', 进程管理器: 'taskmgr', 进程: 'taskmgr',
    flow: 'flow', pomodoro: 'flow', timer: 'flow', 番茄: 'flow', 番茄钟: 'flow', 番茄专注: 'flow',
    morrow: 'morrow', weather: 'morrow', 天气: 'morrow', 轻天气: 'morrow', 气温: 'morrow', 全国天气: 'morrow', 全国实时: 'morrow', 城市: 'morrow', 区县: 'morrow',
    lumen: 'lumen', study: 'lumen', dashboard: 'lumen', 学习: 'lumen', 仪表盘: 'lumen', 学习仪表盘: 'lumen', 学习统计: 'lumen',
    orbit: 'orbit', canvas: 'orbit', idea: 'orbit', ideas: 'orbit', inspiration: 'orbit', board: 'orbit', notes: 'orbit', 灵感: 'orbit', 灵感画布: 'orbit', 画布: 'orbit', 便签: 'orbit', 白板: 'orbit', 便签墙: 'orbit', 看板: 'orbit', 色卡: 'orbit', 摘录: 'orbit',
    pulse: 'pulse', snippet: 'pulse', snippets: 'pulse', code: 'pulse', 代码: 'pulse', 片段: 'pulse', 代码片段: 'pulse', 代码片段库: 'pulse', 代码库: 'pulse', 片段库: 'pulse', 命令面板: 'pulse',
    neon: 'neon', neonfracture: 'neon', 'neon-fracture': 'neon', fracture: 'neon', breakout: 'neon', 霓虹崩解: 'neon', 霓虹: 'neon', 崩解: 'neon', 弹球: 'neon', 弹球肉鸽: 'neon', 游戏: 'neon',
    monoide: 'monoide', mono: 'monoide', 'mono-web-ide': 'monoide', monoweb: 'monoide', ide: 'monoide', dawnui: 'monoide', 编辑器: 'monoide', 代码编辑器: 'monoide',
    terminal: 'terminal', term: 'terminal', recycle: 'recycle', trash: 'recycle', bin: 'recycle'
  };

  /* ---------- Embedded standalone HTML projects (Neon Fracture / MONO Web IDE) ---------- */
  function webProjectHTML(appId) {
    const def = APPS[appId] || {};
    const url = def.url || '';
    const title = def.frameTitle || def.name || '网页作品';
    const links = (def.extraLinks || []).map((link) => `<a class="wp-btn" href="${esc(link.href)}" target="_blank" rel="noopener">${icon(link.icon || 'arrow-up-right')}<span>${esc(link.label)}</span></a>`).join('');
    return `<div class="webproj-app" data-webproj="${esc(appId)}">
      <div class="wp-bar">
        <span class="wp-dot" aria-hidden="true"></span>
        <b class="wp-title">${esc(title)}</b>
        <span class="wp-hint">${esc(def.frameHint || '')}</span>
        <div class="wp-actions">
          ${links}
          <button class="wp-btn" type="button" data-wp-act="reload">${icon('refresh')}<span>重新加载</span></button>
          <button class="wp-btn" type="button" data-wp-act="fullscreen">${icon('monitor')}<span>全屏</span></button>
          <a class="wp-btn" href="${esc(url)}" target="_blank" rel="noopener">${icon('external')}<span>新标签打开</span></a>
        </div>
      </div>
      <div class="wp-stage">
        <div class="wp-loading"><span class="wp-spinner" aria-hidden="true"></span><span>正在载入 ${esc(title)}…</span></div>
        <iframe class="wp-frame" src="${esc(url)}" title="${esc(def.name || title)}" allow="fullscreen; autoplay; clipboard-read; clipboard-write" loading="eager" referrerpolicy="no-referrer"></iframe>
      </div>
    </div>`;
  }

  function mountWebProject(el, win, appId) {
    const def = APPS[appId];
    if (!el || !def) return;
    const stage = $('.wp-stage', el);
    const frame = $('.wp-frame', el);
    const loading = $('.wp-loading', el);
    if (!stage || !frame || !loading) return;
    const loadingHome = loading.innerHTML;
    let failed = false;
    const finish = (isError) => {
      failed = !!isError;
      if (failed) {
        loading.innerHTML = `<span class="wp-error-ico">${icon('info')}</span><b>页面没有成功载入</b><span>可以直接在新标签打开，或重新加载试一次。</span><button class="wp-btn" type="button" data-wp-act="reload">${icon('refresh')}<span>重新加载</span></button>`;
        loading.classList.remove('is-hidden');
      } else {
        loading.classList.add('is-hidden');
      }
    };
    frame.addEventListener('load', () => finish(false));
    frame.addEventListener('error', () => finish(true));
    const syncFullscreenLabel = () => {
      const btn = $('[data-wp-act="fullscreen"]', el);
      const label = btn ? $('span', btn) : null;
      if (label) label.textContent = document.fullscreenElement === stage ? '退出全屏' : '全屏';
    };
    const onFullscreenChange = () => {
      if (!el.isConnected) { document.removeEventListener('fullscreenchange', onFullscreenChange); return; }
      syncFullscreenLabel();
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    el.addEventListener('click', (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-wp-act]') : null;
      if (!btn || !el.contains(btn)) return;
      const act = btn.getAttribute('data-wp-act');
      if (act === 'reload') {
        ev.preventDefault();
        failed = false;
        loading.innerHTML = loadingHome;
        loading.classList.remove('is-hidden');
        const base = def.url || '';
        frame.src = base + (base.indexOf('?') === -1 ? '?' : '&') + 'wp_reload=' + Date.now();
      } else if (act === 'fullscreen') {
        ev.preventDefault();
        const fallbackMaximize = () => {
          const maxBtn = $('.win-btn[data-win-act="maximize"]', win);
          if (maxBtn) maxBtn.click();
        };
        try {
          if (document.fullscreenElement === stage) { document.exitFullscreen().then(syncFullscreenLabel).catch(() => {}); }
          else if (stage.requestFullscreen) { stage.requestFullscreen().then(syncFullscreenLabel).catch(fallbackMaximize); }
          else fallbackMaximize();
        } catch (err) { fallbackMaximize(); }
      }
    });
    /* 兜底：本地文件偶尔不触发 load 事件时，别让加载遮罩一直挡住画面 */
    setTimeout(() => { if (el.isConnected && !failed) loading.classList.add('is-hidden'); }, 10000);
  }

  function projectDef(project) {
    return {
      appId: 'project', projectId: project.id, name: project.title, sub: isLiveProject(project.id) ? LIVE_PROJECT_SUB[project.id] : `概念作品 · ${project.category}`,
      icon: 'grid', tone: 'light', size: [930, 648], min: [600, 470], group: 'works', render: () => renderProject(project)
    };
  }

  function startProjectItem(id) {
    const p = PROJECTS.find((item) => item.id === id);
    if (!p) return null;
    return {
      project: id, name: p.title.replace(' · 轻天气', '').replace(' 学习仪表盘', '').replace(' 番茄专注', '').replace(' 灵感画布', '').replace(' 代码片段库', '').replace(' NEON FRACTURE', ''),
      icon: PROJECT_TILE_ICONS[id] || 'grid', tone: 'light',
      keywords: `${p.title} ${p.subtitle} ${p.category} ${p.tags.join(' ')} ${p.tools.join(' ')} ${p.id} 作品 项目`
    };
  }
  function buildStartItems() {
    const items = [
      { app: 'about', name: '关于我', icon: 'user', tone: 'ink', keywords: 'about me 朱嘉硕 个人介绍 首页' },
      { app: 'works', name: '作品集', icon: 'folder', tone: 'ink', keywords: 'works projects 作品 项目 案例' },
      { app: 'browser', name: '浏览器', icon: 'compass', tone: 'light', keywords: 'browser web 浏览器 网页 上网 搜索 地址栏 内嵌' },
      { app: 'explorer', name: '文件资源管理器', icon: 'explorer', tone: 'light', keywords: 'explorer files file manager 文件 资源管理器 此电脑 桌面 管理 查找 文件夹' },
      { app: 'notepad', name: '记事本', icon: 'notepad', tone: 'ink', keywords: 'notepad note notes 记事本 笔记 文本 txt 写作 记录 便笺 编辑文字' },
      { app: 'calc', name: '计算器', icon: 'calculator', tone: 'light', keywords: 'calc calculator 计算器 计算 算数 数字 科学 百分比' },
      { app: 'paint', name: '画图', icon: 'paint', tone: 'light', keywords: 'paint painter draw drawing 画图 画板 画画 绘图 涂鸦 画笔 颜色 导出 png' },
      { app: 'calendar', name: '日历', icon: 'calendar', tone: 'ink', keywords: 'calendar schedule date 日历 日程 日期 农历 计划 安排 节日 今天' },
      { app: 'taskmgr', name: '任务管理器', icon: 'taskmgr', tone: 'ink', keywords: 'task manager taskmgr 任务管理器 进程 性能 cpu 内存 结束任务 运行新任务' },
      { app: 'skills', name: '能力图谱', icon: 'layers', tone: 'light', keywords: 'skills toolbox 技能 工具 雷达 能力' },
      { app: 'journey', name: '成长足迹', icon: 'clock', tone: 'light', keywords: 'journey timeline 时间线 成长 经历' },
      { app: 'contact', name: '联系我', icon: 'mail', tone: 'ink', keywords: 'contact 邮箱 邮件 合作 联系' },
      { app: 'terminal', name: '终端', icon: 'terminal', tone: 'ink', keywords: 'terminal cmd 命令行 代码' },
      { app: 'settings', name: '设置', icon: 'settings', tone: 'light', keywords: 'settings 主题 壁纸 深色 浅色 偏好' }
    ];
    START_PROJECTS.forEach((id) => {
      if (id === 'lumen') {
        items.push({ app: 'lumen', name: 'Lumen', icon: 'lumen', tone: 'light', keywords: 'lumen 学习仪表盘 学习 仪表盘 统计 任务 计划 目标 趋势 dashboard study 专注 数据 热力图' });
        return;
      }
      if (id === 'morrow') {
        items.push({ app: 'morrow', name: 'Morrow', icon: 'morrow', tone: 'light', keywords: 'morrow 轻天气 天气 温度 weather 小时预报 全国天气 全国实时 城市 区县 384 城 3,200+ 晴 雨 雪 出行 学习' });
        return;
      }
      if (id === 'orbit') {
        items.push({ app: 'orbit', name: 'Orbit', icon: 'orbit', tone: 'light', keywords: 'orbit 灵感画布 灵感 画布 白板 便签 便签墙 看板 记录 色卡 摘录 canvas board notes idea' });
        return;
      }
      if (id === 'pulse') {
        items.push({ app: 'pulse', name: 'Pulse', icon: 'code', tone: 'light', keywords: 'pulse 代码片段库 代码 片段 代码库 片段库 snippet snippets 命令面板 防抖 节流 居中 git 工具' });
        return;
      }
      const item = startProjectItem(id); if (item) items.push(item);
    });
    return items;
  }
  const RECYCLE_START_ITEM = { app: 'recycle', name: '回收站', icon: 'trash', tone: 'light', keywords: 'recycle trash 回收 删除' };
  const FLOW_START_ITEM = { app: 'flow', name: '番茄专注', icon: 'pomodoro', tone: 'ink', keywords: 'flow 番茄 番茄钟 番茄专注 pomodoro 计时器 timer 专注' };
  const START_ITEMS = buildStartItems();
  /* The pinned grid shows four projects, but search covers every app and project; Flow / Morrow open their live apps, not concept pages. */
  const START_SEARCH_ITEMS = START_ITEMS.concat([RECYCLE_START_ITEM, FLOW_START_ITEM], PROJECTS.filter((p) => !START_PROJECTS.includes(p.id) && p.id !== 'flow' && p.id !== 'morrow').map((p) => startProjectItem(p.id)).filter(Boolean));

  /* =========================================================
     Flow 番茄专注 · live pomodoro mini app
     ========================================================= */
  const FLOW_KEY = 'zjs-win11-flow';
  const FLOW_DURATIONS = { focus: 25 * 60 * 1000, short: 5 * 60 * 1000, long: 15 * 60 * 1000 };
  const FLOW_MODE_NAMES = { focus: '专注', short: '短休', long: '长休' };
  const FLOW_RING_C = 2 * Math.PI * 132;
  let flowTicker = null;
  let flowRoot = null;
  let flowNodes = null;
  let flowAudio = null;
  let flowMaster = null;
  let focusAudioMuted = false;
  let lastUiSoundAt = 0;
  let flowAutoDndArmed = false;
  let flowAutoMuteArmed = false;

  function flowTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function formatFlowTime(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
  }
  function flowStatus() {
    if (flowState.running) return 'running';
    return flowState.remainingMs < FLOW_DURATIONS[flowState.mode] - 1 ? 'paused' : 'idle';
  }
  function flowStatusText(mode, status) {
    if (status === 'running') return mode === 'focus' ? '专注中' : '休息中';
    if (status === 'paused') return '已暂停';
    return mode === 'focus' ? '准备开始' : mode === 'long' ? '长休息' : '休息一下';
  }
  const FLOW_AMBIENT_NAMES = { none: '静音', rain: '雨声', snow: '雪声', cafe: '咖啡馆', ocean: '海浪', night: '深空', white: '白噪音' };
  function flowDefaultTasks() {
    /* 不预置示例任务：清单从空白开始，只记录用户自己写下的计划 */
    return [];
  }
  function flowDayKeyOffset(offset) {
    const d = new Date();
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset);
    return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`;
  }
  function flowSeedHistory() {
    /* 不伪造过去 7 天的专注记录，统计只来自真实完成的番茄钟 */
    return { history: {}, log: [] };
  }
  function loadFlowState() {
    const base = {
      task: '', completed: 0, goal: 6, day: flowTodayKey(), mode: 'focus', remainingMs: FLOW_DURATIONS.focus,
      running: false, endAt: 0, sound: true, history: {}, log: [],
      tasks: flowDefaultTasks(), ambient: 'none', ambientVol: 0.35, autoDnd: true, autoMute: true, cleanV: 2
    };
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(FLOW_KEY) || 'null'); } catch (err) { raw = null; }
    if (!raw || typeof raw !== 'object') return base;
    const mode = FLOW_DURATIONS[raw.mode] ? raw.mode : 'focus';
    const dur = FLOW_DURATIONS[mode];
    const task = String(raw.task == null ? '' : raw.task).replace(/\s+/g, ' ').trim().slice(0, 28) || base.task;
    const completed = Number.isFinite(+raw.completed) ? clamp(Math.round(+raw.completed), 0, 99) : 0;
    let remainingMs = Number.isFinite(+raw.remainingMs) ? clamp(+raw.remainingMs, 0, dur) : dur;
    let running = !!raw.running && Number.isFinite(+raw.endAt) && +raw.endAt > 0;
    let endAt = running ? +raw.endAt : 0;
    const goal = Number.isFinite(+raw.goal) ? clamp(Math.round(+raw.goal), 3, 12) : 6;
    const ambient = ['none', 'rain', 'snow', 'cafe', 'ocean', 'night', 'white'].includes(raw.ambient) ? raw.ambient : 'none';
    const ambientVol = Number.isFinite(+raw.ambientVol) ? clamp(+raw.ambientVol, 0, 1) : 0.35;
    const out = {
      task, completed, goal, day: base.day, mode, remainingMs, running: false, endAt: 0,
      sound: raw.sound !== false, ambient, ambientVol,
      autoDnd: raw.autoDnd !== false, autoMute: raw.autoMute !== false, cleanV: 2,
      history: {}, log: [], tasks: flowDefaultTasks(),
      _armedDnd: !!raw.armedDnd, _armedMute: !!raw.armedMute
    };
    /* 旧版保存过内置示例任务 / 示例历史：升级时清掉一次，避免继续展示假数据 */
    if (!(Number(raw.cleanV) >= 2)) {
      out.completed = 0; out.task = '';
      if (raw.day === base.day) { out.mode = mode; out.remainingMs = Math.min(remainingMs, dur); }
      return out;
    }
    if (raw.history && typeof raw.history === 'object' && !Array.isArray(raw.history)) {
      Object.keys(raw.history).forEach((k) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
          const v = Math.floor(+raw.history[k]);
          if (Number.isFinite(v) && v > 0) out.history[k] = Math.min(99, v);
        }
      });
      if (!Object.keys(out.history).length) out.history = {};
    } else out.history = {};
    if (Array.isArray(raw.log)) {
      out.log = raw.log.filter((x) => x && typeof x === 'object' && String(x.id || '').indexOf('fl-seed-') !== 0).slice(0, 30).map((x, i) => ({
        id: String(x.id || ('fl-' + i)), task: String(x.task || '自由专注').slice(0, 40),
        min: clamp(Math.round(+x.min || 25), 1, 600), ts: Number(x.ts) || Date.now(), rounds: clamp(Math.round(+x.rounds || 1), 1, 9)
      }));
    } else out.log = [];
    if (Array.isArray(raw.tasks)) {
      out.tasks = raw.tasks.filter((x) => x && typeof x === 'object' && String(x.text || '').trim() && !/^ft-[0-3]$/.test(String(x.id || ''))).slice(0, 8).map((x, i) => ({
        id: String(x.id || ('ft-' + i)), text: String(x.text).replace(/\s+/g, ' ').trim().slice(0, 34), done: !!x.done,
        rounds: clamp(Math.round(+x.rounds || 0), 0, 99), focusMin: clamp(Math.round(+x.focusMin || 0), 0, 999)
      }));
    }
    if (typeof raw.day === 'string' && raw.day && raw.day !== base.day) {
      /* 新的一天：计数清零，回到干净的专注模式 */
      return out;
    }
    if (running) {
      remainingMs = Math.max(0, endAt - Date.now());
      if (remainingMs > 0) { running = true; out.remainingMs = Math.min(remainingMs, dur); out.running = true; out.endAt = endAt; }
      /* 关掉页面期间计时已经走完：保留 running 交由 initFlow 立即收尾，而不是把这一轮悄悄丢掉 */
      else { out.running = true; out.remainingMs = 0; out.endAt = Date.now(); }
    }
    return out;
  }
  let flowState = loadFlowState();
  flowAutoDndArmed = !!flowState._armedDnd;
  flowAutoMuteArmed = !!flowState._armedMute;
  let flowSheetOpen = '';
  let flowSheetTab = 'stats';
  let flowAmbPlaying = '';
  let flowAmbNode = null;

  function saveFlowState() {
    try {
      localStorage.setItem(FLOW_KEY, JSON.stringify({
        v: 2, task: flowState.task, completed: flowState.completed, goal: flowState.goal, day: flowState.day,
        mode: flowState.mode, remainingMs: Math.round(flowState.remainingMs), running: flowState.running,
        endAt: flowState.endAt, sound: flowState.sound, history: flowState.history, log: flowState.log,
        tasks: flowState.tasks, ambient: flowState.ambient, ambientVol: flowState.ambientVol,
        autoDnd: flowState.autoDnd !== false, autoMute: flowState.autoMute !== false, cleanV: 2,
        armedDnd: !!flowAutoDndArmed, armedMute: !!flowAutoMuteArmed
      }));
    } catch (err) {}
  }
  function flowEnsureToday() {
    const today = flowTodayKey();
    if (flowState.day === today || flowState.running) return;
    flowState.day = today;
    flowState.completed = 0;
    if (flowState.mode !== 'focus') { flowState.mode = 'focus'; flowState.remainingMs = FLOW_DURATIONS.focus; }
    saveFlowState();
  }
  function ensureFlowTicker() {
    if (flowTicker) return;
    flowTicker = setInterval(flowTick, 200);
  }
  function stopFlowTicker() {
    if (flowTicker) { clearInterval(flowTicker); flowTicker = null; }
  }
  function flowTick() {
    if (!flowState.running) { stopFlowTicker(); return; }
    const left = flowState.endAt - Date.now();
    if (left <= 0) { flowState.remainingMs = 0; flowComplete(); return; }
    flowState.remainingMs = Math.min(left, FLOW_DURATIONS[flowState.mode]);
    syncFlowUI();
  }
  function systemVolumeGainValue() {
    try {
      const v = (typeof prefs !== 'undefined' && prefs) ? Number(prefs.volume) : 36;
      const vol = clamp(Number.isFinite(v) ? v : 36, 0, 100) / 100;
      if (focusAudioMuted) return 0.0001;
      return Math.max(0.0001, Math.pow(vol, 1.55));
    } catch (err) { return 0.0001; }
  }
  function applySystemVolume() {
    try {
      if (!flowAudio || !flowMaster) return;
      const g = systemVolumeGainValue();
      flowMaster.gain.cancelScheduledValues(flowAudio.currentTime);
      flowMaster.gain.setTargetAtTime(g, flowAudio.currentTime, 0.04);
    } catch (err) {}
  }
  let audioUnlocked = false;
  function getFlowAudio() {
    try {
      /* 首次真实用户手势前不创建 AudioContext，避免浏览器自动播放警告 */
      if (!audioUnlocked) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!flowAudio) {
        flowAudio = new AC();
        flowMaster = flowAudio.createGain();
        flowMaster.gain.value = systemVolumeGainValue();
        flowMaster.connect(flowAudio.destination);
      }
      return flowAudio;
    } catch (err) { return null; }
  }
  function primeFlowAudio() {
    if (!flowState.sound) return;
    try { const ctx = getFlowAudio(); if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (err) {}
  }
  /* 浏览器的自动播放策略要求 AudioContext 必须在用户手势之后创建或 resume：
     首屏不创建 AudioContext，等第一次 pointerdown / keydown / touchstart 时再解锁一次 */
  function armAudioUnlockGesture() {
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      audioUnlocked = true;
      ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.removeEventListener(ev, unlock, true));
      try {
        if (flowState.sound) {
          const ctx = getFlowAudio();
          if (ctx && ctx.state === 'suspended') {
            const p = ctx.resume();
            if (p && p.catch) p.catch(() => {});
          }
          try { applySystemVolume(); } catch (err) {}
        }
      } catch (err) {}
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  }
  /* 轻量系统音效：全部由 Web Audio 现场合成，不加载任何音频文件 */
  function playUiSound(kind) {
    try {
      if (typeof prefs !== 'undefined' && prefs && prefs.uiSound === false) return;
      if (focusAudioMuted) return;
      const now = performance.now();
      if (now - lastUiSoundAt < 45) return;
      lastUiSoundAt = now;
      const ctx = getFlowAudio();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + 0.01;
      const dest = flowMaster || ctx.destination;
      const recipes = {
        unlock: [[523.25, 0, 0.05, 0.22], [783.99, 0.1, 0.06, 0.3]],
        open: [[620, 0, 0.022, 0.07]],
        close: [[392, 0, 0.02, 0.07]],
        toggle: [[880, 0, 0.014, 0.045]],
        notify: [[880, 0, 0.03, 0.14], [1174.7, 0.09, 0.025, 0.16]],
        done: [[523.25, 0, 0.05, 0.2], [659.25, 0.11, 0.05, 0.2], [783.99, 0.22, 0.06, 0.3]],
        error: [[220, 0, 0.045, 0.11], [196, 0.09, 0.045, 0.11]]
      };
      const notes = recipes[kind] || recipes.toggle;
      notes.forEach(([freq, delay, gain, dur]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = kind === 'error' ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(freq, t0 + delay);
        g.gain.setValueAtTime(0.0001, t0 + delay);
        g.gain.exponentialRampToValueAtTime(gain, t0 + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + dur);
        osc.connect(g); g.connect(dest);
        osc.start(t0 + delay); osc.stop(t0 + delay + dur + 0.02);
      });
    } catch (err) {}
  }
  function playFlowChime() {
    if (!flowState.sound) return;
    try {
      const ctx = getFlowAudio();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + 0.02;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0 + i * 0.17);
        gain.gain.setValueAtTime(0.0001, t0 + i * 0.17);
        gain.gain.exponentialRampToValueAtTime(0.055, t0 + i * 0.17 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.17 + 1.2);
        osc.connect(gain);
        gain.connect(flowMaster || ctx.destination);
        osc.start(t0 + i * 0.17);
        osc.stop(t0 + i * 0.17 + 1.25);
      });
    } catch (err) {}
  }
  function stopFlowAmbient(silent) {
    if (!flowAmbNode) { flowAmbPlaying = ''; return; }
    try {
      const ctx = getFlowAudio();
      const node = flowAmbNode;
      flowAmbNode = null;
      flowAmbPlaying = '';
      if (ctx && node.master) {
        try {
          node.master.gain.cancelScheduledValues(ctx.currentTime);
          node.master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
        } catch (e) { node.master.gain.value = 0; }
      }
      node.timers.forEach((t) => clearInterval(t));
      setTimeout(() => { try { node.sources.forEach((src) => src.stop()); } catch (e) {} }, silent ? 0 : 180);
    } catch (err) { flowAmbPlaying = ''; flowAmbNode = null; }
  }
  function startFlowAmbient(type) {
    if (!['rain', 'snow', 'cafe', 'ocean', 'night', 'white'].includes(type)) { stopFlowAmbient(true); return false; }
    try {
      const ctx = getFlowAudio();
      if (!ctx) return false;
      if (ctx.state === 'suspended') ctx.resume();
      stopFlowAmbient(true);
      const len = Math.floor(ctx.sampleRate * 2.6);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      if (type === 'night' || type === 'ocean') {
        let last = 0;
        for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; data[i] = last * 3.2; }
      } else if (type === 'cafe') {
        let last = 0;
        for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.045 * w) / 1.045; data[i] = last * 2.6 + w * 0.08; }
      } else if (type === 'snow') {
        let last = 0;
        for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.34 * w) / 1.34; data[i] = w * 0.34 + last * 0.95; }
      } else {
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer; src.loop = true;
      const filter = ctx.createBiquadFilter();
      const master = ctx.createGain();
      const vol = clamp(Number(flowState.ambientVol) || 0.35, 0, 1);
      if (type === 'rain') { filter.type = 'bandpass'; filter.frequency.value = 1350; filter.Q.value = 0.55; master.gain.value = vol * 0.16; }
      else if (type === 'snow') { filter.type = 'bandpass'; filter.frequency.value = 2350; filter.Q.value = 0.28; master.gain.value = vol * 0.075; }
      else if (type === 'cafe') { filter.type = 'lowpass'; filter.frequency.value = 720; filter.Q.value = 0.4; master.gain.value = vol * 0.2; }
      else if (type === 'ocean') { filter.type = 'lowpass'; filter.frequency.value = 620; filter.Q.value = 0.45; master.gain.value = vol * 0.19; }
      else if (type === 'white') { filter.type = 'highpass'; filter.frequency.value = 70; filter.Q.value = 0.15; master.gain.value = vol * 0.055; }
      else { filter.type = 'lowpass'; filter.frequency.value = 260; filter.Q.value = 0.3; master.gain.value = vol * 0.22; }
      src.connect(filter); filter.connect(master); master.connect(flowMaster || ctx.destination);
      src.start(0);
      const timers = [];
      if (type === 'ocean') {
        const t = setInterval(() => {
          if (!flowAmbNode || flowAmbNode.src !== src || ctx.state !== 'running') return;
          const now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setTargetAtTime(vol * (0.08 + Math.random() * 0.16), now, 0.8);
        }, 2600);
        timers.push(t);
      }
      if (type === 'rain') {
        const t = setInterval(() => {
          if (!flowAmbNode || flowAmbNode.src !== src || ctx.state !== 'running') return;
          try { filter.frequency.setTargetAtTime(1200 + Math.random() * 480, ctx.currentTime, 1.6); } catch (e) {}
        }, 2900);
        timers.push(t);
      }
      if (type === 'snow') {
        const t = setInterval(() => {
          if (!flowAmbNode || flowAmbNode.src !== src || ctx.state !== 'running') return;
          const now = ctx.currentTime;
          try {
            filter.frequency.setTargetAtTime(2050 + Math.random() * 900, now, 2.4);
            master.gain.cancelScheduledValues(now);
            master.gain.setTargetAtTime(vol * (0.045 + Math.random() * 0.05), now, 1.9);
          } catch (e) {}
        }, 3600);
        timers.push(t);
      }
      flowAmbNode = { src, filter, master, timers, type };
      flowAmbPlaying = type;
      return true;
    } catch (err) { flowAmbPlaying = ''; return false; }
  }
  function setFlowAmbient(type) {
    const wantPlay = flowAmbPlaying !== type;
    flowState.ambient = type;
    if (type === 'none' || !wantPlay) {
      stopFlowAmbient(false);
    } else {
      const ok = startFlowAmbient(type);
      if (!ok) showToast('当前环境无法启动声景，请检查浏览器音频权限', 2400, 'info');
    }
    saveFlowState();
    renderFlowSheet();
    syncFlowUI();
    try { if (typeof syncWidgetAmbientUI === 'function') syncWidgetAmbientUI(); } catch (err) {}
  }
  function setFlowAmbientVolume(v) {
    flowState.ambientVol = clamp(Number(v) || 0, 0, 1);
    if (flowAmbNode) {
      try {
        const ctx = getFlowAudio();
        if (ctx) {
          const base = flowState.ambientVol * (flowAmbNode.type === 'rain' ? 0.16 : flowAmbNode.type === 'snow' ? 0.075 : flowAmbNode.type === 'cafe' ? 0.2 : flowAmbNode.type === 'ocean' ? 0.19 : flowAmbNode.type === 'white' ? 0.055 : 0.22);
          flowAmbNode.master.gain.setTargetAtTime(base, ctx.currentTime, 0.05);
        }
      } catch (e) {}
    }
    saveFlowState();
    const lbl = flowNodes && flowNodes.sheet ? $('[data-flow-vol-val]', flowNodes.sheet) : null;
    if (lbl) lbl.textContent = Math.round(flowState.ambientVol * 100) + '%';
  }
  function flowStatsSummary() {
    const hist = flowState.history || {};
    const tasks = flowState.tasks || [];
    let totalSessions = Math.max(0, flowState.completed);
    Object.keys(hist).forEach((k) => { if (k !== flowState.day) totalSessions += Number(hist[k]) || 0; });
    const totalMin = totalSessions * 25;
    const week = [];
    const labels = ['日', '一', '二', '三', '四', '五', '六'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
      const key = `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`;
      const count = i === 0 ? Math.max(flowState.completed, Number(hist[key]) || 0) : (Number(hist[key]) || 0);
      week.push({ key, label: i === 0 ? '今天' : labels[x.getDay()], count, min: count * 25, today: i === 0 });
    }
    let streak = 0;
    let cursor = new Date();
    if (!(Number(hist[flowState.day]) || flowState.completed)) cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
    for (let i = 0; i < 60; i++) {
      const key = `${cursor.getFullYear()}-${pad2(cursor.getMonth() + 1)}-${pad2(cursor.getDate())}`;
      if ((Number(hist[key]) || 0) > 0) { streak++; cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1); }
      else break;
    }
    const weekMin = week.reduce((a, d) => a + d.min, 0);
    return { totalSessions, totalMin, week, weekMin, streak };
  }
  function flowStatsHTML() {
    const sum = flowStatsSummary();
    const maxMin = Math.max(1, ...sum.week.map((d) => d.min));
    const bars = sum.week.map((d) => {
      const h = d.min > 0 ? Math.max(8, Math.round(d.min / maxMin * 100)) : 0;
      return `<div class="fx-col${d.today ? ' is-today' : ''}${d.min ? '' : ' is-zero'}" title="${d.key} · ${d.min} 分钟"><b>${d.min ? d.min : ''}</b><div class="fx-col-b"><i style="height:${h}%"></i></div><small>${d.label}</small></div>`;
    }).join('');
    const tasks = (flowState.tasks || []).map((t) => {
      const cur = t.text === flowState.task;
      return `<div class="fx-taskrow${t.done ? ' is-done' : ''}${cur ? ' is-current' : ''}" data-flow-task-row="${esc(t.id)}">
        <button class="fx-task-check${t.done ? ' is-on' : ''}" type="button" data-flow-task-toggle="${esc(t.id)}" aria-pressed="${t.done}" aria-label="${t.done ? '标为未完成' : '标为已完成'}">${icon('check')}</button>
        <button class="fx-task-pick" type="button" data-flow-task-select="${esc(t.id)}" title="设为当前专注任务">${esc(t.text)}</button>
        <button class="fx-task-grip" type="button" data-flow-task-grip="${esc(t.id)}" aria-label="拖动排序：${esc(t.text)}；或按上下方向键移动" title="拖动排序 · 聚焦后按 ↑ ↓ 移动"><i></i><i></i><i></i><i></i><i></i><i></i></button>
        <button class="fx-task-del" type="button" data-flow-task-del="${esc(t.id)}" aria-label="删除任务" title="删除任务">${icon('close')}</button>
      </div>`;
    }).join('');
    const badges = [
      ['初试身手', '完成 1 轮专注', sum.totalSessions >= 1, 'sparkles'],
      ['今日达标', `${sum.week[6].count} / ${flowState.goal} 轮`, sum.week[6].count >= flowState.goal, 'check'],
      ['连续 3 天', `当前连续 ${sum.streak} 天`, sum.streak >= 3, 'clock'],
      ['专注 5 小时', `累计 ${Math.floor(sum.totalMin / 60)} 小时`, sum.totalMin >= 300, 'bulb'],
      ['今日 4 轮', '深度工作一下午', sum.week[6].count >= 4, 'layout'],
      ['连续 7 天', '把专注变成习惯', sum.streak >= 7, 'pomodoro']
    ].map(([name, sub, on, ic]) => `<div class="fx-badge${on ? ' is-on' : ''}" title="${esc(sub)}">${icon(ic)}<b>${esc(name)}</b><small>${esc(sub)}</small></div>`).join('');
    const logs = (flowState.log || []).slice(0, 4).map((l) => {
      const d = new Date(Number(l.ts) || Date.now());
      const today = flowTodayKey() === `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
      const when = today ? `${pad2(d.getHours())}:${pad2(d.getMinutes())}` : `${d.getMonth() + 1}/${d.getDate()}`;
      return `<div class="fx-log-row"><i class="fx-log-dot"></i><b>${esc(l.task || '自由专注')}</b><span>${l.min}′ · ${when}</span></div>`;
    }).join('');
    return `
      <div class="fx-st-grid">
        <div class="fx-st is-dark"><small>今日完成</small><b>${pad2(flowState.completed)}<em>轮</em></b></div>
        <div class="fx-st"><small>最近 7 天</small><b>${sum.weekMin}<em>分钟</em></b></div>
        <div class="fx-st"><small>连续专注</small><b>${sum.streak}<em>天</em></b></div>
        <div class="fx-st"><small>累计专注</small><b>${(sum.totalMin / 60).toFixed(1)}<em>小时</em></b></div>
      </div>
      <div class="fx-sec"><span>最近 7 天节奏</span><em>单位：分钟</em></div>
      <div class="fx-chart-card"><div class="fx-chart">${bars}</div></div>
      <div class="fx-goal">
        <span>每日目标 <b>${flowState.goal} 轮</b> · 约 ${flowState.goal * 25} 分钟</span>
        <div class="fx-stepper">
          <button type="button" data-flow-goal-step="-1" aria-label="减少每日目标"${flowState.goal <= 3 ? ' disabled' : ''}>${icon('minus')}</button>
          <b>${flowState.goal}</b>
          <button type="button" data-flow-goal-step="1" aria-label="增加每日目标"${flowState.goal >= 12 ? ' disabled' : ''}>${icon('plus')}</button>
        </div>
      </div>
      <div class="fx-sec"><span>今日任务清单</span><em title="拖动任务右侧的六点图标排序；聚焦六点图标后按 ↑ ↓ 也可移动">${(flowState.tasks || []).filter((t) => t.done).length} / ${(flowState.tasks || []).length} 已完成 · 可拖动排序</em></div>
      <div class="fx-tasklist">${tasks || '<div class="fx-panel-note">还没有任务，在下面添加一件今天最想完成的小事。</div>'}</div>
      <form class="fx-taskform" data-flow-task-form autocomplete="off"><input type="text" maxlength="34" placeholder="添加一件今天想推进的事…" data-flow-task-new aria-label="新的今日任务"><button type="submit">${icon('plus')}<span>添加</span></button></form>
      <div class="fx-sec"><span>专注成就</span><em>${[badges].length ? '已解锁 ' + [['初试身手', sum.totalSessions >= 1],['今日达标', sum.week[6].count >= flowState.goal],['连续 3 天', sum.streak >= 3],['专注 5 小时', sum.totalMin >= 300],['今日 4 轮', sum.week[6].count >= 4],['连续 7 天', sum.streak >= 7]].filter((x) => x[1]).length + ' / 6' : ''}</em></div>
      <div class="fx-badges">${badges}</div>
      <div class="fx-sec"><span>最近专注记录</span><em>与 Lumen 同步</em></div>
      <div class="fx-logs">${logs || '<div class="fx-panel-note">完成第一轮专注后，会在这里留下一条记录。</div>'}</div>
      <div class="fx-sec"><span>专注护航</span><em>开始专注时自动生效</em></div>
      <div class="fx-autorow">
        <button class="fx-auto${flowState.autoDnd !== false ? ' is-on' : ''}" type="button" data-flow-auto="dnd" aria-pressed="${flowState.autoDnd !== false}">${icon('bell')}<span><b>自动免打扰</b><small>暂停其它通知提示</small></span><i></i></button>
        <button class="fx-auto${flowState.autoMute !== false ? ' is-on' : ''}" type="button" data-flow-auto="mute" aria-pressed="${flowState.autoMute !== false}">${icon('volume')}<span><b>自动静音</b><small>专注期间压低系统声</small></span><i></i></button>
      </div>
      <p class="fx-panel-note">完成一轮 25 分钟专注后，会自动记入最近 7 天节奏、成就和 Lumen 学习仪表盘；数据只保存在当前浏览器。</p>`;
  }
  function flowAmbientHTML() {
    const items = [
      ['rain', '雨声', '细密雨幕与柔和频闪', 'cloud'],
      ['snow', '雪声', '细碎落雪与轻轻的风', 'sparkles'],
      ['white', '白噪音', '均匀柔和的白噪音底噪', 'volume'],
      ['cafe', '咖啡馆', '低频人声与暖色背景', 'sun'],
      ['ocean', '海浪', '缓慢起伏的潮汐声', 'moon'],
      ['night', '深空', '低频棕噪音，适合深度工作', 'layers']
    ].map(([id, name, desc, ic]) => `<button class="fx-amb${flowAmbPlaying === id ? ' is-on' : ''}" type="button" data-flow-ambient="${id}" aria-pressed="${flowAmbPlaying === id}"><span class="fx-amb-ic">${icon(ic)}</span><span class="fx-amb-tx"><b>${name}</b><small>${desc}</small></span></button>`).join('');
    return `
      <div class="fx-sec"><span>专注声景</span><em>Web Audio 实时合成</em></div>
      <div class="fx-amb-grid">${items}</div>
      <button class="fx-amb${flowAmbPlaying === '' && flowState.ambient === 'none' ? ' is-on' : ''}" type="button" data-flow-ambient="none" style="width:100%"><span class="fx-amb-ic">${icon('volume')}</span><span class="fx-amb-tx"><b>静音</b><small>关闭环境声，只保留完成提示音</small></span></button>
      <div class="fx-vol"><span>声景音量</span><input type="range" min="0" max="100" step="1" value="${Math.round(flowState.ambientVol * 100)}" data-flow-amb-vol aria-label="声景音量"><b data-flow-vol-val>${Math.round(flowState.ambientVol * 100)}%</b></div>
      <div class="fx-focus-toggle"><span>${icon('volume')} 完成提示音 · ${flowState.sound ? '已开启' : '已关闭'}</span><button type="button" data-flow-act="sound">${flowState.sound ? '关闭' : '开启'}</button></div>
      <p class="fx-panel-note">${flowAmbPlaying ? `正在播放「${FLOW_AMBIENT_NAMES[flowAmbPlaying]}」。` : (flowState.ambient !== 'none' ? `已选择「${FLOW_AMBIENT_NAMES[flowState.ambient]}」，点击卡片试听，开始计时后会自动播放。` : '选择一种环境声陪你专注；不加载任何外部音频，离线也能使用。')} 开始专注后会自动播放已选择的声景，关闭窗口时自动停止。</p>`;
  }
  /* —— DawnUI Snap Stack 适配：Flow 今日任务拖动排序（六点抓手、邻近项弹簧让位、松手落槽；支持 ↑↓ 键盘排序） —— */
  function initFlowTaskSort(root) {
    if (root.__flowSortBound) return;
    root.__flowSortBound = true;
    const getList = () => root.querySelector('.fx-tasklist');
    const getRows = (list) => Array.from(list.querySelectorAll('.fx-taskrow'));
    const taskMap = () => new Map((flowState.tasks || []).map((t) => [t.id, t]));
    const syncMoved = () => {
      try { syncFlowUI(); } catch (err) {}
      try { renderWidgetTodos(); } catch (err) {}
      try { syncDeskWidgets(); } catch (err) {}
      try { syncWidgetFocus(); } catch (err) {}
    };
    let drag = null;

    root.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (drag) return;
      const list = getList();
      if (!list) return;
      const grip = e.target instanceof Element ? e.target.closest('[data-flow-task-grip]') : null;
      if (!grip || !list.contains(grip)) return;
      const rows = getRows(list);
      const row = grip.closest('.fx-taskrow');
      if (!row || rows.length < 2) return;
      e.preventDefault();
      const listRect = list.getBoundingClientRect();
      const firstRect = rows[0].getBoundingClientRect();
      const rowH = row.getBoundingClientRect().height || firstRect.height;
      const gap = rows.length > 1 ? Math.max(2, rows[1].getBoundingClientRect().top - firstRect.bottom) : 6;
      const step = rowH + gap;
      const from = rows.indexOf(row);
      const scroller = list.closest('.fx-panel-body');
      const keepScroll = scroller ? scroller.scrollTop : 0;
      list.style.height = Math.round(rows.length * step - gap) + 'px';
      list.classList.remove('is-settling');
      list.classList.add('is-sorting');
      rows.forEach((r, i) => { r.style.transform = 'translate3d(0,' + (i * step).toFixed(1) + 'px,0)'; });
      void list.offsetWidth;
      if (scroller) scroller.scrollTop = keepScroll;
      row.classList.add('is-dragging');
      row.style.transform = 'translate3d(0,' + (from * step).toFixed(1) + 'px,0) scale(1.018)';
      drag = { pointerId: e.pointerId, grip, row, rows, list, from, to: from, step, startY: e.clientY, listTop: listRect.top };
      try { grip.setPointerCapture(e.pointerId); } catch (err) {}
    });

    const onMove = (e) => {
      if (!drag || drag.pointerId !== e.pointerId) return;
      const dy = e.clientY - drag.startY;
      const raw = drag.from * drag.step + dy;
      const y = clamp(raw, 0, (drag.rows.length - 1) * drag.step);
      const to = clamp(Math.round(raw / drag.step), 0, drag.rows.length - 1);
      drag.row.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(1.018)';
      if (to === drag.to) return;
      drag.to = to;
      drag.rows.forEach((r, i) => {
        if (r === drag.row) return;
        let idx = i;
        if (drag.from < to && i > drag.from && i <= to) idx = i - 1;
        else if (drag.from > to && i >= to && i < drag.from) idx = i + 1;
        r.style.transform = 'translate3d(0,' + (idx * drag.step).toFixed(1) + 'px,0)';
      });
    };

    const finish = (e, cancelled) => {
      if (!drag || (e && e.pointerId !== drag.pointerId)) return;
      const d = drag;
      drag = null;
      const list = d.list;
      const finalTo = cancelled ? d.from : d.to;
      const targetY = finalTo * d.step;
      d.row.classList.remove('is-dragging');
      d.row.style.transform = 'translate3d(0,' + targetY.toFixed(1) + 'px,0)';
      d.rows.forEach((r, i) => {
        if (r === d.row) return;
        let idx = i;
        if (d.from < finalTo && i > d.from && i <= finalTo) idx = i - 1;
        else if (d.from > finalTo && i >= finalTo && i < d.from) idx = i + 1;
        r.style.transform = 'translate3d(0,' + (idx * d.step).toFixed(1) + 'px,0)';
      });
      list.classList.add('is-settling');
      const changed = finalTo !== d.from;
      const baseOrder = d.rows.map((r) => r.dataset.flowTaskRow).filter(Boolean);
      const order = baseOrder.slice();
      if (changed) { const movedId = order.splice(d.from, 1)[0]; order.splice(finalTo, 0, movedId); }
      const token = { finalizing: true, timer: 0 };
      drag = token;
      const finalize = () => {
        if (!list.isConnected) return;
        if (changed) {
          const map = taskMap();
          const next = order.map((id) => map.get(id)).filter(Boolean);
          if (next.length === (flowState.tasks || []).length) {
            flowState.tasks = next;
            saveFlowState();
            order.forEach((id) => { const row = d.rows.find((r) => r.dataset.flowTaskRow === id); if (row) list.appendChild(row); });
            syncMoved();
            showToast('已调整任务顺序 · 第 ' + (finalTo + 1) + ' 项', 1500, 'layout');
          }
        }
        d.rows.forEach((r) => { r.style.transform = ''; });
        list.classList.remove('is-sorting', 'is-settling');
        list.style.height = '';
        try { d.grip.releasePointerCapture(d.pointerId); } catch (err) {}
        if (changed) {
          const nextGrip = list.querySelector('[data-flow-task-row="' + order[finalTo] + '"] [data-flow-task-grip]');
          if (nextGrip) { try { nextGrip.focus({ preventScroll: true }); } catch (err) {} }
        }
        if (drag === token) drag = null;
      };
      token.timer = setTimeout(finalize, 230);
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', (e) => finish(e, false));
    root.addEventListener('pointercancel', (e) => finish(e, true));

    root.addEventListener('keydown', (e) => {
      const list = getList();
      if (!list) return;
      const grip = e.target instanceof Element ? e.target.closest('[data-flow-task-grip]') : null;
      if (!grip || !list.contains(grip)) return;
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      e.stopPropagation();
      if (drag) return;
      const rows = getRows(list);
      const row = grip.closest('.fx-taskrow');
      const from = rows.indexOf(row);
      const to = clamp(from + (e.key === 'ArrowUp' ? -1 : 1), 0, rows.length - 1);
      if (from < 0 || rows.length < 2 || to === from) return;
      const order = rows.map((r) => r.dataset.flowTaskRow);
      const movedId = order.splice(from, 1)[0];
      order.splice(to, 0, movedId);
      const map = taskMap();
      const next = order.map((id) => map.get(id)).filter(Boolean);
      if (next.length !== (flowState.tasks || []).length) return;
      const before = new Map(rows.map((r) => [r, r.getBoundingClientRect().top]));
      flowState.tasks = next;
      saveFlowState();
      if (to > from) list.insertBefore(row, rows[to].nextSibling); else list.insertBefore(row, rows[to]);
      if (document.documentElement.dataset.motion !== 'off' && typeof row.animate === 'function') {
        rows.forEach((r) => {
          const dy = before.get(r) - r.getBoundingClientRect().top;
          if (Math.abs(dy) < 2) return;
          try { r.animate([{ transform: 'translateY(' + dy.toFixed(1) + 'px)' }, { transform: 'translateY(0)' }], { duration: 360, easing: 'cubic-bezier(.2,1.26,.3,1)' }); } catch (err) {}
        });
      }
      syncMoved();
      const nextGrip = list.querySelector('[data-flow-task-row="' + movedId + '"] [data-flow-task-grip]');
      if (nextGrip) { try { nextGrip.focus({ preventScroll: true }); } catch (err) {} }
      showToast((to < from ? '已上移' : '已下移') + ' · 第 ' + (to + 1) + ' 项', 1500, 'layout');
    });
  }
  function renderFlowSheet() {
    const root = flowRoot;
    const n = flowNodes;
    if (!root || !n || !n.sheet) return;
    const open = !!flowSheetOpen;
    n.sheet.hidden = !open;
    if (!open) { if (n.sheet.innerHTML) n.sheet.innerHTML = ''; return; }
    n.sheet.innerHTML = `<div class="fx-sheet-mask" data-flow-sheet-close aria-hidden="true"></div>
      <section class="fx-panel" role="dialog" aria-modal="true" aria-label="${flowSheetTab === 'ambient' ? '专注声景' : '专注数据'}" tabindex="-1">
        <header class="fx-panel-head">
          <div><small>FLOW · ${flowSheetTab === 'ambient' ? 'SOUNDSCAPE' : 'INSIGHTS'}</small><h2>${flowSheetTab === 'ambient' ? '给专注一点背景声' : '看见每一次专注'}</h2><p>${flowSheetTab === 'ambient' ? '雨声、雪声、白噪音、咖啡馆、海浪与深空，全部在本地实时合成。' : '记录每一轮专注，也记录慢慢变好的过程。'}</p></div>
          <button class="fx-panel-close" type="button" data-flow-sheet-close aria-label="关闭面板">${icon('close')}</button>
        </header>
        <div class="fx-ptabs" role="tablist" aria-label="Flow 面板">
          <button class="fx-ptab${flowSheetTab === 'stats' ? ' is-active' : ''}" type="button" role="tab" aria-selected="${flowSheetTab === 'stats'}" data-flow-ptab="stats">${icon('layout')}数据</button>
          <button class="fx-ptab${flowSheetTab === 'ambient' ? ' is-active' : ''}" type="button" role="tab" aria-selected="${flowSheetTab === 'ambient'}" data-flow-ptab="ambient">${icon('sparkles')}声景</button>
        </div>
        <div class="fx-panel-body">${flowSheetTab === 'ambient' ? flowAmbientHTML() : flowStatsHTML()}</div>
      </section>`;
    root.querySelectorAll('[data-flow-panel]').forEach((b) => {
      const on = b.dataset.flowPanel === (flowSheetOpen || '');
      b.classList.toggle('is-active', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    if (flowSheetTab === 'stats') initFlowTaskSort(root);
  }
  function openFlowSheet(tab) {
    flowSheetOpen = tab === 'ambient' ? 'ambient' : (flowSheetOpen && flowSheetTab === 'stats' ? 'ambient' : 'stats');
    if (tab === 'stats' || tab === 'ambient') flowSheetTab = tab;
    renderFlowSheet();
    if (flowNodes && flowNodes.sheet) {
      const panel = $('.fx-panel', flowNodes.sheet);
      if (panel) setTimeout(() => { try { panel.focus({ preventScroll: true }); } catch (e) {} }, 30);
    }
  }
  function closeFlowSheet() {
    flowSheetOpen = '';
    renderFlowSheet();
    if (flowNodes && flowNodes.root) {
      const btn = $('[data-flow-panel="stats"]', flowNodes.root);
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  function refreshFlowSheet() { if (flowSheetOpen) renderFlowSheet(); }

  function applyFlowFocusQuiet(enter, silent) {
    let changed = false;
    if (enter) {
      if (flowState.mode !== 'focus') return;
      if (flowState.autoDnd !== false && !prefs.dnd) { prefs.dnd = true; flowAutoDndArmed = true; changed = true; }
      if (flowState.autoMute !== false && !focusAudioMuted) { focusAudioMuted = true; flowAutoMuteArmed = true; changed = true; }
      if (changed) {
        applyPrefs();
        syncQuickUI();
        applySystemVolume();
        if (!silent) showToast('已进入专注护航 · 自动免打扰' + (flowAutoMuteArmed ? '并静音系统声' : ''), 2800, 'bell-off');
      }
    } else {
      if (flowAutoDndArmed) { if (prefs.dnd) prefs.dnd = false; flowAutoDndArmed = false; changed = true; }
      if (flowAutoMuteArmed) { focusAudioMuted = false; flowAutoMuteArmed = false; changed = true; }
      if (changed) {
        applyPrefs();
        syncQuickUI();
        applySystemVolume();
        if (!silent) showToast('专注暂停 · 已恢复免打扰与音量设置', 2200, 'bell');
      }
    }
  }
  function startFlowTimer() {
    if (flowState.running) return;
    const dur = FLOW_DURATIONS[flowState.mode];
    if (!(flowState.remainingMs > 0)) flowState.remainingMs = dur;
    flowState.remainingMs = Math.min(flowState.remainingMs, dur);
    flowState.running = true;
    flowState.endAt = Date.now() + flowState.remainingMs;
    primeFlowAudio();
    if (flowState.ambient && flowState.ambient !== 'none' && flowAmbPlaying !== flowState.ambient) startFlowAmbient(flowState.ambient);
    applyFlowFocusQuiet(true, false);
    ensureFlowTicker();
    saveFlowState();
    syncFlowUI();
  }
  function pauseFlowTimer() {
    if (!flowState.running) return;
    const left = Math.max(0, flowState.endAt - Date.now());
    flowState.running = false;
    flowState.endAt = 0;
    flowState.remainingMs = Math.min(left, FLOW_DURATIONS[flowState.mode]);
    stopFlowTicker();
    if (flowState.remainingMs <= 0) { flowComplete(); return; }
    applyFlowFocusQuiet(false, false);
    saveFlowState();
    syncFlowUI();
  }
  function resetFlowTimer() {
    stopFlowTicker();
    stopFlowAmbient(false);
    flowState.running = false;
    flowState.endAt = 0;
    flowState.remainingMs = FLOW_DURATIONS[flowState.mode];
    applyFlowFocusQuiet(false, false);
    saveFlowState();
    syncFlowUI();
  }
  function setFlowMode(mode) {
    if (!FLOW_DURATIONS[mode] || mode === flowState.mode) return;
    const wasRunning = flowState.running;
    stopFlowTicker();
    applyFlowFocusQuiet(false, true);
    flowState.mode = mode;
    flowState.running = false;
    flowState.endAt = 0;
    flowState.remainingMs = FLOW_DURATIONS[mode];
    saveFlowState();
    syncFlowUI();
    if (wasRunning) showToast(`已切换到${FLOW_MODE_NAMES[mode]} · 计时已重置`, 2400, 'clock');
  }
  function startShortBreak() {
    if (flowState.mode === 'short' && flowState.running) return;
    const wasFocusRunning = flowState.mode === 'focus' && flowState.running;
    stopFlowTicker();
    flowState.mode = 'short';
    flowState.running = false;
    flowState.endAt = 0;
    flowState.remainingMs = FLOW_DURATIONS.short;
    startFlowTimer();
    showToast(wasFocusRunning ? '已切换到休息 · 开始 5 分钟短休息' : '开始 5 分钟短休息 · 离开屏幕一下', 2400, 'sun');
  }
  function flowComplete() {
    const today = flowTodayKey();
    if (flowState.day !== today) { flowState.day = today; flowState.completed = 0; }
    flowState.running = false;
    flowState.endAt = 0;
    stopFlowTicker();
    applyFlowFocusQuiet(false, true);
    if (flowState.mode === 'focus') {
      flowState.completed = Math.min(99, flowState.completed + 1);
      if (!flowState.history || typeof flowState.history !== 'object') flowState.history = {};
      flowState.history[today] = Math.max(Number(flowState.history[today]) || 0, flowState.completed);
      if (!Array.isArray(flowState.log)) flowState.log = [];
      flowState.log.unshift({ id: 'fl-' + Date.now(), task: flowState.task || '自由专注', min: Math.round(FLOW_DURATIONS.focus / 60000), ts: Date.now(), rounds: 1 });
      flowState.log = flowState.log.slice(0, 30);
      const linkedTask = (flowState.tasks || []).find((t) => !t.done && t.text === flowState.task) || (flowState.tasks || []).find((t) => t.text === flowState.task);
      if (linkedTask) {
        linkedTask.rounds = Math.min(99, (Number(linkedTask.rounds) || 0) + 1);
        linkedTask.focusMin = Math.min(999, (Number(linkedTask.focusMin) || 0) + Math.round(FLOW_DURATIONS.focus / 60000));
      }
      const longBreak = flowState.completed % 4 === 0;
      const nextMode = longBreak ? 'long' : 'short';
      flowState.mode = nextMode;
      flowState.remainingMs = FLOW_DURATIONS[nextMode];
      let lumenLogged = false;
      try{ lumenLogged = lumenLogSession(Math.round(FLOW_DURATIONS.focus / 60000), flowState.task); }catch(e){ lumenLogged = false; }
      saveFlowState();
      syncFlowUI();
      refreshFlowSheet();
      try { renderWidgetTodos(); } catch (e) {}
      try { syncDeskWidgets(); } catch (e) {}
      playFlowChime();
      showToast((longBreak
        ? `第 ${flowState.completed} 轮专注完成 · 奖励 ${Math.round(FLOW_DURATIONS.long / 60000)} 分钟长休息`
        : `第 ${flowState.completed} 轮专注完成 · 休息 ${Math.round(FLOW_DURATIONS.short / 60000)} 分钟`) + (lumenLogged ? ' · 已记入 Lumen' : ''), 3800, 'check');
      pushNotification({ title: '完成一轮专注', body: `${flowState.task || '自由专注'} · 第 ${flowState.completed} 轮${lumenLogged ? ' · 已记入 Lumen' : ''}`, icon: 'check-circle', tone: 'ink', app: 'flow' });
    } else {
      flowState.mode = 'focus';
      flowState.remainingMs = FLOW_DURATIONS.focus;
      saveFlowState();
      syncFlowUI();
      refreshFlowSheet();
      playFlowChime();
      showToast('休息结束 · 准备好开始下一轮专注', 3200, 'sparkles');
      pushNotification({ title: '休息结束', body: '准备好开始下一轮 25 分钟专注了吗？Flow 已为你重置计时。', icon: 'sparkles', tone: 'paper', app: 'flow' });
    }
  }
  function toggleFlowSound() {
    flowState.sound = !flowState.sound;
    saveFlowState();
    syncFlowUI();
    if (flowState.sound) { primeFlowAudio(); playFlowChime(); }
    showToast(flowState.sound ? '完成提示音已开启' : '完成提示音已关闭', 1800, flowState.sound ? 'volume' : 'minus');
  }
  function handleFlowAction(act) {
    if (act === 'start') startFlowTimer();
    else if (act === 'pause') pauseFlowTimer();
    else if (act === 'reset') resetFlowTimer();
    else if (act === 'break') startShortBreak();
    else if (act === 'sound') toggleFlowSound();
    else if (act === 'edit-task') startFlowTaskEdit();
  }
  function syncFlowIndicators() {
    const tb = $('.tb-app[data-app="flow"]');
    if (!tb) return;
    const running = !!flowState.running;
    tb.classList.toggle('is-timer-running', running);
    const leftText = formatFlowTime(flowState.remainingMs);
    const tip = running ? `番茄专注 · ${flowState.mode === 'focus' ? '专注中' : '休息中'} ${leftText}` : '番茄专注';
    if (tb.dataset.tip !== tip) tb.dataset.tip = tip;
    const aria = running ? `${flowState.mode === 'focus' ? '专注中' : '休息中'}，剩余 ${leftText}，番茄专注` : '番茄专注';
    if (tb.getAttribute('aria-label') !== aria) tb.setAttribute('aria-label', aria);
    let badge = tb.querySelector('.tb-flow-time');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'tb-flow-time';
      badge.setAttribute('aria-hidden', 'true');
      tb.appendChild(badge);
    }
    const text = running ? formatFlowTime(flowState.remainingMs) : '';
    if (badge.textContent !== text) badge.textContent = text;
    badge.hidden = !running;
  }
  function cacheFlowNodes(root) {
    return {
      root,
      ring: $('.fx-ring', root),
      prog: $('[data-flow-prog]', root),
      time: $('[data-flow-time]', root),
      state: $('[data-flow-state]', root),
      task: $('[data-flow-task]', root),
      taskBtn: $('[data-flow-act="edit-task"]', root),
      taskInput: $('[data-flow-task-input]', root),
      taskPick: $('[data-flow-task-pick]', root),
      start: $('[data-flow-act="start"]', root),
      pause: $('[data-flow-act="pause"]', root),
      reset: $('[data-flow-act="reset"]', root),
      startLabel: $('[data-flow-act="start"] span', root),
      modeBtns: $$('[data-flow-mode]', root),
      count: $('[data-flow-count]', root),
      goal: $('[data-flow-goal]', root),
      bar: $('[data-flow-bar]', root),
      breakTime: $('[data-flow-break-time]', root),
      sound: $('[data-flow-act="sound"]', root),
      foot: $('[data-flow-foot]', root),
      footRight: $('[data-flow-foot-right]', root),
      sheet: $('[data-flow-sheet]', root)
    };
  }
  function syncFlowUI() {
    try { syncWidgetFocus(); } catch (err) {}
    syncFlowIndicators();
    const root = flowRoot;
    const n = flowNodes;
    if (!root || !root.isConnected || !n) return;
    const mode = flowState.mode;
    const dur = FLOW_DURATIONS[mode];
    const status = flowStatus();
    const left = Math.max(0, Math.min(flowState.remainingMs, dur));
    const ratio = dur ? left / dur : 0;
    const timeText = formatFlowTime(left);
    const stateText = flowStatusText(mode, status);
    if (root.dataset.mode !== mode) root.dataset.mode = mode;
    if (root.dataset.status !== status) root.dataset.status = status;
    if (n.time.textContent !== timeText) n.time.textContent = timeText;
    if (n.state.textContent !== stateText) n.state.textContent = stateText;
    if (n.ring) {
      const label = `剩余时间 ${timeText} · ${stateText}`;
      if (n.ring.getAttribute('aria-label') !== label) n.ring.setAttribute('aria-label', label);
    }
    n.prog.style.strokeDasharray = FLOW_RING_C.toFixed(2);
    n.prog.style.strokeDashoffset = (FLOW_RING_C * (1 - ratio)).toFixed(2);
    n.start.disabled = status === 'running';
    n.pause.disabled = status !== 'running';
    n.reset.disabled = status === 'idle';
    const startText = status === 'paused' ? '继续' : '开始';
    if (n.startLabel.textContent !== startText) n.startLabel.textContent = startText;
    n.start.classList.toggle('is-primary', status !== 'running');
    n.pause.classList.toggle('is-primary', status === 'running');
    n.start.setAttribute('aria-label', status === 'paused' ? '继续计时' : '开始计时');
    n.modeBtns.forEach((btn) => {
      const on = btn.dataset.flowMode === mode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (n.task) { const tt = flowState.task || '自由专注'; if (n.task.textContent !== tt) n.task.textContent = tt; }
    if (n.taskPick) {
      const tasksNow = flowState.tasks || [];
      const sig = flowState.task + '|' + tasksNow.map((t) => t.id + ':' + (t.done ? '1' : '0') + ':' + t.text).join(',');
      if (n.taskPick._sig !== sig) {
        n.taskPick._sig = sig;
        n.taskPick.innerHTML = flowTaskOptionsHTML();
        const matched = tasksNow.find((t) => t.text === flowState.task);
        n.taskPick.value = matched ? matched.id : '';
      }
    }
    const countText = pad2(Math.min(99, flowState.completed));
    if (n.count.textContent !== countText) n.count.textContent = countText;
    const goalText = pad2(flowState.goal);
    if (n.goal.textContent !== goalText) n.goal.textContent = goalText;
    n.bar.style.width = (flowState.goal > 0 ? Math.max(0, Math.min(100, (flowState.completed / flowState.goal) * 100)) : 0) + '%';
    const breakText = formatFlowTime(FLOW_DURATIONS.short);
    if (n.breakTime.textContent !== breakText) n.breakTime.textContent = breakText;
    if (n.sound) {
      const pressed = flowState.sound ? 'true' : 'false';
      if (n.sound.getAttribute('aria-pressed') !== pressed) n.sound.setAttribute('aria-pressed', pressed);
      n.sound.title = flowState.sound ? '完成时播放提示音（已开启）' : '完成提示音已关闭';
    }
    n.foot.textContent = mode === 'focus'
      ? `第 ${Math.min(999, flowState.completed + 1)} 轮 · ${stateText}`
      : `${mode === 'long' ? '长休息' : '短休息'} · 今日已完成 ${flowState.completed} 轮`;
    if (n.footRight) {
      const footText = `${flowState.goal} 轮目标 · 每 4 轮长休息 15 分钟`;
      if (n.footRight.textContent !== footText) n.footRight.textContent = footText;
    }
    $$('[data-flow-panel]', root).forEach((b) => {
      const on = b.dataset.flowPanel === (flowSheetOpen || '');
      b.classList.toggle('is-active', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    const win = root.closest('.window');
    if (win) {
      const sub = $('.win-sub', win);
      if (sub) {
        const subText = status === 'running'
          ? `${mode === 'focus' ? '专注中' : '休息中'} · ${timeText}`
          : status === 'paused' ? `已暂停 · ${timeText}` : (APPS.flow ? APPS.flow.sub : '');
        if (sub.textContent !== subText) sub.textContent = subText;
      }
    }
  }
  function startFlowTaskEdit() {
    const n = flowNodes;
    if (!n || !n.taskBtn || !n.taskInput) return;
    n.taskBtn.hidden = true;
    n.taskInput.hidden = false;
    n.taskInput.value = flowState.task;
    requestAnimationFrame(() => {
      if (!n.taskInput.isConnected || n.taskInput.hidden) return;
      n.taskInput.focus({ preventScroll: true });
      n.taskInput.select();
    });
  }
  function commitFlowTaskEdit(commit) {
    const n = flowNodes;
    if (!n || !n.taskBtn || !n.taskInput || n.taskInput.hidden) return;
    if (commit) {
      const next = String(n.taskInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 28) || '专注一下';
      if (next !== flowState.task) { flowState.task = next; saveFlowState(); }
    }
    n.taskInput.hidden = true;
    n.taskBtn.hidden = false;
    syncFlowUI();
  }
  function flowTaskOptionsHTML() {
    const tasks = flowState.tasks || [];
    const matched = tasks.find((t) => t.text === flowState.task);
    let html = matched ? '<option value="">自由专注</option>' : `<option value="" selected>自定义：${esc(flowState.task)}</option>`;
    html += tasks.map((t) => `<option value="${esc(t.id)}"${matched && matched.id === t.id ? ' selected' : ''}>${t.done ? '✓ ' : '○ '}${esc(t.text)}</option>`).join('');
    return html;
  }
  function renderFlow() {
    const mode = flowState.mode;
    const status = flowStatus();
    const time = formatFlowTime(flowState.remainingMs);
    const stateText = flowStatusText(mode, status);
    const offset = FLOW_RING_C * (1 - Math.max(0, Math.min(1, flowState.remainingMs / FLOW_DURATIONS[mode])));
    const barPct = Math.max(0, Math.min(100, (flowState.completed / flowState.goal) * 100));
    return `
      <div class="fx-app" data-mode="${mode}" data-status="${status}">
        <header class="fx-head">
          <div class="fx-brand">
            <span class="fx-mark">${icon('pomodoro')}</span>
            <div class="fx-word"><b>Flow</b><small>番茄专注 · Focus Timer</small></div>
          </div>
          <div class="fx-head-right">
            <div class="fx-modes" role="tablist" aria-label="计时模式">
              <button class="fx-mode${mode === 'focus' ? ' is-active' : ''}" type="button" role="tab" aria-selected="${mode === 'focus'}" data-flow-mode="focus">专注<em>25′</em></button>
              <button class="fx-mode${mode === 'short' ? ' is-active' : ''}" type="button" role="tab" aria-selected="${mode === 'short'}" data-flow-mode="short">短休<em>5′</em></button>
              <button class="fx-mode${mode === 'long' ? ' is-active' : ''}" type="button" role="tab" aria-selected="${mode === 'long'}" data-flow-mode="long">长休<em>15′</em></button>
            </div>
            <button class="fx-tool" type="button" data-flow-panel="stats" aria-expanded="false" title="专注数据与今日任务" aria-label="打开专注数据面板">${icon('layout')}<span>数据</span></button>
            <button class="fx-tool" type="button" data-flow-panel="ambient" aria-expanded="false" title="专注声景" aria-label="打开专注声景面板">${icon('sparkles')}<span>声景</span></button>
            <button class="fx-sound" type="button" data-flow-act="sound" aria-pressed="${flowState.sound ? 'true' : 'false'}" aria-label="完成提示音" title="完成时播放提示音">${icon('volume')}</button>
          </div>
        </header>
        <div class="fx-stage">
          <div class="fx-ring" role="timer" aria-label="剩余时间 ${time}">
            <svg viewBox="0 0 300 300" aria-hidden="true">
              <circle class="fx-ring-track" cx="150" cy="150" r="132"></circle>
              <circle class="fx-ring-prog" data-flow-prog cx="150" cy="150" r="132" style="stroke-dasharray:${FLOW_RING_C.toFixed(2)};stroke-dashoffset:${offset.toFixed(2)}"></circle>
            </svg>
            <div class="fx-disc">
              <b class="fx-time" data-flow-time>${time}</b>
              <small class="fx-state"><i></i><span data-flow-state>${stateText}</span></small>
            </div>
          </div>
          <aside class="fx-side" aria-label="专注信息">
            <div class="fx-pill fx-task">
              <small>当前任务</small>
              <button class="fx-task-edit" type="button" data-flow-act="edit-task" title="点击修改当前任务"><b data-flow-task>${esc(flowState.task || '自由专注')}</b>${icon('edit')}</button>
              <input class="fx-task-input" data-flow-task-input type="text" maxlength="28" placeholder="这一轮想完成什么？" autocomplete="off" spellcheck="false" aria-label="当前任务" value="${esc(flowState.task)}" hidden>
              <select class="fx-task-pick" data-flow-task-pick aria-label="关联今日待办">${flowTaskOptionsHTML()}</select>
            </div>
            <div class="fx-pill fx-today">
              <small>今日完成</small>
              <b><em data-flow-count>${pad2(flowState.completed)}</em><i>/</i><span data-flow-goal>${pad2(flowState.goal)}</span></b>
              <div class="fx-today-bar" aria-hidden="true"><i data-flow-bar style="width:${barPct}%"></i></div>
            </div>
            <button class="fx-pill fx-break is-click" type="button" data-flow-act="break" title="开始 5 分钟短休息">
              <small>休息一下</small>
              <b><span data-flow-break-time>${formatFlowTime(FLOW_DURATIONS.short)}</span>${icon('arrow-up-right')}</b>
            </button>
          </aside>
        </div>
        <div class="fx-tags" role="group" aria-label="计时控制">
          <button class="fx-tag${status !== 'running' ? ' is-primary' : ''}" type="button" data-flow-act="start" ${status === 'running' ? 'disabled' : ''}><i></i><span>${status === 'paused' ? '继续' : '开始'}</span></button>
          <button class="fx-tag${status === 'running' ? ' is-primary' : ''}" type="button" data-flow-act="pause" ${status === 'running' ? '' : 'disabled'}><i></i><span>暂停</span></button>
          <button class="fx-tag" type="button" data-flow-act="reset" ${status === 'idle' ? 'disabled' : ''}><i></i><span>重置</span></button>
        </div>
        <footer class="fx-foot">
          <span><i></i><span data-flow-foot>${mode === 'focus' ? `第 ${Math.min(999, flowState.completed + 1)} 轮 · ${stateText}` : `${mode === 'long' ? '长休息' : '短休息'} · 今日已完成 ${flowState.completed} 轮`}</span></span>
          <span class="fx-foot-right" data-flow-foot-right>${flowState.goal} 轮目标 · 每 4 轮长休息 15 分钟</span>
        </footer>
        <div class="fx-sheet" data-flow-sheet hidden></div>
      </div>`;
  }
  function mountFlow(el, win) {
    const root = $('.fx-app', el);
    if (!root) return;
    flowEnsureToday();
    flowRoot = root;
    flowNodes = cacheFlowNodes(root);
    root.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target.closest('[data-flow-act],[data-flow-mode]') : null;
      if (!target || !root.contains(target)) return;
      flowEnsureToday();
      if (target.dataset.flowMode) setFlowMode(target.dataset.flowMode);
      else handleFlowAction(target.dataset.flowAct);
    });
    const input = flowNodes.taskInput;
    if (input) {
      input.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') {
          e.preventDefault();
          commitFlowTaskEdit(true);
          if (flowNodes && flowNodes.taskBtn) flowNodes.taskBtn.focus({ preventScroll: true });
        } else if (e.key === 'Escape') {
          e.preventDefault();
          commitFlowTaskEdit(false);
          if (flowNodes && flowNodes.taskBtn) flowNodes.taskBtn.focus({ preventScroll: true });
        }
      });
      input.addEventListener('blur', () => commitFlowTaskEdit(true));
    }
    root.addEventListener('change', (e) => {
      const pick = e.target instanceof Element ? e.target.closest('[data-flow-task-pick]') : null;
      if (!pick) return;
      const t = (flowState.tasks || []).find((x) => x.id === pick.value);
      flowState.task = t ? t.text : '自由专注';
      saveFlowState();
      syncFlowUI();
      refreshFlowSheet();
      try { syncDeskWidgets(); } catch (err) {}
      showToast(t ? '已关联待办 · ' + t.text : '已切换为自由专注', 1800, 'check');
    });
    root.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (target.closest('[data-flow-sheet-close]')) { closeFlowSheet(); return; }
      const pbtn = target.closest('[data-flow-panel]');
      if (pbtn) {
        const p = pbtn.dataset.flowPanel;
        if (flowSheetOpen === p) closeFlowSheet(); else openFlowSheet(p);
        return;
      }
      const ptab = target.closest('[data-flow-ptab]');
      if (ptab) { flowSheetTab = ptab.dataset.flowPtab === 'ambient' ? 'ambient' : 'stats'; renderFlowSheet(); return; }
      const gstep = target.closest('[data-flow-goal-step]');
      if (gstep) {
        flowState.goal = clamp((Number(flowState.goal) || 6) + Number(gstep.dataset.flowGoalStep || 0), 3, 12);
        saveFlowState(); syncFlowUI(); renderFlowSheet();
        return;
      }
      const ttog = target.closest('[data-flow-task-toggle]');
      if (ttog) {
        const t = (flowState.tasks || []).find((x) => x.id === ttog.dataset.flowTaskToggle);
        if (t) { t.done = !t.done; saveFlowState(); afterFlowTasksChanged(); }
        return;
      }
      const tpick = target.closest('[data-flow-task-select]');
      if (tpick) {
        const t = (flowState.tasks || []).find((x) => x.id === tpick.dataset.flowTaskSelect);
        if (t) { flowState.task = t.text; saveFlowState(); afterFlowTasksChanged(); showToast('已切换当前任务 · ' + t.text, 1800, 'check'); }
        return;
      }
      const tdel = target.closest('[data-flow-task-del]');
      if (tdel) {
        flowState.tasks = (flowState.tasks || []).filter((x) => x.id !== tdel.dataset.flowTaskDel);
        saveFlowState(); afterFlowTasksChanged();
        return;
      }
      const amb = target.closest('[data-flow-ambient]');
      if (amb) { setFlowAmbient(amb.dataset.flowAmbient); return; }
      const auto = target.closest('[data-flow-auto]');
      if (auto) {
        const which = auto.dataset.flowAuto;
        if (which === 'dnd') flowState.autoDnd = flowState.autoDnd === false;
        else if (which === 'mute') flowState.autoMute = flowState.autoMute === false;
        saveFlowState(); renderFlowSheet();
        showToast(which === 'dnd' ? (flowState.autoDnd ? '已开启自动免打扰 · 开始专注时生效' : '已关闭自动免打扰') : (flowState.autoMute ? '已开启自动静音 · 开始专注时生效' : '已关闭自动静音'), 2200, which === 'dnd' ? 'bell' : 'volume');
        return;
      }
    });
    root.addEventListener('submit', (e) => {
      const form = e.target instanceof Element ? e.target.closest('[data-flow-task-form]') : null;
      if (!form) return;
      e.preventDefault();
      const inp = $('[data-flow-task-new]', form);
      const text = inp ? String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 34) : '';
      if (!text) { if (inp) inp.focus(); return; }
      if (!Array.isArray(flowState.tasks)) flowState.tasks = [];
      if (flowState.tasks.length >= 8) { showToast('今日任务最多 8 项，先专心完成眼前的吧', 2200, 'info'); return; }
      flowState.tasks.push({ id: 'ft-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5), text, done: false, rounds: 0, focusMin: 0 });
      saveFlowState(); afterFlowTasksChanged();
      const next = $('[data-flow-task-new]', root); if (next) next.focus();
    });
    root.addEventListener('input', (e) => {
      const r = e.target instanceof Element ? e.target.closest('[data-flow-amb-vol]') : null;
      if (r) setFlowAmbientVolume(Number(r.value) / 100);
    });
    const onDocKey = (e) => {
      if (e.key === 'Escape' && flowSheetOpen && flowRoot === root) { e.preventDefault(); e.stopPropagation(); closeFlowSheet(); }
    };
    document.addEventListener('keydown', onDocKey, true);
    if (flowState.running) ensureFlowTicker();
    syncFlowUI();
    win._cleanup = () => {
      document.removeEventListener('keydown', onDocKey, true);
      stopFlowAmbient(true);
      if (flowSheetOpen) { flowSheetOpen = ''; }
      if (flowRoot === root) { flowRoot = null; flowNodes = null; }
    };
  }
  function initFlow() {
    if (flowState.running) {
      if (flowState.mode === 'focus') applyFlowFocusQuiet(true, true);
      ensureFlowTicker();
    }
    syncFlowIndicators();
    window.addEventListener('pagehide', () => {
      if (flowState.running) flowState.remainingMs = Math.max(0, flowState.endAt - Date.now());
      saveFlowState();
    });
  }

