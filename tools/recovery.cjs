// Run with Playwright installed: node tools/recovery.cjs http://127.0.0.1:8175
// Only the isolated test browser's own save is removed to simulate storage loss.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = process.env.BROWSER === 'webkit' ? await webkit.launch() : await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
    page.setDefaultTimeout(150000);
    const errors = [];
    let loads = 0;
    page.on('pageerror', e => errors.push(e.stack));
    page.on('framenavigated', f => { if (f === page.mainFrame()) loads++; });
    await page.goto(new URL('/play.html?nodive', process.argv[2]).href, { waitUntil: 'domcontentloaded' });
    await page.click('#bSaves');
    await page.locator('.saveEntry').nth(1).locator('button').first().click();
    await page.click('[data-hero="2"]');
    await page.fill('#name','Checkpoint');
    await page.click('#enter');
    await page.waitForFunction(() => window.__r3 && JSON.parse(render_game_to_text()).started);
    const key = 'pocketrealms.save.v2.s2';
    const saved = await page.evaluate(key => {
      const click = s => document.querySelector(s).click();
      click('#bPhone');
      click('[data-app="set"]');
      click('[data-set="saver"]');
      document.querySelector('#mini').dispatchEvent(new MouseEvent('click'));
      const map = document.querySelector('#bigmap');
      if (map.width <= 1) throw Error('Map did not open');
      click('#mapClose');
      if (map.width !== 1) throw Error('Map buffer retained');
      window.__game.P.inv.coin = 417;
      window.dispatchEvent(new Event('pagehide'));
      return JSON.parse(localStorage.getItem(key));
    }, key);
    assert.equal(await page.evaluate(k => sessionStorage.getItem(k + '.draft'), key), null);
    assert.equal(await page.evaluate(() => localStorage.getItem('pocketrealms.save.v2')), null);
    assert.equal(saved.inv.coin, 417);
    assert.equal(saved.name, 'Checkpoint');
    assert.equal(saved.look.avatar, 2);
    await page.waitForFunction(() => __r3.perf().tier === 3 && !__r3.perf().post);
    console.log('Battery saver, map open/close and pagehide checkpoint passed');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#start.ready');
    assert.equal(await page.textContent('#tapTxt'), 'Resume last save');
    assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).inv.coin,key), 417);
    // The title screen is inactive, so leaving it will not write a new save.
    await page.evaluate(async key => {
      const db = await new Promise((resolve, reject) => {
        const q = indexedDB.open('pocketrealms');
        q.onsuccess = () => resolve(q.result);
        q.onerror = () => reject(q.error);
      });
      await new Promise((resolve, reject) => {
        const tx = db.transaction('saves');
        const read = tx.objectStore('saves').get(key);
        tx.oncomplete = () => JSON.parse(read.result || '{}').inv?.coin === 417
          ? resolve() : reject(Error('Checkpoint missing from backup'));
        tx.onabort = () => reject(tx.error);
      });
      db.close();
      localStorage.removeItem(key);
    }, key);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#start.ready');
    assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).inv.coin,key), 417);
    assert.equal(loads, 3);
    assert.deepEqual(errors, []);
    console.log('Reload and IndexedDB restoration passed without extra navigation');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
