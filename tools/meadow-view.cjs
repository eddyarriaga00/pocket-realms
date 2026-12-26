// Compare the optimized and full resident grass buffers on the same frame,
// including all wind and push uniforms. Rotate around a held age-seven save.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const viewport of [{width:435,height:640},{width:640,height:435}]){
      const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/shader error|game frame failed/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.abort());
      await page.route('**/world3d.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:(await response.text()).replace('api.scene = scene;',
          'api.meadowTest=()=>({pairs:[[tufts,grass],[flowerPatch,flowers]],showPlants,draft}); api.scene = scene;')});
      });
      await page.addInitScript(()=>{
        const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',away:true,
          child:{v:6,intro:1,beat:1,i:2,keptJar:true}};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,name:'Ren',
          x:438.4*16,y:239.4*16,hp:100,maxHp:100,food:90,warm:94,day:4,t:.17,lvl:4,inv:{berry:3},stats:{lostForest}}));
      });
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForFunction(()=>window.__r3?.meadowTest?.().pairs[0][0].count>400);
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/meadow-'+viewport.width+'.jpg'});
      const check=await page.evaluate(()=>{
        const {renderer:r,T,camera}=__r3;
        const {pairs,showPlants,draft}=__r3.meadowTest();
        // Two camera changes before the renderer can consume either upload.
        const sample=new T.InstancedMesh(new T.BufferGeometry(),new T.MeshBasicMaterial(),32);
        showPlants(sample,20,5);
        showPlants(sample,16,9);
        const pending=sample.instanceMatrix.updateRanges[0];
        if(pending.start!==80||pending.count!==176)throw Error('Lost pending grass update');
        sample.dispose();sample.geometry.dispose();sample.material.dispose();
        const sc=new T.Scene(),full=new T.Scene(),cam=camera.clone(),view=new T.Frustum(),vp=new T.Matrix4();
        const w=innerWidth,h=innerHeight,rt=new T.WebGLRenderTarget(w,h);
        const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length);
        sc.add(new T.AmbientLight(0xffffff,2));
        full.add(new T.AmbientLight(0xffffff,2));
        for(const [p,mesh] of pairs){
          if(mesh.castShadow)throw Error('Culling shadow casters can erase visible shadows');
          sc.children.push(mesh);
          const copy=new T.InstancedMesh(mesh.geometry,mesh.material,p.count);
          copy.frustumCulled=false;
          copy.receiveShadow=mesh.receiveShadow;
          copy.instanceMatrix.array.set(p.matrices.subarray(0,p.count*16));
          copy.instanceColor=new T.InstancedBufferAttribute(p.colors.slice(0,p.count*3),3);
          full.add(copy);
        }
        const target=r.getRenderTarget(),wind=draft.value.clone();
        const center=new T.Vector3(438.4,__r3.gy(438.4*16,239.4*16)+.22,239.4);
        function draw(scene,out){
          r.render(scene,cam);
          r.readRenderTargetPixels(rt,0,0,w,h,out);
        }
        let changed=0,shown=0,total=0,lit=0;
        try{
          r.setRenderTarget(rt);
          for(let i=0;i<12;i++){
            const t=i*Math.PI/6;
            draft.value.set(Math.cos(t),Math.sin(t),i);
            cam.position.set(center.x+5*Math.sin(t),center.y+(i%2?4.3:.84),center.z+5*Math.cos(t));
            cam.lookAt(center);cam.updateMatrixWorld();
            view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
            for(const [p,m] of pairs){
              showPlants(m,p.select(view,m),p.firstChange);
              shown+=m.count;total+=p.count;
              if(p.select(view,m)!==null)throw Error('Unchanged view requested another upload');
            }
            draw(sc,a);
            draw(full,b);
            for(let k=0;k<a.length;k+=4){
              if(a[k]!==b[k]||a[k+1]!==b[k+1]||a[k+2]!==b[k+2])changed++;
              if(b[k+1]>b[k])lit++;
            }
          }
        }finally{
          r.setRenderTarget(target);rt.dispose();draft.value.copy(wind);
          for(const mesh of full.children)if(mesh.isInstancedMesh)mesh.dispose();
        }
        return {changed,lit,shown,total};
      });
      console.log(viewport,check);
      assert.deepEqual(errors,[]);
      assert.ok(check.lit>5000&&check.shown>0&&check.shown<check.total*.85);
      assert.equal(check.changed,0);
      await page.close();
    }
  }finally{await browser.close()}
})();
