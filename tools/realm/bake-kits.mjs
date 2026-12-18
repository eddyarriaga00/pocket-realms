// node tools/realm/bake-kits.mjs /path/to/fresh/kit/glbs
// Run on the four original meshopt kits. Preserve their geometry, transforms,
// textures and indices verbatim. Append a compressed occlusion channel only.
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const dir=mkdtempSync(join(tmpdir(),'realm-bake-'));
function pad(b,fill=0){return Buffer.concat([b,Buffer.alloc((-b.length)&3,fill)])}
function u32(n){const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
try{
for(const name of ['nature','village','townprops','city']){
  const filename=name+'.glb',src=readFileSync(join(process.argv[2],filename));
  const end=20+src.readUInt32LE(12),doc=JSON.parse(src.subarray(20,end)),bin=src.subarray(end+8);
  assert(!doc.asset.extras?.keeperBake,'Start from a fresh kit to avoid double shading');
  const decoded=new Map();
  function values(id,components){
    const a=doc.accessors[id],b=doc.bufferViews[a.bufferView],e=b.extensions.EXT_meshopt_compression;
    if(!decoded.has(b)){
      const bytes=Buffer.alloc(b.byteLength);
      MeshoptDecoder.decodeGltfBuffer(bytes,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);
      decoded.set(b,bytes);
    }
    const bytes=decoded.get(b),size=a.componentType===5122||a.componentType===5123?2:1;
    function read(k){
      switch(a.componentType){
        case 5120:return bytes.readInt8(k)/127;
        case 5121:return bytes[k];
        case 5122:return bytes.readInt16LE(k)/32767;
        case 5123:return bytes.readUInt16LE(k);
        default:throw Error('Unexpected format');
      }
    }
    return Array.from({length:a.count},(_,i)=>{
      const start=(a.byteOffset||0)+i*e.byteStride;
      return components?Array.from({length:components},(_,k)=>read(start+k*size)):read(start);
    });
  }
  const primitives=[];
  const meshes=doc.meshes.filter(m=>!m.name.startsWith('swatch_')).map(m=>m.primitives.map(p=>{
    const a=p.attributes;
    primitives.push(p);
    return {points:values(a.POSITION,3),normals:values(a.NORMAL,3),indices:values(p.indices),
      cut:/^(leaf|flowers|plants|vine|cherry)/.test(doc.materials[p.material].name)};
  }));
  writeFileSync(join(dir,'points.json'),JSON.stringify(meshes));
  execFileSync('blender',['-b','--factory-startup','-t','4','--python-exit-code','1','-P','tools/realm/cavity.py','--',join(dir,'points.json')],{stdio:'inherit'});
  const ao=readFileSync(join(dir,'points.bin')),colors=Buffer.alloc(ao.length*4);
  let cursor=0,shaded=0;
  const view=doc.bufferViews.length;
  for(const p of primitives){
    const a=p.attributes,count=doc.accessors[a.POSITION].count;

    a._CAVITY=doc.accessors.push({bufferView:view,byteOffset:cursor*4,type:'SCALAR',componentType:5121,count,normalized:true})-1;
    for(let i=0;i<count;i++,cursor++){
      const f=ao[cursor]/255;
      if(f<.995)shaded++;
      colors[cursor*4]=ao[cursor];
    }
  }
  assert.equal(cursor,ao.length);
  const data=MeshoptEncoder.encodeGltfBuffer(colors,cursor,4,'ATTRIBUTES',0);
  const proof=Buffer.alloc(colors.length);
  MeshoptDecoder.decodeGltfBuffer(proof,cursor,4,data,'ATTRIBUTES');
  assert(colors.equals(proof));
  const body=Buffer.concat([pad(bin),pad(data)]);
  const fallback=doc.buffers[1];
  doc.bufferViews.push({buffer:1,byteOffset:fallback.byteLength,byteLength:colors.length,byteStride:4,target:34962,
    extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:pad(bin).length,byteLength:data.length,byteStride:4,count:cursor,mode:'ATTRIBUTES'}}});
  fallback.byteLength+=colors.length;
  doc.buffers[0].byteLength=body.length;
  doc.asset.extras={...doc.asset.extras,keeperBake:1};
  const header=pad(Buffer.from(JSON.stringify(doc)),32);
  const out=Buffer.concat([src.subarray(0,8),u32(28+header.length+body.length),u32(header.length),Buffer.from('JSON'),header,u32(body.length),Buffer.from('BIN\0'),body]);
  console.log(name,meshes.length,cursor,shaded,out.length-src.length);
  writeFileSync(join('models',filename),out);
}
}finally{rmSync(dir,{recursive:true,force:true})}
