  /* =========================================================
     Orbit 灵感画布 · live inspiration whiteboard
     ========================================================= */
  const ORBIT_KEY = 'zjs-win11-orbit';
  const ORBIT_TYPES = ['note', 'check', 'palette', 'quote'];
  const ORBIT_TYPE_META = {
    note: { name: '便签', icon: 'edit' },
    check: { name: '清单', icon: 'check-circle' },
    palette: { name: '色卡', icon: 'palette' },
    quote: { name: '摘录', icon: 'read' }
  };
  const ORBIT_TONES = ['paper', 'mist', 'ink', 'glass'];
  const ORBIT_TONE_NAMES = { paper: '纸白', mist: '雾灰', ink: '墨黑', glass: '玻璃' };
  const ORBIT_SIZES = ['sm', 'md', 'lg'];
  const ORBIT_SIZE_NAMES = { sm: '小', md: '中', lg: '大' };
  const ORBIT_BOARD_ICONS = ['bulb', 'check-circle', 'palette', 'edit'];
  const ORBIT_PALETTES = [
    { id: 'mist', name: '晨雾灰阶', desc: '轻、柔、留白', colors: ['#f4f4f2', '#d9dadd', '#b3b6bb', '#7e8289', '#34373c'] },
    { id: 'graphite', name: '石墨笔记', desc: '冷静的深灰层次', colors: ['#ececed', '#c6c8cc', '#8d9097', '#4d5058', '#1b1d21'] },
    { id: 'silver', name: '冷银静物', desc: '带一点冷的银白', colors: ['#f7f8f9', '#e2e5e8', '#c0c5cb', '#8a9099', '#545a63'] },
    { id: 'ink', name: '墨黑与纸白', desc: '最克制的对比', colors: ['#fbfbf9', '#d6d6d3', '#8d8d8c', '#3f4042', '#0d0e10'] },
    { id: 'fog', name: '阴天窗边', desc: '模糊的中间调', colors: ['#efefee', '#d2d3d4', '#a4a7aa', '#6f7378', '#3e4247'] }
  ];

  function orbitUid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }
  function orbitTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function orbitPalette(id) {
    return ORBIT_PALETTES.find((p) => p.id === id) || ORBIT_PALETTES[0];
  }
  function orbitShortTime(ts) {
    const t = Number(ts) || 0;
    if (!t) return '刚刚';
    const d = new Date(t), now = new Date();
    if (d.toDateString() === now.toDateString()) return '今天';
    const y = new Date(now); y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return '昨天';
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function orbitRelTime(ts) {
    const t = Number(ts) || 0;
    if (!t) return '刚刚';
    const diff = Date.now() - t;
    if (diff < 0) return '刚刚';
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.max(1, Math.floor(diff / 60000)) + ' 分钟前';
    const d = new Date(t), now = new Date();
    if (d.toDateString() === now.toDateString()) return '今天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    const y = new Date(now); y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return '昨天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function orbitDefaultState() {
    const now = Date.now();
    const ago = (min) => now - min * 60000;
    const mk = (id, kind, title, extra, tone, size, x, y, rot, z, min) => Object.assign({
      id, kind, title, text: '', source: '', palette: 'mist', items: [], tone, size, x, y, rot, z,
      locked: false, createdAt: ago(min + 180), updatedAt: ago(min)
    }, extra || {});
    const boards = [
      {
        id: 'b-week', name: '本周想做', icon: 'check-circle', desc: '把这一周想做的事，慢慢完成。', createdAt: ago(620), updatedAt: ago(8),
        notes: [
          mk('n-w-1', 'note', '把生活调成 0.8 倍速', { text: '不急着把每一格都填满。留一点空白给发呆、散步，和突然冒出来的想法。' }, 'paper', 'lg', 3, 7, -1.4, 1, 96),
          mk('n-w-2', 'check', '本周想做', { items: [
            { id: 'it-w-1', text: '整理书桌，换一束光', done: true },
            { id: 'it-w-2', text: '读完《设计中的设计》第三章', done: true },
            { id: 'it-w-3', text: '给 Orbit 加一点小细节', done: true },
            { id: 'it-w-4', text: '去楼下走 20 分钟', done: false },
            { id: 'it-w-5', text: '在 12 点前睡觉', done: false }
          ] }, 'mist', 'md', 57, 7, 1.6, 2, 38),
          mk('n-w-3', 'palette', '今日色阶', { palette: 'mist' }, 'paper', 'md', 55, 47, 1.2, 3, 220),
          mk('n-w-4', 'quote', '随手摘录', { text: '灵感不是等来的，它更像是在你认真生活时，悄悄留下的注脚。', source: '夜里的随手记' }, 'ink', 'md', 6, 58, -1.8, 4, 310),
          mk('n-w-5', 'note', '一个小提醒', { text: '先完成，再完美。' }, 'glass', 'sm', 5, 32, 2.4, 5, 12)
        ]
      },
      {
        id: 'b-product', name: '产品灵感', icon: 'bulb', desc: '关于更安静、更顺手的工具。', createdAt: ago(480), updatedAt: ago(52),
        notes: [
          mk('n-p-1', 'note', '一个更安静的待办清单', { text: '不做红点轰炸，也不催你。只把今天最重要的三件事，安安静静放在桌面一角。' }, 'paper', 'md', 6, 6, 1.4, 1, 148),
          mk('n-p-2', 'check', '不打扰原则', { items: [
            { id: 'it-p-1', text: '默认不发送提醒', done: true },
            { id: 'it-p-2', text: '完成时不放礼花', done: true },
            { id: 'it-p-3', text: '信息只出现一次', done: false },
            { id: 'it-p-4', text: '允许用户把界面关掉', done: false }
          ] }, 'paper', 'md', 55, 6, -1.2, 2, 55),
          mk('n-p-3', 'quote', '产品笔记', { text: '好的工具不是让你花更多时间在它身上，而是让你更快回到生活里。', source: '设计手记 · 04' }, 'ink', 'md', 8, 55, -1.6, 3, 265),
          mk('n-p-4', 'note', 'Orbit 的下一步', { text: '让它更像一张真的桌子：可以随手放，也能随时收。' }, 'glass', 'sm', 58, 49, 1.8, 4, 30)
        ]
      },
      {
        id: 'b-visual', name: '视觉采集', icon: 'palette', desc: '收下那些好看的黑白灰。', createdAt: ago(360), updatedAt: ago(130),
        notes: [
          mk('n-v-1', 'palette', '冷银静物', { palette: 'silver' }, 'paper', 'md', 6, 8, -1.2, 1, 190),
          mk('n-v-2', 'palette', '阴天窗边', { palette: 'fog' }, 'mist', 'md', 56, 10, 1.5, 2, 132),
          mk('n-v-3', 'note', '黑白不等于单调', { text: '把颜色拿掉之后，光线、留白和质感才会被看见。灰阶不是退让，是把注意力放回结构。' }, 'ink', 'lg', 8, 53, 1.1, 3, 420),
          mk('n-v-4', 'quote', '看展回来', { text: '留白不是空，是让画面有机会呼吸。', source: '看展回来的地铁上' }, 'mist', 'md', 59, 51, -2.0, 4, 265)
        ]
      },
      {
        id: 'b-notes', name: '随手记', icon: 'edit', desc: '来不及整理的念头，先放这里。', createdAt: ago(240), updatedAt: ago(16),
        notes: [
          mk('n-r-1', 'note', '周日早上的雾', { text: '窗户上有一层薄薄的雾，楼下的树只剩轮廓。突然觉得，模糊一点也挺好。' }, 'paper', 'md', 5, 8, 1.8, 1, 320),
          mk('n-r-2', 'quote', '一句歌词', { text: '我们都在找一种方式，把普通的日子过得稍微有点回声。', source: '通勤路上' }, 'ink', 'md', 56, 7, -1.4, 2, 70),
          mk('n-r-3', 'check', '下次去超市', { items: [
            { id: 'it-r-1', text: '黑咖啡豆', done: true },
            { id: 'it-r-2', text: '全麦吐司', done: false },
            { id: 'it-r-3', text: '柠檬', done: false },
            { id: 'it-r-4', text: '垃圾袋', done: false },
            { id: 'it-r-5', text: '一束小雏菊', done: true }
          ] }, 'glass', 'md', 7, 48, -1.0, 3, 16),
          mk('n-r-4', 'palette', '纸白与石墨', { palette: 'ink' }, 'paper', 'md', 58, 50, 2.0, 4, 480)
        ]
      }
    ];
    return { v: 1, autoLayout: true, activeBoardId: 'b-week', boards };
  }

  function orbitSanitizeState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const now = Date.now();
    const usedB = new Set(), usedN = new Set(), usedI = new Set();
    const boardsIn = Array.isArray(src.boards) ? src.boards.slice(0, 12) : [];
    const boards = [];
    boardsIn.forEach((b) => {
      if (!b || typeof b !== 'object') return;
      let bid = (typeof b.id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(b.id)) ? b.id : orbitUid('b');
      while (usedB.has(bid)) bid = orbitUid('b');
      usedB.add(bid);
      const notesIn = Array.isArray(b.notes) ? b.notes.slice(0, 60) : [];
      const notes = [];
      notesIn.forEach((n, ni) => {
        if (!n || typeof n !== 'object') return;
        const kind = ORBIT_TYPES.includes(n.kind) ? n.kind : 'note';
        let nid = (typeof n.id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(n.id)) ? n.id : orbitUid('n');
        while (usedN.has(nid)) nid = orbitUid('n');
        usedN.add(nid);
        const items = [];
        if (kind === 'check' && Array.isArray(n.items)) {
          n.items.slice(0, 12).forEach((it) => {
            if (!it || typeof it !== 'object') return;
            const text = String(it.text == null ? '' : it.text).replace(/\s+/g, ' ').trim().slice(0, 80);
            if (!text) return;
            let iid = (typeof it.id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(it.id)) ? it.id : orbitUid('it');
            while (usedI.has(iid)) iid = orbitUid('it');
            usedI.add(iid);
            items.push({ id: iid, text, done: !!it.done });
          });
        }
        const fallbackTitle = kind === 'palette' ? '未命名色卡' : kind === 'quote' ? '未命名摘录' : kind === 'check' ? '未命名清单' : '未命名便签';
        const title = String(n.title == null ? '' : n.title).replace(/\s+/g, ' ').trim().slice(0, 32) || fallbackTitle;
        const text = String(n.text == null ? '' : n.text).replace(/\r\n/g, '\n').slice(0, 260);
        const source = String(n.source == null ? '' : n.source).replace(/\s+/g, ' ').trim().slice(0, 40);
        const createdAt = Number.isFinite(+n.createdAt) && +n.createdAt > 0 ? +n.createdAt : now;
        const updatedAt = Number.isFinite(+n.updatedAt) && +n.updatedAt > 0 ? +n.updatedAt : now;
        notes.push({
          id: nid, kind, title, text, source,
          palette: ORBIT_PALETTES.some((p) => p.id === n.palette) ? n.palette : 'mist',
          items,
          tone: ORBIT_TONES.includes(n.tone) ? n.tone : 'paper',
          size: ORBIT_SIZES.includes(n.size) ? n.size : 'md',
          rot: clamp(Number.isFinite(+n.rot) ? +n.rot : 0, -5, 5),
          x: clamp(Number.isFinite(+n.x) ? +n.x : 8, 1, 94),
          y: clamp(Number.isFinite(+n.y) ? +n.y : 8, 1, 92),
          z: Number.isFinite(+n.z) ? clamp(Math.round(+n.z), 1, 9999) : ni + 1,
          locked: !!n.locked, createdAt, updatedAt
        });
      });
      const name = String(b.name == null ? '' : b.name).replace(/\s+/g, ' ').trim().slice(0, 20) || '未命名画布';
      const desc = String(b.desc == null ? '' : b.desc).replace(/\s+/g, ' ').trim().slice(0, 40);
      boards.push({
        id: bid, name, icon: ORBIT_BOARD_ICONS.includes(b.icon) ? b.icon : 'bulb', desc,
        notes, createdAt: Number.isFinite(+b.createdAt) && +b.createdAt > 0 ? +b.createdAt : now,
        updatedAt: Number.isFinite(+b.updatedAt) && +b.updatedAt > 0 ? +b.updatedAt : now
      });
    });
    if (!boards.length) return orbitDefaultState();
    let activeBoardId = boards.some((b) => b.id === src.activeBoardId) ? src.activeBoardId : boards[0].id;
    const totalNotes = boards.reduce((sum, b) => sum + b.notes.length, 0);
    const looksSeed = boards.length === 4 && totalNotes === 17 && boards.some((b) => b.id === 'b-week');
    const autoLayout = typeof src.autoLayout === 'boolean' ? src.autoLayout : ('autoLayout' in src ? false : looksSeed);
    return { v: 1, autoLayout, activeBoardId, boards };
  }

  function orbitLoadState() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(ORBIT_KEY) || 'null'); } catch (err) { raw = null; }
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.boards) || !raw.boards.length) return orbitDefaultState();
    return orbitSanitizeState(raw);
  }
  function orbitSave() {
    try { localStorage.setItem(ORBIT_KEY, JSON.stringify(orbitState)); return true; } catch (err) { return false; }
  }

  let orbitState = orbitLoadState();
  let orbitRoot = null;
  let orbitSelectionId = '';
  let orbitFilter = 'all';
  let orbitSearch = '';
  let orbitZoom = 1;
  let orbitPanX = 0, orbitPanY = 0;
  let orbitInspectOpen = true;
  let orbitSheetOpen = false;
  let orbitDialog = null;
  let orbitUndoStack = [], orbitRedoStack = [];
  let orbitInspKey = '';
  let orbitSuppressClick = false, orbitSuppressTimer = 0;
  let orbitResetArmed = false, orbitResetTimer = 0;
  let orbitBoardDeleteArmed = false, orbitBoardDeleteTimer = 0;
  let orbitAnimTimer = 0, orbitEaseTimer = 0;
  let orbitDrag = null, orbitPinch = null;
  let orbitTouches = new Map();
  let orbitResizeRaf = 0;

  function orbitActiveBoard() {
    return orbitState.boards.find((b) => b.id === orbitState.activeBoardId) || orbitState.boards[0];
  }
  function orbitFindNote(id) {
    for (const b of orbitState.boards) {
      const n = b.notes.find((x) => x.id === id);
      if (n) return n;
    }
    return null;
  }
  function orbitBoardOfNote(id) {
    for (const b of orbitState.boards) {
      if (b.notes.some((x) => x.id === id)) return b;
    }
    return null;
  }
  function orbitSelectedNote() {
    return orbitSelectionId ? orbitFindNote(orbitSelectionId) : null;
  }
  function orbitCompact() {
    return !!(orbitRoot && orbitRoot.clientWidth <= 900);
  }
  function orbitMaxZ(board) {
    let m = 0;
    for (const n of board.notes) m = Math.max(m, Number(n.z) || 0);
    return m;
  }
  function orbitVisibleNotes(board) {
    if (orbitFilter === 'all') return board.notes.slice();
    return board.notes.filter((n) => n.kind === orbitFilter);
  }
  function orbitBoardStats(board) {
    const types = { note: 0, check: 0, palette: 0, quote: 0 };
    let itemsDone = 0, itemsTotal = 0, last = board.createdAt || 0;
    for (const n of board.notes) {
      types[n.kind] = (types[n.kind] || 0) + 1;
      if (n.kind === 'check') {
        itemsTotal += n.items.length;
        itemsDone += n.items.filter((i) => i.done).length;
      }
      if (n.updatedAt > last) last = n.updatedAt;
    }
    return { total: board.notes.length, types, itemsDone, itemsTotal, last };
  }
  function orbitFreeSlot(board) {
    const slots = [[9, 10], [55, 9], [10, 54], [57, 50], [35, 32], [8, 74], [58, 72], [37, 64]];
    const count = board.notes.length;
    const slot = slots[count % slots.length];
    const layer = Math.floor(count / slots.length);
    const shift = layer % 2 ? 4 : 0;
    return { x: clamp(slot[0] + shift, 3, 86), y: clamp(slot[1] + shift, 3, 86) };
  }

  /* ---------- rendering: sidebar / header / notes ---------- */
  function orbitSidebarHTML() {
    const board = orbitActiveBoard();
    const stats = orbitBoardStats(board);
    const totalNotes = orbitState.boards.reduce((sum, b) => sum + b.notes.length, 0);
    const boardButtons = orbitState.boards.map((b) => {
      const active = b.id === board.id;
      return `<button class="ob-board${active ? ' is-active' : ''}" type="button" data-ob-board="${esc(b.id)}" aria-current="${active ? 'page' : 'false'}">
        <span class="ob-board-ic">${icon(b.icon)}</span>
        <span class="ob-board-txt"><b>${esc(b.name)}</b><small>${b.notes.length ? b.notes.length + ' 张便签' : '空白画布'}</small></span>
        <em>${b.notes.length}</em>
      </button>`;
    }).join('');
    const filters = ORBIT_TYPES.map((k) => {
      const meta = ORBIT_TYPE_META[k];
      const active = orbitFilter === k;
      return `<button class="ob-filter${active ? ' is-active' : ''}" type="button" data-ob-filter="${k}" aria-pressed="${active}">${icon(meta.icon)}<span>${meta.name}</span><em>${stats.types[k] || 0}</em></button>`;
    }).join('');
    return `<aside class="ob-side" aria-label="画布与筛选">
      <div class="ob-brand"><span class="ob-brand-mark">${icon('orbit')}</span><div><b>Orbit</b><small>灵感画布 · CANVAS</small></div></div>
      <div class="ob-side-scroll">
        <div class="ob-side-head"><span>我的画布</span><button type="button" data-ob-act="add-board" title="新建画布" aria-label="新建画布">${icon('plus')}</button></div>
        <div class="ob-board-list">${boardButtons}</div>
        <div class="ob-side-head"><span>按类型筛选</span><button type="button" data-ob-filter="all" title="查看全部" aria-label="查看全部"${orbitFilter === 'all' ? ' style="opacity:.4"' : ''}>${icon('layers')}</button></div>
        <div class="ob-filter-list">
          <button class="ob-filter${orbitFilter === 'all' ? ' is-active' : ''}" type="button" data-ob-filter="all" aria-pressed="${orbitFilter === 'all'}">${icon('grid')}<span>全部便签</span><em>${stats.total}</em></button>
          ${filters}
        </div>
        <div class="ob-side-tip"><b>${icon('sparkles')}小提示</b><p>双击空白处新建便签；拖动便签自由摆放；滚轮或双指缩放画布。</p></div>
      </div>
      <div class="ob-side-foot"><div class="ob-save-state"><i></i><span>本地自动保存</span></div><small>${totalNotes} 张便签 · ${orbitState.boards.length} 个画布</small></div>
    </aside>`;
  }

  function orbitMobileNavHTML() {
    const board = orbitActiveBoard();
    const stats = orbitBoardStats(board);
    const boards = orbitState.boards.map((b) => `<button class="ob-mchip${b.id === board.id ? ' is-active' : ''}" type="button" data-ob-board="${esc(b.id)}" aria-current="${b.id === board.id ? 'page' : 'false'}">${esc(b.name)}<em>${b.notes.length}</em></button>`).join('');
    const filters = [['all', 'grid', '全部', stats.total]].concat(ORBIT_TYPES.map((k) => [k, ORBIT_TYPE_META[k].icon, ORBIT_TYPE_META[k].name, stats.types[k] || 0])).map(([k, ic, label, cnt]) => `<button class="ob-mfchip${orbitFilter === k ? ' is-active' : ''}" type="button" data-ob-filter="${k}" aria-pressed="${orbitFilter === k}">${icon(ic)}<span>${label}</span></button>`).join('');
    return `<div class="ob-mobile-nav">
      <div class="ob-mobile-boards" aria-label="画布列表">${boards}<button class="ob-mchip ob-mchip-add" type="button" data-ob-act="add-board">${icon('plus')}新画布</button></div>
      <div class="ob-mobile-filters" aria-label="按类型筛选">${filters}</div>
    </div>`;
  }

  function orbitHeadHTML() {
    const board = orbitActiveBoard();
    return `<header class="ob-head">
      <div class="ob-heading">
        <div class="ob-crumb"><span>Orbit</span><i>/</i><span>${esc(board.name)}</span><i>/</i><span>Canvas</span></div>
        <div class="ob-title-line"><h1>${esc(board.name)}</h1><button class="ob-title-edit" type="button" data-ob-act="rename-board" title="编辑画布名称与描述" aria-label="编辑画布名称与描述">${icon('edit')}</button></div>
        <p title="${esc(board.desc || '把散落的灵感，贴在一块会呼吸的数字白板上。')}">${esc(board.desc || '把散落的灵感，贴在一块会呼吸的数字白板上。')}</p>
      </div>
      <div class="ob-head-actions">
        <div class="ob-search-wrap">
          <label class="ob-search">${icon('search', 'ob-search-ic')}<input type="search" data-ob-search placeholder="搜索所有画布里的灵感…" autocomplete="off" spellcheck="false" aria-label="搜索灵感" value="${esc(orbitSearch)}"><button type="button" class="ob-search-clear" data-ob-search-clear data-ob-act="clear-search" aria-label="清空搜索"${orbitSearch ? '' : ' hidden'}>${icon('close')}</button></label>
          <div class="ob-search-pop" data-ob-search-pop hidden></div>
        </div>
        <div class="ob-head-btns">
          <button class="ob-iconbtn" type="button" data-ob-act="undo" title="撤销 (Ctrl/⌘ + Z)" aria-label="撤销"${orbitUndoStack.length ? '' : ' disabled'}>${icon('undo')}</button>
          <button class="ob-iconbtn ob-flip" type="button" data-ob-act="redo" title="重做 (Ctrl/⌘ + Shift + Z)" aria-label="重做"${orbitRedoStack.length ? '' : ' disabled'}>${icon('undo')}</button>
          <button class="ob-iconbtn" type="button" data-ob-act="templates" title="套用灵感模板" aria-label="套用灵感模板">${icon('sparkles')}</button>
          <button class="ob-iconbtn" type="button" data-ob-act="random" title="随机抽一张灵感" aria-label="随机抽一张灵感">${icon('bulb')}</button>
          <button class="ob-iconbtn" type="button" data-ob-act="toggle-inspector" title="画布概览与便签详情" aria-label="画布概览与便签详情">${icon('layout')}</button>
          <button class="ob-btn ob-btn-dark" type="button" data-ob-act="new-note" data-kind="note" title="新建便签">${icon('plus')}<span>新便签</span></button>
        </div>
      </div>
    </header>`;
  }

  function orbitNoteHTML(n, index) {
    const meta = ORBIT_TYPE_META[n.kind];
    const sel = orbitSelectionId === n.id;
    let content = '';
    if (n.kind === 'note') {
      content = `<p class="ob-note-body${n.text ? '' : ' is-empty'}">${esc(n.text || '还没有内容，点开写点什么…')}</p>`;
    } else if (n.kind === 'check') {
      const total = n.items.length;
      const done = n.items.filter((i) => i.done).length;
      const pct = total ? Math.round(done / total * 100) : 0;
      const rows = n.items.slice(0, 4).map((it) => `<li class="${it.done ? 'is-done' : ''}"><button type="button" class="ob-cb${it.done ? ' is-on' : ''}" data-ob-check-toggle="${esc(it.id)}" aria-pressed="${it.done}" aria-label="${it.done ? '标为未完成' : '标为已完成'}">${it.done ? icon('check') : ''}</button><span>${esc(it.text)}</span></li>`).join('');
      const more = n.items.length > 4 ? `<li class="ob-check-more">还有 ${n.items.length - 4} 项…</li>` : '';
      content = `${total ? `<div class="ob-check-prog"><i style="width:${pct}%"></i></div>` : ''}<ul class="ob-check-list">${rows}${more}</ul>${total ? '' : '<p class="ob-note-body is-empty">还没有条目，选中后在右侧添加。</p>'}<span class="ob-note-count">${done}/${total} 已完成</span>`;
    } else if (n.kind === 'palette') {
      const p = orbitPalette(n.palette);
      content = `<div class="ob-swatches">${p.colors.map((c) => `<button type="button" class="ob-swatch" data-ob-swatch="${c}" title="${c.toUpperCase()} · 点击复制" aria-label="复制色值 ${c.toUpperCase()}"><i style="--sw:${c}"></i><em>${c.replace('#', '').toUpperCase()}</em></button>`).join('')}</div><p class="ob-palette-name">${esc(p.name)} <span>· ${esc(p.desc)}</span></p>`;
    } else {
      content = `<div class="ob-quote-mark" aria-hidden="true">“</div><p class="ob-quote-text">${esc(n.text || '写下一句想留下的话…')}</p><footer class="ob-quote-src">— ${esc(n.source || '随手记')}</footer>`;
    }
    return `<article class="ob-note ob-kind-${n.kind}${sel ? ' is-selected' : ''}${n.locked ? ' is-locked' : ''}" data-note-id="${esc(n.id)}" data-kind="${n.kind}" data-tone="${n.tone}" data-size="${n.size}" tabindex="0" role="group" aria-label="${meta.name}：${esc(n.title || '未命名')}" style="left:${n.x}%;top:${n.y}%;z-index:${n.z};--ob-rot:${n.rot}deg;--ob-i:${index || 0}">
      <span class="ob-tape" aria-hidden="true"></span>
      <header class="ob-note-top"><span class="ob-note-kind">${icon(meta.icon)}<em>${meta.name}</em></span><span class="ob-note-flags">${n.locked ? icon('lock') : ''}</span></header>
      <h3 class="ob-note-title">${esc(n.title || '未命名')}</h3>
      ${content}
      <footer class="ob-note-foot"><span>${orbitRelTime(n.updatedAt)}</span><span>双击编辑</span></footer>
    </article>`;
  }

  function orbitEmptyHTML(board, visible) {
    if (visible.length) return '';
    if (orbitFilter !== 'all') {
      const meta = ORBIT_TYPE_META[orbitFilter];
      return `<div class="ob-empty"><span class="ob-empty-ic">${icon(meta.icon)}</span><b>这个画布还没有「${meta.name}」</b><p>换一种类型看看，或者现在就贴一张。</p><div class="ob-empty-btns"><button class="ob-btn ob-btn-dark" type="button" data-ob-act="new-note" data-kind="${orbitFilter}">${icon('plus')}新建${meta.name}</button><button class="ob-btn" type="button" data-ob-act="clear-filter">查看全部</button></div></div>`;
    }
    return `<div class="ob-empty"><span class="ob-empty-ic">${icon('orbit')}</span><b>这块画布还是空的</b><p>双击空白处贴一张便签，或从下方选一种类型开始。</p><div class="ob-empty-btns"><button class="ob-btn ob-btn-dark" type="button" data-ob-act="new-note" data-kind="note">${icon('plus')}贴第一张便签</button></div></div>`;
  }

  function orbitStageHTML() {
    const board = orbitActiveBoard();
    const visible = orbitVisibleNotes(board);
    const addBtns = ORBIT_TYPES.map((k) => `<button type="button" class="ob-add-btn" data-ob-act="new-note" data-kind="${k}" title="新建${ORBIT_TYPE_META[k].name}" aria-label="新建${ORBIT_TYPE_META[k].name}">${icon(ORBIT_TYPE_META[k].icon)}<span>${ORBIT_TYPE_META[k].name}</span></button>`).join('');
    return `<section class="ob-stage" data-ob-stage aria-label="${esc(board.name)} 画布">
      <span class="ob-hint">${icon('edit')}双击空白新建 · 拖动便签摆放</span>
      <span class="ob-stage-stamp"><span>${visible.length} NOTES</span> · <em data-ob-stamp-zoom>${Math.round(orbitZoom * 100)}%</em></span>
      <div class="ob-world" data-ob-world style="transform:translate3d(${orbitPanX}px,${orbitPanY}px,0) scale(${orbitZoom});transform-origin:0 0">${visible.map((n, i) => orbitNoteHTML(n, i)).join('')}</div>
      ${orbitEmptyHTML(board, visible)}
      <div class="ob-dock" role="toolbar" aria-label="画布工具">
        <div class="ob-zoom-pill">
          <button type="button" data-ob-act="zoom-out" aria-label="缩小画布" title="缩小"${orbitZoom <= 1.001 ? ' disabled' : ''}>${icon('minus')}</button>
          <button type="button" class="ob-zoom-label" data-ob-act="fit" aria-label="重置为 100%" title="回到 100%"><span data-ob-zoom-label>${Math.round(orbitZoom * 100)}%</span></button>
          <button type="button" data-ob-act="zoom-in" aria-label="放大画布" title="放大"${orbitZoom >= 1.599 ? ' disabled' : ''}>${icon('plus')}</button>
        </div>
        <div class="ob-add-pill">${addBtns}<i class="ob-dock-sep" aria-hidden="true"></i><button type="button" class="ob-add-btn" data-ob-act="tidy" title="自动整理排版" aria-label="自动整理排版">${icon('layout')}<span>整理</span></button></div>
      </div>
    </section>`;
  }

  function orbitEditorHTML(n) {
    const meta = ORBIT_TYPE_META[n.kind];
    const board = orbitActiveBoard();
    const done = n.items.filter((i) => i.done).length;
    let specific = '';
    if (n.kind === 'note') {
      specific = `<label class="ob-field"><span>正文 <em data-ob-count="text">${n.text.length}/260</em></span><textarea class="ob-textarea" data-ob-field="text" maxlength="260" rows="4" placeholder="写下来，哪怕只是一句话…">${esc(n.text)}</textarea></label>`;
    } else if (n.kind === 'check') {
      const rows = n.items.map((it) => `<div class="ob-edit-check${it.done ? ' is-done' : ''}"><button type="button" class="ob-cb${it.done ? ' is-on' : ''}" data-ob-item-toggle="${esc(it.id)}" aria-pressed="${it.done}" aria-label="${it.done ? '标为未完成' : '标为已完成'}">${it.done ? icon('check') : ''}</button><input type="text" data-ob-item-text="${esc(it.id)}" maxlength="80" value="${esc(it.text)}" aria-label="条目内容"><button type="button" class="ob-item-del" data-ob-item-del="${esc(it.id)}" aria-label="删除条目" title="删除条目">${icon('close')}</button></div>`).join('');
      specific = `<div class="ob-field"><span>清单条目 <em>${done}/${n.items.length} 已完成</em></span><div class="ob-edit-check-list">${rows || `<p class="ob-kbd-hint">还没有条目，在下面写第一件小事。</p>`}</div><form class="ob-item-add" data-ob-item-form><input type="text" data-ob-item-new maxlength="80" placeholder="添加一项…" autocomplete="off" aria-label="新条目"><button type="submit" aria-label="添加条目" title="添加条目">${icon('plus')}</button></form></div>`;
    } else if (n.kind === 'palette') {
      const presets = ORBIT_PALETTES.map((p) => `<button type="button" class="ob-preset${n.palette === p.id ? ' is-active' : ''}" data-ob-palette="${p.id}"><span class="ob-preset-sw">${p.colors.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span class="ob-preset-txt"><b>${esc(p.name)}</b><small>${esc(p.desc)}</small></span><span class="ob-preset-ck">${icon('check')}</span></button>`).join('');
      specific = `<div class="ob-field"><span>色阶方案 <em>${orbitPalette(n.palette).name}</em></span><div class="ob-preset-list">${presets}</div><p class="ob-preset-hint">点击便签上的色块即可复制 HEX 色值。</p></div>`;
    } else {
      specific = `<label class="ob-field"><span>摘录内容 <em data-ob-count="text">${n.text.length}/180</em></span><textarea class="ob-textarea" data-ob-field="text" maxlength="180" rows="4" placeholder="写下一句想留下的话…">${esc(n.text)}</textarea></label><label class="ob-field"><span>出处 <em data-ob-count="source">${n.source.length}/40</em></span><input class="ob-input" type="text" data-ob-field="source" maxlength="40" value="${esc(n.source)}" placeholder="比如：某本书 / 一个瞬间" autocomplete="off"></label>`;
    }
    const toneBtns = ORBIT_TONES.map((t) => `<button type="button" class="${n.tone === t ? 'is-active' : ''}" data-ob-tone="${t}"><i class="ob-tone-dot" data-tone="${t}"></i>${ORBIT_TONE_NAMES[t]}</button>`).join('');
    const sizeBtns = ORBIT_SIZES.map((s) => `<button type="button" class="${n.size === s ? 'is-active' : ''}" data-ob-size="${s}">${ORBIT_SIZE_NAMES[s]}</button>`).join('');
    const boardOpts = orbitState.boards.map((b) => `<option value="${esc(b.id)}"${b.id === board.id ? ' selected' : ''}>${esc(b.name)}</option>`).join('');
    return `<div class="ob-insp-head">
      <button class="ob-insp-back" type="button" data-ob-act="deselect" title="返回画布概览">${icon('chevron-left')}<span>概览</span></button>
      <span class="ob-insp-type">${icon(meta.icon)}${meta.name}</span>
      <button class="ob-insp-close" type="button" data-ob-act="close-inspector" aria-label="关闭详情" title="收起详情">${icon('close')}</button>
    </div>
    <div class="ob-insp-scroll">
      <label class="ob-field"><span>标题 <em data-ob-count="title">${n.title.length}/32</em></span><input class="ob-input ob-input-title" type="text" data-ob-field="title" maxlength="32" value="${esc(n.title)}" placeholder="给这${meta.name}起个名字…" autocomplete="off"></label>
      ${specific}
      <div class="ob-field"><span>纸张质感</span><div class="ob-seg ob-seg-tone">${toneBtns}</div></div>
      <div class="ob-field"><span>便签尺寸</span><div class="ob-seg ob-seg-size">${sizeBtns}</div></div>
      <label class="ob-range"><span>倾斜角度 <em data-ob-rot-val>${Number(n.rot).toFixed(1)}°</em></span><input type="range" min="-5" max="5" step="0.5" value="${n.rot}" data-ob-rot></label>
      <div class="ob-field"><span>所在画布</span><select class="ob-select" data-ob-move-board aria-label="移动到画布">${boardOpts}</select></div>
      <div class="ob-insp-actions">
        <button class="ob-ghost-btn" type="button" data-ob-act="toggle-lock">${icon('lock')}<span>${n.locked ? '已锁定位置' : '锁定位置'}</span></button>
        <button class="ob-ghost-btn" type="button" data-ob-act="duplicate-note">${icon('copy')}<span>复制一份</span></button>
      </div>
      <div class="ob-danger-row"><button class="ob-danger-btn" type="button" data-ob-act="delete-note">${icon('trash')}<span>删除这${meta.name}</span></button><small>${orbitRelTime(n.updatedAt)} 更新 · 位于「${esc(board.name)}」</small></div>
    </div>`;
  }

  function orbitOverviewHTML() {
    const board = orbitActiveBoard();
    const stats = orbitBoardStats(board);
    const typeRows = ORBIT_TYPES.map((k) => {
      const cnt = stats.types[k] || 0;
      const pct = stats.total ? Math.round(cnt / stats.total * 100) : 0;
      return `<div class="ob-type-row">${icon(ORBIT_TYPE_META[k].icon)}<span>${ORBIT_TYPE_META[k].name}</span><div class="ob-type-bar"><i style="width:${pct}%"></i></div><em>${cnt}</em></div>`;
    }).join('');
    const canDelete = orbitState.boards.length > 1;
    return `<div class="ob-ov-head">
      <span class="ob-ov-ic">${icon(board.icon)}</span>
      <div class="ob-ov-title"><small>Canvas Overview</small><b>${esc(board.name)}</b></div>
      <button class="ob-insp-close" type="button" data-ob-act="close-inspector" aria-label="收起详情" title="收起详情">${icon('close')}</button>
    </div>
    <div class="ob-insp-scroll">
      <p class="ob-ov-desc">${esc(board.desc || '把散落的灵感，贴在一块会呼吸的数字白板上。')}</p>
      <div class="ob-stat-grid">
        <div class="ob-stat"><b>${stats.total}<small>张</small></b><span>便签总数</span></div>
        <div class="ob-stat"><b>${stats.itemsDone}<small>/${stats.itemsTotal}</small></b><span>清单项完成</span></div>
        <div class="ob-stat"><b>${orbitShortTime(stats.last)}</b><span>最近更新</span></div>
      </div>
      <div class="ob-ov-card"><h4><span>类型分布</span><em>当前画布</em></h4><div class="ob-type-rows">${typeRows}</div></div>
      <div class="ob-ov-card"><h4><span>画布设置</span><em>${orbitState.boards.length} 个画布</em></h4><div class="ob-ov-actions">
        <button class="ob-ghost-btn" type="button" data-ob-act="rename-board">${icon('edit')}<span>编辑信息</span></button>
        <button class="ob-ghost-btn" type="button" data-ob-act="dup-board">${icon('copy')}<span>复制画布</span></button>
        <button class="ob-ghost-btn${orbitBoardDeleteArmed ? ' is-armed' : ''}" type="button" data-ob-act="del-board"${canDelete ? '' : ' disabled title="至少保留一块画布"'}>${icon('trash')}<span>${orbitBoardDeleteArmed ? '再点一次确认删除' : '删除当前画布'}</span></button>
      </div></div>
      <div class="ob-ov-card ob-ov-data"><h4><span>数据与备份</span><em>JSON</em></h4><div class="ob-ov-actions">
        <button class="ob-ghost-btn" type="button" data-ob-act="export">${icon('download')}<span>导出</span></button>
        <button class="ob-ghost-btn" type="button" data-ob-act="import">${icon('upload')}<span>导入</span></button>
        <button class="ob-ghost-btn${orbitResetArmed ? ' is-armed' : ''}" type="button" data-ob-act="reset">${icon('refresh')}<span>${orbitResetArmed ? '再点一次确认' : '恢复初始'}</span></button>
      </div><p class="ob-ov-note">全部画布只保存在当前浏览器。导出 JSON 可备份，导入会覆盖当前画布数据。</p></div>
      <div class="ob-ov-card"><h4><span>快捷操作</span><em>Keyboard</em></h4><ul class="ob-shortcuts">
        <li><span>新建便签</span><kbd>N / 双击空白</kbd></li>
        <li><span>缩放与平移</span><kbd>滚轮 / 双指</kbd></li>
        <li><span>撤销 / 重做</span><kbd>Ctrl Z / Shift Z</kbd></li>
        <li><span>复制选中便签</span><kbd>Ctrl D</kbd></li>
        <li><span>删除选中便签</span><kbd>Delete</kbd></li>
        <li><span>取消选中 / 关闭</span><kbd>Esc</kbd></li>
      </ul></div>
    </div>`;
  }

  function orbitAppHTML() {
    const board = orbitActiveBoard();
    const inspector = orbitSelectedNote() ? orbitEditorHTML(orbitSelectedNote()) : orbitOverviewHTML();
    return `<div class="ob-shell">${orbitSidebarHTML()}<main class="ob-main">${orbitMobileNavHTML()}${orbitHeadHTML()}${orbitStageHTML()}</main><aside class="ob-inspector" aria-label="画布详情与编辑">${inspector}</aside><div class="ob-mask" data-ob-act="close-inspector" aria-hidden="true"></div></div>
      <input class="ob-import-input" type="file" accept=".json,application/json" data-ob-import-input hidden aria-hidden="true" tabindex="-1">`;
  }

  function renderOrbit() {
    return `<div class="ob-app" data-app="orbit" data-inspector="on" data-sheet="off" data-board="${esc(orbitState.activeBoardId)}">${orbitAppHTML()}</div>`;
  }

  const ORBIT_TEMPLATES = {
    quadrant: {
      name:'四象限', icon:'grid', meta:'4 张便签 · 时间管理', desc:'按“重要 × 紧急”把待办分成四格，先看清，再决定先做什么。', preview:['重要且紧急','重要不紧急','紧急不重要'],
      notes:[
        { kind:'note', title:'重要 · 紧急', text:'今天必须推进的事：截止日期临近的作业、需要马上回复的消息。先集中处理，但别让这里长期住满。', tone:'ink', size:'md', x:7, y:8, rot:-1.2 },
        { kind:'note', title:'重要 · 不紧急', text:'长期有价值的事：复习、阅读、练习、锻炼。把它们提前排进日程，别等它们变成紧急。', tone:'paper', size:'md', x:52, y:8, rot:1.1 },
        { kind:'note', title:'紧急 · 不重要', text:'能委托或 5 分钟解决的事：整理通知、回复无关消息。别让它们偷走整块专注时间。', tone:'mist', size:'md', x:7, y:50, rot:1.3 },
        { kind:'note', title:'不紧急 · 不重要', text:'先放进“稍后”清单：无目的刷手机、反复切换任务。完成重要的事之后，再考虑要不要做。', tone:'glass', size:'md', x:52, y:50, rot:-1.0 }
      ]
    },
    brainstorm: {
      name:'头脑风暴', icon:'bulb', meta:'4 张便签 · 发散思考', desc:'从一个问题出发，把已知、假设和下一步想法摊开来，先要数量，再要质量。', preview:['问题','已知','下一步'],
      notes:[
        { kind:'note', title:'问题 / 我们想解决什么', text:'只用一句话写下真正的问题。越具体，越容易想到好点子。', tone:'ink', size:'md', x:7, y:8, rot:-1.1 },
        { kind:'note', title:'已知 / 已经确定的事实', text:'我们手上有什么资源、限制和经验？先把确定的信息放在这里。', tone:'paper', size:'md', x:52, y:8, rot:1.0 },
        { kind:'note', title:'如果 / 大胆一点的假设', text:'如果没有预算、时间或技术限制，我们会怎么做？先不评判，把想法都记下来。', tone:'mist', size:'md', x:7, y:50, rot:1.2 },
        { kind:'check', title:'下一步 / 最小行动', items:[{text:'挑一个最想验证的想法',done:false},{text:'用 30 分钟做一个粗糙原型',done:false},{text:'找一个人听听反馈',done:false}], tone:'glass', size:'md', x:52, y:50, rot:-1.2 }
      ]
    },
    review: {
      name:'周复盘', icon:'clock', meta:'4 张便签 · 复盘习惯', desc:'用四张便签回顾这一周：做得好的、可以更好的、下周重点，以及给自己的提醒。', preview:['做得好','可以更好','下周重点'],
      notes:[
        { kind:'note', title:'本周做得好的', text:'写下 3 件值得肯定的小事，不论大小。具体到“我做了什么”。', tone:'ink', size:'md', x:7, y:8, rot:-1.3 },
        { kind:'note', title:'还可以更好', text:'哪一件事卡住了？如果重来一次，下一次会从哪里开始调整？', tone:'paper', size:'md', x:52, y:8, rot:1.1 },
        { kind:'check', title:'下周最重要的 3 件事', items:[{text:'完成最重要的一件作品任务',done:false},{text:'补齐一个最薄弱的知识点',done:false},{text:'留出一次运动和休息',done:false}], tone:'mist', size:'md', x:7, y:50, rot:1.0 },
        { kind:'quote', title:'给自己的提醒', text:'慢一点没关系，只要方向是对的。', source:'Weekly Note', tone:'glass', size:'md', x:52, y:50, rot:-1.4 }
      ]
    },
    reading: {
      name:'阅读笔记', icon:'read', meta:'3 张便签 · 输入到输出', desc:'把一本书拆成“核心观点、关键摘录、我的行动”，让阅读真正留下来。', preview:['核心观点','关键摘录','我的行动'],
      notes:[
        { kind:'note', title:'核心观点 / 作者想解决什么', text:'合上书，用自己的话复述作者最想表达的一件事。卡住了，就回到目录再看一遍。', tone:'ink', size:'lg', x:6, y:10, rot:-1.2 },
        { kind:'quote', title:'关键摘录', text:'把最打动你的一段话抄在这里，并写下它为什么重要。', source:'书名 / 章节', tone:'paper', size:'md', x:54, y:8, rot:1.2 },
        { kind:'check', title:'我的行动 / 读完要做什么', items:[{text:'把核心观点讲给一个朋友听',done:false},{text:'在自己的项目里试用一次',done:false},{text:'一周后回看这条笔记',done:false}], tone:'mist', size:'md', x:54, y:50, rot:-1.0 }
      ]
    }
  };
  function orbitTemplateDialogHTML(){
    const board = orbitActiveBoard();
    const cards = Object.keys(ORBIT_TEMPLATES).map((id) => {
      const t = ORBIT_TEMPLATES[id];
      return `<button class="ob-tpl-card" type="button" data-ob-template="${id}" aria-label="套用模板：${esc(t.name)}">
        <span class="ob-tpl-top"><span class="ob-tpl-ic">${icon(t.icon)}</span><span class="ob-tpl-name"><b>${esc(t.name)}</b><small>${esc(t.meta)}</small></span></span>
        <p>${esc(t.desc)}</p>
        <span class="ob-tpl-prev" aria-hidden="true">${t.preview.map(() => '<i></i>').join('')}</span>
      </button>`;
    }).join('');
    return `<div class="ob-dialog-layer" data-ob-dialog-layer>
      <div class="ob-dialog-mask" data-ob-act="close-dialog"></div>
      <section class="ob-dialog ob-tpl-dialog" role="dialog" aria-modal="true" aria-label="灵感模板">
        <div class="ob-dialog-head"><div><span class="ob-dialog-kicker">TEMPLATES · 灵感模板</span><h2>从一个好框架开始</h2></div><button class="ob-dialog-x" type="button" data-ob-act="close-dialog" aria-label="关闭">${icon('close')}</button></div>
        <div class="ob-tpl-list">${cards}</div>
        <div class="ob-tpl-foot"><span>${icon('info')} 会新建一块画布并自动排好便签 · 可随时删除</span><button class="ob-ghost-btn" type="button" data-ob-act="close-dialog">取消</button></div>
      </section>
    </div>`;
  }
  function orbitOpenTemplateDialog(){
    orbitDialog = { type:'template' };
    orbitRenderDialog();
    const first = orbitRoot ? $('.ob-tpl-card', orbitRoot) : null;
    if (first) setTimeout(() => { try { first.focus({ preventScroll:true }); } catch (e) {} }, 30);
  }
  function orbitApplyTemplate(id){
    const tpl = ORBIT_TEMPLATES[id];
    if (!tpl) return;
    const now = Date.now();
    const bicon = { quadrant:'edit', brainstorm:'bulb', review:'check-circle', reading:'edit' }[id] || 'bulb';
    orbitSnapshot('套用「' + tpl.name + '」模板');
    const board = { id: orbitUid('b'), name: tpl.name + ' · 模板', icon: bicon, desc: tpl.desc.slice(0, 40), notes: [], createdAt: now, updatedAt: now };
    let z = 0;
    tpl.notes.forEach((spec) => {
      const note = orbitNewNote(spec.kind, board, { x: spec.x, y: spec.y });
      note.id = orbitUid('n');
      note.title = spec.title;
      note.text = spec.text || '';
      note.source = spec.source || (spec.kind === 'quote' ? '模板 · ' + tpl.name : '');
      note.tone = spec.tone || 'paper';
      note.size = spec.size || 'md';
      note.rot = spec.rot || 0;
      note.x = clamp(spec.x, 2, 84); note.y = clamp(spec.y, 2, 84);
      note.z = ++z;
      note.items = Array.isArray(spec.items) ? spec.items.map((it) => ({ id: orbitUid('it'), text: it.text, done: !!it.done })) : [];
      note.createdAt = now; note.updatedAt = now;
      board.notes.push(note);
    });
    orbitState.boards.push(board);
    orbitState.activeBoardId = board.id;
    orbitState.autoLayout = false;
    orbitFilter = 'all'; orbitSearch = ''; orbitSelectionId = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0; orbitSheetOpen = false;
    orbitCloseDialog();
    orbitSave();
    orbitRepaint(true);
    showToast(`已创建「${tpl.name}」画布 · ${tpl.notes.length} 张便签已排好`, 2600, 'check');
  }
  function orbitDialogHTML() {
    if (!orbitDialog) return '';
    if (orbitDialog.type === 'template') return orbitTemplateDialogHTML();
    if (orbitDialog.type !== 'board') return '';
    const d = orbitDialog;
    const isEdit = !!d.boardId;
    const iconBtns = ORBIT_BOARD_ICONS.map((ic) => `<button type="button" class="${d.icon === ic ? 'is-active' : ''}" data-ob-board-icon="${ic}" aria-label="画布图标 ${ic}">${icon(ic)}</button>`).join('');
    return `<div class="ob-dialog-layer" data-ob-dialog-layer>
      <div class="ob-dialog-mask" data-ob-act="close-dialog"></div>
      <form class="ob-dialog" data-ob-board-form role="dialog" aria-modal="true" aria-label="${isEdit ? '编辑画布' : '新建画布'}" novalidate autocomplete="off">
        <div class="ob-dialog-head"><div><span class="ob-dialog-kicker">${isEdit ? 'EDIT BOARD' : 'NEW BOARD'}</span><h2>${isEdit ? '编辑画布信息' : '新建一块画布'}</h2></div><button class="ob-dialog-x" type="button" data-ob-act="close-dialog" aria-label="关闭">${icon('close')}</button></div>
        <label class="ob-field"><span>画布名称</span><input class="ob-input ob-input-title" type="text" data-ob-board-name maxlength="20" value="${esc(d.name)}" placeholder="例如：周末灵感" autocomplete="off"></label>
        <div class="ob-field"><span>画布图标</span><div class="ob-icon-pick">${iconBtns}</div></div>
        <label class="ob-field"><span>一句话描述 <em>可选</em></span><input class="ob-input" type="text" data-ob-board-desc maxlength="40" value="${esc(d.desc)}" placeholder="这块画布准备收集什么？" autocomplete="off"></label>
        <div class="ob-dialog-foot"><small>保存在本机浏览器 · 自动同步</small><div><button class="ob-ghost-btn" type="button" data-ob-act="close-dialog">取消</button><button class="ob-btn ob-btn-dark" type="submit">${isEdit ? '保存修改' : '创建画布'}</button></div></div>
      </form>
    </div>`;
  }
  function orbitRenderDialog() {
    if (!orbitRoot) return;
    $$('.ob-dialog-layer', orbitRoot).forEach((el) => el.remove());
    if (!orbitDialog) return;
    orbitRoot.insertAdjacentHTML('beforeend', orbitDialogHTML());
  }
  function orbitCloseDialog() {
    orbitDialog = null;
    if (orbitRoot) $$('.ob-dialog-layer', orbitRoot).forEach((el) => el.remove());
  }

  /* ---------- search ---------- */
  function orbitNoteHaystack(n, b) {
    const pal = orbitPalette(n.palette);
    const paletteText = n.kind === 'palette' ? (pal.name + ' ' + pal.desc) : '';
    const sourceText = n.kind === 'quote' ? n.source : '';
    const itemsText = n.kind === 'check' ? (n.items || []).map((i) => i.text).join(' ') : '';
    return [n.title, n.text, sourceText, paletteText, itemsText, b ? b.name : '', ORBIT_TYPE_META[n.kind] ? ORBIT_TYPE_META[n.kind].name : ''].join(' ').toLowerCase();
  }
  function orbitHighlightText(text, q) {
    const raw = String(text == null ? '' : text);
    const needle = q.toLowerCase();
    if (!needle) return esc(raw);
    const lower = raw.toLowerCase();
    let out = '', i = 0;
    while (i < raw.length) {
      const at = lower.indexOf(needle, i);
      if (at < 0) { out += esc(raw.slice(i)); break; }
      out += esc(raw.slice(i, at)) + '<mark>' + esc(raw.slice(at, at + needle.length)) + '</mark>';
      i = at + needle.length;
    }
    return out;
  }
  function orbitSearchMatches(q) {
    const needle = String(q || '').trim().toLowerCase();
    if (!needle) return [];
    const out = [];
    for (const b of orbitState.boards) {
      for (const n of b.notes) {
        if (orbitNoteHaystack(n, b).includes(needle)) out.push({ board: b, note: n });
      }
    }
    out.sort((a, b) => b.note.updatedAt - a.note.updatedAt);
    return out;
  }
  function orbitSearchPopHTML(results, q) {
    if (!q) return '';
    if (!results.length) return `<div class="ob-sp-empty">${icon('search')}<b>没有找到相关灵感</b><small>换个关键词，或试试「清单」「灰阶」「雨」…</small></div>`;
    const rows = results.slice(0, 8).map(({ board, note }) => {
      const meta = ORBIT_TYPE_META[note.kind];
      let snippet = note.text || note.source || '';
      if (!snippet && note.kind === 'check') snippet = note.items.map((i) => i.text).join(' / ');
      if (!snippet && note.kind === 'palette') snippet = orbitPalette(note.palette).name + ' · ' + orbitPalette(note.palette).desc;
      snippet = snippet.replace(/\s+/g, ' ').slice(0, 46);
      return `<button type="button" class="ob-sp-item" data-ob-result-board="${esc(board.id)}" data-ob-result-note="${esc(note.id)}"><span class="ob-sp-ic">${icon(meta.icon)}</span><span class="ob-sp-txt"><b>${orbitHighlightText(note.title, q)}</b><small>${esc(board.name)} · ${meta.name}${snippet ? ' · ' + orbitHighlightText(snippet, q) : ''}</small></span>${icon('arrow-up-right')}</button>`;
    }).join('');
    const countText = results.length > 8 ? `${results.length} 条结果 · 显示前 8 条` : `${results.length} 条结果`;
    return `<div class="ob-sp-head"><span>跨画布搜索</span><em>${countText}</em></div>${rows}`;
  }
  function orbitApplySearchClasses() {
    if (!orbitRoot) return;
    const q = orbitSearch.trim().toLowerCase();
    const board = orbitActiveBoard();
    $$('.ob-note', orbitRoot).forEach((el) => {
      const n = board.notes.find((x) => x.id === el.dataset.noteId);
      const match = !!(q && n && orbitNoteHaystack(n, board).includes(q));
      el.classList.toggle('is-match', match);
      el.classList.toggle('is-dimmed', !!q && !match);
    });
  }
  function orbitUpdateSearchUI() {
    if (!orbitRoot) return;
    const q = orbitSearch.trim().toLowerCase();
    const inp = $('[data-ob-search]', orbitRoot);
    const pop = $('[data-ob-search-pop]', orbitRoot);
    const clearBtn = $('[data-ob-search-clear]', orbitRoot);
    if (clearBtn) clearBtn.hidden = !orbitSearch;
    if (!q) {
      if (pop) { pop.hidden = true; pop.innerHTML = ''; }
      if (inp) inp.value = orbitSearch;
      if (orbitRoot) $$('.ob-note', orbitRoot).forEach((el) => el.classList.remove('is-match', 'is-dimmed'));
      return;
    }
    const results = orbitSearchMatches(q);
    if (pop) { pop.innerHTML = orbitSearchPopHTML(results, q); pop.hidden = false; pop.scrollTop = 0; }
    orbitApplySearchClasses();
  }
  function orbitClearSearch(refocus) {
    orbitSearch = '';
    if (!orbitRoot) return;
    const inp = $('[data-ob-search]', orbitRoot);
    if (inp) { inp.value = ''; if (refocus) inp.focus(); }
    const pop = $('[data-ob-search-pop]', orbitRoot);
    if (pop) { pop.hidden = true; pop.innerHTML = ''; }
    const clearBtn = $('[data-ob-search-clear]', orbitRoot);
    if (clearBtn) clearBtn.hidden = true;
    $$('.ob-note', orbitRoot).forEach((el) => el.classList.remove('is-match', 'is-dimmed'));
  }
  function orbitOpenSearchResult(boardId, noteId) {
    const targetBoard = orbitState.boards.find((b) => b.id === boardId);
    if (!targetBoard || !targetBoard.notes.some((n) => n.id === noteId)) return;
    orbitSearch = '';
    orbitFilter = 'all';
    orbitSelectionId = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false;
    orbitDialog = null;
    if (orbitState.activeBoardId !== boardId) orbitState.activeBoardId = boardId;
    orbitInspectOpen = true;
    orbitSave();
    orbitRepaint(true);
    requestAnimationFrame(() => { if (orbitRoot) orbitSelect(noteId, { pulse: true, front: true, focusTitle: false }); });
  }

  /* ---------- selection / inspector / attrs ---------- */
  function orbitUpdateAttrs() {
    if (!orbitRoot) return;
    orbitRoot.dataset.inspector = orbitInspectOpen ? 'on' : 'off';
    orbitRoot.dataset.sheet = orbitSheetOpen ? 'on' : 'off';
    orbitRoot.dataset.board = orbitState.activeBoardId;
  }
  function orbitApplySelectionDom() {
    if (!orbitRoot) return;
    $$('.ob-note', orbitRoot).forEach((el) => el.classList.toggle('is-selected', el.dataset.noteId === orbitSelectionId));
  }
  function orbitRefreshInspector() {
    if (!orbitRoot) return;
    const insp = $('.ob-inspector', orbitRoot);
    if (!insp) return;
    const note = orbitSelectedNote();
    const key = note ? 'n:' + note.id : 'ov:' + orbitState.activeBoardId;
    const old = $('.ob-insp-scroll', insp);
    const oldTop = old ? old.scrollTop : 0;
    insp.innerHTML = note ? orbitEditorHTML(note) : orbitOverviewHTML();
    const sc = $('.ob-insp-scroll', insp);
    if (sc) sc.scrollTop = (key === orbitInspKey) ? oldTop : 0;
    orbitInspKey = key;
  }
  function orbitNoteEl(id) {
    return orbitRoot ? orbitRoot.querySelector('.ob-note[data-note-id="' + id + '"]') : null;
  }
  function orbitRefreshNote(note) {
    if (!orbitRoot || !note) return;
    const el = orbitNoteEl(note.id);
    if (!el) return;
    const board = orbitActiveBoard();
    let idx = orbitVisibleNotes(board).findIndex((x) => x.id === note.id);
    if (idx < 0) idx = 0;
    el.outerHTML = orbitNoteHTML(note, idx);
    if (orbitState.autoLayout && orbitZoom <= 1.001) orbitAutoLayoutSeeds();
    if (orbitSearch) orbitApplySearchClasses();
  }
  function orbitSelect(id, opts) {
    const note = id ? orbitFindNote(id) : null;
    const valid = note && note.id && (orbitBoardOfNote(note.id) === orbitActiveBoard());
    orbitSelectionId = valid ? note.id : '';
    if (valid) {
      if (opts && opts.front) {
        const board = orbitBoardOfNote(note.id);
        note.z = orbitMaxZ(board) + 1;
        const el = orbitNoteEl(note.id);
        if (el) el.style.zIndex = String(note.z);
        orbitSave();
      }
      if (!orbitCompact()) orbitInspectOpen = true;
      else if (!opts || opts.openSheet !== false) orbitSheetOpen = true;
      else orbitInspectOpen = true;
    } else {
      orbitSheetOpen = false;
    }
    orbitApplySelectionDom();
    orbitRefreshInspector();
    orbitUpdateAttrs();
    if (valid && opts && opts.focusTitle) {
      setTimeout(() => {
        if (!orbitRoot) return;
        const inp = $('[data-ob-field="title"]', orbitRoot);
        if (inp && inp.offsetParent !== null) {
          try { inp.focus({ preventScroll: true }); } catch (err) { inp.focus(); }
          try { inp.select(); } catch (err) {}
        }
      }, 60);
    }
    if (valid && opts && opts.pulse) {
      setTimeout(() => {
        const el = orbitNoteEl(note.id);
        if (el) { el.classList.add('is-pulse'); setTimeout(() => el.classList.remove('is-pulse'), 660); }
      }, 80);
    }
  }
  function orbitCloseInspector() {
    orbitSelectionId = '';
    orbitSheetOpen = false;
    if (!orbitCompact()) orbitInspectOpen = false;
    orbitApplySelectionDom();
    orbitRefreshInspector();
    orbitUpdateAttrs();
  }
  function orbitToggleInspector() {
    if (orbitCompact()) {
      if (orbitSheetOpen) { orbitSheetOpen = false; }
      else { orbitSheetOpen = true; orbitInspectOpen = true; orbitRefreshInspector(); }
      orbitUpdateAttrs();
      return;
    }
    orbitInspectOpen = !orbitInspectOpen;
    if (orbitInspectOpen) orbitRefreshInspector();
    orbitUpdateAttrs();
  }

  /* ---------- history ---------- */
  function orbitRefreshHistoryButtons() {
    if (!orbitRoot) return;
    const undoBtn = $('[data-ob-act="undo"]', orbitRoot);
    const redoBtn = $('[data-ob-act="redo"]', orbitRoot);
    if (undoBtn) undoBtn.disabled = !orbitUndoStack.length;
    if (redoBtn) redoBtn.disabled = !orbitRedoStack.length;
  }
  function orbitSnapshot(label) {
    orbitUndoStack.push({ label: label || '操作', data: JSON.stringify({ boards: orbitState.boards, activeBoardId: orbitState.activeBoardId, autoLayout: !!orbitState.autoLayout }) });
    if (orbitUndoStack.length > 24) orbitUndoStack.shift();
    orbitRedoStack = [];
    orbitRefreshHistoryButtons();
  }
  function orbitRestoreSnapshot(data) {
    let parsed = null;
    try { parsed = JSON.parse(data); } catch (err) { parsed = null; }
    if (!parsed) return;
    const cleaned = orbitSanitizeState(parsed);
    orbitState.boards = cleaned.boards;
    orbitState.activeBoardId = cleaned.activeBoardId;
    orbitState.autoLayout = cleaned.autoLayout;
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = ''; orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false; orbitInspectOpen = true; orbitResetArmed = false; orbitBoardDeleteArmed = false; orbitDialog = null;
    orbitSave();
    orbitRepaint(true);
  }
  function orbitUndo() {
    if (!orbitUndoStack.length) { showToast('没有可以撤销的操作', 1800, 'info'); return; }
    const cur = JSON.stringify({ boards: orbitState.boards, activeBoardId: orbitState.activeBoardId, autoLayout: !!orbitState.autoLayout });
    const snap = orbitUndoStack.pop();
    orbitRedoStack.push({ label: snap.label, data: cur });
    orbitRefreshHistoryButtons();
    orbitRestoreSnapshot(snap.data);
    showToast('已撤销 · ' + snap.label, 2000, 'undo');
  }
  function orbitRedo() {
    if (!orbitRedoStack.length) { showToast('没有可以重做的操作', 1800, 'info'); return; }
    const cur = JSON.stringify({ boards: orbitState.boards, activeBoardId: orbitState.activeBoardId, autoLayout: !!orbitState.autoLayout });
    const snap = orbitRedoStack.pop();
    orbitUndoStack.push({ label: snap.label, data: cur });
    orbitRefreshHistoryButtons();
    orbitRestoreSnapshot(snap.data);
    showToast('已重做 · ' + snap.label, 2000, 'refresh');
  }

  /* ---------- repaint / transform / clamp ---------- */
  function orbitShortStage(root) {
    const stage = $('.ob-stage', root);
    if (!stage) return false;
    const sh = stage.clientHeight, sw = stage.clientWidth;
    return sh > 0 && sh < 492 && sw >= 320;
  }
  function orbitSyncStageMode() {
    const root = orbitRoot; if (!root || !root.isConnected) return;
    const shortMode = orbitShortStage(root);
    if (root.classList.contains('ob-short') !== shortMode) root.classList.toggle('ob-short', shortMode);
  }
  function orbitStageHealthy(items, sw, sh, dockReserve) {
    const boxes = [];
    for (const it of items) {
      const l = (it.n.x / 100) * sw, t = (it.n.y / 100) * sh;
      const r = l + it.w, b = t + it.h;
      if (l < 1 || t < 1 || r > sw - 1 || b > sh - dockReserve + 2) return false;
      boxes.push({ l, t, r, b });
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l);
        const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        if (ox > -7 && oy > -5) return false;
      }
    }
    return true;
  }
  function orbitAutoLayoutSeeds() {
    const root = orbitRoot;
    if (!root || !root.isConnected || !orbitState || !orbitState.autoLayout) return;
    if (orbitFilter !== 'all' || orbitSearch || orbitZoom > 1.001) return;
    const stage = $('.ob-stage', root); if (!stage) return;
    const sw = stage.clientWidth, sh = stage.clientHeight;
    if (sw < 120 || sh < 150) return;
    orbitSyncStageMode();
    const shortMode = root.classList.contains('ob-short');
    const notes = orbitVisibleNotes(orbitActiveBoard()); if (!notes.length) return;
    const elMap = new Map();
    $$('.ob-note', stage).forEach((el) => elMap.set(el.dataset.noteId, el));
    const items = [];
    for (const n of notes) {
      const el = elMap.get(n.id); if (!el) return;
      items.push({ n, el, w: el.offsetWidth, h: el.offsetHeight });
    }
    const dockReserve = orbitCompact() ? 54 : 60;
    if (!shortMode && orbitStageHealthy(items, sw, sh, dockReserve)) return;
    const touchLayout = orbitCompact() || sw < 450;
    const padX = shortMode ? 10 : (touchLayout ? 12 : 18);
    const topPad = shortMode ? 10 : (touchLayout ? 14 : 42);
    const bottomPad = 10;
    const gapX = shortMode ? 10 : (touchLayout ? 10 : 20);
    const gapY = shortMode ? 10 : (touchLayout ? 12 : 18);
    const availW = Math.max(100, sw - padX * 2);
    const availH = Math.max(70, sh - topPad - dockReserve - bottomPad);
    const maxW = Math.max(...items.map((i) => i.w));
    let colCap = 1;
    if (items.length > 1 && availW >= maxW * 2 + gapX) colCap = 2;
    if (items.length > 2 && availW >= maxW * 3 + gapX * 2) colCap = 3;
    if (!shortMode) colCap = Math.min(colCap, 2);
    const gapsFor = (arr, gy) => arr.reduce((s, it) => s + it.h, 0) + Math.max(0, arr.length - 1) * gy;
    let gy = gapY;
    let columns = null;
    const greedy = (count) => {
      const cols = Array.from({ length: count }, () => []);
      items.slice().sort((a, b) => (b.h - a.h) || (a.n.y - b.n.y) || (a.n.x - b.n.x)).forEach((it) => {
        let ci = 0, best = Infinity;
        for (let c = 0; c < count; c++) { const hgt = gapsFor(cols[c], 1); if (hgt < best - 0.5) { best = hgt; ci = c; } }
        cols[ci].push(it);
      });
      return cols;
    };
    if (colCap >= 3) {
      columns = greedy(3);
    } else if (colCap === 2) {
      const left = [], right = [];
      items.slice().sort((a, b) => (a.n.y - b.n.y) || (a.n.x - b.n.x)).forEach((it) => {
        if (it.n.x < 50) left.push(it); else right.push(it);
      });
      if (left.length && right.length && gapsFor(left, gapY) <= availH && gapsFor(right, gapY) <= availH) columns = [left, right];
      else columns = greedy(2);
    } else {
      columns = [items.slice().sort((a, b) => (a.n.y - b.n.y) || (a.n.x - b.n.x))];
    }
    let maxColH = Math.max(...columns.map((arr) => gapsFor(arr, gy)));
    while (maxColH > availH && gy > 4) {
      gy = Math.max(4, gy - 2);
      maxColH = Math.max(...columns.map((arr) => gapsFor(arr, gy)));
    }
    const cols = columns.length;
    const slotW = (availW - gapX * (cols - 1)) / cols;
    let changed = false;
    for (let c = 0; c < cols; c++) {
      let y = topPad;
      for (const it of columns[c]) {
        let xPx = padX + c * (slotW + gapX) + Math.max(0, (slotW - it.w) / 2);
        xPx = Math.max(0, Math.min(xPx, sw - it.w - 2));
        const yPx = Math.max(topPad, Math.min(y, sh - dockReserve - it.h));
        const xPct = +clamp((xPx / sw) * 100, 1, 94).toFixed(2);
        const yPct = +clamp((yPx / sh) * 100, 1, 94).toFixed(2);
        if (Math.abs(it.n.x - xPct) > 0.02 || Math.abs(it.n.y - yPct) > 0.02) changed = true;
        it.n.x = xPct; it.n.y = yPct;
        it.el.style.left = xPct + '%'; it.el.style.top = yPct + '%';
        y += it.h + gy;
      }
    }
    if (changed) orbitSave();
  }
  function orbitRepaint(animate) {
    const root = orbitRoot;
    if (!root || !root.isConnected) return;
    root.classList.toggle('ob-anim', !!animate);
    clearTimeout(orbitAnimTimer);
    if (animate) orbitAnimTimer = setTimeout(() => { if (orbitRoot === root) root.classList.remove('ob-anim'); }, 540);
    root.dataset.inspector = orbitInspectOpen ? 'on' : 'off';
    root.dataset.sheet = orbitSheetOpen ? 'on' : 'off';
    root.dataset.board = orbitState.activeBoardId;
    orbitInspKey = '';
    root.innerHTML = orbitAppHTML();
    root.scrollTop = 0; root.scrollLeft = 0;
    if (orbitDialog) orbitRenderDialog();
    orbitSyncStageMode();
    orbitAutoLayoutSeeds();
    requestAnimationFrame(() => {
      if (orbitRoot !== root) return;
      orbitClampAllNotesToStage(true);
      orbitUpdateAttrs();
    });
  }
  function orbitClampPan() {
    if (!orbitRoot) return;
    const stage = $('.ob-stage', orbitRoot);
    if (!stage) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (w < 10 || h < 10) return;
    const maxX = -(orbitZoom - 1) * w, maxY = -(orbitZoom - 1) * h;
    orbitPanX = clamp(orbitPanX, Math.min(0, maxX), 0);
    orbitPanY = clamp(orbitPanY, Math.min(0, maxY), 0);
  }
  function orbitApplyTransform(animate) {
    if (!orbitRoot) return;
    const world = $('[data-ob-world]', orbitRoot);
    if (!world) return;
    if (animate) {
      world.classList.add('is-easing');
      clearTimeout(orbitEaseTimer);
      orbitEaseTimer = setTimeout(() => { if (orbitRoot) { const w = $('[data-ob-world]', orbitRoot); if (w) w.classList.remove('is-easing'); } }, 280);
    }
    world.style.transform = `translate3d(${orbitPanX}px,${orbitPanY}px,0) scale(${orbitZoom})`;
    const pct = Math.round(orbitZoom * 100) + '%';
    const lbl = $('[data-ob-zoom-label]', orbitRoot);
    if (lbl) lbl.textContent = pct;
    const stamp = $('[data-ob-stamp-zoom]', orbitRoot);
    if (stamp) stamp.textContent = pct;
    const outBtn = $('[data-ob-act="zoom-out"]', orbitRoot);
    const inBtn = $('[data-ob-act="zoom-in"]', orbitRoot);
    if (outBtn) outBtn.disabled = orbitZoom <= 1.001;
    if (inBtn) inBtn.disabled = orbitZoom >= 1.599;
  }
  function orbitSetZoom(z, anchorX, anchorY, animate) {
    if (!orbitRoot) return;
    const stage = $('.ob-stage', orbitRoot);
    if (!stage) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (w < 10 || h < 10) return;
    const old = orbitZoom;
    const next = clamp(Math.round(z * 100) / 100, 1, 1.6);
    if (Math.abs(next - old) < 0.001) return;
    const px = anchorX == null ? w / 2 : anchorX;
    const py = anchorY == null ? h / 2 : anchorY;
    const layerX = (px - orbitPanX) / old;
    const layerY = (py - orbitPanY) / old;
    orbitZoom = next;
    orbitPanX = px - layerX * next;
    orbitPanY = py - layerY * next;
    if (next <= 1.001) { orbitZoom = 1; orbitPanX = 0; orbitPanY = 0; }
    orbitClampPan();
    orbitApplyTransform(animate);
  }
  function orbitZoomStep(dir) {
    if (!orbitRoot) return;
    if (dir < 0 && orbitZoom <= 1.001) { showToast('已经是 100% 适应视图', 1600, 'info'); return; }
    if (dir > 0 && orbitZoom >= 1.599) { showToast('已放大到最大 160%', 1600, 'info'); return; }
    orbitSetZoom(orbitZoom * (dir > 0 ? 1.15 : 1 / 1.15), null, null, true);
  }
  function orbitDockGuard() {
    return (orbitRoot && orbitRoot.clientWidth <= 430) ? 50 : 58;
  }
  function orbitClampAllNotesToStage(save) {
    if (!orbitRoot) return;
    if (orbitDrag || orbitPinch) return;
    const stage = $('.ob-stage', orbitRoot);
    if (!stage) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (w < 10 || h < 10) return;
    const board = orbitActiveBoard();
    const dockGuard = orbitDockGuard();
    let changed = false;
    $$('.ob-note', orbitRoot).forEach((el) => {
      const n = board.notes.find((x) => x.id === el.dataset.noteId);
      if (!n) return;
      const nw = el.offsetWidth, nh = el.offsetHeight;
      const maxX = Math.max(1, (w - nw - 2) / w * 100);
      const maxY = Math.max(1, (h - nh - dockGuard) / h * 100);
      const nx = clamp(n.x, 0.5, maxX);
      const ny = clamp(n.y, 0.5, maxY);
      if (Math.abs(nx - n.x) > 0.01 || Math.abs(ny - n.y) > 0.01) {
        n.x = +nx.toFixed(2); n.y = +ny.toFixed(2);
        el.style.left = n.x + '%'; el.style.top = n.y + '%';
        changed = true;
      }
    });
    if (changed && save) orbitSave();
  }

  /* ---------- board / filter / note actions ---------- */
  function orbitSwitchBoard(id) {
    const b = orbitState.boards.find((x) => x.id === id);
    if (!b || id === orbitState.activeBoardId) return;
    orbitCancelInteraction();
    orbitState.activeBoardId = id;
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false; orbitInspectOpen = true;
    orbitResetArmed = false; orbitBoardDeleteArmed = false; orbitDialog = null;
    orbitSave();
    orbitRepaint(true);
  }
  function orbitSetFilter(f) {
    if (f !== 'all' && !ORBIT_TYPES.includes(f)) return;
    if (f === orbitFilter) return;
    orbitCancelInteraction();
    orbitFilter = f;
    orbitSelectionId = '';
    orbitSheetOpen = false;
    orbitResetArmed = false; orbitBoardDeleteArmed = false;
    orbitRepaint(true);
  }
  function orbitFreeBoardSlotIndex(board) { return orbitFreeSlot(board); }
  function orbitNewNote(kind, board, pos) {
    const count = board.notes.length;
    const slot = orbitFreeSlot(board);
    const defaultTitle = kind === 'note' ? '新的灵感' : kind === 'check' ? '待办清单' : kind === 'palette' ? '今日色阶' : '随手摘录';
    return {
      id: orbitUid('n'), kind, title: defaultTitle, text: '', source: kind === 'quote' ? '随手记' : '',
      palette: ORBIT_PALETTES[count % ORBIT_PALETTES.length].id,
      items: kind === 'check' ? [{ id: orbitUid('it'), text: '第一件小事', done: false }] : [],
      tone: kind === 'quote' ? 'ink' : 'paper', size: 'md',
      rot: Number((((count % 5) - 2) * 0.9).toFixed(1)),
      x: pos ? clamp(pos.x, 2, 84) : slot.x, y: pos ? clamp(pos.y, 2, 84) : slot.y,
      z: orbitMaxZ(board) + 1, locked: false, createdAt: Date.now(), updatedAt: Date.now()
    };
  }
  function orbitAddNote(kind, pos) {
    if (!ORBIT_TYPE_META[kind]) kind = 'note';
    const board = orbitActiveBoard();
    const meta = ORBIT_TYPE_META[kind];
    orbitSnapshot('新建' + meta.name);
    orbitState.autoLayout = false;
    const note = orbitNewNote(kind, board, pos);
    board.notes.push(note);
    board.updatedAt = note.updatedAt;
    if (orbitFilter !== 'all' && orbitFilter !== kind) orbitFilter = 'all';
    orbitSearch = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false;
    orbitSave();
    orbitRepaint(true);
    orbitSelect(note.id, { focusTitle: !orbitCompact() });
    showToast(meta.name + '已贴上画布', 1800, 'check');
  }
  function orbitToggleCheck(noteId, itemId) {
    const note = orbitFindNote(noteId);
    if (!note || note.kind !== 'check') return;
    const it = note.items.find((i) => i.id === itemId);
    if (!it) return;
    orbitSnapshot('勾选清单');
    it.done = !it.done;
    note.updatedAt = Date.now();
    orbitSave();
    orbitRefreshNote(note);
    orbitRefreshInspector();
  }
  function orbitCopySwatch(c) {
    copyText(c);
    showToast('已复制色值 ' + String(c).toUpperCase(), 1700, 'copy');
  }
  function orbitSetTone(tone) {
    if (!ORBIT_TONES.includes(tone)) return;
    const note = orbitSelectedNote(); if (!note || note.tone === tone) return;
    orbitSnapshot('调整纸张');
    note.tone = tone; note.updatedAt = Date.now(); orbitSave();
    orbitRefreshNote(note); orbitRefreshInspector();
  }
  function orbitSetSize(size) {
    if (!ORBIT_SIZES.includes(size)) return;
    const note = orbitSelectedNote(); if (!note || note.size === size) return;
    orbitSnapshot('调整尺寸');
    note.size = size; note.updatedAt = Date.now();
    orbitRefreshNote(note); orbitClampAllNotesToStage(false); orbitSave(); orbitRefreshInspector();
  }
  function orbitSetPalette(pid) {
    if (!ORBIT_PALETTES.some((p) => p.id === pid)) return;
    const note = orbitSelectedNote(); if (!note || note.palette === pid) return;
    orbitSnapshot('更换色阶');
    note.palette = pid; note.updatedAt = Date.now(); orbitSave();
    orbitRefreshNote(note); orbitRefreshInspector();
  }
  function orbitToggleLock() {
    const note = orbitSelectedNote(); if (!note) return;
    orbitSnapshot(note.locked ? '解锁便签' : '锁定位置');
    orbitState.autoLayout = false;
    note.locked = !note.locked; note.updatedAt = Date.now(); orbitSave();
    orbitRefreshNote(note); orbitRefreshInspector();
    showToast(note.locked ? '已锁定位置 · 不会被误拖' : '已解锁位置', 1700, 'lock');
  }
  function orbitAddCheckItem(form) {
    const note = orbitSelectedNote();
    if (!note || note.kind !== 'check') return;
    const inp = $('[data-ob-item-new]', form);
    const text = String(inp ? inp.value : '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!text) { if (inp) inp.focus(); return; }
    if (note.items.length >= 12) { showToast('清单最多 12 项', 1800, 'info'); return; }
    orbitSnapshot('添加清单条目');
    note.items.push({ id: orbitUid('it'), text, done: false });
    note.updatedAt = Date.now(); orbitSave();
    orbitRefreshNote(note); orbitRefreshInspector();
    setTimeout(() => { if (orbitRoot) { const ni = $('[data-ob-item-new]', orbitRoot); if (ni) ni.focus(); } }, 30);
  }
  function orbitDeleteItem(itemId) {
    const note = orbitSelectedNote(); if (!note || note.kind !== 'check') return;
    const idx = note.items.findIndex((i) => i.id === itemId);
    if (idx < 0) return;
    orbitSnapshot('删除清单条目');
    note.items.splice(idx, 1); note.updatedAt = Date.now(); orbitSave();
    orbitRefreshNote(note); orbitRefreshInspector();
  }
  function orbitMoveNoteToBoard(boardId) {
    const note = orbitSelectedNote(); if (!note) return;
    const from = orbitActiveBoard();
    const to = orbitState.boards.find((b) => b.id === boardId);
    if (!to || to.id === from.id) return;
    orbitSnapshot('移动便签');
    orbitState.autoLayout = false;
    from.notes = from.notes.filter((n) => n.id !== note.id);
    const slot = orbitFreeSlot(to);
    note.x = slot.x; note.y = slot.y; note.z = orbitMaxZ(to) + 1; note.updatedAt = Date.now();
    to.notes.push(note); to.updatedAt = note.updatedAt;
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
    orbitSheetOpen = false; orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSave();
    orbitRepaint(true);
    showToast(`已移动到「${to.name}」`, 2200, 'check');
  }
  function orbitDuplicateSelected() {
    const note = orbitSelectedNote(); if (!note) { showToast('先选中一张便签', 1600, 'info'); return; }
    const board = orbitActiveBoard();
    orbitSnapshot('复制便签');
    orbitState.autoLayout = false;
    const copy = JSON.parse(JSON.stringify(note));
    copy.id = orbitUid('n');
    copy.items = (copy.items || []).map((it) => ({ id: orbitUid('it'), text: it.text, done: it.done }));
    copy.title = (note.title + ' 副本').slice(0, 32);
    copy.x = clamp(note.x + 4, 2, 88); copy.y = clamp(note.y + 4, 2, 84);
    copy.z = orbitMaxZ(board) + 1; copy.locked = false;
    copy.createdAt = Date.now(); copy.updatedAt = Date.now();
    board.notes.push(copy); board.updatedAt = copy.updatedAt;
    orbitSave();
    orbitRepaint(true);
    orbitSelect(copy.id, { focusTitle: false });
    showToast('已复制便签', 1800, 'check');
  }
  function orbitDeleteSelected() {
    const note = orbitSelectedNote(); if (!note) { showToast('先选中要删除的便签', 1600, 'info'); return; }
    const board = orbitActiveBoard();
    orbitSnapshot('删除便签');
    orbitState.autoLayout = false;
    board.notes = board.notes.filter((n) => n.id !== note.id);
    board.updatedAt = Date.now();
    orbitSelectionId = ''; orbitSheetOpen = false;
    orbitSave();
    orbitRepaint(true);
    showToast('已删除便签 · 可撤销', 2200, 'trash');
  }
  function orbitRandomPick() {
    const board = orbitActiveBoard();
    if (!board.notes.length) { showToast('这块画布还没有便签，先贴一张吧', 1900, 'info'); return; }
    const pick = board.notes[Math.floor(Math.random() * board.notes.length)];
    if (orbitFilter !== 'all') {
      orbitFilter = 'all';
      orbitSelectionId = '';
      orbitRepaint(true);
      requestAnimationFrame(() => { if (orbitRoot) orbitSelect(pick.id, { pulse: true, front: true, openSheet: false }); });
    } else {
      orbitSelect(pick.id, { pulse: true, front: true, openSheet: false });
    }
    showToast('抽到一张灵感 · ' + (pick.title || '未命名'), 2100, 'bulb');
  }
  function orbitTidy() {
    if (!orbitRoot) return;
    const board = orbitActiveBoard();
    const visible = orbitVisibleNotes(board);
    if (visible.length < 2) { showToast('至少两张便签才需要整理', 1800, 'info'); return; }
    const stage = $('.ob-stage', orbitRoot);
    if (!stage) return;
    orbitCancelInteraction();
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0; orbitApplyTransform(false);
    const W = stage.clientWidth, H = stage.clientHeight;
    if (W < 60 || H < 60) return;
    const shortMode = orbitShortStage(orbitRoot);
    const gap = 12, padX = 14, padTop = 14, padBottom = orbitCompact() ? 54 : 62;
    const availW = W - padX * 2;
    const elsNow = new Map();
    $$('.ob-note', stage).forEach((el) => elsNow.set(el.dataset.noteId, el));
    let maxNoteW = 0;
    visible.forEach((n) => { const el = elsNow.get(n.id); if (el) maxNoteW = Math.max(maxNoteW, el.offsetWidth); });
    let cols = availW >= 270 ? 2 : 1;
    if (shortMode && visible.length >= 4 && maxNoteW > 0 && availW >= maxNoteW * 3 + gap * 2) cols = 3;
    const colW = (availW - gap * (cols - 1)) / cols;
    const colH = new Array(cols).fill(padTop);
    const els = new Map();
    $$('.ob-note', stage).forEach((el) => els.set(el.dataset.noteId, el));
    const ordered = visible.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x));
    orbitSnapshot('整理排版');
    orbitState.autoLayout = false;
    const now = Date.now();
    ordered.forEach((n, i) => {
      const el = els.get(n.id);
      if (!el) return;
      const w = el.offsetWidth, h = el.offsetHeight;
      let ci = 0;
      for (let c = 1; c < cols; c++) if (colH[c] < colH[ci] - 0.5) ci = c;
      const xPx = padX + ci * (colW + gap) + Math.max(0, (colW - w) / 2);
      let yPx = colH[ci];
      const maxY = Math.max(padTop, H - padBottom - h);
      if (yPx > maxY) yPx = maxY;
      colH[ci] = Math.min(H - padBottom, yPx + h + gap);
      n.x = +clamp((xPx / W) * 100, 1, 93).toFixed(2);
      n.y = +clamp((yPx / H) * 100, 1, 93).toFixed(2);
      n.rot = i % 2 ? -1.2 : 1.2;
      n.z = 10 + i;
      n.updatedAt = now;
    });
    board.updatedAt = now;
    const world = $('[data-ob-world]', stage);
    if (world) world.classList.add('is-tidying');
    ordered.forEach((n) => {
      const el = els.get(n.id);
      if (!el) return;
      el.style.left = n.x + '%'; el.style.top = n.y + '%';
      el.style.zIndex = String(n.z);
      el.style.setProperty('--ob-rot', n.rot + 'deg');
    });
    orbitSelectionId = ''; orbitSheetOpen = false;
    orbitApplySelectionDom();
    orbitRefreshInspector();
    orbitUpdateAttrs();
    orbitSave();
    const stageNow = stage;
    setTimeout(() => { if (orbitRoot) { const w = $('[data-ob-world]', orbitRoot); if (w) w.classList.remove('is-tidying'); } }, 460);
    showToast(`已整理 ${visible.length} 张便签 · 可撤销`, 2200, 'check');
  }

  /* ---------- board management ---------- */
  function orbitOpenBoardDialog(mode, boardId) {
    if (orbitSearch) orbitClearSearch(false);
    let board = null;
    if (mode === 'edit') {
      board = boardId ? orbitState.boards.find((b) => b.id === boardId) : orbitActiveBoard();
      if (!board) return;
    }
    orbitDialog = board
      ? { type: 'board', boardId: board.id, name: board.name, icon: board.icon, desc: board.desc || '' }
      : { type: 'board', boardId: '', name: '', icon: 'bulb', desc: '' };
    orbitRenderDialog();
    setTimeout(() => {
      if (!orbitRoot) return;
      const inp = $('[data-ob-board-name]', orbitRoot);
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (err) { inp.focus(); } inp.select(); }
    }, 40);
  }
  function orbitSubmitBoardForm(form) {
    if (!orbitDialog || orbitDialog.type !== 'board') return;
    const nameEl = $('[data-ob-board-name]', form);
    const descEl = $('[data-ob-board-desc]', form);
    const name = String(nameEl ? nameEl.value : '').replace(/\s+/g, ' ').trim().slice(0, 20);
    if (!name) {
      if (nameEl) {
        nameEl.classList.remove('is-shake');
        void nameEl.offsetWidth;
        nameEl.classList.add('is-shake');
        nameEl.focus();
      }
      showToast('画布名称不能为空', 1800, 'info');
      return;
    }
    const desc = String(descEl ? descEl.value : '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const iconName = ORBIT_BOARD_ICONS.includes(orbitDialog.icon) ? orbitDialog.icon : 'bulb';
    const editing = orbitDialog.boardId;
    if (editing) {
      const board = orbitState.boards.find((b) => b.id === editing);
      if (!board) { orbitCloseDialog(); return; }
      orbitSnapshot('编辑画布');
      board.name = name; board.icon = iconName; board.desc = desc; board.updatedAt = Date.now();
      orbitDialog = null;
      orbitSave(); orbitRepaint(true);
      showToast('画布信息已更新', 1800, 'check');
      return;
    }
    orbitSnapshot('新建画布');
    const board = { id: orbitUid('b'), name, icon: iconName, desc, notes: [], createdAt: Date.now(), updatedAt: Date.now() };
    orbitState.boards.push(board);
    orbitState.activeBoardId = board.id;
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false; orbitInspectOpen = true; orbitDialog = null;
    orbitResetArmed = false; orbitBoardDeleteArmed = false;
    orbitSave(); orbitRepaint(true);
    showToast('已创建画布「' + name + '」', 2100, 'check');
  }
  function orbitDuplicateBoard() {
    const src = orbitActiveBoard();
    orbitSnapshot('复制画布');
    const now = Date.now();
    const copy = {
      id: orbitUid('b'), name: (src.name + ' 副本').slice(0, 20), icon: src.icon, desc: src.desc,
      createdAt: now, updatedAt: now,
      notes: src.notes.map((n) => {
        const c = JSON.parse(JSON.stringify(n));
        c.id = orbitUid('n');
        c.items = (c.items || []).map((it) => ({ id: orbitUid('it'), text: it.text, done: it.done }));
        c.x = clamp(c.x + 3, 2, 86); c.y = clamp(c.y + 3, 2, 84);
        c.createdAt = now; c.updatedAt = now;
        return c;
      })
    };
    const idx = orbitState.boards.findIndex((b) => b.id === src.id);
    orbitState.boards.splice(idx + 1, 0, copy);
    orbitState.activeBoardId = copy.id;
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false; orbitInspectOpen = true;
    orbitResetArmed = false; orbitBoardDeleteArmed = false;
    orbitSave(); orbitRepaint(true);
    showToast('已复制画布「' + copy.name + '」', 2100, 'check');
  }
  function orbitBoardDeleteClick() {
    const board = orbitActiveBoard();
    if (orbitState.boards.length <= 1) { showToast('至少保留一块画布', 1800, 'info'); return; }
    if (!orbitBoardDeleteArmed) {
      orbitBoardDeleteArmed = true;
      clearTimeout(orbitBoardDeleteTimer);
      orbitBoardDeleteTimer = setTimeout(() => { orbitBoardDeleteArmed = false; if (orbitRoot) orbitRefreshInspector(); }, 3200);
      orbitRefreshInspector();
      showToast('再次点击确认删除当前画布', 1900, 'info');
      return;
    }
    orbitBoardDeleteArmed = false;
    clearTimeout(orbitBoardDeleteTimer);
    orbitSnapshot('删除画布');
    const idx = orbitState.boards.findIndex((b) => b.id === board.id);
    orbitState.boards.splice(idx, 1);
    const next = orbitState.boards[Math.min(idx, orbitState.boards.length - 1)];
    orbitState.activeBoardId = next.id;
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false; orbitInspectOpen = true; orbitResetArmed = false;
    orbitSave(); orbitRepaint(true);
    showToast('已删除画布「' + board.name + '」· 可撤销', 2300, 'check');
  }
  function orbitResetClick() {
    if (!orbitResetArmed) {
      orbitResetArmed = true;
      clearTimeout(orbitResetTimer);
      orbitResetTimer = setTimeout(() => { orbitResetArmed = false; if (orbitRoot) orbitRefreshInspector(); }, 3200);
      orbitRefreshInspector();
      showToast('再次点击即可恢复初始画布', 1900, 'info');
      return;
    }
    orbitResetArmed = false;
    clearTimeout(orbitResetTimer);
    orbitSnapshot('恢复初始画布');
    orbitState = orbitDefaultState();
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitSheetOpen = false; orbitInspectOpen = true;
    orbitResetArmed = false; orbitBoardDeleteArmed = false; orbitDialog = null;
    orbitSave(); orbitRepaint(true);
    showToast('已恢复初始画布 · 可撤销', 2300, 'check');
  }

  /* ---------- export / import ---------- */
  function orbitExport() {
    const payload = {
      app: 'Orbit 灵感画布', owner: '朱嘉硕', exportedAt: new Date().toISOString(),
      activeBoardId: orbitState.activeBoardId, boards: orbitState.boards
    };
    let ok = false;
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `orbit-canvas-${orbitTodayKey()}.json`;
      a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (err) {} }, 1600);
      ok = true;
    } catch (err) { ok = false; }
    showToast(ok ? '已导出全部画布 JSON' : '当前环境不支持导出 · 请稍后重试', 2200, ok ? 'download' : 'info');
  }
  function orbitImportFile(file) {
    if (!file) return;
    if (file.size > 1024 * 1024) { showToast('备份文件过大 · 无法导入', 2200, 'info'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      let payload = null;
      try {
        let raw = String(reader.result || '');
        if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
        payload = JSON.parse(raw);
      } catch (err) { payload = null; }
      if (!payload || typeof payload !== 'object' || payload.app !== 'Orbit 灵感画布' || !Array.isArray(payload.boards) || !payload.boards.length) {
        showToast('备份文件格式不正确 · 请选择 Orbit 导出的 JSON', 2600, 'info');
        return;
      }
      const validBoards = payload.boards.filter((b) => b && typeof b === 'object');
      if (!validBoards.length) { showToast('备份里没有可用的画布', 2200, 'info'); return; }
      orbitSnapshot('导入备份');
      const cleaned = orbitSanitizeState({ boards: validBoards, activeBoardId: payload.activeBoardId });
      orbitState.boards = cleaned.boards;
      orbitState.activeBoardId = cleaned.activeBoardId;
      orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
      orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
      orbitSheetOpen = false; orbitInspectOpen = true;
      orbitResetArmed = false; orbitBoardDeleteArmed = false; orbitDialog = null;
      orbitSave(); orbitRepaint(true);
      const total = cleaned.boards.reduce((sum, b) => sum + b.notes.length, 0);
      showToast(`已导入 ${cleaned.boards.length} 个画布 · ${total} 张便签`, 2400, 'check');
    };
    reader.onerror = () => showToast('读取备份失败 · 请重试', 2200, 'info');
    reader.readAsText(file);
  }

  /* ---------- pointer interactions (drag / pan / pinch) ---------- */
  function orbitCancelInteraction() {
    if (orbitDrag) {
      if (orbitDrag.el) orbitDrag.el.classList.remove('is-dragging');
      const root = orbitRoot;
      if (root) {
        root.classList.remove('is-dragging-note');
        const stage = $('.ob-stage', root);
        if (stage) stage.classList.remove('is-panning');
        try { if (orbitDrag.pointerId != null && root.hasPointerCapture && root.hasPointerCapture(orbitDrag.pointerId)) root.releasePointerCapture(orbitDrag.pointerId); } catch (err) {}
      }
      orbitDrag = null;
    }
    orbitPinch = null;
  }
  function orbitStartNoteDrag(e, noteEl, t) {
    if (!orbitRoot) return;
    if (orbitSearch) orbitClearSearch(false);
    const stage = $('.ob-stage', orbitRoot);
    if (!stage) return;
    const note = orbitFindNote(noteEl.dataset.noteId);
    if (!note) return;
    if (note.locked) return;
    const rect = stage.getBoundingClientRect();
    const w = stage.clientWidth, h = stage.clientHeight;
    const lx = (e.clientX - rect.left - orbitPanX) / orbitZoom;
    const ly = (e.clientY - rect.top - orbitPanY) / orbitZoom;
    const xPx = note.x / 100 * w, yPx = note.y / 100 * h;
    const nw = noteEl.offsetWidth, nh = noteEl.offsetHeight;
    const dockGuard = orbitDockGuard();
    orbitDrag = {
      mode: 'note', pointerId: e.pointerId, noteId: note.id, el: noteEl,
      startX: e.clientX, startY: e.clientY, grabX: lx - xPx, grabY: ly - yPx,
      stageRect: rect, stageW: w, stageH: h, maxX: Math.max(0, w - nw), maxY: Math.max(0, h - nh - dockGuard),
      moved: false, boardId: orbitState.activeBoardId,
      baseZ: orbitMaxZ(orbitActiveBoard())
    };
  }
  function orbitStartPan(e) {
    if (!orbitRoot) return;
    if (orbitSearch) orbitClearSearch(false);
    const stage = $('.ob-stage', orbitRoot);
    if (!stage) return;
    orbitDrag = {
      mode: 'pan', pointerId: e.pointerId, startX: e.clientX, startY: e.clientY,
      panX: orbitPanX, panY: orbitPanY, stageW: stage.clientWidth, stageH: stage.clientHeight, moved: false
    };
  }
  function orbitInitPinch() {
    if (!orbitRoot || orbitTouches.size < 2) return;
    const pts = Array.from(orbitTouches.values()).slice(0, 2);
    const stage = $('.ob-stage', orbitRoot);
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const dist = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
    const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
    const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
    orbitCancelInteraction();
    orbitPinch = {
      startDist: dist, startZoom: orbitZoom,
      layerMidX: (midX - orbitPanX) / orbitZoom, layerMidY: (midY - orbitPanY) / orbitZoom,
      moved: false
    };
  }
  function orbitSetSuppressClick() {
    orbitSuppressClick = true;
    clearTimeout(orbitSuppressTimer);
    orbitSuppressTimer = setTimeout(() => { orbitSuppressClick = false; }, 90);
  }

  /* ---------- mount / events ---------- */
  function orbitMountEvents(root) {
    const onClick = (e) => {
      if (orbitSuppressClick) {
        orbitSuppressClick = false;
        clearTimeout(orbitSuppressTimer);
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const t = e.target;
      if (!t || !t.closest) return;
      const boardIconBtn = t.closest('[data-ob-board-icon]');
      if (boardIconBtn && orbitDialog) {
        const ic = boardIconBtn.dataset.obBoardIcon;
        if (ORBIT_BOARD_ICONS.includes(ic)) {
          orbitDialog.icon = ic;
          $$('.ob-icon-pick button', root).forEach((b) => b.classList.toggle('is-active', b === boardIconBtn));
        }
        return;
      }
      const inSearch = !!t.closest('.ob-search-wrap');
      if (!inSearch && orbitSearch) orbitClearSearch(false);
      const result = t.closest('[data-ob-result-board]');
      if (result) { orbitOpenSearchResult(result.dataset.obResultBoard, result.dataset.obResultNote); return; }
      const checkBtn = t.closest('[data-ob-check-toggle]');
      if (checkBtn) {
        const nEl = checkBtn.closest('.ob-note');
        if (nEl) orbitToggleCheck(nEl.dataset.noteId, checkBtn.dataset.obCheckToggle);
        return;
      }
      const sw = t.closest('[data-ob-swatch]');
      if (sw) { orbitCopySwatch(sw.dataset.obSwatch); return; }
      const noteEl = t.closest('.ob-note');
      if (noteEl) {
        if (t.closest('.ob-note button, .ob-note a, .ob-note input')) return;
        orbitSelect(noteEl.dataset.noteId);
        return;
      }
      const boardBtn = t.closest('[data-ob-board]');
      if (boardBtn) { orbitSwitchBoard(boardBtn.dataset.obBoard); return; }
      const filterBtn = t.closest('[data-ob-filter]');
      if (filterBtn) { orbitSetFilter(filterBtn.dataset.obFilter); return; }
      const tplBtn = t.closest('[data-ob-template]');
      if (tplBtn) { orbitApplyTemplate(tplBtn.dataset.obTemplate); return; }
      const toneBtn = t.closest('[data-ob-tone]');
      if (toneBtn) { orbitSetTone(toneBtn.dataset.obTone); return; }
      const sizeBtn = t.closest('[data-ob-size]');
      if (sizeBtn) { orbitSetSize(sizeBtn.dataset.obSize); return; }
      const presetBtn = t.closest('[data-ob-palette]');
      if (presetBtn) { orbitSetPalette(presetBtn.dataset.obPalette); return; }
      const itemToggle = t.closest('[data-ob-item-toggle]');
      if (itemToggle) {
        const note = orbitSelectedNote();
        if (note) orbitToggleCheck(note.id, itemToggle.dataset.obItemToggle);
        return;
      }
      const itemDel = t.closest('[data-ob-item-del]');
      if (itemDel) { orbitDeleteItem(itemDel.dataset.obItemDel); return; }
      if (t.closest('.ob-stage') && !t.closest('.ob-dock, .ob-empty, .ob-note')) {
        if (orbitSelectionId) orbitSelect(null);
        return;
      }
      const actBtn = t.closest('[data-ob-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.obAct;
      if (act === 'new-note') orbitAddNote(actBtn.dataset.kind || 'note');
      else if (act === 'undo') orbitUndo();
      else if (act === 'redo') orbitRedo();
      else if (act === 'templates') orbitOpenTemplateDialog();
      else if (act === 'random') orbitRandomPick();
      else if (act === 'toggle-inspector') orbitToggleInspector();
      else if (act === 'rename-board') orbitOpenBoardDialog('edit');
      else if (act === 'add-board') orbitOpenBoardDialog('new');
      else if (act === 'clear-filter') orbitSetFilter('all');
      else if (act === 'clear-search') orbitClearSearch(true);
      else if (act === 'zoom-in') orbitZoomStep(1);
      else if (act === 'zoom-out') orbitZoomStep(-1);
      else if (act === 'fit') orbitSetZoom(1, null, null, true);
      else if (act === 'tidy') orbitTidy();
      else if (act === 'close-inspector') orbitCloseInspector();
      else if (act === 'deselect') orbitSelect(null);
      else if (act === 'toggle-lock') orbitToggleLock();
      else if (act === 'duplicate-note') orbitDuplicateSelected();
      else if (act === 'delete-note') orbitDeleteSelected();
      else if (act === 'dup-board') orbitDuplicateBoard();
      else if (act === 'del-board') orbitBoardDeleteClick();
      else if (act === 'reset') orbitResetClick();
      else if (act === 'export') orbitExport();
      else if (act === 'import') {
        const inp = $('[data-ob-import-input]', root);
        if (inp) { inp.value = ''; inp.click(); }
      } else if (act === 'close-dialog') orbitCloseDialog();
    };

    const onSubmit = (e) => {
      const form = e.target;
      if (!form || !form.matches) return;
      if (form.matches('[data-ob-board-form]')) { e.preventDefault(); orbitSubmitBoardForm(form); return; }
      if (form.matches('[data-ob-item-form]')) { e.preventDefault(); orbitAddCheckItem(form); }
    };

    const onInput = (e) => {
      const t = e.target;
      if (!t || !t.matches) return;
      if (t.matches('[data-ob-search]')) {
        orbitSearch = t.value;
        orbitUpdateSearchUI();
        return;
      }
      const note = orbitSelectedNote();
      if (!note) return;
      if (t.matches('[data-ob-rot]')) {
        note.rot = clamp(Number(t.value) || 0, -5, 5);
        note.updatedAt = Date.now();
        const el = orbitNoteEl(note.id);
        if (el) el.style.setProperty('--ob-rot', note.rot + 'deg');
        const val = $('[data-ob-rot-val]', root);
        if (val) val.textContent = Number(note.rot).toFixed(1) + '°';
        orbitSave();
        return;
      }
      if (t.dataset && t.dataset.obItemText !== undefined) {
        const it = note.items.find((i) => i.id === t.dataset.obItemText);
        if (!it) return;
        it.text = String(t.value || '').replace(/\s+/g, ' ').slice(0, 80);
        note.updatedAt = Date.now();
        orbitSave();
        orbitRefreshNote(note);
        return;
      }
      const field = t.dataset && t.dataset.obField;
      if (field) {
        const max = t.maxLength > 0 ? t.maxLength : 260;
        note[field] = String(t.value || '').slice(0, max);
        note.updatedAt = Date.now();
        const cnt = $('[data-ob-count="' + field + '"]', root);
        if (cnt) cnt.textContent = `${note[field].length}/${max}`;
        orbitSave();
        orbitRefreshNote(note);
      }
    };

    const onChange = (e) => {
      const t = e.target;
      if (!t || !t.matches) return;
      if (t.matches('[data-ob-import-input]')) {
        const file = t.files && t.files[0];
        t.value = '';
        if (file) orbitImportFile(file);
        return;
      }
      if (t.matches('[data-ob-move-board]')) {
        orbitMoveNoteToBoard(t.value);
      }
    };

    const onKeydown = (e) => {
      const t = e.target;
      if (orbitDialog) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); orbitCloseDialog(); }
        return;
      }
      const inInput = !!(t && t.closest && t.closest('input,textarea,select'));
      if (e.key === 'Escape') {
        if (t && t.matches && t.matches('[data-ob-search]')) {
          e.preventDefault(); e.stopPropagation();
          orbitClearSearch(true);
          return;
        }
        if (orbitSelectionId) { e.preventDefault(); e.stopPropagation(); orbitSelect(null); return; }
        if (orbitSheetOpen) { e.preventDefault(); e.stopPropagation(); orbitCloseInspector(); return; }
        return;
      }
      if (t && t.matches && t.matches('[data-ob-search]') && e.key === 'Enter') {
        const results = orbitSearchMatches(orbitSearch);
        if (results.length) {
          e.preventDefault(); e.stopPropagation();
          orbitOpenSearchResult(results[0].board.id, results[0].note.id);
        }
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      const key = String(e.key || '').toLowerCase();
      if (mod && !e.altKey && key === 's') {
        e.preventDefault(); e.stopPropagation();
        orbitSave();
        showToast('已保存 · 本地自动保存已开启', 1800, 'check');
        return;
      }
      if (inInput) { e.stopPropagation(); return; }
      if (mod && !e.altKey && key === 'z') {
        e.preventDefault(); e.stopPropagation();
        if (e.shiftKey) orbitRedo(); else orbitUndo();
        return;
      }
      if (mod && !e.altKey && key === 'y') { e.preventDefault(); e.stopPropagation(); orbitRedo(); return; }
      if (mod && !e.altKey && key === 'd') {
        if (orbitSelectionId) { e.preventDefault(); e.stopPropagation(); orbitDuplicateSelected(); }
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (orbitSelectionId) { e.preventDefault(); e.stopPropagation(); orbitDeleteSelected(); }
        return;
      }
      if (!mod && !e.altKey && key === 'n') {
        e.preventDefault(); e.stopPropagation(); orbitAddNote('note');
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && t && t.closest && t.closest('.ob-note') && !t.closest('button,a,input,textarea,select')) {
        e.preventDefault(); e.stopPropagation();
        orbitSelect(t.closest('.ob-note').dataset.noteId);
      }
    };

    const onDblClick = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (orbitDialog) return;
      const noteEl = t.closest('.ob-note');
      if (noteEl) {
        if (t.closest('.ob-note button, .ob-note a, .ob-note input')) return;
        const note = orbitFindNote(noteEl.dataset.noteId);
        if (!note) return;
        e.preventDefault();
        orbitSelect(note.id, { focusTitle: true });
        return;
      }
      if (!t.closest('.ob-stage') || t.closest('.ob-dock, .ob-empty, .ob-search-wrap')) return;
      const stage = $('.ob-stage', root);
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const w = stage.clientWidth, h = stage.clientHeight;
      if (rect.width <= 0 || rect.height <= 0) return;
      const layerX = (e.clientX - rect.left - orbitPanX) / orbitZoom;
      const layerY = (e.clientY - rect.top - orbitPanY) / orbitZoom;
      const x = clamp(layerX / w * 100 - 8, 2, 82);
      const y = clamp(layerY / h * 100 - 10, 2, 80);
      orbitAddNote('note', { x, y });
    };

    const onFocusIn = (e) => {
      const t = e.target;
      if (t && t.matches && t.matches('[data-ob-search]') && orbitSearch.trim()) orbitUpdateSearchUI();
    };

    const onPointerDown = (e) => {
      if (!orbitRoot || (e.button !== undefined && e.button !== 0)) return;
      const t = e.target;
      if (!t || !t.closest) return;
      if (!t.closest('.ob-stage') || t.closest('.ob-inspector') || t.closest('.ob-dialog-layer')) return;
      if (e.pointerType === 'touch') {
        orbitTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (orbitTouches.size >= 2) { orbitInitPinch(); return; }
      }
      if (t.closest('button, input, textarea, select, a, .ob-dock, .ob-empty')) return;
      const noteEl = t.closest('.ob-note');
      if (noteEl) {
        const note = orbitFindNote(noteEl.dataset.noteId);
        if (note && !note.locked) orbitStartNoteDrag(e, noteEl, t);
        return;
      }
      if (orbitZoom > 1.001) orbitStartPan(e);
    };

    const onPointerMove = (e) => {
      if (!orbitRoot) return;
      if (e.pointerType === 'touch' && orbitTouches.has(e.pointerId)) {
        orbitTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (orbitPinch && orbitTouches.size >= 2) {
        const pts = Array.from(orbitTouches.values()).slice(0, 2);
        const stage = $('.ob-stage', orbitRoot);
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const dist = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const next = clamp(orbitPinch.startZoom * dist / orbitPinch.startDist, 1, 1.6);
        orbitZoom = next;
        orbitPanX = midX - orbitPinch.layerMidX * next;
        orbitPanY = midY - orbitPinch.layerMidY * next;
        if (next <= 1.001) { orbitZoom = 1; orbitPanX = 0; orbitPanY = 0; }
        orbitClampPan();
        orbitApplyTransform(false);
        orbitPinch.moved = true;
        e.preventDefault();
        return;
      }
      if (!orbitDrag || orbitDrag.pointerId !== e.pointerId) return;
      if (orbitDrag.mode === 'note') {
        const dx = e.clientX - orbitDrag.startX;
        const dy = e.clientY - orbitDrag.startY;
        if (!orbitDrag.moved) {
          if (Math.hypot(dx, dy) < 4) return;
          orbitDrag.moved = true;
          orbitSnapshot('移动便签');
          orbitState.autoLayout = false;
          try { root.setPointerCapture(e.pointerId); } catch (err) {}
          const el = orbitDrag.el;
          if (el) {
            el.classList.add('is-dragging');
            el.style.zIndex = String(orbitDrag.baseZ + 2);
          }
          root.classList.add('is-dragging-note');
        }
        const note = orbitFindNote(orbitDrag.noteId);
        if (!note) return;
        const lx = (e.clientX - orbitDrag.stageRect.left - orbitPanX) / orbitZoom;
        const ly = (e.clientY - orbitDrag.stageRect.top - orbitPanY) / orbitZoom;
        const xPx = clamp(lx - orbitDrag.grabX, 0, orbitDrag.maxX);
        const yPx = clamp(ly - orbitDrag.grabY, 0, orbitDrag.maxY);
        note.x = +(xPx / orbitDrag.stageW * 100).toFixed(2);
        note.y = +(yPx / orbitDrag.stageH * 100).toFixed(2);
        if (orbitDrag.el) {
          orbitDrag.el.style.left = note.x + '%';
          orbitDrag.el.style.top = note.y + '%';
        }
        e.preventDefault();
        return;
      }
      if (orbitDrag.mode === 'pan') {
        const dx = e.clientX - orbitDrag.startX;
        const dy = e.clientY - orbitDrag.startY;
        if (!orbitDrag.moved && Math.hypot(dx, dy) < 3) return;
        orbitDrag.moved = true;
        try { root.setPointerCapture(e.pointerId); } catch (err) {}
        const stage = $('.ob-stage', orbitRoot);
        if (stage) stage.classList.add('is-panning');
        const maxX = -(orbitZoom - 1) * orbitDrag.stageW;
        const maxY = -(orbitZoom - 1) * orbitDrag.stageH;
        orbitPanX = clamp(orbitDrag.panX + dx, Math.min(0, maxX), 0);
        orbitPanY = clamp(orbitDrag.panY + dy, Math.min(0, maxY), 0);
        orbitApplyTransform(false);
        e.preventDefault();
      }
    };

    const finishPointer = (e, cancelled) => {
      if (!orbitRoot) return;
      if (e.pointerType === 'touch') orbitTouches.delete(e.pointerId);
      if (orbitPinch) {
        if (orbitTouches.size < 2) {
          if (orbitPinch.moved) orbitSetSuppressClick();
          orbitPinch = null;
        }
        return;
      }
      if (!orbitDrag || (e.pointerId !== undefined && orbitDrag.pointerId !== e.pointerId)) return;
      const drag = orbitDrag;
      orbitDrag = null;
      try {
        if (root.hasPointerCapture && root.hasPointerCapture(drag.pointerId)) root.releasePointerCapture(drag.pointerId);
      } catch (err) {}
      root.classList.remove('is-dragging-note');
      const stage = $('.ob-stage', root);
      if (stage) stage.classList.remove('is-panning');
      if (drag.mode === 'note') {
        if (drag.el) drag.el.classList.remove('is-dragging');
        if (drag.moved && !cancelled) {
          const board = orbitState.boards.find((b) => b.id === drag.boardId) || orbitBoardOfNote(drag.noteId);
          const note = orbitFindNote(drag.noteId);
          if (note && board) {
            note.z = orbitMaxZ(board) + 1;
            note.updatedAt = Date.now();
            board.updatedAt = note.updatedAt;
            if (drag.el) drag.el.style.zIndex = String(note.z);
            orbitSave();
            orbitSelectionId = note.id;
            if (!orbitCompact()) orbitInspectOpen = true;
            orbitApplySelectionDom();
            orbitRefreshInspector();
            orbitUpdateAttrs();
            orbitSetSuppressClick();
          }
        }
      } else if (drag.mode === 'pan') {
        if (drag.moved && !cancelled) orbitSetSuppressClick();
      }
    };
    const onPointerUp = (e) => finishPointer(e, false);
    const onPointerCancel = (e) => finishPointer(e, true);

    const onWheel = (e) => {
      if (!orbitRoot) return;
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.ob-inspector') || t.closest('.ob-dialog-layer')) return;
      const stage = t.closest('.ob-stage');
      if (!stage) return;
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const ax = e.clientX - rect.left, ay = e.clientY - rect.top;
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 16;
      if (!delta || Math.abs(delta) < 0.5) return;
      const factor = Math.exp(-clamp(delta, -140, 140) * 0.0018);
      const next = clamp(orbitZoom * factor, 1, 1.6);
      if (Math.abs(next - orbitZoom) > 0.002) orbitSetZoom(next, ax, ay, false);
    };

    const onResize = () => {
      cancelAnimationFrame(orbitResizeRaf);
      orbitResizeRaf = requestAnimationFrame(() => {
        if (!orbitRoot || orbitRoot !== root || !root.isConnected) return;
        const stage = $('.ob-stage', root);
        if (!stage) return;
        const w = stage.clientWidth, h = stage.clientHeight;
        if (w < 10 || h < 10) return;
        orbitSyncStageMode();
        orbitAutoLayoutSeeds();
        if (orbitZoom > 1.001) {
          orbitClampPan();
          orbitApplyTransform(false);
        }
        orbitClampAllNotesToStage(true);
      });
    };

    const onWinKeydownCapture = (e) => {
      if (!orbitRoot || orbitRoot !== root) return;
      const winEl = root.closest('.window');
      if (!winEl || !winEl.classList.contains('is-active')) return;
      const t = e.target;
      if (t && t.closest) {
        if (t.closest('.ob-app')) return; /* handled by root listener */
        const ownerWin = t.closest('.window');
        if (ownerWin && ownerWin !== winEl) return; /* another window is focused */
      }
      const tag = t && t.tagName ? t.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
      onKeydown(e);
    };
    root.addEventListener('click', onClick);
    root.addEventListener('submit', onSubmit);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onChange);
    root.addEventListener('keydown', onKeydown);
    root.addEventListener('dblclick', onDblClick);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointercancel', onPointerCancel);
    root.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('keydown', onWinKeydownCapture, true);
    let resizeObs = null;
    if (typeof ResizeObserver === 'function') {
      resizeObs = new ResizeObserver(() => { onResize(); });
      try { resizeObs.observe(root); } catch (err) {}
    }

    return () => {
      root.removeEventListener('click', onClick);
      root.removeEventListener('submit', onSubmit);
      root.removeEventListener('input', onInput);
      root.removeEventListener('change', onChange);
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('dblclick', onDblClick);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('pointerdown', onPointerDown);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerup', onPointerUp);
      root.removeEventListener('pointercancel', onPointerCancel);
      root.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onWinKeydownCapture, true);
      if (resizeObs) { try { resizeObs.disconnect(); } catch (err) {} }
      cancelAnimationFrame(orbitResizeRaf);
    };
  }

  function mountOrbit(el, win) {
    const root = $('.ob-app', el);
    if (!root) return;
    orbitRoot = root;
    if (typeof win._orbitCleanup === 'function') { try { win._orbitCleanup(); } catch (err) {} }
    orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
    orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
    orbitInspectOpen = true; orbitSheetOpen = false; orbitDialog = null;
    orbitUndoStack = []; orbitRedoStack = [];
    orbitResetArmed = false; orbitBoardDeleteArmed = false;
    orbitDrag = null; orbitPinch = null; orbitTouches = new Map();
    orbitSuppressClick = false; orbitInspKey = '';
    clearTimeout(orbitResetTimer); clearTimeout(orbitBoardDeleteTimer);
    clearTimeout(orbitSuppressTimer); clearTimeout(orbitAnimTimer); clearTimeout(orbitEaseTimer);
    orbitSave();
    orbitRepaint(false);
    const detach = orbitMountEvents(root);
    const cleanup = () => {
      detach();
      clearTimeout(orbitResetTimer); clearTimeout(orbitBoardDeleteTimer);
      clearTimeout(orbitSuppressTimer); clearTimeout(orbitAnimTimer); clearTimeout(orbitEaseTimer);
      orbitResetArmed = false; orbitBoardDeleteArmed = false; orbitDialog = null;
      orbitDrag = null; orbitPinch = null; orbitTouches = new Map();
      orbitUndoStack = []; orbitRedoStack = [];
      orbitSelectionId = ''; orbitFilter = 'all'; orbitSearch = '';
      orbitZoom = 1; orbitPanX = 0; orbitPanY = 0;
      orbitInspectOpen = true; orbitSheetOpen = false;
      if (orbitRoot === root) orbitRoot = null;
    };
    win._orbitCleanup = cleanup;
    win._cleanup = cleanup;
  }
  function initOrbit() { /* state is persisted immediately on each change */ }

