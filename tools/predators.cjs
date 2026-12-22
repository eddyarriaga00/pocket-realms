const engine=require('playwright')[process.env.BROWSER||'chromium'];
(async()=>{
 const browser=await engine.launch(engine.name()==='webkit'?{}:{executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><script type="importmap">{"imports":{"three":"/js/vendor/three.module.min.js","three/addons/":"/js/vendor/addons/"}}</script>'}):r.continue());
 await p.goto('http://localhost:8175/play.html');
 console.log(await p.evaluate(async()=>{
 const T=await import('three'),{CREATURE}=await import('/js/r3d/props.js');
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(720,540);document.body.append(r.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,4/3,.01,20);
 scene.background=new T.Color(0x12141e);
 scene.add(new T.HemisphereLight(0xe1e6ff,0x805968,1.25));
 for(const [x,y,z,c] of [[-2,4,2,0xffe3bd],[1,1,-2,0x82cbff]]){
   const l=new T.DirectionalLight(c,2.3);l.position.set(x,y,z);scene.add(l);
 }
 const stats={};
 window.portraits={};
 for(const kind of ['boar','ember']){
   const boar=kind==='boar',a=CREATURE[boar?'boar':'revenant']();
   const other=CREATURE[boar?'boar':'revenant']();
   if(other.mats.some(m=>a.mats.includes(m)))throw Error('Shared flash material');
   const geometry=new Set();
   a.root.traverse(o=>{
     if(!o.isMesh)return;
     geometry.add(o.geometry);
     for(const attr of Object.values(o.geometry.attributes))
       if(!attr.array.every(Number.isFinite))throw Error('Invalid geometry');
   });
   other.root.traverse(o=>{if(o.isMesh&&!geometry.has(o.geometry))throw Error('Duplicate mesh')});
   scene.add(a.root);
   camera.position.set(...(boar?[2.35,1.55,3.1]:[.95,1.8,2.8]));
   camera.lookAt(0,boar?.68:1.39,.1);
   for(const state of boar?['stalk','scrape','charge','daze']:['stalk','tell','stalk']){
     const e={state,h:7,sh:.07,st:.16,t:1,walk:1,hit:0};
     for(let j=0;j<14;j++)a.tick(e,1/60,j/60,state==='charge'?10:0,{});
     r.render(scene,camera);
     a.root.traverse(m=>{if(!m.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid pose')});
     if(r.info.render.calls>(boar?7:4)||r.info.render.triangles>2500)throw Error('Render budget exceeded');
     stats[kind]=[r.info.render.calls,r.info.render.triangles];
     if(['scrape','tell'].includes(state))window.portraits[kind]=r.domElement.toDataURL();
   }
   for(const [w,h] of [[435,640],[640,435],[320,568],[951,585]]){
     r.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
     r.render(scene,camera);
     if(r.getContext().getError())throw Error('WebGL error');
   }
   r.setSize(720,540);camera.aspect=4/3;camera.updateProjectionMatrix();
   scene.remove(a.root);
 }
 return stats;
 }));
 for(const [k,url] of Object.entries(await p.evaluate(()=>portraits)))
   require('fs').writeFileSync('/tmp/'+k+'.png',Buffer.from(url.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
