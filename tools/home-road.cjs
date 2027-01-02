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
      window.prepareWalk=()=>{
        const c=P.stats.lostForest.child;
        c.beat=CHILD.findIndex(b=>b.mid==='mark');c.said={cricket:'Pip'};childEnter();
      };
      window.returnAtTwelve=()=>{
        const c=P.stats.lostForest.child;
        c.beat=CHILD.findIndex(b=>b.homeTrail);childEnter();
        c.i=2;walkTo(440.5,216.5);
      };
      window.closeCall=()=>{CH.t=7;walkTo(441.4,206.8)};
      window.trailCall=()=>G3.greetTraveler('Reed cutter','The cut reeds whistle.',1);
      window.savedRoad=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.lostForest;
    `});
  });
  await p.goto((process.argv[2]||'http://127.0.0.1:8193')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'));
  const loose=process.argv.includes('--loose');
  if(loose)await p.setViewportSize({width:640,height:435});
  await p.evaluate(()=>{prepareWalk();walkTo(440.5,216.8)});
  const tap=text=>p.locator('#bUse').filter({hasText:text}).tap({timeout:9000});
  await tap('Look');
  await p.locator('#forestScene footer button').nth(loose?1:0).tap();
  if(!loose){
    await p.waitForFunction(()=>__game.G3.deed?.swing>.68);
    await p.tap('#handWork');
    await p.waitForFunction(()=>__game.G3.deed?.id==='tuck');
    await p.keyboard.down('Space');
    try{await p.waitForSelector('#workStage',{state:'detached',timeout:9000})}
    finally{await p.keyboard.up('Space')}
  }
  await p.waitForFunction(()=>savedRoad().child.said.banner);
  assert.equal(await p.evaluate(()=>savedRoad().child.said.banner),loose?'loose':'tuck');
  await p.evaluate(()=>walkTo(440.5,220));
  await p.waitForTimeout(1600);
  await p.screenshot({path:'/tmp/banner-'+(loose?'loose':'tuck')+'.png'});
  assert.equal(await p.locator('#toast.on').filter({hasText:'Reed cutter'}).count(),0);
  await p.evaluate(()=>closeCall());
  await p.waitForFunction(()=>document.querySelector('#storyHint')?.innerText.includes('seventh mark'));
  await p.waitForFunction(()=>document.querySelector('#subs').innerText.includes('Both heels'));
  assert.equal(await p.evaluate(()=>trailCall()),false,'Traveler interrupted Elias');
  assert.equal(await p.locator('#subs .passer').count(),0);
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('#subs .line:last-child')).opacity==='1');
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/call-'+(loose?'wide':'tall')+'.png'});
  // Let the subtitle expire naturally. The next traveler can speak again.
  await p.waitForFunction(()=>!document.querySelector('#subs .line, #siteBanner, #toast.on')&&trailCall());
  await p.locator('#subs .passer').waitFor();
  await p.evaluate(()=>returnAtTwelve());
  await tap('Inspect');
  await p.waitForFunction(word=>document.querySelector('#subs').innerText.includes(word),loose?'You left it loose':'Your fold is still there');
  assert.equal(await p.locator('#subs .passer').count(),0,'Ambient caption persisted over memory');
  assert.deepEqual(errors,[]);
  console.log('Seven to twelve, post greeting and banner',loose?'loose':'tucked','passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
