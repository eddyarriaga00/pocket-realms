// Isolated mobile save, local test hooks only. Fast-forward damage and
// walking while exercising real controls, cutscenes, turn-ins and travel.
const readTalk=require('./read-talk.cjs');
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const width of process.env.WIDTH?[+process.env.WIDTH]:[435,640]){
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
        hunt(n){
          Object.assign(P,{x:world.spawn.x+130,y:world.spawn.y+112});
          while(n--){
            const e=mkEnemy('shade',P.x,P.y+24);
            enemies.push(e);damage(e,9999,0);
          }
          save(true);
        },
        state(){
          const q=collegeAssignment(),goal=questTarget(),t=world.spawn;
          const pack=enemies.filter(e=>(e.west||e.trial)&&!e.dead);
          return {floor:FLOOR,quest:q?.id,step:q&&lessonStep(q),state:q&&questState(q),action:useAction()?.k,
            plate:P.plate,hp:boss?.hp,hero:P.hp,raids:P.stats.raids,wave:pack.map(e=>e.kind),health:pack.map(e=>e.hp),
            mirrors:P.stats.mirrors,clear:P.cleared[4],inv:P.inv,done:P.stats.nq.done,sign:P.stats.lostForest.signature,
            safe:warded(),called:!!clock.hollowAt,phase:boss?.phase,cam:CUTS.view()?.cam,
            target:goal?.type||goal?.id||(goal===world.trial?'trial':goal===westSite()?(q?.id==='s39'?'outside':'watch'):null)};
        }
      };
    `});
   });
   await p.addInitScript(({width,from})=>{
    const key='pocketrealms.save.v2';
    if(sessionStorage.getItem('tear')){
      sessionStorage.removeItem('tear');
      const s=JSON.parse(localStorage.getItem(key));
      delete s.cleared;delete s.stats.mirrors;
      localStorage.setItem(key,JSON.stringify(s));
    }
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
     v:3,wv:3,name:'Aster',x:2520,y:3414,hp:380,maxHp:380,food:90,warm:100,inv:{wood:7,tonic:3,coin:80,hide:5,cinder:2,iron:3},
     lvl:15,floor:4,blade:3,t:.14,day:3,stats:{
      sentinels:'12',raids:'5',pets:{cat:true},trialBest:'old',bossBest:true,trialDay:'old',
      lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,seen:{dispatch:'line'},signature:'moon'},nq:{done:{['s'+(from-1)]:1},on:{}}}}));
   },{width,from:Number(process.env.FROM||36)});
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
      if(id==='s38'||id==='s39')assert.equal(after.inv.tonic-before.inv.tonic,id==='s38'?4:3);
      await readTalk(p);
      await p.locator('#talkBtns button').filter({hasText:'Continue'}).tap();
    }
   };
   try{
    await p.goto((process.env.BASE||'http://localhost:8203')+'/play.html');await start();

    const wait=fn=>p.waitForFunction(fn);
    const reload=async()=>{await p.reload();await start()};
    let sequence=0;
    const film=async(...cams)=>{
     sequence++;
     for(const cam of cams){
      await p.waitForFunction(c=>vTest.state().cam===c,cam);
      await p.waitForTimeout(1100);await snap((cam.startsWith('gate')?sequence+'-':'')+cam);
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
    const from=Number(process.env.FROM||36);
    const gate=async f=>{
      assert.equal((await stage('gate')).action,'Gate');await p.tap('#bUse');
      await p.tap('#gatebox [data-f="'+f+'"]');
      await p.waitForFunction(f=>vTest.state().floor===f,f);await p.waitForTimeout(1400);
    };
    if(from<=36){
      await talk('sable','s36','offer');await reload();
      await p.evaluate(()=>vTest.hunt(3));await gate(1);await p.evaluate(()=>vTest.hunt(1));
      await reload();assert.equal((await state()).step.p,3);
      await gate(4);await p.evaluate(()=>vTest.hunt(7));await talk('sable','s36','ready');
      await gate(1);await talk('pell','s37','offer');
      const stock=(await state()).inv.essence;
      assert.ok(stock>=10);
      await talk('pell','s37','ready',true);await reload();
      assert.equal((await state()).inv.essence,stock);
      await talk('pell','s37','ready');assert.equal((await state()).inv.essence,stock-10);
      await gate(4);
    }
    if(from<=38){
      await talk('sable','s38','offer');await reload();
      const waves=async list=>{
        for(const n of list){
          await p.waitForFunction(n=>vTest.state().wave.length===n,n);
          await p.evaluate(()=>vTest.wave());
        }
      };
      for(const alarm of [1,2]){
        assert.equal((await stage('watch')).action,'Defend');
        await p.tap('#bUse');await film(...(alarm===1?['gateWide','gateBell']:['gateBell','gateWide']));
        await p.waitForFunction(n=>vTest.state().wave.length===n,5-alarm);
        await p.evaluate(()=>vTest.wave(2));
        if(alarm===1){await stage('gate');await gate(1);await reload();await gate(4)}
        else await reload();
        assert.equal((await stage('watch')).action,'Resume');
        await p.tap('#bUse');
        await waves(alarm===1?[2,3,4]:[1,4,5]);
        await film(...(alarm===1?['gateBell','gateWide']:['gateWide','gateBell']));
        await reload();assert.equal((await state()).raids,5+alarm);
        assert.equal((await state()).step.p,alarm);
      }
      assert.notEqual((await stage('watch')).action,'Defend');
      await talk('sable','s38','ready',true);await reload();await talk('sable','s38','ready');
    }
    if(from<=39){
      await talk('sable','s39','offer');
      assert.equal((await stage('bell')).action,'Ring');
      await p.tap('#bUse');await film('vigilBell','vigilFlames','vigilChoir');
      await reload();assert.equal((await state()).target,'outside');
      assert.equal((await stage('outside')).safe,false);
      await film('mirrorWrist','mirrorFace','mirrorCrown');
      await wait(()=>vTest.state().phase==='fight');
      await p.waitForTimeout(800);await snap('fight');
      const meshCounts=await p.evaluate(async()=>{
        const {hollow}=await import('./js/r3d/props.js');
        const {silverDouble}=await import('./js/r3d/silver-double.js');
        const count=rig=>{
          let draws=0,tris=0;
          rig.root.traverse(o=>{
            if(!o.isMesh)return;
            draws++;tris+=(o.geometry.index||o.geometry.attributes.position).count/3;
          });
          rig.mats.forEach(m=>m.dispose());
          return {draws,tris};
        };
        return [count(hollow()),count(silverDouble(false))];
      });
      console.log('Mirror mesh counts',meshCounts);
      assert.ok(meshCounts[1].draws<meshCounts[0].draws);
      await hit(true);await p.evaluate(()=>vTest.strike(465));
      await p.waitForTimeout(400);await snap('rage');
      await p.evaluate(()=>vTest.strike(9999));await wait(()=>vTest.state().clear);
      await reload();assert.equal((await state()).mirrors,1);
      await talk('sable','s39','ready',true);await talk('sable','s39','ready');
      await p.evaluate(()=>{vTest.store();sessionStorage.setItem('tear','1')});await reload();
      assert.equal((await state()).clear,true);
    }
    await gate(1);
    await talk('nettle','s40','offer');await reload();
    assert.equal((await state()).target,'bram');await open('bram');
    await p.tap('[data-request=s40]');
    assert.deepEqual(await p.evaluate(()=>__game.cineS),{q:'s40',st:'witness'});
    await readTalk(p);await p.waitForTimeout(1700);await snap('stair');
    await p.tap('#cinePrev');await p.waitForTimeout(600);await snap('bram');
    await readTalk(p);await p.locator('#talkBtns button').filter({hasText:'Goodbye'}).tap();
    await reload();assert.equal((await state()).target,'nettle');
    await talk('nettle','s40','ready');await reload();
    assert.equal((await state()).done.s40,1);
    assert.equal((await state()).sign,'moon');
    assert.equal((await state()).quest,'s41');
    assert.equal((await state()).target,'gate');
    await gate(4);await talk('sable','s41','offer');await reload();
    await stage('gate');await p.tap('#bUse');
    await p.waitForSelector('#gatebox [data-lesson][data-f="5"]');await snap('roof');
    await p.tap('#gatebox [data-f="5"]');await wait(()=>vTest.state().floor===5);
    await p.waitForTimeout(1700);await snap('landing');await reload();
    assert.equal((await state()).state,'ready');await gate(4);
    await talk('sable','s41','ready');await reload();
    assert.equal((await state()).done.s41,1);
    assert.deepEqual(errors,[]);
    console.log(width,'Glass gate through the missing step passed',from);
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
