const { webkit } = require('playwright');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: { width: 720, height: 410 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    const err = [];
    p.on('console', (msg) => {
      if (/shader error/i.test(msg.text())) err.push(msg.text().slice(0, 500));
    });
    p.on('pageerror', (e) => err.push(e.message));
    await p.route('https://**', (r) => r.abort());
    await p.route('**/js/game.js*', async (r) => {
      const a = await r.fetch();
      await r.fulfill({
        response: a,
        body: (await a.text())
          .replace(
            'window.__game = {',
            'window.testHit = cause=>hurt(10,P.x-10,P.y,cause);window.__game = {',
          )
          .replace(
            'child={beat:0}',
            'child={beat:CHILD.findIndex(b=>b.mid==="mark"),i:0,v:6,intro:1}',
          ),
      });
    });
    await p.goto((process.argv[2] || 'http://localhost:8175') + '/play.html', {
      waitUntil: 'domcontentloaded',
    });
    await p.tap('#start.ready #tapGo');
    await p.tap('[data-hero="5"]');
    await p.tap('#enter');
    await p.waitForFunction(
      () => window.__game?.childDbg()?.kind === 'walk' && window.__r3?.camera,
    );
    await p.waitForTimeout(4800);
    const assert = require('node:assert/strict');
    p.setDefaultTimeout(16000);
    async function capture(label) {
      for (const [width, height] of [
        [669, 951],
        [951, 669],
        [382, 580],
        [594, 368],
      ]) {
        await p.setViewportSize({ width, height });
        await p.screenshot();
        await p.waitForTimeout(300);
        const issues = await p.evaluate(() =>
          [
            ...document.querySelectorAll(
              '#ecPause button,#bag.open .tabs button,#bag.open #bagClose,#tabbody .recipeBook button',
            ),
          ]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return (
                r.width &&
                (r.right > innerWidth + 1 ||
                  r.left < -1 ||
                  e.scrollWidth > e.clientWidth + 2)
              );
            })
            .map((e) => e.innerText),
        );
        assert.deepEqual(issues, [], label + ' at ' + width + 'px');
        if (process.env.SHOTS)
          await p.screenshot({
            path: process.env.SHOTS + '/' + label + width + '.jpg',
          });
      }
    }
    await p.evaluate(() =>
      Object.assign(__game.P.inv, {
        wood: 10,
        hide: 7,
        iron: 4,
        gel: 3,
        essence: 5,
      }),
    );
    await p.tap('#bPhone');
    assert.equal(await p.locator('.epIn h2').textContent(), 'Seren');
    await capture('kidpause');
    await p.tap('[data-p=armour]');
    await capture('kidarmour');
    await p.tap('[data-rsel=barkVest]');
    await p.tap('[data-part=wood]');
    assert.match(await p.locator('.partTip').innerText(), /tree/);
    await p.tap('[data-craft=barkVest]');
    assert.equal(await p.locator('[data-craft=barkVest]').count(), 0);
    assert.deepEqual(
      await p.evaluate(() => [
        __game.P.inv.wood,
        __game.P.inv.hide,
        __game.P.stats.wornArmour || null,
      ]),
      [6, 6, null],
    );
    await p.tap('[data-equip-armour=barkVest]');
    await p.tap('#bagClose');
    await p.tap('[data-p=resume]');
    await p.waitForFunction(
      () =>
        __r3.chars.get(__game.P)?.ch.mesh.material.userData.wornPiece ===
        'barkVest',
    );
    await p.evaluate(() =>
      Object.assign(__game.P, { x: 482 * 16, y: 203 * 16 }),
    );
    await p.keyboard.down('w');
    await p.waitForFunction(() => __game.P.stats.lostForest.away);
    await p.keyboard.up('w');
    await p.waitForFunction(() =>
      document.body.classList.contains('eclipseRoam'),
    );
    await p.tap('#bPhone');
    await capture('wanderpause');
    await p.tap('[data-p=craft]');
    await p.tap('[data-filter=armour]');
    await p.tap('[data-rsel=ironCoat]');
    await capture('forge');
    await p.tap('[data-craft=ironCoat]');
    await p.tap('[data-equip-armour=ironCoat]');
    assert.equal(await p.evaluate(() => __game.P.stats.wornArmour), 'ironCoat');
    await p.tap('[data-rsel=nightMantle]');
    await p.tap('[data-plan=nightMantle]');
    await p.tap('#bagClose');
    assert.match(
      await p.locator('[data-p=plan]').innerText(),
      /ready to craft/i,
    );
    await p.tap('[data-p=plan]');
    await p.tap('[data-craft=nightMantle]');
    await p.tap('[data-equip-armour=nightMantle]');
    assert.equal(
      await p.evaluate(() => __game.P.stats.wornArmour),
      'nightMantle',
    );
    await p.tap('[data-equip-armour=nightMantle]');
    assert.equal(
      await p.evaluate(() => __game.P.stats.wornArmour || null),
      null,
    );
    await p.tap('[data-rsel=ironCoat]');
    await p.tap('[data-equip-armour=ironCoat]');
    await p.tap('[data-tab=status]');
    await p.tap('[data-field-armour]');
    assert.match(
      await p.locator('.armourSummary').innerText(),
      /River iron coat/,
    );
    await p.tap('#bagClose');
    await p.tap('[data-p=resume]');
    await p.waitForFunction(
      () =>
        __r3.chars.get(__game.P)?.ch.mesh.material.userData.wornPiece ===
        'ironCoat',
    );
    assert.equal(
      await p.evaluate(
        () => JSON.parse(localStorage['pocketrealms.save.v2']).stats.wornArmour,
      ),
      'ironCoat',
    );
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(
      () => window.__game?.P?.stats?.wornArmour === 'ironCoat',
    );
    assert.equal(await p.evaluate(() => __game.P.name), 'Seren');
    assert.deepEqual(await p.evaluate(() => __game.P.stats.armour), {
      barkVest: true,
      ironCoat: true,
      nightMantle: true,
    });
    await p.waitForFunction(() =>
      document.body.classList.contains('eclipseRoam'),
    );
    const hits = await p.evaluate(() => {
      const player = __game.P;
      const damage = (cause, equipped) => {
        player.stats.wornArmour = equipped ? 'ironCoat' : null;
        Object.assign(player, {
          hp: player.maxHp,
          iT: 0,
          dashT: 0,
          rollT: 0,
          ward: 0,
        });
        window.testHit(cause);
        return player.maxHp - player.hp;
      };
      return ['Combat', 'Monster attack', 'Fall'].map(
        (cause) => damage(cause, false) - damage(cause, true),
      );
    });
    assert.deepEqual(hits, [3, 3, 0]);
    console.log(
      'Duo crafting, pinning, equipment, reload and combat protection passed',
    );
    console.log(err);
    assert.deepEqual(err, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
