const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try {
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:process.env.COMPACT?{width:320,height:568}:{width:440,height:956},deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(/shader error|context lost|Game frame failed/i.test(m.text()))errors.push(m.text());});
 p.setDefaultTimeout(60000);
 await p.route('**/game.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={SET,P,PK,MONO,wetAt,blocked,phoneLaunch,garageGo,exitCar,useAction,use,drivePad,drive,boatDrive,fish:()=>fishing};'});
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
 p.setDefaultTimeout(8000);
 p.on('pageerror',e=>console.log(e.stack));
 if(process.env.COMPACT)await p.evaluate(()=>{fixture.SET.lefty=true;document.body.classList.add('lefty');});
 const shot=async name=>{await p.waitForTimeout(700);await p.screenshot({path:'/tmp/'+name+'.png',scale:'css'});};
 const ride=async id=>{
   await p.tap('#bPhone');
   await p.evaluate(()=>fixture.phoneLaunch('ride'));
   await p.tap('[data-g='+id+']');
 };
 await ride('cart');
 await shot('cart');
 assert.equal(await p.evaluate(()=>fixture.P.car?.cart),true);
 await p.evaluate(()=>{
   const {P,drivePad,drive,exitCar}=fixture;
   drivePad.gas=true;drive(.05);drivePad.gas=false;
   if(!P.car.v)throw Error('no cart power');
   exitCar();
 });
 await ride('plane');
 await shot('plane');
 assert.equal(await p.evaluate(()=>fixture.P.pk?.plane),true);
 if(process.env.FLIGHT){
   const result=await p.evaluate(async()=>{
     const {P,PK}=fixture;
     for(let n=0;n<6;n++)PK.flap();
     const x=P.x,y=P.y, intervals=[];
     let prev=0, distance=0;
     for(let i=0;i<240;i++){
       if(fixture.useAction().k!=='Land')throw Error('lost landing controls over city');
       const key=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][Math.floor(i/60)];
       if(i%60===0)window.dispatchEvent(new KeyboardEvent('keydown',{code:key,bubbles:true}));
       const t=await new Promise(requestAnimationFrame);
       if(prev)intervals.push(t-prev);
       prev=t;
       distance=Math.max(distance,Math.hypot(P.x-x,P.y-y)/16);
       if(i%60===59)window.dispatchEvent(new KeyboardEvent('keyup',{code:key,bubbles:true}));
     }
     intervals.sort((a,b)=>a-b);
     return {distance,frames:intervals.length,p95:intervals[Math.floor(intervals.length*.95)],max:intervals.at(-1),over100:intervals.filter(t=>t>100).length};
   });
   console.log('Flight',result);
   await shot('banked');
   assert(result.distance>10);
   assert.deepEqual(errors,[]);
   return;
 }
 await p.evaluate(()=>{
   const {PK,P}=fixture;
   PK.walk(1,0,.08,64);PK.walk(0,-1,.08,64);
   if(!P.pk.bank)throw Error('plane did not bank');
   PK.fly(false);
 });
 await p.waitForFunction(()=>!fixture.P.pk);
 await p.evaluate(()=>fixture.PK.fly(true,true));
 await shot('heli');
 await p.evaluate(()=>{
   const {PK,P}=fixture;
   PK.walk(.25,0,.1,64);
   PK.walk(0,.25,.1,64);
   if(P.pk.cruise>.25 || !P.pk.bank)throw Error('helicopter precision control');
   PK.fly(false);
 });
 await p.waitForFunction(()=>!fixture.P.pk);
 await p.evaluate(()=>{
   const {P,wetAt}=fixture;
   for(let r=0;r<4000;r+=16)for(let i=0;i<100;i++){
     const x=P.x+Math.cos(i*.063)*r,y=P.y+Math.sin(i*.063)*r;
     if(x>100&&y>100&&[-50,-25,0,25,50].every(d=>wetAt(x+d,y)&&wetAt(x,y+d))){
       Object.assign(P,{x,y,angle:0});return;
     }
   }
   throw Error('no water');
 });
 await ride('skiff');
 await shot('skiff');
 const radio=await p.locator('#bRadio').boundingBox();
 const exit=await p.locator('#useMore.skiff button').boundingBox();
 assert(exit && (!radio || exit.x+exit.width<=radio.x || radio.x+radio.width<=exit.x));
 assert.equal(await p.evaluate(()=>fixture.useAction().k),'Fish');
 await p.tap('#bUse');
 await shot('cast');
 await p.evaluate(()=>{
   const f=fixture.fish();if(!f)throw Error('no bobber');
   if(f.age<=0 || !fixture.wetAt(f.x,f.y))throw Error('invalid cast');
   f.bite=1.1;
   const old=Math.random;
   try{Math.random=()=>.4;fixture.use();}finally{Math.random=old;}
 });
 assert.equal(await p.evaluate(()=>Object.keys(fixture.P.stats.angling).length),1);
 await p.evaluate(()=>{
   const {P,drivePad,boatDrive}=fixture;
   drivePad.gas=true;boatDrive(P.car,.1);drivePad.gas=false;
   if(P.car.v<=0)throw Error('no power');
   drivePad.brake=true;
   for(let i=0;i<4;i++)boatDrive(P.car,.05);
   if(P.car.v!==0)throw Error('braking skipped neutral '+P.car.v);
   for(let i=0;i<7;i++)boatDrive(P.car,.05);
   drivePad.brake=false;
   if(P.car.v>=0)throw Error('no reverse');
   P.car.v=0;
 });
 await p.tap('#useMore.skiff button');
 assert.equal(await p.evaluate(()=>fixture.P.car),null);
 assert.deepEqual(errors,[]);
 console.log('Garage, air, skiff, fishing passed');
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
