// Builds models/nature.glb from Quaternius' Stylized Nature MegaKit (CC0, quaternius.com).
//   node tools/build_nature.mjs <folder with the kit's glTF/ files> [out.glb]
// Needs, in a scratch folder: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
// Each model is scaled to the game's size (1 unit = 1 tile), its bark simplified, and given a "_far" copy:
// barer bark and half its leaf cards, each card grown to keep the crown full. Textures are shrunk for phones.
import { NodeIO, Document } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, meshopt, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const SRC = process.argv[2], OUT = process.argv[3] || join(dirname(fileURLToPath(import.meta.url)), '../models/nature.glb');
if (!SRC) { console.error('usage: node tools/build_nature.mjs <kit glTF folder>'); process.exit(1); }
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

// what goes in: source file, name in the game, the size to fit (h: height, w: width), and how far to thin it out
const MODELS = [
  ...[1, 2, 3, 4, 5].map(i => ({ src: 'CommonTree_' + i, h: 5.0, bark: [0.35, 0.12], leaf: 0.45 })),
  ...[1, 2, 3, 4, 5].map(i => ({ src: 'Pine_' + i, h: 5.2, bark: [0.35, 0.12], leaf: 0.6 })),
  { src: 'TwistedTree_1', h: 5.4, bark: [0.2, 0.06], leaf: 0.45 },
  ...[1, 2].map(i => ({ src: 'DeadTree_' + i, h: 4.4, bark: [0.22, 0.08] })),
  { src: 'Bush_Common', w: 1.5, leaf: 0.6 }, { src: 'Bush_Common_Flowers', w: 1.5, leaf: 0.6 },
  ...[1, 2, 3].map(i => ({ src: 'Rock_Medium_' + i, w: 1.5, bark: [1, 0.5] })),
  { src: 'Fern_1', w: 1.6 }, { src: 'Plant_1_Big', h: 1.2 }, { src: 'Plant_7', h: 0.9 }, { src: 'Clover_1', h: 0.5 },
  { src: 'Mushroom_Common', h: 0.42, bark: [0.4] },
  { src: 'Flower_3_Group', h: 0.75 }, { src: 'Flower_4_Group', h: 0.75 },
  ...[1, 2, 3].map(i => ({ src: 'Pebble_Round_' + i, w: 1, bark: [0.5] })),
];
// the kit's materials, renamed by what they are to the game; leaves are white masks the game tints per tree
const MATS = {
  Bark_NormalTree: { as: 'bark', tex: 'Bark_NormalTree.png', size: 256, fmt: 'jpeg' },
  Bark_TwistedTree: { as: 'barkT', tex: 'Bark_TwistedTree.png', size: 256, fmt: 'jpeg' },
  Bark_DeadTree: { as: 'barkD', tex: 'Bark_DeadTree.png', size: 256, fmt: 'jpeg' },
  Leaves_NormalTree: { as: 'leafN', tex: 'Leaves_NormalTree.png', size: 256, fmt: 'png', mask: true },
  Leaves_TwistedTree: { as: 'leafT', tex: 'Leaves_TwistedTree.png', size: 256, fmt: 'png', mask: true },
  Leaves_Pine: { as: 'leafP', tex: 'Leaf_Pine.png', size: 256, fmt: 'png', mask: true },
  Leaves: { as: 'plants', tex: 'Leaves.png', size: 512, fmt: 'png', mask: true },
  Flowers: { as: 'flowers', tex: 'Flowers.png', size: 256, fmt: 'png', mask: true },
  Rocks: { as: 'rocks', tex: 'Rocks_Diffuse.png', size: 512, fmt: 'jpeg' },
  PathRocks: { as: 'pebbles', tex: 'PathRocks_Diffuse.png', size: 256, fmt: 'jpeg' },
  Mushrooms: { as: 'mush', tex: 'Mushrooms.png', size: 256, fmt: 'jpeg' },
};
const LEAFY = new Set(['leafN', 'leafT', 'leafP']);

const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('nature'), mats = {};
async function mat(name) {
  const m = MATS[name]; if (!m) throw new Error('no material ' + name); if (mats[m.as]) return mats[m.as];
  let img = sharp(readFileSync(join(SRC, m.tex))).resize(m.size, m.size, { fit: 'fill' });
  img = m.fmt === 'jpeg' ? img.removeAlpha().jpeg({ quality: 82, mozjpeg: true }) : img.png({ compressionLevel: 9, palette: !m.mask || m.as === 'flowers' || m.as === 'plants' ? true : false });
  const t = doc.createTexture(m.as).setImage(await img.toBuffer()).setMimeType('image/' + m.fmt);
  const mm = doc.createMaterial(m.as).setBaseColorTexture(t).setDoubleSided(true).setAlphaMode(m.mask ? 'MASK' : 'OPAQUE').setAlphaCutoff(0.5);
  return (mats[m.as] = mm);
}
const acc = (arr, type) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf);
function prim(material, P, Nn, U, Cc, I) {
  const p = doc.createPrimitive().setMaterial(material).setAttribute('POSITION', acc(P, 'VEC3')).setAttribute('NORMAL', acc(Nn, 'VEC3')).setAttribute('TEXCOORD_0', acc(U, 'VEC2')).setIndices(acc(I, 'SCALAR'));
  if (Cc) p.setAttribute('COLOR_0', acc(Cc, 'VEC3')); return p;
}
// keep a share of the two-triangle leaf cards, each grown about its middle so the crown stays as full
function thin(P, Nn, U, Cc, I, keep) {
  const nq = I.length / 6, out = { P: [], N: [], U: [], C: [], I: [] }; let s = 77;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, grow = 1 / Math.sqrt(keep) * 0.92;
  for (let q = 0; q < nq; q++) { if (rand() > keep) continue; const ids = [...new Set(Array.from(I.subarray(q * 6, q * 6 + 6)))], mid = [0, 0, 0];
    for (const v of ids) for (let k = 0; k < 3; k++) mid[k] += P[v * 3 + k] / ids.length;
    const map = new Map(); for (const v of ids) { map.set(v, out.P.length / 3); for (let k = 0; k < 3; k++) { out.P.push(mid[k] + (P[v * 3 + k] - mid[k]) * grow); out.N.push(Nn[v * 3 + k]); if (Cc) out.C.push(Cc[v * 3 + k]); } out.U.push(U[v * 2], U[v * 2 + 1]); }
    for (let k = 0; k < 6; k++) out.I.push(map.get(I[q * 6 + k])); }
  return [new Float32Array(out.P), new Float32Array(out.N), new Float32Array(out.U), Cc ? new Float32Array(out.C) : null, new Uint32Array(out.I)];
}
// fewer triangles, letting the simplifier collapse across texture seams (bark is busy enough to hide it), then drop unused vertices
function simp(q, ratio, error) {
  const [I] = MeshoptSimplifier.simplify(q.I, q.P, 3, Math.floor(q.I.length * ratio / 3) * 3, error, ['Permissive']);
  const map = new Map(), P = [], N = [], U = [], C = [], O = new Uint32Array(I.length);
  for (let i = 0; i < I.length; i++) { const v = I[i]; if (!map.has(v)) { map.set(v, P.length / 3); for (let k = 0; k < 3; k++) { P.push(q.P[v * 3 + k]); N.push(q.N[v * 3 + k]); if (q.C) C.push(q.C[v * 3 + k]); } U.push(q.U[v * 2], q.U[v * 2 + 1]); } O[i] = map.get(v); }
  return [new Float32Array(P), new Float32Array(N), new Float32Array(U), q.C ? new Float32Array(C) : null, O];
}
for (const M of MODELS) {
  const src = await new NodeIO().read(join(SRC, M.src + '.gltf'));
  const parts = []; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const m of src.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const P = p.getAttribute('POSITION').getArray().slice(), c = p.getAttribute('COLOR_0');
    for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); }
    let Cc = null; if (c) { const n = c.getCount(), e = []; Cc = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c.getElement(i, e); Cc[i * 3] = e[0]; Cc[i * 3 + 1] = e[1]; Cc[i * 3 + 2] = e[2]; } } // read through getElement: some store colour as normalized integers
    parts.push({ mat: p.getMaterial().getName(), P, N: p.getAttribute('NORMAL').getArray().slice(), U: p.getAttribute('TEXCOORD_0').getArray().slice(), C: Cc, I: Uint32Array.from(p.getIndices().getArray()) });
  }
  const k = M.h ? M.h / (hi[1] - Math.min(0, lo[1])) : M.w / Math.max(hi[0] - lo[0], hi[2] - lo[2]), cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2, tree = !!M.h && M.h > 3;
  for (const q of parts) for (let i = 0; i < q.P.length; i += 3) { q.P[i] = (q.P[i] - (tree ? 0 : cx)) * k; q.P[i + 1] *= k; q.P[i + 2] = (q.P[i + 2] - (tree ? 0 : cz)) * k; }
  for (const far of [false, true]) {
    if (far && !(M.bark && M.bark.length > 1) && !M.leaf) continue;
    const mesh = doc.createMesh(M.src + (far ? '_far' : ''));
    for (const q of parts) {
      const material = await mat(q.mat), role = MATS[q.mat].as; let p;
      const ratio = M.bark && !LEAFY.has(role) && role !== 'flowers' && role !== 'plants' ? M.bark[far ? 1 : 0] ?? 1 : 1;
      if (LEAFY.has(role) && far && M.leaf) p = prim(material, ...thin(q.P, q.N, q.U, q.C, q.I, M.leaf));
      else if (ratio < 1) p = prim(material, ...simp(q, ratio, far ? 0.03 : 0.01));
      else p = prim(material, q.P, q.N, q.U, q.C, q.I);
      mesh.addPrimitive(p);
    }
    scene.addChild(doc.createNode(mesh.getName()).setMesh(mesh));
  }
}
await doc.transform(prune(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(OUT, doc);
let tris = 0; for (const m of doc.getRoot().listMeshes()) { let t = 0; for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3; tris += t; console.log(m.getName().padEnd(26), t); }
console.log('total tris', tris, '->', OUT);
