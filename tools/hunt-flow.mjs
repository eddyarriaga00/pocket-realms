// Walk all combinations of evidence, routes and frame rates using the real hunt.
import assert from 'node:assert/strict';
import {ROAD,createHunt,huntStop} from '../js/eclipse/hunt.js';
import {memories} from '../js/eclipse/passage.js';
globalThis.document={body:{classList:{add(){},remove(){},toggle(){}}}};
const stops=['waking','lantern','berries','tags','trunk','reach','banners'].map(id=>({id,quick:true}));
function run(hz,mask){
  const seen={waking:true},f={seen,step:0,dawn:{road:true}};
  const P={stats:{lostForest:f},x:444,y:284,food:0,hp:50,maxHp:100};
  const saved=[],silent=()=>{};
  const g={P,T:1,makeHunter:()=>({}),save:()=>saved.push({...seen,y:P.y}),
    removeEnemy:silent,release:silent,pick:silent,sfx:silent,shake:silent,
    refresh:silent,dread:silent,say:silent,farStep:silent,camera:silent};
  let h=createHunt(g);
  const tick=n=>{for(let i=0;i<n;i++)h.tick(1/hz)};
  tick(1);
  for(let i=1;i<=4;i++){
    const stop=stops[i];
    P.y=ROAD[stop.id][1]+.5;tick(1);
    assert.equal(huntStop(f,stops),stop);
    if(mask&(1<<(i-1))){
      assert.ok(h.use(stop));
      if(i===4){
        tick(Math.floor(hz/2));
        assert.ok(h.climbing());
        assert.ok(!seen.trunk&&!saved.some(s=>s.trunk),'cedar counted before landing');
        tick(hz);
        assert.ok(!h.climbing()&&saved.at(-1).y<244);
      }
    }
  }
  P.y=243;tick(6*hz);
  assert.equal(huntStop(f,stops).id,'reach');
  assert.equal(P.food,mask&2?34:0);
  assert.equal(h.state.ph,'');
  assert.ok(!h.state.glanceAt,'late berry scene after the cedar');
  // Recreate from a checkpoint taken by an older build just before the vault.
  seen.trunk=true;P.y=246.4;P.x=441.6;
  h=createHunt(g);tick(1);
  assert.equal(huntStop(f,stops).id,'trunk');
  h.use(stops[4]);tick(3);f.away=true;tick(1);
  assert.ok(!h.climbing());
}
for(const hz of [20,30,60,120])for(let mask=0;mask<16;mask++)run(hz,mask);
console.log('64 Hunter road combinations, interrupted climbs and legacy saves passed');

// A resolved bridge call must behave like the same chase's retry, even after
// the hunt object is rebuilt or discarded during a detour.
assert.doesNotMatch(memories({seen:{},dawn:{road:1}}),/on the bridge/);
for(const bridgeReply of [false,true]){
  const f={step:0,dawn:{road:1,bridgeReply},seen:{waking:true,lantern:true,berries:true,tags:true,trunk:true,reach:true}};
  const P={stats:{lostForest:f},x:0,y:0},noop=()=>{};
  const hunt=createHunt({P,T:1,makeHunter:()=>({}),removeEnemy:noop,place(x,y){Object.assign(P,{x,y})},
    save:noop,refresh:noop,camera:noop,tip:noop,say:noop,dread:noop,sfx:noop,buzz:noop,
    release(){assert.fail('Completed bridge stopped the player again')}});
  for(let attempt=0;attempt<2;attempt++){
    hunt.tick(.02);
    assert.equal(hunt.state.ph,'run');
    assert.equal(P.y,ROAD.again[1]);
    P.y=225.8;
    for(let i=0;i<80;i++)hunt.tick(.02);
    assert.equal(hunt.state.ph,'run');
    assert.ok(hunt.state.bridge);
    assert.equal(f.dawn.bridgeReply,bridgeReply);
    assert.match(memories(f),bridgeReply?/I knocked twice/:/before I could give him both/);
    f.away=true;hunt.tick(.02);f.away=false;
  }
}

// From either end of interaction range the boots must clear the same log.
// Lingering on the far side must not respawn the hidden pursuer every tick.
for(const hz of [20,30,60,120])for(const gap of [-.25,0,.8,1.5]){
  let spawns=0;
  const seen={waking:true,lantern:true,berries:true,tags:true};
  const f={step:0,dawn:{road:true},seen};
  const P={stats:{lostForest:f},x:ROAD.trunk[0],y:ROAD.trunk[1]+gap};
  const noop=()=>{},hunt=createHunt({P,T:1,makeHunter(){spawns++;return {}},sfx:noop,dread:noop,
    save:noop,refresh:noop,removeEnemy:noop,release:noop,shake:noop,say:noop});
  hunt.tick(1/hz);
  hunt.use(stops[4]);
  assert.ok(hunt.busy()&&hunt.view().held);
  let peak=0;
  for(let i=0;i<hz*10;i++){
    hunt.tick(1/hz);
    if(Math.abs(P.y-ROAD.trunk[1]+1.15)<.15)peak=Math.max(peak,hunt.view().lift);
  }
  assert.ok(peak>.81,'Vault missed the top of the cedar');
  assert.ok(seen.trunk&&!hunt.busy()&&!hunt.held());
  assert.equal(spawns,1,'Hidden Hunter rebuilt while the player was standing still');
}
console.log('16 cedar approaches, crest clearance and idle spawn checks passed');

// Incomplete old journals must never send the player south to redo a clue.
// Only saves that recorded a completed bridge signal start on the bridge.
for(const banners of [true,false])for(const bridgeReply of [true,false,undefined]){
  const f={step:0,dawn:{road:1,huntBeat:'bridge',bridgeReply},seen:{berries:true,tags:'passed'}};
  if(banners)f.seen.banners=true;
  else f.seen.reach=true;
  const P={stats:{lostForest:f},x:440,y:215},noop=()=>{};
  const hunt=createHunt({P,T:1,makeHunter:()=>({}),place(x,y){Object.assign(P,{x,y})},
    refresh:noop,save:noop,camera:noop,say:noop,lie(){assert.fail('Replayed the opening after the Hunter')}});
  hunt.tick(.02);
  assert.equal(hunt.state.ph,banners?'watch':'run');
  assert.equal(huntStop(f,stops)?.id,banners?undefined:'banners');
  assert.equal(f.seen.lantern,'passed');
  assert.equal(f.seen.trunk,'passed');
  assert.equal(f.seen.berries,true);
  assert.equal(f.seen.tags,'passed');
  if(!banners){
    assert.equal(P.y,bridgeReply===undefined?ROAD.again[1]:ROAD.bridge[1]);
    assert.equal(!!hunt.state.bridge,bridgeReply!==undefined);
    assert.equal(f.dawn.bridgeReply,bridgeReply);
  }
}
console.log('6 sparse journal and bridge recovery cases passed');

// Only a freshly finished supper may start the run. Old storm saves and
// players using reduced motion must keep their position and wake normally.
{
  const noop=()=>{};
  Object.assign(document,{createElement:()=>({append:noop,remove:noop}),querySelector:()=>null,
    addEventListener:noop,removeEventListener:noop});
  let cue;
  document.body.append=b=>{cue=b};
  const tap=()=>cue.onclick({preventDefault:noop,stopPropagation:noop});
  for(const hz of [15,30,60,120])for(const route of ['supper','old','calm','reading',4.12,5.4,6]){
    let saves=0;
    cue=null;
    const f={step:0,child:{done:true},dawn:{road:true},seen:{}};
    if(route!=='old')f.dawn.flight=1;
    if(route==='reading')f.line=1;
    const P={x:ROAD.wake[0],y:ROAD.wake[1],stats:{lostForest:f}};
    const poses=[],captions=[];
    const h=createHunt({P,T:1,save:()=>saves++,available:()=>true,release:noop,sfx:noop,buzz:noop,refresh:noop,
      gentle:()=>route==='calm',lie:on=>poses.push(on?'ground':'run'),
      buckle:()=>poses.push('knee'),say:(_,line)=>captions.push(line),
      call:line=>{captions.push(line)},speaking:()=>false,warm:noop});
    h.tick(1/hz);
    if(typeof route==='number'){
      assert.equal(cue,null,'Skip offered before the lines');
      for(let i=0;i<Math.ceil(hz*route);i++)h.tick(1/hz);
      tap();tap();
      assert.equal(saves,1);
      assert.equal(poses.filter(p=>p==='ground').length,1);
      assert.ok(!h.busy());
    }else if(route==='supper'){
      assert.ok(h.busy());
      for(let i=0;h.busy();i++){
        const y=P.y;
        assert.ok(i<hz*8);
        h.tick(1/hz);
        assert.ok(P.y>=y-1e-6&&P.y-y<=2.1/hz,'cedar stride reversed or skipped');
      }
      assert.deepEqual(poses,['run','knee','ground']);
      assert.deepEqual(captions.slice(1),['Behind you: “Come here.”','Ahead, too close: “Come here.”']);
      assert.equal(saves,1);
    }else{
      assert.equal(cue,null);
      assert.deepEqual(poses,['ground']);
      assert.ok(!h.busy());
    }
    assert.deepEqual([P.x,P.y],ROAD.wake);
    assert.ok(!f.dawn.flight&&!f.seen.waking);
  }
}
console.log('28 supper runs, skip timings, older storm saves, paused pages and reduced motion cases passed');
// A busy or slow voice holds the run, and an interrupted line resumes in place.
{
  const noop=()=>{},frames=[];
  globalThis.requestAnimationFrame=fn=>frames.push(fn);
  const flight=({prior=0,load=0}={})=>{
    const f={step:0,child:{done:true},dawn:{road:true,flight:1},seen:{}};
    const P={x:ROAD.wake[0],y:ROAD.wake[1],stats:{lostForest:f}};
    const w={f,P,now:0,paused:false,prone:false,clips:[]};
    w.h=createHunt({P,T:1,save:noop,available:()=>!w.paused,release:noop,sfx:noop,buzz:noop,refresh:noop,
      gentle:()=>false,lie:on=>w.prone=on,buckle:()=>w.prone=true,say:noop,warm:noop,
      speaking:()=>w.now<prior||w.clips.some(c=>c.live),
      call:(text,tone)=>{const c={text,resume:tone.resume||0,from:w.now+load,at:w.h.state.t,prone:w.prone,stopped:false,
        get time(){return this.resume+Math.max(0,w.now-this.from)},
        get live(){return !this.stopped&&this.time<1.14},stop(){this.stopped=true}};w.clips.push(c);return c}});
    w.tick=()=>{w.now+=1/60;w.h.tick(1/60)};
    w.until=done=>{for(let i=0;!done();i++){assert.ok(i<1800,'flight stalled');w.tick()}};
    w.pause=()=>{w.paused=true;frames.splice(0).forEach(fn=>fn());w.paused=false};
    return w;
  };
  const together=clips=>{
    for(const [c,at] of [[clips.at(-2),2.3],[clips.at(-1),3.86]]){
      assert.ok(Math.abs(c.at-at)<.05,'line drifted from the run: '+c.at);
      assert.ok(!c.prone,'line began after the fall');
    }
  };
  for(const delay of [{prior:8},{load:2}]){
    const w=flight(delay);
    w.until(()=>w.now>3.5);
    assert.equal(w.h.state.t,2.3);
    assert.ok(!w.P.moving&&!w.prone);
    w.until(()=>!w.h.state.ph);
    assert.equal(w.clips.length,2);together(w.clips);
    assert.ok(!w.f.dawn.flight);
  }
  // Early, middle and end of each of the two words, on both lines.
  for(const line of [0,1])for(const at of [.02,.15,.45,.65,.8,1.1]){
    const w=flight(),key=line?'flinch':'glance';
    w.until(()=>w.clips[line]?.time>=at);
    const pose=()=>[w.h.state.t,w.h.state.foot,w.P.x,w.P.y,w.prone,w.h.view().heed[key],w.h.state.landed];
    const before=pose(),cursor=w.clips[line].time;
    w.pause();
    assert.ok(w.clips[line].stopped);
    assert.deepEqual(pose(),before,'pause changed the pose');
    w.until(()=>w.clips.length===line+2);
    assert.equal(w.clips[line+1].resume,cursor);
    assert.deepEqual(pose(),before,'restart moved the runner');
    if(at<.15)w.until(()=>w.h.view().heed[key]>.9);
    w.until(()=>!w.h.state.ph);
    assert.equal(w.clips.length,3);together(w.clips.filter(c=>c!==w.clips[line+1]));
    assert.ok(w.prone&&!w.f.dawn.flight);
  }
}
console.log('held and resumed flight calls stay with the run');
