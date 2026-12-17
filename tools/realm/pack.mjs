// Lossless geometry compression. Validate with the exact runtime decoder.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import assert from 'node:assert/strict';
import {MeshoptEncoder} from 'meshoptimizer';
import {MeshoptDecoder} from '../../js/vendor/addons/libs/meshopt_decoder.module.js';
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready]);
const path=process.argv[2],source=readFileSync(path);
const end=20+source.readUInt32LE(12);
const doc=JSON.parse(source.toString('utf8',20,end));
const ext='EXT_meshopt_compression';
assert.equal(doc.buffers.length,1);
const parts=[];
let offset=0;
for(const [i,view] of doc.bufferViews.entries()){
  const accessors=doc.accessors.filter(a=>a.bufferView===i);
  assert.equal(accessors.length,1);
  const {count}=accessors[0],byteStride=view.byteLength/count;
  const start=end+8+(view.byteOffset||0);
  const bytes=source.subarray(start,start+view.byteLength);
  // A triangle stream can reuse neighboring edges. Only use it for
  // indexed triangle lists, never strips, lines or other index sequences.
  const primitive=doc.meshes.flatMap(mesh=>mesh.primitives).find(p=>doc.accessors[p.indices]===accessors[0]);
  const triangles=primitive&&(primitive.mode??4)===4&&view.target===34963;
  const mode=triangles?'TRIANGLES':view.target===34963?'INDICES':'ATTRIBUTES';
  const data=MeshoptEncoder.encodeGltfBuffer(bytes,count,byteStride,mode);
  const restored=new Uint8Array(bytes.length);
  MeshoptDecoder.decodeGltfBuffer(restored,count,byteStride,data,mode);
  if(triangles){
    // The codec may rotate a face's starting vertex. Require identical
    // vertex indices, winding and draw order for every decoded triangle.
    const ArrayType=byteStride===4?Uint32Array:Uint16Array;
    const input=new ArrayType(bytes.buffer,bytes.byteOffset,count);
    const output=new ArrayType(restored.buffer,restored.byteOffset,count);
    for(let k=0;k<count;k+=3){
      const a=input[k],b=input[k+1],c=input[k+2];
      const x=output[k],y=output[k+1],z=output[k+2];
      if(!(a===x&&b===y&&c===z||a===y&&b===z&&c===x||a===z&&b===x&&c===y))
        throw Error('Changed triangle at '+k/3);
    }
  }else assert.ok(bytes.equals(restored),'Decoded bytes differ in view '+i);
  view.buffer=1;
  view.extensions={[ext]:{buffer:0,byteOffset:offset,byteLength:data.length,byteStride,count,mode}};
  const padding=(-data.length)&3;
  parts.push(data,Buffer.alloc(padding));
  offset+=data.length+padding;
}
doc.extensionsUsed=[ext];
doc.extensionsRequired=[ext];
doc.buffers=[{byteLength:offset},{...doc.buffers[0],extensions:{[ext]:{fallback:true}}}];
const json=Buffer.from(JSON.stringify(doc));
const header=Buffer.alloc(20+json.length+((-json.length)&3)+8,32);
source.copy(header,0,0,20);
header.writeUInt32LE(header.length+offset,8);
header.writeUInt32LE(header.length-28,12);
json.copy(header,20);
header.writeUInt32LE(offset,header.length-8);
header.writeUInt32LE(0x004e4942,header.length-4);
writeFileSync(path+'.tmp',Buffer.concat([header,...parts]));
renameSync(path+'.tmp',path);
