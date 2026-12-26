// Isolated storage, no player data. Use the real launch module to recover slots.
const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch({executablePath:process.env.WEBKIT})
    : await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const base = process.env.BASE || 'http://127.0.0.1:8175';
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
    // A fresh context for delayed discovery, simultaneous edits and a death.
    const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await p.route('https://**',r=>r.abort());
    await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#start.ready');
    const created=await p.evaluate(async keys=>{
      const {createVault}=await import('/js/vault.js');
      const {tombstone,remember}=await import('/js/eclipse/memorial.js');
      const v=createVault(), [k,d,h]=keys;
      await v.all();
      const slot={v:3,wv:3,name:'Rin',x:1600,y:2000,hp:90,lvl:3,inv:{berry:4},stats:{
        lostForest:{campaign:true,step:6,age:12,mode:'standard',seen:{dispatch:'sound'}}}};
      const first=JSON.stringify(slot);
      for(const id of keys){localStorage.setItem(id,first);v.mirror(id,true)}
      await v.all();
      const updated=JSON.stringify({...slot,inv:{berry:9},savedAt:123});
      localStorage.setItem(k,updated);
      v.mirror(k,true);
      await v.all();
      const same=JSON.stringify({...slot,inv:{berry:9},savedAt:124});
      localStorage.setItem(k,same);v.mirror(k,true);
      await v.all();
      const record={id:'run-8',age:12,name:'Rin',cause:'The storm',level:3,place:'Forest',avatar:1};
      const hardcore=JSON.stringify({...slot,stats:{lostForest:{...slot.stats.lostForest,mode:'hardcore',runId:record.id}}});
      localStorage.setItem(h,hardcore);v.mirror(h,true);
      await v.all();
      const stone=JSON.stringify(tombstone(record));
      localStorage.setItem(h,stone);v.mirror(h,true);remember(record,v);
      localStorage.removeItem(d);v.forget(d);
      const copies=await v.all();
      localStorage.removeItem(k);
      localStorage.removeItem(h);
      return {first,same,stone,previous:copies[k+'.previous'],noRewind:!copies[h+'.previous'],noDeleted:!copies[d]&&!copies[d+'.previous']};
    },keys);
    assert.equal(created.previous,created.first);
    assert.ok(created.noRewind&&created.noDeleted);
    // Hold the real cursor past the title timeout. Check a newer local
    // write during the lookup, and a held-back empty slot in Journeys.
    await p.route('**/js/vault.js*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('async function all() {',
        'async function all() { await new Promise(r=>window.releaseLookup=r);')});
    });
    const reopen=async()=>{await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#start.ready')};
    await reopen();
    assert.equal(await p.isDisabled('#tapGo'),true);
    await p.tap('#bSaves');
    const firstRow=p.locator('#journeys .saveEntry').first().locator('button').first();
    assert.match(await firstRow.innerText(),/Checking backups/i);
    const newerLocal=JSON.stringify({...JSON.parse(created.same),inv:{berry:17},savedAt:800});
    await p.evaluate(({key,value})=>{
      localStorage.setItem(key,value);window.releaseLookup();
    },{key:keys[0],value:newerLocal});
    await p.waitForFunction(()=>!document.querySelector('#journeys .saveEntry button').disabled);
    await p.unroute('**/js/vault.js*');
    const check=async()=>{
      const rows=await p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),keys);
      assert.deepEqual(rows,[newerLocal,null,created.stone]);
    };
    await check();
    await reopen();await check();
    await reopen();await check();
    // The local write above has replaced the older mirror. Deny the first
    // restore, then let it retry on reload without starting a new journey.
    await p.evaluate(async key=>{
      const {createVault}=await import('/js/vault.js');
      const v=createVault();
      await v.all();
      localStorage.removeItem(key);
      sessionStorage.setItem('denyOnce','1');
    },keys[0]);
    await p.addInitScript(key=>{
      if(!sessionStorage.getItem('denyOnce'))return;
      sessionStorage.removeItem('denyOnce');
      const orig=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k===key)throw new DOMException('Quota','QuotaExceededError');
        return orig.call(this,k,v);
      };
    },keys[0]);
    await reopen();
    assert.match(await p.innerText('#contName'),/Backup protected/i);
    await reopen();await check();
    await reopen();await check();
    console.log('Delayed lookup, interrupted recovery, timestamp-only flush, newer progress, deleted slot and Hardcore memorial passed twice');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
