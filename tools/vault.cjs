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
    const newer=save.replace('Keeper','Walker');
    const test=await page.evaluate(async({keys,newer})=>{
      const {createVault}=await import('/js/vault.js');
      const vault=createVault(),key=keys[0];
      await vault.all();
      localStorage.setItem(key,newer);vault.mirror(key,true);
      const snapshots=await vault.all();
      localStorage.setItem(key,'{"v":3}');
      vault.mirror(key,true);
      const guarded=await vault.all();
      return [snapshots[key+'.previous'],guarded[key]];
    },{keys,newer});
    assert.deepEqual(test,[save,newer]);
    await page.reload();await page.waitForSelector('#start.ready');
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),keys[0]),newer);
    await page.click('#bSaves');
    await page.locator('#saves summary').last().click();
    page.once('dialog',d=>d.accept());
    await page.getByRole('button',{name:'Recover previous save'}).click();
    await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).name==='Keeper',keys[0]);
    const gone=await page.evaluate(async key=>{
      const {createVault}=await import('/js/vault.js');
      const vault=createVault();
      await vault.all();vault.forget(key);
      const slots=await vault.all();
      return !slots[key]&&!slots[key+'.previous'];
    },keys[0]);
    assert.ok(gone);
    console.log('IndexedDB recovery, independent slots and deletion markers passed');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
