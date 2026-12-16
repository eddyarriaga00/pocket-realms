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
 await p.goto('http://127.0.0.1:8175/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('#talk.open');
 if(await p.isVisible('#cineSkip'))await p.tap('#cineSkip');
 await p.tap('[data-talk=accept]');
 await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 const tree=await p.evaluate(()=>{
   const {P,G3,blocked}=__game, {cam}=__r3;
   const fountain=G3.world.objects.find(o=>o.fountain);
   const score=o=>Math.hypot(o.x-fountain.x,o.y-fountain.y)/16;
   const tree=G3.world.objects.filter(o=>o.kind==='blossom' && !o.down &&
     !blocked(o.x,o.y-35,6)).sort((a,b)=>score(a)-score(b))[0];
   P.x=tree.x; P.y=tree.y-35;
   cam.yaw=Math.PI; cam.pitch=-.35; __r3.zoom(3);
   return {x:tree.x,y:tree.y,street:tree.street,range:score(tree)};
 });
 console.log(tree);
 await p.waitForFunction(()=>{
   let seen=false;
   __r3.scene.traverse(m=>{if(m.userData.role==='cherry' && m.count)seen=true});
   return seen;
 },null,{timeout:12000});
 await p.waitForTimeout(1100);
 await p.screenshot({path:'/tmp/sakura-play.png'});
 await p.addStyleTag({content:'body > :not(#gl){visibility:hidden!important}'});
 await p.screenshot({path:'/tmp/sakura-tree.png'});
 await p.evaluate(()=>{__r3.zoom(8);__r3.cam.pitch=.1});
 await p.waitForTimeout(700);
 await p.screenshot({path:'/tmp/sakura-street.png'});
 const stats=await p.evaluate(async()=>{
   const textures=new Set();let count=0,shadows=0,synced=0,clock;
   const shader=mat=>{
     const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:''};
     mat.onBeforeCompile(s,__r3.renderer);
     return s;
   };
   __r3.scene.traverse(m=>{if(m.userData.role==='cherry'){
     textures.add(m.material.map);count+=m.count;
     if(m.castShadow && m.customDepthMaterial){
       shadows++;
       const color=shader(m.material),depth=shader(m.customDepthMaterial);
       clock=color.uniforms.uT;
       if(color.uniforms.uT && color.uniforms.uT===depth.uniforms.uT &&
          color.vertexShader===depth.vertexShader && m.material.map===m.customDepthMaterial.map)synced++;
     }
   }});
   const before=clock.value;
   for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
   return {advance:clock.value-before,textures:textures.size,count,shadows,synced,failures:JSON.parse(render_game_to_text()).failures};
 });
 console.log(stats);
 assert.ok(stats.count && stats.textures===1 && !stats.failures);
 assert.ok(stats.advance>0 && (!compact || stats.advance<=.076));
 assert.ok(stats.shadows>0 && stats.synced===stats.shadows);
 // Orbit behind the same tree so it sits between the camera and hero.
 await p.evaluate(()=>{__r3.cam.yaw=0;__r3.cam.pitch=.82;__r3.zoom(12)});
 await p.waitForTimeout(750);
 const ghost=await p.evaluate(()=>{
   let result;
   __r3.scene.traverse(m=>{
     if(m.userData.role==='cherry' && m.count && m.material.transparent){
       const {opacity,alphaTest,depthWrite,forceSinglePass}=m.material;
       result={opacity,alphaTest,depthWrite,forceSinglePass};
     }
   });
   return {camera:__r3.camera.position.toArray(),...result};
 });
 console.log('Obstructing foliage',ghost);
 await p.screenshot({path:'/tmp/sakura-through.png'});
 assert.ok(ghost && ghost.opacity>ghost.alphaTest && !ghost.depthWrite && ghost.forceSinglePass);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
