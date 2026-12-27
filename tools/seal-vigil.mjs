// Pose the real skinned rig through Elias's last seal. node tools/seal-vigil.mjs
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
const {sealVigil,sealFacing,sealWindow,kneeRest}=await import('../js/r3d/seal-vigil.js');
const {lastSealShot}=await import('../js/eclipse/director.js');
// Elias wears his own story mesh. Only its atlases need a browser.
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
const ensemble=await loadCharacters('models/');
assert.ok(ensemble.knight?.[1]?.stories?.Elias,'test the mesh the game draws');

const SPOT={x:6.94,z:4.26},v=new T.Vector3();
function stage(){
  const ch=makeCharacter({avatar:1,age:18,sword:false,relation:'Elias'},true);ch.root.scale.setScalar(.64*1.04*1.39);
  assert.ok(!ch.mantle);ch.setEyes=closed=>{ch.shutEyes=closed};
  return ch;
}
const opening=(x=0,floor=0,z=0)=>new T.Vector3(x+sealWindow[0],floor+sealWindow[1],z+sealWindow[2]);
function step(ch,t,still=false,dt=1/60,room=[0,0,0]){
  const pose=lastSealShot(0,0,t,false,still).pose,[x,floor,z]=room;
  ch.root.position.set(SPOT.x+x,floor,SPOT.z+z);
  animate(ch,dt,{still:true,gentle:still,vigil:pose,talk:!still&&(t<1.21||t>2.47&&t<4.06)});
  sealVigil(ch,SPOT.x+x,floor,SPOT.z+z,pose,opening(x,floor,z));
  ch.root.updateMatrixWorld(true);
  return pose;
}
const at=(ch,name)=>ch.bones['DEF-'+name].getWorldPosition(new T.Vector3());
const PARTS=['head','handL','handR','shinL','shinR','footL','footR','hips'];
const snap=ch=>Object.fromEntries(PARTS.map(n=>[n,at(ch,n)]));
function bodyMesh(ch){
  let mesh;ch.root.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o});
  mesh.skeleton.update();
  return mesh;
}
function skin(ch){
  const mesh=bodyMesh(ch);
  const {skinIndex,skinWeight}=mesh.geometry.attributes,points=[];
  for(const i of new Set(mesh.geometry.index.array)){
    let best=0;for(let k=1;k<4;k++)if(skinWeight.getComponent(i,k)>skinWeight.getComponent(i,best))best=k;
    const bone=mesh.skeleton.bones[skinIndex.getComponent(i,best)].name;
    mesh.getVertexPosition(i,v);points.push({bone,p:v.clone().applyMatrix4(mesh.matrixWorld)});
  }
  return {mesh,points};
}
const lowest=(points,re)=>Math.min(...points.filter(q=>re.test(q.bone)).map(q=>q.p.y));
const hand=side=>new RegExp('(hand|f_|thumb).*'+side+'$');
// Cottage rug: the surface the body rests on.
const RUG=.018;
const ORDER=[...Array(332)].map((_,i)=>i/60);
const RIGHT=/(hand|f_|thumb).*R$/,LEFT=/(hand|f_|thumb).*L$/;
const same=(a,b,tolerance,label)=>{for(const n of PARTS)assert.ok(a[n].distanceTo(b[n])<=tolerance,label+' '+n+' '+a[n].distanceTo(b[n]).toFixed(4))};

// Every frame at 60fps: nothing pops, sinks or slides once it bears weight.
for(const still of [false,true]){
  const ch=stage();let last,planted;
  for(const t of ORDER){
    step(ch,t,still);
    const now=snap(ch);
    if(last)for(const n of PARTS){
      const moved=now[n].distanceTo(last[n]);
      assert.ok(moved<(n==='handL'||n==='handR'||n.startsWith('foot')?.075:.05),`${n} pops ${moved.toFixed(3)} at ${t} still=${still}`);
    }
    last=now;
    if(still||t>=1.44)assert.ok(Math.abs(now.shinR.y-kneeRest)<.012,'right knee leaves the boards '+now.shinR.y+' at '+t);
    if(t>=4.6)assert.ok(Math.abs(now.shinL.y-kneeRest)<.012,'left knee leaves the boards '+now.shinL.y);
    for(const n of ['shinL','shinR'])assert.ok(now[n].y>kneeRest-.012,n+' under the boards at '+t);
    if(still||t>=1.55){
      planted||=now.handR;
      assert.ok(now.handR.distanceTo(planted)<.045,'brace slides '+now.handR.distanceTo(planted)+' at '+t);
    }
    if(Math.round(t*60)%6===0){
      const {points}=skin(ch);
      // Coat cloth may fold into the boards; limbs, boots and body may not.
      const solid=lowest(points,/(shin|foot|toe|hand|f_|thumb|forearm|head|spine00[123])/);
      assert.ok(solid>-.02,'body passes through the boards '+solid.toFixed(3)+' at '+t);
      if(still||t>=1.55){
        const y=lowest(points,RIGHT)-RUG;
        assert.ok(y>-.025&&y<.05,'right palm not on the boards '+y.toFixed(3)+' at '+t);
      }
    }
  }
  const {points}=skin(ch);
  assert.ok(Math.abs(lowest(points,LEFT)-RUG)<.025,'the thread is laid on the boards');
  assert.equal(ch.shutEyes,true,'eyes closed');
  // After the last act, not a breath, ripple or word.
  const rest=snap(ch),cloth=skin(ch).points;
  for(const t of [5.35,5.52,9,60]){
    step(ch,t,still);same(snap(ch),rest,1e-5,'stillness at '+t);
    const later=skin(ch).points;
    assert.ok(later.every((q,i)=>q.p.distanceTo(cloth[i].p)<1e-5),'something still moves at '+t);
  }
  // A reload or skip lands on the same body as watching it through.
  const watched=stage();
  for(const t of ORDER){
    step(watched,t,still);
    if(![.5,1.3,2.5,3.3,4.2,5.4].some(x=>Math.abs(x-t)<1e-6))continue;
    const fresh=stage();step(fresh,t,still);
    same(snap(watched),snap(fresh),.004,'resume at '+t);
  }
}
{
  // Gentle keeps the fallen, braced body: no drop and no shudder.
  const ch=stage();step(ch,0,true);const hips=at(ch,'hips');
  for(const t of ORDER){step(ch,t,true);assert.ok(at(ch,'hips').distanceTo(hips)<.09,'gentle falls at '+t)}
}

// The glance meets the opening in height and bearing, wherever the room sits.
{
  const rest=stage();animate(rest,1/60,{still:true,vigil:{t:0,shut:0}});rest.root.rotation.y=sealFacing;rest.root.updateMatrixWorld(true);
  const turned=ch=>ch.bones['DEF-head'].getWorldQuaternion(new T.Quaternion());
  const face=new T.Vector3(Math.sin(sealFacing),0,Math.cos(sealFacing)).applyQuaternion(turned(rest).invert());
  for(const room of [[0,0,0],[40,3,-25]]){
    const off=t=>{const ch=stage();step(ch,t,false,1/60,room);
      return face.clone().applyQuaternion(turned(ch)).angleTo(opening(...room).sub(at(ch,'head')))};
    assert.ok(off(2.75)<.05,'eyes miss the window '+off(2.75));
    assert.ok(off(1.6)>1&&off(4.6)>1,'the glance has a beginning and an end');
  }
  const ch=stage();step(ch,1);assert.equal(ch.shutEyes,false,'eyes open while he fights');
}
// Cross behind Elias for the look at the window, then come back to the thread.
for(const wide of [false,true]){
  assert.ok(Math.abs(lastSealShot(0,0,1.829,wide,false).yaw-lastSealShot(0,0,1.83,wide,false).yaw)>Math.PI/3);
  assert.ok(Math.abs(lastSealShot(0,0,3.429,wide,false).yaw-lastSealShot(0,0,3.43,wide,false).yaw)>.44);
}

// Head, both hands and both knees stay in shot and unhidden.
for(const aspect of [435/640,640/435,390/844])for(const still of [false,true]){
  const ch=stage();
  for(let i=0;i<=55;i++){
    const t=i/10;step(ch,t,still);
    const shot=lastSealShot(0,0,t,aspect>1,still);
    const camera=new T.PerspectiveCamera(aspect<1?60:48,aspect,.1,80);
    const y=shot.y*.64,c=Math.cos(shot.pitch)*shot.dist;
    camera.position.set(shot.at.x+Math.sin(shot.yaw)*c,y+Math.sin(shot.pitch)*shot.dist,shot.at.y+Math.cos(shot.yaw)*c);
    camera.lookAt(shot.at.x,y,shot.at.y);camera.updateMatrixWorld();
    for(const n of ['head','handL','handR','shinL','shinR']){
      const p=at(ch,n).project(camera);
      assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.82,`${n} out of frame ${p.x.toFixed(2)},${p.y.toFixed(2)} at ${t} aspect ${aspect.toFixed(2)} still=${still}`);
    }
    const mesh=bodyMesh(ch);mesh.boundingSphere=null;mesh.computeBoundingSphere();mesh.material.side=T.DoubleSide;
    for(const n of ['head','handL','handR']){
      const target=at(ch,n),ray=new T.Raycaster(camera.position,target.clone().sub(camera.position).normalize());
      const hit=ray.intersectObject(mesh,false)[0];
      assert.ok(!hit||hit.distance>camera.position.distanceTo(target)-.2,`${n} hidden at ${t} aspect ${aspect.toFixed(2)}`);
    }
  }
}
console.log('seal vigil: grounded knees and palm, window glance, no popping, resume, stillness and framing pass');
