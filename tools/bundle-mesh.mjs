// Check real transformed mesh bounds, arm continuity and palm contacts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as module from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url);
function resolve(spec,context,next){
  if(spec==='three')return {url:new URL('three.module.min.js',vendor).href,shortCircuit:true};
  if(spec.startsWith('three/addons/'))return {url:new URL('addons/'+spec.slice(13),vendor).href,shortCircuit:true};
  return next(spec,context);
}
if(module.registerHooks)module.registerHooks({resolve});
else module.register('data:text/javascript,'+encodeURIComponent(
  'const vendor='+JSON.stringify(vendor.href)+';export '+resolve));
globalThis.self=globalThis.window=globalThis;
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
const {palmWorld}=await import('../js/r3d/grip.js');
// Exercise the production skeleton and skinned mesh without a browser image decoder.
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
await loadCharacters('models/');

const {carryBundle}=await import('../js/r3d/last-bundle.js');
const {PLANK,REST,pickUp}=await import('../js/r3d/bundle-layout.js');

const kinds=['bell','thread','book'],scene=new T.Scene(),carry=carryBundle(scene);
const ch=makeCharacter({age:12,style:'spiky'},true);
ch.root.scale.setScalar(.64*(1-6*.019));
function pose(shot){
  animate(ch,1/60,{still:true,speed:0});
  ch.root.updateMatrixWorld(true);
  carry.show(ch,shot);
  scene.updateMatrixWorld(true);ch.root.updateMatrixWorld(true);
  return ['L','R'].map(s=>palmWorld(ch.bones['DEF-hand'+s],new T.Vector3()));
}
const box=i=>new T.Box3().setFromObject(scene.children[i+1],true);

for(let i=0;i<60;i++)pose({});
const rest=pose({});
for(const [from,k] of [[.9,1],[2,1],[3.1,0]])
  assert.ok(pose({consider:from})[k].distanceTo(rest[k])>.05,'reach does not move the arm');
pose({});
for(let i=0;i<3;i++){
  assert.ok(box(i).min.y>=PLANK.top-.002,kinds[i]+' sinks into the cloth');
  for(let j=i+1;j<3;j++)assert.ok(!box(i).intersectsBox(box(j)),kinds[i]+' overlaps '+kinds[j]);
}

for(const [i,bundle] of kinds.entries()){
  for(let t=0;t<=3.2;t+=1/30){
    const hands=pose({bundle,elapsed:t});
    if(t>=.55){
      const object=scene.children[i+1];
      hands.forEach((p,k)=>{
        const sign=k?-1:1,rest=REST[bundle],book=bundle==='book';
        const rim=new T.Vector3(sign*rest.grip,0,0)
          .applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rest.turn)).invert());
        const target=new T.Vector3(sign*(book?.079:bundle==='bell'?.051:.045),book?-.036:-.015,0).multiply(object.scale);
        rim.lerp(target,pickUp(t).draw).applyQuaternion(object.quaternion).add(object.position);
        assert.ok(p.distanceTo(rim)<.032,bundle+' grip error '+p.distanceTo(rim)+' at '+t);
      });
    }
    for(let j=0;j<3;j++)if(j!==i)
      assert.ok(!box(i).intersectsBox(box(j)),bundle+' passes through '+kinds[j]+' at '+t);
  }
  // Advancing at the peak of any reach starts pickup from the same arm pose.
  for(const from of [.9,2,3.1]){
    const before=pose({consider:from}),after=pose({bundle,elapsed:0,from});
    before.forEach((hand,k)=>assert.ok(hand.distanceTo(after[k])<.006,bundle+' snaps from '+from));
    let last=after;
    for(let t=1/60;t<=1.6;t+=1/60){
      const now=pose({bundle,elapsed:t,from});
      now.forEach((hand,k)=>assert.ok(hand.distanceTo(last[k])<.04,bundle+' hand jumps at '+t));
      last=now;
    }
    const plain=pose({bundle,elapsed:3.2}),reached=pose({bundle,elapsed:3.2,from});
    plain.forEach((hand,k)=>assert.ok(hand.distanceTo(reached[k])<.006,bundle+' ends differently'));
  }
}
console.log('Keepsake meshes, child hand contacts and reach-to-pickup continuity passed');
