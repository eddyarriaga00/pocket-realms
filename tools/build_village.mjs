// Builds models/village.glb from Quaternius' Medieval Village MegaKit (CC0, quaternius.com): the wall, window, door,
// roof and trim pieces the town's houses are put together from (js/r3d/village.js does the assembling).
//   node tools/build_village.mjs <folder with the kit's glTF/ files> [out.glb]
// Needs, in a scratch folder: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
// Pieces stay in metres, as the kit made them. Normal and roughness maps are dropped (the game is toon-shaded), colour
// maps shrunk for phones, and the roof tiles also come recoloured, so the town is not all one colour.
import { NodeIO, Document } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, meshopt, prune, dedup } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const SRC = process.argv[2], OUT = process.argv[3] || join(dirname(fileURLToPath(import.meta.url)), '../models/village.glb');
if (!SRC) { console.error('usage: node tools/build_village.mjs <kit glTF folder> [out.glb]'); process.exit(1); }
await MeshoptEncoder.ready;

const PIECES = ['Wall_Plaster_Straight', 'Wall_Plaster_Door_Round', 'Wall_Plaster_Window_Wide_Round', 'Wall_Plaster_Window_Thin_Round', 'Wall_Plaster_WoodGrid',
  'Wall_UnevenBrick_Straight', 'Wall_UnevenBrick_Door_Round', 'Wall_UnevenBrick_Window_Wide_Round', 'Wall_UnevenBrick_Window_Thin_Round',
  'Corner_Exterior_Wood', 'Corner_ExteriorWide_Wood', 'Window_Wide_Round1', 'Window_Thin_Round1', 'WindowShutters_Wide_Round_Open', 'WindowShutters_Thin_Round_Open',
  'Door_1_Round', 'DoorFrame_Round_WoodDark', 'Roof_RoundTiles_4x4', 'Roof_RoundTiles_6x4', 'Roof_RoundTiles_6x6', 'Roof_RoundTiles_6x8', 'Roof_Tower_RoundTiles',
  'Roof_Front_Brick4', 'Roof_Front_Brick6', 'Prop_Chimney', 'Prop_Vine1', 'Prop_Vine4', 'Prop_Wagon', 'Prop_WoodenFence_Single', 'Prop_Crate', 'Balcony_Simple_Straight', 'Wall_BottomCover'];
// kit material -> [game name, colour map, size]; the window glass keeps no map (the game lights it at night)
const MATS = {
  MI_Plaster: ['plaster', 'T_Plaster_BaseColor.png', 256], MI_WoodTrim: ['wood', 'T_WoodTrim_BaseColor.png', 512], MI_WoodTrim_Wear: ['wood', 'T_WoodTrim_BaseColor.png', 512],
  MI_RockTrim: ['rock', 'T_RockTrim_BaseColor.png', 512], MI_Brick: ['brick', 'T_Brick_BaseColor.png', 256], MI_UnevenBrick: ['stone', 'T_UnevenBrick_BaseColor.png', 256],
  MI_RoundTiles: ['tiles', 'T_RoundTiles_BaseColor.png', 512], MI_MetalOrnaments: ['metal', 'T_MetalOrnaments_BaseColor.png', 256], MI_RedBrick: ['redbrick', 'T_RedBrick_BaseColor.png', 256],
  MI_Vine: ['vine', 'T_VineLeaf_png.png', 256, true], MI_WindowGlass: ['glass'],
};
// extra roof colours: the clay tiles turned teal and slate blue (hue turns in degrees, saturation, brightness)
const ROOF_TINTS = { tilesTeal: [175, 0.9, 1.0], tilesSlate: [215, 0.55, 0.92], tilesPlum: [300, 0.6, 0.95] };

const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('village'), mats = {};
const img = async (file, size, cut, mod) => { let s = sharp(readFileSync(join(SRC, file))).resize(size, size); if (mod) s = s.modulate({ hue: mod[0], saturation: mod[1], brightness: mod[2] });
  return cut ? s.png({ compressionLevel: 9, palette: true }).toBuffer() : s.removeAlpha().jpeg({ quality: 84, mozjpeg: true }).toBuffer(); };
async function mat(kitName) {
  const m = MATS[kitName]; if (!m) throw new Error('no material ' + kitName); if (mats[m[0]]) return mats[m[0]];
  const mm = doc.createMaterial(m[0]).setDoubleSided(m[0] === 'vine' || m[0] === 'glass');
  if (m[1]) mm.setBaseColorTexture(doc.createTexture(m[0]).setImage(await img(m[1], m[2], m[3])).setMimeType(m[3] ? 'image/png' : 'image/jpeg'));
  if (m[3]) mm.setAlphaMode('MASK').setAlphaCutoff(0.5); if (m[0] === 'glass') mm.setBaseColorFactor([0.6, 0.75, 0.9, 1]);
  return (mats[m[0]] = mm);
}
const acc = (arr, type) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf);
for (const name of PIECES) {
  const src = await new NodeIO().read(join(SRC, name + '.gltf')), mesh = doc.createMesh(name);
  for (const m of src.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const q = doc.createPrimitive().setMaterial(await mat(p.getMaterial().getName()))
      .setAttribute('POSITION', acc(p.getAttribute('POSITION').getArray().slice(), 'VEC3')).setAttribute('NORMAL', acc(p.getAttribute('NORMAL').getArray().slice(), 'VEC3'))
      .setIndices(acc(Uint32Array.from(p.getIndices().getArray()), 'SCALAR'));
    const uv = p.getAttribute('TEXCOORD_0'); if (uv) q.setAttribute('TEXCOORD_0', acc(uv.getArray().slice(), 'VEC2'));
    mesh.addPrimitive(q);
  }
  scene.addChild(doc.createNode(name).setMesh(mesh));
}
// the recoloured roofs ride along as materials no piece uses yet; the game swaps them onto a roof
for (const [k, mod] of Object.entries(ROOF_TINTS)) { const t = doc.createTexture(k).setImage(await img('T_RoundTiles_BaseColor.png', 512, false, mod)).setMimeType('image/jpeg');
  const mm = doc.createMaterial(k).setBaseColorTexture(t); scene.addChild(doc.createNode('swatch_' + k).setMesh(doc.createMesh('swatch_' + k).addPrimitive(doc.createPrimitive().setMaterial(mm)
    .setAttribute('POSITION', acc(new Float32Array([0, 0, 0, 0.001, 0, 0, 0, 0.001, 0]), 'VEC3')).setAttribute('TEXCOORD_0', acc(new Float32Array(6), 'VEC2')).setIndices(acc(new Uint32Array([0, 1, 2]), 'SCALAR'))))); }
await doc.transform(dedup(), prune(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(OUT, doc);
let tris = 0; for (const m of doc.getRoot().listMeshes()) { let t = 0; for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3; tris += t; console.log(m.getName().padEnd(36), t); }
console.log('total tris', tris, '->', OUT);
