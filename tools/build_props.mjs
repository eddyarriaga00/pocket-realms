// Builds models/townprops.glb from Quaternius' Fantasy Props MegaKit (CC0, quaternius.com): market stalls, barrels,
// crates, an anvil and the like that dress the town (js/r3d/village.js places them).
//   node tools/build_props.mjs <folder with the kit's glTF/ files> [out.glb]
// Needs, in a scratch folder: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
// Pieces stay in metres; node transforms are baked in, colour maps shrunk, vertex colours kept (the kit tints with them).
import { NodeIO, Document } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, meshopt, prune, dedup } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const SRC = process.argv[2], OUT = process.argv[3] || join(dirname(fileURLToPath(import.meta.url)), '../models/townprops.glb');
if (!SRC) { console.error('usage: node tools/build_props.mjs <kit glTF folder> [out.glb]'); process.exit(1); }
await MeshoptEncoder.ready;
const PIECES = ['Anvil', 'Barrel', 'Barrel_Apples', 'Crate_Wooden', 'FarmCrate_Apple', 'FarmCrate_Carrot', 'Stall_Empty', 'Stall_Cart_Empty', 'Bench', 'WeaponStand',
  'Workbench', 'Cauldron', 'Bucket_Wooden_1', 'Dummy', 'Banner_1', 'Table_Large', 'Shield_Wooden', 'Pot_1'];
const MATS = { MI_Trim_Furniture: ['furniture', 'T_Trim_Furniture_BaseColor.png', 512], MI_Trim_Metal: ['metal', 'T_Trim_Metal_BaseColor.png', 256], MI_Trim_Metal_Vertex: ['metal', 'T_Trim_Metal_BaseColor.png', 256],
  MI_Trim_Props: ['trim', 'T_Trim_Props_BaseColor.png', 512], MI_Trim_Props_Vertex: ['trim', 'T_Trim_Props_BaseColor.png', 512], MI_Trim_Cloth: ['cloth', 'T_Trim_Cloth_BaseColor.png', 512], MI_Banner: ['cloth', 'T_Trim_Cloth_BaseColor.png', 512] };

const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('props'), mats = {};
async function mat(kitName) { const m = MATS[kitName]; if (!m) throw new Error('no material ' + kitName); if (mats[m[0]]) return mats[m[0]];
  const t = doc.createTexture(m[0]).setImage(await sharp(readFileSync(join(SRC, m[1]))).resize(m[2], m[2]).removeAlpha().jpeg({ quality: 84, mozjpeg: true }).toBuffer()).setMimeType('image/jpeg');
  return (mats[m[0]] = doc.createMaterial(m[0]).setBaseColorTexture(t)); }
const acc = (arr, type) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf);
const mulP = (M, x, y, z) => [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]];
for (const name of PIECES) {
  const src = await new NodeIO().read(join(SRC, name + '.gltf')), mesh = doc.createMesh(name);
  for (const node of src.getRoot().listNodes()) { const sm = node.getMesh(); if (!sm) continue; const W = node.getWorldMatrix();
    for (const p of sm.listPrimitives()) {
      const a = p.getAttribute('POSITION'), nA = p.getAttribute('NORMAL'), n = a.getCount(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), e = [];
      for (let i = 0; i < n; i++) { a.getElement(i, e); P.set(mulP(W, e[0], e[1], e[2]), i * 3); nA.getElement(i, e); const v = mulP([...W.slice(0, 12), 0, 0, 0, 1], e[0], e[1], e[2]), l = Math.hypot(...v) || 1; N.set(v.map(c => c / l), i * 3); }
      const q = doc.createPrimitive().setMaterial(await mat(p.getMaterial().getName())).setAttribute('POSITION', acc(P, 'VEC3')).setAttribute('NORMAL', acc(N, 'VEC3')).setIndices(acc(Uint32Array.from(p.getIndices().getArray()), 'SCALAR'));
      const uv = p.getAttribute('TEXCOORD_0'); if (uv) q.setAttribute('TEXCOORD_0', acc(uv.getArray().slice(), 'VEC2'));
      const c = p.getAttribute('COLOR_0'); if (c) { const C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c.getElement(i, e); C[i * 3] = e[0]; C[i * 3 + 1] = e[1]; C[i * 3 + 2] = e[2]; } q.setAttribute('COLOR_0', acc(C, 'VEC3')); }
      mesh.addPrimitive(q); } }
  scene.addChild(doc.createNode(name).setMesh(mesh));
}
await doc.transform(dedup(), prune(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(OUT, doc);
let tris = 0; for (const m of doc.getRoot().listMeshes()) { let t = 0; for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3; tris += t; console.log(m.getName().padEnd(20), t); }
console.log('total tris', tris, '->', OUT);
