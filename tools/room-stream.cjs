const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try {
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:Number(process.env.WIDTH||440),height:Number(process.env.HEIGHT||956)},deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(60000);
 await p.route('**/game.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+`
     window.fixture={ROOM,roomBuildings};
     function meter(name,fn){
       return function(...args){
         if(!window.timing)return fn(...args);
         const t=performance.now();
         const out=fn(...args);
         window.timing[name]=(window.timing[name]||0)+performance.now()-t;
         return out;
       };
     }
     update=meter('simulation',update);
     drawMini=meter('mini',drawMini);
     hud=meter('hud',hud);
     const route=mapRoute;
     mapRoute=meter('route',function(dt){
       const saved=MAP.returnPath;
       route(dt);
       if(saved && MAP.route===saved.route)window.reused=(window.reused||0)+1;
     });
     draw=meter('scene',draw);
     runFrame=meter('totalCPU',runFrame);
   `});
 });
 // Count only atlas writes, not unrelated canvases used for actor textures.
 await p.route('**/map.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('x.putImageData(im,x0,y0);',`
     if(window.timing){
       window.timing.atlasWrites=(window.timing.atlasWrites||0)+1;
       window.timing.atlasPixels=(window.timing.atlasPixels||0)+width*height;
     }
     x.putImageData(im,x0,y0);`);
   await route.fulfill({response,body});
 });
 // Test-only CPU markers. Keep renderer telemetry out of shipping builds.
 await p.route('**/world3d.js*',async route=>{
   const response=await route.fetch();
   let body=await response.text();
   const build='v => buildRoom(v.L,tm,glowTex,v.title)';
   assert.ok(body.includes(build),build);
   body=body.replace(build,`v => {
     const t0=performance.now(),fx=buildRoom(v.L,tm,glowTex,v.title);
     if(window.timing)window.timing.build=performance.now()-t0;
     const dispose=fx.dispose;
     fx.dispose=()=>{const t=performance.now();dispose();if(window.timing)window.timing.cleanup=performance.now()-t};
     return fx;
   }`);
   for(const [statement,name] of [
     ['syncStructs(px,pz);','structures'],
     ['warmStructs();','preload'],
     ['fillNature();','nature'],
     ['fillGrass();','grass'],
     ['people(dt,t,storyCamera);','actors'],
     ['if (post && post.on) post.render(scene, camera); else { R.setRenderTarget(null); R.render(scene, camera); }','render']
   ]){
     assert.ok(body.includes(statement),statement);
     body=body.replace(statement,`{const t0=performance.now();${statement}if(window.timing)window.timing.${name}=performance.now()-t0;}`);
   }
   body=body.replace('function warmStructs(){',`function warmStructs(){
     window.ringFrames=(window.ringFrames||0)+1;
     if(preload.some(o=>o.piece || chunks.at(o.x/TS,o.y/TS).d<scene.fog.far+8))window.lateProp=true;
   `);
   await route.fulfill({response,body});
 });
 // The old city reveal waits for traffic that is absent from the campaign.
 // Keep that fixture available explicitly. Exercise every layout from a
 // real door on the second floor in the current game.
 const city=!!process.env.CITY_INTRO;
 if(city){
   await require('./legacy-slot.cjs')(p);
   await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
   await p.waitForSelector('#start.ready');
   await p.tap('#tapGo');await p.tap('#opening [data-skip]');
   await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
   await p.waitForSelector('body.scene');
   assert.equal(await p.isVisible('body.cut #cutTap'),false,'City cutscene intercepts dialogue');
   await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
   await p.waitForFunction(()=>__game.P.stats.cutCity || document.body.classList.contains('cut'),null,{timeout:12000});
   if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
   await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).paused);
   await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 }else{
   await p.addInitScript(()=>localStorage.setItem('pocketrealms.save.v2',JSON.stringify({
    v:3,wv:3,name:'Aster',x:440.5*16,y:203*16,hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,coin:50},lvl:4,floor:2,maxFloor:2,t:.31,day:1,stats:{}})));
   await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nogate');
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector('body.playing #boot.out',{state:'attached'});
   await p.waitForFunction(()=>__r3.heroReady());
 }
 const doors=await p.evaluate(city=>{
   const list=city?__game.world.buildings:__game.world.objects.filter(o=>o.rect);
   return {count:list.length,blocked:list.flatMap(o=>{
     const d=fixture.ROOM.doorOf(o);
     return __game.blocked(d.x,d.y,4)?[[o.kind||o.model,d.x,d.y]]:[];
   })};
 },city);
 assert.ok(doors.count>=(city?1:50));
 assert.deepEqual(doors.blocked,[],'An exterior room exit is obstructed');
 let nav=0;p.on("framenavigated",f=>{if(f===p.mainFrame())nav++;});
 await p.exposeFunction('clubShot',()=>p.screenshot({path:'/tmp/evclub.png',scale:'css'}).then(()=>true));
 const report=await p.evaluate(async()=>{
   const {LAYOUTS}=await import('./js/rooms.js');
   const {ROOM,roomBuildings}=fixture, o={type:'house',door:ROOM.doorOf(roomBuildings(false)[0])};
   const samples=[],rows=[],baseline=JSON.parse(render_game_to_text()).restarts;
   let prev;
   async function measure(kind,pass,phase,run){
     window.timing={kind,pass,phase};
     if(run){const start=performance.now();run();window.timing.action=performance.now()-start;}
     await new Promise(requestAnimationFrame);
     const now=performance.now();
     rows.push({...window.timing,ms:now-prev});
     prev=now;
   }
   await new Promise(requestAnimationFrame);
   prev=performance.now();
   // Measure a cold exit separately from a return to a visited street.
   await measure('cottage',-1,'entry',()=>ROOM.enter({o,kind:'cottage'}));
   for(let n=1;n<6;n++)await measure('cottage',-1,'inside');
   await measure('cottage',-1,'coldExit',()=>ROOM.leave());
   for(let n=0;n<30;n++)await measure('cottage',-1,'street');
   for(let pass=0;pass<3;pass++){
     for(const kind of Object.keys(LAYOUTS)){
       await measure(kind,pass,'entry',()=>ROOM.enter({o,kind}));
       for(let n=1;n<6;n++)await measure(kind,pass,'inside');
       if(ROOM.view()?.key!==kind)throw Error(kind);
       if(kind==='club' && pass===2){
         await window.clubShot();
         prev=performance.now();
       }
       await measure(kind,pass,'exit',()=>ROOM.leave());
     }
     const {geo,tex,progs}=__r3.perf();
     samples.push({geo,tex,progs});
   }
   const {failures,restarts}=JSON.parse(render_game_to_text());
   const stats={};
   for(const phase of ['coldExit','street','entry','inside','exit']){
     const sorted=rows.filter(r=>r.phase===phase).sort((a,b)=>a.ms-b.ms);
     stats[phase]={p95:sorted[Math.floor(sorted.length*.95)].ms,worst:sorted.at(-1)};
   }
   // The warm cottage reuses the same room as the cold pass.
   const indoor=rows.filter(r=>r.phase==='inside'||r.phase==='entry');
   const staging={
     writes:indoor.reduce((n,r)=>n+(r.atlasWrites||0),0),
     peak:Math.max(...indoor.map(r=>r.atlasPixels||0)),
     coldPixels:stats.coldExit.worst.atlasPixels||0
   };
   return {samples,failures,restarts,stats,baseline,staging,reused:window.reused||0,ringFrames:window.ringFrames,lateProp:!!window.lateProp,expected:3*Object.keys(LAYOUTS).length,builds:rows.filter(r=>r.build!==undefined).length};
 });
 console.log(JSON.stringify({report,errors,nav},null,2));assert.equal(nav,0);assert.equal(report.builds,report.expected);
 assert.ok(report.staging.peak<=128*128,'More than one minimap block staged per frame');
 assert.ok(report.staging.writes+report.staging.coldPixels>0,'Atlas instrumentation missing');
 assert.ok(report.ringFrames>0);assert.equal(report.lateProp,false);
 assert.deepEqual(errors,[]);assert.equal(report.failures,0);assert.equal(report.restarts,0);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
