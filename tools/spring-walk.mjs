// The walk to the spring lip and the reply shot after Kasumi.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {besideBench,packMark,packWalkShot,springLip,springStep,springRoute,springWalkShot,branchMark,branchFace,shoreMark,shoreYaw,shoreLift,shoreWalkShot} from '../js/eclipse/spring-walk.js';
import {forestHit} from '../js/eclipse/forest.js';
import {springShot,chapterShot,movingShot} from '../js/eclipse/director.js';
import {restoreSettlement,settlementStop,settle} from '../js/eclipse/settlement.js';
import {inStream} from '../js/eclipse/ford.js';
import {genWorld,solidTile,FLOORS} from '../js/world.js';

const T=16,world=genWorld(FLOORS[1].seed,1);
const chapter={campaign:true,edition:1,mode:'standard',dawn:{},step:5,age:12};
const blockedFor=f=>(x,y,r)=>forestHit(x/T,y/T,r/T,false,f)||
  [[-r,0],[r,0],[0,-r*.6],[0,r*.6]].some(([a,b])=>solidTile(world.tileAt(x+a,y+b)));
const blocked=blockedFor(chapter),clear=(x,z)=>!blocked(x*T,z*T,4);

assert.ok(springStep(chapter)&&clear(springLip.x,springLip.z));
for(const other of [{mode:'hardcore'},{age:13},{step:6},{campaign:false},{edition:0},{dawn:null},{done:true}]){
  const f={...chapter,...other};
  assert.equal(springStep(f),false);
  assert.equal(blockedFor(f)(springLip.x*T,springLip.z*T,4),true,'footprint unchanged '+JSON.stringify(other));
}

let routes=0;
const starts=[];
for(let r=.6;r<=2.6;r+=.4)for(let a=0;a<48;a++){
  const x=443.4+r*1.4*Math.cos(a*Math.PI/24),z=213.2+r*1.4*Math.sin(a*Math.PI/24);
  if(clear(x,z))starts.push([x,z]);
}
let slowest=0;
for(const [x,z] of starts){
  const began=performance.now();
  const path=springRoute(x,z,clear);
  slowest=Math.max(slowest,performance.now()-began);
  assert.ok(path,'no route from '+[x,z]);
  let at={x,z};
  for(const p of path){
    for(let i=0;i<=100;i++)assert.ok(clear(at.x+(p.x-at.x)*i/100,at.z+(p.z-at.z)*i/100),'hit a prop from '+[x,z]);
    at=p;
  }
  assert.deepEqual(at,springLip);
  routes++;
}
assert.equal(springRoute(443.4,213.2,clear),null,'inside the basin');
assert.equal(springRoute(470,213,clear),null,'too far to walk');
const finish=springWalkShot(springLip.x,springLip.z,false,.54);
const wash=springShot(0,0,{x:444.7,y:205.1},false);
assert.equal(finish.yaw,-.49);
assert.equal(finish.raise,1);
assert.ok(Math.abs(finish.at.x-wash.at.x)<1e-6&&Math.abs(finish.y-wash.y)<1e-6);
assert.equal(finish.dist,wash.dist);

// The reply holds on the mare for two seconds, then turns to the child.
const mare={x:444.7,y:205.1},child=farewell=>({x:springLip.x,y:springLip.z,farewell});
for(const still of [false,true]){
  assert.equal(springShot(1,0,mare,still,child('wick')).action,'listen');
  assert.equal(springShot(1,1.99,mare,still,child('wick')).action,'listen');
  for(const [farewell,gaze] of [['wick','birches'],['wrist','wrist'],[undefined,'birches']]){
    const shot=springShot(1,2,mare,still,child(farewell));
    assert.deepEqual([shot.action,shot.gaze,shot.at.x,shot.at.y],['answer',gaze,springLip.x,springLip.z]);
  }
}
assert.equal(springShot(1,2,mare,false,child('wrist')).touch,0);
assert.equal(springShot(1,3,mare,false,child('wrist')).touch,1);
assert.equal(springShot(1,3,mare,false,child('wick')).touch,0);
assert.equal(springShot(1,9,mare,false,null).action,'listen','other chapters keep the mare');
assert.equal(springShot(0,1,mare,false,child('wrist')).action,'wash');

assert.equal(springShot(0,0,mare,false,{x:441,y:213.2}).action,'knock','no dip away from the lip');
assert.equal(springShot(0,0,mare,true,{x:441,y:213.2}).elapsed,0);
assert.equal(springShot(0,0,mare,false,child('wick')).action,'wash');

// Leaving the lip on foot stays clear all the way west.
for(let x=springLip.x;x>=440.8;x-=.02)assert.ok(clear(x,springLip.z),'stuck leaving at '+x);

// A serialised save keeps the page, the farewell and its matching reply.
for(const [farewell,words,gaze] of [['wick',/white flame/,'birches'],['wrist',/thread on your wrist/,'wrist']]){
  for(const line of [0,1]){
    const f=JSON.parse(JSON.stringify({...chapter,cuts:3,line,interlude:true,dialogueStop:'mareWater',seen:{farewell}}));
    restoreSettlement(f);
    assert.deepEqual([f.line,f.dialogueStop,f.seen.farewell],[line,'mareWater',farewell]);
    assert.match(settlementStop(f).lines[1][2],words);
    assert.equal(springShot(1,2,mare,false,child(f.seen.farewell)).gaze,gaze);
  }
}

// Run the game's own walk functions against the same collision.
const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const slice=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to));
const code=slice('function storyPageActive','// Reserve only the lower movement corner')+
  slice('function hoofDry','function horseGround')+slice('const storyWalks','function morningTea');
function game(x,z,{line=0,gentle=false,saved,solid=blocked,stop='mareWater',riding=false}={}){
  const f=saved?.f??{...chapter,dawn:{},line,interlude:true,dialogueStop:stop};
  const P={x:saved?.x??x*T,y:saved?.y??z*T,angle:2,riding,stats:{lostForest:f}},log={scene:0,saves:0};
  const env={P,T,FLOOR:1,world,solidTile,inStream,bridgeSet:new Set(),tkey:()=>'',
    besideBench,packMark,springLip,springRoute,branchMark,branchFace,shoreMark,shoreYaw,G3:{gentle},blocked:solid,faceAngle:a=>a,
    setStance(){},releaseControls(){},resetTiming(){},sfx(){},
    roadRing:null,keeperOpen:false,CUTS:null,CHAPTER:{active:false},$:()=>({classList:{contains:()=>false}}),
    save:()=>{log.saves++;log.saved=JSON.stringify({f,x:P.x,y:P.y})},showForest:()=>log.scene++,
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    sceneCue:(label,answer,enabled)=>{Object.assign(log,{skip:answer,enabled});return {close(){log.closed=true}}},
    document:{hidden:false,getElementsByClassName:()=>[],getElementById:id=>['bag','map','journal','phone'].includes(id)?{classList:{contains:()=>false}}:null,querySelector:()=>null,body:{classList:{add(){},remove(){}}}}};
  const api=new Function(...Object.keys(env),
    'let springWalk=null,paused=false,lost=false,failures=0;'+code+
    'return {walkToSpring:f=>walkForStory(f,"mareWater"),walkToBranch:f=>walkForStory(f,"eastTrack"),walkToShore:f=>walkForStory(f,"wreck"),stepToSpring,walk:()=>springWalk,paused:()=>paused,pause:v=>{paused=v}}')(...Object.values(env));
  return {...api,f,P,log,document:env.document};
}
const atLip=g=>{
  assert.ok(Math.hypot(g.P.x/T-springLip.x,g.P.y/T-springLip.z)<1e-6,[g.P.x/T,g.P.y/T]);
  assert.equal(g.P.angle,0);
  assert.equal(blocked(g.P.x,g.P.y,4),false,'a reload keeps this position');
};
for(const [x,z] of [[441,213.2],[445.3,213.2],[443.4,210.9],[443.4,215.5],[445,215],[442.05,213.48]]){
  const g=game(x,z);
  assert.equal(g.walkToSpring(g.f),true);
  assert.equal(g.walkToSpring(g.f),true,'a second resume does not restart it');
  assert.equal(g.paused(),false,'the pending dialogue cursor must not freeze the approach');
  assert.equal(g.P.x,x*T,'nothing moves before the first step');
  let frames=0;
  while(g.walk()){
    const before=[g.P.x,g.P.y];
    g.stepToSpring(g.walk(),1/60);
    // Only the last snap onto the exact lip may follow the final step.
    assert.ok(Math.hypot(g.P.x-before[0],g.P.y-before[1])<=1.75*T/60+1e-6,'jumped');
    assert.ok(++frames<900,'stuck from '+[x,z]);
  }
  atLip(g);
  assert.deepEqual([g.log.scene,g.log.closed],[1,true]);
}
const skip=game(445.3,213.2);
skip.walkToSpring(skip.f);skip.stepToSpring(skip.walk(),.1);skip.log.skip();skip.log.skip();
atLip(skip);
assert.equal(skip.log.scene,1);
for(const [x,z,options] of [[441,213.2,{gentle:true}],[441,213.2,{line:1}],[443.4,213.2,{}],[springLip.x,springLip.z,{}]]){
  const g=game(x,z,options);
  assert.equal(g.walkToSpring(g.f),false);
  assert.equal(g.walk(),null);
  atLip(g);
}
// Pause and a hidden page disarm Skip. A repeat scene request unpauses the walk.
const held=game(441,213.2);
held.walkToSpring(held.f);
held.pause(true);assert.equal(held.log.enabled(),false);
assert.equal(held.walkToSpring(held.f),true);
assert.deepEqual([held.paused(),held.log.enabled()],[false,true]);
held.document.hidden=true;assert.equal(held.log.enabled(),false);

// Close mid-walk: the saved JSON resumes from that spot, with no jump.
const first=game(445.3,213.2);
first.walkToSpring(first.f);
for(let i=0;i<60;i++)first.stepToSpring(first.walk(),1/60);
assert.ok(first.walk());
const saved=JSON.parse(JSON.stringify({f:first.f,x:first.P.x,y:first.P.y}));
assert.equal(blocked(saved.x,saved.y,4),false);
const cold=game(0,0,{saved});
assert.equal(cold.walkToSpring(cold.f),true);
assert.deepEqual([cold.P.x,cold.P.y],[saved.x,saved.y]);
while(cold.walk())cold.stepToSpring(cold.walk(),1/60);
atLip(cold);
assert.deepEqual(JSON.parse(cold.log.saved).f,saved.f,'the walk writes no new save fields');

// A wall raised in the way is walked round, not skipped.
let wall=false;
const barred=(x,y,r)=>blocked(x,y,r)||wall&&Math.abs(x/T-441.3)<.2&&Math.abs(y/T-213.2)<.5;
const detour=game(440,213.2,{solid:barred});
detour.walkToSpring(detour.f);
wall=true;
let widest=0,count=0;
while(detour.walk()){
  const before=[detour.P.x,detour.P.y];
  detour.stepToSpring(detour.walk(),1/60);
  widest=Math.max(widest,Math.abs(detour.P.y/T-213.2));
  assert.ok(Math.hypot(detour.P.x-before[0],detour.P.y-before[1])<=1.75*T/60+1e-6,'teleported');
  assert.ok(++count<900);
}
assert.ok(widest>=.49,'went round '+widest);
atLip(detour);

// A blocked lip leaves the child where they are.
const sealed=game(441,213.2,{solid:()=>true});
assert.equal(sealed.walkToSpring(sealed.f),false);
assert.deepEqual([sealed.P.x/T,sealed.P.y/T],[441,213.2]);

// The fork uses the same walk, slower. A rider steps down and the mare stays there.
const atBranch=g=>assert.deepEqual([g.P.x,g.P.y,g.P.angle],[branchMark.x*T,branchMark.z*T,branchFace]);
for(const [x,z] of [[460.4,210.2],[462.9,210.9],[461.6,210.2]]){
  const g=game(x,z,{stop:'eastTrack',riding:true});
  assert.equal(g.walkToBranch(g.f),true);
  assert.deepEqual([g.P.x,g.P.y,g.P.riding],[x*T,z*T,false]);
  assert.deepEqual(g.f.dawn.mareAt,{x,y:z});
  let frames=0;
  while(g.walk()){
    const before=[g.P.x,g.P.y];
    g.stepToSpring(g.walk(),1/60);
    assert.ok(Math.hypot(g.P.x-before[0],g.P.y-before[1])<=1.15*T/60+1e-6,'jumped');
    assert.ok(++frames<900);
  }
  atBranch(g);
  assert.equal(g.log.scene,1);
}
const quit=game(460.4,210.2,{stop:'eastTrack'});
quit.walkToBranch(quit.f);quit.log.skip();quit.log.skip();
atBranch(quit);
assert.equal(quit.log.scene,1);
assert.equal(quit.f.dawn.mareAt,undefined,'on foot, the mare is not moved');
for(const options of [{gentle:true},{line:1}]){
  const g=game(460.4,210.2,{stop:'eastTrack',...options});
  assert.equal(g.walkToBranch(g.f),false);
  atBranch(g);
}

// Load recovery pulls a distant save to the stop, so the walk never draws the child elsewhere.
const restore=new Function('FLOOR','T','P','earlyTrail','passage','pendingTea','lampPaving','dist','blocked','hoofDry',
  slice('function clearChildAlarm','// A saved approach may touch')+'return restoreTrailScene');
// The timer is transient, but an old alarm pin may be saved. Leave
// personal pins, active fights and detours alone on load.
const clearAlarm=new Function('FLOOR','boss','clock','markOf','applyMark',
  slice('function clearChildAlarm','function restoreTrailScene')+'return clearChildAlarm');
for(const mode of ['story','custom','away','active','done']){
  const clock={hollowAt:45},custom={x:31,y:32};
  let pin=mode==='custom'?custom:{bell:true};
  const f={campaign:true,child:{done:mode==='done'},away:mode==='away'};
  clearAlarm(1,mode==='active',clock,()=>pin,m=>pin=m)(f);
  assert.equal(clock.hollowAt,['story','custom'].includes(mode)?0:45);
  if(mode==='custom')assert.equal(pin,custom);
  else assert.equal(!!pin,mode!=='story');
}
for(const options of [{},{gentle:true},{line:1}]){
  const g=game(450,200,{stop:'eastTrack',...options});
  restoreSettlement(g.f);
  restore(1,T,g.P,()=>true,settlementStop,()=>false,{x:0,y:0},(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),blocked,()=>true)(g.f);
  assert.deepEqual([g.P.x/T,g.P.y/T],[461.6,210.2]);
  g.walkToBranch(g.f);
  while(g.walk())g.stepToSpring(g.walk(),1/60);
  atBranch(g);
}
// No route from inside the Track radius still ends on the mark.
const boxed=game(461.6,210.2,{stop:'eastTrack',solid:(x,y)=>Math.hypot(x/T-branchMark.x,y/T-branchMark.z)>.05});
assert.equal(boxed.walkToBranch(boxed.f),false);
atBranch(boxed);
// Close mid-walk and reload: it continues from the saved spot.
const half=game(460.4,210.2,{stop:'eastTrack'});
half.walkToBranch(half.f);
for(let i=0;i<30;i++)half.stepToSpring(half.walk(),1/60);
const kept=JSON.parse(JSON.stringify({f:half.f,x:half.P.x,y:half.P.y}));
const again=game(0,0,{saved:kept,stop:'eastTrack'});
assert.equal(again.walkToBranch(again.f),true);
assert.deepEqual([again.P.x,again.P.y],[kept.x,kept.y]);
while(again.walk())again.stepToSpring(again.walk(),1/60);
atBranch(again);

// The ferry survey walks from anywhere in Survey range to a dry landing.
assert.ok(solidTile(world.tileAt(472.722*T,218.045*T)),'old mark must reproduce wet-tile bug');
for(const wide of [true,false]){
  const {x,z}=shoreMark,end=shoreWalkShot(x,z,wide);
  const start=movingShot(chapterShot({...chapter,dialogueStop:'wreck'},'river','',0,x,z),0);
  for(const key of ['at','pitch','yaw','dist','fitAspect','y'])assert.deepEqual(start[key],end[key]);
  assert.equal(end.retreat,0);
  assert.equal(shoreWalkShot(x-2,z,wide).retreat,1);
}
const onLanding=g=>{
  assert.deepEqual([g.P.x,g.P.y,g.P.angle],[shoreMark.x*T,shoreMark.z*T,Math.PI/2-shoreYaw]);
  assert.equal(blocked(g.P.x,g.P.y,4),false);
  assert.ok(!solidTile(world.tileAt(g.P.x,g.P.y)),'in the water');
};
let approaches=0;
for(let a=0;a<16;a++)for(const r of [1,2.5,3.9]){
  const x=472.2+r*Math.cos(a*Math.PI/8),z=217.2+r*Math.sin(a*Math.PI/8);
  if(!clear(x,z)||solidTile(world.tileAt(x*T,z*T)))continue;
  const g=game(x,z,{stop:'wreck'});
  assert.equal(g.walkToShore(g.f),true,'no walk from '+[x,z]);
  assert.deepEqual([g.P.x,g.P.y],[x*T,z*T]);
  let frames=0;
  while(g.walk()){
    const before=[g.P.x,g.P.y];
    g.stepToSpring(g.walk(),1/60);
    assert.ok(Math.hypot(g.P.x-before[0],g.P.y-before[1])<=1.15*T/60+1e-6,'jumped');
    assert.ok(!solidTile(world.tileAt(g.P.x,g.P.y)),'waded in');
    assert.ok(++frames<900);
  }
  onLanding(g);
  assert.equal(g.log.scene,1);
  approaches++;
}
assert.ok(approaches>10,'only '+approaches);
const rider=game(470,216,{stop:'wreck',riding:true});
rider.walkToShore(rider.f);rider.log.skip();
onLanding(rider);
assert.deepEqual([rider.P.riding,rider.f.dawn.mareAt],[false,{x:470,y:216}]);
for(const options of [{gentle:true},{line:1}]){
  const g=game(471,216.5,{stop:'wreck',...options});
  assert.equal(g.walkToShore(g.f),false);
  assert.equal(g.walk(),null);
  onLanding(g);
}
// A failed route from far off still ends where the ferry shot draws the child.
const far=game(442.05,213.48,{stop:'wreck'});
assert.equal(far.walkToShore(far.f),false);
onLanding(far);
// Every saved memory keeps two pages: the tide, then the chisel mark.
for(const firstBridge of [undefined,'mine','home'])for(const shore of [undefined,'ears','boat']){
  const f={...chapter,cuts:3,dawn:{firstBridge},seen:{mareWater:true,mareCare:'hum',eastTrack:true},
    child:{said:{shore}}};
  const stop=settlementStop(f);
  assert.deepEqual([stop.id,stop.lines.length],['wreck',2]);
}
// Real Survey dispatch: walk, page, choice, notebook, then a reload of the save.
const dispatch=slice('const storyWalks','function morningTea')+slice('function arlenScene','function stageGrip')+'}';
for(const [answer,person] of [['steps','Amelia'],['tide','Daniel']]){
  const f={...chapter,cuts:3,interlude:true,dialogueStop:'wreck',dawn:{},
    seen:{mareWater:true,mareCare:'hum',eastTrack:true}};
  const P={x:470*T,y:216*T,angle:0,riding:true,look:{},stats:{lostForest:f}},scenes=[];
  const env={P,T,world,solidTile,inStream,FLOOR:1,bridgeSet:new Set(),tkey:()=>'',
    besideBench,packMark,springLip,springRoute,springStep,branchMark,branchFace,shoreMark,shoreYaw,shoreFace:0,
    G3:{gentle:false},blocked,faceAngle:a=>a,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    setStance(){},releaseControls(){},resetTiming(){},refreshWinter(){},renderUsePrompt(){},updateScore(){},sfx(){},save(){},
    childActive:()=>false,overlayOpen:()=>false,openChapter:()=>false,passage:settlementStop,settle,waitingMare:()=>null,yearReply:()=>null,
    ROOM:{inside:false},sceneCue:()=>({close(){}}),
    forestScene:(page,finish,store,scene)=>scenes.push({page,finish,scene}),
    document:{querySelector:()=>null,body:{classList:{add(){},remove(){}}}}};
  const api=new Function(...Object.keys(env),'let springWalk=null,paused=false;'+
    slice('function hoofDry','function horseGround')+dispatch+
    'return {showForest,stepToSpring,walk:()=>springWalk}')(...Object.values(env));
  api.showForest();
  assert.ok(api.walk(),'Survey must walk');
  assert.equal(scenes.length,0,'no page before arrival');
  while(api.walk())api.stepToSpring(api.walk(),1/60);
  assert.deepEqual([scenes.length,scenes[0].scene.id],[1,'wreck']);
  scenes[0].page.result=answer;
  scenes[0].finish();
  assert.deepEqual([f.seen.wreck,f.dawn.trust[person],f.interlude],[answer,1,undefined]);
  assert.equal(scenes[1].scene.id,'ferryNote');
  scenes[1].finish();
  assert.deepEqual([P.x,P.y],[shoreMark.x*T,shoreMark.z*T],'moved after the notebook');
  const kept=JSON.parse(JSON.stringify(f));
  restoreSettlement(kept);
  assert.notEqual(settlementStop(kept)?.id,'wreck','asked twice');
  assert.equal(kept.dawn.trust[person],1);
}

assert.equal(shoreLift(shoreMark.x,shoreMark.z),.075);
assert.equal(shoreLift(shoreMark.x-.6,shoreMark.z),0);
for(let d=0;d<.6;d+=.02)
  assert.ok(Math.abs(shoreLift(shoreMark.x-d,shoreMark.z)-shoreLift(shoreMark.x-d-.02,shoreMark.z))<.01,'lift pops');

console.log('slowest route '+slowest.toFixed(1)+' ms');
console.log(routes+' clear approaches, walk, skip, pause, reload, detour and reply shots passed');

// A direct line from the snowy path would walk through the cloth.
for(const [x,z] of [[440.5,203.22],[439.5,202.6],[441.26,202.85],[440.6,204.1]]){
  const free=(x,z)=>besideBench(x,z)&&clear(x,z)&&!inStream(x,z);
  assert.ok(free(x,z));
  const path=springRoute(x,z,free,packMark);
  assert.ok(path?.length);
  let prev={x,z};
  for(const p of path){
    for(let i=1;i<=50;i++)assert.ok(free(prev.x+(p.x-prev.x)*i/50,prev.z+(p.z-prev.z)*i/50));
    prev=p;
  }
  assert.deepEqual(prev,packMark);
}
assert.equal(besideBench(440.5,202.81),false);
for(const wide of [false,true])for(const top of [false,true]){
  const shot=packWalkShot(packMark.x,packMark.z,wide,top,true);
  assert.equal(shot.dist,wide?3.36:2.85);
  assert.deepEqual(shot.at,{x:packMark.x,y:packMark.z});
}
console.log('Packing bench walk and turn framing passed');
