// The town's houses, put together from Quaternius' Medieval Village MegaKit (CC0, quaternius.com): plaster and stone
// walls in 2 m bays, round-topped windows with shutters, a timber door, clay-tiled roofs with gables and a chimney.
// tools/build_village.mjs packs the pieces into models/village.glb; here each house is laid out in the kit's metres,
// merged into one mesh per material (a handful of draw calls a house), and scaled to the game's footprint.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GRAD, patchAnime } from './character.js';
import { plain } from './kit.js';

export const VILLAGE = { ready: false, parts: {}, tex: {}, props: {} };
// unpack a loaded glTF scene into plain geometries in metres, one per material, by node name
function unpack(g, into, tex, colors) {
  g.scene.updateMatrixWorld(true);
  for (const node of g.scene.children) {
    const meshes = node.isMesh ? [node] : node.children.filter(c => c.isMesh);
    for (const m of meshes) if (m.material.map) { m.material.map.anisotropy = 4; tex[m.material.name] = m.material.map; }
    if (node.name.startsWith('swatch_')) continue;
    into[node.name] = meshes.map(m => { const src = m.geometry, geo = new T.BufferGeometry(), n = src.attributes.position.count;
      geo.setAttribute('position', plain(src.attributes.position)); geo.setAttribute('normal', plain(src.attributes.normal));
      geo.setAttribute('uv', src.attributes.uv ? plain(src.attributes.uv) : new T.BufferAttribute(new Float32Array(n * 2), 2));
      if (colors) geo.setAttribute('color', src.attributes.color ? plain(src.attributes.color) : new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      geo.setIndex(Array.from(src.index.array)); geo.applyMatrix4(m.matrixWorld); return { geo, mat: m.material.name }; });
  }
}
const load = (file, fn) => new Promise(res => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(new URL('../../models/' + file, import.meta.url).href, g => { fn(g); res(true); }, undefined, e => { console.warn(file + ' did not load; keeping the drawn town', e); res(false); }));
export const PTEX = {};
export const villageLoad = Promise.all([load('village.glb', g => unpack(g, VILLAGE.parts, VILLAGE.tex)), load('townprops.glb', g => unpack(g, VILLAGE.props, PTEX, true))])
  .then(([a, b]) => { VILLAGE.ready = a && b; return VILLAGE; });

const MATS = new Map();
function villageMat(name, tex, vc = false) {
  const k = name + '|' + (tex ? tex.uuid : '') + vc; let m = MATS.get(k); if (m) return m;
  m = new T.MeshToonMaterial({ gradientMap: GRAD, map: tex || null, vertexColors: vc, alphaTest: name === 'vine' ? 0.5 : 0, side: name === 'vine' ? T.DoubleSide : T.FrontSide });
  m.onBeforeCompile = s => patchAnime(s); m.customProgramCacheKey = () => 'village' + (name === 'vine') + vc; MATS.set(k, m); return m;
}
// a prop from the Fantasy Props kit, game-sized: one merged mesh per material, the geometry shared between copies
const PROP = new Map();
export function propPiece(name, k = KY) {
  if (!VILLAGE.ready || !VILLAGE.props[name]) return null; let parts = PROP.get(name);
  if (!parts) PROP.set(name, parts = VILLAGE.props[name].map(p => ({ geo: p.geo, mat: villageMat('p_' + p.mat, PTEX[p.mat], true) })));
  const g = new T.Group(); for (const p of parts) { const m = new T.Mesh(p.geo, p.mat); m.castShadow = m.receiveShadow = true; g.add(m); } g.scale.setScalar(k); g.userData.kit = true; return g;
}

// each kind of house: its footprint in metres (2 m bays), storeys, wall stuff, roof piece, gable, roof colour
const ROOFS = ['tiles', 'tilesTeal', 'tilesSlate', 'tilesPlum'];
const SPEC = {
  home: { fw: 4, fd: 4, floors: 1, wall: 'Plaster', roof: 'Roof_RoundTiles_4x4', gable: 'Roof_Front_Brick4', chimney: [0.9, -0.7] },
  store: { fw: 6, fd: 4, floors: 1, wall: 'Plaster', roof: 'Roof_RoundTiles_6x4', gable: 'Roof_Front_Brick6', tiles: 'tilesPlum' },
  smith: { fw: 6, fd: 4, floors: 1, wall: 'UnevenBrick', roof: 'Roof_RoundTiles_6x4', gable: 'Roof_Front_Brick6', chimney: [-1.6, -0.6], tiles: 'tilesSlate' },
  inn: { fw: 6, fd: 6, floors: 2, wall: 'UnevenBrick', upper: 'Plaster', roof: 'Roof_RoundTiles_6x6', gable: 'Roof_Front_Brick6', chimney: [1.4, -1.2], tiles: 'tilesTeal' },
  guild: { fw: 8, fd: 6, floors: 2, wall: 'UnevenBrick', upper: 'Plaster', roof: 'Roof_RoundTiles_6x8', turn: true, gable: 'Roof_Front_Brick6', tiles: 'tiles' },
};
export const villageKinds = k => !!SPEC[k];
const H = 3.12, KY = 0.66; // a storey is 3.12 m; a person is 1.15 units tall, so 0.66 units a metre stands the doors right
const M = new T.Matrix4(), O = new T.Matrix4();

// returns { group, glass } for a house w by d units (door on +z), or null if the kit is not here (the drawn house stands in)
export function villageBody(kind, w, d, n, glassMat) {
  const S = SPEC[kind]; if (!S || !VILLAGE.ready) return null;
  const bins = new Map(), hs = k => { const s = Math.sin(n * 91.7 + k * 13.1) * 4375.85; return s - Math.floor(s); };
  const put = (name, x, y, z, ry, ox = 0, oz = 0) => { const parts = VILLAGE.parts[name]; if (!parts) return;
    M.makeRotationY(ry).setPosition(x, y, z); if (ox || oz) M.multiply(O.makeTranslation(ox, 0, oz));
    for (const p of parts) { let b = bins.get(p.mat); if (!b) bins.set(p.mat, b = []); b.push(p.geo.clone().applyMatrix4(M)); } };
  const bay = (wall, type, x, y, z, ry, k) => {
    put(`Wall_${wall}_${type}`, x, y, z, ry);
    if (type === 'Window_Wide_Round') { put('Window_Wide_Round1', x, y, z, ry); if (hs(k) > 0.45) put('WindowShutters_Wide_Round_Open', x, y, z, ry); }
    if (type === 'Window_Thin_Round') { put('Window_Thin_Round1', x, y, z, ry); if (hs(k) > 0.5) put('WindowShutters_Thin_Round_Open', x, y, z, ry); }
    if (type === 'Door_Round') { put('Door_1_Round', x, y, z, ry, -0.51, -0.06); put('DoorFrame_Round_WoodDark', x, y, z, ry); } };
  const { fw, fd } = S;
  for (let f = 0; f < S.floors; f++) {
    const y = f * H, wall = f && S.upper ? S.upper : S.wall, nw = fw / 2, nd = fd / 2, plainT = wall === 'Plaster' && f ? 'WoodGrid' : 'Straight';
    const put2 = (type, x, z, ry, k) => type === 'WoodGrid' ? put('Wall_Plaster_WoodGrid', x, y, z, ry) : bay(wall, type, x, y, z, ry, k);
    for (let i = 0; i < nw; i++) { const x = -fw / 2 + 1 + 2 * i, mid = i === ((nw - 1) >> 1);
      put2(f === 0 && mid ? 'Door_Round' : f ? (i % 2 ? 'Window_Thin_Round' : 'Window_Wide_Round') : 'Window_Wide_Round', x, fd / 2, 0, f * 10 + i); // the front
      put2(i % 2 ? plainT : 'Window_Thin_Round', -x, -fd / 2, Math.PI, f * 10 + i + 5); } // the back
    for (let i = 0; i < nd; i++) { const z = -fd / 2 + 1 + 2 * i, mid = i === ((nd - 1) >> 1);
      put2(mid ? 'Window_Wide_Round' : plainT, fw / 2, -z, Math.PI / 2, f * 10 + i + 20); put2(mid ? 'Window_Wide_Round' : plainT, -fw / 2, z, -Math.PI / 2, f * 10 + i + 30); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put('Corner_Exterior_Wood', sx * fw / 2, y, sz * fd / 2, 0);
  }
  const top = S.floors * H;
  if (S.turn) { put(S.roof, 0, top, 0, Math.PI / 2); put(S.gable, fw / 2, top, 0, Math.PI / 2); put(S.gable, -fw / 2, top, 0, -Math.PI / 2); }
  else { put(S.roof, 0, top, 0, 0); put(S.gable, 0, top, fd / 2, 0); put(S.gable, 0, top, -fd / 2, Math.PI); }
  if (S.chimney) put('Prop_Chimney', S.chimney[0], top + 0.9, S.chimney[1], 0);
  if (kind === 'home' && hs(7) > 0.4) put('Prop_Vine1', fw / 2 - 0.7, 0, fd / 2 + 0.12, 0);
  const g = new T.Group(), glass = [], tiles = S.tiles || ROOFS[n % ROOFS.length];
  for (const [name, geos] of bins) {
    const geo = mergeGeometries(geos); for (const q of geos) q.dispose();
    const mesh = new T.Mesh(geo, name === 'glass' ? glassMat : villageMat(name, VILLAGE.tex[name === 'tiles' ? tiles : name] || VILLAGE.tex[name]));
    mesh.castShadow = name !== 'glass'; mesh.receiveShadow = true; g.add(mesh); if (name === 'glass') glass.push(mesh);
  }
  g.scale.set(w / fw, KY, d / fd); return { group: g, glass };
}
