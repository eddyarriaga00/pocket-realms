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
 await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 const results=await p.evaluate(async()=>{
   const {P,WP,warpTo}=__game;
   const {N,T}=await import('/js/world.js');
   const proto=CanvasRenderingContext2D.prototype, put=proto.putImageData;
   let pixels=0;
   proto.putImageData=function(im,...args){
     if(this.canvas.width===N*4 && this.canvas.height===N*4)pixels+=im.width*im.height;
     return put.call(this,im,...args);
   };
   const results=[];
   try {
     const stops=WP.all().filter(q=>/^f[0-7]$/.test(q.id)).slice(0,3);
     const plaza=WP.byId('plaza');
     const bodyPrograms=()=>__r3.renderer.info.programs.filter(p=>p.cacheKey.endsWith('pocketbody3'));
     const seen=new Set(bodyPrograms());
     for(const q of [...stops,plaza,stops[0],plaza,stops[0]]){
       if(!WP.attuned(q.id))P.stats.wps.push(q.id);
       const warps=P.stats.warps||0, start=performance.now();
       const before=__r3.renderer.info.memory.textures;
       let last=start, peak=0, prepared=0;
       pixels=0;
       warpTo(q.id);
       for(;;){
         await new Promise(requestAnimationFrame);
         const now=performance.now();
         if(now-start>2500) throw Error('Warp timed out');
         if(P.stats.warps>warps){
           const body=bodyPrograms();
           for(const program of body){
             if(!seen.has(program) && [...seen].some(prev=>prev.cacheKey===program.cacheKey))
               throw Error('Body shader was relinked after travel');
             seen.add(program);
           }
           results.push({id:q.id,prepared,peak,arrivalPixels:pixels,arrivalMs:Math.round(now-last),
             texturesAdded:__r3.renderer.info.memory.textures-before,
             distance:Math.hypot(P.x/T-q.x,P.y/T-q.y-1.6)});
           break;
         }
         peak=Math.max(peak,pixels);
         prepared+=pixels;
         pixels=0;last=now;
       }
       await new Promise(r=>setTimeout(r,800));
     }
   }finally{proto.putImageData=put}
   return results;
 });
 console.table(results);
 await p.screenshot({path:'/tmp/'+(process.env.LABEL||'travel')+'-warp.png'});
 assert.deepEqual(errors,[]);
 assert.equal(results.length,7);
 assert.ok(results.every(q=>q.distance<1 && q.peak<=128*128));
 assert.ok(results.slice(0,3).every(q=>q.prepared>0));
 assert.equal(results.at(-1).prepared+results.at(-1).arrivalPixels,0);
 assert.equal((await p.evaluate(()=>__r3.perf())).recoveryTier,0);
 }finally{await b.close()}
})();
