// Fixed lighting for comparing the shipping geometry and shader variants.
// Gameplay, streaming and HUD are covered separately in duo-frames.cjs.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await b.newPage({viewport:{width:640,height:435},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|WebGL: INVALID|context lost/i.test(m.text()))errors.push(m.text())});
    await p.route('**/js/launch.js*',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html',{waitUntil:'domcontentloaded'});
    const result=await p.evaluate(async()=>{
      const T=await import('three');
      const {CREATURE}=await import('./js/r3d/props.js');
      const {KitSet,kitLoad,woodlandWet,canopyFrost}=await import('./js/r3d/kit.js');
      await kitLoad;
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      r.setSize(640,435);r.shadowMap.enabled=true;
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,640/435,.02,25);
      scene.background=new T.Color('#929596');
      camera.position.set(1.58,.63,1.23);camera.lookAt(0,.3,0);
      const sun=new T.DirectionalLight(0xffebcd,2.25);
      sun.position.set(2,4,-2);sun.castShadow=true;
      const floor=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshLambertMaterial({color:0x625544}));
      floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
      scene.add(floor,sun,new T.HemisphereLight(0xf1f7ff,0xc9a694,1.55));
      for(const [name,x,z,tree] of [['CommonTree_1',-.85,.02,true],['Rock_Medium_1',.15,-1,false]]){
        const set=new KitSet(name,1,{value:1},{tree}).addTo(scene);
        set.count=1;set.setMatrixAt(0,new T.Matrix4().makeTranslation(x,0,z));
        if(!set.count)throw Error('missing '+name);
      }
      const animal=CREATURE.hare('#c9a87a'),second=CREATURE.hare('#c9a87a');
      if(animal.mats[0]===second.mats[0])throw Error('shared hit material');
      scene.add(animal.root);
      let meshes=0;
      animal.root.traverse(m=>{
        if(!m.isMesh)return;
        meshes++;m.castShadow=true;
        for(const a of Object.values(m.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('bad geometry');
      });
      const e={x:0,y:0,air:0,vx:80,vy:0};
      window.study=(air,time,wet,snow)=>{
        if(woodlandWet)woodlandWet.value=wet;
        canopyFrost.value=snow;
        e.air=air;animal.tick(e,.016,time,0);
        r.render(scene,camera);
        const box=new T.Box3().setFromObject(animal.root,true);
        return [box.min.y,box.max.y,r.info.render.calls,r.info.render.triangles];
      };
      const dry=study(0,3,0,0);
      document.body.replaceChildren(r.domElement);
      Object.assign(r.domElement.style,{position:'fixed',top:'0',left:'0',zIndex:1000});
      return {meshes,dry};
    });
    console.log(result);
    const poses={rest:[0,3,0,0],feeding:[0,1,1,0],running:[.14,3,0,0],snow:[0,3,0,1]};
    for(const [name,pose] of Object.entries(poses)){
      const data=await p.evaluate(a=>study(...a),pose);
      console.log(name,data);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
      assert.ok(name==='running'?data[0]>.06:Math.abs(data[0])<.02);
    }
    assert.ok(result.meshes<=6&&result.dry[1]<.72);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
