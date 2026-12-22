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
 await import('/js/r3d/horrors.js');
 const a=CREATURE.shade();scene.add(a.root);
 camera.position.set(.87,1.39,4.8);camera.lookAt(0,1.22,0);
 const results=[];
 window.framesOut={};
 for(const [name,sw,sd] of [['idle',0,0],['wind',.03,0],['strike',0,.18]]){
   for(let i=0;i<30;i++)a.tick({sw,sd,t:1},1/60,i/60,0,{});
   r.render(scene,camera);
   results.push([r.info.render.calls,r.info.render.triangles]);
   framesOut[name]=r.domElement.toDataURL();
 }
 const {loadBound,loadRime}=await import('/js/r3d/bound.js');
 for(const make of [CREATURE.shade,await loadBound(),await loadRime()]){
   const actor=make(),other=make();
   if(actor.mats.some(m=>other.mats.includes(m)))throw Error('Shared hit flash');
   scene.remove(a.root);
   scene.add(actor.root);
   for(const [w,h] of [[435,640],[640,435],[320,568],[951,585]]){
     r.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
     for(const state of ['crouch','lunge','recover']){
       actor.tick({state,st:.15,hit:.07,t:1,sw:state==='crouch'?.13:0,sd:state==='lunge'?.12:0},1/30,1,3,{});
       r.render(scene,camera);
       actor.root.traverse(m=>{if(!m.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid pose')});
       if(r.info.render.calls>14||r.getContext().getError())throw Error('Render budget or WebGL failure');
     }
   }
   scene.remove(actor.root);
 }
 return results;
 }));
 for(const [name,url] of Object.entries(await p.evaluate(()=>framesOut)))
   require('fs').writeFileSync('/tmp/pilgrim-'+name+'.png',Buffer.from(url.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
