// The city's signage: neon blade signs on shopfronts, billboards on the low roofs and big screens on the towers.
// Everything is drawn once into small canvases and shared; at night the panels are pushed past white so the bloom
// pass turns them into neon. No yellow anywhere: pinks, cyans, violets, reds, mint and white.
import * as T from 'three';
import { CITY, NIGHT, CTIME } from './city.js';

const NEON = ['#ff4fa3', '#3de8ff', '#a77bff', '#ff5a6e', '#5affc8', '#7aa8ff', '#ff8ad8', '#ffffff'];
const BLADE = ['RAMEN', 'HOTEL', 'CAFE', 'KARAOKE', 'BAR', 'ARCADE', '24H', 'SUSHI', 'CLUB', 'NOODLE', 'BOOKS', 'GYM', 'PHONE', 'DINER', 'MANGA', 'TEA'];
const ADS = [['NEO PULSE', 'energy drink', '#ff4fa3', '#3a1a5e'], ['SKYLINE FM', '104.7 live', '#3de8ff', '#0c2a4a'], ['AURORA', 'new phone · out now', '#a77bff', '#1a1640'],
  ['RIFT RUN', 'season 3', '#ff5a6e', '#2a0e22'], ['KAZE AIR', 'fly further', '#5affc8', '#0b2b2e'], ['STARLINE', 'idol tour 2026', '#ff8ad8', '#2a1238'], ['VOLT', 'electric. quiet. fast.', '#7aa8ff', '#101c3a']];
const TEX = new Map();
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const FONT = '"Inter", "Segoe UI", system-ui, sans-serif';

function bladeTex(word, col) {
  const k = 'b' + word + col; if (TEX.has(k)) return TEX.get(k);
  const t = canvas(96, 384, (x, w, h) => {
    x.fillStyle = '#0d0f1a'; x.fillRect(0, 0, w, h); x.strokeStyle = col; x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 14; x.strokeRect(9, 9, w - 18, h - 18);
    const n = word.length, fs = Math.min(70, (h - 60) / n * 0.95); x.font = `900 ${fs}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const y = 30 + (h - 60) * (i + 0.5) / n; x.shadowBlur = 18; x.fillStyle = col; x.fillText(word[i], w / 2, y); x.shadowBlur = 4; x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillText(word[i], w / 2, y); }
  }); TEX.set(k, t); return t;
}
export function adTex(i) {
  const k = 'ad' + i; if (TEX.has(k)) return TEX.get(k); const [name, sub, col, bg] = ADS[i];
  const t = canvas(512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, bg); g.addColorStop(1, '#05060c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    // a bold graphic: rings and diagonal bars in the brand colour
    x.globalAlpha = 0.9; x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 24;
    for (let r = 40; r < 160; r += 34) { x.beginPath(); x.arc(w * 0.78, h * 0.5, r, 0, 7); x.stroke(); }
    x.globalAlpha = 0.35; x.fillStyle = col; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(j * 70 - 40, h); x.lineTo(j * 70 + 30, 0); x.lineTo(j * 70 + 52, 0); x.lineTo(j * 70 - 18, h); x.fill(); }
    x.globalAlpha = 1; x.shadowBlur = 22; x.fillStyle = '#fff'; x.font = `900 62px ${FONT}`; x.textBaseline = 'alphabetic'; x.fillText(name, 26, h * 0.56);
    x.shadowBlur = 8; x.fillStyle = col; x.font = `700 28px ${FONT}`; x.fillText(sub.toUpperCase(), 30, h * 0.56 + 44);
    x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12);
  }); TEX.set(k, t); return t;
}
// a screen that plays: scrolling bars and a sweep of light across the ad
const MATS = new Map();
export function glowMat(tex, screen = false) {
  const k = tex.uuid + screen; if (MATS.has(k)) return MATS.get(k);
  const m = new T.MeshBasicMaterial({ map: tex });
  m.onBeforeCompile = s => { s.uniforms.uNight = NIGHT; s.uniforms.uCT = CTIME;
    s.fragmentShader = 'uniform float uNight, uCT;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      ${screen ? '{ vec2 u = vMapUv; float sw = smoothstep(0.08, 0.0, abs(fract(u.x * 0.6 - uCT * 0.25) - 0.5 + u.y * 0.15)); gl_FragColor.rgb += sw * 0.35; gl_FragColor.rgb *= 0.92 + 0.08 * sin(u.y * 240.0); }' : ''}
      gl_FragColor.rgb *= 0.95 + uNight * 1.7;`); };
  m.customProgramCacheKey = () => 'sign' + screen; MATS.set(k, m); return m;
}
const FRAME = new T.MeshLambertMaterial({ color: '#2a2e3a' });
const box = (w, h, d, mats) => new T.Mesh(new T.BoxGeometry(w, h, d), mats);

// hang signs on a building group (in its own frame, front facing +z). seed picks what goes up
export function addSigns(g, model, k, seed) {
  const p = CITY.parts[model.replace('/', '')]; if (!p) return; const bb = p.geo.boundingBox, sx = (bb.max.x - bb.min.x) * k, sz = (bb.max.z - bb.min.z) * k, H = bb.max.y * k, cx = (bb.max.x + bb.min.x) / 2 * k, fz = bb.max.z * k;
  const r = i => { const s = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return s - Math.floor(s); };
  if (/suburban|industrial/.test(model)) return;
  // a neon blade sign sticking out from a front corner
  if (H > 4.4 && r(1) < 0.8) {
    const col = NEON[(r(2) * NEON.length) | 0], word = BLADE[(r(3) * BLADE.length) | 0], mat = glowMat(bladeTex(word, col)), side = r(4) < 0.5 ? -1 : 1;
    const bh = Math.min(3.2, H * 0.4), s = box(0.1, bh, bh / 4, [mat, mat, FRAME, FRAME, FRAME, FRAME]); s.position.set(cx + side * (sx / 2 - 0.35), Math.min(H - bh / 2 - 0.3, 2.3 + bh / 2), fz + bh / 8 + 0.12); g.add(s);
    const arm = box(0.06, 0.06, bh / 4 + 0.15, FRAME); arm.position.set(s.position.x, s.position.y + bh / 2 - 0.15, fz + bh / 8); g.add(arm);
  }
  // a lit fascia over the ground floor
  if (r(5) < 0.55 && sx > 3) { const col = NEON[(r(6) * NEON.length) | 0], word = BLADE[(r(7) * BLADE.length) | 0], t = fasciaTex(word, col), f = box(Math.min(sx * 0.6, 4.2), 0.55, 0.08, [FRAME, FRAME, FRAME, FRAME, glowMat(t), FRAME]); f.position.set(cx, 1.85, fz + 0.06); g.add(f); }
  // a billboard on a low roof, or a big screen down the side of a tower
  if (H < 10 && r(8) < 0.6 && sx > 3) {
    const w = Math.min(sx * 0.85, 5.5), h = w / 2, b = box(w, h, 0.14, [FRAME, FRAME, FRAME, FRAME, glowMat(adTex((r(9) * ADS.length) | 0)), FRAME]); b.position.set(cx, H + 0.5 + h / 2, (bb.max.z + bb.min.z) / 2 * k + sz * 0.2); g.add(b);
    for (const sgn of [-1, 1]) { const leg = box(0.1, 0.6, 0.1, FRAME); leg.position.set(cx + sgn * w * 0.35, H + 0.3, b.position.z - 0.1); g.add(leg); }
  } else if (H >= 10 && r(10) < 0.85) {
    const w = sz * 0.6, h = Math.min(w / 2, H * 0.3), side = r(11) < 0.5 ? -1 : 1, scr = box(0.14, h, w, [glowMat(adTex((r(12) * ADS.length) | 0), true), glowMat(adTex((r(12) * ADS.length) | 0), true), FRAME, FRAME, FRAME, FRAME]);
    scr.position.set(cx + side * (sx / 2 + 0.08), H * 0.62, (bb.max.z + bb.min.z) / 2 * k); g.add(scr);
  }
}
function fasciaTex(word, col) {
  const k = 'f' + word + col; if (TEX.has(k)) return TEX.get(k);
  const t = canvas(384, 64, (x, w, h) => { x.fillStyle = '#10121c'; x.fillRect(0, 0, w, h); x.font = `900 40px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = col; x.shadowBlur = 16; x.fillStyle = col; x.fillText(word, w / 2, h / 2 + 2); x.shadowBlur = 3; x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillText(word, w / 2, h / 2 + 2); x.fillStyle = col; x.fillRect(0, h - 5, w, 5); });
  TEX.set(k, t); return t;
}

// night light that costs no lamps: soft pools on the pavement under the street lights, headlight beams on the road,
// and the lamps themselves (head and tail lights) pushed past white so they bloom
const radial = (sx = 1) => canvas(64, 64, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const RAD = radial();
const addMat = color => new T.MeshBasicMaterial({ map: RAD, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
export const POOL = addMat('#cfdcff'), BEAM = addMat('#e6eeff');
export const HEAD = new T.MeshBasicMaterial({ color: '#ffffff' }), TAIL = new T.MeshBasicMaterial({ color: '#ff2a48' });
const flat = (w, d) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); return g; };
const POOL_G = flat(6, 6), BEAM_G = flat(2.6, 5.5), LAMP_G = new T.BoxGeometry(0.26, 0.12, 0.05);
export function lampPool() { const m = new T.Mesh(POOL_G, POOL); m.position.y = 0.06; m.renderOrder = 2; return m; }
export function carLights(g, len = 1.2, w = 0.42, y = 0.42) {
  for (const s of [-1, 1]) { const h = new T.Mesh(LAMP_G, HEAD); h.position.set(s * w, y, len); g.add(h); const t = new T.Mesh(LAMP_G, TAIL); t.position.set(s * w, y + 0.05, -len); g.add(t); }
  const b = new T.Mesh(BEAM_G, BEAM); b.position.set(0, 0.05, len + 2.6); b.renderOrder = 2; g.add(b);
}
export function tickGlow(n) { POOL.opacity = 0.42 * n; BEAM.opacity = 0.5 * n; HEAD.color.setScalar(0.95 + 2.6 * n); TAIL.color.setRGB(0.9 + 2.2 * n, 0.08 + 0.15 * n, 0.18 + 0.25 * n); }

// the front of a drinks machine: a lit header, three shelves of cans and bottles with price tags, the buttons and the slot
export function vendTex(v = 0) {
  const k = 'v' + v; if (TEX.has(k)) return TEX.get(k); const body = ['#e8eef8', '#d0405a', '#2a6ad0', '#1e2a3a'][v % 4], head = ['#3de8ff', '#ffffff', '#ff4fa3', '#5affc8'][v % 4];
  const t = canvas(128, 256, (x, w, h) => {
    x.fillStyle = body; x.fillRect(0, 0, w, h); x.fillStyle = '#0d1220'; x.fillRect(8, 8, w - 16, 150);
    x.fillStyle = head; x.fillRect(8, 8, w - 16, 22); x.fillStyle = '#0d1220'; x.font = `900 15px ${FONT}`; x.textAlign = 'center'; x.fillText('DRINKS', w / 2, 25);
    const can = ['#ff4fa3', '#3de8ff', '#ffffff', '#5affc8', '#a77bff', '#ff5a6e', '#7aa8ff', '#f0f4fa'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const cx = 16 + i * 17.5, cy = 40 + row * 40, c = can[(row * 3 + i * 5 + v) % can.length];
      x.fillStyle = c; x.fillRect(cx, cy, 12, 24); x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(cx + 2, cy + 2, 3, 20); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(cx, cy + 9, 12, 4);
      x.fillStyle = '#5affc8'; x.fillRect(cx + 1, cy + 28, 10, 4); }
    x.fillStyle = 'rgba(255,255,255,0.15)'; x.beginPath(); x.moveTo(8, 8); x.lineTo(60, 8); x.lineTo(8, 120); x.fill(); // glare on the glass
    x.fillStyle = '#20252f'; x.fillRect(84, 170, 30, 40); x.fillStyle = '#5affc8'; x.fillRect(88, 176, 22, 8); x.fillStyle = '#9aa3b4'; x.fillRect(94, 192, 10, 12);
    x.fillStyle = '#10141c'; x.fillRect(14, 214, 64, 30); x.fillStyle = '#2a3040'; x.fillRect(18, 218, 56, 22);
  }); TEX.set(k, t); return t;
}
