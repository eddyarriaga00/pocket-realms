// Real post-breach errands in separate WebKit contexts. No player data.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  const base=process.env.BASE||'http://127.0.0.1:8239';
  try{
    for(const [stage,index,step] of [['Listen',2,2],['Paint',5,3],['Light',9,4]]){
      if(process.argv.length>2&&!process.argv.slice(2).includes(stage))continue;
      const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(40000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed|save could not/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.addInitScript(({index,step})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={
          campaign:true,edition:1,age:12,step:5,cottagePage:'moon',keepsake:'book',cuts:3,
          ...(index===2&&{child:{done:true,said:{lamp:'far'}}}),
          mode:'standard',seen:{farewell:'wrist',railHome:true},dawn:{intro:1,road:1},household:{slack:true,tug:true},
          winter:{tea:'2',bread:'0',index,step,beat:0,active:true}
        };
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Shibu',x:439.1*16,y:210.5*16,hp:100,maxHp:100,
          food:92,warm:100,inv:{wood:7,tonic:2,berry:3},lvl:9,xp:26,blade:1,floor:1,t:.31,day:2,stats:{lostForest}}));
      },{index,step});
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      };
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
      await p.goto(base+'/play.html');await start();
      const xp=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).xp);
      await p.locator('#bUse,#useMore button').filter({hasText:stage}).first().tap();
      await p.waitForSelector('#forestScene.inWorld[open]');
      const sample=async id=>{
        const info=await p.evaluate(()=>[document.querySelector('#forestScene')?.dataset.inspect,__r3.chars.get(__game.P).ch.root.visible,__r3.scene.getObjectByName('Tracks home')?.count]);
        assert.equal(info[0],'winterEcho');
        assert.equal(info[1],false,'no near-plane character');
        if(stage==='Light'&&id!=='start')assert.ok(info[2]>=44,'both sets of tracks');
        const bounds=await p.evaluate(()=>['article p','footer button'].map(q=>{
          const r=document.querySelector('#forestScene '+q).getBoundingClientRect();
          return r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
        }));
        assert.deepEqual(bounds,[true,true],stage+' '+id);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+stage+'-'+id+'.jpg'});
      };
      await p.waitForTimeout(850);
      await sample('start');
      const reward=await xp();
      assert.ok(reward>26);
      if(stage==='Listen'){
        assert.match(await p.innerText('#forestScene p'),/Nobody ever/);
        const pause=await p.evaluate(()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
          return document.querySelector('#forestScene').visibleTime;
        });
        await p.waitForTimeout(900);
        assert.equal(await p.evaluate(()=>{
          const page=document.querySelector('#forestScene');
          delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
          return page.visibleTime;
        }),pause);
      }
      await p.waitForFunction(()=>document.querySelector('#forestScene')?.visibleTime>=3.3);
      await sample('portrait');
      await p.setViewportSize({width:640,height:435});
      await p.waitForTimeout(450);
      await sample('wide');
      const f=await saved();
      assert.equal(f.winter.index,index+1);
      assert.equal(f.cottagePage,'moon');
      assert.ok(!f.winter.active);
      if(stage==='Light'){
        await p.waitForFunction(()=>document.querySelector('#forestScene')?.visibleTime>=6.3);
        await sample('home');
      }
      if(stage==='Paint'){
        await p.reload();await start();
      }else if(stage==='Listen')await p.locator('#forestScene footer button').first().tap();
      await p.waitForFunction(()=>!document.querySelector('#forestScene')&&__r3.chars.get(__game.P).ch.root.visible);
      assert.equal((await saved()).winter.index,index+1);
      assert.equal(await xp(),reward,'no double payment');
      await p.waitForFunction(()=>!__game.paused);
      assert.deepEqual(errors,[]);
      console.log(stage,'reward, camera, resume and both Duo orientations passed');
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
