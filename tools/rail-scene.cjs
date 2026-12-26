// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await b.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    p.setDefaultTimeout(120000);
    await p.route('https://**',r=>r.abort());
    await p.route("**/js/game.js*",async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+"\nwindow.playRail=()=>showForest();window.greet=()=>{const beat=CHILD.findIndex(b=>b.key==='mare');P.stats.lostForest.child={beat};childScene(CHILD[beat].lines,CHILD[beat].choices,()=>{},7,'firstMare')};window.viewShot=()=>G3.storyCam;"})});
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    for(const [action,t] of [['brush',.5],['brush',3.1],['drink',2],['burr',.45],['burr',2],['burr',4],['graze',2],['offer',2]]){
      const state=await p.evaluate(async ([action,t])=>{
        const {P}=__game,f=P.stats.lostForest;
        if(!document.querySelector('#forestScene')||action==='drink'||action==='graze'){
          document.querySelector('#forestScene')?.remove();
          const seen={mareWater:true};
          if(action==='brush')Object.assign(seen,{mareCare:true,eastTrack:true,wreck:true});
          Object.assign(f,{step:5,age:12,cuts:3,dialogueStop:action==='drink'?'mareCare':'railHome',dawn:{},seen,interlude:true,line:0,edition:1});
          Object.assign(P,{x:444*16,y:206*16});
          if(action==="graze")greet();else playRail();
          Object.defineProperty(document.querySelector('#forestScene'),'pageStart',{get:()=>performance.now()-offset*1000,set:()=>{}});
        }
        if(action==='offer'||(action==='burr'&&t<1))document.querySelector('#forestScene footer button').click();
        window.offset=t;
        for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
        const mesh=__r3.scene.getObjectByName(action==='offer'||action==='graze'?'Kasumi muzzle':action==='brush'?'Grooming brush':action==='burr'?'Burr':'Drinking pail');
        const hand=__r3.chars.get(P).ch.bones['DEF-handR'].getWorldPosition(mesh.position.clone());
        const point=mesh.getWorldPosition(hand.clone());
        if(action==='offer')point.set(-.095,-.08,.69).applyMatrix4(mesh.matrixWorld);
        return [viewShot().action,mesh.visible,point.toArray(),hand.toArray(),hand.distanceTo(point),viewShot().key];
      },[action,t]);
      console.log(state,errors);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+action+t+'.jpg'});
      assert.equal(state[0],action);
      if(action==='burr'&&t===4){
        assert.equal(state[5],'listen');
        assert.equal(state[1],false);
        continue;
      }
      assert.ok(state[1]);
      if(action==='offer')assert.ok(state[4]<.13);
      if(action==='brush')assert.ok(state[4]<.18);
      if(action==='burr')assert.ok(state[4]<.11);
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
