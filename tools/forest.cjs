const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const compact=!!process.env.COMPACT;
 const p=await b.newPage({viewport:compact?{width:320,height:568}:{width:440,height:956},isMobile:true,hasTouch:true,deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[],assets=[];
 p.on('pageerror',e=>{errors.push(String(e));console.log(e.message)});
 p.on('console',m=>{if(/frame failed|Forest scenery|Error:/.test(m.text()))console.log(m.text().slice(0,220))});
 p.on('response',r=>{if(r.url().includes('/models/eclipse/'))assets.push(r.status())});
 const shot=async name=>{await p.waitForTimeout(440);await p.screenshot({path:'/tmp/forest-'+name+'.png',scale:'css'})};
 const state=()=>p.evaluate(()=>{const {P,paused,questTarget}=__game,q=questTarget();return [P.x,P.y,P.stats.lostForest,paused,q?.x,q?.y]});
 const next=async(n=1)=>{for(let i=0;i<n;i++)await p.locator('#forestScene button').first().tap()};
 p.setDefaultTimeout(22000);
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html');
 await p.waitForSelector('#start.ready');await shot('title');
 if(compact){
   await p.tap('#bSaves');await p.locator('#journeys .saveEntry button').nth(1).tap();
 }else await p.tap('#tapGo');
 await p.tap('#enter');
 await p.waitForSelector('#forestScene[open]');await shot('start');await next(4);
 await p.waitForTimeout(1400);await shot('lamp');console.log(await state(),assets);
 const walk=async(key,step)=>{
   await p.waitForFunction(()=>!document.querySelector("#bUse").ariaLabel?.includes("Eclipse"),null,{timeout:4000});
   await p.keyboard.down(key);
   try{await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel?.includes('Eclipse'),null,{timeout:7500})}
   finally{await p.keyboard.up(key);console.log(await state());await shot('walk'+step)}
   assert.equal(await p.locator('#useMore button').filter({hasText:'Eclipse'}).count(),0);
   await p.tap('#bUse');
   await p.waitForSelector('#forestScene[open]');
   assert.equal((await state())[2].step,step);
 };
 assert.ok(await p.evaluate(()=>__game.blocked(440.5*16,199.5*16,4)));
 await p.evaluate(()=>{__game.P.x=454*16});
 await p.waitForFunction(()=>__game.P.x<=451*16);
 await p.evaluate(()=>{__game.P.x=440.5*16;__game.P.y=214.5*16});
 await p.tap('#quest');assert.equal(await p.locator('[data-forest]').count(),0);
 assert.match(await p.innerText('#jBody'),/Find the wayside lamp/);await p.tap('#jClose');
 await p.evaluate(()=>__game.travel(2));
 assert.equal(await p.evaluate(()=>__game.FLOOR),1);
 assert.equal(await p.evaluate(()=>__game.P.wep),'fist');
 await walk('w',1);await p.locator('#forestScene button').nth(compact?0:1).tap();await next(2);await shot('path');await walk('w',2);
 await next(2);await p.locator('#forestScene button').last().tap();
 await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
 await p.waitForSelector('#forestScene[open]');
 assert.equal((await state())[2].promise,'home');assert.equal((await state())[2].line,3);
 await next();await shot('sword');
 await walk('s',3);await next(2);
 assert.equal(await p.evaluate(()=>__game.P.wep),'blade');
 assert.equal((await state())[2].bell,compact?'remember':'read');await shot('battle');
 for(let i=0;i<26&&!(await p.locator('#forestScene').count());i++){
   await p.tap('#bAtk');await p.waitForTimeout(230);
 }
 console.log('Battle',await state());await shot('win');
 assert.equal((await state())[2].step,4);
 await next(2);
 await walk('w',5);await next(2);
 assert.equal((await state())[2].age,12);
 const approach=async(training=false)=>{
   for(let i=0;i<80;i++){
     const [x,y,f,,tx,ty]=await state();
     if(training?Math.hypot(tx-x,ty-y)<31:await p.locator('#bUse').evaluate(b=>b.ariaLabel?.includes('Eclipse')))return;
     const key=Math.abs(tx-x)>Math.abs(ty-y)?(tx<x?'a':'d'):(ty<y?'w':'s');
     await p.keyboard.down(key);await p.waitForTimeout(105);await p.keyboard.up(key);
   }
   throw Error('Stuck '+JSON.stringify(await state()));
 };
 const train=async(n)=>{
   await approach(true);
   await shot('training'+n);
   for(let i=0;i<12&&((await state())[2].cuts||0)<n;i++){await p.tap('#bAtk');await p.waitForTimeout(350)}
   assert.equal((await state())[2].cuts,n);
 };
 await train(3);
 await walk('w',6);await next(2);
 assert.equal((await state())[2].age,15);
 await walk('s',7);await next(3);
 await p.locator('#forestScene button').nth(compact?0:1).tap();await next();
 for(let i=0;i<36&&!(await p.locator('#forestScene').count());i++){
   await p.tap('#bAtk');await p.waitForTimeout(230);
 }
 assert.equal((await state())[2].step,8);
 await next(3);
 // Reproduce knockback lining the hero up directly behind the lamp.
 await p.evaluate(()=>Object.assign(__game.P,{x:439.5*16,y:211.5*16,vx:0,vy:0}));
 await walk('w',9);await next(5);
 await shot('ward');
 const lengths=[3,2,2,2,3,2,3,2,4,1,2,4];
 for(let step=10;step<=21;step++){
   if(step===16)await train(2);
   await approach();
   await p.tap('#bUse');await p.waitForSelector('#forestScene[open]');
   assert.equal((await state())[2].step,step);
   console.log('chapter',step);
   for(let j=0;j<lengths[step-10];j++){
     if(step===18&&j===1){
       await shot('exam');
       await p.locator('#forestScene button').nth(compact?0:2).tap();
       await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');await p.waitForSelector('#forestScene[open]');
       assert.equal((await state())[2].score,compact?95:100);
     }else await next();
   }
   if(step===14||step===16||step===17)assert.equal((await state())[2].age,step===14?16:step===16?17:18);
   if(step===17||step===20)await shot('gate'+step);
 }
 assert.ok((await state())[2].college);
 const [x,y,f]=await state();
 assert.equal(f.rescue,compact?'bridge':'straps');assert.match(await p.innerText('#quest'),/Ilsa/);
 assert.ok(f.done);assert.equal(x,f.home.x);assert.equal(y,f.home.y);
 assert.ok(assets.length>=8&&assets.every(n=>n===200||n===304));assert.deepEqual(errors,[]);
 await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
 await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started);
 assert.ok((await state())[2].done);
 assert.equal(await p.locator('#forestScene, #opening').count(),0);
 await p.tap('#quest');await p.tap('[data-j=story]');
 assert.match(await p.innerText('#jBody'),/A Name in the Register/);
 await shot('arrival');
 for(const id of ['iven','quill']){
   await p.tap('[data-memory='+id+']');
   await p.waitForSelector('#keeperBook[open]');
   await p.tap('#keeperBook header button');
   assert.ok((await state())[2].college);
   assert.equal(await p.locator('#journal.open').count(),1);
 }
 await p.tap('#jClose');
 assert.equal((await state())[3],false);
 assert.deepEqual(errors,[]);
 console.log('Forest chapter passed',f.rescue);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
