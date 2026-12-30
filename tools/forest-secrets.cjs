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
      window.leave=()=>{P.stats.lostForest.away=true;renderUsePrompt()};
      window.savedRoad=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.lostForest;
    `});
  });
  await p.goto((process.argv[2]||'http://127.0.0.1:8193')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'));
  await p.evaluate(()=>prepareWalk());
  const step=await p.evaluate(()=>__game.P.stats.lostForest.child.beat);
  for(const [id,x,z] of [['wren',438.35,234.6],['fisher',443.35,220.75],['robin',438.05,211.75]]){
    if(id==='fisher'){
      await p.setViewportSize({width:640,height:435});
      await p.evaluate(()=>walkTo(440.95,226.15));
      await p.locator('#bUse').filter({hasText:'Inspect'}).tap({timeout:7000});
      assert.equal(await p.evaluate(()=>savedRoad().boardSeen),true);
    }
    if(id==='robin'){
      await p.evaluate(()=>{leave();walkTo(440.95,226.15)});
      await p.locator('#bUse').filter({hasText:'Bind'}).tap({timeout:7000});
      assert.equal(await p.evaluate(()=>savedRoad().boardBound),true);
    }
    await p.evaluate(([x,z])=>walkTo(x+.87,z+.88),[x,z]);
    await p.waitForTimeout(5300);
    console.log(id,await p.evaluate(()=>[__game.P.x/16,__game.P.y/16,document.querySelector('#bUse').textContent]));
    await p.screenshot({path:'/tmp/'+id+'.png'});
    await p.locator('#bUse').filter({hasText:'Turn'}).tap({timeout:6000});
    assert.equal(await p.evaluate(id=>savedRoad().birds[id],id),1);
    assert.equal(await p.evaluate(()=>savedRoad().child.beat),step);
    assert.equal(await p.locator('#bUse').filter({hasText:'Turn'}).count(),0);
  }
  await p.reload({waitUntil:'domcontentloaded'});
  await p.tap('#start.ready #tapGo');
  await p.waitForTimeout(950);if(await p.isVisible('#enter'))await p.tap('#enter');
  await p.waitForFunction(()=>window.__game?.P?.stats?.lostForest?.birds?.robin);
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.boardBound),true);
  assert.deepEqual(await p.evaluate(()=>__game.P.stats.lostForest.birds),{wren:1,fisher:1,robin:1});
  await p.evaluate(()=>{
    const f=__game.P.stats.lostForest;
    f.child.done=true;f.step=3;f.away=true;
    walkTo(439.22,235.48);
  });
  await p.locator('#bUse').filter({hasText:'Mend'}).tap({timeout:8000});
  assert.equal(await p.evaluate(()=>savedRoad().birds.wren),2);
  assert.deepEqual(errors,[]);
  console.log('Trail turns, detour and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
