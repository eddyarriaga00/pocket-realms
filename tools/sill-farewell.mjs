// Pose the real skinned rigs at the sill, without a browser. node tools/sill-farewell.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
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
const {sill,ledge,sillHands,knockLift,keeperReply,keeperHands}=await import('../js/r3d/sill-farewell.js');
const {farewellShot}=await import('../js/eclipse/sill-shot.js');
// Exercise the production skeleton and skinned mesh without a browser image decoder.
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
await loadCharacters('models/');

const v=new T.Vector3();
function skin(ch){
  ch.root.updateMatrixWorld(true);
  let mesh;ch.root.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o});
  mesh.skeleton.update();
  const {skinIndex,skinWeight}=mesh.geometry.attributes,points=[];
  for(const i of new Set(mesh.geometry.index.array)){
    let best=0;for(let k=1;k<4;k++)if(skinWeight.getComponent(i,k)>skinWeight.getComponent(i,best))best=k;
    const bone=mesh.skeleton.bones[skinIndex.getComponent(i,best)].name;
    mesh.getVertexPosition(i,v);points.push({bone,p:v.clone().applyMatrix4(mesh.matrixWorld)});
  }
  return {mesh,points};
}
const at=(ch,name)=>ch.bones['DEF-'+name].getWorldPosition(new T.Vector3());
const hand=(points,side)=>points.filter(q=>new RegExp('(hand|f_|thumb|palm).*'+side+'$').test(q.bone));

const child=makeCharacter({age:12,style:'spiky'},true);
child.root.scale.setScalar(.64*(1-6*.019)*1.39);
child.root.position.set(sill.x,0,sill.z);child.root.rotation.y=Math.PI;
function pose(age,gentle=false,answer=false){
  for(let i=0;i<60;i++)animate(child,1/60,{gentle,chore:{work:'knock',beat:age??2}});
  sillHands(child,{x:0,y:0,z:0},age,gentle,answer);
  return skin(child);
}
const lowest=points=>Math.min(...points.map(q=>q.p.y));
const over=(p,edge=0)=>Math.abs(p.x-ledge.x)<ledge.w/2-edge&&Math.abs(p.z-ledge.z)<ledge.d/2-edge;
// Height of the lowest glove vertex that is actually above the timber.
function gap(points,side){
  const above=hand(points,side).filter(q=>over(q.p));
  assert.ok(above.length>5,side+' glove is not over the sill');
  return lowest(above)-sill.top;
}
function solid(points,label){
  for(const q of points)assert.ok(!(over(q.p,.004)&&q.p.y<sill.top-.015&&q.p.y>ledge.y-ledge.h/2),
    label+' passes into the sill: '+q.bone+' '+q.p.toArray().map(n=>n.toFixed(3)));
}
for(const gentle of [false,true]){
  // The first tap lands on the press. The answer lifts, then lands.
  for(const [answer,strike] of [[false,0],[false,.05],[true,.11]]){
    const hit=pose(strike,gentle,answer).points,y=gap(hit,'R');
    assert.ok(y>-.015&&y<.015,`contact gap ${y.toFixed(3)} at ${strike}`);
  }
  assert.ok(gap(pose(0,gentle,true).points,'R')>(gentle?.02:.045),'the answer starts lifted');
  assert.ok(gap(pose(.5,gentle).points,'R')>(gentle?.02:.045),'rebound clears the wood');
  const rest=pose(null,gentle).points;
  assert.ok(gap(rest,'R')>.015,'waiting hand hovers');
  assert.ok(Math.abs(gap(rest,'L'))<.015,'left glove rests on the sill');
  for(const answer of [false,true])for(const age of [null,0,.03,.07,.11,.2,.3,.5]){
    const points=pose(age,gentle,answer).points;
    solid(points,'age '+age);
    for(const q of points)if(!/(upper_arm|forearm|hand|f_|thumb|palm)/.test(q.bone))
      assert.ok(q.p.z>0,'body clips the wall: '+q.bone+' '+q.p.z.toFixed(3));
  }
}

const keeper=makeCharacter({age:18},true);keeper.root.scale.setScalar(.64*1.04*1.39);
function kneel(spot,free,press){
  const [x,z]=spot,yaw=Math.atan2(6.91-x,4.38-z);
  keeper.root.position.set(x,-.5,z);keeper.root.rotation.set(.16,yaw,0,'YXZ');
  for(let i=0;i<60;i++)animate(keeper,1/60,{kneel:1,chore:{work:'lastReach',beat:free?.5:0}});
  keeperHands(keeper,x,0,z,yaw,free,press);
  return {yaw,...skin(keeper)};
}
const room={x:0,y:0};
function view(shot,aspect){
  const camera=new T.PerspectiveCamera(aspect<1?60:48,aspect,.1,80);
  const y=shot.y*.64,c=Math.cos(shot.pitch)*shot.dist;
  camera.position.set(shot.at.x+Math.sin(shot.yaw)*c,y+Math.sin(shot.pitch)*shot.dist,shot.at.y+Math.cos(shot.yaw)*c);
  camera.lookAt(shot.at.x,y,shot.at.y);camera.updateMatrixWorld();
  return camera;
}
function framed(camera,point,label){
  const p=point.clone().project(camera);
  assert.ok(Math.abs(p.x)<.93&&Math.abs(p.y)<.8,label+' out of frame '+p.x.toFixed(2)+' '+p.y.toFixed(2));
}
for(const aspect of [435/640,640/435,390/844])for(const focused of [false,true]){
  const camera=view(farewellShot(room,null,{},focused),aspect),{mesh,points}=pose(.05);
  framed(camera,at(child,'head').add(new T.Vector3(0,.14,0)),'child head');
  framed(camera,at(child,'hips'),'child hips');
  const knuckles=hand(points,'R').reduce((a,b)=>b.p.y<a.p.y?b:a).p;
  framed(camera,knuckles,'knocking hand');
  framed(camera,new T.Vector3(sill.x+.13,sill.top,sill.edge),'struck wood');
  mesh.boundingSphere=null;mesh.computeBoundingSphere();
  const target=at(child,'handR'),ray=new T.Raycaster(camera.position,target.clone().sub(camera.position).normalize());
  mesh.material.side=T.DoubleSide;
  const near=ray.intersectObject(mesh,false)[0];
  assert.ok(!near||near.distance>camera.position.distanceTo(target)-.12,'body hides the knocking hand');
}

for(const spot of [[7.42,3.6],[6.43,4.1]]){
  for(const press of [0,1]){
    const k=kneel(spot,0,press);
    assert.ok(Math.abs(at(keeper,'shinL').y)<.2,'knee on the boards '+at(keeper,'shinL').y);
    for(const side of ['L','R']){
      const y=lowest(hand(k.points,side));
      assert.ok(y>-.02&&y<.11,`weight on the seal ${side} ${y.toFixed(3)} at ${spot}`);
    }
  }
  const lifted=kneel(spot,1,0);
  assert.ok(lowest(hand(lifted.points,'L'))>.2,'thread hand answers');
  assert.ok(lowest(hand(lifted.points,'R'))<.11,'other hand holds the seal');
  const actor={x:spot[0],z:spot[1],yaw:lifted.yaw};
  for(const aspect of [435/640,640/435,390/844]){
    const camera=view(farewellShot(room,actor,{replySpan:1.6,farewellTime:1,knockAt:1.6},false),aspect);
    for(const part of ['head','handL','handR'])framed(camera,at(keeper,part),'Elias '+part);
    // Never down the line of the arms.
    const look=camera.getWorldDirection(new T.Vector3()).setY(0).normalize();
    assert.ok(Math.abs(look.dot(new T.Vector3(Math.sin(actor.yaw),0,Math.cos(actor.yaw))))<.7);
  }
}

// Silence and the second tap stay on the child; a kept answer then turns to Elias.
const actor={x:7.42,z:3.6,yaw:-.58},id=h=>farewellShot(room,actor,h,false).id;
assert.equal(id({farewellTime:.01}),'sill-knock');
assert.equal(id({replySpan:1.6,knockAt:1.6,farewellTime:1.5}),'sill-knock');
assert.equal(id({replySpan:1.6,knockAt:1.6,farewellTime:1.2}),'elias-last-look');
assert.equal(id({replySpan:1.6,farewellTime:1.6}),'elias-last-look');
assert.deepEqual(keeperReply(null,false),{ack:0,press:0});
assert.equal(keeperReply(2.35,false).press,1);

// Run the window's own input and timer code from game.js, with its real Knock button.
const source=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
function block(start,end){
  const i=source.indexOf(start),j=source.indexOf(end,i);
  assert.ok(i>=0&&j>i,'game.js moved: '+start);
  return source.slice(i,j+end.length);
}
const press=block('function startSill(house){','\n}');
const tick=block('      if(h.farewellTime>0){','        return;\n      }');
const {sceneCue}=await import('../js/eclipse/hunt.js');
function scene({gentle=false,sillReply}={}){
  let button,saves=0;
  globalThis.document={hidden:false,body:{classList:{add(){}},append(){}},addEventListener(){},removeEventListener(){},
    getElementById:()=>null,createElement:()=>({style:{setProperty(){}},dataset:{},append(){},setAttribute(){},
      remove(){if(this===button)button=null},set id(v){if(v==='sceneCue')button=this}})};
  const house={},f={dawn:sillReply===undefined?{}:{sillReply}},P={stats:{lostForest:f}},G3={gentle},nothing=()=>{};
  const env={a:{story:1},P,f,G3,house,sceneCue,ROOM:{view:()=>({L:{house}})},releaseControls:nothing,
    renderHearthVoice:nothing,setStance:nothing,chat:nothing,sfx:nothing,buzz:nothing,save:()=>saves++,
    sillPrompt:()=>'',renderUsePrompt:nothing,paused:false,lost:false,failures:0,CH:{in:false}};
  const run=new Function(...Object.keys(env),`let sillCue=null,useMoreT=0;
    ${press}
    startSill(house);
    return dt=>{const h=house;${tick}};`)(...Object.values(env));
  return {house,f,get cue(){return button},get saves(){return saves},
    tap(){const b=button;b?.onclick({preventDefault(){},stopPropagation(){}})},
    wait(seconds){for(let t=0;t<seconds-1e-9;t+=1/60)run(1/60)}};
}
const age=h=>h.knockAt-h.farewellTime;
for(const gentle of [false,true]){
  const rate=gentle?.38:.6,span=gentle?2.65:2.35,window=1.9/rate;
  for(const between of [0,1/60,.5,window-.1]){
    const s=scene({gentle});
    s.tap();assert.equal(age(s.house),0);assert.equal(knockLift(age(s.house),gentle),0,'first tap lands');
    s.wait(between);s.tap();
    assert.equal(s.f.dawn.sillReply,true);assert.equal(s.house.farewellTime,span);assert.equal(age(s.house),0);
    assert.ok(knockLift(0,gentle,true)>0&&knockLift(.11,gentle,true)===0,'answer lifts then lands');
    assert.equal(s.cue,null,'no third knock');
    s.wait(span+.1);assert.equal(s.house.farewellTime,0);assert.equal(s.f.dawn.sillReply,true);
  }
  for(const taps of [0,1]){
    const s=scene({gentle});if(taps)s.tap();
    s.wait(window+.1);
    assert.equal(s.f.dawn.sillKnocks,taps);assert.equal(s.f.dawn.sillReply,false,'silence is kept');assert.equal(s.cue,null);
    s.tap();assert.equal(s.f.dawn.sillReply,false);assert.equal(s.house.replySpan,undefined);
  }
  for(const sillReply of [true,false]){
    const s=scene({gentle,sillReply});
    assert.equal(s.cue,undefined,'a reload never asks again');
    assert.equal(s.house.knockAt,undefined);
    assert.equal(s.house.farewellTime,sillReply?span:gentle?1.15:.72);
    s.wait(2);assert.equal(s.f.dawn.sillReply,sillReply);assert.equal(s.saves,0);
  }
}
// Reuse the age-twelve rig on a slight cross slope. Measure the ankles
// in world space to catch sliding as the hips absorb the impact.
const {landingPose}=await import('../js/r3d/pose.js');
const slope=x=>.05*(x-sill.x);
for(const load of [.01,.25,.65,1]){
  for(let i=0;i<60;i++)animate(child,1/60,{still:true});
  const hips=at(child,'hips'),feet=['footL','footR'].map(name=>[name,at(child,name)]);
  landingPose(child,load,slope);
  const compression=hips.y-at(child,'hips').y;
  assert.ok(compression>.12*load&&compression<.2*load,'should settle into the landing');
  for(const [name,expected] of feet){
    expected.y+=slope(expected.x)*load;
    assert.ok(expected.distanceTo(at(child,name))<.012,name+' slides at '+load);
  }
}
console.log('sill farewell: contact, clearance, framing, reply, input timing and planted landing pass');
