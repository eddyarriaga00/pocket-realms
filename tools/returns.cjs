// Isolated mobile save, local test hooks only. Fast-forward damage and
// walking while exercising real controls, cutscenes, turn-ins and travel.
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const width of process.env.WIDTH?[Number(process.env.WIDTH)]:[435,640]){
   const p=await b.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(20000);
   const errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
   p.on('console',m=>{if(/frame failed|shader error|Save could not load/i.test(m.text()))errors.push(m.text())});
   await p.route('https://**',r=>r.abort());
   await p.route('**/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.vTest={
        items(){toggleBag(true,"items")},
        bank(){
          const b=tideBank();
          if(b)Object.assign(P,{x:b.x,y:b.y,angle:Math.PI/2});
          r3.recentre();
        },
        board(){
          for(let i=0;i<50;i++){
            Object.assign(P,{x:world.spawn.x+(i%10-5)*T,y:world.spawn.y+144+Math.floor(i/10)*T,angle:-Math.PI/2});
            if(buildOk())return;
          }
          throw Error(buildWhy);
        },
        bite(){if(!fishing)throw Error('did not cast');fishing.t=0;fishTick(.01)},
        stage(type){
          const dest=type==='outside'?westSite():
            world.objects.find(o=>o.type===type);
          Object.assign(P,{x:dest.x,y:dest.y+16,angle:-Math.PI/2});
          r3.recentre();
        },
        fight(){
          const b=boss||enemies.find(e=>(e.trial)&&!e.dead);
          Object.assign(P,{x:b.x,y:b.y+12,angle:-Math.PI/2});return boss?b.hp:enemies.filter(e=>e.trial&&!e.dead).reduce((sum,e)=>sum+e.hp,0);
        },
        wave(n=99){
          for(const e of enemies.filter(e=>(e.trial)&&!e.dead).slice(0,n))damage(e,9999,0);
        },
        errand(){addRep(10);save(true)},
        store(){save(true)},
        strike(n){hitBoss(n)},
        bag(open){toggleBag(open,'craft')},

        state(){
          const q=collegeAssignment(),goal=questTarget(),t=world.spawn;
          const pack=enemies.filter(e=>(e.trial)&&!e.dead);
          return {floor:FLOOR,quest:q?.id,step:q&&lessonStep(q),state:questState(q),action:useAction()?.k,
            plate:P.plate,hp:boss?.hp,hero:P.hp,raids:P.stats.raids,wave:pack.map(e=>e.kind),health:pack.map(e=>e.hp),
            rank:P.stats.rep,boards:packed('floor'),walls:P.stats.walls,catch:P.stats.fish,tides:P.stats.tides,clear:P.cleared[3],inv:P.inv,done:P.stats.nq.done,sign:P.stats.lostForest.signature,
            safe:warded(),called:!!clock.hollowAt,phase:boss?.phase,cam:CUTS.view()?.cam,
            target:goal?.type||goal?.id||(goal===world.trial?'trial':goal===westSite()?'outside':null)};
        }
      };
    `});
   });
   await p.addInitScript(({width,from})=>{
    const key='pocketrealms.save.v2';
    if(sessionStorage.getItem('tear')){
      sessionStorage.removeItem('tear');
      const s=JSON.parse(localStorage.getItem(key));
      delete s.cleared;delete s.stats.tides;
      localStorage.setItem(key,JSON.stringify(s));
    }
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
     v:3,wv:3,name:from===29&&width===435?'W'.repeat(64):'Aster',x:2648,y:3814,hp:380,maxHp:380,food:90,warm:100,inv:{wood:36,cooked:5,tonic:3,coin:130,hide:5,iron:3},
     lvl:11,floor:3,blade:3,t:.21,day:4,stats:{
      festDay:new Date().toDateString(),walls:'9',fish:'5',rep:from>25?159:100,trialBest:'old',bossBest:true,trialDay:'old',
      lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,seen:{dispatch:'line'},signature:'moon'},nq:{done:{['s'+(from-1)]:1},on:{}}}}));
   },{width,from:Number(process.env.FROM||25)});
   const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing #boot.out',{state:'attached'});
   };
   const state=()=>p.evaluate(()=>vTest.state());
   const snap=async n=>{
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+'-'+n+'.png'});
   };
   const stage=async type=>{
    await p.evaluate(t=>vTest.stage(t),type);
    await p.waitForTimeout(500);
    return state();
   };
   const talk=async(actor,id,st,decline=false)=>{
    await p.evaluate(actor=>{
      const n=__game.npcs().find(n=>n.id===actor);
      Object.assign(__game.P,{x:n.x+16,y:n.y+15});
      __game.openTalk(n);
    },actor);
    assert.deepEqual(await p.evaluate(()=>__game.cineS),{q:id,st});
    await p.tap('#cineSkip');
    const before=await state();
    await p.tap('#talkBtns [data-talk='+(decline?'bye':st==='offer'?'accept':'done')+']');
    if(st==='ready'&&!decline){
      const after=await state();
      assert.equal(after.done[id],1);
      if(['s27','s29','s30'].includes(id))assert.equal(after.inv.tonic-before.inv.tonic,id==='s27'?2:id==='s29'?3:4);
      await p.tap('#cineSkip');
    }
   };
   try{
    await p.goto((process.env.BASE||'http://localhost:8203')+'/play.html');await start();

    const wait=fn=>p.waitForFunction(fn);
    const reload=async()=>{await p.reload();await start()};
    const film=async(...cams)=>{
     for(const cam of cams){
      await p.waitForFunction(c=>vTest.state().cam===c,cam);
      await p.waitForTimeout(1100);
      if(cam==='tideHelm'||cam==='vigilChoir'){
        const label=p.locator('#cutSub b');
        assert.equal(await label.textContent(),from===29&&width===435?'W'.repeat(64):'Aster');
        assert.ok(await label.evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
      }
      await snap(cam);
     }
     if(width===435)await p.tap('#cutSkip');
     else await p.waitForSelector('body.westFilm',{state:'detached'});
    };
    const open=async actor=>p.evaluate(actor=>{
      const n=__game.npcs().find(n=>n.id===actor);
      Object.assign(__game.P,{x:n.x+16,y:n.y+15});__game.openTalk(n);
    },actor);
    const hit=async boss=>{
      const hp=await p.evaluate(()=>vTest.fight());
      await p.tap('#bAtk');
      await p.waitForFunction(({boss,hp})=>{
        const s=vTest.state();return (boss?s.hp:s.health.reduce((a,b)=>a+b,0))<hp;
      },{boss,hp},{timeout:3600});
    };
    const gate=async floor=>{
      assert.equal((await stage('gate')).action,'Gate');
      await p.tap('#bUse');await snap('gate'+floor);
      await p.tap('#gatebox [data-f="'+floor+'"]');
      await p.waitForFunction(f=>vTest.state().floor===f,floor);
      await p.waitForTimeout(1400);
    };
    const buy=async(actor,item)=>{
      await open(actor);await p.tap('#talkBtns [data-talk=shop]');
      await p.tap('[data-buy="'+item+'"]');await p.tap('[data-talk=bye]');
    };
    const cast=async()=>{
      await p.evaluate(()=>vTest.bank());await p.waitForTimeout(425);
      assert.equal((await state()).action,'Fish');await p.tap('#bUse');
      await p.evaluate(()=>vTest.bite());await p.tap('#bUse');await p.waitForTimeout(330);
    };
    const from=Number(process.env.FROM||25);
    if(from<=25){
      assert.equal((await state()).target,'gate');
      await gate(1);await talk('nettle','s25','offer');
      await buy('nettle','cooked');await reload();
      await talk('nettle','s25','ready',true);
      assert.equal((await state()).inv.cooked,6);
      await talk('nettle','s25','ready');await reload();
      assert.equal((await state()).inv.cooked,0);
      await gate(3);
    }
    if(from<=26){
      await talk('wren','s26','offer');
      assert.equal((await state()).target,'wren');
      await buy('wren','rod');await reload();
      await cast();await snap('inlet');await p.evaluate(()=>vTest.store());
      await reload();assert.equal((await state()).step.p,1);
      await cast();await cast();await talk('wren','s26','ready');
    }
    if(from<=27){
      await gate(1);assert.equal((await state()).target,'ilsa');
      await talk('ilsa','s27','offer');await reload();
      assert.equal((await state()).target,'gate');
      await gate(3);assert.equal((await stage('trial')).action,'Trial');
      await p.tap('#bUse');await wait(()=>vTest.state().wave.length===5);
      await snap('sump');await hit(false);
      await p.evaluate(()=>{vTest.wave(vTest.state().wave.length-1);vTest.store()});
      await reload();await stage('trial');await p.tap('#bUse');
      for(const n of [1,5,5,3]){
        await p.waitForFunction(n=>vTest.state().wave.length===n,n);
        if(n===3)await snap('mother');
        await p.evaluate(()=>vTest.wave());
      }
      await wait(()=>vTest.state().state==='ready');await reload();
      assert.equal((await state()).target,'gate');await gate(1);
      assert.equal((await state()).target,'ilsa');
      await talk('ilsa','s27','ready');
    }
    if(from<=28){
      if((await state()).floor!==1)await gate(1);
      await talk('bram','s28','offer');await gate(3);
      await p.evaluate(()=>vTest.bag(true));
      await p.tap('[data-filter=camp]');await p.tap('[data-rsel=floor]');
      for(let i=0;i<6;i++)await p.tap('[data-craft=floor][data-n="5"]');
      assert.equal((await state()).boards,30);
      await snap('boards');await p.tap('[data-openkit]');await p.tap('[data-kit=floor]');
      for(let i=0;i<30;i++){
        await p.evaluate(()=>vTest.board());
        await p.tap('[data-setkit]');
        if(i===0){
          await snap('hall');await p.tap('#buildbar [data-done]');
          await reload();assert.equal((await state()).step.p,1);
          await p.evaluate(()=>vTest.items());
          await p.tap('[data-kit=floor]');
        }
      }
      await reload();assert.equal((await state()).walls,39);
      assert.equal((await state()).boards,0);
      assert.equal((await state()).target,'gate');
      await gate(1);await talk('bram','s28','ready');await gate(3);
    }
    await talk('wren','s29','offer');
    assert.equal((await stage('bell')).action,'Ring');
    await p.tap('#bUse');await film('vigilBell','vigilFlames','vigilChoir');
    await reload();assert.equal((await state()).target,'outside');
    assert.equal((await stage('outside')).safe,false);
    await film('tideCoat','tideHelm');await wait(()=>vTest.state().phase==='fight');
    await p.waitForTimeout(800);await snap('fight');
    await hit(true);await p.evaluate(()=>vTest.strike(335));await snap('rage');
    await p.evaluate(()=>vTest.strike(9999));await wait(()=>vTest.state().clear);
    await reload();assert.equal((await state()).tides,1);
    await talk('wren','s29','ready',true);await talk('wren','s29','ready');
    await p.evaluate(()=>{vTest.store();sessionStorage.setItem('tear','1')});await reload();
    assert.equal((await state()).clear,true);await gate(1);
    await talk('pell','s30','offer');await reload();
    if(from===25){
      assert.equal((await state()).state,'busy');
      await open('pell');
      assert.match(await p.innerText('#talkQuest'),/158\/160/);
      assert.equal(await p.locator('#talkBtns [data-talk=done]').count(),0);
      await snap('standing');await p.tap('#talkBtns [data-talk=bye]');
      await p.evaluate(()=>vTest.errand());await reload();
    }
    assert.ok((await state()).rank>=160);
    await talk('pell','s30','ready');await reload();
    assert.equal((await state()).done.s30,1);assert.equal((await state()).sign,'moon');
    assert.deepEqual(errors,[]);
    console.log(width,'Tidewood route to Pell passed from',from);
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
