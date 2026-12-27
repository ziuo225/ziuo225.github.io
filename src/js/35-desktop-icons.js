  /* =========================================================
     Desktop icons / context menu / widgets / sliders
     ========================================================= */
  function touchLike() {
    return isMobile() || (window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(hover: none)').matches);
  }
  function getFolder(id) { return state.folders.find((f) => f.id === id) || null; }
  function folderChildren(fid) { return state.folders.filter((f) => f.parentId === fid); }
  /* 文件夹嵌套防环：folderId 是否为 ancestorId 的子孙（含跨多层） */
  function isFolderDescendant(folderId, ancestorId) {
    if (!folderId || !ancestorId) return false;
    let cur = getFolder(folderId), hops = 0;
    while (cur && cur.parentId && hops < 64) {
      if (cur.parentId === ancestorId) return true;
      cur = getFolder(cur.parentId);
      hops += 1;
    }
    return false;
  }
  function saveFolders() {
    try { localStorage.setItem(FOLDERS_KEY, JSON.stringify(state.folders)); } catch (err) {}
  }
  function folderIconEl(id) {
    return $$('#desktopIcons .d-icon[data-folder-id]').find((el) => el.dataset.folderId === id) || null;
  }
  function uniqueFolderName(base, exceptId) {
    const clean = String(base == null ? '' : base).replace(/\s+/g, ' ').trim().slice(0, 24) || '新建文件夹';
    const taken = new Set(state.folders.filter((f) => f.id !== exceptId).map((f) => f.name.toLowerCase()));
    if (!taken.has(clean.toLowerCase())) return clean;
    const m = clean.match(/^(.*?)(?:\s*\((\d+)\))?$/);
    const stem = (m && m[1].trim()) || '新建文件夹';
    let n = 2;
    while (taken.has(`${stem} (${n})`.toLowerCase())) n += 1;
    return `${stem} (${n})`;
  }
  function updateFolderUI(folder) {
    if (!folder) return;
    const btn = folderIconEl(folder.id);
    if (btn) {
      const label = $('.d-label', btn);
      if (label) label.textContent = folder.name;
      btn.title = folder.name;
      btn.setAttribute('aria-label', `打开文件夹 ${folder.name}`);
    }
    const win = $(`.window[data-win-id="folder-${folder.id}"]`);
    if (win) {
      const rec = state.windows.get(win.dataset.winId);
      if (rec) { rec.def.name = folder.name; rec.def.sub = folder.parentId && getFolder(folder.parentId) ? '文件夹 · ' + getFolder(folder.parentId).name : '文件夹 · 桌面'; }
      const nameEl = $('.win-name', win);
      if (nameEl) nameEl.textContent = folder.name;
      win.setAttribute('aria-label', folder.name);
      $$('[data-fd-name]', win).forEach((el) => { el.textContent = folder.name; });
      const input = $('.fd-rename-input', win);
      if (input) input.value = folder.name;
    }
    try { refreshFolderWindows(); } catch (err) {}
    try { refreshExplorerWindows(); } catch (err) {}
  }
  function renameFolder(fid, rawName) {
    const folder = getFolder(fid);
    if (!folder) return null;
    const clean = String(rawName == null ? '' : rawName).replace(/\s+/g, ' ').trim().slice(0, 24);
    const base = clean || folder.name;
    const finalName = uniqueFolderName(base, fid);
    const adjusted = !!clean && finalName.toLowerCase() !== clean.toLowerCase();
    if (finalName !== folder.name) {
      folder.name = finalName;
      saveFolders();
      updateFolderUI(folder);
    }
    if (adjusted) showToast(`已存在同名文件夹 · 自动命名为「${finalName}」`, 2800, 'folder');
    return { name: finalName, adjusted };
  }
  function trashFolder(fid) {
    const root = getFolder(fid);
    if (!root) return null;
    /* 级联：文件夹里的子文件夹一起进回收站（先收集最深的子孙，再收集自身），避免子文件夹变成无主孤儿 */
    const ids = [];
    const collect = (id) => {
      state.folders.forEach((f) => { if (f.parentId === id) collect(f.id); });
      ids.push(id);
    };
    collect(fid);
    const deletedAt = Date.now();
    ids.forEach((id) => {
      const idx = state.folders.findIndex((f) => f.id === id);
      if (idx < 0) return;
      const folder = state.folders[idx];
      const parentAlive = folder.parentId && getFolder(folder.parentId) ? folder.parentId : null;
      forgetIconPos('folder:' + id);
      state.folders.splice(idx, 1);
      const items = folderAppItems(folder).map((it) => ({ kind: 'app', id: it.id }));
      const winId = 'folder-' + id;
      if (state.windows.has(winId)) closeWindow(winId);
      state.trashFolders.push({ id: folder.id, name: folder.name, createdAt: folder.createdAt || Date.now(), deletedAt, parentId: parentAlive, items });
    });
    state.trashFolders.sort((a, b) => b.deletedAt - a.deletedAt);
    saveFolders();
    saveTrashFolders();
    try { refreshFolderWindows(); } catch (err) {}
    renderDesktopExtras();
    refreshRecycleWindows();
    playRecycleDrop();
    return root;
  }
  function renderDesktopFolders(opts) {
    const nav = $('#desktopIcons');
    if (!nav) return;
    /* Keep existing folder nodes alive so adding items never makes a folder jump or replay its entrance */
    const existing = new Map();
    $$('.d-icon[data-folder-id]', nav).forEach((el) => existing.set(el.dataset.folderId, el));
    /* 只有顶层文件夹（没有 parentId）出现在桌面上；子文件夹在所属文件夹窗口里展示 */
    const topFolders = state.folders.filter((f) => !f.parentId);
    const activeIds = new Set(topFolders.map((f) => f.id));
    existing.forEach((el, id) => { if (!activeIds.has(id)) el.remove(); });
    /* Desktop app shortcuts absorbed by a folder (active or waiting in the recycle bin) stay off the desktop */
    const hiddenApps = new Set();
    state.folders.concat(state.trashFolders).forEach((f) => {
      ((f && f.items) || []).forEach((it) => { if (it && it.kind === 'app' && APPS[it.id]) hiddenApps.add(it.id); });
    });
    $$('.d-icon[data-open]', nav).forEach((el) => {
      const hide = hiddenApps.has(el.dataset.open);
      el.hidden = hide;
      if (hide) {
        /* 被收进文件夹的应用释放自己的格位：旧格子立刻归还给桌面，文件夹可以放到任何空位 */
        el.classList.remove('is-selected', 'is-dragging', 'is-absorbing');
        el._deskSlot = null;
        el._deskPx = null;
        forgetIconPos('app:' + el.dataset.open);
      }
    });
    const frag = document.createDocumentFragment();
    topFolders.forEach((folder) => {
      const count = folderItemCount(folder);
      const title = count ? `${folder.name} · ${count} 个项目` : folder.name;
      const aria = count ? `打开文件夹 ${folder.name}，${count} 个项目` : `打开文件夹 ${folder.name}`;
      let btn = existing.get(folder.id) || null;
      if (!btn) {
        btn = document.createElement('button');
        btn.className = 'd-icon d-folder';
        btn.type = 'button';
        btn.dataset.folderId = folder.id;
        btn.innerHTML = `<span class="d-ico">${icon('folder')}</span><span class="d-label"></span>`;
        bindDesktopIcon(btn);
        frag.appendChild(btn);
      }
      btn.title = title;
      btn.setAttribute('aria-label', aria);
      const label = $('.d-label', btn);
      if (label && label.textContent !== folder.name) label.textContent = folder.name;
      const ico = $('.d-ico', btn);
      let badge = $('.d-badge', ico);
      if (count) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'd-badge';
          ico.appendChild(badge);
        }
        const badgeText = count > 99 ? '99+' : String(count);
        if (badge.textContent !== badgeText) badge.textContent = badgeText;
      } else if (badge) {
        badge.remove();
      }
    });
    if (frag.childNodes.length) nav.appendChild(frag);
    if (opts && opts.animateId && prefs.motion) {
      const el = folderIconEl(opts.animateId);
      if (el && el.animate) {
        try {
          /* Never animate transform on the icon root: it carries the free-position translate3d. */
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.28,1)' });
          const ico = $('.d-ico', el);
          if (ico && ico.animate) ico.animate([{ transform: 'scale(.78)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.9,.28,1.08)' });
        } catch (err) {}
      }
    }
  }
  function syncDesktopRecycleBadge() {
    const badge = $('#recycleBadge');
    if (!badge) return;
    let count = 0;
    try { count = getTrashItems().length; } catch (err) { count = 0; }
    const prev = Number(badge.dataset.count || '0');
    badge.hidden = count <= 0;
    badge.textContent = count > 99 ? '99+' : (count ? String(count) : '');
    badge.dataset.count = String(count);
    const iconEl = document.querySelector('.desktop-icons .d-icon[data-open="recycle"]');
    if (iconEl) iconEl.setAttribute('aria-label', count ? `打开 回收站（${count} 个项目）` : '打开 回收站');
    if (count > 0 && count !== prev && prefs.motion) {
      badge.classList.remove('is-pop');
      void badge.offsetWidth;
      badge.classList.add('is-pop');
    } else if (count <= 0) {
      badge.classList.remove('is-pop');
    }
  }
  function renderDesktopExtras(opts) {
    renderDesktopFolders(opts);
    renderDesktopFiles();
    renderDesktopShortcuts(opts);
    layoutDesktopIcons();
    syncDesktopRecycleBadge();
    try { refreshExplorerWindows(); } catch (err) {}
  }

  /* =========================================================
     桌面快捷方式：新建 / 打开 / 重命名 / 删除（localStorage 持久化）
     ========================================================= */
  const SHORTCUT_KEY = 'zjs-win11-shortcuts';
  const MAX_SHORTCUTS = 12;
  let desktopShortcuts = loadDesktopShortcuts();
  let scDialog = { kind: 'app', target: '', nameTouched: false };

  function loadDesktopShortcuts() {
    try {
      const raw = localStorage.getItem(SHORTCUT_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      const out = [];
      arr.forEach((s) => {
        if (!s || typeof s.id !== 'string' || typeof s.name !== 'string' || typeof s.kind !== 'string' || typeof s.target !== 'string') return;
        if (s.kind !== 'app' && s.kind !== 'project' && s.kind !== 'url') return;
        out.push({
          id: s.id,
          name: cleanShortcutName(s.name) || '快捷方式',
          kind: s.kind,
          target: s.target,
          icon: typeof s.icon === 'string' ? s.icon : '',
          tone: s.tone === 'ink' ? 'ink' : '',
          createdAt: Number(s.createdAt) || Date.now()
        });
      });
      return out.slice(0, MAX_SHORTCUTS);
    } catch (err) { return []; }
  }
  function saveDesktopShortcuts() {
    try { localStorage.setItem(SHORTCUT_KEY, JSON.stringify(desktopShortcuts)); } catch (err) {}
  }
  function cleanShortcutName(raw) {
    return String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }
  function uniqueShortcutName(raw, exceptId) {
    const base = cleanShortcutName(raw) || '快捷方式';
    const taken = new Set(desktopShortcuts.filter((s) => s.id !== exceptId).map((s) => s.name.toLowerCase()));
    let name = base, i = 2;
    while (taken.has(name.toLowerCase())) { name = `${base} (${i})`; i += 1; }
    return name;
  }
  function shortcutById(id) {
    return desktopShortcuts.find((s) => s.id === id) || null;
  }
  function shortcutIconEl(id) {
    return $$('#desktopIcons .d-icon[data-shortcut-id]').find((el) => el.dataset.shortcutId === id) || null;
  }
  function isAppLikeDesktopEl(el) {
    if (!el || !el.dataset) return false;
    if (el.dataset.shortcutId) return true;
    const open = el.dataset.open;
    return !!(open && open !== 'recycle' && APPS[open]);
  }
  function shortcutProjectName(p) {
    if (!p) return '作品';
    return String(p.title || '作品').replace(' · 轻天气', '').replace(' 学习仪表盘', '').replace(' 番茄专注', '').replace(' 灵感画布', '').replace(' 代码片段库', '');
  }
  function shortcutDisplay(s) {
    if (!s) return { icon: 'grid', tone: '', name: '快捷方式' };
    if (s.kind === 'app') {
      const def = APPS[s.target];
      return {
        icon: (def && def.icon) || s.icon || 'grid',
        tone: def && def.tileTone === 'ink' ? 'ink' : (s.tone || ''),
        name: (def && def.name) || s.name || '快捷方式'
      };
    }
    if (s.kind === 'project') return { icon: PROJECT_TILE_ICONS[s.target] || s.icon || 'grid', tone: 'ink', name: s.name || '快捷方式' };
    return { icon: 'external', tone: 'ink', name: s.name || '快捷方式' };
  }
  function normalizeShortcutUrl(raw) {
    let url = String(raw || '').trim();
    if (!url) return '';
    if (!/^(https?:\/\/|mailto:)/i.test(url)) url = 'https://' + url.replace(/^\/+/, '');
    return url;
  }
  function validShortcutUrl(url) {
    if (!url) return false;
    try {
      const u = new URL(url);
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        const host = String(u.hostname || '');
        if (!host) return false;
        return host === 'localhost' || host.indexOf('.') >= 0 || /^\[?[0-9a-fA-F:]+\]?$/.test(host);
      }
      if (u.protocol === 'mailto:') return /.+@.+/.test(u.pathname || '');
      return false;
    } catch (err) { return false; }
  }
  function autoShortcutName(kind, target) {
    if (kind === 'app') {
      const def = APPS[target];
      return def ? def.name : '';
    }
    if (kind === 'project') {
      const p = PROJECTS.find((x) => x.id === target);
      return p ? shortcutProjectName(p) : '';
    }
    if (kind === 'url') {
      const url = normalizeShortcutUrl(target);
      if (!url) return '';
      try {
        const u = new URL(url);
        return u.protocol === 'mailto:' ? u.pathname : String(u.hostname || '').replace(/^www\./i, '');
      } catch (err) { return ''; }
    }
    return '';
  }
  function renderDesktopShortcuts(opts) {
    const nav = $('#desktopIcons');
    if (!nav) return;
    const existing = new Map();
    $$('.d-icon[data-shortcut-id]', nav).forEach((el) => existing.set(el.dataset.shortcutId, el));
    const validIds = new Set(desktopShortcuts.map((s) => s.id));
    existing.forEach((el, id) => { if (!validIds.has(id)) el.remove(); });
    const frag = document.createDocumentFragment();
    desktopShortcuts.forEach((s) => {
      const disp = shortcutDisplay(s);
      let btn = existing.get(s.id) || null;
      if (!btn) {
        btn = document.createElement('button');
        btn.className = 'd-icon d-shortcut';
        btn.type = 'button';
        btn.dataset.shortcutId = s.id;
        btn.innerHTML = `<span class="d-ico">${icon(disp.icon)}<span class="d-sc-arrow" aria-hidden="true">${icon('external')}</span></span><span class="d-label"></span>`;
        bindDesktopIcon(btn);
        frag.appendChild(btn);
      }
      if (disp.tone === 'ink') btn.dataset.tone = 'ink';
      else delete btn.dataset.tone;
      const ico = $('.d-ico', btn);
      const mainIco = ico ? ico.firstElementChild : null;
      if (mainIco && mainIco.tagName && mainIco.tagName.toLowerCase() === 'svg') {
        const use = mainIco.querySelector('use');
        if (use) use.setAttribute('href', '#i-' + disp.icon);
      }
      btn.title = `${s.name} · 快捷方式`;
      btn.setAttribute('aria-label', '打开快捷方式 ' + s.name);
      const label = $('.d-label', btn);
      if (label && label.textContent !== s.name) label.textContent = s.name;
    });
    if (frag.childNodes.length) nav.appendChild(frag);
    if (opts && opts.shortcutAnimateId && prefs.motion) {
      const el = shortcutIconEl(opts.shortcutAnimateId);
      if (el && el.animate) {
        try {
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.28,1)' });
          const ico = $('.d-ico', el);
          if (ico && ico.animate) ico.animate([{ transform: 'scale(.72)' }, { transform: 'scale(1.09)', offset: 0.62 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.28,1.08)' });
          const badge = $('.d-sc-arrow', el);
          if (badge && badge.animate) badge.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.16) rotate(4deg)', offset: 0.7 }, { transform: 'none' }], { duration: 420, delay: 110, easing: 'cubic-bezier(.2,.9,.28,1.08)' });
        } catch (err) {}
      }
    }
  }
  function deleteShortcutRecord(id) {
    const idx = desktopShortcuts.findIndex((s) => s.id === id);
    if (idx < 0) return null;
    const [removed] = desktopShortcuts.splice(idx, 1);
    forgetIconPos('shortcut:' + id);
    saveDesktopShortcuts();
    return removed;
  }
  function openDesktopShortcut(id) {
    const s = shortcutById(id);
    if (!s) return;
    if (s.kind === 'app') {
      if (!APPS[s.target]) { showToast('这个快捷方式指向的应用已不存在', 2400, 'info'); return; }
      openApp(s.target);
      return;
    }
    if (s.kind === 'project') {
      if (!PROJECTS.some((p) => p.id === s.target)) { showToast('这个快捷方式指向的作品已不存在', 2400, 'info'); return; }
      openProject(s.target);
      return;
    }
    if (s.kind === 'url') {
      const url = normalizeShortcutUrl(s.target);
      if (!validShortcutUrl(url)) { showToast('快捷方式的网址无效', 2400, 'info'); return; }
      /* 网页快捷方式在桌面内置浏览器里展示，不再跳出当前页面；mailto 这类非网页链接仍交给系统处理 */
      if (!/^mailto:/i.test(url) && openBrowserUrl(url)) {
        showToast(`正在桌面浏览器中打开「${s.name}」`, 2000, 'compass');
        return;
      }
      try {
        window.open(url, '_blank', 'noopener,noreferrer');
        showToast(`正在打开「${s.name}」`, 2000, 'external');
      } catch (err) { showToast('当前浏览器拦截了这个链接', 2400, 'info'); }
    }
  }
  function openShortcutMenu(id, x, y) {
    if (!shortcutById(id)) return;
    closeFlyouts();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    closeContextMenu();
    closeFolderMenu();
    closeFileMenu();
    const menu = $('#shortcutMenu');
    if (!menu) return;
    menu.dataset.shortcutId = id;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    const mw = menu.offsetWidth || 206;
    const mh = menu.offsetHeight || 140;
    const iconEl = shortcutIconEl(id);
    const ir = iconEl ? iconEl.getBoundingClientRect() : null;
    const px = Number.isFinite(Number(x)) ? Number(x) : (ir ? ir.left + 24 : 16);
    const py = Number.isFinite(Number(y)) ? Number(y) : (ir ? ir.bottom - 10 : 16);
    menu.style.left = clamp(px, 8, Math.max(8, window.innerWidth - mw - 8)) + 'px';
    menu.style.top = clamp(py, 8, Math.max(8, window.innerHeight - mh - 8)) + 'px';
  }
  function closeShortcutMenu() {
    const menu = $('#shortcutMenu');
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    delete menu.dataset.shortcutId;
  }
  function handleShortcutAction(kind, id) {
    closeShortcutMenu();
    const s = shortcutById(id);
    if (!s) return;
    if (kind === 'open') { openDesktopShortcut(id); return; }
    if (kind === 'rename') {
      const iconEl = shortcutIconEl(id);
      if (iconEl && !iconEl.hidden) startDesktopShortcutRename(id);
      return;
    }
    if (kind === 'delete') {
      const iconEl = shortcutIconEl(id);
      const selected = $$('#desktopIcons .d-icon.is-selected');
      if (iconEl && iconEl.classList.contains('is-selected') && selected.length > 1) {
        trashSelectedDesktopIcons();
        return;
      }
      const removed = deleteShortcutRecord(id);
      if (!removed) return;
      renderDesktopExtras();
      showToast(`已删除快捷方式「${removed.name}」`, 2400, 'trash');
    }
  }
  function startDesktopShortcutRename(id) {
    const s = shortcutById(id);
    const btn = shortcutIconEl(id);
    if (!s || !btn || btn.hidden) return;
    if (btn.classList.contains('is-renaming')) {
      const current = $('.d-rename-input', btn);
      if (current) current.focus({ preventScroll: true });
      return;
    }
    const label = $('.d-label', btn);
    if (!label) return;
    const input = document.createElement('input');
    input.className = 'd-rename-input';
    input.type = 'text';
    input.maxLength = 40;
    input.value = s.name;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', '快捷方式名称');
    btn.classList.add('is-renaming');
    btn.appendChild(input);
    let done = false;
    const finish = (commit) => {
      if (done) return;
      done = true;
      const raw = input.value;
      input.remove();
      btn.classList.remove('is-renaming');
      if (commit) {
        const nextName = uniqueShortcutName(raw, id);
        s.name = nextName;
        saveDesktopShortcuts();
      }
      const cur = shortcutById(id);
      if (cur) {
        label.textContent = cur.name;
        btn.title = cur.name + ' · 快捷方式';
        btn.setAttribute('aria-label', '打开快捷方式 ' + cur.name);
      }
      if (document.activeElement === input) input.blur();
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

  /* ---------- 新建快捷方式对话框 ---------- */
  function scChoiceList(kind) {
    if (kind === 'app') {
      return Object.keys(APPS).map((id) => ({
        id,
        name: APPS[id].name,
        icon: APPS[id].icon,
        tone: APPS[id].tileTone === 'ink' ? 'ink' : ''
      }));
    }
    if (kind === 'project') {
      return PROJECTS.map((p) => ({ id: p.id, name: shortcutProjectName(p), icon: PROJECT_TILE_ICONS[p.id] || 'grid', tone: 'ink' }));
    }
    return [];
  }
  function showScHint(text, isError) {
    const el = $('#scHint');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('is-error', !!text && !!isError);
  }
  function syncScNameFromTarget(force) {
    if (scDialog.nameTouched && !force) return;
    const nameInput = $('#scName');
    if (!nameInput) return;
    nameInput.value = autoShortcutName(scDialog.kind, scDialog.target) || '';
  }
  function markScChoice() {
    const choices = $('#scChoices');
    if (!choices) return;
    $$('.sc-choice', choices).forEach((btn) => {
      const on = btn.dataset.scChoice === scDialog.target;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
  }
  function setScDialogKind(kind) {
    if (kind !== 'app' && kind !== 'project' && kind !== 'url') return;
    scDialog.kind = kind;
    const modal = $('#shortcutModal');
    if (modal) {
      $$('[data-sc-kind]', modal).forEach((btn) => {
        const on = btn.dataset.scKind === kind;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
    }
    const choices = $('#scChoices');
    const urlWrap = $('#scUrlWrap');
    const urlInput = $('#scUrl');
    if (kind === 'url') {
      if (choices) { choices.innerHTML = ''; choices.hidden = true; }
      if (urlWrap) urlWrap.hidden = false;
      scDialog.target = '';
      if (!scDialog.nameTouched) {
        const nameInput = $('#scName');
        const nm = normalizeShortcutUrl(urlInput ? urlInput.value : '');
        if (nameInput) nameInput.value = autoShortcutName('url', nm) || '';
      }
      showScHint('');
      return;
    }
    if (urlWrap) urlWrap.hidden = true;
    if (choices) {
      choices.hidden = false;
      const list = scChoiceList(kind);
      if (!list.some((it) => it.id === scDialog.target)) scDialog.target = list.length ? list[0].id : '';
      choices.innerHTML = list.map((it) => {
        const on = it.id === scDialog.target;
        return `<button class="sc-choice${on ? ' is-active' : ''}" type="button" role="option" aria-selected="${on}" data-sc-choice="${esc(it.id)}" data-sc-icon="${esc(it.icon)}" data-sc-tone="${esc(it.tone)}">
          <span class="sc-choice-tile${it.tone === 'ink' ? ' is-ink' : ''}">${icon(it.icon)}</span><b>${esc(it.name)}</b>
        </button>`;
      }).join('');
      const active = $('.sc-choice.is-active', choices);
      if (active && active.scrollIntoView) { try { active.scrollIntoView({ block: 'nearest' }); } catch (err) {} }
    }
    syncScNameFromTarget(false);
    showScHint('');
  }
  function openShortcutDialog() {
    const modal = $('#shortcutModal');
    if (!modal) return;
    closeRecycleConfirmDialog();
    closeFlyouts();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    closeContextMenu();
    closeFolderMenu();
    closeFileMenu();
    closeShortcutMenu();
    scDialog = { kind: 'app', target: APPS.settings ? 'settings' : (Object.keys(APPS)[0] || ''), nameTouched: false };
    const nameInput = $('#scName');
    const urlInput = $('#scUrl');
    if (nameInput) nameInput.value = '';
    if (urlInput) urlInput.value = '';
    setScDialogKind('app');
    const choices = $('#scChoices');
    if (choices) choices.scrollTop = 0;
    showScHint('');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      if (!modal.classList.contains('is-open')) return;
      const active = choices ? $('.sc-choice.is-active', choices) : null;
      if (active && active.offsetTop) choices.scrollTop = Math.max(0, active.offsetTop - choices.clientHeight / 2 + active.offsetHeight / 2);
      if (nameInput) { nameInput.focus({ preventScroll: true }); nameInput.select(); }
    }, 70);
  }
  function closeShortcutDialog() {
    const modal = $('#shortcutModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }
  function submitShortcutDialog() {
    const modal = $('#shortcutModal');
    if (!modal || !modal.classList.contains('is-open')) return null;
    const kind = scDialog.kind;
    const nameInput = $('#scName');
    let name = cleanShortcutName(nameInput ? nameInput.value : '');
    let target = scDialog.target;
    if (kind === 'app' || kind === 'project') {
      const list = scChoiceList(kind);
      if (!target || !list.some((it) => it.id === target)) { showScHint('请先选择一个目标', true); return null; }
      if (!name) name = autoShortcutName(kind, target);
    } else if (kind === 'url') {
      const raw = $('#scUrl') ? $('#scUrl').value.trim() : '';
      if (!raw) { showScHint('请输入要打开的网址', true); const u = $('#scUrl'); if (u) u.focus(); return null; }
      const norm = normalizeShortcutUrl(raw);
      if (!validShortcutUrl(norm)) { showScHint('网址格式不太对，例如 https://example.com', true); const u = $('#scUrl'); if (u) u.focus(); return null; }
      target = norm;
      if (!name) name = autoShortcutName('url', norm);
    } else return null;
    if (desktopShortcuts.length >= MAX_SHORTCUTS) {
      showScHint(`桌面最多保留 ${MAX_SHORTCUTS} 个快捷方式，先删除一些再创建`, true);
      return null;
    }
    name = cleanShortcutName(name) || '快捷方式';
    const disp = shortcutDisplay({ kind, target, icon: '', tone: '', name });
    const shortcut = {
      id: 'sc-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0'),
      name: uniqueShortcutName(name, null),
      kind, target,
      icon: disp.icon,
      tone: disp.tone || '',
      createdAt: Date.now()
    };
    desktopShortcuts.push(shortcut);
    saveDesktopShortcuts();
    closeShortcutDialog();
    if (!prefs.icons) { prefs.icons = true; applyPrefs(); }
    renderDesktopExtras({ shortcutAnimateId: shortcut.id });
    const btn = shortcutIconEl(shortcut.id);
    if (btn) selectDesktopIcon(btn);
    showToast(`已创建快捷方式「${shortcut.name}」`, 2600, 'external');
    return shortcut;
  }
  function initShortcutDialog() {
    const modal = $('#shortcutModal');
    if (!modal || modal._scInit) return;
    modal._scInit = true;
    modal.addEventListener('pointerdown', (e) => { if (e.target === modal) closeShortcutDialog(); });
    const closeBtn = $('#scClose'), cancelBtn = $('#scCancel');
    if (closeBtn) closeBtn.addEventListener('click', closeShortcutDialog);
    if (cancelBtn) cancelBtn.addEventListener('click', closeShortcutDialog);
    $$('[data-sc-kind]', modal).forEach((btn) => btn.addEventListener('click', () => setScDialogKind(btn.dataset.scKind)));
    const choices = $('#scChoices');
    if (choices) {
      choices.addEventListener('click', (e) => {
        const btn = e.target instanceof Element ? e.target.closest('[data-sc-choice]') : null;
        if (!btn) return;
        scDialog.target = btn.dataset.scChoice || '';
        markScChoice();
        syncScNameFromTarget(false);
        showScHint('');
      });
    }
    const nameInput = $('#scName');
    if (nameInput) nameInput.addEventListener('input', () => { scDialog.nameTouched = true; showScHint(''); });
    const urlInput = $('#scUrl');
    if (urlInput) {
      urlInput.addEventListener('input', () => {
        if (!scDialog.nameTouched && nameInput) {
          const nm = autoShortcutName('url', normalizeShortcutUrl(urlInput.value));
          nameInput.value = nm || '';
        }
        showScHint('');
      });
    }
    const form = $('#shortcutForm');
    if (form) form.addEventListener('submit', (e) => { e.preventDefault(); submitShortcutDialog(); });
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeShortcutDialog(); }
    });
  }

  /* ---------- 清空回收站确认弹窗（桌面级） ---------- */
  function openRecycleConfirmDialog() {
    const items = getTrashItems();
    if (!items.length) { showToast('回收站已经是空的', 2000, 'trash'); return false; }
    const modal = $('#recycleModal');
    if (!modal) return false;
    closeContextMenu();
    closeTaskbarMenu();
    closeFlyouts();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    const desc = $('#rcModalDesc');
    if (desc) desc.textContent = `彻底删除后无法恢复，确定清空这 ${items.length} 个项目吗？`;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      if (!modal.classList.contains('is-open')) return;
      const cancelBtn = $('#rcModalCancel');
      if (cancelBtn) cancelBtn.focus({ preventScroll: true });
    }, 60);
    return true;
  }
  function closeRecycleConfirmDialog() {
    const modal = $('#recycleModal');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    const active = document.activeElement;
    if (active instanceof HTMLElement && modal.contains(active)) active.blur();
  }
  function initRecycleConfirmDialog() {
    const modal = $('#recycleModal');
    if (!modal || modal._rcModalInit) return;
    modal._rcModalInit = true;
    modal.addEventListener('pointerdown', (e) => { if (e.target === modal) closeRecycleConfirmDialog(); });
    const closeBtn = $('#rcModalClose'), cancelBtn = $('#rcModalCancel'), confirmBtn = $('#rcModalConfirm');
    if (closeBtn) closeBtn.addEventListener('click', closeRecycleConfirmDialog);
    if (cancelBtn) cancelBtn.addEventListener('click', closeRecycleConfirmDialog);
    if (confirmBtn) confirmBtn.addEventListener('click', () => {
      closeRecycleConfirmDialog();
      emptyRecycleBin();
    });
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeRecycleConfirmDialog(); }
    });
  }

  /* ---------- free-position desktop icons + marquee selection ---------- */
  const ICON_POS_KEY = 'zjs-win11-desktop-pos';
  const DESKTOP_ROWS = 7; /* 网格测量失败时的兜底行数；正常情况下按当前屏幕可用高度动态算满 */
  let iconPosStore = loadIconPosStore();
  let desktopIconMetrics = null;
  let desktopSelectionAnchor = null;
  let desktopIconDrag = null;
  let desktopMarquee = null;

  function iconKey(el) {
    if (!el) return '';
    if (el.dataset.open) return 'app:' + el.dataset.open;
    if (el.dataset.shortcutId) return 'shortcut:' + el.dataset.shortcutId;
    if (el.dataset.folderId) return 'folder:' + el.dataset.folderId;
    if (el.dataset.fileId) return 'file:' + el.dataset.fileId;
    return '';
  }
  function loadIconPosStore() {
    try {
      const raw = localStorage.getItem(ICON_POS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      const src = parsed && typeof parsed === 'object' ? (parsed.pos || parsed) : null;
      const out = {};
      if (!src || typeof src !== 'object') return out;
      Object.keys(src).forEach((key) => {
        const value = src[key];
        if (Array.isArray(value) && value.length >= 2 && Number.isFinite(+value[0]) && Number.isFinite(+value[1])) {
          out[key] = [+value[0], +value[1]];
        }
      });
      if (!parsed || parsed.v !== 2) {
        /* 旧版本默认“先横排一行”的存档：丢弃，改按当前屏幕高度纵向排满一列 */
        const rowKeys = ['app:about', 'app:works', 'app:skills', 'app:journey', 'app:contact'];
        const seq = rowKeys.map((k) => out[k]);
        const looksRowMajor = seq.every((p) => Array.isArray(p) && p[1] === 0)
          && seq.every((p, i) => i === 0 || p[0] > seq[i - 1][0]);
        if (looksRowMajor) return {};
        /* 上一版写死的「每列 7 个」默认存档：也丢弃，改为按当前窗口可用高度算满整列 */
        const vals = Object.keys(out).map((k) => out[k]);
        if (vals.length >= 8) {
          const firstColRows = vals.filter((p) => p[0] === 0).map((p) => p[1]);
          const maxRow = Math.max.apply(null, vals.map((p) => p[1]));
          const packedSeven = firstColRows.length === 7
            && [0, 1, 2, 3, 4, 5, 6].every((r) => firstColRows.indexOf(r) !== -1)
            && maxRow <= 6 && vals.some((p) => p[0] > 0 && p[1] === 0);
          if (packedSeven) return {};
        }
      }
      return out;
    } catch (err) { return {}; }
  }
  function saveIconPosStore() {
    try { localStorage.setItem(ICON_POS_KEY, JSON.stringify({ v: 2, pos: iconPosStore })); } catch (err) {}
  }
  function forgetIconPos(key) {
    if (key && Object.prototype.hasOwnProperty.call(iconPosStore, key)) {
      delete iconPosStore[key];
      saveIconPosStore();
    }
  }
  function measureDesktopIconGrid() {
    const nav = $('#desktopIcons');
    const icons = $$('.d-icon:not([hidden])', nav).filter((el) => el.offsetParent !== null);
    const sample = icons[0];
    if (!nav || !sample) return null;
    /* Use the tallest / widest icon so wrapped two-line names and larger sizes never overlap rows */
    let w = sample.offsetWidth || 86;
    let h = sample.offsetHeight || 87;
    icons.forEach((el) => {
      if (el.offsetWidth > w) w = el.offsetWidth;
      if (el.offsetHeight > h) h = el.offsetHeight;
    });
    const cs = getComputedStyle(nav);
    const parsedCol = parseFloat(cs.columnGap);
    const parsedRow = parseFloat(cs.rowGap);
    const colGap = Number.isFinite(parsedCol) ? parsedCol : 4;
    const rowGap = Number.isFinite(parsedRow) ? parsedRow : 6;
    const cellW = w + colGap;
    const cellH = h + rowGap;
    const originLeft = nav.offsetLeft || 0;
    const originTop = nav.offsetTop || 0;
    const maxX = Math.max(0, window.innerWidth - originLeft - w - 6);
    const maxY = Math.max(0, usableH() - originTop - h - 1);
    return { w, h, cellW, cellH, originLeft, originTop, maxX, maxY };
  }
  function placeDesktopIcon(el, slotX, slotY) {
    const m = desktopIconMetrics;
    if (!m) return;
    const px = Math.round(clamp(slotX * m.cellW, 0, m.maxX));
    const py = Math.round(clamp(slotY * m.cellH, 0, m.maxY));
    el.style.transform = `translate3d(${px}px,${py}px,0)`;
    el._deskSlot = [slotX, slotY];
    el._deskPx = [px, py];
  }
  function desktopRowsFor(m) {
    if (!m || !m.cellH) return DESKTOP_ROWS;
    /* 按当前窗口/屏幕的可用高度算满整列：第一列一直排到底部任务栏上方，再排下一列 */
    const fit = Math.floor(m.maxY / m.cellH) + 1;
    return Math.max(1, fit);
  }
  function nextFreeDesktopSlot(occupied, startCol, startRow, rows) {
    let col = Math.max(0, startCol);
    let row = clamp(startRow, 0, Math.max(0, rows - 1));
    let guard = 0;
    while (occupied.has(col + ',' + row) && guard < 2048) {
      row += 1;
      if (row >= rows) { row = 0; col += 1; }
      guard += 1;
    }
    return [col, row];
  }
  function layoutDesktopIcons() {
    const nav = $('#desktopIcons');
    if (!nav) return;
    const icons = $$('.d-icon:not([hidden])', nav).filter((el) => el.offsetParent !== null);
    if (isMobile()) {
      desktopIconMetrics = null;
      const cols = window.matchMedia('(max-width:900px) and (max-height:540px)').matches ? 8 : 4;
      const mobileRows = Math.max(1, Math.ceil(icons.length / cols));
      nav.style.gridAutoFlow = 'column';
      nav.style.gridTemplateRows = `repeat(${mobileRows}, auto)`;
      icons.forEach((el) => {
        el.style.transform = '';
        el.classList.remove('is-dragging');
        el._deskPx = null;
        el._deskSlot = null;
      });
      return;
    }
    nav.style.gridAutoFlow = '';
    nav.style.gridTemplateRows = '';
    if (state.iconDrag) return;
    /* 默认布局是“按列排满”的整齐网格：若存档仍与当前图标顺序的整列排布完全一致，
       说明用户没有手动拖过，就按当前窗口高度重新算满整列（窗口变高/变矮都会自动适配）；
       一旦手动拖过任意图标，顺序不再是整齐网格，存档会被原样保留 */
    if (Object.keys(iconPosStore).length && icons.length) {
      const keyList = icons.map((el) => iconKey(el));
      for (let R = 1; R <= icons.length; R++) {
        let matched = 0, ok = true;
        for (let i = 0; i < keyList.length; i++) {
          const p = keyList[i] && iconPosStore[keyList[i]];
          if (!p) continue;
          matched += 1;
          if (Math.round(p[0]) !== Math.floor(i / R) || Math.round(p[1]) !== i % R) { ok = false; break; }
        }
        if (ok && matched >= Math.min(keyList.length, 2)) { iconPosStore = {}; break; }
      }
    }
    const m = measureDesktopIconGrid();
    if (!m) return;
    desktopIconMetrics = m;
    const rows = desktopRowsFor(m);
    const maxCol = Math.max(0, Math.floor(m.maxX / m.cellW));
    const maxRow = Math.max(0, rows - 1);
    const occupied = new Set();
    let storeChanged = false;
    icons.forEach((el, idx) => {
      const key = iconKey(el);
      let savedRaw = key && iconPosStore[key];
      if (savedRaw && prefs.alignGrid) {
        const rx = Math.round(savedRaw[0]), ry = Math.round(savedRaw[1]);
        if (rx !== savedRaw[0] || ry !== savedRaw[1]) {
          savedRaw = [rx, ry];
          iconPosStore[key] = savedRaw;
          storeChanged = true;
        }
      }
      let slot;
      if (prefs.autoArrange) {
        slot = [Math.floor(idx / rows), idx % rows];
        if (occupied.has(slot[0] + ',' + slot[1])) slot = nextFreeDesktopSlot(occupied, slot[0], 0, rows);
      } else if (savedRaw) {
        if (prefs.alignGrid) {
          /* Saved positions stay intact in storage; out-of-range slots are temporarily packed into the grid */
          const col = clamp(Math.round(savedRaw[0]), 0, maxCol);
          const row = clamp(Math.round(savedRaw[1]), 0, maxRow);
          slot = occupied.has(col + ',' + row) ? nextFreeDesktopSlot(occupied, col, row, rows) : [col, row];
        } else {
          slot = [savedRaw[0], savedRaw[1]];
        }
      } else {
        /* 常驻图标：新出现的图标（首次显示的应用 / 新建文件夹 / 新文件 / 从文件夹移回桌面）从左上角起占第一个空位，
           并立刻把格位写回 iconPosStore —— 落位之后，其它图标的增减、收进文件夹都不会再让它挪窝 */
        slot = nextFreeDesktopSlot(occupied, 0, 0, rows);
        if (key) {
          iconPosStore[key] = [slot[0], slot[1]];
          storeChanged = true;
        }
      }
      occupied.add(slot[0] + ',' + slot[1]);
      /* Newly created / just-unhidden icons get their first coordinates without sliding in from (0, 0) */
      const fresh = !el._deskSlot;
      if (fresh) el.style.transition = 'none';
      placeDesktopIcon(el, slot[0], slot[1]);
      if (fresh) { void el.offsetWidth; el.style.transition = ''; }
    });
    if (storeChanged) saveIconPosStore();
  }
  function arrangeDesktopIcons() {
    const hadCustom = Object.keys(iconPosStore).length > 0;
    iconPosStore = {};
    saveIconPosStore();
    clearDesktopSelection();
    layoutDesktopIcons();
    if (prefs.motion) {
      $$('#desktopIcons .d-icon').forEach((el, i) => {
        const ico = $('.d-ico', el);
        if (ico && ico.animate) {
          try { ico.animate([{ transform: 'scale(.88)' }, { transform: 'none' }], { duration: 240, delay: Math.min(i, 8) * 18, easing: 'cubic-bezier(.2,.9,.28,1.08)' }); } catch (err) {}
        }
      });
    }
    showToast(prefs.autoArrange ? '桌面图标已按自动排列整理' : (hadCustom ? '桌面图标已整理为默认排列' : '桌面图标已是默认排列'), 1900, 'check');
  }
  function syncViewMenu() {
    const menu = $('#viewMenu');
    if (!menu) return;
    $$('[data-view="size"]', menu).forEach((btn) => btn.setAttribute('aria-checked', String(btn.dataset.size === prefs.iconSize)));
    const auto = $('[data-view="auto-arrange"]', menu);
    const align = $('[data-view="align-grid"]', menu);
    const show = $('[data-view="show-icons"]', menu);
    if (auto) auto.setAttribute('aria-checked', String(!!prefs.autoArrange));
    if (align) align.setAttribute('aria-checked', String(!!prefs.alignGrid));
    if (show) show.setAttribute('aria-checked', String(!!prefs.icons));
  }
  function setDesktopIconSize(size, opts) {
    opts = opts || {};
    const labels = { lg: '大图标', md: '中等图标', sm: '小图标' };
    if (!labels[size]) return false;
    if (prefs.iconSize === size) {
      if (opts.toast !== false) showToast(`当前已是${labels[size]}`, 1700, 'grid');
      return false;
    }
    const nav = $('#desktopIcons');
    const before = new Map();
    const canAnimate = !isMobile() && prefs.motion && !!nav;
    if (canAnimate) {
      $$('.d-icon', nav).forEach((el) => {
        const r = el.getBoundingClientRect();
        before.set(el, { left: r.left, top: r.top });
      });
    }
    prefs.iconSize = size;
    applyPrefs();
    /* FLIP glide: icons slide from their old coordinates to the new grid instead of teleporting */
    if (canAnimate) {
      $$('.d-icon', nav).forEach((el, i) => {
        const prev = before.get(el);
        if (!prev || !el._deskPx || !el.animate) return;
        const nr = el.getBoundingClientRect();
        const dx = prev.left - nr.left;
        const dy = prev.top - nr.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
        try {
          el.animate([
            { transform: `translate3d(${el._deskPx[0] + dx}px,${el._deskPx[1] + dy}px,0)` },
            { transform: `translate3d(${el._deskPx[0]}px,${el._deskPx[1]}px,0)` }
          ], { duration: 320 + Math.min(i, 8) * 14, easing: 'cubic-bezier(.2,.9,.28,1)' });
        } catch (err) {}
      });
    }
    if (opts.toast !== false) showToast(`桌面图标已切换为${labels[size]}`, 1900, 'grid');
    return true;
  }
  function materializeDesktopSlots() {
    /* 只记录还在桌面上的图标：隐藏（已收进文件夹）的应用绝不能再把旧格位写回存储 */
    const icons = $$('#desktopIcons .d-icon:not([hidden])');
    icons.forEach((el) => {
      const key = iconKey(el);
      if (!key || !el._deskSlot) return;
      iconPosStore[key] = [Math.round(el._deskSlot[0] * 1000) / 1000, Math.round(el._deskSlot[1] * 1000) / 1000];
    });
    saveIconPosStore();
  }
  function setDesktopAutoArrange(on) {
    on = !!on;
    if (prefs.autoArrange === on) {
      showToast(on ? '自动排列图标已开启' : '自动排列图标已关闭', 1700, 'grid');
      return false;
    }
    if (on) {
      prefs.autoArrange = true;
      applyPrefs();
      showToast('已开启自动排列图标 · 桌面图标将按网格自动重排', 2300, 'grid');
    } else {
      /* Keep the arranged layout as the starting point for free dragging */
      if (!isMobile()) materializeDesktopSlots();
      prefs.autoArrange = false;
      applyPrefs();
      showToast('已关闭自动排列 · 现在可以自由拖动图标', 2300, 'grid');
    }
    return true;
  }
  function setDesktopAlignGrid(on) {
    on = !!on;
    if (prefs.alignGrid === on) {
      showToast(on ? '图标已与网格对齐' : '图标可自由摆放', 1700, 'grid');
      return false;
    }
    const nav = $('#desktopIcons');
    const oldPositions = new Map();
    const canAnimate = on && !isMobile() && prefs.motion && !!nav;
    if (canAnimate) {
      $$('.d-icon', nav).forEach((el) => { if (el._deskPx) oldPositions.set(el, el._deskPx.slice()); });
    }
    prefs.alignGrid = on;
    applyPrefs();
    if (canAnimate) {
      $$('.d-icon', nav).forEach((el) => {
        const old = oldPositions.get(el);
        if (!old || !el._deskPx || !el.animate) return;
        const dx = old[0] - el._deskPx[0], dy = old[1] - el._deskPx[1];
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
        try {
          el.animate([
            { transform: `translate3d(${old[0]}px,${old[1]}px,0)` },
            { transform: `translate3d(${el._deskPx[0]}px,${el._deskPx[1]}px,0)` }
          ], { duration: 260, easing: 'cubic-bezier(.2,.9,.28,1)' });
        } catch (err) {}
      });
    }
    showToast(on ? '已开启网格对齐 · 图标将吸附到最近的网格' : '已关闭网格对齐 · 图标可自由摆放', 2300, 'grid');
    return true;
  }
  function setDesktopIconsVisible(on) {
    on = !!on;
    if (prefs.icons === on) {
      showToast(on ? '桌面图标已显示' : '桌面图标已隐藏', 1700, 'eye');
      return false;
    }
    prefs.icons = on;
    applyPrefs();
    showToast(on ? '已显示桌面图标' : '已隐藏桌面图标 · 可在桌面右键「查看」中恢复', 2500, on ? 'check' : 'eye');
    return true;
  }
  function animateDesktopAppIn(appId) {
    if (!prefs.motion) return;
    const el = $$('#desktopIcons .d-icon[data-open]:not([hidden])').find((e) => e.dataset.open === appId);
    if (!el || !el.animate) return;
    try {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.28,1)' });
      const ico = $('.d-ico', el);
      if (ico && ico.animate) ico.animate([{ transform: 'scale(.8)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.28,1.08)' });
    } catch (err) {}
  }
  function bumpFolderIcon(fid) {
    if (!prefs.motion) return;
    const btn = folderIconEl(fid);
    const ico = btn ? $('.d-ico', btn) : null;
    if (ico && ico.animate) {
      try {
        ico.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.28,1)' });
        const badge = $('.d-badge', ico);
        if (badge && badge.animate) badge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.42)' }, { transform: 'scale(1)' }], { duration: 440, easing: 'cubic-bezier(.2,.9,.28,1.22)' });
      } catch (err) {}
    }
  }

  /* ---------- DawnUI 系统动效层（改编自 DawnUI 开源组件，见 <head> 许可声明） ----------
     Stretch Toggle / Elastic Switch · Brightness · Volume · Toast Stack · Badge · Key Press · Morph Pill · Trash Drop · Padlock */
  const DAWN_MOTION_MQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function dawnMotion() { return !!(prefs && prefs.motion) && !DAWN_MOTION_MQ.matches; }
  function dawnAnimate(el, frames, opts) {
    if (!el || typeof el.animate !== 'function' || !dawnMotion()) return null;
    try { return el.animate(frames, opts); } catch (err) { return null; }
  }

  /* DawnUI spring 核心（stiffness / damping，4ms 子步的半隐式欧拉）：给“双边缘”开关滑块用 */
  class DawnSpring {
    constructor(v, k, d) { this.v = v; this.t = v; this.vel = 0; this.k = k; this.d = d; }
    set(t) { this.t = t; return this; }
    step(dt) {
      if (this.v === this.t && this.vel === 0) return this.v;
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (let i = 0; i < n; i += 1) { this.vel += (-this.k * (this.v - this.t) - this.d * this.vel) * h; this.v += this.vel * h; }
      return this.v;
    }
    get rest() { return Math.abs(this.v - this.t) < 0.004 && Math.abs(this.vel) < 0.02; }
  }

  /* Elastic Switch / Stretch Toggle：滑块的左右两条边各挂一根弹簧 —— 前缘硬、后缘软，
     拨动时被拉长再收拢到位。尺寸对应 .switch（38×21，滑块 15px，行程 2 → 19） */
  const DAWN_SW = { L0: 2, L1: 19, KW: 15 };
  function dawnInitSwitchKnob(el) {
    if (!el || el._dawnKnob) return;
    el._dawnKnob = true;
    const on = el.getAttribute('aria-checked') === 'true';
    el._dawnChecked = on;
    const a = new DawnSpring(on ? DAWN_SW.L1 : DAWN_SW.L0, 150, 19);
    const b = new DawnSpring((on ? DAWN_SW.L1 : DAWN_SW.L0) + DAWN_SW.KW, 150, 19);
    const paint = () => {
      const kl = a.v;
      el.style.setProperty('--kl', kl.toFixed(2));
      el.style.setProperty('--kr', Math.max(kl + 8, b.v).toFixed(2));
    };
    el.classList.add('dawn-elastic');
    paint();
    let raf = 0, last = 0;
    const tick = (ts) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 1 / 60;
      last = ts;
      a.step(dt); b.step(dt);
      paint();
      if (a.rest && b.rest) {
        el.style.setProperty('--kl', a.t.toFixed(2));
        el.style.setProperty('--kr', (a.t + DAWN_SW.KW).toFixed(2));
        last = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    el._dawnGo = (checked) => {
      if (!dawnMotion()) {
        /* 关闭动态光效 / 系统减弱动效：退回纯 CSS 位移 */
        cancelAnimationFrame(raf); raf = 0; last = 0;
        a.v = a.t = checked ? DAWN_SW.L1 : DAWN_SW.L0; b.v = b.t = a.v + DAWN_SW.KW; a.vel = 0; b.vel = 0;
        el.classList.remove('dawn-elastic');
        el.style.removeProperty('--kl'); el.style.removeProperty('--kr');
        return;
      }
      el.classList.add('dawn-elastic');
      const L = checked ? DAWN_SW.L1 : DAWN_SW.L0;
      /* 向右拨：右边缘领跑（硬），左边缘跟上（软）；向左拨反之 */
      if (checked) { b.k = 520; b.d = 34; a.k = 150; a.d = 19; }
      else { a.k = 520; a.d = 34; b.k = 150; b.d = 19; }
      a.set(L); b.set(L + DAWN_SW.KW);
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    };
  }

  /* 快速设置磁贴：按下时整块回弹，图标多转一点再落定 */
  function dawnPopTile(el, pressed) {
    if (!dawnMotion()) return;
    const ico = $('.ico', el);
    const rest = el.matches(':hover') ? 'translateY(-1px) scale(1)' : 'scale(1)';
    dawnAnimate(el, [
      { transform: 'scale(.955)' },
      { transform: 'scale(1.035)', offset: .5 },
      { transform: 'scale(.992)', offset: .8 },
      { transform: rest }
    ], { duration: 360, easing: 'cubic-bezier(.3,.7,.3,1)' });
    dawnAnimate(ico, [
      { transform: 'scale(.82) rotate(-10deg)' },
      { transform: 'scale(1.14) rotate(5deg)', offset: .55 },
      { transform: 'scale(1) rotate(0deg)' }
    ], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  }

  function dawnOnToggleMutation(el) {
    if (el.classList.contains('switch')) {
      if (!el._dawnKnob) { dawnInitSwitchKnob(el); return; }
      const checked = el.getAttribute('aria-checked') === 'true';
      if (el._dawnChecked === checked) return;
      el._dawnChecked = checked;
      if (el._dawnGo) el._dawnGo(checked);
    } else if (el.classList.contains('qs-toggle')) {
      const pressed = el.getAttribute('aria-pressed') === 'true';
      const prev = el._dawnPressed;
      if (prev === pressed) return;
      el._dawnPressed = pressed;
      if (prev === undefined) return;
      dawnPopTile(el, pressed);
    }
  }
  let dawnToggleObserver = null;
  function initDawnToggles() {
    $$('.qs-toggle').forEach((el) => { el._dawnPressed = el.getAttribute('aria-pressed') === 'true'; });
    $$('.switch').forEach((el) => { if (!el._dawnKnob) dawnInitSwitchKnob(el); });
    if (dawnToggleObserver || typeof MutationObserver !== 'function') return;
    dawnToggleObserver = new MutationObserver((records) => {
      records.forEach((rec) => {
        const el = rec.target;
        if (!el || el.nodeType !== 1) return;
        if (rec.attributeName === 'aria-checked' && el.classList && el.classList.contains('switch')) dawnOnToggleMutation(el);
        else if (rec.attributeName === 'aria-pressed' && el.classList && el.classList.contains('qs-toggle')) dawnOnToggleMutation(el);
      });
    });
    dawnToggleObserver.observe(document.body, { attributes: true, attributeFilter: ['aria-checked', 'aria-pressed'], subtree: true });
  }

  /* Brightness（太阳逐根光芒）+ Volume（音量条逐格点亮、声波出现）：跟随快速设置里的真实数值 */
  function dawnSyncQuickVisuals(animate) {
    const sunRow = $('.qs-slider-sun');
    if (sunRow) {
      const rawB = Number(prefs.brightness);
      const b = clamp(Number.isFinite(rawB) ? rawB : 100, 0, 100);
      sunRow.style.setProperty('--v', (b / 100).toFixed(3));
      sunRow.dataset.low = b < 20 ? '1' : '0';
    }
    const volRow = $('.qs-slider-vol');
    if (volRow) {
      const v = clamp(Number(prefs.volume) || 0, 0, 100);
      const level = v <= 0 ? 0 : Math.min(5, Math.ceil(v / 20));
      const hasPrev = volRow.dataset.v !== undefined && volRow._dawnVolReady === true;
      const prev = hasPrev ? Number(volRow.dataset.v) : level;
      volRow.dataset.v = String(level);
      volRow._dawnVolReady = true;
      $$('.qs-vol-bars i', volRow).forEach((bar, i) => {
        const on = i < level;
        if (on && !bar.classList.contains('on') && animate && hasPrev && i >= prev) {
          dawnAnimate(bar, [{ transform: 'scaleY(1.35)' }, { transform: 'scaleY(1)' }], {
            duration: 320, delay: Math.max(0, i - prev) * 45, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards'
          });
        }
        bar.classList.toggle('on', on);
      });
    }
  }

  /* Badge：未读数字像计数器一样滚动；新通知让角标长大一点，读完 / 清空时“啪”地散成小水滴 */
  function dawnRollBadge(badge, fromText, nextText, dir) {
    if (!badge.animate || fromText === nextText) { badge.textContent = nextText; return; }
    badge.textContent = '';
    const o = document.createElement('span'); o.textContent = fromText;
    const n = document.createElement('span'); n.textContent = nextText;
    badge.append(o, n);
    const ease = 'cubic-bezier(.3,.7,.3,1)';
    try {
      const a1 = o.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-dir * 100}%)`, opacity: 0 }], { duration: 300, easing: ease, fill: 'forwards' });
      const a2 = n.animate([{ transform: `translateY(${dir * 100}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 330, easing: ease, fill: 'forwards' });
      /* 只有这一轮滚动还是“当前轮”时才收尾，避免把后来者新建的滚动元素清掉 */
      const done = () => { if (n.isConnected && badge.contains(n)) badge.textContent = nextText; };
      a1.onfinish = done; a2.onfinish = done;
      setTimeout(done, 380);
    } catch (err) { badge.textContent = nextText; }
  }
  function dawnBadgeDrops(badge) {
    const host = badge.parentElement;
    if (!host || !badge.getBoundingClientRect) return;
    const r = badge.getBoundingClientRect(), pr = host.getBoundingClientRect();
    const cx = r.left + r.width / 2 - pr.left, cy = r.top + r.height / 2 - pr.top;
    for (let i = 0; i < 5; i += 1) {
      const d = document.createElement('i');
      d.className = 'tb-unread-drop';
      d.setAttribute('aria-hidden', 'true');
      d.style.left = (cx - 2.5) + 'px';
      d.style.top = (cy - 2.5) + 'px';
      host.appendChild(d);
      const ang = -Math.PI / 2 + (i - 2) * 0.6;
      const mid = `translate(${(Math.cos(ang) * 15).toFixed(1)}px,${(Math.sin(ang) * 15).toFixed(1)}px) scale(.9)`;
      const end = `translate(${(Math.cos(ang) * 22).toFixed(1)}px,${(Math.sin(ang) * 6 + 24).toFixed(1)}px) scale(.3)`;
      let anim = null;
      try {
        anim = d.animate([
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
          { transform: mid, opacity: 1, offset: .4 },
          { transform: end, opacity: 0 }
        ], { duration: 720, delay: 120, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'forwards' });
      } catch (err) { anim = null; }
      const rm = () => d.remove();
      if (anim) { anim.onfinish = rm; anim.oncancel = rm; }
      setTimeout(rm, 900);
    }
  }

  /* Trash Drop：桌面回收站图标收到“扔进来”的信号时，桶盖弹开、桶身晃动一下 */
  function playRecycleDrop() {
    if (!dawnMotion()) return;
    const el = $('#desktopIcons .d-icon[data-open="recycle"]');
    if (!el || el.hidden) return;
    el.classList.remove('is-trash-hit');
    void el.offsetWidth;
    el.classList.add('is-trash-hit');
    clearTimeout(el._trashTimer);
    el._trashTimer = setTimeout(() => el.classList.remove('is-trash-hit'), 820);
  }

  /* Padlock：锁屏时“咔哒”合上并晃动，解锁时锁梁弹起 */
  function dawnPadlock(open) {
    const ico = $('#lockScreen .lock-hint .ico');
    if (!ico || !dawnMotion()) return;
    if (open) {
      dawnAnimate(ico, [
        { transform: 'none' },
        { transform: 'translateY(-4px) rotate(-24deg)', offset: .45 },
        { transform: 'translateY(0) rotate(0deg)' }
      ], { duration: 520, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    } else {
      dawnAnimate(ico, [
        { transform: 'none' },
        { transform: 'rotate(-8deg) translateY(-1px)', offset: .35 },
        { transform: 'rotate(5deg)', offset: .65 },
        { transform: 'none' }
      ], { duration: 420, delay: 160, easing: 'cubic-bezier(.3,.7,.3,1)' });
    }
  }

  /* Spotlight：鼠标跟随光效 —— 光标附近一圈柔和的暖白提亮，远处被淡淡的暗角压低（纯 CSS 变量 + 一层固定渐变，不影响布局） */
  function initDawnSpotlight() {
    if (touchLike()) return;
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
    let spot = $('#dawnSpot');
    if (!spot) {
      spot = document.createElement('div');
      spot.id = 'dawnSpot';
      spot.setAttribute('aria-hidden', 'true');
      document.body.appendChild(spot);
    }
    let raf = 0, px = 0, py = 0;
    const paint = () => {
      raf = 0;
      spot.style.setProperty('--spot-x', px.toFixed(1) + 'px');
      spot.style.setProperty('--spot-y', py.toFixed(1) + 'px');
    };
    const onMove = (e) => {
      if (!e || e.pointerType === 'touch') return;
      px = e.clientX; py = e.clientY;
      if (!spot.classList.contains('is-on') && dawnMotion()) spot.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(paint);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') onMove(e); }, { passive: true });
    const hide = () => spot.classList.remove('is-on');
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    const sync = () => { if (!dawnMotion()) hide(); };
    try {
      const mo = new MutationObserver(sync);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
      if (window.matchMedia) {
        const stateMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (stateMq.addEventListener) stateMq.addEventListener('change', sync);
      }
    } catch (err) {}
  }

  function initDawnUI() {
    initDawnToggles();
    dawnSyncQuickVisuals(false);
    initDawnSpotlight();
  }

  /* ---------- 图标磁吸 / 弹簧归位（改编自 DawnUI spring 核心 + Magnetic Dock，见 <head> 许可声明） ---------- */
  const MAG_TAU = Math.PI * 2;
  /* smoothstep：x 从 a 走到 b 时结果从 0 平滑过渡到 1（a 可以大于 b，用于“距离→权重”） */
  function magSmooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  /* 阻尼弹簧（response 秒 / damping 比），半隐式欧拉 + 子步积分；重新设目标时保留当前速度，打断也连续 */
  class MagSpring {
    constructor(v, response, damping) { this.v = this.t = v; this.vel = 0; this.tune(response, damping); }
    tune(response, damping) { this.k = (MAG_TAU / response) ** 2; this.c = 2 * damping * MAG_TAU / response; return this; }
    to(t) { this.t = t; return this; }
    jump(v) { this.v = this.t = v; this.vel = 0; return this; }
    step(dt) {
      if (this.v === this.t && this.vel === 0) return this.v;
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let i = 0; i < n; i += 1) { this.vel += (-this.k * (this.v - this.t) - this.c * this.vel) * h; this.v += this.vel * h; }
      if (Math.abs(this.v - this.t) < 2e-4 && Math.abs(this.vel) < 2e-3) { this.v = this.t; this.vel = 0; }
      return this.v;
    }
    get rest() { return this.v === this.t && this.vel === 0; }
  }
  /* 磁吸场：以拖拽图标的中心为探针，在半径 radius 内返回权重最高的文件夹（越近权重越接近 1） */
  function desktopMagnetField(targets, x, y, radius) {
    let target = null, weight = 0;
    for (let i = 0; i < targets.length; i += 1) {
      const t = targets[i];
      const d = Math.hypot(x - t.cx, y - t.cy) || 0.01;
      if (d > radius) continue;
      const w = magSmooth(radius, 8, d);
      if (w > weight) { weight = w; target = t; }
    }
    return { target, weight };
  }
  let desktopMagnetToken = 0;
  const MAG_PULL_MAX = 18;      // 磁吸把拖拽图标拉向文件夹中心的最大位移（px）
  const MAG_ABSORB_W = 0.42;    // 松手时磁吸权重大于此值即被“吸收”进文件夹

  /* Drop desktop icons (apps, user files and even other folders) into a folder. Files keep their IDB blob and gain folderId; folders gain parentId. */
  function moveDesktopItemsIntoFolder(fid, els) {
    const folder = getFolder(fid);
    if (!folder || !els || !els.length) return 0;
    if (!Array.isArray(folder.items)) folder.items = sanitizeFolderItems(folder.items);
    const appIds = folder.items.filter((it) => it && it.kind === 'app').map((it) => it.id);
    let slots = MAX_FOLDER_ITEMS - (appIds.length + state.files.filter((f) => f.folderId === fid).length + folderChildren(fid).length);
    const movedApps = [];
    const movedFiles = [];
    const movedFolders = [];
    const names = [];
    let skippedNested = 0;
    let overflow = 0;
    els.forEach((el) => {
      if (!el || !el.dataset) return;
      if (el.dataset.folderId) {
        const subId = el.dataset.folderId;
        if (subId === fid) return;
        const sub = getFolder(subId);
        /* 不允许把文件夹放进它自己或它的子孙文件夹里，否则会形成环 */
        if (!sub || sub.parentId === fid || isFolderDescendant(fid, subId)) { skippedNested += 1; return; }
        if (slots <= 0) { overflow += 1; return; }
        sub.parentId = fid;
        movedFolders.push(subId);
        names.push(sub.name);
        slots -= 1;
        return;
      }
      if (el.dataset.open) {
        const appId = el.dataset.open;
        const def = APPS[appId];
        if (!def || appIds.indexOf(appId) >= 0) return;
        if (slots <= 0) { overflow += 1; return; }
        appIds.push(appId);
        folder.items.push({ kind: 'app', id: appId });
        movedApps.push(appId);
        names.push(def.name);
        slots -= 1;
      } else if (el.dataset.fileId) {
        const file = state.files.find((f) => f.id === el.dataset.fileId);
        if (!file || file.folderId === fid) return;
        if (slots <= 0) { overflow += 1; return; }
        file.folderId = fid;
        movedFiles.push(file.id);
        names.push(file.name);
        slots -= 1;
      }
    });
    const total = movedApps.length + movedFiles.length + movedFolders.length;
    if (!total) {
      if (skippedNested) showToast('不能把文件夹放进它自己或它的子文件夹里', 2600, 'folder');
      else if (overflow) showToast(`文件夹最多收纳 ${MAX_FOLDER_ITEMS} 个项目`, 2600, 'folder');
      return 0;
    }
    if (!prefs.autoArrange) materializeDesktopSlots();
    saveFolders();
    movedApps.forEach((id) => forgetIconPos('app:' + id));
    movedFiles.forEach((id) => { forgetIconPos('file:' + id); persistFileFolder(id, fid); });
    movedFolders.forEach((id) => forgetIconPos('folder:' + id));
    clearDesktopSelection();
    renderDesktopExtras();
    refreshFolderWindows();
    const targetBtn = folderIconEl(fid);
    if (targetBtn) selectDesktopIcon(targetBtn);
    bumpFolderIcon(fid);
    const label = total === 1 ? `已放入「${folder.name}」：${names[0]}` : `已将 ${total} 个项目放入「${folder.name}」`;
    showToast(label, 2700, 'folder');
    if (overflow) setTimeout(() => showToast(`文件夹最多收纳 ${MAX_FOLDER_ITEMS} 个项目`, 2600, 'folder'), 2800);
    return total;
  }
  /* 手机式合并文件夹：把一个桌面图标拖到另一个文件 / 应用图标上，松手后两者自动收进同一个新文件夹，
     新文件夹落在目标图标原来的格位上，并重放“文件夹弹出 + 角标弹跳”动画 */
  function mergeDesktopIcons(targetEl, sourceEl) {
    if (!targetEl || !targetEl.isConnected || !sourceEl || sourceEl === targetEl) return false;
    const collect = (el, isTarget) => {
      if (!el || !el.dataset || el.dataset.folderId) return null;
      /* 回收站是系统删除入口，永远不参与合并 */
      if (el.dataset.open === 'recycle') return null;
      if (el.dataset.fileId) {
        const f = state.files.find((x) => x.id === el.dataset.fileId);
        return f ? { el, kind: 'file', id: f.id, name: f.name, isTarget } : null;
      }
      if (el.dataset.open && APPS[el.dataset.open]) return { el, kind: 'app', id: el.dataset.open, name: APPS[el.dataset.open].name, isTarget };
      return null;
    };
    const target = collect(targetEl, true);
    const source = collect(sourceEl, false);
    if (!target || !source) return false;
    if (target.kind === source.kind && target.id === source.id) return false;
    const entries = [target, source];
    const limit = typeof MAX_FOLDER_ITEMS === 'number' ? MAX_FOLDER_ITEMS : 12;
    if (entries.length > limit) { showToast('文件夹最多收纳 ' + limit + ' 个项目', 2600, 'folder'); return false; }
    if (!prefs.autoArrange) materializeDesktopSlots();
    const targetSlot = targetEl._deskSlot ? targetEl._deskSlot.slice() : null;
    const folderId = 'fd-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0');
    const folderName = uniqueFolderName('新建文件夹', null);
    const folder = { id: folderId, name: folderName, parentId: null, createdAt: Date.now(), items: [] };
    entries.forEach((it) => {
      if (it.kind === 'app') {
        folder.items.push({ kind: 'app', id: it.id });
        forgetIconPos('app:' + it.id);
        return;
      }
      const f = state.files.find((x) => x.id === it.id);
      if (f) f.folderId = folderId;
      forgetIconPos('file:' + it.id);
      persistFileFolder(it.id, folderId);
    });
    state.folders.push(folder);
    saveFolders();
    if (!prefs.autoArrange && targetSlot) {
      iconPosStore['folder:' + folderId] = [Number(targetSlot[0]) || 0, Number(targetSlot[1]) || 0];
      saveIconPosStore();
    }
    clearDesktopSelection();
    renderDesktopExtras({ animateId: folderId });
    const btn = folderIconEl(folderId);
    if (btn) selectDesktopIcon(btn);
    bumpFolderIcon(folderId);
    refreshFolderWindows();
    refreshExplorerWindows();
    showToast(`已将 ${entries.length} 个项目合并为文件夹「${folderName}」`, 2900, 'folder');
    return true;
  }
  function removeFolderItem(fid, kind, itemId) {
    const folder = getFolder(fid);
    if (!folder || !itemId) return false;
    if (kind === 'app') {
      const list = Array.isArray(folder.items) ? folder.items : [];
      const idx = list.findIndex((it) => it && it.kind === 'app' && it.id === itemId);
      if (idx < 0) return false;
      const def = APPS[itemId];
      if (!prefs.autoArrange) materializeDesktopSlots();
      list.splice(idx, 1);
      folder.items = list;
      saveFolders();
      renderDesktopExtras();
      animateDesktopAppIn(itemId);
      refreshFolderWindows();
      showToast(`已把「${def ? def.name : itemId}」移回桌面`, 2400, 'undo');
      return true;
    }
    if (kind === 'file') {
      const file = state.files.find((f) => f.id === itemId);
      if (!file || file.folderId !== fid) return false;
      if (!prefs.autoArrange) materializeDesktopSlots();
      file.folderId = null;
      persistFileFolder(itemId, null);
      renderDesktopExtras();
      animateFileIcons([itemId]);
      refreshFolderWindows();
      showToast(`已把「${file.name}」移回桌面`, 2400, 'undo');
      return true;
    }
    if (kind === 'folder') {
      const child = getFolder(itemId);
      if (!child || child.parentId !== fid) return false;
      if (!prefs.autoArrange) materializeDesktopSlots();
      child.parentId = null;
      saveFolders();
      renderDesktopExtras();
      refreshFolderWindows();
      const movedBtn = folderIconEl(itemId);
      if (movedBtn) bumpFolderIcon(itemId);
      showToast(`已把文件夹「${child.name}」移到桌面`, 2400, 'undo');
      return true;
    }
    return false;
  }
/* 松手命中文件夹：拖拽图标被“吸收”——沿弧线飞向文件夹中心并缩成一点，随后回调真正把项目收进文件夹 */
  function animateAbsorbIntoFolder(folderEl, movable, navRect, done) {
    const ico = $('.d-ico', folderEl);
    const fr = ico ? ico.getBoundingClientRect() : folderEl.getBoundingClientRect();
    const cx = fr.left + fr.width / 2;
    const cy = fr.top + fr.height / 2;
    let finished = false;
    let pending = 0;
    const once = () => {
      if (finished) return;
      finished = true;
      movable.forEach((d) => {
        try { if (d.el.getAnimations) d.el.getAnimations().forEach((a) => a.cancel()); } catch (err) {}
        d.el.classList.remove('is-absorbing');
      });
      done();
    };
    movable.forEach((d, i) => {
      const el = d.el;
      el.classList.add('is-absorbing');
      if (typeof el.animate !== 'function') return;
      const fromX = d.px != null ? d.px : d.x;
      const fromY = d.py != null ? d.py : d.y;
      const toX = cx - navRect.left - el.offsetWidth / 2;
      const toY = cy - navRect.top - el.offsetHeight / 2;
      const arcX = (toX - fromX) * 0.3;
      const delay = i * 26;
      pending += 1;
      let anim = null;
      try {
        anim = el.animate([
          { transform: `translate3d(${fromX}px,${fromY}px,0) scale(1.02)`, opacity: 1, offset: 0 },
          { transform: `translate3d(${toX - arcX}px,${toY - (toY - fromY) * 0.4}px,0) scale(.6)`, opacity: .85, offset: 0.56 },
          { transform: `translate3d(${toX}px,${toY}px,0) scale(.16)`, opacity: 0, offset: 1 }
        ], { duration: 210, delay, easing: 'cubic-bezier(.34,.02,.28,1)', fill: 'forwards' });
      } catch (err) { pending -= 1; anim = null; }
      if (anim) {
        anim.onfinish = () => { pending -= 1; if (pending <= 0) once(); };
        anim.oncancel = () => { pending -= 1; if (pending <= 0) once(); };
      }
    });
    if (!pending) { once(); return; }
    /* 兜底：即使动画事件没来（标签页被挂起等），也保证收纳一定完成 */
    setTimeout(once, 210 + Math.max(0, movable.length - 1) * 26 + 90);
  }

  function startDesktopIconDrag(ev, btn) {
    if (isMobile() || state.taskView || !btn) return;
    if (ev.pointerType === 'touch') return;
    if (ev.button !== undefined && ev.button !== 0) return;
    if (ev.target instanceof Element && ev.target.closest('.d-rename-input')) return;
    if (btn.classList.contains('is-renaming')) return;
    if (!desktopIconMetrics) layoutDesktopIcons();
    const m = desktopIconMetrics;
    if (!m) return;
    const nav = $('#desktopIcons');
    const pointerId = ev.pointerId;
    const startX = ev.clientX;
    const startY = ev.clientY;
    const autoArrangeMode = !!prefs.autoArrange;
    const motionOn = !!prefs.motion;
    const magnetEnabled = !!prefs.motion;
    const dragEls = [];
    let dxMin = -Infinity, dxMax = Infinity, dyMin = -Infinity, dyMax = Infinity;
    let started = false;
    let ended = false;
    let lastEv = ev;
    let raf = null;
    let dropFolderEl = null;
    let folderTargets = [];
    let dragSet = null;
    let navRect = null;
    let magnetRadius = 0;
    let magnetBest = null;
    let magnetWeight = 0;
    let magnetRaf = null;
    let magnetLastAt = 0;
    let probeLast = { x: 0, y: 0 };
    const magnetToken = (desktopMagnetToken += 1);

    /* 指针速度跟踪（约 50ms 平滑、停下后衰减），用于拖起时的倾斜手感 */
    const trk = { x: 0, y: 0, t: 0, vx: 0, vy: 0 };
    const trackReset = (x, y) => { trk.x = x; trk.y = y; trk.t = performance.now(); trk.vx = 0; trk.vy = 0; };
    const trackAdd = (x, y) => {
      const now = performance.now();
      const dt = (now - trk.t) / 1000;
      if (dt < 1e-4) return;
      const a = 1 - Math.exp(-dt / 0.05);
      trk.vx = trk.vx + ((x - trk.x) / dt - trk.vx) * a;
      trk.vy = trk.vy + ((y - trk.y) / dt - trk.vy) * a;
      trk.x = x; trk.y = y; trk.t = now;
    };
    const trackVel = () => {
      const k = Math.exp(-((performance.now() - trk.t) / 1000) / 0.09);
      return { x: trk.vx * k, y: trk.vy * k };
    };

    const findDropFolder = (x, y) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      for (let i = folderTargets.length - 1; i >= 0; i -= 1) {
        const ft = folderTargets[i];
        if (!ft.el.isConnected || x < ft.l || x > ft.r || y < ft.t || y > ft.b) continue;
        const under = document.elementFromPoint(x, y);
        if (!under) continue;
        const icon = under.closest ? under.closest('.d-icon') : null;
        if (icon === ft.el || (icon && dragSet && dragSet.has(icon))) return ft.el;
      }
      return null;
    };
    const clearDropHint = () => {
      if (dropFolderEl) dropFolderEl.classList.remove('is-drop-target');
      dropFolderEl = null;
    };
    /* 手机式合并：拖拽图标压在另一个文件 / 应用图标上时，高亮对方并提示“合并”；回收站是删除目标，不参与合并 */
    let mergeTargetEl = null;
    let trashTargetEl = null;
    let trashDenyEl = null;
    const hasTrashableDrag = () => dragEls.some((d) => d.el && (d.el.dataset.fileId || d.el.dataset.folderId));
    /* 指针是否落在回收站图标范围内（不管拖的是什么类型都先判定，由调用方区分“移入”还是“不可移入”） */
    const findRecycleAt = (x, y) => {
      if (!dragSet || !Number.isFinite(x) || !Number.isFinite(y)) return null;
      const bin = $('#desktopIcons .d-icon[data-open="recycle"]:not([hidden])');
      if (!bin || dragSet.has(bin)) return null;
      const r = bin.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      if (x < r.left - 12 || x > r.right + 12 || y < r.top - 8 || y > r.bottom + 10) return null;
      return bin;
    };
    const findTrashTarget = (x, y) => (hasTrashableDrag() ? findRecycleAt(x, y) : null);
    /* 系统应用 / 快捷方式不能进回收站：悬停时给一句明确提示，而不是让它们看起来可被删除 */
    const recycleDenyTip = () => {
      const hasShortcut = dragEls.some((d) => d.el && d.el.dataset.shortcutId);
      const hasApp = dragEls.some((d) => d.el && isAppLikeDesktopEl(d.el) && !d.el.dataset.shortcutId);
      if (hasShortcut && hasApp) return '系统应用和快捷方式不能移入回收站';
      if (hasShortcut) return '快捷方式不能移入回收站';
      return '系统应用不能移入回收站';
    };
    const clearTrashHint = () => {
      if (trashTargetEl) trashTargetEl.classList.remove('is-trash-target');
      trashTargetEl = null;
    };
    /* 回收站贴近视口左右边缘时，把“松手移入 / 不能移入”气泡改为靠边对齐，防止文字被裁切 */
    const positionRecycleBubble = (bin) => {
      if (!bin) return;
      const r = bin.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      bin.classList.toggle('is-bubble-left', mid < 68);
      bin.classList.toggle('is-bubble-right', window.innerWidth - mid < 68);
    };
    const clearTrashDeny = () => {
      if (trashDenyEl) {
        trashDenyEl.classList.remove('is-trash-deny');
        trashDenyEl.removeAttribute('data-deny-tip');
      }
      trashDenyEl = null;
    };
    /* 拖拽被拒绝 / 取消时：沿着弹簧缓动滑回拖拽前的原始位置，不改动格位与持久化坐标 */
    const settleDraggedBack = (items) => {
      (items || []).forEach((d) => {
        const el = d && d.el;
        if (!el) return;
        el.classList.remove('is-dragging');
        const px = Math.round(clamp(d.x, 0, d.maxX)), py = Math.round(clamp(d.y, 0, d.maxY));
        el._deskPx = [px, py];
        if (prefs.motion) {
          el.style.transition = 'transform .36s cubic-bezier(.2,1.16,.3,1)';
          void el.offsetWidth;
          el.style.transform = `translate3d(${px}px,${py}px,0)`;
          setTimeout(() => { if (el.isConnected) el.style.transition = ''; }, 480);
        } else {
          el.style.transform = `translate3d(${px}px,${py}px,0)`;
        }
      });
    };
    const srcDragEl = () => (dragEls.length === 1 && dragEls[0] ? dragEls[0].el : null);
    const findMergeTarget = (x, y) => {
      if (!dragSet || !Number.isFinite(x) || !Number.isFinite(y)) return null;
      let best = null, bestD = Infinity;
      const list = $$('#desktopIcons .d-icon:not([hidden])');
      const srcEl = srcDragEl();
      /* 快捷方式不参与合并 */
      if (srcEl && srcEl.dataset.shortcutId) return null;
      const srcAppLike = isAppLikeDesktopEl(srcEl);
      for (let i = 0; i < list.length; i += 1) {
        const icon = list[i];
        if (dragSet.has(icon) || icon.dataset.folderId || icon.dataset.shortcutId) continue;
        /* 回收站是删除目标，不能作为合并对象；拖拽源是回收站时也不触发合并 */
        if (icon.dataset.open === 'recycle') continue;
        /* 两个应用图标挨到一起时不再合并成文件夹，改为落在对方位置并把对方挤开 */
        if (srcAppLike && isAppLikeDesktopEl(icon)) continue;
        if (!(icon.dataset.open || icon.dataset.fileId)) continue;
        const r = icon.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (x < r.left - 10 || x > r.right + 10 || y < r.top - 6 || y > r.bottom + 6) continue;
        const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.42);
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = icon; }
      }
      return best;
    };
    const clearMergeHint = () => {
      if (mergeTargetEl) mergeTargetEl.classList.remove('is-merge-target');
      mergeTargetEl = null;
    };
    /* 应用图标之间改为“挤开”：拖着一个应用图标压在另一个应用图标上时，高亮对方并提示“松手挤开” */
    let pushTargetEl = null;
    const findPushTarget = (x, y) => {
      if (!dragSet || !Number.isFinite(x) || !Number.isFinite(y)) return null;
      const srcEl = srcDragEl();
      if (!srcEl || !isAppLikeDesktopEl(srcEl)) return null;
      /* 迟滞：已经高亮的目标扩大判定范围，指针停在边缘轻微抖动时不会反复亮起 / 熄灭造成闪烁 */
      if (pushTargetEl && pushTargetEl.isConnected && !dragSet.has(pushTargetEl) && !pushTargetEl.hidden && isAppLikeDesktopEl(pushTargetEl)) {
        const pr = pushTargetEl.getBoundingClientRect();
        if (pr.width && x >= pr.left - 18 && x <= pr.right + 18 && y >= pr.top - 14 && y <= pr.bottom + 12) return pushTargetEl;
      }
      let best = null, bestD = Infinity;
      const list = $$('#desktopIcons .d-icon:not([hidden])');
      for (let i = 0; i < list.length; i += 1) {
        const icon = list[i];
        if (dragSet.has(icon) || icon.dataset.folderId || !isAppLikeDesktopEl(icon)) continue;
        const r = icon.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (x < r.left - 10 || x > r.right + 10 || y < r.top - 6 || y > r.bottom + 6) continue;
        const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.42);
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = icon; }
      }
      return best;
    };
    const clearPushHint = () => {
      if (pushTargetEl) pushTargetEl.classList.remove('is-push-target');
      pushTargetEl = null;
    };

    /* ── 文件夹磁吸弹簧：每帧推进 --fo（盖子开合 0..1）与 --lean（朝拖拽方向倾斜），
          松手时磁吸权重达标就把图标“吸收”进文件夹（改编自 DawnUI Magnetic Dock 的 field / open 思路） ── */
    const tickMagnet = (ts) => {
      magnetRaf = null;
      const dt = magnetLastAt ? clamp((ts - magnetLastAt) / 1000, 0, 0.05) : 1 / 60;
      magnetLastAt = ts;
      let alive = false;
      for (let i = 0; i < folderTargets.length; i += 1) {
        const ft = folderTargets[i];
        if (ft.el._magToken !== magnetToken || !ft.el.isConnected) continue;
        const target = !ended && magnetBest === ft;
        ft.open.to(target ? magnetWeight : 0);
        ft.open.step(dt);
        const fo = clamp(ft.open.v, 0, 1.2);
        if (target || !ft.open.rest) {
          if (!ft.el.classList.contains('is-magnet')) ft.el.classList.add('is-magnet');
          ft.el.style.setProperty('--fo', fo.toFixed(3));
          ft.el.style.setProperty('--lean', target ? clamp((probeLast.x - ft.cx) / (magnetRadius * 0.5), -1.15, 1.15).toFixed(3) : '0');
          ft.el.classList.toggle('is-drop-target', fo > 0.45 || (target && magnetWeight > 0.3) || dropFolderEl === ft.el);
        } else {
          ft.el.classList.remove('is-drop-target');
          if (ft.el.classList.contains('is-magnet')) {
            ft.el.classList.remove('is-magnet');
            ft.el.style.removeProperty('--fo');
            ft.el.style.removeProperty('--lean');
          }
        }
        if (target || !ft.open.rest) alive = true;
      }
      if (alive) magnetRaf = requestAnimationFrame(tickMagnet);
      else { magnetLastAt = 0; magnetRaf = null; }
    };
    const kickMagnet = () => {
      if (!magnetRaf && folderTargets.length) magnetRaf = requestAnimationFrame(tickMagnet);
    };

    const begin = () => {
      started = true;
      if (!btn.classList.contains('is-selected')) {
        if (ev.ctrlKey || ev.metaKey) selectDesktopIcon(btn, { additive: true });
        else selectDesktopIcon(btn);
      }
      const selected = $$('#desktopIcons .d-icon.is-selected');
      const list = selected.length ? selected : [btn];
      list.forEach((el) => {
        if (el.classList.contains('is-renaming')) return;
        if (!el._deskPx) placeDesktopIcon(el, el._deskSlot ? el._deskSlot[0] : 0, el._deskSlot ? el._deskSlot[1] : 0);
        const w = el.offsetWidth || m.w;
        const h = el.offsetHeight || m.h;
        dragEls.push({
          el,
          x: el._deskPx ? el._deskPx[0] : 0,
          y: el._deskPx ? el._deskPx[1] : 0,
          w, h,
          maxX: Math.max(0, m.maxX + m.w - w),
          maxY: Math.max(0, m.maxY + m.h - h),
          px: null,
          py: null,
          rawX: null,
          rawY: null
        });
        const item = dragEls[dragEls.length - 1];
        /* Clamp the whole selection as one group so relative spacing never collapses at screen edges */
        dxMin = Math.max(dxMin, -item.x);
        dxMax = Math.min(dxMax, item.maxX - item.x);
        dyMin = Math.max(dyMin, -item.y);
        dyMax = Math.min(dyMax, item.maxY - item.y);
        el.classList.add('is-dragging');
      });
      dragSet = new Set(dragEls.map((d) => d.el));
      navRect = nav.getBoundingClientRect();
      const dragHasShortcut = dragEls.some((d) => d.el && d.el.dataset.shortcutId);
      folderTargets = dragHasShortcut ? [] : $$('#desktopIcons .d-icon[data-folder-id]').filter((f) => !dragSet.has(f) && !f.hidden).map((f) => {
        const r = f.getBoundingClientRect();
        const ico = $('.d-ico', f);
        const ir = ico ? ico.getBoundingClientRect() : r;
        return {
          el: f,
          l: r.left - 8, t: r.top - 6, r: r.right + 8, b: r.bottom + 8,
          cx: ir.left + ir.width / 2, cy: ir.top + ir.height / 2,
          open: new MagSpring(0, 0.2, 0.7)
        };
      });
      folderTargets.forEach((ft) => { ft.el._magToken = magnetToken; });
      magnetRadius = Math.round(Math.max(m.cellW, m.cellH) * 1.24);
      const probe0 = dragEls[0];
      probeLast = {
        x: (navRect ? navRect.left : 0) + (probe0 ? probe0.x : 0) + m.w / 2,
        y: (navRect ? navRect.top : 0) + (probe0 ? probe0.y : 0) + m.h / 2
      };
      trackReset(startX, startY);
      state.iconDrag = true;
      document.body.classList.add('is-icon-dragging');
      closeContextMenu();
      closeFolderMenu();
      closeFileMenu();
      closeFlyouts();
      hideTaskbarPreview(true);
      hideSnapFlyout();
      try { const sel = window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); } catch (err) {}
    };
    const paint = () => {
      raf = null;
      if (!started || !lastEv) return;
      const dx = clamp(lastEv.clientX - startX, dxMin, dxMax);
      const dy = clamp(lastEv.clientY - startY, dyMin, dyMax);
      for (let i = 0; i < dragEls.length; i += 1) {
        const d = dragEls[i];
        d.rawX = Math.round(clamp(d.x + dx, 0, d.maxX));
        d.rawY = Math.round(clamp(d.y + dy, 0, d.maxY));
      }
      const p0 = dragEls[0];
      if (p0) {
        probeLast = {
          x: (navRect ? navRect.left : 0) + (p0.rawX || 0) + p0.w / 2,
          y: (navRect ? navRect.top : 0) + (p0.rawY || 0) + p0.h / 2
        };
      }
      /* 磁吸场：靠近文件夹时把拖拽图标轻轻拉向文件夹中心（只改显示位置，落点仍按松手时的真实位置算） */
      let pullX = 0, pullY = 0;
      if (magnetEnabled && folderTargets.length && p0) {
        const field = desktopMagnetField(folderTargets, probeLast.x, probeLast.y, magnetRadius);
        magnetBest = field.target;
        magnetWeight = field.weight;
        if (field.target && field.weight > 0) {
          const pull = field.weight * 0.46;
          pullX = (field.target.cx - probeLast.x) * pull;
          pullY = (field.target.cy - probeLast.y) * pull;
          const pr = Math.hypot(pullX, pullY);
          if (pr > MAG_PULL_MAX) { pullX *= MAG_PULL_MAX / pr; pullY *= MAG_PULL_MAX / pr; }
        }
        kickMagnet();
      }
      /* 拖起手感：随甩动速度轻微倾斜，靠近文件夹时回正方便对准 */
      const vel = motionOn ? trackVel() : { x: 0, y: 0 };
      const tilt = clamp(vel.x * 0.011, -4.5, 4.5);
      const lift = Math.min(1, Math.hypot(vel.x, vel.y) / 1100);
      const scale = 1.03 + lift * 0.025;
      const nearFolder = magnetEnabled && magnetBest && magnetWeight > 0.3;
      for (let i = 0; i < dragEls.length; i += 1) {
        const d = dragEls[i];
        const nx = Math.round(clamp(d.rawX + pullX, 0, d.maxX));
        const ny = Math.round(clamp(d.rawY + pullY, 0, d.maxY));
        d.px = nx;
        d.py = ny;
        const deg = nearFolder ? tilt * (1 - Math.min(1, magnetWeight)) : tilt;
        d.el.style.transform = `translate3d(${nx}px,${ny}px,0) rotate(${deg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
      const hit = findDropFolder(lastEv.clientX, lastEv.clientY);
      if (hit !== dropFolderEl) {
        if (dropFolderEl) dropFolderEl.classList.remove('is-drop-target');
        dropFolderEl = hit;
      }
      if (magnetEnabled) kickMagnet();
      else if (dropFolderEl) dropFolderEl.classList.add('is-drop-target');
      const recycleHit = findRecycleAt(lastEv.clientX, lastEv.clientY);
      const trashHit = recycleHit && hasTrashableDrag() ? recycleHit : null;
      const recycleDenyHit = recycleHit && !hasTrashableDrag() ? recycleHit : null;
      if (trashHit !== trashTargetEl) {
        if (trashTargetEl) trashTargetEl.classList.remove('is-trash-target');
        trashTargetEl = trashHit;
        if (trashHit) { positionRecycleBubble(trashHit); trashHit.classList.add('is-trash-target'); }
      }
      if (recycleDenyHit !== trashDenyEl) {
        if (trashDenyEl) { trashDenyEl.classList.remove('is-trash-deny'); trashDenyEl.removeAttribute('data-deny-tip'); }
        trashDenyEl = recycleDenyHit;
        if (recycleDenyHit) {
          positionRecycleBubble(recycleDenyHit);
          recycleDenyHit.dataset.denyTip = recycleDenyTip();
          recycleDenyHit.classList.add('is-trash-deny');
        }
      }
      const mergeHit = !hit && !recycleHit && dragEls.length === 1 ? findMergeTarget(lastEv.clientX, lastEv.clientY) : null;
      if (mergeHit !== mergeTargetEl) {
        if (mergeTargetEl) mergeTargetEl.classList.remove('is-merge-target');
        mergeTargetEl = mergeHit;
        if (mergeHit) mergeHit.classList.add('is-merge-target');
      }
      const pushHit = !hit && !recycleHit && dragEls.length === 1 && isAppLikeDesktopEl(p0 && p0.el) ? findPushTarget(lastEv.clientX, lastEv.clientY) : null;
      if (pushHit !== pushTargetEl) {
        if (pushTargetEl) pushTargetEl.classList.remove('is-push-target');
        pushTargetEl = pushHit;
        if (pushHit) pushHit.classList.add('is-push-target');
      }
    };
    const move = (e2) => {
      if (pointerId !== undefined && e2.pointerId !== undefined && e2.pointerId !== pointerId) return;
      if (!started) {
        if (Math.hypot(e2.clientX - startX, e2.clientY - startY) < 5) return;
        begin();
      }
      if (e2.cancelable) e2.preventDefault();
      lastEv = e2;
      if (motionOn) trackAdd(e2.clientX, e2.clientY);
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const finish = (e2) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      if (desktopIconDrag && desktopIconDrag.finish === finish) desktopIconDrag = null;
      if (!started) return;
      ended = true;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (e2 && e2.type !== 'pointercancel') lastEv = e2;
      const upX = lastEv && Number.isFinite(lastEv.clientX) ? lastEv.clientX : startX;
      const upY = lastEv && Number.isFinite(lastEv.clientY) ? lastEv.clientY : startY;
      const rectFolder = e2 && e2.type !== 'pointercancel' ? findDropFolder(upX, upY) : null;
      /* 磁吸判定：松手时离文件夹够近（磁吸权重达标）同样算“放进文件夹” */
      let magnetFolder = null;
      if (!rectFolder && e2 && e2.type !== 'pointercancel' && magnetEnabled && magnetBest && magnetWeight >= MAG_ABSORB_W) magnetFolder = magnetBest.el;
      /* 回收站判定：文件 / 文件夹松手在回收站上执行“移入回收站”；系统应用 / 快捷方式则视为“不可移入”，弹回原位 */
      const recycleAt = e2 && e2.type !== 'pointercancel' ? findRecycleAt(upX, upY) : null;
      const trashTarget = recycleAt && hasTrashableDrag() ? recycleAt : null;
      const recycleDeny = recycleAt && !hasTrashableDrag() ? recycleAt : null;
      const targetFolder = trashTarget || recycleDeny ? null : (rectFolder || magnetFolder);
      const mergeSrcOk = dragEls.length === 1 && dragEls[0].el && dragEls[0].el.dataset.open !== 'recycle' && !dragEls[0].el.dataset.shortcutId;
      const mergeTarget = !trashTarget && !recycleDeny && !targetFolder && mergeSrcOk && e2 && e2.type !== 'pointercancel' ? findMergeTarget(upX, upY) : null;
      /* 应用图标拖到另一个应用图标上：不合并，松手后“挤开”对方；拖到回收站上时不再触发挤开 */
      const pushSrcOk = dragEls.length === 1 && dragEls[0].el && isAppLikeDesktopEl(dragEls[0].el);
      const pushTarget = !trashTarget && !recycleDeny && !targetFolder && pushSrcOk && e2 && e2.type !== 'pointercancel' ? findPushTarget(upX, upY) : null;
      magnetBest = null;
      magnetWeight = 0;
      clearDropHint();
      clearMergeHint();
      clearPushHint();
      clearTrashHint();
      clearTrashDeny();
      kickMagnet();
      if (trashTarget) {
        /* 多选里夹带的系统应用 / 快捷方式不能被删除：滑回原位，只把文件与文件夹移入回收站 */
        settleDraggedBack(dragEls.filter((d) => d.el && !d.el.dataset.fileId && !d.el.dataset.folderId));
        dragEls.forEach((d) => d.el.classList.remove('is-dragging'));
        document.body.classList.remove('is-icon-dragging');
        state.iconDrag = false;
        state.iconDragEndAt = performance.now();
        suppressNextClick();
        const folderIds = [];
        const fileIds = [];
        let appCount = 0;
        dragEls.forEach((d) => {
          const el = d.el;
          if (!el) return;
          if (el.dataset.folderId) folderIds.push(el.dataset.folderId);
          else if (el.dataset.fileId) fileIds.push(el.dataset.fileId);
          else appCount += 1;
        });
        const names = [];
        let moved = 0;
        folderIds.forEach((fid) => {
          const f = getFolder(fid);
          const removed = trashFolder(fid);
          if (removed) { moved += 1; names.push(f ? f.name : removed.name); }
        });
        if (folderIds.length) { try { refreshRecycleWindows(); } catch (err) {} }
        const announce = () => {
          if (!moved) {
            if (appCount > 0) showToast('系统应用不能移到回收站', 2400, 'info');
            return;
          }
          clearDesktopSelection();
          showToast(moved === 1 && names[0] ? `已移到回收站「${names[0]}」` : `已移到回收站 ${moved} 个项目`, 2600, 'trash');
          pushNotification({ title: '已移到回收站', body: moved === 1 && names[0] ? `「${names[0]}」还在回收站里，可以随时还原或彻底删除。` : `${moved} 个项目已移到回收站，可以随时还原或彻底删除。`, icon: 'trash', tone: 'ink', app: 'recycle' });
        };
        if (fileIds.length) {
          (async () => {
            for (const id of fileIds) {
              const f = state.files.find((x) => x.id === id);
              if (!f) continue;
              const ok = await deleteFileToTrash(id, { silent: true });
              if (ok) { moved += 1; names.push(f.name); }
            }
            announce();
          })();
        } else announce();
        return;
      }
      if (recycleDeny) {
        /* 系统应用 / 快捷方式拖到回收站：不做删除、也不占用回收站格位，图标滑回原位并给回收站一次“摇头”提示 */
        const hasShortcut = dragEls.some((d) => d.el && d.el.dataset.shortcutId);
        const hasApp = dragEls.some((d) => d.el && isAppLikeDesktopEl(d.el) && !d.el.dataset.shortcutId);
        settleDraggedBack(dragEls);
        document.body.classList.remove('is-icon-dragging');
        state.iconDrag = false;
        state.iconDragEndAt = performance.now();
        suppressNextClick();
        if (recycleDeny.isConnected) {
          recycleDeny.classList.remove('is-trash-bump');
          void recycleDeny.offsetWidth;
          recycleDeny.classList.add('is-trash-bump');
          setTimeout(() => { if (recycleDeny.isConnected) recycleDeny.classList.remove('is-trash-bump'); }, 460);
        }
        if (hasShortcut && !hasApp) showToast('快捷方式不能移到回收站，可在桌面右键删除', 3000, 'trash');
        else if (hasShortcut && hasApp) showToast('系统应用和快捷方式不能移到回收站，已放回原位', 2800, 'info');
        else showToast('系统应用不能移到回收站，图标已放回原位', 2600, 'info');
        return;
      }
      if (targetFolder) {
        const movable = dragEls.filter((d) => d.el && (d.el.dataset.open || d.el.dataset.fileId || (d.el.dataset.folderId && d.el.dataset.folderId !== targetFolder.dataset.folderId && !isFolderDescendant(targetFolder.dataset.folderId, d.el.dataset.folderId))));
        const pinned = dragEls.filter((d) => movable.indexOf(d) < 0);
        if (movable.length) {
          const fid = targetFolder.dataset.folderId;
          dragEls.forEach((d) => d.el.classList.remove('is-dragging'));
          /* 多选里夹带的“自身上级/子孙”文件夹不能收进目标文件夹：原地落回自己的格子 */
          pinned.forEach((d) => {
            const px = Math.round(clamp(d.x, 0, d.maxX)), py = Math.round(clamp(d.y, 0, d.maxY));
            d.el.style.transform = `translate3d(${px}px,${py}px,0)`;
            d.el._deskPx = [px, py];
          });
          document.body.classList.remove('is-icon-dragging');
          state.iconDrag = false;
          state.iconDragEndAt = performance.now();
          suppressNextClick();
          const doMove = () => moveDesktopItemsIntoFolder(fid, movable.map((d) => d.el));
          /* 吸收动画：图标沿弧线滑进文件夹并缩小，随后文件夹“咚”地鼓起、角标弹跳 */
          if (prefs.motion && targetFolder.animate && navRect) animateAbsorbIntoFolder(targetFolder, movable, navRect, doMove);
          else doMove();
          return;
        }
        showToast('不能把文件夹放进它自己或它的子文件夹里', 2600, 'folder');
      }
      if (mergeTarget && mergeTarget.isConnected) {
        dragEls.forEach((d) => d.el.classList.remove('is-dragging'));
        document.body.classList.remove('is-icon-dragging');
        state.iconDrag = false;
        state.iconDragEndAt = performance.now();
        suppressNextClick();
        const doMerge = () => mergeDesktopIcons(mergeTarget, dragEls[0].el);
        if (prefs.motion && navRect && typeof mergeTarget.animate === 'function') {
          /* 合并动画：拖拽图标沿弧线收拢进目标图标中心 → 目标图标“啵”地弹一下 → 原地变成新文件夹 */
          const tico = $('.d-ico', mergeTarget);
          if (tico && typeof tico.animate === 'function') {
            try {
              tico.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(.86)', offset: 0.28 },
                { transform: 'scale(1.14)', offset: 0.56 },
                { transform: 'scale(.95)', offset: 0.76 },
                { transform: 'scale(1.04)', offset: 0.9 },
                { transform: 'scale(1)' }
              ], { duration: 560, delay: 120, easing: 'cubic-bezier(.22,1,.36,1)' });
            } catch (err) {}
          }
          mergeTarget.classList.add('is-merging');
          animateAbsorbIntoFolder(mergeTarget, dragEls, navRect, () => setTimeout(doMerge, 110));
        } else doMerge();
        return;
      }
      if (autoArrangeMode) {
        dragEls.forEach((d) => {
          d.el.classList.remove('is-dragging');
          d.el.style.transform = `translate3d(${Math.round(d.x)}px,${Math.round(d.y)}px,0)`;
        });
        document.body.classList.remove('is-icon-dragging');
        state.iconDrag = false;
        state.iconDragEndAt = performance.now();
        suppressNextClick();
        if (!targetFolder) showToast('自动排列图标已开启 · 拖到文件夹上可直接放入，右键桌面「查看」可自由摆放', 2900, 'grid');
        return;
      }
      const dx = clamp((lastEv && lastEv.clientX !== undefined ? lastEv.clientX : startX) - startX, dxMin, dxMax);
      const dy = clamp((lastEv && lastEv.clientY !== undefined ? lastEv.clientY : startY) - startY, dyMin, dyMax);
      const mNow = desktopIconMetrics || m;
      const settleList = [];
      const gridMaxCol = Math.max(0, Math.floor(mNow.maxX / mNow.cellW));
      const gridMaxRow = Math.max(0, Math.floor(mNow.maxY / mNow.cellH));
      const dragSetNow = new Set(dragEls.map((d) => d.el));
      const cellMap = new Map();
      const occupied = new Set();
      $$('#desktopIcons .d-icon').forEach((el) => {
        /* 被收进文件夹（hidden）的图标已经让出格位，不再占格 */
        if (el.hidden || dragSetNow.has(el) || !el._deskSlot) return;
        const k = clamp(Math.round(el._deskSlot[0]), 0, gridMaxCol) + ',' + clamp(Math.round(el._deskSlot[1]), 0, gridMaxRow);
        occupied.add(k);
        if (!cellMap.has(k)) cellMap.set(k, el);
      });
      const pickFreeSlot = (targetCol, targetRow, prefCol, prefRow) => {
        if (!occupied.has(targetCol + ',' + targetRow)) return [targetCol, targetRow];
        const dirC = targetCol - prefCol;
        const dirR = targetRow - prefRow;
        const movedAway = targetCol !== prefCol || targetRow !== prefRow;
        const limit = Math.max(gridMaxCol, gridMaxRow) + 1;
        let best = null, bestScore = Infinity;
        for (let radius = 1; radius <= limit; radius += 1) {
          for (let dc = -radius; dc <= radius; dc += 1) {
            for (let dr = -radius; dr <= radius; dr += 1) {
              if (Math.max(Math.abs(dc), Math.abs(dr)) !== radius) continue;
              const c = targetCol + dc, r = targetRow + dr;
              if (c < 0 || c > gridMaxCol || r < 0 || r > gridMaxRow) continue;
              /* Dropping onto a neighbour should find a fresh cell rather than silently snapping back home */
              if (movedAway && c === prefCol && r === prefRow) continue;
              if (occupied.has(c + ',' + r)) continue;
              /* Prefer the closest cell, and keep moving in the drag direction when two cells tie */
              const score = dc * dc + dr * dr + 0.02 * (Math.abs(dc) + Math.abs(dr)) - 0.001 * (dc * dirC + dr * dirR);
              if (score < bestScore) { bestScore = score; best = [c, r]; }
            }
          }
          if (best) return best;
        }
        return null;
      };
      /* 被挤开的应用图标落点：最近的空格，同等距离时优先顺着拖拽行进的方向 */
      const pickDisplaceSlot = (fromCol, fromRow, dirC, dirR) => {
        const limit = Math.max(gridMaxCol, gridMaxRow) + 1;
        let best = null, bestScore = Infinity;
        for (let radius = 1; radius <= limit; radius += 1) {
          for (let dc = -radius; dc <= radius; dc += 1) {
            for (let dr = -radius; dr <= radius; dr += 1) {
              if (Math.max(Math.abs(dc), Math.abs(dr)) !== radius) continue;
              const c = fromCol + dc, r = fromRow + dr;
              if (c < 0 || c > gridMaxCol || r < 0 || r > gridMaxRow) continue;
              if (occupied.has(c + ',' + r)) continue;
              const score = dc * dc + dr * dr + 0.02 * (Math.abs(dc) + Math.abs(dr)) - 0.38 * (dc * dirC + dr * dirR);
              if (score < bestScore) { bestScore = score; best = [c, r]; }
            }
          }
          if (best) return best;
        }
        return null;
      };
      const pushVX = (lastEv && Number.isFinite(lastEv.clientX) ? lastEv.clientX : startX) - startX;
      const pushVY = (lastEv && Number.isFinite(lastEv.clientY) ? lastEv.clientY : startY) - startY;
      let pushDirC = 0, pushDirR = 0;
      if (Math.abs(pushVX) >= Math.abs(pushVY) && Math.abs(pushVX) > 1) pushDirC = Math.sign(pushVX);
      else if (Math.abs(pushVY) > 1) pushDirR = Math.sign(pushVY);
      else pushDirC = 1;
      const pushMoves = [];
      dragEls.forEach((d, di) => {
        const rawX = d.rawX != null ? d.rawX : Math.round(clamp(d.x + dx, 0, d.maxX));
        const rawY = d.rawY != null ? d.rawY : Math.round(clamp(d.y + dy, 0, d.maxY));
        let nx = rawX, ny = rawY;
        let slot = null;
        const srcAppLike = isAppLikeDesktopEl(d.el);
        const forcedTarget = pushTarget && di === 0 && pushTarget.isConnected && pushTarget !== d.el ? pushTarget : null;
        if (forcedTarget && forcedTarget._deskSlot) {
          /* 应用图标拖到另一个应用图标上：自己占住对方的位置，把对方挤到最近的空格 */
          const ts = forcedTarget._deskSlot.slice();
          const tcol = clamp(Math.round(ts[0]), 0, gridMaxCol);
          const trow = clamp(Math.round(ts[1]), 0, gridMaxRow);
          const tkey = tcol + ',' + trow;
          occupied.add(tkey);
          const pslot = pickDisplaceSlot(tcol, trow, pushDirC, pushDirR);
          if (pslot) {
            occupied.add(pslot[0] + ',' + pslot[1]);
            cellMap.set(pslot[0] + ',' + pslot[1], forcedTarget);
            pushMoves.push({ el: forcedTarget, slot: pslot });
          }
          cellMap.set(tkey, d.el);
          if (prefs.alignGrid) {
            slot = [tcol, trow];
            nx = Math.round(clamp(tcol * mNow.cellW, 0, d.maxX));
            ny = Math.round(clamp(trow * mNow.cellH, 0, d.maxY));
          } else {
            const tp = forcedTarget._deskPx || [Math.round(tcol * mNow.cellW), Math.round(trow * mNow.cellH)];
            slot = [Math.round(ts[0] * 1000) / 1000, Math.round(ts[1] * 1000) / 1000];
            nx = Math.round(clamp(tp[0], 0, d.maxX));
            ny = Math.round(clamp(tp[1], 0, d.maxY));
          }
        }
        if (!slot && prefs.alignGrid) {
          const col = clamp(Math.round(rawX / mNow.cellW), 0, gridMaxCol);
          const row = clamp(Math.round(rawY / mNow.cellH), 0, gridMaxRow);
          const origCol = mNow.cellW ? Math.round(d.x / mNow.cellW) : 0;
          const origRow = mNow.cellH ? Math.round(d.y / mNow.cellH) : 0;
          const cellKey = col + ',' + row;
          const occupant = cellMap.get(cellKey);
          if (occupant && occupant !== d.el && srcAppLike && isAppLikeDesktopEl(occupant)) {
            /* 应用图标落在另一个应用图标占着的格子上：不合并，把对方挤开，自己占住这个格子 */
            const pslot = pickDisplaceSlot(col, row, pushDirC, pushDirR);
            if (pslot) {
              cellMap.delete(cellKey);
              occupied.add(pslot[0] + ',' + pslot[1]);
              cellMap.set(pslot[0] + ',' + pslot[1], occupant);
              pushMoves.push({ el: occupant, slot: pslot });
              cellMap.set(cellKey, d.el);
              occupied.add(cellKey);
              slot = [col, row];
            } else {
              slot = pickFreeSlot(col, row, origCol, origRow) || [col, row];
              occupied.add(slot[0] + ',' + slot[1]);
              cellMap.set(slot[0] + ',' + slot[1], d.el);
            }
          } else {
            /* Never drop one icon on top of another: if the nearest cell is taken, glide to the closest free cell */
            slot = pickFreeSlot(col, row, origCol, origRow) || [col, row];
            occupied.add(slot[0] + ',' + slot[1]);
            cellMap.set(slot[0] + ',' + slot[1], d.el);
          }
          nx = Math.round(slot[0] * mNow.cellW);
          ny = Math.round(slot[1] * mNow.cellH);
        }
        /* Commit the real release point first with transitions off — no teleport on pointerup */
        d.el.style.transform = `translate3d(${rawX}px,${rawY}px,0)`;
        d.el._deskPx = [nx, ny];
        const sx = mNow.cellW ? nx / mNow.cellW : 0;
        const sy = mNow.cellH ? ny / mNow.cellH : 0;
        d.el._deskSlot = slot ? slot.slice() : [sx, sy];
        const key = iconKey(d.el);
        if (key) iconPosStore[key] = slot ? slot.slice() : [Math.round(sx * 1000) / 1000, Math.round(sy * 1000) / 1000];
        if (nx !== rawX || ny !== rawY) settleList.push([d.el, nx, ny]);
      });
      /* 被挤开的图标滑向新格位，并带一次“被推开”的小弹跳 */
      pushMoves.forEach(({ el, slot }) => {
        const px = Math.round(clamp(slot[0] * mNow.cellW, 0, mNow.maxX));
        const py = Math.round(clamp(slot[1] * mNow.cellH, 0, mNow.maxY));
        el._deskPx = [px, py];
        el._deskSlot = slot.slice();
        const key = iconKey(el);
        if (key) iconPosStore[key] = slot.slice();
        el.classList.remove('is-push-target');
        if (prefs.motion) {
          el.style.transition = 'transform .38s cubic-bezier(.2,1.16,.3,1)';
          void el.offsetWidth;
          el.style.transform = `translate3d(${px}px,${py}px,0)`;
          setTimeout(() => { if (el.isConnected) el.style.transition = ''; }, 480);
          const ico = $('.d-ico', el);
          if (ico && typeof ico.animate === 'function') {
            try { ico.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14) rotate(3deg)', offset: 0.32 }, { transform: 'scale(.95) rotate(-2deg)', offset: 0.68 }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.22,1,.36,1)' }); } catch (err) {}
          }
          el.classList.add('is-bumped');
          setTimeout(() => { if (el.isConnected) el.classList.remove('is-bumped'); }, 460);
        } else {
          el.style.transform = `translate3d(${px}px,${py}px,0)`;
        }
      });
      saveIconPosStore();
      void btn.offsetWidth;
      dragEls.forEach((d) => d.el.classList.remove('is-dragging'));
      /* 松手：换成带一点回弹的弹簧缓动，从松手点滑到格位（延续 DawnUI 弹簧手感） */
      settleList.forEach(([el, nx, ny]) => {
        if (prefs.motion) {
          el.style.transition = 'transform .34s cubic-bezier(.2,1.16,.3,1)';
          void el.offsetWidth;
        }
        el.style.transform = `translate3d(${nx}px,${ny}px,0)`;
        if (prefs.motion) setTimeout(() => { if (el.isConnected) el.style.transition = ''; }, 440);
      });
      /* 自由摆放落位后也要解除拖动状态：否则其它图标 hover 会被一直冻结、光标也停在抓取样式 */
      document.body.classList.remove('is-icon-dragging');
      state.iconDrag = false;
      state.iconDragEndAt = performance.now();
      desktopSelectionAnchor = btn;
      suppressNextClick();
    };
    desktopIconDrag = { finish, btn };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  }

  function startDesktopMarquee(ev) {
    if (isMobile() || state.taskView || state.iconDrag) return;
    if (ev.pointerType === 'touch') return;
    if (ev.button !== undefined && ev.button !== 0) return;
    const desktop = $('#desktop');
    const target = ev.target instanceof Element ? ev.target : null;
    if (!desktop || !target) return;
    if (target.closest('.d-icon, .window, .taskbar, .flyout, .snap-flyout, .context-menu, .lock-screen, .power-overlay, .toast, #desktopMarquee, #folderMenu, #fileMenu')) return;
    const dr = desktop.getBoundingClientRect();
    const startClientX = ev.clientX;
    const startClientY = ev.clientY;
    const startLocalX = startClientX - dr.left;
    const startLocalY = startClientY - dr.top;
    const pointerId = ev.pointerId;
    const box = $('#desktopMarquee');
    const icons = $$('#desktopIcons .d-icon:not([hidden])');
    let active = false;
    let raf = null;
    let lastEv = ev;
    let baseSelected = null;
    let iconRects = [];

    const begin = () => {
      active = true;
      desktop.classList.add('is-marquee');
      if (box) {
        box.style.width = '1px';
        box.style.height = '1px';
        box.style.transform = `translate3d(${Math.round(startLocalX)}px,${Math.round(startLocalY)}px,0)`;
        box.classList.add('is-active');
      }
      closeContextMenu();
      closeFolderMenu();
      closeFileMenu();
      closeFlyouts();
      hideTaskbarPreview(true);
      hideSnapFlyout();
      if (ev.ctrlKey || ev.metaKey) baseSelected = new Set($$('#desktopIcons .d-icon.is-selected'));
      else clearDesktopSelection();
      deactivateWindows();
      /* Icons stay still during a marquee, so cache their rects once and avoid layout reads every frame */
      iconRects = icons.map((el) => {
        const r = el.getBoundingClientRect();
        return { el, left: r.left - dr.left, top: r.top - dr.top, right: r.right - dr.left, bottom: r.bottom - dr.top, width: r.width, height: r.height };
      });
      try { const sel = window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); } catch (err) {}
    };
    const paint = () => {
      raf = null;
      if (!active || !lastEv) return;
      const curX = clamp(lastEv.clientX - dr.left, 0, dr.width);
      const curY = clamp(lastEv.clientY - dr.top, 0, dr.height);
      const left = Math.min(startLocalX, curX);
      const top = Math.min(startLocalY, curY);
      const w = Math.max(1, Math.abs(curX - startLocalX));
      const h = Math.max(1, Math.abs(curY - startLocalY));
      const right = left + w;
      const bottom = top + h;
      if (box) {
        box.style.transform = `translate3d(${Math.round(left)}px,${Math.round(top)}px,0)`;
        box.style.width = Math.round(w) + 'px';
        box.style.height = Math.round(h) + 'px';
      }
      const next = baseSelected ? new Set(baseSelected) : new Set();
      for (let i = 0; i < iconRects.length; i += 1) {
        const r = iconRects[i];
        if (!r.width || !r.height) continue;
        if (r.left < right && r.right > left && r.top < bottom && r.bottom > top) next.add(r.el);
      }
      for (let i = 0; i < iconRects.length; i += 1) {
        const el = iconRects[i].el;
        const on = next.has(el);
        if (el.classList.contains('is-selected') !== on) el.classList.toggle('is-selected', on);
      }
      const arr = Array.from(next);
      desktopSelectionAnchor = arr.length ? arr[arr.length - 1] : null;
    };
    const move = (e2) => {
      if (pointerId !== undefined && e2.pointerId !== undefined && e2.pointerId !== pointerId) return;
      if (!active) {
        if (Math.hypot(e2.clientX - startClientX, e2.clientY - startClientY) < 5) return;
        begin();
      }
      if (e2.cancelable) e2.preventDefault();
      lastEv = e2;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const finish = (e2) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      if (desktopMarquee && desktopMarquee.finish === finish) desktopMarquee = null;
      if (!active) return;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (e2 && e2.type !== 'pointercancel') { lastEv = e2; paint(); }
      if (box) {
        box.classList.remove('is-active');
        box.style.width = '0';
        box.style.height = '0';
      }
      desktop.classList.remove('is-marquee');
      /* Swallow the click synthesized after pointerup so it cannot wipe the fresh selection. */
      suppressNextClick();
    };
    desktopMarquee = { finish };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  }

  function selectDesktopIcon(btn, opts) {
    if (!btn) return;
    const all = $$('#desktopIcons .d-icon:not([hidden])');
    opts = opts || {};
    if (opts.range && desktopSelectionAnchor && desktopSelectionAnchor.isConnected) {
      const a = all.indexOf(desktopSelectionAnchor);
      const b = all.indexOf(btn);
      if (a >= 0 && b >= 0) {
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        all.forEach((el, i) => el.classList.toggle('is-selected', i >= lo && i <= hi));
        return;
      }
    }
    if (opts.additive) {
      const on = !btn.classList.contains('is-selected');
      btn.classList.toggle('is-selected', on);
      desktopSelectionAnchor = on ? btn : null;
      return;
    }
    all.forEach((el) => el.classList.toggle('is-selected', el === btn));
    desktopSelectionAnchor = btn;
  }
  function clearDesktopSelection() {
    $$('#desktopIcons .d-icon.is-selected').forEach((el) => el.classList.remove('is-selected'));
    desktopSelectionAnchor = null;
  }
  function activateDesktopIcon(btn) {
    if (!btn || btn.classList.contains('is-renaming')) return;
    clearDesktopSelection();
    closeFlyouts();
    closeContextMenu();
    closeFolderMenu();
    closeFileMenu();
    if (btn.dataset.folderId) openFolder(btn.dataset.folderId);
    else if (btn.dataset.fileId) openFileWindow(btn.dataset.fileId);
    else if (btn.dataset.shortcutId) openDesktopShortcut(btn.dataset.shortcutId);
    else if (btn.dataset.open) openApp(btn.dataset.open);
  }
  function bindDesktopIcon(btn) {
    if (!btn || btn._dIconBound) return;
    btn._dIconBound = true;
    btn.addEventListener('pointerdown', (e) => {
      if (e.target instanceof Element && e.target.closest('.d-rename-input')) return;
      if (btn.classList.contains('is-renaming')) return;
      startDesktopIconDrag(e, btn);
    });
    btn.addEventListener('click', (e) => {
      if (e.target.closest('.d-rename-input') || btn.classList.contains('is-renaming')) return;
      if (touchLike() || e.detail === 0) { activateDesktopIcon(btn); return; }
      if (e.shiftKey) { selectDesktopIcon(btn, { range: true }); return; }
      if (e.ctrlKey || e.metaKey) { selectDesktopIcon(btn, { additive: true }); return; }
      selectDesktopIcon(btn);
    });
    btn.addEventListener('dblclick', (e) => {
      if (e.target.closest('.d-rename-input') || btn.classList.contains('is-renaming')) return;
      e.preventDefault();
      if (state.iconDragEndAt && performance.now() - state.iconDragEndAt < 260) return;
      activateDesktopIcon(btn);
    });
    const anchorFromEvent = (e) => {
      if (e && (e.clientX || e.clientY)) return { x: e.clientX, y: e.clientY };
      const r = btn.getBoundingClientRect();
      return { x: r.left + Math.min(r.width / 2, 40), y: r.bottom - 4 };
    };
    if (btn.dataset.folderId) {
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.classList.contains('is-renaming')) return;
        /* Right-clicking an icon that is already part of a multi-selection keeps that selection */
        if (!btn.classList.contains('is-selected')) selectDesktopIcon(btn);
        const pt = anchorFromEvent(e);
        openFolderMenu(btn.dataset.folderId, pt.x, pt.y);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          if (!btn.classList.contains('is-selected')) selectDesktopIcon(btn);
          const r = btn.getBoundingClientRect();
          openFolderMenu(btn.dataset.folderId, r.left + Math.min(r.width / 2, 40), r.bottom - 4);
        }
      });
    }
    if (btn.dataset.fileId) {
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.classList.contains('is-renaming')) return;
        if (!btn.classList.contains('is-selected')) selectDesktopIcon(btn);
        const pt = anchorFromEvent(e);
        openFileMenu(btn.dataset.fileId, pt.x, pt.y);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          if (!btn.classList.contains('is-selected')) selectDesktopIcon(btn);
          const r = btn.getBoundingClientRect();
          openFileMenu(btn.dataset.fileId, r.left + Math.min(r.width / 2, 40), r.bottom - 4);
        }
      });
    }
    if (btn.dataset.shortcutId) {
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.classList.contains('is-renaming')) return;
        if (!btn.classList.contains('is-selected')) selectDesktopIcon(btn);
        const pt = anchorFromEvent(e);
        openShortcutMenu(btn.dataset.shortcutId, pt.x, pt.y);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          if (!btn.classList.contains('is-selected')) selectDesktopIcon(btn);
          const r = btn.getBoundingClientRect();
          openShortcutMenu(btn.dataset.shortcutId, r.left + Math.min(r.width / 2, 40), r.bottom - 4);
        }
      });
    }
    if (btn.dataset.open) {
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.classList.contains('is-renaming')) return;
        if (!btn.classList.contains('is-selected')) selectDesktopIcon(btn);
        const pt = anchorFromEvent(e);
        openAppMenu(btn.dataset.open, pt.x, pt.y, { source: 'desktop', triggerEl: btn });
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const r = btn.getBoundingClientRect();
          openAppMenu(btn.dataset.open, r.left + Math.min(r.width / 2, 40), r.bottom - 4, { source: 'desktop', triggerEl: btn });
        }
      });
    }
  }
  function initDesktopIcons() {
    $$('#desktopIcons .d-icon').forEach(bindDesktopIcon);
    renderDesktopExtras();
    installLongPress($('#desktopIcons'), '.d-icon', (icon) => {
      if (!icon || icon.classList.contains('is-renaming')) return;
      const app = icon.dataset.open;
      const fid = icon.dataset.folderId;
      const fileId = icon.dataset.fileId;
      const scId = icon.dataset.shortcutId;
      if (!app && !fid && !fileId && !scId) return;
      if (!icon.classList.contains('is-selected')) selectDesktopIcon(icon);
      const r = icon.getBoundingClientRect();
      const px = r.left + Math.min(r.width / 2, 40);
      const py = r.bottom - 4;
      if (app) { if (APPS[app]) openAppMenu(app, px, py, { source: 'desktop', triggerEl: icon }); }
      else if (fid) openFolderMenu(fid, px, py);
      else if (fileId) openFileMenu(fileId, px, py);
      else if (scId) openShortcutMenu(scId, px, py);
    });
  }
  function revealFolderIcon(btn) {
    if (!btn) return;
    const ir = btn.getBoundingClientRect();
    if (!ir.width || !ir.height) return;
    $$('.window').forEach((win) => {
      if (!win.isConnected || win.classList.contains('is-closing') || win.classList.contains('is-minimized')) return;
      const wr = win.getBoundingClientRect();
      const overlaps = ir.left < wr.right && ir.right > wr.left && ir.top < wr.bottom && ir.bottom > wr.top;
      if (!overlaps) return;
      const id = win.dataset.winId;
      if (id && state.windows.has(id)) minimizeWindow(id);
    });
  }
  function createFolder() {
    closeFlyouts();
    closeContextMenu();
    closeFolderMenu();
    if (state.folders.length >= MAX_FOLDERS) {
      showToast(`桌面文件夹最多保留 ${MAX_FOLDERS} 个`, 2600, 'folder');
      return null;
    }
    /* Focus mode hides desktop icons — creating a folder should reveal the desktop again */
    if (!prefs.icons) { prefs.icons = true; applyPrefs(); }
    let id;
    do {
      id = 'fd-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0');
    } while (getFolder(id) || state.windows.has('folder-' + id));
    const folder = { id, name: uniqueFolderName('新建文件夹', null), createdAt: Date.now(), parentId: null, items: [] };
    state.folders.push(folder);
    saveFolders();
    renderDesktopExtras({ animateId: id });
    pushNotification({ title: '已新建桌面文件夹', body: '可以重命名为常用分类；把桌面上的应用图标、文件，甚至其它文件夹拖到它上面就能收进去。', icon: 'folder-plus', tone: 'paper', app: 'desktop' });
    const btn = folderIconEl(id);
    if (btn) {
      selectDesktopIcon(btn);
      revealFolderIcon(btn);
      startDesktopFolderRename(id);
    }
    return folder;
  }
  function startDesktopFolderRename(fid) {
    const folder = getFolder(fid);
    const btn = folderIconEl(fid);
    if (!folder || !btn) return;
    if (btn.classList.contains('is-renaming')) {
      const current = $('.d-rename-input', btn);
      if (current) current.focus({ preventScroll: true });
      return;
    }
    const label = $('.d-label', btn);
    if (!label) return;
    const input = document.createElement('input');
    input.className = 'd-rename-input';
    input.type = 'text';
    input.maxLength = 24;
    input.value = folder.name;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', '文件夹名称');
    btn.classList.add('is-renaming');
    btn.appendChild(input);
    let done = false;
    const finish = (commit) => {
      if (done) return;
      done = true;
      const raw = input.value;
      input.remove();
      btn.classList.remove('is-renaming');
      if (commit) renameFolder(fid, raw);
      const current = getFolder(fid);
      if (current) { label.textContent = current.name; btn.title = current.name; }
      if (document.activeElement === input) input.blur();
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
  function openFolderMenu(fid, x, y) {
    if (!getFolder(fid)) return;
    closeFlyouts();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    closeContextMenu();
    closeFileMenu();
    const menu = $('#folderMenu');
    if (!menu) return;
    menu.dataset.folderId = fid;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    const mw = menu.offsetWidth || 196;
    const mh = menu.offsetHeight || 132;
    const icon = folderIconEl(fid);
    const ir = icon ? icon.getBoundingClientRect() : null;
    const px = Number.isFinite(Number(x)) ? Number(x) : (ir ? ir.left + 24 : 16);
    const py = Number.isFinite(Number(y)) ? Number(y) : (ir ? ir.bottom - 10 : 16);
    menu.style.left = clamp(px, 8, Math.max(8, window.innerWidth - mw - 8)) + 'px';
    menu.style.top = clamp(py, 8, Math.max(8, window.innerHeight - mh - 8)) + 'px';
  }
  function closeFolderMenu() {
    const menu = $('#folderMenu');
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    delete menu.dataset.folderId;
  }
  function handleFolderAction(kind, fid) {
    closeFolderMenu();
    const folder = getFolder(fid);
    if (!folder) return;
    if (kind === 'open') { openFolder(fid); return; }
    if (kind === 'rename') { startDesktopFolderRename(fid); return; }
    if (kind === 'delete') {
      /* If this folder is part of a multi-selection, menu delete applies to the whole selection */
      const icon = folderIconEl(fid);
      const selected = $$('#desktopIcons .d-icon.is-selected');
      if (icon && icon.classList.contains('is-selected') && selected.length > 1) {
        trashSelectedDesktopIcons();
        return;
      }
      const removed = trashFolder(fid);
      if (removed) {
        refreshFolderWindows();
        refreshRecycleWindows();
        showToast(`已移到回收站「${removed.name}」`, 2500, 'trash');
      }
    }
  }

  function refreshDesktop() {
    $$('.d-icon').forEach((el, i) => {
      if (el.animate && prefs.motion) {
        try {
          const delay = i * 26;
          /* Opacity only on the root — transform belongs to the icon's free desktop position. */
          el.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 340, delay, easing: 'cubic-bezier(.2,.9,.28,1)', fill: 'backwards' });
          const ico = $('.d-ico', el);
          if (ico && ico.animate) ico.animate([{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 380, delay, easing: 'cubic-bezier(.2,.9,.28,1.08)', fill: 'backwards' });
        } catch (err) {}
      }
    });
    showToast('桌面已刷新', 1900, 'refresh');
  }

  function openViewMenu(opts) {
    opts = opts || {};
    const ctx = $('#contextMenu'), trigger = $('#viewMenuTrigger'), menu = $('#viewMenu');
    if (!ctx || !trigger || !menu || !ctx.classList.contains('is-open')) return;
    syncViewMenu();
    closeNewMenu();
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    /* Use layout offsets rather than transformed rects so hovering while the parent menu is still animating stays aligned */
    const mrLeft = ctx.offsetLeft, mrTop = ctx.offsetTop, mrRight = mrLeft + ctx.offsetWidth;
    const triggerTop = mrTop + trigger.offsetTop;
    const mw = menu.offsetWidth || 248;
    const mh = menu.offsetHeight || 256;
    const gap = 2;
    let left = mrRight + gap;
    let origin = '0 0';
    if (left + mw > window.innerWidth - 8) {
      const flipped = mrLeft - mw - gap;
      if (flipped >= 8) { left = flipped; origin = '100% 0'; }
      else {
        left = clamp(mrRight - mw, 8, Math.max(8, window.innerWidth - mw - 8));
        origin = '100% 0';
      }
    }
    left = clamp(left, 8, Math.max(8, window.innerWidth - mw - 8));
    const top = clamp(triggerTop - 6, 8, Math.max(8, window.innerHeight - mh - 8));
    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';
    menu.style.transformOrigin = origin;
    if (opts.focus) {
      requestAnimationFrame(() => {
        if (!menu.classList.contains('is-open')) return;
        const first = $('.ctx-item', menu);
        if (first) first.focus({ preventScroll: true });
      });
    }
  }
  function closeViewMenu() {
    const menu = $('#viewMenu'), trigger = $('#viewMenuTrigger');
    if (menu) {
      const active = document.activeElement;
      if (active instanceof HTMLElement && menu.contains(active)) active.blur();
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
    }
    if (trigger) {
      trigger.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
  }
  function handleViewAction(kind, size) {
    closeViewMenu();
    closeContextMenu();
    if (kind === 'size') setDesktopIconSize(size);
    else if (kind === 'auto-arrange') setDesktopAutoArrange(!prefs.autoArrange);
    else if (kind === 'align-grid') setDesktopAlignGrid(!prefs.alignGrid);
    else if (kind === 'show-icons') setDesktopIconsVisible(!prefs.icons);
  }
  function initViewMenu() {
    const trigger = $('#viewMenuTrigger'), menu = $('#viewMenu'), ctx = $('#contextMenu');
    if (!trigger || !menu || !ctx) return;
    trigger.addEventListener('pointerenter', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      openViewMenu();
    });
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openViewMenu({ focus: e.detail === 0 });
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        openViewMenu({ focus: true });
      }
    });
    ctx.addEventListener('pointerover', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const item = t.closest('.ctx-item');
      if (item && item !== trigger) closeViewMenu();
    });
    menu.addEventListener('keydown', (e) => {
      const items = $$('.ctx-item', menu);
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        if (!items.length) return;
        const step = e.key === 'ArrowDown' ? 1 : -1;
        const next = idx < 0 ? (step > 0 ? 0 : items.length - 1) : (idx + step + items.length) % items.length;
        items[next].focus({ preventScroll: true });
      } else if (e.key === 'ArrowLeft' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeViewMenu();
        trigger.focus({ preventScroll: true });
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        e.stopPropagation();
        const target = items[e.key === 'Home' ? 0 : items.length - 1];
        if (target) target.focus({ preventScroll: true });
      }
    });
  }
  /* "新建" 二级菜单：点击（或悬停）父项后展开新建文件夹 / 新建空白文档 / 新建快捷方式 */
  function openNewMenu(opts) {
    opts = opts || {};
    const ctx = $('#contextMenu'), trigger = $('#newMenuTrigger'), menu = $('#newMenu');
    if (!ctx || !trigger || !menu || !ctx.classList.contains('is-open')) return;
    closeViewMenu();
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    /* 与「查看」子菜单同一套定位逻辑：默认贴在父菜单右侧，放不下就翻到左侧或收拢到视口内 */
    const mrLeft = ctx.offsetLeft, mrTop = ctx.offsetTop, mrRight = mrLeft + ctx.offsetWidth;
    const triggerTop = mrTop + trigger.offsetTop;
    const mw = menu.offsetWidth || 228;
    const mh = menu.offsetHeight || 118;
    const gap = 2;
    let left = mrRight + gap;
    let origin = '0 0';
    if (left + mw > window.innerWidth - 8) {
      const flipped = mrLeft - mw - gap;
      if (flipped >= 8) { left = flipped; origin = '100% 0'; }
      else {
        left = clamp(mrRight - mw, 8, Math.max(8, window.innerWidth - mw - 8));
        origin = '100% 0';
      }
    }
    left = clamp(left, 8, Math.max(8, window.innerWidth - mw - 8));
    const top = clamp(triggerTop - 6, 8, Math.max(8, window.innerHeight - mh - 8));
    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';
    menu.style.transformOrigin = origin;
    if (opts.focus) {
      requestAnimationFrame(() => {
        if (!menu.classList.contains('is-open')) return;
        const first = $('.ctx-item', menu);
        if (first) first.focus({ preventScroll: true });
      });
    }
  }
  function closeNewMenu() {
    const menu = $('#newMenu'), trigger = $('#newMenuTrigger');
    if (menu) {
      const active = document.activeElement;
      if (active instanceof HTMLElement && menu.contains(active)) active.blur();
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
    }
    if (trigger) {
      trigger.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
  }
  function initNewMenu() {
    const trigger = $('#newMenuTrigger'), menu = $('#newMenu'), ctx = $('#contextMenu');
    if (!trigger || !menu || !ctx) return;
    trigger.addEventListener('pointerenter', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      openNewMenu();
    });
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openNewMenu({ focus: e.detail === 0 });
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        openNewMenu({ focus: true });
      }
    });
    /* 鼠标移到父菜单里的其它条目（或「查看」）时，收起新建子菜单 */
    ctx.addEventListener('pointerover', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const item = t.closest('.ctx-item');
      if (item && item !== trigger) closeNewMenu();
    });
    menu.addEventListener('keydown', (e) => {
      const items = $$('.ctx-item', menu);
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        if (!items.length) return;
        const step = e.key === 'ArrowDown' ? 1 : -1;
        const next = idx < 0 ? (step > 0 ? 0 : items.length - 1) : (idx + step + items.length) % items.length;
        items[next].focus({ preventScroll: true });
      } else if (e.key === 'ArrowLeft' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeNewMenu();
        trigger.focus({ preventScroll: true });
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        e.stopPropagation();
        const target = items[e.key === 'Home' ? 0 : items.length - 1];
        if (target) target.focus({ preventScroll: true });
      }
    });
  }
  function openContextMenu(x, y) {
    closeFlyouts();
    closeFolderMenu();
    closeFileMenu();
    closeViewMenu();
    closeNewMenu();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    const menu = $('#contextMenu');
    if (!menu) return;
    syncViewMenu();
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    const mw = menu.offsetWidth || 236;
    const mh = menu.offsetHeight || 276;
    menu.style.left = clamp(x, 8, Math.max(8, window.innerWidth - mw - 8)) + 'px';
    /* Keep the menu in the desktop work area (above the floating taskbar), like the native shell */
    menu.style.top = clamp(y, 8, Math.max(8, usableH() - mh - 6)) + 'px';
  }
  function closeContextMenu() {
    const menu = $('#contextMenu');
    closeViewMenu();
    closeNewMenu();
    closeShortcutMenu();
    if (!menu) return;
    const active = document.activeElement;
    if (active instanceof HTMLElement && menu.contains(active)) active.blur();
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
  }

