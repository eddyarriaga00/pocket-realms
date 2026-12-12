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
        stats: { fed: 7, fish: 10, gp: 40, cutCity: 1, nq: { on: {}, done: { s1: 1 } } },
      }));
    });

    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    await page.route('**/js/game.js', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: await response.text() + `
        window.visitAgency = () => openJobs({ x: P.x, y: P.y, guild: true });
      ` });
    });
    await page.addInitScript(() => {
      const now = Date.now;
      const origin = now();
      Date.now = () => Date.parse('2026-12-20T23:00:00Z') + (now() - origin) +
        Number(localStorage.getItem('weekOffset') || 0);
    });
    const open = () => page.evaluate(() => visitAgency());
    const progress = () => page.locator('.job.bounty small').innerText();
    const rewards = () => page.evaluate(() => {
      const { stats, inv } = game.P;
      return [inv.coin, stats.gp, stats.bounties || 0, stats.trinkets?.length || 0];
    });
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    await page.evaluate(() => { game.P.stats.fed += 14; });
    await open();
    assert.match(await progress(), /^14\/15/);
    const claim = page.locator('[data-bounty]');
    assert(await claim.isDisabled());
    assert.match(await page.locator('.job.bounty em').textContent(), /under 1 hour left/);
    await page.evaluate(() => { game.P.stats.fed++; });
    await page.waitForSelector('[data-bounty]:enabled');
    const [coins, gp, count, items] = await rewards();
    const original = await claim.elementHandle();
    await claim.tap();
    // Replay a stale claim through the board handler, even though the UI removed it.
    await original.evaluate(el => {
      document.querySelector('#jobbox').append(el);
      el.click();
      el.remove();
    });
    const paid = [coins + 60, gp + 40, count + 1, items + 1];
    assert.deepEqual(await rewards(), paid);
    await page.reload();
    await resume();
    await open();
    assert.match(await progress(), /Claimed/);
    assert.equal(await claim.count(), 0);
    assert.deepEqual(await rewards(), paid);
    await page.locator('#jobClose').tap();
    await page.evaluate(() => localStorage.setItem('weekOffset', String(3600000)));
    await page.waitForFunction(() => game.P.stats.wk.w === 2972);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.wk);
    assert.deepEqual(saved, { w: 2972, base: 10, claimed: false });
    await page.evaluate(() => { game.P.stats.fish += 3; });
    await open();
    assert.match(await progress(), /^3\/8/);
    assert.match(await page.locator('.job.bounty em').textContent(), /7 days left/);
    assert(await claim.isDisabled());
    assert.deepEqual(await rewards(), paid);
    assert.deepEqual(errors, []);
    console.log('Weekly progress, claim, reload and Monday rollover passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
