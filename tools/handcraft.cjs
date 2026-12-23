// Render the actual prop meshes without a save or a running game.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1080,height:810}});
    await page.route('**/prop-test',r=>r.fulfill({contentType:'text/html',body:
      '<style>body{margin:0;background:#1e2330}img{vertical-align:top}</style><script type="importmap">{"imports":{"three":"/js/vendor/three.module.min.js","three/addons/":"/js/vendor/addons/"}}</script>'}));
    await page.goto('http://127.0.0.1:8175/prop-test');
    const counts=await page.evaluate(async()=>{
      const T=await import('three');
      const {makeBucket,stableYard}=await import('/js/r3d/handcraft.js');
      const {makeSupper,makeBench}=await import('/js/r3d/shelter.js');
      const renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(360,270);
      renderer.setClearColor(0x1e2330);
      const camera=new T.OrthographicCamera(-1,1,.75,-.75,.01,60);
      camera.position.set(3,4,5);
      camera.lookAt(0,0,0);
      const scene=new T.Scene();
      const sun=new T.DirectionalLight(0xffe3c0,2.6);
      sun.position.set(3,6,2);
      scene.add(sun,new T.HemisphereLight(0xfffaff,0xc3a8ac,1.7));
      const flat=()=>0, result=[];
      for(const model of [makeBucket(),makeBucket('pair'),makeBucket('wrap'),makeSupper(flat),stableYard(flat),makeBench(flat,0),makeBench(flat,1),makeBench(flat,2),makeBench(flat,3)]){
        const bounds=new T.Box3().setFromObject(model);
        const size=bounds.getSize(new T.Vector3()).length();
        if(!Number.isFinite(size)||size<=0)throw Error('Bad bounds');
        model.position.sub(bounds.getCenter(new T.Vector3()));
        camera.zoom=1.6/size;
        camera.updateProjectionMatrix();
        scene.add(model);
        renderer.render(scene,camera);
        const {calls,triangles}=renderer.info.render;
        result.push([calls,triangles]);
        const img=new Image();
        img.src=renderer.domElement.toDataURL();
        document.body.append(img);
        await img.decode();
        scene.remove(model);
      }
      return result;
    });
    console.log(counts);
    assert.deepEqual(counts.map(([calls])=>calls),[1,1,1,2,1,1,1,1,1]);
    assert.ok(counts.every(([,tris])=>tris<4000));
    if(process.env.SHOTS)await page.screenshot({path:'/tmp/handcraft.png',fullPage:true});
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
