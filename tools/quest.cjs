// Use a renderer stub to run the actual game loop, dialogue and save handlers.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => { errors.push(error.message); console.error(error.stack); });
    await require('./stub-renderer.cjs')(page);
    await page.goto('http://localhost:8100/play.html?nodive');
    await page.locator('#start.ready #tapGo').tap();
    await page.locator('#enter').tap();
    await page.locator('body.cut').waitFor();
    await page.waitForTimeout(650);
    assert.equal(await page.locator('#talk.open').count(), 0, 'Dialogue overlapped the city introduction');
    await page.locator('#cutSkip').tap();
    await page.locator('#talk.open').waitFor();
    await page.keyboard.press('b');
    assert.equal(await page.locator('#bag.open').count(), 0, 'Backpack opened during dialogue');
    await page.keyboard.press('Space');
    assert.match(await page.locator('#talkText').textContent(), /where I can see them\./);
    await page.locator('#cineSkip').tap();
    await page.locator('[data-talk="accept"]').tap();
    const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
    const accepted = await save();
    assert.equal(accepted.stats.nq.on.s1.base, 0);
    await page.keyboard.down('d');
    await page.waitForFunction(() => window.game.P.moving);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => window.game.P.moving), false, 'movement continued after blur');
    await page.keyboard.up('d');
    // Use the real enemy constructor, hit detection and reward path outside the city.
    await page.evaluate(async () => {
      const { P, world } = game;
      const { T, GRASS } = await import('/js/world.js');
      const { si, sj, EXT } = world.town.city;
      for (let offset = 0; offset < 30; offset++) {
        const x = (si + EXT + 6) * T;
        const y = (sj + offset) * T;
        if (world.tileAt(x, y) < GRASS || world.objects.some(o => o.solid && Math.hypot(o.x - x, o.y - y) < 35)) continue;
        Object.assign(P, { x, y, angle: 0, face: 'right' });
        return;
      }
      throw new Error('No test clearing');
    });
    for (let n = 1; n <= 3; n++) {
      await page.evaluate(() => {
        const { P } = game;
        const slime = __game.mkEnemy('slime', P.x + 12, P.y);
        window.testSlime = slime;
        __game.push(slime);
      });
      for (let hit = 0; hit < 8; hit++) {
        if (await page.evaluate(() => testSlime.dead)) break;
        await page.keyboard.press('j');
        await page.waitForTimeout(330);
      }
      assert(await page.evaluate(() => testSlime.dead && !testSlime.gone), 'Slime was not defeated');
      assert.equal(await page.evaluate(() => game.P.stats.k.slime), n);
    }
    const hunted = await save();
    assert.equal(hunted.quest, 1);
    assert.equal(hunted.stats.k.slime, 3);
    assert(hunted.inv.gel >= 3);
    await page.evaluate(() => {
      const { P, npcs } = window.game;
      const ilsa = npcs.find(n => n.id === 'ilsa');
      P.x = ilsa.x;
      P.y = ilsa.y + 12;

    });
    await page.locator('#bUse').filter({ hasText: 'Warden Ilsa' }).waitFor();
    await page.keyboard.press('e');
    await page.locator('#talk.open').waitFor();
    await page.locator('#cineSkip').tap();
    await page.locator('[data-talk="done"]').tap();
    const completed = await save();
    assert.equal(completed.stats.nq.done.s1, 1);
    assert.equal(completed.stats.nq.on.s1, undefined);
    assert.equal(completed.inv.cooked, (accepted.inv.cooked || 0) + 2);
    await page.reload();
    await page.locator('#start.ready #tapGo').tap();
    await page.locator('body.playing').waitFor();
    const resumed = await save();
    assert.equal(resumed.stats.nq.done.s1, 1);
    assert.equal(resumed.inv.cooked, completed.inv.cooked);
    await page.evaluate(() => {
      const { P } = window.game;
      P.inv.tonic = 3;
      P.hp = P.maxHp;
      P.food = 40;
    });
    await page.keyboard.press('b');
    await page.keyboard.press('2');
    await page.locator('[data-item="tonic"]').tap();
    const tonic = page.locator('[data-eat="tonic"]');
    await tonic.tap();
    assert.equal(await page.evaluate(() => game.P.inv.tonic), 3, 'Tonic wasted at full health');
    await page.evaluate(() => { game.P.hp = 10; });
    await tonic.tap();
    await tonic.tap();
    assert.equal(await page.evaluate(() => game.P.inv.tonic), 2, 'Tonic cooldown bypassed');
    await page.locator('[data-item="cooked"]').tap();
    await page.locator('[data-eat="cooked"]').tap();
    const afterMeal = await save();
    assert.equal(afterMeal.inv.cooked, resumed.inv.cooked - 1);
    assert.equal(afterMeal.inv.tonic, 2);
    assert(afterMeal.food > 40);
    assert.deepEqual(errors, []);
    console.log('Chapter one dialogue, movement, slime combat, hand-in and reload passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
