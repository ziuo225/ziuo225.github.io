  /* =========================================================
     第五轮 · 画图（Paint）
     ========================================================= */
  const PAINT_W = 1000;
  const PAINT_H = 640;
  const PAINT_COLORS = ['#15171b', '#6b7078', '#b8bcc3', '#ffffff', '#e5484d', '#f2723b', '#f5b524', '#f2de4a', '#46a758', '#2bb3a3', '#3b82f6', '#6366f1', '#9b59d0', '#ec4899', '#8b5a3c'];
  const PAINT_TOOLS = [
    { id: 'brush', label: '画笔', icon: 'paint', key: 'B' },
    { id: 'eraser', label: '橡皮', icon: 'eraser', key: 'E' },
    { id: 'line', label: '直线', icon: 'line', key: 'L' },
    { id: 'rect', label: '矩形', icon: 'square', key: 'R' },
    { id: 'ellipse', label: '椭圆', icon: 'circle', key: 'O' },
    { id: 'fill', label: '填充', icon: 'bucket', key: 'F' },
    { id: 'pick', label: '取色', icon: 'pipette', key: 'I' }
  ];
  const paintState = { tool: 'brush', color: '#15171b', size: 8 };

  function renderPaint() {
    const tools = PAINT_TOOLS.map((t) => `<button class="paint-tool" type="button" data-paint-tool="${t.id}" aria-pressed="${paintState.tool === t.id}" title="${t.label} · ${t.key}" aria-label="${t.label}">${icon(t.icon)}</button>`).join('');
    const swatches = PAINT_COLORS.map((c) => `<button class="paint-swatch" type="button" data-paint-color="${c}" style="--c:${c}" aria-pressed="${paintState.color.toLowerCase() === c.toLowerCase()}" aria-label="颜色 ${c}" title="${c}"></button>`).join('');
    return `<div class="paint-app">
      <div class="paint-bar">
        <div class="paint-group" role="group" aria-label="绘图工具">${tools}</div>
        <span class="paint-sep" aria-hidden="true"></span>
        <label class="paint-size"><span>笔刷</span><input type="range" data-paint-size min="1" max="64" step="1" value="${paintState.size}" aria-label="笔刷大小"><b data-paint-size-val>${paintState.size} px</b></label>
        <span class="paint-sep" aria-hidden="true"></span>
        <div class="paint-swatches" role="group" aria-label="颜色">${swatches}<div class="paint-custom-wrap" data-paint-wheel-wrap>
          <button class="paint-custom" type="button" data-paint-wheel-toggle aria-haspopup="dialog" aria-expanded="false" aria-label="打开色相环调色" title="色相环调色"><i data-paint-cur></i></button>
          <div class="paint-wheel" data-paint-wheel hidden role="dialog" aria-label="色相环调色">
            <div class="pw-head"><b>色相环调色</b><small>DAWNUI · COLOUR WHEEL</small></div>
            <div class="pw-body">
              <div class="pw-stage" data-pw-stage tabindex="0" role="slider" aria-label="色相环与饱和度明度区：左右方向键调色相，上下方向键调明度，按住 Shift 上下调饱和度" aria-valuetext="当前颜色">
                <i class="pw-ring" aria-hidden="true"></i>
                <i class="pw-sv" data-pw-sv aria-hidden="true"></i>
                <i class="pw-knob" data-pw-hk aria-hidden="true"></i>
                <i class="pw-knob pw-knob-s" data-pw-sk aria-hidden="true"></i>
              </div>
              <div class="pw-info">
                <i class="pw-preview" data-pw-preview aria-hidden="true"></i>
                <span class="pw-hex" data-pw-hex>#15171B</span>
                <span class="pw-rgb" data-pw-rgb>rgb 21 23 27</span>
                <small class="pw-sub">邻近色 · 点击换色</small>
                <div class="pw-pal" data-pw-pal>
                  <button type="button" data-pw-pick="0" aria-label="邻近色 1"></button>
                  <button type="button" data-pw-pick="1" aria-label="邻近色 2"></button>
                  <button type="button" data-pw-pick="2" aria-label="邻近色 3"></button>
                  <button type="button" data-pw-pick="3" aria-label="邻近色 4"></button>
                  <button type="button" data-pw-pick="4" aria-label="邻近色 5"></button>
                </div>
              </div>
            </div>
            <p class="pw-tip">拖外环选色相，拖内方块调饱和度与明度；点左右邻近色快速换色，Esc 收起。</p>
          </div>
        </div></div>
        <div class="paint-actions">
          <button class="paint-btn" type="button" data-paint-act="undo" title="撤销 · Ctrl+Z" disabled>${icon('undo')}<span>撤销</span></button>
          <button class="paint-btn" type="button" data-paint-act="redo" title="重做 · Ctrl+Shift+Z" disabled>${icon('redo')}<span>重做</span></button>
          <button class="paint-btn" type="button" data-paint-act="clear" title="清空画布">${icon('trash')}<span>清空</span></button>
          <button class="paint-btn is-primary" type="button" data-paint-act="save" title="保存 PNG 到桌面 · Ctrl+S">${icon('save')}<span>保存到桌面</span></button>
        </div>
      </div>
      <div class="paint-stage" data-paint-stage>
        <div class="paint-paper" data-paint-paper data-tool="${paintState.tool}">
          <canvas width="${PAINT_W}" height="${PAINT_H}" aria-label="画图画布"></canvas>
        </div>
      </div>
      <div class="paint-foot">
        <span class="paint-cur"><i data-paint-dot></i><span data-paint-info></span></span>
        <span class="paint-tip">Ctrl+Z 撤销 · Ctrl+Shift+Z 重做 · Ctrl+S 保存到桌面 · [ ] 调整笔刷 · 按住 Shift 画正圆 / 正方形</span>
      </div>
    </div>`;
  }

  function mountPaint(el, win) {
    const canvas = $('canvas', el);
    const stage = $('[data-paint-stage]', el);
    const paper = $('[data-paint-paper]', el);
    if (!canvas || !stage || !paper || !canvas.getContext) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const W = PAINT_W, H = PAINT_H;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const history = [];
    const future = [];
    const MAX_HIST = 18;
    const st = paintState;
    let drawing = null;
    let baseSnap = null;
    let armTimer = null;
    let infoTimer = null;

    /* —— DawnUI Colour Wheel 适配：色相环 (RO 60 / RI 46) + 中心饱和度/明度方块 (66×66) —— */
    const PW_CX = 68, PW_CY = 68, PW_RI = 46, PW_RO = 60, PW_SQ = 66, PW_SQX = 35, PW_SQY = 35;
    const wheelWrap = $('[data-paint-wheel-wrap]', el);
    const wheelEl = $('[data-paint-wheel]', el);
    const wheelBtn = $('[data-paint-wheel-toggle]', el);
    const pwStage = $('[data-pw-stage]', el);
    const wheelState = { h: 226, s: 0.65, v: 0.9, open: false, mode: '', pid: null };
    const pwHexRgb = (hex) => {
      let h = String(hex || '').replace('#', '').trim();
      if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      if (!/^[0-9a-f]{6}$/i.test(h)) h = '15171b';
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    };
    const pwRgbToHsv = (r, g, b) => {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
      let h = 0;
      if (d > 0.00001) {
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60; if (h < 0) h += 360;
      }
      return { h, s: max > 0 ? d / max : 0, v: max };
    };
    const pwHsvToRgb = (h, s, v) => {
      const hh = ((h % 360) + 360) % 360;
      const c = v * s, x = c * (1 - Math.abs(((hh / 60) % 2) - 1)), m = v - c;
      let r = 0, g = 0, b = 0;
      if (hh < 60) { r = c; g = x; } else if (hh < 120) { r = x; g = c; } else if (hh < 180) { g = c; b = x; }
      else if (hh < 240) { g = x; b = c; } else if (hh < 300) { r = x; b = c; } else { r = c; b = x; }
      return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
    };
    const pwRgbHex = (r, g, b) => '#' + [r, g, b].map((x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
    const setWheelColorFromHsv = () => {
      const rgb = pwHsvToRgb(wheelState.h, wheelState.s, wheelState.v);
      st.color = pwRgbHex(rgb[0], rgb[1], rgb[2]).toLowerCase();
    };
    const syncWheelHsvFromColor = () => {
      const rgb = pwHexRgb(st.color);
      const hsv = pwRgbToHsv(rgb[0], rgb[1], rgb[2]);
      if (hsv.v <= 0.004) { wheelState.s = 0; wheelState.v = 0; return; }
      if (hsv.s > 0.004) wheelState.h = hsv.h;
      wheelState.s = hsv.s; wheelState.v = hsv.v;
    };
    const setWheelOpen = (open) => {
      if (!wheelEl || !wheelBtn) return;
      wheelState.open = !!open;
      wheelEl.hidden = !wheelState.open;
      wheelBtn.setAttribute('aria-expanded', wheelState.open ? 'true' : 'false');
      if (wheelState.open) { syncWheelHsvFromColor(); syncChrome(); }
      else { wheelState.mode = ''; wheelState.pid = null; }
    };
    const renderWheel = () => {
      if (!wheelEl) return;
      const rgb = pwHsvToRgb(wheelState.h, wheelState.s, wheelState.v);
      const hex = pwRgbHex(rgb[0], rgb[1], rgb[2]);
      const sv = $('[data-pw-sv]', wheelEl), hk = $('[data-pw-hk]', wheelEl), sk = $('[data-pw-sk]', wheelEl);
      const prev = $('[data-pw-preview]', wheelEl), hexEl = $('[data-pw-hex]', wheelEl), rgbEl = $('[data-pw-rgb]', wheelEl);
      const hNorm = ((wheelState.h % 360) + 360) % 360;
      if (sv) sv.style.background = `linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,hsl(${hNorm.toFixed(1)},100%,50%))`;
      if (hk) {
        const a = hNorm * Math.PI / 180;
        hk.style.left = (PW_CX + Math.sin(a) * ((PW_RO + PW_RI) / 2)).toFixed(2) + 'px';
        hk.style.top = (PW_CY - Math.cos(a) * ((PW_RO + PW_RI) / 2)).toFixed(2) + 'px';
        hk.style.background = `hsl(${hNorm.toFixed(1)},95%,55%)`;
      }
      if (sk) {
        sk.style.left = (PW_SQX + wheelState.s * PW_SQ).toFixed(2) + 'px';
        sk.style.top = (PW_SQY + (1 - wheelState.v) * PW_SQ).toFixed(2) + 'px';
        sk.style.background = hex;
      }
      if (prev) prev.style.background = hex;
      if (hexEl) hexEl.textContent = hex;
      if (rgbEl) rgbEl.textContent = `rgb ${rgb[0]} ${rgb[1]} ${rgb[2]}`;
      if (pwStage) pwStage.setAttribute('aria-valuetext', `${hex}，色相 ${Math.round(hNorm)} 度`);
      const palBtns = $$('[data-pw-pick]', wheelEl);
      palBtns.forEach((btn, i) => {
        const off = (i - 2) * 20;
        const nrgb = pwHsvToRgb(hNorm + off, wheelState.s, wheelState.v);
        const nhex = pwRgbHex(nrgb[0], nrgb[1], nrgb[2]);
        btn.style.setProperty('--c', nhex);
        btn.dataset.pwColor = nhex;
        btn.setAttribute('aria-pressed', String(off === 0));
        btn.title = nhex + (off === 0 ? ' · 当前' : ` · 色相 ${off > 0 ? '+' : ''}${off}°`);
      });
    };

    const toolName = (id) => { const t = PAINT_TOOLS.find((x) => x.id === id); return t ? t.label : id; };
    const syncChrome = () => {
      const undoBtn = $('[data-paint-act="undo"]', el), redoBtn = $('[data-paint-act="redo"]', el);
      if (undoBtn) undoBtn.disabled = history.length === 0;
      if (redoBtn) redoBtn.disabled = future.length === 0;
      $$('[data-paint-tool]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.paintTool === st.tool)));
      paper.dataset.tool = st.tool;
      $$('[data-paint-color]', el).forEach((b) => b.setAttribute('aria-pressed', String(String(b.dataset.paintColor || '').toLowerCase() === st.color.toLowerCase())));
      const info = $('[data-paint-info]', el);
      if (info) info.textContent = `${toolName(st.tool)} · 笔刷 ${st.size} px · ${st.color.toUpperCase()} · 画布 ${W}×${H}`;
      el.style.setProperty('--cur', st.color);
      const cur = $('[data-paint-cur]', el);
      if (cur) cur.style.background = st.color;
      if (!wheelState.mode) syncWheelHsvFromColor();
      renderWheel();
      const sv = $('[data-paint-size-val]', el), sr = $('[data-paint-size]', el);
      if (sv) sv.textContent = st.size + ' px';
      if (sr && Number(sr.value) !== st.size) sr.value = String(st.size);
    };
    const flashInfo = (text) => {
      const info = $('[data-paint-info]', el);
      if (!info) return;
      info.textContent = text;
      clearTimeout(infoTimer);
      infoTimer = setTimeout(() => { if (el.isConnected) syncChrome(); }, 1100);
    };
    const fit = () => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const s = Math.min(r.width / W, r.height / H);
      const cw = Math.max(160, Math.floor(W * s)), ch = Math.max(102, Math.floor(H * s));
      canvas.style.width = cw + 'px';
      canvas.style.height = ch + 'px';
    };
    let ro = null;
    fit();
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(fit);
      ro.observe(stage);
    }

    const hexToRgb = (hex) => {
      let h = String(hex || '').replace('#', '').trim();
      if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 0, g: 0, b: 0 };
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
    };
    const pushHistory = () => {
      try {
        history.push(ctx.getImageData(0, 0, W, H));
        if (history.length > MAX_HIST) history.shift();
        future.length = 0;
        syncChrome();
      } catch (err) {}
    };
    const undo = () => {
      if (!history.length) return;
      try {
        future.push(ctx.getImageData(0, 0, W, H));
        ctx.putImageData(history.pop(), 0, 0);
        syncChrome();
        flashInfo('已撤销一步');
      } catch (err) {}
    };
    const redo = () => {
      if (!future.length) return;
      try {
        history.push(ctx.getImageData(0, 0, W, H));
        ctx.putImageData(future.pop(), 0, 0);
        syncChrome();
        flashInfo('已重做一步');
      } catch (err) {}
    };
    const posOf = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / (r.width || 1)) * W;
      const y = ((e.clientY - r.top) / (r.height || 1)) * H;
      return { x: clamp(x, 0, W - 1), y: clamp(y, 0, H - 1) };
    };
    const strokeColor = () => (st.tool === 'eraser' ? '#ffffff' : st.color);
    const floodFill = (sx, sy, hex) => {
      try {
        const img = ctx.getImageData(0, 0, W, H);
        const d = img.data;
        const fx = Math.round(sx), fy = Math.round(sy);
        const start = (fy * W + fx) * 4;
        const target = [d[start], d[start + 1], d[start + 2], d[start + 3]];
        const fill = hexToRgb(hex);
        if (target[0] === fill.r && target[1] === fill.g && target[2] === fill.b && target[3] === 255) return false;
        const match = (i) => Math.abs(d[i] - target[0]) <= 24 && Math.abs(d[i + 1] - target[1]) <= 24 && Math.abs(d[i + 2] - target[2]) <= 24 && Math.abs(d[i + 3] - target[3]) <= 24;
        const seen = new Uint8Array(W * H);
        const stack = [fx, fy];
        seen[fy * W + fx] = 1;
        while (stack.length) {
          const y = stack.pop(), x = stack.pop();
          let lx = x;
          while (lx > 0 && !seen[y * W + lx - 1] && match((y * W + lx - 1) * 4)) lx -= 1;
          let rx = x;
          while (rx < W - 1 && !seen[y * W + rx + 1] && match((y * W + rx + 1) * 4)) rx += 1;
          for (let cx = lx; cx <= rx; cx += 1) {
            const idx = y * W + cx;
            if (seen[idx] || !match(idx * 4)) continue;
            seen[idx] = 1;
            const p = idx * 4;
            d[p] = fill.r; d[p + 1] = fill.g; d[p + 2] = fill.b; d[p + 3] = 255;
            if (y > 0 && !seen[idx - W] && match((idx - W) * 4)) stack.push(cx, y - 1);
            if (y < H - 1 && !seen[idx + W] && match((idx + W) * 4)) stack.push(cx, y + 1);
          }
        }
        ctx.putImageData(img, 0, 0);
        return true;
      } catch (err) { return false; }
    };
    const drawShape = (from, to, shiftKey) => {
      if (!baseSnap) return;
      ctx.putImageData(baseSnap, 0, 0);
      ctx.lineWidth = st.size;
      ctx.strokeStyle = strokeColor();
      let tx = to.x, ty = to.y;
      ctx.beginPath();
      if (st.tool === 'line') {
        if (shiftKey) {
          const dx = tx - from.x, dy = ty - from.y;
          const len = Math.hypot(dx, dy);
          const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
          tx = from.x + Math.cos(ang) * len;
          ty = from.y + Math.sin(ang) * len;
        }
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      } else if (st.tool === 'rect' || st.tool === 'ellipse') {
        let dx = tx - from.x, dy = ty - from.y;
        if (shiftKey) { const m = Math.max(Math.abs(dx), Math.abs(dy)); dx = (dx < 0 ? -1 : 1) * m; dy = (dy < 0 ? -1 : 1) * m; }
        const x0 = Math.min(from.x, from.x + dx), y0 = Math.min(from.y, from.y + dy);
        const w = Math.abs(dx), h = Math.abs(dy);
        if (st.tool === 'rect') ctx.strokeRect(x0, y0, w, h);
        else { ctx.ellipse(x0 + w / 2, y0 + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2); ctx.stroke(); }
      }
    };
    const savePaintToDesktop = (btn) => {
      if (!btn || btn.disabled) return;
      const label = $('span', btn);
      const old = label ? label.textContent : '';
      btn.disabled = true;
      if (label) label.textContent = '保存中…';
      const done = () => { if (btn.isConnected) { btn.disabled = false; if (label) label.textContent = old || '保存到桌面'; } };
      try {
        canvas.toBlob((blob) => {
          if (!blob) { done(); showToast('保存失败，请重试', 2400, 'info'); return; }
          try {
            const file = new File([blob], '我的画作.png', { type: 'image/png' });
            Promise.resolve(handleIncomingFiles([file])).finally(done);
          } catch (err) { done(); showToast('保存失败，请重试', 2400, 'info'); }
        }, 'image/png');
      } catch (err) { done(); showToast('保存失败，请重试', 2400, 'info'); }
    };

    /* —— DawnUI Colour Wheel：外环选色相，内方块调饱和度 / 明度 —— */
    if (pwStage) {
      const pwPoint = (e) => {
        const r = pwStage.getBoundingClientRect();
        return { x: (e.clientX - r.left) * (136 / (r.width || 136)), y: (e.clientY - r.top) * (136 / (r.height || 136)) };
      };
      const pwSetPoint = (q) => {
        if (wheelState.mode === 'ring') {
          let a = Math.atan2(q.x - PW_CX, -(q.y - PW_CY)) * 180 / Math.PI;
          if (a < 0) a += 360;
          let d = a - (wheelState.h % 360);
          d = ((d + 540) % 360) - 180;
          wheelState.h = (wheelState.h + d + 360) % 360;
        } else if (wheelState.mode === 'sq') {
          wheelState.s = clamp((q.x - PW_SQX) / PW_SQ, 0, 1);
          wheelState.v = clamp(1 - (q.y - PW_SQY) / PW_SQ, 0, 1);
        }
      };
      pwStage.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        const q = pwPoint(e);
        const dist = Math.hypot(q.x - PW_CX, q.y - PW_CY);
        if (dist > PW_RI - 4 && dist < PW_RO + 7) wheelState.mode = 'ring';
        else if (Math.abs(q.x - PW_CX) <= PW_SQ / 2 + 4 && Math.abs(q.y - PW_CY) <= PW_SQ / 2 + 4) wheelState.mode = 'sq';
        else return;
        wheelState.pid = e.pointerId;
        try { pwStage.setPointerCapture(e.pointerId); } catch (err) {}
        pwSetPoint(q);
        setWheelColorFromHsv();
        syncChrome();
      });
      pwStage.addEventListener('pointermove', (e) => {
        if (!wheelState.mode || e.pointerId !== wheelState.pid) return;
        pwSetPoint(pwPoint(e));
        setWheelColorFromHsv();
        syncChrome();
      });
      const pwEnd = (e) => {
        if (!wheelState.mode || (e && e.pointerId !== undefined && e.pointerId !== wheelState.pid)) return;
        wheelState.mode = ''; wheelState.pid = null;
        try { pwStage.releasePointerCapture(e.pointerId); } catch (err) {}
      };
      pwStage.addEventListener('pointerup', pwEnd);
      pwStage.addEventListener('pointercancel', pwEnd);
      pwStage.addEventListener('keydown', (e) => {
        if (!wheelState.open) return;
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault(); e.stopPropagation();
        wheelState.mode = '';
        if (e.key === 'ArrowLeft') wheelState.h = (wheelState.h - 2 + 360) % 360;
        else if (e.key === 'ArrowRight') wheelState.h = (wheelState.h + 2) % 360;
        else if (e.key === 'ArrowUp') { if (e.shiftKey) wheelState.s = clamp(wheelState.s + 0.04, 0, 1); else wheelState.v = clamp(wheelState.v + 0.04, 0, 1); }
        else if (e.key === 'ArrowDown') { if (e.shiftKey) wheelState.s = clamp(wheelState.s - 0.04, 0, 1); else wheelState.v = clamp(wheelState.v - 0.04, 0, 1); }
        setWheelColorFromHsv();
        syncChrome();
      });
    }
    el.addEventListener('pointerdown', (e) => {
      if (!wheelState.open || !wheelWrap) return;
      const t = e.target instanceof Node ? e.target : null;
      if (t && !wheelWrap.contains(t)) setWheelOpen(false);
    }, true);

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      const p = posOf(e);
      if (st.tool === 'pick') {
        try {
          const d = ctx.getImageData(Math.round(p.x), Math.round(p.y), 1, 1).data;
          const hex = '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
          st.color = hex;
          syncChrome();
          flashInfo(`已取色 ${hex.toUpperCase()}`);
        } catch (err) {}
        return;
      }
      if (st.tool === 'fill') {
        pushHistory();
        if (floodFill(p.x, p.y, st.color)) { syncChrome(); flashInfo('已填充'); }
        else { history.pop(); syncChrome(); }
        return;
      }
      pushHistory();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      if (st.tool === 'brush' || st.tool === 'eraser') {
        ctx.lineWidth = st.size;
        ctx.strokeStyle = strokeColor();
        ctx.fillStyle = strokeColor();
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, st.size / 2), 0, Math.PI * 2);
        ctx.fill();
        drawing = { id: e.pointerId, mode: 'free', last: p };
      } else {
        baseSnap = ctx.getImageData(0, 0, W, H);
        drawing = { id: e.pointerId, mode: 'shape', from: p };
        drawShape(p, p, e.shiftKey);
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing || e.pointerId !== drawing.id) return;
      const p = posOf(e);
      if (drawing.mode === 'free') {
        ctx.lineWidth = st.size;
        ctx.strokeStyle = strokeColor();
        ctx.beginPath();
        ctx.moveTo(drawing.last.x, drawing.last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        drawing.last = p;
      } else {
        drawShape(drawing.from, p, e.shiftKey);
      }
    });
    const endStroke = (e) => {
      if (!drawing || (e && e.pointerId !== undefined && e.pointerId !== drawing.id)) return;
      drawing = null;
      baseSnap = null;
      syncChrome();
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);
    canvas.addEventListener('pointerleave', (e) => { if (drawing && drawing.mode === 'free' && e.buttons === 0) endStroke(e); });

    el.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const toolBtn = t.closest('[data-paint-tool]');
      if (toolBtn) { st.tool = toolBtn.dataset.paintTool; syncChrome(); flashInfo(`当前工具：${toolName(st.tool)}`); return; }
      const wheelToggle = t.closest('[data-paint-wheel-toggle]');
      if (wheelToggle) { setWheelOpen(!wheelState.open); return; }
      const pwPick = t.closest('[data-pw-pick]');
      if (pwPick && wheelEl && wheelEl.contains(pwPick)) {
        const idx = Number(pwPick.dataset.pwPick);
        if (Number.isFinite(idx)) {
          const off = (idx - 2) * 20;
          wheelState.h = ((wheelState.h + off) % 360 + 360) % 360;
          setWheelColorFromHsv();
          syncChrome();
        }
        return;
      }
      const colorBtn = t.closest('[data-paint-color]');
      if (colorBtn) { st.color = colorBtn.dataset.paintColor; syncChrome(); return; }
      const actBtn = t.closest('[data-paint-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.paintAct;
      if (act === 'undo') { undo(); return; }
      if (act === 'redo') { redo(); return; }
      if (act === 'clear') {
        const label = $('span', actBtn);
        if (!actBtn.classList.contains('is-arm')) {
          actBtn.classList.add('is-arm');
          if (label) label.textContent = '再点一次清空';
          clearTimeout(armTimer);
          armTimer = setTimeout(() => {
            actBtn.classList.remove('is-arm');
            if (label) label.textContent = '清空';
          }, 2800);
          return;
        }
        clearTimeout(armTimer);
        actBtn.classList.remove('is-arm');
        if (label) label.textContent = '清空';
        pushHistory();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        syncChrome();
        flashInfo('已清空画布 · 可以撤销');
        if (prefs.motion && typeof paper.animate === 'function') {
          try { paper.animate([{ transform: 'scale(.985)', opacity: .72 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' }); } catch (err) {}
        }
        return;
      }
      if (act === 'save') savePaintToDesktop(actBtn);
    });
    el.addEventListener('input', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.matches('[data-paint-custom]')) { st.color = t.value; syncChrome(); return; }
      if (t.matches('[data-paint-size]')) {
        const v = clamp(Math.round(Number(t.value) || 8), 1, 64);
        st.size = v;
        const sv = $('[data-paint-size-val]', el);
        if (sv) sv.textContent = v + ' px';
        const info = $('[data-paint-info]', el);
        if (info) info.textContent = `${toolName(st.tool)} · 笔刷 ${v} px · ${st.color.toUpperCase()} · 画布 ${W}×${H}`;
      }
    });
    const winEl = el.closest('.window') || el;
    const keyHandler = (e) => {
      const rec = state.activeId ? state.windows.get(state.activeId) : null;
      if (!rec || rec.el !== winEl) return;
      const t = e.target;
      if (t instanceof HTMLElement && t.matches('input, textarea, select, [contenteditable="true"]')) {
        if (!((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's')) return;
      }
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (e.key === 'Escape' && wheelState.open) {
        e.preventDefault(); e.stopPropagation();
        setWheelOpen(false);
        if (wheelBtn) { try { wheelBtn.focus({ preventScroll: true }); } catch (err) {} }
        return;
      }
      if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && k === 'y') { e.preventDefault(); redo(); return; }
      if (mod && k === 's') { e.preventDefault(); const b = $('[data-paint-act="save"]', el); if (b) savePaintToDesktop(b); return; }
      if (mod || e.altKey) return;
      if (e.key === '[' || e.key === ']') {
        e.preventDefault();
        const step = st.size < 16 ? 1 : 2;
        st.size = clamp(st.size + (e.key === ']' ? step : -step), 1, 64);
        syncChrome();
        flashInfo(`笔刷 ${st.size} px`);
        return;
      }
      const tool = PAINT_TOOLS.find((x) => x.key.toLowerCase() === k);
      if (tool) { e.preventDefault(); st.tool = tool.id; syncChrome(); flashInfo(`已切换到${tool.label}`); }
    };
    document.addEventListener('keydown', keyHandler);
    win._cleanup = () => {
      clearTimeout(armTimer);
      clearTimeout(infoTimer);
      document.removeEventListener('keydown', keyHandler);
      if (ro) { try { ro.disconnect(); } catch (err) {} }
    };
    syncChrome();
    /* 窗口打开动画结束后再量一次画布区域，避免初始 0 尺寸 */
    setTimeout(() => { if (el.isConnected) fit(); }, 60);
    if (typeof win._focusInput !== 'function') win._focusInput = () => {};
  }

  /* =========================================================
     第五轮 · 日历（Calendar）
     ========================================================= */
  const CAL_EVENTS_KEY = 'zjs-win11-calendar-events';
  const CAL_TONES = [
    { id: 'ink', label: '墨黑' },
    { id: 'blue', label: '雾蓝' },
    { id: 'green', label: '苔绿' },
    { id: 'amber', label: '琥珀' },
    { id: 'rose', label: '胭脂' }
  ];
  const CAL_FESTIVALS = { '1-1': '元旦', '2-14': '情人节', '3-8': '妇女节', '3-12': '植树节', '4-1': '愚人节', '5-1': '劳动节', '5-4': '青年节', '6-1': '儿童节', '7-1': '建党节', '8-1': '建军节', '9-10': '教师节', '10-1': '国庆节', '10-31': '万圣夜', '12-24': '平安夜', '12-25': '圣诞节' };
  const CAL_MAX_PER_DAY = 16;

  function loadCalEvents() {
    try {
      const raw = localStorage.getItem(CAL_EVENTS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      const out = {};
      if (!parsed || typeof parsed !== 'object') return out;
      Object.keys(parsed).forEach((key) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
        const list = Array.isArray(parsed[key]) ? parsed[key] : [];
        const items = [];
        list.forEach((it) => {
          if (!it || typeof it.title !== 'string' || !it.title.trim()) return;
          items.push({
            id: typeof it.id === 'string' && it.id ? it.id : ('ce-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36)),
            title: it.title.trim().slice(0, 60),
            time: typeof it.time === 'string' && /^\d{2}:\d{2}$/.test(it.time) ? it.time : '',
            tone: CAL_TONES.some((t) => t.id === it.tone) ? it.tone : 'ink',
            done: !!it.done,
            createdAt: Number(it.createdAt) || Date.now()
          });
        });
        if (items.length) out[key] = items.slice(0, CAL_MAX_PER_DAY);
      });
      return out;
    } catch (err) { return {}; }
  }
  let calEvents = loadCalEvents();
  function saveCalEvents() {
    try { localStorage.setItem(CAL_EVENTS_KEY, JSON.stringify(calEvents)); } catch (err) {}
  }
  function calKeyOf(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function calDateFromKey(key) {
    const p = String(key || '').split('-').map(Number);
    return new Date(p[0] || 1970, (p[1] || 1) - 1, p[2] || 1);
  }
  function calEventsFor(key) {
    const list = Array.isArray(calEvents[key]) ? calEvents[key] : [];
    return list.slice().sort((a, b) => (Number(a.done) - Number(b.done)) || String(a.time || '99:99').localeCompare(String(b.time || '99:99')) || (a.createdAt - b.createdAt));
  }
  function calFestivalOf(d) { return CAL_FESTIVALS[`${d.getMonth() + 1}-${d.getDate()}`] || ''; }
  const calAppState = { year: 0, month: 0, selected: '', tone: 'ink', draftTitle: '', draftTime: '', ready: false };
  function calEnsureState() {
    if (calAppState.ready) return;
    const t = new Date();
    calAppState.year = t.getFullYear();
    calAppState.month = t.getMonth();
    calAppState.selected = calKeyOf(t);
    calAppState.ready = true;
  }
  function calAppShell() {
    return `<div class="calm-app">
      <header class="calm-bar">
        <div class="calm-title">
          <span class="calm-mark">${icon('calendar')}</span>
          <div><b data-calm-month></b><small data-calm-sub></small></div>
        </div>
        <div class="calm-nav">
          <button type="button" data-calm-act="prev" aria-label="上个月" title="上个月 · ←">${icon('chevron-left')}</button>
          <button type="button" data-calm-act="today" class="calm-today-btn" title="回到今天 · T">今天</button>
          <button type="button" data-calm-act="next" aria-label="下个月" title="下个月 · →">${icon('chevron-right')}</button>
        </div>
      </header>
      <div class="calm-body">
        <section class="calm-month" aria-label="月历">
          <div class="calm-week" aria-hidden="true"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>
          <div class="calm-grid" data-calm-grid></div>
        </section>
        <aside class="calm-side" aria-label="当日日程">
          <div class="calm-dayhead" data-calm-dayhead></div>
          <form class="calm-add" data-calm-form autocomplete="off">
            <input class="calm-title-input" data-calm-title type="text" maxlength="60" placeholder="添加一条日程，回车保存" aria-label="日程内容">
            <div class="calm-add-row">
              <input class="calm-time-input" data-calm-time type="time" aria-label="时间（可选）" title="时间（可选）">
              <div class="calm-tones" role="group" aria-label="标签颜色">${CAL_TONES.map((t) => `<button class="calm-tone tone-${t.id}" type="button" data-calm-tone="${t.id}" aria-pressed="false" aria-label="${t.label}" title="${t.label}"></button>`).join('')}</div>
              <button class="calm-add-btn" type="submit" aria-label="添加日程">${icon('plus')}<span>添加</span></button>
            </div>
          </form>
          <div class="calm-list" data-calm-list></div>
          <footer class="calm-foot" data-calm-foot></footer>
        </aside>
      </div>
    </div>`;
  }
  function calCellHTML(d, todayKey) {
    const key = calKeyOf(d);
    const isOther = d.getMonth() !== calAppState.month;
    const isToday = key === todayKey;
    const isSel = key === calAppState.selected;
    const fest = calFestivalOf(d);
    const evs = calEventsFor(key);
    const tone = (e) => `tone-${e.tone || 'ink'}`;
    let chips = '';
    if (evs.length) {
      const shown = evs.slice(0, 2).map((e) => `<span class="calm-chip ${tone(e)}${e.done ? ' is-done' : ''}">${e.time ? esc(e.time) + ' ' : ''}${esc(e.title)}</span>`).join('');
      const more = evs.length > 2 ? `<span class="calm-more">+${evs.length - 2} 项</span>` : '';
      chips = `<span class="calm-chips">${shown}${more}</span>`;
    }
    const dots = evs.length ? `<span class="calm-dots" aria-hidden="true">${evs.slice(0, 4).map((e) => `<i class="${tone(e)}"></i>`).join('')}</span>` : '';
    const cls = 'calm-cell' + (isOther ? ' is-other' : '') + (isToday ? ' is-today' : '') + (isSel ? ' is-selected' : '') + (evs.length ? ' has-events' : '');
    const aria = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${WEEK_FULL[d.getDay()]}${fest ? ' ' + fest : ''}${isToday ? ' · 今天' : ''}${evs.length ? ' · ' + evs.length + ' 项日程' : ''}`;
    return `<button class="${cls}" type="button" data-calm-date="${key}" aria-pressed="${isSel ? 'true' : 'false'}" aria-label="${esc(aria)}"${isOther ? ' tabindex="-1"' : ''}${isToday ? ' aria-current="date"' : ''}>
      <span class="calm-dnum">${d.getDate()}</span>
      ${fest ? `<span class="calm-fest">${esc(fest)}</span>` : ''}
      ${chips}${dots}
    </button>`;
  }
  function calDayListHTML(key) {
    const evs = calEventsFor(key);
    if (!evs.length) return `<div class="calm-empty">${icon('sparkles')}<span>这一天还没有安排<br>在上方写下第一条日程吧</span></div>`;
    return evs.map((e) => `<div class="calm-item tone-${e.tone || 'ink'}${e.done ? ' is-done' : ''}" data-calm-id="${esc(e.id)}">
      <button class="calm-check" type="button" data-calm-act="toggle" data-calm-id="${esc(e.id)}" aria-pressed="${e.done ? 'true' : 'false'}" aria-label="${e.done ? '标记为未完成' : '标记为完成'}">${icon('check')}</button>
      <div class="calm-item-main"><b>${esc(e.title)}</b><small>${e.time ? esc(e.time) : '全天'} · ${e.done ? '已完成' : '未完成'}</small></div>
      <button class="calm-del" type="button" data-calm-act="del" data-calm-id="${esc(e.id)}" aria-label="删除日程" title="删除日程">${icon('trash')}</button>
    </div>`).join('');
  }
  function paintCalendar(root, opts) {
    opts = opts || {};
    calEnsureState();
    const st = calAppState;
    const todayKey = calKeyOf(new Date());
    const monthEl = $('[data-calm-month]', root), subEl = $('[data-calm-sub]', root);
    if (monthEl) monthEl.textContent = `${st.year}年${st.month + 1}月`;
    const monthPrefix = `${st.year}-${pad2(st.month + 1)}-`;
    let monthCount = 0, monthDone = 0, yearCount = 0;
    Object.keys(calEvents).forEach((k) => {
      const list = calEvents[k] || [];
      yearCount += list.length;
      if (k.indexOf(monthPrefix) !== 0) return;
      list.forEach((e) => { monthCount += 1; if (e.done) monthDone += 1; });
    });
    if (subEl) subEl.textContent = monthCount ? `本月 ${monthCount} 项日程 · 已完成 ${monthDone} 项` : '本月还没有日程 · 选中日期即可添加';
    const grid = $('[data-calm-grid]', root);
    if (grid) {
      const first = new Date(st.year, st.month, 1);
      const offset = (first.getDay() + 6) % 7;
      const startDate = new Date(st.year, st.month, 1 - offset);
      let html = '';
      for (let i = 0; i < 42; i += 1) {
        const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
        html += calCellHTML(d, todayKey);
      }
      grid.innerHTML = html;
      grid.classList.remove('is-next', 'is-prev');
      const dir = opts.slide === 'next' ? 'is-next' : (opts.slide === 'prev' ? 'is-prev' : '');
      if (dir && dawnMotion()) { void grid.offsetWidth; grid.classList.add(dir); }
      if (opts.focusCell) {
        const cell = $('.calm-cell.is-selected', grid);
        if (cell) cell.focus({ preventScroll: true });
      }
    }
    const selDate = calDateFromKey(st.selected);
    const fest = calFestivalOf(selDate);
    const isToday = st.selected === todayKey;
    const selEvents = calEventsFor(st.selected);
    const head = $('[data-calm-dayhead]', root);
    if (head) {
      head.innerHTML = `<div class="calm-daynum">${selDate.getDate()}</div><div><b>${selDate.getMonth() + 1}月${selDate.getDate()}日 · ${WEEK_FULL[selDate.getDay()]}${fest ? ' · ' + esc(fest) : ''}</b><small>${isToday ? '今天' : `${selDate.getFullYear()} 年`} · ${selEvents.length ? selEvents.length + ' 项日程' : '没有日程安排'}</small></div>`;
    }
    const list = $('[data-calm-list]', root);
    if (list) {
      list.innerHTML = calDayListHTML(st.selected);
      if (opts.newId) {
        const row = $('.calm-item[data-calm-id="' + opts.newId + '"]', list);
        if (row) row.classList.add('is-new');
      }
    }
    const foot = $('[data-calm-foot]', root);
    if (foot) foot.innerHTML = `<span>${yearCount ? '日程保存在本机浏览器 · 全年 ' + yearCount + ' 项' : '小提示：按 T 回到今天'}</span><span>${isToday ? '今天 · ' + todayKey : '← → 切换月份'}</span>`;
    $$('[data-calm-tone]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.calmTone === st.tone)));
    const titleInput = $('[data-calm-title]', root), timeInput = $('[data-calm-time]', root);
    if (titleInput && titleInput.value !== st.draftTitle) titleInput.value = st.draftTitle;
    if (timeInput && timeInput.value !== st.draftTime) timeInput.value = st.draftTime;
  }
  function renderCalendar() {
    calEnsureState();
    return calAppShell();
  }
  function mountCalendar(el, win) {
    calEnsureState();
    el.innerHTML = calAppShell();
    const st = calAppState;
    const shiftMonth = (delta, focusCell) => {
      let y = st.year, m = st.month + delta;
      if (m < 0) { m = 11; y -= 1; } else if (m > 11) { m = 0; y += 1; }
      st.year = y; st.month = m;
      const day = Math.min(calDateFromKey(st.selected).getDate(), new Date(y, m + 1, 0).getDate());
      st.selected = `${y}-${pad2(m + 1)}-${pad2(day || 1)}`;
      paintCalendar(el, { slide: delta > 0 ? 'next' : 'prev', focusCell });
    };
    const goToday = () => {
      const t = new Date();
      const dir = t.getFullYear() !== st.year ? (t.getFullYear() > st.year ? 'next' : 'prev') : (t.getMonth() !== st.month ? (t.getMonth() > st.month ? 'next' : 'prev') : '');
      st.year = t.getFullYear(); st.month = t.getMonth(); st.selected = calKeyOf(t);
      paintCalendar(el, { slide: dir, focusCell: true });
    };
    const selectDate = (key) => {
      const d = calDateFromKey(key);
      const dir = d.getFullYear() !== st.year ? (d.getFullYear() > st.year ? 'next' : 'prev') : (d.getMonth() !== st.month ? (d.getMonth() > st.month ? 'next' : 'prev') : '');
      st.year = d.getFullYear(); st.month = d.getMonth(); st.selected = key;
      paintCalendar(el, { slide: dir, focusCell: true });
    };
    const addEvent = () => {
      const titleInput = $('[data-calm-title]', el);
      const title = String(st.draftTitle || '').trim();
      const form = $('[data-calm-form]', el);
      if (!title) {
        if (form) {
          form.classList.remove('is-shake');
          void form.offsetWidth;
          form.classList.add('is-shake');
          setTimeout(() => { if (form.isConnected) form.classList.remove('is-shake'); }, 380);
        }
        if (titleInput) titleInput.focus();
        showToast('先写下日程内容吧', 1900, 'info');
        return;
      }
      const key = st.selected;
      const list = Array.isArray(calEvents[key]) ? calEvents[key].slice() : [];
      if (list.length >= CAL_MAX_PER_DAY) { showToast(`同一天最多记录 ${CAL_MAX_PER_DAY} 项日程`, 2400, 'info'); return; }
      const ev = {
        id: 'ce-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0'),
        title: title.slice(0, 60),
        time: /^\d{2}:\d{2}$/.test(st.draftTime || '') ? st.draftTime : '',
        tone: st.tone,
        done: false,
        createdAt: Date.now()
      };
      list.push(ev);
      calEvents[key] = list;
      saveCalEvents();
      st.draftTitle = ''; st.draftTime = '';
      paintCalendar(el, { newId: ev.id });
      if (titleInput) titleInput.focus();
      const d = calDateFromKey(key);
      showToast(`已添加日程 · ${d.getMonth() + 1}月${d.getDate()}日 ${ev.time || '全天'} ${ev.title}`, 2200, 'calendar');
      setTimeout(() => {
        const row = $('.calm-item[data-calm-id="' + ev.id + '"]', el);
        if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
      }, 60);
    };
    const toggleEvent = (id) => {
      const list = calEvents[st.selected];
      if (!Array.isArray(list)) return;
      const ev = list.find((e) => e.id === id);
      if (!ev) return;
      ev.done = !ev.done;
      saveCalEvents();
      paintCalendar(el);
    };
    const deleteEvent = (id) => {
      const key = st.selected;
      let finished = false;
      const commit = () => {
        if (finished) return;
        finished = true;
        const cur = calEvents[key];
        if (!Array.isArray(cur)) { paintCalendar(el); return; }
        const i = cur.findIndex((e) => e.id === id);
        if (i < 0) return;
        cur.splice(i, 1);
        if (!cur.length) delete calEvents[key];
        saveCalEvents();
        paintCalendar(el);
        showToast('已删除日程', 1700, 'trash');
      };
      const row = $('.calm-item[data-calm-id="' + id + '"]', el);
      if (row && row.animate && dawnMotion()) {
        row.classList.add('is-leaving');
        try {
          const a = row.animate([
            { opacity: 1, transform: 'translateX(0)' },
            { opacity: 0, transform: 'translateX(28px) scale(.97)' }
          ], { duration: 180, easing: 'cubic-bezier(.4,0,.9,.4)', fill: 'forwards' });
          a.onfinish = commit;
          setTimeout(commit, 300);
          return;
        } catch (err) {}
      }
      commit();
    };
    el.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const actBtn = t.closest('[data-calm-act]');
      if (actBtn) {
        const act = actBtn.dataset.calmAct;
        if (act === 'prev') { shiftMonth(-1, true); return; }
        if (act === 'next') { shiftMonth(1, true); return; }
        if (act === 'today') { goToday(); return; }
        if (act === 'toggle') { toggleEvent(actBtn.dataset.calmId); return; }
        if (act === 'del') { deleteEvent(actBtn.dataset.calmId); return; }
      }
      const toneBtn = t.closest('[data-calm-tone]');
      if (toneBtn) { st.tone = toneBtn.dataset.calmTone || 'ink'; paintCalendar(el); return; }
      const cell = t.closest('.calm-cell[data-calm-date]');
      if (cell) {
        if (cell.dataset.calmDate === st.selected) return;
        selectDate(cell.dataset.calmDate);
      }
    });
    el.addEventListener('submit', (e) => {
      if (e.target && e.target.matches && e.target.matches('[data-calm-form]')) { e.preventDefault(); addEvent(); }
    });
    el.addEventListener('input', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.matches('[data-calm-title]')) st.draftTitle = t.value;
      else if (t.matches('[data-calm-time]')) st.draftTime = t.value;
    });
    const keyHandler = (e) => {
      const rec = state.activeId ? state.windows.get(state.activeId) : null;
      const winEl = el.closest('.window');
      if (!rec || !winEl || rec.el !== winEl) return;
      const t = e.target;
      if (t instanceof HTMLElement && t.matches('input, textarea, select, [contenteditable="true"]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); shiftMonth(-1, true); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); shiftMonth(1, true); return; }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const d = calDateFromKey(st.selected);
        d.setDate(d.getDate() + (e.key === 'ArrowUp' ? -7 : 7));
        selectDate(calKeyOf(d));
        return;
      }
      if (e.key.toLowerCase() === 't') { e.preventDefault(); goToday(); }
    };
    document.addEventListener('keydown', keyHandler);
    win._cleanup = () => { document.removeEventListener('keydown', keyHandler); };
    win._focusInput = () => {
      const input = $('[data-calm-title]', el);
      if (input && input.isConnected) input.focus({ preventScroll: true });
    };
    paintCalendar(el);
  }

