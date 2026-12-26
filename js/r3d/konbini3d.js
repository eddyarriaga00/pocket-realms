import {roomCeiling} from './clutter.js';
// The Aozora Mart interior: one group in room units (1 = a tile; x east, z south from the north-west corner, y up from the
// floor). Built once, the first time you walk in. Shelves are filled with instanced packets in bright konbini colours,
// fridges glow, laptops are lit, and a dark frame round the walls hides the sea the room is moored over.
import * as T from 'three';
const W = 12, H = 9, WH = 2.2;
const PACK = ['#ff6ad5', '#5fe0c8', '#8fd3ff', '#ff9a6b', '#c99aff', '#ff5a7a', '#ffffff', '#3a8fd8', '#ffb3c8', '#7ad08a', '#ff8a3a', '#2a3150'];
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function signTex(text, bg, fg, w = 256, h = 64) { return canvasTex(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `900 ${h * 0.56}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2); }); }
export function buildKonbini(tm, glowTex) {
  const g = new T.Group(), lam = c => new T.MeshLambertMaterial({ color: c }), basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  const box = (w, h, d, x, y, z, m, cast = false) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; g.add(b); return b; };
  // floor: big pale tiles with grout, a little sheen
  const ft = canvasTex(256, 256, (x) => { x.fillStyle = '#e9edf2'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#f4f6f9' : '#e3e8ef'; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } x.strokeStyle = 'rgba(120,130,150,.35)'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.moveTo(0, 128); x.lineTo(256, 128); x.stroke(); });
  const depth=H+4;
  ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(W, depth);
  const floor = new T.Mesh(new T.BoxGeometry(W, 0.3, depth), [lam('#cfd6e0'), lam('#cfd6e0'), new T.MeshLambertMaterial({ map: ft }), lam('#cfd6e0'), lam('#cfd6e0'), lam('#cfd6e0')]); floor.position.set(W / 2, -0.15, depth / 2); floor.receiveShadow = true; g.add(floor);
  // walls: cream inside, a teal and pink brand stripe, dark caps you see from above
  const wallM = lam('#f4f1ea'), capM = basic('#1c2030'), t = 0.22;
  const wall = (w, d, x, z) => { box(w, WH, d, x, WH / 2, z, wallM); const c = box(w + 0.02, 0.06, d + 0.02, x, WH + 0.03, z, capM); c.receiveShadow = false; };
  wall(W + t * 2, t, W / 2, -t / 2); wall(t, H, -t / 2, H / 2); wall(t, H, W + t / 2, H / 2);
  const stripe = (w, d, x, z, y, c) => box(w, 0.09, d, x, y, z, basic(c));
  for (const [y, c] of [[1.62, '#5fe0c8'], [1.73, '#ff6ad5']]) { stripe(W, 0.02, W / 2, 0.005, y, c); stripe(0.02, H, 0.005, H / 2, y, c); stripe(0.02, H, W - 0.005, H / 2, y, c); }
  // the dark frame round the room: hides the sea, and reads as the cut-away of a building
  roomCeiling(g,W,H,WH,'#9da6b3');
  const voidM = basic('#0b0d16', { fog: false }); for (const [w, d, x, z] of [[160, 70, W / 2, -35 - t], [70, H + t * 2, -35 - t, H / 2], [70, H + t * 2, W + 35 + t, H / 2]]) { const v = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), voidM); v.position.set(x, WH + 0.02, z); g.add(v); }
  { const v = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), voidM); v.position.set(W / 2, -0.32, H / 2); g.add(v); }
  // the doors: two glass leaves that slide apart, a bright street beyond, a mat
  const front=new T.Group();
  const start=g.children.length;
  wall(5 + t, t, 2.5 - t / 2, H + t / 2); wall(5 + t, t, 9.5 + t / 2, H + t / 2);
  const glass = new T.MeshLambertMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.28, depthWrite: false }), frame = lam('#9aa4b8');
  const street = new T.Mesh(new T.PlaneGeometry(2.4, WH), basic('#cfe6ff')); street.position.set(6, WH / 2, H + 0.3); street.rotation.y = Math.PI; g.add(street);
  const doors = []; for (const s of [-1, 1]) { const d = new T.Group(); const p = new T.Mesh(new T.BoxGeometry(1.0, WH - 0.15, 0.04), glass); p.position.y = (WH - 0.15) / 2; d.add(p); const f = new T.Mesh(new T.BoxGeometry(1.02, 0.06, 0.06), frame); f.position.y = WH - 0.15; d.add(f); d.position.set(6 + s * 0.5, 0, H + 0.02); g.add(d); doors.push({ d, s }); }
  box(2.1, 0.12, 0.08, 6, WH - 0.06, H + 0.03, frame);
  const logo = new T.Mesh(new T.PlaneGeometry(1.9, 0.38), new T.MeshBasicMaterial({ map: signTex('AOZORA MART', '#5fe0c8', '#ffffff', 512, 104), toneMapped: false })); logo.position.set(6, WH - 0.35, H - 0.13); logo.rotation.y = Math.PI; g.add(logo);
  front.add(...g.children.slice(start));g.add(front);
  box(2, 0.012, 1.1, 6, 0.006, H - 0.6, lam('#3a4152'));
  // packets on shelves: one instanced set of little boxes, one of bottles
  const packs = [], bottles = []; const addPack = (x, y, z, w, h, d) => packs.push([x, y, z, w, h, d]); const addBottle = (x, y, z, h) => bottles.push([x, y, z, h]);
  const shelfM = lam('#dfe3ea'), shelfD = lam('#a9b2c2');
  // drinks fridges along the north wall: five doors, lit inside
  for (let k = 0; k < 5; k++) { const x0 = 0.25 + k * 1.58, cx = x0 + 0.79;
    const fb = lam('#2d3346'); box(1.58, 0.14, 0.86, cx, 1.55, 0.47, fb); box(1.58, 0.1, 0.86, cx, 0.05, 0.47, fb); box(0.07, 1.62, 0.86, x0 + 0.035, 0.81, 0.47, fb); box(0.07, 1.62, 0.86, x0 + 1.545, 0.81, 0.47, fb);
    const inner = box(1.46, 1.4, 0.04, cx, 0.8, 0.06, basic('#eaf6ff')); inner.receiveShadow = false; const lit = box(1.4, 0.03, 0.05, cx, 1.47, 0.85, basic('#ffffff')); lit.receiveShadow = false;
    for (let r = 0; r < 4; r++) { const y = 0.24 + r * 0.33; box(1.42, 0.02, 0.7, cx, y, 0.45, lam('#3a4152')); for (let q = 0; q < 9; q++) for (let d = 0; d < 3; d++) addBottle(x0 + 0.17 + q * 0.153, y + 0.0125, 0.24 + d * 0.19, 0.22 + ((q + k + d) % 3) * 0.025); }
    const door = new T.Mesh(new T.BoxGeometry(1.5, 1.44, 0.03), new T.MeshLambertMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.16, depthWrite: false, emissive: '#3a6a8a', emissiveIntensity: 0.4 })); door.position.set(cx, 0.84, 0.9); g.add(door);
    box(0.03, 1.2, 0.04, x0 + 1.4, 0.86, 0.93, lam('#c9d2e4')); }
  { const s = new T.Mesh(new T.PlaneGeometry(2.4, 0.3), new T.MeshBasicMaterial({ map: signTex('COLD DRINKS', '#3a8fd8', '#ffffff', 384, 48), toneMapped: false })); s.position.set(4.1, 1.85, 0.92); g.add(s); }
  // two gondolas: a back board, three shelves each side, packets both faces, end caps
  const gondola = (x0, x1, z0, z1, label, col) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = x1 - x0, D = z1 - z0;
    box(L, 0.12, D, cx, 0.06, cz, shelfD); box(L, 1.08, 0.05, cx, 0.6, cz, shelfM);
    for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) { const y = 0.14 + r * 0.32, z = cz + sd * D / 4; box(L, 0.025, D / 2 - 0.03, cx, y, z, shelfM); box(L, 0.05, 0.012, cx, y + 0.01, cz + sd * (D / 2 - 0.01), basic(col));
      for (let x = x0 + 0.12; x < x1 - 0.1; x += 0.19 + ((x * 7) % 0.06)) { const h = 0.12 + ((x * 13 + r) % 0.12), w = 0.12 + ((x * 3) % 0.05); addPack(x, y + 0.0125 + h / 2, z + sd * 0.03, w, h, 0.18); } }
    for (const ex of [x0 - 0.05, x1 + 0.05]) box(0.1, 1.12, D + 0.04, ex, 0.56, cz, lam('#c9d2e4'));
    const s = new T.Mesh(new T.PlaneGeometry(1.5, 0.3), new T.MeshBasicMaterial({ map: signTex(label, col, '#ffffff', 320, 64), toneMapped: false, side: T.DoubleSide })); s.position.set(cx, 1.42, cz); g.add(s);
    const pole = box(0.03, 0.3, 0.03, cx, 1.22, cz, frame); pole.castShadow = false; };
  gondola(1.6, 6.4, 2.6, 3.3, 'SNACKS', '#ff6ad5'); gondola(1.6, 6.4, 4.8, 5.5, 'DAILY GOODS', '#b57aff');
  // book bags hung on the goods end cap, in their three colours
  for (const [i, c] of [[0, '#ff6ad5'], [1, '#2a3150'], [2, '#5fe0c8']]) { const b = box(0.26, 0.32, 0.12, 6.55, 0.95 - i * 0.33, 5.15, tm(c), true); b.rotation.y = Math.PI / 2; box(0.18, 0.1, 0.05, 6.62, 0.88 - i * 0.33, 5.15, tm(c === '#2a3150' ? '#ff6ad5' : '#2a3150')); }
  // the hot case and coffee machine in the north-east corner
  box(2.8, 0.86, 0.9, 10.6, 0.43, 0.45, lam('#3a4152'));
  { const hc = box(1.5, 0.42, 0.7, 10.0, 1.07, 0.45, new T.MeshLambertMaterial({ color: '#ffd6b8', transparent: true, opacity: 0.35, emissive: '#ff8a3a', emissiveIntensity: 0.55, depthWrite: false })); hc.castShadow = false;
    for (let q = 0; q < 8; q++) { const b = new T.Mesh(new T.SphereGeometry(0.07 + (q % 3) * 0.01, 10, 8), tm(q % 3 === 0 ? '#ffe6cf' : q % 3 === 1 ? '#c9874a' : '#e0a060')); b.position.set(9.4 + (q % 4) * 0.36, 0.95, 0.3 + ((q / 4) | 0) * 0.3); g.add(b); } }
  { const cm = box(0.6, 0.8, 0.55, 11.5, 1.26, 0.4, tm('#2a2f3c'), true); const sc = box(0.4, 0.16, 0.01, 11.5, 1.48, 0.68, basic('#5fe0c8')); sc.receiveShadow = false; box(0.18, 0.04, 0.18, 11.5, 0.9, 0.55, lam('#c9d2e4'));
    for (let q = 0; q < 4; q++) { const c = new T.Mesh(new T.CylinderGeometry(0.05, 0.04, 0.1, 10), lam('#f4f1ea')); c.position.set(10.9 + q * 0.12, 0.91, 0.75); g.add(c); } }
  { const s = new T.Mesh(new T.PlaneGeometry(1.4, 0.28), new T.MeshBasicMaterial({ map: signTex('HOT FOOD ☕', '#ff8a5a', '#ffffff', 320, 64), toneMapped: false })); s.position.set(10.4, 1.85, 0.12); g.add(s); }
  // the magazine rack on the west wall: slanted rows of bright covers
  box(0.55, 1.2, 4.6, 0.27, 0.6, 3.9, lam('#c9d2e4'));
  for (let r = 0; r < 4; r++) for (let q = 0; q < 10; q++) { const m = new T.Mesh(new T.PlaneGeometry(0.3, 0.38), lam(PACK[(q * 5 + r * 3) % PACK.length])); m.position.set(0.58, 0.32 + r * 0.27, 1.85 + q * 0.43); m.rotation.y = Math.PI / 2; m.rotation.x = -0.25; g.add(m); }
  // the tech table: three open laptops with lit screens
  box(2.4, 0.06, 0.8, 2.4, 0.72, 7.4, tm('#d8c2a8')); for (const x of [1.35, 3.45]) box(0.06, 0.7, 0.7, x, 0.36, 7.4, lam('#3a4152'));
  const screens = []; for (let q = 0; q < 3; q++) { const x = 1.7 + q * 0.7, base = box(0.44, 0.025, 0.3, x, 0.765, 7.45, tm(q === 1 ? '#2a3150' : '#c9d2e4'));
    const lid = new T.Group(); lid.position.set(x, 0.78, 7.3); lid.rotation.x = -0.25; const sh = new T.Mesh(new T.BoxGeometry(0.44, 0.3, 0.015), tm(q === 1 ? '#2a3150' : '#c9d2e4')); sh.position.y = 0.15; lid.add(sh);
    const scr = new T.Mesh(new T.PlaneGeometry(0.4, 0.26), basic(['#5fe0c8', '#ff6ad5', '#8fd3ff'][q])); scr.position.set(0, 0.15, 0.009); lid.add(scr); g.add(lid); screens.push(scr); }
  { const s = new T.Mesh(new T.PlaneGeometry(1.2, 0.26), new T.MeshBasicMaterial({ map: signTex('LAPTOPS', '#2a3f8c', '#5fe0c8', 256, 56), toneMapped: false })); s.position.set(2.4, 1.15, 7.02); g.add(s); }
  // the counter, the till, and the clerk's back shelf
  box(0.8, 0.9, 4.4, 8.8, 0.45, 4.2, lam('#f4f1ea')); box(0.92, 0.05, 4.5, 8.8, 0.92, 4.2, tm('#d8c2a8')); box(0.04, 0.5, 4.4, 8.39, 0.45, 4.2, basic('#5fe0c8'));
  box(2.2, 0.9, 0.3, 10.3, 0.45, 1.85, lam('#f4f1ea')); box(2.2, 0.9, 0.3, 10.3, 0.45, 6.25, lam('#f4f1ea'));
  { const reg = box(0.36, 0.2, 0.3, 8.85, 1.05, 3.4, tm('#2a2f3c'), true); const rs = box(0.3, 0.2, 0.02, 8.7, 1.22, 3.4, basic('#5fe0c8')); rs.rotation.y = Math.PI / 2; rs.rotation.x = 0; box(0.14, 0.04, 0.2, 8.6, 0.96, 4.1, tm('#3a4152')); }
  box(0.5, 1.7, 4.9, 11.7, 0.85, 4.3, lam('#c9d2e4')); for (let r = 0; r < 4; r++) for (let z = 2.0; z < 6.6; z += 0.22) addPack(11.42, 0.28 + r * 0.4, z, 0.08, 0.16, 0.16);
  // a stack of red baskets by the door, a bin, a little umbrella stand
  for (let q = 0; q < 5; q++) box(0.5, 0.06, 0.34, 4.3, 0.05 + q * 0.07, 8.45, tm('#ff5a7a'));
  box(0.4, 0.55, 0.4, 7.6, 0.28, 8.5, tm('#3a8fd8')); { const st = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.5, 14, 1, true), lam('#9aa4b8')); st.position.set(8.2, 0.25, 8.5); g.add(st); for (let q = 0; q < 3; q++) { const u = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.75, 6), basic(['#ff6ad5', '#8fd3ff', '#ffffff'][q])); u.position.set(8.15 + q * 0.05, 0.45, 8.48); u.rotation.z = (q - 1) * 0.12; g.add(u); } }
  // the instanced goods
  if (packs.length) { const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), packs.length), m4 = new T.Matrix4(), c = new T.Color();
    packs.forEach(([x, y, z, w, h, d], i) => { m4.makeScale(w, h, d); m4.setPosition(x, y, z); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(PACK[(i * 7 + (i >> 3)) % PACK.length])); }); im.castShadow = false; im.receiveShadow = true; g.add(im); }
  if (bottles.length) { const im = new T.InstancedMesh(new T.CylinderGeometry(0.06, 0.066, 1, 8), new T.MeshBasicMaterial({ toneMapped: false }), bottles.length), m4 = new T.Matrix4(), c = new T.Color();
    bottles.forEach(([x, y, z, h], i) => { m4.makeScale(1, h, 1); m4.setPosition(x, y + h / 2, z); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(PACK[(i * 5 + (i >> 2)) % PACK.length]).multiplyScalar(0.92)); }); g.add(im); }
  { const atm = buildAtm(tm); atm.g.position.set(11.55, 0, 8.35); atm.g.rotation.y = -Math.PI / 2; g.add(atm.g); }
  // the alarm: a red beacon over the till that spins when the store is robbed
  const alarm = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff2f55', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); alarm.position.set(10.3, 2.0, 4.2); alarm.scale.setScalar(3); g.add(alarm);
  const bulb = box(0.16, 0.12, 0.16, 10.3, 2.12, 1.86, basic('#5a1020'));
  return { g, front, doors, screens, alarm, bulb, W, H, WH };
}
// an Aozora Bank ATM: a slim grey kiosk, a teal screen, a keypad, a card slot and a lit header. Its screen faces +z.
export function buildAtm(tm) {
  const g = new T.Group(), add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  add(new T.BoxGeometry(0.62, 1.42, 0.46), tm('#c9d2e4'), 0, 0.71, 0); add(new T.BoxGeometry(0.66, 0.08, 0.5), tm('#3a4152'), 0, 0.04, 0);
  add(new T.BoxGeometry(0.56, 0.5, 0.12), tm('#3a4152'), 0, 1.02, 0.25).rotation.x = -0.2;
  const scr = new T.Mesh(new T.PlaneGeometry(0.42, 0.28), new T.MeshBasicMaterial({ color: '#5fe0c8', toneMapped: false })); scr.position.set(0, 1.05, 0.315); scr.rotation.x = -0.2; g.add(scr);
  add(new T.BoxGeometry(0.4, 0.05, 0.22), tm('#2a2f3c'), 0, 0.72, 0.32); for (let q = 0; q < 9; q++) add(new T.BoxGeometry(0.06, 0.015, 0.05), tm('#e8eef8'), -0.08 + (q % 3) * 0.08, 0.755, 0.27 + ((q / 3) | 0) * 0.06);
  add(new T.BoxGeometry(0.16, 0.02, 0.02), new T.MeshBasicMaterial({ color: '#ff6ad5', toneMapped: false }), 0.16, 0.85, 0.24);
  const head = new T.Mesh(new T.BoxGeometry(0.64, 0.18, 0.48), new T.MeshBasicMaterial({ color: '#5fe0c8', toneMapped: false })); head.position.y = 1.5; g.add(head);
  const c = document.createElement('canvas'); c.width = 128; c.height = 36; const x = c.getContext('2d'); x.fillStyle = '#5fe0c8'; x.fillRect(0, 0, 128, 36); x.fillStyle = '#0c1426'; x.font = '900 26px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ATM', 64, 19);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const lab = new T.Mesh(new T.PlaneGeometry(0.62, 0.17), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); lab.position.set(0, 1.5, 0.245); g.add(lab);
  return { g, scr };
}
