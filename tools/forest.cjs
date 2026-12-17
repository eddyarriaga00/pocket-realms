const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const p=await b.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[],assets=[];
 p.on('pageerror',e=>{errors.push(String(e));console.log(e.message)});
 p.on('console',m=>{if(/frame failed|Forest scenery|Error:/.test(m.text()))console.log(m.text().slice(0,220))});
 p.on('response',r=>{if(r.url().includes('/models/eclipse/'))assets.push(r.status())});
 const shot=async name=>{await p.waitForTimeout(440);await p.screenshot({path:'/tmp/forest-'+name+'.png',scale:'css'})};
 const state=()=>p.evaluate(()=>{const {P,paused,questTarget}=__game,q=questTarget();return [P.x,P.y,P.stats.lostForest,paused,q?.x,q?.y]});
 const next=async(n=1)=>{for(let i=0;i<n;i++)await p.locator('#forestScene button').first().tap()};
 p.setDefaultTimeout(22000);
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html');
 await p.waitForSelector('#start.ready');await shot('title');await p.tap('#forestStart');await p.tap('#enter');
 await p.waitForSelector('#forestScene[open]');await shot('start');await next(4);
 await p.waitForTimeout(1400);await shot('lamp');console.log(await state(),assets);
 const walk=async(key,step)=>{
   await p.keyboard.down(key);
   try{await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel?.includes('Eclipse'),null,{timeout:7500})}
   finally{await p.keyboard.up(key);console.log(await state());await shot('walk'+step)}
   assert.equal(await p.locator('#useMore button').filter({hasText:'Eclipse'}).count(),0);
   await p.tap('#bUse');
   await p.waitForSelector('#forestScene[open]');
   assert.equal((await state())[2].step,step);
 };
 assert.ok(await p.evaluate(()=>__game.blocked(440.5*16,199.5*16,4)));
 await walk('w',1);await next(3);await shot('path');await walk('w',2);
 await next(2);await p.locator('#forestScene button').last().tap();
 await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
 await p.waitForSelector('#forestScene[open]');
 assert.equal((await state())[2].promise,'home');assert.equal((await state())[2].line,3);
 await next();await shot('sword');
 await walk('s',3);await next(2);await shot('battle');
 for(let i=0;i<26&&!(await p.locator('#forestScene').count());i++){
   await p.tap('#bAtk');await p.waitForTimeout(230);
 }
 console.log('Battle',await state());await shot('win');
 assert.equal((await state())[2].step,4);
 await next(2);
 await walk('w',5);await next(2);
 const [x,y,f]=await state();
 assert.ok(f.done);assert.equal(x,f.home.x);assert.equal(y,f.home.y);
 assert.ok(assets.length>=3&&assets.every(n=>n===200||n===304));assert.deepEqual(errors,[]);
 console.log('Forest chapter passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
