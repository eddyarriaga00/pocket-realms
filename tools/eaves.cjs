// Run against the local static server. Render the real facades and compare
// still, gust and restored calm frames with identical camera and lighting.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|validate_status/i.test(m.text()))errors.push(m.text())});
    await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await p.route('https://**',r=>r.abort());
    await p.goto('http://127.0.0.1:8175/play.html');
    const results=await p.evaluate(async()=>{
      const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
      const {dressEaves}=await import('./js/r3d/eaves.js');
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(480,260);
      const scene=new T.Scene(),light=new T.DirectionalLight(0xffeddd,2);
      light.position.set(2,5,6);
      scene.add(light,new T.HemisphereLight(0xffffff,0x999999,2));
      const draft={value:new T.Vector3()},out=[];
      for(const name of ['cottage','college','arlen','infirmary']){
        const {scene:model}=await new GLTFLoader().loadAsync('./models/eclipse/'+name+'.glb');
        scene.add(model);
        const w=name==='college'?5.7:3.4;
        const camera=new T.OrthographicCamera(-w,w,w*260/480,-w*260/480,.01,40);
        camera.position.set(3,4.5,15);camera.lookAt(0,w*.52,0);
        renderer.render(scene,camera);
        const calls=renderer.info.render.calls;
        dressEaves(model,name,draft);
        const frame=x=>{
          draft.value.set(x,0,2);
          renderer.render(scene,camera);
          return renderer.domElement.toDataURL();
        };
        const calm=frame(0),gust=frame(1);
        out.push({name,extra:renderer.info.render.calls-calls,moves:calm!==gust,resets:frame(0)===calm,calm});
        scene.remove(model);
      }
      return out;
    });
    assert.deepEqual(errors,[]);
    for(const {name,extra,moves,resets,calm} of results){
      if(process.env.SHOTS)require('node:fs').writeFileSync('/tmp/eaves-'+name+'.png',Buffer.from(calm.split(',')[1],'base64'));
      assert.equal(extra,1);assert.ok(moves&&resets,name);
      console.log(name,'one extra draw, gust and return to calm passed');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
