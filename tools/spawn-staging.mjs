import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStaging,headingFor,validView} from '../js/eclipse/staging.js';
import {windowImpact,windowRelease} from '../js/eclipse/director.js';
import {makeStickFollow} from '../js/r3d/touch-look.js';

// The first leg of the path wins over the straight line, however short it is.
const open=()=>true,goal={x:10,y:0};
assert.equal(headingFor(0,0,goal,null,open),0);
assert.equal(headingFor(0,0,goal,[[0,0],[0,1],[0,3],[10,3]],open),Math.PI/2);
assert.equal(headingFor(0,0,goal,[[0,0],[0,1],[1,2],[3,2]],(u)=>u===0),Math.PI/2,'no cutting a corner');
assert.equal(headingFor(0,0,goal,[[0,0],[1,0],[2,0],[3,0]],open),0);
assert.equal(headingFor(0,0,{x:.1,y:0},null,open),null);
assert.equal(headingFor(0,0,null),null);
assert.equal(headingFor(0,0,{x:NaN,y:0}),null);

// Run the shipped wiring from game.js against a stubbed journey.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const wiring=game.slice(game.indexOf('function stageKey('),game.indexOf('function endTeaWalk('));
const release=game.slice(game.indexOf('function releaseControls()'));
assert.match(release.slice(0,80),/stageHeld=false;/,'scripted release is not player input');
function journey(extra={}){
  const world={
    P:{x:0,y:0,angle:0,atkT:0,dashT:0,stats:{lostForest:{campaign:true,step:1,age:12,line:null}}},
    cam:{manualAt:0},keys:[0,0],stick:{id:null},input:{x:0,y:0},CH:{},G3:{},ROOM:{},HOME:{},
    child:null,story:true,stop:'a',goal:{x:160,y:0},quest:null,busy:false,path:null,walls:()=>false,
    lesson:null,done:{},on:{},prog:0,turns:[],...extra
  };
  const api=new Function('world','makeStaging','headingFor',`
    const document={querySelector:()=>{world.checks=(world.checks||0)+1;return world.shown||null}};
    const {P,CH,G3,ROOM,HOME,stick,input}=world,T=16,WINTER_REACH=2.05*T,run=null,padTilt=0,padLook=null,teaReturn=null,shoreReturn=null,shadeTake=null;
    const r3={cam:world.cam,stage:(angle,cut)=>world.turns.push({angle,cut})},staging=makeStaging();
    let stageCheck=0,stageHeld=false,stageSwung=false,stageManual=0;
    const readKeys=()=>world.keys,childActive=()=>!!world.child,childBeat=()=>world.child,inForestChapter=()=>world.story;
    const passage=()=>({id:world.stop}),collegeAssignment=()=>world.lesson,questById=new Map([['s2',{n:3}]]);
    const nq=()=>({done:world.done,on:world.on}),pendingContact=()=>null,nqProg=()=>world.prog;
    const questTarget=()=>world.goal,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),sceneHandsBusy=()=>world.busy,busyUi=()=>false;
    const storyRouteTo=()=>null,markOf=()=>world.pin;
    const navigationProfile=()=>0,mobility=()=>0,findRoute=()=>world.path,joinRoute=p=>p,blocked=(x,y)=>world.walls(x/T,y/T),faceAngle=()=>'';
    ${wiring}
    return {tick:stagingTick,finishFight:stageAfterFight,cover:stageCover,place:()=>staging.arm(),release(){stageHeld=false;world.stick.id=null}};
  `)(world,makeStaging,headingFor);
  const tick=(n=1)=>{for(let i=0;i<n;i++)api.tick(1/60)};
  return {world,...api,tick,turns:world.turns};
}

// Storm and later starts: cut on the first frame, once.
let j=journey();j.place();j.tick();
assert.deepEqual(j.turns,[{angle:0,cut:true}]);j.tick(300);assert.equal(j.turns.length,1);

// A page or card over a resumed spot: nothing ticks under it, then ease, never cut.
j=journey();j.place();j.world.shown={};
for(let i=0;i<90;i++)j.cover();
assert.equal(j.world.checks,1,'a settled dialogue no longer polls for a camera cover');
j.world.shown=null;j.tick(30);
assert.deepEqual(j.turns,[{angle:0,cut:false}]);
// A later relocation, such as under the next fade, may still cut.
j.place();j.tick();assert.deepEqual(j.turns.at(-1),{angle:0,cut:true});
assert.match(game,/\n  stageCover\(\);\n  if \(burstCine/,'runs while paused');
// Opened during the simulation and skipped before the next frame's check.
j=journey();j.place();j.world.shown={};j.world.busy=true;j.tick();
j.world.shown=null;j.world.busy=false;j.tick(30);
assert.deepEqual(j.turns,[{angle:0,cut:false}]);

// The shipped camera input: north recentre from the placement, then the landing's.
const world3d=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const cut=(from,to)=>{const a=world3d.indexOf(from),b=world3d.indexOf(to,a);assert.ok(a>0&&b>a,from);return world3d.slice(a,b)};
function camera(){
  const G={P:{angle:0},input:{x:0,y:0},started:true,held:null,touchFollow:()=>G.held,autoCam:()=>false};
  const cam={yaw:0,pitch:.34,dist:9,distT:9,pY:0,pP:0,spin:0,manualAt:-1e4,follow:0,pitchTo:null,tid:null};
  const api=new Function('G','cam','makeStickFollow',`
    const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),CAM_PMIN=.1,CAM_PMAX=1.32,sens=()=>1,invY=()=>1,storyShot=null,storyK=0;
    const lerpAng=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t,api={},stickFollow=makeStickFollow();let stagedYaw=null,roomHeading=null;
    ${cut('  function look(dx','  addEventListener(')}
    ${cut('  api.recentre =','  const stickFollow')}
    ${cut('  function camInput(dt)','  let nextBillboard')}
    return {recentre:api.recentre,look,step:camInput};
  `)(G,cam,makeStickFollow);
  const land=()=>{for(const a of [-Math.PI/2,1.85]){G.P.angle=a;api.recentre()}};
  const run=()=>{for(let i=0;i<120;i++)api.step(1/60)};
  return {G,cam,land,run,...api};
}
const off=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const behind=Math.atan2(-Math.cos(1.85),-Math.sin(1.85));
for(const stick of [false,true]){
  const c=camera();
  if(stick){c.G.held={touch:1,turn:true};c.G.input={x:0,y:-1}}
  c.land();c.run();
  assert.ok(off(c.cam.yaw,behind)<(stick?.05:.021),'behind the hero, stick '+stick);
}
const look=camera();look.land();look.step(1/60);look.look(100,0,.0075,true);
const chosen=look.cam.yaw;look.run();
assert.ok(off(look.cam.yaw,chosen)<1e-9,'a drag after landing wins');


// A detour back onto the path must not face away from a reachable practice post.
j=journey({goal:{x:0,y:-20,redPost:true},path:[[0,0],[-2,0],[-3,0]]});
j.place();j.tick();assert.equal(j.turns[0].angle,-Math.PI/2);
j.world.goal.y=-64;j.place();j.tick();assert.equal(j.turns[1].angle,Math.PI);

// After a practice reload, keep the lamp bearing despite the guide's bend.
j=journey({child:{drill:6},goal:{x:-1.85*16,y:7.26*16},path:[[0,0],[-2,3],[-1.85,7.26]]});
j.world.P.stats.lostForest.child={beat:26};
j.place();j.tick();assert.equal(j.turns[0].angle,Math.atan2(7.26,-1.85));

// A half-finished tune should face the bells, even if the last trail
// segment points behind the player. Approaches still follow the trail.
j=journey({goal:{x:0,y:-25,site:'chimes',verb:'Ring'},path:[[0,0],[-2,0],[-3,0]]});
Object.assign(j.world.P.stats.lostForest,{step:5,winter:{active:true,index:2,step:1,beat:1}});
j.place();j.tick();assert.equal(j.turns[0].angle,-Math.PI/2);
j.world.goal.y=-36;j.place();j.tick();assert.equal(j.turns[1].angle,Math.PI);

// Resume, then a new stop: nothing, then one eased turn.
j=journey();j.tick(120);assert.equal(j.turns.length,0);
j.world.stop='b';j.tick(120);assert.deepEqual(j.turns,[{angle:0,cut:false}]);

// Input just after an unread errand change must not let a later read turn the view.
for(const [start,stop] of [
  [w=>w.stick.id=1,w=>w.stick.id=null],[w=>w.keys=[1,0],w=>w.keys=[0,0]],
  [w=>w.cam.manualAt=50,()=>{}],[w=>w.P.atkT=.2,w=>w.P.atkT=0]
]){
  j=journey();j.tick(2);j.place();j.world.stop='b';
  start(j.world);j.tick();stop(j.world);j.tick(120);
  assert.equal(j.turns.length,0);
}

// A final blow can be frozen through several pages or skipped immediately.
// Only the spent swing may settle. Fresh input still vetoes the turn.
for(const interrupt of ['none','stick','look','attack','dash']){
  j=journey({goal:{x:0,y:-80}});j.tick();const w=j.world;
  w.P.atkT=.2;j.tick();j.finishFight();w.stop='rest';w.busy=true;
  j.tick(20);w.busy=false;w.P.atkT=.1;j.tick(20);
  assert.equal(j.turns.length,0,'no turn while finishing a swing');
  if(interrupt==='stick')w.stick.id=2;
  if(interrupt==='look')w.cam.manualAt=20;
  if(interrupt==='attack')w.P.atkT=.24;
  if(interrupt==='dash')w.P.dashT=.1;
  j.tick();w.stick.id=null;w.P.atkT=w.P.dashT=0;j.tick(120);
  assert.deepEqual(j.turns,interrupt==='none'?[{angle:-Math.PI/2,cut:false}]:[],interrupt);
}

// Walking into a page is not a detour: the turn follows once it closes.
j=journey();j.tick();j.world.stick.id=1;j.tick(30);
j.world.stop='b';j.world.busy=true;j.release();j.tick(200);assert.equal(j.turns.length,0);
j.world.busy=false;j.tick(30);assert.equal(j.turns.length,1);

// First light and the cottage repairs change direction within a single
// sequence. Let hands finish, turn once, and give manual movement priority.
for(const manual of [false,true]){
  j=journey({child:{kind:'seq',pts:[[],[],[]]},goal:{x:0,y:-48}});
  const c=j.world.P.stats.lostForest.child={beat:15,i:0};
  j.tick(2);j.world.CH.deed={};c.i++;j.tick(36);assert.equal(j.turns.length,0);
  if(manual){j.world.keys=[1,0];j.tick();j.world.keys=[0,0]}
  j.world.CH.deed=null;j.tick(90);
  assert.equal(j.turns.length,manual?0:1);
  if(!manual)assert.equal(j.turns[0].angle,-Math.PI/2);
}

// Elias leading with the lantern, then the academy errand moving on.
j=journey({child:{lantern:true},goal:{x:999,y:0}});
j.world.P.stats.lostForest.child={beat:3};j.world.CH.elTo={x:0,y:8};j.place();j.tick(2);
assert.equal(j.turns[0].angle,Math.PI/2);
j=journey({story:false,lesson:{id:'s2'}});j.tick(30);j.world.on.s2=true;j.tick(30);
assert.equal(j.turns.length,1);j.world.prog=1;j.tick(30);assert.equal(j.turns.length,1,'progress is not a handoff');
j.world.prog=3;j.tick(30);assert.equal(j.turns.length,2);

// A goal two tiles off behind a wall still takes the path.
j=journey({goal:{x:32,y:0},path:[[0,0],[0,1],[1,2],[2,0]],walls:u=>u>.5});j.place();j.tick(2);
assert.equal(j.turns[0].angle,Math.PI/2);

// Directed framing is left alone; Classic is never staged.
j=journey();j.world.CH.stepView=true;j.place();j.tick(60);j.world.CH.stepView=false;j.tick(60);
assert.equal(j.turns.length,0);
j=journey({story:false});delete j.world.P.stats.lostForest;j.place();j.tick(60);
j.world.quest='x';j.world.P.stats.trackedQuest='s2';j.tick(60);
assert.equal(j.turns.length,0);assert.equal(j.world.P.angle,0);

// Window practice, from the shipped code. Lamp bearing is 1.85.
const between=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert.ok(a>0&&b>a,from);return game.slice(a,b)};
const lampCode=between('function faceLamp(','\n/* A new scene');
assert.equal(game.match(/\n\s+faceLamp\(\);\n/g).length,2,'both window landings');
function arrive(code,env){
  const c=camera(),P=c.G.P;
  const forestPlace=()=>{P.angle=-Math.PI/2;c.recentre()};
  new Function('env','P','forestPlace','camRecentre',`
    const T=16,faceAngle=()=>'',windowGround={x:0,z:0},{CH}=env;
    const chat=()=>{},releaseControls=()=>{},resetTiming=()=>{},overlayOpen=()=>false,storyFade=(_,fn)=>fn();
    const childGoalPx=()=>({x:999,y:999,r:1}),dist=()=>999,sfx=()=>{},childNext=()=>{};
    let paused=false;const dt=.1,b={drill:6},practice='run';
    ${lampCode}
    ${code}
  `)(env,P,forestPlace,c.recentre);
  // A held stick or key drops staging; only this arrival bearing remains.
  c.G.held={touch:1,turn:true};c.G.input={x:0,y:-1};c.run();
  assert.ok(off(c.cam.yaw,behind)<.05,'lamp ahead with input held');
  assert.equal(P.angle,1.85);
}
arrive(between('    CH.t+=dt;const n=','\n  }\n}\nlet bellCd'),{CH:{t:6.6,count:6}}); // six-count retry
const resumed=between("    if(practice==='run'){\n      forestPlace(windowGround",'    }else{\n      CH.in=true');
arrive(resumed+'}',{CH:{}}); // reopened mid-run

// The drop ends without lifting a thumb that began during it.
const landing=between('  if(windowLanding){\n    const land','  if(birchSignal){');
for(const end of ['landed','dead','replaced']){
  const gone=end!=='landed';
  const f={},env={released:0,cancelled:0,P:{stats:{lostForest:f},dead:end==='dead',buf:1,dashBuf:.2,artBufT:.2}};
  const left=new Function('env',`
    const {P,windowImpact,windowRelease}=env,dt=.1,sfx=()=>{},buzz=()=>{},burst=()=>{};
    const document={body:{classList:{remove(){}}}},forestGoal=()=>null,renderQuest=()=>{},renderUsePrompt=()=>{};
    const releaseControls=()=>env.released++,cancelStrike=()=>env.cancelled++,defence={cancel(){}};
    ${between('function dropQueuedActions(','function releaseControls()')}
    let windowLanding={forest:env.replaced?{}:P.stats.lostForest,t:windowRelease-.15,hit:true},qtCache,useMoreT,holdAtk=true,mouseAtk=true;
    const frame=()=>{${landing}};
    frame();
    if(!P.dead&&!env.replaced){
      if(!windowLanding||env.cancelled||env.released)throw Error('early release');
      frame();
    }
    return {windowLanding,holdAtk,mouseAtk};
  `)(Object.assign(env,{windowImpact,windowRelease,replaced:end==='replaced'}));
  assert.equal(left.windowLanding,null);
  assert.equal(env.released,gone?1:0);
  if(!gone){
    assert.deepEqual([env.P.buf,env.P.dashBuf,env.P.artBufT,env.cancelled],[0,0,0,1]);
    assert.ok(!left.holdAtk&&!left.mouseAtk);
  }
}

assert.ok(validView({angle:-1,yaw:1,pitch:.34}));
for(const v of [undefined,{angle:0,yaw:1,pitch:7},{angle:0,yaw:Infinity,pitch:.34}])assert.ok(!validView(v));
console.log('spawn staging: ok');
