// WebKit, disposable old slots. Measure the live lens after each handoff,
// including an interrupted lamp close-up and a save from inside the post.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const cases=process.argv.length>2?process.argv.slice(2):[0,6,7,9,10,11,'11.1','11.2',12,14,'14.1',15,16,'16.1',17,19,26,28];
    for(const key of cases){
      const [beat,chase=0]=String(key).split('.').map(Number);
      const b=CHILD[beat],at=b.cps?.[chase]||b.at||({6:[440.45,210.5],7:[440.06,210.289]})[beat];
      const width=Number(process.env.WIDTH)||((beat+chase)%2?640:435);
      const p=await browser.newPage({viewport:{width,height:1075-width},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      p.setDefaultTimeout(45000);
      await p.addInitScript(({beat,at,chase})=>{
        const child={beat,chase,v:6,intro:1,cut7:1,i:0,said:{cricket:'Pip'}};
        if(beat===6||beat===26)child.practice={beat,stage:beat===6?3:'run'};
        const lostForest={campaign:true,edition:1,mode:'standard',step:0,age:7,child};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{beat,at,chase});
      await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('#boot',{state:'hidden'});
      await p.waitForFunction(next=>window.__r3?.heroReady()&&!__game.paused&&__game.P.stats.lostForest.child.beat===next,
        b.kind==='card'||beat===6?beat+1:beat);
      // The parents' approach owns the camera until they finish running.
      // Measure the first playable route after that shot releases the lens.
      if(CHILD[b.kind==='card'?beat+1:beat]?.cast){
        await p.waitForFunction(()=>__game.G3.child?.cast?.length===2&&
          __game.G3.child.cast.every(a=>a.run==null)&&__game.G3.storyCam?.id!=='crossing-arrival');
      }
      await p.waitForTimeout(1300);
      const result=await p.evaluate(()=>{
        const {P,blocked,questTarget}=__game,{camera,T}=__r3,d=camera.getWorldDirection(new T.Vector3());
        const angle=Math.atan2(d.z,d.x),goal=questTarget();
        const stride=[0,.25,.5,.75,1,1.25].every(k=>!blocked(P.x+Math.cos(angle)*k*16,P.y+Math.sin(angle)*k*16,4));
        return {stride,title:goal?.title,at:[P.x/16,P.y/16],tilt:-Math.asin(d.y),face:Math.cos(angle-P.angle),
          turn:parseFloat(document.querySelector('#quest .gps i')?.style.transform.slice(7))};
      });
      console.log(key,width,JSON.stringify(result));
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+key+'-'+width+'.png'});
      assert.ok(result.title&&result.stride,'a clear first stride');
      assert.ok(result.face>.98&&Math.abs(result.turn)<.45,'look along the marked route');
      assert.ok(result.tilt>0&&result.tilt<.85,'no overhead camera');
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
