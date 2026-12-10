// A Sakura Line station, underground: one group in room units (1 = a tile; x east, z south from the north-west corner,
// y up from the platform). The track bed runs along the north wall a metre down, into dark tunnels at both ends; the
// platform has a pink tactile strip at its edge, tiled pillars and benches; a row of ticket gates splits it from the
// concourse, with vending machines, a ticket machine, a line map and the stairs up to the street. Signs carry the
// station's name and are repainted when you ride to another stop. And the train: three white cars with a pink stripe,
// lit windows, sliding doors, and a nose at each end with headlights.
import * as T from 'three';
const W = 24, H = 11, WH = 3.0, PIT = -1.1, EDGE = 2.3, GZ = 6.9;
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { c }; return t; }
function roundel(x, cx, cy, r) { x.fillStyle = '#ff6ad5'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `900 ${r * 1.2}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', cx, cy + r * 0.08); }
export function nameTex(name) { return canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#f7f8fb'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff6ad5'; x.fillRect(0, h - 12, w, 12); roundel(x, 52, 44, 30); x.fillStyle = '#1c2030'; x.font = '900 44px system-ui, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(name.toUpperCase(), 96, 46); }); }
const POSTERS = [['NEON PASS', 'Season 1 · 40 tiers', '#3a2a8c', '#ff6ad5'], ['AOZORA MART', 'Open all night 🍙', '#5fe0c8', '#ffffff'], ['HUNTER ASSOC.', 'Gates are not a game', '#2a1f4e', '#b57aff'], ['CHIRP', "What's happening in Aozora", '#ff6ad5', '#ffffff'], ['AOZORA BANK', 'Your cash, safe below ground', '#1f5f8a', '#5fe0c8'], ['NEON BEAT', 'Tap to the city', '#b57aff', '#ffffff']];
function posterTex([a, b, bg, fg]) { return canvasTex(256, 360, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, bg); g.addColorStop(1, '#0c0f1c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = fg; x.globalAlpha = 0.35; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(w * 0.7, h * 0.35, 30 + i * 22, 0, 7); x.stroke(); } x.globalAlpha = 1;
  x.fillStyle = fg; x.font = '900 34px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(a, w / 2, h - 90); x.font = '600 17px system-ui, sans-serif'; x.fillStyle = '#e8eef8'; x.fillText(b, w / 2, h - 58); }); }
export function boardTex() { return canvasTex(512, 112, () => {}); }
export function paintBoard(tex, l1, l2, l3) { const c = tex.userData.c, x = c.getContext('2d'), w = c.width, h = c.height; x.fillStyle = '#07080f'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ff6ad5'; x.font = '800 30px ui-monospace, monospace'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(l1, 18, 32); x.textAlign = 'right'; x.fillStyle = '#5fe0c8'; x.fillText(l3, w - 18, 32);
  x.textAlign = 'left'; x.fillStyle = '#ffd6f2'; x.font = '600 24px ui-monospace, monospace'; x.fillText(l2, 18, 80); tex.needsUpdate = true; }
export function buildStation(tm, glowTex) {
  const g = new T.Group(), lam = c => new T.MeshLambertMaterial({ color: c }), basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  const box = (w, h, d, x, y, z, m, cast = false) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; g.add(b); return b; };
  const plane = (w, h, m, x, y, z, ry = 0) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
  // floors: speckled terrazzo on the platform, warmer tiles on the concourse
  const terr = canvasTex(256, 256, (x) => { x.fillStyle = '#d9dde5'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { x.fillStyle = ['#b9bfcc', '#eef0f4', '#9aa3b4', '#c9ced8'][i % 4]; x.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2 + Math.random() * 3); } x.strokeStyle = 'rgba(90,100,120,.4)'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); });
  terr.wrapS = terr.wrapT = T.RepeatWrapping; terr.repeat.set(W / 2, (GZ - EDGE) / 2);
  const conc = canvasTex(128, 128, (x) => { x.fillStyle = '#e6e1d8'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ddd6ca'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); x.strokeStyle = 'rgba(120,110,100,.35)'; x.lineWidth = 2; x.strokeRect(0, 0, 128, 128); });
  conc.wrapS = conc.wrapT = T.RepeatWrapping; conc.repeat.set(W, H - GZ);
  const side = lam('#b9c0cc');
  { const f = new T.Mesh(new T.BoxGeometry(W, 0.3, GZ - EDGE), [side, side, new T.MeshLambertMaterial({ map: terr }), side, side, side]); f.position.set(W / 2, -0.15, (EDGE + GZ) / 2); f.receiveShadow = true; g.add(f); }
  { const f = new T.Mesh(new T.BoxGeometry(W, 0.3, H - GZ), [side, side, new T.MeshLambertMaterial({ map: conc }), side, side, side]); f.position.set(W / 2, -0.15, (GZ + H) / 2); f.receiveShadow = true; g.add(f); }
  // the platform edge: a white line, a pink tactile strip with raised dots, and the drop to the track
  box(W, 0.012, 0.07, W / 2, 0.006, EDGE + 0.04, basic('#ffffff'));
  { const dots = canvasTex(64, 64, (x) => { x.fillStyle = '#ff6ad5'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#ff9be3'; for (const [a, b] of [[16, 16], [48, 16], [16, 48], [48, 48]]) { x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); } }); dots.wrapS = dots.wrapT = T.RepeatWrapping; dots.repeat.set(W * 3, 1);
    box(W, 0.014, 0.32, W / 2, 0.007, EDGE + 0.26, new T.MeshLambertMaterial({ map: dots })); }
  box(W, -PIT, 0.12, W / 2, PIT / 2, EDGE - 0.06, lam('#5a6274'));
  box(W, 0.08, 0.06, W / 2, -0.06, EDGE - 0.02, basic('#1c2030'));
  // the track bed: ballast, sleepers, two rails, running out into the tunnels both ways
  const ball = canvasTex(128, 128, (x) => { x.fillStyle = '#3a3d46'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { x.fillStyle = ['#2c2f37', '#4a4e58', '#55505a', '#30333b'][i % 4]; x.fillRect(Math.random() * 128, Math.random() * 128, 3 + Math.random() * 4, 3 + Math.random() * 3); } });
  ball.wrapS = ball.wrapT = T.RepeatWrapping; ball.repeat.set(88 / 2, 1);
  { const b = new T.Mesh(new T.BoxGeometry(88, 0.2, EDGE), new T.MeshLambertMaterial({ map: ball })); b.position.set(W / 2, PIT - 0.1, EDGE / 2); b.receiveShadow = true; g.add(b); }
  { const n = 140, im = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.1, 1.5), lam('#4a4036'), n), m4 = new T.Matrix4(); for (let i = 0; i < n; i++) { m4.makeTranslation(-32 + i * 0.63, PIT + 0.04, 1.15); im.setMatrixAt(i, m4); } im.receiveShadow = true; g.add(im); }
  for (const z of [0.72, 1.58]) { box(88, 0.1, 0.07, W / 2, PIT + 0.14, z, lam('#8a93a6')); box(88, 0.025, 0.05, W / 2, PIT + 0.2, z, basic('#c9d2e4')).receiveShadow = false; }
  // the third rail cover, a little conduit, cable runs on the back wall
  box(88, 0.08, 0.12, W / 2, PIT + 0.22, 0.25, lam('#2a2f3c'));
  // walls: white tiles, a pink and teal band, posters and station names on the far wall over the track
  const tile = canvasTex(128, 128, (x) => { x.fillStyle = '#f1f2f5'; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(150,160,180,.45)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke(); x.beginPath(); x.moveTo(i * 32 + (i % 2) * 0, 0); x.lineTo(i * 32, 128); x.stroke(); } });
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  const navy = canvasTex(128, 128, (x) => { x.fillStyle = '#26344f'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 3 ? '#2b3a58' : '#30416a'; x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } });
  navy.wrapS = navy.wrapT = T.RepeatWrapping; navy.repeat.set(88 / 1.2, (WH - PIT) / 1.2);
  const wallM = (rx, ry) => { const t = tile.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T.MeshLambertMaterial({ map: t }); };
  const capM = basic('#14182a'), tw = 0.22;
  const wall = (w, h, d, x, y, z, rx, ry) => { box(w, h, d, x, y, z, wallM(rx, ry)); box(w + 0.02, 0.06, d + 0.02, x, y + h / 2 + 0.03, z, capM).receiveShadow = false; };
  box(88, WH - PIT, tw, W / 2, (WH + PIT) / 2, -tw / 2, new T.MeshLambertMaterial({ map: navy })); box(88.02, 0.06, tw + 0.02, W / 2, WH + 0.03, -tw / 2, capM).receiveShadow = false; // the far wall runs on through the tunnels
  wall(tw, WH, H - EDGE, -tw / 2, WH / 2, (EDGE + H) / 2, (H - EDGE) / 1.2, WH / 1.2); wall(tw, WH, H - EDGE, W + tw / 2, WH / 2, (EDGE + H) / 2, (H - EDGE) / 1.2, WH / 1.2);
  wall(tw, WH - 2.2, EDGE, -tw / 2, (WH + 2.2) / 2, EDGE / 2, 2, 1); wall(tw, WH - 2.2, EDGE, W + tw / 2, (WH + 2.2) / 2, EDGE / 2, 2, 1); // over the tunnel mouths
  const SWH = 1.1; wall(10.5 + tw, SWH, tw, 10.5 / 2 - tw / 2, SWH / 2, H + tw / 2, 9, 1); wall(10.5 + tw, SWH, tw, 13.5 + 10.5 / 2 + tw / 2, SWH / 2, H + tw / 2, 9, 1); // the near wall is cut low, like a set, so the camera sees in
  const band = (w, d, x, z, y, c) => box(w, 0.1, d, x, y, z, basic(c)).receiveShadow = false;
  for (const [y, c] of [[2.05, '#ff6ad5'], [2.18, '#5fe0c8']]) { band(W, 0.02, W / 2, 0.005, y, c); band(0.02, H - EDGE, 0.005, (EDGE + H) / 2, y, c); band(0.02, H - EDGE, W - 0.005, (EDGE + H) / 2, y, c); }
  for (const x of [10.5 / 2, 13.5 + 10.5 / 2]) band(10.5, 0.02, x, H - 0.12, 0.9, '#ff6ad5');
  // light strips along the tops of the walls
  for (const [w, d, x, z] of [[W, 0.06, W / 2, 0.04], [0.06, H - EDGE, 0.04, (EDGE + H) / 2], [0.06, H - EDGE, W - 0.04, (EDGE + H) / 2]]) box(w, 0.08, d, x, WH - 0.25, z, basic('#f4fbff')).receiveShadow = false;
  const names = []; for (const x of [2.6, 21.4]) { const m = new T.MeshBasicMaterial({ map: nameTex('Aozora Central'), toneMapped: false }); names.push(m); plane(3.2, 0.6, m, x, 1.15, 0.01); }
  for (const [i, x] of [[0, 6.6], [3, 17.4]]) { plane(1.5, 2.1, new T.MeshLambertMaterial({ map: posterTex(POSTERS[i]), emissive: '#ffffff', emissiveIntensity: 0.12 }), x, 0.4, 0.012); box(1.6, 2.2, 0.03, x, 0.4, 0.0, lam('#9aa4b8')); }
  // the tunnels: a dark box at each end that the train rolls out of
  const dark = basic('#05060b');
  for (const [x0, x1] of [[-44, 0], [W, W + 44]]) { const cx = (x0 + x1) / 2, L = x1 - x0; box(L, 0.2, EDGE + 0.4, cx, 2.3, EDGE / 2, dark); box(L, 3.5, 0.2, cx, PIT + 1.7, EDGE + 0.12, dark); }
  for (const x of [-0.02, W + 0.02]) { const a = box(0.05, 0.12, EDGE, x, 2.18, EDGE / 2, lam('#5a6274')); a.receiveShadow = false; }
  // the dark frame round the room: hides the sea; the stairs keep a gap to the south
  const voidM = basic('#07080f', { fog: false }); const vp = (w, d, x, z, y = WH + 0.02) => { const v = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), voidM); v.position.set(x, y, z); g.add(v); };
  vp(200, 80, W / 2, -40 - tw); vp(80, H + 6, -40 - tw, H / 2 + 2); vp(80, H + 6, W + 40 + tw, H / 2 + 2); vp(10.5 + 40, 80, 10.5 / 2 - 20, H + 40 + tw, 1.13); vp(10.5 + 40, 80, 13.5 + 10.5 / 2 + 20, H + 40 + tw, 1.13); vp(3, 80, 12, H + 4.5 + 40, 2.9);
  vp(200, 200, W / 2, H / 2, PIT - 0.4);
  // pillars, each with a band and a name panel
  for (const x of [4, 9, 15, 20]) { box(0.6, WH, 0.6, x, WH / 2, 4.4, wallM(1, 2.5), true); box(0.62, 0.1, 0.62, x, 2.05, 4.4, basic('#ff6ad5')).receiveShadow = false; const p = new T.Mesh(new T.PlaneGeometry(0.56, 0.56), new T.MeshBasicMaterial({ map: canvasTex(64, 64, (c) => roundel(c, 32, 32, 28)), toneMapped: false, transparent: true })); p.position.set(x, 1.5, 4.71); g.add(p); }
  // benches
  for (const x of [6.5, 17.5]) { box(1.8, 0.07, 0.42, x, 0.44, 5.75, tm('#c98a5a'), true); box(1.8, 0.36, 0.06, x, 0.64, 5.95, tm('#c98a5a'), true); for (const s of [-0.75, 0.75]) box(0.06, 0.44, 0.4, x + s, 0.22, 5.75, lam('#5a6274')); }
  // the hanging departures board over the platform, and a second one over the gates
  const brd = boardTex(), brd2 = boardTex();
  { box(3.6, 0.86, 0.1, 12, 1.2, 0.05, tm('#1c2030')); plane(3.4, 0.74, new T.MeshBasicMaterial({ map: brd, toneMapped: false }), 12, 1.2, 0.105);
    for (const s of [-1.3, 1.3]) box(0.05, 0.3, 0.05, 12 + s, 1.3, GZ, lam('#9aa4b8')); box(3.0, 0.5, 0.08, 12, 1.62, GZ, tm('#1c2030')); plane(2.85, 0.4, new T.MeshBasicMaterial({ map: brd2, toneMapped: false }), 12, 1.62, GZ + 0.045); }
  // the ticket gates: grey cabinets with teal readers, glass flaps in each lane, glass fences out to the walls
  const LANES = [9.6, 11.2, 12.8, 14.4], cab = tm('#c9d2e4'), top = tm('#2a2f3c'), reader = basic('#5fe0c8'), glassM = new T.MeshLambertMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.3, depthWrite: false });
  const cabs = [[8.75, 9.24], [9.96, 10.84], [11.56, 12.44], [13.16, 14.04], [14.76, 15.25]]; const leds = [];
  for (const [a, b] of cabs) { const cx = (a + b) / 2, w = b - a; box(w, 1.0, 0.56, cx, 0.5, GZ, cab, true); box(w + 0.02, 0.05, 0.58, cx, 1.02, GZ, top); const r = box(0.16, 0.02, 0.16, cx, 1.06, GZ + 0.12, reader); r.receiveShadow = false;
    const led = box(Math.min(0.2, w - 0.06), 0.08, 0.02, cx, 0.82, GZ + 0.285, basic('#ff6ad5')); led.receiveShadow = false; leds.push(led); }
  const flaps = []; for (const x of LANES) for (const s of [-1, 1]) { const f = new T.Group(); f.position.set(x + s * 0.36, 0.62, GZ); const p = new T.Mesh(new T.BoxGeometry(0.34, 0.5, 0.03), new T.MeshLambertMaterial({ color: '#ff9be3', transparent: true, opacity: 0.55, depthWrite: false })); p.position.x = -s * 0.17; f.add(p); f.userData.s = s; g.add(f); flaps.push(f); }
  for (const [a, b] of [[0, 8.75], [15.25, W]]) { const cx = (a + b) / 2, L = b - a; box(L, 1.05, 0.04, cx, 0.6, GZ, glassM); box(L, 0.05, 0.08, cx, 1.12, GZ, lam('#9aa4b8')); for (let x = a + 0.05; x <= b; x += 1.5) box(0.05, 1.12, 0.06, x, 0.56, GZ, lam('#9aa4b8')); }
  // the concourse: two vending machines, a ticket machine, a line map, and the busker's corner
  for (const [x, c] of [[1.5, '#ff6ad5'], [2.7, '#5fe0c8']]) { box(0.95, 1.8, 0.75, x, 0.9, 10.6, tm(c), true); const fr = box(0.8, 1.1, 0.02, x - 0.05, 1.1, 10.22, basic('#eaf6ff')); fr.receiveShadow = false;
    for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { const b = new T.Mesh(new T.CylinderGeometry(0.045, 0.05, 0.18, 8), basic(['#ff6ad5', '#5fe0c8', '#8fd3ff', '#ff9a6b', '#c99aff'][(q + r) % 5])); b.position.set(x - 0.35 + q * 0.14, 0.68 + r * 0.26, 10.2); g.add(b); }
    box(0.2, 0.3, 0.03, x + 0.36, 1.2, 10.22, lam('#3a4152')); box(0.6, 0.12, 0.05, x, 0.28, 10.22, lam('#2a2f3c')); }
  { box(0.95, 1.45, 0.6, 6.9, 0.72, 10.6, tm('#3a4152'), true); const s = box(0.6, 0.42, 0.02, 6.9, 1.08, 10.29, basic('#ff9be3')); s.receiveShadow = false; s.rotation.x = -0.15; box(0.95, 0.2, 0.62, 6.9, 1.55, 10.6, basic('#ff6ad5'));
    const lab = new T.Mesh(new T.PlaneGeometry(0.9, 0.18), new T.MeshBasicMaterial({ map: canvasTex(256, 52, (x) => { x.fillStyle = '#ff6ad5'; x.fillRect(0, 0, 256, 52); x.fillStyle = '#fff'; x.font = '900 30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TICKETS', 128, 28); }), toneMapped: false })); lab.position.set(6.9, 1.55, 10.285); g.add(lab); }
  { const mt = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#f7f8fb'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c2030'; x.font = '900 28px system-ui'; x.fillText('SAKURA LINE', 24, 40); x.strokeStyle = '#ff6ad5'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(60, 150); x.lineTo(452, 150); x.stroke();
      const S = ['West Gate', 'Neon Row', 'Central', 'Sakura Park', 'Harbor St']; S.forEach((n, i) => { const cx = 60 + i * 98; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, 150, 13, 0, 7); x.fill(); x.lineWidth = 6; x.stroke(); x.fillStyle = '#1c2030'; x.font = '700 18px system-ui'; x.textAlign = 'center'; x.fillText(n, cx, i % 2 ? 196 : 118); }); });
    plane(1.6, 0.8, new T.MeshBasicMaterial({ map: mt, toneMapped: false }), 23, 1.4, H - 0.13, Math.PI); box(1.7, 0.9, 0.04, 23, 1.4, H - 0.1, lam('#9aa4b8')); }
  { const cs = box(0.85, 0.1, 0.36, 21.1, 0.05, 10.35, tm('#2a1f2e')); cs.rotation.y = 0.2; const lid = box(0.85, 0.32, 0.03, 21.12, 0.2, 10.55, tm('#2a1f2e')); lid.rotation.y = 0.2; lid.rotation.x = -0.35; box(0.75, 0.02, 0.28, 21.1, 0.11, 10.35, tm('#b0306a'));
    box(0.4, 0.45, 0.3, 22.0, 0.23, 9.7, tm('#1c2030'), true); box(0.3, 0.3, 0.01, 22.0, 0.25, 9.54, lam('#3a4152')); for (let q = 0; q < 6; q++) box(0.05, 0.01, 0.05, 21.0 + (q % 3) * 0.1, 0.13, 10.3 + ((q / 3) | 0) * 0.08, basic('#5fe0c8')); }
  // the stairs up to the street: steps, rails, and daylight at the top
  for (let s = 0; s < 12; s++) box(3, 0.22, 0.32, 12, 0.11 + s * 0.22, H + 0.16 + s * 0.3, lam(s % 2 ? '#cfd6e0' : '#d8dee7'));
  for (const x of [10.45, 13.55]) { box(0.1, 1.4, 3.8, x, 0.7 + 1.4, H + 1.9, wallM(3, 1)); box(0.05, 0.05, 3.8, x + (x < 12 ? 0.1 : -0.1), 0.95 + 1.3, H + 1.9, lam('#9aa4b8')).rotation.x = -0.63; }
  plane(3, 3, basic('#dff2ff'), 12, 3.2, H + 3.7, Math.PI);
  { const ex = new T.Mesh(new T.PlaneGeometry(2.2, 0.46), new T.MeshBasicMaterial({ map: canvasTex(256, 56, (x) => { x.fillStyle = '#1f9e8a'; x.fillRect(0, 0, 256, 56); x.fillStyle = '#fff'; x.font = '900 30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('EXIT ↓ STREET', 128, 30); }), toneMapped: false, side: T.DoubleSide })); ex.rotation.x = -Math.PI / 2; ex.position.set(12, 0.012, H - 0.6); g.add(ex); }
  { const to = new T.Mesh(new T.PlaneGeometry(1.8, 0.34), new T.MeshBasicMaterial({ map: canvasTex(256, 48, (x) => { x.fillStyle = '#ff6ad5'; x.fillRect(0, 0, 256, 48); x.fillStyle = '#fff'; x.font = '900 26px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('↑ PLATFORM · ALL STOPS', 128, 26); }), toneMapped: false })); to.position.set(4.4, 1.5, GZ + 0.03); g.add(to); }
  return { g, names, brd, brd2, flaps, leds, W, H, WH };
}
// a Sakura Line train: three cars along x, centred on the group; the platform side (doors) faces +z
export function buildTrain(tm, glowTex) {
  const g = new T.Group(), lam = c => new T.MeshLambertMaterial({ color: c }), basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  const CAR = 6.6, L = 6.4, Wd = 1.62, Hb = 1.95, doors = [], heads = [];
  const body = tm('#f2f4f8'), skirt = tm('#3a4152'), win = new T.MeshLambertMaterial({ color: '#2a3a5a', emissive: '#bfe0ff', emissiveIntensity: 0.55 }), pink = basic('#ff6ad5'), teal = basic('#5fe0c8'), roofM = tm('#c9d2e4');
  for (let c = 0; c < 3; c++) { const cx = (c - 1) * CAR, car = new T.Group(); car.position.x = cx; g.add(car);
    const add = (geo, m, x, y, z, cast = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; car.add(o); return o; };
    add(new T.BoxGeometry(L, Hb - 0.25, Wd), body, 0, 0.05 + (Hb - 0.25) / 2, 0);
    { const r = add(new T.CylinderGeometry(Wd / 2, Wd / 2, L, 18), roofM, 0, Hb - 0.22, 0); r.rotation.z = Math.PI / 2; r.scale.set(0.3, 1, 1); }
    add(new T.BoxGeometry(L, 0.22, Wd - 0.1), skirt, 0, 0.02, 0);
    for (const s of [-1, 1]) { add(new T.BoxGeometry(L - 0.2, 0.16, 0.01), pink, 0, 0.7, s * (Wd / 2 + 0.005), false); add(new T.BoxGeometry(L - 0.2, 0.03, 0.01), teal, 0, 0.56, s * (Wd / 2 + 0.005), false);
      for (const wx of [-2.4, 0, 2.4]) add(new T.BoxGeometry(1.5, 0.62, 0.01), win, wx, 1.22, s * (Wd / 2 + 0.006), false); }
    // doors on the platform side: two leaves each, with a window
    for (const dx of [-1.6, 1.6]) { add(new T.BoxGeometry(1.24, 1.66, 0.012), basic('#1a2030'), dx, 0.9, Wd / 2 + 0.004, false);
      for (const s of [-1, 1]) { const lf = new T.Group(); lf.position.set(dx + s * 0.31, 0.06, Wd / 2 + 0.02); car.add(lf);
        const p = new T.Mesh(new T.BoxGeometry(0.6, 1.62, 0.03), tm('#e3e8ef')); p.position.y = 0.81; p.castShadow = true; lf.add(p); const w = new T.Mesh(new T.BoxGeometry(0.4, 0.62, 0.01), win); w.position.set(0, 1.16, 0.018); lf.add(w); const st = new T.Mesh(new T.BoxGeometry(0.6, 0.06, 0.01), pink); st.position.set(0, 0.6, 0.018); lf.add(st);
        doors.push({ lf, s, x: dx + s * 0.31 }); }
      add(new T.BoxGeometry(1.24, 1.66, 0.012), basic('#1a2030'), dx, 0.9, -Wd / 2 - 0.004, false); }
    // bogies and wheels down in the pit
    for (const bx of [-2.3, 2.3]) { add(new T.BoxGeometry(1.4, 0.36, 1.2), skirt, bx, -0.32, 0); for (const wx of [-0.45, 0.45]) for (const s of [-1, 1]) { const wh = add(new T.CylinderGeometry(0.28, 0.28, 0.08, 14), lam('#5a6274'), bx + wx, -0.62, s * 0.43); wh.rotation.x = Math.PI / 2; } }
    // the gangway between cars
    if (c < 2) add(new T.BoxGeometry(0.3, 1.7, Wd - 0.4), tm('#2a2f3c'), L / 2 + 0.1, 0.95, 0);
    // the noses at each end of the set
    if (c !== 1) { const s = c === 0 ? -1 : 1, nx = s * (L / 2);
      const nose = add(new T.BoxGeometry(0.6, Hb - 0.4, Wd), body, nx + s * 0.3, 0.05 + (Hb - 0.4) / 2, 0); nose.scale.set(1, 1, 1);
      const ws = add(new T.BoxGeometry(0.02, 0.6, Wd - 0.3), win, nx + s * 0.61, 1.28, 0, false); ws.rotation.z = s * 0.35;
      add(new T.BoxGeometry(0.02, 0.16, 0.9), basic('#ff9be3'), nx + s * 0.61, 1.68, 0, false);
      for (const z of [-0.55, 0.55]) { const hl = add(new T.BoxGeometry(0.02, 0.12, 0.26), basic('#f4fbff'), nx + s * 0.61, 0.5, z, false); heads.push(hl); }
      add(new T.BoxGeometry(0.02, 0.08, Wd - 0.1), pink, nx + s * 0.61, 0.66, 0, false); }
  }
  const glow = []; for (const s of [-1, 1]) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#dff2ff', transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending })); sp.scale.set(2.2, 1.4, 1); sp.position.set(s * (CAR + L / 2 + 0.9), 0.5, 0); g.add(sp); glow.push(sp); }
  return { g, doors, heads, glow };
}
