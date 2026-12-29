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
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
await loadCharacters('models/');
const {restScene,sleepingPlace,restLength,sunriseBeat}=await import('../js/eclipse/rest.js');
const {restCamera,restPose,makeCover}=await import('../js/r3d/rest.js');
const {chapterLayout}=await import('../js/eclipse/interiors.js');
for(const skipAt of [0,.95,3.97,sunriseBeat,6.01,restLength,Infinity]){
  for(const fps of [15,60,120]){
    let saves=0;
    const cues=[];
    const shot=restScene({armed:false},()=>saves++,id=>cues.push(id));
    for(let n=0;n<=fps*9&&!shot.done;n++){
      shot.advance(1/fps,n>=skipAt*fps);
      assert.equal(saves,Number(shot.t>=sunriseBeat));
    }
    assert.ok(shot.done);
    const count=cues.length;
    shot.advance(1,true);
    assert.equal(saves,1);
    assert.equal(cues.length,count);
    assert.ok(!cues.includes('restBuckle'));
    if(skipAt===Infinity)assert.equal(cues.filter(id=>id==='dawnBird').length,2);
  }
}
const beds=[{x:160,y:160,trail:'woodpile'},{x:160,y:160},{x:162,y:165,piece:'hbed'}]
  .map(b=>sleepingPlace(b,null,null,16));
assert.equal(beds[2].x,10.5);
beds.push(sleepingPlace({},null,{x:0,y:0},16));
for(const key of ['washHome','keeperHome']){
  const room={x:0,y:0,L:chapterLayout(key,{step:11,seen:{}})};
  const bed=room.L.pieces.find(p=>p[5]?.act?.sub==='Bed');
  assert.equal(sleepingPlace({},room,null,16),null);
  beds.push(sleepingPlace(bed[5].act,room,null,16));
}
const scene=new T.Scene(),cover=makeCover(scene),look=new T.Vector3();
const camera=new T.PerspectiveCamera(45,1,.01,100);
for(const b of beds){
  const ch=makeCharacter({age:15,avatar:1,sword:true},true);
  ch.root.scale.setScalar(.64*(b.kind==='room'?1.39:1));
  const at=id=>ch.bones['DEF-'+id].getWorldPosition(new T.Vector3());
  let shut=false;
  ch.setEyes=value=>{shut=value};
  let still;
  for(const t of [.33,1.5,2.7,3.7,4.5,5.3,6.06,7.2,8.52]){
    b.t=t;
    animate(ch,1/30,{still:true});
    restPose(ch,b,0);
    cover(ch,b,0);
    assert.equal(shut,t>2.695&&t<5.555);
    assert.equal(scene.children[0].visible,t>2.33&&t<6.53);
    assert.ok(scene.children[0].geometry.attributes.position.array.every(Number.isFinite));
    const head=at('head'),hips=at('hips');
    if(shut&&t>3.22){
      assert.ok(Math.abs(head.y-hips.y)<.21,b.kind);
      assert.ok(hips.y>b.top&&hips.y<b.top+.19,b.kind);
    }
    if(t<.5||t>8)assert.ok(head.y-hips.y>.24);
    for(const aspect of [435/640,640/435,382/580]){
      camera.aspect=aspect;camera.updateProjectionMatrix();
      restCamera(camera,look,b,0,false);
      camera.lookAt(look);camera.updateMatrixWorld();
      const p=head.clone().project(camera);
      assert.ok(Math.abs(p.x)<.93&&Math.abs(p.y)<.94&&p.z<1,b.kind+' '+t+' '+p.toArray());
    }
    restCamera(camera,look,b,0,true);
    still??=camera.position.clone();
    assert.ok(camera.position.distanceTo(still)<.0001);
  }
}
cover(null,null,0);
assert.equal(scene.children.length,1);
assert.ok(!scene.children[0].visible);
console.log('Bed placement, dawn, skips, eyelids, moving cover and Duo framing passed');
