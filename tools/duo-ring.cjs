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
  await p.route('**/js/game.js*',async route=>{
    const res=await route.fetch();
    await route.fulfill({response:res,body:(await res.text()).replace('window.__game = {','window.ringTest={mkEnemy,get enemies(){return enemies},doAttack,dash};window.__game = {')});
  });
  await p.goto((process.argv[2]||'http://127.0.0.1:8198')+'/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#forestScene[open] footer button',{timeout:90000});
  await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
  await p.waitForFunction(()=>window.__r3&&!__game.paused);
  await p.evaluate(()=>{
    const {P}=__game;
    P.lvl=5;P.stats.kills=10;
  });
  for(const id of ['ilsa','bram']){
    if(id==='bram')await p.setViewportSize({width:640,height:435});
    await p.evaluate(id=>{
      const g=__game,{P}=g;
      Object.assign(P.stats.lostForest,{age:15,step:11,line:null,seen:{},defeated:true,away:true});
      const n=g.npcs().find(q=>q.id===id);
      Object.assign(P,{x:n.x+4,y:n.y,iT:80});
      g.openTalk(n);
    },id);
    await p.waitForTimeout(800);
    await p.screenshot({path:'/tmp/'+id+'start.png'});
    await p.tap('[data-talk=practice]',{timeout:4500});
    await p.waitForTimeout(1100);
    await p.screenshot({path:'/tmp/'+id+'ring.png'});
    assert.ok(await p.locator('#roadRing').isVisible());
    const buttons=p.locator('#roadRing nav button');
    for(const [i,choice] of (id==='bram'?[0,0,0]:[0,1]).entries()){
      await buttons.nth(choice).tap();
      await p.waitForTimeout(900);
      await p.screenshot({path:'/tmp/'+id+'strike'+i+'.png'});
      await buttons.first().waitFor({timeout:10000});
      if(i===(id==='bram'?2:1))assert.match(await p.innerText('#roadRing p'),/Rin wins/);
      await buttons.first().tap();
    }
    await p.waitForFunction(()=>!__game.paused);
  }
  await p.evaluate(()=>__game.openTalk(__game.npcs().find(n=>n.id==='bram')));
  await p.tap('[data-talk=practice]');
  await p.tap('#roadRing header button');
  await p.waitForFunction(()=>!__game.paused&&!document.querySelector('#roadRing'));
  await p.tap('#bPhone');await p.tap('[data-p=arts]');
  await p.tap('[data-stance=fist]');
  assert.equal(await p.evaluate(()=>__game.P.wep),'fist');
  await p.tap('[data-stance=blade]');
  assert.equal(await p.evaluate(()=>__game.P.wep),'blade');
  await p.tap('#bagClose');
  if(await p.locator('#ecPause').count())await p.tap('[data-p=resume]');
  const result=await p.evaluate(()=>{
    const {P}=__game,{mkEnemy,enemies,doAttack,dash}=ringTest;
    const foe=mkEnemy('wolf',P.x+16,P.y);
    Object.assign(foe,{state:'lunge',la:Math.PI,st:.3,hp:10000,fade:1});
    enemies.unshift(foe);
    Object.assign(P,{target:foe,angle:0,stam:100,dashCd:.65});
    doAttack();
    const counter=foe.state==='recover'&&P.dashCd<=.12;
    doAttack();P.dashCd=0;dash();
    return [counter,P.dashCd];
  });
  assert.deepEqual(result,[true,.22]);
  assert.deepEqual(errors,[]);
  console.log('Practice, return and weapon switching passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
