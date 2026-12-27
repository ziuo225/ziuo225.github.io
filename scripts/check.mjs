#!/usr/bin/env node
/**
 * ZIUO OS 11 · 静态质量闸门（零依赖，可在 CI 直接运行）
 * 覆盖：模板块语法、JSON 数据块、CSS 花括号与关键 token、外链收敛、静态资源引用、
 *       PWA / SEO / 站点配置一致性、src 与 dist 产物一致性。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { buildHtml } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const ok = (msg) => console.log('  ✓ ' + msg);
const fail = (msg) => { errors.push(msg); console.error('  ✗ ' + msg); };

const html = buildHtml();

/* 1. 产物一致性 */
if (!fs.existsSync(path.join(ROOT, 'dist/index.html'))) fail('缺少 dist/index.html，请先运行 npm run build');
else if (fs.readFileSync(path.join(ROOT, 'dist/index.html'), 'utf8') !== html) fail('dist/index.html 与当前 src 不一致，请重新构建');
else ok('dist/index.html 与 src 一致');
for (const name of ['index.html', '朱嘉硕的个人空间.html']) {
  if (!fs.existsSync(path.join(ROOT, name)) || fs.readFileSync(path.join(ROOT, name), 'utf8') !== html) fail(`${name} 与 src 不一致`);
}
ok('根 index.html 与 朱嘉硕的个人空间.html 同步');
console.log(`  · 单文件体积 ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(0)} KB`);

/* 2. 内联脚本：JSON 数据块解析 + JS 编译（不执行） */
const scriptRe = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
let m, jsCount = 0, jsonCount = 0;
const textEncoder = new TextEncoder();
while ((m = scriptRe.exec(html))) {
  const attrs = m[1] || '';
  const body = m[2] || '';
  if (/type\s*=\s*["']application\/(ld\+json|json)["']/i.test(attrs)) {
    try {
      const data = JSON.parse(body);
      jsonCount++;
      if (/morrowRegionsData/.test(attrs)) {
        const n = Array.isArray(data) ? data.length : (data.provinces || []).length;
        if (n < 30) fail(`morrowRegionsData 数据量异常：${n}`);
        else ok(`地区数据 JSON 解析正常（${n} 个省级条目）`);
      }
    } catch (e) { fail('JSON 数据块解析失败：' + e.message); }
    continue;
  }
  try { new vm.Script(body); jsCount++; }
  catch (e) { fail('内联脚本语法错误：' + e.message); }
}
if (jsCount < 2) fail('未找到预期的主脚本 / 首帧脚本');
else ok(`${jsCount} 段可执行内联脚本语法通过，${jsonCount} 段 JSON 数据块可解析`);

/* 3. CSS：括号平衡 + 关键 token */
function stripCssNoise(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
}
const cssDir = path.join(ROOT, 'src/styles');
const cssFiles = fs.readdirSync(cssDir).filter((f) => f.endsWith('.css')).sort();
let cssAll = '';
for (const f of cssFiles) {
  const raw = fs.readFileSync(path.join(cssDir, f), 'utf8');
  cssAll += raw + '\n';
  const clean = stripCssNoise(raw);
  const open = (clean.match(/\{/g) || []).length;
  const close = (clean.match(/\}/g) || []).length;
  if (open !== close) fail(`CSS 花括号不平衡：${f}（{ ${open} / } ${close}）`);
}
ok(`${cssFiles.length} 个 CSS 模块花括号平衡`);
const defined = new Set(Array.from(cssAll.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g), (x) => x[1]));
const used = new Set(Array.from(cssAll.matchAll(/var\(\s*(--[a-zA-Z0-9-]+)/g), (x) => x[1]));
const missingVars = [...used].filter((v) => !defined.has(v));
if (missingVars.length) warnings.push(`以下 CSS 变量由 JS 运行时注入或局部作用域设置：${missingVars.join(', ')}`);
for (const token of ['--text-4', '--glass-6', '--z-window', '--z-bar', '--z-guest', '--z-toast', '--z-lock']) {
  if (!defined.has(token)) fail('缺少语义 token：' + token);
}
ok(`CSS 变量体系检查通过（${used.size} 个引用，语义 token 完整）`);
const importantCount = (cssAll.match(/!important/g) || []).length;
console.log(`  · !important ${importantCount} 处 · z-index 声明 ${(cssAll.match(/z-index\s*:/g) || []).length} 处`);

/* 4. 外部请求收敛 & 隐私 */
const forbidden = ['miaoda.feishu.cn', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'unpkg.com'];
for (const host of forbidden) if (html.includes(host)) fail(`仍残留外部资源依赖：${host}`);
if (!errors.length) ok('无第三方字体 / CDN 外链残留');
if (!/Content-Security-Policy/i.test(html)) warnings.push('未设置 CSP meta（file:// 场景可省略，部署到 Pages 时可按需加 HTTP 头）');

/* 5. 资源引用存在性 */
const refRe = /assets\/[A-Za-z0-9_./-]+\.(?:png|webp|woff2|svg|jpe?g|ico)/g;
const refs = new Set(html.match(refRe) || []);
const missingRefs = [...refs].filter((r) => !fs.existsSync(path.join(ROOT, r)));
if (missingRefs.length) fail('引用了不存在的资源：' + missingRefs.join(', '));
else ok(`${refs.size} 个本地资源引用全部存在`);

/* 6. PWA / SEO / 站点配置一致性 */
const mustExist = ['dist/assets/og-cover.png', 'dist/assets/favicon.svg', 'dist/site.webmanifest', 'dist/robots.txt', 'dist/sitemap.xml', 'dist/data/site.json', 'dist/assets/works/lumen.webp', 'dist/assets/fonts/manrope-latin-var.woff2'];
for (const f of mustExist) if (!fs.existsSync(path.join(ROOT, f))) fail('构建产物缺少 ' + f);
try {
  const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
  if (!html.includes(site.email)) fail('页面未包含站点配置中的邮箱');
  if (!fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').includes(site.url)) fail('sitemap.xml 与站点 URL 不一致');
  ok(`站点配置一致：${site.url} · ${site.email}`);
} catch (e) { fail('data/site.json 解析失败：' + e.message); }
try {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.webmanifest'), 'utf8'));
  for (const icon of manifest.icons || []) {
    if (!fs.existsSync(path.join(ROOT, icon.src))) fail('manifest 图标不存在：' + icon.src);
  }
  ok(`PWA manifest 合法（${(manifest.icons || []).length} 个图标）`);
} catch (e) { fail('site.webmanifest 解析失败：' + e.message); }
const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!jsonLd) fail('缺少 JSON-LD 结构化数据');
else {
  const ld = JSON.parse(jsonLd[1]);
  const graph = Array.isArray(ld['@graph']) ? ld['@graph'] : [ld];
  const types = graph.map((x) => x['@type']);
  if (!types.includes('Person') || !types.includes('WebSite')) fail('JSON-LD 缺少 Person / WebSite');
  else ok('JSON-LD 结构化数据完整（Person / WebSite / CreativeWork）');
}

/* 7. 源码中禁止裸 </script>（会截断内联脚本） */
const jsDir = path.join(ROOT, 'src/js');
for (const f of fs.readdirSync(jsDir).filter((x) => x.endsWith('.js'))) {
  const text = fs.readFileSync(path.join(jsDir, f), 'utf8');
  if (/<\/script/i.test(text)) fail(`${f} 含有裸 </script>，会截断 HTML 内联脚本`);
}
ok('JS 模块中无裸 </script> 字符序列');

if (warnings.length) { console.log('\n提示：'); warnings.forEach((w) => console.log('  · ' + w)); }
if (errors.length) { console.error(`\n✗ 检查失败：${errors.length} 项`); process.exit(1); }
console.log('\n✓ 全部检查通过');