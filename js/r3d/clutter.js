// Lived-in props for interiors: TVs playing shows, PC setups, steel and glass-door fridges, an ice machine, posters,
// hanging bulbs, floor cables, shoes and shoe racks, rumpled sheets, and the small things people leave on every
// surface (cups, plates with food, phones, bottles, cans, vapes). The small things are batched into two instanced
// meshes per room (boxes and cylinders), so a room full of clutter still costs a handful of draw calls on a phone.
import * as T from 'three';

// Back the upper edges of a cutaway room when the lens is low enough
// to see over its walls. One inward-facing mesh, open toward the mat.
export function roomCeiling(group,width,depth,eaves,tint,openRoof=false,westWindow=null){
  const roof=Math.max(4.6,eaves+2), x=width+.04, z=depth+6, y=eaves-.04;
  const vertices=[],colors=[],tone=new T.Color(tint);
  function face(a,b,c,d){
    for(const v of [a,b,c,a,c,d]){
      vertices.push(...v);
      const shade=v[1]===roof ? .38 : 1;
      colors.push(tone.r*shade,tone.g*shade,tone.b*shade);
    }
  }
  const a=[-.04,roof,-.04],b=[x,roof,-.04],c=[x,roof,z],d=[-.04,roof,z];
  if(!openRoof)face(a,b,c,d);
  face([-.04,y,-.04],[x,y,-.04],b,a);
  face([-.04,y,z],[-.04,y,-.04],a,d);
  face([x,y,-.04],[x,y,z],c,b);
  // Return the side walls past the cutaway so a sideways view cannot
  // see the water under the isolated interior map.
  const west=(z0,z1,y0,y1)=>face([-.04,y0,z1],[-.04,y0,z0],[-.04,y1,z0],[-.04,y1,z1]);
  if(westWindow){
    const [z0,z1,y0,y1]=westWindow;
    west(0,z0,-.1,y);west(z1,depth,-.1,y);west(z0,z1,-.1,y0);west(z0,z1,y1,y);
  }else west(0,depth,-.1,y);
  face([x,-.1,0],[x,-.1,depth],[x,y,depth],[x,y,0]);
  face([0,-.1,z],[0,-.1,depth],[0,eaves,depth],[0,eaves,z]);
  face([width,-.1,depth],[width,-.1,z],[width,eaves,z],[width,eaves,depth]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})));
}

const GLASS = ['#3fae8a', '#5fa8e0', '#b57aff', '#ff9be3', '#cfe8ff', '#2f8c6a', '#e8576a'];
const MUG = ['#ffffff', '#ffd6e0', '#cfe8ff', '#d8f5ec', '#e8dcff', '#2a2f3c', '#ff9ab8'];
const SHOE = [['#f4f5f8', '#ff6ad5'], ['#16181f', '#f4f5f8'], ['#2a3f8c', '#f4f5f8'], ['#ff6ad5', '#f4f5f8'], ['#5fe0c8', '#2a2f3c'], ['#c9d2e4', '#3a4152'], ['#8a3a4a', '#16181f'], ['#b57aff', '#f4f5f8']];
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.userData = { c }; return t; }
/* ---------- what is on the screens ---------- */
export function paintShow(x, w, h, kind, t) {
  x.save();
  if (kind === 'anime') { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6ab8ff'); g.addColorStop(1, '#ffd6f2'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const cx = ((i * 83 + t * 12) % (w + 80)) - 40; x.beginPath(); x.ellipse(cx, 24 + i * 9, 30, 9, 0, 0, 7); x.fill(); }
    x.fillStyle = '#ff9ab8'; for (let i = 0; i < 14; i++) { const px = (i * 37 + t * 30) % w, py = (i * 53 + t * 22) % h; x.fillRect(px, py, 3, 3); }
    const bob = Math.sin(t * 3) * 3; x.fillStyle = '#2a2f5a'; x.beginPath(); x.arc(w * 0.35, h * 0.62 + bob, 22, 0, 7); x.fill(); x.fillRect(w * 0.35 - 18, h * 0.7 + bob, 36, 60);
    x.fillStyle = '#e8eef8'; x.beginPath(); x.arc(w * 0.66, h * 0.6, 21, 0, 7); x.fill(); x.fillStyle = '#ff6ad5'; x.fillRect(w * 0.66 - 22, h * 0.5, 44, 10); x.fillStyle = '#3a2a6e'; x.fillRect(w * 0.66 - 17, h * 0.68, 34, 60);
    x.fillStyle = '#fff'; x.fillRect(12, h - 30, w - 24, 22); x.fillStyle = '#2a2f3c'; x.font = '700 12px system-ui'; x.textBaseline = 'middle'; x.fillText(['"I won\'t lose. Not today."', '"Then show me, senpai!"', '"The gate is opening…"'][Math.floor(t / 3) % 3], 20, h - 19); }
  else if (kind === 'music') { x.fillStyle = '#140c2a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const v = (Math.sin(t * 7 + i * 0.9) * 0.5 + 0.5) * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.7 + t))); const bh = v * h * 0.7; x.fillStyle = i % 2 ? '#ff6ad5' : '#5fe0c8'; x.fillRect(10 + i * ((w - 20) / 16), h - 14 - bh, (w - 20) / 16 - 3, bh); }
    x.fillStyle = '#fff'; x.font = '900 18px system-ui'; x.fillText('NEON BEAT FM', 12, 24); }
  else if (kind === 'game') { x.fillStyle = '#1c1f4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a8f6a'; x.fillRect(0, h - 26, w, 26); const off = (t * 40) % 64;
    for (let i = -1; i < 6; i++) { x.fillStyle = '#5a6acc'; x.fillRect(i * 64 - off + 20, h - 60 - (i % 3) * 14, 40, 12); } x.fillStyle = '#ff6ad5'; const jy = Math.abs(Math.sin(t * 4)) * 30; x.fillRect(70, h - 46 - jy, 16, 20);
    x.fillStyle = '#fff'; x.font = '900 13px monospace'; x.fillText('SCORE ' + String(Math.floor(t * 37) % 99999).padStart(5, '0'), 10, 18); }
  else if (kind === 'cctv') { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const cx = (i % 2) * w / 2, cy = (i >> 1) * h / 2; x.fillStyle = ['#2a3040', '#262c3a', '#2e3444', '#283040'][i]; x.fillRect(cx + 2, cy + 2, w / 2 - 4, h / 2 - 4);
      x.fillStyle = 'rgba(200,215,235,.35)'; x.fillRect(cx + 12 + ((t * 6 + i * 20) % 60), cy + 30, 8, 22); x.fillStyle = '#ff5a7a'; if (Math.floor(t * 2) % 2) { x.beginPath(); x.arc(cx + 10, cy + 10, 3, 0, 7); x.fill(); } x.fillStyle = '#c9d2e4'; x.font = '9px monospace'; x.fillText('CAM ' + (i + 1), cx + 16, cy + 13); } }
  else if (kind === 'code') { x.fillStyle = '#121626'; x.fillRect(0, 0, w, h); const C = ['#5fe0c8', '#ff9be3', '#8fd3ff', '#c99aff', '#c9d2e4']; for (let r = 0; r < 12; r++) { let cx = 8 + (r % 3) * 10; for (let k = 0; k < 5; k++) { const ln = 8 + ((r * 7 + k * 13) % 30); x.fillStyle = C[(r + k) % 5]; x.fillRect(cx, 8 + r * 11, ln, 5); cx += ln + 5; } }
    if (Math.floor(t * 2) % 2) { x.fillStyle = '#fff'; x.fillRect(8, 8 + 12 * 11, 6, 8); } }
  else { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1f2a5a'); g.addColorStop(1, '#3a1f5a'); x.fillStyle = g; x.fillRect(0, 0, w, h); // the news
    x.fillStyle = '#ff6ad5'; x.fillRect(0, h - 28, w, 28); x.fillStyle = '#fff'; x.font = '900 14px system-ui'; x.textBaseline = 'middle'; const msg = 'AOZORA NEWS · GATE ACTIVITY LOW · SAKURA LINE ON TIME · CAFÉ HOSHI HIRING · '; x.fillText(msg + msg, -((t * 40) % 520), h - 14);
    x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '900 20px system-ui'; x.fillText('ANN', 12, 20); x.fillStyle = '#ff2f55'; x.beginPath(); x.arc(64, 20, 5, 0, 7); x.fill();
    x.fillStyle = '#e8eef8'; x.beginPath(); x.arc(w * 0.66, 66, 20, 0, 7); x.fill(); x.fillRect(w * 0.66 - 22, 86, 44, 20); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(16, 48, 80, 7); x.fillRect(16, 62, 60, 5); x.fillRect(16, 74, 70, 5); }
  x.restore();
}
/* ---------- posters ---------- */
const POSTERS = {
  anime: ['STARFALL', 'SEASON 2', '#3a2a8c', '#ff6ad5'], idol: ['LUMI★LIVE', 'DOME TOUR', '#ff6ad5', '#5fe0c8'], band: ['NEON CRANES', 'LIVE · FRI', '#16182a', '#5fe0c8'], movie: ['GATE ZERO', 'IN CINEMAS', '#1c2a4a', '#ff5a7a'],
  safety: ['WASH YOUR HANDS', 'Twenty seconds. Every time.', '#f4f8fc', '#3a8fd8'], wanted: ['WANTED', 'Crimson Fang · ¥500,000', '#efe6da', '#8a3a4a'], gym: ['NO PAIN', 'NO GAIN', '#16181f', '#5fe0c8'],
  sale: ['SALE', 'UP TO 50% OFF', '#ff6ad5', '#ffffff'], ramen: ['濃厚', 'TONKOTSU', '#2a1a14', '#ff8a5a'], study: ['STUDY HARD', 'Exams: next week', '#eef2e6', '#3a8fd8'], club: ['DJ HOSHI', 'SAT · ALL NIGHT', '#16182a', '#b57aff'], map: ['AOZORA', 'City map', '#e8f4ff', '#3a8fd8'],
};
function posterTex(kind) { const [a, b, bg, fg] = POSTERS[kind] || POSTERS.anime; return canvasTex(128, 180, (x, w, h) => {
  const light = /^#[ef]/.test(bg); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg); g.addColorStop(1, light ? bg : fg + '66'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = fg; if (kind === 'wanted') { x.fillStyle = '#2a2f3c'; x.fillRect(24, 38, 80, 80); x.fillStyle = '#efe6da'; x.beginPath(); x.arc(64, 70, 18, 0, 7); x.fill(); x.fillRect(46, 90, 36, 28); }
  else if (kind === 'safety' || kind === 'study' || kind === 'map') { x.fillStyle = fg; for (let i = 0; i < 5; i++) x.fillRect(18, 60 + i * 16, 60 + (i * 23) % 40, 6); x.beginPath(); x.arc(96, 104, 14, 0, 7); x.fill(); }
  else { x.globalAlpha = 0.9; x.fillStyle = fg; x.beginPath(); x.arc(64, 82, 34, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = bg; x.beginPath(); x.arc(64, 72, 14, 0, 7); x.fill(); x.fillRect(48, 86, 32, 40); x.fillStyle = '#fff'; for (let i = 0; i < 6; i++) x.fillRect((i * 41) % w, (i * 67) % 50 + 6, 2, 2); }
  x.fillStyle = light ? '#16182a' : '#ffffff'; x.font = `900 ${a.length > 9 ? 13 : 18}px system-ui`; x.textAlign = 'center'; x.fillText(a, 64, 30); x.font = '700 10px system-ui'; x.fillStyle = fg === '#ffffff' ? '#16182a' : fg; x.fillText(b, 64, h - 16); }); }
const CODE = []; // shared monitor textures
export const isSharedMonitor = texture => CODE.includes(texture);
function codeTex() { if (CODE.length < 2) CODE.push(canvasTex(128, 80, (x, w, h) => paintShow(x, w, h, CODE.length ? 'game' : 'code', CODE.length * 3))); return CODE[(Math.random() * CODE.length) | 0]; }

// Per interior, never global. Identical dimensions share immutable buffers.
// Keep native vertex positions since surface shaders sample local coordinates.
export function interiorShapes(){
  const shapes=new Map();
  function get(key,Type,args){
    let shape=shapes.get(key);
    if(!shape){shape=new Type(...args);shapes.set(key,shape);}
    return shape;
  }
  return {
    box:(...dims)=>get('b'+dims.join(','),T.BoxGeometry,dims),
    cylinder:(...dims)=>get('c'+dims.join(','),T.CylinderGeometry,dims),
    sphere:(...dims)=>get('s'+dims.join(','),T.SphereGeometry,dims)
  };
}

export function makeClutter(g, tm, glowTex, WH = 2.6, shapes=interiorShapes()) {
  const I = [], C = [], tvs = [], glows = [], basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  const M = c => typeof c === 'string' ? tm(c) : c;
  const box = (P, w, h, d, x, y, z, m, cast = true) => { const b = new T.Mesh(shapes.box(w, h, d), M(m)); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; P.add(b); return b; };
  const cyl = (P, r1, r2, h, x, y, z, m, seg = 12) => { const c = new T.Mesh(shapes.cylinder(r1, r2, h, seg), M(m)); c.position.set(x, y, z); c.castShadow = true; P.add(c); return c; };
  const ryOf = o => o.side === 'w' ? Math.PI / 2 : o.side === 'e' ? -Math.PI / 2 : o.rot ? Math.PI : (o.ry || 0);
  const grp = (x, z, o = {}) => { const q = new T.Group(); q.position.set(x, 0, z); q.rotation.y = ryOf(o); g.add(q); return q; };
  const wp = (q, lx, lz) => { const c = Math.cos(q.rotation.y), s = Math.sin(q.rotation.y); return [q.position.x + lx * c + lz * s, q.position.z - lx * s + lz * c]; };
  const turned = q => Math.abs(Math.sin(q.rotation.y)) > 0.5;
  const IL = (q, lx, y, lz, w, h, d, c) => { const [x, z] = wp(q, lx, lz); I.push(turned(q) ? [x, y, z, d, h, w, c] : [x, y, z, w, h, d, c]); };
  const CL = (q, lx, y, lz, r, h, c) => { const [x, z] = wp(q, lx, lz); C.push([x, y, z, r, h, c]); };
  let s0 = 1; const seed = n => { s0 = (Math.abs(Math.floor(n * 7919)) % 2147483646) + 1; }, rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647, pk = a => a[(rnd() * a.length) | 0];
  /* ---------- the small things ---------- */
  const cup = (x, y, z) => { const c = pk(MUG); C.push([x, y + 0.045, z, 0.04, 0.09, c]); C.push([x, y + 0.088, z, 0.034, 0.006, '#6a4a3a']); I.push([x + 0.05, y + 0.05, z, 0.014, 0.045, 0.012, c]); };
  const plate = (x, y, z) => { C.push([x, y + 0.008, z, 0.12, 0.014, '#f4f6fa']); const k = rnd();
    if (k < 0.3) { I.push([x, y + 0.04, z, 0.075, 0.05, 0.05, '#f4f1ea']); I.push([x, y + 0.03, z + 0.026, 0.05, 0.03, 0.004, '#16181f']); } // an onigiri, nori wrap facing out
    else if (k < 0.55) { C.push([x, y + 0.035, z, 0.055, 0.045, '#ff9ab8']); C.push([x, y + 0.062, z, 0.012, 0.012, '#e8576a']); } // cake with a berry
    else if (k < 0.8) { for (const d of [-0.035, 0, 0.035]) { I.push([x + d, y + 0.026, z, 0.03, 0.022, 0.07, '#f4f1ea']); I.push([x + d, y + 0.04, z, 0.032, 0.008, 0.07, '#ff8a6a']); } } // salmon nigiri
    else I.push([x + 0.03, y + 0.017, z + 0.02, 0.012, 0.006, 0.14, '#a87a52']); }; // just chopsticks: someone finished
  const phone = (x, y, z) => { const v = rnd() < 0.5, c = pk(['#16181f', '#f4f5f8', '#ff9ab8', '#2a3f8c']); I.push([x, y + 0.006, z, v ? 0.075 : 0.15, 0.012, v ? 0.15 : 0.075, c]); I.push([x, y + 0.0125, z, v ? 0.064 : 0.135, 0.002, v ? 0.135 : 0.064, pk(['#8fd3ff', '#ff9be3', '#5fe0c8', '#c99aff', '#16181f'])]); };
  const bottle = (x, y, z, c) => { c ||= pk(GLASS); const h = 0.15 + rnd() * 0.09; C.push([x, y + h / 2, z, 0.034, h, c]); C.push([x, y + h + 0.034, z, 0.013, 0.07, c]); C.push([x, y + h + 0.075, z, 0.016, 0.018, '#2a2f3c']); I.push([x, y + h * 0.5, z + 0.033, 0.05, 0.06, 0.004, '#f4f5f8']); };
  const can = (x, y, z) => { C.push([x, y + 0.055, z, 0.03, 0.11, pk(['#ff6ad5', '#5fe0c8', '#8fd3ff', '#b57aff', '#e8576a', '#c9d2e4'])]); C.push([x, y + 0.112, z, 0.026, 0.004, '#c9d2e4']); };
  const vape = (x, y, z) => { const v = rnd() < 0.5; I.push([x, y + 0.012, z, v ? 0.026 : 0.11, 0.024, v ? 0.11 : 0.026, pk(['#2a2f3c', '#c9d2e4', '#b57aff', '#5fe0c8'])]); I.push([x + (v ? 0 : 0.064), y + 0.012, z + (v ? 0.064 : 0), 0.02, 0.02, 0.02, '#ff6ad5']); };
  const book = (x, y, z) => { I.push([x, y + 0.015, z, 0.16, 0.03, 0.22, pk(['#3a8fd8', '#ff6ad5', '#5fe0c8', '#8a5e3a', '#b57aff'])]); I.push([x + 0.005, y + 0.031, z, 0.14, 0.002, 0.2, '#f4f1ea']); };
  const laptop = (x, y, z) => { I.push([x, y + 0.01, z, 0.3, 0.02, 0.21, '#c9d2e4']); I.push([x, y + 0.12, z - 0.1, 0.3, 0.2, 0.012, '#c9d2e4']); I.push([x, y + 0.12, z - 0.093, 0.27, 0.17, 0.002, pk(['#8fd3ff', '#c99aff', '#5fe0c8'])]); };
  const ITEMS = { cup, plate, phone, bottle, can, vape, book, laptop };
  // a few small things on a surface (centre, size, top height), chosen from a set
  function surface(x, z, w, d, top, set, n) { if (w < 0.3 || d < 0.25) return; seed(x * 31 + z * 17 + w * 7); const k = n ?? Math.max(1, Math.min(6, Math.round(w * d * 2.4))), used = [];
    for (let i = 0; i < k; i++) for (let t = 0; t < 8; t++) { const px = x + (rnd() - 0.5) * Math.max(0, w - 0.26), pz = z + (rnd() - 0.5) * Math.max(0, d - 0.22); if (used.some(([a, b]) => Math.hypot(a - px, b - pz) < 0.22)) continue; used.push([px, pz]); ITEMS[pk(set)](px, top, pz); break; } }
  /* ---------- TVs ---------- */
  function tv(x, z, o = {}) { const q = grp(x, z, o), w = o.w || 1.5, h = w * 0.57, st = !!o.stand, y = st ? 0.55 + h / 2 + 0.06 : (o.y || 1.6), zf = st ? 0 : 0.04;
    if (st) { box(q, w + 0.3, 0.5, 0.42, 0, 0.25, 0, '#2a2f3c'); box(q, w + 0.32, 0.03, 0.44, 0, 0.51, 0, '#16181f', false); box(q, 0.3, 0.02, 0.2, 0, 0.535, 0, '#16181f', false); box(q, 0.05, 0.08, 0.04, 0, 0.58, 0, '#16181f', false); IL(q, -w / 2 + 0.05, 0.54, 0.05, 0.14, 0.03, 0.06, '#2a2f3c'); }
    box(q, w, h, 0.06, 0, y, zf, '#16181f', false); const tex = canvasTex(192, 108, (c, cw, ch) => paintShow(c, cw, ch, o.show || 'news', 0));
    const s = new T.Mesh(new T.PlaneGeometry(w - 0.07, h - 0.07), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.set(0, y, zf + 0.032); q.add(s); tvs.push({ tex, kind: o.show || 'news', ph: tvs.length * 1.7 });
    if (!st) box(q, 0.02, y - h / 2, 0.02, w * 0.3, (y - h / 2) / 2, 0.015, '#16181f', false); // the cable down the wall
    const [gx, gz] = wp(q, 0, 0.6); glows.push([gx, y, gz, '#8fa8ff']); return q; }
  /* ---------- a PC on a desk ---------- */
  function pc(x, z, o = {}) { const q = grp(x, z, o), w = o.w || 1.6, d = o.d || 0.75;
    box(q, w, 0.05, d, 0, 0.74, 0, o.col || '#2a2f3c'); for (const s of [-1, 1]) box(q, 0.05, 0.72, d - 0.08, s * (w / 2 - 0.04), 0.36, 0, '#16181f', false);
    for (const mx of o.dual ? [-0.34, 0.34] : [0]) { box(q, 0.64, 0.38, 0.04, mx, 1.08, -d / 2 + 0.16, '#16181f'); const sc = new T.Mesh(new T.PlaneGeometry(0.59, 0.33), new T.MeshBasicMaterial({ map: codeTex(), toneMapped: false })); sc.position.set(mx, 1.08, -d / 2 + 0.182); q.add(sc);
      IL(q, mx, 0.86, -d / 2 + 0.14, 0.05, 0.2, 0.04, '#2a2f3c'); IL(q, mx, 0.768, -d / 2 + 0.14, 0.22, 0.012, 0.14, '#2a2f3c'); }
    IL(q, -0.05, 0.774, 0.06, 0.48, 0.022, 0.15, '#1c2034'); IL(q, -0.05, 0.786, 0.06, 0.44, 0.004, 0.11, pk(['#b57aff', '#ff6ad5', '#5fe0c8'])); IL(q, 0.36, 0.766, 0.07, 0.25, 0.004, 0.21, '#3a2a6e'); IL(q, 0.36, 0.776, 0.07, 0.06, 0.02, 0.1, '#1c2034');
    box(q, 0.22, 0.48, 0.45, w / 2 - 0.25, 0.25, -0.05, '#16181f'); box(q, 0.012, 0.4, 0.02, w / 2 - 0.36, 0.26, 0.18, basic(pk(['#ff6ad5', '#5fe0c8', '#b57aff'])), false);
    cup(...wp(q, -w / 2 + 0.22, 0.12).flatMap((v, i) => i ? [0.765, v] : [v])); if (rnd() < 0.6) can(...wp(q, -w / 2 + 0.42, -0.12).flatMap((v, i) => i ? [0.765, v] : [v]));
    if (!o.noChair) { const ch = new T.Group(); ch.position.set(0, 0, d / 2 + 0.35); q.add(ch); const cc = o.chair || '#ff6ad5'; box(ch, 0.5, 0.09, 0.5, 0, 0.48, 0, cc); box(ch, 0.48, 0.66, 0.09, 0, 0.84, 0.22, cc); box(ch, 0.05, 0.4, 0.05, 0, 0.24, 0, '#16181f', false); box(ch, 0.46, 0.04, 0.46, 0, 0.04, 0, '#16181f', false); }
    cable(...wp(q, w / 2 - 0.25, 0.1), ...wp(q, w / 2 + 0.2, -d / 2 + 0.05)); return q; }
  /* ---------- fridges ---------- */
  function fridge(x, z, o = {}) { const q = grp(x, z, o), w = o.w || 0.9, d = o.d || 0.7, h = o.h || 1.85;
    if (o.glass) { box(q, w, h, d, 0, h / 2, 0, o.col || '#2a3150'); const inner = new T.Mesh(new T.PlaneGeometry(w - 0.12, h - 0.42), basic('#eaf6ff')); inner.position.set(0, h / 2 + 0.02, d / 2 + 0.005); q.add(inner);
      for (let r = 0; r < 4; r++) { const y = 0.26 + r * ((h - 0.5) / 4); IL(q, 0, y, d / 2 - 0.02, w - 0.14, 0.012, 0.06, '#9aa4b8'); for (let k = 0; k < Math.floor((w - 0.14) / 0.1); k++) { const lx = -w / 2 + 0.12 + k * 0.1; if ((r + k) % 3 === 0) { const [a, b] = wp(q, lx, d / 2 + 0.04); C.push([a, y + 0.07, b, 0.03, 0.13, pk(['#ff6ad5', '#5fe0c8', '#8fd3ff', '#b57aff'])]); } else { const [a, b] = wp(q, lx, d / 2 + 0.04); bottle(a, y, b); } } }
      const gl = new T.Mesh(new T.PlaneGeometry(w - 0.06, h - 0.36), new T.MeshLambertMaterial({ color: '#dff2ff', transparent: true, opacity: 0.16, depthWrite: false })); gl.position.set(0, h / 2 + 0.02, d / 2 + 0.09); q.add(gl);
      box(q, 0.03, 0.6, 0.04, w / 2 - 0.08, h / 2, d / 2 + 0.11, '#c9d2e4', false); const sg = new T.Mesh(new T.PlaneGeometry(w - 0.1, 0.18), new T.MeshBasicMaterial({ map: canvasTex(128, 24, (c, cw, ch) => { c.fillStyle = '#16182a'; c.fillRect(0, 0, cw, ch); c.fillStyle = o.sign || '#5fe0c8'; c.font = '900 15px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.text || 'COLD DRINKS', cw / 2, ch / 2 + 1); }), toneMapped: false })); sg.position.set(0, h - 0.13, d / 2 + 0.012); q.add(sg);
      const [gx, gz] = wp(q, 0, d / 2 + 0.5); glows.push([gx, h * 0.6, gz, '#dff2ff']); return q; }
    const c = o.col || '#e8eef8'; box(q, w, h, d, 0, h / 2, 0, c); box(q, w + 0.005, 0.015, d + 0.005, 0, h * 0.68, 0, '#9aa4b8', false); // freezer seam
    for (const [y, hh] of [[h * 0.84, 0.3], [h * 0.42, 0.5]]) box(q, 0.03, hh, 0.05, -w / 2 + 0.1, y, d / 2 + 0.03, '#9aa4b8', false);
    for (let i = 0; i < 5; i++) IL(q, -0.05 + (i % 3) * 0.16, h * 0.5 + (i * 0.13) % 0.5, d / 2 + 0.006, 0.07 + (i % 2) * 0.03, 0.08, 0.01, pk(['#ff6ad5', '#5fe0c8', '#8fd3ff', '#ffffff', '#c99aff'])); // magnets and a photo
    IL(q, 0.12, h + 0.12, 0, 0.18, 0.24, 0.08, '#ff9ab8'); IL(q, -0.15, h + 0.08, 0.05, 0.14, 0.16, 0.1, '#c9d2e4'); return q; }
  /* ---------- the ice machine ---------- */
  function icemaker(x, z, o = {}) { const q = grp(x, z, o), w = o.w || 0.75, d = o.d || 0.65;
    box(q, w, 0.85, d, 0, 0.425, 0, '#c9d2e4'); box(q, w - 0.08, 0.42, 0.02, 0, 0.36, d / 2 + 0.01, '#9aa4b8', false); box(q, w * 0.5, 0.04, 0.05, 0, 0.6, d / 2 + 0.03, '#2a2f3c', false); // the bin door and its handle
    box(q, w, 0.45, d * 0.9, 0, 1.08, -d * 0.05, '#dfe5ee'); const lab = new T.Mesh(new T.PlaneGeometry(w * 0.6, 0.12), new T.MeshBasicMaterial({ map: canvasTex(96, 20, (c, cw, ch) => { c.fillStyle = '#2a3150'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#8fd3ff'; c.font = '900 13px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ICE ❄', cw / 2, ch / 2 + 1); }), toneMapped: false })); lab.position.set(0, 1.12, d * 0.4 + 0.005); q.add(lab);
    box(q, 0.03, 0.03, 0.01, w / 2 - 0.08, 1.2, d * 0.4 + 0.006, basic('#5fe0c8'), false);
    // an open tray on top, heaped with cubes (seen from above, which is where the camera is)
    box(q, w * 0.9, 0.05, d * 0.7, 0, 1.33, -d * 0.05, '#9aa4b8', false); seed(x * 13 + z);
    for (let i = 0; i < 18; i++) IL(q, -w * 0.38 + (i % 6) * w * 0.15 + rnd() * 0.02, 1.37 + rnd() * 0.04, -d * 0.3 + Math.floor(i / 6) * d * 0.2, 0.07, 0.06, 0.07, rnd() < 0.5 ? '#eef8ff' : '#cfefff');
    IL(q, w * 0.36, 1.4, 0.1, 0.06, 0.03, 0.18, '#c9d2e4'); return q; } // the scoop
  /* ---------- a bar shelf of bottles, lit from behind ---------- */
  function barshelf(x, z, o = {}) { const q = grp(x, z, o), w = o.w || 3; const back = new T.Mesh(new T.PlaneGeometry(w, 1.2), basic(o.glow || '#3a2a6e')); back.position.set(0, 1.55, 0.02); q.add(back);
    for (let r = 0; r < 3; r++) { const y = 1.02 + r * 0.38; box(q, w, 0.03, 0.22, 0, y, 0.12, '#c9d2e4', false); for (let k = 0; k < Math.floor(w / 0.12); k++) { const [a, b] = wp(q, -w / 2 + 0.08 + k * 0.12, 0.12); bottle(a, y + 0.015, b); } }
    const [gx, gz] = wp(q, 0, 0.7); glows.push([gx, 1.6, gz, o.glow || '#b57aff']); return q; }
  /* ---------- posters ---------- */
  function poster(x, z, o = {}) { const q = grp(x, z, o), w = o.w || 0.7, h = w * 1.4, y = o.y || 1.6; box(q, w + 0.04, h + 0.04, 0.02, 0, y, 0.01, o.frame || '#2a2f3c', false);
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: posterTex(o.kind || 'anime') })); p.position.set(0, y, 0.025); q.add(p); return q; }
  /* ---------- hanging bulbs ---------- */
  function bulbs(x, z, o = {}) { const n = o.n || 3, span = o.span ?? 1.2, bm = basic(o.col || '#fff4fb'), cord = tm('#16181f');
    for (let i = 0; i < n; i++) { const bx = x + (n > 1 ? (i / (n - 1) - 0.5) * span * (n - 1) : 0), drop = 0.7 + ((i * 37) % 3) * 0.15, by = WH - drop;
      const cd = new T.Mesh(shapes.cylinder(0.008, 0.008, drop, 4), cord); cd.position.set(bx, WH - drop / 2, z); g.add(cd);
      if (o.shade) { const sh = new T.Mesh(new T.ConeGeometry(0.17, 0.14, 14, 1, true), new T.MeshLambertMaterial({ color: o.shade, side: T.DoubleSide })); sh.position.set(bx, by - 0.02, z); g.add(sh); }
      const b = new T.Mesh(shapes.sphere(0.055, 10, 8), bm); b.position.set(bx, by - 0.1, z); g.add(b); const cap = new T.Mesh(shapes.cylinder(0.022, 0.022, 0.05, 8), tm('#c9d2e4')); cap.position.set(bx, by - 0.04, z); g.add(cap);
      if (glowTex) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: o.col || '#ffe6f6', transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending })); sp.position.set(bx, by - 0.1, z); sp.scale.setScalar(0.5); g.add(sp); } }
    glows.push([x, WH - 0.9, z, o.col || '#fff0f8']); }
  /* ---------- cables on the floor ---------- */
  function cable(x0, z0, x1, z1, col = '#16181f') { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); if (L < 0.05) return; seed(x0 * 3 + z1);
    const pts = [new T.Vector3(x0, 0.015, z0)]; for (let i = 1; i < 4; i++) { const k = i / 4, wob = (rnd() - 0.5) * Math.min(0.5, L * 0.25); pts.push(new T.Vector3(x0 + dx * k - dz / L * wob, 0.015, z0 + dz * k + dx / L * wob)); } pts.push(new T.Vector3(x1, 0.015, z1));
    const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, 0.014, 5), M(col)); tb.receiveShadow = true; g.add(tb); }
  function cables(x, z, o = {}) { const [x1, z1] = o.to || [x + 1, z]; cable(x, z, x1, z1, o.col); if (o.strip !== false) { I.push([x, 0.02, z, 0.32, 0.04, 0.08, '#f4f5f8']); for (let i = 0; i < 3; i++) I.push([x - 0.1 + i * 0.1, 0.042, z, 0.04, 0.012, 0.05, '#2a2f3c']); I.push([x + 0.14, 0.043, z, 0.015, 0.01, 0.015, '#ff6ad5']); }
    for (const e of o.more || []) cable(x, z, e[0], e[1], o.col); }
  /* ---------- shoes ---------- */
  function shoePair(q, lx, y, lz, c) { for (const s of [-1, 1]) { const px = lx + s * 0.065; IL(q, px, y + 0.015, lz, 0.1, 0.03, 0.26, c[1]); IL(q, px, y + 0.06, lz - 0.04, 0.094, 0.07, 0.17, c[0]); IL(q, px, y + 0.042, lz + 0.075, 0.09, 0.04, 0.09, c[0]); IL(q, px, y + 0.098, lz - 0.075, 0.07, 0.012, 0.08, c[1]); } }
  function shoes(x, z, o = {}) { const q = grp(x, z, o), w = o.w || 1.4; seed(x * 5 + z * 3);
    if (o.rack) { const d = 0.36; box(q, w, 0.03, d, 0, 0.02, 0, '#a87a52', false); box(q, w, 0.03, d, 0, 0.34, 0, '#a87a52', false); box(q, w, 0.03, d, 0, 0.66, 0, '#a87a52', false); for (const s of [-1, 1]) box(q, 0.03, 0.68, d, s * w / 2, 0.34, 0, '#8a5e3a', false);
      for (const y of [0.035, 0.355, 0.675]) for (let k = 0; k < Math.floor(w / 0.3); k++) if (rnd() < 0.85) shoePair(q, -w / 2 + 0.17 + k * 0.3, y, 0, pk(SHOE)); return q; }
    for (let k = 0; k < Math.max(1, Math.floor(w / 0.32)); k++) shoePair(q, -w / 2 + 0.16 + k * 0.32 + (rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.08, pk(SHOE)); return q; }
  /* ---------- rumpled sheets on a bed (top of the mattress at y) ---------- */
  function sheets(x, z, w, d, y, col = '#ffd6e8') { seed(x + z * 9); const q = new T.Group(); q.position.set(x, y, z); g.add(q);
    for (let i = 0; i < 4; i++) { const s = new T.Mesh(shapes.box(w * (0.96 - i * 0.05), 0.05, d * 0.16), tm(i % 2 ? col : '#ffffff')); s.position.set((rnd() - 0.5) * 0.06, 0.025 + (i % 2) * 0.03, -d * 0.08 + i * d * 0.13); s.rotation.set((rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.1); s.castShadow = true; q.add(s); }
    const fold = new T.Mesh(shapes.box(w * 0.98, 0.07, d * 0.12), tm('#ffffff')); fold.position.set(0, 0.06, -d * 0.18); q.add(fold);
    const pl = new T.Mesh(shapes.box(w * 0.6, 0.1, d * 0.16), tm('#f4f6fa')); pl.position.set(0, 0.07, -d * 0.4); pl.rotation.y = 0.05; q.add(pl); return q; }
  /* ---------- batch the small things ---------- */
  function finish() { const m4 = new T.Matrix4(), c = new T.Color();
    if (I.length) { const im = new T.InstancedMesh(shapes.box(1, 1, 1), new T.MeshLambertMaterial(), I.length); I.forEach(([x, y, z, w, h, d, col], i) => { m4.makeScale(w, h, d); m4.setPosition(x, y, z); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(col)); }); im.receiveShadow = true; g.add(im); }
    if (C.length) { const im = new T.InstancedMesh(shapes.cylinder(1, 1, 1, 10), new T.MeshLambertMaterial(), C.length); C.forEach(([x, y, z, r, h, col], i) => { m4.makeScale(r, h, r); m4.setPosition(x, y, z); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(col)); }); im.receiveShadow = true; g.add(im); } }
  // repaint the TV shows now and then (a few times a second is plenty)
  function tick(t) { for (const v of tvs) { const c = v.tex.userData.c; paintShow(c.getContext('2d'), c.width, c.height, v.kind, t + v.ph); v.tex.needsUpdate = true; } }
  return { surface, tv, pc, fridge, icemaker, barshelf, poster, bulbs, cables, cable, shoes, sheets, finish, tick, tvs, glows, items: ITEMS, seed };
}
