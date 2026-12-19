const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const compact=!!process.env.COMPACT;
 const hero=Number(process.env.HERO||(process.env.SHIBU?1:0));
 assert.ok(Number.isInteger(hero)&&hero>=0&&hero<=6);
 const p=await b.newPage({viewport:compact?{width:320,height:568}:{width:440,height:956},isMobile:true,hasTouch:true,deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[],assets=[];
 p.on('pageerror',e=>{errors.push(String(e));console.log(e.message)});
 p.on('console',m=>{if(/frame failed|Forest scenery|Error:/.test(m.text()))console.log(m.text().slice(0,220))});
 p.on('response',r=>{if(r.url().includes('/models/eclipse/'))assets.push(r.status())});
 const shot=async name=>{await p.waitForTimeout(440);await p.screenshot({path:'/tmp/'+(process.env.PREFIX||'forest-')+name+'.png',scale:'css'})};
 const state=()=>p.evaluate(()=>{const {P,paused,questTarget}=__game,q=questTarget();return [P.x,P.y,P.stats.lostForest,paused,q?.x,q?.y]});
 const growth=[];
 const outfit=async weapon=>{
   if(!hero)return;
   await p.waitForFunction(w=>window.__r3?.chars.get(__game.P)?.ch.wep===w,weapon);
   return p.evaluate(()=>__r3.chars.get(__game.P).ch.mesh.geometry.drawRange.count);
 };
 const checkAge=async age=>{
   await p.waitForFunction(a=>window.__r3?.chars.get(__game.P)?.ch.look.age===a,age);
   const measure=await p.evaluate(()=>{
     const {ch}=__r3.chars.get(__game.P);
     return {avatar:ch.look.avatar,knight:!!ch.mantle,age:ch.look.age,leg:ch.bones['DEF-thighL'].scale.y,head:ch.bones['DEF-head'].scale.y,height:ch.root.scale.y};
   });
   if(hero){assert.ok(measure.knight);assert.equal(measure.avatar,hero)}
   if(growth.length){
     const last=growth.at(-1);
     assert.ok(measure.leg>last.leg&&measure.head<last.head&&measure.height>last.height);
   }
   growth.push(measure);
 };
 const next=async(n=1)=>{for(let i=0;i<n;i++)await p.locator('#forestScene button').first().tap()};
 p.setDefaultTimeout(22000);
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
 await p.waitForSelector('#start.ready');await shot('title');
 if(compact){
   await p.tap('#bSaves');await p.locator('#journeys .saveEntry button').nth(1).tap();
 }else await p.tap('#tapGo');
 if(hero)await p.tap(`#start [data-hero="${hero}"]`);
 await p.tap('#enter');
 await p.waitForSelector('#forestScene[open]');await shot('start');await next(4);
 await p.waitForTimeout(1400);await shot('lamp');await checkAge(12);console.log(await state(),assets);
 const walk=async(key,step)=>{
   await p.waitForFunction(()=>!document.querySelector("#bUse").ariaLabel?.includes("Eclipse"),null,{timeout:4000});
   await p.keyboard.down(key);
   try{await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel?.includes('Eclipse'),null,{timeout:7500})}
   finally{await p.keyboard.up(key);console.log(await state());await shot('walk'+step)}
   assert.equal(await p.locator('#useMore button').filter({hasText:'Eclipse'}).count(),0);
   await p.tap('#bUse');
   await p.waitForSelector('#forestScene[open]');
   if(step===6){
     assert.equal((await state())[2].age,12);
     await shot('winterChoice');
     if(compact){
       await next();
       await p.waitForSelector('[data-winter=toggle]');await p.tap('#jClose');
       assert.equal((await state())[2].age,12);await p.tap('#bUse');
     }
     /* keepsake, winter choice, study and the pear: keep taking the last option until fifteen */
     for(let k=0;k<24&&(await state())[2].age===12;k++){await p.locator('#forestScene button').last().tap({timeout:8000}).catch(()=>{});await p.waitForTimeout(350)}
   }
   assert.equal((await state())[2].step,step);
 };
 const approach=async(training=false)=>{
   for(let i=0;i<80;i++){
     const [x,y,f,,tx,ty]=await state();
     if(training?Math.hypot(tx-x,ty-y)<31:await p.locator('#bUse').evaluate(b=>b.ariaLabel?.includes('Eclipse')))return;
     const key=Math.abs(tx-x)>Math.abs(ty-y)?(tx<x?'a':'d'):(ty<y?'w':'s');
     await p.keyboard.down(key);await p.waitForTimeout(105);await p.keyboard.up(key);
   }
   throw Error('Stuck '+JSON.stringify(await state()));
 };
 const stop=async(id,pages=1,choice=0)=>{
   await approach();
   await p.tap('#bUse');await p.waitForSelector('#forestScene[open]');
   assert.ok((await state())[2].interlude,id);
   if(id==='farewell'){
     await next();pages--;
     await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
     await p.waitForSelector('#forestScene[open]');
     assert.equal((await state())[2].line,1);
   }
   await shot(id);
   if(pages>1)await next(pages-1);
   await p.locator('#forestScene button').nth(choice).tap();
   assert.ok((await state())[2].seen[id],id);
   await p.waitForTimeout(300);
 };
 assert.ok(await p.evaluate(()=>__game.blocked(440.5*16,199.5*16,4)));
 await p.evaluate(()=>{__game.P.x=454*16});
 await p.waitForFunction(()=>__game.P.x<=451*16);
 await p.evaluate(()=>{__game.P.x=440.5*16;__game.P.y=214.5*16});
 await p.tap('#quest');assert.equal(await p.locator('[data-forest]').count(),0);
 assert.match(await p.innerText('#jBody'),/Check the last snare/);await p.tap('#jClose');
 await p.evaluate(()=>__game.travel(2));
 assert.equal(await p.evaluate(()=>__game.FLOOR),1);
 assert.equal(await p.evaluate(()=>__game.P.wep),'fist');
 const empty=await outfit('fist');
 await stop('snare',1,+compact);await walk('w',1);await p.locator('#forestScene button').nth(compact?0:1).tap();await next(2);await shot('path');
 const bell=await outfit('fist');
 if(hero)assert.ok(bell>empty,'Bell missing from belt');
 await stop('measure',6);await shot('elias');
 await p.waitForFunction(()=>[...__r3.chars.values()].some(({ch})=>
   ch.look.relation==='Elias' && ch.mantle && !ch.helmet && ch.root.visible),null,{timeout:5000});
 await walk('w',2);
 await next(2);await p.locator('#forestScene button').last().tap();
 if(process.env.SLOW_SHADE){
   await p.route('**/bound.glb',async route=>{
     await p.waitForFunction(()=>window.__r3&&[...__r3.beasts.keys()].some(e=>e.forestShade));
     await route.continue();
   });
 }
 await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
 await p.waitForSelector('#forestScene[open]');
 assert.equal((await state())[2].promise,'home');assert.equal((await state())[2].line,3);
 await next();await shot('sword');
 assert.equal(await outfit('fist'),bell,'Bell or scabbard changes on resume');
 await stop('farewell',3,+compact);await walk('s',3);await next(2);
 assert.equal(await p.evaluate(()=>__game.P.wep),'blade');
 if(hero)assert.ok(await outfit('blade')>bell,'Scabbard missing after drawing the sword');
 assert.match(await p.getAttribute('#hbW [data-wep="blade"]','aria-label'),/Elias/);
 await p.waitForFunction(()=>[...__r3.beasts.values()].some(b=>b.cr.root.name==='BoundShade'));
 assert.equal((await state())[2].bell,compact?'remember':'read');await shot('battle');
 const overlaps=await p.evaluate(()=>{
   const name=document.getElementById('hbName').getBoundingClientRect();
   return ['bDash','bJump','bAtk'].filter(id=>{
     const b=document.getElementById(id).getBoundingClientRect();
     return b.left<name.right&&b.right>name.left&&b.top<name.bottom&&b.bottom>name.top;
   });
 });
 assert.deepEqual(overlaps,[],'Weapon name covers a combat control');
 async function fightUntilScene(limit){
   const scene=p.locator('#forestScene[open]');
   for(let i=0;i<limit&&!await scene.count();i++){
     // The last swing can finish during Playwright's actionability check.
     // Accept an interrupted tap only when dialogue has replaced combat.
     try{await p.tap('#bAtk',{timeout:1200})}
     catch(error){
       if(error.name!=='TimeoutError'||!await scene.count())throw error;
       break;
     }
     await p.waitForTimeout(230);
   }
   await scene.waitFor({state:'visible',timeout:2500});
 }
 await fightUntilScene(26);
 console.log('Battle',await state());await shot('win');
 assert.equal((await state())[2].step,4);
 if(process.env.SLOW_SHADE){
   assert.deepEqual(errors,[]);
   console.log('Resumed combat and replaced delayed shade successfully');
   return;
 }
 await next(2);
 await walk('w',5);await next(2);
 assert.equal((await state())[2].age,12);
 const train=async(n)=>{
   await approach(true);
   await shot('training'+n);
   for(let i=0;i<12&&((await state())[2].cuts||0)<n;i++){await p.tap('#bAtk');await p.waitForTimeout(350)}
   assert.equal((await state())[2].cuts,n);
 };
 await train(3);
 // Training can finish directly south of the solid practice post.
 // Step back onto the cottage path before holding north.
 const [afterPractice,,,,pathX]=await state();
 if(Math.abs(afterPractice-pathX)>5){
   const key=afterPractice>pathX?'a':'d';
   await p.keyboard.down(key);
   try{
     await p.waitForFunction(([target,dir])=>(__game.P.x-target)*dir<=3,
       [pathX,Math.sign(afterPractice-pathX)],{timeout:2500});
   }finally{await p.keyboard.up(key)}
 }
 await walk('w',6);await next(2);
 assert.equal((await state())[2].age,15);await checkAge(15);
 await walk('s',7);await next(3);
 await p.locator('#forestScene button').nth(compact?0:1).tap();await next();
 await p.waitForFunction(()=>[...__r3.beasts].some(([e,c])=>e.forestShade&&e.kind==='wolf'&&c.cr.root.name==='RimeWolf'&&c.outer.visible),null,{timeout:6000});
 await p.screenshot({path:'/tmp/'+(process.env.PREFIX||'forest-')+'wolf.png',scale:'css'});
 await fightUntilScene(36);
 assert.equal((await state())[2].step,8);
 await next(3);await shot('rescue');
 // A glassback hit once left the hero pushing west into the spring.
 // Recreate the east rim on the large phone and leave compact runs natural.
 if(!compact){
   await p.evaluate(()=>Object.assign(__game.P,{x:7113.9,y:3397.5,vx:0,vy:0}));
   await p.keyboard.down('a');
   try{await p.waitForFunction(()=>__game.P.x<7074,null,{timeout:4000})}
   finally{await p.keyboard.up('a')}
 }
 await stop('rest',1,+compact);
 // Reproduce knockback lining the hero up directly behind the lamp.
 await p.evaluate(()=>Object.assign(__game.P,{x:439.5*16,y:211.5*16,vx:0,vy:0}));
 await walk('w',9);await next(5);
 await shot('ward');
 const lengths=[3,2,2,2,3,2,3,2,4,1,2,4];
 for(let step=10;step<=21;step++){
   if(step===11)await stop('linen',1,+compact);
   if(step===15)await stop('homework',1,+compact);
   if(step===16)await train(2);
   if(step===17)await stop('shift',2);
   if(step===18)await stop('fee',2);
   if(step===20){await stop('cart',1,+compact);if(compact)await stop('straggler');
     await approach(true);await shot('seal');await p.tap('#bAtk');
     await p.waitForFunction(()=>__game.P.stats.lostForest.sealed);
   }

   await approach();
   if(step===21)await shot('college');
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
   if(step===14||step===16||step===17)await checkAge(step===14?16:step===16?17:18);
   if(step===17||step===20)await shot('gate'+step);
 }
 assert.ok((await state())[2].college);
 const [x,y,f]=await state();
 assert.equal(f.rescue,compact?'bridge':'straps');assert.match(await p.innerText('#quest'),/Ilsa/);
 assert.ok(f.awakened);assert.equal(Object.keys(f.seen).length,compact?10:9);assert.ok(f.done);assert.equal(x,f.home.x);assert.equal(y,f.home.y);
 assert.ok(assets.length>=8&&assets.every(n=>n===200||n===304));assert.deepEqual(errors,[]);
 await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
 await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started);
 assert.ok((await state())[2].done);
 assert.equal(await p.locator('#forestScene, #opening').count(),0);
 // After a fresh admission the delayed register greeting can claim
 // the screen before a slower WebKit process dispatches the quest tap.
 // Verify Ilsa's offer and decline it before testing the journal.
 await p.waitForSelector('#talk.open');
 assert.deepEqual(await p.evaluate(()=>__game.talkQ()),['ilsa','offer','s1']);
 await p.tap('#cineSkip');
 await p.tap('#talkBtns [data-talk=bye]');
 await p.waitForSelector('#talk.open',{state:'detached'});
 await p.tap('#quest');await p.tap('[data-j=story]');
 assert.match(await p.innerText('#jBody'),/A Name in the Register/);
 await shot('arrival');
 for(const id of ['iven','quill']){
   await p.tap('[data-memory='+id+']');
   await p.waitForSelector('#keeperBook[open]');
   await p.tap('#keeperBook header button');
   await p.waitForSelector('#keeperBook',{state:'detached',timeout:2500});
   assert.ok((await state())[2].college);
   assert.equal(await p.locator('#journal.open').count(),1);
 }
 await p.tap('#jClose');
 // WebKit can complete a tap before dispatching the delegated click.
 // Require the actual close before checking that gameplay resumed.
 await p.waitForSelector('#journal.open',{state:'detached',timeout:2500});
 const pausedAfterJournal=(await state())[3];
 if(pausedAfterJournal){
   const overlays=await p.evaluate(()=>({
     body:document.body.className,cinematic:__game.cineS,
     line:__game.P.stats.lostForest.line,
     open:Array.from(document.querySelectorAll('.open,dialog[open],#metroRide.on'),el=>el.id)
   }));
   console.error('Still paused after journal close',overlays);
   await shot('paused-after-journal');
 }
 assert.equal(pausedAfterJournal,false);
 assert.deepEqual(errors,[]);
 assert.deepEqual(growth.map(m=>m.age),[12,15,16,17,18]);console.table(growth);
 console.log('Forest chapter passed',f.rescue);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
