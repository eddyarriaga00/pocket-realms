// Continue an older supper reply into the storm in isolated mobile contexts.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
// Record what WebKit is really asked to play, matching the called clip by its file.
const listen=CLIP_BYTES=>{
  window.__calls=[];window.__captions=[];
  const proto=(window.AudioBufferSourceNode||window.webkitAudioBufferSourceNode).prototype;
  const start=proto.start,stop=proto.stop,called=new WeakSet();
  const audio=(window.BaseAudioContext||window.AudioContext||window.webkitAudioContext).prototype,decode=audio.decodeAudioData;
  audio.decodeAudioData=function(bytes,...rest){
    const size=bytes.byteLength,done=decode.call(this,bytes,...rest);
    return size===CLIP_BYTES?done.then(buffer=>(called.add(buffer),buffer)):done;
  };
  proto.start=function(...a){
    if(this.buffer&&called.has(this.buffer)){
      const call={offset:a[1]||0,t:window.__game?.hunt.state.t,stance:window.__game?.P.stance||'',state:this.context.state,rate:this.playbackRate.value,stopped:false,ended:false};
      this.__call=call;this.__at=this.context.currentTime;window.__calls.push(call);
      this.addEventListener('ended',()=>call.ended=true);
    }
    return start.apply(this,a);
  };
  proto.stop=function(...a){if(this.__call&&this.context.currentTime-this.__at+this.__call.offset<this.buffer.duration-.05)this.__call.stopped=true;return stop.apply(this,a)};
  new MutationObserver(()=>{
    for(const row of document.querySelectorAll('#subs .hunterEcho')){
      const text=row.querySelector('b').textContent+' | '+row.querySelector('span').textContent;
      if(window.__captions.at(-1)!==text)window.__captions.push(text);
    }
  }).observe(document,{subtree:true,childList:true});
};
const CAPTIONS=['Elias’s voice | Behind you: “Come here.”','Elias’s voice | Ahead, too close: “Come here.”'];
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.key==='lastSupper');
  const clipBytes=require('node:fs').statSync(__dirname+'/../sounds/voice/cast/come-here.mp3').size;
  const base=process.env.BASE||'http://127.0.0.1:8246';
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [true,false]){
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.addInitScript(listen,clipBytes);
      await p.addInitScript(({beat,at,wide})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={v:6,beat,intro:1,horse:1,said:{lastSupper:wide?'rag':'stool'}};
        const lostForest={campaign:true,edition:1,step:0,age:12,mode:'standard',child};
        const trailBonds={dog:{level:2,day:1,adopted:true,order:'follow',signal:'tap',affection:4}};
        if(!wide)localStorage.setItem('pocketrealms.focusHud','1');
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
          hp:100,maxHp:100,inv:{wood:7},food:90,warm:100,lvl:4,floor:1,t:.31,day:1,stats:{lostForest,trailBonds}}));
      },{beat,at:CHILD[beat].to,wide});
      const start=async()=>{
        await p.tap('#start.ready #tapGo',{timeout:60000});
        await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
      };
      const next=()=>p.locator('#forestScene footer button').first().tap();
      const shot=async name=>{
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+(wide?'wide':'tall')+'-'+name+'.jpg'});
      };
      // The supper line finishes first, however long it takes.
      const flying=()=>p.waitForFunction(()=>__game.hunt.state.ph==='flight',null,{timeout:60000});
      const time=t=>p.waitForFunction(t=>__game.hunt.state.ph==='flight'&&__game.hunt.state.t>=t,t,{timeout:14000});
      const heed=key=>p.waitForFunction(key=>__game.hunt.view()?.heed?.[key]>.8,key,{timeout:14000,polling:'raf'});
      const state=()=>p.evaluate(()=>{
        const {P,hunt}=__game,f=P.stats.lostForest;
        return {x:P.x/16,y:P.y/16,hp:P.hp,stance:P.stance,phase:hunt.state.ph,
          flight:f.dawn?.flight,seen:f.seen?.waking,reply:f.child.said.lastSupper,wood:P.inv.wood};
      });
      try{
        await p.goto(base+'/play.html');await start();
        await p.waitForSelector('#forestScene[open]');
        const before=await state();
        await next();await flying();
        await time(1.26);await shot('evening');
        const run=await state();
        assert.ok(run.y<281&&run.stance!=='crawl');
        if(wide){
          await heed('glance');await shot('voice');
          await heed('flinch');await shot('flinch');
          await time(4.36);await shot('catch');
          await time(5.55);await shot('hands');
          const heard=await p.evaluate(()=>({calls:__calls,captions:__captions}));
          console.log(heard);
          assert.equal(heard.calls.length,2);
          assert.ok(heard.calls.every(c=>c.state==='running'&&c.rate===1&&c.ended&&!c.stopped));
          assert.ok(heard.calls[1].t-heard.calls[0].t>1.4);
          assert.deepEqual(heard.captions,CAPTIONS);
        }else{
          // Reload in the middle of the first call: the run and both lines start again.
          await p.waitForFunction(()=>__calls.length===1);
          await p.reload();await start();await flying();
          await p.waitForFunction(()=>__calls.length===1);
          assert.equal(await p.locator('#sceneCue').count(),0,'Skip offered over a line');
          await p.tap('#sceneCue');
          const after=await p.evaluate(()=>__calls);
          assert.equal(after.length,2);
          assert.ok(after.every(c=>c.ended&&!c.stopped),'Skip cut a line');
        }
        await p.waitForFunction(()=>!__game.hunt.busy()&&__game.P.stance==='crawl');
        await p.waitForTimeout(620);await shot('rest');
        assert.equal(await p.locator('#sceneCue,#subs .huntLine').count(),0);
        assert.equal(await p.evaluate(()=>__r3.scene.getObjectByName('The measuring thread').children
          .some(o=>o.visible&&o.material?.color?.getHexString()==='ff6ad5')),false);
        const rest=await state();
        console.log(wide?'wide':'tall',run,rest);
        assert.ok(Math.abs(rest.x-444.6)<.01&&Math.abs(rest.y-284.4)<.01&&!rest.flight&&!rest.seen);
        assert.equal(rest.hp,before.hp);
        assert.equal(rest.wood,7);
        assert.equal(rest.reply,before.reply);
        await p.reload();await start();
        await p.waitForFunction(()=>__game.P.stance==='crawl');
        assert.equal((await state()).phase,'');
        await p.locator('#bUse').filter({hasText:'Look'}).tap();
        await next();
        await p.waitForFunction(word=>document.querySelector('#forestScene').innerText.includes(word),wide?'thumbprints':'stool');
        await next();
        await p.waitForFunction(()=>__game.P.stats.lostForest.seen?.waking&&__game.P.stance!=='crawl');
        assert.deepEqual(errors,[]);
      }catch(e){console.error(errors,await state());await shot('error');throw e}
      finally{await p.close()}
    }
    for(const mode of ['text','muted','voices','blocked','prior','slow','pause','pause-ahead','hide','hardcore','calm']){
      const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      if(mode==='blocked')await p.route('**/come-here.mp3*',r=>r.abort());
      if(mode==='slow')await p.route('**/come-here.mp3*',async r=>{await new Promise(done=>setTimeout(done,4500));await r.continue()});
      await p.addInitScript(listen,clipBytes);
      await p.addInitScript(({beat,at,mode})=>{
        if(mode==='text'||mode==='voices')localStorage.setItem('pocketrealms.dialogue',mode==='text'?'text':'voice');
        if(mode==='muted')localStorage.setItem('pocketrealms.muted','1');
        if(mode==='calm')localStorage.setItem('pocketrealms.settings',JSON.stringify({calm:true}));
        const child={v:6,beat,intro:1,horse:1,said:{lastSupper:'rag'}};
        const lostForest={campaign:true,edition:1,step:0,age:12,mode:mode==='hardcore'?'hardcore':'standard',child};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
          hp:100,maxHp:100,inv:{},food:90,warm:100,lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{beat,at:CHILD[beat].to,mode});
      try{
        await p.goto(base+'/play.html');
        await p.tap('#start.ready #tapGo',{timeout:60000});
        await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
        await p.waitForSelector('#forestScene[open]');
        await p.locator('#forestScene footer button').first().tap();
        if(mode==='calm'){
          // Gentle players wake under the cedars without the run, as before.
          await p.waitForFunction(()=>__game.P.stance==='crawl',null,{timeout:60000});
          assert.equal(await p.evaluate(()=>__calls.length),0);
          assert.deepEqual(errors,[]);
          console.log(mode,'passed: no flight');continue;
        }
        await p.waitForFunction(()=>__game.hunt.state.ph==='flight',null,{timeout:60000});
        if(mode==='prior'){
          // A long recorded line from the same player is still going as the run starts.
          await p.evaluate(async()=>{
            const {sceneVoice}=await import('/js/eclipse/voice.js'),{CAST_CUES}=await import('/js/eclipse/cast-cues.js');
            const row=document.createElement('div');row.innerHTML='<span></span>';document.body.append(row);
            window.__prior=sceneVoice().subtitle('Elias',CAST_CUES['hearth-leave-5'].text,row);
          });
          assert.ok(await p.evaluate(()=>!!__prior));
          await p.waitForFunction(()=>__game.hunt.state.t===2.3&&!__game.P.moving);
          assert.equal(await p.evaluate(()=>__calls.length),0);
        }
        const interrupted=mode.startsWith('pause')||mode==='hide';
        let pausedAt;
        if(interrupted){
          const line=mode==='pause-ahead'?2:1;
          await p.waitForFunction(line=>__calls.length===line,line,{polling:'raf'});
          if(line===2)await p.waitForFunction(()=>__game.hunt.state.t>4.1,null,{polling:'raf'});
          const hidden=value=>p.evaluate(value=>{
            Object.defineProperty(document,'hidden',{configurable:true,get:()=>value});
            document.dispatchEvent(new Event('visibilitychange'));
          },value);
          if(mode==='hide')await hidden(true);else await p.keyboard.press('KeyP');
          await p.waitForFunction(()=>__calls.at(-1).stopped,null,{timeout:5000});
          const t=pausedAt=await p.evaluate(()=>__game.hunt.state.t);
          await p.waitForTimeout(1500);
          assert.equal(await p.evaluate(()=>__calls.length),line);
          if(mode==='hide')await hidden(false);
          else{
            assert.equal(await p.evaluate(()=>__game.hunt.state.t),t,'the run went on under the menu');
            await p.keyboard.press('KeyP');
          }
        }
        await p.waitForFunction(()=>__captions.some(c=>c.includes('Ahead')),null,{timeout:20000});
        const row=await p.locator('#subs .hunterEcho').evaluate(row=>({
          words:getComputedStyle(row.querySelector('.callWords')).display!=='none',
          shown:getComputedStyle(row).visibility!=='hidden',
          color:getComputedStyle(row.querySelector('span')).color}));
        assert.ok(row.shown&&row.color!=='rgba(0, 0, 0, 0)',mode+' hides the direction');
        assert.equal(row.words,mode!=='voices',mode+' spoken words');
        const silent=['text','muted','blocked'].includes(mode);
        await p.waitForFunction(()=>__game.hunt.state.ph==='',null,{timeout:20000});
        const heard=await p.evaluate(()=>({calls:__calls,captions:__captions}));
        assert.equal(heard.calls.length,silent?0:interrupted?3:2,mode);
        // First hearing is on their feet. Resume continues in place, even mid-fall.
        for(const [index,c] of heard.calls.entries()){
          if(interrupted&&index===(mode==='pause-ahead'?2:1)){
            assert.ok(Math.abs(c.t-pausedAt)<.1,mode+' rewound the runner');
            if(mode==='pause-ahead')assert.ok(c.offset>.1,'restarted the whole line');
            continue;
          }
          assert.ok([2.3,3.86].some(at=>Math.abs(c.t-at)<.1),mode+' line drifted to '+c.t);
          assert.notEqual(c.stance,'crawl',mode+' line after the fall');
        }
        assert.deepEqual([...new Set(heard.captions)],CAPTIONS);
        assert.deepEqual(errors,[]);
        console.log(mode,'passed',heard.calls.length,'recorded calls');
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
