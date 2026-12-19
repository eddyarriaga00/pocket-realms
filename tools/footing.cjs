// Footing: how fast a planted foot travels under the hips at each pace, against the ground speed asked for.
// A ratio of 1 means no sliding. Run a static server at the repo root, then: node tools/footing.cjs [origin]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(''+(process.argv[2]||'http://127.0.0.1:8175')+'/tools/char3d.html');await p.waitForFunction(()=>window.__ready,null,{timeout:120000});
const r=await p.evaluate(async()=>{
  const {animate}=await import('/js/r3d/character.js');const THREE=await import('three').catch(()=>null);
  const c=__chars[0];const out=[];const sc=c.root.scale.x;
  c.root.position.set(0,0,0);c.root.rotation.set(0,0,0);
  const pos=n=>{const b=c.bones[n];c.root.updateMatrixWorld(true);const e=b.matrixWorld.elements;return [e[12],e[13],e[14]]};
  for(const sp of [.6,1,1.5,2.2,3,3.8,4.6,5.2,6,7,8.5,10]){
    for(let i=0;i<180;i++)animate(c,1/60,{speed:sp});
    const S={L:[],R:[]};let prev={L:pos('DEF-footL'),R:pos('DEF-footR')};let ymin=9,ymax=-9;const fr=[];
    for(let i=0;i<240;i++){animate(c,1/60,{speed:sp});const cur={L:pos('DEF-footL'),R:pos('DEF-footR')};fr.push([prev,cur,c.stridePhase]);ymin=Math.min(ymin,cur.L[1],cur.R[1]);ymax=Math.max(ymax,cur.L[1]);prev=cur}
    let v=0,n=0,zmin=9,zmax=-9;const hz=pos("DEF-hips")[2];for(const [a,q] of fr)for(const s of "LR"){zmin=Math.min(zmin,q[s][2]);zmax=Math.max(zmax,q[s][2]);if(a[s][2]>=hz&&q[s][2]<hz){v+=-(q[s][2]-a[s][2])*60;n++}}
    out.push({sp,stance:+(v/n/sc).toFixed(2),game:+(v/n/sc*.64).toFixed(2),ratio:+((v/n/sc*.8)/sp).toFixed(2),n,stride:+((zmax-zmin)/sc).toFixed(2),lift:+((ymax-ymin)/sc).toFixed(2),w:['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop'].map(k=>+(c.w[k]||0).toFixed(2)).join('/')});
  }
  return {sc,out};
});
console.log('scale',r.sc);for(const o of r.out)console.log(JSON.stringify(o));await b.close()})();
