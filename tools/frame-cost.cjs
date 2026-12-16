const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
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
 const stats=await p.evaluate(async()=>{
   const r=__r3;
   r.postOn();
   const data=[];
   for(let i=0;i<14;i++){
     await new Promise(requestAnimationFrame);
     const {calls,triangles}=r.R.info.render;
     data.push([calls,triangles,Math.round(performance.now())]);
   }
   return data;
 });
 console.log('Plaza',await snapshot(),stats.slice(-5));
 await p.screenshot({path:'/tmp/plaza-'+(process.env.LABEL||'test')+'.png'});
 const report=await p.evaluate(()=>JSON.parse(render_game_to_text()));
 assert.equal(report.cityTraffic.moving+report.cityTraffic.waiting,20);
 assert.equal(report.cityTraffic.walking+report.cityTraffic.crossing,22);
 const turn=await p.evaluate(async()=>{
   const r=__r3,seen=new Set(), counts=[];
   for(const yaw of [0,1.57,3.14,4.71,0]){
     r.dbgCam={yaw,dist:5.5,pitch:.32};
     for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
     if(r.chunks().ground.some(g=>g.m.visible && !g.m.geometry.index))throw Error('Missing visible terrain');
     const active=[...r.chars.values()].filter(c=>c.ch.root.visible);
     if(!r.heroReady() || active.some(c=>!c.ch.root.parent || (c.skin && !c.skin.root.parent)))throw Error('detached visible rig');
     for(const c of active)seen.add(c);
     counts.push(active.length);
   }
   r.dbgCam=null;
   return {counts,total:seen.size};
 });
 console.log('Camera turns',turn);
 assert.ok(turn.total>Math.min(...turn.counts));
 await p.tap('#mini');
 await p.waitForSelector('#map.open');
 await p.screenshot({path:'/tmp/map-'+(process.env.LABEL||'test')+'.png'});
 await p.tap('#mapClose');
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
