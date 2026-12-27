  /* =========================================================
     Init
     ========================================================= */
  function init() {
    applyPrefs(false);
    const guestBoot = isGuestBoot();
    let guestHash = '';
    if (guestBoot) {
      document.documentElement.classList.add('guest-mode');
      const rawHash = location.hash || '';
      const bare = rawHash.replace(/^#\/?/, '').toLowerCase();
      if (bare && bare !== 'guest' && bare !== 'demo' && isManagedDeepLink(rawHash) && /^#(works|about|skills|contact|project\/)/.test(rawHash.toLowerCase())) guestHash = rawHash;
      try {
        const u = new URL(location.href);
        u.searchParams.set('guest', '1');
        u.hash = guestHash;
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (err) {}
    } else {
      openLockScreen('boot');
    }
    renderStartRecommend();
    renderStartResults('');
    initDesktopIcons();
    initShortcutDialog();
    initRecycleConfirmDialog();
    initViewMenu();
    initNewMenu();
    initDesktopFiles();
    syncDesktopRecycleBadge();
    initFlow();
    initMorrow();
    initLumen();
    initOrbit();
    initTaskbarAndFlyouts();
    initStartSearch();
    initClock();
    initCalendar();
    initNotifications();
    initShortcutGuide();
    initWidgetsAndSliders();
    initDeskWidgets();
    initFeatureExtras();
    initLockScreen();
    initGlobalEvents();
    initDawnUI();
    try { armAudioUnlockGesture(); } catch (err) {}
    try { applyLanguage(prefs.lang === 'en' ? 'en' : 'zh', { silent: true }); } catch (err) {}
    try { syncBackupInfo(); maybeRemindBackup(); } catch (err) {}
    try { armAutoPerfWatch(); } catch (err) {}
    const skipLink = document.getElementById('skipLink');
    if (skipLink && !skipLink.__zjsBound) {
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
    }
    updateTaskbar();
    /* 地址栏里带 #works / #project/lumen 之类的深链接时，直接打开对应窗口 */
    const deepOpened = guestBoot ? (guestHash ? openDeepLink(guestHash) : false) : openDeepLink(location.hash);
    state.deepLinkReady = true;
    if (!deepOpened && !isMobile()) {
      openApp('about');
    }
    syncDeepLink();
    document.documentElement.classList.add('app-ready');
    if (prefs.welcome) {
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
