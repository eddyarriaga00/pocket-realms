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
    await page.route('**/js/game.js', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: await response.text() + `
        window.visitAgency = () => openJobs({ x: P.x, y: P.y, guild: true });
      ` });
    });
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    await page.evaluate(() => {
      const { P } = game;
      P.stats.gp = 28;
      P.inv.wood = 9;
      P.stats.jobs = { 1: [
        { t: 'deliver', key: 'wood', n: 10, text: 'Bring 10 wood for the shrine fire' },
        { t: 'hunt', key: 'wolf', n: 2, text: 'Put down 2 rime wolves (they come at night)' },
        { t: 'gather', key: 'stone', n: 8, text: 'Mine 8 stone' },
      ].map(j => ({ ...j, base: 0, gift: ['iron', 1], xp: 42 })) };
      visitAgency();
    });
    const claim = page.locator('[data-job="0"]');
    assert(await claim.isDisabled());
    await page.evaluate(() => { game.P.inv.wood++; });
    await page.waitForSelector('[data-job="0"]:enabled');
    const issues = [];
    for (const [width, height] of [[568, 320], [844, 390], [1280, 720], [320, 568]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      await page.locator('[data-job="2"]').scrollIntoViewIfNeeded();
      const reachable = await page.evaluate(() => {
        return ['#jobClose', '[data-job="2"]'].every(selector => {
          const el = document.querySelector(selector);
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        });
      });
      if (!reachable) issues.push({ width, reachable });
      const box = await page.locator('#jobbox').boundingBox();
      if (box.y < 0 || box.y + box.height > height) issues.push({ width, box });
    }
    await claim.scrollIntoViewIfNeeded();
    const button = await claim.elementHandle();
    await page.waitForTimeout(800);
    if (!await button.evaluate(el => el.isConnected)) issues.push('Claim replaced while idle');
    const row = await claim.locator('..').innerText();
    const quote = Number(row.match(/\$(\d+)/)[1]);
    const state = () => page.evaluate(() => {
      const { inv, stats } = game.P;
      return { wood: inv.wood, iron: inv.iron || 0, coins: inv.coin, jobs: stats.jobsDone || 0,
        gp: stats.gp, tasks: stats.jobs[1].map(j => j.text) };
    });
    const before = await state();
    await claim.tap();
    // A stale button from the previous render must not reapply the delivery.
    await button.evaluate(el => el.click());
    const after = await state();
    const pay = after.coins - before.coins - 25; // Separate Rank E prize.
    if (pay !== quote) issues.push({ pay, quote });
    assert.equal(after.wood, 0);
    assert.equal(after.iron, before.iron + 1);
    assert.equal(after.jobs, before.jobs + 1);
    assert.equal(after.gp, 40);
    assert.notEqual(after.tasks[0], before.tasks[0]);
    assert.deepEqual(after.tasks.slice(1), before.tasks.slice(1));
    await page.reload();
    await resume();
    assert.deepEqual(await state(), after);
    assert.deepEqual(errors, []);
    assert.deepEqual(issues, []);
    console.log('Agency delivery, rank payout, replacement, reload and layout passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
