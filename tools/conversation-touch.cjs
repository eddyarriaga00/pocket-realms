const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function standalone(){
 const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const focus=!!process.env.FOCUS;
  if(focus)await p.addInitScript(()=>localStorage.setItem('pocketrealms.focusHud','1'));
  p.setDefaultTimeout(120000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.text().includes('Game frame failed')){errors.push(m.text());console.error(m.text())}});
  await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
  await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html?canon');
  await p.tap('#start.ready #tapGo');
  await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');
  await require('./read-intro.cjs')(p);
  await p.waitForSelector('#chronicle',{state:'detached'});
  p.setDefaultTimeout(24000);
  await p.evaluate(()=>{
    // Start at supper. The outdoor Recall prompt now starts a walk, not a room transition.
    Object.assign(__game.P.stats.lostForest,{age:12,child:null,line:null,step:1,supperWalk:'back',seen:{waking:true,reach:true,banners:true}});
    Object.assign(__game.P,{x:440.5*16,y:201.9*16});
  });
  const tap=async text=>{
    try{await p.locator('#bUse,#useMore [data-um]').filter({hasText:text}).first().tap()}
    catch(e){console.log(await p.locator('#quest,#bUse,#useMore').allTextContents(),await p.locator('#useMore').innerHTML());throw e}
  };
  await p.evaluate(()=>__game.room.enter({kind:'keeperHome',o:{type:'chapter',door:{x:440.5*16,y:201.9*16}}}));
  await p.waitForFunction(()=>__game.room.view()?.L.house?.people.length);
  const approach=async()=>p.evaluate(()=>{
    const r=__game.room.view(),el=r.L.house.people[0];
    Object.assign(__game.P,{x:(r.x+el.x+.7)*16,y:(r.y+el.z)*16});
  });
  await approach();await tap('Chat');
  const click=async t=>{
    await p.locator('#fireside button').filter({hasText:t}).first().tap();
    // A spoken answer is said by the hero before it takes effect.
    await p.waitForFunction(()=>document.querySelector('#fireside strong')?.textContent!=='You');
  };
  await p.waitForSelector('#fireside');
  assert.equal(await p.textContent('#fireside strong'),'Elias');
  for(const [width,height] of [[435,640],[640,435]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(400);
    assert(await p.evaluate(()=>{const d=document.querySelector('#fireside'),r=d.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth}));
    if(focus)assert.ok(await p.evaluate(()=>{
      const d=document.querySelector('#fireside');
      const line=d.querySelector('p').getBoundingClientRect();
      const choices=d.querySelector('section').getBoundingClientRect();
      return line.top<innerHeight*.25&&line.bottom<=choices.top&&choices.bottom<=innerHeight&&
        d.querySelector('section').clientHeight>=44;
    }));
    await p.screenshot({path:(process.env.SHOTS||'/tmp')+'/fireside'+width+'.jpg'});
  }
  await click('Blunt knife');await click('Who else');await click('Leave');
  await p.waitForSelector('#fireside',{state:'detached'});
  await approach();await tap('Chat');await click('Go on');
  assert.match(await p.textContent('#fireside p'),/flour/);
  await click('I believe');await click('Keep it private');await click('between us');
  await click('Leave');await p.waitForSelector('#fireside',{state:'detached'});
  assert.deepEqual(await p.evaluate(()=>{const f=__game.P.stats.lostForest;return [f.step,f.conversations.Elias.tales[0].end]}),[1,0]);
  assert.equal(await p.evaluate(()=>__game.paused),false);
  await approach();await tap('Chat');await click('If we get lost');await click('Hold a light');
  assert.match(await p.textContent('#fireside p'),/High as I can/);
  await click('Leave');await p.waitForSelector('#fireside',{state:'detached'});
  await approach();await tap('Chat');await click('About my advice');
  assert.match(await p.textContent('#fireside p'),/hook/);
  await click('I should have listened');await click('Leave');
  await p.waitForSelector('#fireside',{state:'detached'});
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.conversations.Elias.advice.favor),true);
  await p.evaluate(()=>{__game.room.leave();__game.P.stats.lostForest.away=true});await p.waitForTimeout(1200);
  await p.evaluate(()=>{const g=__game;const n=g.npcs().find(n=>n.id==='pell');Object.assign(g.P,{x:n.x,y:n.y+16});g.openTalk(n)});
  if(focus){
    const box=await p.locator('#talkText').boundingBox();
    assert.ok(box&&box.y<150);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/pell.jpg'});
  }
  await p.tap('#talkBtns [data-talk=chat]');
  await p.waitForSelector('#fireside');
  assert.equal(await p.textContent('#fireside strong'),'Pell');
  await click('How are you');assert.match(await p.textContent('#fireside p'),/Hungry/);
  await click('Leave');await p.waitForSelector('#fireside',{state:'detached'});
  assert.deepEqual(errors,[]);
  console.log('Conversation touch passed');
 }finally{await browser.close()}
}
standalone().catch(e=>{console.error(e);process.exitCode=1});
