// Resume a legacy first-term save with three competing interactions and the full ability bar.
const { webkit } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await browser.newPage({
      viewport: { width: 435, height: 640 },
      hasTouch: true,
      isMobile: true,
      serviceWorkers: 'block',
    });
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    p.setDefaultTimeout(20000);
    await p.route('https://**', (r) => r.abort());
    await p.route('**/game.js*', async (r) => {
      const response = await r.fetch();
      await r.fulfill({
        response,
        body:
          (await response.text()) +
          '\nwindow.setHand=left=>{SET.lefty=left;applyUi()};window.addChest=()=>{mkPiece(P.x+17,P.y+12,"chest");useMoreT=0;renderUsePrompt()};',
      });
    });
    await p.addInitScript(() => {
      const key = 'pocketrealms.save.v2';
      if (localStorage.getItem(key)) return;
      const lostForest = {
        campaign: true,
        edition: 1,
        done: true,
        college: true,
        step: 21,
        age: 18,
        entry: 'lamp',
        seen: { dispatch: 'sound' },
      };
      const stats = {
        festDay: new Date().toDateString(),
        lostForest,
        nq: { on: { s2: { base: 0 } }, done: { s1: 1 } },
        campKit: { bed: 1 },
        wep: { cur: 'blade', own: ['fist','blade','twin','bow','charm','luna','nova','rifle'] },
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
          xp: 12,
          day: 4,
          t: 0.3,
          bed: [2860, 3020],
          fires: [
            [2810, 3020, 0],
            [2845, 3020, 70],
          ],
          inv: { wood: 20, stone: 9, hide: 6, meat: 3, cooked: 2, fish: 1, berry: 1, tonic: 2 },
          stats,
        }),
      );
    });
    await p.goto((process.env.BASE || 'http://127.0.0.1:8203') + '/play.html');
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.termHud.playing #boot.out', { state: 'attached' });
    await p.waitForSelector('#useMore.on');
    await p.waitForFunction(() => __r3.trailDbg().vis);
    // A chest next to both fires puts Add fuel at the far end of the secondary list.
    await p.evaluate(() => addChest());
    await p.waitForSelector('#useMore button:has-text("Add fuel")');
    const failed = [];
    let count = 0;
    for (const [width, height] of [
      [435, 640],
      [640, 435],
      [382, 580],
      [594, 368],
      [669, 867],
      [951, 585],
      [440, 956],
      [874, 402],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForFunction((l) => matchMedia('(orientation:landscape)').matches === l, width > height);
      if (!process.env.NO_INSETS)
        await p.evaluate((l) => {
          for (const [k, v] of Object.entries(
            l ? { st: 0, sr: 48, sl: 0, sb: 18 } : { st: 54, sr: 0, sl: 0, sb: 23 },
          ))
            document.documentElement.style.setProperty('--' + k, v + 'px');
        }, width > height);
      await p.screenshot();
      await p.waitForTimeout(450);
      if (width === 594) {
        // The tray holds the whole loadout without scrolling.
        await p.tap('#bKit');
        assert.equal(await p.locator('#hbW [data-wep]').filter({visible:true}).count(),6);
        await p.tap('#hbW [data-wep=nova]');
        await p.waitForFunction(()=>__game.P.wep==='nova');
      }
      if (width === 382 && !process.env.NO_INSETS) {
        const wood = await p.evaluate(() => {
          const box = document.getElementById('useMore');
          if (box.scrollHeight <= box.clientHeight) throw Error('fixture should scroll');
          // column-reverse starts at the bottom in WebKit.
          box.scrollTop = -box.scrollHeight;
          const before = __game.P.inv.wood;
          const b = box.lastElementChild;
          for (const type of ['pointerdown', 'pointercancel'])
            b.dispatchEvent(
              new PointerEvent(type, {
                bubbles: true,
                cancelable: true,
                pointerType: 'touch',
                pointerId: 81,
              }),
            );
          return [before, __game.P.inv.wood];
        });
        assert.deepEqual(wood, [20, 20]);
        await p.tap('#useMore button:has-text("Add fuel")');
        assert.equal(await p.evaluate(() => __game.P.inv.wood), 19);
      }
      for (const left of [false, true]) {
        await p.evaluate((left) => setHand(left), left);
        await p.waitForTimeout(270);
        await p.tap('#bKit');
        const unreachable = await p.evaluate(() => {
          const tiles = [...document.querySelectorAll('#hotbar button')].filter(t => t.getClientRects().length);
          const bad = tiles.filter(t => {
            const r = t.getBoundingClientRect();
            return r.width < 44 || r.height < 44 || r.left < -0.5 || r.right > innerWidth + 0.5 ||
              r.top < 0 || r.bottom > innerHeight + 0.5 ||
              !t.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }).map(t => t.id || t.dataset.wep);
          return tiles.length === 10 ? bad : ['tiles ' + tiles.length, ...bad];
        });
        assert.deepEqual(unreachable, [], 'open tray ' + [width, height, left]);
        await p.tap('#bKit');
        for (const focus of [false, true]) {
          await p.waitForTimeout(270);
          const result = await p.evaluate(async () => {
            document.querySelector('#subs').innerHTML='<div class="line in"><b>Bram</b> The register is full. Find me at the shop first.</div>';
            await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
            const elems = [
              ...document.querySelectorAll(
                '#btns>button:not(.idle),#useMore.on,#zoomPill,#bPhone,#bFocus,#bCraft,#bStow,#bKit,#bBoard,#quest,#mini,#pframe,#clock,#subs',
              ),
            ].filter(
              (e) =>
                e.offsetWidth &&
                getComputedStyle(e).visibility !== 'hidden' &&
                getComputedStyle(e).opacity > 0,
            );
            const geo = (e) => e.getBoundingClientRect();
            const layout = {},
              clash = [];
            for (const [i, e] of elems.entries()) {
              const r = geo(e);
              layout[e.id] = [r.left, r.top, r.right, r.bottom].map(Math.round);
              if(e.id==='useMore' && CSS.supports('height','round(down,80px,40px)')){
                for(const button of e.children){
                  const b=geo(button);
                  const seen=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
                  if(seen>1&&seen<b.height-1)clash.push(['partial action',seen,b.height]);
                }
              }
              for (const f of elems.slice(i + 1)) {
                const b = geo(f);
                if (
                  Math.min(b.right, r.right) - Math.max(b.left, r.left) > 1 &&
                  Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) > 1
                )
                  clash.push([e.id, f.id]);
              }
              if (
                r.top < 0 ||
                r.bottom > innerHeight + 0.5 ||
                r.right > innerWidth + 0.5 ||
                r.left < -0.5
              )
                clash.push([e.id, 'edge']);
              if (
                e.tagName === 'BUTTON' &&
                !e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
              )
                clash.push([e.id, 'blocked']);
            }
            if (!layout.bKit || layout.bStow || layout.bCraft) clash.push(['gear', 'closed']);
            const meter = document.querySelector('#fieldProgress');
            if (layout.pframe && (!meter.offsetWidth || !meter.innerText.includes('Lv 8') ||
                !meter.innerText.includes('XP') || !document.querySelector('.ebars').offsetHeight))
              clash.push(['progress',meter.innerText]);
            for (const x of [0.46, 0.5, 0.54])
              for (const y of [0.45, 0.5, 0.55]) {
                const el = document
                  .elementFromPoint(innerWidth * x, innerHeight * y)
                  ?.closest('button,#quest,#useMore,#mini');
                if (el) clash.push([el.id, x, y]);
              }
            // Send a drag through the actual element under the finger, using
            // WebKit's event listeners and the game's pending yaw before RAF.
            const x = innerWidth * (document.body.classList.contains('lefty') ? 0.46 : 0.54);
            const y = innerHeight * 0.49;
            const target = document.elementFromPoint(x, y);
            const start = __r3.cam.pY;
            for (const type of ['touchstart', 'touchmove', 'touchend']) {
              const touch = {
                identifier: 721,
                clientX: type === 'touchstart' ? x : x + 34,
                clientY: y,
                target,
              };
              const event = new Event(type, { bubbles: true, cancelable: true });
              Object.assign(event, {
                touches: type === 'touchend' ? [] : [touch],
                changedTouches: [touch],
              });
              target.dispatchEvent(event);
            }
            if (__r3.cam.pY === start)
              clash.push('camera drag blocked by ' + target.tagName + '#' + target.id);
            return { clash, layout, trail: __r3.trailDbg(), cls: document.body.className };
          });
          const label = [width, height, left ? 'left' : 'right', focus ? 'focus' : 'full'].join('-');
          if (result.clash.length) failed.push([label, result.clash, result.layout]);
          assert.equal(result.cls.split(' ').includes('hudDim'), focus, label);
          assert.ok(
            result.layout.useMore && result.layout.bUse && result.layout.bPhone && result.layout.bFocus,
            label,
          );
          assert.equal(result.trail.n, 0, label);
          assert.equal(result.trail.strip, 0, label);
          assert.ok(result.trail.vis, label);
          if (process.env.SHOTS && width <= 640)
            await p.screenshot({ path: process.env.SHOTS + '/' + label + '.jpg' });
          if (focus && width <= 640) {
            await p.tap('#bPhone');
            await p.waitForSelector('#phone.open,#ecPause');
            await p.keyboard.press('Escape');
            await p.waitForSelector('#phone.open,#ecPause', { state: 'detached' });
          }
          await p.tap('#bFocus');
          await p.waitForFunction((f) => document.body.classList.contains('hudDim') !== f, focus);
          count++;
        }
      }
    }
    assert.deepEqual(errors, []);
    for (const f of failed) console.error(JSON.stringify(f));
    assert.equal(failed.length, 0);
    console.log(count + ' first-term layouts passed including camera drags and focus toggles.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
