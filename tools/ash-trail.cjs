// Isolated mobile save, local test hooks only. Fast-forward damage and
// walking while exercising real controls, cutscenes, turn-ins and travel.
const readTalk=require('./read-talk.cjs');
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const width of [435,640]){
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
        stage(type){
          const dest=type==='watch'||type==='outside'?westSite():type==='cache'?questTarget():
            world.objects.find(o=>o.type===type);
          Object.assign(P,{x:dest.x,y:dest.y+16,angle:-Math.PI/2});
          r3.recentre();
        },
        fight(){
          const b=boss||enemies.find(e=>(e.west||e.trial)&&!e.dead);
          Object.assign(P,{x:b.x,y:b.y+12,angle:-Math.PI/2});return boss?b.hp:enemies.filter(e=>e.trial&&!e.dead).reduce((sum,e)=>sum+e.hp,0);
        },
        wave(n=99){
          for(const e of enemies.filter(e=>(e.west||e.trial)&&!e.dead).slice(0,n))damage(e,9999,0);
        },
        store(){save(true)},
        strike(n){hitBoss(n)},
        bag(open){toggleBag(open,'craft')},
        noon(){clock.t=.27},
        state(){
          const q=collegeAssignment(),goal=questTarget(),t=world.spawn;
          const pack=enemies.filter(e=>(e.west||e.trial)&&!e.dead);
          return {floor:FLOOR,quest:q?.id,step:q&&lessonStep(q),state:questState(q),action:useAction().k,
            plate:P.plate,hp:boss?.hp,hero:P.hp,raids:P.stats.raids,wave:pack.map(e=>e.kind),health:pack.map(e=>e.hp),
            stags:P.stats.stags,clear:P.cleared[2],inv:P.inv,done:P.stats.nq.done,sign:P.stats.lostForest.signature,
            safe:warded(),called:!!clock.hollowAt,phase:boss?.phase,cam:CUTS.view()?.cam,
            target:goal?.type||goal?.id||(goal===world.trial?'trial':goal===westSite()?(q?.id==='s19'?'outside':'watch'):null)};
        }
      };
    `});
   });
   await p.addInitScript(({width,from})=>{
    const key='pocketrealms.save.v2';
    if(sessionStorage.getItem('tear')){
      sessionStorage.removeItem('tear');
      const s=JSON.parse(localStorage.getItem(key));
      delete s.cleared;delete s.stats.stags;
      localStorage.setItem(key,JSON.stringify(s));
    }
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
     v:3,wv:3,name:'Aster',x:3240,y:3126,hp:380,maxHp:380,food:90,warm:100,inv:{wood:7,tonic:3,coin:80,hide:5,cinder:2,iron:3},
     lvl:11,floor:2,blade:3,t:.14,day:3,stats:{
      pets:{cat:true},trialBest:'old',bossBest:true,trialDay:'old',
      lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,seen:{dispatch:'line'},signature:'moon'},nq:{done:{['s'+(from-1)]:1},on:{}}}}));
   },{width,from:Number(process.env.FROM||14)});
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
    await readTalk(p);
    const before=await state();
    await p.tap('#talkBtns [data-talk='+(decline?'bye':st==='offer'?'accept':'done')+']');
    if(st==='ready'&&!decline){
      const after=await state();
      assert.equal(after.done[id],1);
      if(['s15','s17','s18','s19','s20'].includes(id))assert.equal(after.inv.tonic-before.inv.tonic,id==='s20'?3:2);
      await readTalk(p);
      await p.locator('#talkBtns button').filter({hasText:'Continue'}).tap();
    }
   };
   try{
    await p.goto((process.env.BASE||'http://localhost:8203')+'/play.html');await start();

    const wait=fn=>p.waitForFunction(fn);
    const reload=async()=>{await p.reload();await start()};
    const film=async(...cams)=>{
     for(const cam of cams){
      await p.waitForFunction(c=>vTest.state().cam===c,cam);
      await p.waitForTimeout(1100);await snap((cams[0]==='gateWide'?'ash-':'')+cam);
     }
     assert.equal(await p.isVisible('#cutSkip'),false);
     await p.waitForSelector('body.westFilm',{state:'detached',timeout:60000});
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
    const from=Number(process.env.FROM||14);
    if(from<=14){
      await talk('vara','s14','offer');
      for(let i=0;i<3;i++){
        assert.equal((await stage('cache')).action,'Open');
        await snap('cache'+i);await p.tap('#bUse');
        if(i===1)await reload();
        assert.equal((await state()).step.p,i+1);
      }
      await talk('vara','s14','ready');
      await talk('vara','s15','offer');
      const before=(await state()).inv.coin;
      await open('vara');await p.tap('#talkBtns [data-talk=shop]');
      await snap('trade');await p.tap('[data-buy="pet:wisp"]');
      await reload();
      assert.ok((await state()).inv.coin<before);
      assert.equal((await state()).state,'ready');
      await talk('vara','s15','ready');
    }
    if(from<=16){
      await talk('vara','s16','offer');
      assert.equal((await stage('trial')).action,'Trial');
      await p.tap('#bUse');
      await wait(()=>vTest.state().wave.length===4);
      await snap('kiln');
      await hit(false);
      await p.evaluate(()=>{vTest.wave(Math.max(0,vTest.state().wave.length-2));vTest.store()});
      await reload();
      assert.equal((await stage('trial')).action,'Trial');await p.tap('#bUse');
      for(const n of [2,4,5,3]){
        await p.waitForFunction(n=>vTest.state().wave.length===n,n);
        if(n===3)await snap('tyrant');
        await p.evaluate(()=>vTest.wave());
      }
      await wait(()=>vTest.state().state==='ready');await reload();
      await talk('vara','s16','ready');
      await talk('vara','s17','offer');
      await p.evaluate(()=>vTest.bag(true));
      await p.tap('[data-filter=forge]');await p.tap('[data-rsel=plate]');
      await p.tap('[data-craft=plate]');await p.evaluate(()=>vTest.bag(false));await reload();
      assert.equal((await state()).plate,true);await talk('vara','s17','ready');
    }
    if(from<=18){
      await talk('vara','s18','offer');
      assert.equal((await stage('watch')).action,'Listen');
      await p.evaluate(()=>vTest.noon());
      assert.equal((await stage('watch')).action,'Defend');
      await p.tap('#bUse');await film('gateWide','gateBell');
      await wait(()=>vTest.state().wave.length===4);
      await p.evaluate(()=>vTest.wave(2));
      await stage('gate');await reload();
      assert.equal((await stage('watch')).action,'Resume');
      await p.tap('#bUse');
      for(const n of [2,4,5]){
        await p.waitForFunction(n=>vTest.state().wave.length===n,n);
        await p.evaluate(()=>vTest.wave());
      }
      await film('gateBell','gateWide');await reload();
      assert.equal((await state()).raids,1);
      assert.equal((await state()).state,'ready');await talk('vara','s18','ready');
    }
    await talk('vara','s19','offer');
    assert.equal((await stage('bell')).action,'Ring');
    await p.tap('#bUse');await film('vigilBell','vigilFlames','vigilChoir');
    await reload();assert.equal((await state()).target,'outside');
    assert.equal((await stage('outside')).safe,false);
    await film('stagCrown','stagEye');
    await wait(()=>vTest.state().phase==='fight');
    await p.waitForTimeout(1000);await snap('fight');
    await hit(true);await p.evaluate(()=>vTest.strike(240));
    await p.waitForTimeout(550);await snap('rage');
    await p.evaluate(()=>vTest.strike(9999));await wait(()=>vTest.state().clear);
    await reload();
    assert.equal((await state()).stags,1);
    assert.equal((await state()).inv.antler,1);
    await talk('vara','s19','ready',true);await talk('vara','s19','ready');
    await p.evaluate(()=>{vTest.store();sessionStorage.setItem('tear','1')});await reload();
    assert.equal((await stage('gate')).action,'Gate');
    assert.equal((await state()).quest,'s20');
    assert.equal((await state()).target,'gate');
    await p.tap('#bUse');await snap('gate');
    await p.tap('#gatebox [data-f="1"]');
    await wait(()=>vTest.state().target==='pell');await p.waitForTimeout(1600);
    await talk('pell','s20','offer');await reload();
    assert.equal((await state()).target,'ilsa');await open('ilsa');
    await p.tap('[data-request=s20]');await snap('signature');
    await reload();assert.equal((await state()).target,'pell');
    await talk('pell','s20','ready');await reload();
    assert.equal((await state()).done.s20,1);
    assert.equal((await state()).inv.antler,1);assert.equal((await state()).sign,'moon');
    assert.deepEqual(errors,[]);
    console.log(width,'Cinderfall through the book of returns passed',from);
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
