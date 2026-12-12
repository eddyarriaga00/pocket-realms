const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const stubRenderer = require('./stub-renderer.cjs');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await stubRenderer(page);
    await page.addInitScript(() => {
      const key = 'pocketrealms.save.v2';
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        name: 'Camper', x: 0, y: 0, hp: 95, food: 45, warm: 60, t: 0.2, day: 1,
        inv: { wood: 12, stone: 8, berry: 10, gel: 10, coin: 100 },
        stats: { cutCity: 1, nq: { on: {}, done: { s1: 1 } } },
      }));
    });

    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    const issues = [];
    for (const [key, id] of [['n', 'journal'], ['b', 'bag'], ['m', 'map'], ['p', 'phone']]) {
      await page.keyboard.press(key);
      await page.locator('#' + id + '.open').waitFor();
      await page.keyboard.down('j');
      const attacked = await page.evaluate(() => game.P.atkCd > 0 || game.P.buf > 0);
      await page.keyboard.press('Escape');
      await page.locator('#' + id + '.open').waitFor({ state: 'detached' });
      await page.waitForTimeout(160);
      const leaked = await page.evaluate(() => game.P.atkCd > 0 || game.P.buf > 0);
      await page.keyboard.up('j');
      if (attacked || leaked) issues.push({ id, attacked, leaked });
      await page.waitForTimeout(650);
    }
    assert.deepEqual(issues, []);
    await page.keyboard.down('j');
    // Poll each frame. Selector retries can miss the half-second before auto-release.
    await page.waitForFunction(() => !!document.querySelector('#bAtk.chg'));
    await page.keyboard.press('b');
    await page.keyboard.up('j');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#bAtk.chg', { state: 'detached' });
    assert.equal(await page.evaluate(() => game.P.stats.charged || 0), 0);

    // Disconnect while holding A and the right D-pad button.
    await page.evaluate(() => {
      window.mockPad = {
        connected: true, axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 || i === 15 })),
      };
      Object.defineProperty(navigator, 'getGamepads', {
        configurable: true, value: () => mockPad ? [mockPad] : [],
      });
    });
    await page.waitForFunction(() => game.P.moving && document.querySelector('#bAtk.chg'));
    await page.evaluate(() => { window.mockPad = null; });
    await page.waitForFunction(() => !game.P.moving && !document.querySelector('#bAtk.chg'));
    assert.equal(await page.evaluate(() => game.P.stats.charged || 0), 0);
    assert.deepEqual(errors, []);
    console.log('Menu attack isolation and controller disconnect passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
