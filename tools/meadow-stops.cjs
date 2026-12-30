const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.walkTo=(x,z)=>{forestPlace(x*T,z*T);renderUsePrompt()};
      window.leave=()=>{P.stats.lostForest.away=true;renderUsePrompt()};
      window.nextDay=()=>{clock.day++;renderUsePrompt()};
      window.savedRoad=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.lostForest;
    `});
  });
  await p.goto((process.argv[2]||process.env.BASE||'http://127.0.0.1:8193')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'));
  const tap=async label=>{await p.locator('#bUse').filter({hasText:label}).tap({timeout:30000})};
  const beat=await p.evaluate(()=>__game.P.stats.lostForest.child.i);

  await p.evaluate(()=>walkTo(447.4,249.6));
  await p.locator('#useMore button').filter({hasText:'Listen'}).waitFor({timeout:30000});
  await tap('Set upright');
  assert.equal(await p.evaluate(()=>savedRoad().meadow.comb),'held');
  await p.evaluate(()=>walkTo(432.5,254.45));
  await p.locator('#bUse').filter({hasText:'Leave comb'}).waitFor({timeout:30000});
  await p.locator('#useMore button').filter({hasText:'Eat comb'}).waitFor({timeout:30000});
  await p.locator('#useMore button').filter({hasText:'Listen'}).waitFor({timeout:30000});
  await tap('Leave comb');
  assert.equal(await p.evaluate(()=>savedRoad().meadow.age),7);
  assert.equal(await p.evaluate(()=>savedRoad().child.i),beat);
  await tap('Listen');

  await p.reload({waitUntil:'domcontentloaded'});
  await p.tap('#start.ready #tapGo');
  await p.waitForTimeout(950);if(await p.isVisible('#enter'))await p.tap('#enter');
  await p.waitForFunction(()=>window.__game?.P?.stats?.lostForest?.meadow);
  await p.waitForSelector('#boot',{state:'hidden'});
  await p.setViewportSize({width:640,height:435});
  const berries=await p.evaluate(()=>__game.P.inv.berry||0);
  await p.evaluate(()=>{leave();nextDay();walkTo(432.5,254.45)});
  await tap('Unwrap');
  assert.equal(await p.evaluate(()=>__game.P.inv.berry),berries+3);
  await p.evaluate(()=>walkTo(447.4,249.6));
  await tap('Look back');
  assert.equal(await p.evaluate(()=>savedRoad().meadow.back),true);
  assert.equal(await p.evaluate(()=>savedRoad().meadow.paid),true);
  assert.deepEqual(errors,[]);
  console.log('Hunt, roaming, choice and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
