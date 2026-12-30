// Fresh WebKit context, real title, real storm, no access to player saves.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8198', key='pocketrealms.save.v2';
const save=lvl=>JSON.stringify({v:3,wv:3,x:100,y:100,hp:100,maxHp:100,inv:{},lvl});
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const c=await b.newContext({isMobile:true,hasTouch:true,serviceWorkers:'block',viewport:{width:435,height:640}});
    await c.route('https://**',r=>r.abort());
    await c.route('**/empty',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    const p=await c.newPage(),other=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
    await other.goto(base+'/empty');
    const put=raw=>other.evaluate(([k,s])=>localStorage.setItem(k,s),[key,raw]);
    const read=()=>other.evaluate(k=>localStorage.getItem(k),key);
    await put(save(1));
    await p.goto(base+'/play.html?canon',{waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #bSaves');
    await put(save(4));
    let dialogs=0;
    p.on('dialog',d=>{dialogs++;d.accept()});
    await p.tap('.saveEntry button+button');
    assert.equal(await read(),save(4));
    assert.equal(dialogs,0);
    assert.match(await p.innerText('#saves'),/changed/i);
    await shot('stale-slot');
    await p.locator('#saves summary').last().tap();
    await p.fill('#saveCode','PR1:'+Buffer.from(save(2)).toString('base64'));
    // Simulate a change while the native confirmation is blocking this tab.
    await p.evaluate(([key,raw])=>{
      const original=window.confirm;
      window.confirm=()=>{window.confirm=original;localStorage.setItem(key,raw);return true};
    },[key,save(6)]);
    await p.tap('#restoreCode');
    assert.equal(await read(),save(6));
    assert.match(await p.innerText('#codeStatus'),/changed/i);
    // A full device may reject the deletion marker. Keep the primary
    // intact so the vault cannot resurrect a save the player thinks is gone.
    await p.evaluate(()=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k.startsWith('pocketrealms.gone.')){
          Storage.prototype.setItem=set;
          throw new DOMException('Full','QuotaExceededError');
        }
        return set.call(this,k,v);
      };
    });
    await p.tap('.saveEntry button+button');
    assert.equal(dialogs,1);
    assert.equal(await read(),save(6));
    assert.match(await p.innerText('#saves'),/Could not free/);
    await p.tap('.saveEntry button+button');
    assert.equal(dialogs,2);
    assert.equal(await read(),null);
    await p.reload({waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#chronicle.in');
    await require('./read-intro.cjs')(p,{holdLast:true});
    const intro=await p.evaluate(k=>{
      document.querySelector('.ch-next').click();
      dispatchEvent(new Event('pagehide'));
      return JSON.parse(localStorage.getItem(k)).stats.lostForest.dawn.intro;
    },key);
    assert.equal(intro,1);
    await p.waitForFunction(()=>window.__r3&&!__game.paused&&__game.G3.storm);
    await p.setViewportSize({width:640,height:435});
    await p.evaluate(k=>{
      dispatchEvent(new StorageEvent('storage',{storageArea:localStorage,key:k}));
      const d=document.createElement('dialog');
      document.body.append(d);d.showModal();
    },key);
    assert.equal(await p.isVisible('#recovery'),false);
    await put(save(7));
    await p.waitForSelector('#recovery:visible');
    const clock=()=>p.evaluate(()=>JSON.parse(render_game_to_text()).clock);
    const time=await clock();
    await p.waitForTimeout(750);
    assert.equal(await clock(),time);
    await p.keyboard.press('Escape');
    await p.locator('#recovery button:last-child').click({trial:true,timeout:3000});
    await shot('conflict');
    await p.evaluate(()=>dispatchEvent(new Event('pagehide')));
    assert.equal(await read(),save(7));
    assert.deepEqual(errors,[]);
    console.log('Stale delete, restore during confirmation, intentional delete, instant skip, stale event and conflict over dialogue passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
