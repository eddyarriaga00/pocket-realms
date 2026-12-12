// Start python3 -m http.server 8100 at the repo root. Requires Playwright.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 640 },
      hasTouch: true,
    });
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400 && response.url().startsWith('http://localhost:8100/')) {
        errors.push(response.url());
      }
    });
    await page.goto('http://localhost:8100/manifest.webmanifest');
    await page.evaluate(async () => {
      await caches.open('other-game');
      await caches.open('pocketrealms-v1');
      await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const keys = await page.evaluate(() => caches.keys());
    assert(keys.includes('other-game'));
    assert(!keys.includes('pocketrealms-v1'));
    const online = await page.evaluate(() => fetch('/updates.json').then(r => r.text()));
    await page.waitForFunction(async () => !!await caches.match('/updates.json'));
    await page.context().setOffline(true);
    const offline = await page.evaluate(() => fetch('/updates.json?v=2').then(r => r.text()));
    assert.equal(offline, online);
    await page.context().setOffline(false);
    console.log('Cache isolation and offline data retrieval passed');

    await page.goto('http://localhost:8100/play.html?nodive', { waitUntil: 'domcontentloaded' });
    assert((await page.locator('#kick').textContent()).endsWith('v' + JSON.parse(online)[0].v));
    await page.locator('#start.ready #tapGo').tap();
    await page.locator('#start.pick #enter').waitFor();
    assert.equal(await page.locator('#optAvatar canvas').count(), 6);
    await page.waitForFunction(() => document.querySelectorAll('#optAvatar canvas[data-ready]').length === 6);
    await page.locator('#enter').tap();
    await page.locator('body.playing').waitFor();
    assert.deepEqual(errors, []);
    console.log('Mobile title, hero selection and journey start passed');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
