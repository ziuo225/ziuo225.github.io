#!/usr/bin/env node
/**
 * ZIUO OS 11 · 端到端冒烟（Playwright）
 * 流程：锁屏 → 访客体验 → 作品集打开 7 件作品并逐一体验 → 关闭窗口；另验证账号登录、桌面入口与新项目 iframe 载入。
 * 运行：npm install && npx playwright install chromium && npm run smoke
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageUrl = pathToFileURL(path.join(ROOT, 'dist/index.html')).href;
const WORKS = ['neon', 'monoide', 'lumen', 'flow', 'orbit', 'pulse', 'morrow'];
const EMBEDS = {
  neon: 'projects/neon-fracture/index.html',
  monoide: 'projects/mono-web-ide/mono-web-ide.html'
};

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('缺少 playwright：请先运行 npm install && npx playwright install chromium'); process.exit(1); }

const failures = [];
const check = (cond, msg) => { if (cond) console.log('  ✓ ' + msg); else { failures.push(msg); console.error('  ✗ ' + msg); } };

const browser = await chromium.launch();
try {
  /* 1) 锁屏 → 访客体验 → 7 件作品逐一打开 / 体验 / 关闭 */
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e.message || e)));
  await page.goto(pageUrl, { waitUntil: 'load' });
  await page.waitForSelector('#lockGuestBtn', { state: 'visible', timeout: 15000 });
  check(true, '锁屏加载成功');
  await page.click('#lockGuestBtn');
  await page.waitForSelector('#guestBar', { state: 'visible', timeout: 8000 });
  const barText = (await page.locator('#guestBar').innerText()).replace(/\s+/g, ' ');
  check(barText.includes('7 件作品全部开放体验'), '访客栏文案与实际一致');
  check(await page.locator('.d-icon[data-open="settings"]').count() === 0, '访客模式下个人应用（设置）未暴露');

  if (!(await page.locator('.window[data-app="works"]').count())) {
    await page.click('.d-icon[data-open="works"]');
    await page.waitForSelector('.window[data-app="works"]', { timeout: 6000 });
  }
  check(await page.locator('.window.is-open[data-app="works"] .proj-card').count() === 7, '作品集渲染 7 张作品卡');
  for (const id of WORKS) {
    const worksWin = page.locator('.window.is-open[data-app="works"]');
    await worksWin.locator(`[data-open-project="${id}"]`).first().click();
    await page.waitForSelector('.window.is-open[data-app="project"] .btn-project-live', { state: 'visible', timeout: 6000 });
    await page.locator('.window.is-open[data-app="project"] .btn-project-live').first().click();
    const liveWin = page.locator(`.window.is-open[data-app="${id}"]`);
    await liveWin.waitFor({ state: 'visible', timeout: 8000 });
    check(await liveWin.locator('[data-win-act="close"]').first().isVisible(), `${id}：已打开实时作品窗口且关闭按钮可见`);
    if (EMBEDS[id]) {
      const frame = liveWin.locator('iframe.wp-frame');
      await frame.waitFor({ state: 'visible', timeout: 8000 });
      check((await frame.getAttribute('src') || '').includes(EMBEDS[id]), `${id}：iframe 指向 ${EMBEDS[id]}`);
      await page.waitForFunction(
        (sel) => { const el = document.querySelector(sel); return !!(el && el.classList.contains('is-hidden')); },
        `.window.is-open[data-app="${id}"] .wp-loading`,
        { timeout: 15000 }
      ).catch(() => {});
      const hidden = await liveWin.locator('.wp-loading').evaluate((el) => el.classList.contains('is-hidden')).catch(() => false);
      check(hidden, `${id}：iframe 载入完成、加载遮罩已隐藏`);
      if (id === 'monoide') {
        check(await liveWin.locator('a.wp-btn[href*="dawnui-lab.html"]').count() === 1, 'monoide：作品工具栏提供 DawnUI 布局动效实验室入口');
      }
    }
    await liveWin.locator('[data-win-act="close"]').first().click();
    await page.waitForFunction((x) => !document.querySelector(`.window.is-open[data-app="${x}"]`), id, { timeout: 6000 });
    await page.evaluate(() => { document.querySelector('.window.is-open[data-app="project"] [data-win-act="close"]')?.click(); });
  }
  await page.evaluate(() => { document.querySelector('.window.is-open[data-app="works"] [data-win-act="close"]')?.click(); });
  await page.waitForFunction(() => !document.querySelector('.window.is-open[data-app="works"]'), null, { timeout: 5000 });
  check(true, '作品集窗口关闭成功');
  check(pageErrors.length === 0, `访客流程无页面异常${pageErrors.length ? '：' + pageErrors[0] : ''}`);
  await page.close();

  /* 2) 锁屏 → 账号密码登录 → 桌面新项目入口 */
  const page2 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors2 = [];
  page2.on('pageerror', (e) => errors2.push(String(e.message || e)));
  await page2.goto(pageUrl, { waitUntil: 'load' });
  await page2.waitForSelector('#lockPassword', { state: 'visible', timeout: 15000 });
  await page2.fill('#lockPassword', 'zjs2026');
  await page2.click('#lockSubmit');
  await page2.waitForSelector('.window[data-app="about"]', { state: 'visible', timeout: 8000 });
  check(true, '账号登录后自动打开「关于我」窗口');
  await page2.locator('.window[data-app="about"] [data-win-act="close"]').first().click();
  await page2.waitForFunction(() => !document.querySelector('.window.is-open[data-app="about"]'), null, { timeout: 5000 });
  check(true, '关闭窗口流程正常');
  check(await page2.locator('#desktopIcons .d-icon[data-open="neon"]').isVisible(), '桌面可见「霓虹崩解」图标');
  check(await page2.locator('#desktopIcons .d-icon[data-open="monoide"]').isVisible(), '桌面可见「MONO Web IDE」图标');
  await page2.click('#desktopIcons .d-icon[data-open="neon"]');
  await page2.waitForSelector('.window.is-open[data-app="neon"] iframe.wp-frame', { state: 'visible', timeout: 8000 });
  await page2.waitForFunction(
    () => { const el = document.querySelector('.window.is-open[data-app="neon"] .wp-loading'); return !!(el && el.classList.contains('is-hidden')); },
    null,
    { timeout: 15000 }
  ).catch(() => {});
  check(await page2.locator('.window.is-open[data-app="neon"] .wp-loading').evaluate((el) => el.classList.contains('is-hidden')).catch(() => false), '桌面图标可直接启动霓虹崩解 iframe');
  check(errors2.length === 0, `登录流程无页面异常${errors2.length ? '：' + errors2[0] : ''}`);
  await page2.close();
} finally {
  await browser.close();
}

if (failures.length) { console.error(`\n✗ 冒烟失败：${failures.length} 项`); process.exit(1); }
console.log('\n✓ Playwright 冒烟全部通过');