  /* =========================================================
     Flyouts, Start menu, taskbar
     ========================================================= */
  const FLYOUT_MAP = { start: '#startMenu', widgets: '#widgetsPanel', quick: '#quickSettings', notif: '#notifCenter' };

  function syncFlyoutTriggers() {
    const startBtn = $('#startBtn'), quickBtn = $('#quickBtn'), clockBtn = $('#clockBtn');
    if (startBtn) { startBtn.classList.toggle('is-open', state.flyout === 'start'); startBtn.setAttribute('aria-expanded', String(state.flyout === 'start')); }
    if (quickBtn) { quickBtn.classList.toggle('is-open', state.flyout === 'quick'); quickBtn.setAttribute('aria-expanded', String(state.flyout === 'quick')); }
    if (clockBtn) { clockBtn.classList.toggle('is-open', state.flyout === 'notif'); clockBtn.setAttribute('aria-expanded', String(state.flyout === 'notif')); }
    $$('[data-flyout]').forEach((btn) => {
      const on = state.flyout === btn.dataset.flyout;
      btn.classList.toggle('is-open', on);
      btn.setAttribute('aria-expanded', String(on));
    });
  }

  function closePowerMenu() {
    const wrap = $('#powerWrap'), btn = $('#powerBtn');
    if (wrap) wrap.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function closeFlyouts() {
    Object.keys(FLYOUT_MAP).forEach((key) => {
      const el = $(FLYOUT_MAP[key]);
      if (el) { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); }
    });
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.closest('.flyout')) active.blur();
    state.flyout = null;
    closePowerMenu();
    syncFlyoutTriggers();
  }

  function openFlyout(name, opts) {
    opts = opts || {};
    if (isGuestMode() && name !== 'start') { showToast('访客展示模式已隐藏个人面板', 2200, 'eye'); return; }
    closeShortcutGuide();
    closeTaskbarMenu();
    const target = $(FLYOUT_MAP[name]);
    if (!target) return;
    if (state.taskView) closeTaskView();
    closeContextMenu();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    Object.keys(FLYOUT_MAP).forEach((key) => {
      if (key === name) return;
      const el = $(FLYOUT_MAP[key]);
      if (el) { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); }
    });
    closePowerMenu();
    target.classList.add('is-open');
    target.setAttribute('aria-hidden', 'false');
    target.scrollTop = 0;
    state.flyout = name;
    syncFlyoutTriggers();
    if (name === 'start') {
      resetStartSearch();
      if (opts.focus && !isMobile()) {
        setTimeout(() => { const input = $('#startSearch'); if (input && state.flyout === 'start') input.focus({ preventScroll: true }); }, 70);
      }
    }
    if (name === 'notif') {
      renderNotifyCalendar();
      renderNotifications({ entrance: true });
      markNotificationsRead();
    }
    if (name === 'widgets') {
      try { syncWidgetWeather(); } catch (err) {}
      try { syncWidgetFocus(); } catch (err) {}
    }
  }

  function toggleFlyout(name, opts) {
    if (state.flyout === name) closeFlyouts(); else openFlyout(name, opts);
  }

  /* ---------- Start menu content ---------- */
  function highlightText(text, query) {
    const q = (query || '').toLowerCase();
    if (!q) return esc(text);
    const lower = text.toLowerCase();
    let out = '', cursor = 0, idx;
    while ((idx = lower.indexOf(q, cursor)) !== -1) {
      out += esc(text.slice(cursor, idx)) + '<mark>' + esc(text.slice(idx, idx + q.length)) + '</mark>';
      cursor = idx + q.length;
    }
    return out + esc(text.slice(cursor));
  }

  function startAppHTML(item, index, query) {
    const attrs = item.project ? `data-open-project="${item.project}"` : `data-open="${item.app}"`;
    const label = query ? highlightText(item.name, query) : esc(item.name);
    return `<button class="start-app" type="button" ${attrs} data-tone="${item.tone}" style="--i:${Math.min(index, 11)}" aria-label="打开 ${esc(item.name)}">
      <span class="tile">${icon(item.icon)}</span><span>${label}</span>
    </button>`;
  }

  /* ---------- Command Center helpers ---------- */
  const RECENT_KEY = 'zjs-win11-recent';
  const MAX_RECENT = 6;
  function loadRecent() {
    try {
      const arr = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter((k) => typeof k === 'string' && (k.startsWith('app:') || k.startsWith('project:'))).slice(0, MAX_RECENT);
    } catch (err) { return []; }
  }
  let recentStore = loadRecent();
  function rememberRecent(key) {
    if (!key) return;
    recentStore = [key].concat(recentStore.filter((k) => k !== key)).slice(0, MAX_RECENT);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recentStore)); } catch (err) {}
  }
  const COMMANDS = [
    { id: 'new-folder', name: '新建桌面文件夹', sub: '在桌面创建一个新文件夹，并直接重命名', icon: 'folder-plus', tone: 'ink', keywords: 'new folder 新建 创建 文件夹 桌面 新建文件夹 创建文件夹 新文件夹' },
    { id: 'new-text', name: '新建空白文档', sub: '创建一份 .txt 文本文档，并在记事本里直接编辑', icon: 'file', tone: 'paper', keywords: 'new text document notepad 新建 空白 文档 文本文档 记事本 txt 文本 新建文档 空白文档' },
    { id: 'toggle-theme', name: '切换深色 / 浅色模式', sub: '在晨雾白与午夜墨色之间切换', icon: 'moon', tone: 'ink', keywords: 'theme theme dark light 主题 深色 浅色 夜间 白天 模式 切换 晨雾 午夜' },
    { id: 'cycle-wallpaper', name: '切换壁纸', sub: '在四种黑白灰壁纸之间循环切换', icon: 'palette', tone: 'paper', keywords: 'wallpaper 壁纸 背景 切换 桌面' },
    { id: 'focus-25', name: '开始 25 分钟专注', sub: '打开 Flow 番茄专注并立即开始计时', icon: 'pomodoro', tone: 'ink', keywords: 'focus pomodoro 专注 番茄 番茄钟 计时 25 开始 flow' },
    { id: 'open-quick', name: '打开快速设置', sub: '亮度、音量、WLAN、蓝牙与专注模式', icon: 'settings', tone: 'paper', keywords: 'quick settings 快速设置 亮度 音量 wifi 蓝牙 设置' },
    { id: 'open-notif', name: '打开通知中心', sub: '查看日历、活动记录与免打扰开关', icon: 'message', tone: 'paper', keywords: 'notif notification 通知 日历 免打扰 消息' },
    { id: 'open-widgets', name: '打开小组件', sub: '天气、今日清单、此刻专注与今日一句', icon: 'layout', tone: 'paper', keywords: 'widgets 小组件 卡片 待办 清单 天气 专注 今日一句' },
    { id: 'new-note', name: '新建便签笔记', sub: '在记事本里立刻新建一条空白笔记', icon: 'notepad', tone: 'paper', keywords: 'new note notepad 新建 便签 笔记 记事本 速记 灵感' },
    { id: 'open-weather', name: '打开 Morrow 天气', sub: '查看当前城市实时天气、逐小时与未来几天预报', icon: 'morrow', tone: 'ink', keywords: 'weather 天气 morrow 实时 气温 预报 打开天气 轻天气' },
    { id: 'backup-export', name: '导出全站数据备份', sub: '把设置、应用数据与桌面文件打包成 JSON 备份', icon: 'download', tone: 'paper', keywords: 'backup export 备份 导出 数据 全站 恢复 迁移' },
    { id: 'backup-import', name: '导入并恢复全站备份', sub: '选择之前导出的 JSON 备份，校验确认后覆盖并重载', icon: 'refresh', tone: 'paper', keywords: 'backup import restore 备份 导入 恢复 数据 全站' },
    { id: 'toggle-guest', name: '进入 / 退出访客展示模式', sub: '只展示关于我、作品集、能力图谱与联系我；退出需账号登录', icon: 'eye', tone: 'ink', keywords: 'guest demo 访客 展示 模式 演示 隐藏 个人 应用 公开' },
    { id: 'copy-guest-link', name: '复制访客展示链接', sub: '生成带 guest 参数的链接，打开即进入纯展示模式', icon: 'copy', tone: 'paper', keywords: 'guest link 访客 链接 复制 分享 展示 公开' },
    { id: 'dnd', name: '切换免打扰', sub: '静默系统提示，但仍会记录到通知中心', icon: 'bell-off', tone: 'paper', keywords: 'dnd 免打扰 静音 打扰 通知 勿扰' },
    { id: 'shortcuts', name: '快捷键与手势指南', sub: '查看桌面、窗口、任务栏的完整操作方式', icon: 'monitor', tone: 'ink', keywords: 'shortcut shortcuts 快捷键 手势 帮助 指南 说明 操作 快捷键指南 手势指南' },
    { id: 'close-windows', name: '关闭全部窗口', sub: '收起工作区，回到干净的桌面', icon: 'close', tone: 'paper', keywords: 'close 关闭 全部 窗口 清空 整理 桌面 关闭全部窗口 关闭窗口' },
    { id: 'arrange-icons', name: '整理桌面图标', sub: '自动对齐并整理桌面上的图标', icon: 'grid', tone: 'paper', keywords: 'arrange 整理 图标 对齐 排列 桌面' },
    { id: 'icons-lg', name: '大图标', sub: '把桌面图标切换为大图标 · Ctrl+Shift+2', icon: 'icon-size-lg', tone: 'paper', keywords: '大图标 桌面 图标 大小 view large icon ctrl shift 2' },
    { id: 'icons-md', name: '中等图标', sub: '把桌面图标切换为中等图标 · Ctrl+Shift+3', icon: 'icon-size-md', tone: 'paper', keywords: '中等图标 桌面 图标 大小 view medium icon ctrl shift 3' },
    { id: 'icons-sm', name: '小图标', sub: '把桌面图标切换为小图标 · Ctrl+Shift+4', icon: 'icon-size-sm', tone: 'paper', keywords: '小图标 桌面 图标 大小 view small icon ctrl shift 4' },
    { id: 'toggle-auto-arrange', name: '开启 / 关闭自动排列图标', sub: '让桌面图标自动按网格排满，无需手动拖动', icon: 'auto-arrange', tone: 'paper', keywords: '自动排列 图标 桌面 排列 arrange auto 网格' },
    { id: 'toggle-align-grid', name: '开启 / 关闭网格对齐', sub: '拖动图标后是否吸附到最近的网格', icon: 'grid', tone: 'paper', keywords: '网格 对齐 图标 桌面 align grid 吸附' },
    { id: 'toggle-desktop-icons', name: '显示 / 隐藏桌面图标', sub: '隐藏后进入专注模式，桌面只留下壁纸', icon: 'eye', tone: 'ink', keywords: '显示 隐藏 桌面图标 专注 图标 view show icons' },
    { id: 'refresh-desktop', name: '刷新桌面', sub: '重新排列桌面内容', icon: 'refresh', tone: 'paper', keywords: 'refresh 刷新 重新加载 桌面' },
    { id: 'lock', name: '锁定桌面', sub: '暂时离开，回来再继续', icon: 'lock', tone: 'ink', keywords: 'lock 锁屏 锁定 离开 锁' }
  ];
  function startItemKey(item) { return item.project ? 'project:' + item.project : 'app:' + item.app; }
  function startItemSub(item) {
    if (item.project) {
      const p = PROJECTS.find((x) => x.id === item.project);
      return p ? `${p.category} · ${p.year}` : '概念作品';
    }
    const def = APPS[item.app];
    return def && def.sub ? def.sub : '应用';
  }
  function startItemKind(item) {
    if (item.app === 'recycle') return '系统';
    if (item.project || ['lumen', 'morrow', 'orbit', 'flow', 'pulse'].includes(item.app)) return '作品';
    return '应用';
  }
  function isSubsequence(needle, hay) {
    if (!needle) return true;
    let i = 0;
    for (const ch of hay) {
      if (ch === needle[i]) i++;
      if (i === needle.length) return true;
    }
    return false;
  }
  function rankStartItems(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    const scored = [];
    START_SEARCH_ITEMS.forEach((item, idx) => {
      if (isGuestMode() && !guestStartItemAllowed(item)) return;
      const name = String(item.name || '').toLowerCase();
      const hay = (item.name + ' ' + (item.keywords || '') + ' ' + startItemSub(item)).toLowerCase();
      let fuzzy = false;
      for (const t of terms) {
        if (hay.includes(t)) continue;
        if (t.length >= 2 && isSubsequence(t, name)) { fuzzy = true; continue; }
        return;
      }
      let score = 25;
      if (name === q) score += 140;
      else if (name.startsWith(q)) score += 95;
      else if (name.includes(q)) score += 70;
      else if (fuzzy) score += 30;
      if (fuzzy) score -= 15;
      if (terms.length > 1 && terms.every((t) => name.includes(t))) score += 25;
      score += Math.max(0, 20 - idx * 0.6);
      const ri = recentStore.indexOf(startItemKey(item));
      if (ri >= 0) score += 30 - ri * 4;
      scored.push({ item, score, idx });
    });
    scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
    return scored.map((x) => ({ item: x.item, score: x.score }));
  }
  function searchStartItems(query) { return rankStartItems(query).map((hit) => hit.item); }
  function rankStartCommands(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    const scored = [];
    COMMANDS.forEach((cmd, idx) => {
      if (isGuestMode() && GUEST_SAFE_COMMANDS.indexOf(cmd.id) === -1) return;
      const dynamicName = cmd.id === 'dnd' ? (prefs.dnd ? '关闭免打扰' : '开启免打扰') + ' dnd' : cmd.name;
      const name = dynamicName.toLowerCase();
      const hay = (dynamicName + ' ' + (cmd.keywords || '') + ' ' + (cmd.sub || '')).toLowerCase();
      let fuzzy = false;
      for (const t of terms) {
        if (hay.includes(t)) continue;
        if (t.length >= 2 && isSubsequence(t, name)) { fuzzy = true; continue; }
        return;
      }
      let score = 22;
      if (name === q) score += 120;
      else if (name.startsWith(q)) score += 85;
      else if (name.includes(q)) score += 60;
      else if (fuzzy) score += 25;
      if (fuzzy) score -= 12;
      if (terms.length > 1 && terms.every((t) => name.includes(t))) score += 20;
      score += Math.max(0, 14 - idx * 0.5);
      scored.push({ cmd, score, idx });
    });
    scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
    return scored.map((x) => ({ cmd: x.cmd, score: x.score }));
  }
  function searchCommands(query) { return rankStartCommands(query).map((hit) => hit.cmd); }
  /* Safe local arithmetic parser: digits + - * / ( ) . only — never eval(). */
  function normalizeExpression(raw) {
    return String(raw || '').trim()
      .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 65248))
      .replace(/[×✕xX]/g, '*').replace(/[÷／]/g, '/')
      .replace(/[（]/g, '(').replace(/[）]/g, ')')
      .replace(/[＋]/g, '+').replace(/[－—–−]/g, '-')
      .replace(/[．]/g, '.').replace(/[,\s，]+/g, '');
  }
  function safeEvalArithmetic(s) {
    let i = 0;
    function parseExpr() {
      let v = parseTerm();
      while (i < s.length && (s[i] === '+' || s[i] === '-')) {
        const op = s[i++]; const r = parseTerm();
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function parseTerm() {
      let v = parseFactor();
      while (i < s.length && (s[i] === '*' || s[i] === '/')) {
        const op = s[i++]; const r = parseFactor();
        if (op === '/' && r === 0) throw new Error('division by zero');
        v = op === '*' ? v * r : v / r;
      }
      return v;
    }
    function parseFactor() {
      if (s[i] === '+') { i++; return parseFactor(); }
      if (s[i] === '-') { i++; return -parseFactor(); }
      if (s[i] === '(') {
        i++; const v = parseExpr();
        if (s[i] !== ')') throw new Error('unbalanced parentheses');
        i++; return v;
      }
      const start = i;
      while (i < s.length && /[0-9.]/.test(s[i])) i++;
      if (start === i) throw new Error('number expected');
      const part = s.slice(start, i);
      if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(part)) throw new Error('bad number');
      return Number(part);
    }
    const value = parseExpr();
    if (i !== s.length || !Number.isFinite(value)) throw new Error('bad expression');
    return value;
  }
  function tryEvaluateQuery(raw) {
    const s = normalizeExpression(raw);
    if (!s || s.length > 64) return null;
    if (!/^[0-9+\-*/().]+$/.test(s)) return null;
    if (!/[0-9]/.test(s)) return null;
    if (!/[0-9)][+\-*/][0-9(.\-]/.test(s)) return null;
    try {
      const value = safeEvalArithmetic(s);
      if (!Number.isFinite(value)) return null;
      const rounded = Math.round(value * 1e8) / 1e8;
      const text = Object.is(rounded, -0) ? '0' : String(rounded);
      const display = s.replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/\+/g, ' + ').replace(/-/g, ' − ').replace(/\s+/g, ' ').trim();
      return { expr: s, text, display };
    } catch (err) { return null; }
  }
  function renderCommandItemRow(item, index, q) {
    const key = startItemKey(item);
    const kind = startItemKind(item);
    const label = q ? highlightText(item.name, q) : esc(item.name);
    const attrs = item.project ? `data-open-project="${item.project}"` : `data-open="${item.app}"`;
    return `<button class="start-app cmd-row" type="button" ${attrs} data-cmd-key="${esc(key)}" data-tone="${item.tone === 'ink' ? 'ink' : 'paper'}" style="--i:${Math.min(index, 11)}" aria-label="打开${kind} ${esc(item.name)}">
      <span class="tile">${icon(item.icon)}</span><span class="cmd-copy"><b>${label}</b><small>${esc(startItemSub(item))}</small></span><span class="cmd-kind">${kind}</span><span class="cmd-enter" aria-hidden="true">↵</span>
    </button>`;
  }
  function renderCommandActionRow(cmd, index, q) {
    const name = cmd.id === 'dnd' ? (prefs.dnd ? '关闭免打扰' : '开启免打扰') : cmd.name;
    const label = q ? highlightText(name, q) : esc(name);
    return `<button class="cmd-row cmd-action" type="button" data-cmd-action="${cmd.id}" data-tone="${cmd.tone || 'paper'}" style="--i:${Math.min(index, 11)}" aria-label="${esc(name)}">
      <span class="tile">${icon(cmd.icon)}</span><span class="cmd-copy"><b>${label}</b><small>${esc(cmd.sub || '')}</small></span><span class="cmd-kind">命令</span><span class="cmd-enter" aria-hidden="true">↵</span>
    </button>`;
  }
  function renderCommandCalcRow(calc, index) {
    return `<button class="cmd-row cmd-calc" type="button" data-cmd-calc="${esc(calc.text)}" data-tone="ink" style="--i:${Math.min(index, 11)}" aria-label="计算结果 ${esc(calc.text)}，点击复制">
      <span class="tile">${icon('plus')}</span><span class="cmd-copy"><b>${esc(calc.display)} = ${esc(calc.text)}</b><small>本地安全计算 · 点击复制结果</small></span><span class="cmd-kind">计算</span><span class="cmd-enter" aria-hidden="true">↵</span>
    </button>`;
  }
  function renderCommandContentRow(hit, index, q) {
    const label = q ? highlightText(hit.title, q) : esc(hit.title);
    return `<button class="cmd-row cmd-content" type="button" data-cmd-open="${esc(hit.key)}" data-tone="${hit.tone || 'paper'}" style="--i:${Math.min(index, 11)}" aria-label="打开${esc(hit.kindLabel)} ${esc(hit.title)}">
      <span class="tile">${icon(hit.icon)}</span><span class="cmd-copy"><b>${label}</b><small>${esc(hit.sub)}</small></span><span class="cmd-kind">${esc(hit.kindLabel)}</span><span class="cmd-enter" aria-hidden="true">↵</span>
    </button>`;
  }
  function syncStartChrome() {
    const menu = $('#startMenu'), label = $('#startAllLabel'), btn = $('#startAllBtn');
    const searching = !!(state.startQuery || '').trim();
    const allView = !searching && state.startView === 'all';
    if (menu) { menu.classList.toggle('is-searching', searching); menu.classList.toggle('is-all', allView); }
    if (label) label.textContent = allView ? '返回' : '全部应用';
    if (btn) btn.setAttribute('aria-label', allView ? '返回常用应用' : '查看全部应用');
  }
  function startResultRows() { return $$('#startPinned .cmd-row'); }
  function setStartActive(index, opts) {
    const rows = startResultRows();
    if (!rows.length) { state.startActive = -1; return; }
    const next = index < 0 ? rows.length - 1 : index >= rows.length ? 0 : index;
    state.startActive = next;
    rows.forEach((row, i) => row.classList.toggle('is-active', i === next));
    if (opts && opts.focus) rows[next].focus({ preventScroll: true });
    if (!opts || opts.scroll !== false) {
      try { rows[next].scrollIntoView({ block: 'nearest' }); } catch (err) {}
    }
  }
  function renderStartResults(rawQuery) {
    const query = String(rawQuery || '').trim();
    const q = query.toLowerCase();
    const wrap = $('#startPinned'), title = $('#startPinnedTitle'), recSection = $('#startRecSection');
    if (!wrap || !title) return;
    state.startActive = -1;
    if (!q) {
      wrap.classList.remove('is-search');
      if (state.startView === 'all') {
        if (recSection) recSection.classList.add('is-hidden');
        const visibleSearch = START_SEARCH_ITEMS.filter((item) => !isGuestMode() || guestStartItemAllowed(item));
        const appItems = visibleSearch.filter((item) => !item.project && !['lumen', 'morrow', 'orbit', 'flow', 'pulse'].includes(item.app));
        const workItems = visibleSearch.filter((item) => item.project || ['lumen', 'morrow', 'orbit', 'flow', 'pulse'].includes(item.app));
        title.textContent = isGuestMode() ? `可体验内容 · ${visibleSearch.length}` : `全部应用 · ${START_SEARCH_ITEMS.length}`;
        let i = 0;
        let html = `<div class="start-all-head">应用 · ${appItems.length}</div>`;
        appItems.forEach((item) => { html += startAppHTML(item, i++, ''); });
        html += `<div class="start-all-head">作品与体验 · ${workItems.length}</div>`;
        workItems.forEach((item) => { html += startAppHTML(item, i++, ''); });
        wrap.innerHTML = html;
        state.startResultCount = 0;
        syncStartChrome();
        return;
      }
      title.textContent = isGuestMode() ? '推荐体验' : '已固定';
      const pinnedItems = START_ITEMS.filter((item) => !isGuestMode() || guestStartItemAllowed(item));
      wrap.innerHTML = pinnedItems.map((item, i) => startAppHTML(item, i, '')).join('');
      if (recSection) recSection.classList.remove('is-hidden');
      state.startResultCount = 0;
      syncStartChrome();
      return;
    }
    wrap.classList.add('is-search');
    if (recSection) recSection.classList.add('is-hidden');
    const calc = tryEvaluateQuery(query);
    const itemHits = rankStartItems(query);
    const cmdHits = rankStartCommands(query).slice(0, 5);
    const contentHits = isGuestMode() ? [] : searchGlobalContent(query).slice(0, 6);
    let html = '';
    let order = 0;
    let total = 0;
    if (calc) {
      html += `<div class="cmd-section"><span>实时计算</span><small>本地</small></div>`;
      html += renderCommandCalcRow(calc, order++, 0);
      total += 1;
    }
    /* 相关度更高的那一组排前面：搜「设置」时，「设置」应用排在「打开快速设置」命令之前 */
    const itemsFirst = itemHits.length > 0 && (!cmdHits.length || itemHits[0].score >= cmdHits[0].score);
    const itemsHTML = () => {
      if (!itemHits.length) return '';
      let out = `<div class="cmd-section"><span>应用与作品</span><small>${itemHits.length}</small></div>`;
      itemHits.forEach((hit) => { out += renderCommandItemRow(hit.item, order++, q); });
      total += itemHits.length;
      return out;
    };
    const commandsHTML = () => {
      if (!cmdHits.length) return '';
      let out = `<div class="cmd-section"><span>快捷命令</span><small>${cmdHits.length}</small></div>`;
      cmdHits.forEach((hit) => { out += renderCommandActionRow(hit.cmd, order++, q); });
      total += cmdHits.length;
      return out;
    };
    if (itemsFirst) html += itemsHTML() + commandsHTML();
    else html += commandsHTML() + itemsHTML();
    if (contentHits.length) {
      html += `<div class="cmd-section"><span>笔记 · 文件 · 代码 · 灵感${isGuestMode() ? '' : ' · 待办'}</span><small>${contentHits.length}</small></div>`;
      contentHits.forEach((hit) => { html += renderCommandContentRow(hit, order++, q); });
      total += contentHits.length;
    }
    title.textContent = total ? `搜索 “${query}” · ${total} 个结果` : '搜索结果';
    state.startResultCount = total;
    if (!total) {
      wrap.innerHTML = `<div class="start-empty">${icon('search')}<b>没有找到 “${esc(query)}”</b><span>试试搜索作品、笔记、桌面文件、代码片段或待办，也可以输入“新建便签”“备份数据”等命令</span>
        <div class="cmd-hints"><button class="cmd-hint" type="button" data-cmd-fill="主题">主题</button><button class="cmd-hint" type="button" data-cmd-fill="天气">天气</button><button class="cmd-hint" type="button" data-cmd-fill="专注">专注</button><button class="cmd-hint" type="button" data-cmd-fill="12*8">12*8</button></div>
      </div>`;
    } else {
      wrap.innerHTML = html;
    }
    syncStartChrome();
  }

  function renderStartRecommend() {
    const wrap = $('#startRecommend');
    if (!wrap) return;
    wrap.innerHTML = RECOMMEND_PROJECTS.map((id, i) => {
      const p = PROJECTS.find((item) => item.id === id);
      if (!p) return '';
      return `<button class="start-rec" type="button" data-open-project="${p.id}" aria-label="打开作品 ${esc(p.title)}">
        <span class="rec-thumb${i % 2 ? ' is-light' : ''}">${icon(PROJECT_TILE_ICONS[p.id] || 'grid')}</span>
        <div><b>${esc(p.title)}</b><small>${esc(p.category)} · ${p.year}</small></div>
      </button>`;
    }).join('');
  }

  function toggleStartAllApps() {
    const input = $('#startSearch'), wrap = $('#startSearchWrap');
    const searching = !!(state.startQuery || '').trim();
    if (searching) state.startView = 'all';
    else state.startView = state.startView === 'all' ? 'home' : 'all';
    if (input) input.value = '';
    if (wrap) wrap.classList.remove('has-value');
    state.startQuery = '';
    renderStartResults('');
    if (input) input.focus({ preventScroll: true });
  }

  function resetStartSearch() {
    const input = $('#startSearch'), wrap = $('#startSearchWrap');
    if (input) input.value = '';
    if (wrap) wrap.classList.remove('has-value');
    state.startQuery = '';
    state.startView = 'home';
    state.startActive = -1;
    renderStartResults('');
  }

  function executeStartSelection() {
    const rows = startResultRows();
    if (!rows.length) return;
    const row = (state.startActive >= 0 && rows[state.startActive]) ? rows[state.startActive] : rows[0];
    if (row) row.click();
  }

  function initStartSearch() {
    renderStartRecommend();
    renderStartResults('');
    const input = $('#startSearch'), wrap = $('#startSearchWrap'), clear = $('#startSearchClear');
    if (!input) return;
    input.addEventListener('input', () => {
      state.startQuery = input.value;
      if (wrap) wrap.classList.toggle('has-value', input.value.length > 0);
      renderStartResults(input.value);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        executeStartSelection();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        const rows = startResultRows();
        if (rows.length) setStartActive(state.startActive < 0 ? 0 : state.startActive + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        const rows = startResultRows();
        if (rows.length) setStartActive(state.startActive <= 0 ? rows.length - 1 : state.startActive - 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeFlyouts();
      }
    });
    const pinned = $('#startPinned');
    if (pinned) pinned.addEventListener('keydown', (e) => {
      const row = e.target instanceof Element ? e.target.closest('.cmd-row') : null;
      if (!row) return;
      const rows = startResultRows();
      const idx = rows.indexOf(row);
      if (idx < 0) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        const next = (idx + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
        setStartActive(next, { scroll: true });
        rows[next].focus({ preventScroll: true });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        input.focus({ preventScroll: true });
      }
    });
    if (clear) {
      clear.addEventListener('click', (e) => {
        e.preventDefault();
        input.value = '';
        state.startQuery = '';
        if (wrap) wrap.classList.remove('has-value');
        renderStartResults('');
        input.focus();
      });
    }
  }

  /* ---------- Command Center actions ---------- */
  function closeAllOpenWindows() {
    const ids = Array.from(state.windows.keys());
    if (!ids.length) { showToast('没有打开的窗口', 1800, 'info'); return; }
    ids.forEach((id) => { if (state.windows.has(id)) closeWindow(id); });
    showToast(ids.length === 1 ? '已关闭 1 个窗口' : `已关闭 ${ids.length} 个窗口`, 2200, 'check');
  }
  function runFocusCommand() {
    openApp('flow');
    if (flowState.running) {
      showToast(`Flow 正在${flowState.mode === 'focus' ? '专注' : '休息'} · 剩余 ${formatFlowTime(flowState.remainingMs)}`, 2400, 'pomodoro');
      return;
    }
    if (flowState.mode !== 'focus') setFlowMode('focus');
    if (!(flowState.remainingMs > 0)) flowState.remainingMs = FLOW_DURATIONS.focus;
    startFlowTimer();
    showToast(`已开始专注 · ${flowState.task || '自由专注'}`, 2400, 'pomodoro');
    try { syncWidgetFocus(); } catch (err) {}
  }
  function runCommand(id) {
    if (!id) return;
    if (isGuestMode() && GUEST_SAFE_COMMANDS.indexOf(id) === -1) { showToast('访客展示模式开放 7 件作品，个人应用已隐藏', 2200, 'eye'); return; }
    if (state.flyout) closeFlyouts();
    switch (id) {
      case 'new-folder': createFolder(); break;
      case 'new-text': createBlankDocument(); break;
      case 'toggle-theme': toggleTheme(); break;
      case 'cycle-wallpaper': cycleWallpaper(); break;
      case 'focus-25': runFocusCommand(); break;
      case 'open-quick': openFlyout('quick'); break;
      case 'open-notif': openFlyout('notif'); break;
      case 'open-widgets': openFlyout('widgets'); break;
      case 'new-note': quickNewNote(); break;
      case 'open-weather': openApp('morrow'); break;
      case 'backup-export': exportAllBackup(); break;
      case 'backup-import': openBackupPicker(); break;
      case 'toggle-guest': toggleGuestMode(); break;
      case 'copy-guest-link': copyGuestLink(); break;
      case 'dnd': toggleDnd(); break;
      case 'shortcuts': openShortcutGuide(); break;
      case 'close-windows': closeAllOpenWindows(); break;
      case 'arrange-icons': arrangeDesktopIcons(); break;
      case 'icons-lg': setDesktopIconSize('lg'); break;
      case 'icons-md': setDesktopIconSize('md'); break;
      case 'icons-sm': setDesktopIconSize('sm'); break;
      case 'toggle-auto-arrange': setDesktopAutoArrange(!prefs.autoArrange); break;
      case 'toggle-align-grid': setDesktopAlignGrid(!prefs.alignGrid); break;
      case 'toggle-desktop-icons': setDesktopIconsVisible(!prefs.icons); break;
      case 'refresh-desktop': refreshDesktop(); break;
      case 'lock': lockDesktop(); break;
      default: break;
    }
  }

  /* ---------- Shortcut guide overlay ---------- */
  function openShortcutGuide() {
    const el = $('#shortcutGuide');
    if (!el) return;
    closeFlyouts();
    closeContextMenu();
    closeFolderMenu();
    closeFileMenu();
    closeTaskbarMenu();
    closePowerMenu();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    setTimeout(() => { const panel = $('.sg-panel', el); if (panel && el.classList.contains('is-open')) panel.focus({ preventScroll: true }); }, 70);
  }
  function closeShortcutGuide() {
    const el = $('#shortcutGuide');
    if (!el || !el.classList.contains('is-open')) return;
    const active = document.activeElement;
    if (active instanceof HTMLElement && el.contains(active)) active.blur();
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
  }
  function initShortcutGuide() {
    const el = $('#shortcutGuide');
    if (!el) return;
    el.addEventListener('click', (e) => {
      if (e.target === el) closeShortcutGuide();
    });
    const close = $('#sgClose'), done = $('#sgDone');
    if (close) close.addEventListener('click', closeShortcutGuide);
    if (done) done.addEventListener('click', closeShortcutGuide);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeShortcutGuide(); return; }
      if (e.key !== 'Tab') return;
      const items = $$('button', el).filter((b) => !b.disabled);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (!items.includes(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function installLongPress(root, itemSelector, handler, delay) {
    if (!root) return;
    let timer = null, start = null, suppressClick = false;
    const cancel = () => { clearTimeout(timer); timer = null; start = null; };
    root.addEventListener('pointerdown', (e) => {
      suppressClick = false;
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      const target = e.target instanceof Element ? e.target : null;
      const item = target ? target.closest(itemSelector) : null;
      if (!item || !root.contains(item)) return;
      cancel();
      start = { x: e.clientX, y: e.clientY, item };
      timer = setTimeout(() => {
        const current = start ? start.item : null;
        timer = null;
        start = null;
        if (!current || !current.isConnected) return;
        suppressClick = true;
        handler(current);
      }, delay || 480);
    });
    root.addEventListener('pointermove', (e) => {
      if (!start) return;
      if (Math.abs(e.clientX - start.x) > 10 || Math.abs(e.clientY - start.y) > 10) cancel();
    });
    root.addEventListener('pointerup', cancel);
    root.addEventListener('pointercancel', cancel);
    root.addEventListener('pointerleave', cancel);
    root.addEventListener('keydown', () => { suppressClick = false; }, true);
    root.addEventListener('click', (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }

  function initTaskbarAndFlyouts() {
    const startBtn = $('#startBtn'), taskbarSearch = $('#taskbarSearch'), quickBtn = $('#quickBtn'), clockBtn = $('#clockBtn'), taskViewBtn = $('#taskViewBtn');
    if (startBtn) startBtn.addEventListener('click', (e) => { e.stopPropagation(); hideTaskbarPreview(true); toggleFlyout('start', { focus: !isMobile() }); });
    if (taskViewBtn) taskViewBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleTaskView(); });
    if (taskbarSearch) taskbarSearch.addEventListener('click', (e) => { e.stopPropagation(); openFlyout('start', { focus: true }); });
    if (quickBtn) quickBtn.addEventListener('click', (e) => { e.stopPropagation(); hideTaskbarPreview(true); toggleFlyout('quick'); });
    if (clockBtn) clockBtn.addEventListener('click', (e) => { e.stopPropagation(); hideTaskbarPreview(true); toggleFlyout('notif'); });
    $$('[data-flyout]').forEach((btn) => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); hideTaskbarPreview(true); toggleFlyout(btn.dataset.flyout); });
    });
    $$('.tb-app').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideTaskbarPreview(true);
        handleTaskbarApp(btn.dataset.app);
      });
      btn.addEventListener('mouseenter', () => scheduleTaskbarPreviewShow(btn.dataset.app));
      btn.addEventListener('mouseleave', () => {
        clearTimeout(state.previewTimer);
        state.previewTimer = null;
        if (state.previewApp) hideTaskbarPreview(false);
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearTimeout(state.previewTimer);
        state.previewTimer = null;
        openAppMenu(btn.dataset.app, e.clientX, e.clientY, { source: 'bar', triggerEl: btn });
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          openAppMenu(btn.dataset.app, 0, 0, { source: 'bar', triggerEl: btn });
        }
      });
    });
    const taskbarEl = $('#taskbar');
    if (taskbarEl) {
      installLongPress(taskbarEl, '.tb-app', (btn) => {
        if (!btn || !btn.dataset.app) return;
        openAppMenu(btn.dataset.app, 0, 0, { source: 'bar', triggerEl: btn });
      });
      taskbarEl.addEventListener('contextmenu', (e) => {
        const t = e.target instanceof Element ? e.target : null;
        if (!t) return;
        e.preventDefault();
        if (t.closest('.tb-app, button')) return;
        e.stopPropagation();
        openTaskbarBlankMenu(e.clientX, e.clientY);
      });
    }
    const startMenuEl = $('#startMenu');
    if (startMenuEl) {
      const menuPointFor = (appEl, e) => {
        if (e && (e.clientX || e.clientY)) return { x: e.clientX, y: e.clientY };
        const r = appEl.getBoundingClientRect();
        return { x: r.left + Math.min(r.width / 2, 40), y: r.bottom - 4 };
      };
      startMenuEl.addEventListener('contextmenu', (e) => {
        const t = e.target instanceof Element ? e.target : null;
        const appEl = t ? t.closest('.start-app[data-open]') : null;
        if (!appEl) return;
        e.preventDefault();
        e.stopPropagation();
        const app = appEl.dataset.open;
        if (!APPS[app]) return;
        const pt = menuPointFor(appEl, e);
        openAppMenu(app, pt.x, pt.y, { source: 'start', keepFlyout: true, triggerEl: appEl });
      });
      startMenuEl.addEventListener('keydown', (e) => {
        if (!(e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) return;
        const active = document.activeElement;
        const appEl = active instanceof Element ? active.closest('.start-app[data-open]') : null;
        if (!appEl) return;
        const app = appEl.dataset.open;
        if (!APPS[app]) return;
        e.preventDefault();
        const pt = menuPointFor(appEl, null);
        openAppMenu(app, pt.x, pt.y, { source: 'start', keepFlyout: true, triggerEl: appEl });
      });
      installLongPress(startMenuEl, '.start-app[data-open]', (appEl) => {
        const app = appEl.dataset.open;
        if (!APPS[app]) return;
        const pt = menuPointFor(appEl, null);
        openAppMenu(app, pt.x, pt.y, { source: 'start', keepFlyout: true, triggerEl: appEl });
      });
    }
    const preview = $('#tbPreview');
    if (preview) {
      preview.addEventListener('mouseenter', () => { clearTimeout(state.previewHideTimer); clearTimeout(state.previewTimer); });
      preview.addEventListener('mouseleave', () => hideTaskbarPreview(false));
      preview.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? e.target : null;
        if (!t) return;
        const closeBtn = t.closest('[data-preview-close]');
        if (closeBtn) {
          e.stopPropagation();
          const id = closeBtn.dataset.previewClose;
          hideTaskbarPreview(true);
          closeWindow(id);
          return;
        }
        const item = t.closest('[data-preview-win]');
        if (item) {
          e.stopPropagation();
          const id = item.dataset.previewWin;
          hideTaskbarPreview(true);
          closeFlyouts();
          closeContextMenu();
          focusWindow(id);
        }
      });
    }
    const trayHidden = $('#trayHidden');
    if (trayHidden) trayHidden.addEventListener('click', (e) => { e.stopPropagation(); showToast('没有隐藏的图标 · 桌面保持简洁', 2200, 'sparkles'); });

    const powerBtn = $('#powerBtn');
    if (powerBtn) {
      powerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wrap = $('#powerWrap');
        if (!wrap) return;
        const open = wrap.classList.toggle('is-open');
        powerBtn.setAttribute('aria-expanded', String(open));
      });
    }

    const snapFly = $('#snapFlyout');
    if (snapFly) {
      snapFly.addEventListener('mouseenter', () => { state.snapHover = true; clearTimeout(state.snapTimerHide); });
      snapFly.addEventListener('mouseleave', () => { state.snapHover = false; hideSnapPreview(); scheduleSnapHide(); });
      snapFly.addEventListener('mouseover', (e) => {
        if (!snapFly.classList.contains('is-open') || state.snapDrag) return;
        const zone = e.target.closest('.snap-zone');
        if (!zone) return;
        const layoutEl = zone.closest('.snap-layout');
        if (!layoutEl) return;
        const layout = layoutEl.dataset.layout;
        const idx = Number(zone.dataset.zone);
        const rect = getSnapRect(layout, idx);
        const labels = SNAP_LABELS[layout] || [];
        showSnapPreview(rect, labels[idx] || '贴靠布局');
      });
      snapFly.addEventListener('click', (e) => {
        if (!snapFly.classList.contains('is-open') || state.snapDrag) return;
        const zone = e.target.closest('.snap-zone');
        if (!zone) return;
        const layoutEl = zone.closest('.snap-layout');
        if (!layoutEl || !state.snapWin) return;
        const rec = state.windows.get(state.snapWin);
        const layout = layoutEl.dataset.layout;
        const idx = Number(zone.dataset.zone);
        if (rec && rec.el) snapWindow(rec.el, layout, idx);
        hideSnapFlyout();
      });
    }
  }

