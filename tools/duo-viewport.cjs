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
    await p.tap('.ch-skip');
    await p.waitForFunction(() => window.__game?.childDbg()?.kind === 'seq');
    await check('play', '#gl,#ui,#hud,#cine,#cutUI');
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
