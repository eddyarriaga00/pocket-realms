// Real renderer and skinned hands across the bench and lesson hand-off.
// Files are served from this checkout by interception; no server or saves.
// NODE_PATH must resolve playwright. CHROME optionally names the browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const html='<!doctype html><script type="importmap">{"imports":{"three":"./js/vendor/three.module.min.js","three/addons/":"./js/vendor/addons/"}}</script><body style="margin:0"><canvas style="width:100vw;height:100vh;display:block"></canvas>';
const types={'.js':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp'};

async function open(browser,viewport){
  const page=await browser.newPage({viewport,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.protocol==='blob:'||u.protocol==='data:')return r.continue();
    if(u.hostname!=='game.test')return r.abort();
    if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:html});
    const f=path.join(root,u.pathname);
    return fs.existsSync(f)?r.fulfill({contentType:types[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})
      :r.fulfill({status:404,body:''});
  });
  // The rig picks random idle phases; seed them so two builds can be compared.
  await page.addInitScript(()=>{let n=1;Math.random=()=>(n=n*16807%2147483647)/2147483647});
  await page.goto('http://game.test/');
  await page.evaluate(async()=>{
    const T=await import('three');
    await (await import('./js/r3d/character.js')).loadCharacters();
    const {insertCamera}=await import('./js/r3d/inserts.js');
    const {packingView,insert,insertView}=await import('./js/eclipse/insert.js');
    const {sceneSeconds}=await import('./js/eclipse/forest.js');
    const {packingAction,PACK_END}=await import('./js/r3d/packing-action.js');
    let scene,camera;
    const size={domElement:document.querySelector('canvas'),setRenderTarget(){},render(s,c){scene=s;camera=c}};
    const draw=insertCamera(size,()=>({age:12,avatar:0}));
    const dialog=document.createElement('dialog');document.body.append(dialog);dialog.show();
    const round=a=>a.map(v=>+v.toFixed(5));
    // Everything on screen: camera, framing and each visible mesh and bone.
    const snap=()=>{
      scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
      const nodes=[];
      scene.traverseVisible(o=>{if((o.isMesh&&!o.isInstancedMesh)||o.isBone)nodes.push(...round(o.matrixWorld.elements))});
      return {camera:round([...camera.matrixWorld.elements,camera.view.offsetY]),nodes};
    };
    let t=0;
    // Two draws, as in play: the arm solver starts from the frame before.
    window.ready=(at,gentle=false)=>{t=at;packingView(dialog,'ready',()=>t);draw(gentle);draw(gentle);return snap()};
    window.study=()=>{packingView(dialog,'healing',()=>2);draw(false)};
    window.lesson=(at,gentle=false)=>{
      let shot=insertView();
      if(shot.prelude){insert('pear','Pear',['a','b'],()=>{});shot=insertView()}
      shot.t=at;draw(gentle);return snap();
    };
    // The page clock the campaign uses, with the tab hidden and shown.
    window.paused=()=>{
      let now=0,hidden=false;
      const real=performance.now.bind(performance);
      performance.now=()=>now;
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
      Object.assign(dialog,{pageStart:0,visibleTime:0,lastFrame:null});
      packingView(dialog,'ready',sceneSeconds);
      const frame=ms=>{now+=ms;draw(false);return snap()};
      for(let i=0;i<10;i++)frame(100);
      const before=frame(0);
      hidden=true;const away=frame(60000);
      hidden=false;const back=frame(0),after=frame(100);
      performance.now=real;delete document.hidden;
      return {before,away,back,after};
    };
    // Distance from each gripping palm to the nearest pear skin vertex.
    window.contact=()=>{
      const gaps=[];
      for(let i=0;i<=PACK_END*20;i++){
        const at=i/20,k=packingAction(at);
        // Carrying only: a waiting hand may hover at the next pear.
        const carrying=(at>.45&&at<1.25)||(at>2.45&&at<3.2);
        if(!carrying||k.grip<1)continue;
        window.ready(at);
        const bone=scene.getObjectByName('DEF-handL');
        const palm=bone.localToWorld(new T.Vector3(0,.09,.02));
        let gap=Infinity;const v=new T.Vector3();
        scene.traverseVisible(o=>{
          if(o.geometry?.type!=='LatheGeometry')return;
          const p=o.geometry.attributes.position;
          for(let j=0;j<p.count;j++)gap=Math.min(gap,o.localToWorld(v.fromBufferAttribute(p,j)).distanceTo(palm));
        });
        gaps.push([at,gap]);
      }
      return gaps;
    };
    window.cutSides=()=>{
      const sides=[];
      scene.traverse(o=>{if(o.geometry?.type==='ShapeGeometry')sides.push(o.material.side===T.DoubleSide)});
      return sides;
    };
  });
  return {page,errors};
}

const same=(a,b,label)=>{
  for(const key of ['camera','nodes']){
    assert.equal(a[key].length,b[key].length,label+' '+key+' count');
    const off=Math.max(...a[key].map((v,i)=>Math.abs(v-b[key][i])));
    assert.ok(off<2e-3,label+' '+key+' differs by '+off);
  }
};

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    for(const [name,viewport] of [['portrait',{width:390,height:700}],['narrow',{width:320,height:568}],['landscape',{width:844,height:390}]]){
      for(const focus of [false,true]){
        for(const stop of [.5,2,3.7]){
          const {page,errors}=await open(browser,viewport);
          await page.evaluate(focus=>document.body.classList.toggle('hudFocus',focus),focus);
          await page.evaluate(()=>study());
          const last=await page.evaluate(t=>ready(t),stop);
          const first=await page.evaluate(()=>lesson(0));
          same(last,first,[name,focus?'focus':'hud','at',stop].join(' '));
          assert.deepEqual(errors,[]);
          await page.close();
        }
      }
      console.log(name,'hand-off matches, with and without HUD focus');
    }
    const {page,errors}=await open(browser,{width:390,height:700});
    const fresh=await page.evaluate(()=>ready(0));
    const gaps=await page.evaluate(()=>contact());
    assert.ok(gaps.length>10);
    const worst=gaps.reduce((a,b)=>b[1]>a[1]?b:a);
    assert.ok(worst[1]<.06,'Palm is '+worst[1]+' from the pear at '+worst[0]);
    console.log('Carrying palm within',worst[1].toFixed(3),'of a pear');
    assert.deepEqual(await page.evaluate(()=>cutSides()),[true,true]);
    const p=await page.evaluate(()=>paused());
    same(p.before,p.away,'hidden tab');same(p.before,p.back,'return');
    assert.notDeepEqual(p.after.nodes,p.before.nodes,'action resumes');
    // A reload builds a new page and set, then replays from the beginning.
    assert.deepEqual(errors,[]);
    const again=await open(browser,{width:390,height:700});
    same(fresh,await again.page.evaluate(()=>ready(0)),'rebuilt set');
    console.log('Pause, resume, cut faces and rebuild passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
