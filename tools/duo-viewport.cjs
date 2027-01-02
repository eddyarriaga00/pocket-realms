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
    p.on('pageerror', (e) => {
      if (!err.length) console.log(e.message);
      err.push(e.message);
    });
    await p.route('https://**', (r) => r.abort());
    const assert = require('node:assert/strict');
    p.setDefaultTimeout(30000);
    await p.setViewportSize({ width: 669, height: 951 });
    await p.goto((process.argv[2] || 'http://127.0.0.1:8175') + '/play.html', {
      waitUntil: 'domcontentloaded',
    });
    async function check(name, selectors) {
      for (const [width, height] of [
        [669, 951],
        [951, 669],
        [382, 580],
        [594, 368],
        [669, 951],
      ]) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(350);
        const data = await p.evaluate((s) => {
          document.documentElement.style.setProperty(
            '--window-h',
            innerHeight - 83 + 'px',
          );
          const out = {};
          for (const k of s.split(',')) {
            const el = document.querySelector(k),
              r = el?.getBoundingClientRect();
            if (
              !r ||
              Math.abs(r.bottom - innerHeight) > 1.5 ||
              Math.abs(r.right - innerWidth) > 1.5 ||
              Math.abs(r.top) > 1.5 ||
              Math.abs(r.left) > 1.5
            )
              out[k] = r ? [r.x, r.y, r.right, r.bottom] : 'absent';
          }
          document.documentElement.style.removeProperty('--window-h');
          return out;
        }, selectors);
        assert.deepEqual(
          data,
          {},
          name + ' ' + width + 'px ' + JSON.stringify(data),
        );
        if (process.env.SHOTS && (width === 951 || width === 669))
          await p.screenshot({ path: '/tmp/duo-' + name + width + '.jpg' });
      }
      console.log('checked', name);
    }
    await p.waitForSelector('#start.ready #tapGo');
    await check('title', '#start');
    await p.tap('#bSaves');
    await check('saves', '#start');
    await p.tap('#saves [data-back]');
    await p.tap('#tapGo');
    await check('creator', '#start');
    await p.tap('#enter');
    await p.waitForSelector('#chronicle.in');
    await check('intro', '#chronicle,#gl,#ui');
    await require('./read-intro.cjs')(p);
    await p.waitForFunction(() => window.__game?.childDbg()?.kind === 'seq');
    await check('play', '#gl,#ui,#hud,#cine,#cutUI');
    // Simulate the installed Duo's 30 physical pixel strip at 2x scale.
    // Keep the actual screenshot surface full size but shorten both height reports.
    for (const [width, height, gap, rotated] of [
      [435, 640, 15, false],
      [640, 435, 15, true],
      [435, 640, 55, false],
      [450, 640, 55, false],
      [640, 450, 55, true],
      [669, 951, 84, false],
      [951, 669, 84, true],
    ]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(
        ({ width, height, gap, rotated }) => {
          const originals = [
            [window, 'innerHeight'],
            [visualViewport, 'height'],
            [navigator, 'standalone'],
            [screen, 'width'],
            [screen, 'height'],
          ].map(([target, key]) => [
            target,
            key,
            Object.getOwnPropertyDescriptor(target, key),
          ]);
          window.restoreViewport = () => {
            for (const [target, key, desc] of originals) {
              if (desc) Object.defineProperty(target, key, desc);
              else delete target[key];
            }
          };
          Object.defineProperty(navigator, 'standalone', {
            configurable: true,
            value: true,
          });
          Object.defineProperty(window, 'innerHeight', {
            configurable: true,
            value: height - gap,
          });
          if (gap > 48) Object.defineProperty(visualViewport, 'height', {
            configurable: true,
            value: height - gap,
          });
          for (const [key, value] of Object.entries(rotated ? {width:height,height:width} : {width,height}))
            Object.defineProperty(screen, key, { configurable: true, value });
          const css = document.createElement('style');
          css.id = 'edgeTest';
          css.textContent =
            ':root{--app-h:max(var(--window-h),' +
            (height - gap) +
            'px)!important}';
          document.head.append(css);
          window.dispatchEvent(new Event('resize'));
        },
        { width, height, gap, rotated },
      );
      await p.waitForTimeout(550);
      const edges = await p.evaluate(() => {
        const recovery=document.querySelector('#recovery');
        if(!recovery.hidden) throw Error(recovery.innerText);
        recovery.hidden=false;
        const recoveryBottom=recovery.getBoundingClientRect().bottom;
        recovery.hidden=true;
        const card = document.createElement('div');
        card.id = 'chapCard';
        card.className = 'in';
        card.innerHTML = '<header><small>Chapter One</small><h2>Why we leave a light</h2><hr><span>The south meadow</span></header><p>The bell on the road is still.</p>';
        document.body.append(card);
        const result = [
          '#gl',
          '#ui',
          '#chapCard',
          '#chapCard p',
        ].map((s) => document.querySelector(s).getBoundingClientRect().bottom);
        card.remove();
        return [
          recoveryBottom,...result,
          document.querySelector('#ui').height,
          window.__r3.camera.aspect,
          parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--window-edge')),

        ];
      });
      assert.equal(edges[7], gap > 48 ? gap : 0);
      assert.deepEqual(edges.slice(0, 6), Array(6).fill(height));
      assert.ok(
        Math.abs(edges[6] - width / height) < 0.001,
        JSON.stringify(edges),
      );
      await p.evaluate(() => {
        window.restoreViewport();
        delete window.restoreViewport;
        document.querySelector('#edgeTest').remove();
        window.dispatchEvent(new Event('resize'));
      });
    }
    console.log('checked installed Duo edges');
    await p.evaluate(() => __game.openJournal('story'));
    await check('journal', '#journal,#gl');
    await p.evaluate(() => __game.closeJournal());
    await p.tap('#bPhone');
    await check('pause', '#ecPause,#gl');
    await p.tap('[data-p="pack"]');
    await check('pack', '#bag,#gl');
    await p.tap('#bagClose');
    await p.tap('[data-p="resume"]');
    await p.evaluate(() => document.querySelector('#dead').classList.add('on'));
    await check('death', '#dead');
    await p.evaluate(() =>
      document.querySelector('#dead').classList.remove('on'),
    );
    await p.tap('#mini');
    await p.waitForTimeout(350);
    console.log(
      await p.evaluate(() => document.querySelector('#map').className),
    );
    await check('map', '#map,#gl');
    console.log(err);
    assert.deepEqual(err, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
