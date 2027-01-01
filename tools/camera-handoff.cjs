// The drawn camera, through the real renderer, settings and collision grid.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=process.env.WEBKIT&&!process.env.CHANNEL&&!process.env.CHROMIUM ? await webkit.launch({executablePath:process.env.WEBKIT}) : await chromium.launch({channel:process.env.CHANNEL,executablePath:process.env.CHROMIUM});
  try{
    const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(120000);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
    await p.route('https://**',r=>r.abort());
    // Exercise the real, open meadow without waiting for the narrated introduction.
    await p.addInitScript(()=>{
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:437.5*16,y:258.5*16,hp:118,maxHp:118,
          // Fix the lens and start so the test rock actually crosses the path between both shots.
          view:{angle:-Math.PI/2,yaw:0,pitch:.46},food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.25,inv:{wood:7},stats:{festDay:new Date().toDateString(),
            lostForest:{campaign:true,edition:1,age:7,step:0,child:{beat:2,i:0,v:6,intro:1,done:false},mode:'standard',done:false,away:false,seen:{farewell:'wrist'}},
            wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}}}));
    });
    await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
    await p.waitForTimeout(3000);
    await p.evaluate(async()=>{
      const {SET}=await import('./js/launch.js');
      const camera=__r3.camera;
      const wait=ms=>new Promise(r=>setTimeout(r,ms));
      const shot=()=>({p:camera.position.toArray(),fov:camera.getEffectiveFOV()});
      const gap=(a,b)=>Math.hypot(...a.p.map((v,i)=>v-b.p[i]));
      // Draw frames for a while, keeping what each one actually rendered.
      async function record(ms,during){
        const log=[shot()],end=performance.now()+ms;
        for(let n=0;performance.now()<end;n++){
          during?.(n);await new Promise(requestAnimationFrame);log.push(shot());
        }
        let step=0,zoom=0;
        for(let i=1;i<log.length;i++){
          step=Math.max(step,gap(log[i-1],log[i]));zoom=Math.max(zoom,Math.abs(log[i].fov-log[i-1].fov));
        }
        return {from:log[0],to:log.at(-1),move:gap(log[0],log.at(-1)),step,zoom};
      }
      async function directed(){__game.CUTS.play('city',{});await wait(1500)}
      window.probe={SET,wait,record,directed,shot,gap};
    });
    const check=async(name,fn)=>{
      const r=await p.evaluate(fn);
      console.log(name,JSON.stringify(r,(k,v)=>typeof v==='number'?+v.toFixed(2):k==='from'||k==='to'?undefined:v));
      return r;
    };

    const open=await check('return to controls',async()=>{
      await probe.directed();__game.CUTS.end();return probe.record(1500);
    });
    assert.ok(open.move>3&&open.step<open.move*.3&&open.zoom<1,'travels without a lens pop');

    const calm=await check('calm setting',async()=>{
      probe.SET.calm=true;
      try{await probe.directed();__game.CUTS.end();return await probe.record(1500)}
      finally{probe.SET.calm=false}
    });
    assert.ok(calm.move>3&&calm.step>calm.move*.9,'cuts');

    const wall=await p.evaluate(async({from,to})=>{
      await probe.directed();
      const {world}=__game,T=16; // world pixels per tile
      // A boulder in the collision grid, half way along the path just travelled.
      const x=(from.p[0]+to.p[0])/2,z=(from.p[2]+to.p[2])/2;
      const id=Math.floor(z)*Math.sqrt(world.grid.length)+Math.floor(x),cell=world.grid[id],rock={type:'rock',x:x*T,y:z*T,r:1.6*T};
      world.grid[id]=[...cell,rock]; // empty cells are frozen
      try{__game.CUTS.end();return await probe.record(1500)}finally{world.grid[id]=cell}
    },open);
    console.log('blocked path',JSON.stringify({move:+wall.move.toFixed(2),step:+wall.step.toFixed(2)}));
    assert.ok(wall.move>1&&wall.step>wall.move*.9,'cuts at the obstacle');

    const zoomed=await check('interrupted return with FOV',async()=>{
      const base=__r3.camera.userData.fov0;
      await probe.directed();
      // The city shots share the play lens, so narrow this one to test the FOV.
      __r3.camera.userData.fov0=base-12;await probe.wait(300);
      __r3.camera.userData.fov0=base;__game.CUTS.end();
      const out=await probe.record(120);
      __game.CUTS.play('city',{});const again=await probe.record(120);
      __game.CUTS.end();const back=await probe.record(1500);
      return {step:Math.max(out.step,again.step,back.step),zoom:Math.max(out.zoom,again.zoom,back.zoom),end:back.to.fov,base};
    });
    assert.ok(zoomed.zoom<4&&zoomed.step<open.move*.3&&Math.abs(zoomed.end-zoomed.base)<.1);

    await p.evaluate(async()=>{await probe.directed();__game.CUTS.end()});
    await p.keyboard.down('d');
    const walked=await check('return while walking',()=>probe.record(1500));
    await p.keyboard.up('d');
    assert.ok(walked.step<open.move*.3);
    assert.deepEqual(errors,[]);
    console.log('camera handoff browser: ok');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
