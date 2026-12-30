const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const compact of [false,true]){
   const p=await browser.newPage({viewport:compact?{width:320,height:568}:{width:440,height:956},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(8000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   // The long traversal checks branches and artwork. Test the actual clock separately.
   await p.route('**/js/line-time.js',r=>r.fulfill({contentType:'text/javascript',body:'export const lineSeconds=()=>0'}));
   await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/forest.html');
   const state=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
   const tap=label=>p.locator('#actions button').filter({hasText:label}).first().tap();
   const shot=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'/tmp/eclipse-'+name+'.png',scale:'css'});};
   const go=async target=>p.evaluate(target=>{
     for(let n=0;n<175;n++){
       const s=JSON.parse(render_game_to_text());
       if(s.page===target||s.scene===target)return;
       const buttons=document.querySelectorAll('#actions > button');
       if(!buttons.length)break;
       buttons[s.page==='choice'?buttons.length-1:0].click();
     }
     throw Error('Did not reach '+target);
   },target);
   await p.evaluate(()=>localStorage.setItem('test-realms-campaign','keep'));
   await tap('Standard');
   await p.evaluate(()=>{for(let i=0;i<9;i++)document.querySelector('#actions button').click()});
   await p.tap('#actions summary');
   await tap('Why do we still');
   assert.match(await p.locator('article p').innerText(),/boots/);
   await tap('Back to the conversation');
   await p.tap('#recap');
   assert.match(await p.locator('#pages').innerText(),/Why do we still/);
   assert.doesNotMatch(await p.locator('#pages').innerText(),/Elias is dead/);
   await p.tap('#history button');
   assert.equal((await state()).beat,9);
   await go('cut');await shot('cut'+compact);
   const box=await p.locator('canvas').boundingBox();
   await p.mouse.move(box.x+box.width*.2,box.y+box.height*.71);await p.mouse.down();
   await p.mouse.move(box.x+box.width*.8,box.y+box.height*.34,{steps:6});await p.mouse.up();
   assert.equal((await state()).awake,true);
   await go(6);await go('choice');await tap('Study loads');await tap('Continue');await tap('Continue');
   assert.equal((await state()).age,12);
   await tap('Hunt');await tap('cut');await tap('cut');
   await shot('danger'+compact);await tap('fatal');
   assert.equal((await state()).drop,3);
   await p.reload();await tap('Resume');await tap('Leave the pouch');
   await tap('Recover pouch');assert.equal((await state()).herbs,3);
   await tap('Hunt');await tap('Guard');await tap('cut');await tap('Guard');await tap('Guard');
   assert.equal((await state()).level,'2');
   await tap('Return');await tap('Advance to age 15');assert.equal((await state()).age,15);
   await go(7);await go('choice');await tap('Cut their pack straps');
   await p.waitForSelector('canvas[data-picture=roots]');await go(9);
   await p.tap('#recap');
   assert.match(await p.locator('#pages').textContent(),/Cut their pack straps/);
   await p.tap('#history button');
   await shot('city'+compact);
   await go(11);assert.equal((await state()).age,18);
   await go(13);
   const key='pocketrealms.eclipse.preview.v1';
   await p.evaluate(key=>{
     const save=JSON.parse(localStorage.getItem(key));
     Object.assign(save.run,{scene:12,beat:15,finished:true});
     localStorage.setItem(key,JSON.stringify(save));
   },key);
   await p.reload();await tap('Resume');
   assert.equal((await state()).scene,13);
   await go('choice');await tap(compact?'Ask Niko':'Ask Mara');
   await go('choice');await p.tap('#actions summary');await tap('Inspect the hinge');
   await tap('Back to the conversation');
   await tap(compact?'Cut the hinge':'Cut through the names');
   await go('cut');await shot('binding'+compact);
   await p.reload();await tap('Resume');await tap('Sever the binding');
   assert.equal((await state()).level,'2');
   await go('end');await shot('college'+compact);
   assert.match(await p.locator('article p').innerText(),compact?/twenty-nine names/:/way back/);
   assert.equal((await state()).flags.record,'quiet');
   await p.tap('#menu');await tap('Start over');await tap('Clear');
   await tap('Hardcore');await tap('Begin Hardcore');await go(3);
   await go(6);await go('choice');await tap('Study healing');await tap('Continue');await tap('Continue');
   await tap('Hunt');await tap('cut');await tap('cut');await tap('fatal');await p.reload();
   assert.equal((await state()).memorials,1);
   assert.equal((await state()).mode,undefined);
   assert.equal(await p.evaluate(()=>localStorage.getItem('test-realms-campaign')),'keep');
   assert.deepEqual(errors,[]);
   console.log(compact?'Compact':'Tall','gesture, two studies, hunt, drop, reload, recovery, level, ages, college and memorial passed');
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
