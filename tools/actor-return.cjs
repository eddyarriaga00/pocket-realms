const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const compact=process.env.COMPACT_ACCESS==='1';
 const viewport=compact ? {width:320,height:568} : {width:390,height:844};
 const p=await b.newPage({viewport,deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
 if(compact)await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',
   JSON.stringify({largeText:true,reduceMotion:true})));
 p.on('console',m=>{if(m.text().includes('Game frame failed'))errors.push(m.text())});
 await p.route('**/game.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+'\nwindow.knockout=e=>BRAWL.onDown(e);'});
 });
 await p.goto('http://127.0.0.1:8175/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('#talk.open');
 if(await p.isVisible('#cineSkip'))await p.tap('#cineSkip');
 await p.tap('[data-talk=accept]');
 // The city camera starts after the introduction, on simulation time.
 // It owns the view until dismissed, so a fixed delay races slower devices.
 await p.waitForFunction(()=>__game.P.stats.cutCity || document.body.classList.contains('cut'),null,{timeout:12000});
 if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).paused);
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 const result=await p.evaluate(async()=>{
   const {P,G3}=__game,{cam,chars}=__r3;
   const actor=G3.npcs.find(n=>n.id==='bram');
   const frame=()=>new Promise(requestAnimationFrame);
   actor.x=P.x;actor.y=P.y-185;actor.wt=30;
   actor.goal={x:P.x,y:actor.y-60};
   cam.yaw=0;
   for(let i=0;i<16;i++)await frame();
   const rig=chars.get(actor);
   const walking=rig.ch.w.Walk_Loop;
   cam.yaw=Math.PI;
   for(let i=0;i<6 && rig.ch.root.parent;i++)await frame();
   const detached=!rig.ch.root.parent;
   actor.goal={x:actor.x,y:actor.y};
   for(let i=0;i<24;i++)await frame();
   cam.yaw=0;
   for(let i=0;i<6 && !rig.ch.root.parent;i++)await frame();
   const stopped={walking,detached,reused:chars.get(actor)===rig && !!rig.ch.root.parent,
     speed:rig.sp,idle:rig.ch.w.Idle_Loop,walk:rig.ch.w.Walk_Loop};
   // Turn away again and let the same character start walking back.
   cam.yaw=Math.PI;
   for(let i=0;i<6 && rig.ch.root.parent;i++)await frame();
   actor.goal={x:actor.x,y:actor.y+80};
   for(let i=0;i<24;i++)await frame();
   cam.yaw=0;
   for(let i=0;i<6 && !rig.ch.root.parent;i++)await frame();
   return {...stopped,returnWalk:rig.ch.w.Walk_Loop,facing:Math.cos(rig.yaw)};
 });
 console.log(result);
 await p.screenshot({path:'/tmp/actor-return.png'});
 assert.ok(result.walking>.3 && result.detached && result.reused);
 assert.ok(result.speed<.01 && result.idle>.99 && result.walk===0);
 assert.ok(result.returnWalk>.3 && result.facing>.99);
 // A cache hit must not mask changes to the same outfit object, a
 // nested scarf palette, an equivalent replacement or the hero's gear.
 const changes=await p.evaluate(async()=>{
   const {P,G3}=__game,{chars}=__r3;
   const actor=G3.npcs.find(n=>n.id==='bram');
   const frame=()=>new Promise(requestAnimationFrame);
   const original=actor.look, eye=P.look.eye;
   actor.look={...original,scarf:['#00beed']};
   await frame();
   const before=chars.get(actor);
   actor.look.scarf[0]='#fe9944';
   await frame();
   const after=chars.get(actor);
   actor.look={...actor.look};
   await frame();
   const unchanged=after===chars.get(actor);
   actor.look.eye='#12fe87';
   P.look.eye='#f75792';
   await frame();
   const result={
     scarf:before!==after && JSON.parse(after.key).scarf==='#fe9944',
     unchanged,
     npc:JSON.parse(chars.get(actor).key).eye==='#12fe87',
     hero:JSON.parse(chars.get(P).key).eye==='#f75792'
   };
   actor.look=original;
   P.look.eye=eye;
   await frame();
   return result;
 });
 assert.deepEqual(changes,{scarf:true,unchanged:true,npc:true,hero:true});
 // A downed actor stays in BRAWL.view() for 35 seconds. Drive out of
 // view before it expires, then come back while it is still on the ground.
 const ko=await p.evaluate(async()=>{
   const {P,G3}=__game,{chars,cam}=__r3;
   const tick=()=>new Promise(requestAnimationFrame);
   const origin={x:P.x,y:P.y};
   const actor={x:P.x,y:P.y-32,ty:'punk',i:2,look:{},dead:true};
   window.knockout(actor);
   const stillDown=()=>G3.thugs.some(h=>h.ref===actor && h.down);
   await tick();await tick();
   const present=!!chars.get(actor)?.ch.root.parent;
   P.x+=70*16;
   for(let i=0;i<6;i++){cam.yaw+=.7;await tick();}
   const away={culled:!chars.has(actor),down:stillDown(),failures:JSON.parse(render_game_to_text()).failures};
   Object.assign(P,origin);cam.yaw=0;
   for(let i=0;i<6;i++)await tick();
   const state=JSON.parse(render_game_to_text());
   return {present,away,returned:!!chars.get(actor)?.ch.root.parent && stillDown(),
     failures:state.failures,restarts:state.restarts,recovery:!document.querySelector('#recovery').hidden};
 });
 console.log(ko,errors);
 assert.deepEqual(ko,{present:true,away:{culled:true,down:true,failures:0},returned:true,failures:0,restarts:0,recovery:false});
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
