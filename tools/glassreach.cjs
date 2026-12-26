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
     window.tide={
       state(){
         const q=collegeAssignment(),goal=questTarget();
         return {q:q?.id,state:questState(q),p:q&&nqProg(q),target:goal?.type||goal?.id,
           act:useAction()?.k,stored:walls.find(w=>w.piece==='chest')?.inv?.berry,
           ink:P.stats.lostForest.signature,day:clock.day,time:gameTime(),floor:FLOOR,
           bag:P.stats.campKit,wood:P.inv.wood,berry:P.inv.berry,
           done:P.stats.nq.done,shot:cine?.i,ready:G3.tagPage,rep:P.stats.rep,sk:P.stats.sk,fish:P.inv.cfish,release:q?.done,why:buildWhy};
       },
       near(id){
         const b=id==='cache'?questTarget():id==='bed'?bed:id!=='gate'?npcs.find(n=>n.id===id):world.objects.find(o=>o.type==='gate');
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
   await p.addInitScript(({width,from})=>{
     const key='pocketrealms.save.v2';
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
       v:3,wv:3,name:'Aster',x:2984,y:3030,hp:300,maxHp:300,food:90,warm:100,
       inv:{wood:22,berry:5,hide:4,stone:8,coin:100},lvl:12,floor:1,blade:3,t:.21,day:4,
       stats:{sk:{build:"124",wood:-2},caches:{1:["100",100,101,102,103],4:[0,1,2]},lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,
         college:true,seen:{dispatch:'line'},signature:width===435?'moon':'name'},nq:{done:{['s'+(from-1)]:1},on:{}}}}));
   },{width,from:+process.env.FROM||31});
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
     await near(q==='s34'?'vara':q==='s35'?'nettle':'sable','Talk');
     assert.deepEqual(await p.evaluate(()=>__game.cineS),{q,st});
     await p.waitForTimeout(520);
     await snap(q+'-'+st);
     await p.tap('#cineSkip');
     if(q==='s31'&&st==='ready'){
       assert.equal((await state()).ready,true);
       await p.waitForTimeout(1640);await snap(q+'-tags');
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
     const from=+process.env.FROM||31;
     if(from<=31){
       assert.equal((await state()).target,'gate');await gate(4);
       await talk('s31','offer',true);await reload();await talk('s31','offer');
       await p.evaluate(()=>{tide.hunt();tide.hunt()});await gate(1);
       await p.evaluate(()=>tide.hunt());await reload();
       assert.equal((await state()).p,2);
       await gate(4);await p.evaluate(()=>{tide.hunt();tide.hunt();tide.hunt()});
       await talk('s31','ready',true);await reload();
       assert.equal((await state()).state,'ready');
       await talk('s31','ready');
     }else if(from<=33)await gate(4);
     if(from<=32){
       await talk('s32','offer');await gate(2);await p.evaluate(()=>tide.dawn());await reload();
       assert.equal((await state()).p,0);
       await gate(4);await make('bed',0);await reload();
       await p.evaluate(()=>tide.setTime(.76));await near('bed','Sleep');
       await p.waitForFunction(()=>tide.state().p===1);await reload();
       assert.match((await state()).release,width===435?/crescent/:/first letter/);
       await talk('s32','ready');
     }
     if(from<=33){
       await talk('s33','offer');assert.equal((await state()).p,5);
       await gate(2);await make('floor',0);await reload();
       assert.equal((await state()).sk.build,125);assert.equal((await state()).p,6);
       assert.equal((await state()).target,'gate');
       await gate(4);await talk('s33','ready');
     }
     if(from<=34){
       await gate(2);await talk('s34','offer');await reload();
       assert.equal((await state()).target,'gate');await gate(3);
       assert.equal((await state()).target,'wren');
       await near('wren','Talk');await p.tap('[data-talk=shop]');
       for(let i=0;i<3;i++)await p.tap('[data-buy=cfish]');
       await p.tap('[data-talk=bye]');await reload();
       assert.equal((await state()).fish,3);
       await gate(2);await talk('s34','ready',true);await reload();
       assert.equal((await state()).fish,3);
       await talk('s34','ready');assert.equal((await state()).fish,0);
       await gate(1);
     }
     await talk('s35','offer');await reload();
     const before=await state();
     assert.equal(before.p,4);assert.equal(before.target,'cache');
     await near('cache','Open');await reload();assert.equal((await state()).p,5);
     await gate(4);await near('cache','Open');await reload();assert.equal((await state()).p,5);
     await gate(1);await near('cache','Open');await reload();
     assert.equal((await state()).target,'nettle');await talk('s35','ready');await reload();
     assert.equal((await state()).done.s35,1);
     assert.equal((await state()).ink,width===435?'moon':'name');
     assert.deepEqual(errors,[]);console.log(width,'Sable, dawn, skill, supper, pages and interrupted turn-ins passed from',from);
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
