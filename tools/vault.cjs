// Isolated storage, no player data. Use the real launch module to recover slots.
const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch()
    : await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const base = 'http://127.0.0.1:8175';
    await page.route('https://**', route => route.abort());
    await page.route('**/vault-test', route => route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(base + '/vault-test');
    const keys = ['pocketrealms.save.v2','pocketrealms.save.v2.s2','pocketrealms.save.v2.s3'];
    const save = JSON.stringify({v:3,wv:3,name:'Keeper',x:100,y:100,inv:{},lvl:1,hp:100,maxHp:100});
    const values = await page.evaluate(async ({keys,save}) => {
      const {createVault} = await import('/js/vault.js');
      const vault = createVault();
      await vault.all();
      for (const key of keys) {
        localStorage.setItem(key,save);
        vault.mirror(key);
      }
      const snapshots = await vault.all();
      localStorage.setItem(keys[0],'{');
      localStorage.removeItem(keys[1]);
      localStorage.removeItem(keys[2]);
      localStorage.setItem('pocketrealms.gone.' + keys[2],'1');
      return keys.map(key => snapshots[key]);
    },{keys,save});
    assert.deepEqual(values,[save,save,save]);
    await page.goto(base + '/play.html',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#start.ready',{timeout:90000});
    const recovered = await page.evaluate(async keys => {
      const {createVault} = await import('/js/vault.js');
      const snapshots = await createVault().all();
      return keys.map(key => [localStorage.getItem(key),snapshots[key] ?? null]);
    },keys);
    assert.deepEqual(recovered,[[save,save],[save,save],[null,null]]);
    console.log('IndexedDB recovery, independent slots and deletion markers passed');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
