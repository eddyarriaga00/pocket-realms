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
      window.pack=open=>toggleBag(open,"items");window.walkTo=(x,z)=>{forestPlace(x*T,z*T);renderUsePrompt()};
      window.prepareWalk=()=>{
        const c=P.stats.lostForest.child;
        c.beat=CHILD.findIndex(b=>b.mid==='mark');c.said={cricket:'Pip'};childEnter();
      };
      window.homeAgain=()=>{
        const f=P.stats.lostForest;
        f.away=false;f.child.beat=CHILD.findIndex(b=>b.homeTrail);childEnter();
        f.child.i=1;
        const [x,z]=childBeat().pts[1];walkTo(x,z);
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
  const tap=async label=>{
    console.log(label,await p.locator('#bUse').textContent());
    await p.locator('#bUse').filter({hasText:label}).tap({timeout:7000});
  };
  if(process.argv.includes('--skip')){
    await p.evaluate(()=>homeAgain());
    await tap('Inspect');
    await p.waitForFunction(()=>document.querySelector('#subs').innerText.includes('still knocks'),null,{timeout:7000});
    assert.equal(await p.evaluate(()=>savedRoad().child.i),2);
    assert.equal(await p.evaluate(()=>savedRoad().trapSeen),undefined);
    assert.deepEqual(errors,[]);
    console.log('Untouched walk home passed');
    return;
  }
  await p.evaluate(()=>walkTo(443.65,227.85));
  await p.waitForTimeout(900);
  await p.screenshot({path:'/tmp/reedbank.png'});
  await tap('Inspect');await tap('Cut reeds');
  await p.evaluate(()=>pack(true));
  await p.locator('[data-braid]').tap({timeout:5000});
  await p.screenshot({path:'/tmp/reedpack.png'});
  await p.evaluate(()=>{pack(false);walkTo(440.95,226.15)});
  await tap('Bind');
  assert.equal(await p.evaluate(()=>savedRoad().boundAge),7);
  assert.equal(await p.evaluate(()=>savedRoad().fieldCord),undefined);
  await p.waitForFunction(()=>__game.P.stats.lostForest.cutterCrossed,null,{timeout:60000});
  await p.screenshot({path:'/tmp/reedcross.png'});
  await p.setViewportSize({width:640,height:435});
  await p.evaluate(()=>{leave();walkTo(443.65,227.85)});
  await tap('Cut reeds');await tap('Braid');await tap('Mend');
  const fish=await p.evaluate(()=>__game.P.inv.fish||0);
  await tap('Lift');
  assert.equal(await p.evaluate(()=>__game.P.inv.fish),fish+1);
  assert.equal(await p.evaluate(()=>savedRoad().child.beat),step);
  await p.reload({waitUntil:'domcontentloaded'});
  await p.tap('#start.ready #tapGo');
  await p.waitForTimeout(950);if(await p.isVisible('#enter'))await p.tap('#enter');
  await p.waitForFunction(()=>window.__game?.P?.stats?.lostForest?.trapMended);
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.cutterCrossed),true);
  await p.evaluate(()=>homeAgain());
  await tap('Inspect');
  await p.waitForFunction(()=>document.querySelector('#subs').innerText.includes('muddy boot'),null,{timeout:7000});
  assert.equal(await p.evaluate(()=>savedRoad().child.i),2);
  assert.deepEqual(errors,[]);
  console.log('Pack, crossing, catch and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
