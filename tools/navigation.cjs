const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const stubRenderer = require('./stub-renderer.cjs');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await stubRenderer(page);
    await page.addInitScript(() => {
      const key = 'pocketrealms.save.v2';
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        name: 'Scout', x: 0, y: 0, hp: 100, food: 80, warm: 90, day: 1, t: 0.2,
        quest: 1, inv: {}, cleared: { 1: true }, stats: { cutCity: 1, nq: { on: { s1: { base: 0 } }, done: {} } },
      }));
    });
    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    const target = () => page.evaluate(() => {
      const t = window.__game.questTarget();
      return [game.P.track, t?.type, t?.id, t?.kind];
    });
    assert.equal((await target())[1], 'car');
    assert(await page.evaluate(() => {
      const car = __game.questTarget();
      const distance = item => Math.hypot(item.x - game.P.x, item.y - game.P.y);
      const nearest = game.world.objects.filter(o => o.type === 'car' && !o.gone)
        .every(o => distance(o) >= distance(car));
      car.gone = true;
      return nearest && __game.questTarget() !== car;
    }));
    await page.locator('#quest').tap();
    await page.locator('[data-jtrack="s1"]').tap();
    await page.locator('#jClose').tap();
    assert.equal((await target())[0], 's1');
    await page.locator('#quest .obj').filter({ hasText: 'Defeat 3 static slimes' }).waitFor();
    await page.reload();
    await resume();
    assert.equal((await target())[0], 's1');
    // Inject two short-lived hunt candidates to verify live target selection.
    assert(await page.evaluate(() => {
      const { P, enemies } = game;
      const live = { kind: 'slime', x: P.x + 40, y: P.y };
      enemies.push({ ...live, x: P.x, dead: true }, live);
      const picked = __game.questTarget();
      enemies.splice(-2);
      return picked === live;
    }));
    await page.evaluate(() => __game.travel(2));
    await page.locator('#quest .obj').filter({ hasText: 'Gate to Floor 1' }).waitFor();
    assert.equal((await target())[1], 'gate');
    await page.locator('#dive.on').waitFor({ state: 'detached' });
    await page.keyboard.press('e');
    await page.waitForFunction(() => game.FLOOR === 1 && !document.querySelector('#dive.on'));
    await page.evaluate(() => { game.P.stats.k = { slime: 3 }; });
    assert.equal((await target())[2], 'ilsa');
    await page.locator('#quest .obj').filter({ hasText: 'Return to Warden Ilsa' }).waitFor();
    await page.keyboard.press('b');
    await page.keyboard.press('1');
    await page.locator('[data-track="s1"].on').tap();
    await page.keyboard.press('Escape');
    assert.equal((await target())[0], null);
    assert.equal((await target())[1], 'car');
    await page.evaluate(() => { game.P.quest = 12; });
    assert.equal((await target())[1], 'gate');
    await page.locator('#quest .obj').filter({ hasText: 'Gate to Floor 2' }).waitFor();
    await page.evaluate(() => {
      game.P.quest = 0;
      game.P.stats.k.slime = 0;
      window.__game.travel(2);
    });
    await page.locator('#quest .obj').filter({ hasText: 'Gate to Floor 1' }).waitFor();
    assert.equal((await target())[1], 'gate');
    await page.evaluate(() => { game.P.quest = 13; });
    assert(await page.evaluate(() => {
      const target = __game.questTarget();
      return target.type === 'rock' && target.ore && target.basalt;
    }));
    console.log('Car targeting, saved pin, hunt, return, gate hints and backpack unpin passed');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
