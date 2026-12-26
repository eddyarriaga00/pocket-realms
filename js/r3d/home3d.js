import {oakBoards,coverlet,compass} from './house-finishes.js';
import {deskKit} from './kitbag.js';
// Your Place, inside: one group in room units (1 = a tile; x east, z south from the north-west corner, y up from the
// floor). A warm studio: oak floor, a wide window over the city skyline (lit windows at night), a bed with a pink duvet,
// a wardrobe, a desk with a monitor, a teal couch facing the TV, a kitchen run with a fridge, a genkan by the door with
// shoes, plants, and a shelf whose trophies fill in as you earn feats.
import * as T from 'three';
import { roomCeiling, makeClutter } from './clutter.js';
const W = 14, H = 9, WH = 2.4;
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { c }; return t; }
function skyline(night) { return canvasTex(512, 160, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); if (night) { g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#3a2a6e'); } else { g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#e8f4ff'); } x.fillStyle = g; x.fillRect(0, 0, w, h);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let layer = 0; layer < 2; layer++) for (let bx = -10; bx < w; ) { const bw = 20 + r() * 40, bh = (layer ? 50 : 80) + r() * (layer ? 50 : 70); x.fillStyle = night ? (layer ? '#1a1f3e' : '#252b52') : (layer ? '#9fb4d8' : '#c9d6ea'); x.fillRect(bx, h - bh, bw, bh);
    for (let wy = h - bh + 6; wy < h - 6; wy += 9) for (let wx = bx + 4; wx < bx + bw - 4; wx += 7) if (r() < (night ? 0.45 : 0.25)) { x.fillStyle = night ? ['#ffd6f2', '#8fd3ff', '#ff9be3', '#fff'][(r() * 4) | 0] : '#e8f4ff'; x.fillRect(wx, wy, 3, 4); }
    bx += bw + 2 + r() * 8; }
  if (night) { x.fillStyle = '#ff6ad5'; x.fillRect(300, 40, 4, 120); x.beginPath(); x.arc(302, 38, 5, 0, 7); x.fill(); } }); }
export function buildHome(tm, glowTex) { // glowTex: a soft round sprite for steam
  const g = new T.Group(), lam = c => new T.MeshLambertMaterial({ color: c }), basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  const box = (w, h, d, x, y, z, m, cast = false) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; g.add(b); return b; };
  // Continue the oak boards through the cutaway behind the mat.
  const depth=H+4;
  const oak = canvasTex(256,256,oakBoards);
  oak.wrapS = oak.wrapT = T.RepeatWrapping; oak.repeat.set(W / 2, depth / 2);
  { const s = lam('#8a6a4a'); const f = new T.Mesh(new T.BoxGeometry(W, 0.3, depth), [s, s, new T.MeshLambertMaterial({ map: oak }), s, s, s]); f.position.set(W / 2, -0.15, depth / 2); f.receiveShadow = true; g.add(f); }
  // walls: warm white, a wood skirting, dark caps seen from above; a wide window in the north wall
  const wallM = lam('#f6f0e8'), capM = basic('#1c2030'), skirt = lam('#a87a52'), t = 0.2;
  const wall = (w, h, d, x, y, z) => { box(w, h, d, x, y, z, wallM); box(w + 0.02, 0.05, d + 0.02, x, y + h / 2 + 0.025, z, capM).receiveShadow = false; };
  wall(3.4, WH, t, 1.7, WH / 2, -t / 2); wall(4.5, WH, t, 9.5 + 2.25, WH / 2, -t / 2); wall(6.1, 0.6, t, 6.45, 0.3, -t / 2); wall(6.1, 0.35, t, 6.45, WH - 0.175, -t / 2);
  wall(t, WH, H, -t / 2, WH / 2, H / 2); wall(t, WH, H, W + t / 2, WH / 2, H / 2);
  for(const x of [3.1,10.9]){
    const front=new T.Mesh(new T.PlaneGeometry(6.2,1),wallM);
    front.position.set(x,.5,H);front.rotation.y=Math.PI;g.add(front);
  }
  for (const [w, d, x, z] of [[W, 0.02, W / 2, 0.01], [0.02, H, 0.01, H / 2], [0.02, H, W - 0.01, H / 2]]) box(w, 0.1, d, x, 0.05, z, skirt);
  // the window: frame, mullions, the skyline beyond, pink curtains
  const dayT = skyline(false), nightT = skyline(true), view = new T.Mesh(new T.PlaneGeometry(6.4, 1.6), new T.MeshBasicMaterial({ map: dayT, toneMapped: false })); view.position.set(6.45, 1.4, -0.35); g.add(view);
  const fr = lam('#2a2f3c'); box(6.2, 0.06, 0.12, 6.45, 0.62, -0.05, fr); box(6.2, 0.06, 0.12, 6.45, 2.03, -0.05, fr); for (const x of [3.4, 5.45, 7.45, 9.5]) box(0.06, 1.45, 0.12, x, 1.33, -0.05, fr);
  box(6.2, 0.04, 0.3, 6.45, 0.6, 0.1, lam('#e8e2d8'));
  for (const x of [3.1, 9.8]) { const c = box(0.5, 1.9, 0.08, x, 1.25, 0.15, tm('#ff9ab8')); c.castShadow = false; } box(7.6, 0.04, 0.04, 6.45, 2.22, 0.15, lam('#9aa4b8'));
  // the dark frame round the room
  roomCeiling(g,W,H,WH,'#9e897b');
  const voidM = basic('#0b0d16', { fog: false }); for (const [w, d, x, z, y] of [[160, 70, W / 2, -35 - t - 0.4, WH + 0.02], [70, H + t * 2 + 0.8, -35 - t, H / 2 - 0.4, WH + 0.02], [70, H + t * 2 + 0.8, W + 35 + t, H / 2 - 0.4, WH + 0.02]]) { const v = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), voidM); v.position.set(x, y, z); g.add(v); }
  { const v = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), voidM); v.position.set(W / 2, -0.32, H / 2); g.add(v); }
  // the bed: oak frame, white sheet, pink duvet, two pillows, a headboard; a bedside table with a lamp
  box(3.75, 0.3, 2.45, 11.875, 0.15, 1.475, tm('#a87a52'), true); box(3.6, 0.22, 2.3, 11.875, 0.41, 1.475, lam('#f4f6fa'));
  box(2.5, 0.08, 2.36, 11.25, 0.56, 1.5, new T.MeshLambertMaterial({map:canvasTex(192,192,coverlet)}), true); box(0.5, 0.06, 2.36, 12.55, 0.55, 1.5, tm('#ff9ab8'));
  for (const z of [0.85, 2.1]) { const p = box(0.55, 0.16, 0.9, 13.25, 0.6, z, lam('#ffffff'), true); p.rotation.y = 0.04; }
  box(0.14, 1.1, 2.5, 13.68, 0.55, 1.475, tm('#8a5e3a'), true);
  box(0.7, 0.6, 0.6, 13.25, 0.3, 3.3, tm('#a87a52'), true); { const sh = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, 0.24, 14, 1, true), new T.MeshLambertMaterial({ color: '#fff2f8', emissive: '#ffd6e8', emissiveIntensity: 0.8, side: T.DoubleSide })); sh.position.set(13.25, 0.95, 3.3); g.add(sh); box(0.03, 0.3, 0.03, 13.25, 0.72, 3.3, lam('#2a2f3c')); }
  // A line of bound journals and a little pot of rosemary on the sill.
  const ledge=[];
  for(let i=0;i<7;i++){
    const h=.227+.062*(i%3),x=4.19+i*.102;
    ledge.push([x,.62+h/2,.128,.093,h,.2,[0x40647c,0x783c4c,0xad8054][i%3]],
      [x,.693,.231,.092,.018,.012,0xf5c781]);
  }
  for(const v of [3.1,9.8]){
    for(let j=-2;j<=2;j++)ledge.push([v+j*.099,1.25,.197,.06,1.91,.054,0xcd6380]);
    ledge.push([v,1.06,.223,.517,.087,.077,0xe5b25c]);
  }
  ledge.push([8.56,.743,.133,.223,.244,.222,0xa7563f]);
  for(let i=0;i<7;i++)ledge.push([8.41+i*.046,.914+.04*Math.sin(i),.11,.053,.217,.095,i%2?0x416345:0x74994d]);
  const shelfDecor=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),ledge.length);
  const matrix=new T.Matrix4(),tint=new T.Color();
  ledge.forEach(([x,y,z,w,h,d,color],i)=>{
    shelfDecor.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
    shelfDecor.setColorAt(i,tint.set(color));
  });
  g.add(shelfDecor);
  const compassRug=new T.Mesh(new T.CircleGeometry(1.61,56).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({map:canvasTex(256,256,compass)}));
  compassRug.position.set(6.33,.016,3.52);compassRug.receiveShadow=true;g.add(compassRug);
  // the wardrobe
  box(0.8, 2.05, 2.4, 0.65, 1.025, 1.6, tm('#e8e2d8'), true); box(0.02, 1.9, 0.02, 1.06, 1.05, 1.6, lam('#9aa4b8')); for (const z of [1.45, 1.75]) box(0.04, 0.28, 0.04, 1.08, 1.1, z, lam('#2a2f3c'));
  // the desk: top, a monitor and (once you own one) a laptop, a pink gaming chair
  const desktop=tm('#d8c2a8').clone();
  box(0.9, 0.05, 2.2, 0.7, 0.74, 5.2, desktop, true); for (const z of [4.2, 6.2]) box(0.8, 0.72, 0.06, 0.7, 0.36, z, lam('#3a4152'));
  box(0.08, 0.6, 1.0, 0.4, 1.12, 5.0, tm('#1c2030'), true); const mon = box(0.01, 0.52, 0.92, 0.45, 1.12, 5.0, basic('#2a3150')); mon.receiveShadow = false; box(0.12, 0.3, 0.1, 0.4, 0.88, 5.0, lam('#3a4152'));
  const lap = new T.Group(); { const b = new T.Mesh(new T.BoxGeometry(0.3, 0.02, 0.42), tm('#c9d2e4')); lap.add(b); const l = new T.Mesh(new T.BoxGeometry(0.02, 0.28, 0.42), tm('#c9d2e4')); l.position.set(-0.15, 0.14, 0); l.rotation.z = -0.2; lap.add(l); const sc = new T.Mesh(new T.PlaneGeometry(0.38, 0.24), basic('#5fe0c8')); sc.position.set(-0.13, 0.14, 0); sc.rotation.y = Math.PI / 2; sc.rotation.x = 0; sc.rotateOnAxis(new T.Vector3(1, 0, 0), 0); lap.add(sc); lap.userData.sc = sc; } lap.position.set(0.85, 0.78, 5.85); g.add(lap);
  { const ch = new T.Group(); const seat = new T.Mesh(new T.BoxGeometry(0.5, 0.1, 0.5), tm('#ff6ad5')); seat.position.y = 0.48; ch.add(seat); const back = new T.Mesh(new T.BoxGeometry(0.1, 0.7, 0.48), tm('#ff6ad5')); back.position.set(0.24, 0.85, 0); ch.add(back); const st = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.42, 8), lam('#2a2f3c')); st.position.y = 0.22; ch.add(st); const base = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 0.04, 12), lam('#2a2f3c')); base.position.y = 0.03; ch.add(base); ch.position.set(1.65, 0, 5.2); ch.rotation.y = 0.2; ch.traverse(o => { o.castShadow = true; }); g.add(ch); }
  // the couch facing the TV, a coffee table, a round rug
  { const rug = new T.Mesh(new T.CircleGeometry(1.5, 32).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: canvasTex(128, 128, (x) => { x.fillStyle = '#ff9ab8'; x.beginPath(); x.arc(64, 64, 64, 0, 7); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 6; for (const r of [52, 38]) { x.beginPath(); x.arc(64, 64, r, 0, 7); x.stroke(); } x.fillStyle = '#5fe0c8'; x.beginPath(); x.arc(64, 64, 24, 0, 7); x.fill(); }) })); rug.position.set(11, 0.01, 5.3); g.add(rug); }
  const cM = tm('#3ab8a8'); box(0.8, 0.4, 2.0, 9.1, 0.2, 5.3, cM, true); box(0.25, 0.85, 2.0, 8.82, 0.42, 5.3, cM, true); for (const z of [4.35, 6.25]) box(0.8, 0.6, 0.15, 9.1, 0.3, z, cM, true);
  for (const z of [4.85, 5.75]) box(0.6, 0.1, 0.85, 9.2, 0.45, z, tm('#5fe0c8')); box(0.12, 0.3, 0.3, 9.0, 0.62, 4.7, tm('#ff6ad5')).rotation.y = 0.3;
  box(1.3, 0.06, 0.9, 10.95, 0.42, 5.3, tm('#d8c2a8'), true); for (const [a, b] of [[10.4, 4.95], [11.5, 4.95], [10.4, 5.65], [11.5, 5.65]]) box(0.06, 0.4, 0.06, a, 0.2, b, lam('#2a2f3c'));
  { const mug = new T.Mesh(new T.CylinderGeometry(0.05, 0.045, 0.1, 10), lam('#ffffff')); mug.position.set(10.8, 0.5, 5.2); g.add(mug); box(0.2, 0.02, 0.28, 11.2, 0.46, 5.4, lam('#2a3150')); }
  // the TV on its stand against the east wall
  box(0.6, 0.45, 2.3, 13.45, 0.225, 5.3, tm('#2a2f3c'), true); box(0.08, 0.9, 1.7, 13.62, 1.05, 5.3, tm('#16181f'), true);
  const tvTex = canvasTex(256, 144, () => {}), tv = new T.Mesh(new T.PlaneGeometry(1.6, 0.84), new T.MeshBasicMaterial({ map: tvTex, toneMapped: false })); tv.position.set(13.575, 1.05, 5.3); tv.rotation.y = -Math.PI / 2; g.add(tv);
  // the kitchen run: counter, sink, two-ring hob, upper cupboards; the fridge
  box(3.65, 0.88, 0.6, 2.075, 0.44, 8.45, tm('#f4f1ea'), true); box(3.7, 0.05, 0.64, 2.075, 0.905, 8.45, tm('#3a4152')); box(0.6, 0.03, 0.4, 1.2, 0.93, 8.45, lam('#9aa4b8'));
  for (const x of [2.7, 3.15]) { const r = new T.Mesh(new T.TorusGeometry(0.12, 0.02, 6, 16).rotateX(Math.PI / 2), basic('#ff5a7a')); r.position.set(x, 0.94, 8.42); g.add(r); }
  { const pot = new T.Mesh(new T.CylinderGeometry(0.13, 0.12, 0.14, 12), lam('#c9d2e4')); pot.position.set(2.7, 1.0, 8.42); g.add(pot); }
  box(3.65, 0.55, 0.35, 2.075, 1.85, 8.65, tm('#e8e2d8'), true);
  box(0.95, 1.8, 0.75, 4.47, 0.9, 8.38, tm('#d8dee7'), true); box(0.02, 0.5, 0.04, 4.1, 1.25, 7.99, lam('#9aa4b8')); box(0.95, 0.02, 0.76, 4.47, 1.2, 8.38, lam('#9aa4b8'));
  { const mg = box(0.1, 0.1, 0.01, 4.6, 1.45, 7.995, basic('#ff6ad5')); mg.receiveShadow = false; const mg2 = box(0.08, 0.12, 0.01, 4.35, 1.5, 7.995, basic('#5fe0c8')); mg2.receiveShadow = false; }
  // the genkan by the door: a lower tiled square, a mat, two pairs of shoes, a shoe cabinet
  box(1.6, 0.01, 0.9, 7, 0.006, 8.5, lam('#9aa4b8')); box(1.2, 0.012, 0.5, 7, 0.012, 7.75, tm('#5fe0c8'));
  for (const [x, c] of [[6.6, '#f0f0f4'], [6.75, '#f0f0f4'], [7.3, '#ff6ad5'], [7.45, '#ff6ad5']]) box(0.12, 0.08, 0.28, x, 0.05, 8.45, tm(c));
  box(0.7, 0.85, 0.4, 5.6, 0.425, 8.55, tm('#a87a52'), true);
  // the trophy shelf on the south wall, and its trophies
  box(3.15, 0.06, 0.4, 12.175, 0.95, 8.55, tm('#a87a52'), true); box(3.15, 0.06, 0.4, 12.175, 0.45, 8.55, tm('#a87a52'), true); for (const x of [10.65, 13.7]) box(0.06, 1.0, 0.4, x, 0.5, 8.55, tm('#8a5e3a'));
  const trophies = []; for (let i = 0; i < 12; i++) { const tr = new T.Group(); const cup = new T.Mesh(new T.CylinderGeometry(0.07, 0.035, 0.12, 10), tm(['#c9d2e4', '#ff9ab8', '#5fe0c8', '#b57aff'][i % 4])); cup.position.y = 0.14; tr.add(cup); const b = new T.Mesh(new T.BoxGeometry(0.1, 0.06, 0.1), lam('#2a2f3c')); b.position.y = 0.03; tr.add(b); tr.position.set(10.85 + (i % 6) * 0.5, i < 6 ? 0.98 : 0.48, 8.55); tr.visible = false; g.add(tr); trophies.push(tr); }
  // plants, wall art, a floor lamp
  const plant = (x, z, s = 1) => { const p = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.12 * s, 0.3 * s, 12), tm('#f4f1ea')); p.position.set(x, 0.15 * s, z); p.castShadow = true; g.add(p); for (let k = 0; k < 5; k++) { const l = new T.Mesh(new T.SphereGeometry(0.17 * s, 8, 6), tm(k % 2 ? '#5fae6a' : '#3f8f52')); l.position.set(x + Math.cos(k * 1.3) * 0.12 * s, (0.42 + (k % 3) * 0.14) * s, z + Math.sin(k * 1.3) * 0.12 * s); l.scale.y = 1.3; l.castShadow = true; g.add(l); } };
  plant(0.62, 3.45, 1.1); plant(13.5, 7.6, 1.2); plant(8.6, 3.6, 0.9);
  for (const [x, c1, c2] of [[0.02, '#ff6ad5', '#3a2a8c'], [W - 0.02, '#5fe0c8', '#2a3f8c']]) { const art = new T.Mesh(new T.PlaneGeometry(1.1, 0.75), new T.MeshLambertMaterial({ map: canvasTex(128, 88, (x2) => { const gg = x2.createLinearGradient(0, 0, 128, 88); gg.addColorStop(0, c1); gg.addColorStop(1, c2); x2.fillStyle = gg; x2.fillRect(0, 0, 128, 88); x2.fillStyle = 'rgba(255,255,255,.7)'; x2.beginPath(); x2.arc(80, 34, 16, 0, 7); x2.fill(); x2.fillStyle = 'rgba(0,0,0,.25)'; x2.beginPath(); x2.moveTo(0, 88); x2.lineTo(40, 50); x2.lineTo(70, 70); x2.lineTo(100, 40); x2.lineTo(128, 88); x2.fill(); }) })); art.position.set(x, 1.55, x < 1 ? 7.0 : 2.0 + 5.5); art.rotation.y = x < 1 ? Math.PI / 2 : -Math.PI / 2; g.add(art); }
  { box(0.04, 1.6, 0.04, 7.9, 0.8, 4.3, lam('#2a2f3c')); const sh = new T.Mesh(new T.ConeGeometry(0.22, 0.25, 16, 1, true), new T.MeshLambertMaterial({ color: '#fff2f8', emissive: '#ffe0f0', emissiveIntensity: 0.7, side: T.DoubleSide })); sh.position.set(7.9, 1.62, 4.3); g.add(sh); box(0.35, 0.03, 0.35, 7.9, 0.015, 4.3, lam('#2a2f3c')); }
  // the shower booth in the north-west corner: white tile walls, a pink tray, glass on two sides, a chrome head and rail
  const tileT = canvasTex(128, 128, (x) => { x.fillStyle = '#f4f8fc'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#d8e2ee'; for (let i = 0; i <= 128; i += 32) { x.fillRect(i - 1, 0, 2, 128); x.fillRect(0, i - 1, 128, 2); } });
  tileT.wrapS = tileT.wrapT = T.RepeatWrapping; tileT.repeat.set(2, 3); const tileM = new T.MeshLambertMaterial({ map: tileT });
  box(1.2, 0.08, 1.25, 2.2, 0.04, 0.825, tm('#ff9ab8')); box(1.2, 2.3, 0.04, 2.2, 1.15, 0.02, tileM);
  for (const [x, z, w, d] of [[1.6, 0.825, 0.03, 1.25], [2.2, 1.45, 1.2, 0.03]]) { const gl = new T.Mesh(new T.BoxGeometry(w, 2.0, d), new T.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false })); gl.position.set(x, 1.08, z); g.add(gl); }
  const chrome = lam('#c9d2e4'); box(1.2, 0.04, 0.04, 2.2, 2.1, 1.45, chrome); box(0.04, 2.1, 0.04, 1.6, 1.05, 1.45, chrome);
  box(0.04, 0.5, 0.04, 2.2, 1.95, 0.08, chrome); { const hd = new T.Mesh(new T.CylinderGeometry(0.14, 0.1, 0.05, 16), chrome); hd.position.set(2.2, 2.0, 0.3); hd.rotation.x = 0.35; g.add(hd); box(0.04, 0.04, 0.24, 2.2, 2.16, 0.18, chrome); }
  box(0.3, 0.04, 0.12, 2.55, 1.1, 0.08, lam('#e8eef8')); box(0.08, 0.16, 0.06, 2.5, 1.2, 0.08, tm('#5fe0c8')); box(0.07, 0.13, 0.06, 2.62, 1.19, 0.08, tm('#ff6ad5'));
  // falling water and rising steam, shown while you shower
  const water = new T.Group(); for (let i = 0; i < 22; i++) { const d = new T.Mesh(new T.BoxGeometry(0.012, 0.22, 0.012), new T.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.7, toneMapped: false })); d.userData.o = [Math.cos(i * 2.4) * 0.12 * (1 + (i % 3) * 0.3), Math.sin(i * 2.4) * 0.12 * (1 + (i % 3) * 0.3), i / 22]; water.add(d); }
  water.position.set(2.2, 0, 0.5); water.visible = false; g.add(water);
  const steamM = new T.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }); const steam = []; for (let i = 0; i < 7; i++) { const sp = new T.Sprite(steamM.clone()); sp.userData.o = i / 7; g.add(sp); steam.push(sp); }
  // the dining table: a light oak top on dark legs, two chairs, a runner and a little vase
  box(1.4, 0.06, 0.9, 3.7, 0.74, 5.75, tm('#d8c2a8'), true); for (const [a, b] of [[3.08, 5.38], [4.32, 5.38], [3.08, 6.12], [4.32, 6.12]]) box(0.06, 0.72, 0.06, a, 0.36, b, lam('#2a2f3c'));
  box(0.3, 0.012, 0.88, 3.7, 0.776, 5.75, tm('#ff9ab8')); { const v = new T.Mesh(new T.CylinderGeometry(0.05, 0.04, 0.16, 10), tm('#5fe0c8')); v.position.set(4.2, 0.85, 5.75); g.add(v); const fl = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), tm('#ff6ad5')); fl.position.set(4.2, 0.97, 5.75); g.add(fl); }
  for (const [z, ry] of [[4.7, 0], [6.8, Math.PI]]) { const ch = new T.Group(); const cm = tm('#a87a52'); const seat = new T.Mesh(new T.BoxGeometry(0.46, 0.05, 0.44), cm); seat.position.y = 0.46; ch.add(seat);
    const back = new T.Mesh(new T.BoxGeometry(0.46, 0.5, 0.05), cm); back.position.set(0, 0.72, -0.2); ch.add(back); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) { const l = new T.Mesh(new T.BoxGeometry(0.04, 0.46, 0.04), lam('#2a2f3c')); l.position.set(a, 0.23, b); ch.add(l); }
    ch.position.set(3.7, 0, z); ch.rotation.y = ry; ch.traverse(o => { o.castShadow = true; }); g.add(ch); }
  // your plate: shown on the table while you eat, with the dish on it (a coloured mound, a garnish, chopsticks)
  const plate = new T.Group(); { const pl = new T.Mesh(new T.CylinderGeometry(0.2, 0.15, 0.03, 20), lam('#ffffff')); plate.add(pl); const bowl = new T.Mesh(new T.SphereGeometry(0.13, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), tm('#ff6ad5')); bowl.rotation.x = Math.PI; bowl.position.y = 0.14; plate.add(bowl);
    const food = new T.Mesh(new T.SphereGeometry(0.115, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), tm('#ff8a9a')); food.scale.y = 0.6; food.position.y = 0.12; plate.add(food); plate.userData.food = food; plate.userData.bowl = bowl;
    for (const dx of [-0.02, 0.02]) { const c = new T.Mesh(new T.BoxGeometry(0.012, 0.012, 0.32), lam('#2a2f3c')); c.position.set(0.25 + dx, 0.03, 0); plate.add(c); } }
  plate.visible = false; g.add(plate);
  // the stove: a hob glow and a lidded pot that steams while you cook
  const hob = new T.Mesh(new T.CircleGeometry(0.13, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff5a7a', transparent: true, opacity: 0, toneMapped: false })); hob.position.set(3.15, 0.936, 8.42); g.add(hob);
  const pan = new T.Group(); { const p2 = new T.Mesh(new T.CylinderGeometry(0.16, 0.13, 0.05, 16), lam('#2a2f3c')); pan.add(p2); const h2 = new T.Mesh(new T.BoxGeometry(0.28, 0.02, 0.04), lam('#2a2f3c')); h2.position.set(-0.28, 0.01, 0); pan.add(h2); } pan.position.set(3.15, 0.97, 8.42); g.add(pan);
  // lived in: a phone on the duvet, snacks and a vape on the coffee table, bottles by the sink, posters over the bed,
  // a bulb over the dining table, cables behind the TV and the desk, a few more shoes in the genkan
  { const K = makeClutter(g, tm, glowTex, WH); K.items.phone(11.0, 0.6, 1.25); K.items.book(11.7, 0.6, 1.9);
    K.surface(10.95, 5.3, 1.0, 0.6, 0.45, ['cup', 'phone', 'vape', 'can', 'plate'], 3); K.surface(3.7, 5.75, 0.9, 0.6, 0.78, ['plate', 'cup'], 2);
    K.surface(0.6, 8.45, 0.55, 0.4, 0.93, ['bottle', 'bottle', 'cup'], 3); K.surface(3.75, 8.45, 0.25, 0.35, 0.93, ['can'], 1);
    K.poster(10.9, 0.02, { kind: 'idol', w: 0.6, y: 1.55 }); K.poster(12.3, 0.02, { kind: 'anime', w: 0.6, y: 1.55 }); K.poster(0.02, 7.2, { side: 'w', kind: 'band', w: 0.55, y: 1.6 });
    K.bulbs(3.7, 5.75, { n: 1, shade: '#ff9ab8' }); K.cables(12.85, 4.0, { to: [13.3, 4.6], more: [[12.95, 3.3]] }); K.cables(1.3, 6.45, { to: [0.55, 5.9], more: [[0.6, 4.3]] });
    K.shoes(6.0, 8.6, { w: 0.6 }); K.finish(); }
  return { deskKit:deskKit(g,desktop), g, view, dayT, nightT, tv, tvTex, lap, mon, trophies, W, H, WH, water, steam, plate, hob, pan };
}
export function paintTv(tex, t, on) { const c = tex.userData.c, x = c.getContext('2d'), w = c.width, h = c.height;
  if (!on) { x.fillStyle = '#0a0c14'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(20, 10, 60, 120); tex.needsUpdate = true; return; }
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1f2a5a'); g.addColorStop(1, '#3a1f5a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ff6ad5'; x.fillRect(0, h - 30, w, 30); x.fillStyle = '#fff'; x.font = '900 16px system-ui'; x.textBaseline = 'middle'; const msg = 'AOZORA NEWS NETWORK · LIVE · SAKURA LINE ON TIME · GATE WATCH: WEST CLEARING · ';
  const off = (t * 40) % 600; x.fillText(msg + msg, -off, h - 15);
  x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '900 22px system-ui'; x.fillText('ANN', 14, 22); x.fillStyle = '#ff2f55'; x.beginPath(); x.arc(70, 22, 5, 0, 7); x.fill();
  x.fillStyle = '#e8eef8'; x.beginPath(); x.arc(170, 75, 22, 0, 7); x.fill(); x.fillRect(146, 98, 48, 18); x.fillStyle = '#2a2f3c'; x.fillRect(150, 52, 40, 12);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(20, 50, 90, 8); x.fillRect(20, 66, 70, 6); x.fillRect(20, 80, 80, 6); tex.needsUpdate = true; }
