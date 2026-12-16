const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'chromium'];
(async()=>{
 const {safeCross,flow,follow,sidewalk}=await import('../js/citylife.js');
 const w={x:0,z:0,cross:{to:[8,0]}},green=()=>'g';
 assert.equal(safeCross(w,[],{},16,()=>'r'),false);
 assert.equal(safeCross(w,[],{},16,green),true);
 assert.equal(safeCross(w,[],{car:{a:0,v:96},x:64,y:-48},16,green),false);
 assert.equal(safeCross(w,[{vert:true,line:4,pos:-3,v:5,dir:1}],{},16,green),false);
 const morning=flow({t:2/24}),rain=flow({t:2/24,rain:true});
 assert.equal(morning.name,'Rush hour');
 assert.ok(rain.pace<morning.pace && rain.gap>morning.gap && rain.walk>morning.walk);
 assert.equal(follow(3,rain.gap,3),0);
 const a={x:1,z:1,dir:1,index:0},bystander={x:2,z:1,dir:-1,index:1};
 sidewalk(a,[a,bystander],1,{x:0,y:0},16,false);
 assert.equal(a.friend,bystander);
 assert.equal(bystander.friend,a);
 const b=await engine.launch();
 try{
 const real=!!process.env.REAL;
 const p=await b.newPage({viewport:{width:real?390:320,height:real?844:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[]; p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(real?120000:12000);
 if(real){
   // A legacy low perf score must never suppress graphics on a fresh launch.
   await p.addInitScript(()=>localStorage.setItem('pocketrealms.perf2','{"l":5}'));
   p.on('console',m=>{if(/shader error|VALIDATE_STATUS false|context lost/i.test(m.text()))errors.push(m.text().slice(0,300));});
 }
 if(!real){
   await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
   await p.route('**/game.js*',async r=>{
     const res=await r.fetch();
     await r.fulfill({response:res,body:await res.text()+'\nbeginJourney();$("#boot").style.display="none";window.vehicle={drive,DASH,hud,closePhone,T,WATCH,use,WANTED};'});
   });
 }
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__game && JSON.parse(render_game_to_text()).started);
 if(real){
   await p.waitForFunction(()=>window.__r3?.perf);
   const perf=await p.evaluate(()=>__r3.perf());
   console.log('Portrait graphics',perf);
   assert.equal(perf.lean,false);assert.ok(perf.sun && perf.shadows && perf.post);
   assert.equal(perf.prK,1);
   await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
   await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 }
 if(real){
   await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length);
   const counts=await p.evaluate(()=>JSON.parse(render_game_to_text()).cityTraffic);
   assert.equal(counts.moving+counts.waiting,20);
   assert.equal(counts.walking+counts.crossing,22);
   await p.screenshot({path:'/tmp/sun3d.png'});
   await p.evaluate(()=>{__game.clock.rain=true;__game.clock.intensity=.8;});
   await p.waitForTimeout(1300);
   await p.screenshot({path:'/tmp/rain3d.png'});
 }
 await p.tap('#bPhone');await p.tap('[data-app=streets]');
 await p.waitForSelector('.cityDesk');
 await p.waitForTimeout(850);
 await p.screenshot({path:real?'/tmp/watch3d.png':'/tmp/watchui.png'});
 if(!real){
   await p.evaluate(()=>{
     const {WATCH,closePhone,use}=vehicle;
     closePhone();WATCH.tick(.1);
     const {P}=__game;
     P.x=WATCH.officers[0].x;P.y=WATCH.officers[0].y;
     use(WATCH.action());
   });
   await p.tap('[data-watch=hello]');await p.tap('[data-watch=roads]');
   await p.tap('[data-watch="0"]');
   assert.ok(await p.evaluate(()=>__game.P.stats.marks[1].label));
   const report=await p.evaluate(()=>{
     const {WATCH,T,WANTED}=vehicle;
     const {P,world,enterCar}=__game;
     const {si,sj}=world.town.city;
     enterCar({model:'sedan',x:si*T,y:sj*T,yaw:0,hue:0});
     P.inv.coin=100;P.car.v=0;
     const start=()=>WATCH.red(true,si,sj);
     const unwitnessed=WATCH.red(false,si,sj);
     start();WATCH.tick(3.1);
     const duplicate=start();WATCH.tick(31);
     start();WATCH.tick(3.1);WATCH.tick(31);
     P.car.v=50;start();WATCH.tick(19);
     return [unwitnessed,duplicate,P.inv.coin,P.stats.trafficDesk.history.map(h=>h.result),WANTED.stars];
   });
   assert.deepEqual(report,[false,false,75,['Missed stop','Citation','Warning'],1]);
 }
 assert.deepEqual(errors,[]);
 console.log('City passed',real?'3D':'UI and police stops');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
