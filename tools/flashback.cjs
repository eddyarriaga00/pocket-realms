// BASE=http://127.0.0.1:8203 node tools/flashback.cjs   (CHROMIUM=path or WEBKIT=path)
// Chapter two's staging with isolated saves: arrival, handover, runs, door and graves.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await (process.env.CHROMIUM?chromium:webkit).launch({
    executablePath:process.env.CHROMIUM||process.env.WEBKIT});
  const errors=[];
  async function open(beat,extra,at,calm=false){
    const p=await browser.newPage({viewport:{width:435,height:760},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.addInitScript(({beat,extra,at,calm})=>{
      if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,name:'Kit',look:{avatar:1},
        x:at[0]*16,y:at[1]*16,hp:100,maxHp:100,inv:{},food:90,warm:100,lvl:1,day:1,t:.9,
        stats:{lostForest:{campaign:true,edition:1,mode:'standard',step:0,age:7,child:{v:6,beat,said:{},...extra}}}}));
    },{beat,extra,at,calm});
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3&&document.body.classList.contains('playing'));
    return p;
  }
  const until=(p,fn,arg)=>p.waitForFunction(fn,arg,{timeout:90000,polling:50});
  const beat=p=>p.evaluate(()=>__game.P.stats.lostForest.child.beat);
  const put=(p,x,y)=>p.evaluate(([x,y])=>Object.assign(__game.P,{x:x*16,y:y*16}),[x,y]);
  const parents=p=>p.evaluate(()=>Object.fromEntries([...__r3.chars]
    .filter(([a,{ch}])=>['Mother','Father'].includes(a.name)&&ch.root.visible)
    .map(([a,{ch}])=>[a.name,ch.root.position.x])));
  const hunter=p=>p.evaluate(()=>{
    for(const [e,b] of __r3.beasts)if(e.hunter&&b.outer.visible)return e.fade;
    return null;
  });
  // Record whether a black cut ever covers the picture.
  const watchCuts=p=>p.evaluate(()=>{window.__cut=false;new MutationObserver(()=>{
    if(document.querySelector('#storyFade'))window.__cut=true;
  }).observe(document.body,{childList:true})});
  const talk=async(p,next)=>{
    for(let i=0;i<60&&await beat(p)!==next;i++){
      const act=p.locator('#forestScene[open] footer button').last();
      if(await act.count())await act.tap().catch(()=>{});
      await p.waitForTimeout(700);
    }
    assert.equal(await beat(p),next);
  };
  try{
    for(const calm of [false,true]){
      const p=await open(9,{},[445,296],calm);
      for(let i=0;i<60&&await beat(p)!==10;i++){
        const card=p.locator('#chapCard button');
        if(await card.count())await card.last().tap().catch(()=>{});
        await p.waitForTimeout(500);
      }
      await until(p,()=>[...__r3.chars.keys()].some(a=>a.name==='Mother'));
      const first=(await parents(p)).Mother;
      if(calm)assert.ok(Math.abs(first-447.55)<.1,'reduced motion finds her there');
      else assert.ok(first>448.5,'she is still on the road '+first);
      // An early tap is held until they pull up, then opens the same page.
      await put(p,447.9,291.6);
      await until(p,()=>!document.querySelector('#bUse').hidden);
      await p.tap('#bUse');
      await until(p,()=>document.querySelector('#forestScene[open]'));
      assert.ok(Math.abs((await parents(p)).Mother-447.55)<.1);
      await watchCuts(p);
      await talk(p,11);
      await p.waitForTimeout(1200);
      assert.equal(await p.evaluate(()=>window.__cut),calm,calm?'reduced motion keeps the cut':'no cut into the run');
      if(!calm){
        await until(p,()=>[...__r3.chars].some(([a,{ch}])=>a.name==='Mother'&&ch.root.position.x>449));
        await until(p,()=>[...__r3.beasts].some(([e])=>e.hunter&&e.fade===1));
      }
      await p.close();
      console.log(calm?'calm':'full','crossing passed');
    }

    let p=await open(11,{chase:2,carry:{threw:false}},[440.5,204]);
    await until(p,()=>Math.abs(__game.P.y/16-236)<2);
    await put(p,440.5,203.5);
    await until(p,()=>document.querySelector('#storyFade'));
    // The page is saved before the fade, so a reload lands at the bolt.
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.dialogue.part),'bolt');
    await until(p,()=>document.querySelector('#forestScene[open]'));
    assert.deepEqual(await p.evaluate(()=>[__game.room.inside,__game.P.stats.lostForest.child.said.carry]),[true,'quiet']);
    await p.close();
    console.log('door passed');

    for(const calm of [false,true]){
      p=await open(14,{chase:1,echo:{beat:14,hits:1}},[440.6,229],calm);
      await until(p,()=>[...__r3.beasts].some(([e])=>e.hunter));
      await put(p,440.3,210.6);
      if(!calm){
        const seen=[];
        for(let i=0;i<200&&await beat(p)===14;i++){seen.push(await hunter(p));await p.waitForTimeout(60)}
        assert.ok(seen.some(f=>f>0&&f<.9),'it thins on screen '+seen);
      }
      await until(p,()=>__game.P.stats.lostForest.child.beat===15);
      await p.close();
      console.log(calm?'calm':'full','rout passed');
    }

    p=await open(12,{i:1},[450.2,293.6]);
    await p.waitForTimeout(1000);
    await put(p,449.4,291.9);
    await until(p,()=>!document.querySelector('#bUse').hidden);
    await p.tap('#bUse');
    const path=[];
    for(let i=0;i<200&&!await p.locator('#forestScene[open]').count();i++){
      path.push(await p.evaluate(()=>[__game.P.x/16,__game.P.y/16]));
      await p.waitForTimeout(40);
    }
    assert.ok(path.some(([x])=>x>449.6&&x<450.2),'he walks there '+JSON.stringify(path));
    assert.deepEqual(await p.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.P.stats.lostForest.child.i]),[450.35,292.45,2]);
    await p.close();
    console.log('graves passed');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
