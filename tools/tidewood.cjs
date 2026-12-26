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
     window.tide={
       state(){
         const q=collegeAssignment(),goal=questTarget();
         return {q:q?.id,state:questState(q),p:q&&nqProg(q),target:goal?.type||goal?.id,
           act:useAction()?.k,stored:walls.find(w=>w.piece==='chest')?.inv?.berry,
           ink:P.stats.lostForest.signature,day:clock.day,time:gameTime(),floor:FLOOR,
           bag:P.stats.campKit,wood:P.inv.wood,berry:P.inv.berry,
           done:P.stats.nq.done,shot:cine?.i,ready:G3.junPage,why:buildWhy};
       },
       near(id){
         const b=id==='wren'?npcs.find(n=>n.id===id):id==='bed'?bed:id==='chest'?
           walls.find(w=>w.piece==='chest'):world.objects.find(o=>o.type==='gate');
         Object.assign(P,{x:b.x,y:b.y+16,angle:-Math.PI/2});r3.recentre();
       },
       camp(i){
         Object.assign(P,{x:world.spawn.x-16+i*48,y:world.spawn.y+144,angle:-Math.PI/2});
         r3.recentre();toggleBag(true,'craft');
       },
       setTime(t){clock.t=t;clock.night=dark(t,clock.season);updateClock(0);save(true)},
       dawn(){clock.t=.999;updateClock(.002*dayLength());save(true)},
       hunt(rare=false){
         Object.assign(P,{x:world.spawn.x+90,y:world.spawn.y+90});const e=mkEnemy(rare?'slime':'shade',P.x,P.y+24);
         enemies.push(rare?makeRare(e):e);
         damage(e,9999,0);save(true);
       }
     };
    `});
   });
   await p.addInitScript(()=>{
     const key='pocketrealms.save.v2';
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
       v:3,wv:3,name:'Aster',x:3240,y:3126,hp:300,maxHp:300,food:90,warm:100,
       inv:{wood:22,berry:5,hide:4,stone:8},lvl:12,floor:1,blade:3,t:.21,day:4,
       stats:{lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,
         college:true,seen:{dispatch:'line'},signature:'moon'},nq:{done:{s20:1},on:{}}}}));
   });
   const snap=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+'-'+n+'.png'})};
   const state=()=>p.evaluate(()=>tide.state());
   const play=async()=>{
     await p.tap('#start.ready #tapGo');
     await p.waitForSelector('body.playing #boot.out',{state:'attached'});
   };
   const reload=async()=>{await p.reload();await play()};
   const near=async(id,k)=>{
     await p.evaluate(id=>tide.near(id),id);await p.waitForTimeout(490);
     assert.equal((await state()).act,k);await p.tap('#bUse');
   };
   const gate=async floor=>{
     await near('gate','Gate');await snap('gate'+floor);
     await p.tap('#gatebox [data-f="'+floor+'"]');
     await p.waitForFunction(f=>tide.state().floor===f,floor);
     await p.waitForTimeout(1700);
   };
   const talk=async(q,st,decline=false)=>{
     assert.equal((await state()).q,q);
     await near('wren','Talk');
     assert.deepEqual(await p.evaluate(()=>__game.cineS),{q,st});
     await p.waitForTimeout(520);
     await snap(q+'-'+st);
     await p.tap('#cineSkip');
     if((q==='s22'||q==='s23')&&st==='ready'){
       assert.equal((await state()).ready,true);
       await p.waitForTimeout(750);await snap(q+'-drawing');
       await p.tap('#cinePrev');assert.equal((await state()).shot,0);
       await p.tap('#talkText');assert.equal((await state()).shot,1);
       await p.tap('#cineSkip');
     }
     await p.tap('#talkBtns [data-talk='+(decline?'bye':st==='offer'?'accept':'done')+']');
     if(st==='ready'&&!decline)await p.tap('#cineSkip');
   };
   const make=async(id,i)=>{
     await p.evaluate(i=>tide.camp(i),i);
     await p.tap('[data-filter=camp]');await p.tap('[data-rsel='+id+']');
     await p.tap('[data-craft='+id+']:not([data-n])');await snap(id+'-recipe');
     await p.tap('[data-openkit]');await p.tap('[data-kit='+id+']');
     await p.waitForTimeout(400);await snap(id+'-place');
     await p.tap('[data-setkit]');await p.waitForSelector('body.kitPlan',{state:'detached'});
   };
   try{
     await p.goto(process.env.BASE+'/play.html');await play();
     assert.equal((await state()).target,'gate');
     await gate(3);await talk('s21','offer',true);await reload();
     await talk('s21','offer');await gate(1);
     await p.evaluate(()=>tide.dawn());await reload();
     assert.equal((await state()).p,0);
     await gate(3);await make('bed',0);await reload();
     await p.evaluate(()=>tide.setTime(.76));await near('bed','Sleep');
     await p.waitForFunction(()=>tide.state().p===1);await reload();
     await talk('s21','ready');await talk('s22','offer');
     assert.equal((await state()).p,1);
     await make('chest',1);await near('chest','Chest');
     await p.tap('#chestBag [data-store=berry]');await p.tap('#chestClose');await reload();
     assert.equal((await state()).stored,5);assert.equal((await state()).p,2);
     await gate(1);await reload();assert.equal((await state()).p,2);
     await gate(3);await make('fire',2);await reload();
     assert.equal((await state()).wood,8);
     await talk('s22','ready',true);await reload();
     assert.equal((await state()).wood,8);
     await talk('s22','ready');await reload();
     assert.equal((await state()).wood,18);
     await near('chest','Chest');
     await p.tap('#chestIn [data-take=berry]');await p.tap('#chestClose');
     assert.equal((await state()).berry,5);
     await talk('s23','offer');await p.evaluate(()=>{tide.setTime(.66);tide.hunt();tide.hunt()});
     await gate(1);await p.evaluate(()=>tide.hunt());await reload();
     assert.equal((await state()).p,2);
     await gate(3);await p.evaluate(()=>{tide.hunt();tide.hunt()});
     await talk('s23','ready');await talk('s24','offer');
     await gate(1);await p.evaluate(()=>tide.hunt(true));await reload();
     assert.equal((await state()).target,'gate');
     await gate(3);await talk('s24','ready');await reload();
     assert.equal((await state()).done.s24,1);assert.equal((await state()).ink,'moon');
     assert.deepEqual(errors,[]);console.log(width,'Wren, shelter, Jun, dawn, hunt and detached saves passed');
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
