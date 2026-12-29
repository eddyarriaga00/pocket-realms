// Compare the real kit against unfiltered, ordered copies of all resident
// instances on the same animation frame. Check the separate sun pass too.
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
      let release;
      if(viewport.height>viewport.width){
        // Model download finishes after the fallback has already drawn.
        const wait=new Promise(resolve=>release=resolve);
        await page.route('**/nature.glb*',async r=>{await wait;await r.continue()});
      }
      await page.route('**/world3d.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:(await response.text()).replace('api.scene = scene;',
          'api.groveTest=()=>({groves,foliageTime,uploadPlantAttribute}); api.scene = scene;')
          .replace('for(const group of groves){',
            'if(kitArrived)window.firstGrove=groves.reduce((n,g)=>n+g.resident,0);for(const group of groves){')});
      });
      await page.addInitScript(()=>{
        const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',away:true,
          child:{v:6,intro:1,beat:1,i:2,keptJar:true}};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,name:'Ren',
          x:438.4*16,y:239.4*16,hp:100,maxHp:100,food:90,warm:94,day:4,t:.17,lvl:4,inv:{berry:3},stats:{lostForest}}));
      });
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('body.playing #boot.out',{state:'attached'});
      if(release){
        assert.equal(await page.evaluate(()=>__r3.groveTest().groves.length),0);
        release();
        await page.waitForFunction(()=>window.firstGrove!=null);
        assert.ok(await page.evaluate(()=>window.firstGrove>0),'Trees missing on the model swap frame');
      }
      await page.waitForFunction(()=>window.__r3?.groveTest?.().groves.some(g=>g.resident>50));
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/grove-'+viewport.width+'.jpg'});
      // Compare a held view, a teleport, the map rim, walking, zoom and
      // fog changes to a complete scan without the distance cache.
      await page.evaluate(async()=>{
        const {T,camera}=__r3;
        const {Chunks}=await import('./js/r3d/chunks.js');
        const n=498,stride=n+1,grid=new Chunks(n,new Float32Array(stride*stride),stride);
        grid.terrain(new T.BufferGeometry(),new T.MeshBasicMaterial(),n,stride);
        const cam=camera.clone(),fr=new T.Frustum(),box=new T.Box3(),matrix=new T.Matrix4();
        let x=438,z=239;
        for(let i=0;i<48;i++){
          if(i===14){x=.25;z=n-1}
          if(i===26){x=320;z=256}
          if(i>34){x+=1.4;z-=.33}
          const range=[48,48,48,32,0,71][i%6],fog=i%4?61:25,margin=i%3?4:1;
          cam.position.set(x+5*Math.sin(i),2.7,z+5*Math.cos(i));
          cam.lookAt(x,0,z);cam.updateMatrixWorld();
          fr.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
          let closest=Infinity,near=0,seen=0;
          const prev=grid.flags.slice(),changed=grid.update(cam,x,z,range,fog,margin);
          for(const [k,c] of grid.list.entries()){
            const d=Math.hypot(Math.max(0,c.i0-x,x-c.i1),Math.max(0,c.j0-z,z-c.j1));
            box.min.set(c.i0-margin,-1-margin,c.j0-margin);
            box.max.set(c.i1+margin,8+margin,c.j1+margin);
            const visible=d<range&&(d<9||fr.intersectsBox(box));
            if(!(Math.abs(c.d-d)<1e-11)||c.near!==(d<range)||c.vis!==visible||grid.flags[k]!==+visible)throw Error('Cell '+k+' at '+i);
            if(prev[k]!==+visible)closest=Math.min(closest,d);
            near+=+(d<range);seen+=+visible;
          }
          if((closest!==grid.closestChange&&!(Math.abs(closest-grid.closestChange)<1e-11))||changed!==(i===0||closest<Infinity)||near!==grid.nearN||seen!==grid.seen)throw Error('Invalidation at '+i);
          for(const g of grid.ground){
            // Distant terrain has bounds but no mesh until it enters the view.
            const d=Math.hypot(Math.max(0,g.i0-x,x-g.i1),Math.max(0,g.j0-z,z-g.j1));
            const visible=d<fog&&fr.intersectsBox(g.box);
            if(visible!==!!g.m?.visible||(visible&&!g.m.geometry.index))throw Error('Terrain at '+i);
          }
        }
      });
      const result=await page.evaluate(async()=>{
        const {buildShadowHull}=await import('./js/r3d/grove.js');
        const hull=[],sun=new __r3.T.Vector3();
        const {renderer:r,T,camera}=__r3;
        const {groves,foliageTime,uploadPlantAttribute}=__r3.groveTest();
        const test=new T.Scene(),full=new T.Scene(),cam=camera.clone();
        const view=new T.Frustum(),vp=new T.Matrix4();
        const center=new T.Vector3(438.4,__r3.gy(438.4*16,239.4*16)+.64,239.4);
        const w=innerWidth,h=innerHeight,rt=new T.WebGLRenderTarget(w,h);
        const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length);
        const groups=groves.filter(g=>g.resident);
        // Check an actual occupied batch, including an animated last tree.
        // Restore it before taking the reference copy for the pixel comparison.
        const batch=groups.find(g=>g.placement&&!g.seasonal&&g.resident>4);
        if(!batch)throw Error('No static kit instances');
        const dummy=new T.Object3D(),last=batch.resident-1,allVisible={planes:[]};
        const args=Array.from(batch.placement.subarray(last*6,last*6+6));
        batch.select(allVisible,false,[]);
        batch.place(last,dummy,...args);
        if(batch.dirty)throw Error('Unchanged placement rebuilt');
        batch.place(last,dummy,...args.slice(0,5),args[5]+.03);
        if(batch.select(allVisible,false,[])!==batch.resident||batch.firstChange!==last)
          throw Error('Tree sway did not invalidate just the changed suffix');
        batch.place(last,dummy,...args);
        batch.select(allVisible,false,[]);
        // The test calls above did not upload the temporary buffers.
        batch.uploaded=0;batch.dirty=true;
        const refs=[],casters=new Map();
        for(const sc of [test,full]){
          sc.add(new T.AmbientLight(0xffffff,1.3));
          const key=new T.DirectionalLight(0xffffff,2.1);
          key.target.position.copy(center);
          key.position.copy(center).add(new T.Vector3(9,16,5));
          key.castShadow=true;
          Object.assign(key.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:.1,far:60});
          key.shadow.camera.updateProjectionMatrix();
          sc.add(key,key.target);
          const ground=new T.Mesh(new T.PlaneGeometry(36,36),new T.MeshLambertMaterial({color:0xb99869}));
          ground.rotation.x=-Math.PI/2;ground.position.copy(center);ground.position.y-=.8;
          ground.receiveShadow=true;sc.add(ground);
        }
        for(const g of groups){
          for(let j=0;j<g.parts.length;j++){
            const m=g.parts[j];
            test.children.push(m);
            if(m.castShadow)casters.set(m,g);
            const copy=new T.InstancedMesh(m.geometry,m.material,g.resident);
            copy.frustumCulled=false;
            copy.receiveShadow=m.receiveShadow;copy.castShadow=m.castShadow;
            copy.customDepthMaterial=m.customDepthMaterial;
            copy.instanceMatrix.array.set(g.matrices.subarray(0,g.resident*16));
            copy.instanceColor=new T.InstancedBufferAttribute(g.colors[j].slice(0,g.resident*3),3);
            refs.push(copy);
            full.add(copy);
          }
        }
        const time=foliageTime.value,prev=r.getRenderTarget(),shadow=r.shadowMap.enabled;
        let changed=0,lit=0,submitted=0,all=0,casts=0,behind=0,culled=0,skipped=0;
        const render=r.renderBufferDirect;
        r.renderBufferDirect=function(camera,scene,geometry,material,object,group){
          const g=casters.get(object);
          if(g&&camera.isOrthographicCamera){
            if(object.count!==g.uploaded)throw Error('Missing shadow instances');
            casts++;behind+=g.uploaded-g.shown; culled+=g.resident-g.uploaded;
          }
          return render.apply(this,arguments);
        };
        function draw(sc,pixels){
          r.shadowMap.needsUpdate=r.shadowMap.enabled;
          r.render(sc,cam);
          r.readRenderTargetPixels(rt,0,0,w,h,pixels);
        }
        try{
          r.setRenderTarget(rt);
          for(let i=0;i<12;i++){
            const t=i*Math.PI*5/6;
            foliageTime.value=3.1*i;
            cam.position.set(center.x+4*Math.sin(t),center.y+(i%2?4.3:.7),center.z+4*Math.cos(t));
            cam.lookAt(center);cam.updateMatrixWorld();
            view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
            r.shadowMap.enabled=i%3!==1;
            // A disabled pass can keep sampling the last view's depth map.
            // Match the game's zero shadow intensity on those frames.
            sun.set(i%2?9:-9,i<6?16:7,i<6?5:-5);
            for(const sc of [test,full])for(const o of sc.children){
              if(!o.isDirectionalLight)continue;
              o.position.copy(center).add(sun);
              o.shadow.intensity=r.shadowMap.enabled?1:0;
            }
            const planes=i===0?0:buildShadowHull(view,sun.normalize(),hull);
            for(const g of groups){
              const count=g.select(view,r.shadowMap.enabled,hull,planes);
              if(!i&&g.casts&&g.uploaded!==g.resident)throw Error('Cached depth pass lost casters');
              if(count){
                uploadPlantAttribute(g.instanceMatrix,count,g.firstChange);
                for(const part of g.parts)uploadPlantAttribute(part.instanceColor,count,g.firstChange);
              }
              if(g.select(view,r.shadowMap.enabled,hull,planes)!==null)throw Error('Unchanged view caused an upload');
              g.refresh(g.resident);
              if(g.select(view,r.shadowMap.enabled,hull,planes)!==null)throw Error('Identical refill caused an upload');
              skipped++;
              for(const part of g.parts){
                const triangles=(part.geometry.index||part.geometry.attributes.position).count/3;
                submitted+=g.shown*triangles;all+=g.resident*triangles;
              }
            }
            draw(test,a);
            draw(full,b);
            for(const [m,g] of casters)if(m.count!==g.shown)throw Error('Shadow count leaked');
            for(let k=0;k<a.length;k+=4){
              if(a[k]!==b[k]||a[k+1]!==b[k+1]||a[k+2]!==b[k+2])changed++;
              if(b[k+1]>b[k])lit++;
            }
          }
        }finally{
          r.renderBufferDirect=render;
          r.shadowMap.enabled=shadow;
          r.setRenderTarget(prev);rt.dispose();foliageTime.value=time;
          for(const mesh of refs)mesh.dispose();
          for(const sc of [test,full])for(const o of sc.children)if(o.isDirectionalLight)o.shadow.dispose();
        }
        return {changed,lit,submitted,all,casts,behind,culled,skipped};
      });
      console.log(viewport,result);
      assert.deepEqual(errors,[]);
      assert.ok(result.lit>5000&&result.submitted>0&&result.submitted<result.all*.85);
      assert.ok(result.casts>0&&result.behind>0&&result.culled>0);
      assert.equal(result.changed,0);
      await page.close();
    }
  }finally{await browser.close()}
})();
