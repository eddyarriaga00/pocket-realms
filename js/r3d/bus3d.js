// The Sakura Loop bus and its stops, built from boxes in tile units (a hero is 1.15 tall; the bus is about 1.9).
// The bus faces +z; its door is on the right (-x), by the front wheels.
import * as T from 'three';
let signTex = null, stopTex = null;
function ledSign() {
  if (signTex) return signTex; const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#0a0d16'; x.fillRect(0, 0, 512, 64); x.font = '900 40px system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#ff6ad5'; x.fillText('8', 18, 34); x.fillStyle = '#5fe0c8'; x.fillText('SAKURA LOOP', 70, 34);
  x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 512; i += 4) x.fillRect(i, 0, 1, 64); for (let j = 0; j < 64; j += 4) x.fillRect(0, j, 512, 1);
  signTex = new T.CanvasTexture(c); signTex.colorSpace = T.SRGBColorSpace; return signTex;
}
export function buildBus(tm) {
  const g = new T.Group(), add = (w, h, d, x, y, z, m, sh = true) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = sh; b.receiveShadow = true; g.add(b); return b; };
  const white = tm('#f2f5fa'), teal = tm('#25bfae'), dark = tm('#1f2330'), grey = tm('#c9d2e4');
  add(1.55, 1.5, 6.2, 0, 1.03, 0, white); add(1.57, 0.36, 6.22, 0, 0.46, 0, teal); add(1.575, 0.07, 6.225, 0, 0.67, 0, new T.MeshBasicMaterial({ color: '#ff6ad5', toneMapped: false }), false);
  const win = new T.MeshLambertMaterial({ color: '#1b2638', emissive: '#ffe9cf', emissiveIntensity: 0 });
  add(1.58, 0.62, 4.7, 0, 1.36, -0.55, win, false); const ws = add(1.42, 0.9, 0.04, 0, 1.3, 3.1, win, false);
  add(1.5, 0.12, 6.0, 0, 1.84, 0, grey); add(1.0, 0.2, 1.5, 0, 1.99, -0.9, grey);
  const led = new T.Mesh(new T.PlaneGeometry(1.3, 0.17), new T.MeshBasicMaterial({ map: ledSign(), toneMapped: false })); led.position.set(0, 1.82, 3.115); g.add(led);
  const back = new T.Mesh(new T.PlaneGeometry(0.9, 0.12), new T.MeshBasicMaterial({ map: ledSign(), toneMapped: false })); back.position.set(0, 1.62, -3.115); back.rotation.y = Math.PI; g.add(back);
  for (const [x, z] of [[-0.72, 2.05], [0.72, 2.05], [-0.72, -2.0], [0.72, -2.0]]) { const w = new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 0.22, 16).rotateZ(Math.PI / 2), dark); w.position.set(x, 0.31, z); w.castShadow = true; g.add(w); const hub = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.23, 10).rotateZ(Math.PI / 2), grey); hub.position.copy(w.position); g.add(hub); }
  const lamp = new T.MeshBasicMaterial({ color: '#f4fbff', toneMapped: false }), red = new T.MeshBasicMaterial({ color: '#ff2f6a', toneMapped: false });
  for (const s of [-1, 1]) { add(0.26, 0.12, 0.03, s * 0.55, 0.6, 3.11, lamp, false); add(0.16, 0.22, 0.03, s * 0.64, 0.66, -3.11, red, false); }
  // the door: two glass leaves on the right, by the front, that slide apart at a stop
  const doorM = new T.MeshLambertMaterial({ color: '#2a3a52', transparent: true, opacity: 0.85 }), leaves = [];
  for (const s of [-1, 1]) { const d = add(0.03, 1.32, 0.42, -0.79, 0.92, 2.0 + s * 0.21, doorM, false); leaves.push({ d, s }); }
  add(0.02, 1.4, 0.9, -0.785, 0.95, 2.0, dark, false);
  const beam = new T.Sprite(new T.SpriteMaterial({ color: '#dff4ff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); beam.position.set(0, 0.6, 3.4); beam.scale.set(2.2, 0.8, 1); g.add(beam);
  return { g, win, leaves, beam };
}
export function buildStop(tm) {
  if (!stopTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#5fe0c8'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill();
    x.fillStyle = '#1f9e8a'; x.fillRect(36, 34, 56, 46); x.fillStyle = '#fff'; x.fillRect(42, 40, 44, 18); x.fillStyle = '#1f9e8a'; x.beginPath(); x.arc(48, 86, 8, 0, 7); x.arc(80, 86, 8, 0, 7); x.fill(); stopTex = new T.CanvasTexture(c); stopTex.colorSpace = T.SRGBColorSpace; }
  const g = new T.Group(), add = (w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; };
  const frame = tm('#3a4152'), glass = new T.MeshLambertMaterial({ color: '#cfe9ff', transparent: true, opacity: 0.3, depthWrite: false });
  for (const s of [-1, 1]) add(0.06, 1.55, 0.06, s * 0.95, 0.78, -0.35, frame);
  add(2.0, 1.2, 0.03, 0, 0.85, -0.38, glass).castShadow = false; add(2.2, 0.07, 0.8, 0, 1.58, -0.05, tm('#2a2f3c')); add(2.2, 0.03, 0.8, 0, 1.62, -0.05, new T.MeshBasicMaterial({ color: '#5fe0c8', toneMapped: false }));
  add(1.5, 0.06, 0.32, 0, 0.42, -0.2, tm('#d8c2a8')); for (const s of [-1, 1]) add(0.05, 0.4, 0.3, s * 0.65, 0.2, -0.2, frame);
  // a lit timetable panel on the end, and the pole with the round sign at the kerb
  const ad = add(0.03, 0.9, 0.5, 1.0, 0.85, -0.15, new T.MeshBasicMaterial({ color: '#ffb3d8', toneMapped: false })); ad.castShadow = false;
  add(0.05, 1.95, 0.05, -1.3, 0.98, 0.35, frame); const sign = new T.Mesh(new T.CircleGeometry(0.24, 28), new T.MeshBasicMaterial({ map: stopTex, toneMapped: false, side: T.DoubleSide })); sign.position.set(-1.3, 1.95, 0.35); g.add(sign);
  return { g, sign };
}
