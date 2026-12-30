// Existing student slots. Stage the gate, NPC and a full-health wild wolf.
// Damage, loot, quest credit, rewards and pagehide saves use the live game.
const { webkit } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    for (const away of [false, true]) {
      if (process.argv[2] && process.argv[2] !== (away ? 'away' : 'home')) continue;
      const errors = [];
      const p = await browser.newPage({
        viewport: away ? { width: 640, height: 435 } : { width: 435, height: 640 },
        isMobile: true,
        hasTouch: true,
        serviceWorkers: 'block',
      });
      p.setDefaultTimeout(24000);
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.stack);
      });
      p.on('console', (e) => {
        if (/frame failed|checkpoint failed|shader error/i.test(e.text()))
          errors.push(e.text().slice(0, 300));
      });
      await p.route('https://**', (r) => r.abort());
      await p.route('**/game.js*', async (r) => {
        const response = await r.fetch();
        await r.fulfill({
          response,
          body:
            (await response.text()) +
            `
 window.huntTest={
 spawn(){
   for(let d=(world.town?.r||170)+140;d<1800;d+=32){
     for(let a=0;a<6.28;a+=.23){
       const x=world.spawn.x+Math.cos(a)*d,y=world.spawn.y+Math.sin(a)*d;
       if(!walkable(x,y)||nearWard(x,y,6)||blocked(x,y,9)||blocked(x+17,y,8)||!walkable(x+17,y))continue;
       Object.assign(P,{x,y,angle:0});
       enemies.length=0;
       const e=mkEnemy('wolf',P.x+17,P.y);
       enemies.push(e);
       return !warded() && !warded(e) && wepId()==="blade";
     }
   }
 },
 dusk(){clock.t=.87;updateClock(0)},
 daylight(){
   // Run past the old two-second fade, without awarding anything.
   this.spawn();
   const e=enemies[0];
   e.x+=85;
   for(let i=0;i<65;i++)updateEnemies(.035);
   const present=enemies.includes(e)&&!e.dying;
   enemies.length=0;
   return [clock.night,present];
 },
 route(){
   enemies.length=0;
   Object.assign(P,{x:world.spawn.x,y:world.spawn.y});
   const noon=questTarget();
   clock.t=.77;updateClock(0);
   const edge=questTarget();
   if(edge){P.x=edge.x;P.y=edge.y}
   const reached=questTarget();
   this.spawn();
   const pack=questTarget();
   const found=pack===enemies[0];
   enemies.length=0;
   return [noon,edge?.hunt,reached,found];
 },
 gate(){
   const g=world.objects.find(o=>o.type==='gate');
   Object.assign(P,{x:g.x,y:g.y+16});
   openGate();
 },
 read(){
   const {stats:s,inv:i}=P;
   const credit=id=>nqProg(questById.get(id));
   return {floor:FLOOR,lesson:storyNow().id,credit:[credit("s5"),credit("i2"),credit("w2")],
    wolf:s.k?.wolf||0,meat:i.meat,hide:i.hide,got:s.got.hide,searched:s.searched,remains:remains.length,
    iron:i.iron||0,cooked:i.cooked||0,done:s.nq.done.s5,entry:s.lostForest.entry,reply:s.lostForest.seen.postReply};
 }
 };`,
        });
      });
      await p.addInitScript((away) => {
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
          entry: away ? 'well' : 'lamp',
          seen: { dispatch: 'sound', postReply: 'silence' },
        };
        const on = away ? { i2: true, w2: { base: '4' }, s5: { base: '4' } } : { s5: { base: 0 } };
        const stats = {
          festDay: new Date().toDateString(),
          lostForest,
          nq: { on, done: { s1: 1, i1: 1, w1: 1 } },
          k: away ? { wolf: '5' } : [],
          searched: '2',
          got: { hide: '6' },
        };
        localStorage.setItem(
          key,
          JSON.stringify({
            v: 3,
            wv: 3,
            floor: away ? 3 : 1,
            maxFloor: 3,
            name: 'Aster',
            x: 2824,
            y: 3020,
            hp: 146,
            maxHp: 146,
            food: 80,
            warm: 80,
            lvl: 8,
            day: 4,
            t: 0.3,
            blade: 3,
            inv: { hide: '6', meat: '2' },
            stats,
          }),
        );
      }, away);
      const read = () => p.evaluate(() => huntTest.read());
      const start = async () => {
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.termHud.playing #boot.out', { state: 'attached' });
      };
      const reload = async () => {
        const before = await read();
        await p.reload();
        await start();
        assert.deepEqual(await read(), before);
      };
      const wander = async () => {
        // Use the movement side of the actual HUD while the contract is open.
        const moved = await p.evaluate(async () => {
          const { P } = __game;
          const x = innerWidth * 0.24,
            y = innerHeight * 0.67;
          const target = document.elementFromPoint(x, y);
          const at = [P.x, P.y];
          function touch(type, dx, dy) {
            const finger = { identifier: 70, clientX: x + dx, clientY: y + dy, target };
            const event = new Event(type, { bubbles: true, cancelable: true });
            Object.assign(event, {
              touches: type === 'touchend' ? [] : [finger],
              changedTouches: [finger],
            });
            target.dispatchEvent(event);
          }
          for (const [dx, dy] of [
            [0, 56],
            [-56, 0],
            [0, -56],
            [56, 0],
          ]) {
            touch('touchstart', 0, 0);
            touch('touchmove', dx, dy);
            await new Promise((resolve) => setTimeout(resolve, 650));
            touch('touchend', dx, dy);
            if (Math.hypot(P.x - at[0], P.y - at[1]) > 15) return true;
          }
          return false;
        });
        assert.ok(moved, 'could not walk away from the hunt');
      };
      const fight = async (expected) => {
        const before = await read();
        assert.ok(await p.evaluate(() => huntTest.spawn()));
        for (let i = 0; i < 8; i++) {
          await p.tap('#bAtk');
          await p.waitForTimeout(470);
          if ((await read()).remains) break;
        }
        const killed = await read();
        console.log('kill', JSON.stringify(killed));
        assert.deepEqual(killed.credit, expected);
        assert.equal(killed.wolf, before.wolf + 1);
        assert.equal(killed.meat, before.meat + 1);
        assert.equal(killed.hide, before.hide + 2);
        assert.equal(killed.remains, 1);
        await p.tap('#bUse:has-text("Loot")', { timeout: 4000 });
        await p.waitForFunction(() => !huntTest.read().remains);
        const looted = await read();
        assert.equal(looted.hide, killed.hide + 1);
        assert.equal(looted.got, looted.hide);
        assert.equal(looted.searched, before.searched + 1);
        assert.deepEqual(looted.credit, expected);
      };
      await p.goto((process.env.BASE || 'http://127.0.0.1:8203') + '/play.html');
      await start();
      assert.deepEqual(await p.evaluate(() => huntTest.daylight()), [false, away]);
      if (away) {
        assert.deepEqual((await read()).credit, [1, 0, 1]);
        // Free-roaming wolves also retire on the upper floors at dawn.
        await p.evaluate(() => huntTest.dusk());
        await fight([1, 0, 2]);
        await reload();
        await p.waitForSelector('#quest:has-text("Floor 1")');
        await p.evaluate(() => huntTest.gate());
        await p.tap('#gatebox [data-f="1"]');
        await p.waitForFunction(() => __game.FLOOR === 1);
        await p.waitForSelector('body.playing #boot.out', { state: 'attached' });
        await p.evaluate(() => huntTest.route());
        await fight([2, 1, 2]);
      } else {
        await p.waitForSelector('#quest:has-text("sunset (19:40)")');
        assert.deepEqual(await p.evaluate(() => huntTest.route()), [null, 1, null, true]);
        await fight([1, 0, 0]);
        await reload();
        await fight([2, 0, 0]);
      }
      await wander();
      await reload();
      await fight(away ? [3, 2, 2] : [3, 0, 0]);
      await p.waitForSelector('#quest:has-text("Return to")');
      const before = await read();
      const visit = () =>
        p.evaluate(() => {
          const n = __game.npcs().find((n) => n.id === 'ilsa');
          Object.assign(__game.P, { x: n.x + 16, y: n.y + 15 });
          __game.openTalk(n);
        });
      await visit();
      if (away) {
        await p.tap('#cineTap');
        await p.tap('#cineSkip');
        await p.tap('#talkBtns [data-talk=switch]');
        await p.waitForSelector('#talkBtns[data-quest=i2]');
        await p.tap('#talkBtns [data-talk=bye]');
        await reload();
        assert.deepEqual(await read(), before);
        await visit();
      }
      await p.tap('#cineSkip');
      await p.tap('#talkBtns [data-talk=done]');
      await p.waitForFunction(() => huntTest.read().lesson === 's6');
      await reload();
      const after = await read();
      assert.deepEqual(after, {
        ...before,
        lesson: 's6',
        credit: [0, ...before.credit.slice(1)],
        iron: before.iron + 2,
        cooked: before.cooked + 2,
        done: 1,
      });
      assert.equal(after.entry, away ? 'well' : 'lamp');
      assert.equal(after.reply, 'silence');
      assert.deepEqual(errors, []);
      console.log(away ? 'Away' : 'Home', 'combat, loot, reload and handoff passed');
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
