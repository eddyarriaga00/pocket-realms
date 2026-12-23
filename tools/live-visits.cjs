// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    p.setDefaultTimeout(120000);
    await p.route('https://**',r=>r.abort());
    await p.route("**/js/game.js*",async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+"\nwindow.testVisit=()=>{keeperOpen=paused=true;visit(P.stats.lostForest,nearbyVisits(P.stats.lostForest,P.x/T,P.y/T),sfx,()=>{keeperOpen=paused=false})};window.testPost=()=>openKeeper('quill',true);"})});
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    async function check(selector,label){
      await p.waitForSelector(selector+'[open]');
      const poses=[];
      for(const seconds of [1,10]){
        poses.push(await p.evaluate(async ([selector,seconds])=>{
          const panel=document.querySelector(selector);
          panel.pageStart=performance.now()-seconds*1000;
          for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
          const prop=__r3.scene.getObjectByName("Elias’s recipe");
          if(!!prop?.visible!==(panel.station?.id==="tin"&&!panel.reply))throw new Error("Recipe visibility");
          if(prop?.visible){if(!prop.material.userData.keepOpaque)throw new Error("Prop fades");const pos=prop.position.clone().project(__r3.camera);if(Math.abs(pos.x)>.01||pos.y<.25||pos.z>1)throw new Error(JSON.stringify(pos))}
          return __r3.camera.position.toArray();
        },[selector,seconds]));
      }
      if(label==="tin")await p.waitForTimeout(5000);
      console.log(label,poses,errors);
      if(process.env.SHOTS)await p.screenshot({path:'/tmp/visit-'+label+'.jpg'});
      assert.ok(poses.flat().every(Number.isFinite));
      assert.notDeepEqual(...poses);
    }
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{step:5,age:12,dawn:{},seen:{railHome:true}});
      Object.assign(P,{x:440*16,y:202.8*16});
      testVisit();
    });
    await p.tap('#betweenBells div button');
    await check('#betweenBells','tin');
    for(const i of [2,3,1])await p.tap('#betweenBells div button:nth-child('+i+')');
    await check('#betweenBells','reply');
    await p.tap('#betweenBells div button');
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{step:10,age:13,campaign:true});
      Object.assign(P,{x:415*16,y:201*16});
      testPost();
    });
    await check('#keeperBook','post');
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
