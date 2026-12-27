// Frame by frame on the real age-twelve rig: one boot stays down and nothing sinks, flat or sloped.
// python3 tools/serve.py 8203 & node tools/hunter-brace.cjs
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const base=process.env.BASE||'http://127.0.0.1:8203';
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({serviceWorkers:'block'});
    await p.goto(base+'/tools/anim-lab.html?cast=a0@12');
    await p.waitForFunction(()=>window.__ready,null,{timeout:90000});
    const rows=await p.evaluate(async()=>{
      const T=await import('three'),CH=await import('/js/r3d/character.js'),{MISS,missPose}=await import('/js/eclipse/hunt.js');
      await CH.loadCharacters('/models/');
      return [0,.12,-.12].map(slope=>{
        const c=CH.makeCharacter({avatar:0,age:12}),ground=(x,z)=>slope*z,v=new T.Vector3();
        for(let n=0;n<90;n++)CH.animate(c,1/60,{speed:0});
        const at=n=>c.bones[n].getWorldPosition(new T.Vector3());
        // Skinned vertices carried by each boot.
        const boots={L:[],R:[]};
        c.root.traverse(m=>{if(!m.isSkinnedMesh)return;const {skinIndex:i,skinWeight:w}=m.geometry.attributes;
          for(let n=0;n<i.count;n++){let k=0;for(let j=1;j<4;j++)if(w.getComponent(n,j)>w.getComponent(n,k))k=j;
            const hit=m.skeleton.bones[i.getComponent(n,k)].name.match(/^DEF-(?:foot|toe)([LR])$/);if(hit)boots[hit[1]].push([m,n])}});
        const low=s=>{let y=Infinity;for(const [m,n] of boots[s]){m.getVertexPosition(n,v).applyMatrix4(m.matrixWorld);y=Math.min(y,v.y-ground(v.x,v.z))}return y};
        const read=()=>{c.root.updateMatrixWorld(true);return {L:low('L'),R:low('R'),knee:at('DEF-shinR').y-ground(at('DEF-shinR').x,at('DEF-shinR').z)}};
        const stand=read(),frames=[];
        for(let n=0;n<=MISS.end*60;n++){
          CH.animate(c,1/60,{speed:0,brace:{...missPose(n/60),ground}});
          frames.push(read());
        }
        return {slope,stand,count:boots.L.length+boots.R.length,frames};
      });
    });
    for(const {slope,stand,count,frames} of rows){
      assert.ok(count>20,'no boot vertices');
      const floor=Math.min(stand.L,stand.R);
      const worst={planted:Math.max(...frames.map(f=>Math.min(f.L,f.R)-floor)),
        sunk:Math.max(...frames.map(f=>floor-Math.min(f.L,f.R))),knee:Math.min(...frames.map(f=>f.knee))};
      console.log('slope',slope,Object.fromEntries(Object.entries(worst).map(([k,n])=>[k,+n.toFixed(3)])));
      assert.ok(worst.planted<.04,'both boots off the ground');
      assert.ok(worst.sunk<.05,'boot through the ground');
      assert.ok(worst.knee>.04&&worst.knee<.16,'knee misses the ground');
    }
    console.log('brace stays grounded');
  }finally{await browser.close()}
})();
