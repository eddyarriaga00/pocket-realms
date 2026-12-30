// Local shape checks complement the real formation/thaw walk in forest-surface.cjs.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve:(id,ctx,next)=>id==='three'
  ?{url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true}
  :next(id,ctx)});
const {icePlate}=await import('../js/r3d/floe.js');
const mesh=icePlate(),{position:p,normal:n,uv}=mesh.attributes;
assert.ok(mesh.index.count/3<=72);
for(const attribute of Object.values(mesh.attributes)){
  assert.equal(attribute.count,p.count);
  assert.ok(attribute.array.every(Number.isFinite));
}
assert(uv.array.every(v=>v>=0&&v<=1));
const heights=new Set();
for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  assert(Math.max(Math.abs(x),Math.abs(z))*1.1<.62,'rim stays close to walkable cell');
  assert(y<=.05001&&y>-.07);
  heights.add(y);
}
assert(heights.size>=4,'broken bevel');
let top=0;
for(let i=0;i<mesh.index.count;i+=3){
  const a=mesh.index.getX(i),b=mesh.index.getX(i+1),c=mesh.index.getX(i+2);
  const area=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));
  if(a===0){
    assert(area>0,'front face is visible from above');
    for(const j of [a,b,c])assert(n.getY(j)>.999,'flat walking surface');
    top+=area*.5;
  }else{
    // On the sloped sides the normals must face outwards.
    for(const j of [a,b,c])assert(n.getX(j)*p.getX(j)+n.getZ(j)*p.getZ(j)>0);
  }
}
assert(top*1.1**2>1,'broad support over the same walkable tile');
console.log('Cryo sheet clearance, cap, chipped rim and winding passed');
