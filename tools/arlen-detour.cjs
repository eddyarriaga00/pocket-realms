// One continuous slot from the splint to Amelia's basket. Move near the
// landmarks, but use the game's input, checkpoints and reload path.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const portrait={width:435,height:640},landscape={width:640,height:435};
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const p=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  const winter=process.argv.includes('--both')?'both':process.argv.includes('--winter')?'share':null;
  const bread=winter==='share'?/Crumbs stay/:/Two honey rolls/;
  await p.addInitScript(winter=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,age:12,mode:'standard',step:8,line:2,
      ...(winter&&{winter:{index:10,gift:winter},household:{response:'help'}}),
      seen:{farewell:true,railHome:true},rescue:'straps',dawn:{intro:1,road:1,trust:{Daniel:1}},
      cuts:3,awakened:true,defeated:true};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:440.4*16,y:210.5*16,hp:100,maxHp:100,
      warm:90,food:90,day:2,floor:1,t:.3,lvl:5,inv:{wood:7},stats:{lostForest}}));
  },winter);
  const start=async()=>{
    await p.tap('#start.ready #tapGo',{timeout:90000});
    await p.waitForSelector('body.playing');
    await p.waitForSelector('#boot',{state:'hidden'});
  };
  const shot=async id=>{
    if(!process.env.SHOTS)return;
    await p.waitForTimeout(580);
    await p.screenshot({path:process.env.SHOTS+'/arlen-'+id+'.jpg',quality:90});
  };
  // Use live, posed heads and actual wrapped captions. Allow the new lens
  // and text layout to settle after rotation or a cold reload at the desk.
  const deskInView=()=>p.waitForFunction(width=>{
    const {camera,chars}=__r3;
    if(innerWidth!==width||!camera.view?.enabled)return false;
    const top=document.querySelector('#forestScene p').getBoundingClientRect().bottom;
    const bottom=document.querySelector('#forestScene footer').getBoundingClientRect().top;
    const clear=new Set();
    for(const [a,{ch}] of chars){
      const name=a===__game.P?'You':a.name;
      if((name!=='You'&&name!=='Amelia')||!ch?.root.visible)continue;
      const head=ch.bones['DEF-head'];
      if(!head)continue;
      const pos=head.getWorldPosition(head.position.clone()).project(camera);
      const y=(1-pos.y)*innerHeight/2;
      if(Math.abs(pos.x)<1&&Math.abs(pos.z)<1&&y>top+24&&y<bottom-10)clear.add(name);
    }
    return clear.size===2;
  },p.viewportSize().width);
  const at=(x,y)=>p.evaluate(([x,y])=>{Object.assign(__game.P,{x:x*16,y:y*16,swim:false})},[x,y]);
  const use=text=>p.locator('#bUse,#useMore button').filter({hasText:text}).first().tap();
  const next=()=>p.tap('#forestScene footer button:only-child');
  const line=async re=>assert.match(await p.innerText('#forestScene p'),re);
  const choice=async text=>{
    await p.tap('#forestScene p');
    assert.equal(await p.locator('#forestScene footer button').count(),2);
    await p.locator('#forestScene footer button').filter({hasText:text}).tap();
  };
  const checkpoint=()=>p.evaluate(()=>{
    const f=__game.P.stats.lostForest;
    return [f.seen.rest,f.seen.boundary,f.seen.shelter,f.rescue,f.dawn.trust,__game.P.inv.wood,JSON.parse(render_game_to_text()).failures];
  });
  try{
    await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
    await start();
    await line(/cup your hands/);
    await next();
    await use('Steady');
    await choice(/Count/);
    await p.waitForSelector('#quest:has-text("The safe road")');
    await at(440.5,208.5);
    await use('Lead');
    await line(/handcart/);
    if(winter)await line(/saw a lamp/);
    await next();
    await line(/Counting with you/);
    await p.setViewportSize(landscape);
    await p.reload();await start();
    await line(/Counting with you/);
    await shot('cart');
    await next();await line(/well up ahead/);
    await next();await line(/sleep/);
    await next();await line(/medicine we lost/);
    await next();await line(/washhouse/);
    await next();
    await p.waitForSelector('#quest:has-text("Inside the boundary")');
    await at(415,205.5);
    await use('Listen');
    await next();
    if(winter){
      await line(/Ice, amber, ice/);
      await p.reload();await start();await line(/Ice, amber, ice/);
      await shot('leo');
    }
    await choice(/Teach/);
    await p.waitForSelector('#quest:has-text("A dry roof")');
    const before=await checkpoint();
    assert.deepEqual(before,['song','teach',undefined,'straps',{Daniel:1,Elena:1},7,0]);
    await at(416.5,207.98);
    await p.keyboard.down('s');
    try{await p.waitForFunction(()=>__game.P.stats.lostForest.away)}
    finally{await p.keyboard.up('s')}
    await p.setViewportSize(portrait);
    await p.reload();await start();
    await p.waitForSelector('body.playing.eclipseRoam');
    assert.deepEqual(await checkpoint(),before);
    const spot=await p.evaluate(()=>__game.P.stats.lostForest.storyPlace);
    assert.equal(spot.label,'the shelter site west of the street');
    await at(spot.x/16,spot.y/16);
    await use('Resume story');
    await use('Build');
    await line(/spare coil/);
    if(winter)await line(/child’s coat/);
    await shot('shelter');
    await choice(/crates/);
    await p.waitForSelector('#quest:has-text("washhouse")');
    await at(414.5,196.5);
    await p.tap('#bCrouch');
    assert.equal(await p.evaluate(()=>__game.P.stance),'crouch');
    await use('Supper');
    assert.equal(await p.evaluate(()=>__game.P.stance),'');
    await line(/spoon/);
    assert.equal(await p.evaluate(()=>__game.room.chapter),'washHome');
    await shot('spoons');
    await next();await line(/crate/i);
    if(winter)await line(bread);
    await p.setViewportSize(landscape);
    assert.ok(await p.evaluate(g=>!!__r3.scene.getObjectByName('Amelia’s bridge · '+g),winter||'notes'));
    await deskInView();await shot('wide-desk');
    await p.setViewportSize(portrait);
    await p.reload();await start();
    await line(/crate/i);
    assert.equal(await p.evaluate(()=>__game.room.chapter),'washHome');
    await deskInView();await shot('desk');
    assert.deepEqual(await checkpoint(),['song','teach','raise','straps',{Daniel:1,Elena:1,Lily:1},7,0]);
    if(winter)await line(bread);
    await next();await line(/infirmary/);
    assert.doesNotMatch(await p.innerText('#forestScene p'),bread);
    await shot('linen');
    assert.ok(await p.evaluate(()=>!!__r3.scene.getObjectByName('Washhouse basket')));
    await next();
    // The pair finish their lift before the door.
    await p.waitForFunction(()=>!__game.room.inside);
    await p.waitForSelector('#quest:has-text("linen")');
    assert.deepEqual(await p.evaluate(()=>[__game.room.inside,__game.P.x/16,__game.P.y/16]),[false,414.5,196.5]);
    await p.waitForFunction(()=>__r3.camera.zoom===1&&!__r3.camera.view?.enabled);
    assert.deepEqual(errors,[]);
    console.log('Splint, cart, ward detour, shelter, supper and three reloads passed');
  }catch(e){
    console.error(errors,await p.evaluate(()=>[document.querySelector('#quest')?.innerText,document.querySelector('#forestScene')?.innerText,document.querySelector('#bUse')?.innerText]).catch(()=>null));
    await shot('failed');throw e;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
