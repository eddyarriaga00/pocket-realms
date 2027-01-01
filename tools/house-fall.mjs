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
const {collapsedHome,fallingHouseShot,houseFallEnd,outsideAt,noReply,listenAt,lampArrival,witnessShot}=await import('../js/eclipse/house-fall.js');
const {cottageFall,rockStill,breakingRoom}=await import('../js/r3d/house-fall.js');
const {cottageCutaway}=await import('../js/r3d/window-views.js');
const {lanternPose,roofDrop}=await import('../js/eclipse/house-fall.js');
const {cottageSite}=await import('../js/eclipse/cottage-place.js');
const f={campaign:true,edition:1,step:2,dialogueStop:'farewell',line:1};
const witness={...f,line:2};
assert(!collapsedHome(f));
assert(collapsedHome(witness));
assert(!collapsedHome({...witness,dialogueStop:'supper'}));
for(const seen of ['wick','wrist']){
  assert(collapsedHome({...f,seen:{farewell:seen}}));
}
for(const step of [3,4])assert(collapsedHome({...f,step}));
for(const data of [{campaign:false},{edition:0},{mode:'hardcore'},{step:1},{step:5}]){
  assert(!collapsedHome({...witness,...data}));
}
const {scene}=await new GLTFLoader().loadAsync('models/eclipse/cottage.glb');
const cottage=scene.getObjectByName('cottage');
const snapshot=()=>cottage.children.map(m=>m.geometry.attributes.position.array.slice());
const original=snapshot(),damage=cottageFall(scene,null);
const table=new T.Group(),react=rockStill(table);
const yard=(state,t,still=false)=>{damage(state,t,still);react(state,0,still,t)};
yard(f);
assert.deepEqual(snapshot(),original);
const room=new T.Group(),inside=breakingRoom(room);
const finite=m=>assert(m.instanceMatrix.array.every(Number.isFinite));
for(let i=0;i<=Math.floor(outsideAt*60);i++){
  inside(i/60,false);
  room.children.forEach(finite);
}
inside(0,true);
assert.equal(room.children[1].visible,false);
const end=houseFallEnd-outsideAt;
for(const aspect of [.46,.68,1,1.47,2.25]){
  for(const still of [true,false]){
    const waiting=noReply(listenAt,aspect,still,440.3,210.5);
    assert.equal(waiting.quietCord,still?1:0);
    const folded=noReply(end,aspect,still,440.3,210.5);
    assert.equal(folded.quietCord,1);
    const tug=t=>noReply(listenAt+t,aspect,still,440.3,210.5).pull;
    assert.deepEqual([tug(0),tug(.60),tug(1.08),folded.pull],[0,0,0,0]);
    assert(Math.abs(tug(.35)-(still?0:1))<1e-6);
    assert(Math.abs(tug(.81)-(still?0:.72))<1e-6);
    for(const name of ['Daniel','Elena','Lily','Amelia']){
      const frame=t=>witnessShot(t,aspect,still,440.3,210.5,name);
      if(still)assert.deepEqual(frame(0),frame(6));
      else{
        const first=frame(0);
        for(const k of ['yaw','pitch','dist','y','at'])assert.deepEqual(first[k],folded[k]);
        assert.equal(first.witnessLight,1.28);
        let last=first;
        for(let i=1;i<=150;i++){
          const shot=frame(i/30);
          for(const k of ['yaw','pitch','dist','y'])assert(Math.abs(shot[k]-last[k])<.08);
          last=shot;
        }
      }
    }
    let prev;
    for(let i=0;i<=end*60;i++){
      const shot=fallingHouseShot(i/60,aspect,still);
      assert.equal(shot.roofAge,i/60);assert.equal(shot.fall,undefined);
      for(const key of ['yaw','pitch','dist','y']){
        assert(Number.isFinite(shot[key]));
        if(prev)assert(Math.abs(shot[key]-prev[key])<=(still?0:key==='dist'?.3:.18),key+' '+aspect+' '+i);
      }
      prev=shot;
    }
  }
}
for(const fps of [24,30,60]){
  let prev=lampArrival('Daniel',0);
  for(let i=1;i<=fps*5;i++){
    const next=lampArrival('Daniel',i/fps);
    const travel=Math.hypot(next.dx-prev.dx,next.dz-prev.dz);
    assert(next.dx<=prev.dx&&next.dz<=prev.dz&&travel<1.15/fps);
    assert(next.notice>=next.turn);
    if(prev.planted)assert.equal(travel,0);
    prev=next;
  }
  assert(prev.planted&&prev.turn===1);
}
for(let i=0;i<end*60;i++){
  yard(f,i/60);
  if(i===1)assert(scene.getObjectByName('Plaster dust'));
  if(i%15===0){
    snapshot().forEach(a=>assert(a.every(Number.isFinite)));
    scene.children.filter(m=>m.isInstancedMesh).forEach(finite);
  }
}
const fallen=snapshot();
assert.notDeepEqual(fallen,original);
assert(table.rotation.x>.2);
assert.equal(scene.getObjectByName('Plaster dust').visible,false);
const debris=scene.getObjectByName('Broken rafters, slates and glass');
const pile=debris.instanceMatrix.array.slice();
const versions=()=>cottage.children.map(m=>m.geometry.attributes.position.version);
yard(witness);
const frozen=versions();
for(let i=0;i<100;i++)yard(witness);
assert.deepEqual(versions(),frozen);
const lamp=scene.getObjectByName('Fallen porch lamp');
yard(f,1.9,true);
assert.equal(lamp.visible,false);
assert.deepEqual(snapshot(),original);
yard(f,2,true);
assert(lamp.visible);
assert(lamp.visible);
for(const t of [.25,1.42,2.06,2.5,3.52,end]){
  yard(f,t);
  yard(witness);
  assert.deepEqual(snapshot(),fallen);
  assert.deepEqual(debris.instanceMatrix.array,pile);
  yard({...f,step:1});
  assert.equal(table.rotation.x,0);
  assert.equal(debris.visible,false);
  assert.equal(lamp.visible,false);
  assert.deepEqual(snapshot(),original);
}
yard(f,end,true);
assert.deepEqual(snapshot(),fallen);
yard({...f,step:5});
assert.deepEqual(snapshot(),original);
// The original finish, and no new stop for the dialogue.
assert(Math.abs(houseFallEnd-12.81)<1e-9);

// The game splits the roof off for the room before anything falls. Boards
// must break the same way, whole, on that split geometry.
const load=async()=>(await new GLTFLoader().loadAsync('models/eclipse/cottage.glb')).scene;
const plain=await load(),cut=await load();
cottageCutaway(cut);
const bent=[plain,cut].map(root=>{
  cottageFall(root,null)(witness,null,false);
  return root.getObjectByName('cottage').children.filter(m=>m.isMesh).map(m=>m.geometry.attributes.position.array);
});
assert.deepEqual(bent[1],bent[0]);
const count=root=>root.getObjectByName('Swinging lamp frame').geometry.attributes.position.count;
assert.equal(count(cut),count(plain));
// The west end of the ridge comes down; the east roof and the doorway hold.
// Each vertex is compared with itself, and no selection may be empty.
const moved=test=>{
  let count=0,drop=0,most=0;
  assert.equal(bent[0].length,original.length);
  original.forEach((a,n)=>{
    const b=bent[0][n];
    assert.equal(b.length,a.length);
    for(let i=0;i<a.length;i+=3){
      if(!test(a[i],a[i+1],a[i+2]))continue;
      count++;drop=Math.max(drop,a[i+1]-b[i+1]);
      for(let k=0;k<3;k++)most=Math.max(most,Math.abs(b[i+k]-a[i+k]));
    }
  });
  assert(count,'nothing selected');
  return {drop,most};
};
assert(moved((x,y,z)=>x>-.7&&x<-.2&&y>4.2&&z>2).drop>1.4,'the ridge breaks');
const east=moved((x,y,z)=>x>1&&y>2.5&&z>1.7).most;
assert(east<.3,'the east roof holds '+east);
assert.equal(moved((x,y,z)=>x>-.5&&y<2&&z>1.6).most,0,'door and east window stay put');

// The lamp swings and gutters without a jump or a flash, then rests cold.
for(const fps of [24,60]){
  let prev=lanternPose(0,false),fall=roofDrop(0),swings=0,way=0;
  for(let i=1;i<=6*fps;i++){
    const next=lanternPose(i/fps,false),drop=roofDrop(i/fps);
    assert(Math.abs(next.angle-prev.angle)<4.5/fps&&Math.abs(next.drop-prev.drop)<2/fps);
    assert(Math.abs(next.glow-prev.glow)<3/fps&&next.glow>=0&&next.glow<=1);
    assert(Math.abs(drop-fall)<4/fps);
    const dir=Math.sign(next.angle-prev.angle);
    if(dir&&way&&dir!==way)swings++;
    way=dir||way;prev=next;fall=drop;
  }
  assert(swings>=4,'the lamp swings');
  assert.deepEqual(prev,lanternPose(6,true));
  assert(prev.glow<.2&&fall===1);
}
assert.equal(roofDrop(.6),0);
for(const t of [0,1,1.99])assert.deepEqual(lanternPose(t,true),{angle:0,drop:0,glow:1});
assert(lanternPose(2,true).glow<.2);

// A projection bound only: it says nothing about what hides these points.
// The ridge, the break, the lamp and the sill all sit inside both lenses.
const site=(x,y,z)=>new T.Vector3(cottageSite.x+cottageSite.scale.x*x,
  cottageSite.scale.y*y,cottageSite.z+cottageSite.scale.z*z);
for(const aspect of [390/844,435/640,640/435])for(const still of [false,true])for(let t=still?0:1.7;t<=4.4;t+=.1){
  // The lens aims from the porch, a floor above the cottage's own ground.
  const shot=fallingHouseShot(t,aspect,still),y=cottageSite.floor+shot.y*.64,c=Math.cos(shot.pitch)*shot.dist;
  const camera=new T.PerspectiveCamera(aspect<1?60:48,aspect,.1,80);
  camera.position.set(shot.at.x+Math.sin(shot.yaw)*c,y+Math.sin(shot.pitch)*shot.dist,shot.at.y+Math.cos(shot.yaw)*c);
  camera.lookAt(shot.at.x,y,shot.at.y);camera.updateMatrixWorld();
  for(const [name,point] of [['ridge',site(0,4.85,2.3)],['break',site(-.4,2.85,2.3)],
    ['lamp',site(0,2.4,2.34)],['sill',site(0,.3,1.9)]]){
    const p=point.project(camera);
    assert(Math.abs(p.x)<.95&&p.y<.82&&p.y>-.72,`${name} ${p.x.toFixed(2)},${p.y.toFixed(2)} at ${t.toFixed(1)} ${aspect.toFixed(2)}`);
  }
}

console.log('Cottage collapse, camera, skipped frames, saved witness and intact earlier slots passed');
