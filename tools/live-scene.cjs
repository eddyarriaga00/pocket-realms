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
    await p.route("**/js/game.js*",async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+"\nwindow.playSpring=()=>{showForest()};window.viewShot=()=>G3.storyCam;"})});
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    await p.evaluate(()=>{
      const {P}=__game,f=P.stats.lostForest;
      Object.assign(f,{step:5,age:12,line:null,cuts:3,dawn:{},seen:{farewell:'wick'},winter:{index:0},sky:{key:5,season:'Winter',days:0,t:.69}});
      Object.assign(P,{x:441.7*16,y:208.8*16});
      Object.assign(P,{x:442.26*16,y:213.4*16});
      Object.assign(f,{interlude:true,line:0,edition:1});
      playSpring();
      const page=document.querySelector('#forestScene');
      window.offset=1;
      Object.defineProperty(page,'pageStart',{get:()=>performance.now()-offset*1000,set:()=>{}});
    });
    const poses=[];
    for(const [seconds,action] of [[1,'wash'],[3.35,'knock'],[12,'listen'],[18,'listen']]){
      const shot=await p.evaluate(async seconds=>{
        if(seconds===12)document.querySelector('#forestScene footer button').click();
        window.offset=seconds;
        for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
        return [viewShot()?.action,__r3.camera.position.toArray(),__r3.scene.getObjectByName('Leather pail')?.visible,
          document.querySelector('#forestScene>img').hidden];
      },seconds);
      console.log(shot,errors);
      if(process.env.SHOTS)await p.screenshot({path:'/tmp/live-'+seconds+'.jpg'});
      assert.equal(shot[0],action);
      assert.equal(shot[2],action==='wash');
      assert.ok(shot[3]);
      poses.push(shot[1]);
    }
    assert.notDeepEqual(poses[2],poses[3]);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
