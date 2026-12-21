// PocketRealms 3D: everything that is not a person. Trees, rocks, buildings and creatures are built in code from
// simple shapes, painted per vertex and shaded in flat toon bands so they sit with the anime characters.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GRAD, inkMaterial, patchAnime } from './character.js';
import { SURF, surfPatch, cardQuad, LEAF_UV } from './surf.js';
import { villageBody, propPiece } from './village.js';
import { cityPiece } from './city.js';
import { addSigns, lampPool, glowMat, adTex, vendTex } from './signs.js';
import {streetProp,hasStreetProp} from './lanework.js';
import { GLOW } from '../tune.js';

const C = new T.Color(), C2 = new T.Color();
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mixc = (a, b, k) => C.set(a).lerp(C2.set(b), clamp(k)).clone();
export function rnd(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const h2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
const h3 = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
const q3 = v => Math.round(v * 200) / 200;

/* ---------- geometry helpers ---------- */
function prep(g) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }
// colour each vertex from where it is: fn(x, y, z, normalY) returns a colour
function paint(g, fn) {
  g = prep(g); const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = fn(p.getX(i), p.getY(i), p.getZ(i), n ? n.getY(i) : 0); C.set(k); c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}
const smooth = g => { g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g.toNonIndexed(); };
const flat = g => { g.computeVertexNormals(); return g; };
// leaves shade as one soft mass, not facet by facet: bend each normal towards 'away from the middle of the canopy'
function puff(g, cx, cy, cz, k = 0.75) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { V.set(p.getX(i) - cx, p.getY(i) - cy, p.getZ(i) - cz).normalize(); S3.set(n.getX(i), n.getY(i), n.getZ(i)).lerp(V, k).normalize(); n.setXYZ(i, S3.x, S3.y, S3.z); } return g; }
function warp(g, amt, seed = 0) { // push each vertex in or out; shared corners move together
  g = prep(g); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (h3(q3(x) + seed, q3(y), q3(z)) - 0.5) * amt; p.setXYZ(i, x * k, y * k, z * k); }
  return g;
}
const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S3 = new T.Vector3();
function place(g, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { g.applyMatrix4(M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S3.set(sx, sy, sz))); return g; }
const join = parts => mergeGeometries(parts.map(g => { g = prep(g); const n = g.attributes.position.count;
  if (!g.attributes.surf) g.setAttribute('surf', new T.BufferAttribute(new Float32Array(n), 1));
  if (g.attributes.cuv) { g.setAttribute('uv', g.attributes.cuv); g.deleteAttribute('cuv'); } else { const a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = LEAF_UV[0]; a[i * 2 + 1] = LEAF_UV[1]; } g.setAttribute('uv', new T.BufferAttribute(a, 2)); }
  return g; }));
// mark what a part is made of, for the painted surfaces (rock, bark, foliage)
const tag = (g, k) => { g = prep(g); g.setAttribute('surf', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g; };
/* leaf cards round a canopy blob: painted clumps that break up the silhouette, lit as one soft mass from the tree's middle.
   colFn(x, y, z, ny) is the blob's own colouring, so cards and blob read as one crown */
function cards(cx, cy, cz, rx, ry, n, colFn, seed, cell, o, size = 0.9, droop = 0) {
  const r = rnd(seed * 131 + 7), out = { pos: [], uv: [], nor: [] };
  for (let i = 0; i < n; i++) {
    let dx = r() * 2 - 1, dy = r() * 1.6 - 0.55, dz = r() * 2 - 1; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    const k = 0.78 + r() * 0.28, p = [cx + dx * rx * k, cy + dy * ry * k, cz + dz * rx * k];
    let fx = dx + (r() - 0.5) * 0.9, fy = dy * 0.6 + 0.25 - droop + (r() - 0.5) * 0.6, fz = dz + (r() - 0.5) * 0.9; const fl = Math.hypot(fx, fy, fz) || 1;
    const w = rx * size * (0.75 + r() * 0.5), up = [(r() - 0.5) * 0.8, 1, (r() - 0.5) * 0.8];
    cardQuad(out, p, [fx / fl, fy / fl, fz / fl], up, w, w, cell, o);
  }
  const g = new T.BufferGeometry(), np = out.pos.length / 3, col = new Float32Array(np * 3);
  for (let i = 0; i < np; i++) { const c2 = colFn(out.pos[i * 3], out.pos[i * 3 + 1], out.pos[i * 3 + 2], out.nor[i * 3 + 1]); col[i * 3] = c2.r; col[i * 3 + 1] = c2.g; col[i * 3 + 2] = c2.b; }
  g.setAttribute('position', new T.Float32BufferAttribute(out.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(out.nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setAttribute('cuv', new T.Float32BufferAttribute(out.uv, 2)); g.setAttribute('surf', new T.BufferAttribute(new Float32Array(np).fill(SURF.card), 1)); return g;
}

/* ---------- palettes per floor ---------- */
export const NATURE = {
  1: { leaf: ['#1c5244', '#3f9068', '#6cc48c'], oak: ['#2a6a44', '#55a868', '#9ada86'], bark: ['#4a3224', '#7a5438'], rock: ['#5c667c', '#aab4c8'], bush: ['#2f7a4c', '#62b874'], berry: '#e8455e', ore: '#c8a05a', snow: '#f4f8ff' },
  2: { leaf: ['#3a2422', '#6e3a2a', '#b85a2e'], oak: ['#7a2418', '#e8702a', '#ffc05a'], bark: ['#1c181c', '#3a3034'], rock: ['#2a2530', '#5a5262'], bush: ['#5a3028', '#a8502a'], berry: '#ffb347', ore: '#ff8a3a', snow: '#c8c0bc' },
  3: { leaf: ['#123f3c', '#2f8a7c', '#6ad0b8'], oak: ['#1f5a4a', '#48a070', '#9ae0a0'], bark: ['#2e2a22', '#5a5040'], rock: ['#3e4260', '#8a8eb0'], bush: ['#235e4e', '#4aa080'], berry: '#b890ff', ore: '#7ad0e8', snow: '#d6d2e4' },
  4: { leaf: ['#5a90a8', '#9ad0e0', '#e8fbff'], oak: ['#7ab0b0', '#b8e0d8', '#f4fffa'], bark: ['#6a7488', '#a8b4c8'], rock: ['#7a86a8', '#dce4f8'], bush: ['#7aa8a0', '#c0e4d8'], berry: '#8fd3ff', ore: '#b8e8ff', snow: '#ffffff' },
  5: { leaf: ['#2e2058', '#6a4aa8', '#c8a0f0'], oak: ['#4a3080', '#9a6ad0', '#ffd88a'], bark: ['#3a2c40', '#6a5478'], rock: ['#5a4a76', '#c0b0dc'], bush: ['#4a3a78', '#8a6ac0'], berry: '#ffd23a', ore: '#ffd88a', snow: '#faf4fc' },
};

/* ---------- trees ---------- */
export function pineGeo(pal, snowy, seed = 1) {
  const r = rnd(seed * 977 + 3), parts = [];
  parts.push(tag(flat(paint(place(new T.CylinderGeometry(0.1, 0.2, 1.4, 7), 0, 0.7, 0), (x, y) => mixc(pal.bark[0], pal.bark[1], y / 1.4 * 0.6 + (h2(x * 9, y * 5) > 0.6 ? 0.4 : 0)))), SURF.bark));
  const tiers = 6 + (seed % 2);
  for (let k = 0; k < tiers; k++) { // skirts of boughs: each tier a cone with a scalloped, drooping hem and a rounded shoulder
    const u = k / (tiers - 1), y0 = 0.8 + k * (3.15 / tiers), rad = 1.42 * Math.pow(1 - u, 0.85) + 0.26, h = 1.28 - u * 0.34, lobes = 5 + ((seed + k) % 3);
    let g = prep(new T.ConeGeometry(rad, h, 12, 2)); const p = g.attributes.position, rot = r() * 6.28, ph = r() * 6.28;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (!(x || z)) continue; const sc = Math.sin(Math.atan2(z, x) * lobes + ph);
      if (y < -h / 2 + 0.01) p.setXYZ(i, x * (1 + sc * 0.17), y - (sc + 1) * 0.13, z * (1 + sc * 0.17)); else if (y < h / 2 - 0.01) p.setXYZ(i, x * (1.16 + sc * 0.06), y + 0.04, z * (1.16 + sc * 0.06)); }
    g = place(g, (r() - 0.5) * 0.1, y0 + h / 2, (r() - 0.5) * 0.1, 1, 1, 1, 0, rot, 0);
    const pc = (x, y, z, ny) => { const t = clamp((y - y0 + 0.26) / (h + 0.26)), base = mixc(pal.leaf[0], pal.leaf[1], t * 1.15).lerp(C2.set(pal.leaf[2]), t > 0.5 ? (t - 0.5) * 0.7 : 0); return snowy && (t > 0.34 || ny > 0.6) ? base.lerp(C2.set(pal.snow), t > 0.52 ? 0.95 : 0.7) : base; };
    g = paint(g, pc); parts.push(tag(puff(smooth(g), 0, y0 - 0.5, 0, 0.55), SURF.leaf));
    const hem = (x, y, z, ny) => mixc(pal.leaf[0], pal.leaf[1], 0.35 + clamp((y - y0) / h) * 0.7).lerp(C2.set(snowy ? pal.snow : pal.leaf[2]), snowy ? (y > y0 + h * 0.45 ? 0.82 : 0.5) : 0.08);
    parts.push(cards(0, y0 + h * 0.12, 0, rad * 1.0, h * 0.4, 8 + ((rad * 6) | 0), hem, seed * 17 + k, 2, [0, y0 - 0.9, 0], 0.6, 0.7));
  }
  return join(parts);
}
export function oakGeo(pal, seed = 1, cols = pal.oak) {
  const r = rnd(seed * 613 + 11), parts = [];
  const bark = (x, y) => mixc(pal.bark[0], pal.bark[1], y / 2 * 0.7 + (h2(x * 8, y * 4) > 0.62 ? 0.35 : 0));
  parts.push(tag(flat(paint(place(new T.CylinderGeometry(0.15, 0.27, 1.9, 7), 0, 0.95, 0, 1, 1, 1, 0, 0, 0.05), bark)), SURF.bark));
  parts.push(tag(flat(paint(place(new T.CylinderGeometry(0.06, 0.1, 0.9, 5), 0.3, 1.7, 0.05, 1, 1, 1, 0, 0, -0.8), bark)), SURF.bark));
  parts.push(tag(flat(paint(place(new T.CylinderGeometry(0.06, 0.1, 0.8, 5), -0.28, 1.75, -0.1, 1, 1, 1, 0.3, 0, 0.75), bark)), SURF.bark));
  const blobs = [[0, 2.65, 0, 1.2], [0.85, 2.3, 0.3, 0.85], [-0.8, 2.35, -0.2, 0.9], [0.1, 2.4, -0.85, 0.8], [-0.05, 3.35, 0.15, 0.85], [0.25, 2.25, 0.85, 0.78], [-0.6, 2.9, 0.5, 0.6]];
  const lc = (px, py, pz, ny) => { const t = clamp((py - 1.7) / 2.2 + ny * 0.22); return t > 0.72 ? mixc(cols[1], cols[2], (t - 0.72) * 3.2) : mixc(cols[0], cols[1], t * 1.4); };
  for (const [x, y, z, s] of blobs) {
    const bx = x + (r() - 0.5) * 0.2, by = y + (r() - 0.5) * 0.15, bz = z + (r() - 0.5) * 0.2;
    let g = warp(new T.IcosahedronGeometry(1, 1), 0.3, seed + x * 7);
    g = place(g, bx, by, bz, s * 0.76, s * 0.64, s * 0.76, 0, r() * 6, 0);
    parts.push(tag(puff(smooth(paint(g, (a, b, c, d) => lc(a, b, c, d).multiplyScalar(0.64))), 0, 2.3, 0, 0.8), SURF.leaf));
    parts.push(cards(bx, by, bz, s * 0.98, s * 0.82, 15 + ((s * 10) | 0), lc, seed * 7 + x * 13 + z * 5, s > 0.84 ? 0 : 1, [0, 2.3, 0], 1.25));
  }
  return join(parts);
}
// leaf colours for the groves, the same on every floor but the burnt one
export const LEAF = { maple: ['#8a1f2e', '#d8405a', '#ff8fa0'], blossom: ['#d0608f', '#f7a3c6', '#ffe3f0'], birch: ['#3f8f6a', '#6fc49a', '#c8f0dc'], willow: ['#2f6a40', '#5fa052', '#a6d070'] };
export function birchGeo(pal, seed = 1, cols = LEAF.birch) { // a slim white trunk barred with black, a light airy crown
  const r = rnd(seed * 457 + 3), parts = [];
  parts.push(tag(flat(paint(place(new T.CylinderGeometry(0.07, 0.12, 2.9, 7, 6), 0, 1.45, 0, 1, 1, 1, 0, 0, 0.04), (x, y) => h2(Math.floor(y * 7), seed) > 0.72 && h2(x * 30, y * 7) > 0.35 ? mixc('#2a2a30', '#2a2a30', 0) : mixc('#e8e6de', '#ffffff', h2(x * 9, y * 5)))), SURF.bark));
  for (const [x, y, z, sc] of [[0, 3.05, 0, 0.72], [0.4, 2.6, 0.1, 0.5], [-0.34, 2.7, -0.18, 0.54], [0.05, 3.65, 0.05, 0.5], [-0.1, 2.45, 0.4, 0.42]]) {
    const bx = x + (r() - 0.5) * 0.15, bz = z + (r() - 0.5) * 0.15, bc = (px, py, pz, ny) => { const t = clamp((py - 2.1) / 1.9 + ny * 0.25); return t > 0.7 ? mixc(cols[1], cols[2], (t - 0.7) * 3.3) : mixc(cols[0], cols[1], t * 1.43); };
    let g = warp(new T.IcosahedronGeometry(1, 1), 0.32, seed + x * 5); g = place(g, bx, y, bz, sc * 0.8, sc * 0.72, sc * 0.8, 0, r() * 6, 0);
    parts.push(tag(puff(smooth(paint(g, (a, b, c, d) => bc(a, b, c, d).multiplyScalar(0.72))), 0, 2.7, 0, 0.8), SURF.leaf)); parts.push(cards(bx, y, bz, sc * 0.98, sc * 0.88, 12 + ((sc * 9) | 0), bc, seed * 5 + x * 11, 0, [0, 2.7, 0], 1.25)); }
  return join(parts);
}
export function willowGeo(pal, seed = 1, cols = LEAF.willow) { // a leaning trunk, a low wide crown, and curtains of leaves hanging to the ground
  const r = rnd(seed * 811 + 5), parts = [], bark = (x, y) => mixc(pal.bark[0], pal.bark[1], y / 2 * 0.7 + (h2(x * 8, y * 4) > 0.62 ? 0.35 : 0));
  parts.push(tag(flat(paint(place(new T.CylinderGeometry(0.16, 0.3, 1.9, 7), 0.06, 0.95, 0, 1, 1, 1, 0, 0, -0.08), bark)), SURF.bark));
  const wc = (px, py, pz, ny) => mixc(cols[0], cols[2], clamp((py - 1.9) / 0.9 + ny * 0.2));
  let top = warp(new T.IcosahedronGeometry(1, 1), 0.22, seed); top = place(top, 0, 2.3, 0, 1.3, 0.55, 1.3); top = paint(top, (a, b, c, d) => wc(a, b, c, d).multiplyScalar(0.75)); parts.push(tag(puff(smooth(top), 0, 1.9, 0, 0.8), SURF.leaf));
  parts.push(cards(0, 2.3, 0, 1.4, 0.6, 22, wc, seed * 3, 1, [0, 1.9, 0], 0.7, 0.5));
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + r() * 0.3, d = 1.05 + r() * 0.3, len = 1.3 + r() * 0.7; let g = prep(new T.ConeGeometry(0.2 + r() * 0.1, len, 5, 2)); g = place(g, Math.cos(a) * d, 2.25 - len / 2, Math.sin(a) * d, 1, -1, 1, 0, a, 0);
    g = paint(g, (px, py) => mixc(cols[0], cols[1], clamp((py - 0.6) / 1.6))); parts.push(puff(smooth(g), 0, 2.2, 0, 0.5)); }
  return join(parts);
}
// undergrowth, drawn with the grass: a fern, a stand of reeds with cattail heads, and a knot of red-capped mushrooms
function blades(list) { const pos = [], col = [], nor = []; for (const [a, b, c, ca, cb, cc] of list) { pos.push(...a, ...b, ...c); col.push(...ca, ...cb, ...cc); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g; }
export function fernGeo() { const L = [], lo = [0.16, 0.42, 0.2], hi = [0.4, 0.74, 0.34];
  for (let k = 0; k < 7; k++) { const a = k * 0.9, cx = Math.cos(a), cz = Math.sin(a), px = -cz, pz = cx; for (let sg = 0; sg < 3; sg++) { const d0 = sg * 0.17, d1 = d0 + 0.17, y0 = Math.sin(sg / 3 * 2.2) * 0.3, y1 = Math.sin((sg + 1) / 3 * 2.2) * 0.3, w0 = 0.09 * (1 - sg / 3.4), w1 = 0.09 * (1 - (sg + 1) / 3.4);
    const A = [cx * d0 - px * w0, y0, cz * d0 - pz * w0], B = [cx * d0 + px * w0, y0, cz * d0 + pz * w0], Cc = [cx * d1 - px * w1, y1, cz * d1 - pz * w1], Dd = [cx * d1 + px * w1, y1, cz * d1 + pz * w1]; L.push([A, B, Cc, lo, lo, hi], [B, Dd, Cc, lo, hi, hi]); } }
  return blades(L); }
export function reedGeo() { const L = [], r = rnd(31), lo = [0.3, 0.44, 0.22], hi = [0.62, 0.74, 0.36], br = [0.42, 0.26, 0.14];
  for (let k = 0; k < 6; k++) { const x = (r() - 0.5) * 0.3, z = (r() - 0.5) * 0.3, h = 0.8 + r() * 0.6, lx = (r() - 0.5) * 0.16, w = 0.022; L.push([[x - w, 0, z], [x + w, 0, z], [x + lx, h, z], lo, lo, hi]);
    if (k % 2 === 0) { const y = h - 0.02; L.push([[x + lx - 0.035, y, z], [x + lx + 0.035, y, z], [x + lx, y + 0.24, z], br, br, br], [[x + lx, y, z - 0.035], [x + lx, y, z + 0.035], [x + lx, y + 0.24, z], br, br, br]); } }
  return blades(L); }
export function shroomGeo() { const L = [], r = rnd(53), st = [0.94, 0.9, 0.82], cap = [0.86, 0.2, 0.18], cap2 = [1, 0.5, 0.4];
  for (let k = 0; k < 4; k++) { const x = (r() - 0.5) * 0.36, z = (r() - 0.5) * 0.36, h = 0.1 + r() * 0.14, R = 0.07 + r() * 0.05; L.push([[x - 0.02, 0, z], [x + 0.02, 0, z], [x, h, z], st, st, st]);
    for (let q = 0; q < 6; q++) { const a = q * 1.047, b = a + 1.047; L.push([[x, h + R * 0.8, z], [x + Math.cos(a) * R, h, z + Math.sin(a) * R], [x + Math.cos(b) * R, h, z + Math.sin(b) * R], cap2, cap, cap]); } }
  return blades(L); }
export function charredGeo(pal, seed = 1) {
  const r = rnd(seed * 331 + 5), parts = [], col = (x, y) => y > 2.6 && h2(x * 7, y * 3) > 0.55 ? new T.Color('#ff7a2a') : mixc('#151216', '#3c3236', h2(x * 9, y * 4));
  parts.push(flat(paint(place(new T.CylinderGeometry(0.09, 0.24, 2.6, 6), 0, 1.3, 0, 1, 1, 1, 0, 0, 0.06), col)));
  for (let k = 0; k < 5; k++) { const a = r() * 6.28, y = 1.3 + r() * 1.3, l = 0.7 + r() * 0.7; parts.push(flat(paint(place(new T.CylinderGeometry(0.02, 0.07, l, 4), Math.cos(a) * l * 0.32, y + l * 0.33, Math.sin(a) * l * 0.32, 1, 1, 1, Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8), col))); }
  parts.push(flat(paint(place(new T.CylinderGeometry(0.02, 0.08, 0.9, 4), 0, 2.95, 0), col)));
  return join(parts);
}
export function stumpGeo(pal) {
  return join([tag(flat(paint(place(new T.CylinderGeometry(0.2, 0.28, 0.32, 8), 0, 0.16, 0), (x, y, z, ny) => ny > 0.9 ? mixc('#c9a274', '#a87f52', Math.hypot(x, z) * 4 % 1) : mixc(pal.bark[0], pal.bark[1], 0.5))), SURF.bark)]);
}

/* ---------- rocks and bushes ---------- */
export function rockGeo(pal, kind = '', seed = 1) {
  const parts = [], top = kind === 'snow';
  if (kind === 'basalt' || kind === 'cinder') { // a cluster of six-sided columns
    const r = rnd(seed * 71);
    for (let k = 0; k < 5; k++) { const h = 0.5 + r() * 0.9, a = k * 1.3, d = k ? 0.3 : 0; parts.push(tag(flat(paint(place(new T.CylinderGeometry(0.22, 0.24, h, 6), Math.cos(a) * d, h / 2, Math.sin(a) * d), (x, y, z, ny) => kind === 'cinder' && ny > 0.9 ? new T.Color('#ff8a3a') : mixc(pal.rock[0], pal.rock[1], ny * 0.5 + y * 0.25))), SURF.rock)); }
    return join(parts);
  }
  let g = warp(new T.IcosahedronGeometry(0.58, 1), 0.42, seed);
  g = place(g, 0, 0.26, 0, 1.05, 0.78, 0.95);
  parts.push(tag(flat(paint(g, (x, y, z, ny) => top && ny > 0.35 ? new T.Color(pal.snow) : mixc(pal.rock[0], pal.rock[1], ny * 0.55 + 0.4 + (h3(q3(x), q3(y), q3(z)) - 0.5) * 0.25))), SURF.rock));
  parts.push(tag(flat(paint(place(warp(new T.IcosahedronGeometry(0.3, 0), 0.4, seed + 3), 0.45, 0.14, 0.25, 1, 0.8, 1), (x, y, z, ny) => mixc(pal.rock[0], pal.rock[1], ny * 0.5 + 0.35))), SURF.rock));
  if (kind === 'ore') for (const [x, y, z, s, a] of [[0.2, 0.6, 0.1, 0.2, 0.4], [-0.3, 0.42, 0.25, 0.16, -0.5], [0, 0.5, -0.38, 0.15, 0.2], [0.42, 0.3, -0.1, 0.12, 0.9]])
    parts.push(flat(paint(place(new T.OctahedronGeometry(1, 0), x, y, z, s * 0.7, s * 1.5, s * 0.7, a, 0, a * 0.7), (px, py, pz, ny) => mixc(pal.ore, '#ffffff', ny * 0.4 + 0.1))));
  return join(parts);
}
export function bushGeo(pal, berries) {
  const parts = [];
  for (const [x, y, z, s] of [[0, 0.3, 0, 0.42], [0.3, 0.24, 0.12, 0.3], [-0.28, 0.25, -0.1, 0.32], [0.05, 0.22, -0.3, 0.26]])
  { const bc = (px, py, pz, ny) => mixc(pal.bush[0], pal.bush[1], py * 1.5 + ny * 0.3);
    parts.push(tag(puff(smooth(paint(place(warp(new T.IcosahedronGeometry(1, 1), 0.28, x * 9 + 2), x, y, z, s * 0.85, s * 0.75, s * 0.85), (a, b, c, d) => bc(a, b, c, d).multiplyScalar(0.75))), 0, 0.05, 0, 0.8), SURF.leaf));
    parts.push(cards(x, y, z, s * 0.97, s * 0.82, 9, bc, x * 31 + 5, 0, [0, 0.05, 0], 1.05)); }
  if (berries) for (const [x, y, z] of [[0.2, 0.52, 0.22], [-0.18, 0.5, 0.2], [0.02, 0.66, -0.05], [0.4, 0.36, -0.05], [-0.36, 0.4, -0.15], [0.1, 0.42, 0.4], [-0.1, 0.38, -0.46]])
    parts.push(smooth(paint(place(new T.IcosahedronGeometry(0.07, 1), x, y, z), (px, py, pz, ny) => mixc(pal.berry, '#ffffff', ny > 0.6 ? 0.45 : 0))));
  return join(parts);
}
// a tuft of grass: blades that taper, bright at the tip. Normals point up so a tuft is lit like the ground it grows from
export function tuftGeo() {
  const indices=[], pos = [], col = [], nor = [], r = rnd(9);
  for (let b = 0; b < 7; b++) {
    const a = b * 0.9 + r() * 0.6, d = b ? 0.1 + r() * 0.08 : 0, h = 0.32 + r() * 0.3, w = 0.06, lean = 0.1 + r() * 0.16, cx = Math.cos(a) * d, cz = Math.sin(a) * d, px = Math.cos(a + 1.6), pz = Math.sin(a + 1.6), lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
    const P0 = [cx - px * w, 0, cz - pz * w], P1 = [cx + px * w, 0, cz + pz * w], P2 = [cx + lx * 0.4 - px * w * 0.6, h * 0.55, cz + lz * 0.4 - pz * w * 0.6], P3 = [cx + lx * 0.4 + px * w * 0.6, h * 0.55, cz + lz * 0.4 + pz * w * 0.6], P4 = [cx + lx, h, cz + lz];
    // Three triangles share the middle vertices and the base corner.
    const first=pos.length/3;
    for(const index of [0,1,2,1,3,2,2,3,4])indices.push(first+index);
    for (const [v,k] of [[P0,.72],[P1,.72],[P2,1],[P3,1],[P4,1.46]]) { pos.push(...v); col.push(k, k, k); nor.push(0, 1, 0); }
  }
  const g = new T.BufferGeometry(); g.setIndex(indices); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
}
export function flowerGeo() {
  const pos = [], col = [], nor = [], push = (v, c) => { pos.push(...v); col.push(...c); nor.push(0, 1, 0); }, st = [0.45, 0.75, 0.45], pe = [1, 1, 1], ce = [1.0, 0.85, 0.3];
  for (const [v] of [[[-0.012, 0, 0]], [[0.012, 0, 0]], [[0, 0.3, 0]]]) push(v, st);
  for (let k = 0; k < 5; k++) { const a = k * 1.2566, b = a + 1.2566; push([0, 0.31, 0], ce); push([Math.cos(a) * 0.075, 0.3, Math.sin(a) * 0.075], pe); push([Math.cos(b) * 0.075, 0.3, Math.sin(b) * 0.075], pe); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
}

/* ---------- mesh helpers for buildings and creatures ---------- */
const MATS = new Map(), GEOS = new Map();
// the building colours wear painted surfaces of their own: timber is planked, stone is laid slate, plaster is mottled
const AUTO_SURF = { '#a5754c': 6, '#6b4630': 6, '#c9a274': 6, '#7a4e32': 6, '#9a6a40': 6, '#8a3a34': 6, '#8a93a7': 7, '#5c667c': 7, '#b4bdd0': 7, '#b9bfcc': 7, '#c9cfdc': 7, '#aeb6c8': 7, '#c97a5a': 7, '#fbf0d8': 5, '#d9d2c6': 5 };
export function tm(color, o, surf) { const sk = surf ?? (typeof color === 'string' ? AUTO_SURF[color.toLowerCase()] || 0 : 0), k = color + (o ? JSON.stringify(o) : '') + '|' + sk; let m = MATS.get(k); if (!m) { m = new T.MeshToonMaterial({ color, gradientMap: GRAD, ...o }); m.onBeforeCompile = sk ? sh => { patchAnime(sh); surfPatch(sh, sk); } : patchAnime; m.customProgramCacheKey = () => 'animeprop' + sk; MATS.set(k, m); } return m; }
export function gm(color, opacity = 1, add = false) { const k = 'g' + color + opacity + add; let m = MATS.get(k); if (!m) { m = new T.MeshBasicMaterial({ color, transparent: opacity < 1 || add, opacity, blending: add ? T.AdditiveBlending : T.NormalBlending, depthWrite: !(opacity < 1 || add), fog: !add }); MATS.set(k, m); } return m; }
const geo = (k, mk) => { let g = GEOS.get(k); if (!g) { g = mk(); GEOS.set(k, g); } return g; };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (!m.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true; } return o; };
const M = (c, o) => typeof c === 'string' || typeof c === 'number' ? tm(c, o) : c;
export const box = (w, h, d, c, x, y, z) => mesh(geo(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), M(c), x, y, z);
export const cyl = (r0, r1, h, c, x, y, z, seg = 8) => mesh(geo(`c${r0},${r1},${h},${seg}`, () => new T.CylinderGeometry(r0, r1, h, seg)), M(c), x, y, z);
export const sph = (r, c, x, y, z, ws = 12, hs = 9) => mesh(geo(`s${r},${ws},${hs}`, () => new T.SphereGeometry(r, ws, hs)), M(c), x, y, z);
export const cone = (r, h, c, x, y, z, seg = 8) => mesh(geo(`k${r},${h},${seg}`, () => new T.ConeGeometry(r, h, seg)), M(c), x, y, z);
// Fewer draw calls: a prop built from many little boxes is drawn as one mesh per material. Only plain, still parts are
// merged (nothing named, tagged, skinned, instanced or multi-material, and nothing in `keep`), so anything code holds on to
// in order to move or relight it stays its own mesh.
const _bi = new T.Matrix4(), _bm = new T.Matrix4();
export function bake(root, keep = []) {
  const ks = new Set(); for (const k of keep.flat(3)) if (k && k.isObject3D) k.traverse(o => ks.add(o));
  root.updateMatrixWorld(true); _bi.copy(root.matrixWorld).invert(); const sets = new Map();
  root.traverse(o => { if (o === root || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.visible || o.name || o.children.length || ks.has(o) || o.morphTargetInfluences) return; for (const k in o.userData) return;
    for (let q = o.parent; q && q !== root; q = q.parent) { if (!q.visible || q.name || ks.has(q)) return; for (const k in q.userData) return; }
    const g = o.geometry; if (!g || !g.attributes.position || g.morphAttributes.position) return; if (o.matrixWorld.determinant() < 0) return;
    const sig = o.material.uuid + '|' + Object.keys(g.attributes).sort().join(',') + '|' + (g.index ? 1 : 0) + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + o.renderOrder + (o.frustumCulled ? 1 : 0); let L = sets.get(sig); if (!L) sets.set(sig, L = []); L.push(o); });
  for (const L of sets.values()) { if (L.length < 2) continue; const gs = L.map(o => o.geometry.clone().applyMatrix4(_bm.multiplyMatrices(_bi, o.matrixWorld))); let mg = null; try { mg = mergeGeometries(gs); } catch {} gs.forEach(g => g.dispose()); if (!mg) continue;
    const m = new T.Mesh(mg, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.renderOrder = L[0].renderOrder; m.frustumCulled = L[0].frustumCulled; for (const o of L) o.parent.remove(o); root.add(m); }
  return root;
}
const grp = (...kids) => { const g = new T.Group(); for (const k of kids) if (k) g.add(k); return g; };
const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const scl = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };
const INK = inkMaterial(0.022), INK_THIN = inkMaterial(0.012);
const ink = (o, thin) => { o.add(new T.Mesh(o.geometry, thin ? INK_THIN : INK)); return o; };
function flame(s = 1, col = '#ff7a2a') { // three nested cones that flicker
  const g = grp(scl(cone(0.16, 0.5, gm(col, 0.9), 0, 0.25, 0, 6), s), scl(cone(0.1, 0.36, gm('#ffd23a', 0.95), 0, 0.2, 0, 6), s), scl(cone(0.05, 0.2, gm('#fff6d0'), 0, 0.14, 0, 5), s));
  g.userData.flick = t => { g.children.forEach((c, i) => { c.scale.y = s * (1 + Math.sin(t * (11 + i * 4) + i) * 0.22); c.scale.x = c.scale.z = s * (1 + Math.sin(t * (8 + i * 3)) * 0.1); c.rotation.y = t * (2 + i); c.position.y = (0.25 - i * 0.055) * s * c.scale.y / s; }); };
  return g;
}

/* ---------- structures: the shrine, the gate, camp things and everything you can build ---------- */
const WOOD = '#a5754c', WOOD_D = '#6b4630', WOOD_L = '#c9a274', STONE_C = '#8a93a7', STONE_D = '#5c667c', STONE_L = '#b4bdd0', IRON = '#3a4256', GOLD = '#f29cc8', CLOTH = '#c8403a';
/* ---------- the town: storybook houses with bright roofs, timber frames and windows that light up at night ---------- */
const prismGeo = (w, h, d) => geo(`pr${w},${h},${d}`, () => { const x = w / 2, z = d / 2, v = [[-x, 0, z], [x, 0, z], [0, h, z], [x, 0, -z], [-x, 0, -z], [0, h, -z], [-x, 0, -z], [-x, 0, z], [0, h, z], [-x, 0, -z], [0, h, z], [0, h, -z], [x, 0, z], [x, 0, -z], [0, h, -z], [x, 0, z], [0, h, -z], [0, h, z]]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return g; });
const ROOFS = { guild: '#e2483f', inn: '#3f8fe0', smith: '#5d6680', store: '#2fb894', tower: '#4a7fe0' }, HOME_ROOF = ['#f58a3a', '#9a78e0', '#f27a9e', '#62c25a', '#3fb8c8'];
const WALL_C = '#fbf0d8', BEAM = '#7a4e32', GLASS_D = '#9fd8f5', GLASS_N = '#ffdf8a';
const FACE_ROT = [0, -Math.PI / 2, Math.PI, Math.PI / 2], ARM_ROT = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
const nightOf = G => !!(G.clock && (G.clock.night || G.clock.t > 0.6));
// a city building from the kit; until the kit has loaded, a plain block the same size
function cityBuilding(o, G, kind) {
  const college=!!(G.FLOOR===1&&G.P?.stats?.lostForest?.campaign);
  const p = cityPiece(o.model, o.k, 0, college), g = new T.Group();
  if(!p&&o.type==='bldg') return null;
  if (p) { g.add(p); g.userData.city = true; addSigns(g, o.model, o.k || 1, (o.x || 0) * 0.37 + (o.y || 0) * 0.11, kind, college); }
  else { const w = (o.face & 1 ? o.h : o.w) - 0.6, d = (o.face & 1 ? o.w : o.h) - 0.6, hgt = /skyscraper/.test(o.model) ? 14 : 5; g.add(box(w, hgt, d, tm('#c9cfdb'), 0, hgt / 2, 0)); }
  g.rotation.y = FACE_ROT[o.face || 0];
  if (kind === 'guild' || kind === 'inn' || kind === 'store' || kind === 'hospital' || kind === 'police') { let lit = false; g.userData.tick = () => { lit = nightOf(G); }; g.userData.light = () => lit ? [college?'#ffcf8b':'#dfe8ff', 3.0, 1.5, 9] : null; }
  return g;
}
// the plaza in the modern city: the same jobs (heal and respawn, the rift gate, the alarm, the job board) in steel and light
const STEEL = '#3b4252', STEEL_L = '#8d97ab', PANEL = '#20242f';
const screenTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, '#0f2a44'); g.addColorStop(1, '#0a1020'); x.fillStyle = g; x.fillRect(0, 0, 256, 384);
  x.fillStyle = '#3de8ff'; x.font = '900 34px system-ui, sans-serif'; x.fillText('JOBS', 22, 50); x.fillStyle = 'rgba(255,255,255,0.6)'; x.font = '600 16px system-ui, sans-serif'; x.fillText('city board · live', 24, 74);
  const cards = [['#ff4fa3', 'Delivery run', '$40'], ['#5affc8', 'Clear the rift', '$120'], ['#a77bff', 'Find the cat', '$15'], ['#7aa8ff', 'Taxi shift', '$60']];
  cards.forEach(([cl, a, b], i) => { const y = 96 + i * 70; x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(16, y, 224, 58); x.fillStyle = cl; x.fillRect(16, y, 6, 58); x.fillStyle = '#fff'; x.font = '700 20px system-ui, sans-serif'; x.fillText(a, 34, y + 26); x.fillStyle = cl; x.font = '800 18px system-ui, sans-serif'; x.fillText(b, 34, y + 48); });
  t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }; })();
const modern = {
  beacon(G) { // a rift beacon: dark steel plinth, light strips, a hologram crystal turning inside a ring
    const col = '#3de8ff', ring = mesh(new T.TorusGeometry(0.62, 0.035, 6, 40), gm(col), 0, 1.75, 0), ring2 = mesh(new T.TorusGeometry(0.8, 0.02, 6, 48), gm('#a77bff'), 0, 1.75, 0);
    const cry = mesh(new T.OctahedronGeometry(0.3, 0), gm(col, 0.85), 0, 1.75, 0); cry.scale.y = 1.6; const halo = mesh(new T.OctahedronGeometry(0.44, 0), gm(col, 0.18, true), 0, 1.75, 0); halo.scale.y = 1.6;
    const floor = mesh(new T.RingGeometry(1.25, 1.45, 48), gm(col, 0.55, true), 0, 0.05, 0); floor.rotation.x = -Math.PI / 2;
    const g = grp(cyl(1.2, 1.3, 0.16, STEEL, 0, 0.08, 0, 8), cyl(0.95, 1.05, 0.12, STEEL_L, 0, 0.22, 0, 8), cyl(0.32, 0.46, 0.9, PANEL, 0, 0.73, 0, 8), cyl(0.47, 0.47, 0.04, gm(col), 0, 0.3, 0, 8), cyl(0.33, 0.33, 0.04, gm(col), 0, 1.16, 0, 8), cry, halo, ring, ring2, floor);
    for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.785; g.add(box(0.12, 1.1, 0.12, STEEL, Math.cos(a) * 0.98, 0.7, Math.sin(a) * 0.98)); g.add(box(0.04, 0.8, 0.13, gm(col), Math.cos(a) * 0.98, 0.72, Math.sin(a) * 0.98)); }
    g.userData.tick = t => { cry.rotation.y = halo.rotation.y = t * 0.8; cry.position.y = halo.position.y = 1.75 + Math.sin(t * 1.6) * 0.08; ring.rotation.set(1.2 + Math.sin(t) * 0.2, t * 0.7, 0); ring2.rotation.set(Math.PI / 2 + Math.cos(t * 0.8) * 0.3, 0, t * 0.5); floor.material.opacity = 0.4 + Math.sin(t * 2) * 0.15; };
    g.userData.light = () => [col, 5, 1.6, 9]; return g; },
  gate(G) { // a steel rift gate: two angular pylons with light strips, a lit header, the portal between them
    const col = '#a77bff', g = grp();
    for (const s of [-1, 1]) { g.add(box(0.46, 3.0, 0.6, STEEL, s * 1.1, 1.5, 0), box(0.6, 0.18, 0.74, STEEL_L, s * 1.1, 0.09, 0), box(0.06, 2.4, 0.62, gm(col), s * 0.86, 1.5, 0), box(0.06, 2.4, 0.62, gm('#3de8ff'), s * 1.34, 1.5, 0)); }
    g.add(box(2.9, 0.36, 0.64, PANEL, 0, 3.12, 0), box(2.0, 0.08, 0.66, gm(col), 0, 3.12, 0));
    const disc = mesh(new T.CircleGeometry(0.95, 32), gm(col, 0.5, true), 0, 1.45, 0); disc.scale.y = 1.35; disc.material.side = T.DoubleSide;
    const sw = mesh(new T.RingGeometry(0.3, 0.8, 24, 1, 0, 4.4), gm('#ffffff', 0.5, true), 0, 1.45, 0.02); sw.material.side = T.DoubleSide; g.add(disc, sw);
    g.userData.tick = t => { const on = G.gateOpen(); disc.visible = sw.visible = on; sw.rotation.z = -t * 2; disc.material.opacity = 0.4 + Math.sin(t * 3) * 0.12; };
    g.userData.light = () => G.gateOpen() ? [col, 5, 1.4, 8] : null; return g; },
  siren() { // the alarm: a slim mast with horn speakers and a red beacon that spins when it rings
    const bea = grp(cyl(0.14, 0.14, 0.18, gm('#ff2a48'), 0, 0, 0, 10), box(0.3, 0.05, 0.06, gm('#ffffff'), 0.1, 0, 0)); bea.position.y = 2.62;
    const g = grp(cyl(0.18, 0.22, 0.14, STEEL, 0, 0.07, 0, 8), cyl(0.05, 0.06, 2.5, STEEL_L, 0, 1.3, 0, 8), bea);
    for (const a of [0, 2.1, 4.2]) { const h = cone(0.14, 0.32, STEEL, Math.sin(a) * 0.16, 2.2, Math.cos(a) * 0.16, 10); h.rotation.set(Math.PI / 2, 0, 0); h.rotation.y = a; const p = grp(h); g.add(p); }
    g.userData.tick = (t, ob) => { bea.rotation.y = t-(ob.rangAt??-10)<3 ? t * 12 : t * 0.6; }; return g; },
  kiosk() { // the job board: a lit city totem with live job cards on its screen
    const scr = new T.Mesh(new T.PlaneGeometry(0.86, 1.3), new T.MeshBasicMaterial({ map: screenTex() })); scr.position.set(0, 1.35, 0.13);
    const back = scr.clone(); back.rotation.y = Math.PI; back.position.z = -0.13;
    return grp(box(1.1, 0.12, 0.5, STEEL, 0, 0.06, 0), box(1.0, 2.2, 0.24, PANEL, 0, 1.22, 0), box(1.04, 0.06, 0.28, gm('#3de8ff'), 0, 2.34, 0), scr, back); },
};
// street furniture for the city's sidewalks (front faces the street, +z): sized to people 1.15 tall
const FURN = {
  bench() { const g = grp(); for (const sx of [-0.5, 0.5]) g.add(box(0.06, 0.3, 0.3, STEEL, sx, 0.15, 0)); for (let i = 0; i < 3; i++) g.add(box(1.2, 0.035, 0.085, '#b07a52', 0, 0.31, -0.1 + i * 0.1)); for (let i = 0; i < 2; i++) g.add(box(1.2, 0.07, 0.03, '#b07a52', 0, 0.45 + i * 0.1, -0.17)); g.add(box(1.24, 0.03, 0.03, STEEL, 0, 0.29, 0.14)); return g; },
  vend(o) { const v = (o.n || 0) % 4, body = ['#e8eef8', '#d0405a', '#2a6ad0', '#1e2a3a'][v], f = new T.Mesh(new T.PlaneGeometry(0.6, 1.2), glowMat(vendTex(v))); f.position.set(0, 0.63, 0.251);
    return grp(box(0.66, 1.26, 0.5, body, 0, 0.63, 0), box(0.7, 0.06, 0.54, STEEL, 0, 1.29, 0), f); },
  bin() { return grp(cyl(0.15, 0.13, 0.42, STEEL, 0, 0.21, 0, 10), cyl(0.155, 0.155, 0.05, '#5affc8', 0, 0.32, 0, 10), cyl(0.16, 0.16, 0.04, STEEL_L, 0, 0.44, 0, 10)); },
  hydrant() { const red = '#d0405a'; return grp(cyl(0.09, 0.1, 0.05, red, 0, 0.025, 0, 10), cyl(0.07, 0.075, 0.26, red, 0, 0.17, 0, 10), sph(0.075, red, 0, 0.31, 0, 10, 6), rot(cyl(0.035, 0.035, 0.24, STEEL_L, 0, 0.2, 0, 8), 0, 0, Math.PI / 2), rot(cyl(0.04, 0.04, 0.08, STEEL_L, 0, 0.18, 0.07, 8), Math.PI / 2)); },
  bus() { const g = grp(box(2.4, 0.06, 0.95, PANEL, 0, 1.55, -0.05), box(2.3, 0.02, 0.85, gm('#e6eeff'), 0, 1.515, -0.05), box(2.3, 1.2, 0.03, gm('#bfe3f0', 0.35), 0, 0.85, -0.48));
    for (const sx of [-1.15, 1.15]) g.add(box(0.06, 1.55, 0.06, STEEL, sx, 0.78, -0.48), box(0.06, 1.55, 0.06, STEEL, sx, 0.78, 0.38));
    const ad = new T.Mesh(new T.BoxGeometry(0.05, 1.05, 0.8), [glowMat(adTex(1)), glowMat(adTex(1)), FRAME_M(), FRAME_M(), FRAME_M(), FRAME_M()]); ad.position.set(1.15, 0.8, -0.05); g.add(ad);
    g.add(FURN.bench()); g.children[g.children.length - 1].position.set(-0.3, 0, -0.25);
    const pole = grp(cyl(0.03, 0.03, 2.1, STEEL_L, 0, 1.05, 0, 6), cyl(0.2, 0.2, 0.04, '#2a6ad0', 0, 2.0, 0, 16)); pole.children[1].rotation.x = Math.PI / 2; pole.position.set(-1.45, 0, 0.35); g.add(pole); return g; },
  bollards() { const g = grp(); for (const sx of [-0.7, 0, 0.7]) g.add(cyl(0.06, 0.07, 0.42, STEEL, sx, 0.21, 0, 8), cyl(0.065, 0.065, 0.04, '#ffffff', sx, 0.36, 0, 8)); return g; },
};
const FRAME_M = () => tm('#2a2e3a');
function house(o, G) {
  if (o.model) return cityBuilding(o, G, o.kind);
  const face = o.face || 0, W = (face & 1) ? o.h : o.w, D = (face & 1) ? o.w : o.h, kind = o.kind, g = new T.Group(), wins = [];
  if (kind === 'tower') { const st = tm('#c9cfdc'); g.add(cyl(0.85, 1.0, 4.2, st, 0, 2.1, 0, 10), cyl(1.05, 0.9, 0.5, tm('#aeb6c8'), 0, 4.4, 0, 10), cone(1.25, 1.7, tm(ROOFS.tower, undefined, SURF.roof), 0, 5.5, 0, 10), cyl(0.03, 0.03, 0.9, tm(IRON), 0, 6.6, 0, 5), box(0.5, 0.3, 0.02, tm('#ffd166'), 0.27, 6.85, 0), box(0.42, 0.75, 0.08, tm(BEAM), 0, 0.42, 0.95));
    for (const [a, y] of [[0.6, 2.4], [2.6, 3.2], [4.4, 2.0]]) { const w = box(0.3, 0.45, 0.06, gm(GLASS_D), Math.sin(a) * 0.9, y, Math.cos(a) * 0.9); w.rotation.y = a; wins.push(w); g.add(w); } }
  else {
    const big = kind === 'guild', wh = big ? 3.0 : kind === 'inn' ? 2.5 : 1.9, rh = Math.min(W * 0.48, big ? 2.2 : 1.6), w = W - 0.5, d = D - 0.5, roof = tm(ROOFS[kind] || HOME_ROOF[(o.n || 0) % HOME_ROOF.length], undefined, SURF.roof), roofD = tm(mixc(ROOFS[kind] || HOME_ROOF[(o.n || 0) % HOME_ROOF.length], '#3a2a4a', 0.28).getStyle(), undefined, SURF.roof), wall = tm(kind === 'smith' ? '#d9d2c6' : WALL_C), beam = tm(BEAM), stone = tm('#b9bfcc');
    // from the village kit when it has loaded; the drawn house below until then
    const vb = villageBody(kind, w, d, o.n || 0, gm(GLASS_D)); g.add(box(w + 0.16, 0.36, d + 0.16, stone, 0, 0.18, 0));
    if (vb) { vb.group.position.y = 0.3; g.add(vb.group); wins.push(...vb.glass); g.userData.kit = true; }
    const dw = big ? 0.95 : 0.62, dh = big ? 1.5 : 1.15, fz = d / 2;
    if (!vb) { g.add(box(w, wh, d, wall, 0, 0.36 + wh / 2, 0), mesh(prismGeo(w, rh, d), wall, 0, 0.36 + wh, 0));
    // roof: two slabs meeting at the ridge, with a cap and a darker eave
    const sl = Math.hypot(w / 2 + 0.35, rh * (1 + 0.7 / w)), an = Math.atan2(rh, w / 2), ry = 0.36 + wh + rh / 2 + 0.04;
    for (const sgn of [-1, 1]) { const r1 = box(sl, 0.14, d + 0.7, roof, sgn * (w / 4 + 0.1), ry, 0); r1.rotation.z = -sgn * an; g.add(r1); const ev = box(0.16, 0.16, d + 0.74, roofD, sgn * (w / 2 + 0.3), 0.36 + wh - 0.08, 0); g.add(ev); }
    g.add(box(0.22, 0.2, d + 0.8, roofD, 0, 0.36 + wh + rh + 0.1, 0));
    // timber frame
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.16, wh, 0.16, beam, sx * (w / 2 - 0.02), 0.36 + wh / 2, sz * (d / 2 - 0.02)));
    for (const sz of [-1, 1]) { g.add(box(w + 0.04, 0.14, 0.1, beam, 0, 0.36 + wh, sz * (d / 2 + 0.01)), box(w + 0.04, 0.12, 0.1, beam, 0, 0.36 + wh * 0.5, sz * (d / 2 + 0.01))); }
    for (const sx of [-1, 1]) g.add(box(0.1, 0.12, d + 0.04, beam, sx * (w / 2 + 0.01), 0.36 + wh, 0), box(0.1, 0.12, d + 0.04, beam, sx * (w / 2 + 0.01), 0.36 + wh * 0.5, 0));
    // door, steps, a lantern, the sign
    g.add(box(dw + 0.2, dh + 0.12, 0.12, beam, 0, 0.36 + dh / 2 + 0.04, fz + 0.02), box(dw, dh, 0.1, tm(big ? '#8a3a34' : '#9a6a40'), 0, 0.36 + dh / 2, fz + 0.06), sph(0.05, tm(GOLD), dw * 0.3, 0.36 + dh * 0.5, fz + 0.13, 6, 5));
    const win = (x, y, z, ry = 0, ww = 0.5, hh = 0.55) => { const fr = box(ww + 0.14, hh + 0.14, 0.08, beam, x, y, z), gl = box(ww, hh, 0.1, gm(GLASS_D), x, y, z), b1 = box(0.05, hh, 0.12, beam, x, y, z), b2 = box(ww, 0.05, 0.12, beam, x, y, z), sill = box(ww + 0.2, 0.07, 0.2, tm('#e87a8a'), x, y - hh / 2 - 0.08, z); for (const m of [fr, gl, b1, b2, sill]) { if (ry) { m.position.set(z * Math.sin(ry), m.position.y, 0); m.position.x = x; m.position.z = z; } g.add(m); } wins.push(gl); return gl; };
    const nx = big ? 2 : W >= 4 ? 1 : 1; for (let i = 1; i <= nx; i++) for (const sx of [-1, 1]) { win(sx * (dw / 2 + 0.25 + i * (w / 2 - dw / 2 - 0.3) / (nx + 0.35)), 0.36 + wh * 0.3 + 0.35, fz + 0.03); if (wh > 2.3) win(sx * (dw / 2 + 0.25 + i * (w / 2 - dw / 2 - 0.3) / (nx + 0.35)), 0.36 + wh * 0.78, fz + 0.03); }
    if (wh > 2.3) win(0, 0.36 + wh * 0.78, fz + 0.03); win(0, 0.36 + wh + rh * 0.38, fz + 0.03, 0, 0.4, 0.4); win(0, 0.36 + wh * 0.55, -fz - 0.03);
    for (const sx of [-1, 1]) { const sw = box(0.1, 0.55, 0.5, gm(GLASS_D), sx * (w / 2 + 0.03), 0.36 + wh * 0.55, 0); wins.push(sw); g.add(sw, box(0.08, 0.69, 0.64, beam, sx * (w / 2 + 0.01), 0.36 + wh * 0.55, 0)); }
    g.add(box(0.36, 0.9 + rh * 0.4, 0.36, tm('#c97a5a'), w * 0.25, 0.36 + wh + rh * 0.55, -d * 0.2), box(0.46, 0.12, 0.46, stone, w * 0.25, 0.36 + wh + rh * 0.75 + 0.45, -d * 0.2)); }
    { const dx = vb && (w * 1.0 >= 3) && (kind === 'guild') ? -0.68 * w / 5.5 : vb && kind === 'home' ? -0.62 : 0; g.add(box(dw + 0.7, 0.18, 0.5, stone, dx, 0.09, fz + 0.3), box(dw + 0.4, 0.18, 0.3, stone, dx, 0.27, fz + 0.2)); } // the steps up to the door
    const SIGN = { guild: '#ffd166', inn: '#ffb84a', smith: '#c9cfdc', store: '#8ff0b0' }; if (SIGN[kind]) { const sx = dw / 2 + 0.55; g.add(box(0.06, 0.06, 0.6, beam, sx, 0.36 + dh + 0.25, fz + 0.3), box(0.5, 0.42, 0.06, tm('#6b4630'), sx, 0.36 + dh - 0.02, fz + 0.5), box(0.36, 0.28, 0.08, tm(SIGN[kind]), sx, 0.36 + dh - 0.02, fz + 0.5)); }
    if (big) { for (const sx of [-1, 1]) { g.add(box(0.5, 1.5, 0.04, tm('#e2483f'), sx * (w / 2 - 0.55), 0.36 + wh * 0.72, fz + 0.09), box(0.26, 0.26, 0.05, tm(GOLD), sx * (w / 2 - 0.55), 0.36 + wh * 0.82, fz + 0.12), box(0.6, 0.08, 0.1, beam, sx * (w / 2 - 0.55), 0.36 + wh * 0.72 + 0.78, fz + 0.1)); }
      const crest = box(0.5, 0.5, 0.08, tm(GOLD), 0, 0.36 + dh + 0.5, fz + 0.1); crest.rotation.z = Math.PI / 4; g.add(crest, cyl(0.03, 0.03, 1.4, tm(IRON), 0, 0.36 + wh + rh + 0.8, fz - 0.2, 5)); const flag = box(0.7, 0.4, 0.02, tm('#e2483f'), 0.36, 0.36 + wh + rh + 1.25, fz - 0.2); g.add(flag); g.userData.flag = flag; }
    // the yard out front: from the props kit when it has loaded
    const pp = (name, x, z, ry = 0) => { const m = propPiece(name); if (!m) return false; m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); return true; }, hr = h2(o.x, o.y);
    if (kind === 'smith') { if (!pp('Anvil', -w / 2 + 0.45, fz + 0.8, 0.3)) g.add(box(0.7, 0.3, 0.4, tm(IRON), -w / 2 + 0.2, 0.5, fz + 0.75), box(0.3, 0.3, 0.3, tm('#4a4f60'), -w / 2 + 0.2, 0.2, fz + 0.75)); pp('WeaponStand', w / 2 - 0.5, fz + 0.6, -0.2); pp('Barrel', -w / 2 + 0.2, fz + 0.25); }
    else if (kind === 'inn') { if (!pp('Barrel', -w / 2 + 0.35, fz + 0.4)) for (const sx of [-1, 1]) g.add(cyl(0.22, 0.2, 0.5, tm('#a5754c'), sx * (w / 2 - 0.3), 0.25, fz + 0.45, 8)); else { pp('Barrel', -w / 2 + 0.8, fz + 0.35, 1); pp('Bench', w / 2 - 0.9, fz + 0.35); } }
    else if (kind === 'store') { if (!pp('Barrel_Apples', -w / 2 + 0.35, fz + 0.4)) for (const sx of [-1, 1]) g.add(cyl(0.22, 0.2, 0.5, tm('#a5754c'), sx * (w / 2 - 0.3), 0.25, fz + 0.45, 8)); else { pp('Crate_Wooden', w / 2 - 0.35, fz + 0.4, 0.2); pp('FarmCrate_Carrot', w / 2 - 0.9, fz + 0.3); } }
    else if (kind === 'guild') { pp('Dummy', w / 2 + 0.6, fz + 0.9, -0.4); pp('Shield_Wooden', -w / 2 - 0.3, fz + 0.2, 0.6); }
    else if (kind === 'home') { if (hr > 0.6) pp('Bucket_Wooden_1', w / 2 - 0.3, fz + 0.3); else if (hr > 0.3) pp('Crate_Wooden', -w / 2 + 0.3, fz + 0.35, hr * 3); else pp('Barrel', w / 2 - 0.25, fz + 0.3); }
  }
  g.rotation.y = [0, -Math.PI / 2, Math.PI, Math.PI / 2][face];
  let lit = null; g.userData.tick = t => { const n = G.clock && (G.clock.night || G.clock.t > 0.6); if (n !== lit) { lit = n; const m = gm(n ? GLASS_N : GLASS_D); for (const w of wins) w.material = m; } if (g.userData.flag) g.userData.flag.rotation.y = Math.sin(t * 2.2) * 0.35; };
  if (kind === 'guild' || kind === 'inn') g.userData.light = () => lit ? ['#ffc66a', 3.2, 1.3, 8] : null;
  return g;
}
export const STRUCT = {
  house, block: () => null,
  bldg(o, G) { return cityBuilding(o, G); },
  car(o) { const g = cityPiece('car/' + o.model, 0.95, o.hue || 0); if (g) { g.rotation.y = o.yaw || 0; if (o.mods) carMods(g, o.mods); } return g; },
  // a car that blew up: the same body, charred to near black, sat a little low on burst tyres
  wreck(o) { const g = cityPiece('car/' + o.model, 0.95, 0); if (!g) return null; g.rotation.y = o.yaw || 0; const m = g.children.find(q => q.isMesh); if (m) { m.material = wreckMat(m.material.map); m.position.y -= 0.06; m.rotation.z = 0.04; } return g; },
  tlight(o) { const g = cityPiece('roads/traffic-light', 5); if (g) g.rotation.y = ARM_ROT[o.face || 0]; return g; },
  furn(o,G) {
    if(G?.FLOOR===1&&G.P?.stats?.lostForest?.campaign&&hasStreetProp(o.kind)){
      return streetProp(o.kind,FACE_ROT[o.face||0],()=>bake(FURN[o.kind](o)));
    }
    const f = FURN[o.kind]; if (!f) return null; const g = bake(f(o)); g.rotation.y = FACE_ROT[o.face || 0]; return g; },
  lamppost(o, G) {
    if(o.city&&G.FLOOR===1&&G.P?.stats?.lostForest?.campaign){
      return streetProp('lamppost',FACE_ROT[o.face||0],()=>STRUCT.lamppost({...o,city:false},G));
    }
    if (o.city) { const g = cityPiece('roads/light-square', 5); if (g) { g.rotation.y = ARM_ROT[o.face || 0]; g.add(lampPool()); let lit = false; g.userData.tick = () => { lit = nightOf(G); }; g.userData.light = () => lit ? ['#e6eeff', 4.2, 2.7, 10] : null; return g; } }
    const head = box(0.26, 0.3, 0.26, gm('#fff1c0'), 0, 2.05, 0), g = grp(cyl(0.12, 0.16, 0.2, tm(STONE_D), 0, 0.1, 0, 6), cyl(0.045, 0.06, 1.9, tm(IRON), 0, 1.05, 0, 6), box(0.36, 0.06, 0.36, tm(IRON), 0, 1.88, 0), head, cone(0.3, 0.22, tm(IRON), 0, 2.32, 0, 4)); let lit = null;
    g.userData.tick = () => { const n = G.clock && (G.clock.night || G.clock.t > 0.6); if (n !== lit) { lit = n; head.material = gm(n ? '#ffe9a0' : '#cfd6e6'); } }; g.userData.light = () => lit ? ['#ffcf7a', 3.4, 2.0, 8] : null; return g; },
  stall(o) { if (o.truck) { const g = cityPiece('car/delivery', 0.95, o.v ? 2.2 : 4.4); if (g) { const aw = cityPiece('commercial/detail-awning-wide', 3); if (aw) { aw.position.set(0.72, 0.55, 0); aw.rotation.y = Math.PI / 2; g.add(aw); } g.rotation.y = o.v ? 0.4 : -0.3; return g; } }
    const kp = propPiece(o.v ? 'Stall_Cart_Empty' : 'Stall_Empty'); if (kp) { const g = grp(kp); for (const [nm, x, z] of o.v ? [['FarmCrate_Apple', -0.4, 0.05], ['FarmCrate_Carrot', 0.35, 0.05]] : [['FarmCrate_Apple', 0, 0.05]]) { const c = propPiece(nm); if (c) { c.position.set(x, 0.62, z); g.add(c); } } g.userData.kit = true; return g; }
    const c = o.v ? '#3f8fe0' : '#e2483f', g = grp(box(1.5, 0.12, 0.8, WOOD, 0, 0.75, 0), box(1.5, 0.7, 0.06, WOOD_D, 0, 0.38, -0.36)); for (const sx of [-1, 1]) g.add(box(0.08, 1.9, 0.08, WOOD_D, sx * 0.72, 0.95, 0.36), box(0.08, 1.9, 0.08, WOOD_D, sx * 0.72, 0.95, -0.36));
    for (let i = 0; i < 5; i++) { const st = box(0.34, 0.06, 1.1, tm(i % 2 ? '#fff6e6' : c), -0.68 + i * 0.34, 1.98, 0); st.rotation.x = 0.22; g.add(st); }
    for (let i = 0; i < 5; i++) g.add(sph(0.11, tm(['#ff6a5a', '#ffd166', '#8ff0b0', '#ffa24a', '#c99bff'][i]), -0.55 + i * 0.27, 0.9, (i % 2) * 0.2 - 0.05, 7, 5)); return g; },
  well(o) { if (o.fountain) { const stone = tm('#c9cfdb'), water = gm('#7fd4f0'), g = grp(cyl(1.5, 1.6, 0.45, stone, 0, 0.22, 0, 20), cyl(1.32, 1.32, 0.06, water, 0, 0.42, 0, 20), cyl(0.22, 0.32, 1.3, stone, 0, 0.9, 0, 10), cyl(0.7, 0.6, 0.16, stone, 0, 1.45, 0, 16), cyl(0.58, 0.58, 0.05, water, 0, 1.52, 0, 16), sph(0.16, water, 0, 1.75, 0, 10, 8));
    const jet = g.children[g.children.length - 1]; g.userData.tick = t => { jet.scale.y = 1 + Math.sin(t * 7) * 0.25; }; return g; }
    const g = grp(cyl(0.62, 0.66, 0.6, STONE_C, 0, 0.3, 0, 10), cyl(0.5, 0.5, 0.05, gm('#5fb7e8'), 0, 0.55, 0, 10), cone(0.85, 0.5, tm('#3f8fe0'), 0, 2.05, 0, 4)); for (const sx of [-1, 1]) g.add(box(0.09, 1.5, 0.09, WOOD_D, sx * 0.55, 1.05, 0)); g.add(cyl(0.05, 0.05, 1.2, WOOD, 0, 1.6, 0, 6)); g.children[g.children.length - 1].rotation.z = Math.PI / 2; g.add(box(0.2, 0.22, 0.2, WOOD, 0, 1.15, 0)); return g; },
  shrine(o, G) {
    if ((G.FLOOR || 1) === 1 && !G.P?.stats?.lostForest?.campaign) return modern.beacon(G);
    const col = G.FLOOR === 2 ? '#ffb347' : G.FLOOR === 5 ? '#ffd88a' : '#7be08f';
    const cry = mesh(new T.OctahedronGeometry(0.34, 0), gm(col, 0.92), 0, 1.75, 0); cry.scale.y = 1.7;
    const halo = mesh(new T.OctahedronGeometry(0.5, 0), gm(col, 0.22, true), 0, 1.75, 0); halo.scale.y = 1.7;
    const g = grp(cyl(1.05, 1.15, 0.18, STONE_C, 0, 0.09, 0, 10), cyl(0.8, 0.9, 0.18, STONE_L, 0, 0.27, 0, 10), cyl(0.36, 0.5, 0.7, STONE_C, 0, 0.7, 0, 6), cyl(0.5, 0.36, 0.12, STONE_L, 0, 1.1, 0, 6), cry, halo);
    for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.785; g.add(cyl(0.1, 0.13, 1.0, STONE_D, Math.cos(a) * 0.86, 0.68, Math.sin(a) * 0.86, 6)); g.add(sph(0.09, gm(col), Math.cos(a) * 0.86, 1.26, Math.sin(a) * 0.86, 8, 6)); }
    g.userData.tick = t => { cry.rotation.y = halo.rotation.y = t * 0.8; cry.position.y = halo.position.y = 1.75 + Math.sin(t * 1.6) * 0.09; };
    g.userData.light = () => [col, 5, 1.6, 9]; return g;
  },
  gate(o, G) {
    if ((G.FLOOR || 1) === 1 && !G.P?.stats?.lostForest?.campaign) return modern.gate(G);
    const g = grp(), col = G.FLOOR === 2 ? '#ffb347' : '#b9a0ff';
    for (const s of [-1, 1]) { g.add(box(0.5, 2.5, 0.55, STONE_C, s * 1.0, 1.25, 0)); g.add(box(0.62, 0.22, 0.66, STONE_L, s * 1.0, 0.11, 0)); g.add(box(0.6, 0.18, 0.64, STONE_L, s * 1.0, 2.5, 0)); g.add(box(0.1, 0.6, 0.02, gm(col), s * 1.0, 1.5, 0.29)); }
    g.add(box(2.9, 0.42, 0.6, STONE_D, 0, 2.82, 0)); g.add(box(1.2, 0.3, 0.5, STONE_C, 0, 3.15, 0)); g.add(rot(box(0.3, 0.3, 0.06, gm(col), 0, 2.82, 0.31), 0, 0, 0.785));
    const disc = mesh(new T.CircleGeometry(0.98, 24), gm(col, 0.5, true), 0, 1.38, 0); disc.scale.y = 1.25; disc.material.side = T.DoubleSide;
    const sw = mesh(new T.RingGeometry(0.3, 0.8, 20, 1, 0, 4.4), gm('#ffffff', 0.5, true), 0, 1.38, 0.02); sw.material.side = T.DoubleSide; g.add(disc, sw);
    g.userData.tick = t => { const on = G.gateOpen(); disc.visible = sw.visible = on; sw.rotation.z = -t * 2; disc.material.opacity = 0.4 + Math.sin(t * 3) * 0.12; };
    if(G.FLOOR===1)g.userData.portal=[disc,sw];
    g.userData.light = () => G.gateOpen() ? [col, 5, 1.4, 8] : null; return g;
  },
  bell(o, G) {
    if (G && (G.FLOOR || 1) === 1 && !G.P?.stats?.lostForest?.campaign) return modern.siren();
    const bell = grp(mesh(new T.LatheGeometry([[0, 0.42], [0.1, 0.4], [0.16, 0.3], [0.2, 0.12], [0.3, 0], [0.26, 0]].map(([x, y]) => new T.Vector2(x, y)), 12), tm(GOLD, { side: T.DoubleSide })), sph(0.06, IRON, 0, 0, 0, 8, 6)); bell.position.y = 1.15;
    const g = grp(box(0.14, 1.8, 0.14, WOOD_D, -0.5, 0.9, 0), box(0.14, 1.8, 0.14, WOOD_D, 0.5, 0.9, 0), box(1.3, 0.14, 0.18, WOOD, 0, 1.78, 0), box(0.3, 0.1, 0.3, STONE_C, -0.5, 0.05, 0), box(0.3, 0.1, 0.3, STONE_C, 0.5, 0.05, 0), cyl(0.015, 0.015, 0.25, IRON, 0, 1.65, 0, 4), bell);
    g.userData.tick = (t, ob) => { bell.rotation.z = t-(ob.rangAt??-10)<3 ? Math.sin(t * 14) * 0.35 : Math.sin(t * 1.2) * 0.03; }; return g;
  },
  qboard(o, G) {
    if (G && (G.FLOOR || 1) === 1 && !G.P?.stats?.lostForest?.campaign) return modern.kiosk();
    const g = grp(box(0.12, 1.7, 0.12, WOOD_D, -0.62, 0.85, 0), box(0.12, 1.7, 0.12, WOOD_D, 0.62, 0.85, 0), box(1.4, 0.95, 0.08, WOOD, 0, 1.15, 0), box(1.6, 0.1, 0.3, WOOD_D, 0, 1.72, 0), rot(box(1.6, 0.05, 0.4, '#8a3a34', 0, 1.8, 0.08), 0.35));
    for (const [x, y, c, a] of [[-0.4, 1.3, '#f2ecdc', 0.1], [0.05, 1.2, '#ffe9a8', -0.08], [0.42, 1.32, '#f2ecdc', 0.05], [-0.2, 0.95, '#d8eaff', -0.12], [0.3, 0.95, '#f2ecdc', 0.1]]) g.add(rot(box(0.3, 0.34, 0.01, c, x, y, 0.05), 0, 0, a));
    return g;
  },
  trial(o, G) {
    const col = G.FLOOR === 2 ? '#ff8a3a' : '#b47cff', rune = mesh(new T.RingGeometry(0.42, 0.52, 6), gm(col, 0.9), 0, 0.5, 0); rune.rotation.x = -Math.PI / 2;
    const g = grp(cyl(0.9, 1.0, 0.24, STONE_D, 0, 0.12, 0, 8), cyl(0.7, 0.78, 0.24, STONE_C, 0, 0.36, 0, 8), rune, cyl(0.08, 0.1, 0.8, STONE_L, 0, 0.88, 0, 5), mesh(new T.OctahedronGeometry(0.16, 0), gm(col), 0, 1.5, 0));
    g.userData.tick = t => { g.children[4].rotation.y = t; g.children[4].position.y = 1.5 + Math.sin(t * 2) * 0.06; rune.material.opacity = G.trial ? 0.6 + Math.sin(t * 4) * 0.4 : 0.5; }; return g;
  },
  pillar(o, G) {
    const col = G.FLOOR === 2 ? '#ff8a3a' : '#b47cff', lean = (h2(o.x, o.y) - 0.5) * 0.24;
    const st = flat(paint(place(warp(new T.BoxGeometry(0.62, 2.6, 0.46, 2, 4, 2), 0.16, o.k || 0), 0, 1.25, 0), (x, y, z, ny) => mixc(STONE_D, STONE_L, y / 2.6 * 0.6 + ny * 0.3 + 0.1)));
    const r1 = box(0.2, 0.05, 0.02, gm(col), 0, 1.75, 0.25), r2 = box(0.05, 0.5, 0.02, gm(col), 0, 1.5, 0.25), r3 = box(0.2, 0.05, 0.02, gm(col), 0, 1.25, 0.25);
    const g = grp(mesh(st, tm('#ffffff', { vertexColors: true }, SURF.rock)), r1, r2, r3); g.rotation.z = lean; g.userData.face = true;
    g.userData.tick = () => { const on = !!G.trial; r1.visible = r2.visible = r3.visible = true; r1.material = r2.material = r3.material = on ? gm(col) : gm('#4a5262'); }; return g;
  },
  cache(o, G) {
    const lid = grp(box(0.74, 0.16, 0.5, WOOD, 0, 0.08, -0.25), box(0.78, 0.06, 0.1, GOLD, 0, 0.08, -0.5)); lid.position.set(0, 0.42, 0.25);
    const g = grp(box(0.7, 0.42, 0.46, WOOD_D, 0, 0.21, 0), box(0.74, 0.08, 0.5, GOLD, 0, 0.38, 0), box(0.1, 0.14, 0.04, GOLD, 0, 0.3, 0.24), lid);
    g.userData.tick = () => { lid.rotation.x = G.cacheOpen(o) ? -1.2 : 0; }; return g;
  },
  vent() {
    const core = mesh(new T.CircleGeometry(0.3, 10), gm('#ff8a3a'), 0, 0.05, 0); core.rotation.x = -Math.PI / 2;
    const g = grp(core); for (let k = 0; k < 6; k++) { const a = k * 1.05; g.add(rot(box(0.3, 0.12, 0.22, '#2a2530', Math.cos(a) * 0.36, 0.05, Math.sin(a) * 0.36), 0, -a, 0.2)); }
    g.userData.tick = t => { core.material = gm(Math.sin(t * 3) > 0 ? '#ff8a3a' : '#ff6a2b'); }; g.userData.light = () => ['#ff6a2b', 3, 0.5, 6]; return g;
  },
  fire() {
    const fl = flame(1.5), g = grp(fl); fl.position.y = 0.08;
    for (let k = 0; k < 7; k++) { const a = k * 0.9; g.add(sph(0.11, STONE_C, Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42, 6, 5)); }
    for (let k = 0; k < 3; k++) g.add(rot(cyl(0.06, 0.06, 0.6, WOOD_D, 0, 0.1, 0, 6), 1.5708, k * 2.1, 0.25));
    g.userData.tick = (t, ob) => { fl.visible = ob.fuel > 0; fl.userData.flick(t + ob.x); };
    g.userData.light = (ob, t) => ob.fuel > 0 ? ['#ff8a3a', 9 + Math.sin(t * 11 + ob.x) * 1.2, 0.9, 13] : null; return g;
  },
  bed: () => grp(box(0.7, 0.1, 1.5, '#7a5a8a', 0, 0.06, 0), box(0.6, 0.12, 0.3, '#e8e0d0', 0, 0.12, -0.5), box(0.72, 0.14, 0.9, '#a8423a', 0, 0.1, 0.25)),
  grave: () => grp(box(0.5, 0.7, 0.14, STONE_C, 0, 0.35, 0), cyl(0.25, 0.25, 0.14, STONE_C, 0, 0.7, 0, 10).rotateX(1.5708), box(0.26, 0.05, 0.02, STONE_D, 0, 0.5, 0.08), box(0.05, 0.3, 0.02, STONE_D, 0, 0.5, 0.08), box(0.6, 0.08, 0.5, '#5a4a3a', 0, 0.03, 0.2)),
};
const post = (x, z, h = 1.7, c = WOOD_D) => box(0.16, h, 0.16, c, x, h / 2, z);
// built pieces sit on a tile: (0,0) is the tile's middle
export const PIECE = {
  floor: () => { const g = grp(box(1, 0.08, 1, WOOD, 0, 0.04, 0)); for (const x of [-0.25, 0.25]) g.add(box(0.02, 0.085, 1, WOOD_D, x, 0.04, 0)); return g; },
  sfloor: () => grp(box(1, 0.08, 1, STONE_C, 0, 0.04, 0), box(0.46, 0.09, 0.46, STONE_L, -0.25, 0.04, -0.25), box(0.46, 0.09, 0.46, STONE_L, 0.25, 0.04, 0.25)),
  path: () => { const g = grp(); for (const [x, z, s] of [[-0.22, -0.2, 0.26], [0.24, -0.26, 0.2], [0.1, 0.2, 0.28], [-0.3, 0.26, 0.18], [0.36, 0.1, 0.14]]) g.add(scl(cyl(s, s, 0.06, STONE_L, x, 0.03, z, 7), 1, 1, 0.8)); return g; },
  plot: (o, G) => { const g = grp(box(0.96, 0.1, 0.96, '#5a4030', 0, 0.05, 0)); for (const z of [-0.3, 0, 0.3]) g.add(box(0.9, 0.06, 0.16, '#6e5040', 0, 0.11, z)); const crop = grp(); crop.position.y = 0.12; g.add(crop); let st = -1;
    g.userData.tick = () => { const s = G.cropStage ? G.cropStage(o) : 0; if (s === st) return; st = s; crop.clear(); if (s >= 1) for (const [x, z] of [[-0.25, -0.25], [0.25, -0.2], [0, 0.25], [-0.3, 0.2], [0.3, 0.28]]) { crop.add(cone(0.08 + s * 0.04, 0.14 + s * 0.12, '#62b874', x, (0.14 + s * 0.12) / 2, z, 5)); if (s >= 3) crop.add(sph(0.06, '#e8455e', x + 0.06, 0.3, z + 0.05, 6, 5)); } }; return g; },
  bridge: () => { const g = grp(box(1, 0.1, 1, WOOD, 0, 0.1, 0)); for (const z of [-0.33, 0, 0.33]) g.add(box(1.02, 0.03, 0.02, WOOD_D, 0, 0.16, z)); for (const x of [-0.46, 0.46]) g.add(box(0.1, 0.5, 0.1, WOOD_D, x, -0.1, 0.4), box(0.1, 0.5, 0.1, WOOD_D, x, -0.1, -0.4)); return g; },
  wall: () => { const g = grp(box(1, 1.7, 1, WOOD, 0, 0.85, 0)); for (const y of [0.35, 0.85, 1.35]) g.add(box(1.02, 0.03, 1.02, WOOD_D, 0, y, 0)); g.add(box(1.04, 0.12, 1.04, WOOD_D, 0, 1.7, 0), box(1.04, 0.14, 1.04, WOOD_D, 0, 0.07, 0)); return g; },
  swall: () => { const g = grp(box(1, 1.7, 1, STONE_C, 0, 0.85, 0)); for (const [y, x] of [[0.3, 0.2], [0.72, -0.15], [1.14, 0.25], [1.5, -0.2]]) { g.add(box(1.02, 0.03, 1.02, STONE_D, 0, y, 0)); g.add(box(0.03, 0.4, 1.02, STONE_D, x, y + 0.2, 0)); } g.add(box(1.06, 0.14, 1.06, STONE_L, 0, 1.72, 0)); return g; },
  window: (o, G) => { const pane = box(0.5, 0.5, 1.02, gm('#bfe2f5', 0.55), 0, 1.05, 0), g = grp(box(1, 0.75, 1, WOOD, 0, 0.375, 0), box(1, 0.4, 1, WOOD, 0, 1.5, 0), box(0.25, 0.6, 1, WOOD, -0.375, 1.05, 0), box(0.25, 0.6, 1, WOOD, 0.375, 1.05, 0), pane, box(0.04, 0.5, 1.04, WOOD_D, 0, 1.05, 0), box(0.5, 0.04, 1.04, WOOD_D, 0, 1.05, 0), box(1.04, 0.12, 1.04, WOOD_D, 0, 1.7, 0));
    g.userData.tick = () => { pane.material = G.clock.night ? gm('#ffd27a', 0.95) : gm('#bfe2f5', 0.55); }; g.userData.light = () => G.clock.night ? ['#ffc878', 2.5, 1.05, 5] : null; return g; },
  door: () => { const leaf = grp(box(0.7, 1.4, 0.08, WOOD_L, 0.35, 0.7, 0), box(0.7, 0.06, 0.1, IRON, 0.35, 1.1, 0), box(0.7, 0.06, 0.1, IRON, 0.35, 0.35, 0), sph(0.05, GOLD, 0.58, 0.7, 0.07, 6, 5)); leaf.position.set(-0.35, 0, 0);
    const g = grp(post(-0.43, 0), post(0.43, 0), box(1.02, 0.28, 0.3, WOOD_D, 0, 1.58, 0), leaf); g.userData.tick = (t, ob) => { leaf.rotation.y += ((ob.open ? -1.5 : 0) - leaf.rotation.y) * 0.2; }; g.userData.span = true; return g; },
  fence: () => grp(box(0.12, 0.8, 0.12, WOOD_D, -0.42, 0.4, 0), box(0.12, 0.8, 0.12, WOOD_D, 0.42, 0.4, 0), box(1, 0.08, 0.06, WOOD, 0, 0.6, 0), box(1, 0.08, 0.06, WOOD, 0, 0.32, 0)),
  fgate: () => { const leaf = grp(box(0.8, 0.08, 0.05, WOOD_L, 0.4, 0.6, 0), box(0.8, 0.08, 0.05, WOOD_L, 0.4, 0.3, 0), rot(box(0.85, 0.06, 0.04, WOOD_L, 0.4, 0.45, 0), 0, 0, 0.36)); leaf.position.x = -0.4;
    const g = grp(box(0.14, 0.9, 0.14, WOOD_D, -0.44, 0.45, 0), box(0.14, 0.9, 0.14, WOOD_D, 0.44, 0.45, 0), leaf); g.userData.tick = (t, ob) => { leaf.rotation.y += ((ob.open ? -1.5 : 0) - leaf.rotation.y) * 0.2; }; g.userData.span = true; return g; },
  torch: () => { const fl = flame(0.8), g = grp(cyl(0.05, 0.07, 1.2, WOOD_D, 0, 0.6, 0, 6), cyl(0.1, 0.07, 0.14, IRON, 0, 1.24, 0, 6), fl); fl.position.y = 1.28; g.userData.tick = (t, ob) => fl.userData.flick(t + ob.x); g.userData.light = (ob, t) => ['#ffaa50', 6 + Math.sin(t * 11 + ob.x) * 0.8, 1.5, 9]; return g; },
  lamp: () => { const g = grp(cyl(0.05, 0.08, 1.5, IRON, 0, 0.75, 0, 6), box(0.3, 0.05, 0.3, IRON, 0, 1.5, 0), sph(0.15, gm('#cfe8ff'), 0, 1.68, 0, 10, 8), sph(0.24, gm('#aad7ff', 0.25, true), 0, 1.68, 0, 10, 8), cone(0.2, 0.14, IRON, 0, 1.9, 0, 4)); g.userData.light = () => ['#aad7ff', 7, 1.7, 12]; return g; },
  table: () => grp(box(0.9, 0.08, 0.7, WOOD_L, 0, 0.6, 0), post(-0.36, -0.26, 0.58), post(0.36, -0.26, 0.58), post(-0.36, 0.26, 0.58), post(0.36, 0.26, 0.58), cyl(0.07, 0.05, 0.12, '#d8d0c0', 0.2, 0.7, 0.05, 8), box(0.22, 0.03, 0.16, '#f2ecdc', -0.18, 0.66, -0.08)),
  chair: () => grp(box(0.42, 0.06, 0.42, WOOD_L, 0, 0.4, 0), box(0.42, 0.5, 0.06, WOOD, 0, 0.68, -0.18), post(-0.16, -0.16, 0.4), post(0.16, -0.16, 0.4), post(-0.16, 0.16, 0.4), post(0.16, 0.16, 0.4)),
  bench: () => grp(box(0.95, 0.08, 0.36, WOOD_L, 0, 0.4, 0), box(0.1, 0.4, 0.34, WOOD_D, -0.38, 0.2, 0), box(0.1, 0.4, 0.34, WOOD_D, 0.38, 0.2, 0)),
  hbed: () => grp(box(0.9, 0.24, 1.0, WOOD_D, 0, 0.14, 0), box(0.84, 0.14, 0.94, '#f0e8d8', 0, 0.32, 0), box(0.86, 0.16, 0.6, '#3f6fb8', 0, 0.35, 0.18), box(0.5, 0.12, 0.24, '#ffffff', 0, 0.42, -0.32), box(0.94, 0.6, 0.08, WOOD, 0, 0.44, -0.5)),
  chest: () => grp(box(0.74, 0.4, 0.5, WOOD_D, 0, 0.2, 0), ink(cyl(0.25, 0.25, 0.74, WOOD, 0, 0.4, 0, 10).rotateZ(1.5708), true), box(0.08, 0.5, 0.52, GOLD, -0.26, 0.26, 0), box(0.08, 0.5, 0.52, GOLD, 0.26, 0.26, 0), box(0.1, 0.12, 0.04, GOLD, 0, 0.36, 0.26)),
  furnace: () => { const glow = box(0.36, 0.26, 0.04, gm('#ff8a3a'), 0, 0.36, 0.46), g = grp(box(0.9, 0.9, 0.9, STONE_D, 0, 0.45, 0), box(0.96, 0.1, 0.96, STONE_L, 0, 0.92, 0), cyl(0.16, 0.2, 0.7, STONE_C, 0.2, 1.3, -0.2, 6), box(0.44, 0.34, 0.03, '#1a1418', 0, 0.36, 0.455), glow);
    g.userData.tick = (t, ob) => { glow.material = gm(ob.hot > 0 ? '#ffd23a' : Math.sin(t * 8 + ob.x) > 0 ? '#ff8a3a' : '#e8601e'); }; g.userData.light = ob => ['#ff8c32', ob.hot > 0 ? 7 : 4, 0.6, 7]; return g; },
  sign: () => grp(post(0, 0, 0.9), box(0.7, 0.4, 0.06, WOOD_L, 0, 0.95, 0.06), box(0.5, 0.03, 0.01, WOOD_D, 0, 1.02, 0.095), box(0.4, 0.03, 0.01, WOOD_D, 0, 0.9, 0.095)),
  plant: () => { const g = grp(cyl(0.18, 0.13, 0.26, '#b8602e', 0, 0.13, 0, 8)); for (let k = 0; k < 5; k++) { const a = k * 1.256; g.add(rot(scl(sph(0.13, '#55a868', Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12, 6, 5), 0.6, 1.5, 0.6), Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)); } g.add(sph(0.07, '#ff7aa8', 0, 0.62, 0, 6, 5)); return g; },
  shelf: () => { const g = grp(box(0.9, 1.4, 0.3, WOOD_D, 0, 0.7, -0.3)); for (const y of [0.35, 0.75, 1.15]) { g.add(box(0.86, 0.05, 0.34, WOOD_L, 0, y, -0.28)); for (let k = 0; k < 4; k++) g.add(box(0.1, 0.24, 0.2, ['#a8323a', '#3f6fb8', '#3f7a52', '#f29cc8'][(k + (y * 10 | 0)) % 4], -0.3 + k * 0.17, y + 0.15, -0.26)); } return g; },
  banner: () => grp(cyl(0.03, 0.03, 1.9, IRON, 0, 0.95, -0.4, 5), box(0.6, 0.04, 0.04, IRON, 0, 1.85, -0.4), box(0.5, 0.95, 0.02, CLOTH, 0, 1.34, -0.4), rot(box(0.2, 0.2, 0.025, GOLD, 0, 1.4, -0.4), 0, 0, 0.785)),
  pelt: () => grp(scl(cyl(0.45, 0.45, 0.03, '#8e9ab0', 0, 0.02, 0, 9), 1, 1, 1.35), scl(sph(0.16, '#8e9ab0', 0, 0.06, -0.62, 8, 6), 1, 0.5, 1)),
  trophyH: () => grp(box(0.5, 0.6, 0.06, WOOD_D, 0, 1.2, -0.44), sph(0.2, '#4f88bd', 0, 1.25, -0.3, 8, 6), sph(0.04, gm('#b6ffc4'), -0.07, 1.28, -0.13, 6, 4), sph(0.04, gm('#b6ffc4'), 0.07, 1.28, -0.13, 6, 4)),
  trophyS: () => grp(box(0.5, 0.6, 0.06, WOOD_D, 0, 1.2, -0.44), sph(0.18, '#5a4038', 0, 1.2, -0.28, 8, 6), rot(cyl(0.02, 0.04, 0.5, '#ff8a3a', -0.22, 1.5, -0.3, 5), 0, 0, 0.5), rot(cyl(0.02, 0.04, 0.5, '#ff8a3a', 0.22, 1.5, -0.3, 5), 0, 0, -0.5)),
  statue: () => grp(box(0.7, 0.3, 0.7, STONE_D, 0, 0.15, 0), cyl(0.18, 0.24, 0.9, STONE_C, 0, 0.75, 0, 8), sph(0.19, STONE_L, 0, 1.38, 0, 10, 8), rot(box(0.06, 1.2, 0.06, STONE_L, 0.3, 0.95, 0.1), 0, 0, -0.15), box(0.6, 0.16, 0.3, STONE_C, 0, 1.08, 0)),
};
export function buildStruct(o, G) {
  const f = o.piece ? PIECE[o.piece] || (() => grp(box(0.6, 0.6, 0.6, WOOD, 0, 0.3, 0))) : STRUCT[o.type];
  if (!f) return null; const g = f(o, G); if (!g) return null;
  if(G?.FLOOR===1 && G.P?.stats?.lostForest?.campaign && ['gate','bell','shrine','qboard'].includes(o.type)){
    import('./vigil.js').then(m=>m.installVigil(g,o.type,G)).catch(()=>{/* The working timber and stone models stay in place. */});
  }
  g.traverse(m => { if (m.isMesh && !m.material.isMeshBasicMaterial) { m.castShadow = true; m.receiveShadow = true; } }); return g;
}

/* ---------- creatures ---------- */
// each returns { root, mats, tick(e, dt, t, sp) }. They face +z.
function kit() { const mats = []; return { mats, c: (color, o) => { const m = new T.MeshToonMaterial({ color, gradientMap: GRAD, ...o }); mats.push(m); return m; } }; }
const eye = (x, y, z, r = 0.05, col = '#141a2a') => sph(r, gm(col), x, y, z, 8, 6);
function leg(mat, len, r, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); const m = mesh(geo(`leg${len},${r}`, () => mergeGeometries([new T.CylinderGeometry(r * 1.75, r * 0.95, len * 0.5, 7).translate(0, -len * 0.25, 0), new T.CylinderGeometry(r * 0.95, r * 0.75, len * 0.5, 7).translate(0, -len * 0.75, 0), new T.SphereGeometry(r * 1.15, 7, 5).scale(1, 0.7, 1.25).translate(0, -len + r * 0.5, r * 0.3)])), mat); g.add(ink(m, true)); return g; }
/* Great monsters. Each is built from jointed parts and poses itself from the fight: `e.state` is idle, wind, act,
   rec or roar, `e.mv` names the move, and `e.st / e.sd` say how far through it is. `e.stag` is a broken poise. */
const easeK = x => x * x * (3 - 2 * x), prog = e => e.sd ? clamp01(1 - Math.max(0, e.st) / e.sd) : 0, clamp01 = x => Math.max(0, Math.min(1, x));
function settle(o, k, x, y = 0, z = 0) { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; }
export const CREATURE = {
  /* The red oni: twice a man's height, horned and tusked, in an indigo wrap, with an iron-studded club. */
  oni() {
    const k = kit(), sk = k.c('#5a1e1b'), lt = k.c('#74312a'), dk = k.c('#220909'), cloth = k.c('#14131b'), bone = k.c('#b5a995'), rope = k.c('#4a4136'), paper = k.c('#a39a8b', { side: T.DoubleSide }), hair = k.c('#1d1620'), iron = k.c('#3a3d48'), wood = k.c('#4a3328');
    const mkLeg = s => { const g = grp(ink(cyl(0.21, 0.17, 0.6, sk, 0, -0.3, 0, 9)), ink(cyl(0.17, 0.13, 0.55, sk, 0, -0.84, 0, 9)), ink(scl(sph(0.17, dk, 0, -1.1, 0.1, 8, 6), 1.05, 0.6, 1.7)), cyl(0.18, 0.18, 0.08, iron, 0, -0.98, 0, 9)); g.position.set(s * 0.27, 1.2, 0); return g; };
    const legL = mkLeg(1), legR = mkLeg(-1);
    const mkArm = s => { const fore = grp(ink(cyl(0.16, 0.2, 0.56, sk, 0, -0.28, 0, 9)), ink(sph(0.21, sk, 0, -0.62, 0, 9, 7)), cyl(0.21, 0.21, 0.1, iron, 0, -0.42, 0, 9)); fore.position.y = -0.62;
      const g = grp(ink(sph(0.26, sk, 0, 0, 0, 10, 8)), ink(cyl(0.2, 0.16, 0.6, sk, 0, -0.32, 0, 9)), fore); g.position.set(s * 0.78, 0.92, 0); g.userData.fore = fore; return g; };
    const armL = mkArm(1), armR = mkArm(-1);
    /* the club: an eight-sided iron-bound bat, studs in rings */
    const club = grp(ink(cyl(0.17, 0.08, 1.5, wood, 0, 0.62, 0, 8)), cyl(0.05, 0.06, 0.3, iron, 0, -0.2, 0, 8), sph(0.08, iron, 0, -0.36, 0, 8, 6));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + r * 0.5, y = 0.5 + r * 0.26, w = 0.115 + r * 0.016; club.add(rot(cone(0.035, 0.1, iron, Math.cos(a) * w, y, Math.sin(a) * w, 5), 0, -a, -Math.PI / 2)); }
    club.position.set(0, -0.62, 0.04); club.rotation.x = Math.PI / 2 - 0.25; armR.userData.fore.add(club);
    const head = grp(ink(sph(0.37, sk, 0, 0, 0, 14, 10)), ink(scl(sph(0.3, sk, 0, -0.2, 0.1, 12, 8), 1.05, 0.8, 1)), scl(sph(0.42, hair, 0, 0.06, -0.14, 12, 9), 1.1, 1.05, 0.95), scl(sph(0.3, hair, 0, -0.3, -0.3, 10, 8), 1.2, 1.6, 0.7),
      sph(0.075, gm('#080203'), -0.14, 0.04, 0.3, 7, 6), sph(0.075, gm('#080203'), 0.14, 0.04, 0.3, 7, 6), eye(-0.14, 0.035, 0.36, 0.02, '#ff5a2a'), eye(0.14, 0.035, 0.36, 0.02, '#ff5a2a'),
      rot(box(0.26, 0.1, 0.12, sk, -0.15, 0.13, 0.31), 0, 0, -0.4), rot(box(0.26, 0.1, 0.12, sk, 0.15, 0.13, 0.31), 0, 0, 0.4), scl(sph(0.09, dk, 0, -0.06, 0.37, 8, 6), 1.2, 0.8, 0.8), box(0.38, 0.17, 0.08, gm('#070203'), 0, -0.27, 0.34));
    for (let i = 0; i < 6; i++) head.add(rot(cone(0.022, 0.07, bone, -0.14 + i * 0.056, -0.21, 0.385, 4), Math.PI, 0, 0), cone(0.02, 0.06, bone, -0.125 + i * 0.05, -0.33, 0.385, 4));
    for (const s of [-1, 1]) { head.add(rot(ink(s > 0 ? cone(0.085, 0.64, bone, s * 0.2, 0.56, 0.08, 7) : cyl(0.05, 0.08, 0.2, bone, s * 0.2, 0.36, 0.08, 7), true), 0.15, 0, s * -0.28)); head.add(rot(cone(0.05, 0.3, bone, s * 0.17, -0.2, 0.37, 5), 0.2, 0, s * 0.2)); }
    head.position.set(0, 1.2, 0.2);
    const torso = grp(ink(scl(sph(0.62, sk, 0, 0.6, 0, 14, 10), 1.15, 1.0, 0.85)), scl(sph(0.5, lt, 0, 0.22, 0.12, 12, 9), 1.05, 0.9, 0.85), ink(scl(sph(0.3, sk, -0.3, 0.72, 0.3, 9, 7), 1.1, 0.8, 0.6)), ink(scl(sph(0.3, sk, 0.3, 0.72, 0.3, 9, 7), 1.1, 0.8, 0.6)),
      rot(box(0.1, 1.5, 0.05, cloth, 0, 0.55, 0.0), 0, 0, 0.72), cyl(0.26, 0.26, 0.5, hair, 0.3, 0.75, -0.5, 8), armL, armR, head); torso.position.y = 1.32;
    const wrap = grp(ink(cyl(0.5, 0.58, 0.5, cloth, 0, 1.2, 0, 10)), cyl(0.52, 0.52, 0.1, bone, 0, 1.42, 0, 10), box(0.34, 0.6, 0.05, cloth, 0, 0.92, 0.5), box(0.34, 0.5, 0.05, cloth, 0, 0.95, -0.5));
    /* what it has been through: a sacred rope it has broken out of, a chain still on one wrist, arrows left in its back, old cuts */
    { const r = new T.Mesh(new T.TorusGeometry(0.57, 0.06, 6, 14), rope); r.rotation.x = Math.PI / 2; r.position.y = 1.5; wrap.add(r); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; wrap.add(rot(box(0.1, 0.3, 0.01, paper, Math.sin(a) * 0.62, 1.3, Math.cos(a) * 0.62), 0, a, (i % 2 ? 0.12 : -0.1))); }
      for (const [x, y, rz] of [[-0.25, 0.95, 0.5], [0.12, 0.6, -0.3], [0.34, 0.9, 0.25]]) torso.add(rot(box(0.34, 0.025, 0.02, lt, x, y, 0.5 - Math.abs(x) * 0.25), 0, 0, rz));
      for (const [x, y, rx, rz] of [[-0.25, 0.95, -1.05, 0.2], [0.18, 1.05, -0.8, -0.25], [0.05, 0.65, -1.3, 0.05]]) { const ar = grp(cyl(0.014, 0.014, 0.7, wood, 0, 0.35, 0, 4), box(0.07, 0.14, 0.005, paper, 0, 0.62, 0), box(0.005, 0.14, 0.07, paper, 0, 0.62, 0)); ar.position.set(x, y, -0.45); ar.rotation.set(rx, 0, rz); torso.add(ar); }
      const chain = grp(); for (let i = 0; i < 6; i++) { const l = new T.Mesh(new T.TorusGeometry(0.05, 0.014, 4, 7), iron); l.position.y = -i * 0.085; l.rotation.y = i % 2 ? Math.PI / 2 : 0; chain.add(l); } chain.position.set(0.12, -0.46, 0); armL.userData.fore.add(chain); armL.userData.chain = chain;
      for (const s of [-1, 1]) wrap.add(grp(scl(sph(0.1, bone, s * 0.56, 1.22, 0.16, 7, 6), 0.9, 1, 1), sph(0.028, gm('#070203'), s * 0.6, 1.24, 0.24, 5, 4), sph(0.028, gm('#070203'), s * 0.53, 1.24, 0.25, 5, 4))); }
    const body = grp(legL, legR, wrap, torso), root = grp(body);
    return { root, mats: k.mats, tick(e, dt, t, sp) {
      if (armL.userData.chain) armL.userData.chain.rotation.x = -armL.rotation.x - armL.userData.fore.rotation.x + Math.sin(t * 3) * 0.08;
      const kq = Math.min(1, dt * 16), k = easeK(prog(e)), walk = e.state === 'idle' ? Math.min(1, sp * 0.6) : 0, ph = (e.walk || 0) * 1.3, br = Math.sin(t * 1.6) * 0.03;
      let tx = 0.26 + br, ty = 0, cy = 0, rx = -0.15 + Math.sin(ph) * 0.35 * walk, rz = -0.18, rf = -0.35, lx = -Math.sin(ph) * 0.35 * walk, lz = 0.18, lf = -0.25, hx = 0, fast = kq;
      if (e.stag > 0) { tx = 0.8; cy = -0.4; hx = 0.45; rx = 0.5; lx = 0.5; rf = -0.2; }
      else if (e.state === 'roar') { tx = -0.4; hx = -0.5; rx = lx = -0.7; rz = -1.0; lz = 1.0; rf = lf = -1.2; cy = -0.08 + Math.sin(t * 40) * 0.015; }
      else if (e.mv === 'smash') { if (e.state === 'wind') { rx = lx = -2.9 * k; tx = -0.3 * k; rf = -0.5; lf = -0.9; lz = -0.35 * k; } else if (e.state === 'act') { rx = lx = 0.55; tx = 0.7; cy = -0.25; rf = -0.1; lz = -0.35; fast = 1; } else { rx = lx = 0.55 * (1 - k); tx = 0.7 * (1 - k) + 0.1; cy = -0.25 * (1 - k); } }
      else if (e.mv === 'sweep') { if (e.state === 'wind') { ty = -1.25 * k; rx = -1.35 * k; rz = -1.1 * k; rf = -0.3; } else if (e.state === 'act') { ty = -1.25 + 2.7 * prog(e); rx = -1.4; rz = -1.2; rf = -0.15; fast = 1; } else { ty = 1.45 * (1 - k); rx = -1.4 * (1 - k); rz = -1.2 * (1 - k) - 0.18; } }
      else if (e.mv === 'leap') { if (e.state === 'wind') { cy = -0.5 * k; tx = 0.5 * k; rx = lx = 0.6 * k; } else if (e.state === 'act') { rx = lx = -2.7; tx = -0.2; legL.rotation.x = -0.9; legR.rotation.x = -0.5; } else { cy = -0.45 * (1 - k); tx = 0.6 * (1 - k) + 0.1; rx = lx = 0.5 * (1 - k); } }
      if (!(e.mv === 'leap' && e.state === 'act')) { settle(legL, kq, Math.sin(ph) * 0.5 * walk - cy * 0.9, 0, 0); settle(legR, kq, -Math.sin(ph) * 0.5 * walk - cy * 0.9, 0, 0); }
      settle(torso, fast, tx, ty, 0); settle(armR, fast, rx, 0, rz); settle(armL, fast, lx, 0, lz); settle(armR.userData.fore, fast, rf, 0, 0); settle(armL.userData.fore, fast, lf, 0, 0); settle(head, kq, hx - tx * 0.5, -ty * 0.5, 0);
      body.position.y += (cy * 1.0 + Math.abs(Math.sin(ph)) * 0.05 * walk - body.position.y) * kq; root.rotation.z = e.hit > 0 ? Math.sin(t * 60) * 0.03 : 0; } };
  },
  /* The Glassback: a low, heavy thing on four legs, slate-skinned, with the breach grown out of its spine as blades of glass. */
  glassback() {
    const k = kit(), sl = k.c('#1b212b'), bl = k.c('#28313e'), dk = k.c('#090c11'), glass = gm('#8ff6ff', 0.85), core = gm('#e8fdff'), spine = grp();
    spine.add(ink(scl(sph(0.75, sl, 0, 0, 0, 14, 10), 1.0, 0.85, 1.65)), ink(scl(sph(0.7, sl, 0, 0.02, 0.78, 12, 9), 1.0, 0.95, 0.9)), ink(scl(sph(0.66, sl, 0, -0.04, -0.85, 12, 9), 0.95, 0.85, 0.95)), scl(sph(0.6, bl, 0, -0.28, 0.1, 12, 8), 0.9, 0.6, 1.7));
    const blades = []; for (let i = 0; i < 17; i++) { const z = 1.05 - i * 0.14 + (i % 3) * 0.03, side = ((i * 7) % 5 - 2) * 0.13, h = 0.5 + ((i * 13) % 7) * 0.11, b = grp(cone(0.09 + (i % 3) * 0.02, h, glass, 0, h / 2, 0, 4), cone(0.035, h * 0.7, core, 0, h * 0.4, 0, 4)); b.position.set(side, 0.52 - Math.abs(side) * 0.5, z); b.rotation.set(-0.35 - (i % 4) * 0.08, i * 1.3, side * -1.2); spine.add(b); blades.push(b); }
    const head = grp(ink(scl(sph(0.42, sl, 0, 0, 0.1, 12, 9), 0.95, 0.8, 1.35)), ink(scl(sph(0.3, dk, 0, -0.2, 0.36, 10, 7), 0.85, 0.5, 1.3)), rot(cone(0.08, 0.5, glass, 0, 0.28, 0.42, 4), 0.9, 0, 0), rot(cone(0.06, 0.34, glass, 0, 0.3, 0.12, 4), 0.5, 0, 0));
    for (const s of [-1, 1]) { head.add(eye(s * 0.24, 0.08, 0.42, 0.05, '#e8fdff'), eye(s * 0.3, 0.14, 0.24, 0.035, '#8ff6ff')); for (let i = 0; i < 4; i++) head.add(rot(cone(0.03, 0.12, k.c('#e8e2d6'), s * 0.14, -0.26, 0.3 + i * 0.12, 4), Math.PI, 0, 0)); }
    /* too many eyes, and a lower jaw that hangs split with glass needles in it */
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) head.add(eye(s * (0.2 + i * 0.05), 0.2 - i * 0.02, 0.3 - i * 0.14, 0.022, '#c8fbff'));
    const jaw = grp(ink(scl(sph(0.26, dk, 0, 0, 0.3, 9, 6), 0.8, 0.32, 1.35))); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) jaw.add(cone(0.018, 0.2 - (i % 2) * 0.07, glass, s * 0.13, 0.12, 0.18 + i * 0.1, 4)); jaw.position.set(0, -0.3, 0.06); jaw.rotation.x = 0.3; head.add(jaw);
    /* the breach shows through its hide in cracks along the ribs */
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = 0.9 - i * 0.3, a = 0.5 + (i % 3) * 0.22, c2 = rot(box(0.02, 0.36 + (i % 2) * 0.2, 0.03, core, s * Math.cos(a - 0.4) * 0.73, Math.sin(a - 0.4) * 0.55 - 0.05, z), 0.5 * (i % 2 ? 1 : -1), 0, s * (a - 1.2)); spine.add(c2); }
    const neck = grp(ink(rot(cyl(0.34, 0.42, 0.6, sl, 0, 0, 0.25, 9), 1.2)), head); head.position.set(0, -0.1, 0.62); neck.position.set(0, 0.1, 1.25); spine.add(neck);
    const tail = grp(ink(rot(cyl(0.22, 0.3, 0.7, sl, 0, 0, -0.35, 8), 1.57)), ink(rot(cyl(0.13, 0.22, 0.7, sl, 0, 0, -1.0, 8), 1.57)), rot(cone(0.2, 0.5, glass, 0, 0, -1.55, 4), -1.57), rot(cone(0.2, 0.3, glass, 0, 0, -1.2, 4), 1.57), cone(0.1, 0.4, glass, 0, 0.2, -1.36, 4), rot(cone(0.1, 0.4, glass, 0.2, 0, -1.36, 4), 0, 0, -1.57), rot(cone(0.1, 0.4, glass, -0.2, 0, -1.36, 4), 0, 0, 1.57)); tail.position.set(0, 0.05, -1.3); spine.add(tail);
    spine.position.y = 1.3;
    const legs = [leg(sl, 1.3, 0.24, -0.55, 1.32, 0.8), leg(sl, 1.3, 0.24, 0.55, 1.32, 0.8), leg(sl, 1.3, 0.26, -0.52, 1.32, -0.85), leg(sl, 1.3, 0.26, 0.52, 1.32, -0.85)]; for (const g of legs) for (const s of [-1, 0, 1]) g.add(rot(cone(0.04, 0.16, k.c('#e8e2d6'), s * 0.09, -1.26, 0.24, 4), 1.9, 0, 0));
    const body = grp(spine, ...legs), root = grp(body);
    return { root, mats: k.mats, tick(e, dt, t, sp) {
      const kq = Math.min(1, dt * 14), k = easeK(prog(e)), run = e.mv === 'charge' && e.state === 'act', ph = (e.walk || 0) * (run ? 1 : 1.2), amp = run ? 0.8 : e.state === 'idle' ? Math.min(0.5, sp * 0.3) : 0;
      let sx = 0, sy = Math.sin(t * 1.4) * 0.03, hx = Math.sin(t * 0.9) * 0.06, ty = Math.sin(t * 1.7) * 0.25, bs = 1, spin = 0;
      if (e.stag > 0) { sy = -0.5; hx = 0.7; ty = 0; bs = 0.7; }
      else if (e.state === 'roar') { sx = -0.25; hx = -0.6; bs = 1.5 + Math.sin(t * 30) * 0.1; }
      else if (e.mv === 'charge') { if (e.state === 'wind') { sx = 0.14 * k; hx = 0.5 * k; legs[0].rotation.x = Math.sin(t * 22) * 0.5; } else if (e.state === 'act') { sx = 0.1; hx = 0.55; } }
      else if (e.mv === 'volley') { if (e.state === 'wind') { sy = 0.16 * k; sx = -0.16 * k; bs = 1 + 0.7 * k; hx = 0.3 * k; } else if (e.state === 'act') bs = 0.45; else bs = 0.45 + 0.55 * k; }
      else if (e.mv === 'tail') { if (e.state === 'wind') ty = -1.3 * k; else if (e.state === 'act') { spin = prog(e) * Math.PI * 2; ty = 1.0; } }
      legs.forEach((g, i) => { if (e.stag > 0) settle(g, kq, i < 2 ? -0.5 : 0.5, 0, (i % 2 ? -1 : 1) * 0.35); else if (!(e.mv === 'charge' && e.state === 'wind' && i === 0)) settle(g, run ? 1 : kq, Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * amp, 0, 0); });
      settle(jaw, kq, e.state === 'roar' ? 1.0 : e.state === 'wind' ? 0.7 : 0.3 + Math.sin(t * 2.2) * 0.06, 0, 0); settle(spine, kq, sx, 0, 0); spine.position.y += (1.3 + sy + Math.abs(Math.sin(ph)) * amp * 0.08 - spine.position.y) * kq; settle(neck, kq, hx, 0, 0); settle(tail, e.state === 'act' ? 1 : kq, 0, ty, 0); body.rotation.y = spin;
      for (let i = 0; i < blades.length; i++) { const s = bs * (1 + Math.sin(t * 3 + i) * 0.04); blades[i].scale.y += (s - blades[i].scale.y) * Math.min(1, dt * 12); }
      root.rotation.z = e.hit > 0 ? Math.sin(t * 60) * 0.025 : 0; } };
  },
  /* The Hunter of the night you arrived: taller than a doorway, robed in dark, a stag's skull for a face, arms that reach the ground. */
  hunter() {
    const k = kit(), o = { transparent: true, opacity: 0.94, side: T.DoubleSide }, cl = k.c('#15131f', o), dk = k.c('#0a0910', o), bone = k.c('#e6dfd0'), glow = '#d8f0ff';
    const robe = ink(mesh(new T.LatheGeometry([[0.02, 3.1], [0.26, 3.05], [0.42, 2.8], [0.36, 2.5], [0.3, 2.3], [0.5, 2.0], [0.56, 1.3], [0.7, 0.6], [0.95, 0.05]].map(([x, y]) => new T.Vector2(x, y)), 14), cl));
    { const p = robe.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.2) p.setY(i, 0.02 + ((i * 7) % 5) * 0.12); robe.geometry.computeVertexNormals(); }
    const skull = grp(ink(scl(sph(0.2, bone, 0, 0, 0, 10, 8), 0.85, 0.95, 1.15)), ink(scl(sph(0.13, bone, 0, -0.12, 0.26, 8, 6), 0.75, 0.7, 1.7)), sph(0.06, gm('#05060a'), -0.09, 0.02, 0.15, 6, 5), sph(0.06, gm('#05060a'), 0.09, 0.02, 0.15, 6, 5), eye(-0.09, 0.02, 0.17, 0.025, glow), eye(0.09, 0.02, 0.17, 0.025, glow));
    for (const s of [-1, 1]) { const a = grp(cyl(0.025, 0.045, 0.9, bone, 0, 0.45, 0, 5)); for (const [y, l2, r2] of [[0.3, 0.42, 1], [0.55, 0.4, -0.9], [0.8, 0.32, 0.8]]) a.add(rot(cyl(0.012, 0.03, l2, bone, Math.sin(r2) * l2 * 0.45 * s, y + Math.cos(r2) * l2 * 0.45, 0.02, 4), 0.2, 0, -r2 * s)); a.position.set(s * 0.1, 0.16, -0.05); a.rotation.z = s * -0.5; skull.add(a); }
    skull.position.set(0, 2.82, 0.2); skull.rotation.x = 0.25;
    const arms = []; for (const s of [-1, 1]) { const hand = grp(sph(0.09, dk, 0, 0, 0, 7, 5)); for (let i = -1; i <= 1; i++) hand.add(rot(cone(0.022, 0.34, bone, i * 0.06, -0.2, 0.03, 4), Math.PI, 0, i * 0.25)); hand.position.y = -2.0; const a = grp(ink(cyl(0.09, 0.06, 1.05, cl, 0, -0.5, 0, 6)), ink(cyl(0.06, 0.045, 1.0, cl, 0, -1.5, 0, 6)), hand); a.position.set(s * 0.44, 2.6, 0.05); a.rotation.set(-0.25, 0, s * 0.12); arms.push(a); }
    const root = grp(robe, sph(0.3, gm('#020308'), 0, 2.74, 0.12, 10, 8), skull, ...arms);
    return { root, mats: k.mats, tick(e, dt, t, sp) { const go = Math.min(1, sp * 0.4); root.position.y = 0.06 + Math.sin(t * 1.3) * 0.06; robe.rotation.y = Math.sin(t * 0.6) * 0.2; root.rotation.x = 0.1 + go * 0.2; skull.rotation.y = Math.sin(t * 0.8) * 0.25; skull.rotation.z = Math.sin(t * 0.5) * 0.12;
      arms.forEach((a, i) => { a.rotation.x = -0.25 - go * 0.9 + Math.sin(t * 1.5 + i * 2.2) * 0.18; a.rotation.z = (i ? -1 : 1) * (0.12 + Math.sin(t * 1.1 + i) * 0.06); }); } };
  },
  slime(tint = '#5fd6c4') {
    const k = kit(), body = ink(mesh(geo('slime', () => { const g = new T.SphereGeometry(0.5, 18, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.18) p.setY(i, -0.18 - (y + 0.18) * 0.12); else p.setY(i, y * (1 - Math.max(0, y) * 0.25)); } g.translate(0, 0.2, 0); g.computeVertexNormals(); return g; }), k.c(tint, { transparent: true, opacity: 0.9 })));
    const root = grp(body, scl(sph(0.09, gm('#ffffff', 0.75), -0.17, 0.5, 0.22, 8, 6), 1.4, 0.7, 1), scl(eye(-0.15, 0.27, 0.475, 0.06), 0.8, 1.35, 0.4), scl(eye(0.15, 0.27, 0.475, 0.06), 0.8, 1.35, 0.4), sph(0.02, gm('#ffffff'), -0.135, 0.31, 0.5, 5, 4), sph(0.02, gm('#ffffff'), 0.165, 0.31, 0.5, 5, 4), scl(sph(0.05, gm('#ff9aa8', 0.85), -0.29, 0.15, 0.42, 6, 4), 1.3, 0.7, 0.4), scl(sph(0.05, gm('#ff9aa8', 0.85), 0.29, 0.15, 0.42, 6, 4), 1.3, 0.7, 0.4));
    return { root, mats: k.mats, tick(e, dt, t) { const air = e.air > 0 ? Math.sin((0.35 - e.air) / 0.35 * Math.PI) : 0, tell = e.air <= 0 && e.hop < 0.3 && e.aim ? 1 - e.hop / 0.3 : 0, sq = 1 + Math.sin(e.t * 6) * 0.05 - tell * 0.3 + air * 0.25; root.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); root.position.y = air * 0.55; } };
  },
  hare() {
    const k = kit(), w = k.c('#f4f7fb'), body = ink(scl(sph(0.26, w, 0, 0.3, 0), 0.85, 0.9, 1.25)), head = ink(sph(0.19, w, 0, 0.52, 0.28)), ears = grp();
    for (const s of [-1, 1]) { const e = ink(scl(sph(0.1, w, 0, 0.26, 0, 8, 6), 0.45, 2.6, 0.3), true); const eg = grp(e, scl(sph(0.09, gm('#f29bb0'), 0, 0.26, 0.02, 8, 6), 0.26, 2.1, 0.2)); eg.position.set(s * 0.09, 0.62, 0.22); eg.rotation.set(-0.25, 0, s * -0.2); ears.add(eg); }
    const root = grp(body, head, ears, sph(0.09, w, 0, 0.32, -0.33, 8, 6), eye(-0.12, 0.56, 0.42, 0.035), eye(0.12, 0.56, 0.42, 0.035), sph(0.025, gm('#f29bb0'), 0, 0.5, 0.47, 6, 4), scl(sph(0.08, w, -0.13, 0.08, 0.12, 6, 5), 0.8, 0.7, 1.8), scl(sph(0.08, w, 0.13, 0.08, 0.12, 6, 5), 0.8, 0.7, 1.8));
    return { root, mats: k.mats, tick(e, dt, t, sp) { const hop = e.air > 0 ? Math.abs(Math.sin(e.air * 12)) : sp > 0.3 ? Math.abs(Math.sin(t * 12)) : 0; root.position.y = hop * 0.32; root.rotation.x = -hop * 0.25; ears.children.forEach((g, i) => { g.rotation.x = -0.25 - hop * 0.5 + Math.sin(t * 2 + i) * 0.05; }); } };
  },
  wolf(tint = '#6f7b92', belly = '#a9b4c8') {
    const k = kit(), d = k.c(tint), l = k.c(belly), dk = k.c('#3b4456'), spine = new T.Group();
    spine.add(ink(scl(sph(0.3, d, 0, 0.72, 0.28), 1, 1.05, 1.25)), ink(scl(sph(0.26, d, 0, 0.7, -0.3), 0.95, 0.95, 1.4)), scl(sph(0.2, l, 0, 0.6, 0.3), 0.9, 0.8, 1.2));
    const head = grp(ink(sph(0.22, d, 0, 0, 0)), ink(scl(sph(0.13, l, 0, -0.05, 0.24), 0.8, 0.72, 1.9)), sph(0.045, gm('#1b1e2e'), 0, -0.02, 0.48, 6, 4), eye(-0.1, 0.07, 0.17, 0.042, '#ff5a6b'), eye(0.1, 0.07, 0.17, 0.042, '#ff5a6b'), scl(sph(0.2, l, 0, -0.1, -0.02, 8, 6), 1.25, 0.8, 0.9));
    for (const s of [-1, 1]) head.add(rot(ink(cone(0.09, 0.3, dk, s * 0.13, 0.26, -0.04, 4), true), -0.15, 0, s * -0.22));
    head.position.set(0, 0.98, 0.62); spine.add(head);
    const tail = grp(rot(ink(cone(0.11, 0.6, d, 0, 0, -0.28, 6)), -1.75, 0, 0)); tail.position.set(0, 0.8, -0.62); spine.add(tail);
    const legs = [leg(d, 0.6, 0.075, -0.18, 0.6, 0.36), leg(d, 0.6, 0.075, 0.18, 0.6, 0.36), leg(d, 0.6, 0.08, -0.17, 0.6, -0.42), leg(d, 0.6, 0.08, 0.17, 0.6, -0.42)];
    const root = grp(spine, ...legs);
    return { root, mats: k.mats, tick(e, dt, t, sp) { const ph = t * (4 + sp * 2.2), a = Math.min(0.8, sp * 0.22), cr = e.state === 'crouch' ? 1 : 0; legs.forEach((g, i) => { g.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a - cr * (i < 2 ? -0.7 : 0.5); }); spine.position.y = -cr * 0.2 + Math.abs(Math.sin(ph)) * a * 0.06; spine.rotation.x = cr * 0.15; head.rotation.x = cr * 0.3 + Math.sin(t * 2) * 0.04; tail.rotation.x = Math.sin(t * 3) * 0.15 - cr * 0.4; tail.rotation.y = Math.sin(t * 5) * 0.2; } };
  },
  boar(tint = '#4a3c3c') {
    const k = kit(), d = k.c(tint), dk = k.c('#2a2024'), iv = k.c('#f2ecdc'), spine = new T.Group();
    spine.add(ink(scl(sph(0.42, d, 0, 0.66, 0), 0.95, 0.95, 1.45)), ink(scl(sph(0.3, d, 0, 0.6, 0.6), 1, 1, 1.1)), ink(scl(cyl(0.13, 0.15, 0.2, k.c('#7a5450'), 0, 0.52, 0.93, 8), 1, 1, 1).rotateX(1.5708), true), eye(-0.17, 0.72, 0.78, 0.04, '#ffd23a'), eye(0.17, 0.72, 0.78, 0.04, '#ffd23a'));
    for (const s of [-1, 1]) { spine.add(rot(ink(cone(0.04, 0.22, iv, s * 0.17, 0.52, 0.88, 5), true), 0.7, 0, s * -0.5)); spine.add(rot(cone(0.09, 0.18, dk, s * 0.2, 0.9, 0.5, 4), -0.2, 0, s * -0.4)); }
    const mane = grp(); for (let i = 0; i < 6; i++) mane.add(rot(cone(0.07, 0.3 - i * 0.02, gm(i % 2 ? '#ff6a2b' : '#ffb347'), 0, 1.08 - i * 0.02, 0.45 - i * 0.2, 4), -0.4)); spine.add(mane);
    const legs = [leg(dk, 0.42, 0.085, -0.22, 0.42, 0.42), leg(dk, 0.42, 0.085, 0.22, 0.42, 0.42), leg(dk, 0.42, 0.085, -0.22, 0.42, -0.4), leg(dk, 0.42, 0.085, 0.22, 0.42, -0.4)];
    const root = grp(spine, ...legs);
    return { root, mats: k.mats, tick(e, dt, t, sp) { const ch = e.state === 'charge', ph = t * (ch ? 18 : 5 + sp * 2), a = ch ? 0.8 : Math.min(0.7, sp * 0.25); legs.forEach((g, i) => { g.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a; }); spine.position.x = e.state === 'scrape' ? Math.sin(t * 30) * 0.03 : 0; spine.rotation.x = e.state === 'scrape' ? 0.12 : e.state === 'daze' ? Math.sin(t * 6) * 0.08 : 0; mane.children.forEach((c, i) => { c.scale.y = 1 + Math.sin(t * 9 + i) * 0.25; }); } };
  },
  shade(tint = '#4f88bd') {
    const k = kit(), o = { transparent: true, opacity: 0.86, side: T.DoubleSide }, cl = k.c(tint, o), dk = k.c('#1f3a5a', o);
    const cloak = ink(mesh(geo('shade', () => { const g = new T.LatheGeometry([[0.02, 1.95], [0.2, 1.9], [0.3, 1.7], [0.3, 1.45], [0.24, 1.3], [0.36, 1.1], [0.42, 0.7], [0.5, 0.3], [0.56, 0.05]].map(([x, y]) => new T.Vector2(x, y)), 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.1) p.setY(i, 0.05 + ((i % 15) % 2) * 0.22); g.computeVertexNormals(); return g; }), cl), true);
    const arms = grp(rot(scl(sph(0.1, cl, -0.4, 1.1, 0.12, 8, 6), 0.8, 2.6, 0.8), 0.5, 0, 0.3), rot(scl(sph(0.1, cl, 0.4, 1.1, 0.12, 8, 6), 0.8, 2.6, 0.8), 0.5, 0, -0.3));
    const root = grp(cloak, scl(sph(0.2, gm('#0b1020'), 0, 1.6, 0.1, 10, 8), 1, 1.1, 0.8), eye(-0.08, 1.62, 0.25, 0.04, '#b6ffc4'), eye(0.08, 1.62, 0.25, 0.04, '#b6ffc4'), arms, scl(sph(0.3, dk, 0, 1.25, 0, 8, 6), 1.1, 0.5, 0.9));
    return { root, mats: k.mats, tick(e, dt, t) { const sw = e.sw > 0 ? 1 + (1 - e.sw / 0.42) * 0.25 : 1; root.position.y = 0.12 + Math.sin(e.t * 3) * 0.12; root.scale.setScalar(sw); cloak.rotation.y = Math.sin(t * 1.3) * 0.3; arms.rotation.x = Math.sin(t * 2) * 0.15 - (e.sw > 0 ? 0.9 : 0); } };
  },
  drone() { // a rogue delivery quadcopter: a dark rounded shell with a pink stripe, four arms with spinning rotors, a red lens that flares when it locks on
    const k = kit(), shell = k.c('#2a2f44'), trim = k.c('#e8ecf4'), dk = k.c('#161a26'), body = grp();
    body.add(ink(scl(sph(0.3, shell, 0, 0, 0, 14, 10), 1.15, 0.55, 1.15)), scl(sph(0.31, trim, 0, 0.03, 0, 14, 6), 1.1, 0.18, 1.1), box(0.5, 0.05, 0.06, gm('#ff4f9a'), 0, 0.1, 0.27));
    const lens = sph(0.085, gm('#ff2f55'), 0, -0.02, 0.33, 10, 8), flare = sph(0.1, gm('#ff2f55', 0.35, true), 0, -0.02, 0.36, 10, 8); body.add(lens, flare);
    const rot4 = []; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5;
      body.add(rot(box(0.46, 0.05, 0.07, dk, Math.cos(a) * 0.27, 0.04, Math.sin(a) * 0.27), 0, -a, 0), cyl(0.05, 0.06, 0.08, dk, x, 0.08, z, 8));
      const r = grp(box(0.42, 0.012, 0.05, gm('#c8d0e0', 0.85), 0, 0, 0), box(0.05, 0.012, 0.42, gm('#c8d0e0', 0.85), 0, 0, 0), cyl(0.22, 0.22, 0.005, gm('#e8f0ff', 0.18, true), 0, 0, 0, 16)); r.position.set(x, 0.14, z); body.add(r); rot4.push(r); }
    body.add(cyl(0.012, 0.012, 0.22, dk, 0.12, -0.2, -0.05, 4), cyl(0.012, 0.012, 0.22, dk, -0.12, -0.2, -0.05, 4), box(0.3, 0.02, 0.04, dk, 0, -0.3, -0.05)); // landing skid
    const root = grp(body);
    return { root, mats: k.mats, tick(e, dt, t, sp) { body.position.y = 1 + (e.h || 0) * 0.064; rot4.forEach((r, i) => { r.rotation.y = t * (i % 2 ? 38 : -38); });
      const tell = e.state === 'tell' || e.state === 'burst', f = tell ? 0.5 + Math.sin(t * 46) * 0.3 : 0.1; flare.scale.setScalar(0.8 + f); flare.material.opacity = 0.15 + f * 0.35;
      body.rotation.x = Math.min(0.35, sp * 0.08) + (tell ? -0.15 : 0); body.rotation.z = Math.sin(t * 2 + e.max) * 0.06; } };
  },
  ember() {
    const k = kit(), core = mesh(geo('emberCore', () => new T.IcosahedronGeometry(0.2, 1)), gm('#fff1b8')), shell = mesh(geo('emberShell', () => new T.IcosahedronGeometry(0.3, 0)), gm('#ff8a3a', 0.75)), halo = sph(0.5, gm('#ff6a2b', 0.2, true), 0, 0, 0), fl = grp();
    for (let i = 0; i < 5; i++) { const a = i * 1.256; fl.add(rot(cone(0.09, 0.4, gm(i % 2 ? '#ff6a2b' : '#ffb347', 0.9), Math.cos(a) * 0.2, 0.22, Math.sin(a) * 0.2, 5), Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)); }
    const body = grp(core, shell, halo, fl, eye(-0.08, 0.03, 0.27, 0.035), eye(0.08, 0.03, 0.27, 0.035)), root = grp(body);
    return { root, mats: k.mats, glow: true,
      tint(color) { shell.material = gm(color || '#ff8a3a', .75); halo.material = gm(color || '#ff6a2b', .2, true); },
      tick(e, dt, t) { body.position.y = 0.95 + (e.h || 0) * 0.064 + Math.sin(t * 4 + (e.max ?? 0)) * 0.08; shell.rotation.set(t * 1.3, t * 1.7, 0); const tell = e.state === 'tell' ? 1.35 + Math.sin(t * 40) * 0.12 : 1; body.scale.setScalar(tell); fl.rotation.y = -t * 2; fl.children.forEach((c, i) => { c.scale.y = 1 + Math.sin(t * 12 + i * 2) * 0.3; }); } };
  },
};
// the city's animals. Each faces +z, stands on y = 0 and reads its state from the entity: sit, wag, joy, fly, z
export const FAUNA = {
  dog(coat = '#d98a4a', cream = '#fff4e6') { // a shiba: big head, white cheeks, a curled tail
    const k = kit(), d = k.c(coat), l = k.c(cream), spine = new T.Group();
    spine.add(ink(scl(sph(0.3, d, 0, 0.6, -0.02), 0.88, 0.86, 1.45)), scl(sph(0.24, l, 0, 0.52, 0.06), 0.85, 0.72, 1.3), ink(scl(sph(0.2, l, 0, 0.66, 0.32), 0.95, 1.05, 0.8), true));
    const head = grp(ink(sph(0.27, d, 0, 0, 0)), scl(sph(0.18, l, 0, -0.08, 0.12), 1.3, 0.78, 1.05), ink(scl(sph(0.11, l, 0, -0.08, 0.27), 1, 0.78, 1.15), true), sph(0.042, gm('#1b1e2e'), 0, -0.04, 0.39, 8, 6),
      eye(-0.11, 0.05, 0.225, 0.048), eye(0.11, 0.05, 0.225, 0.048), sph(0.016, gm('#ffffff'), -0.095, 0.07, 0.268, 5, 4), sph(0.016, gm('#ffffff'), 0.125, 0.07, 0.268, 5, 4),
      scl(sph(0.05, l, -0.13, 0.12, 0.2, 6, 5), 1.2, 0.6, 0.6), scl(sph(0.05, l, 0.13, 0.12, 0.2, 6, 5), 1.2, 0.6, 0.6));
    for (const s of [-1, 1]) head.add(rot(grp(ink(cone(0.1, 0.22, d, 0, 0.11, 0, 4), true), scl(cone(0.06, 0.15, k.c('#f4b8c4'), 0, 0.09, 0.035, 4), 1, 1, 0.4)), -0.1, 0, s * -0.32), ...[]), head.children[head.children.length - 1].position.set(s * 0.15, 0.2, -0.03);
    head.position.set(0, 0.98, 0.46); spine.add(head);
    const tail = grp(ink(mesh(geo('dogtail', () => new T.TorusGeometry(0.11, 0.055, 6, 12, Math.PI * 1.6)), d)), sph(0.06, l, 0.11, 0, 0, 6, 5)); tail.position.set(0, 0.9, -0.44); tail.rotation.set(0, Math.PI / 2, 0.4); spine.add(tail);
    const legs = [leg(d, 0.42, 0.062, -0.14, 0.44, 0.3), leg(d, 0.42, 0.062, 0.14, 0.44, 0.3), leg(d, 0.42, 0.068, -0.14, 0.44, -0.32), leg(d, 0.42, 0.068, 0.14, 0.44, -0.32)];
    for (const g of legs) g.add(scl(sph(0.07, l, 0, -0.4, 0.02, 6, 5), 1, 0.6, 1.2));
    const root = grp(spine, ...legs);
    return { root, mats: k.mats, tick(e, dt, t, sp) {
      const sit = e.sit ? 1 : 0, ph = t * (5 + sp * 2.4), a = sit ? 0 : Math.min(0.75, sp * 0.3);
      legs.forEach((g, i) => { g.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a + (i > 1 ? sit * -1.25 : 0); g.position.y = i > 1 ? 0.44 - sit * 0.2 : 0.44; });
      spine.rotation.x = -sit * 0.42; spine.position.y = sit * 0.02; spine.position.z = -sit * 0.04; head.rotation.x = sit * 0.42 + Math.sin(t * 1.7) * 0.04; head.rotation.z = Math.sin(t * 0.9 + (e.seed || 0)) * (sit ? 0.16 : 0.05);
      tail.rotation.z = 0.4 + Math.sin(t * (e.wag ? 22 : 7)) * (e.wag ? 0.55 : 0.18); const j = e.joy > 0 ? Math.abs(Math.sin(e.joy * 9)) * 0.38 : 0; root.position.y = j + (sp > 0.4 && !sit ? Math.abs(Math.sin(ph)) * 0.04 : 0); } };
  },
  cat(coat = '#3b3f52', cream = '#f2f0f6', eyeC = '#5fd6c4') { // slim, big ears, a long tail that sways
    const k = kit(), d = k.c(coat), l = k.c(cream), spine = new T.Group();
    spine.add(ink(scl(sph(0.24, d, 0, 0.5, -0.04), 0.8, 0.82, 1.6)), scl(sph(0.17, l, 0, 0.47, 0.18), 0.85, 0.8, 1));
    const head = grp(ink(scl(sph(0.22, d, 0, 0, 0), 1.08, 0.94, 1)), scl(sph(0.12, l, 0, -0.07, 0.13), 1.25, 0.8, 0.9), sph(0.03, gm('#f29bb0'), 0, -0.02, 0.22, 6, 4));
    for (const s of [-1, 1]) { head.add(scl(eye(s * 0.09, 0.03, 0.18, 0.05, eyeC), 1, 1.1, 0.5), scl(eye(s * 0.09, 0.03, 0.2, 0.022, '#0e1220'), 0.6, 1.5, 0.5), sph(0.014, gm('#ffffff'), s * 0.09 + 0.02, 0.06, 0.205, 5, 4));
      const ear = grp(ink(cone(0.09, 0.2, d, 0, 0.1, 0, 4), true), scl(cone(0.055, 0.13, k.c('#f4b8c4'), 0, 0.08, 0.03, 4), 1, 1, 0.4)); ear.position.set(s * 0.12, 0.17, -0.02); ear.rotation.set(-0.05, 0, s * -0.3); head.add(ear);
      for (const w of [-1, 1]) head.add(rot(box(0.16, 0.006, 0.006, gm('#ffffff', 0.8), s * 0.17, -0.06 + w * 0.02, 0.17), 0, 0, w * s * 0.15)); }
    head.position.set(0, 0.8, 0.36); spine.add(head);
    const tail = new T.Group(), tg = geo('cattail', () => new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [0, 0.12, -0.18], [0, 0.4, -0.3], [0, 0.62, -0.22]].map(p => new T.Vector3(...p))), 12, 0.04, 6));
    tail.add(ink(mesh(tg, d), true)); tail.position.set(0, 0.56, -0.38); spine.add(tail);
    const legs = [leg(d, 0.26, 0.055, -0.1, 0.27, 0.22), leg(d, 0.26, 0.055, 0.1, 0.27, 0.22), leg(d, 0.26, 0.06, -0.1, 0.27, -0.28), leg(d, 0.26, 0.06, 0.1, 0.27, -0.28)];
    for (const g of legs) g.add(scl(sph(0.058, l, 0, -0.25, 0.02, 6, 5), 1, 0.6, 1.2));
    spine.position.y = -0.1;
    const root = grp(spine, ...legs);
    return { root, mats: k.mats, tick(e, dt, t, sp) {
      const sit = e.sit ? 1 : 0, ph = t * (5.5 + sp * 2.6), a = sit ? 0 : Math.min(0.7, sp * 0.3);
      legs.forEach((g, i) => { g.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a + (sit ? (i > 1 ? -1.4 : -0.1) : 0); g.position.y = 0.27 - sit * (i > 1 ? 0.13 : 0.02); });
      spine.rotation.x = -sit * 0.5; spine.position.y = -0.1 - sit * 0.03; head.rotation.x = sit * 0.5; head.rotation.y = Math.sin(t * 0.6 + (e.seed || 0)) * 0.35;
      tail.rotation.y = Math.sin(t * (e.wag ? 5 : 1.6) + (e.seed || 0)) * 0.6; tail.rotation.x = sit * 0.8; const j = e.joy > 0 ? Math.sin(Math.min(1, e.joy) * Math.PI) * 0.06 : 0; root.scale.y = 1 + j; } };
  },
  pigeon(tint = '#8b93a8') { // pecks the pavement; takes off when you come close
    const k = kit(), d = k.c(tint), dk = k.c('#5d6478'), nk = k.c('#5fbfa0');
    const body = ink(scl(sph(0.15, d, 0, 0.2, 0, 10, 8), 0.85, 0.85, 1.35), true), tailF = scl(box(0.14, 0.02, 0.16, dk, 0, 0.22, -0.22), 1, 1, 1);
    const head = grp(ink(sph(0.08, dk, 0, 0, 0, 8, 6), true), scl(sph(0.075, nk, 0, -0.06, -0.02, 8, 6), 1, 0.8, 1), rot(cone(0.022, 0.07, k.c('#e8a0a8'), 0, -0.005, 0.1, 5), 1.5708), eye(-0.05, 0.02, 0.05, 0.016, '#ff6a5a'), eye(0.05, 0.02, 0.05, 0.016, '#ff6a5a'));
    head.position.set(0, 0.36, 0.13);
    const wings = []; for (const s of [-1, 1]) { const w = grp(scl(sph(0.13, dk, s * 0.1, 0, -0.03, 8, 6), 0.9, 0.22, 1.4)); w.position.set(s * 0.04, 0.26, 0); wings.push(w); }
    const legs = grp(cyl(0.012, 0.012, 0.1, k.c('#e8a0a8'), -0.04, 0.05, 0.02, 4), cyl(0.012, 0.012, 0.1, k.c('#e8a0a8'), 0.04, 0.05, 0.02, 4));
    const root = grp(body, tailF, head, legs, ...wings);
    return { root, mats: k.mats, tick(e, dt, t) {
      const fly = (e.z || 0) > 0.05; legs.visible = !fly;
      wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = fly ? s * (0.2 + Math.sin(t * 26 + (e.seed || 0)) * 1.0) : s * 0.05; });
      const peck = !fly && Math.sin(t * 2.3 + (e.seed || 0) * 7) > 0.6; head.position.y = peck ? 0.26 : 0.36; head.position.z = peck ? 0.19 : 0.13 + Math.sin(t * 9 + (e.seed || 0)) * 0.015; root.rotation.x = fly ? -0.25 : peck ? 0.3 : 0; } };
  },
  dragon(c1 = '#3fbfb0', c2 = '#2a5f8a', glow = '#bffff0') { // a sky dragon: long neck, horns, a whip of a tail and big membrane wings
    const k = kit(), d = k.c(c1), b = k.c(c2), m = k.c(c2, { side: T.DoubleSide, transparent: true, opacity: 0.92 }), h = k.c('#eef4ff');
    const body = grp(ink(scl(sph(0.5, d, 0, 0, 0, 14, 10), 0.85, 0.8, 1.5)), scl(sph(0.4, h, 0, -0.16, 0.12, 12, 8), 0.8, 0.6, 1.3));
    for (let i = 0; i < 5; i++) body.add(rot(cone(0.07, 0.22, b, 0, 0.38 - i * 0.02, 0.45 - i * 0.24, 4), -0.3)); // spines down the back
    const neck = []; let par = body; for (let i = 0; i < 4; i++) { const n = grp(ink(scl(sph(0.24 - i * 0.025, d, 0, 0, 0, 10, 8), 1, 1, 1.5), true)); n.position.set(0, i ? 0.14 : 0.26, i ? 0.24 : 0.6); par.add(n); neck.push(n); par = n; }
    const head = grp(ink(scl(sph(0.28, d, 0, 0, 0.05, 12, 9), 0.9, 0.8, 1.25)), ink(scl(sph(0.17, d, 0, -0.05, 0.4, 10, 8), 0.85, 0.6, 1.7), true), scl(sph(0.15, h, 0, -0.15, 0.34, 10, 8), 0.8, 0.38, 1.5), sph(0.03, gm('#0e1220'), -0.06, 0.0, 0.66, 5, 4), sph(0.03, gm('#0e1220'), 0.06, 0.0, 0.66, 5, 4),
      sph(0.06, gm(glow), -0.14, 0.07, 0.25, 8, 6), sph(0.06, gm(glow), 0.14, 0.07, 0.25, 8, 6), sph(0.09, gm(glow, 0.12, true), 0, 0.07, 0.24, 8, 6));
    for (const s of [-1, 1]) { head.add(rot(ink(cone(0.06, 0.5, h, s * 0.13, 0.2, -0.18, 5), true), -1.0, 0, s * -0.25)); head.add(rot(cone(0.035, 0.26, h, s * 0.22, 0.02, -0.1, 4), -1.2, 0, s * -0.9)); }
    head.position.set(0, 0.12, 0.26); par.add(head);
    const tail = []; par = body; for (let i = 0; i < 6; i++) { const n = grp(ink(scl(sph(0.26 - i * 0.036, d, 0, 0, 0, 10, 8), 1, 0.9, 1.7), true)); n.position.set(0, i ? 0 : 0.02, i ? -0.34 - i * 0.02 : -0.7); par.add(n); tail.push(n); par = n; }
    par.add(rot(scl(cone(0.16, 0.36, b, 0, 0, -0.2, 4), 1.6, 1, 0.3), -1.5708));
    const wingG = geo('dwing', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1.1, 0.55); s.lineTo(2.3, 0.3); s.quadraticCurveTo(2.0, -0.05, 2.05, -0.35); s.quadraticCurveTo(1.6, -0.15, 1.45, -0.55); s.quadraticCurveTo(1.05, -0.3, 0.8, -0.72); s.quadraticCurveTo(0.45, -0.4, 0, -0.5); s.closePath(); const g = new T.ShapeGeometry(s, 6); g.rotateX(-1.5708); return g; });
    const wings = []; for (const s of [-1, 1]) { const w = new T.Group(), mem = mesh(wingG, m); mem.scale.set(s, 1, 1); w.add(ink(mem, true), rot(cyl(0.035, 0.05, 2.4, b, s * 1.1, 0.02, -0.2, 5), 0, s * -0.2, 1.5708)); w.position.set(s * 0.32, 0.25, 0.2); body.add(w); wings.push(w); }
    const legs = []; for (const [x, z] of [[-0.25, 0.35], [0.25, 0.35], [-0.28, -0.35], [0.28, -0.35]]) { const g = grp(cyl(0.07, 0.05, 0.4, d, 0, -0.2, 0, 6), rot(cone(0.03, 0.1, h, 0, -0.42, 0.06, 4), 1.4)); g.position.set(x, -0.25, z); body.add(g); legs.push(g); }
    body.position.y = 1; const root = grp(body);
    return { root, mats: k.mats, glow: true, tick(e, dt, t) {
      const fl = e.flap ?? 1, ph = t * (e.fast ? 5 : 2.6) + (e.seed || 0); wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * (Math.sin(ph) * 0.75 * fl + 0.1); w.rotation.y = s * Math.cos(ph) * 0.12; });
      body.position.y = 1 - Math.sin(ph) * 0.15 * fl; body.rotation.z = (e.bank || 0) * 0.5; body.rotation.x = Math.sin(ph * 0.5) * 0.05;
      neck.forEach((n, i) => { n.rotation.x = (i ? 0.12 : -0.35) + Math.sin(t * 1.3 + i * 0.6) * 0.06; n.rotation.y = Math.sin(t * 0.8 + i * 0.5) * 0.12 + (e.bank || 0) * 0.15; });
      tail.forEach((n, i) => { n.rotation.y = Math.sin(t * 2 - i * 0.7 + (e.seed || 0)) * 0.22; n.rotation.x = Math.sin(t * 1.4 - i * 0.5) * 0.06; });
      legs.forEach(g => { g.rotation.x = 0.9; }); } };
  },
};
// a tall deer: the Cinder Stag as a boss, a frost elk as your mount
export function stag(pal = {}) {
  const k = kit(), d = k.c(pal.coat || '#5a4038'), l = k.c(pal.belly || '#8a6a58'), dk = k.c(pal.dark || '#2a2024'), an = pal.glow ? gm(pal.antler || '#ff8a3a') : k.c(pal.antler || '#e8dcc0'), spine = new T.Group();
  spine.add(ink(scl(sph(0.5, d, 0, 1.6, 0), 0.9, 0.95, 1.7)), scl(sph(0.4, l, 0, 1.42, 0.1), 0.8, 0.7, 1.5), ink(scl(sph(0.4, d, 0, 1.7, 0.62), 0.9, 1, 0.9)));
  const neck = grp(ink(rot(cyl(0.2, 0.3, 0.95, d, 0, 0.4, 0.1, 8), 0.45)), scl(sph(0.26, l, 0, 0.25, 0.28, 8, 6), 0.7, 1.4, 0.6)); neck.position.set(0, 1.85, 0.8);
  const head = grp(ink(scl(sph(0.24, d, 0, 0, 0), 0.9, 0.95, 1.1)), ink(scl(sph(0.15, l, 0, -0.08, 0.26), 0.85, 0.8, 1.5)), sph(0.05, gm('#1b1e2e'), 0, -0.06, 0.47, 6, 4), eye(-0.15, 0.05, 0.16, 0.045, pal.eye || '#141a2a'), eye(0.15, 0.05, 0.16, 0.045, pal.eye || '#141a2a'));
  for (const s of [-1, 1]) { head.add(rot(ink(scl(sph(0.1, d, s * 0.24, 0.12, -0.1, 6, 5), 1.6, 0.6, 0.4), true), 0, 0, s * 0.5)); const a = grp(); a.position.set(s * 0.1, 0.2, -0.05); a.rotation.z = s * -0.45;
    a.add(cyl(0.03, 0.05, 0.8, an, 0, 0.4, 0, 5)); for (const [y, l2, r2] of [[0.3, 0.4, 1], [0.55, 0.36, -0.9], [0.78, 0.3, 0.8]]) a.add(rot(cyl(0.015, 0.035, l2, an, Math.sin(r2) * l2 * 0.45 * s, y + Math.cos(r2) * l2 * 0.45, 0.02, 4), 0.2, 0, -r2 * s));
    if (pal.glow) a.add(sph(0.16, gm(pal.antler, 0.25, true), 0, 0.8, 0)); head.add(a); }
  head.position.set(0, 0.86, 0.5); neck.add(head); spine.add(neck);
  spine.add(rot(ink(cone(0.09, 0.3, l, 0, 1.75, -0.86, 5), true), -2.1));
  const legs = [leg(d, 1.3, 0.085, -0.24, 1.32, 0.6), leg(d, 1.3, 0.085, 0.24, 1.32, 0.6), leg(d, 1.3, 0.095, -0.22, 1.32, -0.62), leg(d, 1.3, 0.095, 0.22, 1.32, -0.62)]; for (const g of legs) g.add(sph(0.11, dk, 0, -1.25, 0.03, 7, 5));
  const root = grp(spine, ...legs);
  return { root, mats: k.mats, spine, neck, head, legs, tick(e, dt, t, sp, o = {}) { const ph = t * (3 + sp * 1.6), a = Math.min(0.75, sp * 0.16) + (o.rear || 0) * 0.3; legs.forEach((g, i) => { g.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a - (i < 2 ? (o.rear || 0) * 1.1 : 0); }); spine.position.y = Math.abs(Math.sin(ph)) * a * 0.1; spine.rotation.x = -(o.rear || 0) * 0.55; neck.rotation.x = Math.sin(t * 1.4) * 0.05 + (o.low || 0) * 0.9; } };
}
/* A horse of the old roads: short, deep-chested and thick-necked like the native mountain breeds, with a standing
   mane, a full tail, a wooden saddle on a quilted cloth and a rope bridle. Built to the same frame as the elk so a
   rider sits the same. */
export function horse(pal = {}) {
  /* A working road horse of the 1800s, not a toy: long narrow head, small dark eyes under a hard brow, ears that turn back,
     a ragged mane, jointed legs that fold at the knee and hock, and Japanese tack (lacquered saddle with tall arches,
     slipper stirrups, red cords round the quarters). Dark bay with black points and one white sock. */
  const k = kit(), d = k.c(pal.coat || '#3b2417'), l = k.c(pal.belly || '#47301f'), dk = k.c(pal.dark || '#120c0a'), sock = k.c(pal.sock || '#cfc6b8'),
    lac = k.c(pal.saddle || '#17110f'), red = k.c(pal.cord || '#7d1f22'), cl = k.c(pal.cloth || '#1d2236'), rope = k.c(pal.rope || '#9a8a74'), eyeM = k.c('#050404'), spine = new T.Group();
  /* body: deep chest forward and low, croup high behind, withers above the shoulder */
  spine.add(ink(scl(sph(0.5, d, 0, 1.62, -0.02), 0.86, 0.9, 1.95)), scl(sph(0.42, l, 0, 1.42, 0.02), 0.8, 0.62, 1.55),
    ink(scl(sph(0.45, d, 0, 1.6, 0.66), 0.88, 1.06, 0.86)), ink(scl(sph(0.47, d, 0, 1.76, -0.66), 0.96, 0.98, 0.95)), ink(scl(sph(0.24, d, 0, 2.0, 0.5), 0.62, 0.8, 1.3)));
  /* tack: indigo saddle cloth, black lacquered saddle with a tall front arch and back arch, girth, slipper stirrups, red cords */
  spine.add(scl(sph(0.48, cl, 0, 1.8, -0.02), 1.0, 0.55, 0.9), ink(scl(sph(0.28, lac, 0, 2.08, -0.02), 1.08, 0.38, 1.2)),
    ink(rot(box(0.5, 0.3, 0.07, lac, 0, 2.22, 0.36), -0.25)), ink(rot(box(0.54, 0.26, 0.07, lac, 0, 2.2, -0.42), 0.3)),
    box(0.52, 0.035, 0.075, red, 0, 2.36, 0.4), box(0.56, 0.035, 0.075, red, 0, 2.32, -0.46), box(0.98, 0.06, 0.12, dk, 0, 1.48, 0.12));
  for (const s of [-1, 1]) spine.add(box(0.025, 0.56, 0.04, dk, s * 0.47, 1.62, 0.06), ink(box(0.09, 0.06, 0.24, lac, s * 0.49, 1.32, 0.12), true), box(0.09, 0.02, 0.2, red, s * 0.49, 1.36, 0.1));
  { const c = mesh(new T.TorusGeometry(0.5, 0.024, 5, 18, Math.PI), red, 0, 1.7, -0.66); c.rotation.set(-Math.PI / 2 + 0.35, 0, 0); c.scale.set(1.02, 1.12, 1); spine.add(c); }
  /* neck: long and arched, the mane in ragged locks along the crest */
  const neck = grp(ink(rot(cyl(0.17, 0.33, 1.08, d, 0, 0.45, 0.1, 9), 0.6)), rot(box(0.06, 1.02, 0.12, dk, 0, 0.5, -0.1), 0.6));
  for (let i = 0; i < 7; i++) { const u = i / 6, m = rot(cone(0.05, 0.26 - u * 0.06, dk, (i % 2 ? 0.05 : -0.04), 0.08 + u * 0.78, -0.14 + u * 0.52, 4), 2.3 + (i % 3) * 0.15, 0, (i % 2 ? 0.35 : -0.3)); neck.add(m); }
  neck.position.set(0, 1.9, 0.84);
  /* head: cheek and jaw, a long tapering face, dark muzzle; small eyes on the sides with a brow over each; ears back a little */
  const head = grp(ink(scl(sph(0.19, d, 0, 0, 0), 0.74, 0.95, 1.0)), ink(scl(sph(0.15, d, 0, -0.1, 0.08), 0.7, 0.85, 1.15)),
    ink(rot(cyl(0.1, 0.155, 0.6, d, 0, -0.03, 0.32, 9), Math.PI / 2)), ink(scl(sph(0.11, dk, 0, -0.05, 0.62, 9, 7), 0.92, 0.82, 0.9)),
    sph(0.022, eyeM, -0.05, -0.02, 0.71, 5, 4), sph(0.022, eyeM, 0.05, -0.02, 0.71, 5, 4));
  const ears = [];
  for (const s of [-1, 1]) {
    head.add(sph(0.03, eyeM, s * 0.135, 0.06, 0.1, 7, 5), rot(box(0.06, 0.018, 0.09, dk, s * 0.13, 0.1, 0.1), 0.15, 0, s * -0.35));
    const ear = rot(ink(cone(0.045, 0.21, d, s * 0.085, 0.22, -0.06, 5), true), -0.55, 0, s * -0.2);
    ears.push(ear);
    head.add(ear);
    head.add(rot(box(0.018, 0.3, 0.025, rope, s * 0.13, -0.08, 0.26), 0.9));
  }
  head.add(rot(box(0.24, 0.025, 0.025, rope, 0, -0.08, 0.5), 0), rot(cone(0.06, 0.2, dk, 0, 0.17, 0.08, 4), 1.9));
  head.position.set(0, 0.92, 0.42); head.rotation.x = 0.95; neck.add(head); spine.add(neck);
  /* tail: three dark switches from a high dock */
  const tail = grp(); for (let i = 0; i < 3; i++) tail.add(rot(cone(0.07 - i * 0.012, 0.95 - i * 0.12, dk, (i - 1) * 0.04, -0.45 + i * 0.03, -0.02, 5), Math.PI, 0, (i - 1) * 0.12));
  tail.add(ink(scl(sph(0.09, dk, 0, 0, 0, 7, 6), 0.9, 1.2, 1.0))); tail.position.set(0, 1.98, -1.04); tail.rotation.x = 0.25; spine.add(tail);
  /* legs: shoulder or hip, then knee (fore) or hock (hind), cannon, fetlock, hoof */
  const legs = [], lows = [];
  const legJ = (x, z, fore, white) => {
    const g = new T.Group(); g.position.set(x, 1.36, z);
    g.add(ink(cyl(0.085, fore ? 0.14 : 0.16, 0.62, d, 0, -0.29, fore ? 0 : -0.04, 8), true));
    const low = new T.Group(); low.position.set(0, -0.6, fore ? 0 : -0.06);
    const lm = white ? sock : dk;
    low.add(ink(cyl(0.055, 0.07, 0.56, fore ? d : d, 0, -0.27, 0, 7), true), sph(0.075, lm, 0, -0.56, 0.01, 7, 5), cyl(0.06, 0.065, 0.13, lm, 0, -0.64, 0.03, 7), ink(cyl(0.075, 0.095, 0.1, dk, 0, -0.72, 0.04, 8), true));
    if (!fore) { g.rotation.x = -0.18; low.rotation.x = 0.3; }
    g.add(low); legs.push(g); lows.push(low); return g;
  };
  legJ(-0.22, 0.62, 1), legJ(0.22, 0.62, 1), legJ(-0.21, -0.66, 0, 1), legJ(0.21, -0.66, 0);
  const root = grp(spine, ...legs);
  let ph = 0, gait = 0, earT = 0, earSide = 0, attention = 0;
  return { root, mats: k.mats, spine, neck, head, legs, tail, tick(e, dt, t, sp, o = {}) {
    /* sp is ground speed in tiles a second. Gaits: walk (four beats), trot (diagonal pairs), gallop (hind pair, fore pair,
       a moment of suspension). The phase runs on, so changing gait never jumps a leg. */
    const v = Math.max(0, sp || 0), want = v < 0.15 ? 0 : v < 3 ? 1 : v < 7 ? 2 : 3;
    gait += (want - gait) * Math.min(1, dt * 3);
    const walk = Math.max(0, 1 - Math.abs(gait - 1)), trot = Math.max(0, 1 - Math.abs(gait - 2)), gal = Math.max(0, gait - 2), move = Math.min(1, gait);
    ph += dt * (v < 0.15 ? 0 : 2.4 + v * (gal > 0.5 ? 0.62 : 0.95));
    const offW = [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5], offT = [0, Math.PI, Math.PI, 0], offG = [Math.PI * 0.18, 0, Math.PI * 0.95, Math.PI * 0.78];
    const amp = (0.32 * walk + 0.5 * trot + 0.78 * gal) * move;
    legs.forEach((g, i) => {
      const off = offW[i] * walk + offT[i] * trot + offG[i] * gal, s = Math.sin(ph + off), c = Math.cos(ph + off), fore = i < 2;
      g.rotation.x = (fore ? 0 : -0.18) - s * amp - (fore ? (o.rear || 0) * 1.0 : 0);
      /* the leg folds while it swings forward (s rising), so the hoof clears the ground */
      const fold = Math.max(0, c) * amp * (fore ? 1.5 : 1.1);
      lows[i].rotation.x = (fore ? fold : 0.3 - fold * 0.8) + (fore ? (o.rear || 0) * 1.3 : 0);
    });
    const bob = Math.abs(Math.sin(ph)) * (0.03 * walk + 0.07 * trot) + (Math.sin(ph * 1) * 0.5 + 0.5) * 0.12 * gal;
    spine.position.y = bob * move; spine.rotation.x = -(o.rear || 0) * 0.55 + Math.sin(ph) * 0.06 * gal;
    /* the head nods with each stride at the walk and the gallop, stays still at the trot; it drops to graze when told */
    earT -= dt;
    if (earT < 0) { earT = 1.5 + Math.random() * 3; earSide = 1 - earSide; }
    attention += ((o.listen ? 1 : 0) - attention) * Math.min(1, dt * 5);
    const flick = earT < .4 ? Math.sin(earT * Math.PI / .4) : 0;
    ears[0].rotation.x = -.55 + attention * .72 + (earSide ? 0 : flick * .42);
    ears[1].rotation.x = -.55 - attention * .28 + (earSide ? flick * .42 : 0);
    neck.rotation.x = Math.sin(ph * 2) * 0.06 * walk + Math.sin(ph) * 0.12 * gal - 0.18 * gal + Math.sin(t * 1.3) * 0.03 + (o.low || 0) * 1.5;
    head.rotation.x = 0.95 + 0.25 * gal - (o.alert || 0) * 0.25 + (o.low || 0) * 0.45;
    head.rotation.y = Math.sin(t * 0.4) * 0.12 * (1 - move) + attention * .23;
    tail.rotation.x = 0.25 + gal * 0.9 + trot * 0.2 + Math.sin(t * 2.3) * 0.08; tail.rotation.z = Math.sin(t * 1.7) * 0.14 * (1 - gal * 0.6); } };
}
// the Hollow: a giant hooded thing with a crown of antlers and a lantern for a heart
export function hollow(pal = {}) {
  const k = kit(), o = { transparent: true, opacity: 0.93, side: T.DoubleSide }, cl = k.c(pal.cloak || '#27405e', o), dk = k.c(pal.dark || '#141a2a', o), glow = pal.glow || '#7be08f';
  const cloak = ink(mesh(new T.LatheGeometry([[0.02, 4.6], [0.4, 4.5], [0.62, 4.1], [0.6, 3.6], [0.5, 3.3], [0.9, 2.9], [1.0, 2.0], [1.15, 1.0], [1.35, 0.1]].map(([x, y]) => new T.Vector2(x, y)), 16), cl));
  { const p = cloak.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.2) p.setY(i, 0.05 + ((i % 17) % 2) * 0.5); cloak.geometry.computeVertexNormals(); }
  const lan = grp(sph(0.24, gm(glow), 0, 0, 0), sph(0.42, gm(glow, 0.25, true), 0, 0, 0), box(0.5, 0.06, 0.5, dk, 0, 0.3, 0), box(0.5, 0.06, 0.5, dk, 0, -0.3, 0)); lan.position.set(0, 2.6, 0.95);
  const arms = grp(); for (const s of [-1, 1]) { const a = grp(ink(rot(cyl(0.12, 0.2, 1.7, cl, 0, -0.8, 0, 7), 0, 0, 0)), sph(0.18, dk, 0, -1.7, 0, 8, 6)); a.position.set(s * 0.85, 3.2, 0.1); a.rotation.set(-0.5, 0, s * 0.3); arms.add(a); }
  const crown = grp(); for (const s of [-1, 1]) { const a = grp(cyl(0.05, 0.09, 1.3, dk, 0, 0.65, 0, 5)); for (const [y, l2, r2] of [[0.5, 0.6, 1], [0.9, 0.5, -0.9], [1.2, 0.4, 0.8]]) a.add(rot(cyl(0.02, 0.05, l2, dk, Math.sin(r2) * l2 * 0.45 * s, y + Math.cos(r2) * l2 * 0.45, 0, 4), 0, 0, -r2 * s)); a.position.set(s * 0.3, 4.4, 0); a.rotation.z = s * -0.5; crown.add(a); }
  const root = grp(cloak, scl(sph(0.42, gm('#05080f'), 0, 4.05, 0.22, 12, 9), 1, 1.15, 0.8), eye(-0.16, 4.1, 0.52, 0.07, glow), eye(0.16, 4.1, 0.52, 0.07, glow), lan, arms, crown);
  return { root, mats: k.mats, tick(e, dt, t) { root.position.y = Math.sin(t * 1.4) * 0.15; cloak.rotation.y = Math.sin(t * 0.7) * 0.25; lan.position.y = 2.6 + Math.sin(t * 2.2) * 0.12; lan.rotation.y = t; arms.children.forEach((a, i) => { a.rotation.x = -0.5 + Math.sin(t * 1.6 + i * 2) * 0.2 - (e.hit > 0 ? 0.3 : 0); }); } };
}

// Tune Shop mods on a city-kit car (the group cityPiece returns): a pool of neon under the body, and a lip or a GT wing on the
// tail. Sizes come from the model's own bounds, so one kit fits every body; the tail height is read from the rearmost vertices
const MOD_GEO = new WeakMap(); export const GLOW_MATS = new Map(); let glowT = null;
const glowTexture = () => glowT || (glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.7)'); g.addColorStop(0.8, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
export function carMods(g, mods) {
  if (g.userData.mods) { g.remove(g.userData.mods); g.userData.mods = null; } if (!mods || (!mods.glow && !mods.wing)) return;
  const m = g.children.find(o => o.isMesh); if (!m) return; const geo = m.geometry; let d = MOD_GEO.get(geo);
  if (!d) { geo.computeBoundingBox(); const b = geo.boundingBox, L = b.max.z - b.min.z, pos = geo.attributes.position; let rearY = b.min.y;
    for (let i = 0; i < pos.count; i++) if (pos.getZ(i) < b.min.z + L * 0.1) rearY = Math.max(rearY, pos.getY(i));
    d = { wings: new Map(), b, L, W: b.max.x - b.min.x, H: b.max.y - b.min.y, rearY }; MOD_GEO.set(geo, d); }
  const { b, L, W, H, rearY } = d, grp = new T.Group(); grp.scale.copy(m.scale); grp.position.copy(m.position); grp.rotation.copy(m.rotation); const cx = (b.min.x + b.max.x) / 2;
  if (mods.glow && GLOW[mods.glow]) { const col = GLOW[mods.glow]; let mat = GLOW_MATS.get(col);
    if (!mat) { mat = new T.MeshBasicMaterial({ color: col, map: glowTexture(), transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false }); GLOW_MATS.set(col, mat); }
    const p = new T.Mesh(d.pool ??= new T.PlaneGeometry(W * 2.3, L * 1.55).rotateX(-Math.PI / 2), mat); p.position.set(cx, b.min.y + H * 0.08, (b.min.z + b.max.z) / 2); p.renderOrder = 3; grp.add(p);
    const strip = new T.Mesh(d.strip ??= new T.BoxGeometry(W * 0.92, H * 0.025, L * 0.86), mat); strip.position.set(cx, b.min.y + H * 0.09, (b.min.z + b.max.z) / 2); grp.add(strip); }
  if (mods.wing) { const cf = tm('#1d2130'), z0 = b.min.z, box = (w, h, dd, x, y, z, rx = 0) => {
      // A parked car and the tune preview can share buffers, never transforms.
      const key = [w,h,dd].join(',');
      if (!d.wings.has(key)) d.wings.set(key,new T.BoxGeometry(w,h,dd));
      const q = new T.Mesh(d.wings.get(key), cf); q.position.set(x, y, z); q.rotation.x = rx; q.castShadow = true; grp.add(q); };
    if (mods.wing === 1) box(W * 0.86, H * 0.04, L * 0.06, cx, rearY + H * 0.02, z0 + L * 0.05, 0.25);
    else { for (const s of [-1, 1]) { box(W * 0.035, H * 0.22, L * 0.03, cx + s * W * 0.28, rearY + H * 0.1, z0 + L * 0.08); box(W * 0.025, H * 0.13, L * 0.13, cx + s * W * 0.49, rearY + H * 0.22, z0 + L * 0.07); }
      box(W * 1.0, H * 0.035, L * 0.12, cx, rearY + H * 0.23, z0 + L * 0.07, -0.12); } }
  g.add(grp); g.userData.mods = grp;
}

let WRECK = null; // charred paint over the kit's own texture, so panels and windows still read
function wreckMat(map) { if (WRECK) return WRECK; WRECK = new T.MeshToonMaterial({ map, color: '#2b2a2e', gradientMap: GRAD }); WRECK.map = null; WRECK.color.set('#2e2c31'); WRECK.onBeforeCompile = patchAnime; WRECK.customProgramCacheKey = () => 'wreck'; return WRECK; }
