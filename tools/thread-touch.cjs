const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  if(process.env.FOCUS)await p.addInitScript(()=>localStorage.setItem('pocketrealms.focusHud','1'));
  const errors=[],voices=[];
  p.on('request',r=>{if(r.url().includes('/sounds/voice/'))voices.push(r.url().split('/').pop())});
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.supper=age=>{
        if(${!!process.env.PETS})P.stats.trailBonds={cat:{adopted:true,order:'home',signal:'blink'},dog:{adopted:true,order:'follow',signal:'tap'}};
        const c=P.stats.lostForest.child;
        if(age===12&&${!!process.env.CARE})Object.assign(c.said??={},{turnedCup:true,sharedDaikon:true});
        c.beat=CHILD.findIndex(b=>b.mid==='tea'&&b.age===age);
        childEnter();if(age===12&&CH.el)throw Error("Elias is already baking inside");forestPlace(440.5*T,203.3*T);renderUsePrompt();
      };
      window.savedMeal=()=>{
        const c=recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.lostForest.child;
        return [c.said.turnedCup,c.said.sharedDaikon];
      };
      window.savedAge=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.lostForest.child.threadAge;
    `});
  });
  p.setDefaultTimeout(15000);
  await p.goto((process.env.BASE||'http://127.0.0.1:8197')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in',{timeout:90000});await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'),null,{timeout:60000});
  const age=Number(process.env.AGE||7);
  if(age===12||process.env.WIDE)await p.setViewportSize({width:640,height:435});
  await p.evaluate(age=>supper(age),age);
  await p.locator('#bUse').filter({hasText:age===7?'Go in':'Come in'}).tap();
  for(let i=0;i<2;i++){
    if(i)await p.locator('#bUse').filter({hasText:'Walk'}).tap();
    await p.waitForSelector('#forestScene[open]');
    await p.waitForTimeout(900);
    if(i===1&&process.env.PETS){
      await p.waitForTimeout(1300);
      await p.screenshot({path:'/tmp/arrival-'+age+'.png'});
    }
    if(process.env.FOCUS){
      const line=await p.locator('#forestScene p').boundingBox();
      assert.ok(line.y>0&&line.y<190,'supper introduction');
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/supper'+i+'.jpg'});
    }
    await p.locator('#forestScene footer button').first().tap();
  }
  await p.waitForSelector('.teaLive');
  console.log('At table',age);
  async function heard(key){
    await p.waitForSelector('.teaLive:not(.reading)');
    assert.ok(voices.includes(key+'.mp3'),key+' missing from '+voices.join(', '));
  }
  await heard('table-mine');
  assert.match(await p.innerText('.cg-say'),/blue line/);
  if(process.env.FOCUS){
    for(const width of [435,640]){
      await p.setViewportSize({width,height:1075-width});await p.waitForTimeout(450);
      const line=await p.locator('.cg-say').boundingBox(),bar=await p.locator('.cg-foot').boundingBox();
      assert.ok(line.y>=0&&line.y<100&&line.y+line.height<=bar.y,'tea caption');
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/tea'+width+'.jpg'});
    }
  }
  if(process.env.PETS){
    await p.waitForFunction(()=>__game.room.view().L.house.pets?.greeting);
    await p.screenshot({path:'/tmp/tea-pets.png'});
  }
  const care=!!process.env.CARE;
  if(age===7&&care){
    await p.tap('.teaLive .cg-foot button:first-child');
    await p.waitForTimeout(600);
    await p.screenshot({path:'/tmp/meal-'+p.viewportSize().width+'.png'});
    await heard('table-chip');
    await p.tap('.teaLive .cg-foot button:nth-child(2)');
    assert.deepEqual(await p.evaluate(()=>savedMeal()),[true,true]);
    await p.waitForTimeout(560);
    await p.screenshot({path:'/tmp/dish-'+p.viewportSize().width+'.png'});
    await heard('table-slice');
  }else assert.equal(await p.locator('.teaLive .cg-foot button').count(),age===7?3:1);
  for(let i=0;i<2;i++){
    await p.evaluate(()=>document.querySelector('.mk-hold').dispatchEvent(new PointerEvent('pointerdown')));
    await p.waitForFunction(i=>__tea.lv[i]>.76,i);
    await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup')));
    await heard(!i?'table-yours':age===7?'table-even':'table-kneading');
  }
  const tap=text=>p.getByRole('button',{name:text,exact:true}).tap();
  await tap('Tug the thread');await heard('lamp-again');await tap('Tug again');
  await p.waitForTimeout(1300);
  if(age===12)assert.equal(await p.evaluate(()=>savedAge()),undefined);
  await p.waitForFunction(()=>document.querySelector('.cg-foot button')?.textContent==='Once more');
  assert.equal(await p.evaluate(()=>savedAge()),age);
  assert.equal(await p.locator('.teaLive svg').count(),0);
  await p.waitForFunction(()=>__r3.scene.getObjectByName('Supper thread')?.visible);
  await p.screenshot({path:'/tmp/thread-'+age+'.png'});
  await heard('lamp-good');await tap('Once more');await heard('lamp-again');await tap('Continue');
  await p.waitForSelector('#forestScene');
  if(care&&age===7){
    await p.waitForTimeout(1200);
    assert.match(await p.innerText('#forestScene'),/already turned the chipped side away/);
    await p.reload({waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.child?.said?.turnedCup,null,{timeout:60000});
    assert.deepEqual(await p.evaluate(()=>savedMeal()),[true,true]);
  }
  if(care&&age===12){
    await p.waitForTimeout(1500);
    assert.match(await p.innerText('#forestScene'),/Seven years old/);
    assert.match(await p.textContent('#forestScene'),/a whole round of daikon/);
    await p.screenshot({path:'/tmp/return-meal.png'});
  }
  assert.deepEqual(errors,[]);
  console.log('Two cups, answer, save, repeat and leave passed',age);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
