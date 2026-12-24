// Check the cottage approach in a fresh mobile WebKit profile.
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
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    await p.evaluate(()=>{window.drawNow=__r3.render;__r3.render=()=>{}});
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Binding on the cottage door'));
    for(const [x,z,angle,locked] of [[440.5,201.9,Math.PI,true],[440.5,201.9,-3.1,true],[438.2,202,-1.7,true],
      [442.8,203,1.7,true],[440.5,206,Math.PI,false],[436,202,-1.7,false]]){
      const result=await p.evaluate(([x,z,angle,locked])=>{
        const {P}=__game,{cam,camera,scene}=__r3;
        Object.assign(P.stats.lostForest,{step:6,age:12,campaign:true});
        Object.assign(P,{x:x*16,y:z*16});
        Object.assign(cam,{yaw:angle,manualAt:performance.now(),spin:locked?3:0,pY:locked ? .4 : 0,yawTo:null});
        drawNow();
        let visible=false;
        scene.traverseVisible(o=>{if(o.name==='DoorBell')visible=true});
        return {yaw:cam.yaw,spin:cam.spin,visible,lens:camera.position.z};
      },[x,z,angle,locked]);
      console.log(x,z,result);
      assert.ok(Math.abs(result.yaw-(locked?0:angle))<.001);
      if(locked)assert.ok(result.visible&&result.lens>z&&result.spin===0);
      if(x===440.5&&locked)await p.screenshot({path:'/tmp/cottage-front.jpg'});
    }
    for(const [width,height] of [[435,640],[640,435]]){
      await p.setViewportSize({width,height});
      await p.waitForTimeout(250);
      const samples=await p.evaluate(()=>{
        const {P}=__game,{cam,camera,scene}=__r3;
        const data=[];
        for(const angle of [0,Math.PI,3.03,-3.03,Math.PI]){
          Object.assign(P,{x:440.5*16,y:206*16});
          Object.assign(cam,{yaw:angle,pitch:.21,pY:0,spin:0,manualAt:performance.now(),yawTo:null});
          drawNow();
          let door=false;
          scene.traverseVisible(o=>{if(o.name==='DoorBell')door=true});
          data.push([camera.position.z,door]);
        }
        return data;
      });
      console.log(width,height,samples);
      for(const [lens,door] of samples)assert.ok(door&&lens>=201.69);
      await p.screenshot({path:'/tmp/orbit-'+width+'.jpg'});
    }
    const shore=await p.evaluate(()=>{
      const {P}=__game,{cam,camera,scene}=__r3;
      Object.assign(P,{x:382*16,y:226*16});
      Object.assign(cam,{yaw:-Math.PI/2,pitch:.15,manualAt:performance.now(),yawTo:null});
      drawNow();
      return [scene.getObjectByName('Reedbank · 2')?.visible,camera.position.x];
    });
    console.log('Reedbank west house',shore);
    assert.ok(shore[0]&&shore[1]>379.5);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
