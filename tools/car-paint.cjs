// Compare the entire palette against a trusted git ref and check program reuse.
// Run with the local game server on port 8175.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const old=execFileSync('git',['show','--end-of-options',(process.argv[2]||'59db117')+':js/r3d/city.js'],{encoding:'utf8'});
(async()=>{
  const browser=await webkit.launch();
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/r3d/old-city.js',r=>r.fulfill({body:old,contentType:'text/javascript'}));
    await page.route('**/tools/char3d.html',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).split('<script type="module">')[0]});
    });
    await page.goto('http://127.0.0.1:8175/tools/char3d.html');
    const result=await page.evaluate(async()=>{
      const T=await import('three');
      const libraries=await Promise.all([import('/js/r3d/old-city.js'),import('/js/r3d/city.js')]);
      await Promise.all(libraries.map(m=>m.cityLoad));
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      const width=390,height=844;
      renderer.setSize(width,height);
      document.body.style.margin='0';
      document.body.appendChild(renderer.domElement);
      const gl=renderer.getContext();
      const camera=new T.OrthographicCamera(-3.9,3.9,8.44,-8.44,.1,50);
      camera.position.z=15;
      const programs=[], samples=[];
      for(const lib of libraries){
        const scene=new T.Scene();
        scene.background=new T.Color('#26354e');
        const sun=new T.DirectionalLight(0xfff6ee,2.2);
        sun.position.set(2,6,4);
        scene.add(sun,new T.HemisphereLight(0xffffff,0x7988ac,1.5));
        const cars=Array.from({length:8},(_,i)=>{
          const car=lib.cityPiece('car/sedan-sports',1.15,i*Math.PI/4);
          car.rotation.set(.48,-.65,0);
          car.position.set(i%2?2:-2,5.65-4*Math.floor(i/2),0);
          scene.add(car);
          return car.children[0];
        });
        const before=renderer.info.programs.length;
        for(const night of [0,1]){
          lib.NIGHT.value=night;
          lib.WET.value=night;
          if(night) {
            const paints=cars.map(c=>c.material);
            cars.forEach((c,i)=>c.material=paints[7-i]);
          }
          renderer.render(scene,camera);
          const data=new Uint8Array(width*height*4);
          gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
          samples.push(data);
        }
        programs.push(renderer.info.programs.length-before);
      }
      let maxDelta=0,differences=0;
      for(let j=0;j<2;j++)for(let i=0;i<samples[j].length;i++){
        const d=Math.abs(samples[j][i]-samples[j+2][i]);
        if(d)differences++;
        maxDelta=Math.max(maxDelta,d);
      }
      return {programs,maxDelta,differences};
    });
    console.log(result);
    await page.screenshot({path:'/tmp/car-paint.png'});
    assert.deepEqual(errors,[]);
    assert.equal(result.programs[1],1);
    assert.ok(result.maxDelta<=1);
  } finally {await browser.close()}
})();
