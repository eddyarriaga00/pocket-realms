// The first lamp: both rigs through the lace beat without a browser. node tools/lamp-lace.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
import {runInNewContext} from 'node:vm';
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
globalThis.self=globalThis.window=globalThis;
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
const {palmWorld}=await import('../js/r3d/grip.js');
const {makeLace,advanceLace,performLace,LACE_SETTLED,SEAT}=await import('../js/r3d/lamp-lace.js');
const warn=console.warn;console.warn=()=>{};
await loadCharacters('models/');console.warn=warn;

const PS=.64,v=()=>new T.Vector3(),spot={post:{x:.69,y:.28},elias:{x:.83,y:.45},child:{x:1.21,y:.45},seat:{x:1.43,y:.45}};
function stage(){
  const scene=new T.Scene(),kit=makeLace(),P={},keeper={height:1.04},rigs=new Map(),s={...spot};
  scene.add(kit.root);kit.seat.scale.y=SEAT;kit.seat.position.set(s.seat.x,0,s.seat.y);
  const person=(e,look,x,z,yaw,dt,st)=>{
    let ch=rigs.get(e);
    if(!ch){ch=makeCharacter(e===P?{age:7}:{age:60},true);rigs.set(e,ch);scene.add(ch.root);
      ch.root.scale.setScalar(PS*(e===P?(1-11*.019)*.8:1.04))}
    ch.root.position.set(x,0,z);
    // Turn the way person() does: by elapsed time unless the pose snaps.
    const turn=Math.atan2(Math.sin(yaw-(ch.yaw??yaw)),Math.cos(yaw-(ch.yaw??yaw)));
    ch.yaw=(st.snap>=40||ch.yaw==null)?yaw:ch.yaw+turn*-Math.expm1(-st.snap*dt);
    ch.root.rotation.set(0,ch.yaw,0);
    animate(ch,dt,{...st,speed:0,directed:true});
    return {ch};
  };
  let out;
  return {s,kit,step(step,dt=1/30,gentle=false){
    advanceLace(s,step,dt,gentle);
    out=performLace(kit,s,person,P,{},keeper,dt,1,()=>0,gentle);
    scene.updateMatrixWorld(true);return out;
  }};
}
const bone=(who,name)=>(who.ch??who).bones['DEF-'+name].getWorldPosition(v());
const end=strand=>strand.localToWorld(new T.Vector3(0,.5,0));

const live=stage();
let now=live.step(0);
assert.equal(live.kit.lantern,0,'he holds the lantern while wiping the glass');
assert.equal(live.kit.tie.visible,false);
const standing={head:bone(now.hero,'head').y,knee:bone(now.keeper,'shinR').y};
let tying=0,worst=0,last,jump=0,crossed=false;
for(let i=0;i<150;i++){
  now=live.step(1);
  const t=live.s.p,head=bone(now.hero,'head');
  if(last)jump=Math.max(jump,head.distanceTo(last));last=head;
  if(t>2&&t<3.7){tying++;
    const [a,b]=live.kit.strands.map(end);
    if(a.z>b.z&&a.y>b.y+.035)crossed=true;
    for(const [n,side] of ['L','R'].entries())
      worst=Math.max(worst,palmWorld(now.keeper.bones['DEF-hand'+side],v()).distanceTo(end(live.kit.strands[n])));
  }
}
const foot=bone(now.hero,'footL');
const report={tying,palmToLace:+worst.toFixed(3),headStep:+jump.toFixed(3),
  apart:+Math.hypot(bone(now.keeper,'hips').x-foot.x,bone(now.keeper,'hips').z-foot.z).toFixed(3),
  knee:+bone(now.keeper,'shinR').y.toFixed(3),footY:+foot.y.toFixed(3),hips:+bone(now.hero,'thighL').y.toFixed(3),
  head:[+standing.head.toFixed(3),+bone(now.hero,'head').y.toFixed(3),+bone(now.keeper,'head').y.toFixed(3)]};
console.log(report);
assert.equal(live.s.p,LACE_SETTLED);
assert.ok(crossed,'one hand tucks over the other');
assert.ok(tying>30&&worst<.015,'his hands stay on the lace');
assert.ok(report.knee<.09&&report.knee<standing.knee-.1,'he kneels');
assert.ok(standing.head-report.head[1]>.08&&Math.abs(report.hips-SEAT-.05)<.02,'the child sits on the log');
assert.ok(report.head[1]>report.head[2],'the child looks down on his head');
assert.ok(report.apart<.45,'within reach');
assert.ok(jump<.05,'no pops');
assert.ok(live.kit.lantern>.99,'lantern grounded');
assert.ok(live.kit.bows.every(b=>b.visible&&b.scale.y>1.22),'bow tied');
for(let i=0;i<30;i++)now=live.step(2);
assert.ok(bone(now.keeper,"head").y>report.head[2]+.04,"he looks up as the child speaks");
for(let i=0;i<60;i++)now=live.step(3);
assert.ok(Math.abs(bone(now.hero,'head').y-standing.head)<.03,'child stands again');
assert.ok(bone(now.keeper,'shinR').y>report.knee+.15,'Elias stands again');
assert.equal(live.kit.lantern,0);

// Continue pressed at once, reloads on each page, and reduced motion.
// Continue at any point: he still arrives, ties the bow, then they stand.
for(const frames of [1,6,20,45,80]){
  const early=stage();early.step(0);
  for(let i=0;i<frames;i++)early.step(1);
  let grounded=false,at;
  for(let i=0;i<120;i++){
    at=early.step(3);
    if(early.s.u>0&&!grounded){grounded=true;
      assert.ok(early.s.p>=3.4,'tied before rising');
      assert.ok(early.kit.bows.every(b=>b.scale.y>1.22));
      assert.ok(Math.abs(at.keeper.root.position.z-early.s.elias.y)<.01,'arrived beside the child');
    }
  }
  assert.ok(grounded&&early.s.u===1&&early.kit.lantern===0);
}
const held=stage();held.step(2);assert.equal(held.s.p,LACE_SETTLED);
const left=stage();left.step(3);assert.equal(left.s.u,1);assert.equal(left.kit.lantern,0);
const calm=stage();calm.step(0,1/30,true);calm.step(1,1/30,true);assert.equal(calm.s.p,LACE_SETTLED);
calm.step(3,1/30,true);assert.equal(calm.s.u,1);
// The wiping arm eases down when page two opens.
// Measured against his body, so only the arm counts.
const hand=ch=>ch.root.worldToLocal(bone(ch,'handR'));
const wiping=stage();let was=hand(wiping.step(0).keeper),most=0;
for(let i=0;i<24;i++){const is=hand(wiping.step(1).keeper);most=Math.max(most,is.distanceTo(was)*PS*1.04);was=is}
console.log({wipeStep:+most.toFixed(3)});
assert.ok(most<.2,'the arm eases down instead of dropping');

// The game's own routing, staging and cleanup, lifted from source.
const read=path=>fs.readFileSync(new URL('../js/'+path,import.meta.url),'utf8');
const cut=(src,from,to)=>{const a=src.indexOf(from),b=src.indexOf(to,a);assert.ok(a>=0&&b>a,from);return src.slice(a,b)};
const game=read('game.js'),world=read('r3d/world3d.js'),forest=read('r3d/forest.js');

const CH={},P={},ctx={CH,P,T:16,faceAngle:a=>a,r3:{lampPos:()=>({x:440,y:210,h:3})},
  innerWidth:400,gameHeight:700,hudFocused:false,SET:{},clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),
  trailSeconds:()=>0,jarRhythm:[],cineShot:()=>({yaw:.55}),sfx(){}};
runInNewContext(cut(game,'function firstEvening(','globalThis.__lessonSound')+
  cut(game,'function lacePlace(','function childConversation('),ctx);
ctx.stageLace();
assert.equal(P.x,441.21*16);assert.equal(CH.el.x,440.83);assert.equal(CH.elTo,null);
const shot=(scenePart,pageIndex,k='boots')=>ctx.firstEvening({scenePart,pageIndex},k);
assert.deepEqual([0,1,2,3].map(i=>shot('firstLamp',i).step),[0,1,2,3]);
assert.equal(shot('firstLamp',0,'lantern').yaw,.12);
assert.equal(shot('lampReply',0).step,3);
const sounds=[];ctx.sfx=name=>sounds.push(name);
for(const t of [0,1.3,1.4,2.1,2.5,3.3,3.5,4.2]){
  CH.lace.p=t;
  assert.equal(shot('firstLamp',1).key,t>1.62&&t<4.16?'knot':undefined);
}
assert.deepEqual(sounds,['lanternRest','lacePull','lacePull']);
CH.lace.p=2;CH.lace.u=.5;ctx.stageLace();
shot('firstLamp',2);
assert.equal(sounds.length,3);
assert.equal(CH.lace.p,undefined,'a reopened conversation starts its pose clock afresh');

const kit={root:{visible:true},tie:{visible:true},lantern:1};
runInNewContext(cut(world,'    if(lampLace){lampLace.root.visible=false','    if(!frameChild&&markRig)'),
  {lampLace:kit,FL:1,G:{},frameChild:null});
assert.ok(!kit.root.visible&&!kit.tie.visible&&!kit.lantern,'leaving the scene clears it');

// A grounded lantern holds still however the wrist turns.
const geo=new T.BoxGeometry(.1,.3,.1),lantern=new T.Mesh(geo),pool=new T.Object3D(),path={userData:{}};
runInNewContext(cut(forest,'  path.userData.lampTick=','\nfunction understory').replace(/\}\s*$/,''),
  {path,lantern,pool,geo,fire:{material:{}},T,hand:new T.Vector3(),along:new T.Vector3(),lean:0,lastZ:undefined,lastTime:0,
    terrain:()=>0,soleHeight:()=>0,palmWorld});
const wrist=new T.Object3D(),set={lantern:1,rest:new T.Vector3(1,0,2)},poses=new Set();
for(let i=0;i<30;i++){
  wrist.position.set(Math.sin(i),1,Math.cos(i));wrist.rotation.set(i*.3,i*.7,i*.2);wrist.updateMatrixWorld(true);
  path.userData.lampTick(wrist,i/30,false,set);
  poses.add([...lantern.position.toArray(),lantern.rotation.x,lantern.rotation.y,lantern.rotation.z].map(n=>n.toFixed(4)).join());
}
assert.equal(poses.size,1,'grounded lantern is motionless');
console.log('lamp lace ok');
