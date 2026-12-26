// Fresh browser storage per run. Compare the renderer after a normal reload
// against a page that stopped drawing and one that never got a final save.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const key='pocketrealms.save.v2';
async function test(browser,wide){
  const layout=wide?'wide':'tall';
  const p=await browser.newPage({
    viewport:wide?{width:640,height:435}:{width:435,height:640},
    deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'
  });
  const errors=[];
  let expectConflict=false,conflictSeen=false;
  p.setDefaultTimeout(50000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{
    if(expectConflict&&/checkpoint failed.*slot changed in another tab/i.test(m.text())){conflictSeen=true;return}
    if(/shader error|checkpoint failed|game frame failed/i.test(m.text())&&!/intentional draw failure/.test(m.text()))errors.push(m.text());
  });
  await p.route('https://**',r=>r.abort());
  const beat=(await import('../js/eclipse/childhood.js')).CHILD.findIndex(b=>b.bugs);
  await p.addInitScript(({key,beat})=>{
    // Simulate process loss without giving the old document its exit event.
    addEventListener('pagehide',e=>{if(window.skipExit)e.stopImmediatePropagation()},true);
    if(localStorage.getItem(key))return;
    const child={beat,v:6,intro:1,i:1,said:{sharedDaikon:true}};
    const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',child};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:437.5*16,y:247.5*16,
      name:'Rill',lvl:4,xp:23,hp:102,maxHp:108,food:92,warm:90,t:.32,day:3,
      inv:{berry:6,wood:4},stats:{lostForest}}));
  },{key,beat});
  async function start(label){
    if(label==='start')await p.goto(base+'/play.html');else await p.reload();
    await p.waitForSelector('#start.ready');
    if(label!=='start')assert.equal(await p.locator('#tapTxt').textContent(),'Resume last save');
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing.meadowHunt');
    await p.waitForSelector('#boot',{state:'hidden'});
    await p.waitForFunction(()=>window.__r3?.heroReady()&&__r3.R.info.render.calls>5);
    const shot=await p.evaluate(()=>{
      const r=__r3,q=r.perf(),player=__game.P,c=player.stats.lostForest.child;
      const light=r.scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
      return {tier:q.recoveryTier,actors:q.skinBudget,shadow:light?.shadow.map?.width||0,bloom:q.bloom,
        pixels:[r.canvas.width,r.canvas.height],post:q.post,
        stats:[player.name,player.lvl,player.xp,player.inv.wood,c.beat,c.i,c.said.sharedDaikon]};
    });
    console.log(layout,label,JSON.stringify(shot));
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+label+'.jpg'});
    assert.deepEqual(shot.stats,['Rill',4,23,4,beat,1,true]);
    return shot;
  }
  try{
    const first=await start('start');
    assert.equal(first.tier,0);
    const normal=await start('reload');
    assert.deepEqual(normal,first);
    assert.equal(await p.evaluate(k=>sessionStorage.getItem(k+'.active.clean'),key),null);
    // A BFCache return and a hidden/frozen tab are not successful quits.
    const cached=await p.evaluate(k=>{
      dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
      document.dispatchEvent(new Event('freeze'));
      dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
      return [!!sessionStorage.getItem(k+'.active'),sessionStorage.getItem(k+'.active.clean')];
    },key);
    assert.deepEqual(cached,[true,null]);
    if(wide){
      await p.evaluate(()=>{window.skipExit=true});
    }else{
      await p.evaluate(()=>{__r3.render=()=>{throw Error('intentional draw failure')}});
      await p.waitForSelector('#recovery:not([hidden])');
      await p.evaluate(()=>{__game.P.inv.wood=99});
    }
    const fault=await start(wide?'aborted':'failed');
    assert.equal(fault.tier,4);
    assert.equal(fault.shadow,1024);
    assert.equal(fault.actors,6);
    // A second, healthy reload has earned full quality again unless
    // battery saver was explicitly selected. Don't change that preference.
    if(wide)await p.evaluate(()=>{
      const k='pocketrealms.settings';
      localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)||'{}'),saver:true}));
    });
    const next=await start(wide?'saver':'restored');
    if(wide){
      assert.equal(next.tier,0);
      assert.equal(next.actors,6);
      // The grade remains. Only the expensive glow chain is bypassed.
      assert.equal(next.post,true);
      assert.equal(next.bloom,false);
      assert.equal(next.shadow,0);
      const samples=await p.evaluate(async()=>{
        const {SET}=await import('./js/launch.js');
        const r=__r3,sun=r.scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
        const result=[];
        for(const saver of [false,true,false,true]){
          SET.saver=saver;
          for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
          const q=r.perf();
          result.push([q.skinBudget,q.shadows,sun.shadow.map?.width||0,q.bloom]);
        }
        return result;
      });
      const full=[14,true,2048,true],lite=[6,false,0,false];
      assert.deepEqual(samples,[full,lite,full,lite]);
      console.log(layout,'shadow and bloom toggles',samples);
    }else{
      assert.deepEqual(next,first);
      // Another tab wrote between our last frame and shutdown. Even a
      // healthy renderer must leave its replacement intact and recovery armed.
      expectConflict=true;
      const conflict=await p.evaluate(k=>{
        const other=JSON.parse(localStorage.getItem(k));
        other.inv.wood=27;
        const raw=JSON.stringify(other);
        localStorage.setItem(k,raw);
        dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}));
        return [localStorage.getItem(k)===raw,sessionStorage.getItem(k+'.active.clean')];
      },key);
      assert.deepEqual(conflict,[true,null]);
      await p.waitForTimeout(100);
      assert.equal(conflictSeen,true);
    }
    assert.deepEqual(errors,[]);
  }finally{await p.close()}
}
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{for(const wide of [false,true])await test(b,wide)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
