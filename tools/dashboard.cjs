const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'chromium'];
(async()=>{
 const b=await engine.launch();
 try{
 const real=!!process.env.REAL;
 const p=await b.newPage({viewport:{width:real?390:320,height:real?844:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[]; p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(real?80000:12000);
 if(!real){
   await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
   await p.route('**/game.js*',async r=>{
     const res=await r.fetch();
     await r.fulfill({response:res,body:await res.text()+'\nbeginJourney();$("#boot").style.display="none";window.vehicle={drive,DASH,hud,closePhone,T};'});
   });
 }
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__game && JSON.parse(render_game_to_text()).started);
 if(real){
   await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
   await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 }
 await p.evaluate(()=>{
   const {P,enterCar}=__game;
   enterCar({model:'sedan',x:P.x,y:P.y,yaw:0,hue:0});
   if(window.vehicle)vehicle.hud(.016);
 });
 await p.tap('#bPhone');await p.tap('.lobbyJump[data-go=ride]');
 await p.evaluate(()=>{__game.P.car.v=95});
 for(const k of ['lights','hazard','horn','limit','cruise'])await p.tap('[data-dash="'+k+'"]');
 assert.ok(await p.isVisible('[data-dash=cruise].lit'));
 await p.screenshot({path:'/tmp/driver'+(real?'3d':'ui')+'.png'});
 assert.ok(await p.evaluate(()=>{const el=document.querySelector('#phApp');return el.scrollWidth<=el.clientWidth+1}));
 await p.tap('#phHomeBar');await p.tap('#phHomeBar');
 if(!real)await p.evaluate(()=>{
   const {P,drivePad}=__game,c=P.car;
   const {drive,DASH,hud}=vehicle;
   c.hornTime=0;drive(.016);
   if(!c.cruise||c.cap!==30/.33)throw Error('limit');
   drivePad.brake=true;drive(.016);drivePad.brake=false;
   if(c.cruise||!c.braking)throw Error('brakes');
   c.v=60;DASH.action('cruise');__game.carHurt(c,5);
   if(c.cruise || !(P.stats.dashboard.total>0))throw Error('damage or odometer');
   hud(.016);
 });
 await p.waitForSelector('#speedo.honkable');await p.tap('#speedo');
 if(!real)assert.ok(await p.evaluate(()=>__game.P.car.hornTime>0));
 await p.waitForTimeout(400);
 await p.screenshot({path:'/tmp/road'+(real?'3d':'ui')+'.png'});
 assert.deepEqual(errors,[]);
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 console.log('Dashboard passed',real?'3D':'controls');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
