const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const stubRenderer = require('./stub-renderer.cjs');

async function main() {
  const webgl = process.argv.includes('--webgl');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 568, height: 320 }, hasTouch: true });
    page.setDefaultTimeout(webgl ? 150000 : 10000);
    const errors = [];
    page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
    if (webgl) {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'game', { get: () => window.__game });
        window.addEventListener('webglcontextlost', () => { window.lostContext = true; }, true);
      });
    } else {
      await stubRenderer(page);
    }
    await page.addInitScript(() => {
      const key = 'pocketrealms.save.v2';
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        name: 'Climber', lvl: 8, x: 0, y: 0, hp: 100, food: 80, warm: 95, day: 1, t: 0.2,
        inv: { wood: 12 }, stats: { cutCity: 1, nq: { on: {}, done: { s1: 1 } } },
      }));
    });
    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    const floor = () => page.evaluate(() => game.FLOOR);
    const arrive = async f => {
      await page.waitForFunction(n => game.FLOOR === n && !document.querySelector('#dive.on'), f);
      assert.equal(await page.evaluate(() => game.P.floor), f);
    };
    await page.goto('http://localhost:8100/play.html?nodive&floor=1');
    await resume();
    await page.evaluate(() => {
      const { P, world, walls } = game;
      const gate = world.objects.find(o => o.type === 'gate');
      P.x = gate.x;
      P.y = gate.y + 16;
      if (walls) walls.push({ x: P.x + 70, y: P.y, piece: 'sign', text: 'Home' });
    });
    await page.keyboard.press('e');
    assert.equal(await floor(), 1);
    if (!webgl) assert.match(await page.locator('#toast').textContent(), /sealed/);
    // Seed boss clears individually. Combat is outside this transition test.
    await page.evaluate(() => { game.P.cleared[1] = true; });
    await page.keyboard.press('e');
    await arrive(2);
    if (webgl) {
      await page.waitForFunction(() => !!window.__r3 && !document.querySelector('#dive.on'));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      assert.equal(await page.evaluate(() => !!window.lostContext), false);
      if (process.env.FLOOR_SHOT) await page.screenshot({ path: process.env.FLOOR_SHOT });
      assert.deepEqual(errors, []);
      console.log('WebGL transition to Ashgrove passed');
      return;
    }
    assert.equal(await page.evaluate(() => game.walls.length), 0);
    const firstArrival = await page.evaluate(() => JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
    assert(firstArrival.feats.art_4 && firstArrival.feats.art_5);
    assert(firstArrival.stats.log.some(entry => entry.t.includes('Came to Floor 2')));
    await page.evaluate(() => { game.P.cleared[2] = true; });
    await page.keyboard.press('e');
    const menu = page.locator('#gatebox.open');
    await menu.waitFor();
    assert.deepEqual(await menu.locator('[data-f]').evaluateAll(bs => bs.map(b => b.dataset.f)), ['1', '3', '']);
    const clock = await page.evaluate(() => game.clock.t);
    await page.keyboard.press('b');
    await page.keyboard.down('w');
    await page.waitForTimeout(150);
    await page.keyboard.up('w');
    assert.equal(await page.locator('#bag.open').count(), 0);
    assert.equal(await page.evaluate(() => game.clock.t), clock);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    await page.keyboard.press('e');
    await menu.locator('[data-f=""]').tap();
    assert.equal(await floor(), 2);
    await page.keyboard.press('e');
    await menu.locator('[data-f="3"]').tap();
    await arrive(3);
    await page.reload();
    await resume();
    assert(new URL(page.url()).searchParams.has('nodive'));
    assert(!new URL(page.url()).searchParams.has('floor'));
    assert.equal(await floor(), 3);
    for (const destination of [4, 5]) {
      await page.evaluate(() => { game.P.cleared[game.FLOOR] = true; });
      await page.keyboard.press('e');
      await menu.locator(`[data-f="${destination}"]`).tap();
      await arrive(destination);
    }
    await page.keyboard.press('e');
    await arrive(4);
    await page.keyboard.press('e');
    await menu.waitFor();
    assert.deepEqual(await menu.locator('[data-f]').evaluateAll(bs => bs.map(b => b.dataset.f)), ['1', '2', '3', '5', '']);
    const stay = await menu.locator('[data-f=""]').boundingBox();
    assert(stay.y >= 0 && stay.y + stay.height <= 320);
    if (process.env.FLOOR_SHOT) await page.screenshot({ path: process.env.FLOOR_SHOT });
    await menu.locator('[data-f="1"]').tap();
    await arrive(1);
    assert.equal(await page.evaluate(() => game.walls[0].text), 'Home');
    assert.equal(await page.evaluate(() => game.P.maxFloor), 5);
    assert.deepEqual(errors, []);
    console.log('All five floors, gate controls, skill unlocks, reload and camp restoration passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
