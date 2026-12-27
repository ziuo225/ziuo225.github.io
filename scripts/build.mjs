#!/usr/bin/env node
/**
 * ZIUO OS 11 · 个人空间构建脚本（零依赖）
 *
 * 把 src/styles/*.css + src/js/*.js 按文件名顺序拼接，注入 src/index.template.html，
 * 输出可离线双击打开的「单文件」：
 *   - dist/index.html               （GitHub Pages / 静态托管产物）
 *   - index.html                    （仓库根目录入口，GitHub Pages 默认首页）
 *   - 朱嘉硕的个人空间.html          （本地双击使用的同名文件，内容与 index.html 完全一致）
 * 同时把 assets / data / site.webmanifest / robots.txt / sitemap.xml 复制到 dist。
 *
 * 用法：
 *   node scripts/build.mjs            构建并写入
 *   node scripts/build.mjs --verify   只校验 dist 产物是否与源码一致（不写盘）
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const VERIFY = process.argv.includes('--verify');

const MAIN_NAME = '朱嘉硕的个人空间.html';
const STATIC_FILES = ['site.webmanifest', 'robots.txt', 'sitemap.xml', '.nojekyll'];
const STATIC_DIRS = ['assets', 'data', 'projects'];

function listFiles(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(ext)).sort();
}

function readChunks(dir, ext) {
  const files = listFiles(dir, ext);
  if (!files.length) throw new Error(`缺少源码文件：${dir}`);
  return files.map((file) => {
    const text = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '');
    return { file, text };
  });
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(a, b);
    else if (entry.isFile()) fs.copyFileSync(a, b);
  }
}

export function buildHtml() {
  const template = fs.readFileSync(path.join(SRC, 'index.template.html'), 'utf8').replace(/\r\n/g, '\n');
  if ((template.match(/\/\*__STYLES__\*\//g) || []).length !== 1) throw new Error('模板中必须且只能有一个 /*__STYLES__*/ 占位符');
  if ((template.match(/\/\*__SCRIPTS__\*\//g) || []).length !== 1) throw new Error('模板中必须且只能有一个 /*__SCRIPTS__*/ 占位符');
  const styles = readChunks(path.join(SRC, 'styles'), '.css').map((c) => c.text).join('\n');
  const scripts = readChunks(path.join(SRC, 'js'), '.js').map((c) => c.text).join('\n');
  /* 占位符替换必须用函数形式：避免 JS/CSS 里的 $& / $' 被 String.replace 当成替换模式 */
  let html = template.replace('/*__STYLES__*/', () => styles);
  html = html.replace('/*__SCRIPTS__*/', () => scripts);
  if (html.includes('__STYLES__') || html.includes('__SCRIPTS__')) throw new Error('仍残留未替换的构建占位符');
  return html;
}

function copyStaticToDist() {
  fs.mkdirSync(DIST, { recursive: true });
  for (const dir of STATIC_DIRS) {
    const from = path.join(ROOT, dir);
    if (fs.existsSync(from)) copyDir(from, path.join(DIST, dir));
  }
  for (const file of STATIC_FILES) {
    const from = path.join(ROOT, file);
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(DIST, file));
    else if (file === '.nojekyll') fs.writeFileSync(path.join(DIST, file), '');
  }
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 12);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = buildHtml();
  const bytes = Buffer.byteLength(html, 'utf8');
  if (VERIFY) {
    const targets = [path.join(DIST, 'index.html'), path.join(ROOT, 'index.html'), path.join(ROOT, MAIN_NAME)];
    const stale = targets.filter((p) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== html);
    if (stale.length) {
      console.error('✗ 产物与 src 不一致，请先运行 npm run build：');
      stale.forEach((p) => console.error('  - ' + path.relative(ROOT, p)));
      process.exit(1);
    }
    console.log(`✓ 构建校验通过 · sha256 ${sha256(html)} · ${(bytes / 1024).toFixed(0)} KB`);
  } else {
    fs.mkdirSync(DIST, { recursive: true });
    fs.writeFileSync(path.join(DIST, 'index.html'), html);
    fs.writeFileSync(path.join(ROOT, 'index.html'), html);
    fs.writeFileSync(path.join(ROOT, MAIN_NAME), html);
    copyStaticToDist();
    console.log(`✓ 已构建 · sha256 ${sha256(html)} · ${(bytes / 1024).toFixed(0)} KB`);
    console.log('  → dist/index.html · index.html · ' + MAIN_NAME);
  }
}