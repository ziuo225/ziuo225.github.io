  /* =========================================================
     Morrow · 轻天气 (live weather card · national coverage)
     ========================================================= */
  const MORROW_KEY = 'zjs-win11-morrow';
  const MORROW_DEFAULT_CITY = '130500';
  const MORROW_LEGACY = { xingtai: '130500', beijing: '110000', shanghai: '310000', guangzhou: '440100', chengdu: '510100', harbin: '230100' };
  const MORROW_LIVE_TTL = 10 * 60 * 1000;
  const MORROW_LIVE_CACHE_TTL = 24 * 3600 * 1000;
  const MORROW_LIVE_MIN_REFRESH = 60 * 1000;
  const MORROW_HOT = ['110000', '310000', '440100', '440300', '510100', '330100', '420100', '610100', '500000', '320100', '120000', '320500'];
  /* 地区数据不随主脚本一起解析：放在页面里的 application/json 数据块中，首次打开地区选择器时才 JSON.parse，降低首屏解析成本（避免在脚本中出现 script 标签字样） */
  let __morrowRegionsCache = null;
  function morrowRegionList() {
    if (__morrowRegionsCache) return __morrowRegionsCache;
    try {
      const el = document.getElementById('morrowRegionsData');
      const parsed = el ? JSON.parse(el.textContent || '[]') : [];
      __morrowRegionsCache = Array.isArray(parsed) ? parsed : [];
    } catch (err) { __morrowRegionsCache = []; }
    return __morrowRegionsCache;
  }
  const MORROW_WMO = {
    clear: { key: 'clear', name: '晴朗', icon: 'sun' },
    partly: { key: 'partly', name: '晴间多云', icon: 'cloud' },
    cloudy: { key: 'cloudy', name: '多云', icon: 'cloud' },
    fog: { key: 'fog', name: '有雾', icon: 'fog' },
    rain: { key: 'rain', name: '有雨', icon: 'rain' },
    snow: { key: 'snow', name: '降雪', icon: 'snow' },
    storm: { key: 'storm', name: '雷阵雨', icon: 'storm' }
  };
  const MORROW_ENTRIES = [];
  const MORROW_ENTRY_MAP = Object.create(null);
  const MORROW_REGION_MAP = Object.create(null);
  const MORROW_BOARD = [];
  const MORROW_BOARD_GROUPS = [];
  (function buildMorrowGeo() {
    const add = (entry, group) => {
      entry.key = String(entry.key);
      entry.hay = [
        entry.name, entry.full, entry.province, entry.provinceFull, entry.city || '', entry.cityFull || '',
        entry.py, entry.ini, entry.provPy + entry.py, entry.provIni + entry.ini,
        entry.cityPy ? entry.cityPy + entry.py : '', entry.cityIni ? entry.cityIni + entry.ini : '',
        entry.provPy + (entry.cityPy || '') + entry.py, entry.provIni + (entry.cityIni || '') + entry.ini
      ].join(' ').toLowerCase();
      MORROW_ENTRIES.push(entry);
      MORROW_ENTRY_MAP[entry.key] = entry;
      if (entry.board) { MORROW_BOARD.push(entry.key); group.push(entry.key); }
      return entry;
    };
    morrowRegionList().forEach((r) => {
      MORROW_REGION_MAP[r.n] = r;
      const group = [];
      const flat = r.t === 'm' || r.t === 's' || r.t === 't';
      if (r.t === 'm' || r.t === 's') {
        add({
          key: r.k, name: r.n, full: r.f, province: r.n, provinceFull: r.f, city: '', cityFull: '', level: 'city',
          lat: r.x, lon: r.y, py: r.p, ini: r.pi, provPy: r.p, provIni: r.pi, cityPy: '', cityIni: '',
          board: true, label: r.n, sub: (r.t === 'm' ? '直辖市' : '特别行政区') + ' · 全市'
        }, group);
      }
      r.c.forEach((c) => {
        const code = String(c[0]), name = c[1], full = c[2], lat = c[3], lon = c[4], py = c[5], ini = c[6], areas = c[7];
        const isCity = !flat;
        add({
          key: code, name, full, province: r.n, provinceFull: r.f, city: isCity ? name : '', cityFull: isCity ? full : '',
          level: isCity ? 'city' : 'district', lat, lon, py, ini, provPy: r.p, provIni: r.pi,
          cityPy: isCity ? py : '', cityIni: isCity ? ini : '', board: isCity || r.t === 't',
          label: `${r.n} · ${name}`, sub: `${r.f} · ${full}`
        }, group);
        if (isCity && areas && areas.length) {
          areas.forEach((a) => {
            add({
              key: String(a[0]), name: a[1], full: a[2], province: r.n, provinceFull: r.f, city: name, cityFull: full,
              level: 'district', lat: a[3], lon: a[4], py: a[5], ini: a[6], provPy: r.p, provIni: r.pi,
              cityPy: py, cityIni: ini, board: false, label: `${r.n} · ${name} · ${a[1]}`, sub: `${r.f} · ${full} · ${a[2]}`
            }, group);
          });
        }
      });
      if (group.length) MORROW_BOARD_GROUPS.push({ name: r.n, full: r.f, keys: group });
    });
  })();
  function morrowEntry(id) {
    const key = MORROW_LEGACY[id] || String(id || '');
    if (key === 'geo') return morrowGeoEntry();
    return MORROW_ENTRY_MAP[key] || null;
  }
  /* —— 精准定位：浏览器的经纬度直接作为天气坐标，并映射到本地 3,200+ 城市区县名称 —— */
  function morrowShortRegion(v) {
    return String(v || '').trim().replace(/(壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区|省|市)$/g, '');
  }
  function morrowShortCity(v) {
    const s = String(v || '').trim();
    return s.length > 2 && s.endsWith('市') ? s.slice(0, -1) : s;
  }
  function sanitizeMorrowGeo(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const lat = Number(raw.lat), lon = Number(raw.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    const txt = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
    const provinceFull = txt(raw.provinceFull, 28);
    const province = txt(raw.province, 20) || morrowShortRegion(provinceFull);
    const cityFull = txt(raw.cityFull, 28);
    const city = txt(raw.city, 20) || morrowShortCity(cityFull);
    const district = txt(raw.district, 24);
    const acc = Number(raw.accuracy);
    const at = Number(raw.at);
    return {
      lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5,
      province, provinceFull, city, cityFull, district,
      accuracy: Number.isFinite(acc) && acc > 0 ? Math.round(acc) : null,
      source: raw.source === 'gps' ? 'gps' : 'ip', at: Number.isFinite(at) && at > 0 ? at : Date.now()
    };
  }
  function morrowGeoFieldsFromEntry(e) {
    if (!e) return {};
    const province = e.province || '', provinceFull = e.provinceFull || province;
    const muni = /^(北京|上海|天津|重庆|香港|澳门)$/.test(province);
    const city = e.city || (muni ? province : (e.level === 'city' ? e.name : (e.province || e.name || '')));
    const cityFull = muni ? (e.cityFull || provinceFull) : (e.cityFull || (e.level === 'city' ? (e.full || e.name) : city));
    const district = (e.level === 'district') && e.name !== city ? (e.full || e.name || '') : '';
    return { province: muni ? morrowShortRegion(provinceFull) : province, provinceFull, city: morrowShortCity(city), cityFull, district };
  }
  function morrowGeoEntryFrom(g) {
    const s = sanitizeMorrowGeo(g);
    if (!s) return null;
    const areaBits = [s.city || s.cityFull, s.district && s.district !== s.city ? s.district : ''].filter(Boolean);
    const area = areaBits.join(' · ') || s.cityFull || s.provinceFull || '当前位置';
    const full = [s.provinceFull || s.province, s.cityFull || s.city, s.district].filter(Boolean).join('') || area;
    const gps = s.source === 'gps';
    return {
      key: 'geo', name: gps ? '当前位置' : '网络定位', full,
      province: s.province, provinceFull: s.provinceFull, city: s.city, cityFull: s.cityFull,
      level: 'geo', lat: s.lat, lon: s.lon, py: 'dingwei', ini: 'dw', provPy: '', provIni: '', cityPy: '', cityIni: '', board: false,
      geo: true, geoSource: s.source, accuracy: s.accuracy,
      label: (gps ? '当前位置 · ' : '网络定位 · ') + area,
      sub: (gps ? ('浏览器精准定位' + (s.accuracy ? ' · 精度约 ' + s.accuracy + ' m' : '')) : 'IP 网络定位（城市级大致位置）') + ' · 点击可改选城市'
    };
  }
  function morrowGeoEntry() { return morrowGeoEntryFrom(morrowState.geo); }
  function morrowNearestCity(lat, lon) {
    let best = null, bestD = Infinity;
    const rad = Math.PI / 180, cos = Math.cos(lat * rad);
    for (let i = 0; i < MORROW_ENTRIES.length; i++) {
      const e = MORROW_ENTRIES[i];
      const dx = (Number(e.lon) - lon) * cos, dy = Number(e.lat) - lat;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = e; }
    }
    return best ? { entry: best, km: Math.sqrt(bestD) * 111.2 } : null;
  }
  function morrowGeoFromCoords(lat, lon, source, accuracy) {
    const near = morrowNearestCity(lat, lon);
    const fields = near ? morrowGeoFieldsFromEntry(near.entry) : {};
    return sanitizeMorrowGeo(Object.assign({ lat, lon, accuracy: source === 'gps' ? accuracy : null, source, at: Date.now() }, fields));
  }
  function morrowTempNumber(value) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return '--';
    return n === 0 ? '0' : String(n);
  }
  function morrowTempText(value) {
    const s = morrowTempNumber(value);
    return s === '--' ? '--°' : s + '°';
  }
  function morrowClockMinutes(value) {
    const m = String(value || '').match(/(\d{1,2}):(\d{2})/);
    return m ? (+m[1]) * 60 + (+m[2]) : NaN;
  }
  function morrowDurationText(minutes) {
    const total = Math.max(0, Math.round(minutes));
    const h = Math.floor(total / 60), m = total % 60;
    return h > 0 ? `${h} 小时 ${pad2(m)} 分` : `${m} 分钟`;
  }
  function morrowCondition(code) {
    const c = Number(code);
    if (c === 0) return MORROW_WMO.clear;
    if (c === 1 || c === 2) return MORROW_WMO.partly;
    if (c === 3) return MORROW_WMO.cloudy;
    if (c === 45 || c === 48) return MORROW_WMO.fog;
    if (c >= 51 && c <= 57) return MORROW_WMO.rain;
    if (c >= 61 && c <= 67) return MORROW_WMO.rain;
    if (c >= 71 && c <= 77) return MORROW_WMO.snow;
    if (c >= 80 && c <= 82) return MORROW_WMO.rain;
    if (c === 85 || c === 86) return MORROW_WMO.snow;
    if (c >= 95) return MORROW_WMO.storm;
    return MORROW_WMO.cloudy;
  }

  function morrowAqiInfo(aqi) {
    if (aqi === null || aqi === undefined || aqi === '' || !Number.isFinite(Number(aqi))) return { aqi: null, full: '暂无数据', short: '--' };
    const v = Math.max(0, Math.round(Number(aqi)));
    let full = '优';
    if (v > 300) full = '严重污染';
    else if (v > 200) full = '重度污染';
    else if (v > 150) full = '中度污染';
    else if (v > 100) full = '轻度污染';
    else if (v > 50) full = '良';
    return { aqi: v, full, short: full.replace('污染', '') };
  }
  function morrowWindName(deg) {
    const n = Number(deg);
    if (deg === null || deg === undefined || deg === '' || !Number.isFinite(n)) return '风向 --';
    const d = ((n % 360) + 360) % 360;
    return ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风'][Math.round(d / 45) % 8];
  }
  function morrowFmtMin(m) {
    const v = ((Math.round(Number(m) || 0) % 1440) + 1440) % 1440;
    return pad2(Math.floor(v / 60)) + ':' + pad2(v % 60);
  }
  function morrowUvInfo(uv) {
    if (uv === null || uv === undefined || uv === '' || !Number.isFinite(Number(uv))) return { value: null, level: '--', label: '暂无数据', tone: 0, pct: '0.0%' };
    const v = Math.max(0, Math.round(Number(uv)));
    let label = '最弱', tone = 1;
    if (v >= 11) { label = '极强'; tone = 5; }
    else if (v >= 8) { label = '很强'; tone = 4; }
    else if (v >= 6) { label = '较强'; tone = 3; }
    else if (v >= 3) { label = '中等'; tone = 2; }
    return { value: v, level: v + '级', label, tone, pct: clamp(v / 12 * 100, 0, 100).toFixed(1) + '%' };
  }
  function morrowFeelsInfo(feels) {
    if (feels === null || feels === undefined || feels === '' || !Number.isFinite(Number(feels))) return { num: null, text: '--', label: '暂无数据', pct: '0.0%' };
    const v = Math.round(Number(feels));
    let label = '舒适';
    if (v >= 34) label = '酷热'; else if (v >= 28) label = '炎热'; else if (v >= 24) label = '偏暖';
    else if (v >= 18) label = '舒适'; else if (v >= 12) label = '微凉'; else if (v >= 5) label = '偏凉';
    else if (v >= -5) label = '寒冷'; else label = '严寒';
    return { num: v, text: morrowTempText(v), label, pct: clamp((v + 25) / 70 * 100, 0, 100).toFixed(1) + '%' };
  }
  function morrowHumidityInfo(h) {
    if (h === null || h === undefined || h === '' || !Number.isFinite(Number(h))) return { value: null, text: '--', label: '暂无数据' };
    const v = clamp(Math.round(Number(h)), 0, 100);
    const label = v < 30 ? '干燥' : v <= 65 ? '适中' : v <= 80 ? '偏潮' : '潮湿';
    return { value: v, text: v + '%', label };
  }
  function morrowVisibilityInfo(km) {
    const v = Number(km);
    if (!Number.isFinite(v) || v < 0) return { value: 0, text: '--', label: '—' };
    const label = v >= 10 ? '好' : v >= 6 ? '一般' : v >= 2 ? '较差' : '差';
    return { value: v, text: (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10) + ' km', label };
  }
  function morrowPressureInfo(hPa) {
    const v = Number(hPa);
    if (!Number.isFinite(v) || v <= 0) return { value: null, text: '--', label: '暂无数据', t: 0 };
    const label = v >= 1035 ? '很高' : v >= 1025 ? '偏高' : v >= 1010 ? '平均' : v >= 995 ? '偏低' : '很低';
    return { value: Math.round(v), text: Math.round(v) + ' hPa', label, t: clamp((v - 960) / 100, 0, 1) };
  }
  function morrowAqiColor(v) {
    if (v === null || v === undefined || v === '' || !Number.isFinite(Number(v))) return '#8a94a6';
    const n = Math.max(0, Number(v));
    if (n <= 50) return '#3ed37a';
    if (n <= 100) return '#ffd23f';
    if (n <= 150) return '#ff9a3c';
    if (n <= 200) return '#ff5f4a';
    if (n <= 300) return '#e24c8a';
    return '#a565f0';
  }
  function morrowAqiAdvice(v) {
    const n = Number(v) || 0;
    if (n <= 50) return '空气清新，适合正常户外活动，记得开窗通风。';
    if (n <= 100) return '空气尚可，极少数敏感人群可适当减少长时间户外运动。';
    if (n <= 150) return '轻度污染，敏感人群外出建议佩戴口罩，减少剧烈运动。';
    if (n <= 200) return '中度污染，尽量减少户外停留，外出请佩戴口罩。';
    if (n <= 300) return '重度污染，尽量留在室内并开启净化设备，外出做好防护。';
    return '严重污染，避免户外活动，关闭门窗并做好全面防护。';
  }
  function morrowPollutantsView(air) {
    const defs = [
      { key: 'pm25', label: 'PM2.5', unit: 'μg/m³', lim: 75 },
      { key: 'pm10', label: 'PM10', unit: 'μg/m³', lim: 150 },
      { key: 'so2', label: 'SO₂', unit: 'μg/m³', lim: 150 },
      { key: 'co', label: 'CO', unit: 'mg/m³', lim: 4 }
    ];
    return defs.map((d) => {
      const raw = air ? air[d.key] : null;
      const has = raw !== null && raw !== undefined && raw !== '' && Number.isFinite(Number(raw));
      const val = has ? Math.max(0, Number(raw)) : null;
      const shown = !has ? '--' : d.key === 'co' ? String(Math.round(val * 10) / 10) : String(Math.round(val));
      const pct = has ? clamp(Math.round(val / d.lim * 100), 6, 100) : 0;
      const color = !has ? '#8a94a6' : pct <= 50 ? '#3ed37a' : pct <= 80 ? '#ffd23f' : '#ff7a45';
      return { key: d.key, label: d.label, unit: d.unit, value: val, text: shown, pct: pct + '%', color, missing: !has };
    });
  }
  function morrowMoonInfo(currentTime, moon) {
    const empty = { age: null, illum: null, phase: '暂无数据', riseMin: NaN, setMin: NaN, riseText: '—', setText: '—', setDayText: '今天', up: false, t: 0.5, statusText: '暂无月亮数据', nextEventText: '—' };
    if (!moon || moon.phase === null || moon.phase === undefined || !Number.isFinite(Number(moon.phase))) return empty;
    const p = ((Number(moon.phase) % 1) + 1) % 1;
    const illum = Math.round((1 - Math.cos(2 * Math.PI * p)) / 2 * 100);
    let phase = '新月';
    if (p < 0.03 || p >= 0.97) phase = '新月';
    else if (p < 0.22) phase = '蛾眉月';
    else if (p < 0.28) phase = '上弦月';
    else if (p < 0.47) phase = '盈凸月';
    else if (p < 0.53) phase = '满月';
    else if (p < 0.72) phase = '亏凸月';
    else if (p < 0.78) phase = '下弦月';
    else phase = '残月';
    const base = String(currentTime || '').slice(0, 10);
    const bm = base.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const baseUTC = bm ? Date.UTC(+bm[1], +bm[2] - 1, +bm[3]) : NaN;
    const rel = (s) => {
      const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
      if (!m || !Number.isFinite(baseUTC)) return NaN;
      return Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - baseUTC) / 60000) + (+m[4]) * 60 + (+m[5]);
    };
    const nowMin = morrowClockMinutes(currentTime);
    const prevRise = rel(moon.prevRise), prevSet = rel(moon.prevSet), rise = rel(moon.rise), set = rel(moon.set), nextRise = rel(moon.nextRise), nextSet = rel(moon.nextSet);
    const sets = [prevSet, set, nextSet].filter((v) => Number.isFinite(v));
    const intervalFor = (r) => {
      if (!Number.isFinite(r)) return null;
      let best = Infinity;
      sets.forEach((sv) => { if (sv > r && sv - r <= 18 * 60 && sv < best) best = sv; });
      return Number.isFinite(best) ? [r, best] : null;
    };
    const intervals = [intervalFor(prevRise), intervalFor(rise), intervalFor(nextRise)].filter(Boolean);
    let up = false, t = 0.5, curInt = null;
    if (Number.isFinite(nowMin)) {
      intervals.forEach((iv) => {
        if (nowMin >= iv[0] && nowMin <= iv[1]) { up = true; curInt = iv; t = clamp((nowMin - iv[0]) / Math.max(1, iv[1] - iv[0]), 0, 1); }
      });
    }
    const dayName = (v) => v < 0 ? '昨天' : v >= 1440 ? '明天' : '今天';
    let statusText = '月亮在地平线下';
    let nextEventText = '—';
    if (up && curInt) {
      statusText = '月亮在地平线上';
      nextEventText = `${dayName(curInt[1])} ${morrowFmtMin(curInt[1])} 月落`;
    } else if (Number.isFinite(nowMin)) {
      const candidates = [rise, nextRise].filter((v) => Number.isFinite(v) && v > nowMin);
      if (candidates.length) nextEventText = `${dayName(candidates[0])} ${morrowFmtMin(candidates[0])} 月出`;
      else if (Number.isFinite(nextSet)) nextEventText = `${dayName(nextSet)} ${morrowFmtMin(nextSet)} 月落`;
    }
    const setDisplay = Number.isFinite(set) ? set : (Number.isFinite(nextSet) ? nextSet : NaN);
    return {
      age: Math.round(p * 29.530588853 * 10) / 10, illum, phase,
      riseMin: rise, setMin: Number.isFinite(setDisplay) ? ((setDisplay % 1440) + 1440) % 1440 : NaN,
      riseText: Number.isFinite(rise) ? morrowFmtMin(rise) : '—',
      setText: Number.isFinite(setDisplay) ? morrowFmtMin(setDisplay) : '—',
      setDayText: Number.isFinite(setDisplay) ? dayName(setDisplay) : '',
      up, t, statusText, nextEventText
    };
  }
  function morrowTipText(info) {
    const k = info.cond && info.cond.key, t = Number(info.temp) || 0, w = Number(info.windLevel) || 0;
    if (k === 'storm') return '雷雨来袭，关好门窗，尽量留在室内';
    if (k === 'rain') return '雨声淅沥，出门记得带伞，路上慢行';
    if (k === 'snow') return '雪花纷飞，路面湿滑，注意保暖防滑';
    if (k === 'fog') return '雾气弥漫，能见度低，出行注意安全';
    if (w >= 5) return '风力较大，注意防风，收好阳台物品';
    if (t <= 0) return '寒风微起，裹紧外套，温暖出行';
    if (t >= 30) return '烈日炎炎，注意防晒，及时补水';
    if (k === 'clear') return '轻风徐来，享受宁静，注意安全';
    return '云卷云舒，气温舒适，宜出门走走';
  }
  function morrowLifeIndices(info) {
    const k = info.cond ? info.cond.key : 'partly';
    const wet = k === 'rain' || k === 'snow' || k === 'storm';
    const storm = k === 'storm', fog = k === 'fog';
    const t = Math.round(Number(info.feels) || 0);
    const temp = Number(info.temp) || 0;
    const w = Number(info.windLevel) || 0;
    const pop = clamp(Math.round(Number(info.pop) || 0), 0, 100);
    const hum = Number(info.humidity) || 0;
    const uv = Math.max(0, Number(info.uv) || 0);
    let clothing, clothingDesc;
    if (t >= 28) { clothing = '短袖短衫'; clothingDesc = '天气炎热，建议穿轻薄透气的短袖短衫，注意补水防暑。'; }
    else if (t >= 23) { clothing = '短袖薄衫'; clothingDesc = '体感温暖，短袖或薄长袖即可，早晚可备一件薄外套。'; }
    else if (t >= 17) { clothing = '长袖开衫'; clothingDesc = '温度舒适，长袖衬衫或薄开衫刚刚好，早晚微凉可加薄外套。'; }
    else if (t >= 10) { clothing = '夹克风衣'; clothingDesc = '天气偏凉，建议穿夹克、风衣或针织衫，注意早晚温差。'; }
    else if (t >= 4) { clothing = '毛衣外套'; clothingDesc = '体感较冷，毛衣加外套更稳妥，外出记得防风保暖。'; }
    else if (t >= -5) { clothing = '冬装'; clothingDesc = '天气寒冷，建议穿棉服、厚外套等冬装，戴好围巾手套。'; }
    else { clothing = '羽绒冬装'; clothingDesc = '体感严寒，建议穿羽绒服、厚毛衣等冬装，做好头颈和手部保暖。'; }
    let sunscreen, spfDesc;
    if (uv >= 8) { sunscreen = 'SPF50+'; spfDesc = '紫外线很强，选择 SPF50+、PA++++ 防晒，并每 2 小时补涂。'; }
    else if (uv >= 6) { sunscreen = 'SPF30-50'; spfDesc = '紫外线较强，建议使用 SPF30-50 防晒霜，并佩戴帽子墨镜。'; }
    else if (uv >= 3) { sunscreen = 'SPF15-30'; spfDesc = '紫外线中等，日常使用 SPF15-30 的防晒即可，午间注意遮阳。'; }
    else { sunscreen = 'SPF12-15'; spfDesc = '紫外线很弱，基础防晒即可；长时间户外可选择 SPF12-15。'; }
    let travel, travelDesc;
    if (storm) { travel = '不宜'; travelDesc = '雷阵雨天气，尽量避开户外行程，等天气转好再出发。'; }
    else if (wet || fog || w >= 5 || t < -10 || t > 35) { travel = '较不宜'; travelDesc = wet ? '有降水，出行带好雨具并注意路面湿滑，行程留出余量。' : fog ? '能见度较低，出行注意安全，驾车放慢速度。' : w >= 5 ? '风力较大，户外出行注意防风，远离临时搭建物。' : '气温偏极端，出行做好保暖或防暑准备。'; }
    else { travel = '适宜'; travelDesc = '天气条件不错，适合出门走走、逛逛城市或安排短途出行。'; }
    let sport, sportDesc;
    if (storm || fog || w >= 6 || t <= -10 || t >= 35) { sport = '不宜'; sportDesc = storm ? '雷雨天气，请勿进行户外运动，室内也要注意关好门窗。' : fog ? '能见度低，不建议户外跑步，室内运动更合适。' : '天气或风况不佳，建议减少户外剧烈运动。'; }
    else if (wet || t <= -3 || t >= 32 || pop >= 50 || w >= 4) { sport = '较不宜'; sportDesc = wet ? '有降水，户外运动条件一般，建议改为室内训练并充分热身。' : '体感偏冷或天气条件一般，户外运动请充分热身并注意防风。'; }
    else { sport = '适宜'; sportDesc = '天气舒适，适合跑步、骑行或球类等户外运动，记得补水。'; }
    let fish, fishDesc;
    if (storm || w >= 6) { fish = '不宜'; fishDesc = '风雨较大，水边作钓不安全，建议改天再出钓。'; }
    else if (k === 'rain' || fog || w >= 5 || t <= -10) { fish = '较不宜'; fishDesc = '天气条件一般，若出钓请选择安全水域并做好防雨防滑。'; }
    else { fish = '适宜'; fishDesc = k === 'snow' ? '小雪天气气压平稳，鱼口通常不错；出钓注意防寒防滑，选择背风深水区。' : '气压与风力较平稳，鱼口通常不错；低温时注意选择背风深水区。'; }
    let wash, washDesc;
    if (k === 'rain' || storm || pop >= 50) { wash = '不宜'; washDesc = '有降水，洗车后容易再次弄脏，建议等天气放晴。'; }
    else if (k === 'snow') { wash = '较适宜'; washDesc = '降雪较小，可以洗车，但气温低，洗后请及时擦干门缝与雨刮，避免结冰。'; }
    else if (pop >= 25 || w >= 4 || t <= 0) { wash = '较适宜'; washDesc = t <= 0 ? '气温较低，洗车后注意擦干门缝与雨刮，避免结冰。' : '天气尚可，但风沙或降水概率略高，洗车后清洁保持时间有限。'; }
    else { wash = '适宜'; washDesc = '天气晴朗、降水概率低，适合洗车，车身能保持较久的洁净。'; }
    let allergy, allergyDesc;
    if (wet) { allergy = '极不易发'; allergyDesc = '降水冲刷了空气中的花粉与浮尘，过敏风险很低。'; }
    else if (w >= 5 || (temp >= 15 && hum < 50 && info.phase !== 'night')) { allergy = '较易发'; allergyDesc = '风力较大或空气偏干，花粉、浮尘易扩散，敏感人群外出请戴口罩。'; }
    else if (fog || hum >= 80) { allergy = '较不易发'; allergyDesc = '空气湿度较高，颗粒物不易扬散，过敏风险较低，注意室内除湿。'; }
    else { allergy = '极不易发'; allergyDesc = '空气条件稳定，过敏原较少，可以放心安排户外活动。'; }
    let cold, coldDesc;
    if (t <= 4 || (pop >= 60 && t <= 10) || (w >= 5 && t <= 10)) { cold = '容易'; coldDesc = '体感寒冷，感冒风险较高；注意添衣保暖、多喝热水，避免着凉。'; }
    else if (t <= 12 || hum < 30 || (wet && t <= 16)) { cold = '较易发'; coldDesc = '温差或湿度变化较大，注意及时增减衣物，保持规律作息。'; }
    else { cold = '不易发'; coldDesc = '气温适宜，感冒风险较低；仍建议保持通风与良好作息。'; }
    return [
      { key: 'clothing', name: '穿衣', icon: 'shirt', value: clothing, desc: clothingDesc, tone: t <= 4 ? 'cold' : 'good' },
      { key: 'sunscreen', name: '防晒', icon: 'hat', value: sunscreen, desc: spfDesc, tone: uv >= 6 ? 'warn' : 'good' },
      { key: 'travel', name: '旅游', icon: 'suitcase', value: travel, desc: travelDesc, tone: travel === '适宜' ? 'good' : 'warn' },
      { key: 'sport', name: '运动', icon: 'dumbbell', value: sport, desc: sportDesc, tone: sport === '适宜' ? 'good' : 'warn' },
      { key: 'fishing', name: '钓鱼', icon: 'fish', value: fish, desc: fishDesc, tone: fish === '适宜' ? 'good' : 'warn' },
      { key: 'wash', name: '洗车', icon: 'car', value: wash, desc: washDesc, tone: wash === '适宜' ? 'good' : 'warn' },
      { key: 'allergy', name: '过敏', icon: 'allergy', value: allergy, desc: allergyDesc, tone: allergy.includes('易发') && !allergy.includes('不易') ? 'warn' : 'good' },
      { key: 'cold', name: '感冒', icon: 'pill', value: cold, desc: coldDesc, tone: cold === '容易' ? 'bad' : cold === '较易发' ? 'warn' : 'good' }
    ];
  }
  function morrowDateKey(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function morrowDateShort(dateStr, index) {
    const m = String(dateStr || '').match(/^\d{4}-(\d{2})-(\d{2})/);
    if (m) return `${+m[1]}/${+m[2]}`;
    if (Number.isFinite(index)) { const d = new Date(); const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + index); return `${x.getMonth() + 1}/${x.getDate()}`; }
    return '';
  }
  function morrowDayLabel(index, dateStr) {
    if (index === 0) return '今天';
    if (index === 1) return '明天';
    const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) { const d = new Date(+m[1], +m[2] - 1, +m[3]); return '周' + '日一二三四五六'[d.getDay()]; }
    const now = new Date(); return '周' + '日一二三四五六'[new Date(now.getFullYear(), now.getMonth(), now.getDate() + index).getDay()];
  }
  function morrowDayDetail(day, i) {
    const label = morrowDayLabel(i, day.date);
    const ds = morrowDateShort(day.date, i);
    const cond = morrowCondition(day.code);
    const popOk = day.pop !== null && day.pop !== undefined && Number.isFinite(Number(day.pop));
    const parts = [`${morrowTempText(day.max)} / ${morrowTempText(day.min)}`, popOk ? `降水 ${clamp(Math.round(Number(day.pop)), 0, 100)}%` : '降水概率 --'];
    const pr = Number(day.precip);
    if (Number.isFinite(pr) && pr > 0) parts.push(`${pr >= 10 ? Math.round(pr) : pr.toFixed(1)} mm`);
    const w = Number(day.windMax);
    if (Number.isFinite(w) && w > 0) parts.push(`风 ${Math.round(w)} km/h`);
    const uv = Number(day.uv);
    if (Number.isFinite(uv) && uv > 0) parts.push(`紫外线 ${Math.round(uv)}`);
    return `${label}${ds ? ' ' + ds : ''} · ${cond.name} · ${parts.join(' · ')}`;
  }
  function morrowBeaufort(kmh) {
    if (kmh === null || kmh === undefined || kmh === '' || !Number.isFinite(Number(kmh))) return null;
    const v = Number(kmh);
    const limits = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
    for (let i = 0; i < limits.length; i++) if (v < limits[i]) return i;
    return 12;
  }
  function morrowPhase(currentTime, sunrise, sunset, isDay) {
    const m = morrowClockMinutes(currentTime), sr = morrowClockMinutes(sunrise), ss = morrowClockMinutes(sunset);
    if (!Number.isFinite(m) || !Number.isFinite(sr) || !Number.isFinite(ss)) return isDay ? 'day' : 'night';
    if (m >= sr - 40 && m < sr + 75) return 'dawn';
    if (m >= sr + 75 && m < ss - 60) return 'day';
    if (m >= ss - 60 && m < ss + 55) return 'dusk';
    return 'night';
  }
  function morrowAdvice(info) {
    const cond = info.cond, temp = Number(info.temp), feels = Number(info.feels), windLevel = Number(info.windLevel) || 0;
    const popOk = info.pop !== null && info.pop !== undefined && Number.isFinite(Number(info.pop));
    const pop = popOk ? Number(info.pop) : 0;
    const phase = info.phase;
    const wet = cond.key === 'rain' || cond.key === 'snow' || cond.key === 'storm';
    const umbrella = !popOk ? '--' : (wet || pop >= 45 ? '建议带伞' : pop >= 25 ? '可能有雨' : '不用带伞');
    let title, text;
    if (cond.key === 'storm') {
      title = '今天留在室内吧';
      text = `有${cond.name}，尽量避开户外活动；不如把这段时间留给室内专注，听雨等一等。`;
    } else if (cond.key === 'rain') {
      title = '带伞，路上慢一点';
      text = `${popOk ? `降水概率约 ${pop}%，` : ''}出门记得带伞；雨声正好，适合把注意力放回眼前的事。`;
    } else if (cond.key === 'snow') {
      title = '雪天注意路滑';
      text = `降雪天气，路面可能湿滑，出门注意保暖和防滑；路上慢一点，室内更适合专注。`;
    } else if (cond.key === 'fog') {
      title = '出门慢一点';
      text = `能见度一般，${windLevel >= 4 ? '风也有点大，' : ''}出门把脚步放慢一些；如果不用赶路，把时间留给室内专注会更舒服。`;
    } else if (windLevel >= 5) {
      title = '风大，加件外套';
      text = `风力约 ${windLevel} 级，体感 ${morrowTempText(feels)}，出门加件外套，骑行注意安全；室内窗边更适合专注。`;
    } else if (temp >= 30) {
      title = '傍晚再出门吧';
      text = `白天体感偏热，把散步安排在傍晚会更舒服；午后待在室内，安静做点自己的事。`;
    } else if (temp <= 5) {
      title = '记得保暖再出门';
      text = `体感只有 ${morrowTempText(feels)}，出门穿厚一点；进了室内，窗边反而是更容易专注的地方。`;
    } else if (cond.key === 'cloudy') {
      title = '适合安静做事';
      text = `云层把光线压得很柔，不晒也不闷；散步或待在室内都很合适，节奏可以放慢一点。`;
    } else {
      title = '适合出门走走';
      text = `${cond.name}，体感 ${morrowTempText(feels)}；空气清透，不晒也不闷，适合出门走走，也适合在窗边安静专注。`;
    }
    if (phase === 'night' && !wet && temp > 5) text += ' 夜里出门记得加一件外套。';
    return { title, text, umbrella };
  }
  function morrowCompactApi(json) {
    const cur = (json && json.current) || {};
    const hr = (json && json.hourly) || {};
    const dy = (json && json.daily) || {};
    const rawNum = (v) => (v === null || v === undefined || v === '' ? NaN : Number(v));
    const temp = rawNum(cur.temperature_2m);
    if (!Number.isFinite(temp)) return null;
    const feels = rawNum(cur.apparent_temperature);
    const humidity = rawNum(cur.relative_humidity_2m);
    const wind = rawNum(cur.wind_speed_10m);
    const windDirRaw = rawNum(cur.wind_direction_10m);
    const pressure = rawNum(cur.pressure_msl);
    const curVis = rawNum(cur.visibility);
    const curCode = rawNum(cur.weather_code);
    const current = {
      time: String(cur.time || ''),
      temp,
      feels: Number.isFinite(feels) ? feels : NaN,
      humidity: Number.isFinite(humidity) ? clamp(humidity, 0, 100) : NaN,
      wind: Number.isFinite(wind) ? Math.max(0, wind) : NaN,
      windDir: Number.isFinite(windDirRaw) ? ((windDirRaw % 360) + 360) % 360 : NaN,
      visibility: Number.isFinite(curVis) ? Math.max(0, Math.round(curVis / 100) / 10) : NaN,
      uv: NaN,
      pressure: Number.isFinite(pressure) && pressure > 0 ? pressure : NaN,
      code: Number.isFinite(curCode) ? curCode : NaN,
      isDay: Number(cur.is_day) === 1
    };
    if (!current.time) return null;
    const times = Array.isArray(hr.time) ? hr.time : [];
    const temps = Array.isArray(hr.temperature_2m) ? hr.temperature_2m : [];
    const codes = Array.isArray(hr.weather_code) ? hr.weather_code : [];
    const pops = Array.isArray(hr.precipitation_probability) ? hr.precipitation_probability : [];
    const hFeels = Array.isArray(hr.apparent_temperature) ? hr.apparent_temperature : [];
    const hHum = Array.isArray(hr.relative_humidity_2m) ? hr.relative_humidity_2m : [];
    const hVis = Array.isArray(hr.visibility) ? hr.visibility : [];
    const hUv = Array.isArray(hr.uv_index) ? hr.uv_index : [];
    const hWind = Array.isArray(hr.wind_speed_10m) ? hr.wind_speed_10m : [];
    const hWindDir = Array.isArray(hr.wind_direction_10m) ? hr.wind_direction_10m : [];
    const curHourKey = current.time.slice(0, 13);
    const hours = [];
    let curIdx = -1;
    for (let i = 0; i < times.length; i++) {
      const t = rawNum(temps[i]);
      if (!Number.isFinite(t)) continue;
      const time = String(times[i]);
      if (time.slice(0, 13) === curHourKey) curIdx = hours.length;
      const cCode = rawNum(codes[i]);
      const cPop = rawNum(pops[i]);
      const item = {
        time, temp: Math.round(t * 10) / 10,
        code: Number.isFinite(cCode) ? cCode : NaN,
        pop: Number.isFinite(cPop) ? clamp(Math.round(cPop), 0, 100) : null
      };
      const vFeels = rawNum(hFeels[i]), vHum = rawNum(hHum[i]), vVis = rawNum(hVis[i]), vUv = rawNum(hUv[i]), vWind = rawNum(hWind[i]), vDir = rawNum(hWindDir[i]);
      if (Number.isFinite(vFeels)) item.feels = vFeels;
      if (Number.isFinite(vHum)) item.humidity = clamp(vHum, 0, 100);
      if (Number.isFinite(vVis)) item.visibility = Math.max(0, Math.round(vVis / 100) / 10);
      if (Number.isFinite(vUv)) item.uv = Math.max(0, Math.round(vUv * 10) / 10);
      if (Number.isFinite(vWind)) item.wind = Math.max(0, vWind);
      if (Number.isFinite(vDir)) item.windDir = ((vDir % 360) + 360) % 360;
      hours.push(item);
    }
    if (!hours.length) return null;
    const at = curIdx >= 0 ? hours[curIdx] : null;
    if (at) {
      if (!Number.isFinite(current.feels) && Number.isFinite(at.feels)) current.feels = at.feels;
      if (!Number.isFinite(current.humidity) && Number.isFinite(at.humidity)) current.humidity = at.humidity;
      if (!Number.isFinite(current.windDir) && Number.isFinite(at.windDir)) current.windDir = at.windDir;
      if (!Number.isFinite(current.wind) && Number.isFinite(at.wind)) current.wind = at.wind;
      if (!Number.isFinite(current.visibility) && Number.isFinite(at.visibility)) current.visibility = at.visibility;
      if (Number.isFinite(at.uv)) current.uv = at.uv;
      if (!Number.isFinite(current.code) && Number.isFinite(at.code)) current.code = at.code;
    }
    const dTimes = Array.isArray(dy.time) ? dy.time : [];
    const dMax = Array.isArray(dy.temperature_2m_max) ? dy.temperature_2m_max : [];
    const dMin = Array.isArray(dy.temperature_2m_min) ? dy.temperature_2m_min : [];
    const dCodes = Array.isArray(dy.weather_code) ? dy.weather_code : [];
    const dPop = Array.isArray(dy.precipitation_probability_max) ? dy.precipitation_probability_max : [];
    const dPrecip = Array.isArray(dy.precipitation_sum) ? dy.precipitation_sum : [];
    const dWind = Array.isArray(dy.wind_speed_10m_max) ? dy.wind_speed_10m_max : [];
    const dUv = Array.isArray(dy.uv_index_max) ? dy.uv_index_max : [];
    const dSr = Array.isArray(dy.sunrise) ? dy.sunrise : [];
    const dSs = Array.isArray(dy.sunset) ? dy.sunset : [];
    const dMoonrise = Array.isArray(dy.moonrise) ? dy.moonrise : [];
    const dMoonset = Array.isArray(dy.moonset) ? dy.moonset : [];
    const dMoonPhase = Array.isArray(dy.moon_phase) ? dy.moon_phase : [];
    const nDays = Math.max(dTimes.length, dMax.length, dMin.length);
    let todayIdx = dTimes.indexOf(current.time.slice(0, 10));
    if (todayIdx < 0) todayIdx = 0;
    const days = [];
    for (let i = todayIdx; i < nDays && days.length < 16; i++) {
      const maxT = rawNum(dMax[i]), minT = rawNum(dMin[i]);
      if (!Number.isFinite(maxT) || !Number.isFinite(minT)) continue;
      const dCode = rawNum(dCodes[i]), dPopV = rawNum(dPop[i]), dPrecipV = rawNum(dPrecip[i]), dWindV = rawNum(dWind[i]), dUvV = rawNum(dUv[i]), dPhaseV = rawNum(dMoonPhase[i]);
      days.push({
        date: String(dTimes[i] || ''),
        code: Number.isFinite(dCode) ? dCode : NaN,
        max: maxT, min: minT,
        pop: Number.isFinite(dPopV) ? clamp(Math.round(dPopV), 0, 100) : null,
        precip: Number.isFinite(dPrecipV) ? Math.max(0, dPrecipV) : 0,
        windMax: Number.isFinite(dWindV) ? Math.max(0, dWindV) : 0,
        uv: Number.isFinite(dUvV) ? Math.max(0, dUvV) : 0,
        sunrise: String(dSr[i] || ''), sunset: String(dSs[i] || ''),
        moonrise: String(dMoonrise[i] || ''), moonset: String(dMoonset[i] || ''), moonPhase: Number.isFinite(dPhaseV) ? dPhaseV : NaN
      });
    }
    const first = days[0];
    if (!first) return null;
    const moonAt = (idx) => idx >= 0 && idx < nDays ? {
      rise: String(dMoonrise[idx] || ''), set: String(dMoonset[idx] || ''),
      phase: Number.isFinite(rawNum(dMoonPhase[idx])) ? rawNum(dMoonPhase[idx]) : NaN
    } : { rise: '', set: '', phase: NaN };
    const mPrev = moonAt(todayIdx - 1), mNow = moonAt(todayIdx), mNext = moonAt(todayIdx + 1);
    const moon = (Number.isFinite(mNow.phase) || mNow.rise || mNow.set) ? {
      phase: mNow.phase, rise: mNow.rise, set: mNow.set,
      prevRise: mPrev.rise, prevSet: mPrev.set, nextRise: mNext.rise, nextSet: mNext.set
    } : null;
    /* 未来 2 小时分钟级降水：Open-Meteo minutely_15（15 分钟粒度，共 8 格） */
    const mi = (json && json.minutely_15) || {};
    const miTimes = Array.isArray(mi.time) ? mi.time : [];
    const miPrec = Array.isArray(mi.precipitation) ? mi.precipitation : [];
    const miProb = Array.isArray(mi.precipitation_probability) ? mi.precipitation_probability : [];
    const miCode = Array.isArray(mi.weather_code) ? mi.weather_code : [];
    const baseMs = Date.parse(current.time) || Date.now();
    const minutely = [];
    for (let i = 0; i < miTimes.length && minutely.length < 8; i++) {
      const ts = Date.parse(String(miTimes[i]));
      if (!Number.isFinite(ts) || ts < baseMs - 20 * 60000) continue;
      const pv = rawNum(miPrec[i]), pvProb = rawNum(miProb[i]), cv = rawNum(miCode[i]);
      minutely.push({
        time: String(miTimes[i]).slice(11, 16), ts,
        precip: Number.isFinite(pv) ? Math.max(0, pv) : 0,
        prob: Number.isFinite(pvProb) ? clamp(Math.round(pvProb), 0, 100) : 0,
        code: Number.isFinite(cv) ? cv : NaN
      });
    }
    return {
      schema: 3, fetchedAt: Date.now(), current, hours, days, moon, minutely,
      daily: { code: first.code, max: first.max, min: first.min, sunrise: first.sunrise, sunset: first.sunset, popMax: first.pop }
    };
  }
  function morrowCompactAir(json, currentTime) {
    if (!json || typeof json !== 'object') return null;
    const cur = json.current || {};
    const hr = json.hourly || {};
    const rawNum = (v) => (v === null || v === undefined || v === '' ? NaN : Number(v));
    const hourly = {};
    const hTimes = Array.isArray(hr.time) ? hr.time : [];
    const hAqi = Array.isArray(hr.us_aqi) ? hr.us_aqi : [];
    for (let i = 0; i < hTimes.length; i++) {
      const v = rawNum(hAqi[i]);
      if (Number.isFinite(v) && v >= 0) hourly[String(hTimes[i]).slice(0, 13)] = Math.round(v);
    }
    let aqi = rawNum(cur.us_aqi);
    if (!Number.isFinite(aqi) && currentTime) {
      const k = hourly[String(currentTime).slice(0, 13)];
      if (Number.isFinite(k)) aqi = k;
    }
    if (!Number.isFinite(aqi)) return null;
    const round1 = (v) => { const x = rawNum(v); return Number.isFinite(x) ? Math.max(0, Math.round(x * 10) / 10) : null; };
    const coRaw = rawNum(cur.carbon_monoxide);
    return {
      aqi: Math.round(aqi), time: String(cur.time || ''),
      pm25: round1(cur.pm2_5), pm10: round1(cur.pm10), so2: round1(cur.sulphur_dioxide),
      co: Number.isFinite(coRaw) ? Math.max(0, Math.round(coRaw / 100) / 10) : null,
      o3: round1(cur.ozone), no2: round1(cur.nitrogen_dioxide), hourly
    };
  }
  function morrowDays(raw) {
    const out = [];
    if (raw && Array.isArray(raw.days)) raw.days.forEach((d) => {
      if (!d || !Number.isFinite(+d.max) || !Number.isFinite(+d.min)) return;
      const popV = d.pop === null || d.pop === undefined || d.pop === '' ? NaN : Number(d.pop);
      const codeV = d.code === null || d.code === undefined || d.code === '' ? NaN : Number(d.code);
      out.push({
        date: String(d.date || ''), code: Number.isFinite(codeV) ? codeV : NaN,
        max: +d.max, min: +d.min,
        pop: Number.isFinite(popV) ? clamp(Math.round(popV), 0, 100) : null,
        precip: Math.max(0, +d.precip || 0), windMax: Math.max(0, +d.windMax || 0), uv: Math.max(0, +d.uv || 0),
        sunrise: String(d.sunrise || ''), sunset: String(d.sunset || '')
      });
    });
    return out;
  }
  function morrowValidateRaw(raw) {
    if (!raw || typeof raw !== 'object' || !(Number(raw.schema) >= 2)) return false;
    const c = raw.current, d = raw.daily;
    if (!c || !d || !Array.isArray(raw.hours) || !raw.hours.length || !raw.hours.every((h) => h && typeof h.time === 'string' && Number.isFinite(+h.temp))) return false;
    if (!Array.isArray(raw.days) || raw.days.length < 15) return false;
    if (!raw.moon || !Number.isFinite(+raw.moon.phase)) return false;
    return typeof c.time === 'string' && !!c.time && Number.isFinite(+c.temp) && Number.isFinite(+c.visibility) && Number.isFinite(+c.feels) && Number.isFinite(+c.humidity) && Number.isFinite(+c.wind) && Number.isFinite(+d.max) && Number.isFinite(+d.min);
  }
  function loadMorrowState() {
    const base = { city: MORROW_DEFAULT_CITY, cache: {}, recent: [], live: { ts: 0, map: {} }, geo: null, prevCity: '' };
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(MORROW_KEY) || 'null'); } catch (err) { raw = null; }
    if (!raw || typeof raw !== 'object') return base;
    const geo = sanitizeMorrowGeo(raw.geo);
    let cityId = MORROW_LEGACY[raw.city] || String(raw.city || '');
    if (cityId === 'geo') { if (!geo) cityId = base.city; }
    else if (!MORROW_ENTRY_MAP[cityId]) cityId = base.city;
    const prevRaw = MORROW_LEGACY[raw.prevCity] || String(raw.prevCity || '');
    const prevCity = MORROW_ENTRY_MAP[prevRaw] ? prevRaw : '';
    let cache = {};
    if (raw.cache && typeof raw.cache === 'object') {
      Object.keys(raw.cache).forEach((k) => {
        const key = MORROW_LEGACY[k] || k;
        if (key !== 'geo' && !MORROW_ENTRY_MAP[key]) return;
        if (key === 'geo' && !geo) return;
        const entry = raw.cache[k];
        if (!morrowValidateRaw(entry) || !Number.isFinite(+entry.fetchedAt) || +entry.fetchedAt <= 0) return;
        if (Date.now() - (+entry.fetchedAt) >= 7 * 24 * 3600 * 1000) return;
        if (!cache[key] || +entry.fetchedAt > +cache[key].fetchedAt) cache[key] = entry;
      });
      const keep = Object.keys(cache).sort((a, b) => (+cache[b].fetchedAt || 0) - (+cache[a].fetchedAt || 0)).slice(0, 30);
      const trimmed = {}; keep.forEach((k) => { trimmed[k] = cache[k]; });
      cache = trimmed;
    }
    const recent = [];
    if (Array.isArray(raw.recent)) {
      raw.recent.forEach((k) => {
        const key = MORROW_LEGACY[k] || String(k || '');
        if (MORROW_ENTRY_MAP[key] && !recent.includes(key)) recent.push(key);
      });
    }
    const live = { ts: 0, map: {} };
    if (raw.live && typeof raw.live === 'object' && raw.live.map && typeof raw.live.map === 'object') {
      const ts = +raw.live.ts;
      if (Number.isFinite(ts) && ts > 0 && Date.now() - ts < 7 * 24 * 3600 * 1000) {
        Object.keys(raw.live.map).forEach((k) => {
          const v = raw.live.map[k];
          if (MORROW_ENTRY_MAP[k] && Array.isArray(v) && v.length >= 3 && Number.isFinite(+v[0]) && Number.isFinite(+v[1])) {
            live.map[k] = [Math.round(+v[0]), +v[1], +v[2] ? 1 : 0];
          }
        });
        if (Object.keys(live.map).length) live.ts = ts;
      }
    }
    return { city: cityId, cache, recent: recent.slice(0, 6), live, precipAlertKey: String(raw.precipAlertKey || ''), geo, prevCity };
  }
  let morrowState = loadMorrowState();
  if (!morrowState.geo) morrowState.geo = null;
  if (!morrowState.prevCity) morrowState.prevCity = '';
  let morrowRoot = null, morrowNodes = null, morrowData = null, morrowDataCity = '', morrowSource = 'none', morrowError = false, morrowLoading = false, morrowAbort = null, morrowReqSeq = 0, morrowScrollHints = null;
  let morrowFetchStage = '', morrowAirAbort = null, morrowAirSeq = 0, morrowAirLoading = false;
  let morrowPickerOpen = false, morrowPickerTab = 'city', morrowPickerProv = '', morrowPickerResults = [];
  let morrowDayIndex = 0, morrowLastView = null;
  let morrowFx = null, morrowSwapTimer = 0;
  const MORROW_REDUCE_MQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let morrowLiveLoading = false, morrowLiveLoaded = 0, morrowLiveTotal = 0, morrowLiveFailed = 0, morrowLiveAbort = null, morrowLiveSeq = 0, morrowLiveTimeout = null, morrowLiveRaf = 0;
  let morrowAutoTimer = 0, morrowBootTimer = 0;
  let morrowModalType = '', morrowLastLifeKey = '';
  /* DawnUI「Forecast Band 预测区间」适配：3 / 7 / 14 天气温区间跨度，选择记在本地 */
  const MORROW_BAND_KEY = 'zjs-win11-morrow-band';
  let morrowBandDays = (() => { try { const n = Number(localStorage.getItem(MORROW_BAND_KEY)); return n === 3 || n === 7 || n === 14 ? n : 7; } catch (err) { return 7; } })();
  let morrowScrollSpyRaf = 0;
  function morrowSectionNames() { return ['概览', '逐小时', '7 天预报', '天气指标', '空气与日月', '生活指数']; }
  function saveMorrowState() {
    const make = (cache, withLive) => JSON.stringify({ v: 2, city: morrowState.city, cache, recent: morrowState.recent, precipAlertKey: morrowState.precipAlertKey || '', live: withLive ? { ts: morrowState.live.ts, map: morrowState.live.map } : { ts: 0, map: {} }, geo: morrowState.geo || null, prevCity: morrowState.prevCity || '' });
    try { localStorage.setItem(MORROW_KEY, make(morrowState.cache, true)); return true; }
    catch (err) {
      try {
        const keys = Object.keys(morrowState.cache).sort((a, b) => (+morrowState.cache[b].fetchedAt || 0) - (+morrowState.cache[a].fetchedAt || 0)).slice(0, 6);
        const slim = {}; keys.forEach((k) => { slim[k] = morrowState.cache[k]; });
        localStorage.setItem(MORROW_KEY, make(slim, true)); return true;
      } catch (err2) {
        try { localStorage.setItem(MORROW_KEY, make({}, false)); return true; } catch (err3) { return false; }
      }
    }
  }
  function morrowCached(cityId, maxAge) {
    const entry = morrowState.cache[cityId];
    if (!entry || !morrowValidateRaw(entry)) return null;
    const age = Date.now() - (+entry.fetchedAt || 0);
    return age >= 0 && age < (maxAge || 12 * 3600 * 1000) ? entry : null;
  }
  function ensureMorrowData() {
    const city = morrowEntry(morrowState.city) || MORROW_ENTRIES[0];
    if (!city) return;
    if (morrowData && morrowDataCity === city.key) return;
    morrowDataCity = city.key;
    const cached = morrowCached(city.key, 7 * 24 * 3600 * 1000);
    if (cached) { morrowData = cached; morrowSource = 'cache'; }
    else { morrowData = null; morrowSource = 'none'; }
  }
  function morrowAbortForecast() { if (morrowAbort) { try { morrowAbort.abort(); } catch (err) {} morrowAbort = null; } }
  function morrowAbortAir() { if (morrowAirAbort) { try { morrowAirAbort.abort(); } catch (err) {} morrowAirAbort = null; } }
  function morrowFetchJsonOnce(url, seq, timeoutMs) {
    return new Promise((resolve, reject) => {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      morrowAbort = ctrl;
      let timedOut = false;
      const timer = setTimeout(() => { timedOut = true; if (ctrl) { try { ctrl.abort(); } catch (err) {} } }, timeoutMs);
      fetch(url, { signal: ctrl ? ctrl.signal : undefined, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then((res) => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then((json) => {
          clearTimeout(timer); if (morrowAbort === ctrl) morrowAbort = null;
          if (seq !== morrowReqSeq) { reject(new Error('stale')); return; }
          resolve(json);
        })
        .catch((err) => {
          clearTimeout(timer); if (morrowAbort === ctrl) morrowAbort = null;
          if (seq !== morrowReqSeq) { reject(new Error('stale')); return; }
          reject(new Error(timedOut ? 'timeout' : ((err && err.message) || 'network')));
        });
    });
  }
  /* 空气质量独立加载：即使 air-quality 接口慢，主天气也先到先显示；空气数据到达后再原地补全 */
  function fetchMorrowAir(city, raw) {
    const seq = morrowReqSeq, aseq = ++morrowAirSeq;
    morrowAbortAir();
    morrowAirLoading = true;
    const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}`
      + '&current=us_aqi,pm2_5,pm10,carbon_monoxide,sulphur_dioxide,nitrogen_dioxide,ozone'
      + '&hourly=us_aqi&timezone=auto&forecast_days=1';
    const attempt = (n) => {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      morrowAirAbort = ctrl;
      const timer = setTimeout(() => { if (ctrl) { try { ctrl.abort(); } catch (err) {} } }, 16000);
      fetch(airUrl, { signal: ctrl ? ctrl.signal : undefined, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then((res) => { if (!res.ok) throw new Error('air http ' + res.status); return res.json(); })
        .then((json) => {
          clearTimeout(timer); if (morrowAirAbort === ctrl) morrowAirAbort = null;
          if (aseq !== morrowAirSeq || seq !== morrowReqSeq || morrowState.city !== city.key) return;
          morrowAirLoading = false;
          const air = morrowCompactAir(json, raw.current && raw.current.time);
          if (!air) return;
          raw.air = air;
          if (morrowState.cache[city.key]) morrowState.cache[city.key] = raw;
          saveMorrowState();
          if (morrowData === raw && morrowState.city === city.key) { morrowData = raw; syncMorrowUI(); }
        })
        .catch(() => {
          clearTimeout(timer); if (morrowAirAbort === ctrl) morrowAirAbort = null;
          if (aseq !== morrowAirSeq || seq !== morrowReqSeq) return;
          if (n < 2) { setTimeout(() => { if (aseq === morrowAirSeq && seq === morrowReqSeq) attempt(n + 1); }, 500); return; }
          morrowAirLoading = false;
        });
    };
    attempt(1);
  }
  function fetchMorrow(cityId, options) {
    const city = morrowEntry(cityId);
    if (!city) return;
    const manual = !!(options && options.manual);
    const seq = ++morrowReqSeq;
    morrowAbortForecast();
    morrowAirSeq += 1; morrowAbortAir(); morrowAirLoading = false;
    morrowLoading = true;
    morrowError = false;
    morrowFetchStage = '';
    syncMorrowUI();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}`
      + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,visibility'
      + '&hourly=temperature_2m,weather_code,precipitation_probability,apparent_temperature,relative_humidity_2m,visibility,uv_index,wind_speed_10m,wind_direction_10m,wind_gusts_10m'
      + '&minutely_15=precipitation,precipitation_probability,weather_code'
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,daylight_duration,sunshine_duration,uv_index_max,precipitation_probability_max,precipitation_sum,rain_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,moonrise,moonset,moon_phase'
      + '&timezone=auto&past_days=1&past_hours=0&past_minutely_15=0&forecast_days=16&forecast_hours=72&forecast_minutely_15=12';
    const fail = () => {
      if (seq !== morrowReqSeq) return;
      morrowLoading = false; morrowFetchStage = '';
      if (morrowState.city === city.key) {
        const cached = morrowCached(city.key, 7 * 24 * 3600 * 1000);
        if (cached) { morrowData = cached; morrowDataCity = city.key; morrowSource = 'cache'; morrowError = false; }
        else { morrowData = null; morrowDataCity = city.key; morrowSource = 'none'; morrowError = true; }
      }
      if (!morrowErrorNotified) {
        morrowErrorNotified = true;
        const cname = (morrowEntry(morrowState.city) || city).full || (morrowEntry(morrowState.city) || city).name;
        pushNotification({
          title: (morrowData && morrowSource === 'cache') ? '实时天气连接失败，已切换缓存' : '实时天气获取失败',
          body: (morrowData && morrowSource === 'cache') ? `${cname} 的 Open-Meteo 请求超时或断网，正在显示上次缓存的真实数据，稍后会自动重试。` : `已自动重试 2 次仍无法连接 Open-Meteo 获取 ${cname} 的实时天气，页面没有编造数据；请检查网络后点击刷新重试。`,
          icon: 'cloud', tone: 'paper', app: 'morrow'
        });
      }
      syncMorrowUI();
      if (manual) showToast((morrowData && morrowSource === 'cache') ? '实时天气暂时连不上，先显示上次的真实缓存' : '实时天气获取失败 · 已自动重试 2 次，请稍后再试', 2800, 'cloud');
    };
    /* 离线时不用空等超时，直接给出真实原因 */
    if (navigator.onLine === false) { fail(); return; }
    const tryOnce = (attempt) => {
      if (seq !== morrowReqSeq) return;
      if (attempt > 1) {
        morrowFetchStage = `第一次连接较慢，正在自动重试（${attempt}/2）…`;
        syncMorrowUI();
      }
      morrowFetchJsonOnce(url, seq, attempt === 1 ? 11000 : 14000).then((json) => {
        if (seq !== morrowReqSeq) return;
        const raw = morrowCompactApi(json);
        if (!raw) throw new Error('bad weather payload');
        morrowLoading = false; morrowError = false; morrowFetchStage = '';
        morrowState.cache[city.key] = raw;
        if (city.board && morrowState.live.map[city.key]) {
          morrowState.live.map[city.key] = [Math.round(raw.current.temp), Number.isFinite(raw.current.code) ? raw.current.code : 3, raw.current.isDay ? 1 : 0];
        }
        if (morrowState.city === city.key) { morrowData = raw; morrowDataCity = city.key; morrowSource = 'live'; }
        saveMorrowState();
        if (morrowErrorNotified) {
          morrowErrorNotified = false;
          const cname = (morrowEntry(morrowState.city) || city).full || (morrowEntry(morrowState.city) || city).name;
          pushNotification({ title: '实时天气已恢复', body: `${cname} 的 Open-Meteo 实时数据重新连接成功，当前 ${Math.round(raw.current.temp)}°C。`, icon: 'cloud', tone: 'paper', app: 'morrow' });
        }
        syncMorrowUI();
        fetchMorrowAir(city, raw);
        if (morrowPickerOpen && morrowPickerTab === 'live') scheduleMorrowLivePaint();
        if (manual) showToast('天气已更新 · ' + (city.full || city.name) + ' ' + morrowTempText(raw.current.temp), 2400, 'check');
      }).catch(() => {
        if (seq !== morrowReqSeq) return;
        if (attempt < 2) { tryOnce(attempt + 1); return; }
        fail();
      });
    };
    tryOnce(1);
  }
  let morrowErrorNotified = false;
  /* —— 定位：优先浏览器精准定位；被拒绝或不可用时自动降级到 IP 网络定位，并明确标注来源 —— */
  let morrowGeoReqSeq = 0, morrowGeoLocating = false;
  function morrowGeoPosition(timeoutMs) {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve({ ok: false, reason: 'unsupported' }); return; }
      if (!window.isSecureContext) { resolve({ ok: false, reason: 'insecure' }); return; }
      let settled = false, timer = 0;
      const finish = (val) => { if (settled) return; settled = true; clearTimeout(timer); resolve(val); };
      timer = setTimeout(() => finish({ ok: false, reason: 'timeout' }), timeoutMs + 900);
      try {
        navigator.geolocation.getCurrentPosition(
          (pos) => finish({ ok: true, lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy }),
          (err) => finish({ ok: false, reason: (err && err.code === 1) ? 'denied' : (err && err.code === 2) ? 'unavailable' : 'timeout' }),
          { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 300000 }
        );
      } catch (err) { finish({ ok: false, reason: 'error' }); }
    });
  }
  function morrowGeoFetchJson(url, timeoutMs) {
    return new Promise((resolve, reject) => {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) { try { ctrl.abort(); } catch (err) {} } }, timeoutMs);
      fetch(url, { signal: ctrl ? ctrl.signal : undefined, cache: 'no-store' })
        .then((res) => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then((json) => { clearTimeout(timer); resolve(json); })
        .catch((err) => { clearTimeout(timer); reject(err); });
    });
  }
  async function morrowGeoIp() {
    /* 网络定位回退最多尝试两家：ipapi.is 对国内 IP 的区县解析更准，失败再试 ipwho.is；结果缓存 24 小时，避免每次刷新重复请求 */
    const CACHE_KEY = 'zjs-win11-geo-ip-cache';
    const DAY = 24 * 3600 * 1000;
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && cached.at && Date.now() - cached.at < DAY && Number.isFinite(cached.lat) && Number.isFinite(cached.lon) && Math.abs(cached.lat) <= 90 && Math.abs(cached.lon) <= 180) {
        return { lat: cached.lat, lon: cached.lon };
      }
    } catch (err) {}
    const remember = (lat, lon) => {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ lat, lon, at: Date.now() })); } catch (err) {}
      return { lat, lon };
    };
    try {
      const j = await morrowGeoFetchJson('https://ipapi.is/json/', 6500);
      const lat = Number(j && j.lat), lon = Number(j && j.lon);
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return remember(lat, lon);
    } catch (err) {}
    try {
      const j = await morrowGeoFetchJson('https://ipwho.is/?lang=zh-CN', 5500);
      if (j && j.success !== false) {
        const lat = Number(j.latitude), lon = Number(j.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return remember(lat, lon);
      }
    } catch (err) {}
    return null;
  }
  async function morrowGeoReverse(lat, lon, seq) {
    try {
      const j = await morrowGeoFetchJson('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&localityLanguage=zh', 9000);
      if (!j || seq !== morrowGeoReqSeq || !prefs.geoEnabled || morrowState.city !== 'geo' || !morrowState.geo || morrowState.geo.source !== 'gps') return;
      if (Math.abs(Number(morrowState.geo.lat) - lat) > 0.001 || Math.abs(Number(morrowState.geo.lon) - lon) > 0.001) return;
      const provRaw = typeof j.principalSubdivision === 'string' ? j.principalSubdivision.trim() : '';
      const cityRaw = typeof j.city === 'string' ? j.city.trim() : '';
      let district = typeof j.locality === 'string' ? j.locality.trim() : '';
      const adm = (j.localityInfo && Array.isArray(j.localityInfo.administrative)) ? j.localityInfo.administrative : [];
      if (!district && adm.length) {
        const last = adm[adm.length - 1];
        if (last && last.name && last.name !== cityRaw && last.name !== provRaw) district = String(last.name).trim();
      }
      if (!provRaw && !cityRaw && !district) return;
      const prev = morrowState.geo;
      const provinceFull = provRaw || prev.provinceFull;
      const cityFull = cityRaw || prev.cityFull;
      let province = morrowShortRegion(provinceFull);
      let city = morrowShortCity(cityFull || province);
      if (provinceFull && provinceFull === cityFull) province = city;
      if (district === cityFull || district === provinceFull) district = '';
      const updated = sanitizeMorrowGeo({ lat: prev.lat, lon: prev.lon, province, provinceFull, city, cityFull, district, accuracy: prev.accuracy, source: 'gps', at: prev.at });
      if (!updated) return;
      morrowState.geo = updated;
      saveMorrowState();
      if (morrowState.city === 'geo') { syncMorrowUI(); try { syncQuickUI(); } catch (err) {} }
    } catch (err) {}
  }
  function morrowGeoApply(result, options) {
    const opts = options || {};
    const g = morrowGeoFromCoords(result.lat, result.lon, result.source, result.accuracy);
    if (!g) return false;
    if (morrowState.city !== 'geo' && MORROW_ENTRY_MAP[morrowState.city]) morrowState.prevCity = morrowState.city;
    prefs.geoEnabled = true; savePrefs();
    morrowState.geo = g;
    morrowState.city = 'geo';
    morrowDayIndex = 0;
    saveMorrowState();
    morrowData = null; morrowDataCity = ''; morrowSource = 'none'; morrowError = false;
    ensureMorrowData();
    syncMorrowUI();
    syncQuickUI(); syncGeoStatusUI();
    fetchMorrow('geo', { manual: !!opts.manual });
    if (g.source === 'gps') morrowGeoReverse(g.lat, g.lon, morrowGeoReqSeq);
    return true;
  }
  function disableMorrowGeo(notify) {
    morrowGeoReqSeq += 1; morrowGeoLocating = false;
    prefs.geoEnabled = false; savePrefs();
    let restored = null;
    if (morrowState.city === 'geo') {
      const backKey = (morrowState.prevCity && MORROW_ENTRY_MAP[morrowState.prevCity]) ? morrowState.prevCity : MORROW_DEFAULT_CITY;
      morrowState.city = backKey; morrowDayIndex = 0; saveMorrowState();
      morrowData = null; morrowDataCity = ''; morrowSource = 'none'; morrowError = false;
      ensureMorrowData(); syncMorrowUI();
      restored = morrowEntry(backKey);
      fetchMorrow(backKey, { manual: false });
    }
    syncQuickUI(); syncGeoStatusUI();
    if (notify) showToast(restored ? `已关闭定位 · 恢复 ${restored.full || restored.name}` : '已关闭定位', 2200, 'pin', { force: true });
  }
  async function enableMorrowGeo(options) {
    const opts = options || {};
    if (morrowGeoLocating) return false;
    const seq = ++morrowGeoReqSeq;
    morrowGeoLocating = true;
    syncQuickUI(); syncGeoStatusUI();
    const pos = await morrowGeoPosition(9500);
    if (seq !== morrowGeoReqSeq) return false;
    let result = null;
    if (pos.ok) {
      const lat = Number(pos.lat), lon = Number(pos.lon);
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) result = { lat, lon, accuracy: pos.accuracy, source: 'gps' };
    }
    const allowIp = !(opts.refresh && prefs.geoEnabled && morrowState.geo && morrowState.geo.source === 'gps');
    if (!result && allowIp) {
      const ip = await morrowGeoIp();
      if (seq !== morrowGeoReqSeq) return false;
      if (ip) result = { lat: ip.lat, lon: ip.lon, accuracy: null, source: 'ip' };
    }
    if (seq !== morrowGeoReqSeq) return false;
    morrowGeoLocating = false;
    if (!result) {
      syncQuickUI(); syncGeoStatusUI();
      const reason = pos.reason === 'denied' ? '浏览器定位权限被拒绝' : pos.reason === 'insecure' ? '当前页面不允许浏览器定位' : pos.reason === 'unsupported' ? '当前浏览器不支持定位' : '定位超时或不可用';
      if (opts.refresh && prefs.geoEnabled && morrowState.geo) {
        showToast(reason + '，继续使用上次定位并刷新天气', 2800, 'pin', { force: true });
        if (!morrowLoading) fetchMorrow(morrowState.city, { manual: true });
      } else {
        showToast(reason + '，网络定位也失败了；可在 Morrow 城市列表手动选择城市', 3200, 'info', { force: true });
      }
      return false;
    }
    const ok = morrowGeoApply(result, { manual: !!opts.refresh });
    if (ok && !opts.refresh) {
      const g = morrowState.geo;
      const name = [g.provinceFull, g.cityFull, g.district].filter(Boolean).join('') || '当前位置';
      if (result.source === 'gps') {
        showToast(`已定位 · ${name}${g.accuracy ? ' · 精度约 ' + g.accuracy + ' m' : ''}，天气已切换到当前位置`, 2800, 'pin', { force: true });
      } else {
        const reason = pos.reason === 'denied' ? '浏览器定位未授权' : pos.reason === 'insecure' ? '当前页面不允许浏览器定位' : '浏览器定位未成功';
        showToast(`${reason}，已用网络定位到 ${name}（城市级）；可在城市列表手动改选`, 3400, 'pin', { force: true });
      }
    }
    syncQuickUI(); syncGeoStatusUI();
    return ok;
  }
  function syncGeoStatusUI() {
    const bar = document.getElementById('qsGeoBar'), txt = document.getElementById('qsGeoText');
    if (!bar || !txt) return;
    const tile = document.querySelector('.qs-toggle[data-qs="geo"]');
    let state = 'off', text = '';
    if (morrowGeoLocating) {
      state = 'locating';
      text = '正在请求精准定位…如弹出权限提示请选择「允许」';
    } else if (prefs.geoEnabled && morrowState.city === 'geo' && morrowState.geo) {
      const g = morrowState.geo;
      const name = [g.provinceFull, g.cityFull, g.district].filter(Boolean).join('') || '当前位置';
      if (g.source === 'gps') { state = 'gps'; text = `已精准定位 · ${name}${g.accuracy ? ' · 精度约 ' + g.accuracy + ' m' : ''}`; }
      else { state = 'ip'; text = `网络定位 · ${name}（IP 大致位置，允许浏览器定位可精确到街道）`; }
    } else if (prefs.geoEnabled) {
      state = 'locating'; text = '定位已开启 · 正在准备当前位置…';
    } else {
      const cur = morrowEntry(morrowState.city) || MORROW_ENTRIES[0];
      text = '定位未开启 · 当前城市：' + (cur ? (cur.label || cur.full || cur.name) : '未选择');
    }
    bar.dataset.state = state;
    txt.textContent = text;
    bar.title = text;
    if (tile) {
      tile.classList.toggle('is-busy', morrowGeoLocating);
      tile.dataset.geoState = state;
      const lbl = tile.querySelector('[data-qs-label]');
      if (lbl) lbl.textContent = morrowGeoLocating ? '定位中…' : '精准定位';
      tile.title = (state === 'gps' || state === 'ip') ? '点击关闭定位并恢复手动城市；点「刷新天气」可重新定位' : '开启后使用浏览器精准定位并自动获取当前位置天气';
    }
  }
  function handleMorrowPrecipAlert(raw) {
    if (!raw || !Array.isArray(raw.minutely) || !raw.minutely.length) return;
    const baseMs = Date.parse(raw.current && raw.current.time) || Date.now();
    const upcoming = raw.minutely.filter((m) => Number.isFinite(m.ts) && m.ts >= baseMs - 20 * 60000).slice(0, 8);
    if (!upcoming.length) return;
    const maxProb = upcoming.reduce((a, m) => Math.max(a, Number(m.prob) || 0), 0);
    const wet = upcoming.find((m) => (Number(m.prob) || 0) >= 55 || (Number(m.precip) || 0) >= 0.2);
    if (!wet) return;
    const day = String((raw.current && raw.current.time) || '').slice(0, 10);
    const key = morrowState.city + '|' + day + '|' + wet.time;
    if (morrowState.precipAlertKey === key) return;
    morrowState.precipAlertKey = key;
    saveMorrowState();
    const cname = (morrowEntry(morrowState.city) || {}).name || '当前城市';
    const prob = Math.max(Math.round(maxProb), Math.round(Number(wet.prob) || 0));
    pushNotification({ title: '未来 2 小时可能有降水', body: `${cname} 预计 ${wet.time} 前后出现降水，概率约 ${prob}%${Number(wet.precip) > 0 ? '，峰值 ' + (Number(wet.precip) >= 10 ? Math.round(Number(wet.precip)) : Number(wet.precip).toFixed(1)) + ' mm' : ''}，出门记得带伞。`, icon: 'drop', tone: 'ink', app: 'morrow' });
  }
  function morrowSlots(raw) {
    const c = raw.current || {};
    const hours = Array.isArray(raw.hours) ? raw.hours : [];
    const key = String(c.time || '').slice(0, 13);
    let base = -1;
    for (let i = 0; i < hours.length; i++) { if (String(hours[i].time || '').slice(0, 13) === key) { base = i; break; } }
    if (base < 0 && hours.length) {
      const hm = morrowClockMinutes(c.time);
      let best = Infinity;
      for (let i = 0; i < hours.length; i++) {
        const diff = Math.abs(morrowClockMinutes(hours[i].time) - hm);
        if (diff < best) { best = diff; base = i; }
      }
    }
    if (base < 0) base = 0;
    return [0, 3, 6].map((off, i) => {
      const h = hours[Math.min(hours.length - 1, base + off)] || { temp: c.temp, time: c.time, code: c.code, pop: null };
      const t = Number(h.temp);
      const hasT = h.temp !== null && h.temp !== undefined && Number.isFinite(t);
      const hCodeRaw = Number(h.code);
      const code = h.code !== null && h.code !== undefined && Number.isFinite(hCodeRaw) ? hCodeRaw : c.code;
      const cond = morrowCondition(code);
      const popRaw = Number(h.pop);
      const hasPop = h.pop !== null && h.pop !== undefined && Number.isFinite(popRaw);
      const label = i === 0 ? '现在' : (String(h.time || '').slice(11, 16) || '');
      return { label, temp: hasT ? t : NaN, code, icon: cond.icon, pop: hasPop ? clamp(Math.round(popRaw), 0, 100) : null };
    });
  }
  function morrowComputeView(raw, source, loading) {
    const city = morrowEntry(morrowState.city) || MORROW_ENTRIES[0];
    const c = raw.current || {};
    const cond = morrowCondition(c.code);
    const phase = morrowPhase(c.time, raw.daily.sunrise, raw.daily.sunset, !!c.isDay);
    const windRawN = Number(c.wind);
    const windOk = c.wind !== null && c.wind !== undefined && Number.isFinite(windRawN);
    const windLevel = windOk ? morrowBeaufort(windRawN) : null;
    const popRawN = Number(raw.daily.popMax);
    const pop = raw.daily.popMax !== null && raw.daily.popMax !== undefined && Number.isFinite(popRawN) ? clamp(Math.round(popRawN), 0, 100) : null;
    const temp = Number(c.temp), feels = Number(c.feels);
    const advice = morrowAdvice({ cond, temp, feels, windLevel, pop, phase });
    const slots = morrowSlots(raw);
    const now = new Date();
    const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日 · 周${'日一二三四五六'[now.getDay()]}`;
    const tm = String(c.time || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
    const updatedHM = tm ? tm[4] : '';
    const dataDateKey = tm ? `${tm[1]}-${tm[2]}-${tm[3]}` : '';
    const todayKey = morrowDateKey(now);
    const updatedLabel = tm ? (dataDateKey === todayKey ? `更新于 ${tm[4]}` : `观测于 ${tm[2]}-${tm[3]} ${tm[4]}`) : '刚刚更新';
    const sr = String(raw.daily.sunrise || '').match(/T(\d{2}:\d{2})/);
    const ss = String(raw.daily.sunset || '').match(/T(\d{2}:\d{2})/);
    const maxT = Number(raw.daily.max), minT = Number(raw.daily.min);
    const extra = pop == null ? '降水概率 --' : `降水概率 ${pop}%`;
    const range = Number.isFinite(maxT) && Number.isFinite(minT) ? `最高 ${morrowTempText(maxT)} · 最低 ${morrowTempText(minT)}` : '';
    const rawDays = morrowDays(raw, city);
    const allMin = Math.min.apply(null, rawDays.map((d) => d.min));
    const allMax = Math.max.apply(null, rawDays.map((d) => d.max));
    const span = Math.max(1, allMax - allMin);
    const days = rawDays.slice(0, 7).map((d, i) => {
      const cd = morrowCondition(d.code);
      const left = clamp(((d.min - allMin) / span) * 100, 0, 92);
      const width = clamp(((d.max - d.min) / span) * 100, 6, 100 - left);
      return {
        i, date: d.date, label: morrowDayLabel(i, d.date), dateShort: morrowDateShort(d.date, i), cond: cd,
        maxNum: Number(d.max), minNum: Number(d.min),
        maxText: morrowTempText(d.max), minText: morrowTempText(d.min),
        pop: d.pop, precip: d.precip, windMax: d.windMax, uv: d.uv,
        barLeftText: left.toFixed(1) + '%', barWidthText: width.toFixed(1) + '%',
        detail: morrowDayDetail(d, i)
      };
    });
    const moreDays = rawDays.slice(0, 15).map((d, i) => {
      const cd = morrowCondition(d.code);
      return { i, date: d.date, label: morrowDayLabel(i, d.date), dateShort: morrowDateShort(d.date, i), cond: cd, maxText: morrowTempText(d.max), minText: morrowTempText(d.min), pop: d.pop };
    });
    // ——— 指标：风、能见度、紫外线、体感、湿度、气压（全部取真实观测/逐小时值，缺失显示 --） ———
    const windDirRaw = Number(c.windDir);
    const windDegOk = c.windDir !== null && c.windDir !== undefined && Number.isFinite(windDirRaw);
    const windDeg = windDegOk ? ((windDirRaw % 360) + 360) % 360 : NaN;
    const windName = windDegOk ? morrowWindName(windDeg) : '风向 --';
    const windTurn = windDegOk ? (windDeg + 180) % 360 : 0;
    const windDegText = windDegOk ? Math.round(windDeg) + '°' : '--';
    const visRaw = Number(c.visibility);
    const visKm = c.visibility !== null && c.visibility !== undefined && Number.isFinite(visRaw) && visRaw >= 0 ? visRaw : NaN;
    const visInfo = morrowVisibilityInfo(visKm);
    const uvRaw = Number(c.uv);
    const uvOk = c.uv !== null && c.uv !== undefined && Number.isFinite(uvRaw) && uvRaw >= 0;
    const uvInfo = morrowUvInfo(uvOk ? uvRaw : NaN);
    const feelsInfo = morrowFeelsInfo(c.feels);
    const humInfo = morrowHumidityInfo(c.humidity);
    const pressureRaw = Number(c.pressure);
    const pressureText = c.pressure !== null && c.pressure !== undefined && Number.isFinite(pressureRaw) && pressureRaw > 0 ? Math.round(pressureRaw) + ' hPa' : '--';
    const pressureInfo = morrowPressureInfo(pressureRaw);
    // ——— 空气质量（只使用 Open-Meteo / CAMS 的实时与逐小时数据；无数据时置空） ———
    const hasAir = !!(raw.air && raw.air.aqi !== null && raw.air.aqi !== undefined && Number.isFinite(Number(raw.air.aqi)));
    let aqi = null, airAqi = null, airInfo = null, airAdvice = '', pollutants = [], aqiText = '', aqiTitle = '';
    if (hasAir) {
      airAqi = Math.max(0, Math.round(Number(raw.air.aqi)));
      airInfo = morrowAqiInfo(airAqi);
      airAdvice = morrowAqiAdvice(airAqi);
      pollutants = morrowPollutantsView(raw.air);
      const pm25Raw = Number(raw.air.pm25);
      const pm25Val = raw.air.pm25 !== null && raw.air.pm25 !== undefined && Number.isFinite(pm25Raw) ? pm25Raw : null;
      aqi = {
        aqi: airAqi, pm25: pm25Val, level: airInfo.full, short: airInfo.short, color: morrowAqiColor(airAqi),
        t: clamp(airAqi / 300, 0, 1), advice: airAdvice, pollutants,
        pm25Text: pollutants[0].text + ' ' + pollutants[0].unit, time: String(raw.air.time || '')
      };
      aqiText = `空气 ${airInfo.full} ${airAqi}`;
      aqiTitle = `空气质量 · ${airInfo.full} · 美国 AQI ${airAqi} · PM2.5 ${aqi.pm25Text}`;
    }
    // ——— 日出日落 & 月相（月出、月落、月相来自 Open-Meteo 天文数据） ———
    let sunT = 0, sunNote = '—';
    const nowMin = morrowClockMinutes(c.time);
    const srMin = sr ? morrowClockMinutes(sr[1]) : NaN;
    const ssMin = ss ? morrowClockMinutes(ss[1]) : NaN;
    const hasSunSpan = Number.isFinite(srMin) && Number.isFinite(ssMin) && ssMin > srMin;
    if (Number.isFinite(nowMin) && hasSunSpan) {
      if (nowMin < srMin) { sunT = 0; sunNote = `距日出 ${morrowDurationText(srMin - nowMin)}`; }
      else if (nowMin >= ssMin) { sunT = 1; sunNote = `夜间 · 明天 ${sr[1]} 日出`; }
      else { sunT = clamp((nowMin - srMin) / (ssMin - srMin), 0, 1); sunNote = `距日落 ${morrowDurationText(ssMin - nowMin)}`; }
    }
    const sunLeft = (4.17 + sunT * 91.66).toFixed(2) + '%';
    const sunTop = (89.29 - 228.55 * sunT * (1 - sunT)).toFixed(2) + '%';
    const dayLenText = hasSunSpan ? morrowDurationText(ssMin - srMin) : '—';
    const noonText = hasSunSpan ? morrowFmtMin((srMin + ssMin) / 2) : '--:--';
    const goldenText = hasSunSpan ? `${morrowFmtMin(ssMin - 60)} – ${ss ? ss[1] : '--:--'}` : '—';
    const moon = morrowMoonInfo(c.time, raw.moon);
    const moonInfo = Object.assign({}, moon, { illumText: moon.illum == null ? '—' : moon.illum + '%' });
    // ——— 逐小时（每 2 小时，共 24 小时；AQI 来自真实逐小时空气质量，UV 来自真实逐小时紫外线） ———
    const hoursSrc = Array.isArray(raw.hours) ? raw.hours : [];
    let baseIdx = -1;
    const key13 = String(c.time || '').slice(0, 13);
    for (let i = 0; i < hoursSrc.length; i++) { if (String(hoursSrc[i].time || '').slice(0, 13) === key13) { baseIdx = i; break; } }
    if (baseIdx < 0 && hoursSrc.length) {
      const hm = morrowClockMinutes(c.time);
      let best = Infinity;
      for (let i = 0; i < hoursSrc.length; i++) { const diff = Math.abs(morrowClockMinutes(hoursSrc[i].time) - hm); if (diff < best) { best = diff; baseIdx = i; } }
    }
    if (baseIdx < 0) baseIdx = 0;
    const hours = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22].map((off, k) => {
      const h = hoursSrc[Math.min(hoursSrc.length - 1, baseIdx + off)] || { temp: c.temp, time: c.time, code: c.code, pop: null };
      const htRaw = Number(h.temp);
      const ht = h.temp !== null && h.temp !== undefined && Number.isFinite(htRaw) ? htRaw : NaN;
      const hCodeRaw = Number(h.code);
      const hcode = h.code !== null && h.code !== undefined && Number.isFinite(hCodeRaw) ? hCodeRaw : c.code;
      const hcond = morrowCondition(hcode);
      const hPop = h.pop !== null && h.pop !== undefined && Number.isFinite(Number(h.pop)) ? clamp(Math.round(Number(h.pop)), 0, 100) : null;
      const hTimeText = String(h.time || '').match(/T(\d{2}:\d{2})/);
      const label = k === 0 ? '现在' : (hTimeText ? hTimeText[1] : '--:--');
      const hWindRaw = Number(h.wind);
      const hWindOk = h.wind !== null && h.wind !== undefined && Number.isFinite(hWindRaw);
      const hWind = hWindOk ? Math.max(0, hWindRaw) : (windOk ? windRawN : NaN);
      const hDirRaw = Number(h.windDir);
      const hDirOk = h.windDir !== null && h.windDir !== undefined && Number.isFinite(hDirRaw);
      const hDir = hDirOk ? ((hDirRaw % 360) + 360) % 360 : (windDegOk ? windDeg : NaN);
      const hUvRaw = Number(h.uv);
      const hUvOk = h.uv !== null && h.uv !== undefined && Number.isFinite(hUvRaw) && hUvRaw >= 0;
      const hUv = hUvOk ? Math.max(0, hUvRaw) : NaN;
      const hUvInfo = morrowUvInfo(hUv);
      const aqiKey = String(h.time || '').slice(0, 13);
      const aqiValRaw = raw.air && raw.air.hourly ? raw.air.hourly[aqiKey] : undefined;
      const hAqi = aqiValRaw !== null && aqiValRaw !== undefined && Number.isFinite(Number(aqiValRaw)) ? Math.round(Number(aqiValRaw)) : null;
      return {
        label, temp: ht, tempText: morrowTempText(ht), code: hcode, icon: hcond.icon, cond: hcond, pop: hPop,
        wind: Number.isFinite(hWind) ? Math.round(hWind) : null,
        windLevel: Number.isFinite(hWind) ? morrowBeaufort(hWind) : null,
        windDir: Number.isFinite(hDir) ? hDir : null,
        windTurn: Number.isFinite(hDir) ? (hDir + 180) % 360 : 0,
        aqi: hAqi, aqiColor: hAqi == null ? '#8a94a6' : morrowAqiColor(hAqi),
        aqiTone: hAqi == null ? 'none' : hAqi <= 50 ? 'good' : hAqi <= 100 ? 'mid' : 'bad',
        aqiShort: hAqi == null ? '--' : morrowAqiInfo(hAqi).short,
        uv: Number.isFinite(hUv) ? hUv : null,
        uvLevel: hUvInfo.level, uvLabel: hUvInfo.label,
        uvTone: hUvOk ? (hUvInfo.tone >= 3 ? 'high' : hUvInfo.tone === 2 ? 'mid' : 'low') : 'none'
      };
    });
    // ——— 生活指数 & 文案（基于真实天气数据的规则建议，仅作生活参考） ———
    const life = morrowLifeIndices({
      cond, temp, feels: Number.isFinite(feels) ? feels : temp,
      windLevel: windLevel == null ? 0 : windLevel, windDir: windDegOk ? windDeg : 0, windName,
      pop: pop == null ? 0 : pop,
      humidity: Number.isFinite(Number(c.humidity)) ? Number(c.humidity) : 0,
      uv: uvInfo.value == null ? 0 : uvInfo.value,
      aqi: airAqi, phase, visibility: Number.isFinite(visKm) ? visKm : 0
    });
    const tip = morrowTipText({ cond, temp, windLevel: windLevel == null ? 0 : windLevel });
    const feelsText = morrowTempText(c.feels);
    const shareBits = [`${city.label} · ${cond.name} ${morrowTempText(c.temp)}`];
    if (range) shareBits.push(range);
    shareBits.push('体感 ' + feelsText);
    if (windDegOk && windLevel != null) shareBits.push(`${windName} ${windLevel} 级`); else shareBits.push('风况 --');
    shareBits.push(aqi ? `空气质量${airInfo.full}（AQI ${airAqi}）` : '空气质量暂无数据');
    if (uvInfo.value != null) shareBits.push('紫外线' + uvInfo.label);
    /* ——— 未来 2 小时分钟级降水趋势（Open-Meteo minutely_15，15 分钟 × 8 格） ——— */
    const mnSrc = Array.isArray(raw.minutely) ? raw.minutely : [];
    const minSlots = mnSrc.slice(0, 8).map((m) => {
      const prob = clamp(Math.round(Number(m.prob) || 0), 0, 100);
      const precip = Math.max(0, Number(m.precip) || 0);
      return { time: m.time || '--:--', prob, precip, wet: precip >= 0.1 || prob >= 50 };
    });
    const maxMProb = minSlots.reduce((a, m) => Math.max(a, m.prob), 0);
    const maxMPrecip = minSlots.reduce((a, m) => Math.max(a, m.precip), 0);
    const rainSlot = minSlots.find((m) => m.wet) || null;
    let mnTitle = '分钟级降水趋势', mnText = '刷新后显示未来 2 小时降水走势。', mnTone = 'none';
    if (minSlots.length) {
      if (rainSlot) {
        mnTitle = `预计 ${rainSlot.time} 前后出现降水`;
        mnText = `未来 2 小时最高概率 ${maxMProb}%${maxMPrecip > 0 ? ` · 峰值约 ${maxMPrecip >= 10 ? Math.round(maxMPrecip) : maxMPrecip.toFixed(1)} mm` : ''} · 建议提前带伞或调整出行时间。`;
        mnTone = maxMProb >= 70 ? 'high' : 'mid';
      } else if (maxMProb >= 25) {
        mnTitle = '未来 2 小时降水概率较低';
        mnText = `最高概率 ${maxMProb}% · 暂时不用带伞，出门前可以再看一眼。`;
        mnTone = 'low';
      } else {
        mnTitle = '未来 2 小时无明显降水';
        mnText = `8 个 15 分钟时段最高概率 ${maxMProb}% · 可以放心安排出行。`;
        mnTone = 'clear';
      }
    }
    const minutely = { slots: minSlots, maxProb: maxMProb, maxPrecip: maxMPrecip, rainSlot, title: mnTitle, text: mnText, tone: mnTone, hasData: minSlots.length > 0 };
    /* —— DawnUI Forecast Band 数据：未来 10 小时逐时（实线）+ 3/7/14 天逐日高低温区间（虚线 + 区间带） —— */
    const band = {
      lead: hours.slice(0, 6).map((h, i) => ({ label: i === 0 ? '现在' : h.label, temp: h.temp })),
      days: rawDays.slice(0, 14).map((d, i) => ({ date: d.date, label: morrowDayLabel(i, d.date), short: morrowDateShort(d.date, i), min: d.min, max: d.max }))
    };
    const shareText = `【Morrow 轻天气】${shareBits.join('，')}。${tip}。`;
    let sourceText, updatedText = '暂无数据';
    if (source === 'live') { sourceText = loading ? '正在刷新实时天气…' : '实时数据 · Open-Meteo'; updatedText = updatedLabel; }
    else if (source === 'cache') { sourceText = loading ? '正在刷新实时天气…' : '缓存数据 · Open-Meteo'; updatedText = updatedLabel; }
    else { sourceText = loading ? '正在获取实时天气…' : '实时天气暂不可用 · 点击刷新重试'; updatedText = '暂无数据'; }
    return {
      city, cond, phase, windLevel, pop, advice, slots, dateLabel, days, moreDays, band,
      tempNum: morrowTempNumber(c.temp),
      descText: `${cond.name} · ${advice.title}`,
      feels: feelsText,
      humidity: humInfo.text,
      wind: windLevel == null ? '--' : windLevel + '级',
      pressureText, aqi, aqiText, aqiTitle, airAqi, airInfo, pollutants, airAdvice,
      range, extra, sourceText, updatedText, updatedHM, tip, life, shareText,
      windName, windDeg, windDegText, windTurn, windLevel, windDirRaw: c.windDir,
      visKm, visInfo, uvInfo, feelsInfo, humInfo, pressureInfo,
      sunT, sunNote, sunLeft, sunTop, sunriseText: sr ? sr[1] : '--:--', sunsetText: ss ? ss[1] : '--:--',
      sunDetail: { sunrise: sr ? sr[1] : '--:--', sunset: ss ? ss[1] : '--:--', dayLen: dayLenText, noon: noonText, golden: goldenText, span: hasSunSpan },
      moon: moonInfo, hours, minutely
    };
  }
  function morrowMinutelyHTML(v) {
    const mm = v.minutely || { slots: [], hasData: false };
    if (!mm.hasData) {
      return `<div class="mw-mini-empty"><b>${esc(mm.title)}</b><span>Open-Meteo minutely_15 本次未返回分钟级数据，页面不会绘制任何估算柱状图；点击右上角刷新即可重试。</span></div>`;
    }
    const bars = mm.slots.map((m, i) => {
      const h = Math.round(clamp(m.prob / 100, 0.06, 1) * 38);
      return `<div class="mw-mini-col${m.wet ? ' is-wet' : ''}" title="${esc(m.time)} · 降水概率 ${m.prob}% · 降水量 ${m.precip >= 10 ? Math.round(m.precip) : m.precip.toFixed(1)} mm">
        <span class="mw-mini-pct">${m.prob >= 15 ? m.prob + '%' : ''}</span>
        <i style="height:${h}px"></i>
        <em>${i === 0 ? '现在' : esc(m.time)}</em>
      </div>`;
    }).join('');
    return `<div class="mw-mini-summary" data-tone="${mm.tone}"><b>${esc(mm.title)}</b><span>${esc(mm.text)}</span></div>
      <div class="mw-mini-bars" role="img" aria-label="${esc(mm.title)}，${esc(mm.text)}">${bars}</div>`;
  }
  function morrowSmoothPath(pts) {
    if (!pts || !pts.length) return '';
    if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }
  function morrowPctClamp(p) { return clamp(parseFloat(p) || 0, 4, 96).toFixed(1) + '%'; }
  function morrowHourlyHTML(v) {
    const hs = v.hours || [];
    if (!hs.length) return '';
    const colW = 88, padX = 24, topPad = 38, curveH = 64, svgH = topPad + curveH + 20, W = padX * 2 + hs.length * colW;
    const temps = hs.map((h) => h.temp);
    let lo = Math.min.apply(null, temps), hi = Math.max.apply(null, temps);
    const mid = (lo + hi) / 2, span = Math.max(6, hi - lo);
    lo = mid - span / 2; hi = mid + span / 2;
    const yAt = (t) => topPad + (1 - (t - lo) / (hi - lo)) * curveH;
    const pts = hs.map((h, i) => ({ x: padX + i * colW + colW / 2, y: yAt(h.temp) }));
    const line = morrowSmoothPath(pts);
    const bottomY = topPad + curveH + 14;
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${bottomY} L ${pts[0].x.toFixed(1)} ${bottomY} Z`;
    const refY = pts[0].y;
    const vals = pts.map((p, i) => i === 0 ? '' : `<text class="mw-h-val" x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle">${esc(hs[i].tempText)}</text>`).join('');
    const dots = pts.map((p, i) => i === 0 ? `<circle class="mw-h-dot-ring" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="19"/>` : `<circle class="mw-h-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.1"/>`).join('');
    const svg = `<svg class="mw-hour-svg" viewBox="0 0 ${W} ${svgH}" width="${W}" height="${svgH}" aria-hidden="true">
      <path class="mw-h-area" d="${area}"/>
      <line class="mw-h-ref" x1="${padX}" y1="${refY.toFixed(1)}" x2="${W - padX}" y2="${refY.toFixed(1)}"/>
      <line class="mw-h-vline" x1="${pts[0].x.toFixed(1)}" y1="${(pts[0].y + 19).toFixed(1)}" x2="${pts[0].x.toFixed(1)}" y2="${bottomY}"/>
      <path class="mw-h-line-glow" d="${line}"/>
      <path class="mw-h-line" d="${line}"/>
      ${dots}${vals}
    </svg><span class="mw-h-now" style="left:${pts[0].x.toFixed(1)}px;top:${pts[0].y.toFixed(1)}px">${esc(hs[0].tempText)}</span>`;
    const cols = hs.map((h, i) => {
      const vane = `<svg class="mw-vane" style="transform:rotate(${Math.round(h.windTurn)}deg)" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/><path d="M12 12 20.5 6.4 16.2 13.5Z" fill="currentColor" stroke="none"/><path d="M12 12 3.5 17.6 7.8 10.5Z" fill="currentColor" stroke="none" opacity=".45"/></svg>`;
      const aqiShort = h.aqi == null ? '--' : morrowAqiInfo(h.aqi).short;
      const uvColor = h.uv == null ? 'var(--mw-panel-muted,#8a92a0)' : h.uvTone === 'low' ? 'var(--mw-good)' : h.uvTone === 'mid' ? 'var(--mw-warn)' : 'var(--mw-bad)';
      const windTitle = `${morrowWindName(h.windDir)} ${h.windLevel == null ? '--' : h.windLevel + '级'}`;
      const windNow = h.windLevel == null ? '风况 --' : `${morrowWindName(h.windDir)} ${h.windLevel}级`;
      const aqiTitle = h.aqi == null ? '空气质量 暂无数据' : `空气质量 ${aqiShort} ${h.aqi}`;
      const uvTitle = h.uv == null ? '紫外线 暂无数据' : `紫外线 ${h.uvLevel} ${h.uvLabel}`;
      const uvNow = h.uv == null ? '紫外线--' : '紫外线' + h.uvLabel;
      return `<div class="mw-hour-col${i === 0 ? ' is-now' : ''}">
        <span class="mw-hour-pop">${h.pop != null && h.pop >= 20 ? icon('drop') + '<span>' + h.pop + '%</span>' : ''}</span>
        <span class="mw-hour-ic" data-cond="${h.cond.key}">${icon(h.icon)}</span>
        <span class="mw-hour-row is-wind" title="${esc(windTitle)}">${vane}<em>${i === 0 ? esc(windNow) : ''}</em></span>
        <span class="mw-hour-row is-aqi" style="color:${h.aqiColor}" title="${esc(aqiTitle)}">${icon('leaf')}<em>${i === 0 ? '空气' + esc(aqiShort) : ''}</em></span>
        <span class="mw-hour-row is-uv" style="color:${uvColor}" title="${esc(uvTitle)}">${icon('hat')}<em>${i === 0 ? esc(uvNow) : ''}</em></span>
        <small class="mw-hour-time">${esc(h.label)}</small>
      </div>`;
    }).join('');
    return `<div class="mw-hour-scroll" role="group" aria-label="未来 24 小时逐小时预报"><div class="mw-hour-inner" style="width:${W}px"><div class="mw-hour-curve" style="height:${svgH}px">${svg}</div><div class="mw-hour-cols" style="padding:0 ${padX}px;grid-template-columns:repeat(${hs.length},${colW}px)">${cols}</div></div></div>`;
  }
  function morrowWeekStripInner(v) {
    const ds = v.days || [];
    if (!ds.length) return '';
    const n = ds.length;
    const range = (arr, minSpan) => { const a = Math.min.apply(null, arr), b = Math.max.apply(null, arr), m = (a + b) / 2, sp = Math.max(minSpan, b - a); return [m - sp / 2, m + sp / 2]; };
    const hiR = range(ds.map((d) => d.maxNum), 6), loR = range(ds.map((d) => d.minNum), 6);
    const xAt = (i) => (i + 0.5) / n * 700;
    const hiPct = (t) => 14 + (1 - (t - hiR[0]) / (hiR[1] - hiR[0])) * 32;
    const loPct = (t) => 58 + (1 - (t - loR[0]) / (loR[1] - loR[0])) * 32;
    const hiPts = ds.map((d, i) => ({ x: xAt(i), y: hiPct(d.maxNum) * 1.18 }));
    const loPts = ds.map((d, i) => ({ x: xAt(i), y: loPct(d.minNum) * 1.18 }));
    const hiD = morrowSmoothPath(hiPts), loD = morrowSmoothPath(loPts);
    const svg = `<svg class="mw-week-svg" viewBox="0 0 700 118" preserveAspectRatio="none" aria-hidden="true"><line class="mw-w-grid" x1="0" y1="18" x2="700" y2="18"/><line class="mw-w-grid" x1="0" y1="59" x2="700" y2="59"/><line class="mw-w-grid" x1="0" y1="100" x2="700" y2="100"/><path class="mw-w-line is-hi" d="${hiD}"/><path class="mw-w-line is-lo" d="${loD}"/></svg>`;
    const dots = ds.map((d, i) => {
      const x = ((i + 0.5) / n * 100).toFixed(2) + '%';
      const hy = hiPct(d.maxNum).toFixed(2) + '%', ly = loPct(d.minNum).toFixed(2) + '%';
      const on = i === morrowDayIndex ? ' is-active' : '';
      return `<span class="mw-w-temp is-hi" style="left:${x};top:${hy}">${esc(d.maxText)}</span><span class="mw-w-dot is-hi${on}" style="left:${x};top:${hy}"></span><span class="mw-w-temp is-lo" style="left:${x};top:${ly}">${esc(d.minText)}</span><span class="mw-w-dot is-lo${on}" style="left:${x};top:${ly}"></span>`;
    }).join('');
    const buttons = ds.map((d) => {
      const on = d.i === morrowDayIndex;
      return `<button class="mw-day${on ? ' is-active' : ''}" type="button" data-mw-day="${d.i}" aria-pressed="${on ? 'true' : 'false'}" title="${esc(d.detail)}"><small class="mw-day-date">${esc(d.dateShort)}</small><span class="mw-day-name">${esc(d.label)}</span><span class="mw-day-ic" data-cond="${d.cond.key}">${icon(d.cond.icon)}</span><span class="mw-day-pop">${d.pop >= 20 ? icon('drop') + '<span>' + d.pop + '%</span>' : ''}</span></button>`;
    }).join('');
    return `<div class="mw-week-inner">${svg}<div class="mw-week-dots" aria-hidden="true">${dots}</div>${buttons}</div>`;
  }
  function morrowCompassHTML(v) {
    let ticks = '';
    for (let i = 0; i < 36; i++) {
      const major = i % 9 === 0;
      ticks += `<line class="mw-c-tick${major ? ' is-major' : ''}" x1="60" y1="${60 - 56}" x2="60" y2="${60 - (major ? 45 : 49)}" transform="rotate(${i * 10} 60 60)"/>`;
    }
    return `<div class="mw-compass" aria-label="风向罗盘 ${esc(v.windName)} ${v.windDegText}">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle class="mw-c-ring" cx="60" cy="60" r="56"/>
        <circle class="mw-c-ring" cx="60" cy="60" r="43" opacity=".12"/>
        ${ticks}
        <circle class="mw-c-disc" cx="60" cy="60" r="30"/>
        <g transform="rotate(${Number(v.windTurn).toFixed(1)} 60 60)"><line class="mw-c-needle" x1="60" y1="60" x2="60" y2="11"/><path class="mw-c-head" d="M60 5 L65.5 15 L54.5 15 Z"/><circle class="mw-c-src" cx="60" cy="108" r="3.2"/></g>
      </svg>
      <span class="mw-c-label n">北</span><span class="mw-c-label e">东</span><span class="mw-c-label s">南</span><span class="mw-c-label w">西</span>
      <span class="mw-compass-center">${v.windLevel == null ? '--' : v.windLevel + '级'}</span>
    </div>`;
  }
  function morrowPressGaugeHTML(v) {
    const t = clamp(Number(v.pressureInfo.t) || 0, 0, 1);
    const cx = 80, cy = 80;
    let ticks = '';
    for (let i = 0; i <= 20; i++) {
      const f = i / 20, ang = Math.PI * (1 + f), on = f <= t + 0.001;
      const r0 = on ? 51 : 53, r1 = on ? 63 : 59;
      const x1 = cx + r0 * Math.cos(ang), y1 = cy + r0 * Math.sin(ang), x2 = cx + r1 * Math.cos(ang), y2 = cy + r1 * Math.sin(ang);
      ticks += `<line class="mw-p-tick${on ? ' is-on' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    }
    const na = Math.PI * (1 + t), nx = cx + 44 * Math.cos(na), ny = cy + 44 * Math.sin(na);
    return `<div class="mw-press" aria-hidden="true"><svg viewBox="0 0 160 88">${ticks}<line class="mw-p-needle" x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}"/><circle class="mw-p-hub" cx="${cx}" cy="${cy}" r="4.2"/></svg></div>`;
  }
  function morrowVisDotsHTML() {
    const rows = [1, 3, 5, 7, 5, 3, 1];
    return `<div class="mw-vis" aria-hidden="true">${rows.map((n) => {
      const c = (n - 1) / 2; let s = '';
      for (let i = 0; i < n; i++) s += `<span class="mw-vis-dot${i === c ? ' is-on' : ''}"></span>`;
      return `<span class="mw-vis-row">${s}</span>`;
    }).join('')}</div>`;
  }
  function morrowHumidityGraphicHTML(v) {
    const frac = clamp((Number(v.humInfo.value) || 0) / 100, .12, 1);
    const yTop = 72 - 58 * frac;
    return `<svg class="mw-humid-svg" viewBox="0 0 80 78" aria-hidden="true"><defs><clipPath id="mwDropClip"><path d="M40 6C32 20 16 32 16 47a24 24 0 0 0 48 0C64 32 48 20 40 6Z"/></clipPath><linearGradient id="mwDropGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cd0ff"/><stop offset="1" stop-color="#3b7bf2"/></linearGradient></defs><path class="mw-drop-outline" d="M40 6C32 20 16 32 16 47a24 24 0 0 0 48 0C64 32 48 20 40 6Z"/><g clip-path="url(#mwDropClip)"><rect x="12" y="${yTop.toFixed(1)}" width="56" height="${(72 - yTop).toFixed(1)}" fill="url(#mwDropGrad)" opacity=".86"/><circle class="mw-drop-bub" cx="31" cy="${(yTop + 12).toFixed(1)}" r="3"/><circle class="mw-drop-bub" cx="48" cy="${(yTop + 22).toFixed(1)}" r="2"/></g><path class="mw-drop-shine" d="M28 38c-4 5-5 10-4 15"/></svg>`;
  }
  function morrowMetricsHTML(v) {
    return `
      <article class="mw-metric" data-metric="feels">
        <header><span>体感</span><span class="mw-m-ic">${icon('thermo')}</span></header>
        <div class="mw-m-graphic"><div class="mw-scale"><i style="left:${morrowPctClamp(v.feelsInfo.pct)}"></i></div></div>
        <footer><b>${esc(v.feelsInfo.text)}</b><em>${esc(v.feelsInfo.label)}</em></footer>
      </article>
      <article class="mw-metric" data-metric="wind">
        <header><span>${esc(v.windName)}</span><span class="mw-m-ic">${icon('wind')}</span></header>
        <div class="mw-m-graphic">${morrowCompassHTML(v)}</div>
      </article>
      <article class="mw-metric" data-metric="humidity">
        <header><span>湿度</span><span class="mw-m-ic">${icon('drop')}</span></header>
        <div class="mw-m-graphic">${morrowHumidityGraphicHTML(v)}</div>
        <footer><b>${esc(v.humInfo.text)}</b><em>${esc(v.humInfo.label)}</em></footer>
      </article>
      <article class="mw-metric" data-metric="uv">
        <header><span>紫外线</span><span class="mw-m-ic is-uv">UV</span></header>
        <div class="mw-m-graphic"><div class="mw-scale is-uv"><i style="left:${morrowPctClamp(v.uvInfo.pct)}"></i></div></div>
        <footer><b>${esc(v.uvInfo.level)}</b><em>${esc(v.uvInfo.label)}</em></footer>
      </article>
      <article class="mw-metric" data-metric="visibility">
        <header><span>能见度</span><span class="mw-m-ic">${icon('eye')}</span></header>
        <div class="mw-m-graphic">${morrowVisDotsHTML()}</div>
        <footer><b>${esc(v.visInfo.text)}</b><em>${esc(v.visInfo.label)}</em></footer>
      </article>
      <article class="mw-metric" data-metric="pressure">
        <header><span>气压</span><span class="mw-m-ic">${icon('gauge')}</span></header>
        <div class="mw-m-graphic">${morrowPressGaugeHTML(v)}</div>
        <footer><b>${esc(v.pressureInfo.text)}</b><em>${esc(v.pressureInfo.label)}</em></footer>
      </article>`;
  }
  function morrowAqiCardHTML(v) {
    const a = v.aqi;
    if (!a) return `<div class="mw-aqi-empty">${icon('leaf')}<b>空气质量数据暂缺</b><span>Open-Meteo 空气质量接口本次未返回数据，页面未使用任何估算值；稍后点击刷新重试。</span></div>`;
    const cx = 100, cy = 106, r = 82;
    const ang = Math.PI * (1 + clamp(a.t, 0, 1));
    const kx = cx + r * Math.cos(ang), ky = cy + r * Math.sin(ang);
    return `<div class="mw-aqi-grid">
      <div class="mw-aqi-gauge">
        <svg viewBox="0 0 200 132" aria-hidden="true">
          <defs><linearGradient id="mwAqiGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3ed37a"/><stop offset=".32" stop-color="#ffd23f"/><stop offset=".52" stop-color="#ff9a3c"/><stop offset=".72" stop-color="#ff5f4a"/><stop offset=".88" stop-color="#e24c8a"/><stop offset="1" stop-color="#a565f0"/></linearGradient></defs>
          <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="url(#mwAqiGrad)" stroke-width="11" stroke-linecap="round" opacity=".92"/>
          <circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="7.5" fill="#fff" stroke="${a.color}" stroke-width="3"/>
        </svg>
        <div class="mw-aqi-read"><b style="color:${a.color}">${esc(a.short)}</b><span><strong>${a.aqi}</strong><small>AQI</small></span></div>
        <div class="mw-aqi-ends"><span>优</span><span>严重</span></div>
      </div>
      <div class="mw-aqi-polls">
        ${a.pollutants.map((p) => `<div class="mw-poll"><div class="mw-poll-top"><span>${p.label}</span><b>${p.text}<small>${p.unit}</small></b></div><i class="mw-poll-bar"><em style="width:${p.pct};background:${p.color}"></em></i></div>`).join('')}
      </div>
    </div>
    <p class="mw-aqi-advice">${esc(a.advice)}</p>`;
  }
  function morrowSunCardHTML(v) {
    const d = v.sunDetail, m = v.moon;
    const quad = (x0, y0, cx, cy, x1, y1, t) => {
      const u = 1 - t;
      return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
    };
    const spp = quad(40, 124, 300, 2, 560, 124, clamp(v.sunT, 0, 1));
    const mpp = quad(118, 124, 300, 48, 482, 124, clamp(m.t, 0, 1));
    return `<div class="mw-sunmon-vis">
      <svg viewBox="0 0 600 140" preserveAspectRatio="none" aria-hidden="true">
        <path class="mw-sm-horizon" d="M16 124 H584"/>
        <path class="mw-sm-arc is-sun" d="M40 124 Q300 2 560 124"/>
        <path class="mw-sm-arc is-moon" d="M118 124 Q300 48 482 124"/>
        <circle class="mw-sm-sun${v.sunT >= 1 || v.sunT <= 0 && v.phase === 'night' ? ' is-below' : ''}" cx="${spp[0].toFixed(1)}" cy="${spp[1].toFixed(1)}" r="6.5"/>
        <circle class="mw-sm-moon${m.up ? '' : ' is-off'}" cx="${mpp[0].toFixed(1)}" cy="${mpp[1].toFixed(1)}" r="5"/>
      </svg>
    </div>
    <div class="mw-sm-times">
      <div><small>日出</small><b>${esc(d.sunrise)}</b></div>
      <div><small>日落</small><b>${esc(d.sunset)}</b></div>
      <div><small>月出</small><b>${esc(m.riseText)}</b></div>
      <div><small>月落</small><b>${m.setDayText ? `<em>${esc(m.setDayText)}</em>` : ''}${esc(m.setText)}</b></div>
    </div>`;
  }
  function morrowLifeHTML(v) {
    return v.life.map((it) => `<button class="mw-life-item is-${it.tone}" type="button" data-mw-life="${it.key}" title="${esc(it.desc)}"><span class="mw-life-ic">${icon(it.icon)}</span><span class="mw-life-txt"><small>${esc(it.name)}</small><b>${esc(it.value)}</b></span><span class="mw-life-arrow">${icon('chevron-right')}</span></button>`).join('');
  }
  function morrowDotsHTML() {
    const names = morrowSectionNames();
    return names.map((name, i) => `<button class="mw-dot${i === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-mw-dot="${i}" aria-label="${name}" title="${name}">${i === 0 ? icon('pin') : '<i></i>'}</button>`).join('');
  }
  /* —— DawnUI Forecast Band 预测区间（适配）：实线逐时 + 虚线逐日高低温区间，3 / 7 / 14 天可切换 —— */
  function morrowBandHTML(v) {
    const b = v && v.band;
    if (!b || !Array.isArray(b.days) || !b.days.length) return '';
    const N = (morrowBandDays === 3 || morrowBandDays === 14) ? morrowBandDays : 7;
    const days = b.days.slice(0, N).filter((d) => Number.isFinite(Number(d.min)) && Number.isFinite(Number(d.max)));
    if (!days.length) return '';
    const lead = (Array.isArray(b.lead) ? b.lead : []).slice(0, 6).filter((p) => Number.isFinite(Number(p.temp)));
    const W = 360, H = 178, x0 = 32, x1 = 348, y0 = 26, y1 = 130;
    const leadShare = N === 3 ? 0.36 : N === 7 ? 0.26 : 0.16;
    const xEndLead = x0 + (x1 - x0) * leadShare;
    const leadPts = lead.map((p, i) => ({ x: lead.length > 1 ? x0 + (xEndLead - x0) * (i / (lead.length - 1)) : x0, t: Number(p.temp), label: p.label }));
    const dayPts = days.map((d, i) => ({ x: days.length > 1 ? xEndLead + (x1 - xEndLead) * (i / (days.length - 1)) : xEndLead, min: Number(d.min), max: Number(d.max), mid: (Number(d.min) + Number(d.max)) / 2, d, i }));
    const nums = [];
    leadPts.forEach((p) => nums.push(p.t));
    dayPts.forEach((p) => { nums.push(p.min, p.max); });
    let trueMin = Math.min.apply(null, nums), trueMax = Math.max.apply(null, nums);
    if (!Number.isFinite(trueMin) || !Number.isFinite(trueMax)) return '';
    if (trueMax - trueMin < 2) { trueMax += 1; trueMin -= 1; }
    const pad = Math.max(0.8, (trueMax - trueMin) * 0.14);
    const lo = trueMin - pad, hi = trueMax + pad;
    const yAt = (t) => y1 - ((t - lo) / (hi - lo)) * (y1 - y0);
    const lastLead = leadPts.length ? { x: leadPts[leadPts.length - 1].x, y: yAt(leadPts[leadPts.length - 1].t) } : { x: xEndLead, y: yAt((dayPts[0].min + dayPts[0].max) / 2) };
    const leadLine = leadPts.length > 1 ? morrowSmoothPath(leadPts.map((p) => ({ x: p.x, y: yAt(p.t) }))) : '';
    const leadDots = leadPts.map((p, i) => `<circle class="mw-band-dot${i === 0 ? ' is-now' : ''}" cx="${p.x.toFixed(1)}" cy="${yAt(p.t).toFixed(1)}" r="${i === 0 ? 3.4 : 2.1}"/>`).join('');
    const upPts = dayPts.map((p) => ({ x: p.x, y: yAt(p.max) }));
    const loPts = dayPts.map((p) => ({ x: p.x, y: yAt(p.min) }));
    const topD = morrowSmoothPath([{ x: lastLead.x, y: lastLead.y }].concat(upPts));
    const lowRevD = morrowSmoothPath(loPts.slice().reverse());
    const lastLo = loPts[loPts.length - 1];
    const areaD = `${topD} L ${lastLo.x.toFixed(1)} ${lastLo.y.toFixed(1)} ${lowRevD.replace(/^M/, 'L')} Z`;
    const midD = morrowSmoothPath([{ x: lastLead.x, y: lastLead.y }].concat(dayPts.map((p) => ({ x: p.x, y: yAt(p.mid) }))));
    const dayDots = dayPts.map((p) => `<circle class="mw-band-daydot" cx="${p.x.toFixed(1)}" cy="${yAt(p.mid).toFixed(1)}" r="${N <= 7 ? 2.4 : 1.3}"><title>${esc(p.d.label || '')} ${esc(morrowDateShort(p.d.date, p.i))} · ${esc(morrowTempText(p.d.max))} / ${esc(morrowTempText(p.d.min))}</title></circle>`).join('');
    const r2 = (x) => x.toFixed(1);
    const ticks = [trueMax, (trueMax + trueMin) / 2, trueMin];
    const grid = ticks.map((t) => `<line class="mw-band-grid" x1="${x0}" x2="${x1}" y1="${r2(yAt(t))}" y2="${r2(yAt(t))}"/><text class="mw-band-tick" x="${x0 - 6}" y="${r2(yAt(t) + 3)}" text-anchor="end">${esc(morrowTempText(Math.round(t)))}</text>`).join('');
    const labelIdx = N === 3 ? [0, 1, 2] : N === 7 ? [0, 2, 4, 6] : [0, 3, 6, 9, 13];
    const xLabels = dayPts.map((p, i) => {
      if (!labelIdx.includes(i)) return '';
      const txt = i === 0 ? '今天' : (N === 14 ? morrowDateShort(p.d.date, p.i) : (p.d.label || morrowDateShort(p.d.date, p.i)));
      const anchor = i === 0 || (i === 1 && N === 3) ? 'start' : (i === dayPts.length - 1 ? 'end' : 'middle');
      const lx = i === 0 ? Math.max(x0 + 2, p.x - 8) : p.x;
      return `<text class="mw-band-daytx" x="${r2(lx)}" y="${H - 12}" text-anchor="${anchor}">${esc(txt)}</text>`;
    }).join('');
    const swing = Math.max(1, Math.round(trueMax - trueMin));
    const curNow = leadPts.length ? leadPts[0].t : NaN;
    const tab = (d) => `<button class="mw-band-tab${d === N ? ' is-active' : ''}" type="button" role="tab" aria-selected="${d === N}" data-mw-band-days="${d}">${d} 天</button>`;
    return `<div class="mw-band" data-mw-band>
      <div class="mw-band-head">
        <div class="mw-band-title"><small>FORECAST BAND · 气温区间</small><h3>未来 ${N} 天气温区间</h3></div>
        <div class="mw-band-kpi"><b>${swing}<em>°</em></b><small>${N} 天区间跨度</small></div>
      </div>
      <div class="mw-band-bar">
        <div class="mw-band-tabs" role="tablist" aria-label="选择预报天数">${[3, 7, 14].map(tab).join('')}</div>
        <span class="mw-band-legend"><i class="is-solid"></i>逐时实线<i class="is-dash"></i>逐日区间${Number.isFinite(curNow) ? ' · 当前 ' + esc(morrowTempText(curNow)) : ''}</span>
      </div>
      <div class="mw-band-plot">
        <svg class="mw-band-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="未来 ${N} 天气温区间图：最高 ${esc(morrowTempText(trueMax))}，最低 ${esc(morrowTempText(trueMin))}，跨度 ${swing} 度">
          ${grid}
          <line class="mw-band-now" x1="${r2(xEndLead)}" x2="${r2(xEndLead)}" y1="${y0 - 8}" y2="${y1}"/>
          <text class="mw-band-nowtx" x="${r2(xEndLead)}" y="${y0 - 12}" text-anchor="middle">现在</text>
          <path class="mw-band-area" d="${areaD}"/>
          <path class="mw-band-edge" d="${topD}"/>
          <path class="mw-band-edge" d="${lowRevD}"/>
          <path class="mw-band-mid" d="${midD}"/>
          ${leadLine ? `<path class="mw-band-lead" d="${leadLine}"/>` : ''}
          ${leadDots}${dayDots}
          ${xLabels}
        </svg>
      </div>
    </div>`;
  }
  function morrowModalHTML(type) {
    const v = morrowLastView;
    if (!v) return '';
    const closeBtn = `<button class="mw-modal-close" type="button" data-mw-act="modal-close" aria-label="关闭">${icon('close')}</button>`;
    const head = (kicker, title) => `<div class="mw-modal-head"><div><small>${kicker}</small><h3>${title}</h3></div>${closeBtn}</div>`;
    if (type === 'aqi') {
      const a = v.aqi;
      if (!a) return `${head('AIR QUALITY', '空气质量详情')}<div class="mw-modal-body"><div class="mw-aqi-empty">${icon('leaf')}<b>空气质量数据暂缺</b><span>Open-Meteo 空气质量接口本次未返回数据，页面没有展示任何估算或示例数值；请稍后点击刷新重试。</span></div></div>`;
      const aTime = a.time ? String(a.time).slice(11, 16) : '';
      return `${head('AIR QUALITY', '空气质量详情')}<div class="mw-modal-body">
        <div class="mw-aqi-hero"><div class="mw-aqi-big" style="border-color:${a.color}66"><b style="color:${a.color}">${a.aqi}</b><small>AQI · ${esc(a.short)}</small></div><div><h4>空气质量${esc(a.level)}</h4><p>${esc(a.advice)}</p></div></div>
        <div class="mw-legend"><i style="left:${(clamp(a.t, 0, 1) * 100).toFixed(1)}%"></i></div>
        <div class="mw-legend-ticks"><span>0 优</span><span>50 良</span><span>100 轻度</span><span>150 中度</span><span>200 重度</span><span>300+ 严重</span></div>
        <div class="mw-poll-list">${a.pollutants.map((p) => `<div class="mw-poll-item"><span>${p.label}<small>${p.unit}</small></span><i class="mw-poll-bar"><em style="width:${p.pct};background:${p.color}"></em></i><b>${p.text}<small>${p.unit}</small></b></div>`).join('')}</div>
        <p class="mw-modal-note">空气质量采用美国 AQI 标准；AQI 与污染物浓度全部来自 Open-Meteo / CAMS 实时数据${aTime ? '（观测时间 ' + esc(aTime) + '）' : ''}，无本地估算。敏感人群请结合实际体感做好防护。</p>
      </div>`;
    }
    if (type === 'sun') {
      const d = v.sunDetail, m = v.moon;
      return `${head('SUN & MOON', '日出日落与月相')}<div class="mw-modal-body">
        <div class="mw-info-grid">
          <div class="mw-info-cell"><small>日出</small><b>${esc(d.sunrise)}</b></div>
          <div class="mw-info-cell"><small>日落</small><b>${esc(d.sunset)}</b></div>
          <div class="mw-info-cell"><small>昼长</small><b>${esc(d.dayLen)}</b></div>
          <div class="mw-info-cell"><small>太阳正午</small><b>${d.noon}</b></div>
          <div class="mw-info-cell"><small>黄金时刻（日落前 1 小时）</small><b>${esc(d.golden)}</b></div>
          <div class="mw-info-cell is-wide"><small>当前光照状态</small><b>${esc(v.sunNote)}</b></div>
          <div class="mw-info-cell"><small>月出</small><b>${esc(m.riseText)}</b></div>
          <div class="mw-info-cell"><small>月落</small><b>${m.setDayText ? `<em>${esc(m.setDayText)}</em>` : ''}${esc(m.setText)}</b></div>
          <div class="mw-info-cell"><small>月相</small><b>${esc(m.phase)}</b></div>
          <div class="mw-info-cell"><small>月亮照亮</small><b>${esc(m.illumText)}</b></div>
          <div class="mw-info-cell"><small>月龄（由月相换算）</small><b>${m.age == null ? '--' : m.age.toFixed(1) + ' 天 / 29.5 天'}</b></div>
          <div class="mw-info-cell"><small>当前月亮状态</small><b>${esc(m.statusText || '—')}</b></div>
          <div class="mw-info-cell is-wide"><small>下一次月升 / 月落</small><b>${esc(m.nextEventText || '—')}</b></div>
        </div>
        <p class="mw-modal-note">日出、日落、月出、月落与月相均来自 Open-Meteo 天文数据；月亮照亮比例与月龄由真实月相数值换算。</p>
      </div>`;
    }
    if (type === 'more') {
      return `${head('15-DAY OUTLOOK', '未来 15 天趋势')}<div class="mw-modal-body">
        ${morrowBandHTML(v)}
        <div class="mw-more-cap"><span>逐日明细</span><em>最高温 / 最低温</em></div>
        <div class="mw-more-list">${v.moreDays.map((d) => `<div class="mw-more-row"><span class="mw-day-meta"><b>${esc(d.label)}</b><small>${esc(d.dateShort)}</small></span><span class="mw-more-ic" data-cond="${d.cond.key}">${icon(d.cond.icon)}</span><span class="mw-more-cond">${esc(d.cond.name)}${d.pop != null && d.pop >= 20 ? ' · 降水 ' + d.pop + '%' : ''}</span><span class="mw-more-temp">${esc(d.maxText)} / ${esc(d.minText)}</span></div>`).join('')}</div>
        <p class="mw-modal-note">15 天逐日预报全部来自 Open-Meteo 数值预报接口（含第 8–15 天），没有本地推演或补造；天气预报存在不确定性，请以临近预报为准。</p>
      </div>`;
    }
    if (type === 'life') {
      const it = v.life.find((x) => x.key === morrowLastLifeKey) || v.life[0];
      if (!it) return '';
      return `${head('LIFE INDEX', '生活指数 · ' + esc(it.name))}<div class="mw-modal-body">
        <div class="mw-life-hero"><span class="mw-life-hero-ic is-${it.tone}">${icon(it.icon)}</span><div><small>${esc(it.name)}</small><b class="val">${esc(it.value)}</b></div></div>
        <div class="mw-life-desc">${esc(it.desc)}</div>
        <div class="mw-info-grid">
          <div class="mw-info-cell"><small>体感温度</small><b>${esc(v.feelsInfo.text)} · ${esc(v.feelsInfo.label)}</b></div>
          <div class="mw-info-cell"><small>湿度</small><b>${esc(v.humInfo.text)} · ${esc(v.humInfo.label)}</b></div>
          <div class="mw-info-cell"><small>风力风向</small><b>${esc(v.windName)} ${v.windLevel == null ? '--' : v.windLevel + '级'}</b></div>
          <div class="mw-info-cell"><small>紫外线</small><b>${esc(v.uvInfo.level)} · ${esc(v.uvInfo.label)}</b></div>
          <div class="mw-info-cell"><small>降水概率</small><b>${v.pop == null ? '--' : v.pop + '%'}</b></div>
          <div class="mw-info-cell"><small>空气质量</small><b>${v.aqi ? esc(v.aqi.short) + ' · AQI ' + v.aqi.aqi : '暂无数据'}</b></div>
        </div>
        <p class="mw-modal-note">生活指数与今日建议由真实天气数据按常见生活气象规则生成（定性建议，非观测数值），仅供日常安排参考。</p>
      </div>`;
    }
    if (type === 'share') {
      const nativeBtn = (typeof navigator !== 'undefined' && typeof navigator.share === 'function') ? `<button class="mw-btn" type="button" data-mw-act="share-native">${icon('send')}系统分享</button>` : '';
      const linkBtn = /^https?:/.test(location.protocol) ? `<button class="mw-btn" type="button" data-mw-act="copy-link">${icon('share')}复制本页链接</button>` : '';
      return `${head('SHARE', '分享天气')}<div class="mw-modal-body">
        <div class="mw-share-preview"><span class="mw-share-ic">${icon(v.cond.icon)}</span><div><b>${esc(v.city.label)} · ${esc(v.cond.name)} ${esc(morrowTempText(v.tempNum))}</b><small>${esc(v.range)} · 体感 ${esc(v.feels)}</small></div></div>
        <textarea class="mw-share-text" data-mw-share-text rows="4" readonly>${esc(v.shareText)}</textarea>
        <div class="mw-btn-row"><button class="mw-btn is-primary" type="button" data-mw-act="copy-share">${icon('copy')}复制天气文案</button>${nativeBtn}${linkBtn}</div>
        <p class="mw-modal-note">只分享当前城市与天气摘要，不包含位置等隐私信息。</p>
      </div>`;
    }
    if (type === 'menu') {
      return `${head('QUICK MENU', '快捷菜单')}<div class="mw-modal-body"><div class="mw-menu-list">
        <button class="mw-menu-item" type="button" data-mw-act="menu-city">${icon('pin')}切换城市<small>${esc(v.city.label)}</small></button>
        <button class="mw-menu-item" type="button" data-mw-act="menu-live">${icon('grid')}全国实时天气<small>查看各地实况</small></button>
        <button class="mw-menu-item" type="button" data-mw-act="menu-refresh">${icon('refresh')}刷新当前天气<small>${esc(v.updatedText)}</small></button>
        <button class="mw-menu-item" type="button" data-mw-act="open-share">${icon('share')}分享天气<small>复制文案</small></button>
        <button class="mw-menu-item" type="button" data-mw-act="open-aqi">${icon('leaf')}空气质量详情<small>${v.aqi ? esc(v.aqi.short) + ' ' + v.aqi.aqi : '暂无数据'}</small></button>
        <button class="mw-menu-item" type="button" data-mw-act="open-sun">${icon('sun')}日出日落与月相<small>${esc(v.sunriseText)} – ${esc(v.sunsetText)}</small></button>
        <button class="mw-menu-item" type="button" data-mw-act="open-more">${icon('calendar')}15 天天气趋势<small>逐日预报 + 气温区间图</small></button>
      </div></div>`;
    }
    return '';
  }
  function cacheMorrowNodes(root) {
    return {
      root, date: $('[data-mw-date]', root), cityLabel: $('[data-mw-city-label]', root), cityToggle: $('[data-mw-act="city-toggle"]', root),
      range: $('[data-mw-range]', root), temp: $('[data-mw-temp]', root), condIcon: $('[data-mw-cond-icon]', root), descText: $('[data-mw-desc-text]', root),
      feels: $('[data-mw-feels]', root), humidity: $('[data-mw-humidity]', root), wind: $('[data-mw-wind]', root),
      hourTimes: [], hourTemps: [], hourIcs: [], hourPops: [],
      pressure: $('[data-mw-pressure]', root), aqi: $('[data-mw-aqi]', root), aqiText: $('[data-mw-aqi-text]', root),
      dailyStrip: $('[data-mw-daily-strip]', root), dayDetail: $('[data-mw-day-detail]', root),
      adviceTitle: $('[data-mw-advice-title]', root), adviceText: $('[data-mw-advice-text]', root), umbrella: $('[data-mw-umbrella]', root),
      popScore: $('[data-mw-pop-score]', root), popBar: $('[data-mw-pop-bar]', root), uvScore: $('[data-mw-uv-score]', root), uvBar: $('[data-mw-uv-bar]', root),
      loading: $('[data-mw-loading]', root), loadingTitle: $('[data-mw-loading-title]', root), loadingSub: $('[data-mw-loading-sub]', root), loadingRetry: $('[data-mw-loading-retry]', root),
      source: $('[data-mw-source]', root), updated: $('[data-mw-updated]', root), extra: $('[data-mw-extra]', root), refresh: $('.mw-refresh', root),
      sunNote: $('[data-mw-sun-note]', root), sunDot: $('[data-mw-sun-dot]', root), sunrise: $('[data-mw-sunrise]', root), sunset: $('[data-mw-sunset]', root),
      pm25: $('[data-mw-pm25]', root), pm25Label: $('[data-mw-pm25-label]', root), uvBadge: $('[data-mw-uv]', root), uvBadgeLabel: $('[data-mw-uv-label]', root),
      feelsHero: $('[data-mw-feels-hero]', root), tip: $('[data-mw-tip]', root),
      hourlyBody: $('[data-mw-hourly-body]', root), minutelyBody: $('[data-mw-minutely-body]', root), metricsBody: $('[data-mw-metrics-body]', root), aqiBody: $('[data-mw-aqi-body]', root),
      sunMonBody: $('[data-mw-sunmon-body]', root), lifeBody: $('[data-mw-life-body]', root),
      modal: $('[data-mw-modal]', root), modalPanel: $('[data-mw-modal-panel]', root),
      scroll: $('.mw-scroll', root), dots: $$('[data-mw-dot]', root),
      picker: $('[data-mw-picker]', root), pickerTabs: $$('[data-mw-pk-tab]', root),
      cityPane: $('[data-mw-pane="city"]', root), livePane: $('[data-mw-pane="live"]', root),
      pkSearch: $('[data-mw-pk-search]', root), pkClear: $('[data-mw-act="search-clear"]', root), pkQuick: $('[data-mw-pk-quick]', root),
      pkCols: $('[data-mw-pk-cols]', root), pkProvs: $('[data-mw-pk-provs]', root), pkList: $('[data-mw-pk-list]', root), pkResults: $('[data-mw-pk-results]', root),
      liveStatus: $('[data-mw-live-status]', root), liveFilter: $('[data-mw-live-filter]', root), liveBar: $('[data-mw-live-bar]', root),
      liveBarFill: $('[data-mw-live-bar-fill]', root), liveBoard: $('[data-mw-live-board]', root), liveRefresh: $('[data-mw-act="live-refresh"]', root)
    };
  }
  function syncMorrowUI() {
    try { syncWidgetWeather(); } catch (err) {}
    try { syncGeoStatusUI(); } catch (err) {}
    try {
      const wt = document.querySelector('.qs-toggle[data-qs="weather"]');
      if (wt) { wt.classList.toggle('is-busy', !!morrowLoading); wt.setAttribute('aria-busy', morrowLoading ? 'true' : 'false'); }
    } catch (err) {}
    const root = morrowRoot, n = morrowNodes;
    if (!root || !root.isConnected || !n) return;
    ensureMorrowData();
    if (!morrowData) {
      morrowLastView = null;
      const city = morrowEntry(morrowState.city) || MORROW_ENTRIES[0] || {};
      if (n.loading) {
        n.loading.hidden = false;
        n.loading.classList.toggle('is-error', !morrowLoading);
      }
      if (n.loadingTitle) n.loadingTitle.textContent = morrowLoading ? `正在获取${city.name || '实时'}天气…` : '暂时无法获取实时天气';
      if (n.loadingSub) n.loadingSub.textContent = morrowLoading ? (morrowFetchStage || '正在连接 Open-Meteo 实时观测与预报数据（请求已按需精简，主天气与空气质量独立加载，先到先显示）') : '当前网络连接不到 Open-Meteo，页面不会显示任何模拟或示例数据。请检查网络后点击重新获取。';
      if (n.loadingRetry) n.loadingRetry.hidden = !!morrowLoading;
      root.dataset.source = 'none';
      root.dataset.loading = morrowLoading ? 'true' : 'false';
      if (n.source) n.source.textContent = morrowLoading ? '正在获取实时天气…' : '实时天气暂不可用 · 点击刷新重试';
      if (n.updated) n.updated.textContent = '暂无数据';
      if (n.refresh) {
        n.refresh.classList.toggle('is-loading', !!morrowLoading);
        n.refresh.disabled = !!morrowLoading;
      }
      return;
    }
    if (n.loading) n.loading.hidden = true;
    const v = morrowComputeView(morrowData, morrowSource, morrowLoading);
    morrowLastView = v;
    if (morrowDayIndex < 0 || morrowDayIndex >= v.days.length) morrowDayIndex = 0;
    const sceneKey = v.cond.key + '|' + v.phase + '|' + v.city.key;
    const prevSceneKey = root.dataset.sceneKey || '';
    root.dataset.phase = v.phase;
    root.dataset.cond = v.cond.key;
    root.dataset.wind = v.windLevel >= 5 ? 'gale' : v.windLevel >= 4 ? 'breeze' : 'calm';
    root.dataset.windLv = v.windLevel == null ? '' : String(v.windLevel);
    root.dataset.sceneKey = sceneKey;
    root.dataset.source = morrowSource;
    root.dataset.loading = morrowLoading ? 'true' : 'false';
    updateMorrowFxScene(root, v);
    if (prevSceneKey && prevSceneKey !== sceneKey) pulseMorrowSwap(root);
    if (n.date) n.date.textContent = v.dateLabel;
    if (n.cityLabel) n.cityLabel.textContent = v.city.label;
    if (n.range) n.range.textContent = v.range;
    if (n.temp) n.temp.textContent = v.tempNum;
    if (n.condIcon && n.condIcon.dataset.icon !== v.cond.icon) { n.condIcon.dataset.icon = v.cond.icon; n.condIcon.innerHTML = icon(v.cond.icon); }
    if (n.descText) n.descText.textContent = v.descText;
    if (n.feels) n.feels.textContent = v.feels;
    if (n.humidity) n.humidity.textContent = v.humidity;
    if (n.wind) n.wind.textContent = v.wind;
    if (n.pressure) n.pressure.textContent = v.pressureText;
    if (n.aqi && n.aqiText) {
      if (v.aqi) {
        n.aqi.hidden = false;
        n.aqiText.textContent = v.aqiText;
        n.aqi.title = v.aqiTitle;
      } else {
        n.aqi.hidden = true;
        n.aqiText.textContent = '';
        n.aqi.removeAttribute('title');
      }
    }
    v.slots.forEach((slot, i) => {
      if (n.hourTimes[i]) n.hourTimes[i].textContent = slot.label;
      if (n.hourTemps[i]) n.hourTemps[i].textContent = morrowTempText(slot.temp);
      if (n.hourIcs[i] && n.hourIcs[i].dataset.icon !== slot.icon) { n.hourIcs[i].dataset.icon = slot.icon; n.hourIcs[i].innerHTML = icon(slot.icon); }
      if (n.hourPops[i]) n.hourPops[i].textContent = slot.pop != null && slot.pop >= 20 ? slot.pop + '%' : '';
    });
    if (n.pm25) n.pm25.textContent = v.aqi && v.aqi.pm25 != null ? String(Math.round(Number(v.aqi.pm25))) : '--';
    if (n.pm25Label) n.pm25Label.textContent = v.aqi ? v.aqi.short : '暂无';
    if (n.uvBadge) n.uvBadge.textContent = v.uvInfo.level;
    if (n.uvBadgeLabel) n.uvBadgeLabel.textContent = v.uvInfo.label;
    if (n.feelsHero) n.feelsHero.textContent = v.feels;
    if (n.tip) n.tip.textContent = v.tip;
    if (n.hourlyBody) n.hourlyBody.innerHTML = morrowHourlyHTML(v);
    if (n.minutelyBody) n.minutelyBody.innerHTML = morrowMinutelyHTML(v);
    try { handleMorrowPrecipAlert(morrowData); } catch (err) {}
    try { syncAmbientScene(); } catch (err) {}
    if (n.metricsBody) n.metricsBody.innerHTML = morrowMetricsHTML(v);
    if (n.aqiBody) n.aqiBody.innerHTML = morrowAqiCardHTML(v);
    if (n.sunMonBody) n.sunMonBody.innerHTML = morrowSunCardHTML(v);
    if (n.lifeBody) n.lifeBody.innerHTML = morrowLifeHTML(v);
    if (n.dailyStrip) n.dailyStrip.innerHTML = morrowWeekStripInner(v);
    if (morrowScrollHints) morrowScrollHints();
    if (n.dayDetail) {
      const selDay = v.days[morrowDayIndex] || v.days[0];
      if (selDay) { n.dayDetail.textContent = selDay.detail; n.dayDetail.title = selDay.detail; }
    }
    if (morrowModalType && n.modal && n.modal.classList.contains('is-open') && n.modalPanel) {
      n.modalPanel.innerHTML = morrowModalHTML(morrowModalType);
    }
    scheduleMorrowScrollSpy();
    if (n.adviceTitle) n.adviceTitle.textContent = v.advice.title;
    if (n.adviceText) n.adviceText.textContent = v.advice.text;
    if (n.umbrella) n.umbrella.textContent = v.advice.umbrella;
    if (n.popScore) n.popScore.textContent = v.pop == null ? '--' : v.pop + '%';
    if (n.popBar) n.popBar.style.width = (v.pop == null ? 0 : v.pop) + '%';
    if (n.uvScore) n.uvScore.textContent = v.uvInfo.value == null ? '--' : v.uvInfo.level;
    if (n.uvBar) n.uvBar.style.width = v.uvInfo.pct;
    if (n.source) n.source.textContent = v.sourceText;
    if (n.updated) n.updated.textContent = v.updatedText;
    if (n.extra) n.extra.textContent = v.extra;
    if (n.sunNote) n.sunNote.textContent = v.sunNote;
    if (n.sunDot) { n.sunDot.style.left = v.sunLeft; n.sunDot.style.top = v.sunTop; }
    if (n.sunrise) n.sunrise.textContent = v.sunriseText;
    if (n.sunset) n.sunset.textContent = v.sunsetText;
    if (n.refresh) {
      n.refresh.classList.toggle('is-loading', morrowLoading);
      n.refresh.disabled = !!morrowLoading;
      n.refresh.setAttribute('aria-busy', morrowLoading ? 'true' : 'false');
    }
    const win = root.closest('.window');
    if (win) {
      const sub = $('.win-sub', win);
      if (sub) {
        const subText = `${v.city.label} · ${v.cond.name} ${morrowTempText(morrowData.current.temp)}`;
        if (sub.textContent !== subText) sub.textContent = subText;
      }
    }
  }
  /* —— 动态天气场景：Canvas 雨雪粒子 + 切换过渡 —— */
  function morrowMotionAllowed() {
    if (document.documentElement.dataset.motion === 'off') return false;
    return !(MORROW_REDUCE_MQ && MORROW_REDUCE_MQ.matches);
  }
  function pulseMorrowSwap(root) {
    if (!root || !root.isConnected) return;
    if (!morrowMotionAllowed()) return;
    root.classList.remove('is-swap');
    void root.offsetWidth;
    root.classList.add('is-swap');
    if (morrowSwapTimer) clearTimeout(morrowSwapTimer);
    morrowSwapTimer = setTimeout(() => {
      morrowSwapTimer = 0;
      if (root && root.isConnected) root.classList.remove('is-swap');
    }, 1150);
  }
  /* —— 弹层与分区导航 —— */
  function openMorrowModal(type) {
    const root = morrowRoot, n = morrowNodes;
    if (!type || !morrowLastView || !root || !n || !n.modal || !n.modalPanel) return;
    if (morrowPickerOpen) closeMorrowPicker(false);
    morrowModalType = type;
    n.modalPanel.innerHTML = morrowModalHTML(type);
    n.modal.classList.add('is-open');
    n.modal.setAttribute('aria-hidden', 'false');
    try { n.modalPanel.scrollTop = 0; } catch (err) {}
  }
  function closeMorrowModal() {
    const n = morrowNodes;
    if (!n || !n.modal) return;
    morrowModalType = '';
    morrowLastLifeKey = '';
    n.modal.classList.remove('is-open');
    n.modal.setAttribute('aria-hidden', 'true');
  }
  function setMorrowActiveDot(i) {
    const n = morrowNodes;
    if (!n || !n.dots) return;
    n.dots.forEach((d, j) => {
      const on = j === i;
      d.classList.toggle('is-active', on);
      d.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function updateMorrowScrollSpy() {
    const n = morrowNodes;
    if (!n || !n.root || !n.root.isConnected || !n.scroll) return;
    const sc = n.scroll, max = sc.scrollHeight - sc.clientHeight;
    if (max <= 4) { setMorrowActiveDot(0); return; }
    const probe = sc.scrollTop + Math.min(sc.clientHeight * 0.36, 190);
    let active = 0;
    n.dots.forEach((d, i) => {
      const sec = $('[data-mw-sec="' + i + '"]', sc);
      if (sec && sec.offsetTop <= probe) active = i;
    });
    if (sc.scrollTop >= max - 6) active = n.dots.length - 1;
    setMorrowActiveDot(active);
  }
  function scheduleMorrowScrollSpy() {
    if (morrowScrollSpyRaf) return;
    morrowScrollSpyRaf = requestAnimationFrame(() => { morrowScrollSpyRaf = 0; updateMorrowScrollSpy(); });
  }
  function morrowScrollToSection(i) {
    const n = morrowNodes;
    if (!n || !n.scroll) return;
    const safe = clamp(Math.round(Number(i) || 0), 0, morrowSectionNames().length - 1);
    const target = $('[data-mw-sec="' + safe + '"]', n.scroll);
    if (!target) return;
    const top = Math.max(0, target.offsetTop - 4);
    const allow = morrowMotionAllowed();
    try { n.scroll.scrollTo({ top, behavior: allow ? 'smooth' : 'auto' }); } catch (err) { n.scroll.scrollTop = top; }
    setMorrowActiveDot(safe);
  }
  function morrowScrollToTop() {
    const n = morrowNodes;
    if (!n || !n.scroll) return;
    const allow = morrowMotionAllowed();
    try { n.scroll.scrollTo({ top: 0, behavior: allow ? 'smooth' : 'auto' }); } catch (err) { n.scroll.scrollTop = 0; }
    setMorrowActiveDot(0);
  }
  function morrowCopyText(text) {
    const done = () => { try { showToast('已复制到剪贴板', 1800, 'check'); } catch (err) {} };
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta); ta.focus(); ta.select();
        const ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else { try { showToast('复制失败，请手动选中文本复制', 2400, 'info'); } catch (err) {} }
      } catch (err) { try { showToast('复制失败，请手动选中文本复制', 2400, 'info'); } catch (e2) {} }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }
  function morrowFxTargets(cond) {
    const map = {
      clear: { rain: 0, snow: 0, dust: 1 },
      partly: { rain: 0, snow: 0, dust: .55 },
      cloudy: { rain: 0, snow: 0, dust: 0 },
      fog: { rain: 0, snow: 0, dust: 0 },
      rain: { rain: 1, snow: 0, dust: 0 },
      snow: { rain: 0, snow: 1, dust: 0 },
      storm: { rain: 1.65, snow: 0, dust: 0 }
    };
    return map[cond] || map.partly;
  }
  function updateMorrowFxScene(root, v) {
    const fx = morrowFx;
    if (!fx || fx.root !== root || !v) return;
    fx.cond = v.cond.key;
    fx.phase = v.phase;
    fx.wind = v.windLevel || 0;
    const tg = morrowFxTargets(v.cond.key);
    fx.tgRain = tg.rain;
    fx.tgSnow = tg.snow;
    fx.tgDust = v.phase === 'night' ? 0 : tg.dust;
    fx.staticDone = false;
  }
  const MORROW_DROP_LAYERS = [
    { len: [7, 12], speed: [600, 740], lw: .75, alpha: .3, windK: .58 },
    { len: [12, 19], speed: [780, 960], lw: 1.1, alpha: .46, windK: .78 },
    { len: [20, 31], speed: [980, 1240], lw: 1.65, alpha: .62, windK: 1 }
  ];
  const MORROW_FLAKE_LAYERS = [
    { r: [1, 1.9], speed: [24, 42], alpha: .55, sway: [8, 16] },
    { r: [1.9, 3], speed: [40, 62], alpha: .78, sway: [12, 24] },
    { r: [3, 4.6], speed: [58, 86], alpha: .95, sway: [16, 32] }
  ];
  function startMorrowFx(root) {
    stopMorrowFx();
    const sky = $('.mw-sky', root);
    const canvas = sky ? $('.mw-fx', sky) : null;
    if (!sky || !canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const fx = {
      root, sky, canvas, ctx, winEl: root.closest('.window'), raf: 0, ro: null, onWinResize: null,
      w: 0, h: 0, dpr: 1, needResize: true, pooled: false,
      cond: root.dataset.cond || 'partly', phase: root.dataset.phase || 'day', wind: +root.dataset.windLv || 0,
      rain: 0, snow: 0, dust: 0, tgRain: 0, tgSnow: 0, tgDust: 0,
      drops: [], flakes: [], motes: [], splashes: [], last: 0, staticDone: false, t: Math.random() * 40
    };
    morrowFx = fx;
    const tg = morrowFxTargets(fx.cond);
    fx.tgRain = tg.rain; fx.tgSnow = tg.snow; fx.tgDust = fx.phase === 'night' ? 0 : tg.dust;
    const newDrop = (layer) => {
      const L = MORROW_DROP_LAYERS[layer];
      return {
        layer,
        x: Math.random() * (Math.max(fx.w, 600) + 180) + 30,
        y: Math.random() * (Math.max(fx.h, 400) + 60) - 60,
        len: L.len[0] + Math.random() * (L.len[1] - L.len[0]),
        vy: L.speed[0] + Math.random() * (L.speed[1] - L.speed[0]),
        drift: (Math.random() - .5) * .16
      };
    };
    const newFlake = (layer) => {
      const L = MORROW_FLAKE_LAYERS[layer];
      return {
        layer,
        x: Math.random() * Math.max(fx.w, 600),
        y: Math.random() * Math.max(fx.h, 400),
        r: L.r[0] + Math.random() * (L.r[1] - L.r[0]),
        vy: L.speed[0] + Math.random() * (L.speed[1] - L.speed[0]),
        sw: L.sway[0] + Math.random() * (L.sway[1] - L.sway[0]),
        fq: .5 + Math.random() * .9,
        ph: Math.random() * 6.28,
        drift: (Math.random() - .5) * .5
      };
    };
    const newMote = () => ({
      x: Math.random() * Math.max(fx.w, 600), y: Math.random() * Math.max(fx.h, 400),
      r: 1 + Math.random() * 1.8, vx: (Math.random() - .5) * 14, vy: -3 - Math.random() * 8,
      ph: Math.random() * 6.28, tw: 1.1 + Math.random() * 1.4, a: .3 + Math.random() * .35
    });
    function ensurePools() {
      const w = Math.max(1, fx.w), h = Math.max(1, fx.h);
      const area = w * h;
      const dropN = Math.round(clamp(Math.round(area / 5200), 46, 112) * 1.65);
      const flakeN = clamp(Math.round(area / 6400), 36, 110);
      const moteN = 16;
      for (let i = fx.drops.length; i < dropN; i++) fx.drops.push(newDrop(i % 6 < 3 ? 0 : i % 6 < 5 ? 1 : 2));
      if (fx.drops.length > dropN) fx.drops.length = dropN;
      for (let i = fx.flakes.length; i < flakeN; i++) fx.flakes.push(newFlake(i % 10 < 4 ? 0 : i % 10 < 7 ? 1 : 2));
      if (fx.flakes.length > flakeN) fx.flakes.length = flakeN;
      for (let i = fx.motes.length; i < moteN; i++) fx.motes.push(newMote());
      fx.pooled = true;
    }
    function resize() {
      fx.needResize = false;
      const w = Math.round(sky.clientWidth || 0), h = Math.round(sky.clientHeight || 0);
      if (!w || !h) return false;
      const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      if (fx.w === w && fx.h === h && fx.dpr === dpr) return true;
      const oldW = fx.w || w, oldH = fx.h || h;
      fx.w = w; fx.h = h; fx.dpr = dpr;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (fx.pooled) {
        const sx = w / oldW, sy = h / oldH;
        fx.drops.forEach((d) => { d.x *= sx; d.y *= sy; });
        fx.flakes.forEach((f) => { f.x *= sx; f.y *= sy; });
        fx.motes.forEach((m) => { m.x *= sx; m.y *= sy; });
      }
      fx.splashes.length = 0;
      ensurePools();
      fx.staticDone = false;
      return true;
    }
    function step(dt, t) {
      const w = fx.w, h = fx.h;
      const wind = fx.wind;
      const windSpeed = 16 + wind * 24;
      const k = 1 - Math.exp(-dt * 3.2);
      fx.rain += (fx.tgRain - fx.rain) * k;
      fx.snow += (fx.tgSnow - fx.snow) * k;
      fx.dust += (fx.tgDust - fx.dust) * k;
      if (Math.abs(fx.rain - fx.tgRain) < .002) fx.rain = fx.tgRain;
      if (Math.abs(fx.snow - fx.tgSnow) < .002) fx.snow = fx.tgSnow;
      if (Math.abs(fx.dust - fx.tgDust) < .002) fx.dust = fx.tgDust;
      const dropsVisible = Math.floor(fx.drops.length * Math.min(1, Math.max(0, fx.rain) / 1.65));
      const rainOn = fx.rain > .02;
      for (let i = 0; i < fx.drops.length; i++) {
        const d = fx.drops[i];
        const L = MORROW_DROP_LAYERS[d.layer];
        d.y += d.vy * dt;
        d.x -= (windSpeed * L.windK + d.drift * 26) * dt;
        if (d.y - d.len > h + 10) {
          if (rainOn && i < dropsVisible && fx.rain > .3 && d.x > 2 && d.x < w - 2 && fx.splashes.length < 28 && Math.random() < .32) {
            fx.splashes.push({ x: d.x, y: h - 3 - Math.random() * 5, age: 0, life: .28 + Math.random() * .22, r: 4 + Math.random() * 5 });
          }
          d.y = -d.len - Math.random() * 80;
          d.x = Math.random() * (w + 190) + 24;
          d.vy = L.speed[0] + Math.random() * (L.speed[1] - L.speed[0]);
          d.len = L.len[0] + Math.random() * (L.len[1] - L.len[0]);
        }
        if (d.x < -50) { d.x = w + 30 + Math.random() * 70; d.y = -20 - Math.random() * 80; }
      }
      if (fx.snow > .02) {
        for (let i = 0; i < fx.flakes.length; i++) {
          const f = fx.flakes[i];
          f.y += f.vy * dt;
          f.x += (Math.sin(t * f.fq + f.ph) * f.sw - wind * 6.5 + f.drift * 5) * dt;
          if (f.y - f.r > h + 8) { f.y = -8 - Math.random() * 26; f.x = Math.random() * (w + 60) - 30; }
          if (f.x < -18) f.x = w + 14;
          else if (f.x > w + 18) f.x = -14;
        }
      }
      if (fx.splashes.length) {
        for (let i = fx.splashes.length - 1; i >= 0; i--) {
          const s = fx.splashes[i];
          s.age += dt;
          if (s.age >= s.life) fx.splashes.splice(i, 1);
        }
      }
      if (fx.dust > .02) {
        for (let i = 0; i < fx.motes.length; i++) {
          const m = fx.motes[i];
          m.x += (m.vx + Math.sin(t * .5 + m.ph) * 4) * dt;
          m.y += (m.vy - wind * .4) * dt;
          if (m.y < -10) { m.y = h + 8; m.x = Math.random() * w; }
          if (m.x < -10) m.x = w + 8; else if (m.x > w + 10) m.x = -8;
        }
      }
    }
    function draw(t) {
      const w = fx.w, h = fx.h;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const dark = fx.cond === 'storm' || fx.phase === 'night' || document.documentElement.dataset.theme === 'dusk';
      const TAU = Math.PI * 2;
      const wind = fx.wind;
      const rainA = Math.min(1, Math.max(0, fx.rain));
      const dropsVisible = Math.floor(fx.drops.length * Math.min(1, Math.max(0, fx.rain) / 1.65));
      if (dropsVisible > 0 && rainA > .01) {
        ctx.lineCap = 'round';
        const baseColor = dark ? '226,238,255' : '54,72,92';
        const windSpeed = 16 + wind * 24;
        for (let li = 0; li < MORROW_DROP_LAYERS.length; li++) {
          const L = MORROW_DROP_LAYERS[li];
          ctx.strokeStyle = 'rgba(' + baseColor + ',' + (L.alpha * rainA).toFixed(3) + ')';
          ctx.lineWidth = L.lw;
          ctx.beginPath();
          const vx = -(windSpeed * L.windK);
          for (let i = 0; i < dropsVisible; i++) {
            const d = fx.drops[i];
            if (d.layer !== li) continue;
            const k = d.len / d.vy;
            ctx.moveTo(d.x - vx * k, d.y - d.len);
            ctx.lineTo(d.x, d.y);
          }
          ctx.stroke();
        }
        if (fx.splashes.length) {
          ctx.lineWidth = 1.1;
          for (let i = 0; i < fx.splashes.length; i++) {
            const s = fx.splashes[i];
            const p = clamp(s.age / s.life, 0, 1);
            ctx.strokeStyle = 'rgba(' + baseColor + ',' + ((1 - p) * .5 * rainA).toFixed(3) + ')';
            ctx.beginPath();
            ctx.ellipse(s.x, s.y, 1.5 + p * s.r, .6 + p * s.r * .26, 0, 0, TAU);
            ctx.stroke();
          }
        }
      }
      const snowA = Math.min(1, Math.max(0, fx.snow));
      const flakesVisible = Math.floor(fx.flakes.length * snowA);
      if (flakesVisible > 0 && snowA > .01) {
        for (let li = 0; li < MORROW_FLAKE_LAYERS.length; li++) {
          const L = MORROW_FLAKE_LAYERS[li];
          ctx.fillStyle = dark ? 'rgba(170,202,255,' + (L.alpha * .2 * snowA).toFixed(3) + ')' : 'rgba(48,84,122,' + (L.alpha * .24 * snowA).toFixed(3) + ')';
          ctx.beginPath();
          for (let i = 0; i < flakesVisible; i++) {
            const f = fx.flakes[i];
            if (f.layer !== li) continue;
            const rr = f.r * 2.3;
            ctx.moveTo(f.x + rr, f.y);
            ctx.arc(f.x, f.y, rr, 0, TAU);
          }
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,' + (L.alpha * snowA).toFixed(3) + ')';
          ctx.beginPath();
          for (let i = 0; i < flakesVisible; i++) {
            const f = fx.flakes[i];
            if (f.layer !== li) continue;
            ctx.moveTo(f.x + f.r, f.y);
            ctx.arc(f.x, f.y, f.r, 0, TAU);
          }
          ctx.fill();
        }
      }
      const dustA = Math.min(1, Math.max(0, fx.dust));
      const motesVisible = Math.floor(fx.motes.length * dustA);
      if (motesVisible > 0 && dustA > .01) {
        for (let i = 0; i < motesVisible; i++) {
          const m = fx.motes[i];
          const tw = .55 + .45 * Math.sin(t * m.tw + m.ph);
          const a = m.a * dustA * tw;
          ctx.fillStyle = 'rgba(255,244,212,' + (a * .2).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 2.7, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,247,222,' + a.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill();
        }
      }
    }
    function frame(now) {
      const cur = morrowFx;
      if (!cur || cur !== fx) return;
      fx.raf = requestAnimationFrame(frame);
      if (document.hidden || !root.isConnected) { fx.last = 0; return; }
      const winEl = fx.winEl;
      if (winEl && (winEl.classList.contains('is-minimized') || winEl.classList.contains('is-closing'))) { fx.last = 0; return; }
      if (fx.needResize || !fx.w || !fx.h) {
        if (!resize()) { fx.last = 0; return; }
      }
      if (!morrowMotionAllowed()) {
        if (!fx.staticDone) {
          fx.rain = fx.tgRain; fx.snow = fx.tgSnow; fx.dust = fx.tgDust;
          draw(fx.t);
          fx.staticDone = true;
        }
        fx.last = 0;
        return;
      }
      fx.staticDone = false;
      const idle = fx.tgRain === 0 && fx.tgSnow === 0 && fx.tgDust === 0 && fx.rain < .01 && fx.snow < .01 && fx.dust < .01;
      if (idle) {
        if (!fx.idleCleared) { ctx.clearRect(0, 0, fx.w, fx.h); fx.idleCleared = true; }
        fx.last = 0;
        return;
      }
      fx.idleCleared = false;
      const t = now / 1000;
      let dt = fx.last ? (now - fx.last) / 1000 : .016;
      dt = clamp(dt, .001, .05);
      fx.last = now;
      fx.t = t;
      step(dt, t);
      draw(t);
    }
    if (typeof ResizeObserver !== 'undefined') {
      fx.ro = new ResizeObserver(() => { fx.needResize = true; });
      fx.ro.observe(sky);
    } else {
      fx.onWinResize = () => { fx.needResize = true; };
      window.addEventListener('resize', fx.onWinResize);
    }
    resize();
    fx.raf = requestAnimationFrame(frame);
  }
  function stopMorrowFx(root) {
    const fx = morrowFx;
    if (!fx) return;
    if (root && fx.root !== root) return;
    if (fx.raf) cancelAnimationFrame(fx.raf);
    if (fx.ro) { try { fx.ro.disconnect(); } catch (err) {} }
    if (fx.onWinResize) { window.removeEventListener('resize', fx.onWinResize); fx.onWinResize = null; }
    morrowFx = null;
  }
  /* —— 全国城市检索 —— */
  function morrowSearchCities(q) {
    const rawq = String(q || '').trim().toLowerCase();
    if (!rawq) return [];
    const compact = rawq.replace(/\s+/g, '');
    if (!compact) return [];
    const tokens = rawq.split(/\s+/).filter(Boolean);
    const out = [];
    const multi = tokens.length > 1;
    for (let i = 0; i < MORROW_ENTRIES.length; i++) {
      const e = MORROW_ENTRIES[i];
      if (multi) {
        if (!tokens.every((t) => e.hay.includes(t))) continue;
      } else if (!e.hay.includes(compact) && !e.hay.includes(rawq)) continue;
      const nm = e.name.toLowerCase(), fl = e.full.toLowerCase();
      let score;
      if (!multi && (nm === rawq || fl === rawq || e.py === compact || e.ini === compact)) score = 0;
      else if (!multi && (nm.startsWith(rawq) || fl.startsWith(rawq) || e.py.startsWith(compact))) score = 1;
      else if (!multi && (nm.includes(rawq) || fl.includes(rawq) || e.py.includes(compact))) score = 2;
      else if (e.level === 'city') score = multi ? 2 : 4;
      else score = 5;
      out.push([score, e.level === 'city' ? 0 : 1, e.name.length, e]);
    }
    out.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    const result = out.slice(0, MORROW_MAX_RESULTS).map((x) => x[3]);
    result.total = out.length;
    return result;
  }
  const MORROW_MAX_RESULTS = 80;
  function morrowLiveItem(key) {
    const v = morrowState.live.map[key];
    if (!Array.isArray(v) || !Number.isFinite(+v[0])) return null;
    return { t: +v[0], c: +v[1], d: +v[2] };
  }
  function morrowTimeHM(ts) {
    const d = new Date(ts);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function morrowLiveStatusText() {
    const n = MORROW_BOARD.length;
    let have = 0;
    for (let i = 0; i < MORROW_BOARD.length; i++) if (morrowState.live.map[MORROW_BOARD[i]]) have += 1;
    if (morrowLiveLoading) return `正在同步全国 ${n} 个城市…`;
    if (morrowLiveFailed > 0) {
      if (morrowLiveLoaded > 0) return `已同步 ${Math.min(morrowLiveLoaded, n)} / ${n} 城 · 部分失败，可点刷新重试`;
      if (have > 0 && morrowState.live.ts) return `全国天气同步失败 · 显示上次数据（${morrowTimeHM(morrowState.live.ts)}）`;
      return '全国天气同步失败 · 点刷新重试';
    }
    const age = Date.now() - (+morrowState.live.ts || 0);
    if (age >= 0 && age < MORROW_LIVE_CACHE_TTL && have > 0) {
      const hm = morrowTimeHM(morrowState.live.ts);
      return age < MORROW_LIVE_TTL ? `${n} 个城市 · 实时同步于 ${hm}` : `${n} 个城市 · 上次同步 ${hm}`;
    }
    if (have > 0) return `上次同步 ${morrowTimeHM(morrowState.live.ts)} · 缓存`;
    return '尚未同步 · 点刷新获取全国实时天气';
  }
  function updateMorrowLiveChrome() {
    const n = morrowNodes; if (!n || !n.root || !n.root.isConnected) return;
    if (n.liveStatus) n.liveStatus.textContent = morrowLiveStatusText();
    if (n.liveRefresh) {
      n.liveRefresh.classList.toggle('is-loading', morrowLiveLoading);
      n.liveRefresh.disabled = !!morrowLiveLoading;
      n.liveRefresh.setAttribute('aria-busy', morrowLiveLoading ? 'true' : 'false');
    }
    if (n.liveBar) {
      n.liveBar.hidden = !morrowLiveLoading;
      n.liveBar.classList.toggle('is-loading', !!morrowLiveLoading);
    }
    const panel = n.picker ? $('.mw-picker-panel', n.root) : null;
    if (panel) panel.setAttribute('aria-busy', morrowLiveLoading ? 'true' : 'false');
  }
  function paintMorrowLiveBoard() {
    const n = morrowNodes;
    if (!n || !n.liveBoard) return;
    const board = n.liveBoard;
    const rawFilter = n.liveFilter ? n.liveFilter.value.trim().toLowerCase() : '';
    const compact = rawFilter.replace(/\s+/g, '');
    const tokens = rawFilter.split(/\s+/).filter(Boolean);
    const map = morrowState.live.map;
    const groups = [];
    let shown = 0;
    MORROW_BOARD_GROUPS.forEach((group) => {
      const keys = group.keys.filter((k) => {
        if (!rawFilter) return true;
        const e = MORROW_ENTRY_MAP[k];
        if (!e) return false;
        return tokens.length > 1 ? tokens.every((t) => e.hay.includes(t)) : e.hay.includes(compact);
      });
      if (keys.length) { groups.push([group, keys]); shown += keys.length; }
    });
    if (!groups.length) {
      board.innerHTML = `<div class="mw-live-hint">${rawFilter ? '没有找到与“' + esc(n.liveFilter.value.trim()) + '”相关的城市或省份' : (morrowLiveLoading ? `正在同步全国 ${MORROW_BOARD.length} 个城市的实时天气…` : '全国实时天气尚未同步，点击右上角刷新')}</div>`;
      return;
    }
    const html = groups.map(([group, keys]) => {
      let sum = 0, cnt = 0;
      const cells = keys.map((k) => {
        const e = MORROW_ENTRY_MAP[k];
        const it = map[k];
        let val;
        if (it) {
          const t = Number(it[0]);
          if (Number.isFinite(t)) { sum += t; cnt += 1; }
          const cond = morrowCondition(it[1]);
          val = `<span class="mw-live-val">${icon(cond.icon)}<b>${esc(morrowTempText(t))}</b></span>`;
        } else {
          val = `<span class="mw-live-val is-wait"><i></i><b>--°</b></span>`;
        }
        return `<button class="mw-live-cell${k === morrowState.city ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(k)}" title="${esc(e.sub)}"><span class="mw-live-name">${esc(e.name)}</span>${val}</button>`;
      }).join('');
      const meta = cnt ? `${cnt === keys.length ? keys.length + ' 城' : '已同步 ' + cnt + '/' + keys.length} · 均 ${morrowTempText(sum / cnt)}` : `${keys.length} 城 · 待同步`;
      return `<section class="mw-live-prov" aria-label="${esc(group.full)}天气"><div class="mw-live-prov-head"><b>${esc(group.name)}</b><small>${esc(meta)}</small></div><div class="mw-live-cells">${cells}</div></section>`;
    }).join('');
    board.innerHTML = (rawFilter ? `<div class="mw-live-filter-note">筛选到 ${shown} 个城市</div>` : '') + html;
  }
  function scheduleMorrowLivePaint() {
    if (!morrowRoot || morrowLiveRaf) return;
    morrowLiveRaf = requestAnimationFrame(() => {
      morrowLiveRaf = 0;
      if (!morrowRoot) return;
      updateMorrowLiveChrome();
      if (morrowPickerOpen && morrowPickerTab === 'live') paintMorrowLiveBoard();
    });
  }
  function cancelMorrowLive() {
    morrowLiveSeq += 1;
    if (morrowLiveAbort) { try { morrowLiveAbort.abort(); } catch (err) {} morrowLiveAbort = null; }
    if (morrowLiveTimeout) { clearTimeout(morrowLiveTimeout); morrowLiveTimeout = null; }
    morrowLiveLoading = false;
    morrowLiveFailed = 0;
    morrowLiveLoaded = 0;
  }
  function applyMorrowLivePayload(arr) {
    if (!Array.isArray(arr) || !arr.length) return 0;
    const map = morrowState.live.map;
    let got = 0;
    for (let i = 0; i < MORROW_BOARD.length; i++) {
      const key = MORROW_BOARD[i];
      const cur = arr[i] && arr[i].current;
      if (!cur) continue;
      const t = Number(cur.temperature_2m);
      if (!Number.isFinite(t)) continue;
      const code = Number.isFinite(Number(cur.weather_code)) ? Number(cur.weather_code) : 0;
      map[key] = [Math.round(t), code, Number(cur.is_day) === 1 ? 1 : 0];
      got += 1;
    }
    return got;
  }
  function refreshMorrowSearchIfActive() {
    if (morrowPickerOpen && morrowPickerTab === 'city' && morrowNodes && morrowNodes.pkSearch && morrowNodes.pkSearch.value.trim()) {
      renderMorrowSearchResults(morrowNodes.pkSearch.value.trim());
    }
  }
  function fetchMorrowLive(manual) {
    if (!MORROW_BOARD.length || morrowLiveLoading) return;
    const have = Object.keys(morrowState.live.map).length > 0;
    if (manual && have && morrowState.live.ts && Date.now() - morrowState.live.ts < MORROW_LIVE_MIN_REFRESH) {
      showToast(`全国天气刚刚已更新 · ${morrowTimeHM(morrowState.live.ts)}`, 2200, 'check');
      return;
    }
    const seq = ++morrowLiveSeq;
    if (morrowLiveAbort) { try { morrowLiveAbort.abort(); } catch (err) {} morrowLiveAbort = null; }
    if (morrowLiveTimeout) { clearTimeout(morrowLiveTimeout); morrowLiveTimeout = null; }
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    morrowLiveAbort = ctrl;
    morrowLiveLoading = true;
    morrowLiveLoaded = 0;
    morrowLiveFailed = 0;
    morrowLiveTotal = MORROW_BOARD.length;
    const entries = MORROW_BOARD.map((k) => MORROW_ENTRY_MAP[k]);
    const lat = entries.map((e) => e.lat.toFixed(2)).join(',');
    const lon = entries.map((e) => e.lon.toFixed(2)).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=Asia%2FShanghai`;
    morrowLiveTimeout = setTimeout(() => { if (seq === morrowLiveSeq && ctrl) { try { ctrl.abort(); } catch (err) {} } }, 15000);
    updateMorrowLiveChrome();
    if (morrowPickerOpen && morrowPickerTab === 'live') paintMorrowLiveBoard();
    const settle = (ok, got) => {
      if (seq !== morrowLiveSeq) return;
      if (morrowLiveTimeout) { clearTimeout(morrowLiveTimeout); morrowLiveTimeout = null; }
      morrowLiveAbort = null;
      morrowLiveLoading = false;
      const total = morrowLiveTotal;
      if (ok && got >= total) {
        morrowLiveLoaded = total;
        morrowLiveFailed = 0;
        morrowState.live.ts = Date.now();
        saveMorrowState();
      } else if (ok) {
        morrowLiveLoaded = got;
        morrowLiveFailed = Math.max(0, total - got);
      } else {
        morrowLiveLoaded = 0;
        morrowLiveFailed = total;
      }
      updateMorrowLiveChrome();
      if (morrowPickerOpen && morrowPickerTab === 'live') paintMorrowLiveBoard();
      refreshMorrowSearchIfActive();
      if (manual) {
        if (ok && got >= total) showToast(`全国天气已同步 · ${total} 个城市`, 2400, 'check');
        else if (ok && got > 0) showToast(`已同步 ${got} / ${total} 个城市，可稍后重试`, 2800, 'cloud');
        else showToast(Object.keys(morrowState.live.map).length ? '全国天气同步失败，先显示上次数据' : '全国天气同步失败，请稍后重试', 2800, 'cloud');
      }
    };
    fetch(url, { signal: ctrl ? ctrl.signal : undefined, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then((res) => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
      .then((json) => {
        if (seq !== morrowLiveSeq) return;
        const got = applyMorrowLivePayload(json);
        settle(got > 0, got);
      })
      .catch(() => settle(false, 0));
  }
  /* —— 选择器交互 —— */
  function renderMorrowPickerChrome() {
    const n = morrowNodes; if (!n) return;
    const seen = Object.create(null);
    const recent = (morrowState.recent || []).filter((k) => {
      if (!morrowEntry(k) || seen[k]) return false;
      seen[k] = 1; return true;
    }).slice(0, 5);
    const hot = MORROW_HOT.filter((k) => morrowEntry(k) && !seen[k]);
    let quick = '';
    if (recent.length) {
      quick += `<span class="mw-q-label">${icon('clock')}最近</span>` + recent.map((k) => {
        const e = morrowEntry(k);
        return `<button class="mw-qchip${k === morrowState.city ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(k)}" title="${esc(e.sub)}">${esc(e.name)}</button>`;
      }).join('');
    }
    quick += `<span class="mw-q-label">${icon('sparkles')}热门</span>` + hot.slice(0, 10).map((k) => {
      const e = morrowEntry(k);
      return `<button class="mw-qchip${k === morrowState.city ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(k)}" title="${esc(e.sub)}">${esc(e.name)}</button>`;
    }).join('');
    if (n.pkQuick) n.pkQuick.innerHTML = quick;
    if (n.pkProvs) {
      n.pkProvs.innerHTML = morrowRegionList().map((r) => `<button class="mw-pk-prov" type="button" role="option" aria-selected="false" data-mw-prov="${esc(r.n)}" title="${esc(r.f)}">${esc(r.n)}</button>`).join('');
    }
  }
  function renderMorrowCityList() {
    const n = morrowNodes; if (!n) return;
    const q = n.pkSearch ? n.pkSearch.value.trim() : '';
    const searching = !!q;
    if (n.pkClear) n.pkClear.hidden = !q;
    if (n.pkQuick) n.pkQuick.hidden = searching;
    if (n.pkCols) n.pkCols.hidden = searching;
    if (n.pkResults) n.pkResults.hidden = !searching;
    if (searching) { renderMorrowSearchResults(q); return; }
    morrowPickerResults = [];
    if (!MORROW_REGION_MAP[morrowPickerProv]) {
      const cur = morrowEntry(morrowState.city);
      morrowPickerProv = cur ? cur.province : morrowRegionList()[0].n;
    }
    const r = MORROW_REGION_MAP[morrowPickerProv];
    const curKey = morrowState.city;
    $$('.mw-pk-prov', n.pkProvs).forEach((b) => {
      const on = b.dataset.mwProv === r.n;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    let html = '';
    if (r.t === 'normal') {
      let areaCount = 0;
      r.c.forEach((c) => { if (c[7]) areaCount += c[7].length; });
      html += `<div class="mw-pk-list-head"><b>${esc(r.f)}</b><small>${r.c.length} 市 · ${areaCount} 区县</small></div>`;
      let body = '';
      const solo = [];
      r.c.forEach((c) => {
        const code = String(c[0]), full = c[2], areas = c[7];
        if (areas && areas.length) {
          const chips = areas.map((a) => `<button class="mw-pk-area${String(a[0]) === curKey ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(a[0])}" title="${esc(r.f + ' · ' + full + ' · ' + a[2])}">${esc(a[1])}</button>`).join('');
          body += `<section class="mw-pk-group"><button class="mw-pk-city${code === curKey ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(code)}" title="${esc(r.f + ' · ' + full)}"><span>${esc(full)}</span><small>${areas.length} 区县${icon('chevron-right')}</small></button><div class="mw-pk-areas">${chips}</div></section>`;
        } else solo.push(c);
      });
      if (solo.length) {
        body += `<section class="mw-pk-group"><div class="mw-pk-group-label">更多城市</div><div class="mw-pk-areas is-flat">${solo.map((c) => {
          const code = String(c[0]);
          return `<button class="mw-pk-area${code === curKey ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(code)}" title="${esc(r.f + ' · ' + c[2])}">${esc(c[1])}</button>`;
        }).join('')}</div></section>`;
      }
      html += body;
    } else {
      html += `<div class="mw-pk-list-head"><b>${esc(r.f)}</b><small>${r.c.length} ${r.t === 't' ? '城市' : '区县'}</small></div>`;
      if (r.t !== 't') {
        const cur = String(r.k) === curKey;
        html += `<section class="mw-pk-group"><div class="mw-pk-group-label">${r.t === 'm' ? '直辖市' : '特别行政区'}</div><div class="mw-pk-areas is-flat"><button class="mw-pk-area${cur ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(r.k)}" title="${esc(r.f + ' · 全市')}">${esc(r.n)} · 全市</button></div></section>`;
        html += `<section class="mw-pk-group"><div class="mw-pk-group-label">${r.t === 'm' ? '市辖区' : '辖区'}</div><div class="mw-pk-areas is-flat">${r.c.map((c) => {
          const code = String(c[0]);
          return `<button class="mw-pk-area${code === curKey ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(code)}" title="${esc(r.f + ' · ' + c[2])}">${esc(c[1])}</button>`;
        }).join('')}</div></section>`;
      } else {
        html += `<section class="mw-pk-group"><div class="mw-pk-areas is-flat">${r.c.map((c) => {
          const code = String(c[0]);
          return `<button class="mw-pk-area${code === curKey ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(code)}" title="${esc(r.f + ' · ' + c[2])}">${esc(c[1])}</button>`;
        }).join('')}</div></section>`;
      }
    }
    n.pkList.innerHTML = html;
    n.pkList.scrollTop = 0;
  }
  function renderMorrowSearchResults(q) {
    const n = morrowNodes; if (!n) return;
    const list = morrowSearchCities(q);
    morrowPickerResults = list;
    if (!list.length) {
      n.pkResults.innerHTML = `<div class="mw-pk-empty">${icon('search')}<b>没有找到“${esc(q)}”</b><span>试试输入城市名、区县名，或完整拼音，例如 xingtai、baoji、shijiazhuang</span></div>`;
      return;
    }
    const total = list.total || list.length;
    let html = `<div class="mw-pk-res-meta">找到 ${total} 个结果${total > list.length ? '（显示前 ' + list.length + ' 个）' : ''} · 点击切换并查看实时天气</div>`;
    html += list.map((e) => {
      const it = morrowLiveItem(e.key);
      const cond = it ? morrowCondition(it.c) : null;
      const path = e.sub && e.sub !== e.full ? e.sub : '全市';
      const right = it ? `<span class="mw-pk-res-val">${esc(morrowTempText(it.t))}</span>` : `<span class="mw-pk-res-arrow">${icon('chevron-right')}</span>`;
      return `<button class="mw-pk-res${e.key === morrowState.city ? ' is-cur' : ''}" type="button" data-mw-pick="${esc(e.key)}"><span class="mw-pk-res-ic">${cond ? icon(cond.icon) : icon('pin')}</span><span class="mw-pk-res-t"><b>${esc(e.full)}</b><small>${esc(path)}</small></span>${right}</button>`;
    }).join('');
    if (total > list.length) html += `<div class="mw-pk-res-more">仅显示前 ${list.length} 个结果，输入更精确的关键字继续筛选</div>`;
    n.pkResults.innerHTML = html;
    n.pkResults.scrollTop = 0;
  }
  function switchMorrowPickerTab(tab) {
    const n = morrowNodes; if (!n) return;
    morrowPickerTab = tab === 'live' ? 'live' : 'city';
    n.pickerTabs.forEach((btn) => {
      const on = btn.dataset.mwPkTab === morrowPickerTab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (n.cityPane) n.cityPane.hidden = morrowPickerTab !== 'city';
    if (n.livePane) n.livePane.hidden = morrowPickerTab !== 'live';
    if (morrowPickerTab === 'city') {
      renderMorrowCityList();
    } else {
      updateMorrowLiveChrome();
      paintMorrowLiveBoard();
      const have = Object.keys(morrowState.live.map).length;
      if (!morrowLiveLoading && (Date.now() - morrowState.live.ts >= MORROW_LIVE_TTL || have === 0)) fetchMorrowLive(false);
    }
  }
  function openMorrowPicker(tab, opts) {
    const n = morrowNodes;
    if (!morrowRoot || !n || !n.picker) return;
    morrowPickerOpen = true;
    morrowPickerTab = tab === 'live' ? 'live' : 'city';
    const cur = morrowEntry(morrowState.city) || MORROW_ENTRIES[0];
    if (morrowPickerTab === 'city') {
      morrowPickerProv = cur.province;
      if (n.pkSearch) n.pkSearch.value = '';
      if (n.pkClear) n.pkClear.hidden = true;
    }
    if (n.liveFilter) n.liveFilter.value = '';
    renderMorrowPickerChrome();
    updateMorrowLiveChrome();
    morrowRoot.classList.add('is-picker-open');
    n.picker.classList.add('is-open');
    n.picker.setAttribute('aria-hidden', 'false');
    if (n.cityToggle) n.cityToggle.setAttribute('aria-expanded', 'true');
    switchMorrowPickerTab(morrowPickerTab);
    if (!opts || opts.focus !== false) {
      const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
      if (!coarse && morrowPickerTab === 'city' && n.pkSearch) {
        try { n.pkSearch.focus({ preventScroll: true }); } catch (err) { n.pkSearch.focus(); }
      }
    }
  }
  function closeMorrowPicker(returnFocus) {
    morrowPickerOpen = false;
    morrowPickerResults = [];
    if (!morrowRoot || !morrowNodes) return;
    morrowRoot.classList.remove('is-picker-open');
    if (morrowNodes.cityToggle) morrowNodes.cityToggle.setAttribute('aria-expanded', 'false');
    if (morrowNodes.picker) {
      morrowNodes.picker.classList.remove('is-open');
      morrowNodes.picker.setAttribute('aria-hidden', 'true');
    }
    if (returnFocus && morrowNodes.cityToggle) {
      try { morrowNodes.cityToggle.focus({ preventScroll: true }); } catch (err) {}
    }
  }
  function pickMorrowCity(key) {
    const entry = morrowEntry(key);
    if (!entry || entry.key === 'geo') return;
    closeMorrowPicker(false);
    if (prefs.geoEnabled || morrowGeoLocating) {
      morrowGeoReqSeq += 1; morrowGeoLocating = false;
      prefs.geoEnabled = false; savePrefs();
    }
    const idx = morrowState.recent.indexOf(entry.key);
    if (idx >= 0) morrowState.recent.splice(idx, 1);
    morrowState.recent.unshift(entry.key);
    morrowState.recent = morrowState.recent.slice(0, 6);
    morrowState.prevCity = entry.key;
    if (morrowState.city === entry.key) { saveMorrowState(); syncQuickUI(); syncGeoStatusUI(); return; }
    morrowState.city = entry.key;
    morrowDayIndex = 0;
    saveMorrowState();
    morrowData = null; morrowDataCity = ''; morrowSource = 'none'; morrowError = false;
    ensureMorrowData();
    syncMorrowUI();
    syncQuickUI(); syncGeoStatusUI();
    fetchMorrow(entry.key, { manual: false });
  }
  function morrowDailyStripHTML(v) {
    return v.days.map((d) => {
      const on = d.i === morrowDayIndex;
      const pop = d.pop >= 20 ? `<span class="mw-day-pop">${icon('drop')}<span>${d.pop}%</span></span>` : '<span class="mw-day-pop"></span>';
      return `<button class="mw-day${on ? ' is-active' : ''}" type="button" data-mw-day="${d.i}" aria-pressed="${on ? 'true' : 'false'}" title="${esc(d.detail)}"><small class="mw-day-name">${esc(d.label)}</small><span class="mw-day-ic" data-cond="${d.cond.key}">${icon(d.cond.icon)}</span><span class="mw-day-temps"><b>${esc(d.maxText)}</b><em>${esc(d.minText)}</em></span><span class="mw-day-bar" aria-hidden="true"><i style="left:${d.barLeftText};width:${d.barWidthText}"></i></span>${pop}</button>`;
    }).join('');
  }
  function selectMorrowDay(index) {
    const v = morrowLastView;
    if (!v || !Array.isArray(v.days) || !v.days.length) return;
    const i = clamp(Math.round(Number(index) || 0), 0, v.days.length - 1);
    if (i === morrowDayIndex) return;
    morrowDayIndex = i;
    const n = morrowNodes;
    if (!n) return;
    if (n.dailyStrip) n.dailyStrip.innerHTML = morrowWeekStripInner(v);
    if (morrowScrollHints) morrowScrollHints();
    if (n.dayDetail) {
      const sel = v.days[i] || v.days[0];
      if (sel) {
        n.dayDetail.textContent = sel.detail; n.dayDetail.title = sel.detail;
        n.dayDetail.classList.remove('is-day-flip');
        void n.dayDetail.offsetWidth;
        n.dayDetail.classList.add('is-day-flip');
      }
    }
  }
  function morrowPlaceholderView(city) {
    const now = new Date();
    const phase = now.getHours() >= 6 && now.getHours() < 18 ? 'day' : 'night';
    const cond = { key: 'cloudy', name: '正在获取实时天气', icon: 'cloud' };
    const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日 · 周${'日一二三四五六'[now.getDay()]}`;
    const na = { value: null, level: '--', label: '暂无数据', tone: 0, pct: '0.0%' };
    return {
      city: Object.assign({}, city, { label: city.label || city.name }),
      cond, phase, windLevel: null, pop: null,
      advice: { title: '正在获取实时天气…', text: '请稍候，正在连接 Open-Meteo 获取 ' + (city.name || city.label || '当前城市') + ' 的实时观测与预报数据。', umbrella: '--' },
      slots: [], dateLabel, days: [], moreDays: [],
      tempNum: '--', descText: '正在获取实时天气…', feels: '--', humidity: '--', wind: '--',
      pressureText: '--', aqi: null, aqiText: '', aqiTitle: '', airAqi: null, airInfo: null, pollutants: [], airAdvice: '',
      range: '最高 -- · 最低 --', extra: '降水概率 --', sourceText: '正在获取实时天气…', updatedText: '--', updatedHM: '', tip: '正在连接 Open-Meteo 实时天气数据…',
      life: [], shareText: '',
      windName: '风向 --', windDeg: NaN, windDegText: '--', windTurn: 0, windDirRaw: NaN,
      visKm: NaN, visInfo: { value: null, text: '--', label: '暂无数据' }, uvInfo: na,
      feelsInfo: { num: null, text: '--', label: '暂无数据', pct: '0.0%' },
      humInfo: { value: null, text: '--', label: '暂无数据' },
      pressureInfo: { value: null, text: '--', label: '暂无数据', t: 0 },
      sunT: 0, sunNote: '—', sunLeft: '4.17%', sunTop: '89.29%', sunriseText: '--:--', sunsetText: '--:--',
      sunDetail: { sunrise: '--:--', sunset: '--:--', dayLen: '—', noon: '--:--', golden: '—', span: false },
      moon: { age: null, illum: null, phase: '暂无数据', riseText: '—', setText: '—', setDayText: '', up: false, t: 0.5, statusText: '暂无月亮数据', nextEventText: '—' },
      hours: []
    };
  }
  function renderMorrow() {
    ensureMorrowData();
    const first = morrowEntry(morrowState.city) || MORROW_ENTRIES[0];
    const v = morrowData ? morrowComputeView(morrowData, morrowSource, morrowLoading) : morrowPlaceholderView(first);
    if (morrowDayIndex < 0 || morrowDayIndex >= v.days.length) morrowDayIndex = 0;
    const selDay = v.days[morrowDayIndex] || v.days[0] || { detail: '正在获取该城市实时天气预报…' };
    return `
      <div class="mw-app" data-phase="${v.phase}" data-cond="${v.cond.key}" data-wind="${v.windLevel >= 5 ? 'gale' : v.windLevel >= 4 ? 'breeze' : 'calm'}" data-wind-lv="${v.windLevel == null ? '' : v.windLevel}" data-scene-key="${v.cond.key}|${v.phase}|${v.city.key}" data-source="${morrowSource}" data-loading="${morrowLoading ? 'true' : 'false'}">
        <div class="mw-sky" aria-hidden="true">
          <div class="mw-horizon"></div>
          <div class="mw-stars"><i></i><i></i><i></i><i class="mw-shooting"></i><i class="mw-shooting s2"></i></div>
          <div class="mw-orb"></div>
          <div class="mw-clouds"><i class="mw-cloud c1"></i><i class="mw-cloud c2"></i><i class="mw-cloud c3"></i><i class="mw-cloud c4"></i><i class="mw-cloud c5"></i></div>
          <div class="mw-rain"></div>
          <canvas class="mw-fx"></canvas>
          <div class="mw-snowbank"></div>
          <div class="mw-fog"><i></i><i></i><i></i></div>
          <div class="mw-wind"><i></i><i></i><i></i></div>
          <div class="mw-lightning"><i></i><i></i></div>
        </div>
        <header class="mw-head">
          <div class="mw-brand">
            <span class="mw-mark">${icon('morrow')}</span>
            <div class="mw-word"><b>Morrow</b><small>轻天气 · Weather Card</small></div>
          </div>
          <div class="mw-head-right">
            <span class="mw-date" data-mw-date>${esc(v.dateLabel)}</span>
            <button class="mw-live-btn" type="button" data-mw-act="live-open" title="全国实时天气" aria-label="打开全国实时天气">${icon('grid')}<span>全国</span></button>
            <button class="mw-refresh${morrowLoading ? ' is-loading' : ''}" type="button" data-mw-act="refresh" aria-label="刷新天气" title="刷新天气"${morrowLoading ? ' disabled' : ''}>${icon('refresh')}</button>
            <button class="mw-refresh mw-head-share" type="button" data-mw-act="open-share" aria-label="分享天气" title="分享天气">${icon('share')}</button>
            <button class="mw-refresh mw-more-btn" type="button" data-mw-act="open-menu" aria-label="更多操作" title="更多操作">${icon('more')}</button>
          </div>
        </header>
        <div class="mw-scroll" data-mw-scroll>
          <div class="mw-cols"><div class="mw-col mw-col-a">
          <div class="mw-body" data-mw-sec="0">
            <section class="mw-main" aria-label="当前天气">
              <div class="mw-main-head">
                <div class="mw-city-wrap">
                  <button class="mw-loc" type="button" data-mw-act="city-toggle" aria-haspopup="dialog" aria-expanded="false" title="选择全国城市">
                    <span class="mw-pin" aria-hidden="true"></span><span data-mw-city-label>${esc(v.city.label)}</span>${icon('chevron-down')}
                  </button>
                </div>
                <span class="mw-range" data-mw-range>${esc(v.range)}</span>
              </div>
              <div class="mw-badges">
                <button class="mw-badge" type="button" data-mw-badge="pm" data-mw-act="open-aqi" title="查看空气质量详情"><small>PM2.5</small><b data-mw-pm25>${v.aqi && v.aqi.pm25 != null ? Math.round(Number(v.aqi.pm25)) : '--'}</b><em data-mw-pm25-label>${esc(v.aqi ? v.aqi.short : '暂无')}</em></button>
                <button class="mw-badge" type="button" data-mw-badge="uv" data-mw-act="open-sun" title="查看紫外线与日月详情"><small>UV</small><b data-mw-uv>${esc(v.uvInfo.level)}</b><em data-mw-uv-label>${esc(v.uvInfo.label)}</em></button>
              </div>
              <div class="mw-temp-row">
                <div class="mw-temp"><span data-mw-temp>${esc(v.tempNum)}</span><i>°C</i></div>
                <div class="mw-feels-side"><small>体感</small><b data-mw-feels-hero>${esc(v.feels)}</b></div>
              </div>
              <div class="mw-desc"><span class="mw-desc-ic" data-mw-cond-icon data-icon="${v.cond.icon}">${icon(v.cond.icon)}</span><span data-mw-desc-text>${esc(v.descText)}</span><span class="mw-aqi" data-mw-aqi${v.aqi ? '' : ' hidden'} title="${esc(v.aqiTitle)}"><i class="mw-aqi-dot" aria-hidden="true"></i><span data-mw-aqi-text>${esc(v.aqiText)}</span></span></div>
              <div class="mw-tip"><span class="mw-tip-ic">${icon('cloud')}</span><span data-mw-tip>${esc(v.tip)}</span></div>
              <div class="mw-mini">
                <div><small>体感</small><b data-mw-feels>${esc(v.feels)}</b></div>
                <div><small>湿度</small><b data-mw-humidity>${esc(v.humidity)}</b></div>
                <div><small>风力</small><b data-mw-wind>${esc(v.wind)}</b></div>
                <div><small>气压</small><b data-mw-pressure>${esc(v.pressureText)}</b></div>
              </div>
            </section>
            <div class="mw-side">
              <section class="mw-advice" aria-label="今日建议">
                <div class="mw-adv-head"><small>今日建议</small><span class="mw-adv-umbrella" data-mw-umbrella>${esc(v.advice.umbrella)}</span></div>
                <b class="mw-adv-title" data-mw-advice-title>${esc(v.advice.title)}</b>
                <p class="mw-adv-text" data-mw-advice-text>${esc(v.advice.text)}</p>
                <div class="mw-meters">
                  <div class="mw-meter">
                    <div class="mw-meter-top"><span>${icon('drop')}降水概率</span><b data-mw-pop-score>${v.pop == null ? '--' : v.pop + '%'}</b></div>
                    <i><em data-mw-pop-bar style="width:${v.pop == null ? 0 : v.pop}%"></em></i>
                  </div>
                  <div class="mw-meter">
                    <div class="mw-meter-top"><span>${icon('hat')}紫外线</span><b data-mw-uv-score>${v.uvInfo.value == null ? '--' : esc(v.uvInfo.level)}</b></div>
                    <i><em data-mw-uv-bar style="width:${v.uvInfo.pct}"></em></i>
                  </div>
                </div>
              </section>
              <section class="mw-sun" aria-label="日出日落">
                <div class="mw-sun-head"><small>光照</small><span class="mw-sun-note" data-mw-sun-note>${esc(v.sunNote)}</span></div>
                <div class="mw-sun-arc">
                  <svg viewBox="0 0 240 56" preserveAspectRatio="none" aria-hidden="true"><path class="mw-sun-base" d="M6 50 H234"/><path class="mw-sun-path" d="M10 50 Q120 -14 230 50"/></svg>
                  <i class="mw-sun-dot" data-mw-sun-dot style="left:${v.sunLeft};top:${v.sunTop}"></i>
                </div>
                <div class="mw-sun-times"><span><small>日出</small><b data-mw-sunrise>${esc(v.sunriseText)}</b></span><span><small>日落</small><b data-mw-sunset>${esc(v.sunsetText)}</b></span></div>
              </section>
            </div>
          </div>

          <section class="mw-card mw-hourly" data-mw-sec="1" aria-label="逐小时预报">
            <div class="mw-sec-head"><div><small class="mw-sec-kicker">HOURLY</small><h3>逐小时预报</h3></div><span class="mw-sec-note">未来 24 小时 · 每 2 小时<span class="mw-drag-inline"> · 左右滑动</span></span></div>
            <div data-mw-hourly-body>${morrowHourlyHTML(v)}</div>
          </section>

          <section class="mw-card mw-minutely" data-mw-sec="rain" aria-label="未来两小时分钟级降水">
            <div class="mw-sec-head"><div><small class="mw-sec-kicker">NEXT 2 HOURS</small><h3>分钟级降水</h3></div><span class="mw-sec-note">Open-Meteo minutely_15 · 每 15 分钟</span></div>
            <div data-mw-minutely-body>${morrowMinutelyHTML(v)}</div>
          </section>
          </div>
          <div class="mw-col mw-col-b">

          <section class="mw-card mw-week" data-mw-sec="2" aria-label="近 7 天预报">
            <div class="mw-sec-head"><div><small class="mw-sec-kicker">7-DAY FORECAST</small><h3>近 7 天预报</h3></div><button class="mw-link" type="button" data-mw-act="open-more">查看更多天气 ${icon('chevron-right')}</button></div>
            <div class="mw-week-scroll"><div data-mw-daily-strip role="group" aria-label="选择日期查看天气详情">${morrowWeekStripInner(v)}</div></div>
            <div class="mw-week-detail"><span class="mw-day-detail" data-mw-day-detail title="${esc(selDay.detail)}">${esc(selDay.detail)}</span><span class="mw-drag-tip" aria-hidden="true">← 左右滑动查看 7 天 →</span></div>
          </section>

          <section class="mw-section" data-mw-sec="3" aria-label="天气指标">
            <div class="mw-sec-head mw-sec-head-plain"><div><small class="mw-sec-kicker">METRICS</small><h3>天气指标</h3></div><span class="mw-sec-note">体感 · 风 · 湿度 · 紫外线 · 能见度 · 气压</span></div>
            <div class="mw-metrics-grid" data-mw-metrics-body>${morrowMetricsHTML(v)}</div>
          </section>
          </div>
          <div class="mw-col mw-col-c">

          <div class="mw-group" data-mw-sec="4">
            <section class="mw-card mw-air" aria-label="空气质量">
              <div class="mw-sec-head"><div><small class="mw-sec-kicker">AIR QUALITY</small><h3>空气质量</h3></div><button class="mw-link" type="button" data-mw-act="open-aqi">查看详情 ${icon('chevron-right')}</button></div>
              <div data-mw-aqi-body>${morrowAqiCardHTML(v)}</div>
            </section>
            <section class="mw-card mw-sunmon" aria-label="日出日落与月出月落">
              <div class="mw-sec-head"><div><small class="mw-sec-kicker">SUN &amp; MOON</small><h3>日出日落</h3></div><button class="mw-link" type="button" data-mw-act="open-sun">查看详情 ${icon('chevron-right')}</button></div>
              <div data-mw-sunmon-body>${morrowSunCardHTML(v)}</div>
            </section>
          </div>

          <section class="mw-section" data-mw-sec="5" aria-label="生活指数">
            <div class="mw-sec-head mw-sec-head-plain"><div><small class="mw-sec-kicker">LIFE INDEX</small><h3>生活指数</h3></div><span class="mw-sec-note">点击卡片查看详细建议</span></div>
            <div class="mw-life-grid" data-mw-life-body>${morrowLifeHTML(v)}</div>
          </section>
          </div>
          </div>

          <footer class="mw-foot">
            <div class="mw-foot-main">
              <span><i class="mw-status-dot"></i><span data-mw-source>${esc(v.sourceText)}</span><span>·</span><span data-mw-updated>${esc(v.updatedText)}</span></span>
              <span class="mw-foot-right" data-mw-extra>${esc(v.extra)}</span>
            </div>
            <p class="mw-foot-note">数值天气数据来自 Open-Meteo 实时接口 · 请求按需精简为近 3 天逐小时与 3 小时分钟级窗口，主天气先到先显示 · 生活指数与建议按实时天气规则生成，仅供参考</p>
          </footer>
        </div>
        <nav class="mw-dock" aria-label="天气页面导航">
          <button class="mw-dock-btn" type="button" data-mw-act="open-share" title="分享天气" aria-label="分享天气">${icon('share')}</button>
          <div class="mw-dots" role="tablist" aria-label="页面分区">${morrowDotsHTML()}</div>
          <button class="mw-dock-btn" type="button" data-mw-act="scroll-top" title="回到顶部" aria-label="回到顶部">${icon('home')}</button>
        </nav>
        <div class="mw-modal" data-mw-modal aria-hidden="true" role="dialog" aria-modal="true" aria-label="天气详情">
          <div class="mw-modal-panel" data-mw-modal-panel></div>
        </div>
        <div class="mw-picker" data-mw-picker aria-hidden="true" role="dialog" aria-modal="true" aria-label="城市与全国天气">
          <div class="mw-picker-panel">
            <div class="mw-pk-head">
              <div class="mw-pk-tabs" role="tablist" aria-label="视图">
                <button class="mw-pk-tab is-active" type="button" role="tab" aria-selected="true" data-mw-pk-tab="city">全部城市</button>
                <button class="mw-pk-tab" type="button" role="tab" aria-selected="false" data-mw-pk-tab="live">全国实时</button>
              </div>
              <button class="mw-pk-close" type="button" data-mw-act="picker-close" aria-label="关闭">${icon('close')}</button>
            </div>
            <div class="mw-pk-pane mw-pk-city-pane" data-mw-pane="city">
              <div class="mw-pk-search">
                ${icon('search')}
                <input type="search" data-mw-pk-search placeholder="搜索全国城市、区县，或拼音，如 xingtai" autocomplete="off" spellcheck="false" aria-label="搜索城市">
                <button class="mw-pk-clear" type="button" data-mw-act="search-clear" aria-label="清空搜索" hidden>${icon('close')}</button>
              </div>
              <div class="mw-pk-quick" data-mw-pk-quick></div>
              <div class="mw-pk-cols" data-mw-pk-cols>
                <div class="mw-pk-provs" data-mw-pk-provs role="listbox" aria-label="省份"></div>
                <div class="mw-pk-list" data-mw-pk-list></div>
              </div>
              <div class="mw-pk-results" data-mw-pk-results hidden></div>
            </div>
            <div class="mw-pk-pane mw-pk-live-pane" data-mw-pane="live" hidden>
              <div class="mw-live-top">
                <div class="mw-live-title"><b>全国实时天气</b><small data-mw-live-status>正在准备全国天气数据…</small></div>
                <button class="mw-pk-refresh" type="button" data-mw-act="live-refresh">${icon('refresh')}<span>刷新</span></button>
              </div>
              <div class="mw-pk-search mw-live-search">
                ${icon('search')}
                <input type="search" data-mw-live-filter placeholder="筛选城市或省份，如 河北 / xingtai" autocomplete="off" spellcheck="false" aria-label="筛选城市">
              </div>
              <div class="mw-live-bar" data-mw-live-bar hidden><i data-mw-live-bar-fill></i></div>
              <div class="mw-live-board" data-mw-live-board></div>
            </div>
          </div>
        </div>
        <div class="mw-loading" data-mw-loading${morrowData ? ' hidden' : ''} role="status" aria-live="polite">
          <span class="mw-loading-ring" aria-hidden="true"></span>
          <b data-mw-loading-title>正在获取实时天气…</b>
          <p data-mw-loading-sub>正在连接 Open-Meteo 实时观测与预报数据</p>
          <button type="button" data-mw-act="refresh" data-mw-loading-retry hidden>${icon('refresh')}<span>重新获取</span></button>
        </div>
      </div>`;
  }

  function mountMorrow(el, win) {
    const root = $('.mw-app', el);
    if (!root) return;
    morrowRoot = root;
    morrowNodes = cacheMorrowNodes(root);
    morrowPickerOpen = false;
    morrowPickerTab = 'city';
    morrowModalType = '';
    /* —— 折线图横向滑动：鼠标拖拽 / 滚轮横移 / 边缘渐隐提示 —— */
    const dragState = { el: null, id: 0, x: 0, left: 0, moved: false, suppressUntil: 0 };
    const scrollHostOf = (t) => (t instanceof Element ? t.closest('.mw-hour-scroll,.mw-week-scroll') : null);
    const updateScrollHint = (el) => {
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      el.classList.toggle('is-scrollable', max > 2);
      el.classList.toggle('can-left', max > 2 && el.scrollLeft > 2);
      el.classList.toggle('can-right', max > 2 && el.scrollLeft < max - 2);
    };
    const syncHints = () => {
      if (!root.isConnected) return;
      root.querySelectorAll('.mw-hour-scroll,.mw-week-scroll').forEach(updateScrollHint);
    };
    morrowScrollHints = syncHints;
    let hintRaf = 0;
    const scheduleHints = () => {
      if (hintRaf) return;
      hintRaf = requestAnimationFrame(() => { hintRaf = 0; syncHints(); });
    };
    const onHintScroll = (e) => { const h = scrollHostOf(e.target); if (h) updateScrollHint(h); };
    const onDragDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const host = scrollHostOf(e.target);
      if (!host || host.scrollWidth - host.clientWidth <= 2) return;
      dragState.el = host; dragState.id = e.pointerId; dragState.x = e.clientX; dragState.left = host.scrollLeft; dragState.moved = false;
    };
    const onDragMove = (e) => {
      const host = dragState.el;
      if (!host || e.pointerId !== dragState.id) return;
      const dx = e.clientX - dragState.x;
      if (!dragState.moved && Math.abs(dx) > 5) {
        dragState.moved = true;
        host.classList.add('is-dragging');
        try { host.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (!dragState.moved) return;
      e.preventDefault();
      host.scrollLeft = dragState.left - dx;
    };
    const endScrollDrag = (e) => {
      const host = dragState.el;
      if (!host) return;
      if (e && e.pointerId !== undefined && e.pointerId !== dragState.id) return;
      host.classList.remove('is-dragging');
      if (dragState.moved) dragState.suppressUntil = Date.now() + 80;
      dragState.el = null;
    };
    const onClickSuppress = (e) => {
      if (Date.now() >= dragState.suppressUntil) return;
      const host = scrollHostOf(e.target);
      if (host) { e.preventDefault(); e.stopPropagation(); }
    };
    const onChartWheel = (e) => {
      if (e.ctrlKey) return;
      const host = scrollHostOf(e.target);
      if (!host) return;
      if (host.scrollWidth - host.clientWidth <= 2) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && Math.abs(e.deltaY) > 0) {
        const dy = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * host.clientWidth : e.deltaY;
        host.scrollLeft += dy;
        e.preventDefault();
      }
    };
    root.addEventListener('scroll', onHintScroll, true);
    root.addEventListener('pointerdown', onDragDown);
    document.addEventListener('pointermove', onDragMove, { passive: false });
    document.addEventListener('pointerup', endScrollDrag);
    document.addEventListener('pointercancel', endScrollDrag);
    root.addEventListener('click', onClickSuppress, true);
    root.addEventListener('wheel', onChartWheel, { passive: false });
    let hintRO = null;
    if (typeof ResizeObserver !== 'undefined') { hintRO = new ResizeObserver(scheduleHints); hintRO.observe(root); }
    scheduleHints();
    morrowLastLifeKey = '';
    ensureMorrowData();
    syncMorrowUI();
    /* 懒加载：只有真正打开 Morrow 时才发起网络请求；缓存超过 3 分钟也会在打开时自动刷新 */
    const cacheStale = morrowSource === 'cache' && Date.now() - (+((morrowData && morrowData.fetchedAt) || 0)) > 3 * 60 * 1000;
    if ((!morrowData || cacheStale) && !morrowLoading) fetchMorrow(morrowState.city, { manual: false });
    startMorrowFx(root);
    if (morrowLastView) updateMorrowFxScene(root, morrowLastView);
    updateMorrowLiveChrome();
    const n = morrowNodes;
    root.addEventListener('click', (e) => {
      if (morrowRoot !== root) return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (n.modal && target === n.modal) { closeMorrowModal(); return; }
      if (n.picker && target === n.picker) { closeMorrowPicker(true); return; }
      const dot = target.closest('[data-mw-dot]');
      if (dot && root.contains(dot)) { morrowScrollToSection(dot.dataset.mwDot); return; }
      const lifeBtn = target.closest('[data-mw-life]');
      if (lifeBtn && root.contains(lifeBtn)) { morrowLastLifeKey = lifeBtn.dataset.mwLife; openMorrowModal('life'); return; }
      const dayBtn = target.closest('[data-mw-day]');
      if (dayBtn && root.contains(dayBtn)) { selectMorrowDay(dayBtn.dataset.mwDay); return; }
      const pick = target.closest('[data-mw-pick]');
      if (pick && root.contains(pick)) { pickMorrowCity(pick.dataset.mwPick); return; }
      const prov = target.closest('[data-mw-prov]');
      if (prov && root.contains(prov)) {
        morrowPickerProv = prov.dataset.mwProv;
        if (n.pkSearch && n.pkSearch.value) { n.pkSearch.value = ''; }
        renderMorrowCityList();
        return;
      }
      const tab = target.closest('[data-mw-pk-tab]');
      if (tab && root.contains(tab)) { switchMorrowPickerTab(tab.dataset.mwPkTab); return; }
      const bandTab = target.closest('[data-mw-band-days]');
      if (bandTab && root.contains(bandTab)) {
        const d = Number(bandTab.dataset.mwBandDays);
        if (d === 3 || d === 7 || d === 14) {
          morrowBandDays = d;
          try { localStorage.setItem(MORROW_BAND_KEY, String(d)); } catch (err) {}
          const host = n.modalPanel ? $('[data-mw-band]', n.modalPanel) : null;
          if (host && morrowLastView) {
            host.outerHTML = morrowBandHTML(morrowLastView);
            const nb = n.modalPanel ? $('[data-mw-band-days="' + d + '"]', n.modalPanel) : null;
            if (nb) { try { nb.focus({ preventScroll: true }); } catch (err) {} }
          }
        }
        return;
      }
      const actEl = target.closest('[data-mw-act]');
      if (!actEl || !root.contains(actEl)) return;
      const act = actEl.dataset.mwAct;
      if (act === 'city-toggle') openMorrowPicker('city');
      else if (act === 'live-open') openMorrowPicker('live');
      else if (act === 'picker-close') closeMorrowPicker(true);
      else if (act === 'refresh' && !morrowLoading) fetchMorrow(morrowState.city, { manual: true });
      else if (act === 'live-refresh' && !morrowLiveLoading) fetchMorrowLive(true);
      else if (act === 'search-clear') {
        if (n.pkSearch) { n.pkSearch.value = ''; try { n.pkSearch.focus({ preventScroll: true }); } catch (err) {} }
        renderMorrowCityList();
      }
      else if (act === 'open-aqi') openMorrowModal('aqi');
      else if (act === 'open-sun') openMorrowModal('sun');
      else if (act === 'open-more') openMorrowModal('more');
      else if (act === 'open-share') openMorrowModal('share');
      else if (act === 'open-menu') openMorrowModal('menu');
      else if (act === 'modal-close') closeMorrowModal();
      else if (act === 'scroll-top') morrowScrollToTop();
      else if (act === 'copy-share') { if (morrowLastView) morrowCopyText(morrowLastView.shareText); }
      else if (act === 'copy-link') morrowCopyText(location.href);
      else if (act === 'share-native') {
        if (morrowLastView && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          try {
            const p = navigator.share({ title: 'Morrow 轻天气', text: morrowLastView.shareText });
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (err) {}
        }
      }
      else if (act === 'menu-city') { closeMorrowModal(); openMorrowPicker('city'); }
      else if (act === 'menu-live') { closeMorrowModal(); openMorrowPicker('live'); }
      else if (act === 'menu-refresh') { closeMorrowModal(); if (!morrowLoading) fetchMorrow(morrowState.city, { manual: true }); }
    });
    root.addEventListener('input', (e) => {
      if (morrowRoot !== root) return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.matches('[data-mw-pk-search]')) {
        renderMorrowCityList();
      } else if (t.matches('[data-mw-live-filter]')) {
        paintMorrowLiveBoard();
      }
    });
    root.addEventListener('keydown', (e) => {
      if (morrowRoot !== root) return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (e.key === 'Enter' && !e.isComposing && t.matches('[data-mw-pk-search]')) {
        if (morrowPickerResults.length) { e.preventDefault(); pickMorrowCity(morrowPickerResults[0].key); }
      }
    });
    const scrollEl = $('.mw-scroll', root);
    const onScroll = () => scheduleMorrowScrollSpy();
    if (scrollEl) scrollEl.addEventListener('scroll', onScroll, { passive: true });
    const onDocKey = (ev) => {
      if (ev.key !== 'Escape' || morrowRoot !== root) return;
      if (morrowModalType) { ev.preventDefault(); closeMorrowModal(); return; }
      if (morrowPickerOpen) { ev.preventDefault(); closeMorrowPicker(true); }
    };
    document.addEventListener('keydown', onDocKey);
    scheduleMorrowScrollSpy();
    morrowAutoTimer = setInterval(() => {
      if (morrowRoot !== root) return;
      if (typeof document !== 'undefined' && document.visibilityState && document.visibilityState !== 'visible') return;
      if (morrowPickerOpen && morrowPickerTab === 'live' && !morrowLiveLoading && Date.now() - morrowState.live.ts >= MORROW_LIVE_TTL) fetchMorrowLive(false);
    }, 60000);
    /* 全国实时天气改为真正点开「全国」面板时再加载，避免首次打开 Morrow 就并发上百个请求 */
    if (morrowPickerOpen && morrowPickerTab === 'live' && Date.now() - morrowState.live.ts >= MORROW_LIVE_TTL) setTimeout(() => { if (morrowRoot === root && !morrowLiveLoading) fetchMorrowLive(false); }, 60);
    win._cleanup = () => {
      document.removeEventListener('keydown', onDocKey);
      root.removeEventListener('scroll', onHintScroll, true);
      root.removeEventListener('pointerdown', onDragDown);
      document.removeEventListener('pointermove', onDragMove);
      document.removeEventListener('pointerup', endScrollDrag);
      document.removeEventListener('pointercancel', endScrollDrag);
      root.removeEventListener('click', onClickSuppress, true);
      root.removeEventListener('wheel', onChartWheel);
      if (hintRaf) { cancelAnimationFrame(hintRaf); hintRaf = 0; }
      if (hintRO) { try { hintRO.disconnect(); } catch (err) {} hintRO = null; }
      if (morrowScrollHints === syncHints) morrowScrollHints = null;
      if (scrollEl) scrollEl.removeEventListener('scroll', onScroll);
      if (morrowAutoTimer) { clearInterval(morrowAutoTimer); morrowAutoTimer = 0; }
      if (morrowBootTimer) { clearTimeout(morrowBootTimer); morrowBootTimer = 0; }
      if (morrowSwapTimer) { clearTimeout(morrowSwapTimer); morrowSwapTimer = 0; }
      if (morrowScrollSpyRaf) { cancelAnimationFrame(morrowScrollSpyRaf); morrowScrollSpyRaf = 0; }
      stopMorrowFx(root);
      if (morrowLiveRaf) { cancelAnimationFrame(morrowLiveRaf); morrowLiveRaf = 0; }
      cancelMorrowLive();
      morrowReqSeq += 1;
      morrowAbortForecast();
      morrowAirSeq += 1; morrowAbortAir(); morrowAirLoading = false;
      morrowFetchStage = '';
      morrowLoading = false;
      morrowPickerOpen = false;
      morrowModalType = '';
      morrowLastLifeKey = '';
      if (morrowRoot === root) { morrowRoot = null; morrowNodes = null; morrowLastView = null; }
    };
  }
  function initMorrow() {
    /* 启动阶段只读取本地缓存，不发起任何网络请求；Morrow 首次打开时才按需拉取实时天气 */
    const geoValid = !!morrowGeoEntryFrom(morrowState.geo);
    if (prefs.geoEnabled) {
      if (geoValid) {
        if (morrowState.city !== 'geo') {
          if (MORROW_ENTRY_MAP[morrowState.city]) morrowState.prevCity = morrowState.city;
          morrowState.city = 'geo';
          saveMorrowState();
        }
      } else {
        prefs.geoEnabled = false; savePrefs();
        if (morrowState.city === 'geo') {
          morrowState.city = (morrowState.prevCity && MORROW_ENTRY_MAP[morrowState.prevCity]) ? morrowState.prevCity : MORROW_DEFAULT_CITY;
          saveMorrowState();
        }
      }
    } else if (morrowState.city === 'geo') {
      morrowState.city = (morrowState.prevCity && MORROW_ENTRY_MAP[morrowState.prevCity]) ? morrowState.prevCity : MORROW_DEFAULT_CITY;
      saveMorrowState();
    }
    ensureMorrowData();
    try { syncWidgetWeather(); } catch (err) {}
    try { syncGeoStatusUI(); } catch (err) {}
  }

