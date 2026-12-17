// Hold the optional stone kit while the opening loads, then check both
// playable districts in a fresh mobile WebKit context.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',error=>errors.push(error.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    let release,requests=0;
    const hold=new Promise(resolve=>release=resolve);
    await p.route('**/footway.glb',async route=>{requests++;await hold;await route.continue()});
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('EliasBlade')&&
      __r3.scene.getObjectByName('Fieldstone')?.geometry.type==='BoxGeometry');
    assert.equal(requests,1);
    release();
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Bellstars'));
    for(const city of [false,true]){
      if(city)await p.evaluate(()=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step:11,age:16,defeated:true,awakened:true,line:null});
        Object.assign(P,{x:416.5*16,y:198*16,vx:0,vy:0});
      });
      await p.waitForFunction(city=>__r3.scene.getObjectByName(city?'Arlen waystars':'Fieldstone'),city);
      const counts=await p.evaluate(city=>{
        const road=__r3.scene.getObjectByName(city?'Dressed':'Fieldstone');
        const flowers=road.parent.getObjectByName('Bellstars');
        const stars=road.parent.getObjectByName('Arlen waystars');
        if(!road.material.vertexColors||!road.geometry.attributes.uv||
           !road.instanceMatrix.array.every(Number.isFinite))throw Error('Bad stone projection');
        return [road.count,flowers.count,stars?.count||0];
      },city);
      console.log(city?'Arlen':'Forest',counts);
      assert.deepEqual(counts,city?[217,24,6]:[117,48,0]);
      await p.waitForTimeout(750);
      await p.screenshot({path:'/tmp/footway-'+(city?'ward':'forest')+'.png'});
    }
    assert.equal(requests,1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
