const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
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
      window.prepareWalk=()=>{
        const c=P.stats.lostForest.child;
        c.beat=CHILD.findIndex(b=>b.mid==='mark');c.said={cricket:'Pip'};childEnter();
      };
      window.lastBonds=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.trailBonds;
    `});
  });
  await p.goto((process.argv[2]||'http://127.0.0.1:8193')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'));
  await p.evaluate(()=>{prepareWalk();walkTo(440.8,214)});
  await p.locator('#bUse').filter({hasText:'Wave'}).tap({timeout:6000});
  await p.waitForFunction(()=>document.querySelector('#subs').innerText.includes('I see you'),null,{timeout:6000});
  await p.screenshot({path:'/tmp/age-seven-wave.png'});
  await p.evaluate(()=>{
    const dog=[...__r3.beasts.values()].find(a=>a.cr.root.name==='hound');
    walkTo(441,dog?dog.outer.position.z+1:210);
  });
  for(const [kind,verb] of [['dog','Tap twice'],['cat','Slow blink']]){
    if(kind==='cat'){
      await p.setViewportSize({width:640,height:435});
      await p.evaluate(()=>walkTo(382,226));
    }
    await p.waitForTimeout(5200);
    console.log(kind,await p.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.P.stats.trailBonds,__r3.trailFriend?.route[1],document.querySelector('#bUse').textContent]));
    const button=p.locator('#bUse').filter({hasText:verb});
    await button.tap({timeout:7000});
    assert.equal(await p.evaluate(k=>lastBonds()[k].metAt,kind),7);
    assert.equal(await button.count(),0);
    await p.screenshot({path:'/tmp/friend-'+kind+'.png'});
  }
  await p.evaluate(()=>walkTo(441,209));
  await p.locator('#bUse').filter({hasText:'Tap twice'}).tap({timeout:10000});
  assert.equal(await p.evaluate(()=>lastBonds().dog.returns),1);
  await p.waitForFunction(()=>[...__r3.beasts.keys()].some(a=>a.name==='Forest stag'));
  await p.evaluate(()=>{
    const deer=[...__r3.beasts].find(([a])=>a.name==='Forest stag')[1].outer.position;
    walkTo(deer.x-4,deer.z);
  });
  await p.tap('#bCrouch');
  await p.waitForTimeout(800);console.log('Stag',await p.evaluate(()=>[__game.P.stance,__game.P.atkT,__game.P.x/16,__game.P.y/16,[...__r3.beasts].find(([a])=>a.name==='Forest stag')?.[1].outer.position.toArray()]));
  await p.waitForFunction(()=>__game.P.stats.trailBonds.deer?.known,null,{timeout:11000});
  await p.tap('#bCrouch');
  assert.equal(await p.evaluate(()=>lastBonds().deer.known),true);
  await p.evaluate(()=>walkTo(441.5,206.7));
  await p.locator('#bUse').filter({hasText:'Stand straight'}).tap({timeout:5000});
  await p.waitForFunction(()=>document.querySelector('#forestScene p')?.textContent.includes('Pip'));
  await p.reload({waitUntil:'domcontentloaded'});
  await p.tap('#start.ready #tapGo');
  await p.waitForTimeout(950);if(await p.isVisible('#enter'))await p.tap('#enter');
  await p.waitForFunction(()=>window.__game?.P?.stats?.trailBonds?.cat);
  const saved=await p.evaluate(()=>[__game.P.stats.trailBonds.dog.returns,__game.P.stats.trailBonds.deer.known,__game.P.stats.lostForest.child.waved]);
  assert.deepEqual(saved,[1,true,true]);
  assert.deepEqual(errors,[]);
  console.log('Wave, animal greetings, saved reunion and post priority passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
