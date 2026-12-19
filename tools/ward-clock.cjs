// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('WestPennant')&&__r3.chars.get(__game.P));
    await p.addStyleTag({content:'body > :not(#gl){visibility:hidden!important}'});
    for(const [name,z,step,age,yaw,pitch] of [
      ['lane',205,11,16,Math.PI,.055],['college',197,21,18,Math.PI,.12],
      ['home',196.5,11,16,-Math.PI/2,.12],['clinic',202.5,16,17,Math.PI/2,.12],['gate',203,19,18,0,.075]
    ]){
      await p.evaluate(({z,step,age,yaw,pitch})=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step,age,line:null,defeated:true,awakened:true,rescue:'bridge',seen:{},score:96});
        Object.assign(P,{x:416.5*16,y:z*16,vx:0,vy:0});
        __r3.dbgCam={yaw,pitch,dist:5,y:2.85};
      },{z,step,age,yaw,pitch});
      await p.waitForFunction(()=>window.__r3.scene.getObjectByName('Arlen streets')?.parent.visible);
      await p.waitForFunction(()=>window.__r3.scene.getObjectByName('AetherMinute'));
      await p.waitForTimeout(1050);
      if(name==='gate'){
        await p.waitForFunction(()=>__r3.scene.getObjectByName('Road signals').visible);
        await p.evaluate(()=>{__game.P.stats.lostForest.seen.straggler=true});
        await p.waitForFunction(()=>!__r3.scene.getObjectByName('Road signals').visible);
        await p.evaluate(()=>{delete __game.P.stats.lostForest.seen.straggler});
        await p.waitForFunction(()=>__r3.scene.getObjectByName('Road signals').visible);
      }
      const valid=await p.evaluate(()=>{
        const get=name=>__r3.scene.getObjectByName(name);
        const h=get('AetherHour'),m=get('AetherMinute');
        const total=Math.floor(((__game.clock.t+.25)%1)*1440);
        const displayed=Math.round(-h.rotation.z*360/Math.PI);
        const lag=(total+720-displayed)%720;
        return lag<=1&&Math.abs(m.rotation.z+Math.PI*(displayed%60)/30)<1e-6&&
          h.position.y===4.964&&m.position.y===h.position.y;
      });
      assert(valid,'Gable clock must agree with HUD time at '+name);
      await p.screenshot({path:'/tmp/dial71-'+name+'.png'});
    }
    assert.deepEqual(errors,[]);
    console.log('Ward clock and all five cameras passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
