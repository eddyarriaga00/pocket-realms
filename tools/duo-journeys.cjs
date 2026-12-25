const { webkit } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const page = await browser.newPage({
      viewport: { width: 435, height: 640 },
      isMobile: true, hasTouch: true, serviceWorkers: 'block',
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      const save = {
        name: 'Victoria', x: 300, y: 400, lvl: 6, inv: {}, look: { avatar: 5 },
        stats: { lostForest: { campaign: true, step: 0, age: 12, child: { ageNow: 7 } } },
      };
      const key = 'pocketrealms.save.v2';
      localStorage.setItem(key, JSON.stringify(save));
      localStorage.setItem(key + '.s2', JSON.stringify({ ...save, name: 'Wren' }));
      window.original = localStorage.getItem(key);
    });
    await page.goto((process.argv[2] || 'http://127.0.0.1:8198') + '/play.html', { waitUntil:'domcontentloaded' });
    await page.waitForSelector('#start.ready #tapGo');
    assert.equal(await page.locator('#contName').textContent(), 'Seren');
    assert.match(await page.locator('#contSub').textContent(), /Age 7/);
    await page.tap('#bSaves');
    assert.deepEqual(await page.locator('.saveEntry b').allTextContents(), ['Seren','Wren','New journey']);
    for (const [width,height] of [[435,640],[640,435],[382,580],[594,368],[669,951],[951,669]]) {
      await page.setViewportSize({width,height});
      await page.waitForTimeout(400);
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#saves,.saveEntry,.saveEntry button,.saveEntry span')]
        .filter(e => e.scrollWidth > e.clientWidth+1 || e.getBoundingClientRect().right>innerWidth+1)
        .map(e=>e.tagName)), []);
      if(process.env.SHOTS) await page.screenshot({ path:process.env.SHOTS+'/slots'+width+'.jpg' });
    }
    await page.tap('#saves details:not([hidden]) summary');
    await page.locator('#restoreCode').scrollIntoViewIfNeeded();
    assert.ok(await page.locator('#saveCode').isVisible());
    await page.tap('.saveEntry:nth-child(2) button:first-child');
    assert.equal(await page.locator('#contName').textContent(),'Wren');
    assert.ok(await page.evaluate(()=>window.original===localStorage.getItem('pocketrealms.save.v2')));
    assert.deepEqual(errors, []);
    console.log('Six mobile save layouts, legacy default, custom name, story age and unchanged source slot passed');
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
