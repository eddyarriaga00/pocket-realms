// The rebuilt pines must stay inside the batches they replace: two parts per tree,
// fewer triangles and a bounded amount of needle card compared with the packed kit.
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
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
const {pineShape,bankRange,firStand}=await import('../js/r3d/pines.js');

function faces(g){
  const p=g.attributes.position,n=g.attributes.normal,v=[0,1,2].map(()=>new T.Vector3()),
    face=new T.Vector3(),mean=new T.Vector3(),one=new T.Vector3();
  for(let i=0;i<g.index.count;i+=3){
    mean.set(0,0,0);
    for(let k=0;k<3;k++){
      v[k].fromBufferAttribute(p,g.index.getX(i+k));
      mean.add(one.fromBufferAttribute(n,g.index.getX(i+k)));
    }
    face.subVectors(v[1],v[0]).cross(one.subVectors(v[2],v[0]));
    assert(face.dot(mean)>0,'face '+i/3+' is wound against its normals');
  }
}

// Read only the geometry: Node has no image decoder for the textures.
const file=fs.readFileSync(new URL('../models/nature.glb',import.meta.url));
const jsonEnd=20+file.readUInt32LE(12), json=JSON.parse(file.subarray(20,jsonEnd));
delete json.images; delete json.textures; delete json.samplers;
for(const m of json.materials)delete m.pbrMetallicRoughness?.baseColorTexture;
const text=Buffer.from(JSON.stringify(json).padEnd(Math.ceil(JSON.stringify(json).length/4)*4));
const bin=file.subarray(jsonEnd), head=Buffer.alloc(20);
file.copy(head,0,0,20);
head.writeUInt32LE(20+text.length+bin.length,8); head.writeUInt32LE(text.length,12);
const glb=Buffer.concat([head,text,bin]);
const kit=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.length),'');
kit.scene.updateMatrixWorld(true);

const triangles=g=>g.index.count/3;
function area(g){
  const p=g.attributes.position,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),tri=new T.Triangle(a,b,c);
  let sum=0;
  for(let i=0;i<g.index.count;i+=3){
    [a,b,c].forEach((v,k)=>v.fromBufferAttribute(p,g.index.getX(i+k)));
    sum+=tri.getArea();
  }
  return sum;
}
function original(name){
  const node=kit.scene.children.find(n=>n.name===name), out={triangles:0,area:0};
  for(const m of node.isMesh?[node]:node.children){
    const g=new T.BufferGeometry(), src=m.geometry.attributes.position;
    const flat=new Float32Array(src.count*3);
    for(let i=0;i<src.count;i++)flat.set([src.getX(i),src.getY(i),src.getZ(i)],i*3);
    g.setAttribute('position',new T.BufferAttribute(flat,3)); g.setIndex(m.geometry.index);
    g.applyMatrix4(m.matrixWorld);
    out.triangles+=triangles(g);
    if(m.material.name==='leafP')out.area+=area(g);
  }
  return out;
}

const report=[], total={near:[0,0],far:[0,0]};
for(let seed=1;seed<=4;seed++){
  const bank=pineShape(seed,true,true);
  assert.ok(triangles(bank.leaf)+triangles(bank.bark)<=224,'fixed valley stand budget');
  const outline=[];
  for(const far of [false,true]){
    const name='Pine_'+seed+(far?'_far':''), was=original(name), shape=pineShape(seed,far);
    assert.deepEqual(Object.keys(shape),['bark','leaf'],'one draw each for bark and needles');
    for(const g of Object.values(shape)){
      const {position,normal,uv,color}=g.attributes;
      assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));
      assert(uv.count===position.count&&color.count===position.count&&color.normalized);
      assert(g.index.array.every(i=>i<position.count));
      faces(g);
    }
    assert.deepEqual(pineShape(seed,far).leaf.attributes.position.array,shape.leaf.attributes.position.array,'stable');
    const now={triangles:triangles(shape.bark)+triangles(shape.leaf),area:area(shape.leaf)};
    shape.leaf.computeBoundingBox(); shape.bark.computeBoundingBox();
    const box=shape.leaf.boundingBox;
    assert(now.triangles<was.triangles*(far?.65:.75),name+' triangles '+now.triangles+' / '+was.triangles);
    assert(box.min.y>.95&&box.min.y<2.6,name+' low boughs in lamp view, clear of the roots: '+box.min.y);
    assert(box.max.y>8&&box.max.y<10,name+' height '+box.max.y);
    assert(Math.max(-box.min.x,box.max.x,-box.min.z,box.max.z)<4,name+' width');
    assert(shape.bark.boundingBox.min.y<0,'rooted');
    outline.push(box);
    const sum=total[far?'far':'near']; sum[0]+=now.area; sum[1]+=was.area;
    report.push({name,triangles:now.triangles,was:was.triangles,area:+now.area.toFixed(1),wasArea:+was.area.toFixed(1)});
  }
  const [near,far]=outline;
  for(const k of ['x','y','z'])for(const end of ['min','max'])
    assert(Math.abs(near[end][k]-far[end][k])<.65,'level of detail keeps the outline '+seed+' '+end+k);
}
// The leader is the last 18 needle vertices. It must not move when the level of detail swaps.
for(let seed=1;seed<=4;seed++){
  const [near,far]=[false,true].map(f=>pineShape(seed,f).leaf.attributes.position.array.slice(-54));
  assert.deepEqual(near,far,'crown holds across levels of detail '+seed);
}

// Valley banks: canvases are stubbed, only the baked geometry is read.
const brush=new Proxy({},{get:()=>()=>{},set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>brush})};
const stand=firStand();
for(let i=0;i<38;i++)stand.add(i,0,0,3.6+i%8,i*.37);
const bank=stand.bake('bank'),g=bank.geometry,uv=g.attributes.uv;
faces(g);
assert(triangles(g)/38<224,'valley fir triangles '+triangles(g)/38);
for(let i=0;i<uv.count;i++){
  const u=uv.getX(i)*512;
  assert(u<=224.01||u>=287.99&&u<=480.01,'atlas gutter '+u);
}

console.table(report);
// Needle cards are the overdraw cost. Bound their total at each detail level.
for(const [level,[now,was]] of Object.entries(total))assert(now<=was*1.05,level+' needle area '+now+' / '+was);
const geometry=new T.BufferGeometry();
const select=bankRange(geometry,[3,9,18,30].map((end,bounds)=>({end,bounds})));
for(let mask=0;mask<16;mask++){
  const visible=i=>!!(mask&(1<<i));
  assert.equal(select({intersectsBox:visible}),mask!==0);
  if(!mask)continue;
  const {start,count}=geometry.drawRange;
  const bounds=[0,3,9,18,30];
  const hits=[0,1,2,3].filter(visible);
  assert.equal(start,bounds[hits[0]]);
  assert.equal(start+count,bounds[hits.at(-1)+1]);
}
const {tideGate}=await import('../js/r3d/tide-gate.js');
const arch=tideGate(480);
arch.geometry.computeBoundingBox();
const {min,max}=arch.geometry.boundingBox;
assert.ok(min.x*arch.scale.x+arch.position.x>480,'offshore');
assert.ok(min.y<-.3 && max.y>8,'waterline to crest');
assert.ok(arch.geometry.attributes.position.count/3<1800,'scenic arch budget');
console.log('pine boughs and tide gate ok');
