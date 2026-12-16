const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const p=await b.newPage({viewport:process.env.SPIN?{width:440,height:956}:{width:390,height:844},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
 let loads=0;
 p.on('framenavigated',f=>{if(f===p.mainFrame())loads++});
 const errors=[];p.on('crash',()=>errors.push('Renderer crashed'));p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost|Game frame failed/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
 // Count actual WebGL updates, including partial typed-array uploads.
 await p.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype, upload=proto.bufferSubData;
   proto.bufferSubData=function(target,offset,src,start=0,length=0){
     if(window.driveStats && target===this.ARRAY_BUFFER && src instanceof Float32Array){
       driveStats.transferred+=(length || src.length-start)*4;
       driveStats.capacity+=src.byteLength;
     }
     return upload.apply(this,arguments);
   };
 });
 // Count appearance work on the renderer hot path, without tracking
 // unrelated serialization of saves, HUD state or network messages.
 await p.route('**/world3d.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text())
     .replace('export function look3(l = {}, o = {}) {',`export function look3(l = {}, o = {}) {
       if(window.driveStats)driveStats.looks++;`)
     .replace('JSON.stringify(look)', '(window.driveStats && driveStats.lookKeys++, JSON.stringify(look))');
   await route.fulfill({response,body});
 });
 // Time rig construction separately from binding and playing animations.
 await p.route('**/character.js*',async route=>{
   const res=await route.fetch();
   const code=(await res.text()).replace('export function makeCharacter(',`
     const setWeight=T.AnimationAction.prototype.setEffectiveWeight;
     T.AnimationAction.prototype.setEffectiveWeight=function(weight){
       if(window.driveStats)driveStats.weightWrites++;
       return setWeight.call(this,weight);
     };
     const bounds=T.SkinnedMesh.prototype.computeBoundingSphere;
     T.SkinnedMesh.prototype.computeBoundingSphere=function(){
       if(window.driveStats)driveStats.boundsScans++;
       return bounds.call(this);
     };
     export function makeCharacter(...args){
       const t=performance.now(), ch=buildRig(...args);
       if(window.driveStats){
         driveStats.buildMs+=performance.now()-t;
         driveStats.built++;
       }
       return ch;
     }
     function buildRig(`).replace('export function animate(ch, dt, st = {}) {',`export function animate(ch, dt, st = {}) {
        if(window.driveStats)driveStats.poses++;`);
   await route.fulfill({response:res,body:code});
 });
 // DOWNED=1 exercises camera turns near a lingering knockout without
 // changing the standard benchmark or shipping a test API to players.
 if(process.env.DOWNED==='1')await p.route('**/game.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+'\nwindow.knockout=e=>BRAWL.onDown(e);'});
 });
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('body.scene');
 assert.equal(await p.isVisible('body.cut #cutTap'),false,'City cutscene intercepts dialogue');
 await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.waitForFunction(()=>__game.P.stats.cutCity || document.body.classList.contains('cut'),null,{timeout:12000});
 if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).paused);
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 p.on("console",m=>{if(m.text().startsWith("Slow drive")) console.log(m.text())});
 const report=await p.evaluate(async ([laps,spin])=>{
   const {world,P,enterCar}=__game, {si,sj,EXT,streets}=world.town.city;
   const x=(si+streets[Math.floor(streets.length/2)]+.5)*16;
   const start=(sj-EXT+2)*16, end=(sj+EXT-2)*16;
   const mini=document.querySelector('#mini');
   const width=Object.getOwnPropertyDescriptor(Element.prototype,'clientWidth').get;
   let layoutReads=0;
   Object.defineProperty(mini,'clientWidth',{configurable:true,get(){layoutReads++;return width.call(this)}});
   enterCar({model:'sedan-sports',hp:100000,x,y:start,yaw:0,hue:0});
   const actor=window.knockout && {x:x+32,y:start+32,ty:'punk',i:2,look:{},dead:true};
   if(actor)window.knockout(actor);
   let seen=false,hidden=false,returned=false;
   const samples=[], frames=[], rigs=new WeakSet(); let actions=0;
   window.driveStats={poses:0,weightWrites:0,looks:0,lookKeys:0,boundsScans:0,built:0,buildMs:0,transferred:0,capacity:0};
   // Force a repeatable path through traffic independent of collisions.
   function swipe(type,x,y){
     const target=__r3.canvas;
     const touch={target,identifier:9,clientX:x,clientY:y};
     const event=new Event(type,{bubbles:true,cancelable:true});
     Object.assign(event,{changedTouches:[touch],touches:type==='touchend'?[]:[touch]});
     target.dispatchEvent(event);
   }
   let last=performance.now();
   for(let lap=0;lap<laps;lap++){
     if(lap){
       const click=id=>document.getElementById(id).click();
       click('bPhone');
       await new Promise(requestAnimationFrame);
       if(!document.body.classList.contains('phone-on'))throw Error('Phone did not open');
       document.querySelector('[data-app="gps"]').click();
       await new Promise(requestAnimationFrame);
       click('phBack');click('phHomeBar');
       if(document.body.classList.contains('phone-on'))throw Error('Phone did not close');
       last=performance.now();
     }
     for(const dir of [1,-1]){
       for(let y=dir===1?start:end;y>=start && y<=end;y+=dir*11){
         P.x=x; P.y=y; P.car.a=dir===1?0:Math.PI; P.car.v=330;
         if(spin==='touch'){
           const n=frames.length%8;
           if(!n || __r3.cam.tid!==9)swipe('touchstart',415,330);
           swipe('touchmove',415-(n+1)*29,330+(n+1)*Math.sin(frames.length*.06)*8);
           if(__r3.cam.tid!==9)throw Error('Look input lost');
           if(n===7)swipe('touchend',183,330);
         } else if(spin){const cam=__r3.cam;cam.yaw+=.22;cam.manualAt=performance.now();cam.pitch=.42+.26*Math.sin(frames.length*.09);}
         await new Promise(requestAnimationFrame);
         const now=performance.now();
         if(actor && !returned){
           const attached=!!__r3.chars.get(actor)?.ch.root.parent;
           if(attached && hidden)returned=true;
           if(attached)seen=true;
           if(seen && !attached)hidden=true;
         }
         frames.push(now-last);
         if(now-last>100)console.log('Slow drive frame',frames.length,now-last);
         last=now;
         for(const [e,c] of __r3.chars)if(e!==P && !rigs.has(c.ch)){
           rigs.add(c.ch);
           actions+=Object.keys(c.ch.acts).length;
         }
       }
     }
     if(spin==='touch' && __r3.cam.tid===9)swipe('touchend',183,330);
     const {geo,tex,progs}=__r3.perf();
     samples.push({geo,tex,progs,actors:__r3.chars.size});
   }
   const departure=frames[0],worstFrame=frames.indexOf(Math.max(...frames))+1;
   frames.sort((a,b)=>a-b);

   delete mini.clientWidth;
   return {...driveStats,layoutReads,downed:actor?{seen,hidden,returned}:undefined,samples,actions,departure,worstFrame,frames:frames.length,p95:frames[Math.floor(frames.length*.95)],
     max:frames.at(-1),over100:frames.filter(x=>x>100).length,perf:__r3.perf()};
 },[Number(process.env.LAPS||1),process.env.SPIN]);
 console.log(report);
 if(process.env.DOWNED==='1')assert.deepEqual(report.downed,{seen:true,hidden:true,returned:true});
 assert.ok(report.built>0 && report.actions>0 && report.frames>50);
 assert.ok(report.layoutReads<3,'Minimap is forcing layout during travel');
 assert.ok(report.looks>=report.frames,'Missing appearance samples');
 assert.ok(report.lookKeys>0 && report.lookKeys<report.frames,'Repeated appearance serialization');
 assert.equal(report.boundsScans,0,'Newly visible actors should not skin vertices for draw sorting');
 assert.equal(report.perf.recoveryTier,0);
 assert.ok(report.transferred>0 && report.transferred<report.capacity/2, "Expected partial GPU uploads during travel");
 assert.ok(!report.perf.lean && report.perf.shadows && report.perf.post);
 await p.screenshot({path:'/tmp/'+(process.env.LABEL||'city')+'-drive.png'});
 if(process.env.RESIZE){
   for(const [width,height] of [[844,390],[320,568],[440,956]]){
     await p.setViewportSize({width,height});
     await p.evaluate(async()=>{
       for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
     });
     const sizes=await p.evaluate(()=>{
       const mini=document.querySelector('#mini');
       return [mini.width,mini.height,Math.round(mini.clientWidth*Math.min(2,devicePixelRatio))];
     });
     console.log('Minimap',width,height,sizes);
     assert.ok(sizes[2]>0 && sizes[0]===sizes[2] && sizes[1]===sizes[2]);
   }
 }
 assert.equal(loads,1,'Unexpected navigation during drive');
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).restarts),0);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
