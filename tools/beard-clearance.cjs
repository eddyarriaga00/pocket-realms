// Project the keeper's chin locks against the rolled wool in chest space.
const {webkit}=require('playwright');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage();
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/tools/knight.html?capture&story=Elias');
    await p.waitForFunction(()=>window.knight);
    const result=await p.evaluate(async()=>{
      const T=await import('three');
      const {animate}=await import('../js/r3d/character.js');
      const ch=knight.ch,mesh=ch.mesh,g=mesh.geometry,a=g.attributes;
      const ids=g.index.array.subarray(g.drawRange.start,g.drawRange.start+g.drawRange.count);
      const beard=new Set(),wool=[];
      const at=j=>new T.Vector3().fromBufferAttribute(a.position,j);
      for(let i=0;i<ids.length;i+=3){
        const j=ids[i],tag=a._panel.getX(j);
        if(tag===25&&a.skinIndex.getY(j)===4)for(let k=0;k<3;k++)beard.add(ids[i+k]);
        if(tag===6&&a.skinIndex.getX(j)===4&&at(j).z>0){
          const tri=[at(j),at(ids[i+1]),at(ids[i+2])];
          wool.push({tri,box:new T.Box3().setFromPoints(tri)});
        }
      }
      if(ch.look.relation!=='Elias'||beard.size<3000||wool.length<500)
        throw Error('Missing keeper, weighted chin locks or front cowl');
      const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),hit=new T.Vector3();
      const smooth=T.MathUtils.smoothstep;
      let tested=0,hits=0,min=Infinity,worst,poses=0;
      for(const state of [{talk:true},{listening:true},{speed:1.5},{speed:6}]){
        for(let i=0;i<96;i++){
          animate(ch,1/30,state);
          if(i%4)continue;
          ch.root.updateMatrixWorld(true);
          mesh.skeleton.update();
          const frame=new T.Matrix4().fromArray(mesh.skeleton.boneMatrices,64).invert().multiply(mesh.matrixWorld);
          const before=tested;
          for(const j of beard){
            const v=at(j);
            if(v.y>1.76)continue;
            const ends=1-smooth(v.y,1.49,1.754),chin=smooth(v.z,.092,.144);
            const ripple=Math.sin(2.4*ch.mantle.x+v.x*14+v.y*7);
            v.x=v.x*(1-.05*a.skinWeight.getX(j))+.014*ends*ch.mantle.y*ripple;
            v.y+=.014*a.skinWeight.getX(j)-.012*ch.mantle.w*chin;
            v.z+=ends*ch.mantle.y*(.018+.012*ripple)-.003*ch.mantle.w*chin;
            mesh.applyBoneTransform(j,v);
            v.applyMatrix4(frame);
            ray.origin.set(v.x,v.y,.5);
            let front=-Infinity;
            for(const {tri,box} of wool){
              if(v.x<box.min.x||v.x>box.max.x||v.y<box.min.y||v.y>box.max.y)continue;
              if(ray.intersectTriangle(...tri,false,hit))front=Math.max(front,hit.z);
            }
            if(!Number.isFinite(front))continue;
            tested++;
            const d=v.z-front;
            if(d<0)hits++;
            if(d<min){min=d;worst={state,i,j,bind:at(j).toArray(),posed:v.toArray()}}
          }
          if(tested===before)throw Error('No projected overlap with the front of the cowl');
          poses++;
        }
      }
      return {poses,tested,hits,min,worst};
    });
    console.log(result);
    if(!result.tested||result.hits)throw Error('Check beard clearance');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
