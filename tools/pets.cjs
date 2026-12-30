const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.walkTo=(x,z)=>{forestPlace(x*T,z*T);renderUsePrompt()};
      window.prepareWalk=()=>{P.inv.cooked=2;
        const c=P.stats.lostForest.child;
        c.beat=CHILD.findIndex(b=>b.mid==='mark');c.said={cricket:'Pip'};childEnter();
      };
      window.lastBonds=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.trailBonds;
    `});
  });
  p.setDefaultTimeout(18000);
  await p.goto((process.argv[2]||'http://127.0.0.1:8193')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in',{timeout:90000});await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'),null,{timeout:60000});
  const act=k=>p.tap('[data-act="'+k+'"]');
  const pets=async()=>{await p.tap('#bPhone');await p.tap('[data-p=pets]')};
  const use=text=>p.locator('#bUse').filter({hasText:text}).tap();
  await p.evaluate(()=>{prepareWalk();walkTo(441,209)});
  for(const k of ['dog','cat']){
    if(k==='cat'){
      await p.setViewportSize({width:640,height:435});
      await p.evaluate(()=>walkTo(382,226));
    }
    await p.waitForFunction(k=>__r3.nearbyPets[k],k);
    await use(k==='dog'?'Tap twice':'Slow blink');
    await use('Befriend');await act('adopt');
    console.log('Adopted',k);
    await p.tap('#bCrouch');await use('Care');
    await p.fill('.petBook input',k==='dog'?'Rowan':'Moss');
    await p.tap('.petBook form button');
    await p.waitForTimeout(400);
    await p.screenshot({path:'/tmp/pet-'+k+'.png'});
    await act('feed');
    await pets();
    assert.ok(await p.isDisabled('[data-act=feed]'));
    await act('brush');
    await use('Care');await act('pet');
    await use('Care');await act('play');
    await p.waitForTimeout(3200);
    await pets();await act('trick');
    await p.waitForTimeout(1250);
    await p.screenshot({path:'/tmp/trick-'+k+'.png'});
    await pets();await act('stay');
    assert.equal(await p.evaluate(k=>lastBonds()[k].order,k),'stay');
    await p.tap('#bCrouch');
    await p.evaluate(()=>walkTo(440.5,235));
    await p.waitForTimeout(600);
    await pets();await act(k);await act('follow');
    await p.waitForFunction(k=>__r3.nearbyPets[k],k);
    await p.screenshot({path:'/tmp/follow-'+k+'.png'});
    assert.equal(await p.evaluate(k=>lastBonds()[k].affection,k),4);
  }
  assert.equal(await p.evaluate(()=>__game.P.inv.cooked),0);
  // Stage a later bond to exercise the unlock without skipping the daily limit.
  const berries=await p.evaluate(()=>{__game.P.stats.trailBonds.cat.affection=12;return __game.P.inv.berry||0});
  await pets();await act('find');
  assert.equal(await p.evaluate(()=>__game.P.inv.berry),berries+2);
  await pets();assert.ok(await p.isDisabled('[data-act=find]'));
  await act('home');
  assert.equal(await p.evaluate(()=>lastBonds().cat.order),'home');
  await pets();await act('cat');await act('follow');
  await p.reload();await p.tap('#start.ready #tapGo');
  await p.waitForFunction(()=>window.__game?.P?.stats?.trailBonds?.cat?.adopted,null,{timeout:60000});
  const saved=await p.evaluate(()=>__game.P.stats.trailBonds);
  assert.deepEqual([saved.dog.name,saved.cat.name,saved.dog.order,saved.cat.order],['Rowan','Moss','home','follow']);
  assert.deepEqual(errors,[]);
  console.log('Both adoptions, rename, feeding, brush, pet, play, stay, recall and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
