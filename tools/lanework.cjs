// Test shared street meshes, lighting and bench controls on a disposable first-term save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await p.addInitScript(()=>localStorage.setItem('pocketrealms.save.v2',JSON.stringify({
      v:3,wv:3,name:'Alder',x:2984,y:2942,hp:100,maxHp:100,food:90,warm:100,
      inv:{wood:2,berry:3},lvl:5,floor:1,t:.46,day:4,
      stats:{opening:{done:true},lostForest:{campaign:true,edition:1,step:21,age:18,done:true,college:true,entry:'lamp'}}
    })));
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started);
    await p.evaluate(()=>{
      const {P,G3}=__game,bell=G3.world.objects.find(o=>o.type==='bell');
      Object.assign(P,{x:bell.x-12,y:bell.y+16});
    });
    await p.tap('body.scene #cineSkip');
    await p.tap('#talkBtns [data-talk=bye]');
    await p.waitForSelector('body.cut #cutSkip');
    await p.tap('#cutSkip');await p.waitForSelector('body.cut',{state:'detached'});
    await p.evaluate(()=>{
      const {P,G3}=__game,objs=G3.world.objects;
      const pair=objs.filter(o=>o.type==='furn'&&o.kind==='bench').map(a=>[a,objs.find(o=>o.city&&o.type==='lamppost'&&o.face===a.face&&Math.hypot(o.x-a.x,o.y-a.y)<50)]).find(([a,b])=>b&&a.face===0);
      window.pair=pair;
      if(pair)Object.assign(P,{x:(pair[0].x+pair[1].x)/2,y:pair[0].y+10});
    });
    await p.waitForTimeout(1000);
    await p.evaluate(()=>__r3.dbgCam={yaw:-__r3.chars.get(__game.P).yaw,dist:9.6,pitch:.16,y:1.59});
    await p.waitForFunction(()=>__r3.scene.getObjectByName('WatchLantern')&&__r3.scene.getObjectByName('CedarSeat'));
    const street=await p.evaluate(()=>{
      const scene=__r3.scene, flags=scene.getObjectByName('college-pennants');
      const pavement=scene.getObjectByName('city-pavement');
      let walls=0;
      scene.traverse(o=>{if(o.material?.name==='Aetheris masonry')walls++});
      return {walls,wood:flags.material.vertexColors,visible:flags.geometry.drawRange.count/3,
        triangles:flags.geometry.index.count/3,key:pavement.material.customProgramCacheKey(),
        cables:!!scene.getObjectByName('utility-wires')};
    });
    console.log(street);
    assert.ok(street.walls>0&&street.wood&&!street.cables);
    assert.equal(street.key,'college-paving');
    assert.ok(street.visible>0&&street.visible<street.triangles);
    const overlay=await p.addStyleTag({content:'body > :not(#gl){visibility:hidden!important}'});
    await p.evaluate(()=>{
      __game.P.stats.kon.own.umbrella=true;
      __game.G3.clock.rain=true;
    });
    await p.waitForFunction(()=>__r3.chars.get(__game.P).ch.root.getObjectByName('Bound rainshade'));
    const shades=await p.evaluate(async()=>{
      const {rainshade}=await import('./js/r3d/raincraft.js');
      const hero=__r3.chars.get(__game.P).ch.root.getObjectByName('Bound rainshade');
      const npc=rainshade(0x982f42);
      const {palmWorld}=await import('./js/r3d/grip.js');
      const actor=__r3.chars.get(__game.P).ch;
      for(let i=0;i<12;i++){
        await new Promise(requestAnimationFrame);
        const grip=hero.children[1].localToWorld(hero.position.clone().set(0,-.85,0));
        if(grip.distanceTo(palmWorld(actor.bones['DEF-handL'],grip.clone()))>.001)
          throw Error('Rainshade slipped from glove');
      }
      return hero.children.every((m,i)=>m.geometry===npc.children[i].geometry&&
        m.geometry.attributes.normal.array.every(Number.isFinite))&&hero.children[0].material.transparent&&
        !npc.children[0].material.transparent;
    });
    assert.ok(shades);
    await p.waitForTimeout(700);
    await p.screenshot({path:'/tmp/lanework-day.png'});
    await p.evaluate(()=>{__game.P.stats.kon.own.umbrella=false;__game.G3.clock.t=.81});
    await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.root.getObjectByName('Bound rainshade'));
    await p.waitForTimeout(2300);
    await p.screenshot({path:'/tmp/lanework-night.png'});
    await overlay.evaluate(o=>o.remove());
    const kit=await p.evaluate(()=>{
      const kinds={},geo=new Set();
      __r3.scene.traverse(m=>{if(['WatchLantern','CedarSeat','Moorings','StaveBin','WaterValve','Trade board','Scalloped canopy'].includes(m.name))kinds[m.name]=(kinds[m.name]||0)+1});
      __r3.scene.traverse(m=>{if(m.name==='WatchLantern')geo.add(m.geometry)});
      const post=__r3.scene.getObjectByName('WatchLantern');
      return {kinds,shared:geo.size,lit:post.parent.userData.light()};
    });
    console.log(kit);
    assert.equal(kit.shared,1);
    assert.ok(kit.lit&&kit.kinds['Trade board']&&kit.kinds['Scalloped canopy']);
    await p.evaluate(()=>{const seat=pair[0];Object.assign(__game.P,{x:seat.x,y:seat.y+5})});
    await p.waitForTimeout(400);
    console.log(await p.getAttribute('#bUse','aria-label'));
    await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel.includes('Sit'));
    await p.tap('#bUse');await p.waitForFunction(()=>__game.P.sit);
    await p.screenshot({path:'/tmp/lanework-seat.png'});
    await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel.includes('Stand'));
    await p.tap('#bUse');await p.waitForFunction(()=>!__game.P.sit);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
