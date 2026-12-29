// Renderable skins, bounded movement and visibility on the outdoor trail.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url);
registerHooks({resolve(spec,context,next){
  if(spec==='three')return {url:new URL('three.module.min.js',vendor).href,shortCircuit:true};
  return next(spec,context);
}});
const T=await import('three');
const {wildModel,wildWood}=await import('../js/r3d/woodland-fauna.js');
const sites={fox:[434,214],badger:[443.5,228.7],squirrel:[435.3,239],
  mouse:[443,238],frog:[437,226.8],butterfly:[442.1,235]};
const v=new T.Vector3();
for(const kind of Object.keys(sites)){
  const {mesh,pose}=wildModel(kind);
  assert.ok(mesh.isSkinnedMesh&&!Array.isArray(mesh.material));
  assert.ok(mesh.geometry.index.count/3<3000);
  const p=mesh.geometry.getAttribute('position');
  for(const t of [0,.33,1,3,9]){
    pose(t,t*7,t===0?0:1,Math.sin(t)*.5+.5,Math.cos(t));
    mesh.updateMatrixWorld();
    mesh.skeleton.update();
    for(let i=0;i<p.count;i++){
      mesh.getVertexPosition(i,v);
      assert.ok(v.length()<2,kind+' finite local pose');
    }
  }
}
const scene=new T.Scene(),land={};
let visible=false,clear=true;
const {root,tick}=wildWood(scene,(x,z)=>clear&&x<=444.4,()=>.5,()=>visible);
const visit=(x,z,dt=.033,night=0,snow=0)=>tick(land,x,z,dt,false,night,snow);
visit(434,214);
assert.equal(root.children.length,0,'nothing built behind camera');
visible=true;
for(const [kind,[x,z]] of Object.entries(sites)){
  for(let j=0;j<6;j++)visit(x,z+1,0);
  const m=root.getObjectByName(kind);
  assert.ok(m?.visible,kind+' visible on approach');
  const base=m.position.clone();
  for(let i=0;i<160;i++){
    visit(x,z+1);
    assert.ok(m.position.x<=444.4);
    assert.ok(Math.hypot(x-m.position.x,z-m.position.z)<=2.51);
    if(i===36)assert.ok(m.position.distanceTo(base)>.02,kind+' moves');
  }
  const last=m.position.clone();
  visit(x,z+1,0);
  assert.equal(m.position.distanceTo(last),0);
  visit(350,310);
  assert.ok(root.children.every(c=>!c.visible));
}
assert.equal(root.children.length,6,'at most one instance per kind');
visit(442,235,.04,.75);
assert.ok(!root.getObjectByName('butterfly').visible);
visit(437,227,.04,0,1);
assert.ok(!root.getObjectByName('frog').visible);
visit(434,216);
clear=false;
tick({},434,216,.033,false,0,0);
assert.ok(root.children.every(c=>!c.visible),'new world rejects blocked ground');
const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
assert.match(world,/function trailTraffic\(P,dt,t\)\{\s*wildlife.root.visible=false;/);
assert.match(world,/if\(!quietAnimals&&!G.sleep.*!inWard\(f\)\)\{\s*wildlife.tick/);

// Crouching at this distance lets the fox continue sniffing. Running in
// interrupts that pause and sends it away from the player immediately.
function foxApproach(crouch){
  const w=wildWood(new T.Scene(),()=>true,()=>0,()=>true);
  for(let i=0;i<12;i++)w.tick(land,434,216,1/30,crouch,0,0);
  return w.root.getObjectByName('fox').position.z;
}
assert.equal(foxApproach(true),214);
assert.ok(foxApproach(false)<213.8);

// A cold first pass never builds a whole clearing at once. The same rigs
// are reused after panning away, even when more animals come into view.
const glade=wildWood(new T.Scene(),()=>true,()=>0,()=>true);
for(let i=0;i<8;i++){
  const before=glade.root.children.length;
  glade.tick(land,441,236,1/30,false,0,0);
  assert.ok(glade.root.children.length-before<=1);
}
assert.ok(glade.root.children.length>=3);
console.log('Woodland animals, skin budget, movement, approach, terrain and weather passed');
