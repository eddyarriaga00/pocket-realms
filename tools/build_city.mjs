// Builds models/city.glb from Kenney's City Kits (Commercial, Suburban, Industrial, Roads) and Car Kit (CC0, kenney.nl;
// mirrored on opengameart.org): the downtown's buildings, houses, street furniture and cars.
//   node tools/build_city.mjs <folder holding the unzipped kenney_* folders> [out.glb]
// Needs, in a scratch folder: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
// Every model is baked into one mesh (wheels and doors are child nodes in the kit) in the kit's own units, using its kit's
// palette texture (each kit colours everything from one small colour map). Node names are "<kit>/<model>".
import { NodeIO, Document } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization, KHRTextureTransform } from '@gltf-transform/extensions';
import { quantize, meshopt, prune, dedup } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { mat3, mat4, vec3 } from 'gl-matrix';

const SRC = process.argv[2], OUT = process.argv[3] || join(dirname(fileURLToPath(import.meta.url)), '../models/city.glb');
if (!SRC) { console.error('usage: node tools/build_city.mjs <folder with kenney_* kits> [out.glb]'); process.exit(1); }
await MeshoptEncoder.ready;
const kitDir = k => { const d = readdirSync(SRC).find(n => n.startsWith('kenney_' + k + '_')); return join(SRC, d, 'Models', 'GLB format'); };
const PICK = {
  'city-kit-commercial': ['building-a', 'building-b', 'building-c', 'building-d', 'building-e', 'building-f', 'building-g', 'building-h', 'building-i', 'building-j', 'building-k', 'building-l', 'building-m', 'building-n',
    'building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c', 'building-skyscraper-d', 'building-skyscraper-e', 'detail-awning-wide', 'detail-parasol-a', 'detail-parasol-b'],
  'city-kit-suburban': ['building-type-a', 'building-type-b', 'building-type-c', 'building-type-d', 'building-type-e', 'building-type-f', 'building-type-g', 'building-type-h', 'building-type-k', 'building-type-m', 'building-type-o', 'building-type-q', 'fence-low', 'planter', 'tree-large', 'tree-small'],
  'city-kit-industrial': ['building-a', 'building-c', 'building-g', 'water-tower', 'shipping-container-a', 'shipping-container-b', 'detail-tank'],
  'city-kit-roads': ['light-square', 'light-square-double', 'light-curved', 'traffic-light', 'construction-cone', 'construction-barrier', 'dumpster', 'road-sign-stop', 'sign-highway', 'bridge-pillar'],
  'car-kit': ['sedan', 'sedan-sports', 'suv', 'suv-luxury', 'van', 'truck', 'police', 'ambulance', 'delivery', 'hatchback-sports', 'taxi', 'race', 'firetruck', 'garbage-truck', 'box', 'cone'],
};
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization, KHRTextureTransform]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('city'), acc = (arr, type) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf);
// no yellow anywhere (the taxi, a luxury SUV, awnings): those colours turn teal, the same lightness
async function noYellow(file) {
  const { data, info } = await sharp(readFileSync(file)).removeAlpha().resize(128, 128, { kernel: 'nearest' }).toColourspace('srgb').raw({ depth: 'uchar' }).toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += info.channels) { const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.2 || mx < 0.3) continue;
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; if (h < 36 || h > 72) continue;
    const L = r * 0.3 + g * 0.59 + b * 0.11, k = L / 0.62; data[i] = Math.min(255, 0.25 * k * 255); data[i + 1] = Math.min(255, 0.78 * k * 255); data[i + 2] = Math.min(255, 0.74 * k * 255); }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } }).png({ compressionLevel: 9 }).toBuffer();
}
let total = 0;
for (const [kit, names] of Object.entries(PICK)) {
  const dir = kitDir(kit), tex = doc.createTexture(kit).setMimeType('image/png').setImage(await noYellow(join(dir, 'Textures', 'colormap.png')));
  const mat = doc.createMaterial(kit).setBaseColorTexture(tex);
  for (const name of names) {
    const src = await io.read(join(dir, name + '.glb')), P = [], Nn = [], U = [], I = [];
    const walk = (node, parent) => { const m = mat4.multiply(mat4.create(), parent, node.getMatrix()), nm = mat3.normalFromMat4(mat3.create(), m);
      const mesh = node.getMesh(); if (mesh) for (const p of mesh.listPrimitives()) {
        const pos = p.getAttribute('POSITION'), nor = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0'), base = P.length / 3, v = [0, 0, 0], e = [0, 0, 0];
        for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); vec3.transformMat4(v, v, m); P.push(v[0], v[1], v[2]);
          nor.getElement(i, e); const n = vec3.normalize([0, 0, 0], vec3.transformMat3([0, 0, 0], e, nm)); Nn.push(n[0], n[1], n[2]);
          if (uv) { uv.getElement(i, e); U.push(e[0], e[1]); } else U.push(0, 0); }
        const idx = p.getIndices(); if (idx) for (let i = 0; i < idx.getCount(); i++) I.push(base + idx.getScalar(i)); else for (let i = 0; i < pos.getCount(); i++) I.push(base + i);
        if (mat4.determinant(m) < 0) for (let i = I.length - (idx ? idx.getCount() : pos.getCount()); i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } }
      for (const c of node.listChildren()) walk(c, m); };
    for (const n of src.getRoot().listScenes()[0].listChildren()) walk(n, mat4.create());
    const prim = doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc(new Float32Array(P), 'VEC3')).setAttribute('NORMAL', acc(new Float32Array(Nn), 'VEC3'))
      .setAttribute('TEXCOORD_0', acc(new Float32Array(U), 'VEC2')).setIndices(acc(Uint32Array.from(I), 'SCALAR'));
    const key = kit.replace('city-kit-', '').replace('-kit', '') + '/' + name; total += I.length / 3;
    scene.addChild(doc.createNode(key).setMesh(doc.createMesh(key).addPrimitive(prim)));
  }
}
await doc.transform(dedup(), prune(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(OUT, doc);
console.log('wrote', OUT, 'models', Object.values(PICK).flat().length, 'tris', total);
