// WebKit review of the exact animated enemy and the blade used by the campaign.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try{
   const p=await browser.newPage({viewport:{width:820,height:640}});
   const errors=[];
   p.on('console',m=>{if(/shader error/i.test(m.text()))errors.push(m.text())});
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/tools/knight.html?capture');
   await p.waitForFunction(()=>window.knight);
   const wolf=process.argv.includes('--wolf');
   const stats=await p.evaluate(async wolf=>{
     const T=await import('three');
     const {loadBound,loadRime}=await import('../js/r3d/bound.js');
     const {weaponModel}=await import('../js/r3d/character.js');
     const make=await (wolf?loadRime():loadBound()),beast=make(),other=make(),sword=weaponModel('blade');
     if(other.mats[0]===beast.mats[0])throw Error('Shared hit flash');
     if(sword.geometry!==weaponModel('blade').geometry)throw Error('Duplicated blade');
     if(!sword.geometry.attributes.normal.array.every(Number.isFinite))throw Error('Invalid blade');
     const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,820/640,.01,24);
     const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
     renderer.setSize(820,640);
     document.body.replaceChildren(renderer.domElement);
     const key=new T.DirectionalLight(0xfff2df,2.6),rim=new T.DirectionalLight(0xaea9ff,3.8);
     key.position.set(2,4,2);rim.position.set(-3,1,-3);
     scene.add(new T.HemisphereLight(0xe9eaff,0xd3bcce,1.4),key,rim,beast.root,sword);
     scene.background=new T.Color(0x5e6374);
     const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshLambertMaterial({color:0x353040}));
     floor.rotation.x=-Math.PI/2;scene.add(floor);
     window.show=(pose)=>{
       const blade=pose==='blade',side=pose==='side',sw=pose==='wind',sd=pose==='leap';
       beast.root.visible=!blade;sword.visible=blade;floor.visible=!blade;
       if(blade){
         camera.position.set(.01,.44,2.14);camera.lookAt(0,.44,0);
         sword.rotation.y=-.21;
       }else{
         camera.position.set(side?6.15:.96,1.78,side?1.66:5.13);camera.lookAt(0,1.04,.18);
         for(let i=0;i<30;i++)beast.tick({state:sw?'crouch':sd?'lunge':'idle',st:sd?.18:.035,sw:sw?.035:0,sd:sd?.13:0},1/60,i/60,side?3:0);
       }
       renderer.render(scene,camera);
       beast.root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Bad pose')});
       return renderer.info.render.calls;
     };
     const calls=show('idle'),triangles=renderer.info.render.triangles;
     return {calls,triangles,blade:show('blade')};
   },wolf);
   for(const pose of ['idle','wind','leap','side','blade']){
     await p.evaluate(pose=>show(pose),pose);
     await p.screenshot({path:(wolf?'/tmp/rime-':'/tmp/realms-')+pose+'.png'});
   }
   assert.deepEqual(errors,[]);
   assert.equal(stats.blade,1);
   assert.equal(stats.calls,15);
   console.log(stats);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
