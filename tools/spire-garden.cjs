// Isolated mobile save, local test hooks only. Fast-forward damage and
// walking while exercising real controls, cutscenes, turn-ins and travel.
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
        dawn(){clock.t=.999;updateClock(.002*dayLength());save(true)},
        errand(){addRep(10);save(true)},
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
            ending:P.stats.ending,party:P.stats.party,clear:P.cleared[5],inv:P.inv,done:P.stats.nq.done,sign:P.stats.lostForest.signature,
            safe:warded(),called:!!clock.hollowAt,phase:boss?.phase,cam:CUTS.view()?.cam,
            target:goal?.type||goal?.id||(goal===world.trial?'trial':goal===westSite()?(q?.id==='s49'?'outside':'watch'):null)};
        }
      };
    `});
   });
   await p.addInitScript(({width,from})=>{
    const key='pocketrealms.save.v2';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
     v:3,wv:3,name:'Aster',x:2360,y:3734,hp:380,maxHp:380,food:90,warm:100,inv:{wood:7,tonic:3,coin:80,hide:5,cinder:2,iron:3},
     lvl:15,floor:5,blade:3,t:.14,day:3,stats:{
      rep:230,lattice:'0',party:['tobi_77'],pets:{cat:true},trialBest:'old',bossBest:true,trialDay:'old',
      lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,seen:{dispatch:'line'},signature:'moon'},nq:{done:{['s'+(from-1)]:1},on:{}}}}));
   },{width,from:Number(process.env.FROM||42)});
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
    await p.tap('#talkBtns [data-talk='+(decline?'bye':st==='offer'?'accept':id==='s50'?width===435?'endA':'endB':'done')+']');
    if(st==='ready'&&!decline){
      const after=await state();
      assert.equal(after.done[id],1);
      if(id==='s50')assert.equal(after.inv.tonic-before.inv.tonic,5);
      await p.tap('#cineSkip');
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
    const from=Number(process.env.FROM||42);
    const gate=async f=>{
      assert.equal((await stage('gate')).action,'Gate');await p.tap('#bUse');
      await p.tap('#gatebox [data-f="'+f+'"]');
      await p.waitForFunction(f=>vTest.state().floor===f,f);await p.waitForTimeout(1400);
    };

    if(from<=42){
      await talk('ada','s42','offer',true);await talk('ada','s42','offer');
      await reload();
      assert.equal((await state()).step.p,1);
      assert.match(await p.innerText('#party'),/Tobin/);
      await p.tap('#party [data-who]:not(.in)');
      assert.equal(await p.locator('#pmenu [data-emo]').count(),0);
      const box=await p.locator('#pmenu').boundingBox();
      assert.ok(box.y>=0&&box.y+box.height<=1075-width&&box.height<360);
      await p.tap('#pmenu [data-soc=info]');
      assert.match(await p.innerText('#pmenu'),/Gifts from you/);
      await p.tap('#pmenu [data-soc=info]');
      await snap('company');await p.tap('#pmenu [data-soc=party]');await p.tap('#pClose');
      await reload();assert.equal((await state()).step.p,2);
      await talk('ada','s42','ready');
    }
    if(from<=43){
      await talk('ada','s43','offer');await gate(1);await p.evaluate(()=>vTest.dawn());
      await reload();assert.equal((await state()).step.p,0);
      await gate(5);await p.evaluate(()=>vTest.dawn());await reload();
      await talk('ada','s43','ready');
    }
    if(from<=44){
      await talk('ada','s44','offer');
      for(let i=0;i<3;i++){
        assert.equal((await stage('cache')).action,'Open');
        await p.tap('#bUse');await p.waitForTimeout(500);
        if(i===0)await reload();
        assert.equal((await state()).step.p,i+1);
      }
      await talk('ada','s44','ready');
    }
    if(from<=45){
      await gate(1);await talk('pell','s45','offer');await reload();
      assert.equal((await state()).target,'nettle');await open('nettle');
      await p.tap('[data-request=s45]');await snap('till');
      await p.tap('#talkBtns [data-talk=bye]');await reload();
      await talk('pell','s45','ready');await gate(5);
    }
    if(from<=46){
      await talk('ada','s46','offer');
      assert.equal((await stage('trial')).action,'Trial');await p.tap('#bUse');
      await wait(()=>vTest.state().wave.length===5);
      await p.evaluate(()=>{vTest.wave(4);vTest.store()});await reload();
      await stage('trial');await p.tap('#bUse');
      for(const n of [1,5,6,3]){
        await p.waitForFunction(n=>vTest.state().wave.length===n,n);
        if(n===3)await snap('herald');
        await p.evaluate(()=>vTest.wave());
      }
      await wait(()=>vTest.state().state==='ready');await reload();
      await talk('ada','s46','ready');
    }
    if(from<=47){
      await gate(1);await talk('pell','s47','offer');
      for(let i=0;i<9&&(await state()).state==='busy';i++)await p.evaluate(()=>vTest.errand());
      await talk('pell','s47','ready');await gate(5);
    }
    if(from<=48){
      await talk('ada','s48','offer');await p.evaluate(()=>vTest.hunt(2));
      await gate(4);await p.evaluate(()=>vTest.hunt(1));await reload();assert.equal((await state()).step.p,2);
      await gate(5);await p.evaluate(()=>vTest.hunt(4));await talk('ada','s48','ready');
    }
    if(from<=49){
      await talk('ada','s49','offer');
      assert.equal((await stage('bell')).action,'Ring');
      await p.tap('#bUse');await film('vigilBell','vigilFlames','vigilChoir');
      await reload();assert.equal((await state()).target,'outside');
      assert.equal((await stage('outside')).safe,false);
      await wait(()=>vTest.state().phase==='fight');
      await hit(true);await snap('lattice');
      await p.evaluate(()=>vTest.strike(9999));await wait(()=>vTest.state().clear);
      await reload();await talk('ada','s49','ready');
    }
    await talk('ada','s50','offer');await reload();
    await talk('ada','s50','ready',true);await reload();
    assert.ok(!(await state()).ending);
    await talk('ada','s50','ready');await reload();
    assert.equal((await state()).ending,width===435?'step':'stay');
    assert.equal((await state()).done.s50,1);
    assert.deepEqual(errors,[]);
    console.log(width,'Spire Garden, final count and ending passed from',from);
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
