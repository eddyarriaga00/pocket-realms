const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
  const compact=!!process.env.COMPACT;
  const p=await b.newPage({viewport:compact?{width:320,height:568}:{width:440,height:956},isMobile:true,hasTouch:true,deviceScaleFactor:3,serviceWorkers:'block'});
  p.setDefaultTimeout(25000);
  const errors=[],loaded=new Set();
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.on('console',m=>{if(/failed|unavailable|error/i.test(m.text()))console.log(m.text().slice(0,170))});
  p.on('response',r=>{if(r.url().includes('/eclipse/')&&r.ok())loaded.add(r.url().split('/').pop())});
  const shot=async key=>{await p.waitForTimeout(800);await p.screenshot({path:'/tmp/keeper-'+key+'.png',scale:'css'})};
  const move=async(x,z)=>p.evaluate(([x,z])=>Object.assign(__game.P,{x:16*x,y:16*z,vx:0,vy:0})&&true,[x,z]);
  const state=()=>p.evaluate(()=>__game.P.stats.lostForest);
  const resume=async()=>{await p.reload();await p.tap('#start.ready #tapGo');await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started)};
  const speak=async name=>{
    await p.waitForFunction(n=>document.querySelector('#bUse').ariaLabel.includes(n),name);
    await p.tap('#bUse');await p.waitForSelector('#keeperBook[open]');
    assert.ok(await p.evaluate(()=>__game.paused));
  };
  const close=()=>p.tap('#keeperBook header button');
  await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  for(let i=0;i<4;i++)await p.locator('#forestScene button').first().tap();
  await p.waitForTimeout(1500);await shot('road');await move(442.35,210.8);await shot('iven');
  await speak('Iven');await shot('seals');
  await p.tap('#keeperBook [aria-expanded=false]');await shot('watchman');
  assert.ok(await p.evaluate(()=>{
    const knight=__r3.scene.getObjectByName('Sir Iven');
    return knight?.visible && !knight.getObjectByProperty('isSkinnedMesh',true) &&
      ['Visor','Buckler','Lance'].every(name=>knight.getObjectByName(name)?.layers.isEnabled(3)) &&
      !__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(3) &&
      document.getElementById('keeperBook').dataset.watch==='full';
  }));
  await p.tap('#keeperBook [aria-expanded=true]');
  const seal=i=>p.locator('.seals button').nth(i).tap();
  await p.tap('#keeperBook footer button:last-child');
  assert.match(await p.innerText('#keeperBook [role=status]'),/1 of 3/);
  await seal(0);await close();await resume();
  assert.deepEqual((await state()).iven.dials,[1,0,0]);
  await speak('Iven');await seal(0);await seal(2);await p.tap('#keeperBook footer button:last-child');
  assert.equal((await state()).iven.charged,true);await close();
  assert.equal((await state()).step,0);
  await move(440.5,204);await shot('cottage');
  const combat=await p.evaluate(()=>{
    const {P,hurt}=__game;
    P.iT=0;P.dashT=0;
    const hp=P.hp;
    hurt(9,P.x,P.y-5,'Monster attack');
    const blocked=hp===P.hp&&!P.stats.lostForest.iven.charged;
    P.iT=0;P.dashT=.1;
    hurt(9,P.x,P.y-5,'Monster attack');
    return blocked&&P.stats.lostForest.iven.charged&&hp===P.hp;
  });
  assert.ok(combat);
  // Change only the isolated fixture on the next navigation, after
  // the game's pagehide handler has finished writing its checkpoint.
  await p.addInitScript(()=>{
    const key='pocketrealms.save.v2',slot=JSON.parse(localStorage.getItem(key));
    if(slot?.stats.lostForest.step!==0)return;
    Object.assign(slot.stats.lostForest,{step:9,age:15,rescue:'straps'});
    Object.assign(slot,{x:414.85*16,y:201.8*16});localStorage.setItem(key,JSON.stringify(slot));
  });
  await resume();await p.waitForTimeout(1200);await shot('owl');await speak('Quill');
  await shot('route');
  const fly=i=>p.locator('.flight button').nth(i).tap();
  await fly(7);assert.deepEqual((await state()).quill.path,[0]);
  await fly(1);await fly(5);await p.tap('#keeperBook footer button:first-child');
  assert.deepEqual((await state()).quill.path,[0,1]);
  await close();await resume();await speak('Quill');
  for(const i of [5,4,8,9,13,14,10,6,7,3])await fly(i);
  assert.equal((await state()).quill.won,true);await close();
  await move(416.5,199);await shot('follow');
  await p.tap('#quest');await p.tap('[data-courier]');assert.ok((await state()).quill.resting);
  await p.tap('[data-courier]');await p.tap('#jClose');await resume();
  const f=await state();assert.ok(f.quill.won&&!f.quill.resting&&f.iven.charged);assert.equal(f.step,9);
  const before=await p.evaluate(()=>{
    const {P,damage,spawnAt,enemies}=__game;
    spawnAt('wolf',38,0);
    damage(enemies().at(-1),10000,0);
    return P.stats.searched||0;
  });
  await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel.includes('Fetch'));
  await p.tap('#bUse');assert.equal(await p.evaluate(()=>__game.P.stats.searched),before+1);
  for(const name of ['quill.glb','iven.glb','knight.glb','lichen.webp','flags.webp','oak.webp','ashlar.webp','slate.webp','lime.webp'])assert.ok(loaded.has(name),name);
  assert.deepEqual(errors,[]);
  console.log('Keepers passed',loaded.size);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
