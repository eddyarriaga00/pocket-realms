// Continue an older supper reply into the storm in isolated mobile contexts.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.key==='lastSupper');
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
      const time=t=>p.waitForFunction(t=>__game.hunt.state.ph==='flight'&&__game.hunt.state.t>=t,t,{timeout:14000});
      const state=()=>p.evaluate(()=>{
        const {P,hunt}=__game,f=P.stats.lostForest;
        return {x:P.x/16,y:P.y/16,hp:P.hp,stance:P.stance,phase:hunt.state.ph,
          flight:f.dawn?.flight,seen:f.seen?.waking,reply:f.child.said.lastSupper,wood:P.inv.wood};
      });
      try{
        await p.goto(base+'/play.html');await start();
        await p.waitForSelector('#forestScene[open]');
        const before=await state();
        await next();
        await time(1.26);await shot('evening');
        const run=await state();
        assert.ok(run.y<281&&run.stance!=='crawl');
        if(wide){
          await time(3.42);await shot('voice');
          await time(4.36);await shot('catch');
          await time(5.55);await shot('hands');
        }else{
          await p.reload();await start();await time(.95);
          await p.tap('#sceneCue');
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
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
