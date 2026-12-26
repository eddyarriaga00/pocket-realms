// Check that hands hold what they carry: the sword grip, the two-handed
// finisher and a shouldered long gun. Drives tools/anim-lab.html, which
// steps the rig by hand, so nothing here depends on frame timing.
//   python3 tools/serve.py 8175 &  node tools/poses.cjs http://127.0.0.1:8175
const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'chromium'];
(async()=>{
  const b=await engine.launch(engine.name()==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
  try{
    const p=await b.newPage({viewport:{width:390,height:844}});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/tools/anim-lab.html?cast=a1,a3@12,hero');
    await p.waitForFunction(()=>window.__ready);
    const results=await p.evaluate(()=>{
      const {T,CH,chars}=lab,out=[];
      const at=(o,x=0,y=0,z=0)=>{o.updateWorldMatrix(true,false);return new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld)};
      chars.forEach((c,i)=>{
        const B=c.bones,sw=c.gear.sword,r={i};
        lab.step(i,{},.5);
        // A fingertip lies against the grip; with nothing held it hangs clear of the palm.
        const tip=()=>at(B['DEF-f_middle03R'],0,.02,0).distanceTo(at(B['DEF-handR'],-.026,.098,.004));
        r.closed=tip();
        if(c.setWep){c.setWep('fist');lab.step(i,{},.1);r.open=tip();c.setWep('blade');lab.step(i,{},.1)}
        // Each cut: the blade travels, the feet do not, and the pose hands back cleanly.
        r.cuts=[0,1,2].map(cut=>{
          const foot=at(B['DEF-footL']),tips=[];let pommel=0;
          CH.swing(c,.3,1,cut);
          for(let k=0;k<34;k++){
            lab.step(i,{},1/60);
            tips.push(at(sw,0,.8,0));
            if(cut===2&&k===17)pommel=at(B['DEF-handL'],.026,.098,.004).distanceTo(at(sw,0,-.105,0));
          }
          const slid=at(B['DEF-footL']).distanceTo(foot);
          lab.step(i,{},.5);
          let sweep=0;for(let k=1;k<tips.length;k++)sweep+=tips[k].distanceTo(tips[k-1]);
          return {sweep,slid,pommel,rest:c.swingT};
        });
        // The fist combo: the jab, cross and hook carry the wrist well out in front of the chest.
        if(c.setWep){
          c.setWep('fist');lab.step(i,{},.3);
          r.blows=[['L',0],['R',1],['L',2]].map(([side,blow])=>{
            let far=0;CH.punch(c,blow);
            for(let k=0;k<30;k++){lab.step(i,{},1/60);far=Math.max(far,at(B['DEF-hand'+side]).z-at(B['DEF-spine003']).z)}
            lab.step(i,{},.4);return far;
          });
          c.setWep('blade');lab.step(i,{},.2);
        }
        if(c.foreOf!==undefined&&c.look.arms){
          c.setWep('rifle');lab.step(i,{aim:2},.6);
          r.fore=at(B['DEF-handL']).distanceTo(at(c.foreOf,c.foreOf.userData.fore.x,c.foreOf.userData.fore.y,c.foreOf.userData.fore.z));
          c.setWep('pistol');lab.step(i,{aim:1},.6);
          r.cup=at(B['DEF-handL']).distanceTo(at(c.foreOf,c.foreOf.userData.fore.x,c.foreOf.userData.fore.y,c.foreOf.userData.fore.z));
          c.setWep('blade');lab.step(i,{},.4);
        }
        {
          const eyes=x=>{lab.step(i,{look:x&&new lab.T.Vector3(x,1.4,1.5).add(c.root.position)},1.2);return c.lookW*c.lookYaw};
          r.look=[eyes(2),eyes(-2),eyes(0)];
          lab.step(i,{look:new lab.T.Vector3(.4,1.4,-2).add(c.root.position)},1.2);r.behind=c.lookW;lab.step(i,{},.8);
        }
        {
          const gap=()=>Math.abs(at(B['DEF-handL']).y-at(B['DEF-handR']).y);
          let far=0;lab.step(i,{swim:true,speed:2},1);
          for(let n=0;n<10;n++){lab.step(i,{swim:true,speed:2},.12);far=Math.max(far,gap())}
          r.stroke=far;lab.step(i,{},.9);r.dry=c.swimW;
          lab.step(i,{stance:'guard'},.8);r.guard=Math.max(at(B['DEF-handL']).distanceTo(at(B['DEF-head'])),at(B['DEF-handR']).distanceTo(at(B['DEF-head'])));lab.step(i,{},.6);
          {
            const yaw=(l,r)=>{c.root.updateWorldMatrix(true,true);const d=at(B[l]).sub(at(B[r]));return Math.atan2(d.z,d.x)};
            lab.step(i,{speed:1.6},.8);const hip0=yaw('DEF-thighL','DEF-thighR');
            lab.step(i,{speed:1.6,twist:1},1.2);r.sidestep=hip0-yaw('DEF-thighL','DEF-thighR');r.chest=Math.abs(yaw('DEF-upper_armL','DEF-upper_armR'));
            lab.step(i,{},.8);
          }
          lab.step(i,{aerial:'hang'},.8);r.hang=Math.min(at(B['DEF-handL']).y,at(B['DEF-handR']).y)-at(B['DEF-head']).y;lab.step(i,{},.7);r.landed=c.aerialW;
          lab.step(i,{down:1},.3);r.sprawl=at(B['DEF-handL']).distanceTo(at(B['DEF-handR']));lab.step(i,{},.5);
        }
        out.push(r);
      });
      return out;
    });
    console.log(JSON.stringify(results,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
    assert.deepEqual(errors,[]);
    for(const r of results){
      assert.ok(r.closed<.075,'fingers wrap the grip');
      if(r.open!=null)assert.ok(r.open>r.closed+.02,'an empty hand hangs open');
      for(const c of r.cuts){
        assert.ok(c.sweep>1.2,'the blade sweeps an arc');
        assert.ok(c.slid<.05,'feet stay planted through a standing cut');
        assert.equal(c.rest,-1);
      }
      assert.ok(r.cuts[2].pommel<.12,'the off hand meets the pommel');
      if(r.blows)for(const far of r.blows)assert.ok(far>.3,'a punch reaches out');
      if(r.fore!=null)assert.ok(r.fore<.1,'the off hand finds the fore-end');
      assert.ok(r.look[0]>.6&&r.look[1]<-.6&&r.look[2]===0,'the head turns to whoever is beside them');
      assert.ok(r.stroke>.3,'a crawl puts one hand forward while the other pulls');
      assert.ok(r.dry<.02,'the stroke stops on dry land');
      assert.ok(r.sprawl>.6&&Number.isFinite(r.sprawl),'arms fall open when knocked flat');
      assert.ok(r.guard<.42,'a guard brings both fists up under the chin');
      assert.ok(r.sidestep>.6&&r.sidestep<1.4,'a sidestep turns the hips toward the step');
      assert.ok(r.chest<.5,'and the chest keeps facing forward');
      assert.ok(r.hang>.05,'both hands hold the bar above the head');
      assert.ok(r.landed<.02,'and let go on the ground');
      assert.ok(r.behind<.05,'nobody cranes to look behind');
      if(r.cup!=null)assert.ok(r.cup<.1,'the off hand cups the pistol grip');
    }
  }finally{await b.close()}
})();
