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
    // Visit a remote catalog at Pell's location without unlocking later floors.
    await page.route('**/js/game.js', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: await response.text() + `
        window.shopTest = {
          catalogs: Object.values(NPC_DEFS).flat().filter(n => n.shop),
          price, SELL, REP,
          visit(id) {
            const pell = npcs.find(n => n.id === 'pell');
            Object.assign(P, { x: pell.x, y: pell.y });
            openTalk({ ...pell, shop: this.catalogs.find(n => n.id === id).shop });
          },
        };` });
    });
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    const visit = async id => {
      await page.evaluate(id => shopTest.visit(id), id);
      await page.locator('[data-talk="shop"]').tap();
    };
    const tap = (act, key) => page.locator(`[data-${act}="${key}"]`).tap();
    const wallet = () => page.evaluate(() => game.P.inv.coin);
    await visit('ada');
    await tap('buy', 'essence');
    await tap('sell', 'essence');
    const start = await wallet();
    await tap('buy', 'essence');
    await tap('sell', 'essence');
    assert.equal(await wallet(), start, 'Essence round trip changed wallet');
    const losses = await page.evaluate(() => {
      const { REP, SELL, catalogs, price } = shopTest;
      const failures = [];
      const original = game.P.stats.rep;
      for (const [rank, rep] of REP) {
        game.P.stats.rep = rep;
        for (const { id, shop } of catalogs) {
          for (const [item, base] of Object.entries(shop)) {
            if (price(item, base) < SELL[item]) failures.push({ rank, id, item });
          }
        }
      }
      game.P.stats.rep = original;
      return failures;
    });
    assert.deepEqual(losses, []);
    await page.locator('[data-talk="bye"]').tap();
    await page.evaluate(() => {
      game.P.stats.rep = 300;
      game.P.inv.coin = 48;
    });
    await visit('pell');
    for (const [width, height] of [[390, 844], [320, 568]]) {
      await page.setViewportSize({ width, height });
      const clipped = await page.locator('.sitem').evaluateAll(rows => rows.filter(row => {
        const icon = row.querySelector('img').getBoundingClientRect();
        const label = row.querySelector('span').getBoundingClientRect();
        return row.scrollWidth > row.clientWidth || icon.right > label.left;
      }).map(row => row.innerText));
      assert.deepEqual(clipped, [], `Shop layout at ${width}px`);
    }
    assert.equal(await page.locator('[data-buy="rod"] em').textContent(), '$24');
    await tap('buy', 'rod');
    await tap('buy', 'rod');
    assert.equal(await wallet(), 24);
    assert.equal(await page.evaluate(() => game.P.inv.rod), 1);
    await tap('buy', 'pet:hare');
    assert.equal(await wallet(), 24);
    assert(!await page.evaluate(() => game.P.stats.pets?.includes('hare')));
    await tap('sell', 'gel');
    assert.equal(await wallet(), 26);
    await tap('back', 'gel');
    assert.equal(await wallet(), 24);
    assert.equal(await page.locator('[data-back="gel"]').count(), 0);
    await page.reload();
    await resume();
    assert.deepEqual(await page.evaluate(() => {
      const { coin, rod, gel } = game.P.inv;
      return { coin, rod, gel };
    }), { coin: 24, rod: 1, gel: 10 });
    assert.deepEqual(errors, []);
    console.log('Shop discounts, resale, duplicate purchases, funds, buyback and reload passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
