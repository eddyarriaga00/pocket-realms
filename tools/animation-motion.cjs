// Step the real rigs at a fixed rate. Isolate animation jitter from WebKit RAF timing.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.argv[2]||process.env.BASE||'http://127.0.0.1:8175')+'/tools/anim-lab.html?cast=a1@7,a3@12,a1');
    await page.waitForFunction(()=>window.__ready);
    const samples=await page.evaluate(async()=>{
      const {T,CH,chars}=lab;
      const {stepOnto}=await import('/js/r3d/pose.js');
      return chars.map(ch=>{
        const B=ch.bones,dt=1/60;
        ch.setWep?.('fist');
        function peak(names,state){
          const joints=names.map(n=>B['DEF-'+n]);
          let max=0,prev;
          for(let i=-70;i<240;i++){
            CH.animate(ch,dt,state(i));
            if(i<0)continue;
            const now=joints.map(b=>b.quaternion.clone().normalize());
            if(prev)now.forEach((q,k)=>max=Math.max(max,q.angleTo(prev[k])));
            prev=now;
          }
          return max*180/Math.PI;
        }
        const head=peak(['head'],i=>({talk:i%60>30}));
        const feet=['footL','footR'];
        const seated=peak(feet,()=>({seated:true,talk:true}));
        const kneeling=peak(feet,()=>({kneel:1}));
        const run=peak(['shinL','shinR'],()=>({speed:5.24}));
        for(let i=0;i<60;i++)CH.animate(ch,dt,{crouch:true,speed:.41});
        const cw=ch.acts.Crouch_Fwd_Loop;
        const reverse=[cw.timeScale];
        for(let i=0;i<6;i++){
          CH.animate(ch,dt,{crouch:true,speed:.41,back:true});
          reverse.push(cw.timeScale);
        }
        if(reverse[0]<=0||reverse[6]>=0||!reverse.some(x=>Math.abs(x)<.3))throw Error('abrupt crouch reversal');
        for(let i=0;i<30;i++)CH.animate(ch,dt,{air:true,jumpPhase:i/40});
        CH.animate(ch,dt,{cutToMark:true,directed:true,seated:true});
        const jump=ch.w.Jump_Loop||0;
        for(let i=0;i<120;i++)CH.animate(ch,dt,{});
        const hips=B['DEF-hips'],origin=hips.position.clone();
        const hand=B['DEF-handL'],rest=hand.quaternion.clone().normalize();
        // Simulate a prop constraint and a staged hip offset, then sample
        // the same instant again. Neither edit may leak into the new pose.
        hand.rotateX(.9);hips.position.y+=.18;
        CH.animate(ch,0,{});
        const leak=Math.max(hips.position.distanceTo(origin),rest.angleTo(hand.quaternion.clone().normalize()));
        const pole=new T.Vector3(0,.35,1),p=new T.Vector3(),goal=new T.Vector3();
        let miss=0;
        for(const side of 'LR'){
          const boot=B['DEF-foot'+side];
          for(let i=0;i<=80;i++){
            CH.animate(ch,dt,{});
            const rise=i*.001*ch.root.scale.y;
            boot.getWorldPosition(goal);goal.y+=rise;
            stepOnto(ch,side,goal,pole,rise);
            if(i>=30)miss=Math.max(miss,boot.getWorldPosition(p).distanceTo(goal));
          }
        }
        return {head,seated,kneeling,run,jump,leak,miss};
      });
    });
    console.table(samples);
    assert.deepEqual(errors,[]);
    assert.equal(samples.length,3);
    for(const s of samples){
      assert.ok(s.head<4,'dialogue head snap');
      assert.ok(s.seated<2&&s.kneeling<2,'stationary boot twitch');
      assert.ok(s.run<34,'stride discontinuity');
      assert.ok(s.jump<.001,'airborne pose carried into cut');
      assert.ok(s.leak<.0001,'constraint accumulated');
      assert.ok(s.miss<.003,'missed step');
    }
  }finally{await browser.close()}
})();
