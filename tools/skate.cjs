const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try {
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:440,height:956},deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(60000);
 await p.route('**/audio.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+`
     let meter;
     window.probe=()=>{
       if(!meter){meter=ctx.createAnalyser();musBus.connect(meter);}
       const samples=new Float32Array(meter.fftSize);
       meter.getFloatTimeDomainData(samples);
       return {mood,step,level:Math.max(...samples),radio:RAD?.out.gain.value};
     };`});
 });
 await p.route('**/game.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={toggleBag,setTab,clock,setVolume,radio,RADIO,exitCar};'});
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
 p.setDefaultTimeout(7000);
 const hear=async mood=>{
   await p.waitForFunction(m=>probe().mood===m && probe().level>.001 && probe().step>=2,mood);
   console.log(await p.evaluate(()=>probe()));
 };
 await hear('coast');
 await p.tap('#bBoard');
 await p.waitForSelector('body[data-skate=manual]');
 await hear('wheels');
 await p.evaluate(async()=>{
   const cam=__r3.cam;cam.dist=cam.distT=3.4;cam.pitch=.32;cam.yaw=1.2;
   for(let i=0;i<15;i++)await new Promise(requestAnimationFrame);
 });
 assert.equal(await p.evaluate(()=>__game.P.jT>0),false,'Unexpected automatic jump while coasting');
 await p.screenshot({path:'/tmp/skate-on.png',scale:'css'});
 const tap=async selector=>{
   const b=await p.locator(selector).boundingBox();
   return [b.x+b.width/2,b.y+b.height/2];
 };
 const jump=await tap('#bJump'),flip=await tap('#bDash');
 await p.touchscreen.tap(...jump);
 await p.touchscreen.tap(...flip);
 await p.waitForFunction(()=>__game.SKATE.combo()?.last==='Kickflip');
 await p.screenshot({path:'/tmp/skate-flip.png',scale:'css'});
 await p.tap('#bBoard');
 await p.waitForSelector('body:not([data-skate])');
 assert.equal(await p.getAttribute('#bDash','aria-label'),'Dash (Shift)');
 await p.evaluate(()=>fixture.clock.t=.75);
 await hear('lantern');
 await p.evaluate(()=>{fixture.toggleBag(true);fixture.setTab('system')});
 await p.tap('[data-cset=soundtrack][data-v="0"]');
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.settings')).soundtrack),0);
 await p.screenshot({path:'/tmp/skate-sound.png',scale:'css'});
 await p.evaluate(()=>fixture.toggleBag(false));
 await hear('night');
 await p.evaluate(()=>{
   const {P,enterCar}=__game;
   enterCar({model:'sedan-sports',x:P.x,y:P.y,yaw:0,hue:0});
   fixture.radio(Object.keys(fixture.RADIO)[0]);
 });
 await p.waitForFunction(()=>probe().radio>.2);
 await p.evaluate(()=>fixture.setVolume('music',0));
 await p.waitForFunction(()=>probe().radio<.001 && probe().level<.001);
 await p.evaluate(()=>{fixture.exitCar();fixture.setVolume('music',1)});
 await hear('night');
 assert.deepEqual(errors,[]);
 console.log('skating and music passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
