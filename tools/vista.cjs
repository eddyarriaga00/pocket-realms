// Isolated age-ten fixture. Exercise the renderer at the open eastern shore.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8243',out=process.env.SHOTS;
(async()=>{
 const {CHILD}=await import('../js/eclipse/childhood.js');
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await browser.newPage({viewport:{width:640,height:435},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text().slice(0,500))});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await p.addInitScript(beat=>{
    const lostForest={campaign:true,age:10,step:0,mode:'standard',edition:1,child:{v:6,beat,intro:1,cut7:1,i:0,said:{hare:'wide'}}};
    const trailBonds={dog:{level:2,day:2,adopted:true,order:'follow',signal:'tap',affection:4}};
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Ash',floor:1,x:451*16,y:234*16,day:2,t:.65,lvl:5,food:95,hp:95,warm:90,inv:{cooked:6},stats:{lostForest,trailBonds}}));
  },CHILD.findIndex(b=>b.age===10&&b.game==='measure'));
  await p.goto(base+'/play.html',{timeout:65000});
  await p.tap('#start.ready #tapGo',{timeout:60000});
  await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused&&!document.querySelector('#boot:not(.out)'),null,{timeout:60000});
  const go=async(label,x,z,yaw=-1.57,pitch=.13)=>{
    const info=await p.evaluate(([x,z,yaw,pitch])=>{
      const {P,blk}=__game;
      Object.assign(P,{x:x*16,y:z*16});
      P.angle=yaw+Math.PI;
      Object.assign(__r3.cam,{yaw,pitch,yawTo:null,pitchTo:null,manualAt:performance.now()});
      return [x,z,blk(x,z)];
    },[x,z,yaw,pitch]);
    assert.equal(info[2],false,label+' should be on open ground');
    await p.waitForTimeout(1050);
    console.log(label,info,await p.evaluate(()=>[__game.G3.clock.t,__r3.cam.yaw,__r3.cam.pitch,__r3.R.info.render.calls]));
    if(out)await p.screenshot({path:out+'/'+label+'.jpg',quality:92});
  };
  const measure=async()=>{
    const stats=await p.evaluate(async()=>{
      const {R,scene}=__r3, info=R.info.render;
      const frames=[],draws=[],tris=[];
      let stamp=performance.now(),prev=info.frame;
      for(let i=0;i<90;i++){
        do{await new Promise(requestAnimationFrame)}while(info.frame===prev&&performance.now()-stamp<2000);
        const now=performance.now();
        frames.push(now-stamp);prev=info.frame;stamp=now;draws.push(info.calls);tris.push(info.triangles);
      }
      const range=a=>{a.sort((x,y)=>x-y);return [a[45],a[85],a[89]]};
      const sky=[];
      scene.traverse(o=>{if(o.userData.far)sky.push(o.children.length)});
      return {ms:range(frames),calls:range(draws),triangles:range(tris),sky};
    });
    console.log('render',JSON.stringify(stats));
    assert.deepEqual(stats.sky,[14], 'keep all ridge layers in a single batch alongside the 13 peaks');
    assert(stats.calls[0]>0&&stats.triangles[0]>0&&stats.ms[2]<2000);
    assert.equal(await p.evaluate(()=>__game.P.stats.trailBonds.dog.adopted),true);
  };
  await go('shore',451,234,-1.52,.11);
  if(!process.env.QUICK)await measure();
  await go('path',455,243,-1.22,.095);
  await go('hound',455,243,-1.05,.155);
  await p.setViewportSize({width:435,height:640});
  await go('tall',451,234,-1.52,.105);
  if(!process.env.QUICK)await measure();
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
