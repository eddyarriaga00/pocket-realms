const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(90000);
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
    `});
  });
  await p.goto((process.argv[2]||'http://127.0.0.1:8193')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'));
  await p.evaluate(()=>prepareWalk());
  await p.waitForFunction(()=>__r3.scene.getObjectByName('DoorBell'));
  await p.evaluate(()=>{
    const {cam,scene,camera,render}=__r3;
    window.drawFrame=render;
    const group=scene.getObjectByName('DoorBell');
    let house=group;
    while(house&&!house.userData.width)house=house.parent;
    window.sweep=(x,z,yaw)=>{
      const {P}=__game;
      Object.assign(P,{x:x*16,y:z*16});
      Object.assign(cam,{yaw,pitch:.24,manualAt:performance.now(),pY:0,spin:0,yawTo:null});
      render();
      const {x:cx,z:cz}=camera.position;
      const hidden=house.parent.children.filter(o=>o.userData.width&&!o.visible).map(o=>[o.position.x,o.position.z]);
      // The bell itself is intentionally hidden until step five. Check
      // the cottage hierarchy and rendered meshes, not a later story prop.
      let door=false;
      if(house.parent.visible)house.traverseVisible(o=>{if(o.isMesh)door=true});
      return {x,z,yaw,hidden,cx,cz,door};
    };
  });
  for(const [width,height] of [[435,640],[640,435]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(300);
    await p.evaluate(()=>{
      __r3.render=window.drawFrame;
      walkTo(440.5,204.2);
      Object.assign(__r3.cam,{yaw:Math.PI,pitch:.24,spin:0,pY:0,manualAt:performance.now(),yawTo:null});
    });
    await p.waitForTimeout(1700);
    console.log('settled',await p.evaluate(()=>[__r3.camera.position.toArray(),__r3.chars.get(__game.P)?.ch.root.position.toArray()]));
    await p.screenshot({path:'/tmp/walk-'+width+'.png'});
    // Turn back to the house after letting clearance settle in the opposite direction.
    await p.evaluate(()=>{walkTo(440.5,205.5);Object.assign(__r3.cam,{yaw:0,manualAt:performance.now()})});
    await p.waitForTimeout(1200);
    await p.screenshot({path:'/tmp/return-'+width+'.png'});
    const samples=await p.evaluate(()=>{
      __r3.render=()=>{};
      const rows=[];
      for(const [x,z] of [[440.5,204.2],[440.5,201.9],[442,203.3],[440.5,206],[441.5,208.5],[440,212]]){
        for(const yaw of [0,Math.PI,1.57,-1.57,3.07,-3.07,0])rows.push(sweep(x,z,yaw));
      }
      return rows;
    });
    const failed=samples.filter(s=>!s.door||s.hidden.length||Math.abs(s.cx-440.5)<2.6&&s.cz<201.36);
    console.log(width,failed.length,JSON.stringify(failed.slice(0,2)));

    assert.deepEqual(failed,[]);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,350));process.exitCode=1});
