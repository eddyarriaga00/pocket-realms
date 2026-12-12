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
    await page.route('https://**', route => route.abort());
    await page.route('**/world3d.js', route => route.fulfill({
      contentType: 'text/javascript',
      body: `export function createR3D(game) {
        window.game = game;
        return {
          render() {}, cam: { yaw: 0 }, heroReady: () => true, skinOk: () => true,
          portrait: () => document.createElement('canvas'), rot: (x,y) => [x,y],
          inView: () => false, toS: () => [-100,-100,10],
        };
      }`,
    }));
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
    // Seed the hunt counter and place the player by Ilsa to isolate hand-in logic.
    await page.evaluate(() => {
      const { P, npcs } = window.game;
      const ilsa = npcs.find(n => n.id === 'ilsa');
      P.x = ilsa.x;
      P.y = ilsa.y + 12;
      P.stats.k = { ...P.stats.k, slime: 3 };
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
    console.log('Chapter one dialogue, movement, hand-in and reload passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
