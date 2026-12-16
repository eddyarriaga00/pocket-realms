const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
 await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({saver:true})));
 await p.goto('http://127.0.0.1:8175/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 const snapshot=()=>p.evaluate(()=>{
   const r=__r3, visible=[...r.chars.values()].filter(c=>c.ch.root.visible);
   return {ms:Math.round(performance.now()),rigs:r.chars.size,visible:visible.length,beasts:r.beasts.size,activeBeasts:[...r.beasts.values()].filter(c=>c.outer.visible).length,...r.perf()};
 });
 console.log('Start',await snapshot());
 const geometry=await p.evaluate(()=>{
   const ground=__r3.chunks().ground;
   const built=ground.filter(g=>g.m.geometry.index);
   for(const g of built){
     if(g.m.geometry.index.count!==(g.i1-g.i0)*(g.j1-g.j0)*6)throw Error('Incomplete terrain');
   }
   return {built:built.length,total:ground.length};
 });
 console.log('Terrain at entry',geometry);
 assert.ok(geometry.built>0 && geometry.built<geometry.total);
 await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 const check=async()=>p.evaluate(()=>{
   const r=__r3, shadow=r.scene.children.find(c=>c.isDirectionalLight).shadow;
   return {width:r.canvas.width,shadow:shadow.map?.width||0,...r.perf()};
 });
 const start=await check();
 console.log('Saver',start);
 assert.equal(start.skinBudget,6);
 assert.equal(start.actorRange,26);
 assert.ok(!start.post && !start.shadows && start.tier===3);
 await p.tap('#bPhone');
 await p.evaluate(()=>document.querySelector('[data-app="set"]').click());
 const toggle=()=>p.evaluate(()=>document.querySelector('[data-set="saver"]').click());
 for(const on of [true,false,true]){
   await toggle();
   await p.waitForFunction(on=>__r3.perf().post===on,on);
   const sample=await check();
   console.log('Full quality',on,sample);
   assert.equal(sample.shadows,on);
   assert.equal(sample.actorRange,on?40:26);
   assert.equal(sample.skinBudget,on?14:6);
   assert.equal(sample.width,on?780:start.width);
   assert.equal(sample.shadow,on?2048:0);
 }
 await p.tap('#bagClose');
 await p.tap('#phHomeBar');
 await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).paused);
 await p.screenshot({path:'/tmp/saver-return.png'});
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
