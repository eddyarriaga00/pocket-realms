// Exercise transitions on the shared source rig without relying on RAF timing.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try {
    const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/tools/char3d.html');
    await p.waitForFunction(()=>window.__ready);
    const results=await p.evaluate(async()=>{
      const {animate,makeCharacter,punch}=await import('/js/r3d/character.js');
      const lazy=makeCharacter(__chars[0].look,false,true);
      animate(lazy,1/60,{});
      if(Object.keys(lazy.acts).join()!=='Idle_Loop')throw Error('Bound unused clips');
      for(const state of [{talk:true},{dance:true},{crouch:true},{air:true,jumpPhase:.5},{cast:true}]){
        animate(lazy,1/60,state);
      }
      lazy.setWep?.('fist');
      punch(lazy);
      const duration=lazy.hookT;
      animate(lazy,1/60,{});
      if(!(lazy.hookT>0&&lazy.hookT<duration&&lazy.hookForm))throw Error('Jab failed to advance');
      for(const key of ['Idle_Talking_Loop','Dance_Loop','Crouch_Idle_Loop','Jump_Loop','Spell_Simple_Shoot']){
        if(!lazy.acts[key]?.isScheduled())throw Error('Missing animation '+key);
      }
      lazy.dispose();
      return [30,60,120].map((hz,index)=>{
        const c=index===1 ? makeCharacter(__chars[index].look,false,true) : __chars[index], gaits=['Walk_Loop','Jog_Fwd_Loop','Sprint_Loop'];
        let delta=0, frames=0;
        for (const speed of [1.5,3.2,4.1,6,7.3,3.1,1.2,0]) {
          for(let i=0;i<hz;i++) {
            animate(c,1/hz,{speed,gentle:hz===30});
            const phases=gaits.filter(k=>c.w[k]>.001).map(k=>c.acts[k].time/c.acts[k].getClip().duration);
            if(phases.length<2)continue;
            frames++;
            const gap=Math.max(...phases)-Math.min(...phases);
            delta=Math.max(delta,Math.min(gap,1-gap));
          }
        }
        return {hz,delta,frames,idle:c.w.Idle_Loop,active:gaits.filter(k=>c.acts[k].getEffectiveWeight()>0)};
      });
    });
    console.log(results);
    for(const r of results){
      assert.ok(r.frames>r.hz && r.delta<1e-6);
      assert.ok(r.idle>.999);
      assert.deepEqual(r.active,[]);
    }
  } finally {await b.close()}
})();
