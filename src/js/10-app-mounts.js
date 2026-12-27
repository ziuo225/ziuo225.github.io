  /* =========================================================
     App mounts
     ========================================================= */
  function applyWorksFilter(el) {
    if (!el) return;
    const filter = state.works.filter;
    const query = state.works.query.trim().toLowerCase();
    let visible = 0;
    $$('.proj-card', el).forEach((card) => {
      const project = PROJECTS.find((p) => p.id === card.dataset.openProject);
      if (!project) return;
      const haystack = [project.title, project.subtitle, project.category, project.desc, project.tags.join(' '), project.tools.join(' '), project.id].join(' ').toLowerCase();
      const matchFilter = filter === 'all' || project.categoryKey === filter;
      const matchQuery = !query || haystack.includes(query);
      const show = matchFilter && matchQuery;
      card.classList.toggle('is-hiding', !show);
      if (show) visible += 1;
    });
    const empty = $('#worksEmpty', el);
    if (empty) empty.classList.toggle('is-visible', visible === 0);
    const cat = CATEGORIES.find((c) => c.key === filter) || CATEGORIES[0];
    const crumb = $('#worksCrumb', el);
    const count = $('#worksCount', el);
    if (crumb) crumb.textContent = query ? `${cat.label} · 搜索` : cat.label;
    if (count) count.textContent = `${visible} 个项目`;
    $$('[data-filter-btn]', el).forEach((btn) => {
      const on = btn.dataset.filterBtn === filter;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
  }

  function mountWorks(el) {
    const explorer = $('#explorer', el);
    if (!explorer) return;
    explorer.dataset.view = state.works.view;
    const search = $('#worksSearch', el);
    const wrap = $('#worksSearchWrap', el);
    if (search && wrap) {
      search.value = state.works.query || '';
      wrap.classList.toggle('has-value', !!state.works.query);
      search.addEventListener('input', () => {
        state.works.query = search.value;
        wrap.classList.toggle('has-value', search.value.length > 0);
        applyWorksFilter(el);
      });
      search.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && search.value) {
          e.stopPropagation();
          search.value = '';
          state.works.query = '';
          wrap.classList.remove('has-value');
          applyWorksFilter(el);
        }
      });
    }
    const clearSearch = $('#worksSearchClear', el);
    if (clearSearch) {
      clearSearch.addEventListener('click', () => {
        if (!search) return;
        search.value = '';
        state.works.query = '';
        wrap.classList.remove('has-value');
        applyWorksFilter(el);
        search.focus();
      });
    }
    $$('[data-filter-btn]', el).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.works.filter = btn.dataset.filterBtn;
        applyWorksFilter(el);
      });
    });
    $$('[data-view-btn]', el).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.works.view = btn.dataset.viewBtn;
        explorer.dataset.view = state.works.view;
        $$('[data-view-btn]', el).forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
    applyWorksFilter(el);
  }

  function mountSkills(el) {
    const svg = $('#radarSvg', el);
    const readout = $('#radarReadout', el);
    const rows = $$('.skill-row', el);
    if (!svg) return;
    const cx = 180, cy = 154, R = 90, labelR = 117;
    let active = -1;
    let pinned = -1;
    let progress = 0;
    let polygon = null;
    let dots = [];
    let labels = [];

    const point = (index, radius) => {
      const angle = -Math.PI / 2 + index * Math.PI / 3;
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    };

    svg.innerHTML = '';
    const defs = svgEl('defs');
    const strokeGrad = svgEl('linearGradient', { id: 'radarStroke', gradientUnits: 'userSpaceOnUse', x1: '90', y1: '60', x2: '285', y2: '248' });
    strokeGrad.append(svgEl('stop', { offset: '0', 'stop-color': '#0b0c0e' }), svgEl('stop', { offset: '1', 'stop-color': '#5d6168' }));
    const fillGrad = svgEl('linearGradient', { id: 'radarFill', gradientUnits: 'userSpaceOnUse', x1: '90', y1: '60', x2: '285', y2: '248' });
    fillGrad.append(svgEl('stop', { offset: '0', 'stop-color': '#0b0c0e', 'stop-opacity': '.3' }), svgEl('stop', { offset: '1', 'stop-color': '#a7abb2', 'stop-opacity': '.08' }));
    defs.append(strokeGrad, fillGrad);
    svg.append(defs);

    [0.2, 0.4, 0.6, 0.8, 1].forEach((ratio, idx) => {
      const points = SKILLS.map((_, i) => {
        const p = point(i, R * ratio);
        return p[0].toFixed(2) + ',' + p[1].toFixed(2);
      }).join(' ');
      svg.append(svgEl('polygon', {
        points, fill: idx === 4 ? 'var(--card)' : 'none', stroke: 'var(--radar-grid)', 'stroke-width': idx === 4 ? '1.25' : '1'
      }));
    });
    SKILLS.forEach((_, i) => {
      const p = point(i, R);
      svg.append(svgEl('line', { x1: cx, y1: cy, x2: p[0].toFixed(2), y2: p[1].toFixed(2), stroke: 'var(--radar-axis)', 'stroke-width': '1' }));
    });

    const zero = SKILLS.map((_, i) => { const p = point(i, 0.01); return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ');
    polygon = svgEl('polygon', {
      points: zero, fill: 'url(#radarFill)', stroke: 'url(#radarStroke)', 'stroke-width': '2.4', 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
    });
    svg.append(polygon);

    dots = [];
    labels = [];
    SKILLS.forEach((item, i) => {
      const lp = point(i, labelR);
      let anchor = 'middle', dx = 0, dy = 4;
      if (i === 0) { dy = -8; }
      else if (i === 1) { anchor = 'start'; dx = 6; dy = 4; }
      else if (i === 2) { anchor = 'start'; dx = 6; dy = 13; }
      else if (i === 3) { dy = 19; }
      else if (i === 4) { anchor = 'end'; dx = -6; dy = 13; }
      else if (i === 5) { anchor = 'end'; dx = -6; dy = 4; }
      const text = svgEl('text', {
        x: (lp[0] + dx).toFixed(1), y: (lp[1] + dy).toFixed(1), 'text-anchor': anchor, 'font-size': '11.5', 'font-weight': '700', fill: 'var(--radar-label)'
      });
      text.textContent = item.short;
      svg.append(text);
      labels.push(text);

      const dot = svgEl('circle', {
        cx: cx, cy: cy, r: '3.8', fill: 'var(--bg-2)', stroke: 'var(--text)', 'stroke-width': '2.2'
      });
      svg.append(dot);
      dots.push(dot);
    });

    function draw(prog, index) {
      progress = prog;
      active = index;
      const points = SKILLS.map((skill, i) => {
        const p = point(i, R * (skill.value / 100) * prog);
        return p[0].toFixed(2) + ',' + p[1].toFixed(2);
      });
      polygon.setAttribute('points', points.join(' '));
      dots.forEach((dot, i) => {
        const p = point(i, R * (SKILLS[i].value / 100) * prog);
        dot.setAttribute('cx', p[0].toFixed(2));
        dot.setAttribute('cy', p[1].toFixed(2));
        dot.setAttribute('r', i === index ? '5.6' : '3.8');
        dot.setAttribute('fill', i === index ? 'var(--text)' : 'var(--bg-2)');
        dot.setAttribute('stroke-width', i === index ? '2.8' : '2.2');
      });
      labels.forEach((label, i) => {
        label.setAttribute('fill', i === index ? 'var(--radar-label-active)' : 'var(--radar-label)');
        label.setAttribute('font-size', i === index ? '12.5' : '11.5');
      });
    }

    function updateReadout(index) {
      rows.forEach((row, i) => row.classList.toggle('is-active', i === index));
      if (!readout) return;
      if (index < 0) {
        readout.innerHTML = '悬停 / 点击条目<br>查看对应维度';
      } else {
        const skill = SKILLS[index];
        readout.innerHTML = `<b>${skill.name} · ${skill.value}</b><small>${skill.desc}</small>`;
      }
    }

    function setActive(index) {
      draw(progress || 1, index);
      updateReadout(index);
    }

    rows.forEach((row, i) => {
      row.addEventListener('mouseenter', () => setActive(i));
      row.addEventListener('mouseleave', () => setActive(pinned));
      row.addEventListener('focus', () => setActive(i));
      row.addEventListener('blur', () => setActive(pinned));
      row.addEventListener('click', () => {
        pinned = pinned === i ? -1 : i;
        setActive(pinned);
      });
    });

    const reduce = !prefs.motion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      draw(1, -1);
    } else {
      const start = performance.now();
      const duration = 820;
      const step = (now) => {
        if (!svg.isConnected) return;
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        draw(eased, active);
        if (t < 1) requestAnimationFrame(step);
      };
      draw(0.001, -1);
      requestAnimationFrame(step);
    }
  }

  function mountContact(el) {
    const form = $('#contactForm', el);
    const success = $('.ct-success', el);
    if (!form || !success) return;
    let lastDraft = null;
    const draftText = (d) => `给朱嘉硕的信\n称呼：${d.name}\n联系方式：${d.email}\n\n${d.message}\n\n—— 写于 ZIUO OS 11 · ${new Date().toLocaleString('zh-CN', { hour12: false })}`;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameField = form.elements['name'];
      const emailField = form.elements['email'];
      const messageField = form.elements['message'];
      const nameOK = nameField.value.trim().length > 0;
      const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailField.value.trim());
      const messageOK = messageField.value.trim().length > 0;
      const checks = [[nameField, nameOK], [emailField, emailOK], [messageField, messageOK]];
      let firstInvalid = null;
      checks.forEach(([field, ok]) => {
        const label = field.closest('label');
        if (label) label.classList.toggle('is-invalid', !ok);
        if (!ok && !firstInvalid) firstInvalid = field;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        showToast('请先把信息填写完整，再发送消息', 2600, 'info');
        return;
      }
      lastDraft = { name: nameField.value.trim(), email: emailField.value.trim(), message: messageField.value.trim() };
      const title = success.querySelector('h3');
      if (title) title.textContent = prefs.lang === 'en' ? `Letter is ready, ${lastDraft.name}.` : `信已生成，${lastDraft.name}。`;
      const saveBtn = success.querySelector('[data-action="save-letter"]');
      if (saveBtn) { saveBtn.disabled = false; const sp = saveBtn.querySelector('span'); if (sp) sp.textContent = '存到记事本'; }
      const subject = `来自个人空间的来信 · ${lastDraft.name}`;
      const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draftText(lastDraft))}`;
      const mailLink = success.querySelector('#ctOpenMail');
      if (mailLink) mailLink.setAttribute('href', mailto);
      form.hidden = true;
      success.hidden = false;
      /* 主路径：先把信件复制到剪贴板，用户直接去 QQ 邮箱粘贴即可，不依赖系统是否配置邮件客户端 */
      copyText(draftText(lastDraft));
      showToast('信件已生成并复制 · 去 QQ 邮箱粘贴发送给 ' + EMAIL, 3600, 'mail');
    });
    form.addEventListener('input', (e) => {
      const label = e.target.closest('label');
      if (label && label.classList.contains('is-invalid')) label.classList.remove('is-invalid');
    });
    el.addEventListener('click', (e) => {
      const btn = e.target instanceof Element ? e.target.closest('[data-action]') : null;
      if (!btn) return;
      const act = btn.dataset.action;
      if (act === 'copy-letter') {
        if (!lastDraft) { showToast('先写一封信，再复制内容', 2000, 'info'); return; }
        copyText(draftText(lastDraft));
        showToast('信件内容已复制到剪贴板', 2400, 'copy');
      } else if (act === 'download-letter') {
        if (!lastDraft) { showToast('先写一封信，再下载 .eml 文件', 2000, 'info'); return; }
        const subject = `来自个人空间的来信 · ${lastDraft.name}`;
        const encodedSubject = '=?UTF-8?B?' + b64Utf8(subject) + '?=';
        const eml = [
          'To: ' + EMAIL,
          'Subject: ' + encodedSubject,
          'Date: ' + new Date().toUTCString(),
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset=UTF-8',
          'Content-Transfer-Encoding: 8bit',
          '',
          draftText(lastDraft),
          ''
        ].join('\r\n');
        try {
          downloadTextFile('给朱嘉硕的信.eml', eml, 'message/rfc822');
          showToast('已下载 .eml 文件 · 双击即可用邮件客户端打开', 3000, 'download');
        } catch (err) {
          showToast('下载失败，请改用复制信件或存到记事本', 2600, 'info');
        }
      } else if (act === 'save-letter') {
        if (!lastDraft) { showToast('先写一封信，再存到记事本', 2000, 'info'); return; }
        const st = ensureNotesStore();
        const now = Date.now();
        const note = {
          id: npUid(), title: ('给朱嘉硕的信 · ' + lastDraft.name).slice(0, 40),
          content: draftText(lastDraft), createdAt: now, updatedAt: now
        };
        st.notes.unshift(note);
        st.activeId = note.id;
        st.notes = st.notes.slice(0, 40);
        saveNotesNow();
        btn.disabled = true;
        const sp = btn.querySelector('span'); if (sp) sp.textContent = '已保存到记事本';
        // 如果记事本窗口正开着，让它立即刷新到新草稿
        const npWin = Object.values(state.windows || {}).find((w) => w && w.app === 'notepad');
        if (npWin && npWin.el) { try { npRerender(npWin.el, false); } catch (err) {} }
        else { try { openApp('notepad'); } catch (err) {} }
        showToast('已保存到记事本 · 可继续编辑或导出', 3000, 'notepad');
      } else if (act === 'reset-contact') {
        lastDraft = null;
        form.hidden = false;
        success.hidden = true;
        const saveBtn = success.querySelector('[data-action="save-letter"]');
        if (saveBtn) { saveBtn.disabled = false; const sp = saveBtn.querySelector('span'); if (sp) sp.textContent = '存到记事本'; }
        try { form.elements['message'].focus({ preventScroll: true }); } catch (err) {}
      }
    });
  }

  function mountSettings(el, win) {
    $$('[data-set-tab]', el).forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.setTab;
        $$('[data-set-tab]', el).forEach((b) => b.classList.toggle('is-active', b === btn));
        $$('.set-pane', el).forEach((pane) => pane.classList.toggle('is-active', pane.dataset.pane === tab));
        const main = $('.set-main', el);
        if (main) main.scrollTop = 0;
        if (tab === 'data') { try { renderDataPanel(); } catch (err) {} }
        if (win) {
          const sub = $('.win-sub', win);
          const names = { personal: '个性化', system: '系统', data: '数据', about: '关于本机' };
          if (sub) sub.textContent = names[tab] || '个性化';
        }
        syncSettingsUI();
      });
    });
    const opacityRange = $('#tbOpacityRange', el);
    if (opacityRange) {
      const onOpacityInput = () => {
        const raw = Number(opacityRange.value);
        prefs.taskbarTransparency = clamp(Math.round(Number.isFinite(raw) ? raw : taskbarTransparencyDefault()), 0, 100);
        applyTaskbarOpacity();
        queueSavePrefs();
      };
      opacityRange.addEventListener('input', onOpacityInput);
      opacityRange.addEventListener('change', () => { flushPrefs(); });
      /* 双击滑杆快速回到当前模式的默认透明度 */
      opacityRange.addEventListener('dblclick', () => {
        prefs.taskbarTransparency = null;
        applyTaskbarOpacity();
        savePrefs();
        if (prefsSaveTimer) { clearTimeout(prefsSaveTimer); prefsSaveTimer = null; }
        showToast('任务栏透明度已恢复为当前模式默认值', 2100, 'layers');
      });
    }
    const bgPicker = $('#wpBgPicker', el);
    if (bgPicker) {
      bgPicker.addEventListener('change', () => {
        const file = bgPicker.files && bgPicker.files[0];
        bgPicker.value = '';
        if (file) handleWallpaperPick(file);
      });
    }
    el.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const clearBtn = target.closest('[data-data-clear]');
      if (clearBtn) {
        e.preventDefault();
        if (clearBtn.disabled) return;
        clearBtn.disabled = true;
        Promise.resolve(clearDataCategory(clearBtn.dataset.dataClear)).catch(() => { clearBtn.disabled = false; });
        return;
      }
      const restoreBtn = target.closest('[data-data-restore]');
      if (restoreBtn) {
        e.preventDefault();
        restoreDataSnapshot(Number(restoreBtn.dataset.dataRestore) || 0);
      }
    });
    syncSettingsUI();
  }

  function mountTerminal(el, win) {
    const screen = $('#termScreen', el);
    const input = $('#termInput', el);
    if (!screen || !input) return;
    const TERM_HISTORY_KEY = 'zjs-win11-term-history';
    let history = [];
    try {
      const savedHist = JSON.parse(localStorage.getItem(TERM_HISTORY_KEY) || '[]');
      if (Array.isArray(savedHist)) history = savedHist.filter((x) => typeof x === 'string' && x.trim()).slice(-40);
    } catch (err) { history = []; }
    let historyIndex = history.length;
    const termSaveHistory = () => { try { localStorage.setItem(TERM_HISTORY_KEY, JSON.stringify(history.slice(-40))); } catch (err) {} };
    const promptHTML = '<span class="tp">ZIUO@studio ~ %</span>';

    const scrollBottom = () => { screen.scrollTop = screen.scrollHeight; };
    const print = (html, cls) => {
      const line = document.createElement('div');
      line.className = 'term-line' + (cls ? ' ' + cls : '');
      line.innerHTML = html;
      screen.appendChild(line);
      scrollBottom();
    };
    const printBanner = () => {
      const banner = document.createElement('div');
      banner.className = 'term-line term-banner';
      banner.textContent = 'ZIUO Terminal · zsh 5.9';
      screen.appendChild(banner);
      print('<span class="term-dim">输入 help 查看可用命令，或输入 open works 打开作品集。</span>');
    };

    const themeNames = { light: '晨雾白', dusk: '午夜墨色' };
    const projectNames = PROJECTS.map((p) => `${p.id.padEnd(7, ' ')} ${p.title}`).join('<br>');

    function run(raw) {
      const cmd = raw.trim();
      print(`${promptHTML} <span class="term-bright">${esc(cmd)}</span>`, 'cmd');
      input.value = '';
      if (!cmd) return;
      history.push(cmd);
      historyIndex = history.length;
      termSaveHistory();
      const parts = cmd.split(/\s+/);
      const name = parts[0].toLowerCase();
      const arg = parts.slice(1).join(' ');
      const argLower = arg.toLowerCase();

      if (name === 'clear' || name === 'cls') { screen.innerHTML = ''; return; }

      if (name === 'help') {
        print(`<div class="term-list">
          <span><b>help</b><em>查看可用命令</em></span>
          <span><b>whoami</b><em>关于我</em></span>
          <span><b>neofetch</b><em>系统信息</em></span>
          <span><b>ls</b><em>列出概念作品</em></span>
          <span><b>open &lt;名称&gt;</b><em>打开应用或作品，例如 open works / open lumen</em></span>
          <span><b>theme light | dark</b><em>切换晨雾白 / 午夜墨色</em></span>
          <span><b>weather [城市]</b><em>查询真实实时天气：weather 西安；无缓存时自动打开 Morrow 拉取</em></span>
          <span><b>focus [25|50|pause|reset|status]</b><em>直接开始/控制一轮专注，例如 focus 25</em></span>
          <span><b>todo add &lt;内容&gt; / list / done &lt;序号&gt;</b><em>管理 Flow 今日待办</em></span>
          <span><b>calc &lt;算式&gt;</b><em>安全本地计算，例如 calc (128+256)/3</em></span>
          <span><b>status</b><em>桌面、专注与学习状态速览</em></span>
          <span><b>note &lt;内容&gt;</b><em>把一句话速记保存到记事本</em></span>
          <span><b>skills</b><em>查看能力图谱</em></span>
          <span><b>date / echo / history</b><em>日期、回显、命令历史（跨会话保存）</em></span>
          <span><b>Tab</b><em>补全命令、应用名、作品与城市</em></span>
          <span><b>clear / exit</b><em>清屏 / 关闭终端窗口</em></span>
        </div>`);
        return;
      }
      if (name === 'whoami') {
        print('<span class="term-bright">朱嘉硕</span> · 软件技术专业 · 大一在读 · 河北邢台');
        print('<span class="term-dim">把好奇心写成代码，把想法做成能被看见的作品。</span>');
        return;
      }
      if (name === 'ls' || name === 'works') {
        print(`<span class="term-dim">概念作品 / projects</span><div class="term-list">${PROJECTS.map((p) => `<span><b>${p.id}</b><em>${esc(p.title)} · ${esc(p.category)}</em></span>`).join('')}</div>`);
        return;
      }
      if (name === 'open') {
        if (!arg) { print('<span class="term-err">用法：open &lt;应用或作品名&gt;，例如 open works、open lumen</span>'); return; }
        if (APP_ALIASES[argLower]) {
          const target = APP_ALIASES[argLower];
          print(`<span class="term-dim">正在打开 ${esc(APPS[target].name)}…</span>`);
          openApp(target);
          return;
        }
        const project = PROJECTS.find((p) => p.id === argLower || p.title.toLowerCase().includes(argLower));
        if (project) {
          print(`<span class="term-dim">正在打开作品 ${esc(project.title)}…</span>`);
          openProject(project.id);
          return;
        }
        print(`<span class="term-err">找不到 “${esc(arg)}”。试试 open works、open settings，或 ls 查看作品。</span>`);
        return;
      }
      if (name === 'theme' || name === 'mode') {
        const target = (argLower === 'dark' || argLower === 'dusk' || argLower === 'night') ? 'dusk' : (argLower === 'light' || argLower === 'day') ? 'light' : null;
        if (!target) { print(`<span class="term-dim">用法：theme light | dark（当前：${themeNames[prefs.theme]}）</span>`); return; }
        setTheme(target);
        print(`<span class="term-dim">主题已切换为 ${themeNames[target]}。</span>`);
        return;
      }
      if (name === 'neofetch') {
        const now = new Date();
        print(`<span class="term-bright">      ██████╗
     ╚══██╔══╝
        ██║
        ██║
     ██████╗
     ╚═════╝</span>`);
        print(`<div class="term-out">
          <span>ZIUO@studio</span><span>朱嘉硕的个人空间</span>
          <span>OS</span><span>ZIUO OS 11 · Windows 11 Concept</span>
          <span>Host</span><span>ZIUO-SURFACE · 机械革命 蛟龙系列</span>
          <span>CPU</span><span>AMD Ryzen 9 9955HX（16 核 32 线程）</span>
          <span>GPU</span><span>NVIDIA GeForce RTX 5060 Laptop GPU</span>
          <span>Kernel</span><span>HTML + CSS + vanilla JS（单文件）</span>
          <span>Uptime</span><span>大一在读 · 软件技术专业</span>
          <span>Shell</span><span>zsh 5.9 · 网页终端</span>
          <span>Resolution</span><span>${window.innerWidth} × ${window.innerHeight}</span>
          <span>Theme</span><span>${themeNames[prefs.theme]} · ${currentWallpaperName()}壁纸</span>
          <span>Memory</span><span>16 GB DDR5 · 5600 MHz</span>
          <span>Storage</span><span>约 1 TB（C: 300 GB / D: 652 GB）</span>
          <span>Projects</span><span>7 个可体验作品 · 持续增加</span>
        </div>`);
        void now;
        return;
      }
      if (name === 'date') {
        const now = new Date();
        print(`${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())} · ${WEEK_FULL[now.getDay()]}`);
        return;
      }
      if (name === 'weather') {
        const q = argLower.trim();
        let city = q ? (morrowEntry(q) || MORROW_ENTRIES.find((e) => e.key === q || (e.hay || '').includes(q))) : (morrowEntry(morrowState.city) || MORROW_ENTRIES[0]);
        if (!city) { print('<span class="term-err">找不到这个城市。试试 weather 西安，或 open morrow 在地图面板里查找。</span>'); return; }
        let raw = (morrowState.city === city.key && morrowData) ? morrowData : morrowCached(city.key, 7 * 24 * 3600 * 1000);
        if (!raw) {
          print(`<span class="term-dim">本地还没有 ${esc(city.full || city.name)} 的真实实时缓存，正在打开 Morrow 拉取 Open-Meteo 数据…</span>`);
          if (!morrowState.city || morrowState.city !== city.key) pickMorrowCity(city.key);
          else openApp('morrow');
          print(`<span class="term-dim">打开后再次执行 weather ${esc(city.name)} 即可查看。</span>`);
          return;
        }
        const curW = raw.current || {}, dayW = (raw.days && raw.days[0]) || {}, condW = morrowCondition(curW.code);
        const rangeW = Number.isFinite(Number(dayW.min)) && Number.isFinite(Number(dayW.max)) ? `${Math.round(dayW.min)}° ~ ${Math.round(dayW.max)}°C` : '--';
        const upd = new Date(Number(raw.fetchedAt) || Date.now());
        print(`<span class="term-bright">${esc(city.full || city.name)}</span> · ${esc(condW.name)} <span class="term-dim">${Math.round(Number(curW.temp))}°C · 体感 ${Math.round(Number(curW.feels))}°</span>`);
        print(`<div class="term-out"><span>今日范围</span><span>${esc(rangeW)}</span><span>湿度 / 风</span><span>${Number.isFinite(Number(curW.humidity)) ? Math.round(Number(curW.humidity)) + '%' : '--'} · ${Number.isFinite(Number(curW.wind)) ? Math.round(Number(curW.wind)) + ' km/h' : '--'}</span><span>降水概率</span><span>${dayW.pop == null ? '--' : dayW.pop + '%'}</span><span>数据更新时间</span><span>${pad2(upd.getHours())}:${pad2(upd.getMinutes())} · Open-Meteo 真实数据</span></div>`);
        if (Array.isArray(raw.minutely) && raw.minutely.length) {
          const baseMs = Date.parse(curW.time) || Date.now();
          const upcoming = raw.minutely.filter((m) => Number.isFinite(m.ts) && m.ts >= baseMs - 20 * 60000).slice(0, 8);
          const maxP = upcoming.reduce((a, m) => Math.max(a, Number(m.prob) || 0), 0);
          const wet = upcoming.find((m) => (Number(m.prob) || 0) >= 50 || (Number(m.precip) || 0) >= 0.1);
          print(`<span class="term-dim">未来 2 小时：${wet ? '预计 ' + esc(wet.time) + ' 前后可能有降水，最高概率 ' + maxP + '%' : '无明显降水，最高概率 ' + maxP + '%'}（minutely_15）</span>`);
        }
        print('<span class="term-dim">输入 open morrow 打开完整天气、未来 2 小时降水柱图与全国视图。</span>');
        return;
      }
      if (name === 'focus') {
        const sub = argLower.trim();
        const mins = Number(sub.replace(/m$/, ''));
        if (sub === 'pause') { pauseFlowTimer(); print('<span class="term-dim">Flow 已暂停 · 免打扰与静音已按设置恢复。</span>'); return; }
        if (sub === 'reset') { resetFlowTimer(); print('<span class="term-dim">Flow 已重置。</span>'); return; }
        if (sub === 'status') {
          print(`<span class="term-bright">Flow 状态</span> · ${flowState.running ? '进行中' : '空闲'} · ${flowState.mode === 'focus' ? '专注' : flowState.mode === 'long' ? '长休息' : '短休息'} ${formatFlowTime(flowState.remainingMs)} · 今日已完成 ${flowState.completed}/${flowState.goal} 轮`);
          return;
        }
        let targetMin = 0, targetMode = 'focus';
        if (sub === '' || sub === 'start' || sub === '25') targetMin = 25;
        else if (sub === '5' || sub === 'short') { targetMin = 5; targetMode = 'short'; }
        else if (sub === '15' || sub === 'long') { targetMin = 15; targetMode = 'long'; }
        else if (Number.isFinite(mins) && mins > 0) { print('<span class="term-err">终端支持标准番茄时长：focus 25（专注）、focus 5（短休息）、focus 15（长休息）。自定义时长请点任务栏 Flow 徽标打开面板。</span>'); return; }
        if (!targetMin) { print('<span class="term-err">用法：focus 25 | focus 5 | focus 15 | focus pause | focus reset | focus status</span>'); return; }
        if (flowState.running) { print('<span class="term-dim">已有一轮专注在进行；输入 focus pause 可以先暂停。</span>'); openApp('flow'); return; }
        flowState.mode = targetMode;
        flowState.remainingMs = targetMin * 60000;
        startFlowTimer();
        openApp('flow');
        print(`<span class="term-bright">已开始 ${targetMin} 分钟${targetMode === 'focus' ? '专注' : '休息'}</span> · 任务「${esc(flowState.task || '自由专注')}」${targetMode === 'focus' && flowState.autoDnd !== false ? ' · 自动免打扰' : ''}${targetMode === 'focus' && flowState.autoMute !== false ? ' · 自动静音' : ''}`);
        return;
      }
      if (name === 'todo') {
        const m = arg.match(/^(\w+)\s*([\s\S]*)$/);
        const action = m ? m[1].toLowerCase() : 'list', rest = m ? m[2].trim() : '';
        if (!Array.isArray(flowState.tasks)) flowState.tasks = [];
        if (action === 'add') {
          if (!rest) { print('<span class="term-err">用法：todo add 复习闭包，二十个单词…</span>'); return; }
          if (flowState.tasks.length >= 8) { print('<span class="term-err">Flow 今日任务最多 8 项，先完成眼前的吧。</span>'); return; }
          const text = rest.replace(/\s+/g, ' ').slice(0, 34);
          flowState.tasks.push({ id: 'ft-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5), text, done: false, rounds: 0, focusMin: 0 });
          saveFlowState(); try { afterFlowTasksChanged(); } catch (err) {}
          print(`<span class="term-bright">已加入 Flow 今日待办</span> · ${esc(text)}`);
          return;
        }
        if (action === 'done') {
          const idx = parseInt(rest, 10);
          const t = flowState.tasks[idx - 1];
          if (!t) { print('<span class="term-err">找不到第 ' + esc(rest || '?') + ' 项，先输入 todo list 查看编号。</span>'); return; }
          t.done = true; saveFlowState(); try { afterFlowTasksChanged(); } catch (err) {}
          print(`<span class="term-bright">已完成</span> · ${esc(t.text)}`);
          return;
        }
        if (action === 'clear') {
          flowState.tasks = flowState.tasks.filter((t) => !t.done);
          saveFlowState(); try { afterFlowTasksChanged(); } catch (err) {}
          print('<span class="term-dim">已清除所有已完成待办。</span>');
          return;
        }
        if (flowState.tasks.length) {
          print('<div class="term-list">' + flowState.tasks.map((t, i) => `<span><b>${i + 1}. ${t.done ? '✓' : '○'} ${esc(t.text)}</b><em>${t.rounds ? t.rounds + ' 轮 · ' : ''}${t.done ? '已完成' : '待办'}</em></span>`).join('') + '</div>');
        } else print('<span class="term-dim">Flow 待办清单是空的。用 todo add &lt;内容&gt; 添加第一项。</span>');
        return;
      }
      if (name === 'calc') {
        const expr = arg.trim();
        if (!expr) { print('<span class="term-err">用法：calc &lt;算式&gt;，例如 calc (128+256)/3 或 calc 2^10</span>'); return; }
        if (!/^[0-9+\-*/().%\s^]+$/.test(expr)) { print('<span class="term-err">只支持数字与 + - * / % ( ) ^ 运算符。</span>'); return; }
        try {
          const jsExpr = expr.replace(/\^/g, '**');
          const val = Function('"use strict"; return (' + jsExpr + ');')();
          if (typeof val !== 'number' || !Number.isFinite(val)) throw new Error('NaN');
          print(`<span class="term-bright">${esc(expr)} = ${esc(String(Math.round(val * 1e10) / 1e10))}</span>`);
        } catch (err) { print('<span class="term-err">算式无法计算，请检查括号或除数是否为 0。</span>'); }
        return;
      }
      if (name === 'status') {
        const now = new Date();
        const flowMin = Math.ceil(Math.max(0, flowState.remainingMs) / 60000);
        const lumenDone = (lumenState.tasks || []).filter((t) => t.done).length;
        const lumenAll = (lumenState.tasks || []).length;
        const reviewDone = Object.keys(lumenState.recall || {}).length;
        print('<span class="term-bright">ZIUO OS · 此刻状态</span>');
        const winList = Array.from(document.querySelectorAll('.window')).map((w) => w.dataset.app).filter(Boolean);
        print(`<div class="term-out">
          <span>时间</span><span>${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}</span>
          <span>打开的应用</span><span>${winList.length ? winList.length + ' 个' : '当前只开着终端'}</span>
          <span>Flow 专注</span><span>${flowState.running ? '进行中 · 还剩约 ' + flowMin + ' 分钟' : (flowState.completed ? '今日已完成 ' + flowState.completed + ' 轮' : '准备开始第 1 轮')}${flowState.ambient !== 'none' ? ' · 声景：' + FLOW_AMBIENT_NAMES[flowState.ambient] : ''}</span>
          <span>Lumen 学习</span><span>今日任务 ${lumenDone}/${lumenAll} · 闪卡已复习 ${reviewDone}/${LUMEN_RECALL_CARDS.length}</span>
          <span>能力自评</span><span>${SKILLS.length} 个维度 · 平均 ${Math.round(SKILLS.reduce((a, x) => a + x.value, 0) / Math.max(1, SKILLS.length))}%</span>
          <span>本地数据</span><span>约 ${(zjsStorageBytes() / 1024).toFixed(1)} KB · 只保存在当前浏览器</span>
        </div>`);
        return;
      }
      if (name === 'note') {
        const text = arg.trim();
        if (!text) { print('<span class="term-err">用法：note &lt;内容&gt;，例如 note 明天下午三点讨论作品集</span>'); return; }
        const st = ensureNotesStore();
        const now = Date.now();
        const title = npTitleFromContent(text).slice(0, 40) || '终端速记';
        const note = { id: npUid(), title, content: text + '\n\n—— 来自终端速记 · ' + now.toLocaleString('zh-CN', { hour12: false }), createdAt: now, updatedAt: now };
        st.notes.unshift(note);
        st.activeId = note.id;
        st.notes = st.notes.slice(0, 40);
        saveNotesNow();
        const npWin = Object.values(state.windows || {}).find((w) => w && w.app === 'notepad');
        if (npWin && npWin.el) { try { npRerender(npWin.el, false); } catch (err) {} }
        print(`<span class="term-bright">已保存到记事本</span> · 「${esc(title)}」<span class="term-dim">输入 open notepad 查看。</span>`);
        return;
      }
      if (name === 'skills') {
        print('<span class="term-dim">能力图谱 / skills</span><div class="term-list">' + SKILLS.map((sk) => `<span><b>${esc(sk.name)}</b><em>${'█'.repeat(Math.max(0, Math.round(sk.value / 10)))}${'░'.repeat(Math.max(0, 10 - Math.round(sk.value / 10)))} ${sk.value}%</em></span>`).join('') + '</div>');
        print('<span class="term-dim">输入 open skills 查看完整雷达图与成长说明。</span>');
        return;
      }
      if (name === 'echo') { print(esc(arg)); return; }
      if (name === 'history') {
        print(history.map((cmdText, i) => `<span class="term-dim">${String(i + 1).padStart(3, ' ')}</span>  ${esc(cmdText)}`).join('<br>') || '<span class="term-dim">还没有历史记录。</span>');
        return;
      }
      if (name === 'exit' || name === 'quit') {
        print('<span class="term-dim">再见，下次再聊。</span>');
        if (win) setTimeout(() => closeWindow(win.dataset.winId), 160);
        return;
      }
      if (name === 'sudo') { print('<span class="term-err">你已经拥有这个空间的管理员权限。</span>'); return; }
      if (name === 'coffee') { print('<span class="term-dim">已为你冲泡一杯虚拟咖啡。继续写代码吧。</span>'); return; }
      if (name === 'projects') {
        print(`<div class="term-list">${projectNames}</div>`);
        return;
      }
      print(`<span class="term-err">zsh: command not found: ${esc(name)}</span> <span class="term-dim">— 输入 help 查看可用命令</span>`);
    }

    function termComplete() {
      const val = input.value;
      const m = val.match(/(\S*)$/);
      const token = m ? m[1] : '';
      const base = val.slice(0, val.length - token.length);
      const before = base.trim();
      const commands = ['help', 'whoami', 'neofetch', 'ls', 'works', 'open', 'theme', 'mode', 'weather', 'focus', 'todo', 'calc', 'status', 'note', 'skills', 'date', 'echo', 'history', 'projects', 'clear', 'cls', 'exit', 'quit', 'backup'];
      let pool = [];
      if (!before) pool = commands;
      else if (before === 'open') pool = Array.from(new Set(Object.keys(APP_ALIASES).concat(PROJECTS.map((p) => p.id))));
      else if (before === 'theme' || before === 'mode') pool = ['light', 'dark'];
      else if (before === 'weather') pool = Array.from(new Set(MORROW_ENTRIES.map((e) => e.name).filter(Boolean))).slice(0, 60);
      else if (before === 'focus') pool = ['25', '5', '15', 'pause', 'reset', 'status'];
      else if (before === 'todo') pool = ['add', 'list', 'done', 'clear'];
      const lower = token.toLowerCase();
      const matches = Array.from(new Set(pool.filter((x) => String(x).toLowerCase().startsWith(lower))));
      if (!matches.length) { print(`<span class="term-dim">没有匹配 “${esc(token)}” 的候选。</span>`); return; }
      if (matches.length === 1) {
        input.value = base + matches[0] + ' ';
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
        return;
      }
      let lcp = matches[0];
      matches.forEach((x) => { while (lcp && !String(x).toLowerCase().startsWith(lcp.toLowerCase())) lcp = lcp.slice(0, -1); });
      if (lcp && lcp.length > token.length) {
        input.value = base + lcp;
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
      }
      const shown = matches.slice(0, 18).map((x) => `<span class="term-bright">${esc(String(x))}</span>`).join('  ');
      print(`<span class="term-dim">${matches.length > 18 ? 'Tab 候选（前 18 个）' : 'Tab 候选'}：</span>${shown}${matches.length > 18 ? ' …' : ''}`);
      if (lcp && lcp.length > token.length) setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
    }
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        termComplete();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        run(input.value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!history.length) return;
        historyIndex = Math.max(0, historyIndex - 1);
        input.value = history[historyIndex] || '';
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!history.length) return;
        historyIndex = Math.min(history.length, historyIndex + 1);
        input.value = history[historyIndex] || '';
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
      } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        screen.innerHTML = '';
      }
    });
    el.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (!window.getSelection().toString()) input.focus({ preventScroll: true });
    });

    printBanner();
    win._focusInput = () => {
      if (!isMobile()) setTimeout(() => { if (input.isConnected) input.focus({ preventScroll: true }); }, 80);
    };
  }/* =========================================================
     Preferences & state
     ========================================================= */
  const PREFS_KEY = 'zjs-win11-prefs';
  const TASKBAR_PREFS_V = 3;
  /* 任务栏默认只固定几个系统自带应用；其它应用在开始菜单里，打开时自动出现在任务栏上，也可以右键固定 */
  const DEFAULT_PINNED_APPS = ['explorer', 'notepad', 'paint', 'calendar', 'settings'];
  /* v3：v2 时代保存的 unpinnedApps 里还没有这两个新应用，旧逻辑会把它们当成“已固定”；迁移时补进未固定列表 */
  const TASKBAR_V3_NEW_APPS = ['neon', 'monoide'];
  function defaultUnpinnedApps() {
    const pinned = new Set(DEFAULT_PINNED_APPS);
    return Object.keys(APPS).filter((id) => !pinned.has(id));
  }

  function defaultPrefs() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* 首次访问跟随系统的深浅色偏好；之后以用户自己的选择为准 */
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    /* 低端设备 / 省流量模式自动进入性能模式：少模糊、少粒子、少动效；用户之后可手动覆盖 */
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const mem = Number(navigator.deviceMemory) || 8;
    const cores = Number(navigator.hardwareConcurrency) || 8;
    const lowEnd = saveData || reduce || mem <= 4 || cores <= 4;
    return { theme: dark ? 'dusk' : 'light', wallpaper: 'fog', customBgId: null, customBgOn: false, lockBgId: null, lockBgName: '', glass: !lowEnd, motion: !reduce, icons: true, iconSize: 'md', autoArrange: false, alignGrid: true, welcome: true, snap: true, wifi: true, bluetooth: true, dnd: false, brightness: 100, volume: 36, perfMode: lowEnd, perfAuto: lowEnd, ambient: !lowEnd, uiSound: true, geoEnabled: false, lang: 'zh', taskbarTransparency: null, unpinnedApps: defaultUnpinnedApps(), taskbarV: TASKBAR_PREFS_V };
  }
  function loadPrefs() {
    const base = defaultPrefs();
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (saved.theme === 'dusk' || saved.theme === 'light') base.theme = saved.theme;
      if (WALLPAPER_INFO[saved.wallpaper]) base.wallpaper = saved.wallpaper;
      if (typeof saved.customBgId === 'string' && saved.customBgId) base.customBgId = saved.customBgId;
      if (typeof saved.customBgOn === 'boolean') base.customBgOn = saved.customBgOn && !!base.customBgId;
      if (typeof saved.lockBgId === 'string' && saved.lockBgId) base.lockBgId = saved.lockBgId;
      if (typeof saved.lockBgName === 'string') base.lockBgName = saved.lockBgName.slice(0, 120);
      ['glass', 'motion', 'icons', 'autoArrange', 'alignGrid', 'welcome', 'snap', 'wifi', 'bluetooth', 'dnd', 'ambient', 'uiSound', 'geoEnabled'].forEach((key) => { if (typeof saved[key] === 'boolean') base[key] = saved[key]; });
      if (typeof saved.perfMode === 'boolean') { base.perfMode = saved.perfMode; base.perfAuto = false; }
      if (saved.lang === 'en' || saved.lang === 'zh') base.lang = saved.lang;
      if (saved.iconSize === 'lg' || saved.iconSize === 'md' || saved.iconSize === 'sm') base.iconSize = saved.iconSize;
      /* 旧版本默认“全部固定”：迁移到新的精简默认，只在用户已经用过新版任务栏设置后才尊重其固定列表 */
      if (saved.taskbarV >= 2 && Array.isArray(saved.unpinnedApps)) {
        const seen = new Set();
        base.unpinnedApps = saved.unpinnedApps.filter((id) => {
          if (typeof id !== 'string' || seen.has(id) || !Object.prototype.hasOwnProperty.call(APPS, id)) return false;
          seen.add(id);
          return true;
        });
        /* 从 v2 升级：新加入的应用此前不在用户的任务栏清单里，按新默认（仅系统应用固定）补成未固定 */
        if (saved.taskbarV < TASKBAR_PREFS_V) {
          TASKBAR_V3_NEW_APPS.forEach((id) => {
            if (Object.prototype.hasOwnProperty.call(APPS, id) && !seen.has(id)) { seen.add(id); base.unpinnedApps.push(id); }
          });
        }
        base.taskbarV = TASKBAR_PREFS_V;
      }
      if (typeof saved.brightness === 'number' && Number.isFinite(saved.brightness)) base.brightness = clamp(Math.round(saved.brightness), 0, 100);
      if (typeof saved.volume === 'number') base.volume = clamp(Math.round(saved.volume), 0, 100);
      /* 任务栏透明度：null 表示跟随当前主题的默认通透度，数字 0–100 为用户自定义 */
      if (typeof saved.taskbarTransparency === 'number' && Number.isFinite(saved.taskbarTransparency)) base.taskbarTransparency = clamp(Math.round(saved.taskbarTransparency), 0, 100);
    } catch (err) { /* storage can be unavailable on file:// — defaults still work */ }
    return base;
  }
  let prefsSaveTimer = null;
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (err) {}
  }
  function queueSavePrefs() {
    clearTimeout(prefsSaveTimer);
    prefsSaveTimer = setTimeout(() => { prefsSaveTimer = null; savePrefs(); }, 180);
  }
  function flushPrefs() {
    if (!prefsSaveTimer) return;
    clearTimeout(prefsSaveTimer);
    prefsSaveTimer = null;
    savePrefs();
  }

  const prefs = loadPrefs();

  /* ---------- 多标签页同步总线：BroadcastChannel + storage 事件 ----------
     - 设置（prefs）实时合并到其它标签页并重绘，不需刷新
     - 其它应用数据（Flow / Lumen / Orbit / Pulse / 笔记…）被另一标签页修改时，
       顶部弹出“刷新同步”提示，避免旧标签页继续保存覆盖新数据；若本页在提示后仍保存，会升级为冲突警告 */
  const ZIUO_TAB_ID = 'tab-' + Math.random().toString(36).slice(2, 10);
  const __nativeLocalSetItem = Storage.prototype.setItem;
  const zjsStaleKeys = new Set();
  const zjsLastRemoteAt = new Map();
  let zjsSyncChannel = null;
  try { if ('BroadcastChannel' in window) zjsSyncChannel = new BroadcastChannel('zjs-win11-sync'); } catch (err) { zjsSyncChannel = null; }
  function zjsShowSyncBanner(key, fromLocalWrite) {
    const banner = document.getElementById('syncBanner');
    const text = document.getElementById('syncBannerText');
    if (!banner || !text) return;
    banner.hidden = false;
    text.textContent = fromLocalWrite
      ? '本页刚保存了改动，可能与另一标签页的最新内容冲突 · 建议刷新同步'
      : '另一个标签页更新了本站数据，当前页面可能不是最新。';
  }
  function zjsHideSyncBanner() {
    const banner = document.getElementById('syncBanner');
    if (banner) banner.hidden = true;
    zjsStaleKeys.clear();
  }
  function zjsApplyRemotePrefs(value) {
    try {
      const incoming = JSON.parse(value);
      if (!incoming || typeof incoming !== 'object') return;
      __nativeLocalSetItem.call(localStorage, PREFS_KEY, value);
      const next = loadPrefs();
      Object.keys(prefs).forEach((k) => { if (!(k in next)) delete prefs[k]; });
      Object.assign(prefs, next);
      applyPrefs(false);
      try { if (typeof applyLanguage === 'function') applyLanguage(prefs.lang === 'en' ? 'en' : 'zh', { silent: true }); } catch (err) {}
      showToast('设置已从另一标签页实时同步', 2400, 'refresh');
    } catch (err) {}
  }
  function zjsHandleRemoteUpdate(key, value, from) {
    if (!key || typeof key !== 'string') return;
    if (from && from === ZIUO_TAB_ID) return;
    if (key.indexOf('zjs-win11-') !== 0) return;
    if (key === 'zjs-win11-data-snapshots' || key === 'zjs-win11-backup-meta' || key === 'zjs-win11-geo-ip-cache') return;
    const now = Date.now();
    if (now - (zjsLastRemoteAt.get(key) || 0) < 350) return;
    zjsLastRemoteAt.set(key, now);
    if (key === PREFS_KEY) { zjsApplyRemotePrefs(value); return; }
    try { if (localStorage.getItem(key) !== value) __nativeLocalSetItem.call(localStorage, key, value); } catch (err) {}
    zjsStaleKeys.add(key);
    zjsShowSyncBanner(key, false);
  }
  Storage.prototype.setItem = function (key, value) {
    __nativeLocalSetItem.call(this, key, value);
    if (this === localStorage && typeof key === 'string' && key.indexOf('zjs-win11-') === 0 && key !== 'zjs-win11-data-snapshots' && key !== 'zjs-win11-geo-ip-cache') {
      if (zjsStaleKeys.has(key)) {
        zjsStaleKeys.delete(key);
        zjsShowSyncBanner(key, true);
      }
      try {
        if (zjsSyncChannel) zjsSyncChannel.postMessage({ type: 'zjs-sync', key: key, value: String(value), from: ZIUO_TAB_ID, at: Date.now() });
      } catch (err) {}
    }
  };
  try {
    if (zjsSyncChannel) zjsSyncChannel.onmessage = (ev) => {
      const d = ev && ev.data;
      if (d && d.type === 'zjs-sync') zjsHandleRemoteUpdate(d.key, d.value, d.from);
    };
  } catch (err) {}
  window.addEventListener('storage', (e) => {
    if (!e || !e.key || e.storageArea !== localStorage) return;
    if (e.newValue == null) return;
    zjsHandleRemoteUpdate(e.key, e.newValue, null);
  });

  /* =========================================================
     中 / 英核心界面切换（轻量 i18n）
     覆盖锁屏、访客栏、访客导览、桌面图标、关于 / 作品集 / 联系 / 设置与窗口控制等核心文案；
     作品正文与案例复盘保留中文，避免机器翻译破坏原始表达。切换时遍历文本节点与占位提示，
     并为每个节点记住原始中文，切回中文时可无损恢复。动态重渲染的窗口在 mount 后重新套用。
     ========================================================= */
  const I18N_EN = {
    "演示锁屏 · 本机入口": "Demo lock · local entry",
    "输入密码": "Enter password",
    "账号密码": "Demo password",
    "显示密码": "Show password",
    "登录账号": "Sign in",
    "访客体验": "Guest access",
    "7 件作品可直接体验": "Try all 7 works",
    "本机演示锁屏，仅营造仪式感，不构成隐私安全边界 · 访客可直接体验全部 7 件作品": "This local demo lock is for ritual only and is not a privacy boundary · guests can try all 7 works directly",
    "访客展示模式": "Guest showcase",
    "7 件作品全部开放体验 · 个人应用与本地数据已隐藏": "All 7 works are open to try · personal apps & local data hidden",
    "60 秒看重点": "60s tour",
    "复制链接": "Copy link",
    "复制访客展示链接": "Copy guest link",
    "退出访客展示并登录账号": "Leave guest showcase and sign in",
    "账号登录": "Sign in",
    "结束导览": "End tour",
    "上一步": "Back",
    "下一步：Morrow": "Next: Morrow",
    "下一步：Flow": "Next: Flow",
    "下一步：Pulse": "Next: Pulse",
    "下一步：完成导览": "Finish tour",
    "作品集 · 先看全景": "Portfolio · the big picture",
    "Morrow · 实时天气": "Morrow · live weather",
    "Flow · 25 分钟专注": "Flow · 25-minute focus",
    "Pulse · 代码片段库": "Pulse · code snippets",
    "7 件作品放在同一块展台：霓虹崩解、MONO Web IDE、Lumen、Flow、Orbit、Pulse、Morrow。每一件都从概念封面做成了真实可操作的应用，点开任意卡片就能体验。": "Seven works share one stage: Neon Fracture, MONO Web IDE, Lumen, Flow, Orbit, Pulse and Morrow. Each started as a cover concept and became a real, interactive app — open any card to try it.",
    "接入 Open-Meteo 真实数据：当前天气、逐小时曲线、近 7 天趋势，以及每 15 分钟颗粒度的未来 2 小时降水趋势与提醒。": "Powered by live Open-Meteo data: current conditions, hourly curves, a 7-day outlook, and 15-minute rain nowcasting with alerts.",
    "只保留计时环、当前任务和开始按钮。开始专注后自动免打扰、压低系统声，任务栏实时倒计时，完成时写入通知中心并同步 Lumen。": "Just a timer ring, the current task and a start button. Focusing turns on Do Not Disturb, lowers system sound, shows a taskbar countdown, logs a notification and syncs with Lumen when done.",
    "深色编辑器三栏布局，内置常用 JavaScript / CSS / HTML / 终端片段；Ctrl K 命令面板一搜即达，支持收藏、新建与本地持久化。": "A dark three-pane snippet library with common JavaScript / CSS / HTML / terminal snippets. Hit Ctrl K to search, star, create and keep snippets locally.",
    "你好，我是朱嘉硕。": "Hi, I'm Zhu Jiashuo.",
    "把好奇心写成代码，把想法做成能被看见的作品。": "Turning curiosity into code, and ideas into work you can see and use.",
    "关于我": "About",
    "作品集": "Portfolio",
    "能力图谱": "Skills",
    "成长足迹": "Journey",
    "联系我": "Contact",
    "设置": "Settings",
    "打开": "Open",
    "复制": "Copy",
    "查看作品集": "View portfolio",
    "下载简历": "Download CV",
    "复制邮箱": "Copy email",
    "全部作品": "All works",
    "产品设计": "Product design",
    "小工具": "Utilities",
    "开发工具": "Developer tools",
    "设计实验": "Design lab",
    "游戏实验": "Game lab",
    "全屏演示": "Present",
    "打开全部作品": "Open portfolio",
    "打开 Lumen": "Open Lumen",
    "打开 Flow": "Open Flow",
    "打开 Orbit": "Open Orbit",
    "打开 Pulse": "Open Pulse",
    "打开 Morrow": "Open Morrow",
    "打开霓虹崩解": "Open Neon Fracture",
    "打开 MONO IDE": "Open MONO IDE",
    "打开 霓虹崩解": "Open Neon Fracture",
    "打开 MONO Web IDE": "Open MONO Web IDE",
    "写封信": "Write a message",
    "开放交流中": "Open to chat",
    "怎么称呼你": "Your name",
    "怎么联系你": "Your email",
    "想聊点什么": "What would you like to build?",
    "你的名字或昵称": "Name or nickname",
    "一个课程项目、一个网站，或者只是一个突然冒出来的小点子…": "A course project, a website, or a random idea…",
    "生成并复制信件": "Generate & copy letter",
    "复制我的名片": "Copy vCard",
    "复制仓库地址": "Copy repo URL",
    "GitHub 仓库": "GitHub repo",
    "浏览源码": "Browse source",
    "信已经准备好了。": "Your letter is ready.",
    "去 QQ 邮箱写信": "Open QQ Mail",
    "复制信件": "Copy letter",
    "下载 .eml": "Download .eml",
    "打开邮件客户端": "Open mail client",
    "存到记事本": "Save to Notes",
    "再写一封": "Write another",
    "已自动复制到剪贴板，去 QQ 邮箱粘贴就能发出；也可以下载 .eml 文件，用任意邮件客户端打开。收件人：2822563319@qq.com": "Copied to clipboard — paste it into QQ Mail to send, or download the .eml file and open it in any mail client. To: 2822563319@qq.com",
    "个性化": "Personalization",
    "系统": "System",
    "数据": "Data",
    "关于本机": "About this PC",
    "选择模式": "Appearance",
    "浅色或深色，随你此刻的心情": "Light or dark — match your mood",
    "壁纸": "Wallpaper",
    "晨雾": "Mist",
    "丝绸": "Silk",
    "沙丘": "Dune",
    "极简": "Mono",
    "语言与地区": "Language & region",
    "界面语言": "Interface language",
    "全站数据备份": "Full-site backup",
    "导出备份": "Export backup",
    "导入备份": "Import backup",
    "性能模式": "Performance mode",
    "刷新同步": "Reload & sync",
    "留在此页": "Stay here",
    "另一个标签页更新了本站数据，当前页面可能不是最新。": "Another tab updated this site. This page may be out of date.",
    "最小化": "Minimize",
    "最大化": "Maximize",
    "还原": "Restore",
    "关闭": "Close",
    "跳到桌面主要内容": "Skip to main desktop"
  };
  const I18N_ORIGINAL_TITLE = '朱嘉硕 · 个人空间｜Windows 11 桌面';
  const I18N_ORIGINAL_DESC = '朱嘉硕的个人空间——一个以 Windows 11 为灵感的黑白灰液态玻璃作品集，7 件作品都能直接打开体验。';
  function i18nLookup(raw) {
    const key = String(raw || '').trim();
    if (!key) return '';
    return Object.prototype.hasOwnProperty.call(I18N_EN, key) ? I18N_EN[key] : '';
  }
  function localizeAttributes(el, lang) {
    if (!el || el.nodeType !== 1) return;
    if (el.closest && el.closest('[data-no-i18n]')) return;
    if (!el.__zjsI18nAttrs) el.__zjsI18nAttrs = {};
    const store = el.__zjsI18nAttrs;
    ['placeholder', 'title', 'aria-label'].forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      if (store[attr] === undefined) {
        if (lang !== 'en') return;
        const cur = el.getAttribute(attr) || '';
        const tr = i18nLookup(cur);
        if (tr) { store[attr] = cur; el.setAttribute(attr, cur.replace(cur.trim(), tr)); }
      } else {
        const zh = store[attr];
        if (lang === 'en') {
          const tr = i18nLookup(zh);
          if (tr) el.setAttribute(attr, zh.replace(zh.trim(), tr));
        } else {
          el.setAttribute(attr, zh);
        }
      }
    });
  }
  function localizeTree(root) {
    if (!root) return;
    const lang = prefs.lang === 'en' ? 'en' : 'zh';
    const htmlEls = [];
    if (root.nodeType === 1 && root.hasAttribute && root.hasAttribute('data-i18n-en')) htmlEls.push(root);
    if (root.querySelectorAll) root.querySelectorAll('[data-i18n-en]').forEach((el) => htmlEls.push(el));
    /* 切回中文时，先把整段翻译过的元素恢复为原始中文 HTML，再遍历文本节点 */
    if (lang !== 'en') htmlEls.forEach((el) => { if (el.__zjsZhHtml !== undefined) { try { el.innerHTML = el.__zjsZhHtml; } catch (err) {} } });
    if (root.nodeType === 1) localizeAttributes(root, lang);
    const allEls = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (let i = 0; i < allEls.length; i++) localizeAttributes(allEls[i], lang);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !/\S/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        const p = node.parentNode;
        if (!p || !p.nodeName) return NodeFilter.FILTER_REJECT;
        if (/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|NOSCRIPT|OPTION)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && (p.closest('[data-no-i18n]') || p.closest('[contenteditable="true"]'))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const cur = node.nodeValue;
      if (node.__zjsZh === undefined) {
        if (lang !== 'en') return;
        const tr = i18nLookup(cur);
        if (!tr) return;
        node.__zjsZh = cur;
        node.nodeValue = cur.replace(cur.trim(), tr);
      } else {
        const zh = node.__zjsZh;
        if (lang === 'en') {
          const tr = i18nLookup(zh);
          node.nodeValue = tr ? zh.replace(zh.trim(), tr) : zh;
        } else {
          node.nodeValue = zh;
        }
      }
    });
    /* 带 data-i18n-en 的整体区块（标题 / 段落）：切到英文时先记住中文 HTML，再替换为英文 HTML */
    if (lang === 'en') {
      htmlEls.forEach((el) => {
        try {
          if (el.__zjsZhHtml === undefined) el.__zjsZhHtml = el.innerHTML;
          el.innerHTML = el.getAttribute('data-i18n-en') || el.__zjsZhHtml;
        } catch (err) {}
      });
    }
  }
  function applyLanguage(lang, opts) {
    const next = lang === 'en' ? 'en' : 'zh';
    document.documentElement.lang = next === 'en' ? 'en' : 'zh-CN';
    document.documentElement.dataset.lang = next;
    try { localizeTree(document.body); } catch (err) {}
    try { document.title = next === 'en' ? '朱嘉硕 · Portfolio | Windows 11 Desktop' : I18N_ORIGINAL_TITLE; } catch (err) {}
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', next === 'en' ? "Zhu Jiashuo's personal space — a monochrome liquid-glass portfolio inspired by the Windows 11 desktop, with 5 live interactive works." : I18N_ORIGINAL_DESC);
    if (next === 'en') { try { initI18nObserver(); } catch (err) {} try { if (typeof guestTourRender === 'function') guestTourRender(); } catch (err) {} }
    if (!opts || !opts.silent) { try { syncSettingsUI(); } catch (err) {} }
  }
  let i18nObserver = null, i18nObserveQueued = false;
  const i18nPendingRoots = new Set();
  function initI18nObserver() {
    if (i18nObserver || typeof MutationObserver === 'undefined' || !document.body) return;
    i18nObserver = new MutationObserver((muts) => {
      if (prefs.lang !== 'en') return;
      muts.forEach((m) => {
        for (let i = 0; i < m.addedNodes.length; i++) {
          const n = m.addedNodes[i];
          if (n.nodeType === 1) i18nPendingRoots.add(n);
          else if (n.nodeType === 3 && n.parentNode) i18nPendingRoots.add(n.parentNode);
        }
      });
      if (!i18nPendingRoots.size || i18nObserveQueued) return;
      i18nObserveQueued = true;
      requestAnimationFrame(() => {
        i18nObserveQueued = false;
        const roots = Array.from(i18nPendingRoots);
        i18nPendingRoots.clear();
        roots.forEach((r) => { try { if (r && r.isConnected) localizeTree(r); } catch (err) {} });
      });
    });
    i18nObserver.observe(document.body, { childList: true, subtree: true });
  }
  function setLanguage(lang) {
    const next = lang === 'en' ? 'en' : 'zh';
    if (prefs.lang === next) { applyLanguage(next); return; }
    prefs.lang = next;
    try { savePrefs(); } catch (err) {}
    applyLanguage(next);
    try { syncSettingsUI(); } catch (err) {}
    try { syncBackupInfo(); } catch (err) {}
    showToast(next === 'en' ? 'Core interface switched to English · content stays in Chinese' : '界面语言已切回中文', 2600, 'check');
  }

  /* User-created desktop folders (separate from prefs so “恢复默认设置” never deletes them) */
  const FOLDERS_KEY = 'zjs-win11-folders';
  const MAX_FOLDERS = 12;
  const MAX_FOLDER_ITEMS = 24;
  function sanitizeFolderItems(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    const seen = new Set();
    raw.forEach((it) => {
      if (!it || it.kind !== 'app' || typeof it.id !== 'string' || !/^[a-z0-9-]+$/.test(it.id) || seen.has(it.id)) return;
      seen.add(it.id);
      out.push({ kind: 'app', id: it.id });
    });
    return out.slice(0, MAX_FOLDER_ITEMS);
  }
  function sanitizeFolderId(raw) {
    return typeof raw === 'string' && /^[a-z0-9-]+$/.test(raw) ? raw : null;
  }
  function loadFolders() {
    try {
      const raw = localStorage.getItem(FOLDERS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      const seen = new Set();
      const out = arr.filter((f) => {
        if (!f || typeof f.id !== 'string' || !/^[a-z0-9-]+$/.test(f.id) || seen.has(f.id)) return false;
        if (typeof f.name !== 'string' || !f.name.trim()) return false;
        seen.add(f.id);
        return true;
      }).slice(0, MAX_FOLDERS).map((f) => ({ id: f.id, name: f.name.trim().slice(0, 24), createdAt: Number(f.createdAt) || Date.now(), parentId: sanitizeFolderId(f.parentId), items: sanitizeFolderItems(f.items) }));
      /* 嵌套文件夹：父级必须存在，且不能指向自己或形成环，否则回退为顶层 */
      const byId = new Map(out.map((f) => [f.id, f]));
      out.forEach((f) => { if (f.parentId && (f.parentId === f.id || !byId.has(f.parentId))) f.parentId = null; });
      out.forEach((f) => {
        let cur = f;
        const walked = new Set([f.id]);
        let hops = 0;
        while (cur && cur.parentId && hops <= MAX_FOLDERS) {
          if (walked.has(cur.parentId)) { f.parentId = null; break; }
          walked.add(cur.parentId);
          cur = byId.get(cur.parentId) || null;
          hops += 1;
        }
      });
      return out;
    } catch (err) { return []; }
  }
  /* Folders moved to the recycle bin live here until restored or purged */
  const TRASH_FOLDERS_KEY = 'zjs-win11-trash-folders';
  function loadTrashFolders() {
    try {
      const raw = localStorage.getItem(TRASH_FOLDERS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      const seen = new Set();
      return arr.filter((f) => {
        if (!f || typeof f.id !== 'string' || !/^[a-z0-9-]+$/.test(f.id) || seen.has(f.id)) return false;
        if (typeof f.name !== 'string' || !f.name.trim()) return false;
        seen.add(f.id);
        return true;
      }).map((f) => ({ id: f.id, name: f.name.trim().slice(0, 24), createdAt: Number(f.createdAt) || Date.now(), deletedAt: Number(f.deletedAt) || Date.now(), parentId: sanitizeFolderId(f.parentId), items: sanitizeFolderItems(f.items) })).sort((a, b) => b.deletedAt - a.deletedAt);
    } catch (err) { return []; }
  }
  function saveTrashFolders() {
    try { localStorage.setItem(TRASH_FOLDERS_KEY, JSON.stringify(state.trashFolders)); } catch (err) {}
  }
  const state = {
    folders: loadFolders(),
    trashFolders: loadTrashFolders(),
    files: [],
    trashFiles: [],
    filesLoaded: false,
    fileStorageError: false,
    recycleConfirm: null,
    windows: new Map(),
    activeId: null,
    z: 30,
    cascade: 0,
    flyout: null,
    startQuery: '',
    startView: 'home',
    startActive: -1,
    startResultCount: 0,
    works: { filter: 'all', query: '', view: 'grid' },
    overlayMode: null,
    deepLinkReady: false,
    snapWin: null,
    snapHover: false,
    snapDrag: false,
    snapTimerShow: null,
    snapTimerHide: null,
    toastTimer: null,
    powerTimer: null,
    calendar: null,
    taskView: null,
    previewTimer: null,
    previewHideTimer: null,
    previewApp: null,
    taskbarMenuApp: null,
    taskbarMenuMode: null,
    taskbarMenuSource: null,
    suppressClick: false,
    iconDrag: false,
    iconDragEndAt: -1e6,
    pointerInWindow: false
  };
  function suppressNextClick() {
    state.suppressClick = true;
    clearTimeout(state._suppressTimer);
    state._suppressTimer = setTimeout(() => { state.suppressClick = false; }, 60);
  }

  /* =========================================================
     Toast & clipboard
     ========================================================= */
  let dawnToastGhosts = [];
  function dawnClearToastGhosts(instant) {
    const list = dawnToastGhosts;
    dawnToastGhosts = [];
    list.forEach((g) => {
      if (instant) { g.remove(); return; }
      g.classList.remove('is-back');
      g.classList.add('is-deep');
      setTimeout(() => g.remove(), 460);
    });
  }
  function showToast(text, duration, iconName, opts) {
    opts = opts || {};
    if (!opts.force && typeof prefs !== 'undefined' && prefs && prefs.dnd) return;
    const toast = $('#toast');
    const use = $('#toastIcon use');
    const textEl = $('#toastText');
    if (!toast || !textEl) return;
    const motion = dawnMotion();
    const prevText = (textEl.textContent || '').trim();
    const prevHref = use ? (use.getAttribute('href') || '#i-sparkles') : '#i-sparkles';
    /* 关闭动态光效后，把上一条提示残留的入场动画也一并停掉 */
    if (!motion) {
      try {
        toast.getAnimations().forEach((a) => a.cancel());
        const ti = $('#toastIcon');
        if (ti) ti.getAnimations().forEach((a) => a.cancel());
      } catch (err) {}
    }
    /* DawnUI Toast Stack：上一条提示还在场时，把它降为后层残影再叠放，新提示从上方落入 */
    if (motion && toast.classList.contains('is-visible') && prevText) {
      const ghost = document.createElement('div');
      ghost.className = 'toast-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      const gIco = document.createElement('svg');
      gIco.setAttribute('class', 'ico');
      gIco.setAttribute('aria-hidden', 'true');
      const gUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      gUse.setAttribute('href', prevHref);
      gIco.appendChild(gUse);
      const gTxt = document.createElement('span');
      gTxt.textContent = prevText;
      ghost.append(gIco, gTxt);
      document.body.appendChild(ghost);
      void ghost.offsetWidth;
      ghost.classList.add('is-back');
      const old = dawnToastGhosts;
      dawnToastGhosts = [ghost];
      old.forEach((g) => {
        g.classList.remove('is-back');
        g.classList.add('is-deep');
        setTimeout(() => g.remove(), 460);
      });
    } else if (!toast.classList.contains('is-visible') && dawnToastGhosts.length) {
      dawnClearToastGhosts(!motion);
    }
    if (iconName && use) use.setAttribute('href', '#i-' + iconName);
    textEl.textContent = text;
    toast.classList.add('is-visible');
    if (motion) {
      /* 从上方落向落点，弹性缓动带一点过冲，像“咚”地落在任务栏上 */
      dawnAnimate(toast, [
        { opacity: 0, transform: 'translateX(-50%) translateY(-24px) scale(1.05)' },
        { opacity: 1, transform: 'translateX(-50%) translateY(0) scale(1)' }
      ], { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      dawnAnimate($('#toastIcon'), [
        { transform: 'scale(.4) rotate(-18deg)', opacity: 0 },
        { transform: 'scale(1.18) rotate(6deg)', opacity: 1, offset: .6 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1 }
      ], { duration: 480, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    }
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      dawnClearToastGhosts(!motion);
    }, duration || 2600);
  }
  function fallbackCopy(text) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(area);
      area.focus();
      area.select();
      document.execCommand('copy');
      area.remove();
    } catch (err) {}
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }
  function b64Utf8(text) {
    try {
      const bytes = new TextEncoder().encode(String(text));
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    } catch (err) { return ''; }
  }
  function downloadTextFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (err) {} }, 5000);
  }

  /* =========================================================
     Preferences application / settings sync
     ========================================================= */
  let batteryEventsBound = false;
  function syncBatteryStatus() {
    const out = $('#qsBatteryText');
    if (!out) return;
    if (typeof navigator.getBattery !== 'function') { out.textContent = '当前浏览器不提供电池信息'; return; }
    navigator.getBattery().then((b) => {
      const render = () => {
        const p = Math.round((Number(b.level) || 0) * 100);
        out.textContent = (b.charging ? '正在充电 · ' : '电池 ') + p + '%';
        try { out.setAttribute('aria-label', '电池电量 ' + p + '%' + (b.charging ? '，正在充电' : '')); } catch (err) {}
      };
      render();
      if (!batteryEventsBound) {
        batteryEventsBound = true;
        try { b.addEventListener('levelchange', render); b.addEventListener('chargingchange', render); } catch (err) {}
      }
    }).catch(() => { out.textContent = '浏览器未授权读取电池信息'; });
  }
  function syncQuickUI() {
    const map = { wifi: navigator.onLine !== false, geo: !!(prefs.geoEnabled || morrowGeoLocating), perf: !!prefs.perfMode, focus: !prefs.icons, night: prefs.theme === 'dusk', motion: prefs.motion, glass: prefs.glass };
    try { syncBatteryStatus(); } catch (err) {}
    $$('.qs-toggle').forEach((btn) => {
      const key = btn.dataset.qs;
      if (key in map) btn.setAttribute('aria-pressed', String(!!map[key]));
    });
    const weatherTile = $('.qs-toggle[data-qs="weather"]');
    if (weatherTile) {
      weatherTile.classList.toggle('is-busy', !!morrowLoading);
      weatherTile.setAttribute('aria-busy', morrowLoading ? 'true' : 'false');
    }
    const br = $('#brightnessRange'), bo = $('#brightnessOut'), vo = $('#volumeRange'), vout = $('#volumeOut');
    /* 填充条必须按 (value - min) / (max - min) 计算，否则 min≠0 的滑杆填充条会和滑块错位 */
    const rangeFill = (input, value) => {
      const min = Number(input.min) || 0, max = Number(input.max);
      const span = (Number.isFinite(max) && max > min ? max : 100) - min;
      return clamp(((value - min) / span) * 100, 0, 100).toFixed(2) + '%';
    };
    if (br) { br.value = String(prefs.brightness); br.style.setProperty('--fill', rangeFill(br, prefs.brightness)); }
    if (bo) bo.textContent = prefs.brightness + '%';
    if (vo) { vo.value = String(prefs.volume); vo.style.setProperty('--fill', rangeFill(vo, prefs.volume)); }
    if (vout) vout.textContent = focusAudioMuted ? '专注静音' : prefs.volume + '%';
    try { applySystemVolume(); } catch (err) {}
    try { syncGeoStatusUI(); } catch (err) {}
    dawnSyncQuickVisuals(true);
  }

  /* ---------- 任务栏透明度（个性化设置） ---------- */
  function taskbarTransparencyDefault() {
    /* 与主题默认的 --taskbar-bg 不透明度对齐：晨雾白 46% 不透明 → 透明度 54%；午夜墨色 52% → 48% */
    return prefs.theme === 'dusk' ? 48 : 54;
  }
  function currentTaskbarTransparency() {
    if (prefs.taskbarTransparency == null) return taskbarTransparencyDefault();
    const n = Number(prefs.taskbarTransparency);
    return clamp(Number.isFinite(n) ? n : taskbarTransparencyDefault(), 0, 100);
  }
  function syncTaskbarOpacityUI() {
    const t = Math.round(currentTaskbarTransparency());
    const range = $('#tbOpacityRange'), out = $('#tbOpacityOut');
    if (range) {
      range.value = String(t);
      range.style.setProperty('--fill', t + '%');
      range.setAttribute('aria-valuetext', t + '%');
    }
    if (out) out.textContent = t + '%';
  }
  function applyTaskbarOpacity() {
    const root = document.documentElement;
    if (prefs.taskbarTransparency == null) {
      root.style.removeProperty('--taskbar-user-bg');
      delete root.dataset.tbCustom;
    } else {
      const rgb = prefs.theme === 'dusk' ? '15,17,20' : '248,249,250';
      const alpha = (100 - clamp(currentTaskbarTransparency(), 0, 100)) / 100;
      root.style.setProperty('--taskbar-user-bg', 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')');
      root.dataset.tbCustom = 'on';
    }
    syncTaskbarOpacityUI();
  }

  function syncSettingsUI() {
    const theme = THEME_INFO[prefs.theme];
    const wp = WALLPAPER_INFO[prefs.wallpaper] || WALLPAPER_INFO.fog;
    const customOn = !!(prefs.customBgOn && prefs.customBgId);
    $$('[data-set-theme]').forEach((btn) => {
      const on = btn.dataset.setTheme === prefs.theme;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    refreshCustomBgSlot();
    refreshLockBgSlot();
    $$('[data-set-wallpaper]').forEach((btn) => {
      const key = btn.dataset.setWallpaper;
      const on = key === 'custom' ? customOn : (!customOn && key === prefs.wallpaper);
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    const settingMap = { glass: prefs.glass, motion: prefs.motion, icons: prefs.icons, autoArrange: prefs.autoArrange, alignGrid: prefs.alignGrid, welcome: prefs.welcome, snap: prefs.snap, perfMode: prefs.perfMode, ambient: prefs.ambient, uiSound: prefs.uiSound };
    $$('[data-setting]').forEach((btn) => {
      if (btn.dataset.setting in settingMap) btn.setAttribute('aria-checked', String(!!settingMap[btn.dataset.setting]));
    });
    $$('[data-icon-size-set]').forEach((btn) => {
      const on = btn.dataset.iconSizeSet === prefs.iconSize;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-checked', String(on));
    });
    syncTaskbarOpacityUI();
    const title = $('#setPreviewTitle');
    if (title) title.textContent = customOn ? `${theme.name} · 自定义背景` : `${theme.name} · ${wp.name}壁纸`;
    const previewP = $('.set-preview-info p');
    if (previewP) previewP.textContent = customOn
      ? `当前使用${theme.name}模式与自定义图片背景（来自桌面上传的图片）。窗口、任务栏与菜单共享同一套黑、白、灰与透明玻璃材质。`
      : `当前使用${theme.name}模式与「${wp.name}」壁纸。${wp.desc}。窗口、任务栏与菜单共享同一套黑、白、灰与透明玻璃材质。`;
    const chip = $('#setPreviewChip');
    if (chip) chip.textContent = `${theme.mode}模式`;
    const mini = $('.set-mini');
    if (mini) mini.dataset.wallpaper = prefs.wallpaper;
    $$('[data-stat="theme"]').forEach((el) => { el.textContent = theme.name; });
    $$('[data-stat="motion"]').forEach((el) => { el.textContent = prefs.motion ? '已开启' : '已关闭'; });
    $$('[data-stat="resolution"]').forEach((el) => { el.textContent = `${window.innerWidth} × ${window.innerHeight}`; });
    $$('[data-spec="resolution"]').forEach((el) => { el.textContent = `${window.innerWidth} × ${window.innerHeight}`; });
    $$('[data-spec="theme"]').forEach((el) => { el.textContent = `${theme.name} · ${theme.mode}`; });
    $$('[data-set-lang]').forEach((btn) => {
      const on = btn.dataset.setLang === (prefs.lang === 'en' ? 'en' : 'zh');
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-checked', String(on));
    });
    try { syncBackupInfo(); } catch (err) {}
    if (prefs.lang === 'en') {
      const setWin = document.querySelector('.window[data-app="settings"]');
      if (setWin) { try { localizeTree(setWin); } catch (err) {} }
    }
  }

  function applyPrefs(persist) {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.dataset.wallpaper = prefs.wallpaper;
    root.dataset.motion = prefs.motion ? 'on' : 'off';
    root.dataset.glass = prefs.glass ? 'on' : 'off';
    root.dataset.perf = prefs.perfMode ? 'on' : 'off';
    root.dataset.ambient = prefs.ambient ? 'on' : 'off';
    root.dataset.uiSound = prefs.uiSound ? 'on' : 'off';
    root.dataset.iconSize = prefs.iconSize;
    applyTaskbarOpacity();
    if (!(prefs.customBgOn && prefs.customBgId)) root.dataset.wpCustom = 'off';
    root.classList.toggle('focus-mode', !prefs.icons);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', prefs.theme === 'dusk' ? '#07080a' : '#eceef1');
    /* 亮度改为整屏均匀调光（#screenDim 黑色遮罩）：0% 时保留一半亮度，避免整屏全黑找不到滑块；100% 不加遮罩 */
    const wp = $('.wallpaper');
    if (wp && wp.style.filter) wp.style.filter = '';
    const dim = $('#screenDim');
    if (dim) {
      const b = clamp(Number.isFinite(Number(prefs.brightness)) ? Number(prefs.brightness) : 100, 0, 100);
      const alpha = b >= 100 ? 0 : Math.max(0, 1 - (0.5 + 0.5 * (b / 100)));
      dim.style.opacity = alpha.toFixed(3);
      dim.style.visibility = alpha > 0.001 ? 'visible' : 'hidden';
    }
    syncQuickUI();
    try { applySystemVolume(); } catch (err) {}
    try { syncAmbientScene(true); } catch (err) {}
    syncSettingsUI();
    try { syncLockAmbientBackground(); } catch (err) {}
    syncCustomWallpaper();
    try { syncLockWallpaper(); } catch (err) {}
    syncViewMenu();
    syncNotifUI();
    updateTaskbar();
    layoutDesktopIcons();
    if (persist !== false) savePrefs();
  }

  function setTheme(theme, opts) {
    opts = opts || {};
    if (theme !== 'light' && theme !== 'dusk') return;
    if (prefs.theme === theme) {
      if (opts.toast !== false) showToast(`当前已是${THEME_INFO[theme].name}`, 1800, theme === 'dusk' ? 'moon' : 'sun');
      return;
    }
    prefs.theme = theme;
    applyPrefs();
    updateClock(true);
    try { playUiSound('toggle'); } catch (err) {}
    if (opts.toast !== false) showToast(theme === 'dusk' ? '已切换到深色模式 · 午夜墨色' : '已切换到浅色模式 · 晨雾白', 2500, theme === 'dusk' ? 'moon' : 'sun');
  }
  function toggleTheme() { setTheme(prefs.theme === 'dusk' ? 'light' : 'dusk'); }
  function setWallpaper(key) {
    if (!WALLPAPER_INFO[key]) return;
    const wasCustom = !!prefs.customBgOn;
    if (prefs.wallpaper === key && !wasCustom) { showToast(`当前已是「${WALLPAPER_INFO[key].name}」壁纸`, 1800, 'palette'); return; }
    prefs.wallpaper = key;
    prefs.customBgOn = false;
    applyPrefs();
    showToast(`壁纸已切换 · ${WALLPAPER_INFO[key].name}`, 2300, 'palette');
  }
  function cycleWallpaper() {
    const keys = Object.keys(WALLPAPER_INFO);
    const next = keys[(keys.indexOf(prefs.wallpaper) + 1) % keys.length];
    prefs.wallpaper = next;
    prefs.customBgOn = false;
    applyPrefs();
    showToast(`壁纸已切换 · ${WALLPAPER_INFO[next].name}`, 2200, 'palette');
  }
  function currentWallpaperName() {
    return (prefs.customBgOn && prefs.customBgId) ? '自定义图片' : WALLPAPER_INFO[prefs.wallpaper].name;
  }

  /* ---------- 自定义桌面背景（来自桌面上传的图片） ---------- */
  let customBgUrl = '';
  let customBgLoadedId = '';
  let customBgToken = 0;
  function revokeCustomBgUrl() {
    if (customBgUrl) { try { URL.revokeObjectURL(customBgUrl); } catch (err) {} }
    customBgUrl = '';
    customBgLoadedId = '';
  }
  function refreshCustomBgSlot() {
    const slot = $('#wpCustomSlot');
    if (!slot) return;
    const fid = prefs.customBgId;
    const file = fid ? state.files.find((f) => f.id === fid) : null;
    if (!fid || !file) {
      slot.innerHTML = `<div class="wp-custom-empty">${icon('file-image')}<span>想用自己的图片？直接选一张本地图片（JPG / PNG / WebP），或把图片拖到桌面后右键选择「设为桌面背景」。</span><button class="wp-custom-pick" type="button" data-action="pick-wallpaper">${icon('upload')}<span>选择本地图片</span></button></div>`;
      return;
    }
    const active = !!prefs.customBgOn;
    slot.innerHTML = `
      <button class="wp-custom-card${active ? ' is-active' : ''}" type="button" data-set-wallpaper="custom" aria-pressed="${active}" title="使用这张图片作为桌面背景">
        <span class="wc-thumb wc-custom"></span>
        <span class="wp-custom-info"><b>${esc(file.name)}</b><small>${active ? '当前桌面背景 · 来自桌面上传的图片' : '来自桌面上传的图片 · 点击设为桌面背景'}</small></span>
        <span class="wp-custom-chip">${active ? '使用中' : '设为背景'}</span>
      </button>
      <div class="wp-custom-acts">
        <button class="wp-custom-act" type="button" data-action="pick-wallpaper">${icon('upload')}<span>更换图片</span></button>
        ${active ? `<button class="wp-custom-act" type="button" data-action="clear-custom-wallpaper">${icon('refresh')}<span>恢复预设壁纸</span></button>` : ''}
      </div>`;
    const thumb = slot.querySelector('.wc-thumb');
    if (thumb && customBgUrl) thumb.style.backgroundImage = `url("${customBgUrl}")`;
  }
  async function syncCustomWallpaper() {
    const root = document.documentElement;
    const el = $('#wpCustom');
    const active = !!(prefs.customBgOn && prefs.customBgId);
    if (!active) {
      root.dataset.wpCustom = 'off';
      if (el) el.style.backgroundImage = '';
      syncLockAmbientBackground();
      return;
    }
    const fid = prefs.customBgId;
    if (customBgUrl && customBgLoadedId === fid) {
      if (el) el.style.backgroundImage = `url("${customBgUrl}")`;
      root.dataset.wpCustom = 'on';
      syncLockAmbientBackground();
      return;
    }
    const token = ++customBgToken;
    let rec = null;
    try { rec = await idbGet(fid); } catch (err) { rec = null; }
    if (token !== customBgToken) return;
    if (!rec || !rec.blob || rec.deletedAt || !prefs.customBgOn || prefs.customBgId !== fid) {
      if (prefs.customBgOn && prefs.customBgId === fid) {
        prefs.customBgOn = false;
        prefs.customBgId = null;
        root.dataset.wpCustom = 'off';
        if (el) el.style.backgroundImage = '';
        syncLockAmbientBackground();
        savePrefs();
        syncSettingsUI();
        showToast('原背景图片已不存在，已恢复为预设壁纸', 2600, 'info');
      }
      return;
    }
    let url = '';
    try { url = URL.createObjectURL(rec.blob); } catch (err) { url = ''; }
    if (!url) return;
    if (token !== customBgToken) { try { URL.revokeObjectURL(url); } catch (err) {} return; }
    revokeCustomBgUrl();
    customBgUrl = url;
    customBgLoadedId = fid;
    if (el) el.style.backgroundImage = `url("${customBgUrl}")`;
    root.dataset.wpCustom = 'on';
    syncLockAmbientBackground();
    refreshCustomBgSlot();
  }
  function updateWallpaperActionButtons() {
    $$('[data-file-win-act="wallpaper"]').forEach((btn) => {
      const host = btn.closest('[data-file-preview]');
      if (!host) return;
      const fid = host.dataset.filePreview;
      const active = !!(prefs.customBgOn && prefs.customBgId === fid);
      btn.classList.toggle('is-active', active);
      const label = btn.querySelector('span');
      if (label) label.textContent = active ? '取消背景' : '设为背景';
      btn.title = active ? '取消自定义桌面背景' : '设为桌面背景';
    });
  }
  function dropCustomBgForFile(id) {
    if (prefs.customBgId !== id) return false;
    const wasOn = !!prefs.customBgOn;
    prefs.customBgId = null;
    prefs.customBgOn = false;
    customBgToken++;
    revokeCustomBgUrl();
    const root = document.documentElement;
    root.dataset.wpCustom = 'off';
    const el = $('#wpCustom');
    if (el) el.style.backgroundImage = '';
    syncLockAmbientBackground();
    savePrefs();
    refreshCustomBgSlot();
    syncSettingsUI();
    updateWallpaperActionButtons();
    return wasOn;
  }
  async function setFileAsWallpaper(fid) {
    const file = state.files.find((f) => f.id === fid);
    if (!file) return;
    const info = fileKindInfo(file);
    if (info.preview !== 'image') { showToast('只有图片文件可以设为桌面背景', 2200, 'info'); return; }
    if (prefs.customBgOn && prefs.customBgId === fid) {
      prefs.customBgOn = false;
      applyPrefs();
      updateWallpaperActionButtons();
      showToast(`已取消图片背景 · 恢复「${WALLPAPER_INFO[prefs.wallpaper].name}」壁纸`, 2300, 'palette');
      return;
    }
    let rec = null;
    try { rec = await idbGet(fid); } catch (err) { rec = null; }
    if (!rec || !rec.blob || rec.deletedAt) { showToast('无法读取这张图片，请重新上传后再试', 2400, 'info'); return; }
    prefs.customBgId = fid;
    prefs.customBgOn = true;
    applyPrefs();
    updateWallpaperActionButtons();
    showToast(`已设为桌面背景 · ${file.name}`, 2400, 'palette');
  }
  /* 设置 → 壁纸：直接选择本地图片（会先保存成桌面文件，再设为桌面背景，和拖图流程共用同一套存储） */
  async function handleWallpaperPick(file) {
    if (!file) return;
    const info = fileKindInfo(file);
    if (info.preview !== 'image') { showToast('请选择图片文件 · 支持 JPG / PNG / WebP / GIF', 2600, 'info'); return; }
    if (file.size > MAX_FILE_SIZE) { showToast(`图片超过 ${formatBytes(MAX_FILE_SIZE)} · 换一张小一点的吧`, 2800, 'info'); return; }
    if (state.files.length >= MAX_FILES) { showToast(`桌面最多保留 ${MAX_FILES} 个文件，先清理一些再换壁纸`, 3000, 'info'); return; }
    try {
      const rec = await saveIncomingFile(file);
      renderDesktopExtras();
      await setFileAsWallpaper(rec.id);
    } catch (err) {
      console.error(err);
      showToast('图片保存失败 · 请重试', 2600, 'info');
    }
  }
  function clearCustomWallpaper() {
    if (!prefs.customBgOn) { showToast('当前已经是预设壁纸', 2000, 'palette'); return; }
    prefs.customBgOn = false;
    applyPrefs();
    updateWallpaperActionButtons();
    showToast(`已恢复预设壁纸 · ${WALLPAPER_INFO[prefs.wallpaper].name}`, 2300, 'palette');
  }

  /* ---------- 自定义锁屏壁纸（独立存在 IndexedDB 的 lockbg-* 记录里，不出现在桌面） ---------- */
  let lockBgUrl = '';
  let lockBgLoadedId = '';
  let lockBgToken = 0;
  function revokeLockBgUrl() {
    if (lockBgUrl) { try { URL.revokeObjectURL(lockBgUrl); } catch (err) {} }
    lockBgUrl = '';
    lockBgLoadedId = '';
  }
  function applyLockBgToDom(url) {
    const bg = $('#lockBg');
    const lock = $('#lockScreen');
    if (bg) bg.style.backgroundImage = url ? `url("${url}")` : '';
    if (lock) lock.classList.toggle('has-lock-bg', !!url);
  }
  function syncLockAmbientBackground() {
    const lock = $('#lockScreen'), src = $('#wpCustom'), dst = $('#lockAmbientCustom');
    if (!lock) return;
    const url = src ? (src.style.backgroundImage || '') : '';
    const active = document.documentElement.dataset.wpCustom === 'on' && !!url;
    if (dst) dst.style.backgroundImage = active ? url : '';
    lock.classList.toggle('ambient-photo', active);
  }
  function refreshLockBgSlot() {
    const slot = $('#lockWpSlot');
    if (!slot) return;
    const custom = !!prefs.lockBgId;
    const title = custom ? '自定义锁屏壁纸' : '默认锁屏背景';
    const desc = custom
      ? `${esc(prefs.lockBgName || '本地图片')} · 独立锁屏背景，会覆盖默认的跟随效果`
      : '默认跟随当前桌面壁纸与主题，与站内风格一致；也可以选择一张本地图片（JPG / PNG / WebP）作为独立锁屏背景';
    slot.innerHTML = `
      <div class="lockwp-card">
        <span class="lockwp-thumb${custom ? ' is-custom' : ''}" id="lockWpThumb" aria-hidden="true"><i>10:41</i><b>朱</b></span>
        <div class="lockwp-info">
          <b>${title}</b>
          <small>${desc}</small>
          <div class="lockwp-acts">
            <button class="wp-custom-act${custom ? '' : ' is-primary'}" type="button" data-action="pick-lock-wallpaper">${icon('upload')}<span>${custom ? '更换图片' : '选择本地图片'}</span></button>
            ${custom ? `<button class="wp-custom-act" type="button" data-action="clear-lock-wallpaper">${icon('refresh')}<span>恢复默认</span></button>` : ''}
          </div>
        </div>
      </div>`;
    const thumb = slot.querySelector('#lockWpThumb');
    if (thumb && custom && lockBgUrl) thumb.style.backgroundImage = `url("${lockBgUrl}")`;
  }
  async function syncLockWallpaper() {
    const id = prefs.lockBgId;
    if (!id) {
      lockBgToken++;
      revokeLockBgUrl();
      applyLockBgToDom('');
      refreshLockBgSlot();
      return;
    }
    if (lockBgUrl && lockBgLoadedId === id) {
      applyLockBgToDom(lockBgUrl);
      refreshLockBgSlot();
      return;
    }
    const token = ++lockBgToken;
    let rec = null;
    try { rec = await idbGet(id); } catch (err) { rec = null; }
    if (token !== lockBgToken) return;
    if (!rec || !rec.blob || rec.deletedAt || prefs.lockBgId !== id) {
      if (prefs.lockBgId === id) {
        prefs.lockBgId = null;
        prefs.lockBgName = '';
        savePrefs();
        applyLockBgToDom('');
        refreshLockBgSlot();
        showToast('原锁屏壁纸已不存在，已恢复默认背景', 2600, 'info');
      }
      return;
    }
    let url = '';
    try { url = URL.createObjectURL(rec.blob); } catch (err) { url = ''; }
    if (!url) return;
    if (token !== lockBgToken) { try { URL.revokeObjectURL(url); } catch (err) {} return; }
    revokeLockBgUrl();
    lockBgUrl = url;
    lockBgLoadedId = id;
    applyLockBgToDom(url);
    refreshLockBgSlot();
  }
  async function handleLockWallpaperPick(file) {
    if (!file) return;
    const info = fileKindInfo(file);
    if (info.preview !== 'image') { showToast('请选择图片文件 · 支持 JPG / PNG / WebP / GIF', 2600, 'info'); return; }
    if (file.size > MAX_FILE_SIZE) { showToast(`图片超过 ${formatBytes(MAX_FILE_SIZE)} · 换一张小一点的吧`, 2800, 'info'); return; }
    try {
      const oldId = prefs.lockBgId;
      const id = 'lockbg-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      const rec = {
        id,
        name: String(file.name || '锁屏壁纸').slice(0, 80),
        type: file.type || 'image/png',
        size: file.size || 0,
        createdAt: Date.now(),
        deletedAt: 0,
        folderId: null,
        kind: 'lockbg',
        blob: file
      };
      await idbPut(rec);
      prefs.lockBgId = id;
      prefs.lockBgName = rec.name;
      savePrefs();
      lockBgToken++;
      revokeLockBgUrl();
      await syncLockWallpaper();
      if (oldId && oldId !== id && oldId.indexOf('lockbg-') === 0) {
        try { await idbDelete(oldId); } catch (err) {}
      }
      showToast('锁屏壁纸已更新 · 进入网页或锁定桌面时生效', 2800, 'palette');
    } catch (err) {
      console.error(err);
      showToast('锁屏壁纸保存失败 · 请重试', 2600, 'info');
    }
  }
  async function clearLockWallpaper() {
    const oldId = prefs.lockBgId;
    if (!oldId) { showToast('当前已是默认锁屏背景', 2000, 'palette'); return; }
    prefs.lockBgId = null;
    prefs.lockBgName = '';
    savePrefs();
    lockBgToken++;
    revokeLockBgUrl();
    applyLockBgToDom('');
    refreshLockBgSlot();
    if (oldId.indexOf('lockbg-') === 0) {
      try { await idbDelete(oldId); } catch (err) {}
    }
    showToast('已恢复默认锁屏背景', 2300, 'palette');
  }

