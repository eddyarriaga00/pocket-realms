const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost|Game frame failed/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
 await p.goto('http://127.0.0.1:8175/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 const action=label=>p.waitForFunction(label=>document.querySelector('#bUse b').textContent===label,label,{timeout:5000});
 const origin=await p.evaluate(()=>{
   const {P,PK}=__game;
   const list=[];
   for(let i=0;i<32;i++){
     P.angle=i*Math.PI/16;
     const g=PK.grappleTarget(P.angle);
     if(g)list.push({angle:P.angle,d:g.d,h:g.h,old:__r3.bldgH(g.b),model:g.b.model});
   }
   if(!list.length)throw Error('No ledge found');
   list.sort((a,b)=>(b.old-b.h)-(a.old-a.h));
   P.angle=list[0].angle;
   return {x:P.x,y:P.y,...list[0]};
 });
 console.log('Target',origin);
 const tapGrapple=async()=>{
   await p.waitForSelector('#useMore [aria-label^="Grapple"], #bUse[aria-label^="Grapple"]',{timeout:5000});
   await p.tap('#useMore [aria-label^="Grapple"], #bUse[aria-label^="Grapple"]');
 };
 await tapGrapple();
 await action('Release');
 await p.screenshot({path:'/tmp/hook.png'});
 await p.waitForFunction(()=>__game.P.pk?.mode==='roof',null,{timeout:4000});
 await p.waitForTimeout(500);
 const roof=await p.evaluate(()=>{
   const {P}=__game;
   const actual=__r3.roofAt(P.pk.b,P.x,P.y);
   return {actual,view:__r3.camera.position.distanceTo(__r3.chars.get(P).ch.root.position),feet:__r3.chars.get(P).ch.root.position.y-__r3.gy(P.x,P.y),alt:P.pk.alt};
 });
 console.log('Landing',roof);
 assert.ok(roof.view>2 && roof.actual>0 && Math.abs(roof.actual-roof.feet)<.001);
 await p.screenshot({path:'/tmp/roof.png'});
 const reset=()=>p.evaluate(({x,y,angle})=>{
   const {P}=__game;
   Object.assign(P,{x,y,angle,pk:null,jT:0,jz:0,vx:0,vy:0});
 },origin);
 await reset();
 await p.waitForTimeout(500);
 await tapGrapple();await action('Release');
 await p.tap('#bUse');
 await p.waitForFunction(()=>__game.P.pk?.mode==='glide',null,{timeout:1500});
 await reset();
 const before=await p.evaluate(()=>{
   const {P,BRAWL,enemies,damage}=__game;
   if(!BRAWL.gang && !BRAWL.pick(P.x+10,P.y,'Test',null,false))throw Error('No fighter');
   const e=enemies().find(e=>e.gang && !e.dead);
   Object.assign(e,{x:P.x+10,y:P.y,up:0});
   damage(e,9999,0,{noEl:true});
   return [P.inv.coin,P.stats.searched||0];
 });
 await action('Loot');
 await p.screenshot({path:'/tmp/loot.png'});
 await p.tap('#bUse');
 await p.waitForTimeout(250);
 const after=await p.evaluate(()=>[__game.P.inv.coin,__game.P.stats.searched,document.querySelector('#bUse b').textContent]);
 console.log('Search',before,after);
 assert.ok(after[0]>before[0] && after[1]===before[1]+1 && after[2]!=='Loot');
 const gel=await p.evaluate(()=>{
   const {P,spawnAt,damage,enemies}=__game;
   spawnAt('slime',-12,0);
   const e=enemies().at(-1);
   damage(e,9999,0,{noEl:true});
   return P.inv.gel||0;
 });
 await action('Loot');
 await p.keyboard.press('e');
 await p.waitForTimeout(250);
 assert.equal(await p.evaluate(()=>__game.P.inv.gel),gel+1);
 const checked=await p.evaluate(()=>{
   const {G3}=__game;
   let n=0;
   for(const q of G3.chests.filter(q=>q.alt>0)){
     const b=G3.world.objects.find(o=>o.rect && o.rect[0]+o.rect[2]/2===q.x &&
       o.rect[1]+o.rect[3]/2===q.y && ['bldg','house'].includes(o.type));
     if(!b)continue;
     const roof=__r3.roofAt(b,q.x*16,q.y*16);
     if(roof==null)continue;
     if(Math.abs(q.alt-roof)>.001)throw Error(JSON.stringify({q,roof,model:b.model,center:__r3.roofCenter(b)}));
     n++;
   }
   return n;
 });
 console.log('Rooftop chests',checked);
 assert.ok(checked>0);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
