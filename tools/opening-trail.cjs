// Use real screen taps on projected scene objects. No quest-state edits.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:process.env.COMPACT?{width:320,height:568}:{width:440,height:956},
      hasTouch:true,isMobile:true,deviceScaleFactor:3,serviceWorkers:'block'});
    p.setDefaultTimeout(14000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
    const snap=async id=>p.screenshot({path:'/tmp/'+(process.env.PREFIX||'wayside-')+id+'.png',scale:'css'});
    const prop=async(x,z,h,offset=0)=>{
      const [u,v]=await p.evaluate(([x,z,h])=>__r3.toS(x*16,z*16,h).slice(0,2).map(q=>q/Math.min(2,devicePixelRatio)),[x,z,h]);
      if(offset)assert.equal(await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y)?.closest('button'),[u,v+offset]),false);
      await p.touchscreen.tap(u,v+offset);
    };
    const walk=async verb=>{
      await p.keyboard.down('w');
      try{await p.waitForFunction(v=>document.querySelector('#bUse').textContent.includes(v),verb,{timeout:5500})}
      catch(e){
        await snap('missed');
        console.error(verb,await p.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.paused,__r3.cam.yaw,document.querySelector('#bUse').textContent]));
        throw e;
      }finally{await p.keyboard.up('w')}
      await p.waitForTimeout(350);
    };
    const view=async name=>{
      await p.waitForSelector('#forestScene.inWorld[open]');
      await p.waitForTimeout(450);
      assert.equal(await p.locator('#hud').isVisible(),false);
      assert.ok(await p.locator('#forestScene').evaluate(d=>d.scrollHeight<=d.clientHeight+2));
      assert.equal(await p.evaluate(async()=>(await import('./js/r3d/character.js')).CAMFADE.value),0,name+' faded');
      await snap(name);
    };
    if(process.env.POST_OFFLINE)await p.route('**/measure-post.glb',r=>r.abort());
    if(process.env.BELL_OFFLINE)await p.route('**/blanket-bell.glb',r=>r.abort());
    if(process.env.MARK==='offline')await p.route('**/waymark.glb',r=>r.abort());
    if(process.env.MARK==='calm')await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true})));
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    const plates=new Set();
    for(let i=0;i<4;i++){
      const mark=p.locator('#forestScene.live');
      await mark.waitFor();
      plates.add(await mark.getAttribute('data-shot'));
      assert.equal(await mark.locator('svg, img:not([hidden]):not(.speaker)').count(),0);
      assert.equal(await p.evaluate(async()=> (await import('./js/eclipse/insert.js')).insertView()?.index??null),[0,1,5,null][i]);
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
    await prop(461,204,5);
    assert.equal(await p.locator('#forestScene').count(),0);
    await walk('Inspect');
    await p.evaluate(()=>{__r3.cam.yaw+=.18});
    await p.waitForTimeout(350);
    await prop(461,204,5);await view('hare');
    await p.locator('#forestScene button').last().tap();
    await p.evaluate(()=>{__r3.cam.yaw=0});
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Wayside hare').position.z<210.3);
    if(process.env.OPEN_ONLY){
      await p.waitForFunction(()=>__game.P.stats.lostForest.seen.snare==='track');
      assert.deepEqual(errors,[]);
      console.log('Legacy opening, live shots, travel and hare choice passed');
      return;
    }
    if(process.env.MARK){
      await snap('loose');
      console.log('At the peg',await p.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.P.jz,document.querySelector('#bUse').textContent]));
      await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Study'),null,{timeout:2500});
      if(process.env.MARK==='tap')await prop(461.635,204.18,5);
      else await p.tap('#bUse');
      if(process.env.MARK==='offline'){
        await p.waitForSelector('#forestScene[open]');
        assert.equal(await p.locator('#forestScene.inWorld').count(),0);
        await p.tap('#forestScene button');
        assert.match(await p.innerText('#forestScene p'),/crooked/);
        await p.tap('#forestScene button');
        assert.ok(await p.evaluate(()=>__game.P.stats.lostForest.seen.waymark&&!__game.paused));
        assert.deepEqual(errors,[]);
        console.log('Offline marker fallback passed');
        return;
      }
      await view('star');
      if(process.env.MARK==='calm'){
        const times=await p.evaluate(async()=>{
          const frames=[];
          let prev;
          for(let i=0;i<62;i++){
            const t=await new Promise(requestAnimationFrame);
            if(i>=2)frames.push(t-prev);
            prev=t;
          }
          frames.sort((a,b)=>a-b);
          return {median:frames[30],p95:frames[56],max:frames.at(-1)};
        });
        console.log('Marker closeup pacing',times);
        assert.ok(await p.evaluate(()=>__game.G3.gentle));
      }
      await p.tap('#forestScene button');await p.waitForTimeout(540);await view('reverse');
      assert.ok(await p.evaluate(()=>Math.abs(__r3.scene.getObjectByName('HearthToken').rotation.y-Math.PI)<.01));
      await p.tap('#forestScene button');
      assert.ok(await p.evaluate(()=>__game.P.stats.lostForest.seen.waymark&&!__game.paused));
    }
    // The snare is now out east. Approach the lamp from the open road.
    await p.evaluate(()=>{__r3.cam.yaw=0});
    await p.keyboard.down('s');
    try{await p.waitForFunction(()=>__game.P.y/16>210.5,null,{timeout:6500})}
    finally{await p.keyboard.up('s')}
    await p.keyboard.down('a');
    try{await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Light'),null,{timeout:8500})}
    finally{await p.keyboard.up('a')}
    await p.evaluate(()=>{__r3.cam.yaw=1.1});
    await p.waitForTimeout(680);await snap('tracks');
    assert.ok(await p.evaluate(()=>__r3.scene.getObjectByName('Tracks home').count>0));
    assert.ok(await p.evaluate(()=>{
      const tracks=__r3.scene.getObjectByName('Tracks home');
      const foot=__r3.chars.get(__game.P).ch.bones['DEF-footL'];
      const size=foot.getWorldScale(foot.position.clone());
      const m=tracks.matrix.clone(),scale=size.clone();
      for(let i=0;i<tracks.count;i++){
        tracks.getMatrixAt(i,m);
        scale.setFromMatrixScale(m);
        if(Math.abs(scale.x*.091-.171*size.x)>.012||Math.abs(scale.z*.206-.351*size.y)>.018)return false;
      }
      return tracks.count>0;
    }),'Bootprint scale differs from the child rig');
    const bounds=()=>p.evaluate(()=>__r3.scene.getObjectByName('Hare bounds')?.count);
    const outward=await bounds();
    assert.equal(outward,18); // the longer trail from the eastern snare
    await prop(440.19,210.23,5);
    await p.waitForSelector('#jBody .harePlate',{timeout:2500});
    assert.match(await p.innerText('#jBody .harePlate'),/long prints/);
    await p.waitForTimeout(480);await snap('guide');
    await p.tap('[data-j=tasks]');
    assert.match(await p.innerText('#jBody .nightRoute [aria-current]'),/Light the lamp/);
    assert.equal(await p.locator('#jBody .nightRoute .done').count(),1);
    await snap('route');await p.tap('#jClose');
    await prop(439.5,210.5,12);await view('bell');
    await p.locator('#forestScene button').last().tap();
    await p.reload();await p.tap('#start.ready #tapGo');await view('rim');
    if(process.env.MARK)assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.waymark),true);
    assert.match(await p.innerText('#forestScene p'),/mother/);
    const engraving=()=>p.evaluate(()=>__r3.scene.getObjectByName('Elias • warning inside rim')?.visible);
    assert.equal(await engraving(),true);
    await p.tap('#forestScene button');await view('toll');
    assert.deepEqual(errors,[]);
    assert.equal(await engraving(),false);
    if(process.env.BELL_RELOAD){
      await p.reload();await p.tap('#start.ready #tapGo');await view('resumed-toll');
    }
    assert.equal(await p.evaluate(()=>!!__r3.scene.getObjectByName('Bell tongue')),!process.env.BELL_OFFLINE);
    assert.ok(await p.evaluate(async()=>{
      const hero=__r3.chars.get(__game.P).ch;
      const wrist=hero.bones['DEF-handR'],bell=__r3.scene.getObjectByName('BlanketBell');
      for(let i=0;i<8;i++){
        await new Promise(requestAnimationFrame);
        const palm=wrist.localToWorld(wrist.position.clone().set(0,.09,.02));
        if(!hero.root.visible||!bell.visible||hero.task!=='firstToll'||bell.getWorldPosition(bell.position.clone()).distanceTo(palm)>.003)return false;
      }
      return true;
    }),'The bell should hang from the child’s palm');
    await p.tap('#forestScene button');
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Wayside hare').position.z<206.5);
    assert.equal(await bounds(),outward+5);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.bell),'read');
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Twelfth notch')&&__r3.scene.getObjectByName('Signal to Elias')?.visible);
    if(process.env.EARLY){
      // Accept the invitation before the alarm. Prove that the
      // window lesson is reachable without editing the player's position.
      await walk('Touch');
      await p.waitForSelector('#useMore button:has-text("Supper")',{timeout:3500});
      const lantern=()=>p.evaluate(()=>__r3.scene.getObjectByName('Elias • road lantern')?.position.z);
      await p.waitForFunction(()=>__r3.scene.getObjectByName('Elias • road lantern')?.visible);
      await p.waitForTimeout(640);await snap('invitation');
      assert.ok(await p.locator('#useMore button:has-text("Supper")').evaluate(b=>{
        const rect=b.getBoundingClientRect();
        const icon=b.querySelector('i').getBoundingClientRect(),text=b.querySelector('b').getBoundingClientRect();
        return rect.width>=90&&rect.height>=44&&icon.right<=text.left&&text.right<=rect.right;
      }),'Supper label overlaps the badge');
      const checkGrip=async()=>assert.ok(await p.evaluate(()=>{
        const lamp=__r3.scene.getObjectByName('Elias • road lantern');
        const keeper=[...__r3.chars].find(([actor])=>actor.name==='Elias')[1].ch;
        const hand=keeper.bones['DEF-handL'];
        const crossbar=lamp.localToWorld(lamp.position.clone().set(0,-.005,0));
        const palm=hand.localToWorld(hand.position.clone().set(0,.09,.02));
        return lamp.visible&&keeper.task==='lantern'&&palm.distanceTo(crossbar)<.004;
      }),'Lantern crossbar separated from the palm');
      await checkGrip();
      const before=await lantern();
      await p.tap('#useMore button:has-text("Supper")');
      await p.waitForFunction(()=>__game.P.stats.lostForest.supperWalk==='going');
      assert.match(await p.innerText('#quest'),/Supper with Elias/);
      assert.match(await p.getAttribute('#bUse','aria-label'),/Skip meal/);
      await p.waitForTimeout(770);await snap('lead');await checkGrip();
      assert.ok(await lantern()<before-.45,'The lamp should move toward home');
      if(process.env.RESUME){
        await p.reload();await p.tap('#start.ready #tapGo');
        await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.supperWalk==='going');
        await p.waitForSelector('#quest:has-text("Supper with Elias")');
      }
      await walk('Inside');
      await p.tap('#bUse');
      await p.waitForFunction(()=>__game.ROOM.chapter==='keeperHome');
      assert.equal(await p.evaluate(()=>__game.ROOM.view().L.house.alarm),false);
      assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.supperWalk),'back');
      await p.waitForSelector('#bUse:has-text("Leave")');await p.tap('#bUse');
      await p.waitForFunction(()=>!__game.ROOM.inside);
      // Leaving turns the camera to face the road. Walk toward the
      // lamp, turn around, and approach the mark from the south.
      await p.waitForFunction(()=>Math.abs(__r3.cam.yaw)>3);
      await p.keyboard.down('w');
      try{await p.waitForFunction(()=>__game.P.y/16>209,null,{timeout:5000})}
      finally{await p.keyboard.up('w')}
      await p.evaluate(()=>{__r3.cam.yaw=0});
      await p.waitForTimeout(520);
      await walk('Touch');
    }else await walk('Touch');
    await prop(441.6,206,9);
    await p.waitForSelector('#forestScene[open]:not(.inWorld)');
    assert.match(await p.innerText('#forestScene h2'),/born/i);
    assert.ok(await p.evaluate(()=>__r3.scene.getObjectByName('Wayside hare').position.z<206.5));
    for(let i=0;i<5;i++)await p.tap('#forestScene button');
    await view('tally');
    if(process.env.NOTCH_RELOAD){
      await p.reload();await p.tap('#start.ready #tapGo');await view('tally-again');
    }
    if(!process.env.POST_OFFLINE)await p.waitForFunction(()=>__r3.scene.getObjectByName('Carved tally'));
    assert.ok(await p.evaluate(()=>{
      const peg=__r3.scene.getObjectByName('Twelfth notch'),line=__r3.scene.getObjectByName('Signal to Elias');
      const anchor=peg.getWorldPosition(peg.position.clone());
      const first=line.matrix.clone();line.getMatrixAt(0,first);
      return line.visible&&peg.parent.parent.visible&&anchor.distanceTo(anchor.clone().set(0,-.5,0).applyMatrix4(first))<.003;
    }),'Measuring thread must start on the peg');
    await p.tap('#forestScene button');
    await p.waitForFunction(()=>__game.P.stats.lostForest.seen.measure);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.supperWalk),undefined);
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Binding on the cottage door')?.visible);
    // On a short screen the distant sun sits under the story button.
    if(!process.env.COMPACT)await prop(440.5,201.42,21);
    assert.equal(await p.evaluate(()=>__game.ROOM.inside),false);
    await walk('Knock');
    await snap('threshold');
    // Aim at the upper spoke, clear of the compact Inside control.
    await prop(440.5,201.42,21,-17);
    await p.waitForFunction(()=>__game.ROOM.chapter==='keeperHome',null,{timeout:3200});
    assert.equal(await p.evaluate(()=>__game.ROOM.view().L.house.alarm),true);
    await snap('inside');
    assert.deepEqual(errors,[]);
    console.log('Direct touch, reach, hare, tracks, bell reload, post and direct cottage entry passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
