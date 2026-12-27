  /* =========================================================
     Clock & calendar & overlays
     ========================================================= */
  let clockTimer = null;
  let clockMinuteKey = '';
  /* ---------- 动态氛围壁纸：本地时间 + Morrow 实时天气驱动 ---------- */
  let ambientRaf = 0, ambientParticleScene = '', ambientParticles = [], ambientLastKey = '';
  function ambientPhaseNow(view) {
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    let sr = NaN, ss = NaN;
    if (view && view.sunDetail && view.sunDetail.span) {
      const p = (s) => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})$/); return m ? (+m[1]) * 60 + (+m[2]) : NaN; };
      sr = p(view.sunDetail.sunrise); ss = p(view.sunDetail.sunset);
    }
    if (Number.isFinite(sr) && Number.isFinite(ss) && ss > sr) {
      if (minutes >= sr - 45 && minutes < sr + 70) return 'dawn';
      if (minutes >= sr + 70 && minutes < ss - 55) return 'day';
      if (minutes >= ss - 55 && minutes < ss + 50) return 'dusk';
      return 'night';
    }
    if (minutes < 5 * 60) return 'night';
    if (minutes < 7 * 60 + 30) return 'dawn';
    if (minutes < 17 * 60) return 'day';
    if (minutes < 19 * 60 + 30) return 'dusk';
    return 'night';
  }
  function ambientWeatherScene(view) {
    if (!view || !view.cond) return 'none';
    const k = view.cond.key;
    if (k === 'rain') return 'rain';
    if (k === 'storm') return 'storm';
    if (k === 'snow') return 'snow';
    if (k === 'fog') return 'fog';
    if (k === 'cloudy' || k === 'partly') return 'cloud';
    return 'clear';
  }
  function ambientCanAnimate() {
    return prefs.ambient !== false && prefs.motion !== false && prefs.perfMode !== true && document.hidden !== true && !(prefs.customBgOn && prefs.customBgId);
  }
  function ambientCanvases() { return $$('.wp-ambient-canvas'); }
  function sizeAmbientCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    ambientCanvases().forEach((c) => {
      const tw = Math.round(w * dpr), th = Math.round(h * dpr);
      if (c.width !== tw || c.height !== th) { c.width = tw; c.height = th; }
      c._w = w; c._h = h; c._dpr = dpr;
    });
  }
  function stopAmbientParticles(clear) {
    if (ambientRaf) { cancelAnimationFrame(ambientRaf); ambientRaf = 0; }
    ambientParticleScene = '';
    ambientParticles = [];
    if (clear) ambientCanvases().forEach((c) => { try { const g = c.getContext('2d'); if (g) g.clearRect(0, 0, c.width, c.height); } catch (err) {} });
  }
  function seedAmbientParticles(scene) {
    const arr = [];
    const rnd = Math.random;
    if (scene === 'rain' || scene === 'storm') {
      const n = scene === 'storm' ? 110 : 68;
      for (let i = 0; i < n; i++) arr.push({ x: rnd(), y: rnd(), len: 0.012 + rnd() * 0.024, sp: 0.55 + rnd() * 0.85, a: 0.05 + rnd() * 0.12, w: rnd() });
    } else if (scene === 'snow') {
      for (let i = 0; i < 46; i++) arr.push({ x: rnd(), y: rnd(), r: 0.8 + rnd() * 2.1, sp: 0.025 + rnd() * 0.055, drift: 0.008 + rnd() * 0.02, ph: rnd() * 6.28, a: 0.16 + rnd() * 0.32 });
    } else if (scene === 'fog') {
      for (let i = 0; i < 6; i++) arr.push({ x: rnd(), y: 0.28 + rnd() * 0.5, r: 0.28 + rnd() * 0.24, sp: 0.004 + rnd() * 0.008, a: 0.05 + rnd() * 0.045, ph: rnd() * 6.28 });
    }
    return arr;
  }
  function drawAmbientFrame(dt, scene) {
    const t = performance.now() / 1000;
    ambientCanvases().forEach((c) => {
      const g = c.getContext('2d');
      if (!g) return;
      const w = c._w || window.innerWidth, h = c._h || window.innerHeight, dpr = c._dpr || 1;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (scene === 'rain' || scene === 'storm') {
        g.lineCap = 'round';
        ambientParticles.forEach((p) => {
          p.y += p.sp * dt * 1.55;
          p.x -= (scene === 'storm' ? 0.16 : 0.045) * p.sp * dt;
          if (p.y > 1.08) { p.y = -0.08; p.x = Math.random(); }
          if (p.x < -0.05) p.x = 1.05;
          g.strokeStyle = `rgba(244,246,250,${p.a})`;
          g.lineWidth = 0.7 + p.w * 0.7;
          g.beginPath();
          g.moveTo(p.x * w, p.y * h);
          g.lineTo((p.x - (scene === 'storm' ? 0.012 : 0.004)) * w, (p.y + p.len) * h);
          g.stroke();
        });
      } else if (scene === 'snow') {
        ambientParticles.forEach((p) => {
          p.y += p.sp * dt;
          p.x += Math.sin(t * 0.55 + p.ph) * p.drift * dt;
          if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); }
          if (p.x > 1.04) p.x = -0.04; else if (p.x < -0.04) p.x = 1.04;
          g.fillStyle = `rgba(252,252,252,${p.a})`;
          g.beginPath(); g.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); g.fill();
        });
      } else if (scene === 'fog') {
        ambientParticles.forEach((p) => {
          p.x += p.sp * dt;
          if (p.x > 1.3) p.x = -0.3;
          const cx = (p.x + Math.sin(t * 0.12 + p.ph) * 0.03) * w, cy = p.y * h, rr = p.r * w;
          const grad = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
          grad.addColorStop(0, `rgba(240,242,246,${p.a})`);
          grad.addColorStop(0.55, `rgba(236,239,244,${p.a * 0.45})`);
          grad.addColorStop(1, 'rgba(236,239,244,0)');
          g.fillStyle = grad;
          g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill();
        });
      }
    });
  }
  function startAmbientParticles(scene) {
    stopAmbientParticles(true);
    if (!scene || scene === 'clear' || scene === 'cloud' || scene === 'none') return;
    if (!ambientCanAnimate()) return;
    sizeAmbientCanvases();
    ambientParticleScene = scene;
    ambientParticles = seedAmbientParticles(scene);
    let last = performance.now();
    const step = (ts) => {
      if (!ambientCanAnimate() || ambientParticleScene !== scene) { ambientRaf = 0; return; }
      const dt = Math.min(0.05, Math.max(0.001, (ts - last) / 1000));
      last = ts;
      drawAmbientFrame(dt, scene);
      ambientRaf = requestAnimationFrame(step);
    };
    ambientRaf = requestAnimationFrame(step);
  }
  function syncAmbientScene(force) {
    const root = document.documentElement;
    const view = (typeof morrowLastView !== 'undefined') ? morrowLastView : null;
    const phase = ambientPhaseNow(view);
    const scene = ambientWeatherScene(view);
    const key = [phase, scene, prefs.ambient, prefs.motion, prefs.perfMode, prefs.customBgOn && prefs.customBgId ? '1' : '0', document.hidden ? 'h' : 'v'].join('|');
    if (!force && key === ambientLastKey) return;
    ambientLastKey = key;
    root.dataset.dayphase = phase;
    root.dataset.wxscene = scene;
    if (!ambientCanAnimate() || scene === 'clear' || scene === 'cloud' || scene === 'none') {
      stopAmbientParticles(true);
      return;
    }
    if (ambientParticleScene !== scene || !ambientRaf) startAmbientParticles(scene);
  }
  window.addEventListener('resize', () => { if (ambientRaf) sizeAmbientCanvases(); });
  document.addEventListener('visibilitychange', () => { try { syncAmbientScene(true); } catch (err) {} try { syncSystemMonitor(); } catch (err) {} });

  function updateClock(force) {
    const now = new Date();
    const key = now.getFullYear() + '-' + now.getMonth() + '-' + now.getDate() + '-' + now.getHours() + '-' + now.getMinutes();
    if (!force && key === clockMinuteKey) return;
    clockMinuteKey = key;
    try { syncAmbientScene(); } catch (err) {}
    const hh = pad2(now.getHours()), mm = pad2(now.getMinutes());
    const tbTime = $('#tbTime'), tbDate = $('#tbDate');
    if (tbTime) tbTime.textContent = `${hh}:${mm}`;
    if (tbDate) tbDate.textContent = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
    const mhTime = $('#mhTime'), mhDate = $('#mhDate'), mhWeek = $('#mhWeek');
    if (mhTime) mhTime.textContent = `${hh}:${mm}`;
    if (mhDate) mhDate.textContent = `${now.getMonth() + 1}月${now.getDate()}日 ${WEEK_SHORT[now.getDay()]}`;
    if (mhWeek) mhWeek.textContent = `${WEEK_FULL[now.getDay()]} · ${THEME_INFO[prefs.theme].name}`;
    const lock = $('#lockScreen');
    if (lock) {
      const lt = $('#lockTime'), ld = $('#lockDate');
      if (lt) lt.textContent = `${hh}:${mm}`;
      if (ld) ld.textContent = `${now.getMonth() + 1}月${now.getDate()}日 ${WEEK_FULL[now.getDay()]}`;
    }
  }

  function scheduleClock() {
    clearTimeout(clockTimer);
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes() + 1, 0, 30);
    clockTimer = setTimeout(() => {
      updateClock(true);
      scheduleClock();
    }, Math.max(400, next.getTime() - Date.now()));
  }

  function initClock() {
    updateClock(true);
    scheduleClock();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      updateClock(true);
      scheduleClock();
    });
  }

  /* 任务栏时钟弹出面板里的小月历（与「日历」应用的 renderCalendar 区分命名，避免相互覆盖） */
  function renderNotifyCalendar() {
    if (!state.calendar) return;
    const cal = state.calendar;
    const sel = cal.selected;
    const title = $('#calSelected'), label = $('#calMonthLabel'), grid = $('#calGrid');
    if (title) title.textContent = `${sel.getMonth() + 1}月${sel.getDate()}日 ${WEEK_FULL[sel.getDay()]}`;
    if (label) label.textContent = `${cal.year}年${cal.month + 1}月`;
    if (!grid) return;
    const first = new Date(cal.year, cal.month, 1);
    const offset = (first.getDay() + 6) % 7;
    const startDate = new Date(cal.year, cal.month, 1 - offset);
    const today = cal.today;
    let html = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      const isOther = d.getMonth() !== cal.month;
      const isToday = d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
      const isSel = d.getFullYear() === sel.getFullYear() && d.getMonth() === sel.getMonth() && d.getDate() === sel.getDate();
      const cls = 'cal-day' + (isOther ? ' is-other' : '') + (isToday ? ' is-today' : '') + (!isToday && isSel ? ' is-selected' : '');
      html += `<button class="${cls}" type="button" data-cal-date="${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}"${isOther ? ' tabindex="-1"' : ''} aria-label="${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日${isToday ? ' · 今天' : ''}"${isToday ? ' aria-current="date"' : ''}>${d.getDate()}</button>`;
    }
    grid.innerHTML = html;
  }

  function initCalendar() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    state.calendar = { year: today.getFullYear(), month: today.getMonth(), today, selected: new Date(today.getTime()) };
    renderNotifyCalendar();
    const prev = $('#calPrev'), next = $('#calNext'), grid = $('#calGrid'), clear = $('#clearNotifs');
    if (prev) prev.addEventListener('click', () => {
      const cal = state.calendar;
      cal.month -= 1;
      if (cal.month < 0) { cal.month = 11; cal.year -= 1; }
      cal.selected = new Date(cal.year, cal.month, 1);
      renderNotifyCalendar();
    });
    if (next) next.addEventListener('click', () => {
      const cal = state.calendar;
      cal.month += 1;
      if (cal.month > 11) { cal.month = 0; cal.year += 1; }
      cal.selected = new Date(cal.year, cal.month, 1);
      renderNotifyCalendar();
    });
    if (grid) grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cal-date]');
      if (!btn) return;
      const parts = btn.dataset.calDate.split('-').map(Number);
      const cal = state.calendar;
      cal.year = parts[0]; cal.month = parts[1] - 1; cal.selected = new Date(parts[0], parts[1] - 1, parts[2]);
      renderNotifyCalendar();
    });
    if (clear) clear.addEventListener('click', () => { clearAllNotifications(); });
  }

  /* ---------- Notification center 2.0: persistent activity feed + DND ---------- */
  const NOTIF_KEY = 'zjs-win11-notifs-v3';
  const MAX_NOTIFS = 24;
  const NOTIF_APP_LABELS = {
    neon: '霓虹崩解', monoide: 'MONO IDE',
    flow: 'Flow · 专注', morrow: 'Morrow · 天气', lumen: 'Lumen · 学习', orbit: 'Orbit · 画布',
    pulse: 'Pulse · 片段', works: '作品集', contact: '联系我', settings: '设置', desktop: '桌面',
    recycle: '回收站', notepad: '记事本', explorer: '资源管理器', calendar: '日历', browser: '浏览器',
    system: '系统'
  };
  let notifFilter = 'all';
  function notifAppLabel(app) { return NOTIF_APP_LABELS[app] || (app ? '其他' : '系统'); }
  function normalizeNotification(n) {
    if (!n || typeof n !== 'object') return null;
    if (typeof n.title !== 'string' || !n.title.trim()) return null;
    return {
      id: String(n.id || ('n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7))),
      title: n.title.trim().slice(0, 80),
      body: String(n.body || '').trim().slice(0, 180),
      icon: typeof n.icon === 'string' && n.icon ? n.icon : 'info',
      tone: n.tone === 'ink' ? 'ink' : 'paper',
      app: typeof n.app === 'string' ? n.app : '',
      unread: !!n.unread,
      ts: Number(n.ts) || Date.now()
    };
  }
  function loadNotifications() {
    try {
      const raw = localStorage.getItem(NOTIF_KEY);
      if (raw === null) return null;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.map(normalizeNotification).filter(Boolean).slice(0, MAX_NOTIFS);
    } catch (err) { return null; }
  }
  let notifStore = loadNotifications();
  function saveNotifications() {
    try { localStorage.setItem(NOTIF_KEY, JSON.stringify(notifStore || [])); } catch (err) {}
  }
  function seedNotificationsFromDom() {
    /* 旧版通知中心用三条写死的示例通知占位。现在只记录真实发生的事件，不再从 DOM 播种假通知。 */
    return [];
  }
  function notifTimeText(ts) {
    const diff = Math.max(0, Date.now() - (Number(ts) || 0));
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
    const d = new Date(Number(ts));
    return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  }
  function unreadNotifCount() {
    return (notifStore || []).filter((n) => n.unread).length;
  }
  function updateNotifBadge() {
    const badge = $('#notifUnread');
    const count = unreadNotifCount();
    const clock = $('#clockBtn');
    if (clock) clock.setAttribute('aria-label', count ? `通知 ${count} 条未读，日期和时间` : '通知、日期和时间');
    if (!badge) return;
    const txt = count > 9 ? '9+' : String(count);
    const inited = badge.dataset.dawnBadge === '1';
    const prevN = Number(badge.dataset.dawnN || 0);
    const prevTxt = badge.dataset.dawnTxt || '';
    badge.dataset.dawnBadge = '1';
    badge.dataset.dawnN = String(count);
    badge.dataset.dawnTxt = txt;
    const scaleFor = (n) => Math.min(1.28, 1 + Math.max(0, n - 1) * 0.07).toFixed(3);
    if (!inited) {
      /* 首次同步：只把当前的未读数与大小放到角标上，不播动画 */
      badge.hidden = count === 0;
      badge.textContent = txt;
      badge._dawnShown = txt;
      badge.style.transform = count > 0 ? `scale(${scaleFor(count)})` : '';
      if (count > 0) badge.classList.add('dawn-badge-live');
      return;
    }
    if (badge._popTimer) { clearTimeout(badge._popTimer); badge._popTimer = 0; }
    if (badge._popAnim) { try { badge._popAnim.cancel(); } catch (err) {} badge._popAnim = null; }
    if (count > 0) {
      badge.hidden = false;
      const shown = badge._dawnShown === undefined ? prevTxt : badge._dawnShown;
      const rolling = !!badge.querySelector(':scope > span');
      if (txt !== shown && badge.classList.contains('dawn-badge-live') && dawnMotion()) {
        /* DawnUI Badge：新通知让计数滚动 + 角标长大一点 */
        dawnRollBadge(badge, shown, txt, count >= prevN ? 1 : -1);
      } else if (!rolling) {
        /* 同一计数被再次同步（例如 applyPrefs）时不打断正在进行的滚动 */
        badge.textContent = txt;
      }
      badge._dawnShown = txt;
      badge.style.transform = `scale(${scaleFor(count)})`;
      badge.classList.add('dawn-badge-live');
      return;
    }
    /* count === 0：把角标“啪”地弹走，散成几颗小水滴 */
    const wasVisible = !badge.hidden && prevN > 0;
    badge._dawnShown = txt;
    badge.style.transform = '';
    if (wasVisible && dawnMotion()) {
      badge.textContent = txt;
      const prevScale = scaleFor(prevN);
      try {
        badge._popAnim = badge.animate([
          { transform: `scale(${prevScale})`, opacity: 1 },
          { transform: 'scale(1.32)', opacity: 1, offset: .32 },
          { transform: 'scale(0)', opacity: 0 }
        ], { duration: 300, easing: 'cubic-bezier(.5,-.7,.7,.5)', fill: 'forwards' });
        dawnBadgeDrops(badge);
        badge._popTimer = setTimeout(() => {
          if (badge._popAnim) { try { badge._popAnim.cancel(); } catch (err) {} badge._popAnim = null; }
          if (unreadNotifCount() === 0) badge.hidden = true;
          badge._popTimer = 0;
        }, 320);
      } catch (err) {
        badge.hidden = true;
      }
    } else {
      badge.hidden = true;
      badge.textContent = txt;
    }
  }
  function renderNotifications(opts) {
    const list = $('#notifList'), empty = $('#notifEmpty'), clear = $('#clearNotifs');
    if (!list) return;
    const all = notifStore || [];
    const apps = [];
    all.forEach((n) => { if (n.app && apps.indexOf(n.app) === -1) apps.push(n.app); });
    if (notifFilter !== 'all' && apps.indexOf(notifFilter) === -1) notifFilter = 'all';
    const items = notifFilter === 'all' ? all : all.filter((n) => n.app === notifFilter);
    const filters = $('#notifFilters');
    if (filters) {
      filters.hidden = apps.length === 0;
      filters.innerHTML = apps.length ? [`<button class="notif-filter${notifFilter === 'all' ? ' is-on' : ''}" type="button" role="tab" aria-selected="${notifFilter === 'all'}" data-notif-filter="all">全部<em>${all.length}</em></button>`].concat(apps.map((app) => {
        const count = all.filter((n) => n.app === app).length;
        return `<button class="notif-filter${notifFilter === app ? ' is-on' : ''}" type="button" role="tab" aria-selected="${notifFilter === app}" data-notif-filter="${esc(app)}">${esc(notifAppLabel(app))}<em>${count}</em></button>`;
      })).join('') : '';
    }
    const entrance = !!(opts && opts.entrance) && dawnMotion();
    list.classList.toggle('is-dawn-in', entrance);
    list.innerHTML = items.map((n, i) => `<div class="notif-swipe" data-notif-wrap style="--i:${Math.min(i, 8)}">
      <span class="notif-swipe-bg" aria-hidden="true">${icon('trash')}<em>删除</em></span>
      <button class="notif-item${n.unread ? ' is-unread' : ''}" type="button" data-notif data-notif-id="${esc(n.id)}" data-notif-app="${esc(n.app)}" title="点击查看 · 向左滑动删除" style="--i:${Math.min(i, 8)}">
        <span class="icon-tile${n.tone === 'ink' ? ' is-ink' : ''}">${icon(n.icon)}</span>
        <div><b>${esc(n.title)}</b><p>${esc(n.body)}</p><span class="notif-meta"><em class="notif-app-tag">${esc(notifAppLabel(n.app))}</em><time>${esc(notifTimeText(n.ts))}</time></span></div>
      </button>
    </div>`).join('');
    if (empty) {
      empty.hidden = items.length > 0;
      const eb = empty.querySelector('b'), es = empty.querySelector('span');
      if (eb && es) {
        if (all.length && notifFilter !== 'all') {
          eb.textContent = '这个应用还没有新通知';
          es.textContent = '切回「全部」看看其它真实动态，或等下一次事件发生。';
        } else {
          eb.textContent = '暂时没有新通知';
          es.textContent = '完成一轮专注、导出备份、收到降水提醒或整理桌面文件后，真实发生的事情会记录在这里。';
        }
      }
    }
    if (clear) clear.style.visibility = all.length ? 'visible' : 'hidden';
    const readAll = $('#notifReadAll');
    if (readAll) {
      const hasUnread = all.some((n) => n.unread);
      readAll.style.visibility = all.length ? 'visible' : 'hidden';
      readAll.disabled = !hasUnread;
    }
    updateNotifBadge();
  }
  function pushNotification(data) {
    if (!notifStore) notifStore = [];
    const n = normalizeNotification(Object.assign({ app: 'system' }, data, {
      ts: (data && data.ts) || Date.now(),
      unread: data && typeof data.unread === 'boolean' ? data.unread : true
    }));
    if (!n) return;
    if (state.flyout === 'notif') n.unread = false;
    notifStore.unshift(n);
    if (notifStore.length > MAX_NOTIFS) notifStore.length = MAX_NOTIFS;
    saveNotifications();
    renderNotifications();
    try {
      if (state.flyout !== 'notif' && !prefs.dnd && !document.hidden) playUiSound('notify');
    } catch (err) {}
    /* 通知中心开着时，新通知从上方落入（DawnUI Toast / Notice 堆叠思路） */
    if (state.flyout === 'notif' && dawnMotion()) {
      const first = $('#notifList .notif-swipe');
      dawnAnimate(first, [
        { opacity: 0, transform: 'translateY(-12px) scale(1.03)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    }
  }
  function markNotificationsRead() {
    if (!notifStore) return;
    let changed = false;
    notifStore.forEach((n) => { if (n.unread) { n.unread = false; changed = true; } });
    if (!changed) return;
    saveNotifications();
    $$('#notifList .notif-item.is-unread').forEach((el) => el.classList.remove('is-unread'));
    const readAll = $('#notifReadAll'); if (readAll) readAll.disabled = true;
    updateNotifBadge();
    showToast('全部通知已标为已读', 1600, 'check');
  }
  function clearAllNotifications() {
    notifStore = [];
    saveNotifications();
    renderNotifications();
    showToast('通知已清空', 2200, 'check');
  }
  function openNotification(id) {
    const n = (notifStore || []).find((item) => item.id === id);
    if (!n) return;
    if (n.unread) { n.unread = false; saveNotifications(); updateNotifBadge(); }
    if (n.app && APPS[n.app]) {
      closeFlyouts();
      openApp(n.app);
    } else {
      showToast('已查看这条通知', 1600, 'check');
    }
  }
  /* ---------- 通知左滑删除（鼠标按住向左拖 / 触摸左滑，松开过阈值即删除，未过阈值带回弹滑回） ---------- */
  function removeNotificationItem(id, opts) {
    if (!notifStore) return;
    const before = notifStore.length;
    notifStore = notifStore.filter((n) => n.id !== id);
    if (notifStore.length === before) return;
    saveNotifications();
    renderNotifications();
    updateNotifBadge();
    if (!(opts && opts.silent)) showToast('已删除 1 条通知', 1900, 'trash');
  }
  function snapBackNotification(item, wrap) {
    const from = item.style.transform || 'translate3d(0px,0,0)';
    item.style.transform = '';
    if (wrap) { wrap.classList.remove('is-armed'); wrap.style.removeProperty('--sw'); }
    if (dawnMotion() && typeof item.animate === 'function') {
      try {
        item.animate([
          { transform: from, offset: 0 },
          { transform: 'translate3d(10px,0,0)', offset: 0.62 },
          { transform: 'translate3d(-3px,0,0)', offset: 0.84 },
          { transform: 'translate3d(0,0,0)', offset: 1 }
        ], { duration: 430, easing: 'cubic-bezier(.22,1,.36,1)' });
      } catch (err) {}
    }
  }
  function dismissNotificationItem(id, wrap) {
    if (!wrap || !wrap.isConnected) { removeNotificationItem(id); return; }
    wrap.classList.add('is-removing');
    const finish = () => removeNotificationItem(id);
    if (!dawnMotion() || typeof wrap.animate !== 'function') { finish(); return; }
    let done = false;
    const once = () => { if (done) return; done = true; finish(); };
    try {
      /* 先滑出左侧屏幕边缘，再像卡片收拢一样把高度压扁，下方通知顺滑补位 */
      const h = wrap.offsetHeight;
      const slide = wrap.animate([
        { transform: 'translate3d(0,0,0)', opacity: 1 },
        { transform: 'translate3d(-108%,0,0)', opacity: .35 }
      ], { duration: 190, easing: 'cubic-bezier(.4,0,.9,.4)', fill: 'forwards' });
      slide.onfinish = () => {
        if (!wrap.isConnected) { once(); return; }
        try {
          const collapse = wrap.animate([
            { height: h + 'px', marginBottom: '0px', opacity: 0 },
            { height: '0px', marginBottom: '-6px', opacity: 0 }
          ], { duration: 170, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
          collapse.onfinish = once;
        } catch (err) { once(); }
      };
      setTimeout(once, 560);
    } catch (err) { finish(); }
  }
  function initNotificationSwipe(list) {
    if (!list || list._swipeBound) return;
    list._swipeBound = true;
    let drag = null;
    const resetDrag = () => { drag = null; };
    list.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const item = e.target instanceof Element ? e.target.closest('.notif-item[data-notif-id]') : null;
      if (!item || !list.contains(item)) return;
      const wrap = item.closest('.notif-swipe');
      if (!wrap || wrap.classList.contains('is-removing')) return;
      drag = { item, wrap, id: item.dataset.notifId, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, axis: null, t0: performance.now(), moved: false };
    });
    list.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.x0;
      const dy = e.clientY - drag.y0;
      if (!drag.axis) {
        if (Math.hypot(dx, dy) < 6) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.15) {
          drag.axis = 'x';
          drag.wrap.classList.add('is-swiping');
          try { drag.item.setPointerCapture(e.pointerId); } catch (err) {}
        } else { resetDrag(); return; }
      }
      if (e.cancelable) e.preventDefault();
      drag.moved = true;
      drag.item._swipeAt = performance.now();
      const maxLeft = Math.max(86, drag.wrap.offsetWidth * 0.6);
      let x = dx;
      if (x > 0) x *= 0.2;                                               /* 右滑几乎拖不动，只留一点橡皮筋阻尼 */
      if (x < -maxLeft) x = -maxLeft - Math.min(16, (-x - maxLeft) * 0.2);
      drag.dx = x;
      drag.wrap.style.setProperty('--sw', clamp(Math.abs(x) / 84, 0, 1).toFixed(3));
      drag.wrap.classList.toggle('is-armed', x <= -72);
      drag.item.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    }, { passive: false });
    const end = (e) => {
      if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.pointerId)) return;
      const d = drag;
      resetDrag();
      if (!d.moved) return;
      const elapsed = Math.max(1, performance.now() - d.t0);
      const velocity = d.dx / elapsed;
      d.wrap.classList.remove('is-swiping');
      d.item._swipeAt = performance.now();
      if (e.type === 'pointercancel') { snapBackNotification(d.item, d.wrap); return; }
      const dismiss = d.dx <= -72 || (velocity < -0.55 && d.dx <= -34);
      if (dismiss) {
        /* 松手时先补齐到滑出位置，再交给滑出 + 收拢动画 */
        d.item.style.transform = '';
        dismissNotificationItem(d.id, d.wrap);
      } else snapBackNotification(d.item, d.wrap);
    };
    list.addEventListener('pointerup', end);
    list.addEventListener('pointercancel', end);
  }
  function initNotifications() {
    if (notifStore === null) {
      /* 通知中心 2.0：从空白开始，只堆积真实事件；旧版 key 里的静态假通知不再迁移 */
      notifStore = [];
      saveNotifications();
    }
    const dnd = $('#notifDnd');
    if (dnd) dnd.addEventListener('click', (e) => { e.stopPropagation(); toggleDnd(); });
    const readAll = $('#notifReadAll');
    if (readAll) readAll.addEventListener('click', (e) => { e.stopPropagation(); markNotificationsRead(); });
    const filters = $('#notifFilters');
    if (filters) filters.addEventListener('click', (e) => {
      const btn = e.target instanceof Element ? e.target.closest('[data-notif-filter]') : null;
      if (!btn) return;
      e.stopPropagation();
      notifFilter = btn.dataset.notifFilter || 'all';
      renderNotifications();
    });
    const list = $('#notifList');
    if (list) {
      list.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? e.target : null;
        const item = t ? t.closest('.notif-item[data-notif-id]') : null;
        if (!item) return;
        /* 刚刚滑动过的通知不算点击，避免误打开 */
        if (item._swipeAt && performance.now() - item._swipeAt < 420) { item._swipeAt = 0; return; }
        openNotification(item.dataset.notifId);
      });
      list.addEventListener('keydown', (e) => {
        if (e.key !== 'Delete' && e.key !== 'Backspace') return;
        const t = e.target instanceof Element ? e.target : null;
        const item = t ? t.closest('.notif-item[data-notif-id]') : null;
        if (!item) return;
        e.preventDefault();
        const wrap = item.closest('.notif-swipe');
        if (wrap) wrap.classList.add('is-removing');
        dismissNotificationItem(item.dataset.notifId, wrap);
      });
      initNotificationSwipe(list);
    }
    renderNotifications();
    syncNotifUI();
  }
  function syncNotifUI() {
    const btn = $('#notifDnd');
    if (!btn) return;
    const on = !!prefs.dnd;
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? '关闭免打扰' : '开启免打扰';
    const use = btn.querySelector('use');
    if (use) use.setAttribute('href', on ? '#i-bell-off' : '#i-bell');
    const label = btn.querySelector('span');
    if (label) label.textContent = on ? '免打扰中' : '免打扰';
    updateNotifBadge();
  }
  function toggleDnd(force) {
    prefs.dnd = typeof force === 'boolean' ? force : !prefs.dnd;
    applyPrefs();
    showToast(prefs.dnd ? '已开启免打扰 · 系统提示将静默记录' : '已关闭免打扰 · 系统提示恢复', 2400, prefs.dnd ? 'bell-off' : 'bell', { force: true });
  }

  let lockContext = 'lock';
  let loginBusy = false;
  let lockRevealTimer = 0;
  let lockRevealDoneTimer = 0;
  let lockPipResetTimer = 0;

  function setLockPipText(text) {
    const lab = $('#lockPipText');
    if (lab) lab.textContent = text;
  }
  function resetLockPipState() {
    clearTimeout(lockPipResetTimer);
    lockPipResetTimer = 0;
    const row = $('#lockPips');
    if (row) {
      row.classList.remove('is-error', 'is-ok');
      row.querySelectorAll('i').forEach((pip) => pip.classList.remove('on', 'err'));
    }
    setLockPipText('输入密码');
  }
  function syncLockPips(pop) {
    const row = $('#lockPips'), input = $('#lockPassword');
    if (!row || !input) return;
    clearTimeout(lockPipResetTimer);
    lockPipResetTimer = 0;
    row.classList.remove('is-error', 'is-ok');
    const val = String(input.value || '');
    const pips = Array.from(row.querySelectorAll('i'));
    pips.forEach((pip, idx) => {
      const was = pip.classList.contains('on');
      const on = idx < Math.min(val.length, pips.length);
      pip.classList.remove('err');
      pip.classList.toggle('on', on);
      if (on && !was && pop && dawnMotion()) {
        try { pip.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' }); } catch (err) {}
      }
    });
    setLockPipText('输入密码');
  }
  function clearLockError() {
    const lock = $('#lockScreen');
    const err = $('#lockError');
    const field = lock ? $('.lock-field', lock) : null;
    if (err) { err.hidden = true; err.textContent = ''; }
    if (field) field.classList.remove('is-error');
  }
  function setLockEye(show, withBlink) {
    const input = $('#lockPassword'), btn = $('#lockEye');
    if (!input || !btn) return;
    input.type = show ? 'text' : 'password';
    btn.classList.toggle('is-show', !!show);
    btn.setAttribute('aria-pressed', String(!!show));
    btn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
    btn.title = show ? '隐藏密码' : '显示密码';
    if (withBlink && dawnMotion()) {
      const svg = btn.querySelector('svg');
      if (svg && svg.animate) {
        try { svg.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.12)' }, { transform: 'scaleY(1)' }], { duration: 260, easing: 'ease-out' }); } catch (err) {}
      }
    }
    try { input.focus({ preventScroll: true }); } catch (err) {}
  }
  function resetLockEye() {
    const input = $('#lockPassword'), btn = $('#lockEye');
    if (input) input.type = 'password';
    if (btn) {
      btn.classList.remove('is-show');
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', '显示密码');
      btn.title = '显示密码';
    }
  }
  function resetLockSubmit() {
    const btn = $('#lockSubmit');
    if (!btn) return;
    btn.classList.remove('is-success');
    const use = btn.querySelector('use');
    if (use) use.setAttribute('href', '#i-arrow-right');
    btn.setAttribute('aria-label', '登录账号');
    btn.title = '登录账号';
  }
  function markLockSubmitSuccess() {
    const btn = $('#lockSubmit');
    if (!btn) return;
    const use = btn.querySelector('use');
    if (use) use.setAttribute('href', '#i-check');
    btn.classList.add('is-success');
    btn.setAttribute('aria-label', '验证通过');
    btn.title = '验证通过';
  }
  function lockPipsSuccess() {
    clearTimeout(lockPipResetTimer);
    lockPipResetTimer = 0;
    const row = $('#lockPips');
    if (!row) return;
    const pips = Array.from(row.querySelectorAll('i'));
    row.classList.remove('is-error');
    row.classList.add('is-ok');
    pips.forEach((pip) => { pip.classList.remove('err'); pip.classList.add('on'); });
    setLockPipText('验证通过');
    if (dawnMotion()) {
      pips.forEach((pip, idx) => {
        try { pip.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-8px) scale(1.22)' }, { transform: 'translateY(0) scale(1)' }], { duration: 420, delay: idx * 50, easing: 'ease-out' }); } catch (err) {}
      });
    }
  }
  function cleanupUnlockVars() {
    $$('#desktopIcons .d-icon').forEach((el) => el.style.removeProperty('--unlock-i'));
    $$('#windowLayer .window').forEach((el) => el.style.removeProperty('--unlock-w'));
    $$('#deskWidgets .dw').forEach((el) => el.style.removeProperty('--unlock-dw'));
  }
  function openLockScreen(reason) {
    lockContext = reason || 'lock';
    closeShortcutGuide();
    closeFlyouts();
    closeContextMenu();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    const lock = $('#lockScreen');
    if (!lock) return;
    clearTimeout(lockRevealTimer);
    clearTimeout(lockRevealDoneTimer);
    clearTimeout(lockPipResetTimer);
    document.documentElement.classList.remove('is-unlocking');
    cleanupUnlockVars();
    lock.classList.remove('is-gone', 'is-leaving', 'is-open');
    const input = $('#lockPassword'), err = $('#lockError'), field = $('.lock-field', lock);
    if (input) input.value = '';
    if (err) { err.hidden = true; err.textContent = ''; }
    if (field) field.classList.remove('is-error');
    resetLockEye();
    resetLockPipState();
    resetLockSubmit();
    updateClock(true);
    void lock.offsetWidth;
    lock.classList.add('is-open');
    lock.setAttribute('aria-hidden', 'false');
    const os = $('#os');
    if (os) os.setAttribute('inert', '');
    document.documentElement.classList.add('lock-open');
    dawnPadlock(false);
    setTimeout(() => {
      if (!lock.classList.contains('is-open') || lock.classList.contains('is-leaving')) return;
      const inp = $('#lockPassword');
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (err2) {} }
    }, 160);
  }
  function lockDesktop(reason) { openLockScreen(reason || 'lock'); }
  function closeLockScreen(opts) {
    opts = opts || {};
    const lock = $('#lockScreen');
    if (!lock || !lock.classList.contains('is-open') || lock.classList.contains('is-leaving')) return false;
    const root = document.documentElement;
    const animate = opts.animate !== false && dawnMotion();
    clearTimeout(lockRevealTimer);
    clearTimeout(lockRevealDoneTimer);
    clearTimeout(lockPipResetTimer);
    lock.setAttribute('aria-hidden', 'true');
    const activeNow = document.activeElement;
    if (activeNow instanceof HTMLElement && lock.contains(activeNow)) activeNow.blur();
    const os = $('#os');
    if (os) os.removeAttribute('inert');
    root.classList.remove('lock-open');
    const input = $('#lockPassword'); if (input) input.value = '';
    const err = $('#lockError'); if (err) { err.hidden = true; err.textContent = ''; }
    const field = $('.lock-field', lock); if (field) field.classList.remove('is-error');
    resetLockEye();
    dawnPadlock(true);
    if (!animate) {
      lock.classList.add('is-gone');
      lock.classList.remove('is-open', 'is-leaving');
      void lock.offsetWidth;
      resetLockPipState();
      resetLockSubmit();
      cleanupUnlockVars();
      root.classList.remove('is-unlocking');
      return true;
    }
    /* DawnUI 解锁编排：锁屏整幕上滑，背景视差下沉；桌面图标 / 窗口 / 任务栏按 DOM 顺序依次弹入 */
    const icons = $$('#desktopIcons .d-icon:not([hidden])');
    icons.forEach((el, idx) => el.style.setProperty('--unlock-i', String(Math.min(idx, 18))));
    const wins = $$('#windowLayer .window.is-open:not(.is-closing):not(.is-minimized)')
      .sort((a, b) => (parseInt(a.style.zIndex, 10) || 0) - (parseInt(b.style.zIndex, 10) || 0));
    wins.forEach((el, idx) => el.style.setProperty('--unlock-w', String(idx)));
    const widgets = $$('#deskWidgets .dw');
    widgets.forEach((el, idx) => el.style.setProperty('--unlock-dw', String(Math.min(idx, 5))));
    root.classList.remove('is-unlocking');
    lock.classList.remove('is-leaving');
    void lock.offsetWidth;
    lock.classList.add('is-leaving');
    root.classList.add('is-unlocking');
    lockRevealTimer = setTimeout(() => { lock.classList.remove('is-open'); }, 600);
    lockRevealDoneTimer = setTimeout(() => {
      lock.classList.add('is-gone');
      lock.classList.remove('is-leaving', 'is-open');
      root.classList.remove('is-unlocking');
      cleanupUnlockVars();
      resetLockPipState();
      resetLockSubmit();
    }, 990);
    return true;
  }
  function failLockLogin(message) {
    const lock = $('#lockScreen');
    const input = $('#lockPassword');
    const err = $('#lockError');
    const field = lock ? $('.lock-field', lock) : null;
    const row = $('#lockPips');
    if (err) { err.textContent = message; err.hidden = false; }
    if (field) { field.classList.remove('is-error'); void field.offsetWidth; field.classList.add('is-error'); }
    if (row) {
      const pips = Array.from(row.querySelectorAll('i'));
      const hadDots = pips.some((p) => p.classList.contains('on'));
      row.classList.remove('is-ok');
      if (hadDots) {
        pips.forEach((p) => { if (p.classList.contains('on')) p.classList.add('err'); });
        setLockPipText('请重试');
        if (dawnMotion()) {
          row.classList.remove('is-error'); void row.offsetWidth; row.classList.add('is-error');
          clearTimeout(lockPipResetTimer);
          lockPipResetTimer = setTimeout(() => {
            row.classList.remove('is-error');
            pips.forEach((p) => p.classList.remove('err', 'on'));
            setLockPipText('输入密码');
          }, 560);
        } else {
          pips.forEach((p) => p.classList.remove('err', 'on'));
        }
      }
    }
    if (input) {
      input.value = '';
      try { input.focus({ preventScroll: true }); } catch (err2) {}
    }
  }
  function submitLockLogin(e) {
    if (e) e.preventDefault();
    if (loginBusy) return;
    const lock = $('#lockScreen');
    if (!lock || !lock.classList.contains('is-open') || lock.classList.contains('is-leaving')) return;
    const input = $('#lockPassword');
    const val = input ? String(input.value || '') : '';
    if (!val) { failLockLogin('请输入账号密码'); return; }
    if (val !== ACCOUNT_PASSWORD) { failLockLogin('密码不正确，请重新输入'); return; }
    loginBusy = true;
    const wasGuest = isGuestMode() || lockContext === 'guest-exit';
    const reason = lockContext;
    lockPipsSuccess();
    markLockSubmitSuccess();
    /* 先在锁屏后面恢复桌面（若从访客回来），再让锁屏整幕上滑露出桌面 */
    if (wasGuest) exitGuestMode({ silent: true });
    closeLockScreen({ animate: true });
    try { playUiSound('unlock'); } catch (err) {}
    if (wasGuest) {
      showToast('已登录朱嘉硕的账号 · 个人内容已恢复', 2800, 'check');
    } else {
      showToast(reason === 'boot' ? '欢迎回来，朱嘉硕' : '已解锁 · 欢迎回来，朱嘉硕', 2400, 'check');
    }
    loginBusy = false;
  }
  function guestLoginFromLock() {
    const lock = $('#lockScreen');
    if (!lock || !lock.classList.contains('is-open') || lock.classList.contains('is-leaving')) return;
    if (isGuestMode()) {
      try { renderDeskWidgets(); } catch (err) {}
      try { syncDeskWidgets(); } catch (err) {}
      try { layoutDesktopIcons(); } catch (err) {}
      try { renderStartResults(state.startQuery || ''); } catch (err) {}
      if (!isMobile() && !state.windows.size) openApp('about');
      closeLockScreen({ animate: true });
      showToast('已返回访客展示模式 · 7 件作品仍可继续体验', 2400, 'eye');
    } else {
      enterGuestMode();
      closeLockScreen({ animate: true });
    }
  }
  function initLockScreen() {
    const lock = $('#lockScreen');
    if (!lock) return;
    const form = $('#lockForm');
    if (form) form.addEventListener('submit', submitLockLogin);
    const input = $('#lockPassword');
    if (input) input.addEventListener('input', () => { clearLockError(); syncLockPips(true); });
    const eye = $('#lockEye');
    if (eye) eye.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const visible = !!(input && input.type === 'text');
      setLockEye(!visible, true);
    });
    const guestBtn = $('#lockGuestBtn');
    if (guestBtn) guestBtn.addEventListener('click', (e) => { e.preventDefault(); guestLoginFromLock(); });
    lock.addEventListener('click', (e) => {
      if (!lock.classList.contains('is-open') || lock.classList.contains('is-leaving')) return;
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      if (t.closest('button, input, a')) return;
      const inp = $('#lockPassword');
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (err) {} }
    });
    const panel = $('.lock-panel', lock);
    if (panel) {
      lock.addEventListener('pointermove', (e) => {
        if (!lock.classList.contains('is-open') || lock.classList.contains('is-leaving')) return;
        if (e.pointerType === 'touch' || !dawnMotion()) return;
        const r = panel.getBoundingClientRect();
        if (!r.width || !r.height) return;
        panel.style.setProperty('--lk-mx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        panel.style.setProperty('--lk-my', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      }, { passive: true });
      lock.addEventListener('pointerleave', () => {
        panel.style.removeProperty('--lk-mx');
        panel.style.removeProperty('--lk-my');
      });
    }
    const picker = $('#lockBgPicker');
    if (picker) picker.addEventListener('change', () => {
      const f = picker.files && picker.files[0];
      picker.value = '';
      if (f) handleLockWallpaperPick(f);
    });
  }
  function showPowerOverlay(kind) {
    const overlay = $('#powerOverlay'), title = $('#powerTitle'), sub = $('#powerSub');
    if (!overlay) return;
    hideTaskbarPreview(true);
    if (state.taskView) closeTaskView();
    clearTimeout(state.powerTimer);
    state.overlayMode = kind;
    if (kind === 'sleep') {
      if (title) title.textContent = '已进入睡眠';
      if (sub) sub.textContent = '点击任意位置，唤醒桌面';
      overlay.classList.add('is-sleep');
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      return;
    }
    if (title) title.textContent = '正在重启…';
    if (sub) sub.textContent = '请稍候，正在整理你的桌面';
    overlay.classList.remove('is-sleep');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    state.powerTimer = setTimeout(() => {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      state.overlayMode = null;
      showToast('已重新启动 · 欢迎回到 ZIUO OS 11', 2800, 'sparkles');
    }, 1500);
  }
  function dismissSleepOverlay() {
    const overlay = $('#powerOverlay');
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    state.overlayMode = null;
    showToast('已唤醒桌面 · 继续写点什么吧', 2300, 'sun');
  }

