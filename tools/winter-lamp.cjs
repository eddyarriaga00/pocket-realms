// Cold-start the winter exchange at the old lamp coordinates. Use actual
// actions, visibility and reloads, including an unfinished cottage notebook.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  const base=process.env.BASE||'http://127.0.0.1:8239';
  try{
    for(const stage of ['coat','repair','rolls']){
      if(process.argv.length>2&&!process.argv.slice(2).includes(stage))continue;
      const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(40000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed|save could not/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      let releaseGift;
      if(process.env.GIFT_OFFLINE)await p.route('**/winter-gifts.glb',r=>r.abort());
      else if(process.env.GIFT_SLOW){
        const held=new Promise(resolve=>{releaseGift=resolve});
        await p.route('**/winter-gifts.glb',async r=>{
          await held;
          await r.continue().catch(()=>{});
        });
      }
      await p.addInitScript(stage=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={
          campaign:true,edition:1,age:12,step:5,cottagePage:'moon',keepsake:'book',cuts:3,
          mode:'standard',seen:{farewell:'wrist',railHome:true},dawn:{intro:1,road:1},household:{slack:true,tug:true},
          winter:{tea:'2',bread:'0',index:stage==='rolls'?8:7,step:stage==='repair'?3:0,beat:0,active:true}
        };
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Shibu',x:439.1*16,y:210.5*16,hp:100,maxHp:100,
          food:92,warm:100,inv:{wood:7,tonic:2,berry:3},lvl:9,xp:26,blade:1,floor:1,t:.31,day:2,stats:{lostForest}}));
      },stage);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      };
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
      const sample=async (id,kind)=>{
        await p.waitForTimeout(450);
        const view=await p.evaluate(async kind=>{
          const {CAMFADE}=await import('./js/r3d/character.js');
          const {scene,chars}=__r3;
          const subject=scene.getObjectByName(kind==='rolls'?'WarmRolls':'PinnedCoat');
          return [document.getElementById('forestScene')?.dataset.inspect,CAMFADE.value,
            chars.get(__game.P).ch.root.visible,subject.visible];
        },kind);
        assert.deepEqual(view,[kind,0,false,true],id+' should show the solid gift without the player in frame');
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+stage+'-'+id+'.jpg'});
      };
      const open=async kind=>{
        const verb={coat:'Take',repair:'Hang',rolls:'Unwrap'}[kind];
        await p.locator('#bUse,#useMore button').filter({hasText:verb}).first().tap();
        await p.waitForSelector('#forestScene.inWorld[open]');
        if(!process.env.GIFT_OFFLINE&&!releaseGift)await p.waitForFunction(()=>__r3.scene.getObjectByName('PinnedCoat').userData.tailored);
      };
      const finish=async index=>{
        await p.locator('#forestScene footer button').nth(index).tap();
        await p.waitForFunction(()=>!document.querySelector('#forestScene')&&__r3.chars.get(__game.P).ch.root.visible);
        assert.ok(await p.evaluate(async()=>(await import('./js/r3d/character.js')).CAMFADE.value>0),'restore normal camera occlusion');
      };
      await p.goto(base+'/play.html');await start();
      await open(stage);await sample('portrait',stage);
      await p.setViewportSize({width:640,height:435});
      await sample('landscape',stage);
      if(stage!=='rolls'){
        await finish(0);
        const w=(await saved()).winter;
        assert.deepEqual([w.index,w.step],stage==='coat'?[7,1]:[8,0]);
        if(stage==='repair')await open('rolls');
      }
      if(stage!=='coat'){
        // Leave the page before answering. Neither response can be assumed.
        await p.evaluate(()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await p.reload();await start();await open('rolls');await sample('unanswered','rolls');
        assert.equal((await saved()).winter.gift,undefined);
        const both=stage==='rolls';
        await finish(+both);
        const notice=(await p.innerText('#toast')).replace(/\s+/g,' ');
        assert.equal(notice,both?'2 rolls packed. Eat from Journal for up to 17 HP each.':'1 roll packed. Eat from Journal for up to 17 HP.');
        await p.waitForTimeout(300);
        await p.waitForSelector('#toast.on');
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+stage+'-packed.jpg'});
        const checkBasket=async()=>assert.deepEqual(await p.evaluate(()=>{
          const tray=__r3.scene.getObjectByName('WarmRolls');
          return [tray.visible,...tray.children.map(m=>m.visible)];
        }),[true,false,!both],'only the portion left for a traveller should be on the cloth');
        await checkBasket();
        if(releaseGift){
          releaseGift();
          await p.waitForFunction(()=>__r3.scene.getObjectByName('PinnedCoat').userData.tailored);
          await checkBasket();
        }
        await p.reload();await start();
        const f=await p.evaluate(()=>__game.P.stats.lostForest);
        await checkBasket();
        assert.deepEqual([f.cottagePage,f.winter.tea,f.winter.gift,f.winter.bread],['moon',2,both?'both':'share',both?2:1]);
        assert.equal(await p.locator('#bUse,#useMore button').filter({hasText:'Unwrap'}).count(),0);
      }
      assert.deepEqual(errors,[]);
      console.log(stage,'passed');
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
