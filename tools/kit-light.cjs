// Unpack the actual production GLBs with the game's Three.js loader.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await p.goto((process.argv[2]||'http://127.0.0.1:8183')+'/play.html?nochild');
    const result=await p.evaluate(async()=>{
      const {kitLoad,kitColor}=await import('./js/r3d/kit.js');
      const {villageLoad}=await import('./js/r3d/village.js');
      const {cityLoad}=await import('./js/r3d/city.js');
      const [k,v,c]=await Promise.all([kitLoad,villageLoad,cityLoad]);
      const white=kitColor({attributes:{position:{count:1}}});
      if(white.getX(0)!==1)throw Error('Unbaked fallback');
      return [k.parts,v.parts,v.props,c.parts].map(group=>{
        let min=255,max=0,vertices=0;
        for(const {geo} of Object.values(group).flat()){
          const {position,color}=geo.attributes;
          if(!(color.array instanceof Uint8Array)||!color.normalized||color.count!==position.count)throw Error('Bad colour stream');
          vertices+=position.count;
          for(const n of color.array){min=Math.min(min,n);max=Math.max(max,n)}
        }
        return {entries:Object.keys(group).length,vertices,min,max};
      });
    });
    console.table(result);
    assert.deepEqual(result.map(r=>r.vertices),[62848,27871,30965,158970]);
    for(const r of result)assert(r.min<242&&r.max===255);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
