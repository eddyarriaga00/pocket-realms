// Probe the long axis and both quillons of the sheathed Oath sword.
// The probes check the core of the weapon at sustained locomotion speeds.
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
      const pivot=new T.Vector3(.236,1.0403,.18794);
      const pole=new T.Vector3(.285,-1,-.236).normalize();
      const travel=new T.Vector3(.045,.0207,.0522);
      const hit=new T.Vector3();
      const distance=(p,q)=>p.distanceToSquared(q);
      for(let avatar=1;avatar<=6;avatar++)for(const age of [12,15,16,17,18]){
        const ch=makeCharacter({avatar,age,sword:true});
        ch.setWep('fist',3);
        const mesh=ch.mesh,g=mesh.geometry,a=g.attributes;
        const ids=g.index.array.subarray(g.drawRange.start,g.drawRange.start+g.drawRange.count);
        const limbs=[],vertices=new Map(),guard=[];
        for(let i=0;i<ids.length;i+=3){
          const f=ids.subarray(i,i+3),v=f[0],panel=a._panel.getX(v);
          if(panel===5){
            for(const j of f){
              if(a._flow.getY(j)!==63)throw Error('Loose hilt');
              if(Math.abs(a.uv.getX(j)-.7)<.01)guard.push(new T.Vector3().fromBufferAttribute(a.position,j));
            }
          }
          // Left arm including fingers, thigh, and its sliding armor.
          if(![19,20].includes(panel)&&f.some(j=>{
            const joint=a.skinIndex.getX(j);
            return (joint>=8&&joint<=26)||joint===45||(a.skinIndex.getY(j)===45&&a.skinWeight.getY(j)>0);
          })){
            for(const j of f)if(!vertices.has(j))vertices.set(j,new T.Vector3());
            limbs.push(new T.Triangle(...Array.from(f,j=>vertices.get(j))));
          }
        }
        if(!limbs.length||guard.length!==72)throw Error('Missing limbs or birthday marks');
        // Sample the curved guard with short chords. Verify that this
        // frame is still aligned to the marks in the exported GLB.
        const axis=new T.Vector3(.963,.274,0),face=new T.Vector3(.061,-.212,.975);
        const lateral=axis.clone().multiplyScalar(Math.cos(.371)).addScaledVector(face,Math.sin(.371));
        const center=new T.Vector3(.229,1.0683,.1948);
        const point=q=>center.clone().addScaledVector(lateral,.123*q).addScaledVector(pole,.027*q*q);
        const front=face.clone().multiplyScalar(Math.cos(.371)).addScaledVector(axis,-Math.sin(.371));
        for(const p of guard){
          const d=p.clone().sub(center);
          const along=Math.abs(d.dot(lateral));
          if(along<.035||along>.108||Math.abs(d.dot(front)-.0188)>.001)
            throw Error('Check sheathed guard placement against the probe frame');
        }
        let tested=0,hits=0;
        for(const speed of [0,.35,.6,1,1.25,1.5,3.8,6,8]){
          for(let i=0;i<60;i++)animate(ch,1/60,{speed});
          const carry=T.MathUtils.smoothstep(ch.mantle.y,0,.22);
          const posed=p=>p.sub(pivot).applyAxisAngle(pole,carry*.999).add(pivot).addScaledVector(travel,carry);
          const rays=[];
          function probe(p,q){
            posed(p);posed(q);
            rays.push({ray:new T.Ray(p,q.clone().sub(p).normalize()),length2:distance(p,q)});
          }
          probe(center.clone().addScaledVector(pole,-.206),pivot.clone().addScaledVector(pole,.756));
          for(let i=-2;i<2;i++)probe(point(i/2),point((i+1)/2));
          for(let i=0;i<24;i++){
            ch.stridePhase=i/24;
            animate(ch,speed?0:1/12,{speed});
            ch.root.updateMatrixWorld(true);
            mesh.skeleton.update();
            const frame=new T.Matrix4().fromArray(mesh.skeleton.boneMatrices,16).invert().multiply(mesh.matrixWorld);
            for(const [j,v] of vertices){
              v.fromBufferAttribute(a.position,j);
              mesh.applyBoneTransform(j,v);
              v.applyMatrix4(frame);
            }
            if(rays.some(({ray,length2})=>limbs.some(tri=>
              ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)&&distance(hit,ray.origin)<length2)))hits++;
            tested++;
          }
        }
        reports.push({avatar,age,tested,hits});
        ch.dispose();
      }
      return reports;
    });
    console.log(results.reduce((n,r)=>n+r.tested,0),'sword poses tested');
    if(results.some(r=>r.hits))console.table(results.filter(r=>r.hits));
    if(results.some(r=>r.hits))throw Error('Sword crossed a limb');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
