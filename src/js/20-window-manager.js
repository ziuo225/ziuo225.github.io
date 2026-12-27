  /* =========================================================
     Window manager
     ========================================================= */
  function isMobile() { return window.matchMedia('(max-width: 900px)').matches; }
  function tbSpace() {
    const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tb-space'));
    return Number.isFinite(value) ? value : 74;
  }
  function usableH() { return Math.max(240, window.innerHeight - tbSpace()); }
  function mobileRect() {
    /* 访客模式的顶栏固定在 8px、高约 40px：手机端窗口整体下移，避免标题栏与关闭按钮被盖住 */
    const guest = isGuestMode();
    const top = guest ? 58 : 10;
    const bottomGap = 66;
    return { x: 8, y: top, w: Math.max(260, window.innerWidth - 16), h: Math.max(240, window.innerHeight - top - bottomGap) };
  }
  function guestTopSafe() { return (isGuestMode() && !isMobile()) ? 52 : 0; }

  function computeDefaultRect(def) {
    if (isMobile()) return mobileRect();
    const vw = window.innerWidth, uH = usableH();
    const rail = 112;
    const availW = Math.max(280, vw - rail - 14);
    /* 大屏（1920 及以上）按比例放大默认窗口，避免 1080p 屏幕上窗口显得过小；小屏保持 1:1 */
    const uiScale = Math.min(1.3, Math.max(1, Math.min(availW / 1328, uH / 900)));
    const w = Math.min(Math.round(def.size[0] * uiScale), availW);
    const topSafe = guestTopSafe();
    const h = Math.min(Math.round(def.size[1] * uiScale), uH - 24 - topSafe);
    let x = Math.round(rail + (availW - w) / 2);
    let y = Math.round(Math.max(10 + topSafe, (uH - h) / 2 - 4));
    const seq = state.cascade++;
    const offset = seq === 0 ? 0 : (((seq - 1) % 5) + 1) * 26;
    x = clamp(x + offset, rail, Math.max(rail, vw - w - 12));
    y = clamp(y + offset, 8 + topSafe, Math.max(8 + topSafe, uH - h));
    return { x, y, w, h };
  }
  function getWinRect(win) {
    return {
      x: parseFloat(win.style.left) || 0,
      y: parseFloat(win.style.top) || 0,
      w: parseFloat(win.style.width) || 420,
      h: parseFloat(win.style.height) || 320
    };
  }
  function setRect(win, rect) {
    win.style.left = Math.round(rect.x) + 'px';
    win.style.top = Math.round(rect.y) + 'px';
    win.style.width = Math.round(rect.w) + 'px';
    win.style.height = Math.round(rect.h) + 'px';
  }
  function cancelWindowFlip(win) {
    if (!win) return;
    clearTimeout(win._flipTimer);
    win._flipTimer = null;
    if (!win._flipAnim) { win.classList.remove('is-flipping'); return; }
    const anim = win._flipAnim;
    win._flipAnim = null;
    try { anim.cancel(); } catch (err) {}
    win.classList.remove('is-flipping');
  }
  /* FLIP maximize / restore / snap on the compositor: set the final layout first,
     then animate transform (translate + scale) from the old box to the new one. */
  function animateWindowRect(win, from, duration) {
    if (!win || !from || !win.animate || isMobile() || !prefs.motion) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (win.classList.contains('is-closing') || win.classList.contains('is-dragging') || win.classList.contains('is-minimized') || win.classList.contains('is-taskview')) return;
    const to = getWinRect(win);
    if (!to.w || !to.h) return;
    const dx = (from.x + from.w / 2) - (to.x + to.w / 2);
    const dy = (from.y + from.h / 2) - (to.y + to.h / 2);
    const sx = from.w / to.w, sy = from.h / to.h;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.002 && Math.abs(sy - 1) < 0.002) return;
    cancelWindowFlip(win);
    try {
      win.classList.add('is-flipping');
      const anim = win.animate([
        { transform: `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})` },
        { transform: 'translate3d(0px,0px,0) scale(1,1)' }
      ], { duration: Math.max(120, duration || 240), easing: 'cubic-bezier(.2,.9,.25,1)' });
      win._flipAnim = anim;
      const done = () => {
        clearTimeout(win._flipTimer);
        win._flipTimer = null;
        if (win._flipAnim === anim) win._flipAnim = null;
        win.classList.remove('is-flipping');
      };
      anim.onfinish = done;
      anim.oncancel = done;
      win._flipTimer = setTimeout(done, Math.max(120, duration || 240) + 90);
    } catch (err) { win.classList.remove('is-flipping'); }
  }

  function updateMaxBtn(win) {
    const btn = $('[data-win-act="maximize"]', win);
    if (!btn) return;
    const maxed = win.classList.contains('is-maximized');
    btn.innerHTML = icon(maxed ? 'restore' : 'square');
    btn.setAttribute('aria-label', maxed ? '向下还原' : '最大化');
    btn.setAttribute('title', maxed ? '向下还原' : '最大化');
  }

  function markWindowOpening(win, fresh) {
    win.classList.add('is-opening');
    clearTimeout(win._openingTimer);
    win._openingTimer = setTimeout(() => { win.classList.remove('is-opening'); }, 440);
    /* DawnUI Morph Pill：宽度领先、高度晚半拍跟上，窗口像“鼓起来”而不是等比放大（只在新开窗时播，最小化还原仍滑回任务栏） */
    if (fresh && dawnMotion() && win.animate && !win.classList.contains('is-taskview')) {
      try {
        win.animate([
          { transform: 'translate3d(0,14px,0) scale(.935,.905)', opacity: 0 },
          { transform: 'translate3d(0,5px,0) scale(1.016,.955)', opacity: 1, offset: .34 },
          { transform: 'translate3d(0,0,0) scale(.995,1.016)', opacity: 1, offset: .64 },
          { transform: 'translate3d(0,0,0) scale(1,1)', opacity: 1 }
        ], { duration: 470, easing: 'cubic-bezier(.3,.75,.3,1)' });
      } catch (err) {}
    }
  }

  function createWindow(record) {
    if (state.taskView) closeTaskView();
    const def = record.def;
    const id = record.id;
    const win = document.createElement('section');
    win.className = 'window is-opening';
    win.dataset.winId = id;
    win.dataset.app = def.appId || id;
    win.dataset.tone = def.tone || 'dark';
    if (record.projectId) win.dataset.project = record.projectId;
    win.tabIndex = -1;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', def.name);
    win.innerHTML = `
      <header class="win-titlebar" data-drag-handle>
        <div class="win-title">
          <span class="win-appicon" data-tone="${def.tone || 'dark'}">${icon(def.icon)}</span>
          <span class="win-title-group"><span class="win-name">${esc(def.name)}</span><span class="win-sub">${esc(def.sub || '')}</span></span>
        </div>
        <div class="win-controls">
          <button class="win-btn" type="button" data-win-act="minimize" aria-label="最小化" title="最小化">${icon('minus')}</button>
          <button class="win-btn" type="button" data-win-act="maximize" aria-label="最大化" title="最大化">${icon('square')}</button>
          <button class="win-btn close" type="button" data-win-act="close" aria-label="关闭" title="关闭">${icon('close')}</button>
        </div>
      </header>
      <div class="win-body">${def.render(win)}</div>
      <div class="win-resizers" aria-hidden="true">${['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map((dir) => `<span class="win-rz" data-dir="${dir}"></span>`).join('')}</div>
      <button class="tv-win-close" type="button" data-tv-close aria-label="关闭窗口" title="关闭窗口">${icon('close')}</button>`;
    record.el = win;
    record.openedAt = Number(record.openedAt) || Date.now();
    record.openedMobile = isMobile();
    state.windows.set(id, record);
    const layer = $('#windowLayer');
    if (layer) layer.appendChild(win);
    setRect(win, computeDefaultRect(def));
    win.style.zIndex = String(++state.z);

    if (def.mount) {
      try { def.mount($('.win-body', win), win); } catch (err) { console.error(err); }
    }
    if (prefs.lang === 'en') { try { localizeTree(win); } catch (err) {} }
    bindWindowEvents(win, record);
    requestAnimationFrame(() => {
      if (!win.isConnected) return;
      win.classList.add('is-open');
      markWindowOpening(win, true);
      focusWindow(id);
      refreshSeamHandles();
    });
    return record;
  }

  /* 在内置浏览器窗口中展示网页：没有窗口就打开浏览器并直接进入该网址，已打开则新开标签页展示 */
  function openBrowserUrl(url) {
    const target = normalizeShortcutUrl(url);
    if (!validShortcutUrl(target) || /^mailto:/i.test(target)) return false;
    const existing = state.windows.get('browser');
    const alive = existing && existing.el && existing.el.isConnected && !existing.el.classList.contains('is-closing');
    if (alive && browserSession.open && browserSession.open.win === existing.el) {
      openApp('browser');
      browserSession.open.open(target);
      return true;
    }
    browserSession.pendingUrl = target;
    openApp('browser');
    return true;
  }

  function openApp(appId) {
    if (!APPS[appId]) return;
        if (isGuestMode() && GUEST_APP_IDS.indexOf(appId) === -1) { showToast('访客展示模式开放 7 件作品与展示页 · 个人应用已隐藏', 2400, 'eye'); return; }
    rememberRecent('app:' + appId);
    closeTaskbarMenu();
    if (state.taskView) closeTaskView();
    const existing = state.windows.get(appId);
    if (existing) {
      if (existing.el && existing.el.classList.contains('is-closing')) {
        clearTimeout(existing.el._closeTimer);
        existing.el.remove();
        if (state.windows.get(appId) === existing) state.windows.delete(appId);
      } else { focusWindow(appId); return; }
    }
    if (appId === 'recycle') state.recycleConfirm = null;
    createWindow({ id: appId, appId, group: APPS[appId].group || appId, def: APPS[appId], projectId: null });
    try { playUiSound('open'); } catch (err) {}
    updateTaskbar();
  }

  function openProject(pid) {
    const project = PROJECTS.find((p) => p.id === pid);
    if (!project) return;
    rememberRecent('project:' + pid);
    if (state.taskView) closeTaskView();
    const id = 'proj-' + pid;
    const existing = state.windows.get(id);
    if (existing) {
      if (existing.el && existing.el.classList.contains('is-closing')) {
        clearTimeout(existing.el._closeTimer);
        existing.el.remove();
        if (state.windows.get(id) === existing) state.windows.delete(id);
      } else { focusWindow(id); return; }
    }
    createWindow({ id, appId: 'project', group: 'works', def: projectDef(project), projectId: pid });
    try { playUiSound('open'); } catch (err) {}
    updateTaskbar();
  }

  function openFolder(fid) {
    const folder = getFolder(fid);
    if (!folder) return;
    if (state.taskView) closeTaskView();
    const id = 'folder-' + fid;
    const existing = state.windows.get(id);
    if (existing) {
      if (existing.el && existing.el.classList.contains('is-closing')) {
        clearTimeout(existing.el._closeTimer);
        existing.el.remove();
        if (state.windows.get(id) === existing) state.windows.delete(id);
      } else { focusWindow(id); return; }
    }
    createWindow({ id, appId: 'folder', group: 'works', def: folderDef(folder), projectId: null });
    updateTaskbar();
  }

  function navigateProject(win, pid) {
    const project = PROJECTS.find((p) => p.id === pid);
    if (!project || !win) return;
    const oldId = win.dataset.winId;
    const newId = 'proj-' + pid;
    const rec = state.windows.get(oldId);
    if (rec) {
      const collision = state.windows.get(newId);
      if (collision && collision !== rec && collision.el && collision.el.isConnected && !collision.el.classList.contains('is-closing')) {
        focusWindow(newId);
        return;
      }
      state.windows.delete(oldId);
      rec.id = newId;
      rec.projectId = pid;
      rec.def = projectDef(project);
      win.dataset.winId = newId;
      state.windows.set(newId, rec);
      if (state.activeId === oldId) state.activeId = newId;
    }
    win.dataset.project = pid;
    const nameEl = $('.win-name', win);
    const subEl = $('.win-sub', win);
    if (nameEl) nameEl.textContent = project.title;
    if (subEl) subEl.textContent = isLiveProject(pid) ? LIVE_PROJECT_SUB[pid] : `概念作品 · ${project.category}`;
    win.setAttribute('aria-label', project.title);
    const body = $('.win-body', win);
    if (!body) return;
    body.innerHTML = renderProject(project);
    body.scrollTop = 0;
    const app = $('.project-app', body);
    if (app && app.animate && prefs.motion) {
      try { app.animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' }); } catch (err) {}
    }
  }

  function topVisibleWindow(excludeId) {
    const list = [];
    state.windows.forEach((rec) => {
      if (excludeId && rec.id === excludeId) return;
      const el = rec.el;
      if (!el || !el.isConnected) return;
      if (el.classList.contains('is-minimized') || el.classList.contains('is-closing') || !el.classList.contains('is-open')) return;
      list.push(rec);
    });
    list.sort((a, b) => (parseInt(b.el.style.zIndex) || 0) - (parseInt(a.el.style.zIndex) || 0));
    return list[0] || null;
  }

  function focusWindow(id) {
    const rec = state.windows.get(id);
    if (!rec || !rec.el || !rec.el.isConnected) return;
    const win = rec.el;
    if (win.classList.contains('is-closing')) return;
    if (win.classList.contains('is-minimized')) { win.classList.remove('is-minimized'); markWindowOpening(win); refreshSeamHandles(); }
    if (state.activeId === id && win.classList.contains('is-active')) return;
    state.windows.forEach((other) => { if (other.el && other.el !== win) other.el.classList.remove('is-active'); });
    win.classList.add('is-active');
    win.style.zIndex = String(++state.z);
    state.activeId = id;
    updateTaskbar();
    if (win.dataset.app === 'terminal' && win._focusInput) win._focusInput();
    /* New system apps are keyboard-first: put focus where typing should go the
       moment the window becomes active (open, taskbar switch, task view). */
    if (win.dataset.app === 'notepad') {
      const ed = $('.win-body #npEditor', win);
      if (ed && ed.isConnected) { try { ed.focus({ preventScroll: true }); } catch (err) {} }
    } else if (win.dataset.app === 'calc' || win.dataset.app === 'taskmgr') {
      try { win.focus({ preventScroll: true }); } catch (err) {}
    }
  }

  function deactivateWindows() {
    state.windows.forEach((rec) => { if (rec.el) rec.el.classList.remove('is-active'); });
    state.activeId = null;
    updateTaskbar();
  }

  function minimizeWindow(id) {
    const rec = state.windows.get(id);
    if (!rec || !rec.el) return;
    if (state.taskView) closeTaskView();
    const win = rec.el;
    if (win.classList.contains('is-minimized') || win.classList.contains('is-closing')) return;
    cancelWindowFlip(win);
    /* Shrink toward this app's taskbar icon instead of a fixed point */
    const tbBtn = $('.tb-app[data-app="' + rec.group + '"]');
    let btnCx = window.innerWidth / 2, btnCy = window.innerHeight - 34;
    if (tbBtn) {
      const br = tbBtn.getBoundingClientRect();
      if (br.width > 0 || br.height > 0) { btnCx = br.left + br.width / 2; btnCy = br.top + br.height / 2; }
    }
    const wr = win.getBoundingClientRect();
    win.style.setProperty('--min-x', Math.round(btnCx - (wr.left + wr.width / 2)) + 'px');
    win.style.setProperty('--min-y', Math.round(btnCy - (wr.top + wr.height / 2)) + 'px');
    win.classList.remove('is-active');
    win.classList.add('is-minimized');
    refreshSeamHandles();
    if (state.activeId === id) state.activeId = null;
    hideSnapFlyout();
    hideTaskbarPreview(true);
    updateTaskbar();
    setTimeout(() => {
      if (state.activeId !== null || state.overlayMode) return;
      const next = topVisibleWindow();
      if (next) focusWindow(next.id); else updateTaskbar();
    }, 110);
  }

  function cleanupWindowResources(win) {
    if (!win || typeof win._cleanup !== 'function') return;
    const fn = win._cleanup;
    win._cleanup = null;
    try { fn(); } catch (err) {}
  }
  function closeWindow(id, opts) {
    const rec = state.windows.get(id);
    if (!rec || !rec.el) return;
    if (state.taskView && !(opts && opts.keepTaskView)) closeTaskView();
    const win = rec.el;
    if (win.classList.contains('is-closing')) return;
    if (id === 'recycle') state.recycleConfirm = null;
    try { playUiSound('close'); } catch (err) {}
    cancelWindowFlip(win);
    if (state.previewApp && rec.group === state.previewApp) hideTaskbarPreview(true);
    hideSnapFlyout();
    clearTimeout(win._openingTimer);
    win.classList.remove('is-active', 'is-open', 'is-opening');
    win.classList.add('is-closing');
    refreshSeamHandles();
    if (state.activeId === id) state.activeId = null;
    updateTaskbar();
    win._closeTimer = setTimeout(() => {
      cleanupWindowResources(win);
      win.remove();
      if (state.windows.get(id) === rec) state.windows.delete(id);
      refreshSeamHandles();
      if (state.activeId === null && !state.taskView) {
        const next = topVisibleWindow();
        if (next) focusWindow(next.id);
      }
      updateTaskbar();
    }, 190);
  }

  function taskbarGroupWindows(app) {
    const list = [];
    state.windows.forEach((rec) => {
      if (rec.group === app && rec.el && rec.el.isConnected && !rec.el.classList.contains('is-closing')) list.push(rec);
    });
    return list;
  }
  function isTaskbarPinned(app) {
    return !(Array.isArray(prefs.unpinnedApps) && prefs.unpinnedApps.includes(app));
  }
  function setTaskbarPinned(app, pinned) {
    if (!APPS[app]) return;
    const list = Array.isArray(prefs.unpinnedApps) ? prefs.unpinnedApps.slice() : [];
    const next = pinned ? list.filter((id) => id !== app) : (list.includes(app) ? list : list.concat(app));
    prefs.unpinnedApps = next;
    savePrefs();
    updateTaskbar();
  }
  function toggleTaskbarPin(app) {
    if (!APPS[app]) return;
    const wasPinned = isTaskbarPinned(app);
    setTaskbarPinned(app, !wasPinned);
    const name = APPS[app].name;
    if (wasPinned) {
      const running = taskbarGroupWindows(app).length > 0;
      showToast(running ? `已取消固定「${name}」· 关闭窗口后图标将隐藏` : `已取消固定「${name}」`, 2600, 'pin-off');
    } else {
      showToast(`已将「${name}」固定到任务栏`, 2200, 'pushpin');
    }
  }
  /* ---------- Deep links：每个窗口都有自己的 # 地址，可以直接分享 ---------- */
  function deepLinkForRecord(rec) {
    if (!rec) return '';
    if (rec.appId === 'project' && rec.projectId) return '#project/' + rec.projectId;
    if (rec.appId === 'folder') return '';
    return APPS[rec.appId] ? '#' + rec.appId : '';
  }
  function isManagedDeepLink(hash) {
    if (!hash || hash.charAt(0) !== '#') return false;
    const raw = hash.slice(1).replace(/^\/+/, '');
    if (!raw) return false;
    if (raw === 'project' || raw.indexOf('project/') === 0) return true;
    return !!APPS[raw.split('/')[0].toLowerCase()];
  }
  function syncDeepLink() {
    /* 地址栏跟随“当前最前面的那个窗口”：活动窗口优先，否则取 z 最高的可见窗口 */
    let rec = state.activeId ? state.windows.get(state.activeId) : null;
    if (rec && (!rec.el || !rec.el.isConnected || rec.el.classList.contains('is-closing') || rec.el.classList.contains('is-minimized'))) rec = null;
    if (!rec) {
      let topZ = -1;
      state.windows.forEach((item) => {
        const el = item.el;
        if (!el || !el.isConnected || el.classList.contains('is-closing') || el.classList.contains('is-minimized')) return;
        const z = parseInt(el.style.zIndex, 10) || 0;
        if (z > topZ) { topZ = z; rec = item; }
      });
    }
    const next = rec ? deepLinkForRecord(rec) : '';
    const cur = location.hash || '';
    if (!next && !isManagedDeepLink(cur)) return;
    if (cur === next) return;
    try {
      history.replaceState(null, '', location.pathname + location.search + next);
    } catch (err) {
      try { if (next && location.hash !== next) location.hash = next; } catch (e) {}
    }
  }
  function openDeepLink(hash) {
    const raw = String(hash || '').replace(/^#\/?/, '').trim().toLowerCase();
    if (!raw) return false;
    const parts = raw.split('/').filter(Boolean);
    if (!parts.length) return false;
    if (parts[0] === 'project' && parts[1]) {
      const pid = parts[1];
      if (!PROJECTS.some((p) => p.id === pid)) return false;
      openProject(pid);
      return true;
    }
    const app = APPS[parts[0]] ? parts[0] : APP_ALIASES[parts[0]];
    if (app && APPS[app]) {
      if (isGuestMode() && GUEST_APP_IDS.indexOf(app) === -1) return false;
      openApp(app); return true;
    }
    return false;
  }

  function updateTaskbar() {
    const activeRec = state.activeId ? state.windows.get(state.activeId) : null;
    $$('.tb-app').forEach((btn) => {
      const app = btn.dataset.app;
      let running = false;
      let live = false;
      state.windows.forEach((rec) => {
        if (rec.group !== app) return;
        running = true;
        if (rec.el && rec.el.isConnected && !rec.el.classList.contains('is-closing')) live = true;
      });
      const pinned = isTaskbarPinned(app);
      const visible = pinned || live;
      btn.classList.toggle('is-running', running);
      btn.classList.toggle('is-active', !!(activeRec && activeRec.group === app && activeRec.el && !activeRec.el.classList.contains('is-minimized')));
      btn.classList.toggle('is-unpinned', !pinned);
      btn.classList.toggle('is-pin-hidden', !visible);
      btn.setAttribute('aria-hidden', visible ? 'false' : 'true');
      btn.tabIndex = visible ? 0 : -1;
      if (!visible && btn.classList.contains('is-menu-open')) btn.classList.remove('is-menu-open');
    });
    if (state.deepLinkReady) syncDeepLink();
  }
  function clearAppMenuTrigger() {
    $$('.tb-app.is-menu-open, .start-app.is-menu-open, .d-icon.is-menu-open').forEach((el) => el.classList.remove('is-menu-open'));
  }
  function closeTaskbarMenu() {
    const menu = $('#taskbarMenu');
    if (menu) {
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
    }
    clearAppMenuTrigger();
    state.taskbarMenuApp = null;
    state.taskbarMenuMode = null;
    state.taskbarMenuSource = null;
  }
  function openAppMenu(app, x, y, opts) {
    opts = opts || {};
    const def = APPS[app];
    if (!def) return;
    const source = opts.source || 'bar';
    const barBtn = $('.tb-app[data-app="' + app + '"]');
    if (source === 'bar' && !barBtn) return;
    const trigger = opts.triggerEl || barBtn || null;
    if (!opts.keepFlyout) closeFlyouts();
    closeContextMenu();
    closeFolderMenu();
    closeFileMenu();
    closePowerMenu();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    const menu = $('#taskbarMenu');
    if (!menu) return;
    const pinned = barBtn ? isTaskbarPinned(app) : false;
    const wins = taskbarGroupWindows(app);
    const running = wins.length > 0;
    const isRecycle = app === 'recycle';
    const trashCount = isRecycle ? getTrashItems().length : 0;
    const status = isRecycle
      ? `此电脑 · ${trashCount ? trashCount + ' 个项目' : '回收站是空的'}`
      : barBtn
        ? (pinned ? (running ? '已固定 · 运行中' : '已固定到任务栏') : (running ? '未固定 · 运行中' : '未固定'))
        : (def.sub || '系统应用');
    const iconName = pinned ? 'pin-off' : 'pushpin';
    const pinLabel = pinned ? '从任务栏取消固定' : '固定到任务栏';
    const rows = [];
    if (source !== 'bar') rows.push(`<button class="ctx-item" type="button" role="menuitem" data-taskbar-act="open-app">${icon('arrow-up-right')}<span>打开</span></button>`);
    /* 回收站的右键菜单：像原生 Windows 一样直接提供「清空回收站」 */
    if (isRecycle) rows.push(`<button class="ctx-item ctx-danger" type="button" role="menuitem" data-taskbar-act="empty-recycle"${trashCount ? '' : ' disabled aria-disabled="true"'}>${icon('trash')}<span>清空回收站</span><kbd>${trashCount ? trashCount + ' 项' : '空'}</kbd></button>`);
    if (barBtn) rows.push(`<button class="ctx-item" type="button" role="menuitem" data-taskbar-act="toggle-pin">${icon(iconName)}<span>${pinLabel}</span></button>`);
    rows.push(`<button class="ctx-item" type="button" role="menuitem" data-taskbar-act="copy-link">${icon('copy')}<span>复制直达链接</span></button>`);
    if (running) {
      if (wins.length > 1) {
        /* 同一应用开了多个窗口（如多个文件夹窗口）：逐窗口列出，可单独关闭，也可一次关闭全部 */
        wins.forEach((rec) => {
          const title = (rec.def && rec.def.name) || (APPS[rec.appId] && APPS[rec.appId].name) || '窗口';
          rows.push(`<button class="ctx-item tb-menu-win" type="button" role="menuitem" data-taskbar-act="close-win" data-win-id="${esc(rec.id)}">${icon('close')}<span>关闭窗口 · ${esc(title)}</span></button>`);
        });
        rows.push(`<button class="ctx-item" type="button" role="menuitem" data-taskbar-act="close-all">${icon('close')}<span>关闭所有窗口（${wins.length}）</span></button>`);
      } else {
        rows.push(`<button class="ctx-item" type="button" role="menuitem" data-taskbar-act="close-all">${icon('close')}<span>关闭窗口</span></button>`);
      }
    }
    menu.innerHTML = `<div class="tb-menu-head">
        <span class="tb-menu-icon${def.tileTone === 'ink' ? ' is-ink' : ''}">${icon(def.icon)}</span>
        <span class="tb-menu-copy"><b>${esc(def.name)}</b><small>${esc(status)}</small></span>
      </div>
      <div class="ctx-sep" role="separator"></div>
      ${rows.join('')}`;
    clearAppMenuTrigger();
    if (trigger) trigger.classList.add('is-menu-open');
    state.taskbarMenuApp = app;
    state.taskbarMenuMode = 'app';
    state.taskbarMenuSource = source;
    const isBar = source === 'bar';
    menu.classList.toggle('is-bar', isBar);
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    const mw = menu.offsetWidth || 232;
    const mh = menu.offsetHeight || 150;
    let left = Number(x) || 0;
    let top = Number(y) || 0;
    if (isBar && barBtn) {
      const br = barBtn.getBoundingClientRect();
      left = br.left + br.width / 2 - mw / 2;
      top = br.top - mh - 12;
    } else {
      left -= 4;
      top -= 4;
    }
    menu.style.left = Math.round(clamp(left, 8, Math.max(8, window.innerWidth - mw - 8))) + 'px';
    menu.style.top = Math.round(clamp(top, 8, Math.max(8, window.innerHeight - mh - 8))) + 'px';
  }
  function openTaskbarBlankMenu(x, y) {
    closeFlyouts();
    closeContextMenu();
    closeFolderMenu();
    closeFileMenu();
    closePowerMenu();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    const menu = $('#taskbarMenu');
    if (!menu) return;
    const barBtns = $$('.tb-app');
    const pinnedCount = barBtns.filter((btn) => isTaskbarPinned(btn.dataset.app)).length;
    const totalApps = barBtns.length;
    const isDefaultPins = DEFAULT_PINNED_APPS.every((id) => isTaskbarPinned(id)) && barBtns.every((btn) => DEFAULT_PINNED_APPS.includes(btn.dataset.app) || !isTaskbarPinned(btn.dataset.app));
    menu.innerHTML = `<div class="tb-menu-head">
        <span class="tb-menu-icon">${icon('layout')}</span>
        <span class="tb-menu-copy"><b>任务栏</b><small>${pinnedCount >= totalApps ? '所有应用均已固定' : `已固定 ${pinnedCount} / ${totalApps} 个应用`}</small></span>
      </div>
      <div class="ctx-sep" role="separator"></div>
      <button class="ctx-item" type="button" role="menuitem" data-taskbar-act="default-pins"${isDefaultPins ? ' disabled aria-disabled="true"' : ''}>${icon('grid')}<span>恢复默认固定（仅系统应用）</span></button>
      <button class="ctx-item" type="button" role="menuitem" data-taskbar-act="restore-pins"${pinnedCount >= totalApps ? ' disabled aria-disabled="true"' : ''}>${icon('pushpin')}<span>固定全部应用到任务栏</span></button>
      <button class="ctx-item" type="button" role="menuitem" data-taskbar-act="taskbar-settings">${icon('settings')}<span>任务栏设置</span></button>`;
    clearAppMenuTrigger();
    state.taskbarMenuApp = null;
    state.taskbarMenuMode = 'blank';
    state.taskbarMenuSource = null;
    menu.classList.add('is-bar');
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    const mw = menu.offsetWidth || 232;
    const mh = menu.offsetHeight || 150;
    const left = clamp((Number(x) || 0) - 8, 8, Math.max(8, window.innerWidth - mw - 8));
    const top = clamp((Number(y) || 0) - mh - 12, 8, Math.max(8, window.innerHeight - mh - 8));
    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';
  }
  function handleTaskbarMenuAction(kind, el) {
    if (state.taskbarMenuMode === 'blank') {
      if (kind === 'restore-pins') {
        const hadHidden = Array.isArray(prefs.unpinnedApps) && prefs.unpinnedApps.length > 0;
        prefs.unpinnedApps = [];
        prefs.taskbarV = TASKBAR_PREFS_V;
        savePrefs();
        updateTaskbar();
        closeTaskbarMenu();
        showToast(hadHidden ? '已将全部应用固定到任务栏' : '所有应用均已固定在任务栏', 2200, 'pushpin');
      } else if (kind === 'default-pins') {
        prefs.unpinnedApps = defaultUnpinnedApps();
        prefs.taskbarV = TASKBAR_PREFS_V;
        savePrefs();
        updateTaskbar();
        closeTaskbarMenu();
        showToast('已恢复默认固定 · 任务栏只保留系统自带应用', 2400, 'pushpin');
      } else if (kind === 'taskbar-settings') {
        closeTaskbarMenu();
        openApp('settings');
      }
      return;
    }
    const app = state.taskbarMenuApp;
    if (!app) return;
    if (kind === 'empty-recycle') {
      closeTaskbarMenu();
      closeFlyouts();
      openRecycleConfirmDialog();
      return;
    }
    if (kind === 'close-win') {
      const winId = el && el.dataset ? el.dataset.winId : '';
      const rec = winId ? state.windows.get(winId) : null;
      const name = (rec && rec.def && rec.def.name) || (APPS[app] ? APPS[app].name : '');
      closeTaskbarMenu();
      if (rec) {
        closeWindow(rec.id);
        showToast('已关闭窗口 · ' + name, 1900, 'close');
      }
      return;
    }
    if (kind === 'open-app') {
      closeTaskbarMenu();
      closeFlyouts();
      openApp(app);
      return;
    }
    if (kind === 'toggle-pin') {
      closeTaskbarMenu();
      toggleTaskbarPin(app);
      return;
    }
    if (kind === 'copy-link') {
      const base = location.href.split('#')[0];
      closeTaskbarMenu();
      closeFlyouts();
      copyText(base + '#' + app);
      showToast(`已复制「${APPS[app].name}」的直达链接`, 2400, 'check');
      return;
    }
    if (kind === 'close-all') {
      const wins = taskbarGroupWindows(app);
      const name = APPS[app] ? APPS[app].name : '';
      closeTaskbarMenu();
      if (!wins.length) { updateTaskbar(); return; }
      wins.forEach((rec) => closeWindow(rec.id));
      showToast(wins.length > 1 ? `已关闭 ${wins.length} 个窗口 · ${name}` : `已关闭窗口 · ${name}`, 2000, 'close');
    }
  }

  function handleTaskbarApp(app) {
    closeFlyouts();
    closeContextMenu();
    closeTaskbarMenu();
    const groupWins = [];
    state.windows.forEach((rec) => { if (rec.group === app && rec.el && !rec.el.classList.contains('is-closing')) groupWins.push(rec); });
    if (!groupWins.length) { openApp(app); return; }
    const activeRec = state.activeId ? state.windows.get(state.activeId) : null;
    const activeInGroup = !!(activeRec && activeRec.group === app && activeRec.el && !activeRec.el.classList.contains('is-minimized'));

    if (groupWins.length === 1) {
      if (activeInGroup) minimizeWindow(activeRec.id);
      else focusWindow(groupWins[0].id);
      return;
    }

    const byZ = groupWins.slice().sort((a, b) => (parseInt(b.el.style.zIndex) || 0) - (parseInt(a.el.style.zIndex) || 0));
    const visible = byZ.filter((rec) => !rec.el.classList.contains('is-minimized') && rec.el.classList.contains('is-open'));

    if (activeInGroup) {
      if (visible.length > 1) {
        /* cycle to the least-recently-focused visible window in this group */
        focusWindow(visible[visible.length - 1].id);
      } else {
        minimizeWindow(activeRec.id);
      }
      return;
    }
    if (visible.length) { focusWindow(visible[0].id); return; }
    focusWindow(byZ[0].id);
  }
  /* ---------- taskbar window hover previews ---------- */
  function renderTaskbarPreview(app) {
    const prev = $('#tbPreview');
    if (!prev) return false;
    const list = [];
    state.windows.forEach((rec) => {
      if (rec.group === app && rec.el && rec.el.isConnected && !rec.el.classList.contains('is-closing')) list.push(rec);
    });
    if (!list.length) return false;
    list.sort((a, b) => (parseInt(b.el.style.zIndex) || 0) - (parseInt(a.el.style.zIndex) || 0));
    const appName = (APPS[app] && APPS[app].name) || app;
    const rows = list.map((rec) => {
      const win = rec.el;
      const nameEl = $('.win-name', win), subEl = $('.win-sub', win);
      const name = (nameEl && nameEl.textContent.trim()) || rec.def.name;
      let sub = (subEl && subEl.textContent.trim()) || rec.def.sub || '';
      if (win.classList.contains('is-minimized')) sub = '已最小化' + (sub ? ' · ' + sub : '');
      const icoName = rec.projectId ? (PROJECT_TILE_ICONS[rec.projectId] || 'grid') : rec.def.icon;
      const light = rec.projectId ? true : rec.def.tileTone !== 'ink';
      return `<div class="tb-pv-row">
        <button class="tb-pv-item" type="button" data-preview-win="${rec.id}" aria-label="切换到 ${esc(name)}">
          <span class="tb-pv-ico${light ? ' is-light' : ''}">${icon(icoName)}</span>
          <span class="tb-pv-copy"><b>${esc(name)}</b><small>${esc(sub || '已打开')}</small></span>
        </button>
        <button class="tb-pv-close" type="button" data-preview-close="${rec.id}" aria-label="关闭 ${esc(name)}" title="关闭">${icon('close')}</button>
      </div>`;
    }).join('');
    prev.innerHTML = `<div class="tb-preview-head"><span>${esc(appName)}</span><em>${list.length > 1 ? list.length + ' 个窗口' : '窗口预览'}</em></div>${rows}`;
    prev.dataset.app = app;
    prev.classList.add('is-open');
    prev.setAttribute('aria-hidden', 'false');
    return true;
  }
  function positionTaskbarPreview(btn) {
    const prev = $('#tbPreview');
    if (!prev || !btn) return;
    const w = prev.offsetWidth || 268;
    const br = btn.getBoundingClientRect();
    const left = clamp(br.left + br.width / 2 - w / 2, 10, Math.max(10, window.innerWidth - w - 10));
    prev.style.left = Math.round(left) + 'px';
    const origin = clamp(br.left + br.width / 2 - left, 18, w - 18);
    prev.style.transformOrigin = Math.round(origin) + 'px 100%';
  }
  function showTaskbarPreview(app, btn) {
    if (isMobile() || state.taskView || state.flyout || state.overlayMode || state.taskbarMenuMode) return;
    if (!renderTaskbarPreview(app)) { hideTaskbarPreview(true); return; }
    state.previewApp = app;
    positionTaskbarPreview(btn);
  }
  function hideTaskbarPreview(immediate) {
    clearTimeout(state.previewTimer);
    clearTimeout(state.previewHideTimer);
    state.previewTimer = null;
    state.previewHideTimer = null;
    const prev = $('#tbPreview');
    if (!prev) return;
    if (immediate) {
      prev.classList.remove('is-open');
      prev.setAttribute('aria-hidden', 'true');
      state.previewApp = null;
      return;
    }
    if (!prev.classList.contains('is-open')) return;
    state.previewHideTimer = setTimeout(() => {
      prev.classList.remove('is-open');
      prev.setAttribute('aria-hidden', 'true');
      state.previewApp = null;
    }, 170);
  }
  function hasWindowInGroup(app) {
    let yes = false;
    state.windows.forEach((rec) => {
      if (rec.group === app && rec.el && rec.el.isConnected && !rec.el.classList.contains('is-closing')) yes = true;
    });
    return yes;
  }
  function scheduleTaskbarPreviewShow(app) {
    if (isMobile() || state.taskbarMenuMode) return;
    clearTimeout(state.previewTimer);
    clearTimeout(state.previewHideTimer);
    if (!hasWindowInGroup(app)) { if (state.previewApp) hideTaskbarPreview(false); return; }
    state.previewTimer = setTimeout(() => {
      if (state.flyout || state.taskView || state.overlayMode || state.taskbarMenuMode) return;
      const btn = $('.tb-app[data-app="' + app + '"]');
      if (btn && btn.matches(':hover')) showTaskbarPreview(app, btn);
    }, 380);
  }

  /* ---------- Task View ---------- */
  function computeTaskViewSlots(count) {
    const W = window.innerWidth, H = window.innerHeight, tb = tbSpace();
    const compact = H < 640;
    const side = clamp(W * 0.032, 20, 48);
    const top = compact ? 58 : 84;
    const bottom = tb + (compact ? 12 : 18);
    const gap = W < 1100 ? 16 : 22;
    const availW = Math.max(200, W - side * 2), availH = Math.max(150, H - top - bottom);
    const cols = count <= 1 ? 1 : count <= 4 ? 2 : 3;
    const rows = Math.ceil(count / cols);
    let cellW = (availW - gap * (cols - 1)) / cols;
    let cellH = (availH - gap * (rows - 1)) / rows;
    cellW = Math.min(cellW, count <= 2 ? 780 : 620);
    cellH = Math.min(cellH, count === 1 ? 560 : 430);
    const gridH = cellH * rows + gap * (rows - 1);
    const originY = top + Math.max(0, (availH - gridH) / 2);
    const slots = [];
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols), col = i % cols;
      const rowCount = Math.min(cols, count - row * cols);
      const rowW = rowCount * cellW + (rowCount - 1) * gap;
      const rowX = side + (availW - rowW) / 2;
      slots.push({ x: rowX + col * (cellW + gap), y: originY + row * (cellH + gap), w: cellW, h: cellH });
    }
    return slots;
  }
  function layoutTaskView(tv) {
    if (!tv || state.taskView !== tv) return;
    const recs = [];
    tv.recs.forEach((meta, id) => {
      const rec = state.windows.get(id);
      if (rec && rec.el && rec.el.isConnected && !rec.el.classList.contains('is-closing')) recs.push(rec);
    });
    if (!recs.length) return;
    const slots = computeTaskViewSlots(recs.length);
    recs.forEach((rec, i) => {
      const win = rec.el, meta = tv.recs.get(rec.id), slot = slots[i], r = meta.rect;
      const s = Math.max(0.001, Math.min(slot.w / r.w, slot.h / r.h, 1));
      const cw = r.w * s, ch = r.h * s;
      /* Origin stays 50% 50% (same as normal windows) so entering/leaving Task View never snaps. */
      const tx = slot.x + (slot.w - cw) / 2 - (r.x + r.w * (1 - s) / 2);
      const ty = slot.y + (slot.h - ch) / 2 - (r.y + r.h * (1 - s) / 2);
      win.style.transform = `translate3d(${Math.round(tx)}px,${Math.round(ty)}px,0) scale(${s.toFixed(4)})`;
      /* Counter-scale the close button so it stays a crisp, constant-size hit target on the scaled card */
      win.style.setProperty('--tv-inv', (1 / s).toFixed(4));
      win.style.setProperty('--tv-off', (8 / s).toFixed(1) + 'px');
    });
  }
  function closeTaskViewWindow(id) {
    const tv = state.taskView;
    if (!tv || !id) return;
    const rec = state.windows.get(id);
    const meta = tv.recs.get(id);
    if (!rec || !rec.el) {
      tv.recs.delete(id);
      if (tv.recs.size) layoutTaskView(tv); else closeTaskView();
      return;
    }
    const win = rec.el;
    if (win.classList.contains('is-closing')) return;
    const keepTransform = win.style.transform;
    tv.recs.delete(id);
    if (meta) {
      if (meta.body) meta.body.inert = false;
      if (meta.controls) meta.controls.inert = false;
      win.setAttribute('tabindex', meta.prevTab == null ? '-1' : meta.prevTab);
    }
    win.classList.remove('is-taskview');
    win.style.removeProperty('--tv-inv');
    win.style.removeProperty('--tv-off');
    closeWindow(id, { keepTaskView: true });
    if (win.isConnected) {
      /* Fade out in place at the Task View card position instead of snapping back to the original rect */
      win.style.transform = keepTransform;
      win.style.visibility = 'visible';
      win.style.opacity = '1';
      void win.offsetWidth;
      win.style.opacity = '0';
    }
    if (!tv.recs.size) { closeTaskView(); return; }
    layoutTaskView(tv);
    state.activeId = null;
    updateTaskbar();
    const firstId = tv.recs.keys().next().value;
    setTimeout(() => {
      if (state.taskView !== tv) return;
      const firstRec = state.windows.get(firstId);
      if (firstRec && firstRec.el && firstRec.el.classList.contains('is-taskview')) {
        try { firstRec.el.focus({ preventScroll: true }); } catch (err) {}
      }
    }, 60);
  }
  function openTaskView() {
    if (state.taskView) return;
    if (isMobile()) { showToast('任务视图在桌面端可用', 1800, 'layout'); return; }
    closeFlyouts();
    closeContextMenu();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    const recs = [];
    state.windows.forEach((rec) => {
      const w = rec.el;
      if (w && w.isConnected && !w.classList.contains('is-closing')) recs.push(rec);
    });
    if (!recs.length) { showToast('还没有打开的窗口 · 先从桌面或任务栏打开一个应用', 2300, 'layout'); return; }
    recs.sort((a, b) => (parseInt(b.el.style.zIndex) || 0) - (parseInt(a.el.style.zIndex) || 0));
    const backdrop = $('#taskviewBackdrop');
    if (!backdrop) return;
    const tv = { prevActive: state.activeId, recs: new Map() };
    state.taskView = tv;
    recs.forEach((rec) => {
      const win = rec.el;
      const body = $('.win-body', win), controls = $('.win-controls', win);
      tv.recs.set(rec.id, {
        wasMin: win.classList.contains('is-minimized'),
        wasActive: win.classList.contains('is-active'),
        rect: getWinRect(win),
        prevTab: win.getAttribute('tabindex'),
        body, controls
      });
      clearTimeout(win._openingTimer);
      cancelWindowFlip(win);
      win.classList.remove('is-active', 'is-opening', 'is-minimized');
      win.classList.add('is-taskview');
      win.style.transform = '';
      win.setAttribute('tabindex', '0');
      if (body) body.inert = true;
      if (controls) controls.inert = true;
    });
    state.activeId = null;
    updateTaskbar();
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    const tvBtn = $('#taskViewBtn');
    if (tvBtn) { tvBtn.classList.add('is-open'); tvBtn.setAttribute('aria-pressed', 'true'); }
    document.body.classList.add('taskview-on');
    refreshSeamHandles();
    /* Flush layout so each window animates from its real position into its card slot */
    void backdrop.offsetWidth;
    layoutTaskView(tv);
    const firstWin = recs[0] && recs[0].el;
    if (firstWin) setTimeout(() => {
      if (state.taskView === tv && firstWin.isConnected) { try { firstWin.focus({ preventScroll: true }); } catch (err) {} }
    }, 80);
  }
  function closeTaskView(opts) {
    const tv = state.taskView;
    if (!tv) return;
    opts = opts || {};
    const focusId = opts.focusId || null;
    state.taskView = null;
    if (tv.recs) {
      tv.recs.forEach((meta, id) => {
        const rec = state.windows.get(id);
        if (!rec || !rec.el) return;
        const win = rec.el;
        win.classList.remove('is-taskview');
        win.style.transform = '';
        win.style.removeProperty('--tv-inv');
        win.style.removeProperty('--tv-off');
        if (meta.body) meta.body.inert = false;
        if (meta.controls) meta.controls.inert = false;
        win.setAttribute('tabindex', meta.prevTab == null ? '-1' : meta.prevTab);
        if (meta.wasMin && id !== focusId) win.classList.add('is-minimized');
      });
    }
    const backdrop = $('#taskviewBackdrop');
    if (backdrop) { backdrop.classList.remove('is-open'); backdrop.setAttribute('aria-hidden', 'true'); }
    const tvBtn = $('#taskViewBtn');
    if (tvBtn) { tvBtn.classList.remove('is-open'); tvBtn.setAttribute('aria-pressed', 'false'); }
    document.body.classList.remove('taskview-on');
    state.activeId = null;
    if (focusId && state.windows.has(focusId)) {
      focusWindow(focusId);
    } else {
      const prev = tv.prevActive;
      const info = prev ? tv.recs.get(prev) : null;
      const prevRec = prev ? state.windows.get(prev) : null;
      if (prev && info && !info.wasMin && prevRec && prevRec.el && prevRec.el.isConnected && !prevRec.el.classList.contains('is-closing')) focusWindow(prev);
      else deactivateWindows();
    }
    updateTaskbar();
    refreshSeamHandles();
  }
  function selectTaskViewWindow(id) {
    if (!state.taskView || !id) return;
    const rec = state.windows.get(id);
    if (!rec || !rec.el) { closeTaskView(); return; }
    closeTaskView({ focusId: id });
  }
  function toggleTaskView() {
    if (state.taskView) closeTaskView(); else openTaskView();
  }

  function bindWindowEvents(win, record) {
    win.addEventListener('pointerdown', () => {
      if (state.taskView) return;
      if (state.activeId !== record.id) focusWindow(record.id);
    }, true);
    const controls = $('.win-controls', win);
    if (controls) {
      controls.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-win-act]');
        if (!btn) return;
        e.stopPropagation();
        const act = btn.dataset.winAct;
        if (act === 'minimize') minimizeWindow(record.id);
        else if (act === 'maximize') { hideSnapFlyout(); toggleMaximize(win); }
        else if (act === 'close') closeWindow(record.id);
      });
    }
    const titlebar = $('.win-titlebar', win);
    if (titlebar) {
      titlebar.addEventListener('dblclick', (e) => {
        if (state.taskView || e.target.closest('.win-controls') || isMobile()) return;
        if (win.classList.contains('is-dragging') || performance.now() - (win._dragEndAt || 0) < 320) return;
        toggleMaximize(win);
      });
      titlebar.addEventListener('pointerdown', (e) => startDrag(e, win, record));
    }
    $$('.win-rz', win).forEach((rz) => {
      rz.addEventListener('pointerdown', (e) => startResize(e, win, record, rz.dataset.dir));
    });
    const maxBtn = $('[data-win-act="maximize"]', win);
    if (maxBtn) {
      maxBtn.addEventListener('mouseenter', () => scheduleSnapShow(record.id, maxBtn));
      maxBtn.addEventListener('mouseleave', scheduleSnapHide);
    }
  }

  /* ---------- maximize / snap ---------- */
  function toggleMaximize(win, opts) {
    if (!win || isMobile()) return;
    if (state.taskView) closeTaskView();
    opts = opts || {};
    cancelWindowFlip(win);
    const fromRect = getWinRect(win);
    const id = win.dataset.winId;
    if (win.classList.contains('is-maximized')) {
      win.classList.remove('is-maximized');
      let target = null;
      const maxSnap = win._maxSnap;
      win._maxSnap = null;
      if (maxSnap) {
        const sr = getSnapRect(maxSnap.layout, maxSnap.zone);
        if (sr) {
          target = sr;
          win._snap = { layout: maxSnap.layout, zone: maxSnap.zone };
          win.dataset.snapped = `${maxSnap.layout}:${maxSnap.zone}`;
        }
      }
      if (!target) {
        const prev = win._prevRect || { x: 40, y: 24, w: Math.min(900, innerWidth - 80), h: Math.min(600, usableH() - 40) };
        const w = Math.min(prev.w, innerWidth - 24);
        const h = Math.min(prev.h, usableH() - 20);
        target = { x: clamp(prev.x, 8, innerWidth - w - 8), y: clamp(prev.y, 0, Math.max(0, usableH() - h)), w, h };
      }
      setRect(win, target);
      updateMaxBtn(win);
      animateWindowRect(win, fromRect, 260);
      refreshSeamHandles();
      if (!opts.silent && id) focusWindow(id);
      return;
    }
    if (win.dataset.snapped && win._snap) win._maxSnap = { layout: win._snap.layout, zone: win._snap.zone };
    else { win._prevRect = getWinRect(win); win._maxSnap = null; }
    win._snap = null;
    delete win.dataset.snapped;
    win.classList.add('is-maximized');
    setRect(win, { x: 0, y: 0, w: window.innerWidth, h: usableH() });
    updateMaxBtn(win);
    animateWindowRect(win, fromRect, 260);
    refreshSeamHandles();
    if (!opts.silent && id) focusWindow(id);
  }

  function getSnapRect(layout, zone) {
    const W = window.innerWidth, H = usableH();
    const half = Math.round(W / 2), hh = Math.round(H / 2), third = Math.round(W / 3), quarter = Math.round(W / 4);
    if (layout === 'halves' || layout === 'halves2') {
      return zone === 0 ? { x: 0, y: 0, w: half, h: H } : { x: half, y: 0, w: W - half, h: H };
    }
    if (layout === 'halfStack' || layout === 'halfStack2' || layout === 'bighalf') {
      const lw = layout === 'bighalf' ? Math.round(W * 0.56) : half;
      const rx = lw, rw = W - lw;
      if (zone === 0) return { x: 0, y: 0, w: lw, h: H };
      if (zone === 1) return { x: rx, y: 0, w: rw, h: hh };
      return { x: rx, y: hh, w: rw, h: H - hh };
    }
    if (layout === 'wideLeft') {
      const lw = Math.round(W * 2 / 3);
      return zone === 0 ? { x: 0, y: 0, w: lw, h: H } : { x: lw, y: 0, w: W - lw, h: H };
    }
    if (layout === 'sidebars') {
      const mid = Math.round(W / 2);
      if (zone === 0) return { x: 0, y: 0, w: quarter, h: H };
      if (zone === 1) return { x: quarter, y: 0, w: mid, h: H };
      return { x: quarter + mid, y: 0, w: W - quarter - mid, h: H };
    }
    if (layout === 'thirds') {
      if (zone === 0) return { x: 0, y: 0, w: third, h: H };
      if (zone === 1) return { x: third, y: 0, w: third, h: H };
      return { x: third * 2, y: 0, w: W - third * 2, h: H };
    }
    if (layout === 'quad') {
      const map = [
        { x: 0, y: 0, w: half, h: hh }, { x: half, y: 0, w: W - half, h: hh },
        { x: 0, y: hh, w: half, h: H - hh }, { x: half, y: hh, w: W - half, h: H - hh }
      ];
      return map[zone] || map[0];
    }
    return null;
  }
  const SNAP_LABELS = {
    halves: ['贴靠到左半屏', '贴靠到右半屏'],
    halves2: ['贴靠到左半屏', '贴靠到右半屏'],
    halfStack: ['贴靠到左半屏', '贴靠到右上四分之一', '贴靠到右下四分之一'],
    halfStack2: ['贴靠到左半屏', '贴靠到右上四分之一', '贴靠到右下四分之一'],
    wideLeft: ['贴靠到左侧宽屏（2/3）', '贴靠到右侧窄屏（1/3）'],
    quad: ['贴靠到左上角', '贴靠到右上角', '贴靠到左下角', '贴靠到右下角'],
    thirds: ['贴靠到左侧三分之一', '贴靠到中间三分之一', '贴靠到右侧三分之一'],
    sidebars: ['贴靠到左侧窄栏（1/4）', '贴靠到中间宽屏（1/2）', '贴靠到右侧窄栏（1/4）'],
    bighalf: ['贴靠到左侧半屏', '贴靠到右上四分之一', '贴靠到右下四分之一']
  };

  function snapWindow(win, layout, zone, opts) {
    if (!win || isMobile()) return;
    if (state.taskView) closeTaskView();
    opts = opts || {};
    const rect = getSnapRect(layout, zone);
    if (!rect) return;
    cancelWindowFlip(win);
    const fromRect = getWinRect(win);
    if (!opts.keepPrev && !win.classList.contains('is-maximized') && !win.dataset.snapped) win._prevRect = getWinRect(win);
    win.classList.remove('is-maximized');
    win._maxSnap = null;
    win._snap = { layout, zone };
    win.dataset.snapped = `${layout}:${zone}`;
    setRect(win, rect);
    updateMaxBtn(win);
    animateWindowRect(win, fromRect, 230);
    refreshSeamHandles();
    focusWindow(win.dataset.winId);
  }

  function showSnapPreview(rect, label) {
    const preview = $('#snapPreview');
    const labelEl = $('#snapPreviewLabel');
    if (!preview || !rect) return;
    preview.style.left = Math.round(rect.x) + 'px';
    preview.style.top = Math.round(rect.y) + 'px';
    preview.style.width = Math.round(rect.w) + 'px';
    preview.style.height = Math.round(rect.h) + 'px';
    if (labelEl) labelEl.textContent = label || '贴靠布局';
    preview.classList.add('is-visible');
  }
  function hideSnapPreview() {
    const preview = $('#snapPreview');
    if (preview) preview.classList.remove('is-visible');
  }

  function scheduleSnapShow(id, btn) {
    if (isMobile() || !prefs.snap) return;
    clearTimeout(state.snapTimerHide);
    clearTimeout(state.snapTimerShow);
    state.snapTimerShow = setTimeout(() => showSnapFlyout(id, btn), 380);
  }
  function scheduleSnapHide() {
    clearTimeout(state.snapTimerShow);
    clearTimeout(state.snapTimerHide);
    if (state.snapHover) return;
    state.snapTimerHide = setTimeout(() => hideSnapFlyout(), 220);
  }
  function clearSnapTargets() {
    const fly = $('#snapFlyout');
    if (fly) $$('.snap-zone.is-target', fly).forEach((z) => z.classList.remove('is-target'));
  }
  function showSnapFlyout(id, btn) {
    if (isMobile() || !prefs.snap || !btn || !btn.isConnected) return;
    const rec = state.windows.get(id);
    if (!rec || !rec.el.isConnected) return;
    const fly = $('#snapFlyout');
    if (!fly) return;
    hideSnapPreview();
    clearSnapTargets();
    state.snapWin = id;
    state.snapDrag = false;
    fly.classList.remove('is-drag-mode');
    fly.classList.add('is-open');
    fly.setAttribute('aria-hidden', 'false');
    const fr = fly.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    let left = clamp(br.left + br.width / 2 - fr.width / 2, 8, Math.max(8, window.innerWidth - fr.width - 8));
    let top = br.bottom + 6;
    if (top + fr.height > window.innerHeight - 60) top = Math.max(8, br.top - fr.height - 6);
    fly.style.left = Math.round(left) + 'px';
    fly.style.top = Math.round(top) + 'px';
  }
  function showDragSnapFlyout(id) {
    if (isMobile() || !prefs.snap) return null;
    const rec = state.windows.get(id);
    const fly = $('#snapFlyout');
    if (!rec || !rec.el || !rec.el.isConnected || !fly) return null;
    if (!fly.classList.contains('is-open') || !fly.classList.contains('is-drag-mode')) {
      clearTimeout(state.snapTimerShow);
      clearTimeout(state.snapTimerHide);
      hideSnapPreview();
      clearSnapTargets();
      state.snapWin = id;
      state.snapHover = false;
      state.snapDrag = true;
      fly.classList.add('is-open', 'is-drag-mode');
      fly.setAttribute('aria-hidden', 'false');
      const fr = fly.getBoundingClientRect();
      fly.style.left = Math.round(Math.max(8, (window.innerWidth - fr.width) / 2)) + 'px';
      fly.style.top = '10px';
    }
    return fly;
  }
  function hideSnapFlyout() {
    clearTimeout(state.snapTimerShow);
    clearTimeout(state.snapTimerHide);
    const fly = $('#snapFlyout');
    if (fly) {
      fly.classList.remove('is-open', 'is-drag-mode');
      fly.setAttribute('aria-hidden', 'true');
      $$('.snap-zone.is-target', fly).forEach((z) => z.classList.remove('is-target'));
    }
    hideSnapPreview();
    state.snapWin = null;
    state.snapHover = false;
    state.snapDrag = false;
  }

  /* ---------- shared-edge seam resize (two adjacent windows resize together) ---------- */
  function clearSeamHandles() {
    const layer = $('#windowLayer');
    if (layer) $$('.win-seam', layer).forEach((el) => el.remove());
  }
  function refreshSeamHandles() {
    const layer = $('#windowLayer');
    if (!layer) return;
    if (isMobile() || state.taskView) { clearSeamHandles(); return; }
    const wins = [];
    state.windows.forEach((rec) => {
      const el = rec.el;
      if (!el || !el.isConnected || !el.classList.contains('is-open')) return;
      if (el.classList.contains('is-minimized') || el.classList.contains('is-closing') || el.classList.contains('is-maximized') || el.classList.contains('is-taskview')) return;
      wins.push({ id: rec.id, rec, el, r: getWinRect(el) });
    });
    clearSeamHandles();
    if (wins.length < 2) return;
    const groups = new Map();
    const addInterval = (axis, pos, interval) => {
      const key = axis + ':' + pos;
      let g = groups.get(key);
      if (!g) { g = { axis, pos, intervals: [] }; groups.set(key, g); }
      g.intervals.push(interval);
    };
    for (let i = 0; i < wins.length; i++) {
      for (let j = i + 1; j < wins.length; j++) {
        const a = wins[i], b = wins[j];
        if (a.r.x < b.r.x) {
          const edgeL = a.r.x + a.r.w, edgeR = b.r.x;
          const top = Math.max(a.r.y, b.r.y), bottom = Math.min(a.r.y + a.r.h, b.r.y + b.r.h);
          if (Math.abs(edgeL - edgeR) <= 3 && bottom - top >= 36) addInterval('v', Math.round((edgeL + edgeR) / 2), [top, bottom]);
        } else if (b.r.x < a.r.x) {
          const edgeL = b.r.x + b.r.w, edgeR = a.r.x;
          const top = Math.max(a.r.y, b.r.y), bottom = Math.min(a.r.y + a.r.h, b.r.y + b.r.h);
          if (Math.abs(edgeL - edgeR) <= 3 && bottom - top >= 36) addInterval('v', Math.round((edgeL + edgeR) / 2), [top, bottom]);
        }
        if (a.r.y < b.r.y) {
          const edgeT = a.r.y + a.r.h, edgeB = b.r.y;
          const left = Math.max(a.r.x, b.r.x), right = Math.min(a.r.x + a.r.w, b.r.x + b.r.w);
          if (Math.abs(edgeT - edgeB) <= 3 && right - left >= 48) addInterval('h', Math.round((edgeT + edgeB) / 2), [left, right]);
        } else if (b.r.y < a.r.y) {
          const edgeT = b.r.y + b.r.h, edgeB = a.r.y;
          const left = Math.max(a.r.x, b.r.x), right = Math.min(a.r.x + a.r.w, b.r.x + b.r.w);
          if (Math.abs(edgeT - edgeB) <= 3 && right - left >= 48) addInterval('h', Math.round((edgeT + edgeB) / 2), [left, right]);
        }
      }
    }
    groups.forEach((g) => {
      g.intervals.sort((a, b) => a[0] - b[0]);
      const merged = [];
      g.intervals.forEach((iv) => {
        const last = merged[merged.length - 1];
        if (last && iv[0] <= last[1] + 6) last[1] = Math.max(last[1], iv[1]);
        else merged.push(iv.slice());
      });
      merged.forEach((seg) => {
        const start = Math.round(seg[0]), end = Math.round(seg[1]);
        if (end - start < 30) return;
        const overlap = (w) => g.axis === 'v'
          ? (w.r.y < end - 8 && w.r.y + w.r.h > start + 8)
          : (w.r.x < end - 8 && w.r.x + w.r.w > start + 8);
        const aIds = [], bIds = [];
        wins.forEach((w) => {
          if (!overlap(w)) return;
          if (g.axis === 'v') {
            if (Math.abs((w.r.x + w.r.w) - g.pos) <= 3) aIds.push(w.id);
            if (Math.abs(w.r.x - g.pos) <= 3) bIds.push(w.id);
          } else {
            if (Math.abs((w.r.y + w.r.h) - g.pos) <= 3) aIds.push(w.id);
            if (Math.abs(w.r.y - g.pos) <= 3) bIds.push(w.id);
          }
        });
        if (!aIds.length || !bIds.length) return;
        const handle = document.createElement('div');
        handle.className = 'win-seam';
        handle.dataset.axis = g.axis;
        handle.setAttribute('role', 'separator');
        handle.setAttribute('aria-orientation', g.axis === 'v' ? 'vertical' : 'horizontal');
        handle.title = g.axis === 'v' ? '拖动同时调整左右窗口宽度' : '拖动同时调整上下窗口高度';
        if (g.axis === 'v') {
          handle.style.left = Math.round(g.pos - 4) + 'px';
          handle.style.top = start + 'px';
          handle.style.width = '9px';
          handle.style.height = (end - start) + 'px';
        } else {
          handle.style.left = start + 'px';
          handle.style.top = Math.round(g.pos - 4) + 'px';
          handle.style.width = (end - start) + 'px';
          handle.style.height = '9px';
        }
        const def = { axis: g.axis, pos: g.pos, start, end, aIds, bIds };
        handle.addEventListener('pointerdown', (ev) => startSeamDrag(ev, def));
        handle.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); });
        layer.appendChild(handle);
      });
    });
  }
  function seamMinSize(rec, dim) {
    const spec = rec && rec.def && rec.def.min ? rec.def.min : null;
    const fallback = dim === 0 ? 300 : 220;
    const span = dim === 0 ? window.innerWidth : usableH();
    return Math.min(spec ? spec[dim] : fallback, span - (dim === 0 ? 20 : 16));
  }
  function startSeamDrag(e, def) {
    if (isMobile() || state.taskView) return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const handle = e.currentTarget instanceof Element ? e.currentTarget : null;
    if (handle && handle.setPointerCapture && e.pointerId !== undefined) { try { handle.setPointerCapture(e.pointerId); } catch (err) {} }
    hideSnapFlyout();
    hideTaskbarPreview(true);
    const vertical = def.axis === 'v';
    const dim = vertical ? 0 : 1;
    const collect = (ids) => ids.map((id) => state.windows.get(id)).filter((rec) => rec && rec.el && rec.el.isConnected).map((rec) => {
      const el = rec.el;
      return { rec, el, start: getWinRect(el), min: seamMinSize(rec, dim) };
    });
    const sideA = collect(def.aIds), sideB = collect(def.bIds);
    if (!sideA.length || !sideB.length) return;
    const all = sideA.concat(sideB);
    const topRec = all.slice().sort((a, b) => (parseInt(b.el.style.zIndex) || 0) - (parseInt(a.el.style.zIndex) || 0))[0];
    if (topRec && state.activeId !== topRec.rec.id) focusWindow(topRec.rec.id);
    all.forEach(({ el }) => el.classList.add('is-dragging'));
    if (handle) handle.classList.add('is-dragging');
    document.body.classList.add(vertical ? 'is-seam-v' : 'is-seam-h');
    let lower = -1e9, upper = 1e9;
    sideA.forEach((w) => {
      const cur = vertical ? w.start.w : w.start.h;
      lower = Math.max(lower, Math.min(w.min, cur) - cur);
    });
    sideB.forEach((w) => {
      const cur = vertical ? w.start.w : w.start.h;
      upper = Math.min(upper, cur - Math.min(w.min, cur));
    });
    if (lower > upper) lower = upper = 0;
    const startX = e.clientX, startY = e.clientY;
    let raf = null, lastEv = null;
    const apply = (delta) => {
      if (vertical) {
        sideA.forEach((w) => setRect(w.el, { x: w.start.x, y: w.start.y, w: w.start.w + delta, h: w.start.h }));
        sideB.forEach((w) => setRect(w.el, { x: w.start.x + delta, y: w.start.y, w: w.start.w - delta, h: w.start.h }));
        if (handle) handle.style.left = Math.round(def.pos + delta - 4) + 'px';
      } else {
        sideA.forEach((w) => setRect(w.el, { x: w.start.x, y: w.start.y, w: w.start.w, h: w.start.h + delta }));
        sideB.forEach((w) => setRect(w.el, { x: w.start.x, y: w.start.y + delta, w: w.start.w, h: w.start.h - delta }));
        if (handle) handle.style.top = Math.round(def.pos + delta - 4) + 'px';
      }
    };
    const paint = () => {
      raf = null;
      if (!lastEv) return;
      const raw = vertical ? lastEv.clientX - startX : lastEv.clientY - startY;
      apply(Math.round(clamp(raw, lower, upper)));
    };
    const move = (ev) => { lastEv = ev; if (!raf) raf = requestAnimationFrame(paint); };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (lastEv) {
        const raw = vertical ? lastEv.clientX - startX : lastEv.clientY - startY;
        apply(Math.round(clamp(raw, lower, upper)));
      }
      document.body.classList.remove('is-seam-v', 'is-seam-h');
      all.forEach(({ el }) => {
        el.classList.remove('is-dragging');
        if (el.dataset.snapped) { delete el.dataset.snapped; el._snap = null; }
      });
      if (handle) handle.classList.remove('is-dragging');
      suppressNextClick();
      refreshSeamHandles();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  /* ---------- drag & resize (GPU transform + rAF coalescing) ---------- */
  function startDrag(e, win, rec) {
    if (isMobile() || state.taskView) return;
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('.win-controls') || e.target.closest('button')) return;
    e.preventDefault();
    cancelWindowFlip(win);
    const captureEl = e.currentTarget instanceof Element ? e.currentTarget : null;
    if (captureEl && captureEl.setPointerCapture && e.pointerId !== undefined) {
      try { captureEl.setPointerCapture(e.pointerId); } catch (err) {}
    }
    if (state.activeId !== rec.id) focusWindow(rec.id);
    const startX = e.clientX, startY = e.clientY;
    const startRect = getWinRect(win);
    let baseRect = { x: startRect.x, y: startRect.y, w: startRect.w, h: startRect.h };
    let dragW = startRect.w, dragH = startRect.h;
    let offsetX = startRect.x - startX, offsetY = startRect.y - startY;
    let started = false, lastEv = null, raf = null, dragSnapKey = '', dragSnapChoice = null;

    const snapZoneAt = (x, y) => {
      if (!prefs.snap) return null;
      const H = usableH(), W = window.innerWidth;
      if (y <= 6) return { key: 'max', rect: { x: 0, y: 0, w: W, h: H }, label: '松开以最大化' };
      if (x <= 8) return { key: 'left', rect: { x: 0, y: 0, w: Math.round(W / 2), h: H }, label: '贴靠到左半屏' };
      if (x >= W - 9) { const half = Math.round(W / 2); return { key: 'right', rect: { x: half, y: 0, w: W - half, h: H }, label: '贴靠到右半屏' }; }
      return null;
    };
    const updateSnap = (x, y) => {
      if (!prefs.snap) return;
      const fly = $('#snapFlyout');
      const dragFlyOpen = !!(fly && fly.classList.contains('is-open') && fly.classList.contains('is-drag-mode'));
      let overFly = false;
      if (dragFlyOpen) {
        const fr = fly.getBoundingClientRect();
        overFly = x >= fr.left && x <= fr.right && y >= fr.top && y <= fr.bottom;
      }
      if (y <= 22 || overFly) {
        showDragSnapFlyout(rec.id);
        const hit = document.elementFromPoint(x, y);
        const zoneEl = hit && hit.closest ? hit.closest('.snap-zone') : null;
        const layoutEl = zoneEl && fly && fly.contains(zoneEl) ? zoneEl.closest('.snap-layout') : null;
        const key = layoutEl ? 'drag:' + layoutEl.dataset.layout + ':' + zoneEl.dataset.zone : 'drag:open';
        if (key === dragSnapKey) return;
        dragSnapKey = key;
        clearSnapTargets();
        if (layoutEl) {
          const layout = layoutEl.dataset.layout;
          const idx = Number(zoneEl.dataset.zone);
          const rect = getSnapRect(layout, idx);
          const label = (SNAP_LABELS[layout] || [])[idx] || '贴靠布局';
          zoneEl.classList.add('is-target');
          dragSnapChoice = { layout, zone: idx };
          showSnapPreview(rect, '松开贴靠 · ' + label);
        } else {
          dragSnapChoice = null;
          hideSnapPreview();
        }
        return;
      }
      if (dragFlyOpen) hideSnapFlyout();
      dragSnapChoice = null;
      const zone = snapZoneAt(x, y);
      const key = zone ? zone.key : '';
      if (key === dragSnapKey) return;
      dragSnapKey = key;
      if (zone) showSnapPreview(zone.rect, zone.label); else hideSnapPreview();
    };
    const dropRect = (clientX, clientY) => ({
      x: clamp(clientX + offsetX, 120 - dragW, window.innerWidth - 120),
      y: clamp(clientY + offsetY, 0, Math.max(0, usableH() - 42)),
      w: dragW, h: dragH
    });
    const paint = () => {
      raf = null;
      if (!lastEv) return;
      const nx = clamp(lastEv.clientX + offsetX, 120 - dragW, window.innerWidth - 120);
      const ny = clamp(lastEv.clientY + offsetY, 0, Math.max(0, usableH() - 42));
      win.style.transform = `translate3d(${Math.round(nx - baseRect.x)}px,${Math.round(ny - baseRect.y)}px,0)`;
      updateSnap(lastEv.clientX, lastEv.clientY);
    };
    const move = (ev) => {
      if (!started) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 4) return;
        started = true;
        win.classList.add('is-dragging');
        hideTaskbarPreview(true);
        hideSnapFlyout();
        if (win.classList.contains('is-maximized') || win.dataset.snapped) {
          const ratio = clamp((startX - startRect.x) / startRect.w, 0.12, 0.88);
          const prev = win._prevRect || { w: rec.def.size[0], h: rec.def.size[1] };
          dragW = Math.min(prev.w, window.innerWidth - 24);
          dragH = Math.min(prev.h, usableH() - 24);
          offsetX = -Math.round(dragW * ratio);
          offsetY = -21;
          win.classList.remove('is-maximized');
          delete win.dataset.snapped;
          win._snap = null;
          win._maxSnap = null;
          updateMaxBtn(win);
          baseRect = { ...dropRect(ev.clientX, ev.clientY) };
          setRect(win, baseRect);
          win.style.transform = '';
        }
      }
      lastEv = ev;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const commit = () => {
      if (!started) return false;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      const px = lastEv ? lastEv.clientX : startX, py = lastEv ? lastEv.clientY : startY;
      win.style.transform = '';
      setRect(win, dropRect(px, py));
      /* Commit while .is-dragging still disables transitions; otherwise removing the
         class in the same frame makes the cleared transform animate from the drag
         offset to 0 and throws the window across the screen on release. */
      void win.offsetWidth;
      win.classList.remove('is-dragging');
      win._dragEndAt = performance.now();
      hideSnapPreview();
      return true;
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      const choice = dragSnapChoice;
      if (!commit()) { hideSnapFlyout(); return; }
      suppressNextClick();
      hideSnapFlyout();
      if (!ev || ev.type === 'pointercancel') { refreshSeamHandles(); return; }
      const px = ev.clientX, py = ev.clientY;
      if (prefs.snap && choice) snapWindow(win, choice.layout, choice.zone);
      else if (prefs.snap && py <= 6) toggleMaximize(win, { silent: true });
      else if (prefs.snap && px <= 8) snapWindow(win, 'halves', 0);
      else if (prefs.snap && px >= window.innerWidth - 9) snapWindow(win, 'halves', 1);
      refreshSeamHandles();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function startResize(e, win, rec, dir) {
    if (isMobile() || state.taskView) return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    cancelWindowFlip(win);
    const captureEl = e.currentTarget instanceof Element ? e.currentTarget : null;
    if (captureEl && captureEl.setPointerCapture && e.pointerId !== undefined) {
      try { captureEl.setPointerCapture(e.pointerId); } catch (err) {}
    }
    const id = win.dataset.winId;
    if (state.activeId !== id) focusWindow(id);
    hideSnapFlyout();
    hideTaskbarPreview(true);
    if (win.classList.contains('is-maximized') || win.dataset.snapped) {
      win.classList.remove('is-maximized');
      delete win.dataset.snapped;
      win._snap = null;
      win._maxSnap = null;
      updateMaxBtn(win);
    }
    const startX = e.clientX, startY = e.clientY;
    const start = getWinRect(win);
    const minW = Math.min(rec.def.min ? rec.def.min[0] : 300, window.innerWidth - 20);
    const minH = Math.min(rec.def.min ? rec.def.min[1] : 220, usableH() - 16);
    let lastEv = null, raf = null;
    const computeRect = (ev) => {
      const dx = ev.clientX - startX, dy = ev.clientY - startY;
      let x = start.x, y = start.y, w = start.w, h = start.h;
      if (dir.includes('e')) w = clamp(start.w + dx, minW, window.innerWidth - start.x);
      if (dir.includes('s')) h = clamp(start.h + dy, minH, usableH() - start.y);
      if (dir.includes('w')) {
        const nx = clamp(start.x + dx, 0, start.x + start.w - minW);
        x = nx; w = start.x + start.w - nx;
      }
      if (dir.includes('n')) {
        const ny = clamp(start.y + dy, 0, start.y + start.h - minH);
        y = ny; h = start.y + start.h - ny;
      }
      return { x, y, w, h };
    };
    const paint = () => {
      raf = null;
      if (lastEv) setRect(win, computeRect(lastEv));
    };
    win.classList.add('is-dragging');
    const move = (ev) => {
      lastEv = ev;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (lastEv) setRect(win, computeRect(lastEv));
      win.classList.remove('is-dragging');
      suppressNextClick();
      refreshSeamHandles();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

