const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
 let loads=0;
 p.on('framenavigated',f=>{if(f===p.mainFrame())loads++});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
 // Delayed nextBanner callbacks resolve the latest DOM node by ID.
 // Hold the real queue while measuring the synthetic messages.
 await p.route('**/game.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('function nextBanner() {','function nextBanner() { if(window.layoutFixture)return;');
   await route.fulfill({response,body});
 });
 await p.goto('http://127.0.0.1:8175/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('body.scene');
 assert.equal(await p.isVisible('body.cut #cutTap'),false,'City cutscene intercepts dialogue');
 await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.waitForSelector('body.cut #cutSkip');await p.tap('#cutSkip');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 await p.evaluate(()=>{
   const {P,enterCar}=__game;
   enterCar({model:'sedan-sports',hp:1000,x:P.x,y:P.y,yaw:0,hue:0});
 });
 await p.waitForSelector('body.driving #speedo.on');
 // Hold the simulation while testing simultaneous messages and a long combo.
 await p.evaluate(()=>{window.layoutFixture=true;window.requestAnimationFrame=()=>0});
 await p.waitForTimeout(100);
 // Include short Safari viewports and synthetic safe areas. WebKit
 // emulation supplies zero insets even on a tall mobile viewport.
 const cases=[
   [440,956,false,true,true,false,59,34],[375,667,false,true,true,false,20],
   [360,640,false,true,true,false,20],[390,744,false,true,true,false,59,34],
   [375,720,true,true,true,false,59,34],[320,568,true,true,false,false,20],
   [393,750,false,true,true,false,59,34],[390,844,true,true,true,false,59,34],
   [390,844,false,false],[320,568,false,false],[375,667,true,false],[430,932,true,true],[320,568,true,true],[320,568,false,true,true],[390,844,false,false,true],[320,568,false,true,true,true]];
 for(const [width,height,lefty,large,patrol,quiet,top=0,bottom=0] of cases){
   await p.setViewportSize({width,height});
   await p.evaluate(({lefty,large,patrol,quiet,top,bottom})=>{
     document.documentElement.style.setProperty('--st',top+'px');
     document.documentElement.style.setProperty('--sb',bottom+'px');
     const notice=document.getElementById('patrolNotice');
     notice.hidden=!patrol;
     notice.textContent='Pull over · 16s · Warning';
     document.body.classList.toggle('lefty',lefty);
     document.body.classList.toggle('largeText',large);
     // The live entry messages still have dismiss timers after RAF stops.
     // Give this layout fixture independent nodes for the full measurement.
     for(const id of ['banner','toast']){
       const original=document.getElementById(id);
       original.replaceWith(original.cloneNode(true));
     }
     for(const id of ['styleHud','banner','toast'])document.getElementById(id).classList.add('on');
     const set=(sel,t)=>document.querySelector(sel).textContent=t;
     set('#styleHud b','HARD CORNER ×5');set('#styleHud span','12,350');
     set('#banner small',top && lefty?'THE LONG DIVE · CHAPTER 1':'FLOOR 1');
     set('#banner b',top && lefty?'FORTY DAYS LATE':'A GIFT AT THE SHRINE');
     set('#banner span',top && lefty?'Defeat 3 static slimes':'Visit the shrine before sundown');
     set('#toast',top?'Steer with the stick. Brake and hold to reverse.':'New best style run');
     if(quiet){
       for(const id of ['banner','toast'])document.getElementById(id).classList.remove('on');
       document.getElementById('radioCard').classList.add('on');
     }
   },{lefty,large,patrol,quiet,top,bottom});
   await p.waitForTimeout(350);
   const boxes=await p.evaluate(()=>Object.fromEntries(['styleHud','speedo','bRadio','bPhone','mini','drivePads','banner','toast','quest','patrolNotice','bUse','bAtk'].map(id=>{
     const {x,y,right,bottom}=document.getElementById(id).getBoundingClientRect();
     return [id,[x,y,right,bottom].map(Math.round)];
   })));
   for(const id of ['styleHud','banner','toast','patrolNotice']){
     const [x,y,r,b]=boxes[id];
     if(quiet && (id==='toast'||id==='banner'))continue;
     if(id==='patrolNotice'&&!patrol)continue;
     assert.ok(r>x && b>y && x>=0 && r<=width && b<=height,id);
     for(const [other,[l,t,right,bottom]] of Object.entries(boxes)){
       if(id===other||l===right||t===bottom)continue;
       assert.ok(x>=right||r<=l||y>=bottom||b<=t,JSON.stringify({width,id,other,boxes}));
     }
   }
   if(quiet)assert.equal(await p.isVisible('#radioCard'),false);
   console.log('Clear',width,height,{lefty,large,patrol,quiet});
   await p.screenshot({path:'/tmp/layout'+width+lefty+(patrol?'patrol':'')+(top?'inset'+height:'')+'.png'});
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
