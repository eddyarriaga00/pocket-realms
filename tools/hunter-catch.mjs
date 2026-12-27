// Caught on the run: braced where they were touched, the Hunter backs off, the chase resumes.
import assert from 'node:assert/strict';
import {ROAD,CATCH,createHunt} from '../js/eclipse/hunt.js';
const noop=()=>{},T=16;
let cue;
globalThis.document={body:{classList:{add:noop,remove:noop,toggle:noop},append:b=>{cue=b}},querySelector:()=>null,
  createElement:()=>({append:noop,remove:noop,style:{setProperty:noop}}),addEventListener:noop,removeEventListener:noop};
const knock=()=>cue.onclick({preventDefault:noop,stopPropagation:noop});
const road=()=>({step:0,dawn:{road:true},seen:{waking:true,lantern:true,berries:true,tags:true,trunk:true,reach:true}});
// Only what the journal and health save: everything else is rebuilt.
function chase(hz,{gentle=false,f=road(),hp=100}={}){
  const P={stats:{lostForest:f},x:0,y:0,hp,maxHp:100},count={hit:0,release:0,save:0,place:0};
  const hunt=createHunt({P,T,makeHunter:(x,y)=>({x,y}),removeEnemy:noop,refresh:noop,say:noop,sfx:noop,dread:noop,
    buzz:noop,camera:noop,lie:noop,gentle:()=>gentle,available:()=>true,hit:()=>count.hit++,release:()=>count.release++,
    save:()=>count.save++,place(x,y){count.place++;Object.assign(P,{x:x*T,y:y*T})}});
  const S=hunt.state,tick=()=>hunt.tick(1/hz);
  tick();tick();
  assert.equal(S.ph,'run');
  const touch=(ox=0,oy=1)=>{S.grace=0;S.h.x=P.x+ox*T;S.h.y=P.y+oy*T;tick()};
  // North with the stick held, as the game moves the child whenever the scene allows.
  const run=until=>{for(let i=0;!until();i++){assert.ok(i<hz*20,S.ph);if(!hunt.busy())P.y-=5*T/hz;tick()}};
  return {f,P,hunt,S,count,tick,touch,run};
}
let cases=0;
for(const hz of [20,30,60,120])for(const gentle of [false,true])for(const reply of [undefined,false,true])
for(const [ox,oy] of [[0,1],[1,0],[-1,0],[0,-1],[.7,.7],[-.7,-.7],[0,0]]){
  const f=road();if(reply!==undefined)Object.assign(f.dawn,{huntBeat:'bridge',bridgeReply:reply});
  const {P,S,hunt,count,tick,touch}=chase(hz,{gentle,f});
  // Off the checkpoint, so any teleport would show.
  P.x+=.8*T;P.y+=(reply===undefined?.6:-.4)*T;
  const here=[P.x,P.y],journal=JSON.stringify(f),places=count.place,saves=count.save,releases=count.release;
  Object.assign(P,{dashT:.1,dashBuf:.2,rollT:.3});
  touch(ox,oy);
  assert.equal(S.ph,'caught');assert.equal(P.hp,90);assert.equal(count.hit,1);assert.equal(S.arm.k,1);
  assert.ok(hunt.busy()&&hunt.held());assert.deepEqual([P.dashT,P.dashBuf,P.rollT],[0,0,0]);
  const near=Math.hypot(S.h.x-P.x,S.h.y-P.y);
  let time=0,kneel=0,last=[S.h.x,S.h.y];
  while(S.ph==='caught'){
    Object.assign(P,{x:P.x+T,jT:.3,jz:1});tick();time+=1/hz;
    assert.deepEqual([P.x,P.y],here,'moved off the catch point');assert.deepEqual([P.jT,P.jz],[0,0]);
    assert.ok(Math.hypot(S.h.x-last[0],S.h.y-last[1])<22*T/hz,'Hunter jumped');
    last=[S.h.x,S.h.y];
    // Never wider or further ahead than the touch: only the southward retreat is long.
    assert.ok(Math.abs(S.h.x-P.x)<=near+1e-6&&P.y-S.h.y<=near+1e-6,'swung out off the road');
    assert.ok(Math.hypot(S.h.x-P.x,S.h.y-P.y)>=near-1e-6,'passed through the child');
    const {miss}=hunt.view();
    if(miss){kneel=Math.max(kneel,miss.kneel);if(gentle)assert.equal(miss.jolt,0)}
    assert.equal(hunt.cam().id,gentle||S.ph!=='caught'?'huntRun':'huntCaught');
    assert.equal(hunt.press('roll'),false);
    assert.ok(time<3);
  }
  assert.ok(Math.abs(time-CATCH.end)<=1/hz+1e-9);assert.ok(kneel>.99);
  assert.ok(Math.abs(S.h.x-P.x)<1e-6&&Math.abs(S.h.y-P.y-CATCH.gap*T)<1e-6);
  assert.ok(S.h.openArm===undefined&&S.h.counterTime===undefined&&S.arm===null);
  assert.equal(S.grace,1.6);assert.ok(!hunt.busy());assert.equal(hunt.view().miss,null);
  assert.equal(JSON.stringify(f),journal);assert.equal(count.place,places);assert.equal(count.save,saves);
  assert.equal(count.release,releases,'held input was dropped');
  // Grace holds it still, then it comes on again.
  const y=S.h.y;for(let i=0;i<hz;i++)tick();assert.equal(S.h.y,y);assert.equal(P.hp,90);
  for(let i=0;i<hz;i++)tick();assert.ok(S.h.y<y&&S.h.echoYaw===undefined);
  assert.equal(S.ph,'run');
  cases++;
}
console.log(cases+' catches from every side, frame rate and bridge reply passed');

// A catch just short of each threshold, with the stick held through the grace.
for(const hz of [20,30,60,120])for(const answer of [true,false]){
  let c=chase(hz);
  c.P.y=226.05*T;c.touch();assert.equal(c.S.ph,'caught');
  c.run(()=>c.S.ph==='bridge');
  assert.ok(c.P.y>225.5*T,'the call came late');assert.ok(c.S.grace>0);
  if(answer){knock();knock()}
  c.run(()=>c.S.ph==='run');
  assert.equal(c.f.dawn.bridgeReply,answer);
  // Reload in the middle of a second catch: same reply, no second call.
  c.touch();assert.equal(c.S.ph,'caught');
  c=chase(hz,{f:JSON.parse(JSON.stringify(c.f)),hp:c.P.hp});
  assert.deepEqual([c.P.x,c.P.y],ROAD.bridge.map(v=>v*T));assert.equal(c.P.hp,80);
  assert.equal(c.f.dawn.bridgeReply,answer);assert.equal(c.hunt.view().miss,null);
  assert.equal(c.S.h.openArm,undefined);
  c.P.y=(ROAD.banners[1]+.55)*T;c.touch();assert.equal(c.S.ph,'caught');
  c.run(()=>c.S.ph!=='caught'&&c.S.ph!=='run');
  assert.equal(c.S.ph,'watch');assert.ok(c.f.seen.banners&&c.S.grace>0);
  assert.equal(c.S.h.echoYaw,undefined);assert.equal(c.f.dawn.huntBeat,undefined);
}
console.log('8 catches short of the bridge and banners, with mid-catch reloads, passed');

// A hop can cross low obstacles: the touch waits for the landing.
{
  const {P,S,count,tick,touch}=chase(60);
  P.jT=.3;touch();
  for(let i=0;i<20;i++)tick();
  assert.equal(S.ph,'run');assert.equal(count.hit,0);
  P.jT=0;tick();assert.equal(S.ph,'caught');assert.equal(count.hit,1);
}
// The cost still stops at a quarter, and a detour mid-catch starts clean.
{
  const {f,P,S,hunt,count,tick,touch}=chase(60,{hp:30});
  touch();assert.equal(P.hp,25);
  f.away=true;tick();assert.equal(S.ph,'');assert.equal(S.h,null);assert.equal(S.recoil,null);
  f.away=false;P.x=P.y=0;tick();tick();
  assert.equal(S.ph,'run');assert.deepEqual([P.x,P.y],ROAD.again.map(v=>v*T));assert.equal(S.runMiss,0);
  assert.equal(hunt.view().miss,null);assert.equal(count.hit,1);
}
console.log('hop landing, health floor and mid-catch detour passed');
