// Compare full rendered frames with authored vs freshly computed sort spheres.
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/char3d.html*',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:(await response.text()).replace('window.__ready = true;', 'window.fixture={r,sc,cam};window.__ready=true;')});
    });
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/tools/char3d.html?cz=11');
    await p.waitForFunction(()=>window.__ready);
    const results=await p.evaluate(()=>{
      const {r,sc,cam}=fixture;
      const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const capture=()=>{
        r.render(sc,cam);
        const pixels=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return pixels;
      };
      const actors=[];
      sc.traverse(o=>{if(o.isSkinnedMesh)actors.push(o)});
      const authored=actors.map(o=>o.boundingSphere);
      if(actors.length!==__chars.length || actors.some(o=>!o.boundingSphere || o.frustumCulled))throw Error('Expected one skinned body per actor');
      return [0,1.1,-1.4].map(yaw=>{
        __chars.forEach(c=>c.root.rotation.y=yaw);
        const after=capture();
        actors.forEach(o=>o.boundingSphere=null);
        const before=capture();
        actors.forEach((o,i)=>o.boundingSphere=authored[i]);
        let changed=0;
        for(let i=0;i<before.length;i++)if(before[i]!==after[i])changed++;
        return {yaw,changed,triangles:r.info.render.triangles};
      });
    });
    console.table(results);
    await p.screenshot({path:'/tmp/character-sort.png'});
    for(const r of results)assert.ok(r.triangles>1000 && r.changed===0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
