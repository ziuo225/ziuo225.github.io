  /* =========================================================
     六项新功能 · 访客模式 / 全局内容搜索 / 作品演示 / 全站备份 / 桌面小组件
     ========================================================= */
  /* 访客展示模式 = 开放全部 7 件可体验作品 + 4 个展示页；个人数据类应用（记事本/画图/设置/终端等）仍被隐藏 */
  const GUEST_APP_IDS = ['about', 'works', 'skills', 'contact', 'morrow', 'flow', 'lumen', 'orbit', 'pulse', 'neon', 'monoide'];
  const GUEST_SAFE_COMMANDS = ['toggle-guest', 'copy-guest-link', 'shortcuts', 'close-windows'];
  function isGuestBoot() {
    try {
      const p = new URLSearchParams(location.search);
      const h = String(location.hash || '').replace(/^#\/?/, '').toLowerCase();
      if (p.get('guest') === '1' || p.get('demo') === '1' || h === 'guest' || h === 'demo') return true;
    } catch (err) {}
    return document.documentElement.classList.contains('guest-mode');
  }
  function isGuestMode() { return document.documentElement.classList.contains('guest-mode'); }
  function guestStartItemAllowed(item) {
    if (!item) return false;
    if (item.project) return true;
    return GUEST_APP_IDS.indexOf(item.app) !== -1;
  }
  function closeAllWindowsForGuest() {
    try {
      Array.from(state.windows.keys()).forEach((id) => { try { closeWindow(id); } catch (err) {} });
    } catch (err) {}
  }
  function enterGuestMode() {
    if (isGuestMode()) return;
    try { closeFlyouts(); } catch (err) {}
    try { closeContextMenu(); } catch (err) {}
    document.documentElement.classList.add('guest-mode');
    try { guestTourStop(); } catch (err) {}
    closeAllWindowsForGuest();
    try { layoutDesktopIcons(); } catch (err) {}
    try { renderStartResults(state.startQuery || ''); } catch (err) {}
    try { updateDeskWidgetDockButtons(); } catch (err) {}
    try { syncDeskWidgets(); } catch (err) {}
    try {
      const u = new URL(location.href);
      u.searchParams.set('guest', '1');
      u.searchParams.delete('demo');
      if (/^#\/?(guest|demo)$/i.test(u.hash || '')) u.hash = '';
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (err) {}
    if (!isMobile()) openApp('about');
    showToast('已进入访客展示模式 · 7 件作品全部开放体验', 2600, 'eye');
  }
  function exitGuestMode(opts) {
    opts = opts || {};
    if (!isGuestMode()) return;
    try { closeFlyouts(); } catch (err) {}
    try { closeContextMenu(); } catch (err) {}
    document.documentElement.classList.remove('guest-mode');
    try { guestTourStop(); } catch (err) {}
    closeAllWindowsForGuest();
    try {
      const u = new URL(location.href);
      u.searchParams.delete('guest');
      u.searchParams.delete('demo');
      if (/^#\/?(guest|demo)$/i.test(u.hash || '')) u.hash = '';
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (err) {}
    try { layoutDesktopIcons(); } catch (err) {}
    try { renderStartResults(state.startQuery || ''); } catch (err) {}
    try { renderDeskWidgets(); } catch (err) {}
    try { syncDeskWidgets(); } catch (err) {}
    try { updateDeskWidgetDockButtons(); } catch (err) {}
    if (!isMobile()) openApp('about');
    if (!opts.silent) showToast('已退出访客模式 · 个人内容已恢复', 2400, 'check');
  }
  /* 访客模式下“退出 / 切换访客模式”不直接放行个人桌面，而是回到锁屏要求账号登录 */
  function toggleGuestMode() { if (isGuestMode()) lockDesktop('guest-exit'); else enterGuestMode(); }
  function copyGuestLink() {
    try {
      const u = new URL(location.href);
      u.searchParams.set('guest', '1');
      u.searchParams.delete('demo');
      if (/^#\/?(guest|demo)$/i.test(u.hash || '')) u.hash = '';
      const link = u.toString();
      copyText(link);
      showToast('访客展示链接已复制 · 打开即可体验 7 件作品', 2800, 'check');
    } catch (err) {
      showToast('复制访客链接失败，请手动在地址后加上 ?guest=1', 2600, 'info');
    }
  }

  /* ---------- 访客 60 秒看重点：真实依次打开 作品集 → Morrow → Flow → Pulse ---------- */
  const GUEST_TOUR_STEPS = [
    { app: 'works', icon: 'grid', title: '作品集 · 先看全景', desc: '7 件作品放在同一块展台：霓虹崩解、MONO Web IDE、Lumen、Flow、Orbit、Pulse、Morrow。每一件都从概念封面做成了真实可操作的应用，点开任意卡片就能体验。', next: 'Morrow' },
    { app: 'morrow', icon: 'morrow', title: 'Morrow · 实时天气', desc: '接入 Open-Meteo 真实数据：当前天气、逐小时曲线、近 7 天趋势，以及每 15 分钟颗粒度的未来 2 小时降水趋势与提醒。', next: 'Flow' },
    { app: 'flow', icon: 'pomodoro', title: 'Flow · 25 分钟专注', desc: '只保留计时环、当前任务和开始按钮。开始专注后自动免打扰、压低系统声，任务栏实时倒计时，完成时写入通知中心并同步 Lumen。', next: 'Pulse' },
    { app: 'pulse', icon: 'code', title: 'Pulse · 代码片段库', desc: '深色编辑器三栏布局，内置常用 JavaScript / CSS / HTML / 终端片段；Ctrl K 命令面板一搜即达，支持收藏、新建与本地持久化。', next: '完成导览' }
  ];
  const guestTourState = { active: false, index: 0 };
  function guestTourCloseWindows() {
    try { Array.from(state.windows.keys()).forEach((id) => { try { closeWindow(id); } catch (err) {} }); } catch (err) {}
  }
  function guestTourRender() {
    const el = $('#guestTour');
    if (!el) return;
    const i = guestTourState.index;
    const step = GUEST_TOUR_STEPS[i] || GUEST_TOUR_STEPS[0];
    el.classList.toggle('is-open', guestTourState.active);
    el.setAttribute('aria-hidden', String(!guestTourState.active));
    document.documentElement.classList.toggle('guest-tour-on', guestTourState.active);
    const count = $('#gtCount'), bar = $('#gtBar'), ic = $('#gtIcon'), title = $('#gtTitle'), desc = $('#gtDesc'), next = $('#gtNext');
    if (count) count.textContent = `${i + 1} / ${GUEST_TOUR_STEPS.length}`;
    if (bar) bar.style.width = Math.round(((i + 1) / GUEST_TOUR_STEPS.length) * 100) + '%';
    if (ic) ic.innerHTML = icon(step.icon);
    if (title) title.textContent = step.title;
    if (desc) desc.textContent = step.desc;
    if (next) next.textContent = i >= GUEST_TOUR_STEPS.length - 1 ? '完成导览' : '下一步：' + step.next;
    const prev = $('[data-guest-tour="prev"]', el);
    if (prev) prev.disabled = i <= 0;
    const dots = $('.gt-dots', el);
    if (dots) dots.innerHTML = GUEST_TOUR_STEPS.map((s, k) => `<i class="${k === i ? 'is-on' : ''}"></i>`).join('');
  }
  function guestTourGo(index) {
    if (!isGuestMode()) return;
    const i = Math.max(0, Math.min(GUEST_TOUR_STEPS.length - 1, Number(index) || 0));
    guestTourState.active = true;
    guestTourState.index = i;
    const step = GUEST_TOUR_STEPS[i];
    guestTourCloseWindows();
    if (step.app) openApp(step.app);
    else if (step.project) openProject(step.project);
    guestTourRender();
  }
  function guestTourStart() {
    if (!isGuestMode()) { showToast('进入访客展示模式后即可开始 60 秒导览', 2200, 'eye'); return; }
    try { closeFlyouts(); } catch (err) {}
    guestTourGo(0);
    showToast('60 秒看重点开始 · 依次看作品集、Morrow、Flow、Pulse', 2600, 'sparkles', { force: true });
  }
  function guestTourStep(delta) {
    if (!guestTourState.active) return;
    const nextIdx = guestTourState.index + (Number(delta) || 0);
    if (nextIdx < 0) return;
    if (nextIdx >= GUEST_TOUR_STEPS.length) { guestTourFinish(); return; }
    guestTourGo(nextIdx);
  }
  function guestTourStop(opts) {
    opts = opts || {};
    const wasActive = guestTourState.active;
    guestTourState.active = false;
    guestTourState.index = 0;
    guestTourRender();
    if (wasActive && opts.reopenWorks && isGuestMode()) {
      guestTourCloseWindows();
      try { openApp('works'); } catch (err) {}
    }
  }
  function guestTourFinish() {
    guestTourState.active = false;
    guestTourRender();
    showToast('60 秒导览完成 · 现在可以自由打开全部 7 件作品继续体验', 3600, 'check', { force: true });
  }

  /* ---------- Ctrl+K 内容搜索：笔记 / 文件 / 代码片段 / 灵感 / 待办 ---------- */
  function dwPad2(n) { return String(n).padStart(2, '0'); }
  function dwSnippet(text, term) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    const idx = term ? clean.toLowerCase().indexOf(term) : -1;
    if (idx < 0) return clean.slice(0, 46) + (clean.length > 46 ? '…' : '');
    const start = Math.max(0, idx - 12);
    return (start > 0 ? '…' : '') + clean.slice(start, start + 46) + (clean.length > start + 46 ? '…' : '');
  }
  function searchGlobalContent(query) {
    if (isGuestMode()) return [];
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    const matchScore = (title, hay) => {
      const tt = String(title || '').toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return 0;
      let sc = 18;
      if (tt.includes(q)) sc += 56;
      else if (terms.every((t) => tt.includes(t))) sc += 30;
      terms.forEach((t) => { if (tt.includes(t)) sc += 7; });
      return sc;
    };
    const hits = [];
    try {
      const st = ensureNotesStore();
      (st.notes || []).forEach((n) => {
        const title = n.title || '未命名笔记';
        const hay = ((n.title || '') + ' ' + (n.content || '')).toLowerCase();
        const sc = matchScore(title, hay);
        if (!sc) return;
        hits.push({ kind: 'note', kindLabel: '笔记', icon: 'notepad', key: 'note:' + n.id, title, sub: dwSnippet(n.content, terms[0]) || '空白笔记', score: sc, tone: 'paper', ts: n.updatedAt || 0 });
      });
    } catch (err) {}
    try {
      (state.files || []).forEach((f) => {
        if (!f || f.deletedAt) return;
        const sc = matchScore(f.name, String(f.name || '').toLowerCase());
        if (!sc) return;
        const info = fileKindInfo(f);
        hits.push({ kind: 'file', kindLabel: info.label || '文件', icon: info.icon || 'file', key: 'file:' + f.id, title: f.name, sub: `桌面文件 · ${formatBytes(f.size || 0)} · ${info.label || '文件'}`, score: sc - 3, tone: 'paper' });
      });
    } catch (err) {}
    try {
      (pulseState.snippets || []).forEach((sn) => {
        if (!sn) return;
        const title = sn.title || '未命名片段';
        const tagText = Array.isArray(sn.tags) ? sn.tags.join(' ') : String(sn.tags || '');
        const hay = (title + ' ' + tagText + ' ' + (sn.lang || '') + ' ' + (sn.note || '') + ' ' + (sn.code || '')).toLowerCase();
        const sc = matchScore(title, hay);
        if (!sc) return;
        const tags = Array.isArray(sn.tags) && sn.tags.length ? sn.tags.slice(0, 3).join(' · ') : '';
        hits.push({ kind: 'pulse', kindLabel: '代码', icon: 'code', key: 'pulse:' + sn.id, title, sub: [sn.lang || '代码片段', tags].filter(Boolean).join(' · '), score: sc - 2, tone: 'ink' });
      });
    } catch (err) {}
    try {
      (orbitState.boards || []).forEach((b) => {
        (b.notes || []).forEach((n) => {
          if (!n) return;
          let hay = '';
          try { hay = orbitNoteHaystack(n, b); } catch (e) { hay = String(n.title || '') + ' ' + String(n.text || ''); }
          hay = hay.toLowerCase();
          const title = n.title || n.text || '灵感卡片';
          const sc = matchScore(title, hay);
          if (!sc) return;
          const meta = ORBIT_TYPE_META[n.kind];
          hits.push({ kind: 'orbit', kindLabel: '灵感', icon: 'orbit', key: 'orbit:' + b.id + ':' + n.id, title: String(title).slice(0, 36), sub: `${b.name || '画布'} · ${meta ? meta.name : '灵感卡片'}`, score: sc - 4, tone: 'paper' });
        });
      });
    } catch (err) {}
    try {
      (flowState.tasks || []).forEach((t) => {
        if (!t || !t.text) return;
        const sc = matchScore(t.text, String(t.text).toLowerCase());
        if (!sc) return;
        hits.push({ kind: 'todo', kindLabel: '待办', icon: 'check-circle', key: 'todo:' + t.id, title: t.text, sub: `今日待办 · ${t.done ? '已完成' : '未完成'}${t.rounds ? ' · ' + t.rounds + ' 轮专注' : ''}`, score: sc + 1, tone: 'paper' });
      });
    } catch (err) {}
    hits.sort((a, b) => b.score - a.score || (b.ts || 0) - (a.ts || 0));
    return hits;
  }
  function quickNewNote() {
    try {
      const st = ensureNotesStore();
      const now = Date.now();
      const note = { id: npUid(), title: '', content: '', createdAt: now, updatedAt: now };
      st.notes.unshift(note);
      if (st.notes.length > 40) st.notes = st.notes.slice(0, 40);
      st.activeId = note.id;
      saveNotesNow();
      try { closeFlyouts(); closeContextMenu(); } catch (err) {}
      openApp('notepad');
      setTimeout(() => {
        try {
          const rec = state.windows.get('notepad');
          if (rec && rec.el && rec.el.isConnected) { npRerender(rec.el, true); focusWindow('notepad'); }
        } catch (err) {}
      }, 70);
      showToast('已新建一条空白便签笔记', 1800, 'notepad');
    } catch (err) { showToast('新建便签失败，请稍后重试', 2200, 'info'); }
  }
  function openNoteById(id) {
    try {
      const st = ensureNotesStore();
      const note = st.notes.find((n) => n.id === id);
      if (!note) { showToast('这条笔记已不存在', 2000, 'info'); return; }
      st.activeId = note.id;
      saveNotesNow();
      openApp('notepad');
      setTimeout(() => {
        try {
          const rec = state.windows.get('notepad');
          if (rec && rec.el && rec.el.isConnected) { npRerender(rec.el, true); focusWindow('notepad'); }
        } catch (err) {}
      }, 70);
    } catch (err) {}
  }
  function openContentHit(spec) {
    const raw = String(spec || '');
    const cut = raw.indexOf(':');
    if (cut < 0) return;
    const kind = raw.slice(0, cut), rest = raw.slice(cut + 1);
    if (isGuestMode()) return;
    try { closeFlyouts(); } catch (err) {}
    try { closeContextMenu(); } catch (err) {}
    if (kind === 'note') { openNoteById(rest); return; }
    if (kind === 'file') {
      if (!state.files.some((f) => f && f.id === rest && !f.deletedAt)) { showToast('这个桌面文件已不存在', 2000, 'info'); return; }
      openFileWindow(rest);
      return;
    }
    if (kind === 'pulse') {
      pulseState.filter = 'all'; pulseState.selectedId = rest; savePulseState();
      openApp('pulse');
      setTimeout(() => { try { pulseSelect(rest); } catch (err) {} }, 80);
      return;
    }
    if (kind === 'orbit') {
      const sep = rest.indexOf(':');
      if (sep < 0) return;
      const boardId = rest.slice(0, sep), noteId = rest.slice(sep + 1);
      openApp('orbit');
      setTimeout(() => { try { orbitOpenSearchResult(boardId, noteId); } catch (err) {} }, 110);
      return;
    }
    if (kind === 'todo') {
      const t = (flowState.tasks || []).find((x) => x.id === rest);
      if (!t) { showToast('这条待办已不存在', 2000, 'info'); return; }
      flowState.task = t.text; saveFlowState();
      openApp('flow');
      setTimeout(() => { try { syncFlowUI(); refreshFlowSheet(); } catch (err) {} }, 60);
      showToast('已设为当前专注任务 · ' + t.text, 2000, 'pomodoro');
    }
  }

  /* ---------- 作品全屏演示模式 ---------- */
  const projectStageState = { open: false, index: 0 };
  function renderProjectStage() {
    const el = $('#projectStage'), shell = $('#pjsShell');
    if (!el || !shell) return;
    const total = PROJECTS.length;
    if (!total) return;
    const idx = Math.max(0, Math.min(total - 1, projectStageState.index || 0));
    projectStageState.index = idx;
    const p = PROJECTS[idx];
    const n = dwPad2(idx + 1), all = dwPad2(total);
    const tags = [p.role, p.duration].concat(Array.isArray(p.tags) ? p.tags : [], Array.isArray(p.tools) ? p.tools : []).filter(Boolean);
    const live = isLiveProject(p.id);
    shell.innerHTML = `<header class="pjs-top">
        <div class="pjs-brand"><i></i><span>SELECTED WORK · 朱嘉硕作品集</span></div>
        <div class="pjs-top-right"><span class="pjs-count">${n} / ${all}</span><button class="pjs-close" type="button" data-action="pjs-close" aria-label="退出全屏演示">${icon('close')}<span>退出</span><kbd>Esc</kbd></button></div>
      </header>
      <div class="pjs-body">
        <div class="pjs-visual"><div class="pjs-art-stage"><div class="pjs-art work-visual cover-${esc(p.id)} modal-cover-visual">${p.art || ''}</div></div></div>
        <div class="pjs-info">
          <div class="pjs-kicker"><i></i>SELECTED WORK / ${n} — ${esc(p.year || '')}</div>
          <h2 class="pjs-title">${esc(p.title)}</h2>
          <p class="pjs-sub">${esc(p.subtitle || '')}</p>
          <p class="pjs-desc">${esc(p.desc || '')}</p>
          <ul class="pjs-high">${(p.highlights || []).map((h, i) => `<li><i>${i + 1}</i><span>${esc(h)}</span></li>`).join('')}</ul>
          <div class="pjs-meta">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          <div class="pjs-foot">
            <div class="pjs-acts">
              ${live ? `<button class="btn btn-glass btn-sm" type="button" data-open="${esc(p.id)}">${icon('play')}<span>在线体验</span></button>` : ''}
              <button class="btn btn-glass btn-sm" type="button" data-open-project="${esc(p.id)}">${icon('info')}<span>查看详情</span></button>
              <button class="btn btn-glass btn-sm" type="button" data-open="works">${icon('grid')}<span>全部作品</span></button>
            </div>
            <div class="pjs-keys"><span><kbd>←</kbd><kbd>→</kbd> 切换作品</span><span><kbd>Esc</kbd> 退出全屏演示</span></div>
          </div>
        </div>
      </div>
      <footer class="pjs-nav">
        <button class="pjs-btn" type="button" data-action="pjs-step" data-step="-1" aria-label="上一个作品">${icon('arrow-left')}<span>上一个</span></button>
        <div class="pjs-dots" role="tablist" aria-label="切换作品">${PROJECTS.map((x, i) => `<button class="pjs-dot${i === idx ? ' is-on' : ''}" type="button" role="tab" data-action="pjs-dot" data-pid="${esc(x.id)}" aria-selected="${i === idx ? 'true' : 'false'}" aria-label="第 ${i + 1} 个作品：${esc(x.title)}"></button>`).join('')}</div>
        <button class="pjs-btn" type="button" data-action="pjs-step" data-step="1" aria-label="下一个作品"><span>下一个</span>${icon('arrow-right')}</button>
      </footer>`;
    el.setAttribute('aria-label', '作品演示模式 · ' + p.title);
  }
  function openProjectStage(pid) {
    const el = $('#projectStage');
    if (!el || !PROJECTS.length) return;
    const found = PROJECTS.findIndex((p) => p.id === pid);
    if (found >= 0) projectStageState.index = found;
    projectStageState.index = Math.max(0, Math.min(PROJECTS.length - 1, projectStageState.index || 0));
    projectStageState.open = true;
    try { closeFlyouts(); } catch (err) {}
    try { closeContextMenu(); } catch (err) {}
    renderProjectStage();
    if (el.classList.contains('is-open')) return;
    el.classList.add('is-entering');
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('is-entering')));
    setTimeout(() => { const b = $('.pjs-close', el); if (b) { try { b.focus({ preventScroll: true }); } catch (err) {} } }, 80);
  }
  function stepProjectStage(delta) {
    if (!PROJECTS.length) return;
    const el = $('#projectStage');
    if (!el || !el.classList.contains('is-open')) { openProjectStage(PROJECTS[0].id); return; }
    const step = Number(delta) || 0;
    projectStageState.index = (projectStageState.index + step + PROJECTS.length) % PROJECTS.length;
    const body = $('.pjs-body', el);
    if (body) { body.classList.remove('is-switching'); void body.offsetWidth; body.classList.add('is-switching'); }
    renderProjectStage();
  }
  function closeProjectStage() {
    const el = $('#projectStage');
    if (!el) return;
    el.classList.remove('is-open', 'is-entering');
    el.setAttribute('aria-hidden', 'true');
    projectStageState.open = false;
  }

  /* ---------- Ctrl + ` 窗口切换器（按住 Ctrl 连按 ` 循环，松开确认） ---------- */
  const winSwitcherState = { open: false, ids: [], index: 0 };
  function winSwitcherItems() {
    const arr = [];
    try {
      state.windows.forEach((rec, id) => {
        if (!rec || !rec.el || !rec.el.isConnected) return;
        if (rec.el.classList.contains('is-closing')) return;
        const z = Number(rec.el.style.zIndex) || 0;
        arr.push({ id, z, min: rec.el.classList.contains('is-minimized') });
      });
    } catch (err) {}
    arr.sort((a, b) => b.z - a.z);
    return arr;
  }
  function renderWinSwitcher() {
    const el = $('#winSwitcher'), list = $('#winSwitcherList');
    if (!el || !list) return;
    const current = $('#winSwitcherNow');
    list.innerHTML = winSwitcherState.ids.map((id, i) => {
      const rec = state.windows.get(id);
      if (!rec) return '';
      const def = rec.def || {};
      const min = !!(rec.el && rec.el.classList.contains('is-minimized'));
      const isProj = !!rec.projectId;
      const active = state.activeId === id;
      const tag = isProj ? '概念作品 · 实时应用' : (active ? '当前窗口' : '应用窗口');
      return `<button class="ws-item${i === winSwitcherState.index ? ' is-sel' : ''}" type="button" role="option" aria-selected="${i === winSwitcherState.index}" data-ws-index="${i}" tabindex="-1">
        <span class="ws-ic">${icon(def.icon || 'layers')}</span>
        <span class="ws-copy"><b>${esc(def.name || id)}</b><small>${esc(tag)}${min ? ' · 已最小化' : ''}</small></span>
        <span class="ws-num">${i + 1}</span>
      </button>`;
    }).join('');
    if (current) {
      const rec = state.windows.get(winSwitcherState.ids[winSwitcherState.index]);
      current.textContent = rec && rec.def ? (rec.def.name || '') : '';
    }
    const sel = $('.ws-item.is-sel', list);
    if (sel && sel.scrollIntoView) { try { sel.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (err) {} }
  }
  function openWinSwitcher() {
    const items = winSwitcherItems();
    if (!items.length) { showToast('当前没有打开的窗口可以切换', 1800, 'layers'); return; }
    const el = $('#winSwitcher');
    if (!el) return;
    winSwitcherState.open = true;
    winSwitcherState.ids = items.map((x) => x.id);
    const activeIdx = winSwitcherState.ids.indexOf(state.activeId);
    winSwitcherState.index = activeIdx >= 0 ? (activeIdx + 1) % items.length : 0;
    renderWinSwitcher();
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    try { playUiSound('toggle'); } catch (err) {}
  }
  function stepWinSwitcher(delta) {
    if (!winSwitcherState.open || !winSwitcherState.ids.length) return;
    const n = winSwitcherState.ids.length;
    winSwitcherState.index = (winSwitcherState.index + delta + n) % n;
    renderWinSwitcher();
    try { playUiSound('toggle'); } catch (err) {}
  }
  function hideWinSwitcher() {
    winSwitcherState.open = false;
    const el = $('#winSwitcher');
    if (el) { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); }
  }
  function commitWinSwitcher() {
    if (!winSwitcherState.open) return;
    const id = winSwitcherState.ids[winSwitcherState.index];
    hideWinSwitcher();
    if (id && state.windows.get(id)) {
      try { closeFlyouts(); } catch (err) {}
      focusWindow(id);
      try { playUiSound('open'); } catch (err) {}
    }
  }
  function cancelWinSwitcher() { hideWinSwitcher(); }

  /* ---------- 全站数据备份与恢复 ---------- */
  let pendingBackup = null;
  function backupBlobToDataURL(blob) {
    return new Promise((resolve, reject) => {
      try {
        const fr = new FileReader();
        fr.onload = () => resolve(String(fr.result || ''));
        fr.onerror = () => reject(fr.error || new Error('读取文件 Blob 失败'));
        fr.readAsDataURL(blob);
      } catch (err) { reject(err); }
    });
  }
  function backupDataURLToBlob(url) {
    const str = String(url || '');
    const comma = str.indexOf(',');
    if (comma < 0) throw new Error('文件数据不是有效的 Data URL');
    const head = str.slice(0, comma), body = str.slice(comma + 1);
    const m = /^data:([^;,]*)/i.exec(head);
    const mime = (m && m[1]) || 'application/octet-stream';
    if (!/;base64/i.test(head)) return new Blob([decodeURIComponent(body)], { type: mime });
    const bin = atob(body);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  function dwFormatDateTime(iso) {
    const d = iso ? new Date(iso) : null;
    if (!d || isNaN(d.getTime())) return '未知时间';
    return `${d.getFullYear()}-${dwPad2(d.getMonth() + 1)}-${dwPad2(d.getDate())} ${dwPad2(d.getHours())}:${dwPad2(d.getMinutes())}`;
  }
  function validateBackupPayload(obj) {
    const fail = (msg) => ({ ok: false, error: msg });
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return fail('备份文件内容不是有效的对象');
    if (obj.format !== 'zjs-space-backup') return fail('这不是 ZIUO 空间的全站备份文件（format 不匹配）');
    if (Number(obj.version) !== 1) return fail('备份版本不受支持，当前仅支持 version 1');
    const data = obj.data;
    if (!data || typeof data !== 'object') return fail('备份缺少 data 数据段');
    const ls = data.localStorage;
    if (!ls || typeof ls !== 'object' || Array.isArray(ls)) return fail('备份缺少本地配置数据');
    const keys = Object.keys(ls);
    if (!keys.length) return fail('备份里没有任何本地配置，文件可能已损坏');
    if (keys.length > 240) return fail('备份配置项数量异常');
    for (const k of keys) {
      if (k.indexOf('zjs-win11-') !== 0) return fail('备份包含未知的配置项：' + k);
      if (typeof ls[k] !== 'string') return fail('配置项不是文本：' + k);
    }
    if (data.files !== undefined && !Array.isArray(data.files)) return fail('桌面文件数据格式错误');
    const files = Array.isArray(data.files) ? data.files : [];
    if (files.length > 32) return fail('备份里的桌面文件数量过多');
    let totalSize = 0;
    const list = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (!f || typeof f !== 'object') return fail('第 ' + (i + 1) + ' 个文件记录无效');
      if (typeof f.id !== 'string' || !f.id) return fail('第 ' + (i + 1) + ' 个文件缺少 id');
      if (typeof f.name !== 'string' || !f.name) return fail('第 ' + (i + 1) + ' 个文件缺少名称');
      if (typeof f.data !== 'string' || !/^data:[^;,]*;base64,/i.test(f.data)) return fail('第 ' + (i + 1) + ' 个文件数据不是有效的 base64 Data URL');
      const size = Number(f.size) || 0;
      if (size > 25 * 1024 * 1024 + 1024) return fail('文件「' + f.name + '」超过 25MB 上限');
      totalSize += size;
      list.push({ name: f.name, size });
    }
    const exp = obj.exportedAt ? new Date(obj.exportedAt) : null;
    const exportedAt = exp && !isNaN(exp.getTime()) ? exp.toISOString() : '';
    return { ok: true, exportedAt, lsCount: keys.length, fileCount: files.length, totalSize, files: list };
  }
  function showBackupModal(res, parsed) {
    const modal = $('#backupModal');
    if (!modal) return;
    const ok = !!(res && res.ok);
    pendingBackup = ok ? { ok: true, payload: parsed || (res && res.payload) || null } : null;
    if (ok && !pendingBackup.payload) { pendingBackup = null; }
    const sum = $('#backupSummary'), list = $('#backupList'), err = $('#backupError'), confirmBtn = $('#backupConfirm');
    if (sum) {
      sum.hidden = !ok;
      sum.innerHTML = ok ? `<div><small>导出时间</small><b>${esc(dwFormatDateTime(res.exportedAt))}</b></div><div><small>本地配置</small><b>${res.lsCount} 项</b></div><div><small>桌面文件</small><b>${res.fileCount} 个 · ${esc(formatBytes(res.totalSize))}</b></div>` : '';
    }
    if (list) {
      list.hidden = !ok;
      list.innerHTML = ok ? (res.files.slice(0, 8).map((f) => `<li><span>${esc(f.name)}</span><em>${esc(formatBytes(f.size))}</em></li>`).join('') + (res.files.length > 8 ? `<li><span>… 还有 ${res.files.length - 8} 个文件</span><em></em></li>` : '')) : '';
    }
    if (err) {
      err.textContent = ok ? '' : ((res && res.error) || '备份文件校验失败');
      err.classList.toggle('is-error', !ok);
    }
    if (confirmBtn) {
      confirmBtn.disabled = !ok;
      confirmBtn.textContent = ok ? '确认恢复并重载' : '无法恢复';
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => { const card = $('#backupModalCard'); if (card) { try { card.focus({ preventScroll: true }); } catch (e) {} } }, 60);
  }
  function closeBackupModal() {
    const modal = $('#backupModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    pendingBackup = null;
  }
  /* ---------- 设置 · 数据面板：存储占用、按应用清理、自动快照回滚 ---------- */
  const DATA_SNAPSHOT_KEY = 'zjs-win11-data-snapshots';
  const DATA_CATEGORIES = [
    { id: 'flow', name: 'Flow 专注', icon: 'pomodoro', keys: ['zjs-win11-flow'], desc: '番茄计时、今日任务清单、7 天节奏与声景/救援偏好' },
    { id: 'lumen', name: 'Lumen 学习', icon: 'lumen', keys: ['zjs-win11-lumen'], desc: '学习任务、专注记录、周目标与闪卡自评' },
    { id: 'orbit', name: 'Orbit 画板', icon: 'orbit', keys: ['zjs-win11-orbit'], desc: '白板便签、清单、灰阶色卡、摘录与多画布草稿' },
    { id: 'pulse', name: 'Pulse 片段', icon: 'code', keys: ['zjs-win11-pulse'], desc: '代码片段、标签、收藏与自定义片段' },
    { id: 'morrow', name: 'Morrow 天气', icon: 'morrow', keys: ['zjs-win11-morrow'], desc: '城市选择、全国实时缓存与分钟级降水缓存' },
    { id: 'notes', name: '记事本与便签', icon: 'notepad', keys: ['zjs-win11-notes', 'zjs-win11-widgets', 'zjs-win11-desk-widgets'], desc: '记事本文档、小组件布局与待办' },
    { id: 'calendar', name: '日历与计算器', icon: 'calendar', keys: ['zjs-win11-calendar-events', 'zjs-win11-calc-state'], desc: '日程事件与计算器历史记录' },
    { id: 'desktop', name: '桌面与文件', icon: 'folder', keys: ['zjs-win11-files', 'zjs-win11-folders', 'zjs-win11-trash-folders', 'zjs-win11-desktop-pos', 'zjs-win11-shortcuts'], desc: '桌面图标位置、文件夹与 IndexedDB 里的真实文件（快照不含大文件）', files: true },
    { id: 'notifs', name: '通知中心', icon: 'bell', keys: ['zjs-win11-notifs-v3'], desc: '所有真实事件通知及已读状态' },
    { id: 'prefs', name: '偏好与最近记录', icon: 'settings', keys: ['zjs-win11-prefs', 'zjs-win11-recent', 'zjs-win11-term-history'], desc: '主题、壁纸、音量、性能模式、终端历史（清理后会刷新页面）' }
  ];
  function dataKeyBytes(key) {
    try { return (String(key).length + String(localStorage.getItem(key) || '').length) * 2; } catch (err) { return 0; }
  }
  function dataCategoryBytes(cat) {
    let bytes = 0;
    (cat.keys || []).forEach((k) => { bytes += dataKeyBytes(k); });
    if (cat.files) {
      (state.files || []).forEach((f) => { bytes += Number(f.size) || 0; });
      (state.trashFiles || []).forEach((f) => { bytes += Number(f.size) || 0; });
    }
    return bytes;
  }
  function dataCountKeys(cat) {
    let n = 0;
    (cat.keys || []).forEach((k) => { try { if (localStorage.getItem(k) !== null) n += 1; } catch (err) {} });
    if (cat.files) n += (state.files || []).length + (state.trashFiles || []).length;
    return n;
  }
  function readDataSnapshots() {
    try {
      const arr = JSON.parse(localStorage.getItem(DATA_SNAPSHOT_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter((s) => s && s.data && typeof s.data === 'object') : [];
    } catch (err) { return []; }
  }
  function createDataSnapshot(reason) {
    try {
      const data = {};
      Object.keys(localStorage).forEach((k) => {
        if (k.indexOf('zjs-win11-') !== 0 || k === DATA_SNAPSHOT_KEY) return;
        const v = localStorage.getItem(k);
        if (typeof v === 'string') data[k] = v;
      });
      const list = readDataSnapshots();
      list.unshift({ at: Date.now(), reason: String(reason || '自动快照'), data });
      const trimmed = list.slice(0, 3);
      try { localStorage.setItem(DATA_SNAPSHOT_KEY, JSON.stringify(trimmed)); }
      catch (err) { try { localStorage.setItem(DATA_SNAPSHOT_KEY, JSON.stringify(trimmed.slice(0, 1))); } catch (err2) {} }
    } catch (err) {}
  }
  function renderDataPanel() {
    const pane = $('.set-pane[data-pane="data"]');
    if (!pane) return;
    const ov = $('#dataOverview', pane);
    let lsKeys = 0, lsBytes = 0;
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.indexOf('zjs-win11-') !== 0 || k === DATA_SNAPSHOT_KEY) return;
        lsKeys += 1; lsBytes += dataKeyBytes(k);
      });
    } catch (err) {}
    const fileCount = (state.files || []).length + (state.trashFiles || []).length;
    let fileBytes = 0;
    (state.files || []).forEach((f) => { fileBytes += Number(f.size) || 0; });
    (state.trashFiles || []).forEach((f) => { fileBytes += Number(f.size) || 0; });
    const snaps = readDataSnapshots();
    if (ov) {
      ov.innerHTML = `
        <div class="data-stat"><small>LOCALSTORAGE</small><b>${esc(formatBytes(lsBytes))}</b><span>${lsKeys} 项设置与数据</span></div>
        <div class="data-stat"><small>桌面文件 · IndexedDB</small><b>${esc(formatBytes(fileBytes))}</b><span>${fileCount} 个文件</span></div>
        <div class="data-stat"><small>浏览器配额</small><b data-data-quota>正在读取…</b><span data-data-usage>navigator.storage.estimate()</span></div>
        <div class="data-stat"><small>自动快照</small><b>${snaps.length} / 3</b><span>清理前自动保存</span></div>`;
      const quotaEl = $('[data-data-quota]', ov), usageEl = $('[data-data-usage]', ov);
      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then((est) => {
          if (!est) return;
          if (quotaEl) quotaEl.textContent = formatBytes(Number(est.quota) || 0);
          if (usageEl) usageEl.textContent = '当前站点已用 ' + formatBytes(Number(est.usage) || 0);
        }).catch(() => { if (quotaEl) quotaEl.textContent = '暂不可用'; });
      } else if (quotaEl) quotaEl.textContent = '浏览器未提供';
    }
    const apps = $('#dataApps', pane);
    if (apps) {
      apps.innerHTML = DATA_CATEGORIES.map((cat) => {
        const bytes = dataCategoryBytes(cat), count = dataCountKeys(cat);
        return `<div class="data-app-row">
          <span class="icon-tile">${icon(cat.icon)}</span>
          <div class="data-app-info"><b>${esc(cat.name)}<em>${count ? (cat.files ? count + ' 项' : count + ' 项记录') : '空'}</em></b><small>${esc(cat.desc)}</small></div>
          <span class="data-app-size">${esc(formatBytes(bytes))}</span>
          <button class="btn btn-glass btn-sm data-clear-btn" type="button" data-data-clear="${esc(cat.id)}"${count ? '' : ' disabled'}>${icon('trash')}<span>清理</span></button>
        </div>`;
      }).join('');
    }
    const snapBox = $('#dataSnapshots', pane);
    if (snapBox) {
      snapBox.innerHTML = snaps.length ? `<div class="data-snap-list">${snaps.map((s, i) => `<div class="data-snap-row"><div><b>${esc(s.reason || '自动快照')}</b><small>${esc(dwFormatDateTime(new Date(s.at).toISOString()))} · ${Object.keys(s.data || {}).length} 项 localStorage</small></div><button class="btn btn-glass btn-sm" type="button" data-data-restore="${i}">${icon('refresh')}<span>回滚</span></button></div>`).join('')}</div><p class="data-snap-note">回滚会把 localStorage 恢复为该快照时的状态并重新加载页面；IndexedDB 里的桌面文件不会被快照覆盖。</p>` : `<div class="data-snap-empty">${icon('layers')}<span>还没有快照。第一次清理任意应用前会自动保存一份，之后可在这里一键回滚。</span></div>`;
    }
    try { syncBackupInfo(); } catch (err) {}
  }
  async function clearDataCategory(id) {
    const cat = DATA_CATEGORIES.find((c) => c.id === id);
    if (!cat) return;
    createDataSnapshot('清理「' + cat.name + '」前');
    (cat.keys || []).forEach((k) => { try { localStorage.removeItem(k); } catch (err) {} });
    if (cat.files) {
      try {
        const all = await idbAll();
        for (const rec of all) { if (rec && rec.id) { try { await idbDelete(rec.id); } catch (err) {} } }
      } catch (err) {}
      state.files = []; state.trashFiles = []; state.folders = [];
      try { revokeCustomBgUrl && (prefs.customBgOn = false, prefs.customBgId = null); } catch (err) {}
      showToast('桌面文件与相关布局已清理 · 正在重新整理页面', 2200, 'trash');
      setTimeout(() => { try { location.reload(); } catch (err) {} }, 650);
      return;
    }
    if (id === 'flow') {
      try { stopFlowTicker(); stopFlowAmbient(false); } catch (err) {}
      flowState = loadFlowState();
      try { syncFlowUI(); refreshFlowSheet(); syncDeskWidgets(); } catch (err) {}
    } else if (id === 'lumen') {
      lumenState = lumenDefaultState();
      try { saveLumenState(); renderLumen(); syncDeskWidgets(); } catch (err) {}
    } else if (id === 'orbit') {
      try { orbitState = orbitLoadState(); if (typeof orbitRoot !== 'undefined' && orbitRoot) renderOrbit(); } catch (err) {}
    } else if (id === 'pulse') {
      try { pulseState = loadPulseState(); if (typeof pulseRoot !== 'undefined' && pulseRoot) renderPulse(); } catch (err) {}
    } else if (id === 'morrow') {
      try {
        morrowState = loadMorrowState(); morrowData = null; morrowSource = 'none';
        if (morrowRoot) { closeMorrowPicker(false); syncMorrowUI(); }
        syncDeskWidgets(); syncAmbientScene(true);
      } catch (err) {}
    } else if (id === 'notifs') {
      try { notifStore = []; saveNotifications(); renderNotifications(); } catch (err) {}
    } else if (id === 'notes' || id === 'calendar' || id === 'prefs') {
      showToast('已清理「' + cat.name + '」· 正在刷新页面', 1800, 'trash');
      setTimeout(() => { try { location.reload(); } catch (err) {} }, 650);
      return;
    }
    renderDataPanel();
    showToast('已清理「' + cat.name + '」· 可在数据面板回滚', 2600, 'trash');
  }
  function restoreDataSnapshot(index) {
    const snaps = readDataSnapshots();
    const snap = snaps[index];
    if (!snap) { showToast('快照已不存在', 1800, 'info'); return; }
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.indexOf('zjs-win11-') === 0 && k !== DATA_SNAPSHOT_KEY) localStorage.removeItem(k);
      });
      Object.keys(snap.data || {}).forEach((k) => {
        if (k.indexOf('zjs-win11-') === 0 && k !== DATA_SNAPSHOT_KEY) localStorage.setItem(k, String(snap.data[k]));
      });
      showToast('已回滚到 ' + dwFormatDateTime(new Date(snap.at).toISOString()) + ' 的快照 · 正在重新加载', 2000, 'refresh');
      setTimeout(() => { try { location.reload(); } catch (err) {} }, 600);
    } catch (err) {
      showToast('回滚失败：' + ((err && err.message) || '存储空间不足'), 2600, 'info');
    }
  }

  function openBackupPicker() {
    if (isGuestMode()) { showToast('访客展示模式不提供备份恢复', 2200, 'eye'); return; }
    const picker = $('#backupPicker');
    if (!picker) return;
    picker.value = '';
    picker.click();
  }
  /* ---------- 备份提醒：记录上次导出时间，超过 14 天在设置与通知中心提醒 ---------- */
  const BACKUP_META_KEY = 'zjs-win11-backup-meta';
  const BACKUP_REMIND_DAYS = 14;
  function readBackupMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(BACKUP_META_KEY) || 'null');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (err) { return {}; }
  }
  function writeBackupMeta(patch) {
    const meta = Object.assign(readBackupMeta(), patch || {});
    try { localStorage.setItem(BACKUP_META_KEY, JSON.stringify(meta)); } catch (err) {}
    syncBackupInfo();
    return meta;
  }
  function formatBackupTime(ts) {
    if (!ts) return '';
    const d = new Date(Number(ts));
    if (isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${dwPad2(d.getMonth() + 1)}-${dwPad2(d.getDate())} ${dwPad2(d.getHours())}:${dwPad2(d.getMinutes())}`;
  }
  function syncBackupInfo() {
    const el = document.getElementById('setBackupLast');
    if (!el) return;
    const meta = readBackupMeta();
    const en = prefs.lang === 'en';
    if (!meta.lastExportAt) { el.textContent = en ? 'Last backup: never exported — export one now' : '上次备份：尚未导出（建议现在就导出一份）'; return; }
    const days = Math.max(0, Math.floor((Date.now() - Number(meta.lastExportAt)) / 86400000));
    const overdue = days >= BACKUP_REMIND_DAYS;
    el.textContent = en
      ? `Last backup: ${formatBackupTime(meta.lastExportAt)} (${days === 0 ? 'today' : days + 'd ago'})` + (overdue ? ' · over 14 days, export again' : '')
      : `上次备份：${formatBackupTime(meta.lastExportAt)}（${days === 0 ? '今天' : days + ' 天前'}）` + (overdue ? ' · 已超过 14 天，建议重新导出' : '');
    el.style.color = overdue ? '#c24141' : '';
  }
  function localDataHasContent() {
    try {
      return ['zjs-win11-flow', 'zjs-win11-lumen', 'zjs-win11-orbit', 'zjs-win11-pulse', 'zjs-win11-notes', 'zjs-win11-notes-v1', 'zjs-win11-prefs']
        .some((k) => { const v = localStorage.getItem(k); return !!v && v.length > 24; });
    } catch (err) { return false; }
  }
  function maybeRemindBackup() {
    if (isGuestMode()) return;
    try {
      const meta = readBackupMeta();
      const last = Number(meta.lastExportAt) || 0;
      const days = last ? (Date.now() - last) / 86400000 : Infinity;
      if (days < BACKUP_REMIND_DAYS) return;
      if (!localDataHasContent()) return;
      const remindedAt = Number(sessionStorage.getItem('zjs-win11-backup-reminded') || 0);
      if (remindedAt && Date.now() - remindedAt < 12 * 3600 * 1000) return;
      sessionStorage.setItem('zjs-win11-backup-reminded', String(Date.now()));
      const deliver = () => {
        if (isGuestMode()) return;
        const msg = last ? `上次备份是 ${formatBackupTime(last)}，已 ${Math.floor(days)} 天没导出 · 设置 → 数据可一键备份` : '本机已保存学习 / 任务 / 灵感数据，建议到 设置 → 数据 导出一份备份';
        showToast(msg, 5200, 'download');
        try {
          pushNotification({ title: '该备份一次本地数据了', body: '清理浏览器缓存、重装系统或更换设备都会清空 localStorage 与 IndexedDB。打开 设置 → 数据 → 导出备份，即可把全部笔记、任务、灵感与桌面文件打包成一个 JSON 文件。', icon: 'download', tone: 'paper', app: 'settings' });
        } catch (err) {}
      };
      /* 锁屏期间不弹提醒：等用户解锁完成、欢迎 toast 结束后再提示，避免用户错过 */
      const waitUnlock = (tries) => {
        if (isGuestMode()) return;
        const lock = document.getElementById('lockScreen');
        const locked = (lock && lock.classList.contains('is-open')) || document.documentElement.classList.contains('is-unlocking');
        if (locked && tries < 120) { setTimeout(() => waitUnlock(tries + 1), 700); return; }
        setTimeout(deliver, tries > 0 ? 2500 : 0);
      };
      setTimeout(() => waitUnlock(0), 4200);
    } catch (err) {}
  }
  /* ---------- 低帧率自动降级：首屏用约 3 秒可见帧采样，平均 < 28 FPS 时自动开启性能模式 ---------- */
  function armAutoPerfWatch() {
    if (prefs.perfMode || prefs.motion === false) return;
    try {
      if (sessionStorage.getItem('zjs-win11-autoperf-checked')) return;
      sessionStorage.setItem('zjs-win11-autoperf-checked', '1');
    } catch (err) {}
    let raf = 0, last = 0, visibleMs = 0, frames = 0, done = false;
    const tick = (ts) => {
      if (done) return;
      if (prefs.perfMode) { done = true; raf = 0; return; }
      if (!document.hidden) {
        if (last && ts - last > 0 && ts - last < 200) { visibleMs += ts - last; frames += 1; }
        last = ts;
        if (visibleMs >= 3000) {
          done = true; raf = 0;
          const fps = frames / (visibleMs / 1000);
          if (fps > 0 && fps < 28) {
            prefs.perfMode = true;
            prefs.perfAuto = true;
            prefs.ambient = false;
            try { applyPrefs(); } catch (err) {}
            showToast('检测到当前设备帧率偏低（约 ' + Math.round(fps) + ' FPS），已自动开启性能模式 · 可在 设置 → 个性化 中关闭', 4800, 'gauge', { force: true });
          }
          return;
        }
      } else if (document.hidden) {
        last = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    setTimeout(() => { if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }, 1800);
  }

  async function exportAllBackup() {
    if (isGuestMode()) { showToast('访客展示模式不提供备份导出', 2200, 'eye'); return; }
    try {
      try { if (typeof flushPrefs === 'function') flushPrefs(); } catch (err) {}
      try { if (notesStore) saveNotesNow(); } catch (err) {}
      const ls = {};
      Object.keys(localStorage).forEach((k) => {
        if (k.indexOf('zjs-win11-') !== 0 || k === DATA_SNAPSHOT_KEY) return;
        const v = localStorage.getItem(k);
        if (typeof v === 'string') ls[k] = v;
      });
      let records = [];
      try { records = await idbAll(); } catch (err) { records = []; }
      const files = [];
      for (const rec of records) {
        if (!rec || typeof rec.id !== 'string' || !rec.blob) continue;
        let data = '';
        try { data = await backupBlobToDataURL(rec.blob); } catch (err) { continue; }
        files.push({
          id: rec.id, name: String(rec.name || '未命名文件'),
          type: String(rec.type || (rec.blob && rec.blob.type) || 'application/octet-stream'),
          size: Number(rec.size) || (rec.blob && rec.blob.size) || 0,
          createdAt: Number(rec.createdAt) || Date.now(), deletedAt: Number(rec.deletedAt) || 0,
          folderId: rec.folderId || null, data
        });
      }
      const payload = {
        app: 'ZIUO OS 11 · 朱嘉硕的个人空间', format: 'zjs-space-backup', version: 1,
        exportedAt: new Date().toISOString(), data: { localStorage: ls, files }
      };
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const d = new Date();
      a.href = url;
      a.download = `zjs-space-backup-${d.getFullYear()}${dwPad2(d.getMonth() + 1)}${dwPad2(d.getDate())}-${dwPad2(d.getHours())}${dwPad2(d.getMinutes())}.json`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (err) {} }, 5000);
      writeBackupMeta({ lastExportAt: Date.now() });
      showToast(`已导出全站备份 · ${Object.keys(ls).length} 项配置 · ${files.length} 个文件`, 3200, 'download');
      pushNotification({ title: '全站备份已导出', body: `${Object.keys(ls).length} 项本地设置、${files.length} 个桌面文件已打包为 JSON，妥善保管即可随时恢复。`, icon: 'download', tone: 'paper', app: 'settings' });
    } catch (err) {
      showToast('导出备份失败：' + ((err && err.message) || '未知错误'), 3000, 'info');
    }
  }
  async function confirmRestoreBackup() {
    if (!pendingBackup || !pendingBackup.ok || !pendingBackup.payload) return;
    const payload = pendingBackup.payload;
    const btn = $('#backupConfirm'), errEl = $('#backupError');
    if (btn && btn.disabled) return;
    if (btn) { btn.disabled = true; btn.dataset.oldText = btn.textContent; btn.textContent = '正在恢复…'; }
    if (errEl) { errEl.textContent = ''; errEl.classList.remove('is-error'); }
    const snapLs = [];
    Object.keys(localStorage).forEach((k) => { if (k.indexOf('zjs-win11-') === 0 && k !== DATA_SNAPSHOT_KEY) snapLs.push([k, localStorage.getItem(k)]); });
    let snapFiles = [];
    try { snapFiles = await idbAll(); } catch (err) { snapFiles = []; }
    try {
      try { createDataSnapshot('导入备份前'); } catch (err) {}
      Object.keys(localStorage).forEach((k) => { if (k.indexOf('zjs-win11-') === 0 && k !== DATA_SNAPSHOT_KEY) localStorage.removeItem(k); });
      const srcLs = payload.data && payload.data.localStorage ? payload.data.localStorage : {};
      Object.keys(srcLs).forEach((k) => { if (k.indexOf('zjs-win11-') === 0 && k !== DATA_SNAPSHOT_KEY) localStorage.setItem(k, String(srcLs[k])); });
      const srcFiles = payload.data && Array.isArray(payload.data.files) ? payload.data.files : [];
      const existing = await idbAll();
      for (const rec of existing) { if (rec && rec.id) await idbDelete(rec.id); }
      for (const f of srcFiles) {
        const blob = backupDataURLToBlob(f.data);
        const type = String(f.type || blob.type || 'application/octet-stream');
        const rec = {
          id: String(f.id), name: String(f.name || '未命名文件'), type,
          size: Number(f.size) || blob.size || 0,
          createdAt: Number(f.createdAt) || Date.now(), deletedAt: Number(f.deletedAt) || 0,
          folderId: f.folderId || null, blob: blob.slice(0, blob.size, type)
        };
        await idbPut(rec);
      }
      showToast('备份已恢复 · 正在重新加载', 1600, 'check');
      pushNotification({ title: '全站备份已恢复', body: `已从 ${String(payload.exportedAt || '').slice(0, 10)} 的备份还原 ${Object.keys((payload.data && payload.data.localStorage) || {}).length} 项设置与 ${((payload.data && payload.data.files) || []).length} 个桌面文件，页面即将重新加载。`, icon: 'refresh', tone: 'ink', app: 'settings' });
      try {
        const u = new URL(location.href);
        u.searchParams.delete('guest'); u.searchParams.delete('demo');
        const cleaned = u.pathname + u.search + (String(u.hash || '').replace(/^#\/?(guest|demo)$/i, ''));
        history.replaceState(null, '', cleaned);
      } catch (err) {}
      setTimeout(() => { try { location.reload(); } catch (err) {} }, 550);
    } catch (err) {
      try {
        Object.keys(localStorage).forEach((k) => { if (k.indexOf('zjs-win11-') === 0) localStorage.removeItem(k); });
        snapLs.forEach(([k, v]) => { if (v != null) localStorage.setItem(k, v); });
      } catch (e1) {}
      try {
        const cur = await idbAll();
        for (const rec of cur) { if (rec && rec.id) await idbDelete(rec.id); }
        for (const rec of snapFiles) { await idbPut(rec); }
      } catch (e2) {}
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.oldText || '确认恢复并重载'; }
      if (errEl) { errEl.textContent = '恢复失败，已回滚到恢复前的数据：' + ((err && err.message) || '未知错误'); errEl.classList.add('is-error'); }
      showToast('恢复失败，已回滚原数据', 2600, 'info');
    }
  }

  /* ---------- 桌面可拖拽小组件：天气 / 学习 / 待办 ---------- */
  const DESK_WIDGET_KEY = 'zjs-win11-desk-widgets';
  const DESK_WIDGET_DEFAULT = {
    weather: { on: false, x: null, y: null, size: 'md', mode: 'now' },
    study: { on: false, x: null, y: null, size: 'md', mode: 'today' },
    todo: { on: false, x: null, y: null, size: 'md', mode: 'all' },
    system: { on: false, x: null, y: null, size: 'md', mode: 'live' }
  };
  const DESK_WIDGET_MODES = { weather: ['now', 'hours', 'week'], study: ['today', 'week', 'focus'], todo: ['all', 'open'], system: ['live'] };
  const DESK_WIDGET_MODE_NAMES = {
    weather: { now: '当前天气', hours: '逐小时', week: '未来 7 天' },
    study: { today: '今日学习', week: '本周节奏', focus: '专注数据' },
    todo: { all: '全部待办', open: '仅未完成' },
    system: { live: '实时状态' }
  };
  const DESK_WIDGET_SIZES = ['sm', 'md', 'lg'];
  const DESK_WIDGET_SIZE_NAMES = { sm: '紧凑', md: '标准', lg: '宽版' };
  function loadDeskWidgetState() {
    const out = { v: 2, items: {} };
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(DESK_WIDGET_KEY) || 'null'); } catch (err) { saved = null; }
    const savedV = saved && Number(saved.v) ? Number(saved.v) : 1;
    Object.keys(DESK_WIDGET_DEFAULT).forEach((id) => {
      const base = Object.assign({}, DESK_WIDGET_DEFAULT[id]);
      const s = saved && saved.items && saved.items[id] ? saved.items[id] : null;
      if (s && typeof s === 'object') {
        /* v1 的默认值是开启；升级到 v2 后统一默认关闭，只保留位置、尺寸与显示模式 */
        if (savedV >= 2 && typeof s.on === 'boolean') base.on = s.on;
        if (Number.isFinite(Number(s.x)) && s.x !== null) base.x = Math.round(Number(s.x));
        if (Number.isFinite(Number(s.y)) && s.y !== null) base.y = Math.round(Number(s.y));
        if (DESK_WIDGET_SIZES.indexOf(s.size) >= 0) base.size = s.size;
        if ((DESK_WIDGET_MODES[id] || []).indexOf(s.mode) >= 0) base.mode = s.mode;
      }
      out.items[id] = base;
    });
    return out;
  }
  let deskWidgetState = loadDeskWidgetState();
  let deskWidgetsReady = false;
  let dwDragState = null;
  let dwDragTodoId = null;
  function saveDeskWidgetState() {
    try { localStorage.setItem(DESK_WIDGET_KEY, JSON.stringify({ v: 2, items: deskWidgetState.items })); } catch (err) {}
  }
  function dwNowId() { return 'ft-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6); }
  function dwIsOn(id) {
    const it = deskWidgetState && deskWidgetState.items ? deskWidgetState.items[id] : null;
    return !!(it && it.on);
  }
  function updateDeskWidgetDockButtons() {
    $$('.wg-dock-row button[data-dw]').forEach((btn) => {
      const id = btn.dataset.dw;
      const it = deskWidgetState.items[id];
      const on = !!(it && it.on);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.title = on ? '已固定到桌面 · 点击隐藏' : '已隐藏 · 点击固定到桌面';
    });
    $$('.set-pane [data-action="toggle-desk-widget"][data-dw]').forEach((sw) => {
      const id = sw.dataset.dw;
      const on = dwIsOn(id);
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      sw.setAttribute('aria-label', (on ? '关闭' : '开启') + (DW_META[id] ? DW_META[id].title : '桌面') + '小组件');
      sw.title = on ? '已开启 · 点击从桌面关闭' : '已关闭 · 点击在桌面显示';
    });
  }
  function dwFormatBytes(bytes) { try { return formatBytes(bytes); } catch (err) { return String(Math.round((Number(bytes) || 0) / 1024)) + ' KB'; } }
  function dwWeatherSourceShort() {
    if (morrowSource === 'live') return '实时 · Open-Meteo';
    if (morrowSource === 'cache') return '缓存 · Open-Meteo';
    return '暂无数据';
  }
  function dwWeatherBodyHTML() {
    const loading = typeof morrowLoading !== 'undefined' && !!morrowLoading;
    if (typeof morrowData === 'undefined' || !morrowData) {
      const cur = (typeof morrowEntry === 'function') ? morrowEntry(morrowState.city) : null;
      const cityText = cur ? cur.name : '当前城市';
      return `<div class="dw-empty"><span class="dw-empty-ic">${icon(loading ? 'cloud' : 'cloud')}</span><b>${loading ? '正在获取实时天气…' : '实时天气暂不可用'}</b><small>${loading ? esc(cityText) + ' · 正在连接 Open-Meteo' : esc(cityText) + ' · 网络异常或请求超时，可点击重试'}</small>${loading ? '' : `<button class="dw-btn" type="button" data-action="retry-desk-weather">${icon('refresh')}重试获取</button>`}</div>`;
    }
    let v = null;
    try { v = morrowComputeView(morrowData, morrowSource, morrowLoading); } catch (err) { v = null; }
    if (!v) return `<div class="dw-empty"><span class="dw-empty-ic">${icon('cloud')}</span><b>天气数据解析失败</b><small>点击重试获取实时天气</small><button class="dw-btn" type="button" data-action="retry-desk-weather">${icon('refresh')}重试获取</button></div>`;
    const city = v.city || {};
    const cityText = city.label || city.sub || [city.province, city.name].filter(Boolean).join(' · ') || '实时天气';
    const srcCls = morrowSource === 'live' ? '' : morrowSource === 'cache' ? 'is-cache' : 'is-none';
    const srcShort = dwWeatherSourceShort();
    const condName = (v.cond && v.cond.name) ? v.cond.name : '实时天气';
    const condIcon = (v.cond && v.cond.icon) ? v.cond.icon : 'cloud';
    const it = deskWidgetState.items.weather;
    const mode = it.mode;
    if (mode === 'hours') {
      const list = (v.hours || []).slice(0, 6);
      return `<div class="dw-wx-mini-head"><b>${esc(String(v.tempNum || '--'))}°</b><span>${esc(cityText)} · ${esc(condName)} · ${esc(srcShort)}</span></div>
        <div class="dw-bar" style="margin-bottom:4px"><i style="width:100%"></i></div>
        <div class="dw-wx-list">${list.map((h) => `<div class="dw-wx-row"><small>${esc(h.label)}</small>${icon(h.icon || 'cloud')}<b>${esc(h.tempText || '--')}</b><em>${h.pop == null ? '—' : esc(h.pop + '%')}</em></div>`).join('')}</div>
        <div class="dw-wx-src"><span>逐小时预报 · 降水概率在最右列</span><em>${esc(srcShort)}</em></div>`;
    }
    if (mode === 'week') {
      const list = (v.days || []).slice(0, 7);
      return `<div class="dw-wx-mini-head"><b>${esc(String(v.tempNum || '--'))}°</b><span>${esc(cityText)} · ${esc(condName)} · 未来 7 天</span></div>
        <div class="dw-wx-list">${list.map((d) => `<div class="dw-wx-row"><small>${esc(d.label)}</small>${icon((d.cond && d.cond.icon) || 'cloud')}<b>${esc(d.maxText || '--')} / ${esc(d.minText || '--')}</b><em>${d.pop == null ? '—' : esc(d.pop + '%')}</em></div>`).join('')}</div>
        <div class="dw-wx-src"><span>最高 / 最低 · 降水概率</span><em class="dw-src ${srcCls}">${esc(srcShort)}</em></div>`;
    }
    const aqiChip = v.airAqi != null ? `AQI<b>${esc(String(v.airAqi))}</b>` : '空气<b>--</b>';
    return `<div class="dw-wx-main" role="button" tabindex="0" data-open="morrow" aria-label="打开 Morrow 天气 · ${esc(cityText)} ${esc(String(v.tempNum || ''))}度 ${esc(condName)}">
        <div class="dw-wx-top">
          <div>
            <div class="dw-wx-city"><i class="${srcCls}"></i><span>${esc(cityText)}</span></div>
            <div class="dw-wx-temp">${esc(String(v.tempNum || '--'))}<em>°</em></div>
            <div class="dw-wx-cond">${esc(condName)}${v.descText && v.descText.indexOf(' · ') > 0 ? ' · ' + esc(v.descText.split(' · ').slice(1).join(' · ')) : ''}</div>
            <div class="dw-wx-range">${esc(v.range || '')}</div>
          </div>
          <span class="dw-wx-ic">${icon(condIcon)}</span>
        </div>
        <div class="dw-wx-chips"><span>体感<b>${esc(v.feels || '--')}</b></span><span>湿度<b>${esc(v.humidity || '--')}</b></span><span>${aqiChip}</span></div>
        <div class="dw-wx-src"><span>${esc(v.updatedText || '实时数据')}</span><em class="dw-src ${srcCls}">${esc(srcShort)}</em></div>
      </div>`;
  }
  function dwStudyBodyHTML() {
    let m = null, streak = 0, task = null, wk = [];
    try { m = lumenGoalMetrics(); streak = lumenStreak(); task = lumenActiveTask(); wk = lumenWeekDays(); } catch (err) { m = null; }
    if (!m) return `<div class="dw-empty"><span class="dw-empty-ic">${icon('lumen')}</span><b>学习数据暂不可用</b><small>打开 Lumen 学习仪表盘查看完整统计</small></div>`;
    const mode = deskWidgetState.items.study.mode;
    const todayNum = ((Math.round((Number(m.todayH) || 0) * 60)) / 60);
    if (mode === 'week') {
      const maxH = Math.max(0.5, ...wk.map((d) => Number(d.hours) || 0));
      const bars = wk.map((d) => {
        const h = Number(d.hours) || 0;
        const pct = h > 0 ? Math.max(8, Math.round(h / maxH * 100)) : 4;
        return `<span class="${d.isToday ? 'is-today' : ''}" title="${esc(d.label)} · ${esc(lumenFormatHM(h))}"><em style="height:${pct}%"></em><small>${esc(d.label)}</small></span>`;
      }).join('');
      return `<div class="dw-wx-mini-head"><b>${esc(lumenFormatHM(m.total))}</b><span>本周累计 · 目标 ${esc(String(m.goal))}h · 完成 ${esc(String(m.pct))}%</span></div>
        <div class="dw-bar"><i style="width:${Math.max(0, Math.min(100, Number(m.pct) || 0))}%"></i></div>
        <div class="dw-week">${bars}</div>
        <div class="dw-study-rows"><div><span>每日平均</span><b>${esc(lumenFormatHM(m.avg))} / 天</b></div><div><span>连续学习</span><b>${esc(String(streak))} 天</b></div></div>
        <div class="dw-study-foot"><button class="dw-linkbtn" type="button" data-open="lumen">${icon('lumen')}<span>打开 Lumen</span></button><button class="dw-linkbtn is-primary" type="button" data-cmd-action="focus-25">${icon('play')}<span>${flowState.running ? '专注进行中' : '专注 25 分钟'}</span></button></div>`;
    }
    if (mode === 'focus') {
      const rounds = Number(flowState.completed) || 0;
      const goal = Number(flowState.goal) || 6;
      const pct = Math.max(0, Math.min(100, Math.round(rounds / Math.max(1, goal) * 100)));
      const tasks = Array.isArray(flowState.tasks) ? flowState.tasks : [];
      const nextTask = tasks.find((t) => !t.done && t.text !== flowState.task) || tasks.find((t) => !t.done);
      return `<div class="dw-study-hero"><div class="dw-study-num">${esc(String(rounds))}<small>轮 · ${esc(String(rounds * 25))}m</small></div><div class="dw-study-side"><b>${esc(flowState.task || '自由专注')}</b><small>${flowState.running ? (flowState.mode === 'focus' ? '专注进行中' : '休息中') : '今日专注 · 目标 ' + goal + ' 轮'}</small></div></div>
        <div class="dw-bar"><i style="width:${pct}%"></i></div>
        <div class="dw-study-rows"><div><span>今日目标</span><b>${esc(String(rounds))} / ${esc(String(goal))} 轮 · ${pct}%</b></div><div><span>下一条待办</span><b>${nextTask ? esc(nextTask.text) : '暂无未完成待办'}</b></div></div>
        <div class="dw-study-foot"><button class="dw-linkbtn" type="button" data-open="flow">${icon('pomodoro')}<span>打开 Flow</span></button><button class="dw-linkbtn is-primary" type="button" data-cmd-action="focus-25">${icon('play')}<span>${flowState.running ? '专注中 · 查看' : '开始专注'}</span></button></div>`;
    }
    const daily = Math.max(0.5, Number(m.daily) || 4);
    const dayPct = Math.max(0, Math.min(100, Math.round((Number(m.todayH) || 0) / daily * 100)));
    return `<div class="dw-study-hero">
        <div class="dw-study-num">${esc(lumenFormatHM(m.todayH))}<small>/ ${esc(String(daily))}h</small></div>
        <div class="dw-study-side"><b>${task && task.title ? esc(task.title) : '今日暂无进行中的学习任务'}</b><small>连续学习 ${esc(String(streak))} 天 · 今日进度 ${dayPct}%</small></div>
      </div>
      <div class="dw-bar"><i style="width:${dayPct}%"></i></div>
      <div class="dw-study-rows"><div><span>今日已学</span><b>${esc(lumenFormatHM(todayNum))}</b></div><div><span>本周累计</span><b>${esc(lumenFormatHM(m.total))} · ${esc(String(m.pct))}%</b></div></div>
      <div class="dw-study-foot"><button class="dw-linkbtn" type="button" data-open="lumen">${icon('lumen')}<span>打开 Lumen</span></button><button class="dw-linkbtn is-primary" type="button" data-cmd-action="focus-25">${icon('play')}<span>${flowState.running ? '专注进行中' : '专注 25 分钟'}</span></button></div>`;
  }
  function dwTodoBodyHTML() {
    const tasks = Array.isArray(flowState.tasks) ? flowState.tasks : [];
    const mode = deskWidgetState.items.todo.mode;
    const shown = mode === 'open' ? tasks.filter((t) => !t.done) : tasks;
    const undone = tasks.filter((t) => !t.done).length;
    const rows = shown.length ? shown.map((t) => {
      const cur = t.text === flowState.task;
      const rounds = Number(t.rounds) || 0;
      return `<div class="dw-todo-item${t.done ? ' is-done' : ''}${cur ? ' is-current' : ''}" draggable="true" data-dw-todo-id="${esc(t.id)}">
          <span class="dw-todo-grip" title="拖动排序" aria-hidden="true">⋮⋮</span>
          <button class="dw-todo-check${t.done ? ' is-on' : ''}" type="button" data-dw-todo-toggle="${esc(t.id)}" aria-pressed="${t.done ? 'true' : 'false'}" aria-label="${t.done ? '标为未完成' : '标为已完成'}：${esc(t.text)}">${icon('check')}</button>
          <span class="dw-todo-text" title="${esc(t.text)}">${esc(t.text)}</span>
          ${rounds > 0 ? `<span class="dw-todo-rounds" title="已完成 ${rounds} 轮专注">${rounds} 轮</span>` : ''}
          <button class="dw-todo-act" type="button" data-dw-todo-focus="${esc(t.id)}" title="${cur ? '当前专注任务' : '设为当前专注任务'}" aria-label="设为当前专注任务：${esc(t.text)}">${icon(cur ? 'pomodoro' : 'play')}</button>
          <button class="dw-todo-del" type="button" data-dw-todo-del="${esc(t.id)}" title="删除待办" aria-label="删除待办：${esc(t.text)}">${icon('close')}</button>
        </div>`;
    }).join('') : `<div class="dw-todo-empty">${mode === 'open' ? '没有未完成的待办，今天的事都做完啦。' : '清单是空的。写下一件小事，然后轻轻开始。'}</div>`;
    return `<div class="dw-todo-top"><span>${mode === 'open' ? '仅显示未完成' : '全部待办'}</span><b>${undone} / ${tasks.length} 待完成</b></div>
      <div class="dw-todo-list" data-dw-todo-list>${rows}</div>
      <form class="dw-todo-form" data-dw-todo-form autocomplete="off">
        <input type="text" maxlength="34" placeholder="添加一件今天想做的事…" data-dw-todo-input aria-label="添加今日待办">
        <button type="submit" aria-label="添加待办">${icon('plus')}</button>
      </form>
      <div class="dw-todo-foot"><span>${mode === 'open' ? '还有 ' + undone + ' 件未完成' : '完成专注会自动累计轮次'}</span><span>拖动 ⋮⋮ 排序</span></div>`;
  }
  /* ---------- 系统状态小组件：全部指标来自浏览器运行时实测 ---------- */
  const sysPerf = { fps: 0, windowCount: 0, minimized: 0, storageBytes: 0, quota: 0, usage: 0, netType: '', updatedAt: 0 };
  let sysFpsRaf = 0, sysFpsFrames = 0, sysFpsLast = 0, sysInterval = 0, sysEstimateBusy = false;
  function sysMemoryText() {
    try {
      const m = performance.memory;
      if (m && Number.isFinite(Number(m.usedJSHeapSize)) && m.usedJSHeapSize > 0) return formatBytes(Number(m.usedJSHeapSize));
    } catch (err) {}
    return '浏览器未提供';
  }
  function sysWeatherUpdatedText() {
    try {
      if (typeof morrowData !== 'undefined' && morrowData && morrowData.fetchedAt) {
        const d = new Date(Number(morrowData.fetchedAt));
        const tag = morrowSource === 'live' ? '实时' : morrowSource === 'cache' ? '缓存' : '本地';
        return `${tag} · ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
      }
    } catch (err) {}
    return '尚未获取';
  }
  function sysNetworkText() {
    const online = navigator.onLine !== false;
    if (!online) return '离线';
    let extra = '';
    try {
      const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (c && c.effectiveType) extra = ' · ' + String(c.effectiveType).toUpperCase();
    } catch (err) {}
    return '在线' + extra;
  }
  function deskOpenWindowCount() {
    let n = 0;
    try { state.windows.forEach((rec) => { if (rec.el && rec.el.isConnected && !rec.el.classList.contains('is-closing')) n += 1; }); } catch (err) {}
    return n;
  }
  function dwSystemBodyHTML() {
    const ok = navigator.onLine !== false;
    const fps = sysPerf.fps ? String(sysPerf.fps) : '采样中';
    return `<div class="dw-sys-grid">
      <div class="dw-sys-cell"><small>实时帧率</small><b data-sys-fps>${esc(fps)}<em>${sysPerf.fps ? ' FPS' : ''}</em></b><span>requestAnimationFrame 实测</span></div>
      <div class="dw-sys-cell"><small>打开窗口</small><b data-sys-windows>${esc(String(deskOpenWindowCount()))}<em> 个</em></b><span data-sys-min>${sysPerf.minimized ? '最小化 ' + sysPerf.minimized + ' 个' : '包含最小化窗口'}</span></div>
      <div class="dw-sys-cell"><small>本机存储</small><b data-sys-storage>${esc(formatBytes(zjsStorageBytes()))}</b><span data-sys-quota>${sysPerf.quota ? '配额 ' + esc(formatBytes(sysPerf.quota)) : 'localStorage + 桌面文件'}</span></div>
      <div class="dw-sys-cell"><small>天气更新</small><b data-sys-weather>${esc(sysWeatherUpdatedText())}</b><span>Open-Meteo 最近一次成功</span></div>
      <div class="dw-sys-cell"><small>网络状态</small><b data-sys-net class="${ok ? '' : 'is-off'}">${esc(sysNetworkText())}</b><span>浏览器 Network 事件</span></div>
      <div class="dw-sys-cell"><small>JS 堆内存</small><b data-sys-mem>${esc(sysMemoryText())}</b><span>performance.memory</span></div>
    </div>
    <div class="dw-sys-foot"><span>全部为当前设备实测 · 无模拟数值</span><button class="dw-linkbtn" type="button" data-open="taskmgr">${icon('taskmgr')}<span>任务管理器</span></button></div>`;
  }
  function updateSystemWidgetDOM() {
    const layer = $('#deskWidgets');
    if (!layer) return;
    const card = $('.dw[data-dw-card="system"]', layer);
    if (!card) return;
    sysPerf.windowCount = deskOpenWindowCount();
    let min = 0;
    try { state.windows.forEach((rec) => { if (rec.el && rec.el.isConnected && rec.el.classList.contains('is-minimized') && !rec.el.classList.contains('is-closing')) min += 1; }); } catch (err) {}
    sysPerf.minimized = min;
    const fpsEl = $('[data-sys-fps]', card);
    if (fpsEl) fpsEl.innerHTML = sysPerf.fps ? `${sysPerf.fps}<em> FPS</em>` : '采样中';
    const winEl = $('[data-sys-windows]', card);
    if (winEl) winEl.innerHTML = `${esc(String(sysPerf.windowCount))}<em> 个</em>`;
    const minEl = $('[data-sys-min]', card);
    if (minEl) minEl.textContent = sysPerf.minimized ? '最小化 ' + sysPerf.minimized + ' 个' : '包含最小化窗口';
    const stEl = $('[data-sys-storage]', card);
    if (stEl) stEl.textContent = formatBytes(zjsStorageBytes());
    const qEl = $('[data-sys-quota]', card);
    if (qEl) qEl.textContent = sysPerf.quota ? '配额 ' + formatBytes(sysPerf.quota) + (sysPerf.usage ? ' · 已用 ' + formatBytes(sysPerf.usage) : '') : 'localStorage + 桌面文件';
    const wxEl = $('[data-sys-weather]', card);
    if (wxEl) wxEl.textContent = sysWeatherUpdatedText();
    const netEl = $('[data-sys-net]', card);
    if (netEl) { netEl.textContent = sysNetworkText(); netEl.classList.toggle('is-off', navigator.onLine === false); }
    const memEl = $('[data-sys-mem]', card);
    if (memEl) memEl.textContent = sysMemoryText();
  }
  function sysMonitorWanted() {
    return deskWidgetsReady && !isGuestMode() && deskWidgetState && deskWidgetState.items && deskWidgetState.items.system && deskWidgetState.items.system.on;
  }
  function stopSystemMonitor() {
    if (sysFpsRaf) { cancelAnimationFrame(sysFpsRaf); sysFpsRaf = 0; }
    if (sysInterval) { clearInterval(sysInterval); sysInterval = 0; }
    sysPerf.fps = 0;
  }
  function startSystemMonitor() {
    if (sysFpsRaf || !sysMonitorWanted() || document.hidden) return;
    sysFpsLast = performance.now();
    sysFpsFrames = 0;
    const loop = (ts) => {
      if (!sysMonitorWanted() || document.hidden) { sysFpsRaf = 0; return; }
      sysFpsFrames += 1;
      const elapsed = ts - sysFpsLast;
      if (elapsed >= 1000) {
        sysPerf.fps = Math.max(1, Math.round((sysFpsFrames * 1000) / elapsed));
        sysFpsFrames = 0;
        sysFpsLast = ts;
        updateSystemWidgetDOM();
      }
      sysFpsRaf = requestAnimationFrame(loop);
    };
    sysFpsRaf = requestAnimationFrame(loop);
    if (sysInterval) { clearInterval(sysInterval); sysInterval = 0; }
    sysInterval = setInterval(() => {
      if (!sysMonitorWanted()) { stopSystemMonitor(); return; }
      if (document.hidden) {
        if (sysFpsRaf) { cancelAnimationFrame(sysFpsRaf); sysFpsRaf = 0; }
        return;
      }
      updateSystemWidgetDOM();
      if (navigator.storage && navigator.storage.estimate && !sysEstimateBusy) {
        sysEstimateBusy = true;
        navigator.storage.estimate().then((est) => {
          if (est) { sysPerf.quota = Number(est.quota) || 0; sysPerf.usage = Number(est.usage) || 0; }
          updateSystemWidgetDOM();
        }).catch(() => {}).then(() => { sysEstimateBusy = false; });
      }
    }, 1600);
  }
  function syncSystemMonitor() {
    if (sysMonitorWanted() && !document.hidden) startSystemMonitor();
    else if (!sysMonitorWanted()) stopSystemMonitor();
  }

  function dwWidgetBodyHTML(id) {
    if (id === 'weather') return dwWeatherBodyHTML();
    if (id === 'study') return dwStudyBodyHTML();
    if (id === 'todo') return dwTodoBodyHTML();
    if (id === 'system') return dwSystemBodyHTML();
    return '';
  }
  const DW_META = {
    weather: { title: 'MORROW · 天气', icon: 'morrow' },
    study: { title: 'LUMEN · 学习', icon: 'lumen' },
    todo: { title: '今日待办', icon: 'check-circle' },
    system: { title: 'SYSTEM · 系统状态', icon: 'gauge' }
  };
  function renderDeskWidgets() {
    const layer = $('#deskWidgets');
    if (!layer) return;
    if (isGuestMode()) { layer.innerHTML = ''; updateDeskWidgetDockButtons(); return; }
    const order = ['weather', 'study', 'todo', 'system'];
    const cards = order.filter((id) => deskWidgetState.items[id] && deskWidgetState.items[id].on).map((id) => {
      const it = deskWidgetState.items[id];
      const meta = DW_META[id];
      const modeName = (DESK_WIDGET_MODE_NAMES[id] && DESK_WIDGET_MODE_NAMES[id][it.mode]) || '';
      return `<article class="dw dw-${id} dw-size-${it.size}" data-dw-card="${id}" aria-label="${esc(meta.title)} 桌面小组件">
          <header class="dw-head" data-dw-handle="${id}" title="按住拖动 · 松开放置">
            <span class="dw-tag">${icon(meta.icon)}<span>${meta.title}</span></span>
            <span class="dw-tools">
              <button class="dw-tool" type="button" data-action="desk-widget-mode" data-dw="${id}" title="切换内容 · 当前：${esc(modeName)}" aria-label="切换${esc(meta.title)}显示内容">${icon('refresh')}</button>
              <button class="dw-tool" type="button" data-action="desk-widget-size" data-dw="${id}" title="调整尺寸 · 当前：${esc(DESK_WIDGET_SIZE_NAMES[it.size] || '标准')}" aria-label="调整${esc(meta.title)}小组件尺寸">${icon('layout')}</button>
              <button class="dw-tool" type="button" data-action="hide-desk-widget" data-dw="${id}" title="从桌面隐藏（可在小组件面板重新固定）" aria-label="隐藏${esc(meta.title)}小组件">${icon('close')}</button>
            </span>
          </header>
          <div class="dw-body" data-dw-body="${id}">${dwWidgetBodyHTML(id)}</div>
        </article>`;
    }).join('');
    layer.innerHTML = cards;
    applyDefaultDeskWidgetSlots();
    applyDeskWidgetPositions();
    updateDeskWidgetDockButtons();
    try { syncSystemMonitor(); } catch (err) {}
  }
  function applyDefaultDeskWidgetSlots() {
    const layer = $('#deskWidgets');
    if (!layer) return;
    const cards = $$('.dw', layer);
    if (!cards.length) return;
    let changed = false;
    const placed = [];
    const pending = [];
    const layerW = window.innerWidth, maxBottom = usableH();
    cards.forEach((card) => {
      const id = card.dataset.dwCard;
      const it = deskWidgetState.items[id];
      if (!it) return;
      const w = card.offsetWidth || 296, h = card.offsetHeight || 160;
      /* 预留 260px 高度：天气/学习卡片加载真实数据后可能变高，避免刚排好的卡片随即重叠 */
      const slotH = Math.max(h, 260);
      if (!Number.isFinite(it.x) || !Number.isFinite(it.y)) pending.push({ it, w, h, slotH });
      else placed.push({ x: it.x, y: it.y, w, h: slotH });
    });
    pending.forEach(({ it, w, h, slotH }) => {
      let x = Math.max(8, Math.round(layerW - w - 22));
      let y = 18;
      let guard = 0;
      while (guard < 60) {
        const hit = placed.find((r) => x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y);
        if (!hit) break;
        if (hit.y + hit.h + 14 + h <= maxBottom - 8) {
          y = hit.y + hit.h + 14;
        } else {
          x = Math.max(8, x - w - 14);
          y = 18;
        }
        guard += 1;
      }
      it.x = Math.round(Math.max(8, Math.min(layerW - w - 8, x)));
      it.y = Math.round(Math.min(Math.max(8, y), Math.max(8, maxBottom - h - 8)));
      placed.push({ x: it.x, y: it.y, w, h: slotH });
      changed = true;
    });
    if (changed) saveDeskWidgetState();
  }
  function applyDeskWidgetPositions() {
    const layer = $('#deskWidgets');
    if (!layer) return;
    const cards = $$('.dw', layer);
    if (!cards.length) return;
    let changed = false;
    cards.forEach((card) => {
      const id = card.dataset.dwCard;
      const it = deskWidgetState.items[id];
      if (!it) return;
      if (!Number.isFinite(it.x) || !Number.isFinite(it.y)) return;
      const w = card.offsetWidth || 296, h = card.offsetHeight || 160;
      const maxX = Math.max(8, window.innerWidth - w - 8), maxY = Math.max(8, usableH() - h - 8);
      const nx = Math.round(Math.min(maxX, Math.max(8, it.x)));
      const ny = Math.round(Math.min(maxY, Math.max(8, it.y)));
      if (nx !== it.x || ny !== it.y) { it.x = nx; it.y = ny; changed = true; }
      card.style.left = nx + 'px';
      card.style.top = ny + 'px';
    });
    if (changed) saveDeskWidgetState();
  }
  function syncDeskWidgetPositions() { if (!deskWidgetsReady) return; applyDeskWidgetPositions(); }
  function refreshDeskWidgetBodies() {
    const layer = $('#deskWidgets');
    if (!layer) return;
    const active = document.activeElement;
    let activeId = '', val = '', sel = null;
    if (active && active.matches && active.matches('[data-dw-todo-input]')) {
      const card = active.closest('.dw');
      if (card) { activeId = card.dataset.dwCard; val = active.value; try { sel = [active.selectionStart, active.selectionEnd]; } catch (err) { sel = null; } }
    }
    ['weather', 'study', 'todo', 'system'].forEach((id) => {
      const body = $('[data-dw-body="' + id + '"]', layer);
      if (!body) return;
      const html = dwWidgetBodyHTML(id);
      if (body._dwHtml !== html) { body.innerHTML = html; body._dwHtml = html; }
    });
    if (activeId) {
      const card = $('.dw[data-dw-card="' + activeId + '"]', layer);
      const inp = card ? $('[data-dw-todo-input]', card) : null;
      if (inp) {
        inp.value = val;
        try { inp.focus({ preventScroll: true }); if (sel) inp.setSelectionRange(sel[0], sel[1]); } catch (err) {}
      }
    }
  }
  function syncDeskWidgets() {
    if (!deskWidgetsReady) return;
    const layer = $('#deskWidgets');
    if (!layer) return;
    updateDeskWidgetDockButtons();
    if (isGuestMode()) { if (layer.innerHTML) layer.innerHTML = ''; return; }
    const onIds = ['weather', 'study', 'todo', 'system'].filter((id) => deskWidgetState.items[id] && deskWidgetState.items[id].on);
    const domIds = $$('.dw', layer).map((el) => el.dataset.dwCard);
    if (onIds.length !== domIds.length || onIds.some((id, i) => domIds.indexOf(id) < 0)) { renderDeskWidgets(); return; }
    refreshDeskWidgetBodies();
  }
  function setDeskWidgetOn(id, on, quiet) {
    const it = deskWidgetState.items[id];
    if (!it) return;
    it.on = !!on;
    if (it.on) {
      const layer = $('#deskWidgets');
      if (!Number.isFinite(it.x) || !Number.isFinite(it.y)) {
        it.x = null; it.y = null;
      } else if (layer) {
        const newW = { sm: 236, md: 296, lg: 356 }[it.size] || 296;
        const collide = $$('.dw', layer).some((el) => {
          if (el.dataset.dwCard === id) return false;
          const ox = parseFloat(el.style.left) || 0, oy = parseFloat(el.style.top) || 0;
          const ow = el.offsetWidth || 296, oh = el.offsetHeight || 160;
          return it.x < ox + ow && it.x + newW > ox && it.y < oy + oh && it.y + 260 > oy;
        });
        if (collide) { it.x = null; it.y = null; }
      }
    }
    saveDeskWidgetState();
    renderDeskWidgets();
    if (quiet) return;
    if (it.on) showToast('已开启桌面小组件 · ' + DW_META[id].title, 1800, 'check');
    else showToast('已从桌面隐藏 · 可在「设置 → 系统」或小组件面板重新开启', 2400, 'layout');
  }
  function toggleDeskWidget(id) {
    const it = deskWidgetState.items[id];
    if (!it) return;
    setDeskWidgetOn(id, !it.on, false);
  }
  function setAllDeskWidgets(on) {
    ['weather', 'study', 'todo', 'system'].forEach((id) => {
      const it = deskWidgetState.items[id];
      if (it) it.on = !!on;
    });
    saveDeskWidgetState();
    renderDeskWidgets();
    showToast(on ? '已开启 4 张桌面小组件 · 可拖动摆放' : '已关闭全部桌面小组件', 2200, on ? 'check' : 'layout');
  }
  function hideDeskWidget(id) { setDeskWidgetOn(id, false, false); }
  function cycleDeskWidgetMode(id) {
    const it = deskWidgetState.items[id];
    if (!it) return;
    const modes = DESK_WIDGET_MODES[id] || [];
    if (!modes.length) return;
    if (modes.length === 1) { showToast('系统状态小组件只有「实时状态」一种视图 · 全部为运行时实测', 2200, 'gauge'); return; }
    const next = modes[(modes.indexOf(it.mode) + 1) % modes.length];
    it.mode = next;
    saveDeskWidgetState();
    renderDeskWidgets();
    showToast('已切换为「' + ((DESK_WIDGET_MODE_NAMES[id] && DESK_WIDGET_MODE_NAMES[id][next]) || next) + '」', 1700, 'refresh');
  }
  function cycleDeskWidgetSize(id) {
    const it = deskWidgetState.items[id];
    if (!it) return;
    const next = DESK_WIDGET_SIZES[(DESK_WIDGET_SIZES.indexOf(it.size) + 1) % DESK_WIDGET_SIZES.length];
    it.size = next;
    saveDeskWidgetState();
    renderDeskWidgets();
    showToast('小组件尺寸 · ' + (DESK_WIDGET_SIZE_NAMES[next] || next), 1700, 'layout');
  }
  function retryDeskWeather() {
    try {
      if (typeof fetchMorrow === 'function' && !morrowLoading) fetchMorrow(morrowState.city, { manual: true });
      else showToast('正在获取实时天气，请稍候…', 1800, 'cloud');
    } catch (err) {}
  }
  function unifyWidgetTodosWithFlow() {
    try {
      if (!widgetState || widgetState.unified) return;
      const defTexts = WIDGET_DEFAULT_TODOS.map((t) => String(t && t.text ? t.text : '').trim());
      const wTodos = Array.isArray(widgetState.todos) ? widgetState.todos : [];
      const customW = wTodos.some((t) => t && String(t.text || '').trim() && defTexts.indexOf(String(t.text || '').trim()) < 0);
      if (!Array.isArray(flowState.tasks)) flowState.tasks = [];
      const customF = flowState.tasks.some((t) => t && defTexts.indexOf(String(t.text || '').trim()) < 0);
      if (customW && !customF && wTodos.length) {
        flowState.tasks = wTodos.slice(0, 8).map((t) => ({ id: dwNowId(), text: String((t && t.text) || '').replace(/\s+/g, ' ').trim().slice(0, 34), done: !!(t && t.done), rounds: 0, focusMin: 0 })).filter((t) => t.text);
        saveFlowState();
      } else if (customW && customF) {
        const seen = new Set(flowState.tasks.map((t) => t.text));
        wTodos.forEach((t) => {
          const text = String((t && t.text) || '').replace(/\s+/g, ' ').trim().slice(0, 34);
          if (text && !seen.has(text) && flowState.tasks.length < 8) {
            flowState.tasks.push({ id: dwNowId(), text, done: !!(t && t.done), rounds: 0, focusMin: 0 });
            seen.add(text);
          }
        });
        saveFlowState();
      }
      widgetState.todos = [];
      widgetState.unified = true;
      saveWidgetState();
    } catch (err) {}
  }
  function afterFlowTasksChanged() {
    try { syncFlowUI(); } catch (err) {}
    try { refreshFlowSheet(); } catch (err) {}
    try { renderWidgetTodos(); } catch (err) {}
    try { syncDeskWidgets(); } catch (err) {}
    try { syncWidgetFocus(); } catch (err) {}
  }
  function dwTodoAdd(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 34);
    if (!clean) return false;
    if (!Array.isArray(flowState.tasks)) flowState.tasks = [];
    if (flowState.tasks.length >= 8) { showToast('今日清单最多保留 8 件小事', 2200, 'info'); return false; }
    flowState.tasks.push({ id: dwNowId(), text: clean, done: false, rounds: 0, focusMin: 0 });
    saveFlowState();
    afterFlowTasksChanged();
    return true;
  }
  function dwTodoSetDone(id, done) {
    const t = (flowState.tasks || []).find((x) => x.id === id);
    if (!t) return null;
    t.done = !!done;
    saveFlowState();
    afterFlowTasksChanged();
    return t;
  }
  function dwTodoDelete(id) {
    if (!Array.isArray(flowState.tasks)) return false;
    const before = flowState.tasks.length;
    flowState.tasks = flowState.tasks.filter((x) => x.id !== id);
    if (flowState.tasks.length === before) return false;
    saveFlowState();
    afterFlowTasksChanged();
    return true;
  }
  function dwTodoSetFocus(id) {
    const t = (flowState.tasks || []).find((x) => x.id === id);
    if (!t) return false;
    flowState.task = t.text;
    saveFlowState();
    afterFlowTasksChanged();
    showToast('已设为当前专注任务 · ' + t.text, 1900, 'pomodoro');
    return true;
  }
  function onDeskWidgetPointerDown(e) {
    if (e.button != null && e.button !== 0) return;
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    const head = target.closest('.dw-head');
    if (!head || target.closest('button')) return;
    const card = head.closest('.dw');
    if (!card) return;
    const id = card.dataset.dwCard;
    const it = deskWidgetState.items[id];
    if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) return;
    e.preventDefault();
    dwDragState = { id, card, it, startX: e.clientX, startY: e.clientY, origX: it.x, origY: it.y, pointerId: e.pointerId };
    try { head.setPointerCapture(e.pointerId); } catch (err) {}
    card.classList.add('is-dragging');
  }
  function onDeskWidgetPointerMove(e) {
    if (!dwDragState) return;
    const st = dwDragState;
    const card = st.card;
    if (!card || !card.isConnected) return;
    const w = card.offsetWidth || 296, h = card.offsetHeight || 160;
    const maxX = Math.max(8, window.innerWidth - w - 8), maxY = Math.max(8, usableH() - h - 8);
    const nx = Math.round(Math.min(maxX, Math.max(8, st.origX + (e.clientX - st.startX))));
    const ny = Math.round(Math.min(maxY, Math.max(8, st.origY + (e.clientY - st.startY))));
    card.style.left = nx + 'px';
    card.style.top = ny + 'px';
    st.it.x = nx; st.it.y = ny;
  }
  function onDeskWidgetPointerUp(e) {
    if (!dwDragState) return;
    const st = dwDragState;
    dwDragState = null;
    try { st.card.classList.remove('is-dragging'); } catch (err) {}
    saveDeskWidgetState();
    if (st.it && Number.isFinite(st.it.x)) showToast('位置已保存 · ' + DW_META[st.id].title, 1300, 'check');
  }
  function onDeskWidgetClick(e) {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    const tog = target.closest('[data-dw-todo-toggle]');
    if (tog) {
      const id = tog.dataset.dwTodoToggle;
      const t = (flowState.tasks || []).find((x) => x.id === id);
      if (t) dwTodoSetDone(id, !t.done);
      return;
    }
    const foc = target.closest('[data-dw-todo-focus]');
    if (foc) { dwTodoSetFocus(foc.dataset.dwTodoFocus); return; }
    const del = target.closest('[data-dw-todo-del]');
    if (del) {
      if (dwTodoDelete(del.dataset.dwTodoDel)) showToast('已移除这条待办', 1600, 'minus');
      return;
    }
  }
  function onDeskWidgetSubmit(e) {
    const form = e.target instanceof Element ? e.target.closest('[data-dw-todo-form]') : null;
    if (!form) return;
    e.preventDefault();
    const inp = $('[data-dw-todo-input]', form);
    const text = inp ? String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 34) : '';
    if (!text) { if (inp) inp.focus({ preventScroll: true }); return; }
    if (dwTodoAdd(text)) setTimeout(() => { const n = $('#deskWidgets [data-dw-todo-input]'); if (n) { try { n.focus({ preventScroll: true }); } catch (err) {} } }, 20);
  }
  function clearDeskTodoDragClasses() {
    $$('#deskWidgets .dw-todo-item.is-dragging, #deskWidgets .dw-todo-item.is-drop-before').forEach((el) => el.classList.remove('is-dragging', 'is-drop-before'));
  }
  function onDeskTodoDragStart(e) {
    const target = e.target instanceof Element ? e.target : null;
    const item = target ? target.closest('.dw-todo-item') : null;
    if (!item) return;
    dwDragTodoId = item.dataset.dwTodoId || null;
    if (!dwDragTodoId) return;
    try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dwDragTodoId); } catch (err) {}
    item.classList.add('is-dragging');
  }
  function onDeskTodoDragOver(e) {
    if (!dwDragTodoId) return;
    const list = e.target instanceof Element ? e.target.closest('.dw-todo-list') : null;
    if (!list) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (err) {}
    $$('#deskWidgets .dw-todo-item').forEach((el) => el.classList.remove('is-drop-before'));
    const tgt = e.target instanceof Element ? e.target.closest('.dw-todo-item') : null;
    if (tgt && tgt.dataset.dwTodoId && tgt.dataset.dwTodoId !== dwDragTodoId) tgt.classList.add('is-drop-before');
  }
  function onDeskTodoDrop(e) {
    if (!dwDragTodoId) return;
    const list = e.target instanceof Element ? e.target.closest('.dw-todo-list') : null;
    if (!list) return;
    e.preventDefault();
    const dragId = dwDragTodoId;
    dwDragTodoId = null;
    const tgt = e.target instanceof Element ? e.target.closest('.dw-todo-item') : null;
    const targetId = tgt ? (tgt.dataset.dwTodoId || '') : '';
    clearDeskTodoDragClasses();
    if (targetId === dragId) return;
    const tasks = Array.isArray(flowState.tasks) ? flowState.tasks : [];
    const fromIdx = tasks.findIndex((t) => t.id === dragId);
    if (fromIdx < 0) return;
    const moved = tasks.splice(fromIdx, 1)[0];
    if (targetId) {
      const ti = tasks.findIndex((t) => t.id === targetId);
      if (ti >= 0) tasks.splice(ti, 0, moved); else tasks.push(moved);
    } else {
      tasks.push(moved);
    }
    saveFlowState();
    afterFlowTasksChanged();
    showToast('已调整待办顺序', 1400, 'check');
  }
  function onDeskTodoDragEnd() {
    dwDragTodoId = null;
    clearDeskTodoDragClasses();
  }
  function initDeskWidgets() {
    const layer = $('#deskWidgets');
    if (!layer) return;
    layer.addEventListener('pointerdown', onDeskWidgetPointerDown);
    window.addEventListener('pointermove', onDeskWidgetPointerMove);
    window.addEventListener('pointerup', onDeskWidgetPointerUp);
    window.addEventListener('pointercancel', onDeskWidgetPointerUp);
    layer.addEventListener('click', onDeskWidgetClick);
    layer.addEventListener('submit', onDeskWidgetSubmit);
    layer.addEventListener('dragstart', onDeskTodoDragStart);
    layer.addEventListener('dragover', onDeskTodoDragOver);
    layer.addEventListener('drop', onDeskTodoDrop);
    layer.addEventListener('dragend', onDeskTodoDragEnd);
    layer.addEventListener('dragleave', (e) => {
      const list = e.target instanceof Element ? e.target.closest('.dw-todo-list') : null;
      if (list && (!e.relatedTarget || !list.contains(e.relatedTarget))) $$('.dw-todo-item.is-drop-before', layer).forEach((el) => el.classList.remove('is-drop-before'));
    });
    deskWidgetsReady = true;
    renderDeskWidgets();
    updateDeskWidgetDockButtons();
  }
  function initFeatureExtras() {
    const picker = $('#backupPicker');
    if (picker) {
      picker.addEventListener('change', () => {
        const f = picker.files && picker.files[0];
        picker.value = '';
        if (!f) return;
        if (f.size > 256 * 1024 * 1024) { showBackupModal({ ok: false, error: '备份文件超过 256MB，无法在浏览器内导入' }); return; }
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            showBackupModal(validateBackupPayload(parsed), parsed);
          } catch (err) {
            showBackupModal({ ok: false, error: '文件不是有效的 JSON，无法解析备份' });
          }
        };
        reader.onerror = () => showBackupModal({ ok: false, error: '读取备份文件失败，请重试' });
        reader.readAsText(f);
      });
    }
    const modal = $('#backupModal');
    if (modal) {
      modal.addEventListener('click', (e) => { if (e.target === modal) closeBackupModal(); });
    }
    /* 访客模式下屏蔽系统右键菜单 */
    document.addEventListener('contextmenu', (e) => {
      if (!isGuestMode()) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }

