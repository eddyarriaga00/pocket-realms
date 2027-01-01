import assert from 'node:assert/strict';
import {outposts,nearbyStreet,outlandHit,wornGround} from '../js/eclipse/outlands.js';
import {lampAction,lampLit,lampNotes,tendLamp,waysideEmbers} from '../js/eclipse/road-lamps.js';
import {birdNotes} from '../js/eclipse/forest-secrets.js';

const original={campaign:true,away:true,step:1,age:8,child:{beat:2},storyPlace:{x:7056,y:3656}};
let f=structuredClone(original);
for(const site of outposts){
  const {id,x,z,stand,light}=site;
  const u=light.x,v=light.z+1.45;
  assert.equal(nearbyStreet(u,v),site);
  assert.ok(!outlandHit(u,v,.375),site.name);
  assert.ok(wornGround(site,light.x,light.z));
  if(stand){
    assert.ok(outlandHit(stand.x,stand.z,.25));
    for(let i=-8;i<=8;i++)assert.ok(!outlandHit(x,z+i,.4),'clear street');
  }else assert.equal(lampAction(f,x,z-2),undefined,'through the back wall');
  for(const disabled of [{mode:'classic'},{mode:'hardcore'},{away:false},{done:true},{campaign:false}]){
    assert.equal(lampAction({...f,...disabled},u,v),undefined);
  }
  const act=lampAction(f,u,v);
  assert.equal(act.lampId,id);
  assert.equal(tendLamp(f,u+4,v,act),undefined,'stale touch');
  assert.equal(tendLamp(f,u,v,{...act,lampId:'other'}),undefined,'changed target');
  const page=tendLamp(f,u,v,act);
  assert.equal(page.light,light);
  assert.equal(tendLamp(f,u,v,act),undefined,'double tap');
  assert.equal(lampLit(f,id),true);
  f=JSON.parse(JSON.stringify(f));
  const again=lampAction(f,u,v),before=structuredClone(f);
  assert.equal(again.k,'Recall');
  assert.equal(tendLamp(f,u,v,again).line,page.line);
  assert.deepEqual(f,before);
  assert.ok(birdNotes(f).some(([name,line])=>name===site.name&&line===page.line));
  assert.equal(waysideEmbers(f,u,v)>.39,['kiln','hearth'].includes(id));
  assert.equal(waysideEmbers({...f,mode:'hardcore'},u,v),0);
  assert.equal(waysideEmbers(f,u,v+7),0);
  const later={...original,step:4,woods:{demanded:true},birds:{robin:1},trapMended:true};
  const other=tendLamp(later,u,v,lampAction(later,u,v));
  assert.notEqual(other.line,page.line);
  assert.deepEqual(lampNotes({...f,step:4,woods:later.woods,birds:later.birds,trapMended:true}),lampNotes(f));
}
const {waysideLights,...rest}=f;
assert.deepEqual(rest,original);
assert.equal(Object.keys(waysideLights).length,6);
assert.equal(lampNotes(f).length,6);
assert.deepEqual(lampNotes({...f,waysideLights:{kiln:-1,hearth:true}}),[]);
console.log('Six roadside lights, twelve memories, collision, actions, warmth and legacy save continuity passed');

// Exercise the real geometry with one shared swatch. No shader or DOM needed.
import * as modules from 'node:module';
const three=new URL('../js/vendor/three.module.min.js',import.meta.url).href;
modules.registerHooks({resolve:(s,c,next)=>s==='three'?{url:three,shortCircuit:true}:next(s,c)});
const T=await import('three'),{streamLamps}=await import('../js/r3d/road-lamps.js');
const scene=new T.Scene(),shared=new T.Texture();
let maps=0,created=0,released=0,peak=0;
shared.addEventListener('dispose',()=>assert.fail('evicted a shared swatch'));
const draw=streamLamps(scene,()=>0,shared,()=>{maps++;return shared});
draw(true,440,202,original,0);
assert.equal(maps,0,'no marker assets at the cottage');
for(const site of outposts){
  draw(true,site.x,site.z,original,0);
  const root=scene.children[0];
  assert.equal(scene.children.length,1);
  assert.equal(root.name,'Wayside · '+site.name);
  let verts=0,draws=0;
  root.traverse(o=>{
    if(!o.geometry)return;
    draws++;
    if(o.isSprite)return; // Three shares the sprite quad.
    const g=o.geometry;
    assert.ok(g.attributes.position.array.every(Number.isFinite));
    if(o.material.map)assert.equal(g.attributes.uv.count,g.attributes.position.count);
    verts+=g.attributes.position.count;
    created++;g.addEventListener('dispose',()=>released++);
  });
  peak=Math.max(peak,verts);
  assert.ok(draws<=5,site.id);
  draw(true,site.x,site.z,f,3);
  draw(true,site.x,site.z,f,3.5);
  assert.equal(scene.children[0],root);
  draw(true,site.x+(site.x>415?33:-33),site.z,f,4);
  assert.equal(scene.children[0],root,'edge hysteresis');
  draw(true,440,202,f,5);
  assert.equal(scene.children.length,0);
  assert.equal(released,created,site.id);
}
assert.equal(maps,6);
// The little bell travels from the prayer to exactly one destination. Loading
// a completed save or turning motion off must not replay the swing.
for(const [id,key] of [['shrine','fox'],['hearth','home'],['bell','pair']]){
  const site=outposts.find(s=>s.id===id);
  const update=(bell,t)=>draw(true,site.x,site.z,{...original,errands:{bell}},t);
  update(key,5);
  const clay=scene.getObjectByName('The answering bell');
  assert.ok(clay?.visible);assert.equal(clay.rotation.z,0);
  update('house',6);assert.ok(!clay.visible);
  update(key,7);update(key,7.1);assert.notEqual(clay.rotation.z,0);
  update(key,0);assert.equal(clay.rotation.z,0);
  draw(false,0,0,original,0);
}
console.log('Landmark peak',peak,'vertices.',released,'buffers released');
assert.ok(peak<24000);
