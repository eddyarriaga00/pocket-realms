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
  // Probe the live skeleton. No hooks are included in the shipped build.
  await p.route('**/js/r3d/pose.js*',async route=>{
    const res=await route.fetch();
    await route.fulfill({response:res,body:(await res.text()).replace(
      'reach(ch,s,_pw,env,_ew);',
      'reach(ch,s,_pw,env,_ew);if(env>.5&&s===hand){if(!ha.matrixWorld.elements.every(Number.isFinite))throw Error("Invalid wrist");window.testRig=ch;(window.handForms??=new Set()).add(ch.hookForm)}'
    )});
  });
  await p.route('**/js/game.js*',async route=>{
    const res=await route.fetch();
    await route.fulfill({response:res,body:(await res.text()).replace('window.__game = {','window.rivalTest={rivals,trainSpeed,equip};window.__game = {')});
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
  const steel=process.env.STEEL==='1';
  await p.evaluate(steel=>{
    const g=__game,{P}=g;
    Object.assign(P.stats.lostForest,{age:15,step:11,line:null,seen:{},defeated:true,away:true});
    const n=g.npcs().find(q=>q.id===(steel?'bram':'ilsa'));
    Object.assign(P,{x:n.x+4,y:n.y,iT:80});
    rivalTest.equip(steel?'blade':'fist',true);
  },steel);
  await p.waitForFunction(()=>rivalTest.rivals.ring?.age>1);
  await p.evaluate(()=>{
    const {site}=rivalTest.rivals.ring;
    Object.assign(__game.P,{x:site.x,y:site.y+19});
  });
  await p.waitForFunction(()=>document.querySelector('#bUse').innerText.toLowerCase().includes('step in'));
  await p.screenshot({path:'/tmp/meetpair.png'});
  await p.tap('#bUse');
  await p.waitForFunction(()=>rivalTest.rivals.fighting);
  await p.waitForTimeout(450);
  await p.screenshot({path:'/tmp/fightpair.png'});
  const hp=await p.evaluate(()=>__game.P.hp);
  for(let i=0;i<3;i++){
    if(i===1)await p.setViewportSize({width:640,height:435});
    await p.waitForFunction(()=>rivalTest.rivals.label().includes('Now!'));
    if(i===1){
      assert.equal(await p.innerText('#bCrouch small').then(t=>t.toLowerCase()),'parry');
      await p.tap('#bCrouch');
      if(steel)await p.waitForFunction(()=>{
        const c=__r3.chars.get(__game.P);
        return c.stroke?.form==='parry'&&c.ch.swingCut===3&&c.ch.swingT>.75;
      },null,{timeout:1400});
      await p.waitForFunction(()=>rivalTest.rivals.ring?.counter);
      await p.screenshot({path:'/tmp/counterwide.png'});
    }
    await p.tap('#bAtk');
    await p.waitForTimeout(560);
    assert.equal(await p.evaluate(()=>rivalTest.rivals.ring?.score),i+1);
    if(i===1)await p.screenshot({path:'/tmp/fightwide.png'});
  }
  assert.equal(await p.evaluate(()=>__game.P.hp),hp);
  assert.equal(await p.evaluate(()=>__game.P.stats.footwork?.xp),3);
  if(steel){
    assert.deepEqual(errors,[]);
    console.log('Sword parry, counter and three scored touches passed');
    return;
  }
  await p.evaluate(()=>{for(let i=0;i<15;i++)rivalTest.trainSpeed(1)});
  await p.tap('#bPhone');await p.tap('[data-p=arts]');await p.tap('.speedBook summary');
  await p.tap('[data-school=bolt]');
  assert.equal(await p.evaluate(()=>__game.P.stats.footwork.school),'bolt');
  for(const [width,height] of [[435,640],[640,435]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(400);
    if(!await p.getAttribute('.speedBook','open')&&await p.locator('.speedBook:not([open])').count())await p.tap('.speedBook summary');
    await p.locator('[data-school=bolt]').scrollIntoViewIfNeeded();
    assert.ok(await p.locator('#tabbody').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.screenshot({path:'/tmp/speed'+width+'.png'});
  }
  await p.tap('#bagClose');await p.tap('[data-p=journal]');await p.tap('[data-j=tasks]');
  await p.tap('.rivalBook summary');
  assert.match(await p.innerText('.rivalBook'),/Wins 1/);
  await p.locator('.rivalBook summary').evaluate(el=>el.scrollIntoView({block:'start'}));
  await p.screenshot({path:'/tmp/rivaljournal.png'});
  assert.deepEqual(await p.evaluate(()=>{
    const stats=JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats;
    return [stats.rivals[0].won,stats.footwork.school,stats.footwork.xp];
  }),[1,'bolt',18]);
  const poses=await p.evaluate(()=>Array.from(window.handForms||[]));
  console.log(poses);
  for(const form of ['parry','return','rise'])assert.ok(poses.includes(form),form);
  const samples=await p.evaluate(async()=>{
    const {forms}=await import('/js/eclipse/boxing.js'),{hookPose}=await import('/js/r3d/pose.js');
    const ch=window.testRig,bones=Object.values(ch.bones);
    const rest=bones.map(b=>b.quaternion.clone());
    const reset=()=>bones.forEach((b,i)=>b.quaternion.copy(rest[i]));
    const signatures=[];
    try{
      for(const [name,[side,duration,hit]] of Object.entries(forms)){
        for(const phase of [.12,hit,.7,1]){
          reset();
          hookPose({bones:ch.bones,root:ch.root,hookForm:name,hookT:duration},phase*duration);
          if(!bones.every(b=>Number.isFinite(b.quaternion.length())&&Math.abs(b.quaternion.length()-1)<.001))throw Error(name+' invalid rotation '+bones.map((b,i)=>[b.name,b.quaternion.length(),rest[i].length()]).filter(a=>!(Math.abs(a[1]-1)<.001)).slice(0,6).join(' '));
          if(phase===hit)signatures.push(side+ch.bones['DEF-hand'+side].matrixWorld.elements.slice(12,15).map(n=>n.toFixed(4)).join());
        }
      }
    }finally{reset();ch.root.updateWorldMatrix(true,true)}
    return [new Set(signatures).size,Object.keys(forms).length];
  });
  assert.ok(samples[1]>=14);
  assert.equal(samples[0],samples[1]);
  assert.deepEqual(errors,[]);
  console.log('Autonomous pair, join, three touches, XP and discipline passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
