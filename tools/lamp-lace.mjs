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
const {lineSeconds}=await import('../js/line-time.js');
const {palmWorld}=await import('../js/r3d/grip.js');
const {makeLace,advanceLace,performLace,tieBoot,LACE_SETTLED,SEAT}=await import('../js/r3d/lamp-lace.js');
// Exercise the production skeleton and skinned mesh without a browser image decoder.
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
await loadCharacters('models/');
// Childhood renders the apprentice rig with a smaller world scale.
// Run with a hero number (1–6) to check each wardrobe and stature.
const avatar=Number(process.argv[2]||1);
assert.ok(Number.isInteger(avatar)&&avatar>=1&&avatar<=6);

const PS=.64,v=()=>new T.Vector3(),spot={post:{x:.69,y:.28},elias:{x:.83,y:.45},child:{x:1.21,y:.45},seat:{x:1.43,y:.45}};
function stage(){
  const scene=new T.Scene(),kit=makeLace(),P={},keeper={height:1.04},rigs=new Map(),s={...spot};
  scene.add(kit.root);kit.seat.scale.y=SEAT;kit.seat.position.set(s.seat.x,0,s.seat.y);
  const person=(e,look,x,z,yaw,dt,st)=>{
    let ch=rigs.get(e);
    if(!ch){ch=makeCharacter(e===P?{age:12,avatar}:{age:18,avatar:1,relation:'Elias'},true);rigs.set(e,ch);scene.add(ch.root);
      ch.root.scale.setScalar(PS*(e===P?(1-6*.019)*.8:1.04))}
    ch.root.position.set(x,0,z);
    // Turn the way person() does: by elapsed time unless the pose snaps.
    const turn=Math.atan2(Math.sin(yaw-(ch.yaw??yaw)),Math.cos(yaw-(ch.yaw??yaw)));
    ch.yaw=(st.snap>=40||ch.yaw==null)?yaw:ch.yaw+turn*-Math.expm1(-st.snap*dt);
    ch.root.rotation.set(0,ch.yaw,0);
    animate(ch,dt,{...st,speed:0,directed:true});
    return {ch};
  };
  let out;
  return {s,kit,step(step,dt=1/30,gentle=false,cue){
    advanceLace(s,step,dt,gentle,cue);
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
  innerWidth:400,gameHeight:700,SET:{},clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),
  trailSeconds:()=>0,jarRhythm:[],cineShot:()=>({yaw:.55}),sfx(){}};
ctx.lineSeconds=lineSeconds;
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
// Every beat through the game's own camera, on both Duo shapes. Captions take
// the bottom of the screen, so faces stay in the upper middle.
function view(shot,[w,h]){
  const camera=new T.PerspectiveCamera(w<h?60:48,w/h,.3,600),tgt=v().set(shot.at.x,shot.y*PS,shot.at.y);
  camera.position.set(Math.sin(shot.yaw)*Math.cos(shot.pitch),Math.sin(shot.pitch),Math.cos(shot.yaw)*Math.cos(shot.pitch))
    .multiplyScalar(shot.dist).add(tgt);
  camera.lookAt(tgt);camera.updateMatrixWorld(true);
  return {camera,at:point=>{const q=point.clone().project(camera);return [(q.x+1)/2,(1-q.y)/2]}};
}
const upright=makeCharacter({age:12,avatar},true),grown=makeCharacter({age:18,avatar:1,relation:'Elias'},true);
const forward=rig=>{
  rig.root.updateMatrixWorld(true);
  return v().set(0,0,1).applyQuaternion(rig.bones['DEF-head'].getWorldQuaternion(new T.Quaternion()).invert());
};
const nose={child:forward(upright),elias:forward(grown)};
// Degrees between where a face points and the other person's face.
const off=(rig,who,target)=>{
  const head=rig.bones['DEF-head'];
  const way=nose[who].clone().applyQuaternion(head.getWorldQuaternion(new T.Quaternion()));
  return T.MathUtils.radToDeg(way.angleTo(target.clone().sub(head.getWorldPosition(v()))));
};
ctx.sfx=()=>{};ctx.SET={};
const beats=[
  ['wipe',0,null,60],['approach',1,'Elias',30],['knot',1,'Elias',45],['bow',1,'Elias',80],
  ['ask',2,'You',75],['answer',3,'Elias',90],['choice',3,'You',60],['reply',3,'Elias',75]];
function frame(run,name,step,size,gentle=false){
  [ctx.innerWidth,ctx.gameHeight]=size;CH.lace=run.s;
  return ctx.firstEvening({scenePart:name==='reply'?'lampReply':'firstLamp',pageIndex:step,
    answering:name==='choice',pageStart:0,visibleTime:4,lastFrame:0},step?'boots':'lantern');
}
function framed(at,shot,size,label){
  if(shot.key==='knot')return;
  const cam=view(shot,size);
  for(const who of [at.hero.ch,at.keeper]){
    const [x,y]=cam.at(bone(who,'head'));
    // The child's face sits lower when the camera leaves headroom for
    // the second row of landscape captions. Stay above both answers.
    const wide=size[0]>size[1];
    assert.ok(x>.2&&x<.8&&y>(wide?.28:.27)&&y<(wide?.62:.55),`${label}: face at ${x.toFixed(2)},${y.toFixed(2)}`);
  }
}
const shown=(at,shot,size,who)=>{
  const rig=who==='child'?at.hero.ch:at.keeper;
  return v().set(0,0,1).applyQuaternion(rig.root.getWorldQuaternion(new T.Quaternion()))
    .dot(view(shot,size).camera.position.clone().sub(rig.root.position).setY(0).normalize());
};
for(const size of [[435,640],[640,435]]){
  const run=stage(),seen={};
  for(const [name,step,speaker,frames] of beats){
    let at;
    const cue={speaker,talk:!!speaker,reply:name==='reply'};
    for(let i=0;i<frames;i++)at=run.step(step,1/30,false,cue);
    const shot=frame(run,name,step,size),label=size.join('x')+' '+name;
    framed(at,shot,size,label);
    seen[name]={shot,hand:at.hero.ch.root.worldToLocal(bone(at.hero,'handL'))};
    const child=bone(at.hero,'head'),elias=bone(at.keeper,'head');
    if(['ask','answer','choice','reply'].includes(name)){
      const a=off(at.hero.ch,'child',elias),b=off(at.keeper,'elias',child);
      assert.ok(a<35&&b<35,`${label}: eyes meet, ${a.toFixed(0)} and ${b.toFixed(0)} degrees`);
    }
    // The speaker of each line turns toward the lens.
    if(name==='ask'||name==='choice')assert.ok(shown(at,shot,size,'child')>.4,label+': child face');
    if(name==='answer'||name==='reply')assert.ok(shown(at,shot,size,'elias')>.4,label+': Elias face');
    if(name==='bow')run.kit.strands.forEach((strand,i)=>assert.ok(
      palmWorld(at.keeper.bones['DEF-hand'+'LR'[i]],v()).distanceTo(end(strand))>.03,label+': lets go of the lace'));
    if(name==='reply'){
      const gap=palmWorld(at.keeper.bones['DEF-handR'],v()).distanceTo(bone(at.keeper,'spine003').add(v().set(.11,.02,.02)));
      assert.ok(gap<.02,label+': hand over his heart '+gap.toFixed(3));
    }
  }
  assert.ok(seen.ask.hand.distanceTo(seen.bow.hand)>.04,'the child gestures with the question');
  assert.ok(seen.ask.shot.dist<=1.75&&seen.reply.shot.dist<2.1,'close beats');
  assert.ok(seen.ask.shot.yaw<0&&seen.answer.shot.yaw>0,'reverse angles');
  // A reload opens on any line already composed.
  for(const [name,step,speaker] of beats){
    const fresh=stage(),cue={speaker,reply:name==='reply'};
    let at;for(let i=0;i<60;i++)at=fresh.step(step,1/30,false,cue);
    framed(at,frame(fresh,name,step,size),size,'resumed '+name);
  }
}
// Reduced motion holds each pose still, with the same compositions.
const still=stage();ctx.SET={calm:true};
for(const [name,step,speaker] of beats){
  const cue={speaker,talk:!!speaker,reply:name==='reply'};
  let at;for(let i=0;i<20;i++)at=still.step(step,1/30,true,cue);
  const before=['handL','handR'].map(n=>[bone(at.hero,n),bone(at.keeper,n)]).flat();
  for(let i=0;i<20;i++)at=still.step(step,1/30,true,cue);
  const after=['handL','handR'].map(n=>[bone(at.hero,n),bone(at.keeper,n)]).flat();
  assert.ok(after.every((p,i)=>p.distanceTo(before[i])<.02),name+': gentle hands hold');
  framed(at,frame(still,name,step,[435,640]),[435,640],'gentle '+name);
}

// No settling time: the first frame of a resumed line, Continue mashed through
// the beats, and hands that never jump between them.
const misses=[];
const inFrame=(at,shot,size,label)=>{try{framed(at,shot,size,label)}catch(e){misses.push(e.message)}};
const hands=at=>[at.hero,at.keeper].flatMap(who=>['handL','handR'].map(n=>bone(who,n)));
for(const size of [[435,640],[640,435]])for(const gentle of [false,true]){
  ctx.SET={calm:gentle};
  const tag=size.join('x')+(gentle?' gentle':'');
  for(const [name,step,speaker] of beats){
    const fresh=stage(),shot0=()=>frame(fresh,name,step,size);
    // The game picks the camera before the actors move.
    fresh.step(0,0,gentle);CH.lace=fresh.s;fresh.s.p=fresh.s.u=undefined;
    const shot=shot0(),at=fresh.step(step,1/30,gentle,{speaker,reply:name==='reply'});
    inFrame(at,shot,size,tag+' first frame '+name);
  }
  for(const hold of [1,8,30]){
    const run=stage();let was,most=0,worstAt;
    for(const [name,step,speaker] of beats)for(let i=0;i<(name==='reply'?100:hold);i++){
      CH.lace=run.s;
      const shot=frame(run,name,step,size),at=run.step(step,1/30,gentle,{speaker,reply:name==='reply'});
      inFrame(at,shot,size,`${tag} ${hold}-frame ${name} ${i}`);
      // Reduced motion cuts straight to each held pose.
      const now=hands(at);
      if(was&&!gentle)now.forEach((p,n)=>{
        const d=p.distanceTo(was[n]);if(d>most){most=d;worstAt=`${name} ${i} hand ${n}`}});
      was=now;
    }
    if(most>=.12)misses.push(`${tag} ${hold}-frame hands jump ${most.toFixed(3)} ${worstAt}`);
  }
}
assert.deepEqual(misses.slice(0,20),[],misses.length+' misses');

// Recordings own the mouth. The stand-in chatter is only for unrecorded page
// lines, and ends with the line however late Continue comes.
ctx.SET={};
const spoken=extra=>{
  CH.lace={...live.s,p:LACE_SETTLED,u:1};
  const querySelector=()=>({textContent:'“The lock is for the monsters. The lamp is for anyone running from them.”'});
  return ctx.firstEvening({scenePart:'firstLamp',pageIndex:3,pageStart:0,querySelector,...extra},'boots').talk;
};
const clock=ctx.trailSeconds;
for(const [seconds,extra,talk,label] of [
  [.5,{},true,'unrecorded line'],[30,{},false,'late Continue'],
  [.5,{voiceLine:{}},false,'recorded line'],[.5,{answering:true},false,'spoken choice']]){
  ctx.trailSeconds=()=>seconds;
  assert.equal(spoken(extra),talk,label);
}
ctx.trailSeconds=clock;

// Continue mashed to the end: the talk closes mid-rise and settles by itself.
const hasty=stage();
for(const step of [0,1,2,3])hasty.step(step,1/30,false,{reply:step===3,speaker:step?'Elias':undefined});
let closing=hasty.step(3,1/30,false,{reply:true,speaker:'Elias'});
assert.ok(!hasty.s.done,'still rising when the talk closes');
const joints=at=>[at.hero,at.keeper].flatMap(who=>['head','handL','handR'].map(n=>bone(who,n)));
let before=joints(closing),pop=0,frames=0;
while(!hasty.s.done&&frames++<200){
  closing=hasty.step(3);
  const after=joints(closing);
  after.forEach((p,i)=>pop=Math.max(pop,p.distanceTo(before[i])));before=after;
}
assert.ok(hasty.s.done&&frames<150&&pop<.12,`settles without a pop: ${frames} frames, ${pop.toFixed(3)}`);

// Walking off mid-rise leaves the child to the player. Elias rises where he knelt.
const gone=stage();
for(let i=0;i<120;i++)gone.step(1);
const knelt=gone.step(3),stood=knelt.keeper.root.position.clone(),rig=knelt.hero;
rig.ch.root.position.x+=2;rig.ch.root.updateMatrixWorld(true);
const walked=rig.ch.root.position.clone();
advanceLace(gone.s,3,1/30,false);
const scene2=performLace(gone.kit,gone.s,(e,look,x,z,yaw,dt,st)=>{
  assert.notEqual(e,rig,'the child is not re-posed');
  knelt.keeper.root.position.set(x,0,z);knelt.keeper.root.rotation.set(0,yaw,0);animate(knelt.keeper,dt,{...st,speed:0,directed:true});knelt.keeper.root.updateMatrixWorld(true);return {ch:knelt.keeper};
},{},{},{height:1.04},1/30,1,()=>0,false,rig);
assert.equal(scene2.hero,rig);
assert.ok(rig.ch.root.position.equals(walked),'the child stays where they walked');
assert.ok(Math.abs(knelt.keeper.root.position.x-stood.x)<.1,'Elias does not follow the boot');

// The tied bow rides the boot through the flint lesson, whichever way they face.
for(const yaw of [-Math.PI/2,0,2]){
  const {ch}=rig;ch.root.rotation.set(0,yaw,0);ch.root.updateMatrixWorld(true);
  tieBoot(gone.kit,ch);
  const foot=bone(ch,'footL');
  assert.ok(gone.kit.tie.visible&&gone.kit.bows.every(b=>b.visible&&b.position.distanceTo(foot)<.14),'bow on the boot');
}

// The flint lesson walks both in from the log: no teleport, no shared space.
runInNewContext(cut(game,'// The lamp question decides how Elias closes','function markTick('),ctx);
const element=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},addEventListener(){},remove(){}});
Object.assign(ctx,{document:{createElement:element,body:{appendChild(){},classList:{add(){},remove(){}}}},
  earlyTrail:()=>true,resetTiming(){},releaseControls(){},sceneVoice:()=>null,chat:()=>null,save(){},buzz(){},paused:false});
P.stats={lostForest:{child:{said:{}}}};
const lamp={x:440,y:210,h:3},near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
for(const calm of [false,true]){
  ctx.SET={calm};
  const place=ctx.lacePlace();
  P.x=place.child.x*16;P.y=place.child.y*16;P.angle=Math.PI;CH.el={...place.elias};
  const start={x:P.x/16,y:P.y/16};
  assert.ok(ctx.flintStart('x'));
  if(calm){assert.ok(near({x:P.x/16,y:P.y/16},{x:CH.flint.hx,y:CH.flint.hy})<1e-6,'reduced motion poses at once');continue}
  assert.ok(near({x:P.x/16,y:P.y/16},start)<1e-6,'no teleport');
  let was={x:P.x/16,y:P.y/16},keeperWas={...CH.el},step=0,closest=9;
  while(CH.flint.ph===0){
    ctx.flintTick(1/60);
    const now={x:P.x/16,y:P.y/16};
    step=Math.max(step,near(now,was),near(CH.el,keeperWas));
    closest=Math.min(closest,near(now,CH.el));
    assert.ok(near(now,lamp)>.55&&near(CH.el,lamp)>.55,'clear of the post');
    was=now;keeperWas={...CH.el};
  }
  assert.ok(step<.05&&closest>.33,`walked in: step ${step.toFixed(3)}, gap ${closest.toFixed(2)}`);
  assert.ok(near(was,{x:CH.flint.hx,y:CH.flint.hy})<1e-6&&Math.abs(P.angle-CH.flint.a)<.01,'arrives facing the lamp');
}

// Come back to the lamp from anywhere within reach: they still never cross.
for(const calm of [false,true])for(const keeperStart of [null,{x:439.4,y:209.7}]){
  ctx.SET={calm};
  let worst=9,from;
  for(let r=.4;r<=1.8;r+=.2)for(let deg=0;deg<360;deg+=10){
    const a=deg*Math.PI/180;P.x=(lamp.x+Math.cos(a)*r)*16;P.y=(lamp.y+Math.sin(a)*r)*16;P.angle=0;
    CH.el={...(keeperStart??ctx.lacePlace().elias)};
    ctx.flintStart('x');
    const start={x:P.x/16,y:P.y/16},want=Math.min(.33,near(start,CH.el)-.02);
    while(CH.flint.ph===0){
      ctx.flintTick(1/30);
      const now={x:P.x/16,y:P.y/16},spare=near(now,CH.el)-want;
      if(spare<worst){worst=spare;from=[r.toFixed(1),deg]}
      assert.ok(near(now,lamp)>.39&&near(CH.el,lamp)>.54,'clear of the post');
    }
  }
  assert.ok(worst>=0,`routes cross from ${from}: ${worst.toFixed(3)}`);
}

// A lesson with no good strike is not restored by a reload, so the next tap is a fresh one.
ctx.SET={};
let strike;
ctx.document.createElement=()=>({...element(),addEventListener(type,fn){strike=fn}});
ctx.rememberPractice=(c,stage)=>c.practice={stage};
P.x=441.2*16;P.y=210.45*16;CH.el={...ctx.lacePlace().elias};ctx.flintStart('x');
CH.flint.ph=1;CH.flint.line=null;CH.flint.rt=0;strike({preventDefault(){}});
assert.equal(CH.flint.n,1);assert.equal(P.stats.lostForest.child.practice,undefined);
ctx.document.createElement=element;CH.flint=null;

// Light stays locked only while they rise: it opens after leaving, and after a resume.
const lit={beat:{game:'flint',kind:'game',age:7}};
Object.assign(ctx,{childBeat:()=>lit.beat,childGoalPx:()=>({x:spot.post.x*16,y:spot.post.y*16,r:1.8*16}),
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),lampApproach:()=>false,CH3_AT:99,startLesson:()=>lit.started=true});
ctx.document.getElementById=()=>null;
runInNewContext(cut(game,'const lacing=','const childVerb=')+
  cut(game,'function childHold(','// A repair counts once his hands'),ctx);
const body=cut(world,'      const s=advanceLace(frameChild.lace,3','      lampHand=action.keeper');
const settle=new Function('frameChild','advanceLace','performLace','lampLace','person','P','pl','elias','dt','TS','lampGround','G','chars',body);
for(const leave of [false,true]){
  const run=stage(),who={};
  Object.assign(who,{stats:{lostForest:{child:{beat:1}}}});
  let hero;
  const person=(e,look,x,z,yaw,dt,st)=>{
    const ch=e===who?hero.ch:closing.keeper;
    ch.root.position.set(x,0,z);ch.root.rotation.set(0,yaw,0);animate(ch,dt,{...st,speed:0,directed:true});
    ch.root.updateMatrixWorld(true);return {ch};
  };
  let closing;
  for(const step of [0,1,2,3])closing=run.step(step,1/30,false,{reply:step===3,speaker:step?'Elias':undefined});
  hero=closing.hero;
  Object.assign(who,{x:run.s.child.x*16,y:run.s.child.y*16,moving:false});
  Object.assign(P,who);CH.lace=run.s;CH.atGoal=0;lit.started=false;
  assert.equal(ctx.childReady(),false,'locked while rising');
  ctx.childUse();assert.ok(!lit.started);
  if(leave){who.x+=16*.3;who.moving=true}
  for(let i=0;i<150&&!run.s.done;i++){
    settle({lace:run.s},advanceLace,performLace,run.kit,person,who,{},{height:1.04},1/30,1,()=>0,{gentle:false},{get:()=>hero});
    if(leave&&i===2){who.x=run.s.child.x*16;who.moving=false;assert.ok(run.s.left,'returning does not re-seat')}
  }
  assert.ok(run.s.done,'settles');
  Object.assign(P,{x:run.s.child.x*16,y:run.s.child.y*16,stats:who.stats});
  assert.equal(ctx.childReady(),true,leave?'opens after leaving':'opens after staying');
  ctx.childUse();assert.ok(lit.started);
}
CH.lace=ctx.lacePlace();assert.equal(ctx.childReady(),true,'a resumed lesson is not locked');

console.log('lamp lace ok');
