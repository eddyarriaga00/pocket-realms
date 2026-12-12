// Exercise title-screen storage behavior independently of the WebGL renderer.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/world3d.js', route => route.fulfill({
      contentType: 'text/javascript',
      body: 'export const createR3D = () => new Promise(() => {});',
    }));
    await page.route('https://**', route => route.abort());
    const key = 'pocketrealms.save.v2';
    await page.goto('http://localhost:8100/manifest.webmanifest');
    await page.evaluate(key => localStorage.setItem(key, '{bad'), key);
    await page.goto('http://localhost:8100/play.html');
    assert.equal(await page.locator('#tapTxt').textContent(), 'Open saves');
    await page.locator('#tapGo').evaluate(button => button.click());
    assert.equal(await page.locator('#saves').evaluate(el => el.hidden), false);
    assert.equal(await page.locator('.slotc.cur b').textContent(), 'Save unavailable');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), '{bad');
    const journey = {
      name: 'Vita 🌙', inv: { berry: 4 }, x: 100, y: 100, hp: 85, food: 80,
      warm: 70, day: 3, t: 0.2, stats: { stags: 1 },
    };
    const raw = JSON.stringify(journey);
    await page.locator('#saveCode').evaluate((el, code) => { el.value = code; },
      'PR1:' + Buffer.from(raw).toString('base64'));
    async function navigateByClick(selector) {
      await Promise.all([
        page.waitForEvent('load'),
        page.locator(selector).evaluate(button => button.click()),
      ]);
    }
    await navigateByClick('[data-save-load]');
    assert.equal(await page.locator('#contName').textContent(), journey.name);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), raw);
    await page.locator('#bSaves').evaluate(button => button.click());
    await navigateByClick('[data-slot-go="2"]');
    assert.equal(await page.locator('#tapTxt').textContent(), 'Tap to begin');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), raw);
    await page.locator('#bSaves').evaluate(button => button.click());
    await navigateByClick('[data-slot-go="1"]');
    assert.equal(await page.locator('#contName').textContent(), journey.name);
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Blocked', 'SecurityError'); },
      });
    });
    await page.reload();
    assert.deepEqual(errors, []);
    assert.match(await page.locator('#kick').textContent(), /Storage blocked/);
    console.log('Recovery, Unicode import, slot switching and blocked storage startup passed');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
