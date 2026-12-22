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
    await p.route("**/js/game.js*",async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+"\nwindow.refreshLamp=()=>{qtCache=forestGoal();mapRoute(.1)};"})});
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    await p.evaluate(()=>{
      const {P}=__game,f=P.stats.lostForest;
      Object.assign(f,{step:5,age:12,line:null,cuts:3,dawn:{},seen:{farewell:'wick'},winter:{index:0},sky:{key:5,season:'Winter',days:0,t:.69}});
      Object.assign(P,{x:441.7*16,y:208.8*16});
      refreshLamp();__r3.dbgCam={get yaw(){return .36-__r3.chars.get(P).yaw},pitch:.53,dist:11,y:1.6};
    });
    await p.waitForTimeout(1200);
    await p.evaluate(async()=>{for(let i=0;i<22;i++)await new Promise(requestAnimationFrame)});
    const result=await p.evaluate(()=>{
      const {scene,hRaw}=__r3;
      const wash=scene.getObjectByName('Waypoint wash');
      const edge=scene.getObjectByName('Waypoint edge');
      const spring=scene.getObjectByName('SpringWater');
      const origin=wash.parent.position;
      let clearance=Infinity;
      for(const mesh of [wash,edge]){
        const pos=mesh.geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          const ground=hRaw(origin.x+pos.getX(i),origin.z+pos.getZ(i));
          clearance=Math.min(clearance,origin.y+pos.getY(i)-ground);
        }
      }
      const view=spring.getWorldPosition(origin.clone()).project(__r3.camera);
      return {visible:spring.parent.visible,mark:wash.parent.visible,clearance,
        x:view.x,y:view.y,opacity:wash.material.opacity,goal:[origin.x,origin.z]};
    });
    if(process.env.SHOTS)await p.screenshot({path:'/tmp/cottage-light.jpg'});
    console.log(result);
    assert.deepEqual(errors,[]);
    assert.deepEqual(result.goal,[443.4,213.2]);
    assert.ok(result.visible&&result.mark);
    assert.ok(Math.abs(result.x)<1&&Math.abs(result.y)<1);
    assert.ok(result.clearance>.04&&result.opacity<.2);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
