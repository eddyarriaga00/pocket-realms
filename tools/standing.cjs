const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  p.setDefaultTimeout(35000);
  await p.goto((process.argv[2]||'http://127.0.0.1:8198')+'/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#forestScene[open] footer button',{timeout:90000});
  await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
  await p.waitForFunction(()=>window.__r3&&!__game.paused);
  await p.evaluate(()=>{
    const {P}=__game;
    P.lvl=5;P.stats.kills=10;
  });
  await p.tap('#bPhone');await p.tap('[data-p=self]');
  const summary=p.locator('.honours summary');
  await summary.tap();
  assert.match(await summary.innerText(),/Thornblade/);
  assert.ok(await p.isDisabled('[data-honour=warden]'));
  await p.tap('[data-honour=trail]');
  assert.equal(await p.evaluate(()=>__game.P.stats.roadTitle),'trail');
  await p.locator('[data-honour=blade]').scrollIntoViewIfNeeded();
  await p.screenshot({path:'/tmp/titles.png'});
  await p.setViewportSize({width:640,height:435});
  await p.tap('[data-honour=auto]');
  assert.match(await summary.innerText(),/Thornblade/);
  await p.screenshot({path:'/tmp/titles-wide.png'});
  await p.tap('#bagClose');
  if(await p.locator('#ecPause').count())await p.tap('[data-p=resume]');
  await p.evaluate(()=>{
    const {P,room}=__game;
    Object.assign(P.stats.lostForest,{age:15,step:11,line:null,seen:{},defeated:true});
    room.enter({kind:'washHome',o:{type:'chapter',door:{x:440.5*16,y:201.9*16}}});
    const v=room.view();
    Object.assign(P,{x:(v.x+7)*16,y:(v.y+6.5)*16});
  });
  await p.waitForFunction(()=>__r3.nearPeople.some(c=>c.superior==='hero'));
  await p.evaluate(()=>__game.P.stats.roadTitle='none');
  await p.waitForFunction(()=>__r3.nearPeople.length&&__r3.nearPeople.every(c=>!c.superior));
  await p.evaluate(()=>{
    const g=__game,{P,room}=g;
    room.leave();
    P.stats.lostForest.away=true;
    const crew=g.npcs();
    const ilsa=crew.find(n=>n.id==='ilsa'),bram=crew.find(n=>n.id==='bram');
    Object.assign(P,{x:ilsa.x,y:ilsa.y+16,iT:100});
    Object.assign(bram,{x:ilsa.x+15,y:ilsa.y});
  });
  await p.waitForFunction(()=>__r3.nearPeople.some(c=>c.actor.id==='bram'&&c.superior?.actor?.id==='ilsa'));
  const prices=await p.evaluate(()=>{
    const g=__game,{P}=g;
    const n=g.npcs().find(n=>n.id==='kaji');
    Object.assign(P,{x:n.x,y:n.y});
    P.inv.coin=100;
    const buy=()=>document.querySelector('[data-buy=tonic]');
    const quote=()=>Number(buy().querySelector('em').textContent.match(/\d+/)[0]);
    g.openTalk(n,true);
    const normal=quote();
    P.stats.roadTitle='blade';g.openTalk(n,true);
    const offer=quote();
    buy().click();
    return [normal-offer,offer,100-P.inv.coin];
  });
  assert.equal(prices[0],1);assert.equal(prices[1],prices[2]);
  assert.deepEqual(errors,[]);
  console.log('Title selection, automatic rank, locked honors and household recognition passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
