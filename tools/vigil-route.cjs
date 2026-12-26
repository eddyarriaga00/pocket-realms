// Isolated mobile save, local test hooks only. Fast-forward damage and
// walking while exercising real controls, cutscenes, turn-ins and travel.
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
          const dest=type==='south'?{x:world.spawn.x,y:world.spawn.y+222}:
            world.objects.find(o=>o.type===type);
          Object.assign(P,{x:dest.x,y:dest.y+(type==='south'?0:20),angle:type==='south'?Math.PI/2:-Math.PI/2});
          r3.recentre();
        },
        store(){save(true)},
        hunt(kind,n){
          const land=huntGround(kind);
          if(!land)throw Error('Missing hunt ground');
          for(let i=0;i<n;i++){
            const e=mkEnemy(kind,land.x,land.y);
            enemies.push(e);damage(e,9999,0);
          }
        },
        strike(n){hitBoss(n)},
        state(){
          const q=collegeAssignment(),goal=questTarget(),t=world.spawn;
          return {floor:FLOOR,quest:q?.id,step:q&&lessonStep(q),state:questState(q),action:useAction().k,
            jobs:P.stats.jobsDone,clear:P.cleared[1],count:P.bossKills,inv:P.inv,done:P.stats.nq.done,sign:P.stats.lostForest.signature,
            safe:warded(),called:!!clock.hollowAt,phase:boss?.phase,cam:CUTS.view()?.cam,
            target:goal?.type||goal?.id||(goal?.y===t.y+222?'south':null)};
        }
      };
    `});
   });
   await p.addInitScript(width=>{
    const key='pocketrealms.save.v2';
    if(sessionStorage.getItem('tear')){
      sessionStorage.removeItem('tear');
      const s=JSON.parse(localStorage.getItem(key));
      delete s.cleared;delete s.bossKills;
      localStorage.setItem(key,JSON.stringify(s));
    }
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
     v:3,wv:3,name:'Aster',x:2984,y:2942,hp:170,maxHp:170,food:90,warm:100,inv:{wood:7,tonic:3},
     lvl:7,floor:1,blade:3,t:.28,day:3,stats:{
      jobs:{1:[{t:'deliver',key:'wood',n:2,text:'Bring two logs',xp:20,gift:['berry',3],base:0}]},
      lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,seen:{dispatch:'line'},signature:'moon'},nq:{done:{s9:1},on:width===435?{s10:true}:{}}}}));
   },width);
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
      if(id==='s10'||id==='s11')assert.equal(after.inv.tonic-before.inv.tonic,id==='s10'?2:1);
      await p.tap('#cineSkip');
    }
   };
   try{
    await p.goto((process.env.BASE||'http://localhost:8203')+'/play.html');await start();
    if(width===640)await talk('ilsa','s10','offer');
    assert.equal((await stage('gate')).action,'Sealed');
    assert.equal((await stage('qboard')).action,'Jobs');
    await p.tap('#bUse');await p.waitForSelector('#jobbox.open');await snap('board');
    assert.ok(await p.evaluate(()=>{
      const box=document.querySelector('#jobbox'),list=document.querySelector('#jobList');
      const bounds=box.getBoundingClientRect();
      return bounds.top>=0&&bounds.bottom<=innerHeight+1&&list.scrollWidth<=list.clientWidth+1;
    }));
    await p.tap('#jobList [data-job="0"]');
    assert.equal((await state()).jobs,1);assert.equal((await state()).inv.wood,5);
    await p.tap('#jobClose');
    assert.equal((await stage('bell')).action,'Ring');
    assert.equal((await state()).target,'bell');
    await p.tap('#bUse');
    await p.waitForSelector('body.westFilm #cutSkip');
    for(const cam of ['vigilBell','vigilFlames','vigilChoir']){
      await p.waitForFunction(c=>vTest.state().cam===c,cam);
      await p.waitForTimeout(1250);await snap(cam);
    }
    if(width===435)await p.tap('#cutSkip');
    else await p.waitForSelector('body.westFilm',{state:'detached'});
    await p.reload();await start();
    assert.equal((await state()).target,'south');
    assert.equal((await state()).jobs,1);
    assert.notEqual((await state()).action,'Ring');
    await snap('after');
    assert.equal((await stage('south')).safe,false);
    await p.waitForFunction(()=>vTest.state().phase==='fight');
    await p.waitForTimeout(600);await snap('fight');
    const meshCounts=await p.evaluate(async()=>{
      const {hollow}=await import('./js/r3d/props.js');
      const {choirHollow}=await import('./js/r3d/choir-hollow.js');
      const count=rig=>{
        let draws=0,tris=0;
        rig.root.traverse(o=>{
          if(!o.isMesh)return;
          draws++;tris+=(o.geometry.index||o.geometry.attributes.position).count/3;
        });
        rig.mats.forEach(m=>m.dispose());
        return {draws,tris};
      };
      return [count(hollow()),count(choirHollow(false))];
    });
    console.log('Hollow mesh counts',meshCounts);
    assert.ok(meshCounts[1].draws<meshCounts[0].draws);
    await p.evaluate(()=>vTest.strike(120));
    await p.waitForTimeout(750);await snap('rage');
    await p.evaluate(()=>vTest.strike(9999));
    await p.waitForFunction(()=>vTest.state().clear);
    assert.equal((await state()).count,1);
    await p.reload();await start();
    await talk('ilsa','s10','ready',true);
    assert.equal((await state()).state,'ready');
    await talk('ilsa','s10','ready');
    const done=await state();
    assert.equal(done.quest,'s11');assert.equal(done.target,'gate');
    await p.evaluate(()=>{
      vTest.store();
      sessionStorage.setItem('tear','1');
    });
    await p.reload();await start();
    const restored=await stage('gate');
    assert.equal(restored.action,'Ascend');assert.equal(restored.count,0);
    assert.equal(restored.inv.tonic,done.inv.tonic);
    assert.equal(restored.sign,'moon');
    await snap('ascend');await p.tap('#bUse');
    await p.waitForFunction(()=>vTest.state().floor===2&&vTest.state().target==='vara');
    await p.waitForTimeout(1900);await snap('ash');
    await talk('vara','s11','offer');
    await p.reload();await start();
    const ash=await state();
    assert.equal(ash.floor,2);assert.equal(ash.quest,'s11');
    assert.equal(ash.state,'busy');assert.match(ash.step.title,/ash trail/);
    await p.evaluate(()=>vTest.hunt('ember',2));
    assert.equal((await state()).step.p,2);
    await p.reload();await start();
    assert.equal((await state()).step.p,2);
    await p.evaluate(()=>vTest.hunt('ember',2));
    await talk('vara','s11','ready');
    await talk('vara','s12','offer');
    const motes=(await state()).inv.ember;
    assert.ok(motes>=7);
    await talk('vara','s12','ready');
    assert.equal((await state()).inv.ember,motes-5);
    await talk('vara','s13','offer');
    await p.evaluate(()=>vTest.hunt('boar',4));
    await p.reload();await start();
    assert.equal((await state()).inv.ember,motes-5);
    assert.equal((await state()).state,'ready');
    await talk('vara','s13','ready');
    assert.deepEqual(errors,[]);
    console.log(width,'Vigil, Hollow, receipt, gate repair and Vara passed');
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
