// Isolated student slots during Nettle's errand. Only approach positions are staged.
const { webkit } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    for (const wide of [false, true]) {
      if (process.argv[2] && process.argv[2] !== (wide ? 'wide' : 'tall')) continue;
      const p = await browser.newPage({
        isMobile: true,
        hasTouch: true,
        serviceWorkers: 'block',
        viewport: wide ? { width: 640, height: 435 } : { width: 435, height: 640 },
      });
      p.setDefaultTimeout(24000);
      const errors = [];
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.stack);
      });
      p.on('console', (e) => {
        if (/frame failed|checkpoint failed|shader error/i.test(e.text()))
          errors.push(e.text().slice(0, 200)), console.error(e.text().slice(0, 200));
      });
      await p.route('https://**', (r) => r.abort());
      await p.route('**/game.js*', async (r) => {
        const response = await r.fetch();
        await r.fulfill({
          response,
          body:
            (await response.text()) +
            `
     window.termPet={
       cache(move=true){
         const c=world.objects.find(o=>o.type==='cache'&&o.id===101);
         if(move){Object.assign(P,{x:c.x,y:c.y+18});renderUsePrompt()}
         return cacheOpen(c);
       },
       read(){
         const {lostForest:f,trailBonds:b,nq,caches}=P.stats;
         return {entry:f.entry,reply:f.seen.postReply,day:clock.day,quest:storyNow().id,done:nq.done.s4,
          berry:P.inv.berry,cooked:P.inv.cooked,essence:P.inv.essence||0,tonic:P.inv.tonic||0,
          dog:b.dog,cat:b.cat,caches:caches[1]};
       }
     };`,
        });
      });
      await p.addInitScript((wide) => {
        const key = 'pocketrealms.save.v2';
        if (localStorage.getItem(key)) return;
        const lostForest = {
          campaign: true,
          edition: 1,
          done: true,
          college: true,
          awakened: true,
          step: 21,
          age: 18,
          entry: wide ? 'lamp' : 'well',
          seen: { dispatch: 'sound', postReply: 'silence' },
        };
        const trailBonds = {
          dog: {
            name: 'Rowan',
            level: 3,
            signal: 'tap',
            adopted: true,
            order: 'follow',
            affection: '8',
            care: { pet: '4', feed: '4' },
            fed: '4',
            found: wide ? '3' : '4',
          },
          cat: { name: 'Moss', level: 3, signal: 'blink', adopted: true, order: 'home', affection: 5 },
        };
        const stats = {
          lostForest,
          trailBonds,
          caches: { 1: wide ? true : ['101'] },
          nq: { on: { s4: true }, done: { s1: 1 } },
          festDay: new Date().toDateString(),
        };
        localStorage.setItem(
          key,
          JSON.stringify({
            v: 3,
            wv: 3,
            floor: 1,
            name: 'Aster',
            x: 2824,
            y: 3020,
            hp: 100,
            maxHp: 100,
            food: 80,
            warm: 80,
            lvl: 8,
            day: 4,
            t: 0.3,
            inv: { cooked: '2', berry: '2' },
            stats,
          }),
        );
      }, wide);
      const read = () => p.evaluate(() => termPet.read());
      const start = async () => {
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.termHud.playing #boot.out', { state: 'attached' });
        await p.waitForFunction(() => window.__r3?.nearbyPets?.dog);
      };
      const reload = async () => {
        const before = await read();
        await p.reload();
        await start();
        assert.deepEqual(await read(), before);
      };
      const pets = async () => {
        await p.tap('#bPhone');
        await p.tap('[data-app=pets]');
      };
      const act = (id) => p.tap('.petBook [data-act=' + id + ']');
      await p.goto((process.env.BASE || 'http://127.0.0.1:8203') + '/play.html');
      await start();
      const opened = await p.evaluate(() => termPet.cache(false));

      await p.waitForFunction(() => __r3.nearbyPets.dog);
      await pets();
      await p.waitForFunction(
        () => getComputedStyle(document.querySelector('.trailPets')).opacity === '1',
      );
      assert.ok(
        await p.evaluate(() => {
          const el = document.querySelector('.trailPets');
          const book = el.querySelector('.petBook').getBoundingClientRect();
          return el.scrollWidth <= el.clientWidth + 1 && book.right <= innerWidth - 72;
        }),
      );
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/pet-' + wide + '.png' });
      await act('back');
      await p.tap('#phone [data-app=pets]');
      const fed = await p.isDisabled('.petBook [data-act=feed]');
      const found = await p.isDisabled('.petBook [data-act=find]');
      await act('pet');

      assert.equal(opened, !wide);
      assert.equal(fed, true);
      assert.equal(found, !wide);
      assert.equal((await read()).dog.affection, 8);
      await pets();
      await act('brush');
      assert.equal((await read()).dog.affection, 9);
      if (wide) {
        await pets();
        await act('find');
        await p.evaluate(() => termPet.cache());
        await p.tap('#bUse:has-text("Open")');
        await p.waitForFunction(() => termPet.read().tonic === 1);
      }
      assert.deepEqual((await read()).caches, [101]);
      assert.equal((await read()).berry, wide ? 3 : 2);
      await reload();
      assert.ok(await p.evaluate(() => termPet.cache(false)));
      await p.waitForFunction(() => __r3.nearbyPets.dog);
      await pets();
      for (const id of ['find', 'feed']) assert.ok(await p.isDisabled('.petBook [data-act=' + id + ']'));
      await act('brush');
      assert.equal((await read()).dog.affection, 9);
      const visit = () =>
        p.evaluate(() => {
          const n = __game.npcs().find((n) => n.id === 'nettle');
          Object.assign(__game.P, { x: n.x + 16, y: n.y + 15 });
          __game.openTalk(n);
        });
      await visit();
      await p.tap('#cineTap');
      await p.tap('#cineSkip');
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/later-' + wide + '.png' });
      await p.tap('#talkBtns [data-talk=bye]');
      await p.waitForFunction(() => !__game.paused);
      // Face south before walking away. Holding back turns the follow camera around.
      const origin = await p.evaluate(() => {
        __r3.cam.yaw = Math.PI;
        __r3.cam.yawTo = null;
        return __game.P.y;
      });
      await p.keyboard.down('w');
      try {
        await p.waitForFunction((y) => __game.P.y > y + 35, origin, { timeout: 5000 });
      } finally {
        await p.keyboard.up('w');
      }
      await reload();
      const before = await read();
      assert.equal(before.quest, 's4');
      assert.equal(before.entry, wide ? 'lamp' : 'well');
      assert.equal(before.reply, 'silence');
      await visit();
      await p.tap('#cineSkip');
      await p.tap('#talkBtns [data-talk=done]');
      await p.waitForFunction(() => termPet.read().quest === 's5');
      await reload();
      assert.deepEqual(await read(), {
        ...before,
        done: 1,
        quest: 's5',
        berry: before.berry + 4,
        essence: before.essence + 2,
      });
      assert.deepEqual(errors, []);
      console.log(wide ? 'Landscape' : 'Portrait', 'pet and cache rewards, Nettle return passed');
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
