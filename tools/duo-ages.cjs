const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 const stops=[[18,414.5,196.5,'Collect'],[13,418.2,196.5,'Mend'],[14,415,205.5,'Trace'],
   [15,416.6,199.7,'Unfold'],[16,416.6,199.7,'Study'],[17,414.5,196.5,'Check']];
 try{
 for(const [age,x,z,verb] of stops){
  if(process.env.AGE&&age!==Number(process.env.AGE))continue;
  const p=await browser.newPage({viewport:age%2?{width:382,height:580}:{width:640,height:435},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.goto((process.argv[2]||'http://127.0.0.1:8198')+'/play.html',{waitUntil:'domcontentloaded'});
  await p.tap('#start.ready #tapGo');
  assert.equal(await p.inputValue('#storyStart'),'child');
  await p.selectOption('#storyStart','age'+age);
  await p.tap('#pickOutfits');
  await p.tap('[data-hero="5"]');
  assert.match(await p.getAttribute('[data-hero="5"] img','src'),new RegExp('age-'+(age<15?12:age)+'-5.webp'));
  if(age===17){p.once('dialog',d=>d.accept());await p.tap('#difficulty')}
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/picker'+age+'.jpg'});
  await p.tap('#enter');
  await p.waitForFunction(()=>window.__r3?.camera&&window.__game?.P.stats.lostForest&&!__game.paused,null,{timeout:60000});
  await p.waitForTimeout(1200);
  const state=await p.evaluate(()=>{
    const {P,blk}=__game,f=P.stats.lostForest;
    return [f.age,f.mode,!!f.runId,!!blk(P.x/16,P.y/16),P.name,document.querySelector('#quest').innerText,
      JSON.parse(localStorage['pocketrealms.save.v2']).stats.lostForest.age];
  });
  console.log(age,state);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/ward'+age+'.jpg'});
  assert.deepEqual(state.slice(0,5),[age,age===17?'hardcore':'standard',age===17,false,'Seren']);
  assert.equal(state[6],age);
  await p.tap('#bPhone');
  await p.tap('[data-p=guide]');
  await p.tap('.trailHelp .guideRecall summary');
  const memory=await p.innerText('.trailHelp .guideRecall p');
  assert.match(memory,({13:/bench/,14:/marks around/,15:/decide/,16:/share a desk/,17:/keeping watch/,18:/wages/})[age]);
  assert.doesNotMatch(memory,/thumbprint|bridge|fever root|seven posts|carved|third bell/);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/context'+age+'.png'});
  await p.tap('.trailHelp [data-p=back]');
  await p.tap('[data-p=journal]');
  await p.waitForSelector('#journal #jBody .jentry');
  const journal=await p.innerText('#jBody');
  assert.ok(journal.includes('Started at '+age)||journal.includes('STARTED AT '+age));
  assert.doesNotMatch(journal,/✓ Find the wayside lamp/);
  if(process.env.SHOTS){
    await p.waitForTimeout(450);
    await p.screenshot({path:process.env.SHOTS+'/journal'+age+'.jpg'});
  }
  await p.tap('#jClose');
  await p.tap('[data-p=resume]');
  assert.ok(state[5].length);
  await p.evaluate(([x,z])=>Object.assign(__game.P,{x:x*16,y:z*16}),[x,z]);
  await p.locator('#bUse,#useMore button').filter({hasText:verb}).first().tap({timeout:7000});
  await p.waitForSelector('#forestScene[open] footer button',{timeout:8000});
  if(age===13 || age===17 || age===18){
    const previous=await p.evaluate(()=>__game.P.stats.lostForest.runId);
    await p.reload({waitUntil:'domcontentloaded'});
    await p.waitForSelector('#start.ready #tapGo');
    assert.match(await p.textContent('#contSub'),new RegExp('Age '+age));
    await p.tap('#tapGo');
    await p.waitForSelector('#forestScene[open] footer button',{timeout:45000});
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.runId),previous);
    if(age===13){
      await p.locator('#forestScene footer button').first().tap();
      await p.locator('#forestScene footer button').first().tap();
      await p.waitForFunction(()=>__game.P.stats.lostForest.age===14,null,{timeout:5000});
      await p.reload({waitUntil:'domcontentloaded'});
      await p.tap('#start.ready #tapGo');
      await p.waitForFunction(()=>window.__r3?.camera&&window.__game&&!__game.paused,null,{timeout:45000});
      await p.tap('#bPhone');
      await p.tap('[data-p=guide]');
      await p.tap('.trailHelp .guideRecall summary');
      assert.match(await p.innerText('.trailHelp .guideRecall p'),/second grip/);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/handle.png'});
    }
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
