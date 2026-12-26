// Isolated context, no player storage. Use the real game and storage APIs.
const {webkit}=require('playwright'), assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203',key='pocketrealms.save.v2';
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const errors=[];
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',viewport:{width:435,height:640}});
    p.on('pageerror',e=>{console.error(e.message,e.stack);errors.push(e.message)});
    await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');
    await p.selectOption('#storyStart','age17');
    await p.tap('#enter');
    await p.waitForFunction(()=>window.__r3?.camera&&window.__game&&!__game.paused,null,{timeout:90000});
    const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg'})};
    const checkpoint=()=>p.evaluate(()=>JSON.parse(render_game_to_text()).checkpoint);
    const flush=()=>p.evaluate(()=>document.dispatchEvent(new Event('freeze')));
    const backed=()=>p.waitForFunction(()=>JSON.parse(render_game_to_text()).checkpoint.backup==='ready');
    const sizes=[[951,585],[435,640],[640,435],[382,580],[594,368],[669,867]];
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      await p.evaluate(horizontal=>{
        const insets=horizontal?{st:0,sr:48,sl:0,sb:18}:{st:54,sr:0,sl:0,sb:23};
        for(const [name,n] of Object.entries(insets))document.documentElement.style.setProperty('--'+name,n+'px');
      },width>height);
      await flush();await backed();
      await p.waitForTimeout(350);
      const status=await checkpoint();
      assert.ok(status.savedAt&&!status.failed);
      const fit=await p.evaluate(()=>{
        const mark=document.querySelector('#saveMark'),a=mark.getBoundingClientRect(),b=document.querySelector('#bPhone').getBoundingClientRect();
        return a.width<=14&&a.width>0&&a.left>=b.left&&a.right<=b.right&&a.bottom<=b.bottom&&a.bottom<innerHeight&&a.right<innerWidth&&+getComputedStyle(mark).opacity>0;
      });
      await snap('hud-'+width);
      if(!fit)console.log(await p.evaluate(()=>['#saveMark','#bPhone'].map(s=>{
        const el=document.querySelector(s);
        return [s,el.getBoundingClientRect().toJSON(),getComputedStyle(el).opacity];
      })));
      assert.ok(fit,'save mark '+width);
      if(width===435){
        await p.waitForTimeout(3900);
        assert.equal(await p.locator('#saveMark').evaluate(e=>+getComputedStyle(e).opacity),0);
      }
      await p.tap('#bPhone');await p.waitForSelector('#epSave');
      await p.waitForFunction(()=>document.querySelector('#epSave').textContent.includes('Backed up'));
      await p.waitForTimeout(300);
      await snap('pause-'+width);
      assert.match(await p.innerText('#epSave'),/Saved at/);
      assert.ok(await p.evaluate(()=>{
        const buttons=[...document.querySelectorAll('.epIn nav button')].map(b=>b.getBoundingClientRect());
        if(buttons.some((b,i)=>b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth||
          buttons.slice(i+1).some(c=>b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top)))return false;
        const a=document.querySelector('#epSave').getBoundingClientRect();
        const b=document.querySelector('.epObj')?.getBoundingClientRect();
        return a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<innerHeight&&(!b||b.top>=a.bottom)&&document.querySelector('#ecPause').scrollWidth<=innerWidth;
      }),'pause '+width);
      await p.tap('[data-p=resume]');
    }
    console.log('Save pulse, fade and Pause in six Duo layouts passed');
    await p.tap('#bPhone');await p.waitForSelector('#epSave');await backed();
    const prior=await checkpoint();
    const old=await p.evaluate(key=>{
      const write=Storage.prototype.setItem;
      window.enableWrites=()=>Storage.prototype.setItem=write;
      Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('Full','QuotaExceededError');return write.call(this,k,v)};
      return localStorage.getItem(key);
    },key);
    await flush();
    assert.deepEqual(await checkpoint(),{...prior,failed:true});
    assert.match(await p.innerText('#epSave'),/Save failed.*Last saved/);
    assert.ok(await p.evaluate(({key,old})=>localStorage.getItem(key)===old&&!document.querySelector('#saveMark.lit'),{key,old}));
    await p.waitForTimeout(300);await snap('denied');
    await p.evaluate(()=>{
      window.enableWrites();
      const transaction=IDBDatabase.prototype.transaction;
      window.enableMirror=()=>IDBDatabase.prototype.transaction=transaction;
      IDBDatabase.prototype.transaction=function(...args){
        const tx=transaction.apply(this,args);
        if(args[1]==='readwrite')queueMicrotask(()=>tx.abort());
        return tx;
      };
    });
    await flush();
    await p.waitForFunction(()=>document.querySelector('#epSave').textContent.includes('Backup unavailable'));
    assert.equal((await checkpoint()).failed,false);
    await p.evaluate(()=>window.enableMirror());
    await flush();await backed();
    assert.match(await p.innerText('#epSave'),/Backed up/);
    assert.deepEqual(errors,[]);
    console.log('Failed primary, transaction abort, last good time and retry passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
