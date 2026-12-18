// Use real screen taps on projected scene objects. No quest-state edits.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:process.env.COMPACT?{width:320,height:568}:{width:440,height:956},
      hasTouch:true,isMobile:true,deviceScaleFactor:3,serviceWorkers:'block'});
    p.setDefaultTimeout(14000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
    const snap=async id=>p.screenshot({path:'/tmp/'+(process.env.PREFIX||'wayside-')+id+'.png',scale:'css'});
    const prop=async(x,z,h)=>{
      const [u,v]=await p.evaluate(([x,z,h])=>__r3.toS(x*16,z*16,h).slice(0,2).map(q=>q/Math.min(2,devicePixelRatio)),[x,z,h]);
      await p.touchscreen.tap(u,v);
    };
    const walk=async verb=>{
      await p.keyboard.down('w');
      try{await p.waitForFunction(v=>document.querySelector('#bUse').textContent.includes(v),verb,{timeout:5500})}
      finally{await p.keyboard.up('w')}
      await p.waitForTimeout(350);
    };
    const view=async name=>{
      await p.waitForSelector('#forestScene.inWorld[open]');
      await p.waitForTimeout(450);
      assert.equal(await p.locator('#hud').isVisible(),false);
      assert.ok(await p.locator('#forestScene').evaluate(d=>d.scrollHeight<=d.clientHeight+2));
      await snap(name);
    };
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    const plates=new Set();
    for(let i=0;i<4;i++){
      const mark=p.locator('#forestScene .chronicle path:last-child');
      await mark.waitFor({state:'attached'});
      plates.add(await mark.getAttribute('d'));
      await p.tap('#forestScene button');
    }
    assert.equal(plates.size,4);
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('Wayside hare')?.visible);
    assert.ok(await p.evaluate(()=>{
      const hare=__r3.scene.getObjectByName('Wayside hare');
      return ['Hare','HareHead','Forefeet','Hindfeet','EarL','EarR'].every(name=>{
        const part=hare.getObjectByName(name);
        return part?.geometry.attributes.color && part.material.vertexColors && part.material.metalness===0;
      });
    }), 'Expected the articulated winter coat and diffuse fur material');
    await p.waitForTimeout(1500);await snap('road');
    await prop(440.5,212.5,5);
    assert.equal(await p.locator('#forestScene').count(),0);
    await walk('Inspect');
    await p.evaluate(()=>{__r3.cam.yaw+=.18});
    await p.waitForTimeout(350);
    await prop(440.5,212.5,5);await view('hare');
    await p.locator('#forestScene button').last().tap();
    await p.evaluate(()=>{__r3.cam.yaw=0});
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Wayside hare').position.z<210.3);
    await walk('Light');await snap('tracks');
    assert.ok(await p.evaluate(()=>__r3.scene.getObjectByName('Tracks home').count>0));
    await prop(439.5,210.5,12);await view('bell');
    await p.locator('#forestScene button').last().tap();
    await p.reload();await p.tap('#start.ready #tapGo');await view('rim');
    assert.match(await p.innerText('#forestScene p'),/mother/);
    const engraving=()=>p.evaluate(()=>__r3.scene.getObjectByName('Elias • warning inside rim')?.visible);
    assert.equal(await engraving(),true);
    await p.tap('#forestScene button');await view('toll');
    assert.equal(await engraving(),false);
    await p.tap('#forestScene button');
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Wayside hare').position.z<206.5);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.bell),'read');
    await walk('Touch');await prop(441.6,206,9);
    await p.waitForSelector('#forestScene[open]:not(.inWorld)');
    assert.match(await p.innerText('#forestScene h2'),/born/);
    assert.deepEqual(errors,[]);
    console.log('Direct touch, reach, hare, tracks, bell reload and post passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
