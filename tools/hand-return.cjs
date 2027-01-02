// WebKit touch rehearsal with isolated save slots. BASE and SHOTS are optional.
const {webkit} = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const {CHILD} = await import('../js/eclipse/childhood.js');
  const browser = await webkit.launch({executablePath: process.env.WEBKIT});
  const runs = process.argv.slice(2);
  if (!runs.length)
    runs.push(
      '3-0-435',
      '28-2-435',
      '13-1-640',
      '13-0-435-reload',
      '3-0-640',
      '13-1-435',
      '28-2-640',
      '3-0-640-skip',
      '13-1-435-skip',
      '28-2-435-skip',
    );
  try {
    for (const spec of runs) {
      const [beat, i, width] = spec.split('-').map(Number),
        b = CHILD[beat];
      const p = await browser.newPage({
        viewport: {width, height: 1075 - width},
        hasTouch: true,
        isMobile: true,
        serviceWorkers: 'block',
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => {
        if (/frame failed|shader error|checkpoint failed/i.test(m.text())) errors.push(m.text());
      });
      await p.route('https://**', (r) => r.abort());
      p.setDefaultTimeout(24000);
      const at = b.pts?.[i] || b.to,
        pos = [at[0] - 0.43, at[1] + 0.84];
      await p.addInitScript(
        ({beat, i, pos, age}) => {
          if (localStorage.getItem('pocketrealms.save.v2')) return;
          const child = {beat, chase: 0, v: 6, intro: 1, cut7: 1, i, said: {cricket: 'Pip'}};
          const lostForest = {campaign: true, edition: 1, mode: 'standard', step: 0, age, child};
          localStorage.setItem(
            'pocketrealms.save.v2',
            JSON.stringify({
              v: 3,
              wv: 3,
              name: 'Aster',
              x: pos[0] * 16,
              y: pos[1] * 16,
              hp: 100,
              maxHp: 100,
              food: 90,
              warm: 100,
              inv: {wood: 7},
              lvl: 4,
              floor: 1,
              t: 0.31,
              day: 1,
              stats: {lostForest},
            }),
          );
        },
        {beat, i, pos, age: b.age},
      );
      const snap = async (tag) => {
        if (process.env.SHOTS) await p.screenshot({path: process.env.SHOTS + '/' + spec + '-' + tag + '.jpg'});
      };
      const load = async (re = false) => {
        if (re) await p.reload();
        else await p.goto((process.env.BASE || 'http://127.0.0.1:8239') + '/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot', {state: 'hidden'});
        await p.waitForFunction(() => window.__r3?.heroReady());
        await p.waitForTimeout(550);
      };
      const start = async () => {
        await p.evaluate((pos) => Object.assign(__game.P, {x: pos[0] * 16, y: pos[1] * 16}), pos);
        await p.waitForTimeout(620);
        await snap('ready');
        // At the rail, Elias finishes explaining the approach before
        // the hand prompt enables. His recording can outlast the walk.
        if (b.mare) await p.waitForSelector('#bUse:not([data-wait])', {timeout: 16000});
        await p.tap('#bUse', {timeout: 4600});
        await p.waitForSelector('body.storyApproach', {timeout: 12000});
        await snap('step');
        await p.waitForSelector('#handWork', {timeout: 5500});
        assert.equal(await p.locator('body.storyApproach,.turnShade').count(),0);
      };
      try {
        await load();
        await start();
        // Reload in the middle of a gesture. No partial count or stale pointer may
        // leak through, and an unfinished action must still be available.
        if (spec.includes('reload')) {
          if (beat !== 28) {
            await p.keyboard.down('Space');
            await p.waitForFunction(() => __game.G3.deed?.k > 0.22);
          }
          await p.setViewportSize({width: 1075 - width, height: width});
          await load(true);
          await p.keyboard.up('Space');
          assert.equal(await p.locator('#workStage').count(), 0);
          assert.equal(await p.evaluate(() => __game.P.stats.lostForest.child.beat), beat);
          await start();
          assert.equal(await p.evaluate(() => __game.G3.deed.k), 0);
        }
        if (spec.includes('skip')) {
          await p.tap('#handSkip');
        } else {
          if (beat === 28) {
            for (let a = 0; a < 4 && (await p.evaluate(() => __game.G3.deed.id === 'catch')); a++) {
              await p.tap('#handWork');
              await p.waitForTimeout(660);
            }
            await p.waitForFunction(() => __game.G3.deed.id === 'tuck');
          }
          const hold = async () => {
            const box = await p.locator('#handWork').boundingBox();
            await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
            await p.mouse.down();
          };
          await hold();
          await p.waitForFunction(() => __game.G3.deed?.k > 0.46, undefined, {timeout: 7000});
          await snap('held');
          await p.evaluate(() => {
            const rect = (s) => document.querySelector(s).getBoundingClientRect();
            const button = rect('#handWork'),
              skip = rect('#handSkip'),
              subs = rect('#subs');
            if (subs.bottom > button.top || skip.bottom > innerHeight || button.left < 0 || skip.right > innerWidth)
              throw Error('Overlapping or clipped hand controls');
          });
          await p.waitForFunction(
            () => __game.G3.deed?.done || ['stroke','ring','shut'].includes(__game.G3.deed?.id) || !__game.G3.deed,
            undefined,
            {timeout: 8400},
          );
          await p.mouse.up();
          if (beat === 13 && i===0) {
            assert.equal(await p.evaluate(()=>__game.G3.deed.id),'shut');
            await hold();
            await p.waitForFunction(()=>__game.G3.deed?.done||!__game.G3.deed);
            await p.mouse.up();
          } else if (beat === 13) {
            // The Hunter answers the sustained press. Ring twice before leaving.
            assert.equal(await p.evaluate(()=>__game.G3.deed?.id),'ring');
            await p.tap('#handWork');
            await p.tap('#handWork');
          }
          if (beat === 3) {
            for (let i = 0; i < 3; i++) await p.tap('#handWork');
            await p.waitForTimeout(320);
            await snap('stroke');
          }
        }
        await p.waitForSelector('#workStage', {state: 'detached', timeout: 6000});
        await p.waitForTimeout(650);
        await snap('end');
        if (beat === 3) await p.waitForSelector('#forestScene[open]');
        else {
          const child = await p.evaluate(() => __game.P.stats.lostForest.child);
          if(beat===13&&i===0)assert.deepEqual([child.beat,child.i],[beat,1]);
          else assert.equal(child.beat, beat + 1);
          if (beat === 28) assert.equal(child.said.banner, 'tuck');
        }
        assert.deepEqual(errors, []);
        console.log(spec, 'PASS');
      } catch (e) {
        console.log('FAIL', spec, e.message.slice(0, 180), errors);
        await snap('fail');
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
