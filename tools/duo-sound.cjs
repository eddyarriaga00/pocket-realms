// Real mobile WebKit and native Web Audio. Count short voices, excluding
// music and the long water and wind loops, from a disposable journey.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8259', shots=process.env.SHOTS;
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const width of [435,640]){
   const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const errors=[];
   page.setDefaultTimeout(30000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text())});
   await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await page.addInitScript(()=>{
     localStorage.setItem('pocketrealms.volume',JSON.stringify({music:0,sfx:1}));
     window.voices=0;
     for(const node of [OscillatorNode,AudioBufferSourceNode]){
       const start=node.prototype.start;
       node.prototype.start=function(...args){
         if(!this.buffer||this.buffer.duration>.001&&this.buffer.duration<2)voices++;
         return start.apply(this,args)
       }
     }
   });
   await page.goto(base+'/play.html?gate');
   const tap=async(selector)=>{
     await page.waitForTimeout(140);await page.evaluate(()=>voices=0);
     await page.tap(selector);await page.waitForTimeout(100);
     return page.evaluate(()=>voices);
   };
   assert(await tap('#start.ready #titleGate'));
   assert(await tap('#bSaves'));
   assert(await tap('#saves [data-back]'));
   await tap('#bSnd');
   assert.equal(await tap('#bHelp'),0);
   assert.equal(await tap('#helpPop [data-back]'),0);
   await tap('#bSnd');
   assert(await tap('[data-options=news]'));
   assert(await tap('#options header button'));
   assert(await tap('#tapGo'));
   assert(await tap('#pickOutfits'));
   assert(await tap('#pickFaces'));
   if(shots)await page.screenshot({path:shots+'/'+width+'-hero.png'});
   assert(await tap('#enter'));
   await page.waitForSelector('#chronicle.in');
   await page.waitForFunction(()=>__game.G3.meadowFrames===0&&__r3.heroReady());
   await require('./read-intro.cjs')(page);
   await page.waitForFunction(()=>__game.P.stats.lostForest.child.beat===1);
   await page.waitForTimeout(700);
   assert(await tap('#bPhone'));
   if(shots)await page.screenshot({path:shots+'/'+width+'-pause.png'});
   assert(await tap('#ecPause [data-p="pack"]'));
   assert(await tap('#bagClose'));
   if(!await page.isVisible('#ecPause'))await tap('#bPhone');
   assert(await tap('#ecPause [data-p="journal"]'));
   assert(await tap('#jClose'));
   if(!await page.isVisible('#ecPause'))await tap('#bPhone');
   assert(await tap('#ecPause [data-p="map"]'));
   assert(await tap('#survey header button'));
   if(await page.isVisible('#ecPause'))await tap('#ecPause [data-p="resume"]');
   assert.deepEqual(errors,[]);
   console.log(width,"title, mute, notes, hero, skip, pause, pack, journal, map passed");
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
