const readTalk=require('./read-talk.cjs');
// Two existing first-term slots. Only the NPC approach and the initial data
// are staged. Dialogue, XP, gifts, Character and pagehide saves run normally.
const { webkit } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    for (const sign of ['name', 'moon']) {
      if (process.argv[2] && process.argv[2] !== sign) continue;
      const old = sign === 'name';
      const page = await b.newPage({
        viewport: old ? { width: 435, height: 640 } : { width: 640, height: 435 },
        isMobile: true,
        hasTouch: true,
        serviceWorkers: 'block',
      });
      page.setDefaultTimeout(22000);
      const errors = [];
      page.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.stack);
      });
      page.on('console', (e) => {
        if (
          /frame failed|checkpoint failed|invalid checkpoint|save could not|shader error/i.test(e.text())
        )
          errors.push(e.text());
      });
      await page.route('https://**', (r) => r.abort());
      await page.route('**/game.js*', async (r) => {
        const response = await r.fetch();
        await r.fulfill({
          response,
          body:
            (await response.text()) +
            `
     window.recordQA={
      progress(){
       const s=P.stats,f=s.lostForest;
       return {xp:P.xp,level:P.lvl,hp:P.maxHp,awake:hasPrivateSystem(),reply:f.seen.postReply,
        first:f.awakeLevel,signature:f.signature,lesson:storyNow().id,done:s.nq.done.s6,
        gp:s.gp,rep:s.rep,completed:s.npcDone,glass:s.wish?.glass,coin:P.inv.coin,warning:saveWarning};
      },
      rate(){return (1+0.1*partyNear())*(1+(bonus('xp')+SOC.xpBonus())/100)}
     };`,
        });
      });
      await page.addInitScript((old) => {
        const key = 'pocketrealms.save.v2';
        if (localStorage.getItem(key)) return;
        const lostForest = {
          campaign: true,
          edition: old ? undefined : 1,
          step: 21,
          done: true,
          college: true,
          age: 18,
          awakeLevel: old ? 2 : 3,
          entry: old ? 'well' : 'lamp',
          seen: {
            farewell: old ? 'wrist' : 'wick',
            dispatch: 'line',
            postReply: old ? 'answer' : 'silence',
          },
        };
        const stats = {
          lostForest,
          log: old ? true : [null, { d: 1, f: 1, k: 'me', t: 'Wait for the bell.' }],
          nq: { on: { s6: { base: 0 }, i1: { base: 0 } }, done: { s5: 1 } },
          npcDone: '5',
          rep: '25',
          gp: '28',
          wish: old ? { glass: '90', total: 2 } : { total: 2 },
          festDay: new Date().toDateString(),
        };
        localStorage.setItem(
          key,
          JSON.stringify({
            v: 3,
            wv: 3,
            name: 'Aster',
            x: 2984,
            y: 2942,
            hp: 108,
            maxHp: 124,
            food: 85,
            warm: 80,
            inv: { coin: 3, wood: 7 },
            lvl: 5,
            xp: 150,
            blade: 3,
            floor: 1,
            t: 0.31,
            day: 3,
            stats,
          }),
        );
      }, old);
      const read = () => page.evaluate(() => recordQA.progress());
      const start = async () => {
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('body.termHud.playing #boot.out', { state: 'attached' });
      };
      const visit = async () => {
        await page.evaluate(() => {
          const n = __game.npcs().find((n) => n.id === 'bram');
          Object.assign(__game.P, { x: n.x + 16, y: n.y + 15 });
          __game.openTalk(n);
        });
        await readTalk(page);
      };
      const record = async () => {
        const state = await read();
        await page.tap('#bPhone');
        await page.tap('#phone [data-app=me]');
        await page.tap('.veilBook summary');
        const el = page.locator('.veilBook .veilRecord');
        await el.scrollIntoViewIfNeeded();
        assert.equal(await el.locator('.veilHolder').innerText(), 'Aster');
        assert.equal(await el.locator('.veilStats b').first().innerText(), String(state.level));
        assert.equal(
          await el.locator('.veilXP span').last().innerText(),
          state.xp + ' / ' + (30 + 25 * state.level) + ' XP',
        );
        assert.deepEqual(
          await el.locator('dd').allTextContents(),
          state.level === 5 ? ['+1', 'Level 6'] : ['+2', 'Level 9'],
        );
        assert.equal(
          await el.locator('.veilMemory b').textContent(),
          'The first cut · Level ' + state.first,
        );
        assert.match(await el.locator('.veilMemory').textContent(), old ? /wrist/ : /lamp/);
        if (process.env.SHOTS)
          await page.screenshot({ path: process.env.SHOTS + '/' + sign + state.level + '.png' });
        assert.ok(await el.evaluate((node) => node.scrollWidth <= node.clientWidth + 1));
        const pane = async (name) => page.tap('[data-view=profile][data-value=' + name + ']');
        await pane('quests');
        const book = page.locator('.termStory');
        assert.match(await book.innerText(), state.level === 5 ? /Return to Old Bram/i : /Find Nettle/i);
        assert.equal(await book.locator('details').count(), state.level === 5 ? 5 : 6);
        if (state.level === 6) {
          await book.locator('details summary').first().tap();
          assert.match(
            await book.locator('details[open] p').innerText(),
            old ? /carve my name/ : /carve a crescent/,
          );
        }
        if (process.env.SHOTS)
          await page.screenshot({
            path: process.env.SHOTS + '/' + sign + '-quests' + state.level + '.png',
          });
        if (state.level === 5) {
          await page.tap('[data-track=i1]');
          assert.equal(await page.evaluate(() => __game.P.stats.trackedQuest), 'i1');
          await page.tap('[data-drop=i1]');
          assert.ok(await page.evaluate(() => !!__game.P.stats.nq.on.i1));
          await page.tap('[data-drop=i1]');
        }
        await pane('record');
        const info = await page.innerText('#tabbody');
        assert.match(info, state.level === 5 ? /28 guild points/ : /43 guild points/);
        assert.match(info, state.level === 5 ? /25 \/ 30/ : /35 \/ 80/);
        await pane('hero');
        await page.tap('#bagClose');
        await page.tap('#phHomeBar');
        await page.waitForFunction(() => !__game.paused);
      };
      await page.goto((process.env.BASE || 'http://127.0.0.1:8203') + '/play.html');
      await start();
      const before = await read();
      console.log(sign, 'before', before);
      await record();
      await visit();
      await page.tap('#talkBtns [data-talk=bye]');
      await page.reload();
      await start();
      assert.deepEqual(await read(), before);
      assert.ok(
        await page.evaluate(
          () => !__game.P.stats.trackedQuest && !__game.P.stats.nq.on.i1 && !!__game.P.stats.nq.on.s6,
        ),
      );
      await visit();
      const xp = Math.round(100 * (await page.evaluate(() => recordQA.rate()))) - 5;
      await page.tap('#talkBtns [data-sign=' + sign + ']');
      const after = await read();
      console.log(sign, 'claimed', after);
      await page.reload();
      await start();
      const returned = await read();
      console.log(sign, 'returned', returned, errors);
      assert.deepEqual(returned, after);
      assert.deepEqual(before, {
        level: 5,
        hp: 124,
        xp: 150,
        awake: true,
        first: old ? 2 : 3,
        reply: old ? 'answer' : 'silence',
        signature: undefined,
        lesson: 's6',
        done: undefined,
        gp: 28,
        rep: 25,
        completed: 5,
        glass: old ? 90 : 0,
        coin: 3,
        warning: false,
      });
      assert.deepEqual(after, {
        ...before,
        xp,
        level: 6,
        hp: 130,
        signature: sign,
        lesson: 's7',
        done: 1,
        gp: 43,
        rep: 35,
        completed: 6,
        glass: before.glass + 80,
        coin: 48,
      });
      await record();
      await page.tap('#bPhone');
      await page.tap('#phone [data-app=notes]');
      const notes = await page.innerText('#jBody');
      if (!old) assert.match(notes, /Wait for the bell/);
      assert.match(notes, /Guild raised me to Rank E/);
      assert.equal((notes.match(/Finished Aetheris · Lesson 6/g) || []).length, 1);
      assert.deepEqual(errors, []);
      console.log(sign, 'record and rank passed');
      await page.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
