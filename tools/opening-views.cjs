// Isolate the camera path near the two banner poles. The campaign test
// covers reaching this checkpoint through the actual fight.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('EliasBlade'));
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{step:8,age:15,defeated:true,awakened:true,rescue:'bridge'});
      P.wep='blade';
      document.body.classList.remove('beforeSword');
    });
    for(const x of [439.2,441.8,440.5]){
      await p.evaluate(x=>Object.assign(__game.P,{x:x*16,y:214.45*16,vx:0,vy:0})&&true,x);
      await p.waitForTimeout(1400);
      const result=await p.evaluate(()=>{
        let banner=__r3.scene.getObjectByName('EliasBlade');
        while(banner&&!banner.userData.width)banner=banner.parent;
        const family=[...__r3.chars].filter(([actor,c])=>['Elena','Daniel'].includes(actor.name)&&c.ch.root.visible);
        return {banner:banner?.visible,family:family.length};
      });
      await p.screenshot({path:'/tmp/escort-'+x+'.png'});
      assert.deepEqual(result,{banner:false,family:2});
    }
    assert.deepEqual(errors,[]);
    console.log('Both poles cleared on three approaches with both parents in view');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
