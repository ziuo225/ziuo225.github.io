  /* =========================================================
     Pulse 代码片段库 · live snippets app
     ========================================================= */
  const PULSE_KEY = 'zjs-win11-pulse';
  const PULSE_LANGS = {
    js: { label: 'JavaScript', short: 'JS' },
    css: { label: 'CSS', short: 'CSS' },
    html: { label: 'HTML', short: 'HTML' },
    sh: { label: '终端', short: 'SH' }
  };
  const PULSE_LANG_ORDER = ['js', 'css', 'html', 'sh'];
  const PULSE_SEED = [
    {
      id: 'pu-debounce', title: '防抖 debounce', lang: 'js', tags: ['函数', '性能'], fav: true, copies: 12,
      note: '把连续触发合并成最后一次，适合搜索联想、窗口缩放这类高频事件。',
      code: `function debounce(fn, wait = 300) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, wait);
  };
}

// 用法
const onInput = debounce((e) => {
  console.log('搜索：', e.target.value);
}, 400);`
    },
    {
      id: 'pu-throttle', title: '节流 throttle', lang: 'js', tags: ['函数', '性能'], fav: false, copies: 6,
      note: '保证一段时间内最多执行一次，适合滚动监听、拖拽和按钮防连点。',
      code: `function throttle(fn, interval = 200) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last < interval) return;
    last = now;
    fn.apply(this, args);
  };
}

// 用法
window.addEventListener('scroll', throttle(() => {
  console.log('当前滚动位置：', window.scrollY);
}, 150));`
    },
    {
      id: 'pu-format-date', title: '格式化日期', lang: 'js', tags: ['日期', '工具'], fav: true, copies: 9,
      note: '把 Date 转成 “YYYY-MM-DD HH:mm” 这样的常用格式，补零交给 padStart。',
      code: `function formatDate(date = new Date(), withTime = true) {
  const d = date instanceof Date ? date : new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  const day = [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');

  if (!withTime) return day;
  return day + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

formatDate();                 // '2026-12-26 10:30'
formatDate(new Date(), false); // '2026-12-26'`
    },
    {
      id: 'pu-unique', title: '数组去重', lang: 'js', tags: ['数组'], fav: false, copies: 4,
      note: '基础类型用 Set 一行搞定；对象数组按某个字段去重可以用 Map。',
      code: `const unique = (list) => [...new Set(list)];

// 对象数组：按 id 去重，保留第一次出现的项
const uniqueBy = (list, key) => {
  const map = new Map();
  list.forEach((item) => {
    if (!map.has(item[key])) map.set(item[key], item);
  });
  return [...map.values()];
};

unique([1, 2, 2, 3]); // [1, 2, 3]`
    },
    {
      id: 'pu-storage', title: '本地存储读写', lang: 'js', tags: ['存储', '工具'], fav: false, copies: 3,
      note: '给 localStorage 包一层，读写时自动处理 JSON 和异常，避免隐私模式下报错。',
      code: `const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }
};

store.set('theme', { mode: 'dusk' });
store.get('theme', { mode: 'light' });`
    },
    {
      id: 'pu-deep-clone', title: '深拷贝 deepClone', lang: 'js', tags: ['对象', '工具'], fav: false, copies: 7,
      note: '支持循环引用、Date 与 RegExp；现代浏览器也可以直接用 structuredClone。',
      code: `function deepClone(value, cache = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return new Date(value);
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (cache.has(value)) return cache.get(value);

  const copy = Array.isArray(value) ? [] : {};
  cache.set(value, copy);
  for (const key in value) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      copy[key] = deepClone(value[key], cache);
    }
  }
  return copy;
}

const copy = deepClone({ a: 1, list: [1, 2, 3] });`
    },
    {
      id: 'pu-flatten', title: '数组扁平化 flatten', lang: 'js', tags: ['数组', '工具'], fav: false, copies: 5,
      note: 'flat(Infinity) 一行展开任意深度；下面也附了不依赖 flat 的手写版本。',
      code: `// 一行：Infinity 表示展开任意深度
const flatten = (list) => list.flat(Infinity);

// 手写实现
function flattenDeep(list) {
  return list.reduce((acc, item) => {
    return acc.concat(Array.isArray(item) ? flattenDeep(item) : item);
  }, []);
}

flatten([1, [2, [3, [4]]]]); // [1, 2, 3, 4]`
    },
    {
      id: 'pu-group-by', title: '数组分组 groupBy', lang: 'js', tags: ['数组', '对象'], fav: false, copies: 4,
      note: '支持传字段名或函数，把列表按规则聚合成“键 → 数组”的对象。',
      code: `function groupBy(list, keyFn) {
  return list.reduce((acc, item) => {
    const key = typeof keyFn === 'function' ? keyFn(item) : item[keyFn];
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
}

groupBy(['one', 'two', 'three'], (s) => s.length);
// { '3': ['one', 'two'], '5': ['three'] }`
    },
    {
      id: 'pu-shuffle', title: '打乱数组 shuffle', lang: 'js', tags: ['数组', '随机'], fav: false, copies: 3,
      note: 'Fisher–Yates 洗牌算法，每个排列出现的概率相同，且不改动原数组。',
      code: `function shuffle(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

shuffle([1, 2, 3, 4, 5]); // 随机顺序，原数组不变`
    },
    {
      id: 'pu-random', title: '随机整数 / 随机字符串', lang: 'js', tags: ['随机', '工具'], fav: false, copies: 5,
      note: 'randomInt 是闭区间 [min, max]；随机字符串默认去掉了 0/O、1/l 这类容易看错的字符。',
      code: `// [min, max] 闭区间随机整数
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function randomString(length = 8) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

randomInt(1, 10);     // 1 ~ 10 之间的整数
randomString(12);     // 例如 'k7Rm2XpQa9Ld'`
    },
    {
      id: 'pu-stats', title: '数组求和 / 平均 / 最值', lang: 'js', tags: ['数组', '数学'], fav: false, copies: 6,
      note: '最常用的四个统计函数；数组很长时 Math.max(...list) 建议改成 reduce 避免调用栈溢出。',
      code: `const sum = (list) => list.reduce((total, n) => total + n, 0);
const average = (list) => (list.length ? sum(list) / list.length : 0);
const max = (list) => Math.max(...list);
const min = (list) => Math.min(...list);

sum([1, 2, 3, 4]);      // 10
average([1, 2, 3, 4]);  // 2.5
max([1, 9, 3]);         // 9
min([1, 9, 3]);         // 1`
    },
    {
      id: 'pu-set-ops', title: '交集 / 差集 / 并集', lang: 'js', tags: ['数组'], fav: false, copies: 3,
      note: '用 Set 做集合运算，时间复杂度从 O(n²) 降到 O(n)。',
      code: `const intersect = (a, b) => a.filter((item) => new Set(b).has(item));
const difference = (a, b) => a.filter((item) => !new Set(b).has(item));
const union = (a, b) => [...new Set([...a, ...b])];

intersect([1, 2, 3], [2, 3, 4]);  // [2, 3]
difference([1, 2, 3], [2, 3, 4]); // [1]
union([1, 2], [2, 3]);            // [1, 2, 3]`
    },
    {
      id: 'pu-pick-omit', title: '对象选取字段 pick / omit', lang: 'js', tags: ['对象', '工具'], fav: false, copies: 4,
      note: '接口返回的字段太多时，用 pick 只留需要的；提交表单前用 omit 去掉不该发的字段。',
      code: `const pick = (obj, keys) => Object.fromEntries(keys.map((key) => [key, obj[key]]));

const omit = (obj, keys) => {
  const rest = { ...obj };
  keys.forEach((key) => delete rest[key]);
  return rest;
};

const user = { id: 1, name: 'Zhu', password: '***', role: 'student' };
pick(user, ['id', 'name']);        // { id: 1, name: 'Zhu' }
omit(user, ['password', 'role']);  // { id: 1, name: 'Zhu' }`
    },
    {
      id: 'pu-get-path', title: '按路径安全取值 get', lang: 'js', tags: ['对象', '工具'], fav: false, copies: 4,
      note: '像 lodash.get 一样按 "a.b.c" 取值，中途遇到 null/undefined 也不会报错。',
      code: `function get(obj, path, fallback = undefined) {
  const keys = Array.isArray(path) ? path : String(path).split('.');
  let cur = obj;
  for (const key of keys) {
    if (cur == null) return fallback;
    cur = cur[key];
  }
  return cur === undefined ? fallback : cur;
}

const data = { user: { profile: { name: 'Zhu' } } };
get(data, 'user.profile.name');        // 'Zhu'
get(data, 'user.profile.avatar', '');  // ''`
    },
    {
      id: 'pu-deep-merge', title: '对象深合并 deepMerge', lang: 'js', tags: ['对象'], fav: false, copies: 3,
      note: '用来合并配置项：普通对象递归合并，数组整体替换，避免浅合并把嵌套字段冲掉。',
      code: `function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function deepMerge(target, ...sources) {
  for (const source of sources) {
    if (!source || typeof source !== 'object') continue;
    for (const key of Object.keys(source)) {
      const a = target[key];
      const b = source[key];
      if (isPlainObject(a) && isPlainObject(b)) {
        target[key] = deepMerge({ ...a }, b);
      } else if (Array.isArray(b)) {
        target[key] = b.slice();
      } else if (b !== undefined) {
        target[key] = b;
      }
    }
  }
  return target;
}`
    },
    {
      id: 'pu-sort-by', title: '数组对象按字段排序 sortBy', lang: 'js', tags: ['数组', '排序'], fav: false, copies: 4,
      note: '不修改原数组，支持升序 asc 与降序 desc，数字和字符串都能排。',
      code: `function sortBy(list, key, order = 'asc') {
  const dir = order === 'desc' ? -1 : 1;
  return list.slice().sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === y) return 0;
    return x > y ? dir : -dir;
  });
}

const students = [{ name: 'A', score: 88 }, { name: 'B', score: 95 }];
sortBy(students, 'score', 'desc'); // B 在前`
    },
    {
      id: 'pu-list-to-tree', title: '列表转树形结构 listToTree', lang: 'js', tags: ['数组', '树'], fav: false, copies: 4,
      note: '评论区、目录、部门这类“扁平列表 → 树”的场景，一次 Map 遍历就能完成。',
      code: `function listToTree(list, idKey = 'id', parentKey = 'parentId') {
  const map = new Map(list.map((item) => [item[idKey], { ...item, children: [] }]));
  const roots = [];
  map.forEach((node) => {
    const parent = map.get(node[parentKey]);
    if (parent) parent.children.push(node);
    else roots.push(node);
  });
  return roots;
}

listToTree([
  { id: 1, parentId: 0, name: '前端' },
  { id: 2, parentId: 1, name: 'HTML' },
  { id: 3, parentId: 1, name: 'CSS' }
]);`
    },
    {
      id: 'pu-paginate', title: '分页切片 paginate', lang: 'js', tags: ['数组', '分页'], fav: false, copies: 3,
      note: '页码越界时自动收拢到合法范围，并返回总数、总页数，方便直接渲染分页器。',
      code: `function paginate(list, page = 1, pageSize = 10) {
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return {
    list: list.slice(start, start + pageSize),
    page: current,
    pageSize,
    total,
    totalPages
  };
}

paginate([1, 2, 3, 4, 5, 6, 7], 2, 3); // { list: [4, 5, 6], totalPages: 3, ... }`
    },
    {
      id: 'pu-sleep', title: '延时 sleep', lang: 'js', tags: ['异步', '工具'], fav: false, copies: 6,
      note: '把 setTimeout 包成 Promise，配合 async/await 写串行流程或做动画间隔更自然。',
      code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function run() {
  console.log('开始');
  await sleep(1000);
  console.log('1 秒后');
}

run();`
    },
    {
      id: 'pu-fetch-timeout', title: '带超时的 fetch', lang: 'js', tags: ['请求', '异步'], fav: true, copies: 5,
      note: '用 AbortController 给请求加上超时，超时后自动中止并抛出错误；非 2xx 状态也会抛错。',
      code: `async function fetchWithTimeout(url, options = {}, timeout = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const list = await fetchWithTimeout('/api/posts');`
    },
    {
      id: 'pu-retry', title: '失败自动重试 retry', lang: 'js', tags: ['请求', '异步'], fav: false, copies: 4,
      note: '最多重试 times 次，每次等待时间递增（delay × 第几次），全部失败后抛出最后一个错误。',
      code: `async function retry(fn, times = 3, delay = 600) {
  let lastError;
  for (let i = 1; i <= times; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < times) await new Promise((r) => setTimeout(r, delay * i));
    }
  }
  throw lastError;
}

const data = await retry(() => fetch('/api/data').then((r) => r.json()));`
    },
    {
      id: 'pu-run-limit', title: '并发控制 runLimit', lang: 'js', tags: ['异步', '并发'], fav: false, copies: 3,
      note: '一次只跑 limit 个任务，避免 Promise.all 瞬间发出上百个请求；结果顺序与传入顺序一致。',
      code: `async function runLimit(tasks, limit = 3) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < tasks.length) {
      const current = index++;
      results[current] = await tasks[current]();
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}

const urls = ['/a', '/b', '/c', '/d'];
const pages = await runLimit(urls.map((u) => () => fetch(u)), 2);`
    },
    {
      id: 'pu-event-emitter', title: '事件总线 EventEmitter', lang: 'js', tags: ['事件', '设计模式'], fav: false, copies: 2,
      note: '发布 / 订阅模式的极简实现：on 订阅、emit 触发、off 取消；on 返回的函数调用即可退订。',
      code: `class EventEmitter {
  constructor() {
    this.events = new Map();
  }
  on(name, handler) {
    if (!this.events.has(name)) this.events.set(name, new Set());
    this.events.get(name).add(handler);
    return () => this.off(name, handler);
  }
  off(name, handler) {
    if (this.events.get(name)) this.events.get(name).delete(handler);
  }
  emit(name, ...args) {
    const set = this.events.get(name);
    if (set) set.forEach((handler) => handler(...args));
  }
}

const bus = new EventEmitter();
const stop = bus.on('login', (user) => console.log('欢迎', user));
bus.emit('login', 'Zhu');
stop(); // 取消订阅`
    },
    {
      id: 'pu-copy-text', title: '复制到剪贴板 copyText', lang: 'js', tags: ['DOM', '工具'], fav: true, copies: 8,
      note: '优先使用 navigator.clipboard；在非 HTTPS 或旧浏览器里自动降级到 execCommand。',
      code: `async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // 旧浏览器 / 非安全上下文的降级方案
    const input = document.createElement('textarea');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand('copy');
    input.remove();
    return ok;
  }
}

await copyText('Hello, ZIUO');`
    },
    {
      id: 'pu-download-file', title: '下载文本 / 文件 downloadFile', lang: 'js', tags: ['DOM', '文件'], fav: false, copies: 5,
      note: '把字符串或 Blob 变成下载：创建一个临时 a 标签并触发点击，用完立刻释放内存。',
      code: `function downloadFile(filename, content, type = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

downloadFile('data.json', JSON.stringify({ ok: true }, null, 2), 'application/json');`
    },
    {
      id: 'pu-read-file', title: '读取本地文件 readFileText', lang: 'js', tags: ['文件', '异步'], fav: false, copies: 3,
      note: '把 <input type="file"> 选中的文件读成文本，支持指定编码；现代浏览器也可以直接用 file.text()。',
      code: `function readFileText(file, encoding = 'utf-8') {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, encoding);
  });
}

// <input type="file"> 选择文件后：
const file = input.files[0];
const text = await readFileText(file);`
    },
    {
      id: 'pu-url-params', title: 'URL 查询参数解析与更新', lang: 'js', tags: ['URL', '浏览器'], fav: false, copies: 4,
      note: '用原生 URLSearchParams 读写地址栏参数，不用手写正则；更新参数时不会刷新页面。',
      code: `// 解析：?q=react&page=2  →  { q: 'react', page: '2' }
const query = Object.fromEntries(new URLSearchParams(location.search));

// 读取单个参数（带默认值）
const page = Number(new URLSearchParams(location.search).get('page') || 1);

// 更新地址栏参数而不刷新页面
const params = new URLSearchParams(location.search);
params.set('page', '2');
params.delete('tag');
history.replaceState(null, '', location.pathname + '?' + params.toString());`
    },
    {
      id: 'pu-format-number', title: '千分位与货币格式化', lang: 'js', tags: ['格式化', '数字'], fav: false, copies: 4,
      note: 'toLocaleString 自带千分位、小数位和货币符号，比自己拼正则省事也不容易出错。',
      code: `const formatNumber = (n, digits = 0) =>
  Number(n).toLocaleString('zh-CN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });

const formatMoney = (n) =>
  Number(n).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' });

formatNumber(1234567);     // '1,234,567'
formatNumber(1234.5, 2);   // '1,234.50'
formatMoney(2999);         // '¥2,999.00'`
    },
    {
      id: 'pu-relative-time', title: '相对时间 formatRelativeTime', lang: 'js', tags: ['日期', '格式化'], fav: false, copies: 4,
      note: '把时间戳转成“刚刚 / 5 分钟前 / 3 天前”，超过 7 天直接显示日期，适合评论和动态列表。',
      code: `function formatRelativeTime(input) {
  const time = new Date(input).getTime();
  const diff = Date.now() - time;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return '刚刚';
  if (diff < hour) return Math.floor(diff / minute) + ' 分钟前';
  if (diff < day) return Math.floor(diff / hour) + ' 小时前';
  if (diff < 7 * day) return Math.floor(diff / day) + ' 天前';
  return new Date(time).toLocaleDateString('zh-CN');
}

formatRelativeTime(Date.now() - 5 * 60 * 1000); // '5 分钟前'`
    },
    {
      id: 'pu-diff-days', title: '两个日期相差天数 diffDays', lang: 'js', tags: ['日期'], fav: false, copies: 2,
      note: '先把两个时间都归零到当天 0 点再相减，避免时分秒带来的 23 / 25 小时误差。',
      code: `function diffDays(start, end = new Date()) {
  const a = new Date(start);
  const b = new Date(end);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

diffDays('2026-09-01', '2026-12-26'); // 116`
    },
    {
      id: 'pu-format-duration', title: '秒数转 mm:ss formatDuration', lang: 'js', tags: ['时间', '格式化'], fav: false, copies: 3,
      note: '番茄钟、音视频进度条都用得上：不足 1 小时只显示 mm:ss，超过 1 小时显示 h:mm:ss。',
      code: `function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? h + ':' + pad(m) + ':' + pad(s) : pad(m) + ':' + pad(s);
}

formatDuration(1500); // '25:00'
formatDuration(3725); // '1:02:05'`
    },
    {
      id: 'pu-type-of', title: '万能类型判断 typeOf', lang: 'js', tags: ['类型', '工具'], fav: false, copies: 3,
      note: 'typeof 分不清数组、null、Date；Object.prototype.toString 可以给出准确的类型名。',
      code: `const typeOf = (value) =>
  Object.prototype.toString.call(value).slice(8, -1).toLowerCase();

typeOf([]);        // 'array'
typeOf(null);      // 'null'
typeOf(new Date);  // 'date'
typeOf(123);       // 'number'

const isEmptyObject = (obj) => typeOf(obj) === 'object' && Object.keys(obj).length === 0;`
    },
    {
      id: 'pu-escape-html', title: 'HTML 转义 escapeHTML', lang: 'js', tags: ['安全', '工具'], fav: false, copies: 4,
      note: '把用户输入插进 innerHTML 之前先转义，可以挡住绝大多数 XSS 注入。',
      code: `const escapeHTML = (str) =>
  String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

escapeHTML('<img src=x onerror="alert(1)">');
// '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'`
    },
    {
      id: 'pu-uuid', title: '生成 UUID', lang: 'js', tags: ['工具'], fav: false, copies: 3,
      note: '优先使用原生 crypto.randomUUID()，老环境退回基于 Math.random 的 v4 写法。',
      code: `const uuid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });

uuid(); // 例如 '3f2c9a5e-7b1d-4c3e-9f6a-2b8d4e1c7a90'`
    },
    {
      id: 'pu-scroll-top', title: '回到顶部 / 平滑滚动', lang: 'js', tags: ['DOM', '滚动'], fav: false, copies: 3,
      note: 'window.scrollTo 配合 behavior: smooth 一行实现平滑滚动；也能让任意元素滚到视野中央。',
      code: `const scrollToTop = (smooth = true) => {
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
};

// 让某个元素滚动到视野中央
document.querySelector('#target').scrollIntoView({
  behavior: 'smooth',
  block: 'center'
});`
    },
    {
      id: 'pu-intersection', title: '元素进入视口 IntersectionObserver', lang: 'js', tags: ['DOM', '性能'], fav: false, copies: 2,
      note: '比监听 scroll 计算位置高效得多，常用于滚动显现动画、图片懒加载和曝光统计。',
      code: `const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target); // 只触发一次
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));`
    },
    {
      id: 'pu-fullscreen', title: '全屏切换 toggleFullscreen', lang: 'js', tags: ['浏览器', '工具'], fav: false, copies: 2,
      note: '同一个函数完成进入 / 退出全屏，主要看 document.fullscreenElement 是否存在。',
      code: `function toggleFullscreen(el = document.documentElement) {
  if (document.fullscreenElement) return document.exitFullscreen();
  return el.requestFullscreen();
}

button.addEventListener('click', () => toggleFullscreen());`
    },
    {
      id: 'pu-hex-rgb', title: 'HEX 与 RGB 颜色互转', lang: 'js', tags: ['颜色', '工具'], fav: false, copies: 2,
      note: '支持 #abc 简写与 #aabbcc 完整写法，返回对象方便直接拼 rgba()。',
      code: `function hexToRgb(hex) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

const rgbToHex = (r, g, b) =>
  '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');

hexToRgb('#15171b');      // { r: 21, g: 23, b: 27 }
rgbToHex(242, 243, 245);  // '#f2f3f5'`
    },
    {
      id: 'pu-pipe', title: '函数组合 pipe', lang: 'js', tags: ['函数', '工具'], fav: false, copies: 2,
      note: '把多个小函数从左到右串起来，数据像在管道里流动；相比嵌套调用更易读、易复用。',
      code: `const pipe = (...fns) => (input) => fns.reduce((value, fn) => fn(value), input);

const addTax = (n) => n * 1.13;
const round2 = (n) => Math.round(n * 100) / 100;
const format = (n) => '¥' + n;

const price = pipe(round2, addTax, round2, format);
price(99.9); // '¥112.89'`
    },
    {
      id: 'pu-once', title: '只执行一次 once', lang: 'js', tags: ['函数', '工具'], fav: false, copies: 2,
      note: '初始化逻辑、埋点上报只想跑一次时用它包一层：后续调用直接返回第一次的结果。',
      code: `function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

const init = once(() => console.log('只初始化一次'));
init();
init(); // 不会再执行`
    },
    {
      id: 'pu-range', title: '生成数字范围 range', lang: 'js', tags: ['数组', '工具'], fav: false, copies: 2,
      note: '像 Python 的 range：支持步长与倒序，生成分页页码、刻度、日期序列时很顺手。',
      code: `const range = (start, end, step = 1) => {
  const list = [];
  for (let i = start; step > 0 ? i < end : i > end; i += step) list.push(i);
  return list;
};

range(0, 10, 2); // [0, 2, 4, 6, 8]
range(5, 0, -1); // [5, 4, 3, 2, 1]`
    },
    {
      id: 'pu-flex-center', title: 'Flex 水平垂直居中', lang: 'css', tags: ['布局'], fav: true, copies: 8,
      note: '最常用的一组居中写法，配合 min-height 让内容在可视区域里居中。',
      code: `.center {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 100dvh;
}

/* 只有一行文字时，也可以直接： */
.center-text {
  display: grid;
  place-items: center;
}`
    },
    {
      id: 'pu-ellipsis', title: '单行 / 多行文本省略', lang: 'css', tags: ['排版'], fav: false, copies: 5,
      note: '单行用 text-overflow；多行用 -webkit-line-clamp，记得给容器宽度或 max-width。',
      code: `.ellipsis {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.ellipsis-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}`
    },
    {
      id: 'pu-grid-auto', title: 'Grid 自适应卡片布局', lang: 'css', tags: ['布局', 'Grid'], fav: true, copies: 7,
      note: '一行 repeat(auto-fill, minmax(…, 1fr)) 就能让卡片随容器宽度自动换行，完全不用写媒体查询。',
      code: `.cards {
  display: grid;
  /* auto-fill：空位也占列；auto-fit：把空列折叠，让卡片自动撑满 */
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.card {
  min-width: 0; /* 防止内部长文本把网格撑破 */
}`
    },
    {
      id: 'pu-layout-sidebar', title: '侧栏 + 主内容两栏布局', lang: 'css', tags: ['布局', 'Grid', '响应式'], fav: false, copies: 5,
      note: 'minmax(0, 1fr) 允许主内容区收缩，避免长代码或长单词把布局撑出横向滚动条。',
      code: `.layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  grid-template-rows: 56px minmax(0, 1fr);
  min-height: 100dvh;
}

.topbar { grid-column: 1 / -1; }
.sidebar { overflow-y: auto; }
.main { min-width: 0; overflow: auto; }

@media (max-width: 768px) {
  .layout {
    grid-template-columns: 1fr;
    grid-template-rows: 56px auto minmax(0, 1fr);
  }
}`
    },
    {
      id: 'pu-modal-center', title: '遮罩层与居中弹窗', lang: 'css', tags: ['定位', '组件'], fav: false, copies: 5,
      note: 'fixed + inset: 0 铺满屏幕，grid + place-items 居中弹窗；width: min(480px, 100%) 保证小屏不溢出。',
      code: `.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.45);
}

.modal {
  width: min(480px, 100%);
  max-height: 90dvh;
  overflow: auto;
  padding: 20px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 30px 60px -24px rgba(0, 0, 0, 0.45);
}`
    },
    {
      id: 'pu-sticky-header', title: '粘性导航栏 sticky', lang: 'css', tags: ['布局', '导航'], fav: false, copies: 4,
      note: 'sticky 需要同时写 top（或 bottom）才会生效，父级不能有 overflow: hidden；加一点毛玻璃更好看。',
      code: `.header {
  position: sticky;
  top: 0;
  z-index: 10;
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.72);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}`
    },
    {
      id: 'pu-aspect-ratio', title: '固定比例容器 aspect-ratio', lang: 'css', tags: ['布局', '图片'], fav: false, copies: 4,
      note: '视频 16:9、头像 1:1、海报 3:4 都用它，内容加载前后不会出现布局抖动。',
      code: `.video {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  background: #000;
  overflow: hidden;
}

.avatar {
  width: 64px;
  aspect-ratio: 1;
  border-radius: 50%;
  object-fit: cover;
}`
    },
    {
      id: 'pu-object-fit', title: '图片自适应裁剪 object-fit', lang: 'css', tags: ['图片', '布局'], fav: false, copies: 3,
      note: 'cover 裁切填满容器，contain 完整显示并留白；配合 object-position 决定保留哪个区域。',
      code: `.cover {
  width: 100%;
  height: 220px;
  overflow: hidden;
  border-radius: 12px;
}

.cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;      /* cover 裁切填满 / contain 完整显示 */
  object-position: center;
}`
    },
    {
      id: 'pu-gradient-text', title: '渐变文字', lang: 'css', tags: ['文字', '视觉效果'], fav: false, copies: 5,
      note: '背景渐变 + background-clip: text 把文字当作遮罩；记得写 color: transparent 和 -webkit- 前缀。',
      code: `.gradient-text {
  background: linear-gradient(90deg, #111 0%, #777 60%, #bbb 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}`
    },
    {
      id: 'pu-glass', title: '毛玻璃卡片 glassmorphism', lang: 'css', tags: ['视觉效果', '卡片'], fav: false, copies: 5,
      note: '半透明底色 + backdrop-filter 模糊 + 一条更亮的内描边，是做出“玻璃感”的三件套。',
      code: `.glass {
  background: rgba(255, 255, 255, 0.6);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow: 0 20px 40px -24px rgba(0, 0, 0, 0.35);
  border-radius: 16px;
}`
    },
    {
      id: 'pu-theme-vars', title: '主题变量与深色模式', lang: 'css', tags: ['变量', '主题', '暗色模式'], fav: false, copies: 5,
      note: '把颜色收进 CSS 变量，深色模式只需要覆盖同一组变量；color-scheme 让滚动条和表单也跟着变暗。',
      code: `:root {
  --bg: #f5f6f8;
  --text: #15171b;
  --line: rgba(0, 0, 0, 0.08);
  color-scheme: light dark;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #15171b;
    --text: #eceef1;
    --line: rgba(255, 255, 255, 0.1);
  }
}

body {
  background: var(--bg);
  color: var(--text);
}`
    },
    {
      id: 'pu-clamp-type', title: '响应式字号 clamp()', lang: 'css', tags: ['排版', '响应式'], fav: false, copies: 4,
      note: 'clamp(最小值, 推荐值, 最大值)：字号随视口平滑变化，再也不用为大标题写好几条媒体查询。',
      code: `.title {
  /* 最小 24px，随视口平滑变化，最大 48px */
  font-size: clamp(24px, 4vw + 8px, 48px);
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.text {
  font-size: clamp(14px, 1.2vw, 16px);
}`
    },
    {
      id: 'pu-reduced-motion', title: '平滑滚动与减弱动效', lang: 'css', tags: ['滚动', '无障碍'], fav: false, copies: 3,
      note: '尊重系统里的“减少动态效果”设置：动画时长压到几乎为 0，避免眩晕和不适。',
      code: `html {
  scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`
    },
    {
      id: 'pu-scrollbar', title: '自定义滚动条', lang: 'css', tags: ['滚动条', '细节'], fav: false, copies: 3,
      note: 'Firefox 用标准属性 scrollbar-width / scrollbar-color，Chrome、Edge、Safari 用 ::-webkit-scrollbar。',
      code: `.scroll-area {
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #c9ccd2 transparent;
}

/* WebKit（Chrome / Edge / Safari） */
.scroll-area::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.scroll-area::-webkit-scrollbar-thumb {
  background: #c9ccd2;
  border-radius: 99px;
}
.scroll-area::-webkit-scrollbar-track {
  background: transparent;
}`
    },
    {
      id: 'pu-hide-scrollbar', title: '隐藏滚动条但仍可滚动', lang: 'css', tags: ['滚动条', '细节'], fav: false, copies: 4,
      note: '横向标签栏、轮播列表常用：保留滑动能力，只把滚动条藏起来，视觉更干净。',
      code: `.hide-scrollbar {
  overflow: auto;
  scrollbar-width: none;     /* Firefox */
  -ms-overflow-style: none;  /* 旧版 Edge / IE */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;             /* Chrome / Safari */
}`
    },
    {
      id: 'pu-button-feedback', title: '按钮悬停与按下反馈', lang: 'css', tags: ['按钮', '交互'], fav: false, copies: 4,
      note: '悬停微微上浮、按下缩小、键盘聚焦时显示 outline；transition 让反馈更柔和。',
      code: `.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 18px;
  border: 0;
  border-radius: 10px;
  background: #15171b;
  color: #fff;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease, box-shadow 0.2s ease;
}
.btn:hover { opacity: 0.88; transform: translateY(-1px); }
.btn:active { transform: scale(0.97); }
.btn:focus-visible { outline: 2px solid #15171b; outline-offset: 2px; }`
    },
    {
      id: 'pu-skeleton', title: '骨架屏微光动画', lang: 'css', tags: ['加载', '动画'], fav: false, copies: 3,
      note: '用一条 200% 宽的渐变不断平移，模拟内容加载中的微光；再接一个 prefers-reduced-motion 兜底更完整。',
      code: `.skeleton {
  border-radius: 8px;
  background: linear-gradient(90deg, #eceef1 25%, #f7f8f9 50%, #eceef1 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}`
    },
    {
      id: 'pu-link-underline', title: '链接下划线滑入动画', lang: 'css', tags: ['链接', '动效'], fav: false, copies: 2,
      note: '用 scaleX 从右侧收起、再向左侧展开，比直接改宽度性能更好，也不会引起文字重排。',
      code: `.link {
  position: relative;
  color: inherit;
  text-decoration: none;
}
.link::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -2px;
  width: 100%;
  height: 1.5px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.25s ease;
}
.link:hover::after,
.link:focus-visible::after {
  transform: scaleX(1);
  transform-origin: left;
}`
    },
    {
      id: 'pu-grid-bg', title: '点阵 / 网格线背景', lang: 'css', tags: ['背景', '视觉效果'], fav: false, copies: 3,
      note: '不用切图，两条 radial-gradient 或 linear-gradient 就能画出自带秩序感的背景纹理。',
      code: `.dot-grid {
  background-image: radial-gradient(circle, rgba(0, 0, 0, 0.18) 1px, transparent 1px);
  background-size: 18px 18px;
}

.line-grid {
  background-image:
    linear-gradient(to right, rgba(0, 0, 0, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.06) 1px, transparent 1px);
  background-size: 24px 24px;
}`
    },
    {
      id: 'pu-html-skeleton', title: 'HTML 语义化骨架', lang: 'html', tags: ['结构'], fav: false, copies: 2,
      note: '一个页面最先写好的语义骨架：头部、导航、主内容、侧栏与页脚。',
      code: `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>页面标题</title>
</head>
<body>
  <header>...</header>
  <nav aria-label="主导航">...</nav>
  <main>
    <article>...</article>
    <aside>...</aside>
  </main>
  <footer>...</footer>
</body>
</html>`
    },
    {
      id: 'pu-head-meta', title: '常用 head 元信息（SEO / 分享）', lang: 'html', tags: ['SEO', '元信息'], fav: false, copies: 4,
      note: 'description、og 标签和 theme-color 一次配齐：搜索结果摘要、分享卡片和手机状态栏颜色都靠它们。',
      code: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>页面标题 · 站点名</title>
  <meta name="description" content="一句话说明这个页面是做什么的">
  <meta name="theme-color" content="#ffffff">

  <!-- 分享到社交平台时显示 -->
  <meta property="og:title" content="页面标题">
  <meta property="og:description" content="分享卡片上的描述">
  <meta property="og:image" content="/cover.png">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
</head>`
    },
    {
      id: 'pu-aria-button', title: '按钮与图标按钮的无障碍写法', lang: 'html', tags: ['无障碍', '按钮'], fav: false, copies: 3,
      note: '只有图标的按钮一定要有 aria-label；装饰性图标加 aria-hidden；切换状态用 aria-pressed 表达。',
      code: `<button type="button" class="btn">保存</button>

<!-- 只有图标的按钮：必须有可读的文字标签 -->
<button type="button" aria-label="关闭弹窗" title="关闭">
  <svg aria-hidden="true"><use href="#i-close"/></svg>
</button>

<!-- 切换类按钮：用 aria-pressed 表达状态 -->
<button type="button" aria-pressed="true">已收藏</button>

<!-- 提交表单用 submit，普通操作一律 type="button" -->
<form><button type="submit">提交</button></form>`
    },
    {
      id: 'pu-form-field', title: '可访问的表单字段', lang: 'html', tags: ['表单', '无障碍'], fav: false, copies: 4,
      note: 'label 的 for 关联 input 的 id，aria-describedby 把提示语挂上去；autocomplete、inputmode 让手机输入更顺手。',
      code: `<form>
  <label for="email">邮箱</label>
  <input id="email" name="email" type="email" inputmode="email"
         placeholder="you@example.com" autocomplete="email" required>
  <small id="email-tip">只用于接收回复，不会公开展示。</small>

  <label for="msg">留言</label>
  <textarea id="msg" name="msg" rows="4" maxlength="500"></textarea>

  <button type="submit">发送</button>
</form>`
    },
    {
      id: 'pu-picture', title: '响应式图片 picture', lang: 'html', tags: ['图片', '性能'], fav: false, copies: 3,
      note: '按屏幕宽度和浏览器支持自动挑选 avif / webp / jpg；写完 width 和 height 能避免加载时页面跳动。',
      code: `<picture>
  <source media="(min-width: 960px)" srcset="hero-large.avif" type="image/avif">
  <source media="(min-width: 960px)" srcset="hero-large.webp" type="image/webp">
  <source srcset="hero-small.webp" type="image/webp">
  <img src="hero.jpg" alt="描述图片内容"
       width="1200" height="630"
       loading="lazy" decoding="async">
</picture>`
    },
    {
      id: 'pu-dialog', title: '原生弹窗 dialog', lang: 'html', tags: ['组件', '弹窗'], fav: false, copies: 3,
      note: 'showModal() 自带遮罩、焦点锁定、ESC 关闭和焦点归还，比手写 div 弹窗省心很多。',
      code: `<dialog id="sheet">
  <h2>标题</h2>
  <p>原生弹窗自带遮罩、焦点管理和 ESC 关闭。</p>
  <form method="dialog">
    <button>关闭</button>
  </form>
</dialog>

<script>
  const sheet = document.getElementById('sheet');
  document.getElementById('openBtn').addEventListener('click', () => {
    sheet.showModal();
  });
<\/script>`
    },
    {
      id: 'pu-details', title: '折叠面板 details / summary', lang: 'html', tags: ['组件', '互动'], fav: false, copies: 3,
      note: '不写一行 JavaScript 就能展开 / 收起，适合 FAQ、答案和补充说明；加 open 属性默认展开。',
      code: `<details>
  <summary>什么是语义化 HTML？</summary>
  <p>用有含义的标签描述内容结构，比如 header、nav、main、article、footer。</p>
</details>

<!-- 默认展开 -->
<details open>
  <summary>更多信息</summary>
  <p>……</p>
</details>`
    },
    {
      id: 'pu-table', title: '语义化表格', lang: 'html', tags: ['表格', '无障碍'], fav: false, copies: 2,
      note: 'caption 写表名，thead / tbody 分区，th 加 scope 让读屏器知道每个单元格属于哪一行哪一列。',
      code: `<table>
  <caption>本学期课程成绩</caption>
  <thead>
    <tr>
      <th scope="col">课程</th>
      <th scope="col">学分</th>
      <th scope="col">成绩</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">网页设计</th>
      <td>3</td>
      <td>92</td>
    </tr>
    <tr>
      <th scope="row">JavaScript 基础</th>
      <td>4</td>
      <td>88</td>
    </tr>
  </tbody>
</table>`
    },
    {
      id: 'pu-git-daily', title: 'Git 日常四连', lang: 'sh', tags: ['Git', '命令'], fav: true, copies: 7,
      note: '每天都会用到的四条命令：看状态、加暂存、提交、推送。',
      code: `git status
git add .
git commit -m "feat: 完成首页布局"
git push origin main

# 提交信息常用前缀
# feat 新功能 / fix 修复 / style 样式 / docs 文档`
    },
    {
      id: 'pu-git-branch', title: 'Git 分支与合并', lang: 'sh', tags: ['Git', '分支'], fav: false, copies: 4,
      note: '新功能永远在单独分支上做：switch -c 新建并切换，合并回 main 后删掉旧分支。',
      code: `# 查看 / 切换 / 新建分支
git branch
git switch main
git switch -c feature/login

# 合并分支
git switch main
git merge feature/login

# 删除已合并的分支
git branch -d feature/login`
    },
    {
      id: 'pu-git-undo', title: 'Git 撤销与回退', lang: 'sh', tags: ['Git', '撤销'], fav: false, copies: 5,
      note: '改错了先别慌：restore 处理工作区、reset 调整提交、revert 安全地撤销已经推送的提交。',
      code: `# 放弃工作区的修改（还没 add）
git restore index.html

# 把已 add 的文件撤回暂存区
git restore --staged index.html

# 修改最近一次提交信息
git commit --amend -m "fix: 修正标题"

# 撤销最近一次提交，改动保留在暂存区
git reset --soft HEAD~1

# 撤销一次已经推送的提交（会生成新提交）
git revert <commit-id>`
    },
    {
      id: 'pu-git-stash', title: 'Git 暂存与变基整理', lang: 'sh', tags: ['Git', '进阶'], fav: false, copies: 3,
      note: '手头没改完又要切分支时用 stash；push 前用 rebase -i 把零碎提交合并成一条干净的记录。',
      code: `# 临时保存手头未完成的改动
git stash push -m "wip: 首页样式"
git stash list
git stash pop

# 用交互式变基整理最近 3 次提交
git rebase -i HEAD~3

# 把别的分支上的单个提交摘过来
git cherry-pick <commit-id>`
    },
    {
      id: 'pu-git-remote', title: 'Git 远程仓库与标签', lang: 'sh', tags: ['Git', '远程'], fav: false, copies: 3,
      note: '第一次推送要加 -u 绑定上游分支；之后 git push 就够了。发版时打一个 tag 推上去。',
      code: `git remote -v
git remote add origin git@github.com:user/repo.git

git push -u origin main
git pull --rebase origin main

# 打一个版本标签并推送
git tag v1.0.0
git push origin v1.0.0`
    },
    {
      id: 'pu-git-log', title: 'Git 查看历史与排错', lang: 'sh', tags: ['Git', '排查'], fav: false, copies: 3,
      note: '一行一条的提交图最常看；blame 查某行是谁改的，bisect 用二分法定位“是哪次提交引入了 bug”。',
      code: `# 一行一条的提交图
git log --oneline --graph --all --decorate

# 查看某次提交改了什么
git show <commit-id> --stat

# 逐行查看文件是谁改的
git blame src/main.js

# 二分查找是哪次提交引入了 bug
git bisect start
git bisect bad
git bisect good <good-commit-id>`
    },
    {
      id: 'pu-npm-daily', title: 'npm 日常命令', lang: 'sh', tags: ['npm', '包管理'], fav: false, copies: 4,
      note: 'install 装依赖、install -D 装开发依赖、run 跑脚本；outdated 和 ls 用来检查版本问题。',
      code: `# 初始化与安装
npm init -y
npm install
npm install axios
npm install -D vite

# 运行 package.json 里的脚本
npm run dev
npm run build

# 检查版本
npm outdated
npm ls --depth=0`
    },
    {
      id: 'pu-vite-new', title: '用 Vite 新建项目', lang: 'sh', tags: ['脚手架', 'Vite'], fav: false, copies: 3,
      note: '一行命令创建项目，安装依赖后 npm run dev 启动本地开发服务器，npm run build 产出 dist。',
      code: `# 创建项目（--template 可选 vanilla / vue / react）
npm create vite@latest my-app -- --template vanilla
cd my-app

# 安装依赖并启动开发服务器
npm install
npm run dev

# 构建生产版本，产物在 dist/
npm run build
npm run preview`
    },
    {
      id: 'pu-curl-debug', title: 'curl 调试接口', lang: 'sh', tags: ['HTTP', '调试'], fav: false, copies: 3,
      note: '接后端接口时最常用：-s 静默输出、-I 只看响应头、-w 打印状态码，POST 用 -H 声明 JSON。',
      code: `# GET 并格式化输出 JSON
curl -s https://api.example.com/users | python -m json.tool

# POST 发送 JSON
curl -X POST https://api.example.com/login \\
  -H "Content-Type: application/json" \\
  -d '{"name": "ZIUO", "password": "***"}'

# 只看响应头 / 状态码
curl -I https://example.com
curl -o /dev/null -s -w "%{http_code}\\n" https://example.com`
    },
    {
      id: 'pu-find-port', title: '查找文件与端口占用', lang: 'sh', tags: ['排查', '系统'], fav: false, copies: 3,
      note: 'find 按文件名找、grep -rn 搜内容（更快可以用 rg）；端口被占用时用 lsof 或 netstat 找到进程。',
      code: `# 按文件名查找
find . -name "*.html"

# 在目录内容里搜索关键字
grep -rn "TODO" src/
# 更快的选择：ripgrep
rg "debounce" src/

# 查看端口被哪个进程占用
lsof -i :3000
# Windows PowerShell 写法
netstat -ano | findstr :3000`
    },
    {
      id: 'pu-tar-zip', title: '压缩打包与解压', lang: 'sh', tags: ['文件', '压缩'], fav: false, copies: 2,
      note: 'tar 的四个参数记住顺序：c 创建、x 解压、z 走 gzip、v 显示过程、f 指定文件名。',
      code: `# tar 打包 / 解压
tar -czvf archive.tar.gz dist/
tar -xzvf archive.tar.gz

# 查看压缩包内容
tar -tzvf archive.tar.gz

# zip 打包 / 解压
zip -r archive.zip dist/
unzip archive.zip`
    }
  ];

  function pulseCloneSeed() {
    const now = Date.now();
    return PULSE_SEED.map((s, i) => ({ ...s, tags: s.tags.slice(), updatedAt: now - (PULSE_SEED.length - i) * 86400000 }));
  }
  function pulseNormalizeSnippet(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const title = String(raw.title || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const code = String(raw.code == null ? '' : raw.code).replace(/\r\n?/g, '\n').replace(/^\n+|\s+$/g, '').slice(0, 6000);
    if (!title && !code) return null;
    const tags = Array.isArray(raw.tags) ? raw.tags.map((t) => String(t).replace(/^#/, '').trim().slice(0, 10)).filter(Boolean).slice(0, 4) : [];
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 48) : 'pu-' + Math.random().toString(36).slice(2, 10),
      title: title || '未命名片段',
      lang: PULSE_LANGS[raw.lang] ? raw.lang : 'js',
      tags,
      note: String(raw.note || '').replace(/\s+/g, ' ').trim().slice(0, 160),
      code,
      fav: !!raw.fav,
      copies: Math.max(0, Math.floor(Number(raw.copies) || 0)),
      updatedAt: Number(raw.updatedAt) || Date.now()
    };
  }
  const PULSE_STATE_VERSION = 2; /* v2：内置片段由 9 条扩充到 79 条 */
  const PULSE_MAX_SNIPPETS = 300;
  function loadPulseState() {
    const fallback = { snippets: pulseCloneSeed(), selectedId: 'pu-debounce', filter: 'all' };
    try {
      const raw = localStorage.getItem(PULSE_KEY);
      if (!raw) return fallback;
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.snippets)) return fallback;
      const seen = new Set();
      let snippets = saved.snippets.map(pulseNormalizeSnippet).filter((s) => {
        if (!s) return false;
        if (seen.has(s.id)) s.id = s.id + '-' + Math.random().toString(36).slice(2, 6);
        seen.add(s.id);
        return true;
      }).slice(0, PULSE_MAX_SNIPPETS);
      if (!snippets.length) return fallback;
      /* 旧版存档（v1）：把新增的内置片段按 id 合并进来；已有的条目和用户自建的片段原样保留 */
      if ((Number(saved.v) || 1) < PULSE_STATE_VERSION) {
        const additions = pulseCloneSeed().filter((s) => !seen.has(s.id));
        if (additions.length) snippets = additions.concat(snippets);
      }
      const filter = saved.filter === 'fav' || PULSE_LANGS[saved.filter] ? saved.filter : 'all';
      const selectedId = snippets.some((s) => s.id === saved.selectedId) ? saved.selectedId : snippets[0].id;
      return { snippets, selectedId, filter };
    } catch (err) { return fallback; }
  }
  let pulseState = loadPulseState();
  let pulseRoot = null;
  let pulsePalette = null;        /* { query, active } | null */
  let pulseDialog = null;         /* { mode, id, lang, title, tags, code, note } | null */
  let pulsePendingDelete = '';
  let pulseMenuOpen = false;

  function savePulseState() {
    try {
      localStorage.setItem(PULSE_KEY, JSON.stringify({ v: PULSE_STATE_VERSION, snippets: pulseState.snippets, selectedId: pulseState.selectedId, filter: pulseState.filter }));
    } catch (err) {}
  }
  function pulseVisible() {
    const f = pulseState.filter;
    if (f === 'fav') return pulseState.snippets.filter((s) => s.fav);
    if (PULSE_LANGS[f]) return pulseState.snippets.filter((s) => s.lang === f);
    return pulseState.snippets;
  }
  function pulseCurrent() {
    const list = pulseVisible();
    return list.find((s) => s.id === pulseState.selectedId) || list[0] || null;
  }
  function pulseFilterLabel() {
    const f = pulseState.filter;
    if (f === 'fav') return '我的收藏';
    if (PULSE_LANGS[f]) return PULSE_LANGS[f].label;
    return '全部片段';
  }

  /* ---------- tiny monochrome syntax highlighter ---------- */
  const PULSE_TOKEN_RE = {
    js: /(\/\/.*$|\/\*.*?\*\/|`[^`]*`|'[^']*'|"[^"]*"|\b\d+(?:\.\d+)?\b|\b(?:const|let|var|function|return|if|else|for|while|of|in|new|this|async|await|try|catch|finally|throw|null|true|false|undefined|export|default|import|from|typeof|instanceof|class|extends|super|constructor|switch|case|break|continue|delete|void|static|yield)\b)/g,
    css: /(\/\*.*?\*\/|'[^']*'|"[^"]*"|#[0-9a-fA-F]{3,8}\b|@[\w-]+|[\w-]+(?=\s*:)|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|dvh|svh|s|ms|deg|fr)?\b)/g,
    html: /(<!--.*?-->|<\/?[a-zA-Z][\w-]*|\/?>|"[^"]*"|'[^']*'|[a-zA-Z-]+(?==))/g,
    sh: /(#.*$|'[^']*'|"[^"]*"|(?:^|\s)(?:git|cd|npm|npx|node|ls|echo|mkdir|curl|python|find|grep|rg|tar|zip|unzip|lsof|netstat)(?=\s|$)|--?[\w-]+)/g
  };
  const PULSE_TOKEN_CLASS = {
    js: (t) => (t.startsWith('//') || t.startsWith('/*')) ? 'com' : (t[0] === "'" || t[0] === '"' || t[0] === '`') ? 'str' : /^\d/.test(t) ? 'num' : 'kw',
    css: (t) => t.startsWith('/*') ? 'com' : (t[0] === "'" || t[0] === '"') ? 'str' : (t.startsWith('#') || t.startsWith('@')) ? 'kw' : /^[-\d.]/.test(t) && /\d/.test(t) ? 'num' : 'prop',
    html: (t) => t.startsWith('<!--') ? 'com' : (t[0] === '"' || t[0] === "'") ? 'str' : (t[0] === '<' || t[0] === '/' || t === '>') ? 'tag' : 'attr',
    sh: (t) => t.trim().startsWith('#') ? 'com' : (t[0] === "'" || t[0] === '"') ? 'str' : t.trim().startsWith('-') ? 'flag' : 'kw'
  };
  function pulseHighlight(raw, lang) {
    const re = PULSE_TOKEN_RE[lang] || PULSE_TOKEN_RE.js;
    const cls = PULSE_TOKEN_CLASS[lang] || PULSE_TOKEN_CLASS.js;
    re.lastIndex = 0;
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(raw))) {
      if (!m[0]) { re.lastIndex += 1; continue; }
      if (m.index > last) out += esc(raw.slice(last, m.index));
      out += '<span class="pu-t-' + cls(m[0]) + '">' + esc(m[0]) + '</span>';
      last = m.index + m[0].length;
    }
    if (last < raw.length) out += esc(raw.slice(last));
    return out;
  }
  function pulseCodeHTML(code, lang) {
    const lines = String(code || '').split('\n');
    return lines.map((line, i) => `<div class="pu-line"><em>${i + 1}</em><code>${line ? pulseHighlight(line, lang) : ' '}</code></div>`).join('');
  }
  function pulsePreview(code) {
    const lines = String(code || '').split('\n').map((l) => l.trim());
    const line = lines.find((l) => l && !l.startsWith('//') && !l.startsWith('/*') && !l.startsWith('*') && !l.startsWith('#') && !l.startsWith('<!--')) || '';
    return line.replace(/\s+/g, ' ').slice(0, 64);
  }

  /* ---------- render ---------- */
  function pulseSideHTML() {
    const all = pulseState.snippets.length;
    const favs = pulseState.snippets.filter((s) => s.fav).length;
    const langBtn = (id) => {
      const L = PULSE_LANGS[id];
      const count = pulseState.snippets.filter((s) => s.lang === id).length;
      return `<button class="pu-navbtn${pulseState.filter === id ? ' is-active' : ''}" type="button" data-pu-filter="${id}"><span class="pu-langdot" data-lang="${id}">${esc(L.short)}</span><span>${esc(L.label)}</span><em>${count}</em></button>`;
    };
    return `<aside class="pu-side" aria-label="片段筛选">
      <div class="pu-side-title">片段库</div>
      <nav class="pu-nav">
        <button class="pu-navbtn${pulseState.filter === 'all' ? ' is-active' : ''}" type="button" data-pu-filter="all"><span class="pu-navic">${icon('layers')}</span><span>全部片段</span><em>${all}</em></button>
        <button class="pu-navbtn${pulseState.filter === 'fav' ? ' is-active' : ''}" type="button" data-pu-filter="fav"><span class="pu-navic">${icon('star')}</span><span>我的收藏</span><em>${favs}</em></button>
      </nav>
      <div class="pu-side-title">按语言</div>
      <nav class="pu-nav">${PULSE_LANG_ORDER.map(langBtn).join('')}</nav>
      <div class="pu-side-foot"><b><i></i>本地自动保存</b><span>共 ${all} 条片段 · 只存在这台设备</span></div>
    </aside>`;
  }
  function pulseChipsHTML() {
    const all = pulseState.snippets.length;
    const favs = pulseState.snippets.filter((s) => s.fav).length;
    const chip = (id, label, count) => `<button class="pu-chip${pulseState.filter === id ? ' is-active' : ''}" type="button" data-pu-filter="${id}">${esc(label)} ${count}</button>`;
    return `<div class="pu-chips" aria-label="筛选片段">${chip('all', '全部', all)}${chip('fav', '收藏', favs)}${PULSE_LANG_ORDER.map((id) => chip(id, PULSE_LANGS[id].short, pulseState.snippets.filter((s) => s.lang === id).length)).join('')}</div>`;
  }
  function pulseListHTML() {
    const list = pulseVisible();
    if (!list.length) {
      const isFav = pulseState.filter === 'fav';
      return `<div class="pu-listempty">${icon(isFav ? 'star' : 'search')}<b>${isFav ? '还没有收藏的片段' : '这里还没有片段'}</b><span>${isFav ? '打开任意片段，点击右上角的星标就能收藏它。' : '点击右上角「新建片段」添加第一条。'}</span></div>`;
    }
    const cur = pulseCurrent();
    return list.map((s) => {
      const active = !!(cur && cur.id === s.id);
      const lang = PULSE_LANGS[s.lang] || PULSE_LANGS.js;
      return `<button class="pu-item${active ? ' is-active' : ''}${s.fav ? ' is-fav' : ''}" type="button" data-pu-pick="${esc(s.id)}"${active ? ' aria-current="true"' : ''}>
        <span class="pu-item-top"><span class="pu-item-title">${esc(s.title)}</span><span class="pu-item-star">${icon('star')}</span></span>
        <span class="pu-item-prev">${esc(pulsePreview(s.code)) || '…'}</span>
        <span class="pu-item-meta"><span class="pu-tag is-lang">${esc(lang.short)}</span><span class="pu-item-tags">${esc(s.tags.join(' · ') || lang.label)}</span></span>
      </button>`;
    }).join('');
  }
  function pulseDetailHTML() {
    const s = pulseCurrent();
    if (!s) {
      const isFav = pulseState.filter === 'fav';
      return `<section class="pu-detail" aria-label="片段内容"><div class="pu-empty"><span class="pu-empty-ic">${icon('code')}</span><b>${isFav ? '收藏夹是空的' : '这里还没有片段'}</b><p>${isFav ? '打开任意片段，点击右上角的星标就能收藏它。' : '写一条最常用的代码片段，下次不用再翻聊天记录。'}</p><button class="pu-copy" type="button" data-pu-act="new">${icon('plus')}<span>新建片段</span></button></div></section>`;
    }
    const lang = PULSE_LANGS[s.lang] || PULSE_LANGS.js;
    const confirming = pulsePendingDelete === s.id;
    const tags = s.tags.length ? `<span class="pu-dot"></span>${s.tags.map((t) => `<span class="pu-tag">${esc(t)}</span>`).join('')}` : '';
    const acts = confirming
      ? `<span class="pu-confirm">删除这个片段？<button class="pu-mini" type="button" data-pu-act="del-no">取消</button><button class="pu-mini is-danger" type="button" data-pu-act="del-yes">删除</button></span>`
      : `<button class="pu-iconbtn${s.fav ? ' is-fav' : ''}" type="button" data-pu-act="fav" aria-pressed="${s.fav ? 'true' : 'false'}" title="${s.fav ? '取消收藏' : '收藏片段'}" aria-label="${s.fav ? '取消收藏' : '收藏片段'}">${icon('star')}</button>
         <button class="pu-iconbtn" type="button" data-pu-act="edit" title="编辑片段" aria-label="编辑片段">${icon('edit')}</button>
         <button class="pu-iconbtn" type="button" data-pu-act="del" title="删除片段" aria-label="删除片段">${icon('trash')}</button>
         <button class="pu-copy" type="button" data-pu-act="copy" title="复制代码">${icon('copy')}<span>复制</span></button>`;
    return `<section class="pu-detail" aria-label="片段内容">
      <header class="pu-dhead">
        <div class="pu-dtitle">
          <h2>${esc(s.title)}</h2>
          <div class="pu-dmeta"><span class="pu-tag is-lang">${esc(lang.label)}</span>${tags}<span class="pu-dot"></span><span>已复制 ${s.copies} 次</span></div>
        </div>
        <div class="pu-dacts">${acts}</div>
      </header>
      ${s.note ? `<p class="pu-note"><b>说明</b>${esc(s.note)}</p>` : ''}
      <div class="pu-code" role="region" aria-label="${esc(s.title)} 的代码" tabindex="0">${pulseCodeHTML(s.code, s.lang)}</div>
      <footer class="pu-dfoot">
        <span>${s.code.split('\n').length} 行 · ${esc(lang.label)}</span>
        <span><kbd>C</kbd>复制 <kbd>E</kbd>编辑 <kbd>F</kbd>收藏 <kbd>Ctrl K</kbd>命令面板</span>
      </footer>
    </section>`;
  }
  function pulsePaletteItems() {
    const q = (pulsePalette ? pulsePalette.query : '').trim().toLowerCase();
    const cur = pulseCurrent();
    const actions = [
      { kind: 'action', id: 'new', title: '新建片段', sub: '创建一条新的代码片段', icon: 'plus', key: 'new 新建 创建 添加' },
      { kind: 'action', id: 'copy', title: '复制当前片段', sub: cur ? cur.title : '复制选中的片段代码', icon: 'copy', key: 'copy 复制 拷贝' },
      { kind: 'action', id: 'export', title: '导出 JSON 备份', sub: `下载全部 ${pulseState.snippets.length} 条片段`, icon: 'download', key: 'export backup 导出 备份 json 下载' },
      { kind: 'action', id: 'import', title: '导入 JSON 备份', sub: '从备份文件恢复 · 会覆盖当前片段库', icon: 'upload', key: 'import restore 导入 恢复 json 上传' },
      { kind: 'action', id: 'seed', title: '恢复内置片段', sub: '补回被删的内置片段，不影响自建片段', icon: 'refresh', key: 'seed builtin 恢复 内置 重置 默认' }
    ];
    const actHits = q ? actions.filter((a) => (a.title + ' ' + a.key).toLowerCase().includes(q)) : actions;
    const hits = [];
    pulseState.snippets.forEach((s) => {
      const L = PULSE_LANGS[s.lang] || PULSE_LANGS.js;
      const titleL = s.title.toLowerCase();
      const hay = (s.title + ' ' + s.tags.join(' ') + ' ' + L.label + ' ' + L.short + ' ' + s.note + ' ' + s.code).toLowerCase();
      if (!q || hay.includes(q)) {
        const score = !q ? 0 : titleL.includes(q) ? 3 : s.tags.some((t) => t.toLowerCase().includes(q)) ? 2 : 1;
        hits.push({ kind: 'snippet', id: s.id, snippet: s, score });
      }
    });
    if (q) hits.sort((a, b) => b.score - a.score || (Number(b.snippet.fav) - Number(a.snippet.fav)) || (b.snippet.updatedAt - a.snippet.updatedAt));
    return { actions: actHits, snippets: hits.slice(0, 40) };
  }
  function pulsePaletteListHTML() {
    const { actions, snippets } = pulsePaletteItems();
    const total = actions.length + snippets.length;
    const active = Math.max(0, Math.min(pulsePalette.active || 0, total - 1));
    let idx = 0;
    let html = '';
    if (actions.length) {
      html += '<div class="pu-pal-sec">命令</div>';
      actions.forEach((a) => {
        html += `<button class="pu-pal-row${idx === active ? ' is-active' : ''}" type="button" data-pu-pal="action:${esc(a.id)}" data-pu-pal-i="${idx}"><span class="pu-pal-ic">${icon(a.icon)}</span><span class="pu-pal-copy"><b>${esc(a.title)}</b><small>${esc(a.sub)}</small></span><span class="pu-pal-kind">命令</span></button>`;
        idx += 1;
      });
    }
    if (snippets.length) {
      html += `<div class="pu-pal-sec">片段 · ${snippets.length}</div>`;
      snippets.forEach((h) => {
        const s = h.snippet;
        const L = PULSE_LANGS[s.lang] || PULSE_LANGS.js;
        html += `<button class="pu-pal-row${idx === active ? ' is-active' : ''}" type="button" data-pu-pal="snippet:${esc(s.id)}" data-pu-pal-i="${idx}"><span class="pu-pal-ic">${icon('code')}</span><span class="pu-pal-copy"><b>${esc(s.title)}</b><small>${esc(pulsePreview(s.code) || L.label)}</small></span><span class="pu-pal-kind">${esc(L.short)}</span></button>`;
        idx += 1;
      });
    }
    if (!total) html += '<div class="pu-pal-empty">没有找到匹配的片段<br>试试搜索「防抖」「flex」，或者命令「新建」。</div>';
    return html;
  }
  function pulsePaletteHTML() {
    if (!pulsePalette) return '';
    return `<div class="pu-overlay" data-pu-overlay="palette">
      <div class="pu-pal" role="dialog" aria-modal="true" aria-label="命令面板">
        <div class="pu-pal-input">${icon('search')}<input data-pu-pal-input type="text" placeholder="搜索片段标题、标签或命令…" value="${esc(pulsePalette.query)}" autocomplete="off" spellcheck="false" aria-label="搜索片段或命令"><kbd>Esc</kbd></div>
        <div class="pu-pal-list" id="puPalList">${pulsePaletteListHTML()}</div>
        <div class="pu-pal-foot"><span><kbd>↑↓</kbd>选择</span><span><kbd>Enter</kbd>确认</span><span><kbd>Esc</kbd>关闭</span></div>
      </div>
    </div>`;
  }
  function pulseDialogHTML() {
    if (!pulseDialog) return '';
    const d = pulseDialog;
    const isEdit = d.mode === 'edit';
    return `<div class="pu-overlay pu-dlg" data-pu-overlay="dialog">
      <form class="pu-dlg-card" data-pu-form novalidate role="dialog" aria-modal="true" aria-label="${isEdit ? '编辑片段' : '新建片段'}">
        <div class="pu-dlg-head"><span class="pu-mark">${icon(isEdit ? 'edit' : 'plus')}</span><b>${isEdit ? '编辑片段' : '新建片段'}</b><button class="pu-dlg-close" type="button" data-pu-act="close-dlg" aria-label="关闭">${icon('close')}</button></div>
        <div class="pu-dlg-body">
          <label class="pu-field"><span class="pu-field-label">标题<small>最多 40 字</small></span><input class="pu-input" name="title" type="text" maxlength="40" placeholder="例如：防抖 debounce" value="${esc(d.title)}" autocomplete="off"></label>
          <div class="pu-field"><span class="pu-field-label">语言</span><div class="pu-langs" role="group" aria-label="选择语言">${PULSE_LANG_ORDER.map((id) => `<button class="pu-lang${d.lang === id ? ' is-active' : ''}" type="button" data-pu-dlang="${id}" aria-pressed="${d.lang === id ? 'true' : 'false'}">${esc(PULSE_LANGS[id].label)}</button>`).join('')}</div></div>
          <label class="pu-field"><span class="pu-field-label">标签<small>用逗号或空格分隔，最多 4 个</small></span><input class="pu-input" name="tags" type="text" maxlength="60" placeholder="函数, 性能" value="${esc(d.tags)}" autocomplete="off"></label>
          <label class="pu-field"><span class="pu-field-label">代码<small>必填 · 原样保存</small></span><textarea class="pu-textarea" name="code" spellcheck="false" placeholder="在这里粘贴代码片段…">${esc(d.code)}</textarea></label>
          <label class="pu-field"><span class="pu-field-label">说明<small>选填 · 一句话写清用途</small></span><input class="pu-input" name="note" type="text" maxlength="160" placeholder="它在什么场景下好用？" value="${esc(d.note)}" autocomplete="off"></label>
        </div>
        <div class="pu-dlg-foot"><span class="pu-dlg-tip">保存后立即写入本机，不用手动同步</span><div class="pu-dlg-acts"><button class="pu-btn" type="button" data-pu-act="close-dlg">取消</button><button class="pu-btn is-primary" type="submit">${isEdit ? '保存修改' : '保存片段'}</button></div></div>
      </form>
    </div>`;
  }
  function pulseMenuHTML() {
    if (!pulseMenuOpen) return '';
    return `<div class="pu-menu" role="menu" aria-label="片段库更多操作">
      <button class="pu-menu-item" type="button" role="menuitem" data-pu-act="export">${icon('download')}<span><b>导出 JSON 备份</b><small>下载全部 ${pulseState.snippets.length} 条片段</small></span></button>
      <button class="pu-menu-item" type="button" role="menuitem" data-pu-act="import">${icon('upload')}<span><b>导入 JSON 备份</b><small>从备份恢复 · 会覆盖当前片段库</small></span></button>
      <button class="pu-menu-item" type="button" role="menuitem" data-pu-act="restore-seed">${icon('refresh')}<span><b>恢复内置片段</b><small>补回被删的内置片段，不影响自建片段</small></span></button>
    </div>`;
  }
  function renderPulse() {
    const list = pulseVisible();
    return `<div class="pu-app" data-app="pulse" tabindex="-1">
      <header class="pu-top">
        <div class="pu-brand"><span class="pu-mark">${icon('code')}</span><div class="pu-word"><b>Pulse</b><small>snippets / 代码片段库</small></div></div>
        <button class="pu-palbtn" type="button" data-pu-act="palette" aria-label="打开命令面板"><span class="pu-palbtn-ic">${icon('search')}</span><span>搜索片段或运行命令…</span><kbd>Ctrl K</kbd></button>
        <div class="pu-top-acts"><button class="pu-new" type="button" data-pu-act="new" aria-label="新建片段">${icon('plus')}<span>新建片段</span></button><div class="pu-more-wrap"><button class="pu-more-btn${pulseMenuOpen ? ' is-open' : ''}" type="button" data-pu-act="menu" aria-haspopup="menu" aria-expanded="${pulseMenuOpen ? 'true' : 'false'}" aria-label="更多操作：备份与恢复" title="备份与恢复">${icon('more')}</button>${pulseMenuHTML()}</div></div>
      </header>
      <div class="pu-body">
        ${pulseSideHTML()}
        <section class="pu-listwrap" aria-label="片段列表">
          <div class="pu-listhead"><b>${esc(pulseFilterLabel())}</b><small>${list.length} 条</small></div>
          ${pulseChipsHTML()}
          <div class="pu-list" id="puList">${pulseListHTML()}</div>
        </section>
        ${pulseDetailHTML()}
      </div>
      <input type="file" accept=".json,application/json" data-pu-import-input hidden aria-hidden="true" tabindex="-1">
      ${pulsePaletteHTML()}
      ${pulseDialogHTML()}
    </div>`;
  }
  function pulseRepaint(opts) {
    const root = pulseRoot;
    if (!root || !root.isConnected) return;
    opts = opts || {};
    const oldList = $('#puList', root);
    const listScroll = oldList ? oldList.scrollTop : 0;
    const oldCode = $('.pu-code', root);
    const codeScroll = oldCode ? oldCode.scrollTop : 0;
    root.innerHTML = renderPulse();
    const listEl = $('#puList', root);
    if (listEl) listEl.scrollTop = typeof opts.listScroll === 'number' ? opts.listScroll : listScroll;
    const codeEl = $('.pu-code', root);
    if (codeEl && !opts.resetCode) codeEl.scrollTop = codeScroll;
    if (opts.focusSel) {
      const el = $(opts.focusSel, root);
      if (el) { try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); } }
    } else if (opts.noFocus !== true) {
      try { root.focus({ preventScroll: true }); } catch (err) {}
    }
  }

  /* ---------- actions ---------- */
  function pulseSelect(id) {
    const s = pulseState.snippets.find((x) => x.id === id);
    if (!s) return;
    pulseState.selectedId = id;
    pulsePendingDelete = '';
    savePulseState();
    pulseRepaint({ resetCode: true });
    const el = pulseRoot ? $('.pu-item.is-active', pulseRoot) : null;
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (err) {} }
  }
  function pulseSetFilter(f) {
    if (!(f === 'all' || f === 'fav' || PULSE_LANGS[f])) return;
    pulseState.filter = f;
    pulsePendingDelete = '';
    savePulseState();
    pulseRepaint({ listScroll: 0 });
    const el = pulseRoot ? $('.pu-item.is-active', pulseRoot) : null;
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (err) {} }
  }
  function pulseToggleFav() {
    const s = pulseCurrent();
    if (!s) return;
    s.fav = !s.fav;
    s.updatedAt = Date.now();
    savePulseState();
    pulseRepaint();
    showToast(s.fav ? '已收藏 · ' + s.title : '已取消收藏 · ' + s.title, 1600, 'star');
  }
  function pulseCopy() {
    const s = pulseCurrent();
    if (!s) return;
    copyText(s.code);
    s.copies = (s.copies || 0) + 1;
    savePulseState();
    pulseRepaint();
    showToast('已复制 · ' + s.title, 1800, 'copy');
  }
  function pulseOpenDialog(mode) {
    const s = mode === 'edit' ? pulseCurrent() : null;
    if (mode === 'edit' && !s) return;
    pulsePalette = null;
    pulseMenuOpen = false;
    pulsePendingDelete = '';
    pulseDialog = mode === 'edit'
      ? { mode: 'edit', id: s.id, lang: s.lang, title: s.title, tags: s.tags.join(', '), code: s.code, note: s.note }
      : { mode: 'new', id: '', lang: 'js', title: '', tags: '', code: '', note: '' };
    pulseRepaint({ noFocus: true });
    const root = pulseRoot;
    const input = root ? $('.pu-dlg-card input[name="title"]', root) : null;
    if (input) { try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); } }
  }
  function pulseCloseDialog() {
    if (!pulseDialog) return;
    pulseDialog = null;
    pulseRepaint();
  }
  function pulseSaveDialog(form) {
    if (!pulseDialog || !form) return;
    const field = (name) => {
      const el = form.elements ? form.elements[name] : null;
      return el ? String(el.value || '') : '';
    };
    const title = field('title').replace(/\s+/g, ' ').trim().slice(0, 40);
    const code = field('code').replace(/\r\n?/g, '\n').replace(/^\n+|\s+$/g, '').slice(0, 6000);
    const tags = field('tags').split(/[,，、\s]+/).map((t) => t.replace(/^#/, '').trim().slice(0, 10)).filter(Boolean).filter((t, i, arr) => arr.indexOf(t) === i).slice(0, 4);
    const note = field('note').replace(/\s+/g, ' ').trim().slice(0, 160);
    if (!title) {
      showToast('先给片段起个标题', 1800, 'info');
      const el = form.elements ? form.elements['title'] : null;
      if (el) el.focus();
      return;
    }
    if (!code) {
      showToast('代码还是空的，粘贴一段再保存', 2000, 'info');
      const el = form.elements ? form.elements['code'] : null;
      if (el) el.focus();
      return;
    }
    const d = pulseDialog;
    if (d.mode === 'edit') {
      const s = pulseState.snippets.find((x) => x.id === d.id);
      if (s) { s.title = title; s.lang = PULSE_LANGS[d.lang] ? d.lang : s.lang; s.tags = tags; s.code = code; s.note = note; s.updatedAt = Date.now(); pulseState.selectedId = s.id; }
      pulseDialog = null;
      savePulseState();
      pulseRepaint({ resetCode: true });
      showToast('已保存修改 · ' + title, 1900, 'check');
    } else {
      const id = 'pu-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5);
      pulseState.snippets.unshift({ id, title, lang: PULSE_LANGS[d.lang] ? d.lang : 'js', tags, note, code, fav: false, copies: 0, updatedAt: Date.now() });
      pulseState.selectedId = id;
      pulseState.filter = 'all';
      pulseDialog = null;
      savePulseState();
      pulseRepaint({ resetCode: true, listScroll: 0 });
      showToast('已保存 · ' + title, 1900, 'check');
    }
  }
  function pulseAskDelete() {
    const s = pulseCurrent();
    if (!s) return;
    pulsePendingDelete = s.id;
    pulseRepaint({ noFocus: true, focusSel: '[data-pu-act="del-no"]' });
  }
  function pulseCancelDelete() {
    pulsePendingDelete = '';
    pulseRepaint();
  }
  function pulseConfirmDelete() {
    const s = pulseCurrent();
    if (!s || pulsePendingDelete !== s.id) return;
    const idx = pulseState.snippets.findIndex((x) => x.id === s.id);
    if (idx < 0) return;
    pulseState.snippets.splice(idx, 1);
    pulsePendingDelete = '';
    const vis = pulseVisible();
    pulseState.selectedId = vis.length ? vis[Math.min(idx, vis.length - 1)].id : '';
    savePulseState();
    pulseRepaint({ resetCode: true });
    showToast('已删除 · ' + s.title, 1800, 'trash');
  }
  /* ---------- 备份与恢复：导出 / 导入 JSON、恢复内置片段 ---------- */
  function pulseTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  }
  function pulseExport() {
    const payload = {
      app: 'Pulse 代码片段库', owner: '朱嘉硕', exportedAt: new Date().toISOString(),
      version: PULSE_STATE_VERSION, count: pulseState.snippets.length, snippets: pulseState.snippets
    };
    let ok = false;
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `pulse-snippets-${pulseTodayKey()}.json`;
      a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (err) {} }, 1600);
      ok = true;
    } catch (err) { ok = false; }
    showToast(ok ? `已导出 ${pulseState.snippets.length} 条片段 JSON` : '当前环境不支持导出 · 请稍后重试', 2300, ok ? 'download' : 'info');
  }
  function pulseTriggerImport() {
    const input = pulseRoot ? $('[data-pu-import-input]', pulseRoot) : null;
    if (input) { input.value = ''; input.click(); }
  }
  function pulseImportFile(file) {
    if (!file) return;
    if (file.size > 1024 * 1024) { showToast('备份文件过大 · 无法导入', 2400, 'info'); return; }
    const reader = new FileReader();
    reader.onerror = () => showToast('读取备份文件失败 · 请重试', 2200, 'info');
    reader.onload = () => {
      let payload = null;
      try { payload = JSON.parse(String(reader.result || '').replace(/^\uFEFF/, '')); } catch (err) { payload = null; }
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) || payload.app !== 'Pulse 代码片段库' || !Array.isArray(payload.snippets)) {
        showToast('备份文件格式不正确 · 请选择 Pulse 导出的 JSON', 2600, 'info');
        return;
      }
      const seen = new Set();
      const list = payload.snippets.map(pulseNormalizeSnippet).filter((s) => {
        if (!s) return false;
        if (seen.has(s.id)) s.id = s.id + '-' + Math.random().toString(36).slice(2, 6);
        seen.add(s.id);
        return true;
      }).slice(0, PULSE_MAX_SNIPPETS);
      if (!list.length) { showToast('备份文件里没有可导入的片段', 2400, 'info'); return; }
      pulseState.snippets = list;
      pulseState.selectedId = list[0].id;
      pulseState.filter = 'all';
      pulsePendingDelete = '';
      pulseMenuOpen = false;
      savePulseState();
      pulseRepaint({ resetCode: true, listScroll: 0 });
      showToast(`已导入 ${list.length} 条片段 · 片段库已更新`, 2600, 'check');
    };
    reader.readAsText(file);
  }
  function pulseRestoreSeed() {
    const have = new Set(pulseState.snippets.map((s) => s.id));
    const missing = pulseCloneSeed().filter((s) => !have.has(s.id));
    if (!missing.length) { showToast('内置片段都在 · 无需恢复', 2000, 'check'); return; }
    const room = Math.max(0, PULSE_MAX_SNIPPETS - pulseState.snippets.length);
    const additions = missing.slice(0, room);
    if (!additions.length) { showToast(`片段已达上限 ${PULSE_MAX_SNIPPETS} 条 · 先删几条再恢复`, 2600, 'info'); return; }
    pulseState.snippets = additions.concat(pulseState.snippets);
    pulseState.selectedId = additions[0].id;
    pulseState.filter = 'all';
    pulsePendingDelete = '';
    pulseMenuOpen = false;
    savePulseState();
    pulseRepaint({ resetCode: true, listScroll: 0 });
    showToast(`已补回 ${additions.length} 条内置片段` + (missing.length > additions.length ? ' · 其余因上限未恢复' : ''), 2600, 'check');
  }
  function pulseToggleMenu() {
    pulsePalette = null;
    pulseDialog = null;
    pulsePendingDelete = '';
    pulseMenuOpen = !pulseMenuOpen;
    pulseRepaint({ noFocus: true });
    if (pulseMenuOpen && pulseRoot) {
      const first = $('.pu-menu-item', pulseRoot);
      if (first) { try { first.focus({ preventScroll: true }); } catch (err) { first.focus(); } }
    } else if (pulseRoot) {
      const btn = $('.pu-more-btn', pulseRoot);
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (err) { btn.focus(); } }
    }
  }
  function pulseOpenPalette() {
    if (pulseDialog) return;
    pulsePendingDelete = '';
    pulseMenuOpen = false;
    pulsePalette = { query: '', active: 0 };
    pulseRepaint({ noFocus: true });
    const root = pulseRoot;
    const input = root ? $('[data-pu-pal-input]', root) : null;
    if (input) { try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); } }
  }
  function pulseClosePalette() {
    if (!pulsePalette) return;
    pulsePalette = null;
    pulseRepaint();
  }
  function pulsePaletteRefresh() {
    const root = pulseRoot;
    if (!root || !pulsePalette) return;
    const list = $('#puPalList', root);
    if (list) list.innerHTML = pulsePaletteListHTML();
    const act = list ? $('.pu-pal-row.is-active', list) : null;
    if (act && act.scrollIntoView) { try { act.scrollIntoView({ block: 'nearest' }); } catch (err) {} }
  }
  function pulsePaletteMove(delta) {
    if (!pulsePalette) return;
    const { actions, snippets } = pulsePaletteItems();
    const total = actions.length + snippets.length;
    if (!total) return;
    pulsePalette.active = ((pulsePalette.active || 0) + delta + total) % total;
    pulsePaletteRefresh();
  }
  function pulsePaletteChoose(kind, id) {
    if (!pulsePalette) return;
    if (kind === 'action') {
      if (id === 'new') { pulsePalette = null; pulseOpenDialog('new'); return; }
      if (id === 'copy') { pulsePalette = null; pulseRepaint(); pulseCopy(); return; }
      if (id === 'export') { pulsePalette = null; pulseRepaint(); pulseExport(); return; }
      if (id === 'import') { pulsePalette = null; pulseRepaint(); pulseTriggerImport(); return; }
      if (id === 'seed') { pulsePalette = null; pulseRestoreSeed(); return; }
      return;
    }
    const s = pulseState.snippets.find((x) => x.id === id);
    pulsePalette = null;
    if (!s) { pulseRepaint(); return; }
    pulseState.filter = 'all';
    pulseState.selectedId = s.id;
    pulsePendingDelete = '';
    savePulseState();
    pulseRepaint({ resetCode: true });
    const el = pulseRoot ? $('.pu-item.is-active', pulseRoot) : null;
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (err) {} }
  }

  function mountPulse(el, win) {
    const root = $('.pu-app', el);
    if (!root) return;
    pulseRoot = root;
    pulsePalette = null;
    pulseDialog = null;
    pulsePendingDelete = '';
    pulseMenuOpen = false;
    const onClick = (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      if (pulseMenuOpen && !t.closest('.pu-more-wrap')) {
        pulseMenuOpen = false;
        if (!t.closest('[data-pu-act]') && !t.closest('[data-pu-pick]') && !t.closest('[data-pu-filter]') && !t.closest('[data-pu-dlang]')) { pulseRepaint({ noFocus: true }); return; }
      }
      const overlay = t.closest('[data-pu-overlay]');
      if (overlay && t === overlay) {
        if (overlay.dataset.puOverlay === 'palette') pulseClosePalette(); else pulseCloseDialog();
        return;
      }
      const pick = t.closest('[data-pu-pick]');
      if (pick) { pulseSelect(pick.dataset.puPick); return; }
      const filter = t.closest('[data-pu-filter]');
      if (filter) { pulseSetFilter(filter.dataset.puFilter); return; }
      const pal = t.closest('[data-pu-pal]');
      if (pal) {
        const raw = String(pal.dataset.puPal || '');
        const cut = raw.indexOf(':');
        if (cut > 0) pulsePaletteChoose(raw.slice(0, cut), raw.slice(cut + 1));
        return;
      }
      const dlang = t.closest('[data-pu-dlang]');
      if (dlang && pulseDialog) {
        pulseDialog.lang = dlang.dataset.puDlang;
        const group = dlang.closest('.pu-langs');
        if (group) $$('[data-pu-dlang]', group).forEach((b) => { const on = b.dataset.puDlang === pulseDialog.lang; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
        return;
      }
      const btn = t.closest('[data-pu-act]');
      if (!btn) return;
      const act = btn.dataset.puAct;
      if (act === 'palette') pulseOpenPalette();
      else if (act === 'new') pulseOpenDialog('new');
      else if (act === 'copy') pulseCopy();
      else if (act === 'fav') pulseToggleFav();
      else if (act === 'edit') pulseOpenDialog('edit');
      else if (act === 'del') pulseAskDelete();
      else if (act === 'del-no') pulseCancelDelete();
      else if (act === 'del-yes') pulseConfirmDelete();
      else if (act === 'close-dlg') pulseCloseDialog();
      else if (act === 'menu') pulseToggleMenu();
      else if (act === 'export') { pulseMenuOpen = false; pulseRepaint({ noFocus: true }); pulseExport(); }
      else if (act === 'import') { pulseMenuOpen = false; pulseRepaint({ noFocus: true }); pulseTriggerImport(); }
      else if (act === 'restore-seed') { pulseMenuOpen = false; pulseRestoreSeed(); }
    };
    const onSubmit = (e) => {
      const form = e.target instanceof Element ? e.target.closest('[data-pu-form]') : null;
      if (!form) return;
      e.preventDefault();
      pulseSaveDialog(form);
    };
    const onInput = (e) => {
      const input = e.target instanceof Element ? e.target.closest('[data-pu-pal-input]') : null;
      if (!input || !pulsePalette) return;
      pulsePalette.query = input.value;
      pulsePalette.active = 0;
      pulsePaletteRefresh();
    };
    const onChange = (e) => {
      const input = e.target instanceof Element ? e.target.closest('[data-pu-import-input]') : null;
      if (!input) return;
      const file = input.files && input.files[0];
      input.value = '';
      if (file) pulseImportFile(file);
    };
    const onKey = (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const inField = !!(t && t.closest && t.closest('input,textarea,select'));
      if (pulsePalette) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pulseClosePalette(); return; }
        if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); pulsePaletteMove(1); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); pulsePaletteMove(-1); return; }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const { actions, snippets } = pulsePaletteItems();
          const flat = actions.concat(snippets);
          if (!flat.length) return;
          const hit = flat[Math.max(0, Math.min(pulsePalette.active || 0, flat.length - 1))];
          if (hit) pulsePaletteChoose(hit.kind, hit.id);
          return;
        }
        if (inField) e.stopPropagation();
        return;
      }
      if (pulseDialog) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pulseCloseDialog(); return; }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); const form = $('[data-pu-form]', root); if (form) pulseSaveDialog(form); return; }
        if (inField) e.stopPropagation();
        return;
      }
      if (pulseMenuOpen) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pulseMenuOpen = false; pulseRepaint(); return; }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); e.stopPropagation();
          const items = $$('.pu-menu-item', root);
          if (items.length) {
            const cur = items.indexOf(document.activeElement);
            const next = (cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
            try { items[next].focus({ preventScroll: true }); } catch (err) { items[next].focus(); }
          }
          return;
        }
        if (e.key === 'Tab') { pulseMenuOpen = false; pulseRepaint({ noFocus: true }); return; }
        return;
      }
      if (inField) { e.stopPropagation(); return; }
      const key = String(e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.altKey && key === 'k') { e.preventDefault(); e.stopPropagation(); pulseOpenPalette(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); pulseOpenPalette(); }
      else if (key === 'n') { e.preventDefault(); pulseOpenDialog('new'); }
      else if (key === 'c') { e.preventDefault(); pulseCopy(); }
      else if (key === 'e') { e.preventDefault(); pulseOpenDialog('edit'); }
      else if (key === 'f') { e.preventDefault(); pulseToggleFav(); }
    };
    root.addEventListener('click', onClick);
    root.addEventListener('submit', onSubmit);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onChange);
    root.addEventListener('keydown', onKey);
    win._cleanup = () => {
      root.removeEventListener('click', onClick);
      root.removeEventListener('submit', onSubmit);
      root.removeEventListener('input', onInput);
      root.removeEventListener('change', onChange);
      root.removeEventListener('keydown', onKey);
      pulsePalette = null;
      pulseDialog = null;
      pulsePendingDelete = '';
      pulseMenuOpen = false;
      if (pulseRoot === root) pulseRoot = null;
    };
  }
  function initPulse() { /* state is persisted immediately on each change */ }

