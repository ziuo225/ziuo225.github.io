  /* =========================================================
     Desktop files: drag & drop, IndexedDB persistence, preview
     ========================================================= */
  const FILE_DB_NAME = 'zjs-win11-files';
  const FILE_STORE = 'files';
  const MAX_FILE_SIZE = 25 * 1024 * 1024;
  const MAX_FILES = 16;
  const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'avif', 'ico', 'heic', 'heif'];
  const VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov', 'm4v', 'ogv', 'avi', 'mkv'];
  const AUDIO_EXTENSIONS = ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'opus', 'oga'];
  const ARCHIVE_EXTENSIONS = ['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2', 'xz'];
  const CODE_EXTENSIONS = ['js', 'mjs', 'cjs', 'ts', 'jsx', 'tsx', 'css', 'scss', 'less', 'html', 'htm', 'xml', 'json', 'vue', 'svelte', 'py', 'java', 'c', 'h', 'cpp', 'hpp', 'cs', 'go', 'rs', 'php', 'rb', 'sh', 'bat', 'ps1', 'sql'];
  const TEXT_EXTENSIONS = ['txt', 'md', 'markdown', 'csv', 'tsv', 'log', 'yml', 'yaml', 'toml', 'ini', 'conf'];
  const MIME_BY_EXT = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', bmp: 'image/bmp', avif: 'image/avif', ico: 'image/x-icon',
    pdf: 'application/pdf', txt: 'text/plain', md: 'text/markdown', markdown: 'text/markdown', html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', xml: 'application/xml', csv: 'text/csv', tsv: 'text/tab-separated-values', yml: 'text/yaml', yaml: 'text/yaml',
    mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/mp4', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4', flac: 'audio/flac',
    zip: 'application/zip', rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed', tar: 'application/x-tar', gz: 'application/gzip'
  };

  function extOf(name) {
    const m = String(name || '').toLowerCase().match(/\.([a-z0-9]{1,10})$/);
    return m ? m[1] : '';
  }
  function inferMime(name) { return MIME_BY_EXT[extOf(name)] || ''; }
  function formatBytes(bytes) {
    const n = Math.max(0, Number(bytes) || 0);
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) {
      const kb = n / 1024;
      return (kb < 10 ? kb.toFixed(1) : Math.round(kb)) + ' KB';
    }
    const mb = n / (1024 * 1024);
    return (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' MB';
  }
  function fileKindInfo(file) {
    const name = String((file && file.name) || '');
    const type = String((file && file.type) || '').toLowerCase();
    const ext = extOf(name);
    if (type.indexOf('image/') === 0 || IMAGE_EXTENSIONS.indexOf(ext) >= 0) return { icon: 'file-image', label: '图片', preview: 'image' };
    if (type.indexOf('video/') === 0 || VIDEO_EXTENSIONS.indexOf(ext) >= 0) return { icon: 'file-video', label: '视频', preview: 'video' };
    if (type.indexOf('audio/') === 0 || AUDIO_EXTENSIONS.indexOf(ext) >= 0) return { icon: 'file-audio', label: '音频', preview: 'audio' };
    if (type === 'application/pdf' || ext === 'pdf') return { icon: 'file', label: 'PDF 文档', preview: 'pdf' };
    if (type.indexOf('zip') >= 0 || type.indexOf('compressed') >= 0 || type.indexOf('tar') >= 0 || ARCHIVE_EXTENSIONS.indexOf(ext) >= 0) return { icon: 'archive', label: '压缩包', preview: 'download' };
    if (CODE_EXTENSIONS.indexOf(ext) >= 0) return { icon: 'code', label: '代码 / 文本', preview: 'text' };
    if (TEXT_EXTENSIONS.indexOf(ext) >= 0 || type.indexOf('text/') === 0 || type === 'application/json' || type === 'application/xml') return { icon: 'file', label: '文本文档', preview: 'text' };
    return { icon: 'file', label: ext ? ext.toUpperCase() + ' 文件' : '文件', preview: 'download' };
  }
  function fileIconEl(id) {
    return $$('#desktopIcons .d-icon[data-file-id]').find((el) => el.dataset.fileId === id) || null;
  }
  function uniqueFileName(rawName, exceptId) {
    const clean = String(rawName == null ? '' : rawName).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120) || '未命名文件';
    const taken = new Set(state.files.filter((f) => f.id !== exceptId).map((f) => String(f.name).toLowerCase()));
    if (!taken.has(clean.toLowerCase())) return clean;
    const dot = clean.lastIndexOf('.');
    let stem = dot > 0 ? clean.slice(0, dot) : clean;
    const ext = dot > 0 ? clean.slice(dot) : '';
    if (!stem.trim()) stem = '未命名文件';
    let n = 2;
    while (taken.has((stem + ' (' + n + ')' + ext).toLowerCase())) n += 1;
    return stem + ' (' + n + ')' + ext;
  }
  function fileMetaFromRecord(rec) {
    return { id: rec.id, name: String(rec.name || '未命名文件'), type: String(rec.type || ''), size: Number(rec.size) || 0, createdAt: Number(rec.createdAt) || Date.now(), deletedAt: Number(rec.deletedAt) || null, folderId: typeof rec.folderId === 'string' && rec.folderId ? rec.folderId : null };
  }
  /* 文件名变更后就地同步桌面图标、打开中的文件窗口 / 记事本窗口、文件夹窗口与资源管理器（避免整排桌面图标重建导致位置跳动） */
  function updateFileUI(file) {
    if (!file) return;
    const info = fileKindInfo(file);
    const ext = extOf(file.name);
    const btn = fileIconEl(file.id);
    if (btn) {
      const label = $('.d-label', btn);
      if (label) label.textContent = file.name;
      const ico = $('.d-ico', btn);
      if (ico) {
        const useEl = $('use', ico);
        if (useEl) useEl.setAttribute('href', '#i-' + info.icon);
        let badge = $('.d-file-ext', ico);
        if (ext) {
          if (!badge) { badge = document.createElement('i'); badge.className = 'd-file-ext'; ico.appendChild(badge); }
          badge.textContent = ext.slice(0, 4).toUpperCase();
        } else if (badge) badge.remove();
      }
      btn.title = file.name + ' · ' + formatBytes(file.size);
      btn.setAttribute('aria-label', '打开文件 ' + file.name);
    }
    const win = $(`.window[data-win-id="file-${file.id}"]`);
    if (win) {
      const rec = state.windows.get(win.dataset.winId);
      if (rec) { rec.def.name = file.name; rec.def.icon = info.icon; rec.def.sub = '桌面文件 · ' + info.label; }
      const nameEl = $('.win-name', win);
      if (nameEl) nameEl.textContent = file.name;
      win.setAttribute('aria-label', file.name);
      const metaB = $('.fp-meta b', win);
      if (metaB) { metaB.textContent = file.name; metaB.title = file.name; }
      const metaSub = $('.fp-meta span', win);
      if (metaSub) metaSub.textContent = info.label;
    }
    const noteWin = $(`.window[data-win-id="note-${file.id}"]`);
    if (noteWin) {
      const rec = state.windows.get(noteWin.dataset.winId);
      if (rec) { rec.def.name = file.name; rec.def.sub = '文本文档 · 记事本'; }
      const nameEl = $('.win-name', noteWin);
      if (nameEl) nameEl.textContent = file.name;
      noteWin.setAttribute('aria-label', file.name);
    }
    try { refreshFolderWindows(); } catch (err) {}
    try { refreshExplorerWindows(); } catch (err) {}
    updateTaskbar();
  }
  /* 重命名文件：清洗非法字符 → 去重（同名自动加 (2)）→ 更新界面 → 写回 IndexedDB */
  async function renameFile(fid, rawName) {
    const file = state.files.find((f) => f.id === fid);
    if (!file) return null;
    const clean = String(rawName == null ? '' : rawName).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
    const base = clean || file.name;
    const finalName = uniqueFileName(base, fid);
    const adjusted = !!clean && finalName.toLowerCase() !== clean.toLowerCase();
    if (finalName !== file.name) {
      file.name = finalName;
      updateFileUI(file);
      try {
        const rec = await idbGet(fid);
        if (rec) { rec.name = finalName; await idbPut(rec); }
      } catch (err) {}
      showToast(`已重命名为「${finalName}」`, 2200, 'edit');
    }
    if (adjusted) showToast(`已存在同名文件 · 自动命名为「${finalName}」`, 2800, 'file');
    return { name: finalName, adjusted };
  }
  /* 桌面文件图标原地重命名（与文件夹重命名同一套交互：Enter 提交 / Esc 取消 / 失焦提交） */
  function startDesktopFileRename(fid) {
    const file = state.files.find((f) => f.id === fid);
    const btn = fileIconEl(fid);
    if (!file || !btn || btn.hidden) return;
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
    input.maxLength = 120;
    input.value = file.name;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', '文件名称');
    btn.classList.add('is-renaming');
    btn.appendChild(input);
    let done = false;
    const finish = (commit) => {
      if (done) return;
      done = true;
      const raw = input.value;
      input.remove();
      btn.classList.remove('is-renaming');
      if (commit) renameFile(fid, raw);
      const current = state.files.find((f) => f.id === fid);
      if (current) { label.textContent = current.name; btn.title = current.name + ' · ' + formatBytes(current.size); }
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

  /* IndexedDB keeps Blob data locally in the browser; metadata stays in state */
  let fileDbPromise = null;
  function openFileDB() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB unavailable'));
    if (!fileDbPromise) {
      fileDbPromise = new Promise((resolve, reject) => {
        let req;
        try { req = indexedDB.open(FILE_DB_NAME, 1); } catch (err) { reject(err); return; }
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(FILE_STORE)) db.createObjectStore(FILE_STORE, { keyPath: 'id' });
        };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => { try { db.close(); } catch (err) {} fileDbPromise = null; };
          resolve(db);
        };
        req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
        req.onblocked = () => reject(new Error('IndexedDB blocked'));
      }).catch((err) => { fileDbPromise = null; throw err; });
    }
    return fileDbPromise;
  }
  async function idbAll() {
    const db = await openFileDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readonly');
      const req = tx.objectStore(FILE_STORE).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error || tx.error || new Error('读取文件失败'));
    });
  }
  async function idbGet(id) {
    const db = await openFileDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readonly');
      const req = tx.objectStore(FILE_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || tx.error || new Error('读取文件失败'));
    });
  }
  async function idbPut(record) {
    const db = await openFileDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readwrite');
      tx.objectStore(FILE_STORE).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('保存文件失败'));
      tx.onabort = () => reject(tx.error || new Error('保存文件被中断'));
    });
  }
  async function idbDelete(id) {
    const db = await openFileDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readwrite');
      tx.objectStore(FILE_STORE).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('删除文件失败'));
      tx.onabort = () => reject(tx.error || new Error('删除文件被中断'));
    });
  }

  async function initDesktopFiles() {
    if (state.filesLoaded) return;
    try {
      const all = await idbAll();
      const active = [];
      const trash = [];
      all.forEach((rec) => {
        if (!rec || typeof rec.id !== 'string' || !rec.blob) return;
        if (rec.kind === 'lockbg' || rec.id.indexOf('lockbg-') === 0) return;
        const meta = fileMetaFromRecord(rec);
        if (meta.folderId && !getFolder(meta.folderId) && !state.trashFolders.some((f) => f.id === meta.folderId)) {
          meta.folderId = null;
          rec.folderId = null;
          try { idbPut(rec).catch(() => {}); } catch (err) {}
        }
        if (rec.deletedAt) trash.push(meta);
        else active.push(meta);
      });
      active.sort((a, b) => a.createdAt - b.createdAt);
      trash.sort((a, b) => b.deletedAt - a.deletedAt);
      state.files = active;
      state.trashFiles = trash;
    } catch (err) {
      state.files = [];
      state.trashFiles = [];
      state.fileStorageError = true;
    }
    state.filesLoaded = true;
    renderDesktopExtras();
    refreshRecycleWindows();
    syncCustomWallpaper();
  }

  function renderDesktopFiles() {
    const nav = $('#desktopIcons');
    if (!nav) return;
    $$('.d-icon[data-file-id]', nav).forEach((el) => el.remove());
    const frag = document.createDocumentFragment();
    state.files.forEach((file) => {
      if (file.folderId) return;
      const info = fileKindInfo(file);
      const ext = extOf(file.name);
      const btn = document.createElement('button');
      btn.className = 'd-icon d-file';
      btn.type = 'button';
      btn.dataset.fileId = file.id;
      btn.title = file.name + ' · ' + formatBytes(file.size);
      btn.setAttribute('aria-label', '打开文件 ' + file.name);
      btn.innerHTML = `<span class="d-ico">${icon(info.icon)}${ext ? `<i class="d-file-ext">${esc(ext.slice(0, 4).toUpperCase())}</i>` : ''}</span><span class="d-label">${esc(file.name)}</span>`;
      bindDesktopIcon(btn);
      frag.appendChild(btn);
    });
    nav.appendChild(frag);
  }
  function animateFileIcons(ids) {
    if (!prefs.motion || !ids || !ids.length) return;
    ids.forEach((id, i) => {
      const el = fileIconEl(id);
      if (el && el.animate) {
        try {
          const delay = Math.min(i, 6) * 45;
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay, easing: 'cubic-bezier(.2,.9,.28,1)', fill: 'backwards' });
          const ico = $('.d-ico', el);
          if (ico && ico.animate) ico.animate([{ transform: 'scale(.78)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 340, delay, easing: 'cubic-bezier(.2,.9,.28,1.08)', fill: 'backwards' });
        } catch (err) {}
      }
    });
  }

  async function saveIncomingFile(file) {
    const rawName = String(file.name || '未命名文件');
    const name = uniqueFileName(rawName, null);
    const type = file.type || inferMime(name) || 'application/octet-stream';
    const blob = file.slice(0, file.size, type);
    let id;
    do {
      id = 'fl-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0');
    } while (state.files.some((f) => f.id === id) || state.trashFiles.some((f) => f.id === id));
    const createdAt = Date.now();
    const rec = { id, name, type, size: blob.size, createdAt, deletedAt: null, folderId: null, blob };
    await idbPut(rec);
    state.files.push({ id, name, type, size: blob.size, createdAt, deletedAt: null, folderId: null });
    return rec;
  }

  let incomingFileQueue = Promise.resolve();
  function handleIncomingFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return incomingFileQueue;
    incomingFileQueue = incomingFileQueue.then(() => processIncomingFiles(files)).catch((err) => {
      console.error(err);
      showToast('文件保存失败，请重试', 2800, 'info');
    });
    return incomingFileQueue;
  }
  async function processIncomingFiles(files) {
    if (!files.length) return;
    if (!prefs.icons) { prefs.icons = true; applyPrefs(); }
    const added = [];
    const skipped = [];
    for (const f of files) {
      if (state.files.length >= MAX_FILES) { skipped.push('桌面最多保留 ' + MAX_FILES + ' 个文件'); break; }
      if (!f || typeof f.name !== 'string' || !f.name) continue;
      if (f.size > MAX_FILE_SIZE) { skipped.push('「' + f.name + '」超过 ' + formatBytes(MAX_FILE_SIZE)); continue; }
      try {
        const rec = await saveIncomingFile(f);
        added.push({ id: rec.id, name: rec.name });
      } catch (err) {
        console.error(err);
        skipped.push('「' + f.name + '」保存失败');
      }
    }
    if (added.length) {
      renderDesktopExtras();
      animateFileIcons(added.map((item) => item.id));
      showToast(added.length === 1 ? `已保存「${added[0].name}」到桌面` : `已保存 ${added.length} 个文件到桌面`, 2800, 'check');
      pushNotification({ title: '文件已保存到桌面', body: added.length === 1 ? `「${added[0].name}」已经保存在浏览器本地，刷新后仍然保留。` : `${added.length} 个文件已保存到浏览器本地，刷新后仍然保留。`, icon: 'file', tone: 'paper', app: 'desktop' });
    }
    if (skipped.length) {
      const msg = '未保存：' + skipped[0] + (skipped.length > 1 ? ' 等 ' + skipped.length + ' 项' : '');
      if (added.length) setTimeout(() => showToast(msg, 3400, 'info'), 2900);
      else showToast(msg, 3400, 'info');
    }
  }

  function fileBusySet() {
    if (!state.filePending) state.filePending = new Set();
    return state.filePending;
  }
  async function deleteFileToTrash(id, opts) {
    const silent = !!(opts && opts.silent);
    const file = state.files.find((f) => f.id === id);
    if (!file) return false;
    const pending = fileBusySet();
    if (pending.has(id)) return false;
    pending.add(id);
    try {
      let rec = null;
      try { rec = await idbGet(id); } catch (err) { rec = null; }
      if (!rec) {
        state.files = state.files.filter((f) => f.id !== id);
        forgetIconPos('file:' + id);
        renderDesktopExtras();
        if (!silent) showToast('文件存储记录已不存在', 2500, 'info');
        return false;
      }
      const deletedAt = Date.now();
      rec.deletedAt = deletedAt;
      try { await idbPut(rec); } catch (err) { if (!silent) showToast('无法移到回收站，请重试', 2600, 'info'); return false; }
      const wasBg = dropCustomBgForFile(id);
      const insideFolder = file.folderId || null;
      state.files = state.files.filter((f) => f.id !== id);
      forgetIconPos('file:' + id);
      state.trashFiles.push({ id: file.id, name: file.name, type: file.type, size: file.size, createdAt: file.createdAt, deletedAt, folderId: insideFolder });
      state.trashFiles.sort((a, b) => b.deletedAt - a.deletedAt);
      const winId = 'file-' + id;
      if (state.windows.has(winId)) closeWindow(winId);
      const noteId = 'note-' + id;
      if (state.windows.has(noteId)) closeWindow(noteId);
      renderDesktopExtras();
      if (insideFolder) refreshFolderWindows();
      if (state.recycleConfirm && state.recycleConfirm.key === 'file:' + id) state.recycleConfirm = null;
      refreshRecycleWindows();
      playRecycleDrop();
      if (!silent) showToast(wasBg ? `已移到回收站「${file.name}」· 壁纸已恢复为预设` : `已移到回收站「${file.name}」`, wasBg ? 3000 : 2500, 'trash');
      return true;
    } finally {
      pending.delete(id);
    }
  }
  async function trashSelectedDesktopIcons() {
    const selected = $$('#desktopIcons .d-icon.is-selected');
    if (!selected.length) return 0;
    const folderIds = [];
    const fileIds = [];
    const shortcutIds = [];
    const names = [];
    const shortcutNames = [];
    selected.forEach((el) => {
      if (el.dataset.folderId) {
        const folder = getFolder(el.dataset.folderId);
        if (folder) { folderIds.push(folder.id); names.push(folder.name); }
      } else if (el.dataset.fileId) {
        const file = state.files.find((f) => f.id === el.dataset.fileId);
        if (file) { fileIds.push(file.id); names.push(file.name); }
      } else if (el.dataset.shortcutId) {
        const sc = shortcutById(el.dataset.shortcutId);
        if (sc) { shortcutIds.push(sc.id); shortcutNames.push(sc.name); }
      }
    });
    if (!folderIds.length && !fileIds.length && !shortcutIds.length) return 0;
    let moved = 0;
    let shortcutRemoved = 0;
    shortcutIds.forEach((sid) => {
      const removed = deleteShortcutRecord(sid);
      if (removed) { shortcutRemoved += 1; shortcutNames[shortcutNames.indexOf(removed.name)] = removed.name; }
    });
    if (shortcutRemoved) {
      shortcutIds.forEach((sid) => { const el = shortcutIconEl(sid); if (el) el.remove(); });
      saveDesktopShortcuts();
    }
    folderIds.forEach((fid) => { if (trashFolder(fid)) moved += 1; });
    if (folderIds.length) refreshRecycleWindows();
    for (const fid of fileIds) {
      /* Sequential keeps IndexedDB writes and desktop re-renders predictable */
      const ok = await deleteFileToTrash(fid, { silent: true });
      if (ok) moved += 1;
    }
    if (moved) {
      clearDesktopSelection();
      showToast(moved === 1 && names[0] ? `已移到回收站「${names[0]}」` : `已移到回收站 ${moved} 个项目`, 2600, 'trash');
      pushNotification({ title: '已移到回收站', body: moved === 1 && names[0] ? `「${names[0]}」还在回收站里，可以随时还原或彻底删除。` : `${moved} 个项目已移到回收站，可以随时还原或彻底删除。`, icon: 'trash', tone: 'ink', app: 'recycle' });
      if (shortcutRemoved) {
        renderDesktopExtras();
        showToast(`已删除 ${shortcutRemoved} 个快捷方式`, 2400, 'trash');
      }
    } else if (shortcutRemoved) {
      clearDesktopSelection();
      renderDesktopExtras();
      showToast(shortcutRemoved === 1 && shortcutNames[0] ? `已删除快捷方式「${shortcutNames[0]}」` : `已删除 ${shortcutRemoved} 个快捷方式`, 2500, 'trash');
    }
    return moved + shortcutRemoved;
  }
  async function restoreFileFromTrash(id) {
    const item = state.trashFiles.find((f) => f.id === id);
    if (!item) return false;
    if (state.files.length >= MAX_FILES) {
      showToast(`桌面最多保留 ${MAX_FILES} 个文件，先清理一些再还原`, 3000, 'info');
      return false;
    }
    const pending = fileBusySet();
    if (pending.has(id)) return false;
    pending.add(id);
    try {
      let rec = null;
      try { rec = await idbGet(id); } catch (err) { rec = null; }
      if (!rec || !rec.blob) { showToast('文件数据已丢失，无法还原', 2800, 'info'); return false; }
      const name = uniqueFileName(rec.name || item.name, null);
      const parentFolder = typeof rec.folderId === 'string' && rec.folderId ? getFolder(rec.folderId) : null;
      if (!prefs.icons) { prefs.icons = true; applyPrefs(); }
      rec.name = name;
      rec.deletedAt = null;
      if (parentFolder) rec.folderId = parentFolder.id;
      else delete rec.folderId;
      try { await idbPut(rec); } catch (err) { showToast('还原失败，请重试', 2600, 'info'); return false; }
      state.trashFiles = state.trashFiles.filter((f) => f.id !== id);
      state.files.push({ id: item.id, name, type: String(rec.type || item.type || ''), size: Number(rec.size) || Number(item.size) || 0, createdAt: Number(rec.createdAt) || Number(item.createdAt) || Date.now(), deletedAt: null, folderId: parentFolder ? parentFolder.id : null });
      state.files.sort((a, b) => a.createdAt - b.createdAt);
      state.recycleConfirm = null;
      renderDesktopExtras();
      if (parentFolder) refreshFolderWindows();
      animateFileIcons([id]);
      refreshRecycleWindows();
      showToast(parentFolder ? `已还原「${name}」到「${parentFolder.name}」` : `已还原「${name}」到桌面`, 2500, 'undo');
      return true;
    } finally {
      pending.delete(id);
    }
  }
  async function purgeFile(id) {
    const item = state.trashFiles.find((f) => f.id === id);
    if (!item) return false;
    const pending = fileBusySet();
    if (pending.has(id)) return false;
    pending.add(id);
    try {
      try { await idbDelete(id); } catch (err) { showToast('彻底删除失败，请重试', 2600, 'info'); return false; }
      state.trashFiles = state.trashFiles.filter((f) => f.id !== id);
      state.recycleConfirm = null;
      refreshRecycleWindows();
      showToast(`已彻底删除「${item.name}」`, 2400, 'trash');
      return true;
    } finally {
      pending.delete(id);
    }
  }
  async function emptyRecycleBin() {
    if (state.emptyingRecycle) return;
    const items = getTrashItems();
    if (!items.length) { state.recycleConfirm = null; refreshRecycleWindows(); return; }
    state.emptyingRecycle = true;
    let failed = 0;
    try {
      const trashedFolderIds = new Set(state.trashFolders.map((f) => f.id));
      const records = state.trashFiles.slice().concat(state.files.filter((f) => f.folderId && trashedFolderIds.has(f.folderId)));
      for (const f of records) {
        try {
          await idbDelete(f.id);
          state.trashFiles = state.trashFiles.filter((x) => x.id !== f.id);
          state.files = state.files.filter((x) => x.id !== f.id);
        } catch (err) {
          failed += 1;
        }
      }
      state.trashFolders = [];
      saveTrashFolders();
      state.recycleConfirm = null;
      renderDesktopExtras();
      refreshRecycleWindows();
      const removed = Math.max(0, items.length - failed);
      if (failed) showToast(`已删除 ${removed} 个项目，${failed} 个文件未能删除`, 3200, 'info');
      else showToast(`已彻底删除 ${items.length} 个项目`, 2500, 'trash');
    } finally {
      state.emptyingRecycle = false;
    }
  }
  function restoreFolderFromTrash(id) {
    const idx = state.trashFolders.findIndex((f) => f.id === id);
    if (idx < 0) return false;
    if (state.folders.length >= MAX_FOLDERS) {
      showToast(`桌面文件夹最多保留 ${MAX_FOLDERS} 个，先清理一些再还原`, 3000, 'info');
      return false;
    }
    const rootItem = state.trashFolders[idx];
    /* 父文件夹还在桌面上就还原回父文件夹里，否则放回桌面 */
    const rootParent = rootItem.parentId && rootItem.parentId !== rootItem.id ? getFolder(rootItem.parentId) : null;
    /* 级联还原：回收站里属于它的子孙文件夹一起还原（先深后浅），保持原来的嵌套关系 */
    const chain = [];
    const collectChain = (f) => {
      state.trashFolders.forEach((c) => { if (c && c.parentId === f.id && c.id !== f.id) collectChain(c); });
      chain.push(f);
    };
    collectChain(rootItem);
    const chainIds = new Set(chain.map((f) => f.id));
    /* 只有在原 id 与桌面现存文件夹冲突时才换新 id，并记录旧→新映射供子项重定向 */
    const idMap = new Map();
    chain.forEach((f) => {
      let fid = f.id;
      while (getFolder(fid) || state.windows.has('folder-' + fid)) {
        fid = 'fd-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0');
      }
      idMap.set(f.id, fid);
    });
    state.trashFolders = state.trashFolders.filter((f) => !chainIds.has(f.id));
    if (!prefs.icons) { prefs.icons = true; applyPrefs(); }
    const created = [];
    let skipped = 0;
    chain.forEach((raw) => {
      if (state.folders.length >= MAX_FOLDERS) { skipped += 1; return; }
      let parentId = null;
      if (raw.parentId) {
        if (idMap.has(raw.parentId)) parentId = idMap.get(raw.parentId);
        else if (getFolder(raw.parentId)) parentId = raw.parentId;
      }
      const folder = { id: idMap.get(raw.id), name: uniqueFolderName(raw.name, null), createdAt: raw.createdAt || Date.now(), parentId, items: sanitizeFolderItems(raw.items) };
      state.folders.push(folder);
      created.push(folder);
    });
    const createdIds = new Set(created.map((f) => f.id));
    /* 重定向：旧 id → 新 id 的映射（文件 folderId 与仍留在回收站里的子文件夹 parentId） */
    const editedId = [...idMap.entries()].some(([o, n]) => o !== n);
    if (editedId) {
      const remap = (oldId) => (idMap.has(oldId) && createdIds.has(idMap.get(oldId)) ? idMap.get(oldId) : null);
      state.files.forEach((f) => {
        const next = f.folderId ? remap(f.folderId) : null;
        if (next && next !== f.folderId) { f.folderId = next; persistFileFolder(f.id, next); }
      });
      state.trashFiles.forEach((f) => {
        const next = f.folderId ? remap(f.folderId) : null;
        if (next && next !== f.folderId) f.folderId = next;
      });
      state.trashFolders.forEach((f) => {
        const next = f.parentId ? remap(f.parentId) : null;
        if (next && next !== f.parentId) f.parentId = next;
      });
    }
    saveFolders();
    saveTrashFolders();
    state.recycleConfirm = null;
    const rootFolder = created.find((f) => f.id === idMap.get(rootItem.id)) || created[created.length - 1] || null;
    renderDesktopExtras(rootFolder && !rootFolder.parentId ? { animateId: rootFolder.id } : undefined);
    refreshFolderWindows();
    refreshRecycleWindows();
    if (rootFolder) {
      const extra = created.length > 1 ? ` 及 ${created.length - 1} 个子文件夹` : '';
      const where = rootFolder.parentId && getFolder(rootFolder.parentId) ? `到「${getFolder(rootFolder.parentId).name}」` : '到桌面';
      showToast(`已还原文件夹「${rootFolder.name}」${extra}${where}`, 2700, 'undo');
    }
    if (skipped) showToast(`文件夹数量已达上限，${skipped} 个空位不足的子文件夹仍留在回收站`, 3000, 'info');
    return true;
  }
  async function purgeFolder(id) {
    const idx = state.trashFolders.findIndex((f) => f.id === id);
    if (idx < 0) return false;
    const item = state.trashFolders[idx];
    /* 连同仍在回收站 / 桌面上的子孙文件夹一起彻底删除 */
    const ids = new Set([id]);
    let grew = true, guard = 0;
    while (grew && guard < 64) {
      grew = false; guard += 1;
      state.trashFolders.concat(state.folders).forEach((f) => {
        if (f && f.parentId && ids.has(f.parentId) && !ids.has(f.id)) { ids.add(f.id); grew = true; }
      });
    }
    const insideFiles = state.files.filter((f) => ids.has(f.folderId)).concat(state.trashFiles.filter((f) => ids.has(f.folderId)));
    let failed = 0;
    for (const f of insideFiles) {
      try { await idbDelete(f.id); } catch (err) { failed += 1; }
      state.files = state.files.filter((x) => x.id !== f.id);
      state.trashFiles = state.trashFiles.filter((x) => x.id !== f.id);
      const wid = 'file-' + f.id;
      if (state.windows.has(wid)) closeWindow(wid);
      const nid = 'note-' + f.id;
      if (state.windows.has(nid)) closeWindow(nid);
    }
    const releasedApps = state.trashFolders.concat(state.folders).filter((f) => ids.has(f.id)).reduce((n, f) => n + ((f.items || []).filter((it) => it && it.kind === 'app' && APPS[it.id]).length), 0);
    ids.forEach((fid) => {
      forgetIconPos('folder:' + fid);
      const wid = 'folder-' + fid;
      if (state.windows.has(wid)) closeWindow(wid);
    });
    state.trashFolders = state.trashFolders.filter((f) => !ids.has(f.id));
    state.folders = state.folders.filter((f) => !ids.has(f.id));
    saveFolders();
    saveTrashFolders();
    state.recycleConfirm = null;
    renderDesktopExtras();
    refreshFolderWindows();
    refreshRecycleWindows();
    const extra = ids.size > 1 ? ` 及 ${ids.size - 1} 个子文件夹` : '';
    if (failed) showToast(`已删除「${item.name}」${extra}，${failed} 个文件未能彻底删除`, 3000, 'info');
    else if (releasedApps) showToast(`已彻底删除「${item.name}」${extra} · ${releasedApps} 个应用快捷方式已回到桌面`, 3200, 'trash');
    else showToast(`已彻底删除「${item.name}」${extra}`, 2300, 'trash');
    return true;
  }

  function fileDef(file) {
    const info = fileKindInfo(file);
    return {
      appId: 'file', name: file.name, sub: '桌面文件 · ' + info.label, icon: info.icon, tone: 'light', tileTone: 'light',
      size: [760, 570], min: [420, 340], group: 'works',
      render: () => renderFilePreview(file.id),
      mount: (el, win) => mountFilePreview(el, win, file.id)
    };
  }
  function renderFilePreview(fid) {
    const file = state.files.find((f) => f.id === fid);
    if (!file) return `<div class="fp-main"><div class="fp-generic"><span class="fp-generic-orb">${icon('info')}</span><b>文件已不在桌面上</b><p>它可能已被移到回收站。</p></div></div>`;
    const info = fileKindInfo(file);
    const wpActive = !!(prefs.customBgOn && prefs.customBgId === file.id);
    return `
      <div class="file-preview" data-file-preview="${esc(file.id)}">
        <div class="fp-main" data-fp-main>
          <div class="fp-loading"><span class="fp-spinner" aria-hidden="true"></span><small>正在读取「${esc(file.name)}」…</small></div>
        </div>
        <div class="fp-bar">
          <div class="fp-meta">${icon(info.icon)}<b title="${esc(file.name)}">${esc(file.name)}</b><i></i><span>${esc(info.label)}</span><i></i><span>${formatBytes(file.size)}</span></div>
          <div class="fp-tools">
            ${info.preview === 'image' ? `<button class="fp-tool${wpActive ? ' is-active' : ''}" type="button" data-file-win-act="wallpaper" title="${wpActive ? '取消自定义桌面背景' : '设为桌面背景'}">${icon('palette')}<span>${wpActive ? '取消背景' : '设为背景'}</span></button>` : ''}
            <button class="fp-tool" type="button" data-file-win-act="download" title="下载文件">${icon('download')}<span>下载</span></button>
            <button class="fp-tool is-danger" type="button" data-file-win-act="delete" title="移到回收站">${icon('trash')}<span>移到回收站</span></button>
          </div>
        </div>
      </div>`;
  }
  async function mountFilePreview(body, win, fid) {
    const main = $('[data-fp-main]', body);
    if (!main) return;
    const file = state.files.find((f) => f.id === fid);
    if (!file) return;
    const info = fileKindInfo(file);
    const generic = (title, desc) => `<div class="fp-generic"><span class="fp-generic-orb">${icon(info.icon)}</span><b>${esc(title)}</b><p>${esc(desc)}</p></div>`;
    let rec = null;
    try { rec = await idbGet(fid); } catch (err) { rec = null; }
    if (!main.isConnected || win.classList.contains('is-closing') || !state.files.some((f) => f.id === fid)) return;
    if (!rec || !rec.blob) { main.innerHTML = generic('无法读取这个文件', '本地存储记录可能已被浏览器清理，请重新把文件拖到桌面。'); return; }
    let url = '';
    try { url = URL.createObjectURL(rec.blob); } catch (err) { url = ''; }
    if (!url) { main.innerHTML = generic('无法预览这个文件', '当前浏览器未能创建预览，请尝试下载后查看。'); return; }
    win._cleanup = () => { try { URL.revokeObjectURL(url); } catch (err) {} };
    if (info.preview === 'image') {
      main.className = 'fp-main is-image';
      main.innerHTML = '';
      const img = document.createElement('img');
      img.className = 'fp-img';
      img.alt = file.name;
      img.draggable = false;
      img.src = url;
      img.addEventListener('error', () => {
        if (!main.isConnected) return;
        main.className = 'fp-main';
        main.innerHTML = generic('图片无法显示', '文件可能已损坏，或当前浏览器不支持这种图片格式。');
      });
      main.appendChild(img);
      return;
    }
    if (info.preview === 'video') {
      main.className = 'fp-main is-video';
      main.innerHTML = '';
      const video = document.createElement('video');
      video.className = 'fp-video';
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.src = url;
      main.appendChild(video);
      return;
    }
    if (info.preview === 'audio') {
      main.className = 'fp-main is-audio';
      main.innerHTML = `<div class="fp-audio"><span class="fp-audio-orb">${icon('file-audio')}</span><b>${esc(file.name)}</b><small>${esc(info.label)} · ${formatBytes(file.size)}</small></div>`;
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'metadata';
      audio.src = url;
      main.appendChild(audio);
      return;
    }
    if (info.preview === 'pdf') {
      main.className = 'fp-main is-pdf';
      main.innerHTML = '';
      const frame = document.createElement('iframe');
      frame.className = 'fp-pdf';
      frame.src = url;
      frame.title = file.name;
      main.appendChild(frame);
      return;
    }
    if (info.preview === 'text') {
      if (rec.blob.size > 1.5 * 1024 * 1024) { main.innerHTML = generic('文本较大，暂不预览', '这个文本文件超过 1.5 MB，可以点击下方「下载」在本地打开。'); return; }
      try {
        const text = await rec.blob.text();
        if (!main.isConnected || win.classList.contains('is-closing') || !state.files.some((f) => f.id === fid)) return;
        main.className = 'fp-main is-text';
        main.innerHTML = '';
        const wrap = document.createElement('div');
        wrap.className = 'fp-code-wrap';
        const pre = document.createElement('pre');
        pre.className = 'fp-code';
        pre.textContent = text.length ? text : '（空文件）';
        wrap.appendChild(pre);
        main.appendChild(wrap);
      } catch (err) {
        main.innerHTML = generic('无法读取文本内容', '文件可能已损坏，请下载后查看。');
      }
      return;
    }
    main.innerHTML = generic(file.name, '这种文件暂不支持在线预览，可以点击下方「下载」在本地打开。');
  }
  function openFileWindow(fid) {
    const file = state.files.find((f) => f.id === fid);
    if (!file) return;
    /* 文本类文件（.txt / .md / .json / 代码等）统一用可编辑的记事本窗口打开，直接改完保存回原文件 */
    if (fileKindInfo(file).preview === 'text') { openNoteWindow(fid); return; }
    if (state.taskView) closeTaskView();
    const id = 'file-' + fid;
    const existing = state.windows.get(id);
    if (existing) {
      if (existing.el && existing.el.classList.contains('is-closing')) {
        cleanupWindowResources(existing.el);
        clearTimeout(existing.el._closeTimer);
        existing.el.remove();
        if (state.windows.get(id) === existing) state.windows.delete(id);
      } else { focusWindow(id); return; }
    }
    createWindow({ id, appId: 'file', group: 'works', def: fileDef(file), projectId: null });
    updateTaskbar();
  }

  /* ---------- 文本文档 · 记事本编辑器（桌面 .txt 文件的可编辑窗口） ---------- */
  function noteDef(file) {
    return {
      appId: 'note', name: file.name, sub: '文本文档 · 记事本', icon: 'notepad', tone: 'light', tileTone: 'light',
      size: [720, 540], min: [380, 320], group: 'notepad',
      render: () => renderNoteEditor(file.id),
      mount: (el, win) => mountNoteEditor(el, win, file.id)
    };
  }
  function renderNoteEditor(fid) {
    const file = state.files.find((f) => f.id === fid);
    if (!file) return `<div class="fp-main"><div class="fp-generic"><span class="fp-generic-orb">${icon('info')}</span><b>文件已不在桌面上</b><p>它可能已被移到回收站。</p></div></div>`;
    return `
      <div class="note-app" data-note-app data-note-id="${esc(fid)}">
        <textarea class="note-area" data-note-area spellcheck="false" autocomplete="off" placeholder="从这里开始写…（内容会自动保存到这个文件）" aria-label="文档内容"></textarea>
        <footer class="note-foot">
          <span class="note-stats" data-note-stats>0 字符 · 1 行</span>
          <span class="note-state" data-note-state>读取中…</span>
          <span class="note-tip">Ctrl + S 保存 · Tab 缩进 · UTF-8</span>
          <button class="note-save" type="button" data-note-act="save" title="保存到文件 (Ctrl + S)">${icon('check')}<span>保存</span></button>
        </footer>
      </div>`;
  }
  async function mountNoteEditor(body, win, fid) {
    const area = $('[data-note-area]', body);
    const statsEl = $('[data-note-stats]', body);
    const stateEl = $('[data-note-state]', body);
    const saveBtn = $('[data-note-act="save"]', body);
    if (!area) return;
    let rec = null;
    try { rec = await idbGet(fid); } catch (err) { rec = null; }
    if (!area.isConnected || win.classList.contains('is-closing') || !state.files.some((f) => f.id === fid)) return;
    if (!rec || !rec.blob) {
      area.disabled = true;
      area.placeholder = '无法读取这个文件：本地存储记录可能已被浏览器清理。';
      if (stateEl) stateEl.textContent = '不可用';
      return;
    }
    const MAX_EDIT_BYTES = 4 * 1024 * 1024;
    let loaded = '';
    let tooLarge = rec.blob.size > MAX_EDIT_BYTES;
    try { loaded = await (tooLarge ? rec.blob.slice(0, MAX_EDIT_BYTES) : rec.blob).text(); } catch (err) { loaded = ''; }
    if (!area.isConnected) return;
    area.value = loaded;
    if (tooLarge) { area.readOnly = true; if (stateEl) stateEl.textContent = '文件过大，仅预览'; }
    let dirty = false;
    let saveTimer = null;
    let saving = false;
    const updateStats = () => {
      const val = area.value;
      const lines = val.length ? val.split('\n').length : 1;
      if (statsEl) statsEl.textContent = `${val.length} 字符 · ${lines} 行`;
    };
    const setState = (text, mode) => {
      if (!stateEl) return;
      stateEl.textContent = text;
      stateEl.classList.toggle('is-dirty', mode === 'dirty');
      stateEl.classList.toggle('is-saved', mode === 'saved');
      if (mode === 'saved') dawnAnimate(stateEl, [{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    };
    const stamp = () => { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
    const persist = async (opts) => {
      if (area.readOnly || saving) return false;
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      const meta = state.files.find((f) => f.id === fid);
      if (!meta) return false;
      const text = area.value;
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      if (!dirty && rec.blob && rec.blob.size === blob.size && !(opts && opts.force)) return true;
      saving = true;
      try {
        const nextRec = Object.assign({}, rec, { name: meta.name, type: 'text/plain', size: blob.size, blob, deletedAt: null });
        if (meta.folderId) nextRec.folderId = meta.folderId; else delete nextRec.folderId;
        await idbPut(nextRec);
        rec = nextRec;
        dirty = false;
        const sizeChanged = meta.size !== blob.size;
        meta.size = blob.size;
        meta.type = 'text/plain';
        if (sizeChanged) { try { updateFileUI(meta); } catch (err) {} }
        setState('已保存 ' + stamp(), 'saved');
        if (opts && opts.toast) showToast(`已保存「${meta.name}」`, 2000, 'check');
        return true;
      } catch (err) {
        setState('保存失败，请重试', 'dirty');
        if (opts && opts.toast) showToast('保存失败，请重试', 2600, 'info');
        return false;
      } finally {
        saving = false;
      }
    };
    area.addEventListener('input', () => {
      dirty = true;
      updateStats();
      setState('未保存…', 'dirty');
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { saveTimer = null; persist(); }, 700);
    });
    area.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); persist({ force: true, toast: true }); return; }
      if (e.key === 'Tab' && !e.shiftKey && !area.readOnly) {
        e.preventDefault();
        const s = area.selectionStart, en = area.selectionEnd;
        try { area.setRangeText('  ', s, en, 'end'); } catch (err) { area.value = area.value.slice(0, s) + '  ' + area.value.slice(en); area.selectionStart = area.selectionEnd = s + 2; }
        area.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    if (saveBtn) saveBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); persist({ force: true, toast: true }); });
    const flush = () => {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      if (dirty && !area.readOnly) persist({ force: true });
    };
    win._noteFlush = flush;
    win._cleanup = () => { flush(); };
    updateStats();
    setState(tooLarge ? '文件过大，仅预览' : '已打开', 'saved');
    requestAnimationFrame(() => { if (area.isConnected && !tooLarge) area.focus({ preventScroll: true }); });
  }
  function openNoteWindow(fid) {
    const file = state.files.find((f) => f.id === fid);
    if (!file) return;
    if (state.taskView) closeTaskView();
    const id = 'note-' + fid;
    const existing = state.windows.get(id);
    if (existing) {
      if (existing.el && existing.el.classList.contains('is-closing')) {
        cleanupWindowResources(existing.el);
        clearTimeout(existing.el._closeTimer);
        existing.el.remove();
        if (state.windows.get(id) === existing) state.windows.delete(id);
      } else { focusWindow(id); return; }
    }
    createWindow({ id, appId: 'note', group: 'notepad', def: noteDef(file), projectId: null });
    updateTaskbar();
  }
  /* 新建空白文本文档（.txt）：在桌面 / 指定文件夹里生成一个空文件，并立即用记事本窗口打开编辑，自动保存回文件 */
  async function createBlankDocument(opts) {
    opts = opts || {};
    closeFlyouts();
    closeContextMenu();
    closeFolderMenu();
    if (state.files.length >= MAX_FILES) {
      showToast(`最多保留 ${MAX_FILES} 个文件，先清理一些再新建`, 2800, 'file');
      return null;
    }
    let folderId = null;
    if (opts.folderId) {
      const folder = getFolder(opts.folderId);
      if (folder) folderId = folder.id;
    }
    if (!prefs.icons) { prefs.icons = true; applyPrefs(); }
    const name = uniqueFileName('新建文本文档.txt', null);
    let id;
    do {
      id = 'fl-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0');
    } while (state.files.some((f) => f.id === id) || state.trashFiles.some((f) => f.id === id));
    const createdAt = Date.now();
    const blob = new Blob([''], { type: 'text/plain;charset=utf-8' });
    const rec = { id, name, type: 'text/plain', size: 0, createdAt, deletedAt: null, folderId, blob };
    try {
      await idbPut(rec);
    } catch (err) {
      showToast(state.fileStorageError ? '当前浏览器无法保存文件，请换用 Chrome / Edge 打开' : '新建文档失败，请重试', 2800, 'info');
      return null;
    }
    const meta = { id, name, type: 'text/plain', size: 0, createdAt, deletedAt: null, folderId };
    state.files.push(meta);
    state.files.sort((a, b) => a.createdAt - b.createdAt);
    renderDesktopExtras();
    const folder = folderId ? getFolder(folderId) : null;
    if (folder) refreshFolderWindows();
    else animateFileIcons([id]);
    openNoteWindow(id);
    pushNotification({ title: '已新建空白文档', body: `「${name}」${folder ? '已保存到「' + folder.name + '」' : '已保存到桌面'}，输入的内容会自动写入这个 .txt 文件，文件名可在桌面按 F2 修改。`, icon: 'notepad', tone: 'paper', app: 'notepad' });
    return meta;
  }
  async function downloadDesktopFile(fid) {
    const file = state.files.find((f) => f.id === fid) || state.trashFiles.find((f) => f.id === fid);
    if (!file) return;
    let rec = null;
    try { rec = await idbGet(fid); } catch (err) { rec = null; }
    if (!rec || !rec.blob) { showToast('无法下载：文件数据已丢失', 2600, 'info'); return; }
    const url = URL.createObjectURL(rec.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = rec.name || file.name;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (err) {} }, 1600);
    showToast(`已开始下载「${file.name}」`, 2300, 'download');
  }
  function handleFileWindowAction(kind, fid) {
    if (!fid) return;
    if (kind === 'download') downloadDesktopFile(fid);
    else if (kind === 'delete') deleteFileToTrash(fid);
    else if (kind === 'wallpaper') setFileAsWallpaper(fid);
  }
  function openFileMenu(fid, x, y) {
    const file = state.files.find((f) => f.id === fid);
    if (!file) return;
    closeFlyouts();
    hideSnapFlyout();
    hideTaskbarPreview(true);
    closeContextMenu();
    closeFolderMenu();
    const menu = $('#fileMenu');
    if (!menu) return;
    const wpBtn = menu.querySelector('[data-file-act="set-wallpaper"]');
    if (wpBtn) {
      const can = fileKindInfo(file).preview === 'image';
      wpBtn.style.display = can ? '' : 'none';
      if (can) {
        const active = !!(prefs.customBgOn && prefs.customBgId === fid);
        const label = wpBtn.querySelector('.ctx-text');
        if (label) label.textContent = active ? '取消桌面背景' : '设为桌面背景';
      }
    }
    menu.dataset.fileId = fid;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    const mw = menu.offsetWidth || 196;
    const mh = menu.offsetHeight || 140;
    const iconEl = fileIconEl(fid);
    const ir = iconEl ? iconEl.getBoundingClientRect() : null;
    const px = Number.isFinite(Number(x)) ? Number(x) : (ir ? ir.left + 24 : 16);
    const py = Number.isFinite(Number(y)) ? Number(y) : (ir ? ir.bottom - 10 : 16);
    menu.style.left = clamp(px, 8, Math.max(8, window.innerWidth - mw - 8)) + 'px';
    menu.style.top = clamp(py, 8, Math.max(8, window.innerHeight - mh - 8)) + 'px';
  }
  function closeFileMenu() {
    const menu = $('#fileMenu');
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    delete menu.dataset.fileId;
  }
  function handleFileAction(kind, fid) {
    closeFileMenu();
    const file = state.files.find((f) => f.id === fid);
    if (!file) return;
    if (kind === 'open') openFileWindow(fid);
    else if (kind === 'rename') {
      const iconEl = fileIconEl(fid);
      if (iconEl && !iconEl.hidden) startDesktopFileRename(fid);
    }
    else if (kind === 'download') downloadDesktopFile(fid);
    else if (kind === 'set-wallpaper') setFileAsWallpaper(fid);
    else if (kind === 'delete') {
      const icon = fileIconEl(fid);
      const selected = $$('#desktopIcons .d-icon.is-selected');
      if (icon && icon.classList.contains('is-selected') && selected.length > 1) {
        trashSelectedDesktopIcons();
        return;
      }
      deleteFileToTrash(fid);
    }
  }
  function collectDroppedFiles(dt) {
    const files = [];
    let dirCount = 0;
    if (dt && dt.items && dt.items.length) {
      Array.from(dt.items).forEach((item) => {
        if (!item || item.kind !== 'file') return;
        try {
          const entry = typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null;
          if (entry && entry.isDirectory) { dirCount += 1; return; }
        } catch (err) {}
        const f = typeof item.getAsFile === 'function' ? item.getAsFile() : null;
        if (f) files.push(f);
      });
    } else if (dt && dt.files) {
      files.push(...Array.from(dt.files));
    }
    return { files, dirCount };
  }
  function initFileDrop() {
    const overlay = $('#desktopDrop');
    let dragDepth = 0;
    const locked = () => {
      const lock = $('#lockScreen');
      return !!state.overlayMode || !!(lock && (lock.classList.contains('is-open') || lock.classList.contains('is-leaving')));
    };
    const hasFiles = (e) => {
      const dt = e.dataTransfer;
      if (!dt || !dt.types) return false;
      for (let i = 0; i < dt.types.length; i += 1) { if (dt.types[i] === 'Files') return true; }
      return false;
    };
    const show = (on) => {
      if (overlay) {
        overlay.classList.toggle('is-visible', !!on);
        overlay.setAttribute('aria-hidden', on ? 'false' : 'true');
      }
      document.documentElement.classList.toggle('file-dragging', !!on);
    };
    const reset = () => { dragDepth = 0; show(false); };
    document.addEventListener('dragenter', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth += 1;
      if (locked()) return;
      show(true);
    });
    document.addEventListener('dragover', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      try { e.dataTransfer.dropEffect = 'copy'; } catch (err) {}
      if (locked()) return;
      if (!dragDepth) dragDepth = 1;
      if (!overlay || !overlay.classList.contains('is-visible')) show(true);
    });
    document.addEventListener('dragleave', (e) => {
      if (!dragDepth) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (!e.relatedTarget || dragDepth === 0) reset();
    });
    document.addEventListener('drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      reset();
      if (locked()) return;
      const picked = collectDroppedFiles(e.dataTransfer);
      if (picked.dirCount) showToast('暂不支持直接拖入文件夹，请拖入文件', 2800, 'info');
      if (picked.files.length) handleIncomingFiles(picked.files);
    });
    window.addEventListener('dragend', reset);
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  }

  /* ---------- Widgets 2.0: local todos, live quote, focus link, live weather ---------- */
  const WIDGET_KEY = 'zjs-win11-widgets';
  const WIDGET_DEFAULT_TODOS = [
    { id: 'todo-default-1', text: '整理作品集首页', done: true },
    { id: 'todo-default-2', text: '写完 Lumen 周报', done: false },
    { id: 'todo-default-3', text: '散步 20 分钟', done: false }
  ];
  const WIDGET_QUOTES = [
    '先把第一步做出来，剩下的会在路上慢慢清楚。',
    '留白不是空，是给重要的事腾出位置。',
    '把注意力放回手上这一件小事。',
    '慢一点没关系，只要方向是清楚的。',
    '复杂的事情，拆开之后就没有那么吓人。',
    '今天不需要完美，只需要真实地推进一点。',
    '好设计常常发生在删掉多余之后。',
    '给每一次专注留一盏安静的灯。',
    '别急着证明自己，先把东西做好。',
    '休息也是节奏的一部分。'
  ];
  function loadWidgetState() {
    const base = { todos: WIDGET_DEFAULT_TODOS.map((t) => Object.assign({}, t)), quote: 0, unified: false };
    try {
      const raw = localStorage.getItem(WIDGET_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return base;
      if (Array.isArray(saved.todos)) {
        const seen = new Set();
        base.todos = saved.todos.filter((t) => t && typeof t === 'object' && typeof t.text === 'string' && t.text.trim()).map((t, i) => {
          let id = typeof t.id === 'string' && t.id ? t.id.slice(0, 40) : 't-' + i + '-' + Date.now().toString(36);
          while (seen.has(id)) id += '-' + i;
          seen.add(id);
          return { id, text: t.text.trim().slice(0, 48), done: !!t.done };
        }).slice(0, 8);
      }
      if (Number.isInteger(saved.quote)) base.quote = ((saved.quote % WIDGET_QUOTES.length) + WIDGET_QUOTES.length) % WIDGET_QUOTES.length;
      base.unified = !!saved.unified;
    } catch (err) { /* keep defaults */ }
    return base;
  }
  let widgetState = loadWidgetState();
  let widgetQuoteTimer = null;
  if (!widgetState.unified) unifyWidgetTodosWithFlow();
  function saveWidgetState() {
    try { localStorage.setItem(WIDGET_KEY, JSON.stringify({ todos: widgetState.todos || [], quote: widgetState.quote, unified: true })); } catch (err) {}
  }
  function renderWidgetTodos() {
    const list = $('#wgTodoList'), count = $('#wgTodoCount');
    if (!list) return;
    const tasks = (typeof flowState !== 'undefined' && Array.isArray(flowState.tasks)) ? flowState.tasks : [];
    if (!tasks.length) {
      list.innerHTML = '<div class="wg-todo-empty">清单是空的。写下一件小事，然后轻轻开始。</div>';
    } else {
      list.innerHTML = tasks.map((t) => `<div class="wg-todo-row">
        <label class="wg-todo"><input type="checkbox" data-todo data-wg-todo="${esc(t.id)}"${t.done ? ' checked' : ''} aria-label="标记「${esc(t.text)}」"><span>${esc(t.text)}</span></label>
        <button class="wg-todo-del" type="button" data-wg-todo-del="${esc(t.id)}" aria-label="删除「${esc(t.text)}」" title="删除"><svg class="ico" aria-hidden="true"><use href="#i-close"/></svg></button>
      </div>`).join('');
    }
    if (count) {
      const done = tasks.filter((t) => t.done).length;
      count.textContent = `${done} / ${tasks.length} 完成`;
    }
  }
  function renderWidgetQuote(animate) {
    const text = $('#wgQuoteText'), no = $('#wgQuoteNo');
    if (!text) return;
    const idx = ((widgetState.quote || 0) % WIDGET_QUOTES.length + WIDGET_QUOTES.length) % WIDGET_QUOTES.length;
    const content = `“${WIDGET_QUOTES[idx]}”`;
    const apply = () => {
      text.textContent = content;
      if (no) no.textContent = 'NOTE #' + String(idx + 1).padStart(2, '0');
    };
    clearTimeout(widgetQuoteTimer);
    if (!animate) { apply(); return; }
    text.classList.add('is-swap');
    widgetQuoteTimer = setTimeout(() => { apply(); text.classList.remove('is-swap'); }, 160);
  }
  function syncWidgetFocus() {
    const root = $('#wgFocus');
    if (!root || typeof flowState === 'undefined') return;
    const mode = flowState.mode || 'focus';
    const dur = FLOW_DURATIONS[mode] || FLOW_DURATIONS.focus;
    const status = flowStatus();
    const left = Math.max(0, Math.min(Number(flowState.remainingMs) || 0, dur));
    const timeEl = $('#wgFocusTime'), stateEl = $('#wgFocusState'), taskEl = $('#wgFocusTask');
    const barEl = $('#wgFocusBar'), btn = $('#wgFocusToggle'), metaEl = $('#wgFocusMeta');
    if (timeEl) timeEl.textContent = formatFlowTime(left);
    if (stateEl) stateEl.textContent = flowStatusText(mode, status);
    if (taskEl) taskEl.textContent = flowState.task || '自由专注';
    if (metaEl) metaEl.textContent = `${mode === 'focus' ? '专注' : '休息'} · 今日完成 ${flowState.completed || 0} 轮`;
    if (barEl) barEl.style.width = (dur ? Math.max(0, Math.min(100, ((dur - left) / dur) * 100)) : 0).toFixed(1) + '%';
    root.classList.toggle('is-running', !!flowState.running);
    if (btn) {
      const iconName = flowState.running ? 'pause' : 'play';
      if (btn.dataset.icon !== iconName) { btn.dataset.icon = iconName; btn.innerHTML = icon(iconName); }
      btn.setAttribute('aria-label', flowState.running ? '暂停专注' : '开始专注');
    }
  }
  function syncWidgetWeather() {
    try { syncDeskWidgets(); } catch (err) {}
    const card = $('#wgWeather');
    if (!card) return;
    if (typeof ensureMorrowData === 'function') ensureMorrowData();
    const tbWeather = $('.tb-weather');
    const setTb = (temp, cond, iconName, cityText) => {
      if (!tbWeather) return;
      const tbTemp = tbWeather.querySelector('b'), tbCond = tbWeather.querySelector('small'), tbUse = tbWeather.querySelector('use');
      if (tbTemp) tbTemp.textContent = temp;
      if (tbCond) tbCond.textContent = cond;
      if (tbUse) tbUse.setAttribute('href', '#i-' + iconName);
      tbWeather.setAttribute('aria-label', `打开小组件：${cityText} ${temp} ${cond}`);
    };
    if (!morrowData) {
      const cur = typeof morrowEntry === 'function' ? morrowEntry(morrowState.city) : null;
      const cityText = cur ? cur.name : '实时天气';
      const loading = typeof morrowLoading !== 'undefined' && !!morrowLoading;
      const cityEl = $('#wgWeatherCity'), tempEl = $('#wgWeatherTemp'), descEl = $('#wgWeatherDesc'), metaEl = $('#wgWeatherMeta');
      if (cityEl) cityEl.textContent = cityText;
      if (tempEl) tempEl.textContent = '--';
      if (descEl) descEl.textContent = loading ? '正在获取实时天气…' : '实时天气暂不可用';
      if (metaEl) metaEl.textContent = '体感 -- · 湿度 --';
      const useEl = card.querySelector('.wg-sun use');
      if (useEl) useEl.setAttribute('href', '#i-cloud');
      card.setAttribute('aria-label', `${cityText} 正在获取实时天气，点击打开轻天气`);
      setTb('--°', loading ? '获取中' : '暂无', 'cloud', cityText);
      return;
    }
    let v = null;
    try { v = morrowComputeView(morrowData, morrowSource, morrowLoading); } catch (err) { return; }
    if (!v) return;
    const city = v.city || {};
    const cityEl = $('#wgWeatherCity'), tempEl = $('#wgWeatherTemp'), descEl = $('#wgWeatherDesc'), metaEl = $('#wgWeatherMeta');
    const cityText = city.label || city.sub || [city.province, city.name].filter(Boolean).join(' · ') || '实时天气';
    if (cityEl) cityEl.textContent = cityText;
    if (tempEl) tempEl.textContent = v.tempNum || '--';
    if (descEl) descEl.textContent = v.descText || '实时天气';
    if (metaEl) metaEl.textContent = `体感 ${v.feels || '--'} · 湿度 ${v.humidity || '--'}`;
    const iconName = v.cond && v.cond.icon ? v.cond.icon : 'cloud';
    const useEl = card.querySelector('.wg-sun use');
    if (useEl) useEl.setAttribute('href', '#i-' + iconName);
    card.setAttribute('aria-label', `${cityText} ${v.tempNum || ''}度 ${v.descText || ''}，点击打开轻天气`);
    const shortCond = (v.cond && v.cond.name) ? v.cond.name : '天气';
    setTb((v.tempNum || '--') + '°', shortCond, iconName, cityText);
  }
  function syncWidgetAmbientUI() {
    const music = $('#wgMusic'), play = $('#wgPlay'), title = $('#wgAmbientTitle'), sub = $('#wgAmbientSub');
    if (!music) return;
    const playing = !!flowAmbPlaying;
    const type = playing ? flowAmbPlaying : ((flowState.ambient && flowState.ambient !== 'none') ? flowState.ambient : 'rain');
    music.classList.toggle('is-playing', playing);
    if (title) title.textContent = '环境声 · ' + (FLOW_AMBIENT_NAMES[type] || '雨声');
    if (sub) sub.textContent = playing ? '正在播放 · 与 Flow 声景共享音量' : '点击播放 · 本地实时合成，不耗流量';
    if (play) {
      play.innerHTML = icon(playing ? 'pause' : 'play');
      play.setAttribute('aria-label', playing ? '暂停环境声' : '播放环境声');
    }
  }
  function initWidgetsAndSliders() {
    renderWidgetTodos();
    renderWidgetQuote(false);
    syncWidgetFocus();
    syncWidgetWeather();

    const todoList = $('#wgTodoList');
    if (todoList) {
      todoList.addEventListener('change', (e) => {
        const cb = e.target instanceof Element ? e.target.closest('input[data-wg-todo]') : null;
        if (!cb) return;
        const id = cb.dataset.wgTodo;
        const item = dwTodoSetDone(id, !!cb.checked);
        if (!item) return;
        const next = $$('input[data-wg-todo]', todoList).find((el) => el.dataset.wgTodo === id);
        if (next) next.focus({ preventScroll: true });
      });
      todoList.addEventListener('click', (e) => {
        const btn = e.target instanceof Element ? e.target.closest('[data-wg-todo-del]') : null;
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.wgTodoDel;
        if (dwTodoDelete(id)) showToast('已移除这条待办', 1600, 'minus');
      });
    }
    const todoForm = $('#wgTodoForm'), todoInput = $('#wgTodoInput');
    if (todoForm && todoInput) {
      todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim().slice(0, 48);
        if (!text) { todoInput.focus({ preventScroll: true }); return; }
        if (dwTodoAdd(text)) {
          todoInput.value = '';
          todoInput.focus({ preventScroll: true });
        }
      });
    }
    const quoteBtn = $('#wgQuoteBtn');
    if (quoteBtn) quoteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      widgetState.quote = ((widgetState.quote || 0) + 1) % WIDGET_QUOTES.length;
      saveWidgetState();
      renderWidgetQuote(true);
    });
    const weather = $('#wgWeather');
    if (weather) {
      weather.addEventListener('click', () => { closeFlyouts(); openApp('morrow'); });
      weather.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeFlyouts(); openApp('morrow'); }
      });
    }
    const focusToggle = $('#wgFocusToggle');
    if (focusToggle) focusToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (flowState.running) pauseFlowTimer();
      else startFlowTimer();
      syncWidgetFocus();
    });

    const play = $('#wgPlay'), music = $('#wgMusic');
    if (play && music) {
      play.addEventListener('click', (e) => {
        e.stopPropagation();
        const order = ['rain', 'snow', 'cafe', 'ocean', 'night', 'white'];
        if (flowAmbPlaying) {
          setFlowAmbient('none');
        } else {
          const want = (flowState.ambient && flowState.ambient !== 'none' && order.includes(flowState.ambient)) ? flowState.ambient : 'rain';
          setFlowAmbient(want);
        }
        syncWidgetAmbientUI();
        const playing = !!flowAmbPlaying;
        showToast(playing ? '正在播放环境声 · ' + (FLOW_AMBIENT_NAMES[flowAmbPlaying] || '环境声') : '已暂停环境声', 2000, playing ? 'volume' : 'pause');
      });
      syncWidgetAmbientUI();
    }

    const br = $('#brightnessRange'), vo = $('#volumeRange');
    if (br) {
      br.value = String(prefs.brightness);
      br.addEventListener('input', () => {
        const raw = Number(br.value);
        prefs.brightness = clamp(Number.isFinite(raw) ? raw : 100, 0, 100);
        applyPrefs(false);
        queueSavePrefs();
      });
    }
    if (vo) {
      vo.value = String(prefs.volume);
      vo.addEventListener('input', () => {
        prefs.volume = clamp(Number(vo.value) || 0, 0, 100);
        syncQuickUI();
        applySystemVolume();
        savePrefs();
        playUiSound('toggle');
      });
    }
  }

  /* =========================================================
     Global actions
     ========================================================= */
  function buildVCardText() {
    const lines = [
      'BEGIN:VCARD', 'VERSION:3.0', 'N:朱;嘉硕;;;', 'FN:朱嘉硕', 'NICKNAME:ZIUO',
      'TITLE:软件技术专业学生 · 前端与界面设计',
      'EMAIL;TYPE=INTERNET:' + EMAIL,
      'URL:' + SITE_URL,
      'URL;TYPE=GitHub:' + GITHUB_URL,
      'NOTE:个人空间 ZIUO OS 11 — 7 件可直接体验的作品：霓虹崩解 / MONO Web IDE / Lumen / Flow / Orbit / Pulse / Morrow',
      'END:VCARD'
    ];
    return lines.join('\r\n') + '\r\n';
  }
  function buildResumeText() {
    const updated = '2026-12-27';
    const out = [];
    out.push('# 朱嘉硕 · 个人简历（网页版摘要）', '');
    out.push('> 本文件由个人空间 ziuo225.github.io 根据站内真实内容自动生成 · 更新于 ' + updated, '');
    out.push('## 联系方式');
    out.push('- 邮箱：' + EMAIL);
    out.push('- GitHub 仓库：' + GITHUB_URL);
    out.push('- 在线作品集：' + SITE_URL, '');
    out.push('## 个人简介');
    out.push(`软件技术专业学生，关注前端实现、界面与交互设计。喜欢把好奇心写成代码，把想法做成能被看见、能被直接使用的作品。${PROJECTS.length} 件作品（${PROJECTS.map((p) => p.title).join('、')}）均已落地为可交互应用。`, '');
    out.push('## 能力维度（站内自评，非证书）');
    SKILLS.forEach((s) => out.push('- ' + s.name + '（' + s.value + '%）：' + s.desc));
    out.push('', '## 代表作品（均可在线体验）');
    PROJECTS.forEach((p, i) => {
      out.push((i + 1) + '. ' + p.title + ' · ' + p.category + ' · ' + p.year);
      out.push('   - 一句话：' + p.subtitle);
      out.push('   - 角色：' + p.role + '｜时间：' + p.duration);
      out.push('   - 工具：' + p.tools.join(' / '));
      if (p.highlights && p.highlights.length) out.push('   - 亮点：' + p.highlights[0]);
      out.push('   - 在线体验：' + SITE_URL + '#project/' + p.id);
    });
    out.push('', '## 成长足迹');
    TIMELINE.forEach((t) => out.push('- ' + t.date + '｜' + t.title + '：' + t.text));
    out.push('', '## 说明');
    out.push('- 这份简历完全基于个人空间公开内容整理，没有编造经历或数据。');
    out.push('- 如需更完整的项目复盘或现场演示，欢迎直接邮件联系。', '');
    return out.join('\r\n');
  }
  function handleAction(name, el) {
    if (!name) return;
    if (name === 'copy-email') {
      copyText(EMAIL);
      showToast('邮箱已复制 · ' + EMAIL, 2600, 'check');
      return;
    }
    if (name === 'sync-reload') {
      try { location.reload(); } catch (err) {}
      return;
    }
    if (name === 'sync-dismiss') {
      zjsHideSyncBanner();
      showToast('已保留本页状态 · 之后的保存会以本页为准', 2600, 'info');
      return;
    }
    if (name === 'copy-github-url') {
      copyText(GITHUB_URL);
      showToast('GitHub 仓库地址已复制', 2400, 'copy');
      return;
    }
    if (name === 'copy-vcard') {
      copyText(buildVCardText());
      showToast('名片（vCard）已复制 · 可粘贴到通讯录或聊天窗口', 3000, 'user');
      return;
    }
    if (name === 'download-resume') {
      try {
        downloadTextFile('朱嘉硕-个人简历.md', buildResumeText(), 'text/markdown;charset=utf-8');
        showToast('简历已下载 · 朱嘉硕-个人简历.md', 2800, 'download');
      } catch (err) {
        showToast('下载失败，可改用复制邮箱或复制名片', 2600, 'info');
      }
      return;
    }
    if (name === 'social') {
      const which = (el && el.dataset.social) || 'GitHub';
      if (which === 'GitHub') {
        window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
        showToast('已在新标签页打开 GitHub 仓库', 2200, 'external');
      } else {
        showToast('这个社交入口暂未开放 · 欢迎直接发邮件到 ' + EMAIL, 2600, 'info');
      }
      return;
    }
    if (name === 'focus-start-search') {
      toggleStartAllApps();
      const input = $('#startSearch');
      if (input) input.focus();
      return;
    }
    if (name === 'shortcut-guide') { openShortcutGuide(); return; }
    if (name === 'lock') { lockDesktop(); return; }
    if (name === 'close-window') {
      const win = el && el.closest('.window');
      if (win) closeWindow(win.dataset.winId);
      return;
    }
    if (name === 'reset-contact') {
      const card = el && el.closest('.ct-card');
      if (!card) return;
      const form = $('.ct-form', card), success = $('.ct-success', card);
      if (form && success) {
        form.hidden = false;
        success.hidden = true;
        form.reset();
        $$('label.is-invalid', form).forEach((label) => label.classList.remove('is-invalid'));
        form.hidden = false;
        const first = form.querySelector('input, textarea');
        if (first) first.focus();
      }
      return;
    }
    if (name === 'project-prev' || name === 'project-next') {
      const win = el && el.closest('.window');
      if (!win) return;
      const idx = PROJECTS.findIndex((p) => p.id === win.dataset.project);
      if (idx < 0) return;
      const step = name === 'project-prev' ? -1 : 1;
      const next = PROJECTS[(idx + step + PROJECTS.length) % PROJECTS.length];
      navigateProject(win, next.id);
      return;
    }
    if (name === 'clear-works-filter') {
      const explorer = el && el.closest('.explorer');
      if (!explorer) return;
      state.works.filter = 'all';
      state.works.query = '';
      const input = $('#worksSearch', explorer), wrap = $('#worksSearchWrap', explorer);
      if (input) input.value = '';
      if (wrap) wrap.classList.remove('has-value');
      applyWorksFilter(explorer);
      return;
    }
    if (name === 'cycle-wallpaper') { cycleWallpaper(); return; }
    if (name === 'pick-wallpaper') {
      const picker = $('#wpBgPicker');
      if (picker) { picker.value = ''; picker.click(); }
      return;
    }
    if (name === 'clear-custom-wallpaper') { clearCustomWallpaper(); return; }
    if (name === 'pick-lock-wallpaper') {
      const picker = $('#lockBgPicker');
      if (picker) { picker.value = ''; picker.click(); }
      return;
    }
    if (name === 'clear-lock-wallpaper') { clearLockWallpaper(); return; }
    if (name === 'refresh-desktop') { refreshDesktop(); return; }
    if (name === 'reset-taskbar-opacity') {
      if (prefs.taskbarTransparency == null) { showToast('当前已是本模式的默认任务栏透明度', 2000, 'layers'); return; }
      prefs.taskbarTransparency = null;
      applyPrefs();
      showToast('任务栏透明度已恢复默认', 2200, 'check');
      return;
    }
    if (name === 'reset-settings') {
      const oldLockBg = prefs.lockBgId;
      Object.assign(prefs, defaultPrefs());
      applyPrefs();
      if (oldLockBg && oldLockBg.indexOf('lockbg-') === 0) { try { idbDelete(oldLockBg).catch(() => {}); } catch (err) {} }
      updateClock(true);
      showToast('已恢复默认设置 · 晨雾白', 2600, 'check');
      return;
    }
    if (name === 'copy-sysinfo') {
      const theme = THEME_INFO[prefs.theme];
      const info = [
        'ZIUO OS 11 · Build 2026.12',
        '设备名称：ZIUO-SURFACE（机械革命 蛟龙系列）',
        '用户：朱嘉硕 · 软件技术专业 · 大一在读',
        '处理器：AMD Ryzen 9 9955HX（16 核 32 线程）',
        '内存：16 GB DDR5 · 5600 MHz',
        '存储：约 1 TB（C: 300 GB / D: 652 GB）',
        '图形：NVIDIA GeForce RTX 5060 Laptop GPU',
        `显示：${window.innerWidth} × ${window.innerHeight}`,
        `主题：${theme.name} · ${theme.mode} · ${currentWallpaperName()}壁纸`,
        `作品：${PROJECTS.length} 个可体验作品 · 持续增加`
      ].join('\n');
      copyText(info);
      showToast('系统信息已复制到剪贴板', 2500, 'check');
      return;
    }
    if (name === 'check-update') {
      const btn = el && el.tagName === 'BUTTON' ? el : null;
      if (btn && btn.dataset.busy === '1') return;
      if (btn) { btn.dataset.busy = '1'; btn.disabled = true; }
      showToast('正在向 GitHub 查询最新提交…', 2200, 'refresh', { force: true });
      fetch('https://api.github.com/repos/ziuo225/ziuo225.github.io/commits?per_page=1', { headers: { Accept: 'application/vnd.github+json' } })
        .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then((list) => {
          const c = Array.isArray(list) && list[0];
          if (!c || !c.commit) throw new Error('返回为空');
          const sha = String(c.sha || '').slice(0, 7);
          const msg = String(c.commit.message || '').split('\n')[0].slice(0, 60);
          const dt = new Date((c.commit.author && c.commit.author.date) || Date.now());
          const when = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())} ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
          const line = `最新提交 ${sha} · ${when} · ${msg}`;
          showToast('已连接 GitHub · ' + line, 4400, 'check', { force: true });
          try { pushNotification({ title: 'GitHub 仓库近况', body: 'ziuo225/ziuo225.github.io · ' + line, icon: 'cloud', tone: 'paper', app: 'system' }); } catch (err) {}
        })
        .catch((err) => {
          showToast('暂时无法连接 GitHub API（' + ((err && err.message) || '网络受限') + '），可稍后重试或直接打开仓库', 3600, 'info', { force: true });
        })
        .then(() => { if (btn) { btn.dataset.busy = ''; btn.disabled = false; } });
      return;
    }
    if (name === 'toggle-terminal') { openApp('terminal'); return; }
    if (name === 'project-present') {
      const hostWin = el && el.closest ? el.closest('.window') : null;
      let pid = hostWin && hostWin.dataset.project;
      if (!pid) {
        const card = el && el.closest ? el.closest('[data-open-project]') : null;
        if (card) pid = card.dataset.openProject;
      }
      if (!pid) {
        const firstCard = $('#worksCards .proj-card:not([hidden])');
        pid = firstCard && firstCard.dataset.openProject ? firstCard.dataset.openProject : PROJECTS[0].id;
      }
      openProjectStage(pid);
      return;
    }
    if (name === 'pjs-close') { closeProjectStage(); return; }
    if (name === 'pjs-step') { stepProjectStage(Number(el && el.dataset.step) || 1); return; }
    if (name === 'pjs-dot') { openProjectStage(el && el.dataset.pid); return; }
    if (name === 'toggle-guest') { toggleGuestMode(); return; }
    if (name === 'copy-guest-link') { copyGuestLink(); return; }
    if (name === 'copy-case-code') {
      const codeBox = el && el.closest ? el.closest('.pj-case-code') : null;
      const codeEl = codeBox ? codeBox.querySelector('pre code') : null;
      if (codeEl) {
        copyText(codeEl.textContent || '');
        showToast('关键源码已复制到剪贴板', 2200, 'copy');
      }
      return;
    }
    if (name === 'guest-tour') { guestTourStart(); return; }
    if (name === 'backup-export') { exportAllBackup(); return; }
    if (name === 'backup-import') { openBackupPicker(); return; }
    if (name === 'backup-cancel') { closeBackupModal(); return; }
    if (name === 'backup-confirm') { confirmRestoreBackup(); return; }
    if (name === 'toggle-desk-widget') { toggleDeskWidget(el && el.dataset.dw); return; }
    if (name === 'desk-widgets-all') { setAllDeskWidgets(el && el.dataset.dwAll === '1'); return; }
    if (name === 'desk-widget-mode') { cycleDeskWidgetMode(el && el.dataset.dw); return; }
    if (name === 'desk-widget-size') { cycleDeskWidgetSize(el && el.dataset.dw); return; }
    if (name === 'hide-desk-widget') { setDeskWidgetOn(el && el.dataset.dw, false, true); return; }
    if (name === 'retry-desk-weather') {
      if (typeof fetchMorrow === 'function' && !morrowLoading) fetchMorrow(morrowState.city, { manual: true });
      return;
    }
  }

  function handleSettingToggle(key, el) {
    if (!(key in prefs)) return;
    if (key === 'autoArrange') { setDesktopAutoArrange(!prefs.autoArrange); return; }
    if (key === 'alignGrid') { setDesktopAlignGrid(!prefs.alignGrid); return; }
    prefs[key] = !prefs[key];
    if (key === 'perfMode') prefs.perfAuto = false;
    applyPrefs();
    const messages = {
      glass: prefs.glass ? '已开启透明效果' : '已关闭透明效果 · 改为纯色材质',
      motion: prefs.motion ? '已开启动态光效' : '已关闭动态光效 · 画面更安静',
      icons: prefs.icons ? '已显示桌面图标' : '已进入专注模式 · 桌面图标已隐藏',
      welcome: prefs.welcome ? '已开启开机欢迎提示' : '已关闭开机欢迎提示',
      snap: prefs.snap ? '已开启窗口贴靠' : '已关闭窗口贴靠',
      perfMode: prefs.perfMode ? '已开启性能模式 · 降低模糊与动效开销' : '已关闭性能模式 · 恢复完整玻璃质感',
      ambient: prefs.ambient ? '已开启动态氛围壁纸 · 跟随时间与实时天气' : '已关闭动态氛围壁纸',
      uiSound: prefs.uiSound ? '已开启系统音效' : '已关闭系统音效 · 操作保持安静'
    };
    playUiSound('toggle');
    showToast(messages[key] || '设置已更新', 2500, key === 'motion' ? (prefs.motion ? 'play' : 'pause') : key === 'icons' && !prefs.icons ? 'sparkles' : 'check');
  }

  async function testNetworkConnection(manual) {
    if (navigator.onLine === false) {
      syncQuickUI();
      showToast('当前处于离线状态 · 浏览器报告没有网络连接', 2600, 'wifi');
      return;
    }
    syncQuickUI();
    if (!manual) return;
    showToast('正在检测网络连通性…', 1500, 'wifi');
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => { try { ctrl.abort(); } catch (err) {} }, 9000);
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=39.9&longitude=116.4&current=temperature_2m', { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      showToast('网络连接正常 · Open-Meteo 实时接口可访问', 2400, 'wifi');
    } catch (err) {
      showToast('网络受限或请求超时 · 实时天气与 GitHub 更新暂不可用', 2800, 'info');
    }
  }

  function handleQuickToggle(key) {
    if (key === 'wifi') {
      testNetworkConnection(true);
    } else if (key === 'geo') {
      if (morrowGeoLocating) {
        morrowGeoReqSeq += 1; morrowGeoLocating = false;
        syncQuickUI(); syncGeoStatusUI();
        showToast('已取消定位', 1800, 'pin', { force: true });
      } else if (prefs.geoEnabled) {
        disableMorrowGeo(true);
      } else {
        enableMorrowGeo({});
      }
    } else if (key === 'weather') {
      if (morrowGeoLocating) { showToast('正在定位，请稍候…', 1600, 'pin', { force: true }); return; }
      if (prefs.geoEnabled) {
        showToast('正在重新定位并刷新天气…', 1700, 'refresh', { force: true });
        enableMorrowGeo({ refresh: true });
      } else if (morrowLoading) {
        showToast('正在获取实时天气，请稍候…', 1600, 'refresh', { force: true });
      } else {
        showToast('正在刷新天气（失败会自动重试 1 次）…', 1700, 'refresh', { force: true });
        fetchMorrow(morrowState.city, { manual: true });
      }
    } else if (key === 'perf') {
      prefs.perfMode = !prefs.perfMode;
      prefs.perfAuto = false;
      applyPrefs();
      playUiSound('toggle');
      showToast(prefs.perfMode ? '已开启性能模式 · 降低模糊与动效开销' : '已关闭性能模式 · 恢复完整玻璃质感', 2400, 'gauge');
    } else if (key === 'night') {
      toggleTheme();
    } else if (key === 'focus') {
      prefs.icons = !prefs.icons;
      applyPrefs();
      playUiSound('toggle');
      showToast(prefs.icons ? '已退出专注模式 · 桌面图标已恢复' : '已进入专注模式 · 桌面图标已隐藏', 2500, 'sparkles');
    } else if (key === 'motion' || key === 'glass') {
      prefs[key] = !prefs[key];
      applyPrefs();
      playUiSound('toggle');
      showToast(key === 'motion' ? (prefs.motion ? '已开启动态光效' : '已关闭动态光效 · 画面更安静') : (prefs.glass ? '已开启透明效果' : '已关闭透明效果 · 改为纯色材质'), 2400, 'check');
    }
  }

  function handlePower(kind) {
    closePowerMenu();
    if (kind === 'lock') { lockDesktop(); return; }
    closeFlyouts();
    closeContextMenu();
    showPowerOverlay(kind);
  }

  function handleContextAction(kind) {
    closeContextMenu();
    if (kind === 'refresh') refreshDesktop();
    else if (kind === 'new-folder') createFolder();
    else if (kind === 'new-text') createBlankDocument();
    else if (kind === 'new-shortcut') openShortcutDialog();
    else if (kind === 'arrange') arrangeDesktopIcons();
    else if (kind === 'upload-file') {
      const picker = $('#filePicker');
      if (picker) { picker.value = ''; picker.click(); }
    }
    else if (kind === 'wallpaper') cycleWallpaper();
    else if (kind === 'shortcuts') openShortcutGuide();
    else if (kind === 'settings') openApp('settings');
    else if (kind === 'explorer') openApp('explorer');
    else if (kind === 'terminal') openApp('terminal');
    else if (kind === 'about') openApp('about');
  }

  /* =========================================================
     Event wiring
     ========================================================= */
  function initGlobalEvents() {
    /* Swallow the synthetic click that follows a drag/resize release outside the window */
    document.addEventListener('click', (e) => {
      if (!state.suppressClick) return;
      state.suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    /* Track whether the last pointer interaction landed inside a window (guards desktop Delete shortcuts) */
    document.addEventListener('pointerdown', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      state.pointerInWindow = !!(t && t.closest('.window, .win-seam'));
    }, true);

    /* Left-button drag on empty desktop starts a marquee (rubber-band) selection */
    const desktopSurface = $('#desktop');
    if (desktopSurface) {
      desktopSurface.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        if (!(e.target instanceof Element)) return;
        if (e.target.closest('.d-icon, .window, .taskbar, .flyout, .snap-flyout, .context-menu, .lock-screen, .power-overlay, .shortcut-guide, .toast, #folderMenu, #fileMenu, #desktopMarquee')) return;
        startDesktopMarquee(e);
      });
    }

    /* Task View owns all clicks while it is open */
    document.addEventListener('click', (e) => {
      if (!state.taskView) return;
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      if (t.closest('#taskViewBtn')) { e.preventDefault(); e.stopPropagation(); closeTaskView(); return; }
      const tvClose = t.closest('[data-tv-close]');
      if (tvClose) {
        e.preventDefault(); e.stopPropagation();
        const tvWin = tvClose.closest('.window.is-taskview');
        if (tvWin) closeTaskViewWindow(tvWin.dataset.winId);
        return;
      }
      const winEl = t.closest('.window');
      if (winEl) { e.preventDefault(); e.stopPropagation(); selectTaskViewWindow(winEl.dataset.winId); return; }
      if (t.closest('#taskviewBackdrop')) { e.preventDefault(); e.stopPropagation(); closeTaskView(); return; }
      const tvApp = t.closest('.tb-app');
      if (tvApp) {
        /* While Task View is open, a taskbar app click should land on that app, not toggle/minimize it */
        e.preventDefault(); e.stopPropagation();
        const app = tvApp.dataset.app;
        const wins = [];
        state.windows.forEach((rec) => {
          if (rec.group === app && rec.el && rec.el.isConnected && !rec.el.classList.contains('is-closing')) wins.push(rec);
        });
        if (wins.length) {
          wins.sort((a, b) => (parseInt(b.el.style.zIndex) || 0) - (parseInt(a.el.style.zIndex) || 0));
          closeTaskView({ focusId: wins[0].id });
        } else {
          closeTaskView();
          openApp(app);
        }
        return;
      }
      if (t.closest('.taskbar')) { closeTaskView(); return; }
      if (t.closest('.flyout, .context-menu, .lock-screen, .power-overlay, .shortcut-guide')) return;
      e.preventDefault();
      e.stopPropagation();
      closeTaskView();
    }, true);

    window.addEventListener('pagehide', flushPrefs);

    /* 手动修改地址栏 #（或从别处点开分享链接）时，打开对应窗口 */
    window.addEventListener('hashchange', () => {
      if (!state.deepLinkReady || !location.hash) return;
      if (openDeepLink(location.hash)) syncDeepLink();
    });

    /* main delegated click */
    document.addEventListener('click', (e) => {
      if (state.overlayMode) {
        if (state.overlayMode === 'sleep') dismissSleepOverlay();
        return;
      }
      const target = e.target;
      if (!(target instanceof Element)) return;

      const taskbarActEl = target.closest('[data-taskbar-act]');
      if (taskbarActEl) {
        e.preventDefault();
        e.stopPropagation();
        handleTaskbarMenuAction(taskbarActEl.dataset.taskbarAct, taskbarActEl);
        return;
      }

      const cmdActionEl = target.closest('[data-cmd-action]');
      if (cmdActionEl) {
        e.preventDefault();
        e.stopPropagation();
        runCommand(cmdActionEl.dataset.cmdAction);
        return;
      }
      const cmdCalcEl = target.closest('[data-cmd-calc]');
      if (cmdCalcEl) {
        e.preventDefault();
        e.stopPropagation();
        copyText(cmdCalcEl.dataset.cmdCalc);
        showToast('已复制计算结果 · ' + cmdCalcEl.dataset.cmdCalc, 2200, 'check');
        return;
      }
      const cmdFillEl = target.closest('[data-cmd-fill]');
      if (cmdFillEl) {
        e.preventDefault();
        e.stopPropagation();
        const input = $('#startSearch'), wrap = $('#startSearchWrap');
        if (input) {
          input.value = cmdFillEl.dataset.cmdFill;
          state.startQuery = input.value;
          if (wrap) wrap.classList.add('has-value');
          renderStartResults(input.value);
          input.focus({ preventScroll: true });
        }
        return;
      }

      const cmdOpenEl = target.closest('[data-cmd-open]');
      if (cmdOpenEl) {
        e.preventDefault();
        e.stopPropagation();
        openContentHit(cmdOpenEl.dataset.cmdOpen);
        return;
      }
      if (target.closest('#projectStage')) {
        const pjsAct = target.closest('[data-action]');
        if (!pjsAct) closeProjectStage();
      }
      const openEl = target.closest('[data-open]');
      if (openEl && !openEl.closest('.d-icon')) {
        e.preventDefault();
        closeFlyouts();
        closeContextMenu();
        openApp(openEl.dataset.open);
        return;
      }
      const projectEl = target.closest('[data-open-project]');
      if (projectEl && !projectEl.closest('.d-icon')) {
        e.preventDefault();
        closeFlyouts();
        closeContextMenu();
        openProject(projectEl.dataset.openProject);
        return;
      }
      const themeEl = target.closest('[data-set-theme]');
      if (themeEl) { setTheme(themeEl.dataset.setTheme); return; }
      const wpEl = target.closest('[data-set-wallpaper]');
      if (wpEl) {
        const key = wpEl.dataset.setWallpaper;
        if (key === 'custom') {
          if (!prefs.customBgId) { showToast('先把图片拖到桌面，再右键图片设为桌面背景', 2600, 'info'); return; }
          if (prefs.customBgOn && prefs.customBgId) { showToast('当前已是自定义背景', 1800, 'palette'); return; }
          setFileAsWallpaper(prefs.customBgId);
          return;
        }
        setWallpaper(key);
        return;
      }
      const iconSizeEl = target.closest('[data-icon-size-set]');
      if (iconSizeEl) { setDesktopIconSize(iconSizeEl.dataset.iconSizeSet); return; }
      const langEl = target.closest('[data-set-lang]');
      if (langEl) { setLanguage(langEl.dataset.setLang); return; }
      const settingEl = target.closest('[data-setting]');
      if (settingEl) { dawnInitSwitchKnob(settingEl); handleSettingToggle(settingEl.dataset.setting, settingEl); return; }
      const qsEl = target.closest('[data-qs]');
      if (qsEl) { handleQuickToggle(qsEl.dataset.qs); return; }
      const actionEl = target.closest('[data-action]');
      if (actionEl) { handleAction(actionEl.dataset.action, actionEl); return; }
      const powerEl = target.closest('[data-power]');
      if (powerEl) { handlePower(powerEl.dataset.power); return; }
      const viewEl = target.closest('[data-view]');
      if (viewEl) { handleViewAction(viewEl.dataset.view, viewEl.dataset.size); return; }
      const ctxEl = target.closest('[data-ctx]');
      if (ctxEl) { handleContextAction(ctxEl.dataset.ctx); return; }
      const shortcutActEl = target.closest('[data-shortcut-act]');
      if (shortcutActEl) {
        const host = shortcutActEl.closest('#shortcutMenu');
        if (host && host.dataset.shortcutId) handleShortcutAction(shortcutActEl.dataset.shortcutAct, host.dataset.shortcutId);
        return;
      }
      const folderActEl = target.closest('[data-folder-act]');
      if (folderActEl) {
        const host = folderActEl.closest('#folderMenu');
        if (host && host.dataset.folderId) handleFolderAction(folderActEl.dataset.folderAct, host.dataset.folderId);
        return;
      }
      const fileActEl = target.closest('[data-file-act]');
      if (fileActEl) {
        const host = fileActEl.closest('#fileMenu');
        if (host && host.dataset.fileId) handleFileAction(fileActEl.dataset.fileAct, host.dataset.fileId);
        return;
      }
      const fileWinActEl = target.closest('[data-file-win-act]');
      if (fileWinActEl) {
        const host = fileWinActEl.closest('[data-file-preview]');
        if (host && host.dataset.filePreview) handleFileWindowAction(fileWinActEl.dataset.fileWinAct, host.dataset.filePreview);
        return;
      }
    });

    /* Remember at capture time whether a click started inside a window.
       Apps may re-render their body inside the click handler, which detaches
       e.target; without this, the outside-click check below would mistake the
       click for a desktop blank click and deactivate the window. */
    document.addEventListener('click', (e) => {
      if (e.target instanceof Element) e.__zjsInWindow = !!e.target.closest('.window, .win-seam');
    }, true);

    /* outside clicks close transient layers */
    document.addEventListener('click', (e) => {
      if (state.overlayMode) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (!target.closest('#contextMenu') && !target.closest('#viewMenu') && !target.closest('#newMenu') && !target.closest('[data-ctx]') && !target.closest('[data-view]')) { closeViewMenu(); closeNewMenu(); closeContextMenu(); }
      if (!target.closest('#folderMenu') && !target.closest('[data-folder-act]')) closeFolderMenu();
      if (!target.closest('#fileMenu') && !target.closest('[data-file-act]')) closeFileMenu();
      if (!target.closest('#shortcutMenu') && !target.closest('[data-shortcut-act]')) closeShortcutMenu();
      if (!target.closest('#powerWrap')) closePowerMenu();
      if (!target.closest('.flyout') && !target.closest('#taskbarMenu') && !target.closest('.snap-flyout') && !target.closest('#startBtn') && !target.closest('#taskbarSearch') && !target.closest('#quickBtn') && !target.closest('#clockBtn') && !target.closest('[data-flyout]')) {
        if (state.flyout) closeFlyouts();
      }
      const onDesktopBlank = !e.__zjsInWindow && !target.closest('.window') && !target.closest('.win-seam') && !target.closest('.d-icon') && !target.closest('.taskbar') && !target.closest('.flyout') && !target.closest('.snap-flyout') && !target.closest('.context-menu') && !target.closest('#shortcutModal') && !target.closest('#recycleModal') && !target.closest('.lock-screen') && !target.closest('.power-overlay') && !target.closest('.shortcut-guide') && !target.closest('.toast');
      if (onDesktopBlank) {
        clearDesktopSelection();
        if (!state.flyout) deactivateWindows();
      }
    });

    /* keyboard */
    document.addEventListener('keydown', (e) => {
      const lock = $('#lockScreen');
      if (lock && lock.classList.contains('is-leaving')) return;
      if (lock && lock.classList.contains('is-open')) {
        const active = document.activeElement;
        const inLock = active instanceof Element && lock.contains(active);
        if (inLock) return;
        if (e.key === 'Tab') {
          e.preventDefault();
          const inp = $('#lockPassword');
          if (inp) { try { inp.focus({ preventScroll: true }); } catch (err) {} }
          return;
        }
        if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
          e.preventDefault();
          const inp = $('#lockPassword');
          if (inp) {
            clearLockError();
            inp.focus({ preventScroll: true });
            inp.value += e.key;
            syncLockPips(true);
          }
        } else {
          e.preventDefault();
        }
        return;
      }
      if (state.overlayMode) return;
      const key = e.key;
      const inField = e.target instanceof Element && !!e.target.closest('input, textarea, [contenteditable="true"]');
      const guideEl = $('#shortcutGuide');
      if (guideEl && guideEl.classList.contains('is-open')) {
        if (key === 'Escape') { e.preventDefault(); closeShortcutGuide(); }
        return;
      }
      const stageNow = $('#projectStage');
      if (stageNow && stageNow.classList.contains('is-open')) {
        if (key === 'Escape') { e.preventDefault(); closeProjectStage(); return; }
        if (key === 'ArrowLeft' || key === 'ArrowRight') { e.preventDefault(); stepProjectStage(key === 'ArrowRight' ? 1 : -1); return; }
      }
      const backupNow = $('#backupModal');
      if (backupNow && backupNow.classList.contains('is-open')) {
        if (key === 'Escape') { e.preventDefault(); closeBackupModal(); return; }
      }
      if (state.taskView) {
        if (key === 'Escape') { e.preventDefault(); closeTaskView(); return; }
        if (key === 'Tab') {
          const tvList = [];
          if (state.taskView && state.taskView.recs) {
            state.taskView.recs.forEach((meta, wid) => {
              const rec = state.windows.get(wid);
              if (rec && rec.el && rec.el.classList.contains('is-taskview')) {
                tvList.push(rec.el);
                const closeBtn = rec.el.querySelector('[data-tv-close]');
                if (closeBtn) tvList.push(closeBtn);
              }
            });
          }
          if (tvList.length) {
            const cur = tvList.indexOf(document.activeElement);
            const next = cur < 0 ? (e.shiftKey ? tvList.length - 1 : 0) : (cur + (e.shiftKey ? -1 : 1) + tvList.length) % tvList.length;
            e.preventDefault();
            tvList[next].focus({ preventScroll: true });
          }
          return;
        }
        if (key === 'Enter' || key === ' ') {
          const tvCloseBtn = e.target instanceof Element ? e.target.closest('[data-tv-close]') : null;
          if (tvCloseBtn) {
            e.preventDefault();
            const tvWin = tvCloseBtn.closest('.window.is-taskview');
            if (tvWin) closeTaskViewWindow(tvWin.dataset.winId);
            return;
          }
          const tvWin = e.target instanceof Element ? e.target.closest('.window.is-taskview') : null;
          if (tvWin) { e.preventDefault(); selectTaskViewWindow(tvWin.dataset.winId); return; }
        }
        if (key === 'Delete' || key === 'Backspace') {
          const tvWin = e.target instanceof Element && !e.target.closest('[data-tv-close]') ? e.target.closest('.window.is-taskview') : null;
          if (tvWin) { e.preventDefault(); closeTaskViewWindow(tvWin.dataset.winId); return; }
        }
        if (key === 'F5') e.preventDefault();
        return;
      }
      if (winSwitcherState.open) {
        if (key === 'Escape') { e.preventDefault(); cancelWinSwitcher(); return; }
        if (key === 'Enter' || key === ' ') { e.preventDefault(); commitWinSwitcher(); return; }
        if (key === 'Control' || key === 'Meta' || key === 'Alt') return;
        if ((e.ctrlKey || e.metaKey) && (e.code === 'Backquote' || key === '`')) { e.preventDefault(); stepWinSwitcher(e.shiftKey ? -1 : 1); return; }
        if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft' || key === 'ArrowDown' || key === 'ArrowUp') {
          e.preventDefault();
          const back = key === 'ArrowLeft' || key === 'ArrowUp' || (key === 'Tab' && e.shiftKey);
          stepWinSwitcher(back ? -1 : 1);
          return;
        }
        e.preventDefault();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.code === 'Backquote' || key === '`')) {
        e.preventDefault();
        openWinSwitcher();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'k') {
        e.preventDefault();
        if (state.flyout === 'start') closeFlyouts();
        openFlyout('start', { focus: true });
        return;
      }
      if ((key === '?' || (key === '/' && e.shiftKey)) && !inField && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        openShortcutGuide();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && key.toLowerCase() === 'n' && !inField && !isGuestMode()) {
        e.preventDefault();
        createFolder();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && !inField) {
        const code = e.code || '';
        const m = /^(?:Digit|Numpad)([234])$/.exec(code);
        if (m) {
          e.preventDefault();
          closeContextMenu();
          setDesktopIconSize({ '2': 'lg', '3': 'md', '4': 'sm' }[m[1]]);
          return;
        }
      }
      if (key === 'Escape') {
        if (state.taskView) { e.preventDefault(); closeTaskView(); return; }
        const snap = $('#snapFlyout');
        const ctx = $('#contextMenu');
        const tbMenu = $('#taskbarMenu');
        const folderMenu = $('#folderMenu');
        const fileMenu = $('#fileMenu');
        const powerWrap = $('#powerWrap');
        const scModal = $('#shortcutModal');
        const rcModal = $('#recycleModal');
        if (rcModal && rcModal.classList.contains('is-open')) { e.preventDefault(); closeRecycleConfirmDialog(); return; }
        if (scModal && scModal.classList.contains('is-open')) { e.preventDefault(); closeShortcutDialog(); return; }
        const scMenu = $('#shortcutMenu');
        if (scMenu && scMenu.classList.contains('is-open')) { e.preventDefault(); closeShortcutMenu(); return; }
        if (tbMenu && tbMenu.classList.contains('is-open')) { e.preventDefault(); closeTaskbarMenu(); return; }
        if (fileMenu && fileMenu.classList.contains('is-open')) { e.preventDefault(); closeFileMenu(); return; }
        if (folderMenu && folderMenu.classList.contains('is-open')) { e.preventDefault(); closeFolderMenu(); return; }
        const newMenuEl = $('#newMenu');
        if (newMenuEl && newMenuEl.classList.contains('is-open')) {
          e.preventDefault();
          closeNewMenu();
          const trig = $('#newMenuTrigger');
          if (trig) trig.focus({ preventScroll: true });
          return;
        }
        const viewMenuEl = $('#viewMenu');
        if (viewMenuEl && viewMenuEl.classList.contains('is-open')) {
          e.preventDefault();
          closeViewMenu();
          const trig = $('#viewMenuTrigger');
          if (trig) trig.focus({ preventScroll: true });
          return;
        }
        if (ctx && ctx.classList.contains('is-open')) { closeContextMenu(); return; }
        if (snap && snap.classList.contains('is-open')) { hideSnapFlyout(); return; }
        if (powerWrap && powerWrap.classList.contains('is-open')) { closePowerMenu(); return; }
        if (state.flyout) { closeFlyouts(); return; }
        return;
      }
      if (key === 'F2' && !inField) {
        /* Only rename when the selected icon is actually visible on the desktop (not hidden or covered by a window) */
        const iconVisible = (el) => {
          const sr = el.getBoundingClientRect();
          const hit = (sr.width && sr.height) ? document.elementFromPoint(sr.left + sr.width / 2, sr.top + sr.height / 2) : null;
          return !!(hit && (hit === el || el.contains(hit)));
        };
        const selectedFolder = $('.d-icon.is-selected[data-folder-id]');
        if (selectedFolder && iconVisible(selectedFolder)) {
          e.preventDefault();
          startDesktopFolderRename(selectedFolder.dataset.folderId);
          return;
        }
        const selectedFile = $('.d-icon.is-selected[data-file-id]');
        if (selectedFile && iconVisible(selectedFile)) {
          e.preventDefault();
          startDesktopFileRename(selectedFile.dataset.fileId);
          return;
        }
        const selectedShortcut = $('.d-icon.is-selected[data-shortcut-id]');
        if (selectedShortcut && iconVisible(selectedShortcut)) {
          e.preventDefault();
          startDesktopShortcutRename(selectedShortcut.dataset.shortcutId);
          return;
        }
      }
      if (key === 'Delete' && !inField) {
        const selected = $$('#desktopIcons .d-icon.is-selected');
        const inWindowContext = (e.target instanceof Element && !!e.target.closest('.window')) || !!state.pointerInWindow;
        if (selected.length && !inWindowContext) {
          /* Only act when at least one selected icon is actually visible on the desktop (not hidden or covered). */
          const visible = selected.some((el) => {
            const sr = el.getBoundingClientRect();
            if (!sr.width || !sr.height) return false;
            const hit = document.elementFromPoint(sr.left + sr.width / 2, sr.top + sr.height / 2);
            return !!(hit && (hit === el || el.contains(hit)));
          });
          const removable = selected.some((el) => el.dataset.fileId || el.dataset.folderId || el.dataset.shortcutId);
          if (visible && removable) {
            e.preventDefault();
            trashSelectedDesktopIcons();
            return;
          }
        }
      }
      if (key === 'F5' && !inField) {
        e.preventDefault();
        refreshDesktop();
        return;
      }
      if ((key === 'Enter' || key === ' ') && !inField) {
        const dwMain = e.target instanceof Element ? e.target.closest('.dw-wx-main') : null;
        if (dwMain) { e.preventDefault(); openApp('morrow'); return; }
        const card = e.target instanceof Element ? e.target.closest('.proj-card') : null;
        if (card) {
          e.preventDefault();
          openProject(card.dataset.openProject);
        }
      }
      if ((key === 'ArrowDown' || key === 'ArrowUp') && e.target instanceof Element && e.target.closest('.start-app:not(.cmd-row), .start-rec')) {
        const list = $$('#startMenu .start-app:not(.cmd-row), #startMenu .start-rec');
        const idx = list.indexOf(e.target);
        const next = idx + (key === 'ArrowDown' ? 1 : -1);
        if (idx >= 0 && list[next]) { e.preventDefault(); list[next].focus(); }
      }
    });

    /* Ctrl + ` 窗口切换器：松开修饰键确认；点击卡片确认、悬停切换选中 */
    document.addEventListener('keyup', (e) => {
      if (!winSwitcherState.open) return;
      if (e.key === 'Control' || e.key === 'Meta' || e.key === 'Alt') {
        e.preventDefault();
        commitWinSwitcher();
      }
    });
    const winSwitcherEl = $('#winSwitcher');
    if (winSwitcherEl) {
      winSwitcherEl.addEventListener('click', (e) => {
        const item = e.target instanceof Element ? e.target.closest('[data-ws-index]') : null;
        if (item) {
          winSwitcherState.index = Number(item.dataset.wsIndex) || 0;
          commitWinSwitcher();
        } else if (e.target === winSwitcherEl) cancelWinSwitcher();
      });
      winSwitcherEl.addEventListener('pointerover', (e) => {
        const item = e.target instanceof Element ? e.target.closest('[data-ws-index]') : null;
        if (!item) return;
        const idx = Number(item.dataset.wsIndex);
        if (Number.isFinite(idx) && idx !== winSwitcherState.index) { winSwitcherState.index = idx; renderWinSwitcher(); }
      });
      winSwitcherEl.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    const guestTourEl = $('#guestTour');
    if (guestTourEl) {
      guestTourEl.addEventListener('click', (e) => {
        const btn = e.target instanceof Element ? e.target.closest('[data-guest-tour]') : null;
        if (!btn) return;
        const act = btn.dataset.guestTour;
        if (act === 'next') guestTourStep(1);
        else if (act === 'prev') guestTourStep(-1);
        else if (act === 'exit') {
          try { closeFlyouts(); } catch (err) {}
          guestTourStop({ reopenWorks: true });
          showToast('已结束导览 · 回到作品集', 2200, 'grid');
        }
      });
    }

    /* hidden file picker (touch devices + desktop context menu) */
    const filePicker = $('#filePicker');
    if (filePicker) {
      filePicker.addEventListener('change', () => {
        const picked = Array.from(filePicker.files || []);
        filePicker.value = '';
        if (picked.length) handleIncomingFiles(picked);
      });
    }
    initFileDrop();

    /* outside pointer closes taskbar menu before any stopped click handler runs */
    document.addEventListener('pointerdown', (e) => {
      if (!state.taskbarMenuMode) return;
      const t = e.target;
      if (t instanceof Element && t.closest('#taskbarMenu')) return;
      closeTaskbarMenu();
    }, true);

    /* right click desktop */
    document.addEventListener('contextmenu', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest('.window, .taskbar, .flyout, .snap-flyout, .context-menu, .lock-screen, .power-overlay, .shortcut-guide')) return;
      e.preventDefault();
      if (isGuestMode()) return;
      openContextMenu(e.clientX, e.clientY);
    });

    /* viewport resize */
    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        if (state.taskView) closeTaskView();
        hideTaskbarPreview(true);
        closeContextMenu();
        closeFolderMenu();
        hideSnapFlyout();
        syncSettingsUI();
        layoutDesktopIcons();
        try { syncDeskWidgetPositions(); } catch (err) {}
        if (isMobile()) {
          /* 进入窄屏或横竖屏切换时，把已打开的窗口收进可视安全区（访客模式下自动避开顶栏） */
          state.windows.forEach((rec) => {
            const win = rec.el;
            if (!win || !win.isConnected || win.classList.contains('is-closing')) return;
            cancelWindowFlip(win);
            rec.openedMobile = true;
            setRect(win, mobileRect());
          });
          refreshSeamHandles();
          return;
        }
        state.windows.forEach((rec) => {
          const win = rec.el;
          if (!win || !win.isConnected || win.classList.contains('is-closing')) return;
          cancelWindowFlip(win);
          if (win.classList.contains('is-maximized')) {
            setRect(win, { x: 0, y: 0, w: window.innerWidth, h: usableH() });
            return;
          }
          if (win.dataset.snapped && win._snap) {
            const rect = getSnapRect(win._snap.layout, win._snap.zone);
            if (rect) setRect(win, rect);
            return;
          }
          if (rec.openedMobile) {
            rec.openedMobile = false;
            setRect(win, computeDefaultRect(rec.def));
            return;
          }
          const r = getWinRect(win);
          const w = Math.min(r.w, window.innerWidth - 16);
          const h = Math.min(r.h, usableH() - 8);
          const x = clamp(r.x, 8, Math.max(8, window.innerWidth - w - 8));
          const y = clamp(r.y, 0, Math.max(0, usableH() - h));
          setRect(win, { x, y, w, h });
        });
        refreshSeamHandles();
      });
    });
  }

