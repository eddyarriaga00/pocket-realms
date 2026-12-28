import assert from 'node:assert/strict';
import {genWorld,FLOORS,solidTile} from '../js/world.js';
import {forestHit} from '../js/eclipse/forest.js';
import {walkPoint} from '../js/eclipse/meadow-layout.js';
import {woodSolid} from '../js/eclipse/woodland-layout.js';
import {hollow,hollowTrail,hollowSolid,hollowClutter,hollowAction,workHollow,hollowNote,hollowState,underHollow,hollowBounds} from '../js/eclipse/hollow.js';
import {CameraClearance} from '../js/r3d/camera-clearance.js';
import {birdNotes} from '../js/eclipse/forest-secrets.js';

const world=genWorld(FLOORS[1].seed,1);
const clear=(x,z)=>{
  for(const [u,v] of [[0,0],[-.25,0],[.25,0],[0,-.15],[0,.15]])
    assert.ok(!solidTile(world.tileAt((x+u)*16,(z+v)*16)),'wet '+[x,z]);
  assert.ok(!hollowSolid(x,z,.25)&&!woodSolid(x,z,.25)&&!forestHit(x,z,.25),'blocked '+[x,z]);
  for(const o of world.objects)if((o.type==='tree'||o.type==='rock')&&Math.hypot(o.x/16-x,o.y/16-z)<.5)
    assert.ok(hollowClutter(o),'uncleared '+o.type+' '+[x,z]);
};
// Road to trail to mouth to bed, then every step of the floor.
for(let i=0;i<=200;i++)clear(...walkPoint(hollowTrail,i/200));
for(let z=hollowTrail[3][1];z>=hollow.z;z-=.1)clear(hollow.x,z);
for(let x=-1.1;x<=1.1;x+=.1)clear(hollow.x+x,hollow.z-.3);
assert.ok(hollowSolid(hollow.x,hollow.z-1.65,.25)&&hollowSolid(hollow.x-1.82,hollow.z,.25));

const at=[hollow.x,hollow.z],fresh=step=>({campaign:true,away:true,mode:'standard',step});
for(const mode of ['classic','hardcore'])assert.equal(underHollow({...fresh(1),mode,hollow:{seen:2}},...at),false);
for(let step=1;step<=5;step++){
  assert.equal(hollowAction(fresh(step),...at).hollow,step<3?'look':'light');
  assert.equal(hollowAction({...fresh(step),away:false},...at),undefined);
}
for(const f of [undefined,{},{...fresh(1),mode:'classic'},{...fresh(1),mode:'hardcore'},{...fresh(1),done:true},{...fresh(1),away:false}]){
  assert.equal(hollowAction(f,...at),undefined);
  assert.equal(workHollow(f,...at,'look'),undefined);
}
assert.equal(hollowAction(fresh(1),hollow.x,hollow.z+2),undefined);
const f=fresh(1);
assert.equal(birdNotes(f).length,0);
assert.equal(underHollow(f,...at),false);
assert.equal(workHollow(f,...at,'light'),undefined);
assert.ok(workHollow(f,...at,'look').line);
assert.equal(workHollow(f,...at,'look'),undefined);
assert.equal(underHollow(f,...at),true);
let reload=JSON.parse(JSON.stringify(f));
assert.deepEqual(hollowState(reload),{found:true,mood:'before'});
reload.step=3;
assert.equal(hollowState(reload).mood,'shaken');
assert.ok(workHollow(reload,...at,'light').line);
reload=JSON.parse(JSON.stringify(reload));
assert.equal(hollowState(reload).mood,'lit');
assert.equal(hollowAction(reload,...at),undefined);
assert.equal(reload.step,3,'story cursor untouched');
assert.ok(birdNotes(reload).some(n=>n[0]==='The listening rock'&&n[1]===hollowNote(reload)));
assert.equal(hollowAction(fresh(5),...at).hollow,'light');
assert.equal(hollowAction({...fresh(1),hollow:'junk'},...at).hollow,'look');

const camera=(dx,dz)=>{
  const c=new CameraClearance(),target={x:hollow.x,y:1,z:hollow.z-.2},lens={x:hollow.x+dx,y:2.2,z:hollow.z+dz};
  c.begin(target,lens,.1,50,.56);
  for(const b of hollowBounds)c.box(b.x,b.z,b.w,b.d,0,b.h);
  return c.limit;
};
assert.equal(camera(0,5),1,'mouth sightline');
for(const [dx,dz] of [[0,-5],[5,0],[-5,0]])assert.ok(camera(dx,dz)<1,'lens through a wall');

// The real meshes, in each mood.
import * as modules from 'node:module';
const three=new URL('../js/vendor/three.module.min.js',import.meta.url).href;
modules.registerHooks({resolve:(s,c,next)=>s==='three'?{url:three,shortCircuit:true}:next(s,c)});
const {hollowScenery}=await import('../js/r3d/hollow.js');
const view=hollowScenery(()=>0,null);
let vertices=0,draws=0;
view.root.traverse(o=>{
  if(!o.geometry)return;
  draws++;vertices+=o.geometry.attributes.position.count;
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
});
const see=(save,dz=4)=>{for(let i=0;i<40;i++)view.update({x:hollow.x*16,y:(hollow.z+dz)*16},save,i/30,1/30,false)};
const part=n=>view.root.getObjectByName(n).visible;
see(fresh(1));assert.ok(part('Kept ledge')&&!part('Shaken loose')&&part('Overhang'));
see(fresh(1),0);assert.ok(!part('Overhang'));
see(fresh(3));assert.ok(part('Fallen cup'));assert.ok(!part('Kept ledge')&&part('Shaken loose')&&!part('Cup set upright'));
see(reload);assert.ok(part('Cup set upright')&&!part('Fallen cup')&&part('Shaken loose'));
see({...fresh(1),mode:'classic'});assert.ok(!view.root.visible);
console.log('Rock shelter passed:',vertices,'vertices,',draws,'meshes');
assert.ok(vertices<12000&&draws<=12,'mesh budget');
for(const save of [fresh(1),fresh(3),reload]){
  see(save);let shown=0;
  view.root.traverseVisible(o=>{if(o.geometry)shown++});
  assert.ok(shown<=10,'draw budget '+shown);
}

// Returning the cup plays only on a live change under the rock.
const point={x:hollow.x*16,y:hollow.z*16};
const mug=view.root.getObjectByName('Cup set upright');
see(fresh(3),0);
view.update(point,reload,0,.35,false);
assert.ok(mug.position.y>.11&&mug.rotation.z>0&&mug.rotation.z<1.57);
view.update(point,reload,.4,1/60,true);
assert.deepEqual(mug.position.toArray(),[1.13,.635,-1.08]);
assert.equal(mug.rotation.z,0);
