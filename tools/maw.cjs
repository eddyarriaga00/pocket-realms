const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:720,height:540}});
 await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><script type="importmap">{"imports":{"three":"/js/vendor/three.module.min.js","three/addons/":"/js/vendor/addons/"}}</script>'}):r.continue());
 await p.goto('http://localhost:8175/play.html');
 console.log(await p.evaluate(async()=>{
 const T=await import('three'),{CREATURE}=await import('/js/r3d/props.js');
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(720,540);document.body.append(r.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,4/3,.01,10);
 cam.position.set(.65,1.34,2.42);cam.lookAt(0,.39,0);
 scene.background=new T.Color(0x131621);
 scene.add(new T.HemisphereLight(0xe1e6ff,0x705056,1.2));
 for(const [x,y,z,c] of [[-2,4,2,0xffe3bd],[1,1,-2,0x82cbff]]){
 const l=new T.DirectionalLight(c,2.1);l.position.set(x,y,z);scene.add(l)}
 const a=CREATURE.slime(),other=CREATURE.slime('#80449a');
 a.root.children.forEach((m,i)=>{
   if(m.geometry!==other.root.children[i].geometry||m.material===other.mats[i])throw Error('Instance isolation');
   for(const attr of Object.values(m.geometry.attributes)){
     if(!attr.array.every(Number.isFinite))throw Error('Invalid vertex');
   }
 });
 scene.add(a.root);
 a.tick({aim:true,heading:0,air:0,hop:.08,t:1},.016,1);
 r.render(scene,cam);
 if(r.info.render.calls!==3)throw Error('Unexpected draw count');
 return r.info.render;
 }));
 await p.screenshot({path:process.argv[2]||'/tmp/maw.png'});
 }finally{await browser.close()}
})();
