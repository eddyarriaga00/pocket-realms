const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
 const gentle=process.env.COMPACT_ACCESS==='1';
 if(gentle){
   await p.setViewportSize({width:320,height:568});
   await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',
     JSON.stringify({largeText:true,reduceMotion:true})));
 }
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
 const signMotion=await p.evaluate(async()=>{
   const {CTIME}=await import('./js/r3d/city.js');
   const start=CTIME.value;
   for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
   return {gentle:__game.G3.gentle,elapsed:CTIME.value-start};
 });
 console.log('Signs and windows',signMotion);
 assert.equal(!!signMotion.gentle,gentle);
 assert.ok(gentle ? signMotion.elapsed===0 : signMotion.elapsed>0);
 // A simultaneous location toast and reward must fit between the
 // objective and the chat without blocking touch input.
 const notices=await p.evaluate(()=>{
   const banner=document.querySelector('#banner'),toast=document.querySelector('#toast');
   const original=[banner.className,toast.className,toast.textContent];
   banner.classList.add('on');
   toast.textContent='◇ Flower fields';
   toast.classList.add('on');
   const rect=id=>document.querySelector(id).getBoundingClientRect();
   const b=rect('#banner'),t=rect('#toast'),q=rect('#quest'),c=rect('#chat');
   const fits=q.bottom<=b.top && b.bottom<t.top && (!c.height||t.bottom<c.top) &&
     t.bottom<innerHeight && b.right<=innerWidth && t.right<=innerWidth;
   // Include the optional Sight button, which widens the zoom controls.
   const hadSight=document.body.classList.contains('tapSight');
   document.body.classList.add('tapSight');
   const zoom=rect('#zoomPill'),cash=rect('#pcash'),map=rect('.miniwrap');
   const clear=zoom.left>cash.right && zoom.right<map.left &&
     Math.max(b.right,t.right)<Math.min(innerWidth/2,rect('#bStorm').left);
   document.body.classList.toggle('tapSight',hadSight);
   const passive=[banner,toast].every(el=>getComputedStyle(el).pointerEvents==='none');
   [banner.className,toast.className,toast.textContent]=original;
   return {fits,passive,clear};
 });
 assert.deepEqual(notices,{fits:true,passive:true,clear:true});
 const scenes=[];
 const label=process.env.LABEL||'look';
 await p.evaluate(()=>{
   const r=__r3;
   r.postOn();
   r.dbgCam={yaw:.25,dist:4.8,pitch:-.14,y:1.7};
   window.light=()=>r.scene.children.find(c=>c.isDirectionalLight);
 });
 for (const [name,t,rain] of [['sunrise',.065,0],['noon',.29,0],['storm',.23,1],['night',.81,0],['nightRain',.81,1]]) {
   const sample=await p.evaluate(async({name,t,rain})=>{
     const r=__r3,c=__game.clock;
     r.dbgCam.pitch=name==='storm'?.28:-.14;
     const {Frustum,Matrix4,Sphere}=await import('three');
     const view=new Frustum(),projection=new Matrix4(),bounds=new Sphere();
     const lamps=r.scene.children.filter(o=>o.isPointLight);
     let active=0,outside=0;
     const stats=[];
     for(let i=0;i<18;i++){
       Object.assign(c,{t,rain:!!rain,intensity:rain,storm:!!rain,blizzard:false,fog:false});
       await new Promise(requestAnimationFrame);
       view.setFromProjectionMatrix(projection.multiplyMatrices(r.camera.projectionMatrix,r.camera.matrixWorldInverse));
       for(const lamp of lamps){
         if(!lamp.intensity || !lamp.distance)continue;
         active++;
         bounds.center.copy(lamp.position);
         bounds.radius=lamp.distance;
         if(!view.intersectsSphere(bounds))outside++;
       }
       if(i>=6)stats.push([r.R.info.render.calls,r.R.info.render.triangles,performance.now()]);
     }
     const sh=light().shadow,sky=r.scene.children.find(o=>o.material?.uniforms?.uCov);
     const batches=['utility-wires','signal-housings'].map(key=>{
       const geo=r.scene.getObjectByName(key).geometry;
       return [geo.drawRange.count/3,geo.index.count/3];
     });
     const u=sky.material.uniforms;
     const luma=({value:c})=>.2126*c.r+.7152*c.g+.0722*c.b;
     const palette={zenith:luma(u.uTop),horizon:luma(u.uHor),cloud:luma(u.uCl),stars:u.uStars.value};
     return {name,active,outside,palette,batches,contacts:r.scene.getObjectByName('pavement-contact').count,moon:sky.material.uniforms.uMoon.value,span:sh.camera.right-sh.camera.left,projection:2/sh.camera.projectionMatrix.elements[0],coverage:sky.material.uniforms.uCov.value,ms:Math.round((stats.at(-1)[2]-stats[0][2])/11),...r.perf()};
   },{name,t,rain});
   scenes.push(sample);
   assert.equal(sample.outside,0);
   assert.ok(sample.post && sample.shadows && sample.tier===0);
   assert.equal(sample.span,sample.projection);
   console.log(JSON.stringify(sample));
   await p.screenshot({path:'/tmp/'+label+name+'.png'});
 }
 assert.ok(scenes.some(s=>s.batches.every(([n,max])=>n>0 && n<max)));
 assert.ok(scenes[2].coverage>.9 && scenes[0].coverage<.6);
 assert.ok(scenes[3].active>0);
 assert.equal(scenes[3].moon,1);
 assert.equal(scenes[1].moon,0);
 const [,noon,storm,night,nightRain]=scenes.map(s=>s.palette);
 assert.ok(night.zenith<noon.zenith*.25 && night.horizon<noon.horizon*.25);
 assert.ok(night.cloud>night.zenith && night.cloud<noon.cloud*.2);
 assert.ok(nightRain.horizon<storm.horizon*.45 && nightRain.cloud<storm.cloud*.5);
 assert.ok(night.stars>.9 && nightRain.stars<.05 && storm.stars===0);
 assert.ok(scenes.some(s=>s.contacts>0));
 // Sweep across the square. A lamp outside the view can still cast a
 // visible reflection, so test samples along each ribbon, not only its base.
 const reflections=await p.evaluate(async()=>{
   const r=__r3,cam=r.camera,point=cam.position.clone(),samples=[];
   const mesh=r.scene.getObjectByName('street-reflections');
   for(const yaw of [0,1.57,3.14,4.71]){
     Object.assign(r.dbgCam,{pitch:.23,yaw,dist:6});
     for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
     let eligible=0,seen=0,missing=0;
     const matrices=mesh.instanceMatrix.array;
     for(const m of r.scene.children){
       const o=m.userData.o;
       if(!m.visible || o?.type!=='lamppost' || !o.city)continue;
       const {x,y,z}=m.position,dx=cam.position.x-x,dz=cam.position.z-z;
       const d=Math.hypot(dx,dz);
       if(d<1.5 || d>42)continue;
       eligible++;
       for(let i=0;i<=15;i++){
         const u=Math.min(7.5,d)*i/(15*d);
         point.set(x+dx*u,y+.1,z+dz*u).project(cam);
         if(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))>1)continue;
         seen++;
         let found=false;
         for(let j=0;j<mesh.count;j++)if(Math.abs(matrices[j*16+12]-x)<.001 &&
           Math.abs(matrices[j*16+14]-z)<.001)found=true;
         if(!found)missing++;
         break;
       }
     }
     samples.push({eligible,seen,missing,drawn:mesh.count});
   }
   return samples;
 });
 console.log('Reflections',reflections);
 assert.ok(reflections.every(s=>!s.missing));
 assert.ok(reflections.some(s=>s.seen && s.drawn<s.eligible));
 await p.screenshot({path:'/tmp/'+label+'street.png'});
 // Under a stationary moon, a fixed point should move by whole texels
 // in the shadow map even as the player crosses world tile boundaries.
 const travel=await p.evaluate(async()=>{
   const player=__game.P,{x,y}=player,sh=light().shadow;
   const point=__r3.camera.position.clone();
   let lastX,lastY,drift=0,range=0;
   try{
     for(let i=0;i<18;i++){
       player.x=x+i*3;
       player.y=y+i*1.5;
       await new Promise(requestAnimationFrame);
       point.set(x/16,0,y/16).applyMatrix4(sh.matrix);
       const u=point.x*sh.map.width,v=point.y*sh.map.height;
       if(i){
         const dx=u-lastX,dy=v-lastY;
         drift=Math.max(drift,Math.abs(dx-Math.round(dx)),Math.abs(dy-Math.round(dy)));
         range+=Math.abs(dx)+Math.abs(dy);
       }
       lastX=u;lastY=v;
     }
     return {drift,range};
   }finally{player.x=x;player.y=y;}
 });
 console.log('Shadow travel',travel);
 assert.ok(travel.range>10 && travel.drift<.001);
 // Sample both sides of each handoff with the same weather and camera.
 const edges=await p.evaluate(async()=>{
   const c=__game.clock, original=Object.getOwnPropertyDescriptor(c,'t');
   const sky=__r3.scene.children.find(o=>o.material?.uniforms?.uCov).material.uniforms;
   const results=[];
   let time=c.t;
   Object.defineProperty(c,'t',{configurable:true,get:()=>time,set:()=>{}});
   try{
     for(const boundary of [.04,.64]){
       const pair=[];
       for(const delta of [-.0001,.0001]){
         time=boundary+delta;
         for(let i=0;i<3;i++){
           c.intensity=0;
           await new Promise(requestAnimationFrame);
         }
         const sun=light();
         pair.push({direction:sky.uSunDir.value.toArray(),disk:sky.uSun.value.toArray(),
           key:sun.color.toArray().map(x=>x*sun.intensity)});
       }
       const diff=k=>Math.max(...pair[0][k].map((x,i)=>Math.abs(x-pair[1][k][i])));
       results.push({boundary,direction:diff('direction'),key:diff('key'),disk:diff('disk')});
     }
   }finally{Object.defineProperty(c,'t',original)}
   return results;
 });
 console.log('Twilight',edges);
 for(const e of edges)assert.ok(e.direction<.04 && e.key<.03 && e.disk<.02);
 assert.deepEqual(errors,[]);
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 }finally{await b.close()}
})()
