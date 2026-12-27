// Interrupt a real WebKit encounter at each earned beat, rotating between loads.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const base=process.env.BASE||'http://127.0.0.1:8203';
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 const portrait={width:435,height:640},wide={width:640,height:435};
 const p=await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(/Game frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
 await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await p.addInitScript(()=>{
  const key='pocketrealms.save.v2';
  if(localStorage.getItem(key))return;
  const f={campaign:true,edition:1,step:0,age:12,mode:'standard',dawn:{intro:1,road:1},seen:{waking:true,lantern:true,berries:'passed',tags:'passed',trunk:true}};
  localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.9*16,y:237.25*16,hp:118,maxHp:118,food:95,warm:98,day:3,t:.25,name:'Ash',inv:{wood:7},lvl:5,xp:4,stats:{lostForest:f}}));
 });
 const wait=(ph,t=0)=>p.waitForFunction(([ph,t])=>window.__game?.hunt?.state.ph===ph&&__game.hunt.state.t>=t,[ph,t],{timeout:16000});
 const load=async(size,ph)=>{
  if(size){await p.setViewportSize(size);await p.reload()}
  else await p.goto(base+'/play.html');
  await p.tap('#start.ready #tapGo');await wait(ph);
 };
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg'})};
 const read=()=>p.evaluate(()=>{
  const {hunt,P}=__game,{ph,t,miss,bridge}=hunt.state;
  const {seen,dawn}=JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest;
  return {ph,t,miss,bridge,x:P.x/16,y:P.y/16,hp:P.hp,xp:P.xp,wood:P.inv.wood,seen,beat:dawn.huntBeat,reply:dawn.bridgeReply};
 });
 const contact=async()=>p.evaluate(()=>{
  const {T,chars,gy}=__r3,rig=chars.get(__game.P).ch;
  const joint=name=>rig.bones['DEF-'+name].getWorldPosition(new T.Vector3());
  const above=b=>b.y-gy(b.x*16,b.z*16);
  const palm=joint('handL'),knee=joint('shinL');
  return {left:above(joint('footL')),right:above(joint('footR')),knee:above(joint('shinR')),
    gap:palm.distanceTo(knee),hip:above(joint('hips'))};
 });
 const checkBrace=async()=>{
  const {left,right,knee,gap,hip}=await contact();
  assert.ok([left,right,knee].every(y=>y>0&&y<.115),'boots or knee off the road');
  assert.ok(gap<.06&&hip<.32,'hand missed the knee or hips stayed upright');
 };
 const approach=async y=>p.evaluate(y=>{Object.assign(__game.P,{x:440.5*16,y:y*16})},y);
 try{
  await load(null,'rise');
  const before=await read();
  await wait('roll',1);await wait('down',1.25);await checkBrace();await shot('portrait-brace');
  const rolled=await read();
  assert.equal(rolled.miss,1);
  assert.ok(rolled.hp<before.hp);
  await wait('roll',1.25);await p.tap('#huntCue');
  assert.equal((await read()).beat,'cut');
  await load(wide,'rise');await wait('cut',.94);await p.waitForSelector('#huntCue[data-ready]');await shot('wide-cut');
  await wait('down',.97);await checkBrace();await shot('wide-brace');
  const hit=await read();assert.ok(hit.hp<rolled.hp);
  await load(portrait,'rise');await wait('cut',.48);
  const retry=await read();assert.equal(retry.miss,2);assert.ok(Math.abs(retry.hp-hit.hp)<1);
  await shot('portrait-cut');
  await wait('cut',1.21);await p.tap('#huntCue');await wait('sever');
  assert.equal((await read()).beat,'sever');
  await load(wide,'sever');await wait('sever',1.12);await shot('wide-sever');await wait('run');
  const run=await read();assert.equal(run.seen.reach,true);assert.equal(run.beat,undefined);
  await approach(225.8);await wait('bridge');
  await p.focus('#sceneCue');await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');
  assert.match(await p.innerText('#sceneCue'),/again/i);assert.equal((await read()).reply,undefined);
  await load(portrait,'run');assert.ok(Math.abs((await read()).y-232.6)<.2);
  await approach(225.8);await wait('bridge',.5);await shot('portrait-bridge');
  await p.tap('#sceneCue');await p.tap('#sceneCue');
  assert.equal((await read()).reply,true);
  await load(wide,'run');const bridge=await read();
  assert.equal(bridge.bridge,1);assert.ok(Math.abs(bridge.y-225.8)<.2);
  await p.waitForFunction(()=>document.querySelector('#quest')?.innerText.includes('between the banners'),null,{timeout:2500});
  await approach(216.3);await wait('watch');
  const end=await read();assert.equal(end.seen.banners,true);assert.equal(end.beat,undefined);
  assert.equal(end.reply,true);assert.equal(end.seen.berries,'passed');assert.equal(end.seen.lantern,true);
  assert.equal(end.wood,7);assert.equal(end.xp,before.xp);assert.deepEqual(errors,[]);
  console.log('Roll, retry, Cut, partial knock, completed reply and banner checkpoints passed',end);
 }catch(e){console.error(errors,await read().catch(()=>null));throw e}
 finally{await browser.close()}
})();
