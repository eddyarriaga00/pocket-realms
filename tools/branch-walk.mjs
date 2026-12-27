// The walk to the low branch and the hand, cloth and turn timing at the fork.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {branchMark,branchFrame,branchWalkShot,branchGesture,springRoute} from '../js/eclipse/spring-walk.js';
import {chapterShot} from '../js/eclipse/director.js';
import {forestHit} from '../js/eclipse/forest.js';
import {inStream} from '../js/eclipse/ford.js';
import {genWorld,solidTile} from '../js/world.js';

const T=16,world=genWorld(1,1);
const chapter={campaign:true,edition:1,mode:'standard',dawn:{},step:5,age:12,dialogueStop:'eastTrack'};
const blocked=(x,y,r)=>forestHit(x/T,y/T,r/T,false,chapter)||
  [[-r,0],[r,0],[0,-r*.6],[0,r*.6]].some(([a,b])=>solidTile(world.tileAt(x+a,y+b)));
const clear=(x,z)=>!blocked(x*T,z*T,4)&&!inStream(x,z);
assert.ok(clear(branchMark.x,branchMark.z),'the mark is open ground');

// Every nearby approach to the Track stop walks there without touching a prop.
let routes=0;
for(let r=0;r<=2.6;r+=.4)for(let a=0;a<32;a++){
  const x=461.6+r*Math.cos(a*Math.PI/16),z=210.2+r*Math.sin(a*Math.PI/16);
  if(!clear(x,z))continue;
  const path=springRoute(x,z,clear,branchMark);
  assert.ok(path,'no route from '+[x,z]);
  let at={x,z};
  for(const p of path){
    for(let i=0;i<=50;i++)assert.ok(clear(at.x+(p.x-at.x)*i/50,at.z+(p.z-at.z)*i/50),'hit from '+[x,z]);
    at=p;
  }
  assert.deepEqual(at,branchMark);
  routes++;
}
assert.ok(routes>100);
assert.equal(springRoute(470,210,clear,branchMark),null,'too far to walk');

for(const wide of [false,true]){
  const end=branchWalkShot(branchMark.x,branchMark.z,wide),frame=branchFrame(wide);
  for(const key of ['at','yaw','pitch','dist','y'])assert.deepEqual(end[key],frame[key]);
}

// Settle, hold, release, then turn. No jumps at any frame rate.
assert.deepEqual(branchGesture(0),{hold:0,draw:0,turn:0});
assert.equal(branchGesture(.6).hold,0);
assert.equal(branchGesture(2).hold,1);
assert.equal(branchGesture(3.55).hold,0);
assert.equal(branchGesture(3.55).turn,0);
assert.equal(branchGesture(4.65).turn,1);
for(let t=0;t<6;t+=1/120){const g=branchGesture(t);assert.ok(!(g.hold>0&&g.turn>0),'turned while holding '+t)}
for(let i=1;i<=150;i++){
  const a=branchGesture((i-1)/30),b=branchGesture(i/30);
  for(const key of ['hold','turn'])assert.ok(Math.abs(b[key]-a[key])<.07);
}
assert.deepEqual(branchGesture(0,true),branchGesture(9,true));

const shot=f=>chapterShot(f,'bank','You',0,461.6,210.2);
assert.equal(shot(chapter).gesture,true);
assert.equal(shot(chapter).snap,false);
for(const other of [{mode:'hardcore'},{age:13},{edition:0}]){
  const old=shot({...chapter,...other});
  assert.equal(old.gesture,false);
  assert.equal(old.snap,true);
}
// Run the renderer's own cloth code: the grip stays in the fingers through the hold.
const vendor=new URL('../js/vendor/three.module.min.js',import.meta.url);
const THREE=await import(vendor.href);
const source=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const code=source.slice(source.indexOf('const clothGrip='),source.indexOf('function shoreTick'));
const tree=new THREE.Group(),strip=new THREE.Group(),hand=new THREE.Object3D();
tree.position.set(462.87,.4,209.14);strip.position.set(-.64,1.38,.5);tree.add(strip);
let seconds=0,miss=0;
const shoreAction=new Function('T','G','branchGesture','marker','reach','fist',
  'let lace,notebook;'+code+'return shoreAction')(
  THREE,{gentle:false},branchGesture,{tree,strip},()=>{},()=>{});
const ch={bones:{'DEF-f_middle01R':hand}};
// Fingers short of, at and past the resting cloth, on both sides of the knot.
for(const at of [[-.22,-.42,.12],[-.145,-.58,.018],[.08,-.55,.3],[-.35,-.3,-.1],[0,-.25,.2]]){
  hand.position.set(...at).add(strip.position).add(tree.position);hand.updateMatrixWorld();
  for(seconds=1.5;seconds<=2.8;seconds+=.05){
    strip.rotation.set(0,0,.09*Math.sin(seconds*2));strip.scale.y=1;tree.updateMatrixWorld(true);
    shoreAction({action:'stitches',gesture:true,elapsed:seconds},ch);
    tree.updateMatrixWorld(true);
    const grip=new THREE.Vector3(-.145,-.58,.018).applyMatrix4(strip.matrixWorld);
    miss=Math.max(miss,grip.distanceTo(hand.position));
  }
}
assert.ok(miss<1e-6,'cloth missed the fingers by '+miss);

console.log('branch walk ok, routes',routes);
