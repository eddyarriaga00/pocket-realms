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
 assert.equal(morning.roadPace,1);
 assert.equal(rain.roadPace,.8);
 assert.equal(flow({t:.25,fog:true}).roadPace,.85);
 assert.ok(rain.pace<morning.pace && rain.gap>morning.gap && rain.walk>morning.walk);
 assert.equal(follow(3,rain.gap,3),0);
 const a={x:1,z:1,dir:1,index:0},bystander={x:2,z:1,dir:-1,index:1};
 sidewalk(a,[a,bystander],1,{x:0,y:0},16,false);
 assert.equal(a.friend,bystander);
 assert.equal(bystander.friend,a);
 const b=await engine.launch(engine.name()==='chromium'&&process.env.REAL
   ? {args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:['--enable-unsafe-swiftshader']} : {});
 try{
 const real=!!process.env.REAL;
 const p=await b.newPage({viewport:{width:real?390:320,height:real?844:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[]; p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(real?120000:12000);
 if(real){
   // Run the actual road tick on a straight stretch in the visible chunk.
   // No permanent game hooks, production traffic or clock changes.
   await p.route('**/world3d.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('  function makeTraffic() {',`
       window.checkRural=()=>{
         // Rebuilding a floor should replace only the ribbon geometry.
         const ribbons=[countryRoads(),countryRoads()];
         const [a,b]=ribbons;
         const map=a.material.map;
         const surface={shared:a.material===b.material && map===b.material.map,
           size:[map.image.width,map.image.height],repeat:map.wrapT===T.RepeatWrapping,
           independent:a.geometry!==b.geometry};
         for(const mesh of ribbons)mesh.geometry.dispose();
         const original=traffic.find(c=>c.road);
         if(!original)throw Error('Missing highway traffic');
         const x=G.P.x/TS,z=G.P.y/TS;
         const road=Array.from({length:80},(_,i)=>[x+i-40,z-.5]);
         const c={...original,road,s:40,dir:1,v:5,top:5,yaw:-Math.PI/2,gone:0,
           m:new T.Group(),lamps:trafficLights(new T.Group())};
         const tick=(px,pz)=>tickRoadCar(c,1/60,px,pz,{dead:false});
         tick(x+100,z);
         const hidden=!c.m.visible;
         tick(x+3,z);
         const facing=Math.sin(c.yaw);
         const braking=c.v<5 && c.lamps.tail.material===brakeLamp;
         const visible=c.m.visible;
         c.v=0;
         tick(x,z+5);
         const held=c.lamps.tail.material===brakeLamp;
         c.brakeUntil=cityTime-.01;
         tick(x,z+5);
         const released=c.lamps.tail.material===c.lamps.normal;
         // Simulate both conditions against a waiting car at the same gap.
         const live=conditions;
         let dry,wet;
         traffic.push({road,dir:1,s:43.5,v:0});
         try{
           for(const rain of [false,true]){
             conditions=flow({t:.25,rain});
             c.s=40;c.v=0;
             tick(x,z+5);
             if(rain)wet=c.v;else dry=c.v;
           }
         }finally{traffic.pop();conditions=live;}
         // Place either endpoint in the current chunk. A lane swap used to
         // move a full tile in one tick, even when the car was in view.
         const turns=[];
         for(const dir of [-1,1]){
           const end=dir===1?70:10;
           c.road=road.map((_,i)=>[x+i-end,z]);
           c.s=end-dir*6;c.dir=dir;c.v=c.top;c.m.visible=false;
           let last=null,maxStep=0,maxYaw=0,mid=false,slowed=false;
           for(let i=0;i<300;i++){
             tick(x,z+8);
             if(!c.m.visible)throw Error('Lost sight of turning car');
             const pos=c.m.position;
             if(last){
               maxStep=Math.max(maxStep,Math.hypot(pos.x-last.x,pos.z-last.z));
               const d=c.yaw-last.yaw;
               maxYaw=Math.max(maxYaw,Math.abs(Math.atan2(Math.sin(d),Math.cos(d))));
             }
             last={x:pos.x,z:pos.z,yaw:c.yaw};
             if(Math.abs(pos.z-z)<.05 && (pos.x-x)*dir>.45)mid=true;
             if(c.v<1.2)slowed=true;
             if(c.dir===-dir && (end-c.s)*dir>2)break;
           }
           turns.push({maxStep,maxYaw,mid,slowed,returned:c.dir===-dir && (end-c.s)*dir>2});
         }
         return {surface,wired:!!original.lamps,hidden,visible,facing,braking,held,released,dry,wet,turns};
       };
       function makeTraffic() {`);
     await route.fulfill({response,body});
   });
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
 await require('./legacy-slot.cjs')(p);
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');
 await p.waitForFunction(()=>window.__game && JSON.parse(render_game_to_text()).started);
 if(real){
   await p.waitForFunction(()=>window.__r3?.perf);
   const perf=await p.evaluate(()=>__r3.perf());
   console.log('Portrait graphics',perf);
   assert.equal(perf.lean,false);assert.ok(perf.sun && perf.shadows && perf.post);
   assert.equal(perf.prK,1);
   await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
   await p.waitForSelector('body.cut #cutSkip');await p.tap('#cutSkip');
   await p.waitForSelector('body.cut',{state:'detached'});
 }
 if(real){
   await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length);
   const counts=await p.evaluate(()=>JSON.parse(render_game_to_text()).cityTraffic);
   assert.equal(counts.moving+counts.waiting,20);
   assert.equal(counts.walking+counts.crossing,22);
   const rural=await p.evaluate(()=>checkRural());
   console.log('Road car',rural);
   assert.deepEqual(rural.surface,{shared:true,size:[128,256],repeat:true,independent:true});
   assert.ok(rural.wired && rural.hidden && rural.visible && rural.facing>.999);
   for(const t of rural.turns)assert.ok(t.maxStep<.10 && t.maxYaw<.10 && t.mid && t.slowed && t.returned);
   assert.ok(rural.braking && rural.held && rural.released);
   assert.ok(rural.dry>0 && rural.wet===0);
   // Move car and chase camera together under constant lighting. A highlight
   // anchored to world coordinates flashes even when the view is unchanged.
   const glass=await p.evaluate(async()=>{
     const T=await import('three'),{cityPiece}=await import('./js/r3d/city.js');
     const r=__r3.renderer,prev=r.getRenderTarget(),scene=new T.Scene();
     const car=cityPiece('car/sedan',1),cam=new T.PerspectiveCamera(28,2,.05,60);
     scene.add(car,new T.HemisphereLight(0xffffff,0x777777,1.7));
     const box=new T.Box3().setFromObject(car),center=box.getCenter(new T.Vector3());
     const size=box.getSize(new T.Vector3()).length();
     cam.position.copy(center).addScaledVector(new T.Vector3(.89,.46,1.06),size);
     cam.lookAt(center);
     const rt=new T.WebGLRenderTarget(256,128);
     const capture=()=>{
       const data=new Uint8Array(256*128*4);
       r.setRenderTarget(rt);r.clear();r.render(scene,cam);
       r.readRenderTargetPixels(rt,0,0,256,128,data);
       return data;
     };
     try{
       const a=capture();
       car.position.x+=.5;cam.position.x+=.5;
       const b=capture();
       let shifted=0,lit=0;
       for(let i=0;i<a.length;i+=4){
         if(a[i]+a[i+1]+a[i+2]>45)lit++;
         if(Math.abs(a[i+2]-b[i+2])>12)shifted++;
       }
       return {shifted,lit};
     }finally{r.setRenderTarget(prev);rt.dispose();}
   });
   console.log('Car translation',glass);
   assert.ok(glass.lit>1000 && glass.shifted<12);
   await p.screenshot({path:'/tmp/sun3d.png'});
   await p.evaluate(()=>{__game.clock.rain=true;__game.clock.intensity=.8;});
   await p.waitForTimeout(1300);
   await p.screenshot({path:'/tmp/rain3d.png'});
   // The old horizon crossed the western town at head height.
   const clearance=await p.evaluate(async()=>{
     const {P,world}=__game,h=world.town.hamlets[0];
     const {camera,scene,cam}=__r3;
     P.x=h.x-3*16;P.y=h.y;cam.yaw=-Math.PI/2;cam.pitch=.31;
     for(let i=0;i<45;i++)await new Promise(requestAnimationFrame);
     const peaks=scene.children.flatMap(o=>o.children).find(o=>o.userData.far);
     if(peaks?.children.length!==13 || Math.abs(camera.position.x-P.x/16)>12)
       throw Error('Missing mountains or camera did not reach town');
     return Math.min(...peaks.children.map(o=>o.geometry.boundingBox.clone()
       .applyMatrix4(o.matrixWorld).distanceToPoint(camera.position)));
   });
   assert.ok(clearance>60,'Distant peaks obstruct the town');
   await p.screenshot({path:'/tmp/town3d.png'});
   // Verify both real forecourts, including GPS arrival and one paid repair.
   const fuel=await p.evaluate(async()=>{
     const {world,P,blocked,enterCar}=__game;
     const sites=world.town.hamlets.map(h=>h.fuel).filter(Boolean);
     const results=[];
     for(const q of sites){
       const cs=Math.cos(q.yaw),sn=Math.sin(q.yaw);
       const sample=(u,v)=>[(q.x+cs*u+sn*v)*16,(q.y+cs*v-sn*u)*16];
       const grade=__r3.gy(...sample(0,0));
       for(const u of [-3.2,-2.2,0,2.2,3.2,3.9])for(const v of [-2.3,.2,1.9,2.3]){
         if(Math.abs(__r3.gy(...sample(u,v))-grade)>.01)throw Error('Uneven fuel site');
       }
       for(let v=1.8;v<=4;v+=.1)if(blocked(...sample(0,v),9))throw Error('Blocked approach');
       P.x=q.px*16;P.y=q.py*16;
       if(!P.car)enterCar({model:'sedan',x:P.x,y:P.y,yaw:q.yaw,hp:100,hue:0});
       P.inv.coin=100;P.car.hp=80;P.car.v=0;
       // Isolate the repair debit from discovery rewards at the second station.
       let balance=100;
       const debits=[];
       Object.defineProperty(P.inv,'coin',{configurable:true,enumerable:true,
         get(){return balance},set(next){if(next<balance)debits.push(balance-next);balance=next}});
       try{
         for(let i=0;i<30;i++)await new Promise(requestAnimationFrame);
         results.push([P.car.hp,debits]);
       }finally{
         Object.defineProperty(P.inv,'coin',{configurable:true,enumerable:true,writable:true,value:balance});
       }
     }
     return results;
   });
   assert.deepEqual(fuel,[[100,[24]],[100,[24]]]);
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
