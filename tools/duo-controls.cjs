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
            "window.setHand = left=>{SET.lefty=left;document.body.classList.toggle('lefty',left)};window.__game = {",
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
    await p.tap('#enter');
    await p.waitForFunction(
      () => window.__game?.childDbg()?.kind === 'walk' && window.__r3?.camera,
    );
    await p.waitForTimeout(4800);
    const assert = require('node:assert/strict');
    p.setDefaultTimeout(16000);

    // Force the maximum button set and two nearby actions, even when locked
    // at this age. Flush WebKit's media query changes before hit testing.
    const failures = [];
    const focus = process.env.FOCUS === '1';
    if(focus) await p.tap('#bFocus');
    async function audit(stage) {
      for (const [width, height] of [
        [450, 640],
        [640, 450],
        [435, 640],
        [640, 435],
        [669, 951],
        [951, 669],
        [669, 867],
        [951, 585],
        [382, 580],
        [594, 368],
        [440, 956],
        [874, 402],
      ]) {
        await p.setViewportSize({ width, height });
        await p.waitForFunction(
          (w) => matchMedia('(orientation:landscape)').matches === w,
          width > height,
        );
        await p.waitForTimeout(450);
        await p.screenshot();
        await p.waitForTimeout(250);
        const data = await p.evaluate(async () => {
          const use = document.querySelector('#bUse');
          use.classList.remove('idle');
          use.classList.add('hot');
          if (document.body.classList.contains('eclipseRoam'))
            for (const id of [
              'bA1',
              'bA2',
              'bA3',
              'bRide',
              'bStorm',
              'bSeal',
            ]) {
              const el = document.getElementById(id);
              if (el) {
                el.classList.remove('locked', 'idle');
                el.style.setProperty('display', 'grid', 'important');
                el.style.setProperty('opacity', '1', 'important');
              }
            }
          const more = document.querySelector('#useMore');
          more.classList.add('on');
          more.innerHTML = '<button>Remember</button><button>Talk</button>';
          if (!document.querySelector('#subs .line'))
            document.getElementById('subs').innerHTML =
              '<div class="line in"><b>Elias</b> Cross the bridge and follow the lanterns. I will meet you at the gate.</div>';
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
          const block = [];
          for (const x of [0.48, 0.5, 0.52])
            for (const y of [0.42, 0.5, 0.55]) {
              const e = document.elementFromPoint(
                innerWidth * x,
                innerHeight * y,
              );
              if (e?.closest('button,#mini,#quest'))
                block.push(e.id || e.parentElement.id);
            }
          // Send a drag through the actual element under the finger, using
          // WebKit's event listeners and the game's pending yaw before RAF.
          const x =
            innerWidth *
            (document.body.classList.contains('lefty') ? 0.46 : 0.54);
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
            block.push(
              'camera drag blocked by ' + target.tagName + '#' + target.id,
            );
          const pack = [
            ...document.querySelectorAll(
              '#btns>button,#useMore,#bKit,#bFocus,#bPhone,#quest,#mini,#pframe,#hotbar,#stick,#subs,#inv',
            ),
          ]
            .filter((el) => {
              const s = getComputedStyle(el);
              return (
                el.getBoundingClientRect().width &&
                el.getBoundingClientRect().height &&
                s.visibility === 'visible' &&
                +s.opacity > 0 &&
                !el.classList.contains('idle')
              );
            })
            .map((el) => {
              const r = el.getBoundingClientRect();
              return [
                el.id,
                ...[r.left, r.top, r.width, r.height].map(Math.round),
              ];
            });
          const clashes = block;
          // Both taps of the dim button: same boxes and hit targets, one 60% step.
          const probe = () => Object.fromEntries(
            ['quest','mini','pframe','bKit','bFocus','bPhone','bAtk','subs'].map((id) => {
              const el = document.getElementById(id), r = el.getBoundingClientRect();
              let strength = 1;
              for (let n = el; n; n = n.parentElement) {
                const s = getComputedStyle(n), f = s.filter.match(/opacity\(([\d.]+)\)/);
                strength *= +s.opacity * (f ? +f[1] : 1);
              }
              const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              return [id, { box: [r.x, r.y, r.width, r.height].map(Math.round).join(), hit: el.contains(at), strength }];
            }));
          const settle = () => new Promise((done) => setTimeout(done, 400));
          const toggle = document.getElementById('bFocus'), shown = probe();
          const wasDim = document.body.classList.contains('hudDim');
          for (const tap of [1, 2]) {
            // The cutscene check between taps can replace the live subtitle.
            const before = probe();
            toggle.click();
            // Sample the end of the HUD fade in this frame, before a passing
            // speaker or the quest's reading timer can change the layout.
            for (const fade of document.getElementById('hud').getAnimations({subtree:true}))
              if (fade.transitionProperty === 'opacity' && fade.effect.target.matches(
                '#hud > :is(.tl,.tr) > :not(#siteBanner), #hud > :is(#bossbar,#inv,#hotbar,#btns)'
              )) fade.finish();
            const now = probe();
            for (const [id, was] of Object.entries(shown)) {
              const step = tap === 2 || id === 'subs' ? 1 : wasDim ? 1 / 0.6 : 0.6;
              if (now[id].box !== before[id].box || now[id].hit !== before[id].hit) clashes.push(id + ' moved or blocked on tap ' + tap);
              if (Math.abs(now[id].strength - was.strength * step) > 0.02) clashes.push(id + ' wrong strength on tap ' + tap);
            }
            if (innerWidth !== 435) continue;
            document.body.classList.add('cut');
            await settle();
            if (probe().quest.strength) clashes.push('cutscene shows the quest');
            document.body.classList.remove('cut');
            await settle();
          }
          for (const id of ['bFocus', 'bPhone', 'bAtk'])
            if (!shown[id].hit) clashes.push(id + ' not reachable');
          if (document.getElementById('bKit').getClientRects().length && !shown.bKit.hit)
            clashes.push('gear not reachable');
          const questCard = document.getElementById('quest');
          if (document.body.classList.contains('forestPath') && !questCard.querySelector('.gps')?.getClientRects().length)
            clashes.push('missing bearing');
          if (questCard.scrollWidth > questCard.clientWidth + 1) clashes.push('objective overflows');
          if (document.body.classList.contains('eclipseRoam')) {
            const meter = document.getElementById('fieldProgress');
            meter.querySelector('i').textContent = '12 hits · B';
            if (
              !meter.textContent.includes('Lv ' + __game.P.lvl) ||
              !meter.textContent.includes(__game.P.xp + ' / ') ||
              meter.scrollWidth > meter.clientWidth + 1
            )
              clashes.push('level or XP');
            for (const id of [
              'pframe',
              'fieldProgress',
              'hpBar',
              'fpBar',
              'stBar',
              'foodBar',
              'warmBar',
            ]) {
              const bar = document.getElementById(id);
              if (
                !bar.getBoundingClientRect().height ||
                getComputedStyle(bar).visibility !== 'visible'
              )
                clashes.push(id + ' hidden');
            }
          }
          if (more.scrollHeight > more.clientHeight + 1)
            clashes.push(['clipped', more.clientHeight, more.scrollHeight]);
          for (const [i, [k, x, y, w, h]] of pack.entries()) {
            if (
              x < 0 ||
              y < 0 ||
              x + w > innerWidth + 1 ||
              y + h > innerHeight + 1
            )
              clashes.push(k + ' out');
            for (const [l, a, b, c, d] of pack.slice(i + 1))
              if (
                Math.min(x + w, a + c) - Math.max(x, a) > 2 &&
                Math.min(y + h, b + d) - Math.max(y, b) > 2
              )
                clashes.push(k + '-' + l);
          }
          return {
            pack,
            clashes,
            h: innerHeight,
            body: document.body.className,
          };
        });
        if (data.clashes.length)
          failures.push({ stage, width, height, ...data });
        if (process.env.SHOTS)
          await p.screenshot({
            path:
              process.env.SHOTS + '/' + stage + width + 'x' + height + '.jpg',
          });
      }
    }
    await p.evaluate(() => {
      const g = __game.childDbg().goal;
      Object.assign(__game.P, { x: g.x - 10, y: g.y });
    });
    await p.waitForSelector('#bUse.hot');
    if(focus)assert.equal(await p.getAttribute('#bFocus','aria-pressed'),'true');
    await audit('post');
    await p.evaluate(() => window.setHand(true));
    await audit('postmirror');
    await p.evaluate(() => window.setHand(false));
    await p.evaluate(() =>
      Object.assign(__game.P, { x: 482 * 16, y: 203 * 16 }),
    );
    await p.keyboard.down('w');
    await p.waitForFunction(() => __game.P.stats.lostForest.away);
    await p.keyboard.up('w');
    await p.waitForFunction(() =>
      document.body.classList.contains('eclipseRoam'),
    );
    await p.addStyleTag({
      content:
        '#btns .art,#btns #bStorm{display:grid!important} #bUse{opacity:1!important;visibility:visible!important}',
    });
    // The field HUD must not depend on the player already being hurt.
    await p.evaluate(() => {
      // Keep roaming monsters from opening the death screen during rotation.
      __game.P.iT = 120;
      __game.P.lvl = 17;
      __game.P.xp = 319;
      __game.P.hp = __game.P.maxHp;
    });
    await p.waitForFunction(
      () => document.querySelector('#hpBar').style.getPropertyValue('--fill') === '100%',
    );
    await audit('combat');
    await p.evaluate(() => window.setHand(true));
    await p.evaluate(() => {
      __game.P.hp = __game.P.maxHp * 0.2;
    });
    await p.waitForSelector('#pframe.low',{state:'visible'});
    await audit('mirror');
    if(focus){
      await p.tap('#bPhone');
      await p.tap('[data-p=resume]');
      await p.tap('#bFocus');
      await p.waitForSelector('#mini');
      assert.equal(await p.getAttribute('#bFocus','aria-pressed'),'false');
    }
    assert.deepEqual(err, []);
    if (failures.length) console.log(JSON.stringify(failures));
    assert.equal(failures.length, 0);
    console.log('48 WebKit layouts passed, story and free roam, both hands',focus?'focus':'full HUD');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
