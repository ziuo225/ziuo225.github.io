/* =========================================================
     Boot · 首次进入：类 Windows 启动加载 → 锁屏 → 桌面
     - 启动层由纯 CSS 驱动，HTML 解析期间就能看到，不再闪出未初始化的任务栏/桌面
     - 非访客一律先打开锁屏，等全部初始化完成后再揭开启动层（锁屏以完整不透明状态出现）
     - 初始化步骤彼此隔离，单个模块异常不会把整页卡在启动层
     ========================================================= */
  const BOOT_MIN_MS = 3000; /* 启动动画最短展示 3 秒（从进入页面开始计时） */
  let bootFinishTimer = 0;

  function bootElapsedMs() {
    try {
      if (window.performance && typeof performance.now === 'function') return performance.now();
    } catch (err) {}
    return 0;
  }

  function runInitStep(name, fn) {
    try {
      return fn();
    } catch (err) {
      try { console.error('[ZIUO boot] ' + name + ' 初始化失败', err); } catch (err2) {}
      return undefined;
    }
  }

  function finishBoot() {
    const root = document.documentElement;
    if (!root.classList.contains('is-booting')) return;
    clearTimeout(bootFinishTimer);
    const wait = Math.max(0, BOOT_MIN_MS - bootElapsedMs());
    bootFinishTimer = setTimeout(() => {
      if (!root.classList.contains('is-booting')) return;
      /* 兜底：即使 openLockScreen 意外失败，也在揭幕前把锁屏以完整状态放到启动层下面 */
      if (!root.classList.contains('guest-mode')) {
        const lock = $('#lockScreen');
        if (lock && !lock.classList.contains('is-open') && !lock.classList.contains('is-leaving')) {
          try {
            openLockScreen('boot');
          } catch (err) {
            lock.classList.remove('is-gone', 'is-leaving');
            lock.classList.add('is-open');
            lock.setAttribute('aria-hidden', 'false');
            const os = $('#os');
            if (os) os.setAttribute('inert', '');
            root.classList.add('lock-open');
          }
        }
      }
      root.classList.add('app-ready', 'boot-ready');
      root.classList.remove('is-booting');
      const boot = $('#bootScreen');
      if (boot) boot.setAttribute('aria-hidden', 'true');
      setTimeout(() => { try { root.classList.add('boot-done'); } catch (err) {} }, 700);
    }, wait);
  }

  /* =========================================================
     Init
     ========================================================= */
  function init() {
    const root = document.documentElement;
    runInitStep('applyPrefs', () => applyPrefs(false));
    const guestBoot = runInitStep('isGuestBoot', () => isGuestBoot()) === true;
    let guestHash = '';
    if (guestBoot) {
      root.classList.add('guest-mode');
      runInitStep('guest-url', () => {
        const rawHash = location.hash || '';
        const bare = rawHash.replace(/^#\/?/, '').toLowerCase();
        if (bare && bare !== 'guest' && bare !== 'demo' && isManagedDeepLink(rawHash) && /^#(works|about|skills|contact|project\/)/.test(rawHash.toLowerCase())) guestHash = rawHash;
        try {
          const u = new URL(location.href);
          u.searchParams.set('guest', '1');
          u.hash = guestHash;
          history.replaceState(null, '', u.pathname + u.search + u.hash);
        } catch (err) {}
      });
    } else {
      runInitStep('openLockScreen', () => openLockScreen('boot'));
    }
    /* 锁屏交互先绑定：即使后续某个模块初始化失败，锁屏与访客入口也始终可用 */
    runInitStep('initLockScreen', () => initLockScreen());
    runInitStep('renderStartRecommend', () => renderStartRecommend());
    runInitStep('renderStartResults', () => renderStartResults(''));
    runInitStep('initDesktopIcons', () => initDesktopIcons());
    runInitStep('initShortcutDialog', () => initShortcutDialog());
    runInitStep('initRecycleConfirmDialog', () => initRecycleConfirmDialog());
    runInitStep('initViewMenu', () => initViewMenu());
    runInitStep('initNewMenu', () => initNewMenu());
    runInitStep('initDesktopFiles', () => initDesktopFiles());
    runInitStep('syncDesktopRecycleBadge', () => syncDesktopRecycleBadge());
    runInitStep('initFlow', () => initFlow());
    runInitStep('initMorrow', () => initMorrow());
    runInitStep('initLumen', () => initLumen());
    runInitStep('initOrbit', () => initOrbit());
    runInitStep('initTaskbarAndFlyouts', () => initTaskbarAndFlyouts());
    runInitStep('initStartSearch', () => initStartSearch());
    runInitStep('initClock', () => initClock());
    runInitStep('initCalendar', () => initCalendar());
    runInitStep('initNotifications', () => initNotifications());
    runInitStep('initShortcutGuide', () => initShortcutGuide());
    runInitStep('initWidgetsAndSliders', () => initWidgetsAndSliders());
    runInitStep('initDeskWidgets', () => initDeskWidgets());
    runInitStep('initFeatureExtras', () => initFeatureExtras());
    runInitStep('initGlobalEvents', () => initGlobalEvents());
    runInitStep('initDawnUI', () => initDawnUI());
    runInitStep('armAudioUnlockGesture', () => armAudioUnlockGesture());
    runInitStep('applyLanguage', () => applyLanguage(prefs.lang === 'en' ? 'en' : 'zh', { silent: true }));
    runInitStep('backup', () => { syncBackupInfo(); maybeRemindBackup(); });
    runInitStep('armAutoPerfWatch', () => armAutoPerfWatch());
    runInitStep('skipLink', () => {
      const skipLink = document.getElementById('skipLink');
      if (!skipLink || skipLink.__zjsBound) return;
      skipLink.__zjsBound = true;
      skipLink.addEventListener('click', (e) => {
        e.preventDefault();
        const focusFirst = () => {
          const active = document.querySelector('.window.is-active') || document.querySelector('.window');
          if (!active) { openApp('about'); setTimeout(focusFirst, 260); return; }
          const body = active.querySelector('.win-body');
          if (body) { body.setAttribute('tabindex', '-1'); try { body.focus({ preventScroll: true }); } catch (err) {} }
        };
        focusFirst();
      });
    });
    runInitStep('updateTaskbar', () => updateTaskbar());
    /* 地址栏里带 #works / #project/lumen 之类的深链接时，直接打开对应窗口 */
    let deepOpened = false;
    runInitStep('openDeepLink', () => {
      deepOpened = guestBoot ? (guestHash ? openDeepLink(guestHash) : false) : openDeepLink(location.hash);
    });
    state.deepLinkReady = true;
    if (!deepOpened && !isMobile()) runInitStep('openApp(about)', () => openApp('about'));
    runInitStep('syncDeepLink', () => syncDeepLink());
    root.classList.add('app-ready');
    finishBoot();
    if (prefs && prefs.welcome) {
      setTimeout(() => {
        const toastEl = $('#toast');
        if (toastEl && toastEl.classList.contains('is-visible')) return;
        const lockNow = $('#lockScreen');
        if (lockNow && lockNow.classList.contains('is-open')) return;
        if (isGuestMode()) { showToast('欢迎来到朱嘉硕的作品空间 · 访客展示模式开放 7 件作品，个人应用已隐藏', 4200, 'sparkles'); return; }
        showToast(isMobile() ? '欢迎来到 ZIUO OS 11 · 点按图标开始探索' : '欢迎回来，朱嘉硕 · 双击打开 · 拖动图标自由摆放 · 空白处拖动框选', 4200, 'sparkles');
      }, 1100);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();