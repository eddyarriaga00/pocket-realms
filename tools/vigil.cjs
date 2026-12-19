// Exercise the actual Bell action on a disposable first-term save.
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
    await p.waitForFunction(()=>['Ascent','Vigil','Notices','Belfry','Clapper','HollowBell'].every(n=>__r3.scene.getObjectByName(n)));
    await p.waitForTimeout(850);
    await p.screenshot({path:'/tmp/vigil-square.png'});
    if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
    await p.waitForSelector('body.cut',{state:'detached'});
    await p.evaluate(()=>{
      __r3.dbgCam={yaw:-__r3.chars.get(__game.P).yaw-1.17,dist:5.9,pitch:.68,y:1.15};
    });
    await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel.includes('Ring'));
    await p.tap('#bUse');
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Five missing voices').count===5);
    assert.ok(await p.evaluate(()=>Math.abs(__r3.scene.getObjectByName('HollowBell').rotation.x)>.00001));
    await p.screenshot({path:'/tmp/vigil-answer.png'});
    await p.waitForFunction(()=>!__r3.scene.getObjectByName('Five missing voices').visible);
    assert.equal(await p.evaluate(()=>!!__game.G3.boss),false);
    assert.ok(await p.evaluate(()=>{
      const gate=__r3.scene.getObjectByName('Ascent').parent;
      if(gate.userData.portal.some(m=>m.visible))return false;
      __game.P.cleared[1]=true;
      gate.userData.tick(__game.G3.time);
      return gate.userData.portal.every(m=>m.visible&&m.parent===gate);
    }));
    assert.deepEqual(errors,[]);
    console.log('Vigil Square, echo lights, safe zone and Ascent Gate passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
