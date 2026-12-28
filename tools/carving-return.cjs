const {webkit} = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await webkit.launch({executablePath: process.env.WEBKIT});
  try {
    for (const stage of ['wake-435', 'skip-640', 'lamp-435']) {
      const [where, width] = stage.split('-'),
        lamp = where === 'lamp';
      const p = await browser.newPage({
        viewport: {width: +width, height: 1075 - width},
        hasTouch: true,
        isMobile: true,
        serviceWorkers: 'block',
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => {
        if (/frame failed|checkpoint failed|shader error/i.test(m.text())) errors.push(m.text());
      });
      await p.route('https://**', (r) => r.abort());
      p.setDefaultTimeout(42000);
      await p.addInitScript((lamp) => {
        const key = 'pocketrealms.save.v2';
        if (localStorage.getItem(key)) return;
        const f = {
          campaign: true,
          edition: 1,
          step: lamp ? 1 : 0,
          age: 12,
          mode: 'standard',
          dawn: {intro: 1, road: 1},
          seen: lamp
            ? {waking: true, lantern: true, berries: 'passed', tags: 'passed', trunk: true, reach: true, banners: true}
            : {},
        };
        if (lamp) Object.assign(f, {line: 2, bell: 'read'});
        localStorage.setItem(
          key,
          JSON.stringify({
            v: 3,
            wv: 3,
            floor: 1,
            x: (lamp ? 440.5 : 444.6) * 16,
            y: (lamp ? 210.9 : 284.4) * 16,
            hp: 118,
            maxHp: 118,
            food: 95,
            warm: 98,
            day: 3,
            t: 0.25,
            name: 'Ash',
            inv: {wood: 7},
            lvl: 5,
            xp: 4,
            stats: {lostForest: f},
          }),
        );
      }, lamp);
      const load = async (again) => {
        if (again) await p.reload();
        else await p.goto(process.env.BASE + '/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot', {state: 'hidden'});
        await p.waitForFunction(() => window.__r3?.heroReady());
      };
      const tap = async (text) => p.locator('#forestScene[open] footer button', {hasText: text}).tap();
      const snap = async (tag) => {
        await p.waitForFunction(() => __r3.scene.getObjectByName('Chipped wooden fish')?.visible);
        const framed = await p.evaluate(() => {
          const {scene, chars, camera, T} = __r3;
          const root = scene.getObjectByName('Chipped wooden fish'),
            ch = chars.get(__game.P).ch;
          const palm = ch.bones['DEF-handL'].localToWorld(new T.Vector3(0, 0.09, 0.02));
          const v = root.position.clone().project(camera);
          return {
            stance: __game.P.stance,
            pose: ch.crawlW,
            visible: ch.root.visible,
            gap: palm.distanceTo(root.position),
            x: v.x,
            y: v.y,
            z: v.z,
          };
        });
        assert.ok(
          framed.visible &&
            framed.gap < 0.035 &&
            Math.abs(framed.x) < 0.87 &&
            Math.abs(framed.y) < 0.8 &&
            Math.abs(framed.z) < 1,
          JSON.stringify(framed),
        );
        if (process.env.SHOTS) await p.screenshot({path: process.env.SHOTS + '/' + stage + '-' + tag + '.jpg'});
      };
      const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
      try {
        await load();
        if (!lamp) {
          await p.tap('#bUse');
          await tap('Open your hand');
          if (where === 'wake') {
            await p.waitForFunction(() => document.querySelector('#forestScene')?.carving?.visibleTime > 1);
            await snap('front');
            await tap('Turn it over');
            assert.equal((await saved()).dawn.fishTurned, true);
            await p.setViewportSize({width: 640, height: 435});
            await load(true);
            await p.waitForSelector('#forestScene[open]');
            assert.match(await p.innerText('#forestScene p'), /knife marks/);
            await snap('back');
          }
          await tap('Get up');
          await p.waitForFunction(() => __game.P.stats.lostForest.seen?.waking && !__game.paused);
          const f = await saved();
          assert.equal(!!f.dawn.fishTurned, where === 'wake');
          // Resume at the lamp using the same save after the intervening chase.
          await p.addInitScript(() => {
            const key = 'pocketrealms.save.v2',
              s = JSON.parse(localStorage.getItem(key)),
              f = s.stats.lostForest;
            Object.assign(f.seen, {
              lantern: true,
              berries: 'passed',
              tags: 'passed',
              trunk: true,
              reach: true,
              banners: true,
            });
            Object.assign(f, {step: 1, line: 2, bell: 'remember'});
            Object.assign(s, {x: 440.5 * 16, y: 210.9 * 16});
            localStorage.setItem(key, JSON.stringify(s));
          });
          await load(true);
        }
        await p.waitForSelector('#forestScene[open]');
        await snap('lamp');
        assert.equal(/two cuts/.test(await p.innerText('#forestScene p')), where === 'wake');
        if (where === 'skip') await tap('Skip');
        else {
          await tap('Tuck it');
          await p.waitForFunction(() => !__r3.scene.getObjectByName('Chipped wooden fish').visible);
          await tap('Go to the red post');
        }
        await p.waitForFunction(() => !__game.paused && !document.querySelector('#forestScene'));
        await p.waitForTimeout(450);
        const f = await saved();
        assert.equal(f.step, 1);
        assert.ok(f.line == null);
        assert.equal(f.bell, lamp ? 'read' : 'remember');
        assert.equal(await p.evaluate(() => __game.P.inv.wood), 7);
        assert.deepEqual(errors, []);
        console.log(stage, 'passed');
      } catch (e) {
        console.error('FAIL', stage, e.message.slice(-310), errors, (await p.innerText('body')).slice(-160));
        process.exitCode = 1;
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
