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
 await p.waitForFunction(()=>__game.P.stats.cutCity || document.body.classList.contains('cut'));
 if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>!__game.G3.streetPaused);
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
 // Approximate the mip chain using box filtering at the material cutoff.
 // Tiny sprays should retain about half their area until the last texel.
 const coverage=await p.evaluate(async()=>{
   const {cherryFlowers}=await import('/js/r3d/sakura.js');
   const canvas=cherryFlowers().image;
   let w=canvas.width;
   let alpha=canvas.getContext('2d').getImageData(0,0,w,w).data.filter((_,i)=>i%4===3);
   const levels={};
   while(w>=1){
     levels[w]=alpha.filter(a=>a>=128).length/(w*w);
     if(w===1)break;
     const next=new Uint8Array(w*w/4);
     for(let y=0;y<w;y+=2)for(let x=0;x<w;x+=2){
       const k=y*w+x;
       next[(y*w+2*x)/4]=Math.round((alpha[k]+alpha[k+1]+alpha[k+w]+alpha[k+w+1])/4);
     }
     alpha=next;w/=2;
   }
   return levels;
 });
 console.log('Estimated canopy coverage',coverage);
 assert.equal(coverage[1],1);
 for(const size of [4,8,16,32,64,128])assert.ok(Math.abs(coverage[size]-coverage[256])<.09);
 await p.evaluate(()=>{__r3.cam.yaw=Math.PI;__r3.cam.pitch=.85;__r3.zoom(22)});
 await p.waitForTimeout(650);
 await p.screenshot({path:'/tmp/sakura-wide.png'});
 const checkOak=()=>p.evaluate(()=>{
   const {scene,camera,T}=__r3,{P,G3}=__game;
   const oak=G3.world.objects.find(o=>o.type==='tree' && o.kind==='oak' &&
     o.x===P.x && o.y<P.y && P.y-o.y<100);
   const matrix=new T.Matrix4();
   let result=null;
   scene.traverse(m=>{
     if(m.userData.role!=='bark')return;
     for(let i=0;i<m.count;i++){
       m.getMatrixAt(i,matrix);
       const v=new T.Vector3().setFromMatrixPosition(matrix);
       if(Math.hypot(v.x-oak.x/16,v.z-oak.y/16)<.01){
         result={faded:m.material.transparent,base:v.toArray(),scale:matrix.getMaxScaleOnAxis()};
       }
     }
   });
   return {camera:camera.position.toArray(),hero:__r3.chars.get(P).ch.root.position.toArray(),oak:result};
 });
 const wide=await checkOak();
 console.log('Wide camera',wide);
 assert.ok(wide.oak?.faded);
 // From directly overhead the sightline clears the same tree.
 await p.evaluate(()=>{__r3.cam.pitch=1.25;});
 await p.waitForTimeout(650);
 await p.screenshot({path:'/tmp/sakura-overhead.png'});
 const overhead=await checkOak();
 console.log('Overhead camera',overhead);
 assert.equal(overhead.oak?.faded,false);
 // Measure the actual payload for the shared sparks/weather point stream.
 const stream=await p.evaluate(async()=>{
   let geo;
   __r3.scene.traverse(m=>{if(m.isPoints && m.geometry.attributes.spin)geo=m.geometry});
   const arrays=new Set(Object.values(geo.attributes).map(a=>a.array));
   const gl=__r3.renderer.getContext(),upload=gl.bufferSubData;
   let bytes=0,calls=0;
   gl.bufferSubData=function(target,offset,src,start,length){
     if(arrays.has(src)){
       calls++;
       bytes+=(length||src.length)*src.BYTES_PER_ELEMENT;
     }
     return upload.apply(this,arguments);
   };
   try {
     for(let i=0;i<6 && !calls;i++)await new Promise(requestAnimationFrame);
   }finally{gl.bufferSubData=upload;}
   const active=geo.drawRange.count;
   let petals=0;
   for(let i=0;i<active;i++)if(geo.attributes.sz.getX(i)<0)petals++;
   return {active,petals,bytes,calls};
 });
 console.log('Particle upload',stream);
 assert.ok(stream.active>0 && stream.calls===1 && stream.bytes===stream.active*32);
 // Day one's showers give way to a breeze. Check both sides of the
 // transition and the actual indexed draw and upload sizes.
 const shower=await p.evaluate(async()=>{
   let rain,points;
   __r3.scene.traverse(m=>{
     if(m.name==='Windblown rain')rain=m;
     if(m.isPoints && m.geometry.attributes.spin)points=m;
   });
   const gl=__r3.renderer.getContext(),upload=gl.bufferSubData;
   const pos=rain.geometry.attributes.dropPosition;
   let floats=0;
   gl.bufferSubData=function(target,offset,src,start,length){
     if(src===pos.array)floats=length||src.length;
     return upload.apply(this,arguments);
   };
   const wait=async check=>{
     for(let frame=0;frame<360;frame++){
       await new Promise(requestAnimationFrame);
       const {k,vis}=__r3.rainDbg();
       if(check(k,vis))return {k,alpha:points.material.uniforms.petalOpacity.value,
         indices:rain.geometry.instanceCount*rain.geometry.index.count,capacity:pos.count,floats};
     }
     throw Error('Weather transition timed out');
   };
   const clock=__game.G3.clock;
   try{
     clock.t=.18;
     const onset=await wait((k,v)=>v && k>.08);
     const wet=await wait(k=>k>.36);
     // Reverse the forecast while rain is visible. Measure actual ribbon
     // tilt rather than the clock, which changes direction immediately.
     const tilt=()=>-rain.material.uniforms.tail.value.x;
     const before=tilt(),direction=clock.front.direction;
     clock.front.direction=(direction+4)%8;
     await new Promise(requestAnimationFrame);
     const first=tilt();
     await wait(()=>tilt()*before<0);
     const reversed=tilt();
     clock.t=.34;
     const clearing=await wait(k=>k<.24);
     const dry=await wait((k,v)=>!v);
     return {onset,wet,clearing,dry,before,first,reversed};
   } finally {gl.bufferSubData=upload;}
 });
 console.log('Shower',shower);
 for(const state of [shower.onset,shower.wet,shower.clearing]){
   const live=Math.round(state.capacity*(state.k+.1));
   assert.equal(state.indices,live*6);
   assert.equal(state.floats,live*3);
 }
 assert.ok(shower.onset.alpha>0 && shower.onset.alpha<1);
 assert.equal(shower.wet.alpha,0);
 assert.ok(shower.before*shower.first>0 && shower.before*shower.reversed<0);
 assert.ok(shower.clearing.alpha>0 && shower.clearing.alpha<1);
 assert.ok(shower.dry.alpha>.94);
 // Cross the city boundary in both directions. Check the actual point shader.
 const fringe=await p.evaluate(async()=>{
   const {P,G3}=__game, city=G3.world.town.city;
   let alpha;
   __r3.scene.traverse(m=>{if(m.material?.uniforms?.petalOpacity)alpha=m.material.uniforms.petalOpacity});
   const readings=[];
   for(const k of [.55,.4,.29,.4,.55]){
     P.x=(city.si+city.EXT*(1.5-.5*k))*16;
     P.y=city.sj*16;
     for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
     readings.push(alpha.value);
   }
   return readings;
 });
 console.log('City fringe',fringe);
 for(const [i,want] of [1,.5,0,.5,1].entries())assert.ok(Math.abs(fringe[i]-want)<.08);
 // A single village cherry should shed locally, then stop when felled.
 const grove=await p.evaluate(async()=>{
   const {P,G3}=__game, h=G3.world.town.hamlets[0];
   const tree=G3.world.objects.find(o=>o.kind==='blossom' && !o.gone && !o.down &&
     Math.hypot(o.x/16-h.i,o.y/16-h.j)<7);
   const x=tree.x/16,z=tree.y/16;
   P.x=tree.x;P.y=tree.y-35;
   __r3.cam.yaw=Math.PI;__r3.cam.pitch=.12;__r3.zoom(6);
   let points;
   __r3.scene.traverse(m=>{if(m.isPoints && m.geometry.attributes.spin)points=m});
   const sample=async frames=>{
     for(let i=0;i<frames;i++)await new Promise(requestAnimationFrame);
     const g=points.geometry,{position,sz}=g.attributes;
     let count=0,radius=0,sum=0;
     for(let i=0;i<g.drawRange.count;i++)if(sz.getX(i)<0){
       count++;sum+=position.getY(i);
       radius=Math.max(radius,Math.hypot(position.getX(i)-x,position.getZ(i)-z));
     }
     return {count,radius,sum,alpha:points.material.uniforms.petalOpacity.value};
   };
   const first=await sample(55),next=await sample(8);
   tree.down=true;
   const stump=await sample(6);
   tree.down=false;
   const restored=await sample(8);
   return {first,next,stump,restored};
 });
 console.log('Village cherry',grove);
 await p.screenshot({path:'/tmp/sakura-village.png'});
 assert.equal(grove.first.count,compact?3:8);
 assert.ok(grove.first.alpha>.9 && grove.first.radius<4);
 assert.notEqual(grove.first.sum,grove.next.sum);
 assert.equal(grove.stump.count,0);
 assert.equal(grove.restored.count,grove.first.count);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
