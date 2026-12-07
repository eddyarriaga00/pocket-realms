/* PocketRealms: pixel art. Every sprite is either a string grid (one letter per pixel) or drawn with shapes on a tiny
   canvas and then "pixelized": alpha is snapped to on/off through a 4x4 ordered dither, so fades become crunchy
   dither patterns instead of blur. Nothing here is loaded from image files. */

export const PAL = {
  k: '#141a2a',                 // outline
  w: '#f4f7fb', W: '#c3cfe0',   // hair
  s: '#f2c494', S: '#c98f62',   // skin
  r: '#d8403a', R: '#8f2430',   // scarf
  b: '#6e4b33', B: '#46301f',   // tunic, boots
  n: '#33456b', N: '#222e4a',   // trousers
  y: '#e9b74a',                 // gold
  g: '#7be08f',                 // shade eyes
  h: '#2f5f92', H: '#1a2f5a', j: '#4f88bd', // hood
  c: '#5fd6c4', C: '#2e9488', e: '#e9fffb',  // slime
};

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export function sprite(rows, map = {}) {
  const h = rows.length, w = rows[0].length, c = canvas(w, h), x = c.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const ch = rows[j][i];
    if (ch === '.' || ch === undefined) continue;
    x.fillStyle = map[ch] || PAL[ch] || '#f0f';
    x.fillRect(i, j, 1, 1);
  }
  return c;
}

export function flip(src) {
  const c = canvas(src.width, src.height), x = c.getContext('2d');
  x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0);
  return c;
}

/* A white silhouette of a sprite, for the hit flash. */
export function silhouette(src, color = '#fff') {
  const c = canvas(src.width, src.height), x = c.getContext('2d');
  x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return c;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
export function pixelize(c) {
  const x = c.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, c.width, c.height), p = d.data, w = c.width;
  for (let i = 3, k = 0; i < p.length; i += 4, k++) {
    const a = p[i]; if (a === 0) continue;
    p[i] = a / 255 > BAYER[(((k / w) | 0) & 3) * 4 + ((k % w) & 3)] ? 255 : 0;
  }
  x.putImageData(d, 0, 0);
  return c;
}

/* ---------- The hero (and every other player: same body, their own scarf and hair) ---------- */

const LEGS = ['..knnnnnnk..', '..knnkknnk..', '..kBBkkBBk..', '..kkk..kkk..'];
const LEGS_W = ['..knnnnnnk..', '..knnkknnk..', '..kBBkknnk..', '..kkk.kBBk..'];
const FRONT = [
  '....kkkk....', '..kkwwwwkk..', '.kwwwwwwwwk.', 'kwwwWwwWwwwk', 'kwWsssssssWk', '.kskssssksk.',
  '..kssssssk..', '.krrrrrrrrk.', 'kRrrrrrrrrRk', 'kbbbbBBbbbbk', 'ksbbbbbbbbsk', '.kBBByyBBBk.',
];
const BACK = [
  '....kkkk....', '..kkwwwwkk..', '.kwwwwwwwwk.', 'kwwWwwwwWwwk', 'kwwwWwwWwwwk', 'kwWwwwwwwWwk',
  '.kwWwwwwWwk.', '.krrrrrrrrk.', 'kRrrrrrrrrRk', 'kbbbbrRbbbbk', 'ksbbbrRbbbsk', '.kBBBBBBBBk.',
];
const SIDE = [
  '....kkkk....', '..kkwwwwk...', '.kwwwwwwwk..', 'kwwwwWwwwwk.', 'kwwWwsssssk.', '.kwwssskssk.',
  '..kwsssssk..', '.rrrrrrrrk..', 'rRkrrrrrrRk.', '.kbbbbbbbbk.', '.kbbbsSbbbk.', '.kBBByyBBk..',
];
const SIDE_LEGS = ['..knnnnnk...', '..knnknnk...', '..kBBkBBk...', '..kkk.kkk...'];
const SIDE_LEGS_W = ['..knnnnnk...', '.knnk.knnk..', '.kBBk.kBBk..', '.kkk..kkk...'];

export const HAIRS = {
  silver: ['#f4f7fb', '#c3cfe0'], ink: ['#2a2d3e', '#171a28'], chestnut: ['#8a5a3a', '#5e3b25'],
  ember: ['#e07a3a', '#a8502a'], rose: ['#f2a7c3', '#c97a9a'], moss: ['#9fd38a', '#6ea35c'],
};

export function heroSprites(scarf = ['#d8403a', '#8f2430'], hair = HAIRS.silver) {
  const map = { r: scarf[0], R: scarf[1], w: hair[0], W: hair[1] };
  const down = [sprite([...FRONT, ...LEGS], map), sprite([...FRONT, ...LEGS_W], map)];
  down.push(flip(down[1]));
  const up = [sprite([...BACK, ...LEGS], map), sprite([...BACK, ...LEGS_W], map)];
  up.push(flip(up[1]));
  const right = [sprite([...SIDE, ...SIDE_LEGS], map), sprite([...SIDE, ...SIDE_LEGS_W], map), sprite([...SIDE, ...SIDE_LEGS], map)];
  const left = right.map(flip);
  const all = { down, up, right, left, scarf };
  all.flash = {}; for (const k of ['down', 'up', 'right', 'left']) all.flash[k] = all[k].map(s => silhouette(s));
  return all;
}

/* ---------- Creatures ---------- */

export const SLIME = [
  '...kkkk...', '..kcceck..', '.kcceccck.', '.kccccccck', 'kcckcckcck', 'kcccccccck', 'kCCCCCCCCk', '.kkkkkkkk.',
];
export const SHADE = [
  '.....kk.....', '....khhk....', '...khhhhk...', '..khhjhhhk..', '..khHHHHhk..', '.khHHHHHHhk.', '.khHgHHgHhk.',
  '.khHHHHHHhk.', '.khhHHHHhhk.', 'khhhhyhhhhk.', 'khjhhhhhhjhk', 'khhjhhhhjhhk', '.khkhhkhhkh.', '..k..k..k...',
];

export const HARE = [
  '..k.k.....', '.kwkwk....', '.kwwwk....', 'kwkwwwkkk.', 'kwwwwwwwwk', '.kwwwwwwWk', '..kWkkWWk.', '..k..kk...',
];
const WOLF_TOP = [
  '..........kk.kk..', '.........kdlkdlk.', 'k........kdddddk.', 'kdk.....kddeddddk', '.kdkkkkkddddddkkk',
  '..kddddddddddddk.', '..kdddddddddddk..', '..klllllllllldk..',
];
export const WOLF = [[...WOLF_TOP, '..kdk..kdk.kdk...', '..kDk..kDk.kDk...', '..kk...kk..kk....'],
  [...WOLF_TOP, '...kdk.kdk..kdk..', '...kDk.kDk..kDk..', '...kk..kk...kk...']];
export const WOLF_PAL = { d: '#6f7b92', D: '#3b4456', l: '#a9b4c8', e: '#ff5a6b' };

/* The Hollow: a towering hooded shade with a gold charm on a cord. Drawn with shapes at any size, then pixelized
   by the caller. cx, cy is the middle of the face; s is roughly the hood's width in pixels. */
export function drawHollow(x, cx, cy, s, t, o = {}) {
  const sway = Math.sin(t * 1.1) * 0.035, breathe = Math.sin(t * 2.2) * 0.012;
  const eye = o.eye || '#7be08f', fade = o.fade ?? 1.25;
  const P = (u, v) => [cx + u * s, cy + v * s];
  x.save();
  // cloak
  let g = x.createLinearGradient(0, cy, 0, cy + fade * s);
  g.addColorStop(0, '#3b6d9f'); g.addColorStop(0.55, 'rgba(59,109,159,.85)'); g.addColorStop(1, 'rgba(59,109,159,0)');
  x.fillStyle = g; x.beginPath();
  x.moveTo(...P(-0.32, 0.02));
  x.bezierCurveTo(...P(-0.62, 0.35), ...P(-0.8 - sway, 0.8), ...P(-0.92 - sway, fade));
  for (let i = 1; i <= 12; i++) { const u = i / 12; x.lineTo(...P(-0.92 - sway + u * (1.84 + 2 * sway), fade - (i % 2 ? 0.09 : 0) - Math.sin(t * 3 + i) * 0.03)); }
  x.bezierCurveTo(...P(0.8 + sway, 0.8), ...P(0.62, 0.35), ...P(0.32, 0.02));
  x.closePath(); x.fill();
  // cloak folds
  g = x.createLinearGradient(0, cy + 0.2 * s, 0, cy + fade * s);
  g.addColorStop(0, 'rgba(32,64,110,.9)'); g.addColorStop(1, 'rgba(32,64,110,0)');
  x.strokeStyle = g; x.lineWidth = Math.max(1, s * 0.05);
  for (const u of [-0.42, -0.14, 0.18, 0.46]) { x.beginPath(); x.moveTo(...P(u * 0.6, 0.45)); x.quadraticCurveTo(...P(u * 1.1 + sway, 0.8), ...P(u * 1.6 + sway, fade - 0.1)); x.stroke(); }
  // hood
  x.fillStyle = '#3f74a8'; x.beginPath();
  x.moveTo(...P(-0.36, 0.3));
  x.bezierCurveTo(...P(-0.5, -0.1), ...P(-0.36, -0.5 + breathe), ...P(0.02, -0.58 + breathe));
  x.lineTo(...P(0.24, -0.78 + breathe)); x.lineTo(...P(0.2, -0.6 + breathe)); x.lineTo(...P(0.34, -0.66 + breathe)); // the bent tip
  x.bezierCurveTo(...P(0.5, -0.35), ...P(0.52, 0), ...P(0.36, 0.3));
  x.quadraticCurveTo(...P(0, 0.42), ...P(-0.36, 0.3)); x.fill();
  x.fillStyle = '#5b93c8'; x.beginPath(); // rim light, left
  x.moveTo(...P(-0.36, 0.26)); x.bezierCurveTo(...P(-0.48, -0.1), ...P(-0.34, -0.46 + breathe), ...P(0.02, -0.56 + breathe));
  x.bezierCurveTo(...P(-0.26, -0.4), ...P(-0.38, -0.1), ...P(-0.3, 0.26)); x.fill();
  // face
  x.fillStyle = '#0f1f48'; x.beginPath(); x.ellipse(cx + 0.02 * s, cy - 0.02 * s, 0.25 * s, 0.31 * s, 0, 0, 7); x.fill();
  x.fillStyle = '#18306a'; x.beginPath(); x.ellipse(cx + 0.06 * s, cy + 0.06 * s, 0.17 * s, 0.2 * s, 0, 0, 7); x.fill();
  // eyes: slanted, angry
  x.fillStyle = eye;
  for (const m of [-1, 1]) {
    x.beginPath(); x.moveTo(...P(0.02 + m * 0.05, 0.01)); x.lineTo(...P(0.02 + m * 0.19, -0.1)); x.lineTo(...P(0.02 + m * 0.17, 0.06)); x.lineTo(...P(0.02 + m * 0.08, 0.09)); x.closePath(); x.fill();
  }
  // cord and charm
  x.strokeStyle = '#a5683e'; x.lineWidth = Math.max(1, s * 0.03); x.beginPath();
  x.moveTo(...P(-0.3, 0.26)); x.quadraticCurveTo(...P(-0.02, 0.62), ...P(0.36, 0.22)); x.stroke();
  x.fillStyle = '#f2c65a'; const [ax, ay] = P(0.0, 0.5), r = s * 0.08;
  x.beginPath(); x.moveTo(ax, ay - r * 1.3); x.lineTo(ax + r, ay); x.lineTo(ax, ay + r * 1.3); x.lineTo(ax - r, ay); x.closePath(); x.fill();
  x.fillStyle = '#fff6cf'; x.fillRect(ax - r * 0.3, ay - r * 0.6, r * 0.5, r * 0.5);
  x.restore();
}

/* ---------- Props ---------- */

export function makePine(snowy, seed = 0, sway = 0) {
  const W = 19, H = 30, c = canvas(W, H), x = c.getContext('2d');
  const out = '#163838', lit = snowy ? '#5fa88d' : '#4f9e7f', mid = snowy ? '#3f8770' : '#3a7f68', dark = '#2a6355';
  x.fillStyle = '#3c271a'; x.fillRect(8, 23, 3, 6); x.fillStyle = '#6b4630'; x.fillRect(8, 23, 1, 6); x.fillStyle = '#2a1c12'; x.fillRect(10, 24, 1, 5);
  const tiers = [[1, 10, 5], [6, 17, 7], [12, 24, 9]];
  tiers.forEach(([top, bot, half], ti) => {
    for (let y = top; y <= bot; y++) {
      const hw = Math.max(1, Math.round((y - top + 1) / (bot - top + 1) * half));
      const cx = 9 + (ti === 0 ? sway : ti === 1 && y < top + 5 ? sway : 0); // the tip bends first
      for (let i = -hw; i <= hw; i++) {
        let col = i < -hw / 3 ? lit : i < hw / 3 ? mid : dark;
        if (Math.abs(i) === hw || y === bot) col = out;
        if (snowy && y - top < 2 + (Math.abs(i) < 2 ? 1 : 0) && Math.abs(i) < hw) col = i < 1 ? '#eef5fc' : '#bccfe5';
        else if (!snowy && y === bot - 1 && Math.abs(i) < hw && (i + seed) % 3 === 0) col = dark;
        else if (!snowy && col === mid && ((i * 3 + y * 5 + seed) % 11 === 0)) col = lit; // needle glints
        x.fillStyle = col; x.fillRect(cx + i, y, 1, 1);
      }
    }
  });
  if (snowy) { x.fillStyle = '#eef5fc'; x.fillRect(6, 18, 2, 1); x.fillRect(13, 13, 2, 1); x.fillRect(4, 23, 3, 1); }
  return c;
}

/* A round meadow tree: overlapping leaf clumps lit from the top left, with a dark outline. */
export function makeOak(seed = 0, sway = 0) {
  const W = 22, H = 27, c = canvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#2a1c12'; x.fillRect(9, 15, 5, 11); x.fillStyle = '#5e3e28'; x.fillRect(10, 15, 3, 11); x.fillStyle = '#7a5236'; x.fillRect(10, 16, 1, 9);
  x.fillStyle = '#2a1c12'; x.fillRect(7, 25, 2, 1); x.fillRect(14, 25, 2, 1); x.fillStyle = '#5e3e28'; x.fillRect(13, 18, 3, 1); x.fillRect(15, 17, 1, 1);
  const k = seed % 2;
  const clumps = [[11, 8, 7.2], [5.5 + k, 12, 4.8], [16.5 - k, 12, 4.8], [11, 4, 5], [7, 6.5, 4], [15, 6.5, 4]];
  const cols = ['#163838', '#2c6b4a', '#3d8a5c', '#55a86e', '#7cc68a'];
  for (let j = 0; j < 20; j++) for (let i = 0; i < W; i++) {
    const sx = j < 8 ? i - sway : i; let best = -1, inside = false, edge = true;
    for (const [cx, cy, r] of clumps) {
      const d = Math.hypot(sx - cx, j - cy) / r;
      if (d < 1) { inside = true; if (d < 0.82) edge = false; const l = 1 - d - ((sx - cx) + (j - cy)) / r * 0.45; if (l > best) best = l; }
    }
    if (!inside) continue;
    let col = edge ? cols[0] : best > 0.95 ? cols[4] : best > 0.55 ? cols[3] : best > 0.2 ? cols[2] : cols[1];
    if (!edge && col === cols[3] && ((i * 7 + j * 3 + seed) % 13 === 0)) col = cols[4];
    if (!edge && col === cols[2] && ((i * 5 + j * 11 + seed) % 9 === 0)) col = cols[1];
    x.fillStyle = col; x.fillRect(i, j, 1, 1);
  }
  return c;
}

/* A tileable dithered cloud texture (opaque where the cloud is) for drifting cloud shadows. */
export function makeClouds(size = 128, seed = 5) {
  const c = canvas(size, size), x = c.getContext('2d'), img = x.createImageData(size, size), d = img.data, P = 8;
  const h = (i, j) => { i = ((i % P) + P) % P; j = ((j % P) + P) % P; let v = Math.imul(i, 374761393) + Math.imul(j, 668265263) + seed * 2246822519; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  const n = (u, v) => { const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, a = fu * fu * (3 - 2 * fu), b = fv * fv * (3 - 2 * fv);
    return h(i, j) * (1 - a) * (1 - b) + h(i + 1, j) * a * (1 - b) + h(i, j + 1) * (1 - a) * b + h(i + 1, j + 1) * a * b; };
  for (let y = 0; y < size; y++) for (let X = 0; X < size; X++) {
    const u = X / size * P, v = y / size * P, val = n(u, v) * 0.7 + n(u * 2, v * 2) * 0.3;
    const a = (val - 0.56) / 0.14;
    const o = (y * size + X) * 4; d[o] = 18; d[o + 1] = 26; d[o + 2] = 40; d[o + 3] = Math.max(0, Math.min(1, a)) * 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}

function blob(W, H, rx, ry, cols, dots) {
  const c = canvas(W, H), x = c.getContext('2d'), cx = W / 2 - 0.5, cy = H / 2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const dx = (i - cx) / rx, dy = (j - cy) / ry, d = dx * dx + dy * dy;
    if (d > 1) continue;
    const edge = d > 0.72, light = dx + dy * 0.8;
    x.fillStyle = edge ? cols[0] : light < -0.55 ? cols[3] : light < 0.25 ? cols[2] : cols[1];
    if (edge && dy < -0.3 && dx < 0.2) x.fillStyle = cols[1];
    x.fillRect(i, j, 1, 1);
  }
  if (dots) for (const [i, j, col] of dots) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
  return c;
}
export const makeRock = (snowy, ore) => {
  const r = ore ? blob(15, 11, 7.4, 5.4, ['#3a2f2c', '#5c4a42', '#7a6458', '#9a8272'])
    : blob(15, 11, 7.4, 5.4, ['#3b4456', '#626d82', '#848fa3', '#aab4c5']);
  const x = r.getContext('2d');
  if (ore) for (const [i, j, c] of [[4, 4, '#e07a3a'], [5, 4, '#ffb347'], [9, 3, '#e07a3a'], [10, 6, '#ffb347'], [6, 7, '#e07a3a'], [8, 5, '#ffd27a']]) { x.fillStyle = c; x.fillRect(i, j, 1, 1); }
  if (snowy && !ore) { x.fillStyle = '#eef5fc'; x.fillRect(4, 1, 6, 1); x.fillRect(3, 2, 5, 1); }
  return r;
};
export function makeWall() {
  const c = canvas(16, 22), x = c.getContext('2d');
  for (let i = 0; i < 4; i++) {
    const X = i * 4, top = 2 + (i % 2) * 2;
    x.fillStyle = '#2a1c12'; x.fillRect(X, top, 4, 22 - top);
    x.fillStyle = '#7a5236'; x.fillRect(X + 1, top + 1, 2, 20 - top);
    x.fillStyle = '#a5754c'; x.fillRect(X + 1, top + 1, 1, 20 - top);
    x.fillStyle = '#2a1c12'; x.fillRect(X + 1, top - 1, 2, 1);
  }
  x.fillStyle = '#3c271a'; x.fillRect(0, 9, 16, 2); x.fillRect(0, 16, 16, 2);
  return c;
}
export function makeBed() {
  const c = canvas(14, 9), x = c.getContext('2d');
  x.fillStyle = '#141a2a'; x.fillRect(0, 1, 14, 8);
  x.fillStyle = '#8f2430'; x.fillRect(1, 2, 12, 6); x.fillStyle = '#d8403a'; x.fillRect(5, 2, 8, 5);
  x.fillStyle = '#e9e2d0'; x.fillRect(1, 3, 3, 4); x.fillStyle = '#f2c65a'; for (let i = 6; i < 13; i += 2) x.fillRect(i, 4, 1, 1);
  return c;
}
export function makeGrave() {
  const c = canvas(10, 13), x = c.getContext('2d');
  x.fillStyle = '#141a2a'; x.fillRect(1, 0, 8, 13); x.fillRect(0, 2, 10, 11);
  x.fillStyle = '#848fa3'; x.fillRect(2, 1, 6, 11); x.fillRect(1, 3, 8, 9); x.fillStyle = '#aab4c5'; x.fillRect(2, 1, 2, 10);
  x.fillStyle = '#3b4456'; x.fillRect(4, 3, 2, 6); x.fillRect(3, 4, 4, 2);
  x.fillStyle = '#4e9a6c'; x.fillRect(0, 12, 10, 1);
  return c;
}
export const makeBush = (berries) => blob(13, 11, 6.4, 5.2, ['#1d4a3c', '#2f6b52', '#3f8a66', '#5aa97c'],
  berries ? [[3, 4, '#5b6ee1'], [4, 4, '#8a9bff'], [8, 3, '#5b6ee1'], [9, 6, '#5b6ee1'], [6, 7, '#5b6ee1'], [8, 2, '#8a9bff']] : null);

/* ---------- Item icons (9x9) ---------- */
const ICONS = {
  wood: ['.........', '...kkkkk.', '..kbbbbBk', '.kbbbbbBk', 'kyBkbbbBk', 'kBykbbBk.', 'kkBkbBk..', '.kkkkk...', '.........'],
  stone: ['.........', '...kkk...', '..kWWmk..', '.kWmmmMk.', '.kmmmmMk.', 'kmmmmMMMk', 'kMMMMMMMk', '.kkkkkkk.', '.........'],
  berry: ['....kk...', '...kgk...', '..kkkkk..', '.kpqkpqk.', '.kppkppk.', '..kkpqk..', '...kppk..', '....kk...', '.........'],
  gel: ['.........', '....k....', '...kck...', '..kceck..', '.kcceck..', '.kccccCk.', '.kCcccCk.', '..kkkkk..', '.........'],
  essence: ['....k....', '...kgk...', '..kgegk..', '.kgeeegk.', 'kggeeeggk', '.kgggggk.', '..kgggk..', '...kgk...', '....k....'],
  iron: ['.........', '...kkk...', '..kMoMk..', '.kMMMoMk.', '.kMoMMMk.', 'kMMMMoMMk', 'kMMMMMMMk', '.kkkkkkk.', '.........'],
  meat: ['.........', '..kkkk...', '.kpqppk..', 'kpqppppk.', 'kppppqpk.', '.kpppppkk', '..kkkkkWk', '.......k.', '.........'],
  cooked: ['.........', '..kkkk...', '.kbybbk..', 'kbybbbbk.', 'kbbbbybk.', '.kbbbbbkk', '..kkkkkWk', '.......k.', '.........'],
  hide: ['.........', '.kk...kk.', '.khkkkhk.', '..khhhk..', '..khthk..', '..khhhk..', '.khkkkhk.', '.kk...kk.', '.........'],
  lantern: ['...kkk...', '..k...k..', '.kkkkkkk.', '.kyeeeyk.', '.kyegeyk.', '.kyeeeyk.', '.kkkkkkk.', '..kyyyk..', '.........'],
};
const ICON_PAL = { m: '#8e9ab0', M: '#5e6a80', W: '#c8d2e2', p: '#5b6ee1', q: '#a9b6ff', g: '#7be08f', e: '#e9fff0', o: '#e07a3a', h: '#c9a27a', t: '#8a6440' };
const ICON_OVR = { meat: { p: '#e8738a', q: '#ffb3c1', W: '#f2ecdc' }, cooked: { b: '#8a4a2a', y: '#c4733f', W: '#f2ecdc' } };
export const icon = name => sprite(ICONS[name], { ...ICON_PAL, ...(ICON_OVR[name] || {}) });
export const ITEM_NAMES = { wood: 'Wood', stone: 'Stone', iron: 'Iron ore', berry: 'Frostberries', meat: 'Raw meat', cooked: 'Cooked meat', hide: 'Hide', gel: 'Slime gel', essence: 'Shade essence', lantern: 'Hollow charm' };

/* ---------- Line and lightning helpers (pixel-true) ---------- */
export function pline(x, x0, y0, x1, y1, w = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, o = (w - 1) >> 1;
  let e = dx + dy, n = 0;
  while (n++ < 2000) {
    x.fillRect(x0 - o, y0 - o, w, w);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

export function boltPath(x0, y0, x1, y1, jag = 6, rnd = Math.random) {
  const pts = [[x0, y0]], len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(len / 7));
  const nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1);
  for (let i = 1; i < n; i++) {
    const u = i / n, off = (rnd() - 0.5) * 2 * jag * Math.sin(u * Math.PI);
    pts.push([x0 + (x1 - x0) * u + nx * off, y0 + (y1 - y0) * u + ny * off]);
  }
  pts.push([x1, y1]);
  const branches = [];
  for (let i = 1; i < pts.length - 1; i++) if (rnd() < 0.3) {
    const [bx, by] = pts[i], a = Math.atan2(y1 - y0, x1 - x0) + (rnd() - 0.5) * 2.2, l = 6 + rnd() * 12;
    branches.push([[bx, by], [bx + Math.cos(a) * l * 0.5 + (rnd() - 0.5) * 4, by + Math.sin(a) * l * 0.5], [bx + Math.cos(a) * l, by + Math.sin(a) * l]]);
  }
  return { pts, branches };
}

export function drawBolt(x, b, ox = 0, oy = 0, alpha = 1) {
  x.save(); x.globalAlpha = alpha;
  const pass = (col, w) => {
    x.fillStyle = col;
    for (const path of [b.pts, ...b.branches]) for (let i = 1; i < path.length; i++) pline(x, path[i - 1][0] - ox, path[i - 1][1] - oy, path[i][0] - ox, path[i][1] - oy, w);
  };
  pass('rgba(90,170,255,.55)', 3); pass('#bfe6ff', 1);
  x.fillStyle = '#ffffff'; for (let i = 1; i < b.pts.length; i++) pline(x, b.pts[i - 1][0] - ox, b.pts[i - 1][1] - oy, b.pts[i][0] - ox, b.pts[i][1] - oy, 1);
  x.restore();
}
