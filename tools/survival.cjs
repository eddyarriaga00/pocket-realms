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
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    await page.keyboard.press('b');
    await page.keyboard.press('4');
    await page.locator('[data-rsel="bandage"]').tap();
    const bandages = page.locator('[data-craft="bandage"]');
    await bandages.last().tap();
    const healed = await saved();
    assert.equal(healed.hp, 100);
    assert.equal(healed.inv.berry, 8);
    assert.equal(healed.inv.gel, 8);
    assert(await bandages.first().isDisabled());
    await page.locator('[data-rsel="tonic"]').tap();
    await page.locator('[data-craft="tonic"][data-n="2"]').tap();
    const brewed = await saved();
    assert.equal(brewed.inv.berry, 0);
    assert.equal(brewed.inv.gel, 2);
    assert.equal(brewed.inv.tonic, (healed.inv.tonic || 0) + 2);
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      const { P, world } = game;
      P.x = world.spawn.x + 70;
      P.y = world.spawn.y + 22;
      game.clock.t = 0.75;
      P.warm = 0;
      P.food = 40;
    });
    await page.waitForFunction(() => game.P.hp < 99 && game.P.warm === 0);
    await page.evaluate(() => {
      const { P, world } = game;
      P.x = world.spawn.x;
      P.y = world.spawn.y + 22;
    });
    await page.waitForFunction(() => game.P.warm > 2);
    await page.evaluate(() => {
      const { P, world } = game;
      P.x = world.spawn.x + 70;
      P.warm = 60;
      P.hp = 0.1;
      P.food = 0;
    });
    await page.locator('#dead.on').waitFor();
    const fallen = await saved();
    assert.equal(fallen.dead, true);
    assert.equal(fallen.stats.deaths, 1);
    assert(fallen.hospitalBill > 0);
    const position = await page.evaluate(() => [game.P.x, game.P.y]);
    await page.reload();
    await resume();
    const after = await saved();
    assert.equal(after.hp, 0);
    assert.equal(after.stats.deaths, 1);
    assert.equal(after.inv.coin, fallen.inv.coin);
    assert.equal(after.hospitalBill, fallen.hospitalBill);
    await page.locator('#dead.on').waitFor();
    await page.setViewportSize({ width: 568, height: 320 });
    await page.waitForTimeout(450);
    for (const button of ['#respawn', '#reviveBtn']) {
      const bounds = await page.locator(button).boundingBox();
      if (button === '#reviveBtn' && !bounds) continue;
      assert(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 320, button + ' clipped');
    }
    await page.locator('#respawn').tap();
    const respawned = await saved();
    assert.equal(respawned.dead, false);
    assert.equal(respawned.inv.tonic, brewed.inv.tonic);
    assert.equal(respawned.inv.wood, 0);
    assert.equal(respawned.floors[1].grave[2].wood, 12);
    assert.equal(respawned.hp, 100);
    assert(respawned.food >= 60 && respawned.warm >= 70);
    await page.evaluate(([x, y]) => Object.assign(game.P, { x, y }), position);
    await page.waitForFunction(() => game.P.inv.wood === 12);
    const recovered = await saved();
    assert.equal(recovered.inv.wood, 12);
    assert.equal(recovered.floors[1].grave, null);
    assert.equal(recovered.stats.got.wood || 0, 0);
    // Force a nearby helper and exercise the alternate recovery path.
    await page.evaluate(() => {
      const { P, bots } = game;
      Object.assign(bots[0], { x: P.x + 2, y: P.y });
      P.hp = 0.01;
      P.food = 0;
    });
    await page.locator('#dead.on').waitFor();
    await page.locator('#reviveBtn').tap();
    await page.waitForFunction(() => !game.P.dead);
    const revived = await saved();
    assert.equal(revived.dead, false);
    assert.equal(revived.hp, 50);
    assert.equal(revived.stats.deaths, 2);
    assert.equal(revived.inv.wood, 12);
    assert.deepEqual(errors, []);
    console.log('Crafting, cold, shrine warmth, starvation, reload, grave and revival passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
