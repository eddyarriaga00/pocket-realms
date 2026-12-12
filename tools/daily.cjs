const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const stubRenderer = require('./stub-renderer.cjs');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true });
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
    await page.waitForFunction(() => game.P.stats.daily);
    const before = await page.evaluate(() => {
      const s = game.P.stats;
      s.daily = {
        day: new Date().toDateString(), bonus: false,
        list: ['swap', 'foes', 'pet', 'race'].map(k => ({ k, base: 0, done: false })),
      };
      Object.assign(s, { swaps: 4, kills: 8, petted: 2, races: 1 });
      return s.relics?.bag.length || 0;
    });
    await page.waitForFunction(() => game.P.stats.daily.bonus);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats);
    assert.equal(saved.relics.bag.length, before + 1);
    await page.reload();
    await resume();
    await page.keyboard.press('p');
    await page.locator('[data-app="daily"]').tap();
    await page.locator('.dbonus.done').waitFor();
    assert.equal(await page.locator('.dcard.done').count(), 4);
    assert.match(await page.locator('.dbonus').innerText(), /60 Star Glass/);
    assert(await page.locator('.daily').evaluate(el => el.scrollWidth <= el.clientWidth));
    const stats = await page.evaluate(() => game.P.stats);
    assert.equal(stats.dailyClears, 1);
    assert.equal(stats.relics.bag.length, before + 1);
    assert.deepEqual(errors, []);
    console.log('Daily payout, reload and phone layout passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
