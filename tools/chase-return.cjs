// Begin from the pre-change post-sever checkpoint, let the live Hunter close
// the gap and take the bridge in either order. No access to player slots.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8247';
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const knocks of [1,2,0]){
   if(process.argv.length>2&&!process.argv.slice(2).includes(String(knocks)))continue;
   const wide={width:640,height:435},tall={width:435,height:640};
   const p=await browser.newPage({viewport:knocks===1?tall:wide,hasTouch:true,isMobile:true,serviceWorkers:'block'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(/frame failed|checkpoint failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
   await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await p.addInitScript(n=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const f={campaign:true,edition:1,step:0,age:12,mode:'standard',dawn:{intro:1,road:1},
      seen:{waking:true,lantern:true,berries:'passed',tags:true,trunk:true,reach:true}};
    if(n===1)localStorage.setItem('pocketrealms.focusHud','1');
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.8*16,y:232.6*16,hp:100,maxHp:100,
      food:95,warm:98,day:3,t:.25,name:'Aster',inv:{wood:7},lvl:5,xp:4,stats:{lostForest:f}}));
   },knocks);
   const wait=(ph,t=0)=>p.waitForFunction(([ph,t])=>window.__game?.hunt.state.ph===ph&&__game.hunt.state.t>=t,[ph,t],{timeout:18000});
   const load=async rotate=>{
    if(rotate){await p.setViewportSize(knocks===1?wide:tall);await p.reload()}
    else await p.goto(base+'/play.html');
    await p.tap('#start.ready #tapGo');await wait('run');
   };
   const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+knocks+'-'+name+'.jpg'})};
   const stage=y=>p.evaluate(y=>Object.assign(__game.P,{x:440.5*16,y:y*16,vx:0,vy:0})&&true,y);
   const read=()=>p.evaluate(()=>{
    const {P,hunt}=__game,{ph,h,t,grace}=hunt.state,{dawn,seen}=P.stats.lostForest;
    return {x:P.x/16,y:P.y/16,ph,t,hp:P.hp,wood:P.inv.wood,xp:P.xp,grace,busy:hunt.busy(),
     gap:h?Math.hypot(h.x-P.x,h.y-P.y)/16:null,reply:dawn.bridgeReply,count:dawn.bridgeKnocks,
     shown:document.body.classList.contains('huntCine'),berries:seen.berries,banners:seen.banners};
   });
   try{
    await load(false);
    const old=await read();
    if(knocks===1){
     await stage(229.4);await wait('caught');await shot('contact');
     await wait('caught',.92);await shot('knee');
     const hit=await read();
     assert.ok(hit.busy&&hit.shown&&Math.abs(hit.y-229.4)<.1);
     await p.keyboard.down('w');
     await wait('run');const up=await read();await shot('ready');
     assert.ok(!up.busy&&!up.shown&&up.grace>0&&up.gap>5);
     assert.ok(up.hp<hit.hp+1&&hit.hp<old.hp&&Math.abs(up.y-hit.y)<.55);
    }
    if(knocks!==1)await stage(225.8);
    await wait('bridge',.45);
    if(knocks===1)await p.keyboard.up('w');
    for(let i=0;i<knocks;i++)await p.tap('#sceneCue');
    await wait('run');const reply=await read();
    assert.equal(reply.reply,knocks===2);
    if(knocks<2)assert.equal(reply.count,knocks);
    await stage(222.6);await wait('caught',.89);await shot('bridge');
    const second=await read();assert.ok(Math.abs(second.y-222.6)<.1&&second.hp<reply.hp);
    if(knocks===2)await wait('run');
    await load(true);
    const resume=await read();console.log(knocks,resume);
    assert.equal(resume.reply,knocks===2);assert.equal(resume.count,reply.count);
    assert.ok(Math.abs(resume.y-225.8)<.15&&!resume.busy&&!resume.shown);
    assert.equal(resume.wood,7);assert.equal(resume.berries,'passed');
    assert.equal(resume.xp,old.xp);
    await p.keyboard.down('w');
    await wait('watch');await p.keyboard.up('w');
    // A two-knock head start can leave the Hunter *behind the camera*
    // for the first second. Check only once it has reached the banners.
    await p.waitForFunction(()=>__game.hunt.state.h.y/16<218.9);
    await shot('safe');
    assert.equal((await read()).banners,true);
    // The Hunter must leave the view clear, but still be there if we turn.
    const cloak=()=>p.evaluate(()=>{
     const {h}=__game.hunt.state;
     return __r3.scene.children.find(o=>o.isGroup&&Math.abs(o.position.x-h.x/16)<.02&&
       Math.abs(o.position.z-h.y/16)<.02&&Math.abs(o.scale.x-.94)<.01)?.visible;
    });
    assert.ok(!await cloak(),'Hunter blocking the road');
    await p.evaluate(()=>{__game.P.angle=Math.PI/2;__game.recentre()});
    await p.waitForTimeout(1600);await shot('lookback');
    assert.equal(await cloak(),true,'Hunter missing when looking back');
    assert.equal(await p.locator('#sceneCue,#huntCue,#recovery[open]').count(),0);
    assert.deepEqual(errors,[]);
   }catch(e){console.error(errors,await read().catch(()=>null));await shot('error');throw e}
   finally{await p.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
