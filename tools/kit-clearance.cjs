// Check the foster parents' rigid kit against the skinned front leg surfaces.
const {webkit}=require('playwright');
(async()=>{
  const browser=await webkit.launch();
  try{
    const page=await browser.newPage();
    await page.goto((process.argv[2]||'http://127.0.0.1:8188')+'/tools/knight.html?capture&waist');
    await page.waitForFunction(()=>window.knight);
    const results=await page.evaluate(async()=>{
      const {makeCharacter,animate}=await import('/js/r3d/character.js');
      const T=await import('three');
      const reports=[];
      for(const [relation,avatar] of [['Daniel',6],['Elena',5]]){
        const ch=makeCharacter({avatar,age:18,sword:false,relation});
        const mesh=ch.mesh,g=mesh.geometry,a=g.attributes;
        const ids=g.index.array.subarray(g.drawRange.start,g.drawRange.start+g.drawRange.count);
        const legs=[],kit=new T.Box3(),vertices=new Map(),leather=new Set();
        let anchor;
        for(let i=0;i<ids.length;i+=3){
          const f=ids.subarray(i,i+3),v=f[0],panel=a._panel.getX(v);
          // Exclude shader-simulated cloth. Inspect the legs and rigid armor.
          if(![19,20].includes(panel)&&f.some(j=>[45,49].includes(a.skinIndex.getX(j))||
              [45,49].includes(a.skinIndex.getY(j))&&a.skinWeight.getY(j)>0)){
            for(const j of f)if(!vertices.has(j))vertices.set(j,new T.Vector3());
            legs.push(new T.Triangle(...Array.from(f,j=>vertices.get(j))));
          }
          if(a._flow.getX(v)===avatar&&panel===(avatar===6?27:15)){
            for(const j of f){
              leather.add(j);
              if(anchor===undefined||a.position.getY(j)<a.position.getY(anchor))anchor=j;
            }
          }
        }
        if(anchor===undefined||!legs.length)throw Error('Missing kit or leg geometry for '+relation);
        // Ignore the shoulder strap. The bag has the same spine weights
        // throughout, which the Blender inspector checks independently.
        for(const j of leather){
          if(a.skinIndex.getX(j)===a.skinIndex.getX(anchor)&&a.skinIndex.getY(j)===a.skinIndex.getY(anchor)&&
              a.skinWeight.getY(j)===a.skinWeight.getY(anchor)){
            kit.expandByPoint(new T.Vector3().fromBufferAttribute(a.position,j));
          }
        }
        const size=kit.getSize(new T.Vector3());
        if(size.x<.12||size.y<.08||size.z<.06)throw Error('Incomplete case on '+relation);
        // Positive control at the original belt mount, in hip space.
        const belt=avatar===6
          ?new T.Box3(new T.Vector3(.01,.942,.121),new T.Vector3(.188,1.094,.201))
          :new T.Box3(new T.Vector3(-.13,1.003,.14),new T.Vector3(.13,1.127,.254));
        belt.expandByScalar(-.009);
        let tested=0,hits=0,beltHits=0;
        for(const speed of [1.5,3.8,6,8]){
          for(let i=0;i<60;i++)animate(ch,1/60,{speed});
          for(let i=0;i<24;i++){
            ch.stridePhase=i/24;
            animate(ch,0,{speed});
            ch.root.updateMatrixWorld(true);
            mesh.skeleton.update();
            const bone=j=>new T.Matrix4().fromArray(mesh.skeleton.boneMatrices,16*j);
            const frame=bone(a.skinIndex.getX(anchor)),other=bone(a.skinIndex.getY(anchor));
            const w=a.skinWeight.getY(anchor);
            for(let j=0;j<16;j++)frame.elements[j]+=(other.elements[j]-frame.elements[j])*w;
            const toHip=bone(1).invert().multiply(frame);
            frame.invert().multiply(mesh.matrixWorld);
            for(const [j,v] of vertices){
              v.fromBufferAttribute(a.position,j);
              mesh.applyBoneTransform(j,v);
              v.applyMatrix4(frame);
            }
            if(legs.some(tri=>kit.intersectsTriangle(tri)))hits++;
            for(const v of vertices.values())v.applyMatrix4(toHip);
            if(legs.some(tri=>belt.intersectsTriangle(tri)))beltHits++;
            tested++;
          }
        }
        reports.push({relation,tested,hits,beltHits});
        ch.dispose();
      }
      return reports;
    });
    console.log(results);
    if(results.some(r=>!r.beltHits))throw Error('Original belt position never reached by legs');
    if(results.some(r=>r.hits))throw Error('Leg entered a work kit');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
