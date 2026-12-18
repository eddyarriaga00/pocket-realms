import { icon2 } from './icons.js';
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

/* ---------- Avatars: anime-style players (24 x 31), drawn from a "look" ----------
   Every player is built in code from a hair style, hair, eye and coat colour, and a scarf. Four directions, four walk
   frames (idle, step, pass, step), an automatic dark outline. The sword rides on the back; swings are drawn by the game. */
export const HAIR_STYLES = ['spiky', 'long', 'pony', 'short'];
export const HAIR_COLS = {
  silver: ['#eef3fa', '#b9c6da', '#ffffff'], ink: ['#2e3248', '#1b1e2e', '#5d6688'], chestnut: ['#8a5a3a', '#5e3b25', '#bb8a5c'],
  ember: ['#e0703a', '#a84a24', '#ffa86e'], rose: ['#f2a7c3', '#c97a9a', '#ffd8e6'], moss: ['#8fcf86', '#5e9a58', '#c8f2bb'],
  gold: ['#f6b79c', '#c9836a', '#ffe1d2'], azure: ['#6aa8f2', '#3f6fb8', '#b8dbff'],
};
export const COAT_COLS = {
  night: ['#2a3550', '#1b2238', '#8fd3ff'], snow: ['#e6ecf5', '#b4c0d4', '#d8403a'], crimson: ['#a8323a', '#6e1f2a', '#ffc4d4'],
  forest: ['#3f7a52', '#28543a', '#d6f5e0'], violet: ['#6a4fa8', '#43307a', '#dccfff'], amber: ['#b8782e', '#7d4f1d', '#fff0c0'],
};
export const EYE_COLS = ['#3b7be0', '#3fae6a', '#d04a3c', '#9a5ae0', '#e0a02a', '#5a6078'];
export const SCARF_COLS = [['#d8403a', '#8f2430'], ['#47b8ff', '#2a6fb0'], ['#e0b23a', '#9a7420'], ['#b47cff', '#6b44b0'], ['#7be08f', '#3f8f52'], ['#ff7aa8', '#b0456c']];
const darken = (hex, k = 0.6) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

export function outline(c, col = '#141a2a') {
  const x = c.getContext('2d'), W = c.width, H = c.height, d = x.getImageData(0, 0, W, H), p = d.data, add = [];
  const on = (i, j) => i >= 0 && j >= 0 && i < W && j < H && p[(j * W + i) * 4 + 3] > 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) add.push(j * W + i);
  const r = parseInt(col.slice(1, 3), 16), g = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
  for (const k of add) { p[k * 4] = r; p[k * 4 + 1] = g; p[k * 4 + 2] = b; p[k * 4 + 3] = 255; }
  x.putImageData(d, 0, 0);
  return c;
}

export function avatar(look = {}) {
  const st = HAIR_STYLES.includes(look.style) ? look.style : ({ twin: 'long', bob: 'short', wild: 'spiky' })[look.style] || 'spiky';
  const [h1, h2, h3] = HAIR_COLS[look.hair] || HAIR_COLS.silver, [c1, c2, ct] = COAT_COLS[look.coat] || COAT_COLS.night;
  const eye = look.eye || EYE_COLS[0], eyeD = darken(eye, 0.55), [r1, r2] = look.scarf || SCARF_COLS[0];
  const K = { s: '#f6d2b0', S: '#dba985', k: '#141a2a', pants: '#2f3448', pants2: '#1d2131', boot: '#5a3e2c', boot2: '#33241a', belt: '#2a2018',
    gold: '#b9a6ff', inner: '#dfe6f0', mouth: '#c98276', blush: '#f4b0a4', sheath: '#3c271a', grip: '#2a1c12' };
  const out = { scarf: [r1, r2], look: { style: st, hair: look.hair || 'silver', coat: look.coat || 'night', eye, scarf: [r1, r2] } };
  // 3D actors use the palette immediately. Paint only the 2D poses a
  // portrait actually requests, keeping left frames mirrored as before.
  out.flash = {};
  for (const dir of ['down','up','right','left']) {
    let frames, flashes;
    Object.defineProperty(out, dir, { enumerable:true, get(){
      return frames ??= dir==='left' ? out.right.map(flip) : [0,1,2,3].map(f=>draw(dir,f));
    }});
    Object.defineProperty(out.flash, dir, { enumerable:true, get(){
      return flashes ??= out[dir].map(c=>silhouette(c));
    }});
  }
  return out;

  function draw(dir, f) {
    const c = canvas(24, 31), x = c.getContext('2d');
    x.translate(0, 1);
    const R = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const B = f === 1 || f === 3 ? 1 : 0, hy = 1 + B;
    if (dir === 'down' || dir === 'up') {
      const front = dir === 'down', lL = f === 1 ? 1 : 0, lR = f === 3 ? 1 : 0, sw = f === 1 ? 1 : f === 3 ? -1 : 0;
      // legs and boots
      R(K.pants, 8, 21, 3, 5 - lL); R(K.pants2, 10, 21, 1, 5 - lL); R(K.boot, 7, 26 - lL, 4, 2); R(K.boot2, 7, 28 - lL, 4, 1);
      R(K.pants, 13, 21, 3, 5 - lR); R(K.pants2, 15, 21, 1, 5 - lR); R(K.boot, 13, 26 - lR, 4, 2); R(K.boot2, 13, 28 - lR, 4, 1);
      if (!front) { // the sheathed sword across the back
        x.fillStyle = K.sheath; pline(x, 16, 12 + B, 7, 23 + B, 2); R('#aab4c5', 7, 23 + B, 1, 1);
      }
      // coat: body, flared skirt with an opening in front
      R(c1, 7, 13 + B, 10, 8); R(c2, 15, 13 + B, 2, 8);
      R(c1, 6, 20 + B, 12, 1);
      if (front) { R(c1, 6, 21 + B, 4, 2); R(c1, 14, 21 + B, 4, 2); R(c2, 6, 23 + B, 3, 1); R(c2, 15, 23 + B, 3, 1); R(c2, 16, 21 + B, 2, 2); }
      else { R(c1, 6, 21 + B, 5, 2); R(c1, 13, 21 + B, 5, 2); R(c2, 6, 23 + B, 4, 1); R(c2, 14, 23 + B, 4, 1); R(c2, 11, 15 + B, 1, 5); }
      if (front) { R(K.inner, 11, 14 + B, 2, 6); R(ct, 10, 14 + B, 1, 6); R(ct, 13, 14 + B, 1, 6); }
      R(K.belt, 7, 20 + B, 10, 1); if (front) R(K.gold, 11, 20 + B, 2, 1);
      // arms swing opposite to the legs
      R(c1, 5, 14 + B, 2, 6 + sw); R(c2, 5, 14 + B, 1, 6 + sw); R(ct, 5, 19 + B + sw, 2, 1); R(K.s, 5, 20 + B + sw, 2, 2);
      R(c1, 17, 14 + B, 2, 6 - sw); R(c2, 18, 14 + B, 1, 6 - sw); R(ct, 17, 19 + B - sw, 2, 1); R(K.s, 17, 20 + B - sw, 2, 2);
      R(c1, 6, 13 + B, 1, 1); R(c1, 17, 13 + B, 1, 1);
      if (front) { R(K.grip, 6, 9 + B, 1, 3); R(K.gold, 5, 12 + B, 3, 1); } else { R(K.grip, 16, 9 + B, 2, 3); R(K.gold, 15, 12 + B, 4, 1); }
      // scarf
      R(r1, 7, 12 + B, 10, 2); R(r2, 7, 13 + B, 10, 1); if (front) { R(r2, 14, 14 + B, 2, 2); R(r1, 14, 14 + B, 1, 1); }
      // head
      if (front) {
        R(K.s, 7, hy + 5, 10, 5); R(K.s, 8, hy + 10, 8, 1); R(K.s, 9, hy + 11, 6, 1); R(K.S, 7, hy + 6, 10, 1);
        R(K.s, 6, hy + 7, 1, 2); R(K.s, 17, hy + 7, 1, 2);
        R(K.k, 8, hy + 7, 3, 1); R(K.k, 13, hy + 7, 3, 1);
        R(eye, 9, hy + 8, 2, 2); R(eye, 13, hy + 8, 2, 2); R('#ffffff', 9, hy + 8); R('#ffffff', 13, hy + 8); R(eyeD, 10, hy + 9); R(eyeD, 14, hy + 9);
        R(K.blush, 8, hy + 10); R(K.blush, 15, hy + 10); R(K.mouth, 11, hy + 10, 2, 1);
      } else { R(K.s, 6, hy + 7, 1, 2); R(K.s, 17, hy + 7, 1, 2); }
      R(h1, 8, hy, 8, 1); R(h1, 7, hy + 1, 10, 1); R(h1, 6, hy + 2, 12, 4);
      R(h1, 6, hy + 6, 1, 4); R(h1, 17, hy + 6, 1, 4);
      if (front) {
        R(h2, 6, hy + 5, 12, 1);
        const bangs = { spiky: [7, 8, 10, 11, 13, 15, 16], long: [7, 8, 9, 11, 12, 14, 15, 16], pony: [7, 8, 9, 12, 13, 15, 16], short: [7, 8, 11, 12, 15, 16] }[st];
        for (const i of bangs) R(h1, i, hy + 6);
        for (const i of { spiky: [8, 11, 15], long: [8, 15], pony: [8, 16], short: [] }[st]) R(h2, i, hy + 7);
      } else { R(h1, 6, hy + 6, 12, 4); R(h1, 7, hy + 10, 10, 1); R(h2, 7, hy + 9, 10, 2); }
      R(h3, 9, hy + 2, 3, 1); R(h3, 12, hy + 1, 2, 1); R(h3, 8, hy + 3, 1, 1);
      if (st === 'spiky') { R(h1, 9, hy - 1); R(h1, 13, hy - 1); R(h1, 5, hy + 4); R(h1, 18, hy + 4); if (!front) { R(h2, 8, hy + 11); R(h2, 11, hy + 11); R(h2, 14, hy + 11); } }
      if (st === 'long') { R(h1, 5, hy + 4, 2, 13); R(h1, 17, hy + 4, 2, 13); R(h2, 5, hy + 13, 1, 4); R(h2, 18, hy + 13, 1, 4); if (!front) { R(h1, 6, hy + 10, 12, 7); R(h2, 6, hy + 15, 12, 2); R(h3, 9, hy + 11, 1, 3); } }
      if (st === 'pony') { if (front) { R(h1, 18, hy + 2, 2, 7); R(h2, 19, hy + 6, 1, 4); R(ct, 18, hy + 2, 1, 1); } else { R(h1, 10, hy + 10, 4, 6); R(h2, 11, hy + 14, 3, 3); R(ct, 10, hy + 10, 4, 1); } }
      if (st === 'short' && !front) R(K.S, 10, hy + 11, 4, 1);
    } else { // facing right
      const s = f === 1 ? 1 : f === 3 ? -1 : 0, xb = 11 - 2 * s, xf = 11 + 2 * s;
      R(K.pants2, xb, 21, 3, 5); R(K.boot2, xb, 26, 4, 3);
      R(K.pants, xf, 21, 3, 5); R(K.boot, xf, 26, 4, 2); R(K.boot2, xf, 28, 4, 1);
      x.fillStyle = K.sheath; pline(x, 9, 12 + B, 6, 23 + B, 2); R(K.grip, 9, 8 + B, 1, 3); R(K.gold, 8, 11 + B, 3, 1);
      R(c1, 8, 13 + B, 8, 8); R(c2, 8, 13 + B, 2, 8); R(ct, 15, 14 + B, 1, 6);
      R(c1, 8, 20 + B, 8, 3); R(c2, 8, 22 + B, 8, 1);
      R(c1, 6, 19 + B, 2, 4); R(c2, 5 - Math.abs(s), 21 + B, 2 + Math.abs(s), 2);
      R(K.belt, 8, 20 + B, 8, 1); R(K.gold, 14, 20 + B, 1, 1);
      const hx = s > 0 ? 14 : s < 0 ? 8 : 11, hh = s ? 19 : 20;
      x.fillStyle = c1; pline(x, 11, 14 + B, hx, hh - 1 + B, 2); R(ct, hx, hh - 1 + B, 2, 1); R(K.s, hx, hh + B, 2, 2);
      R(r1, 8, 12 + B, 8, 2); R(r2, 8, 13 + B, 8, 1);
      R(K.s, 11, hy + 5, 6, 5); R(K.s, 12, hy + 10, 4, 1); R(K.s, 12, hy + 11, 3, 1); R(K.s, 17, hy + 8); R(K.S, 11, hy + 6, 6, 1);
      R(K.k, 13, hy + 7, 3, 1); R(eye, 14, hy + 8, 2, 2); R('#ffffff', 14, hy + 8); R(eyeD, 15, hy + 9); R(K.blush, 15, hy + 10, 1, 1); R(K.mouth, 16, hy + 10);
      R(h1, 8, hy, 8, 1); R(h1, 7, hy + 1, 10, 1); R(h1, 6, hy + 2, 12, 4); R(h1, 6, hy + 6, 5, 4); R(h1, 7, hy + 10, 3, 1);
      R(K.S, 10, hy + 7, 1, 2); R(h2, 6, hy + 8, 4, 2); R(h2, 11, hy + 5, 6, 1);
      R(h1, 16, hy + 4, 2, 2); R(h1, 13, hy + 6); R(h1, 15, hy + 6); R(h2, 16, hy + 6);
      R(h3, 10, hy + 2, 4, 1); R(h3, 14, hy + 3, 1, 1);
      if (st === 'spiky') { R(h1, 5, hy + 3); R(h1, 5, hy + 6); R(h1, 4, hy + 4); R(h1, 10, hy - 1); R(h1, 14, hy - 1); }
      if (st === 'long') { R(h1, 6, hy + 10, 4, 7); R(h2, 6, hy + 14, 3, 3); }
      if (st === 'pony') { const w = s ? 1 : 0; R(h1, 3 - w, hy + 3, 3, 2); R(h1, 2 - w, hy + 5, 3, 5); R(h2, 2 - w, hy + 8, 2, 2); R(ct, 6, hy + 3, 1, 2); }
    }
    return outline(c);
  }
}

/* ---------- Creatures ---------- */

export const SLIME = [
  '....kkkkkk....', '..kkaaaacckk..', '.kaaeeaccccck.', '.kaeeacccccck.', 'kaaaccccccccCk', 'kacckkcccckkCk',
  'kccckecccckeCk', 'kcccccckkcccCk', 'kCccccccccccCk', '.kDCCCCCCCCDk.', '..kkkkkkkkkk..',
];
export const SLIME_PAL = { a: '#9af0e0', D: '#1f6f6a' };
export const SHADE = [
  '......kkkk......', '....kkhhhhkk....', '...khhjjhhhhk...', '..khhjhhhhhhhk..', '..khhHHHHHHhhk..', '.khhHHHHHHHHhhk.',
  '.khHHggHHggHHhk.', '.khHHgeHHgeHHhk.', '.khHHHHHHHHHHhk.', '.khhHHHHHHHHhhk.', '.kjhhhHHHHhhhhk.', 'kjhhhhhyyhhhhhhk',
  'kjhhhhhhhhhhhHhk', 'kjhhHhhhhhhhhHhk', 'khhhHhhhjhhhHhhk', 'khhhHhhhjhhhHhhk', 'khhHhhhhjhhhHhhk', '.khHhhkhhhkhHhk.',
  '.khhkk.khk.khhk.', '..kk....k...kk..',
];

export const HARE = [
  '.......kk.kk..', '......kwkkwk..', '......kwpkwpk.', '......kwpkwpk.', '..kkkkkwwwwwk.', '.kwwwwwwwwkwwk', 'kwwwwwwwwwwwpk',
  'kwwWwwwwwwwwk.', '.kWWWwwwWWwk..', '..kWWkkkkWWk..', '..kkkk..kkkk..',
];
export const HARE_PAL = { p: '#f29bb0' };
const WOLF_TOP = [
  '..............kk..kk..', '.............kdlkkdlk.', 'kk...........kdddddddk', 'kdk.........kdddddedlk', 'kdlk......kkdddddddllk',
  '.kdlkkkkkklllddddddlkk', '..kdllllllllddddDlwwk.', '..kddddddddddddDDkkk..', '..kdddddddddddddlk....', '..kDdddDddddddddlk....',
  '..kDDDDDDDDDDDDDk.....',
];
export const WOLF = [[...WOLF_TOP, '..kDk.kdk...kdk.kdk...', '..kDk.kdk...kdk.kdk...', '..kDk.kDk...kDk.kDk...', '..kkk.kkk...kkk.kkk...'],
  [...WOLF_TOP, '.kDk...kdk.kdk...kdk..', '.kDk...kdk.kdk...kdk..', 'kDk....kDk.kDk....kDk.', 'kkk....kkk.kkk....kkk.']];
export const WOLF_PAL = { d: '#6f7b92', D: '#3b4456', l: '#a9b4c8', e: '#ff5a6b', w: '#f4f7fb' };

// Ashgrove: a living spark with two coal eyes, and a soot-black boar with an ember ridge
export const EMBER = [
  '......k......', '.....kok.....', '.....kook....', '....koyok.k..', '...kooyook...', '..kOoyyyook..', '.kOoyyWyyook.', '.kOoyWWWyyok.',
  'kOoyykWWkyyok', 'kOoyykWWkyyok', 'kOoyyWWWWyyok', 'kOooyyWWyyook', '.kOooyyyyook.', '..kOOooooOk..', '...kkkkkkk...',
];
export const EMBER_PAL = { o: '#ff6a2b', O: '#b8321c', y: '#ffb347', W: '#fff1b8' };
const BOAR_TOP = [
  '......kk.kk.kk.kk.....', '.....kRrkRrkRrkRrk....', '...kkrrRrrRrrRrrRkk...', '..kddddddddddddddddkk.', '.kdddddrdddddddddddddk',
  'kkdddddrrdddddddddeddk', 'kddddddddddrdddddddppk', 'kDdddddddddrrddddWdppk', 'kDddddddddddddddWWkkk.', '.kDDddddddddddddkk....',
  '.kDDDDDDDDDDDDDDk.....',
];
export const BOAR = [[...BOAR_TOP, '..kDk.kdk...kdk.kdk...', '..kDk.kdk...kdk.kdk...', '..kkk.kkk...kkk.kkk...'],
  [...BOAR_TOP, '.kDk...kdk.kdk...kdk..', '.kDk...kdk.kdk...kdk..', '.kkk...kkk.kkk...kkk..']];
export const BOAR_PAL = { d: '#4a3c3c', D: '#2a2024', r: '#ff6a2b', R: '#ffd23a', e: '#ffd23a', p: '#7a5450', W: '#f2ecdc' };

/* The Cinder Stag: Floor 2's boss. A charcoal stag with glowing cracks, an ember mane and antlers that burn at the tips.
   Drawn facing right with shapes at any size, then pixelized by the caller. bx, by is where its hooves meet the ground;
   s is its body length. o.pose: 'stand' | 'lower' (charging) | 'rear' (before a flare or a stomp). */
export function drawStag(x, bx, by, s, t, o = {}) {
  const pose = o.pose || 'stand', run = o.run || 0, heat = o.heat ?? 0.6, P = (u, v) => [bx + u * s, by + v * s];
  x.save();
  if (pose === 'rear') { x.translate(...P(-0.38, 0)); x.rotate(-0.32); x.translate(-(bx - 0.38 * s), -by); }
  const leg = (u, ph) => { // thin legs with a hock, swinging when it runs
    const sw = Math.sin(t * 14 + ph) * run * 0.09, [hx, hy] = P(u, -0.52), [kx, ky] = P(u + sw - 0.03, -0.27), [fx, fy] = P(u + sw * 1.6, 0);
    x.strokeStyle = '#120c0e'; x.lineWidth = Math.max(2, s * 0.07); x.beginPath(); x.moveTo(hx, hy); x.lineTo(kx, ky); x.lineTo(fx, fy); x.stroke();
    x.strokeStyle = '#2e2428'; x.lineWidth = Math.max(1, s * 0.035); x.beginPath(); x.moveTo(hx, hy); x.lineTo(kx, ky); x.lineTo(fx, fy); x.stroke();
    x.fillStyle = '#ff6a2b'; x.fillRect(fx - 1, fy - 2, 3, 2);
  };
  leg(-0.32, 0); leg(0.28, 2.2); // far legs
  // body
  let g = x.createLinearGradient(0, by - 0.8 * s, 0, by - 0.35 * s); g.addColorStop(0, '#3a2e32'); g.addColorStop(1, '#16101a');
  x.fillStyle = g; x.beginPath(); x.ellipse(...P(0, -0.62), 0.5 * s, 0.22 * s, 0, 0, 7); x.fill();
  // neck and head
  const hd = pose === 'lower' ? [0.62, -0.42] : [0.52, -1.02], nk = pose === 'lower' ? [0.46, -0.6] : [0.42, -0.86];
  x.fillStyle = '#241a20'; x.beginPath(); x.moveTo(...P(0.22, -0.78)); x.quadraticCurveTo(...P(nk[0], nk[1] - 0.08), ...P(hd[0] - 0.06, hd[1] - 0.06));
  x.lineTo(...P(hd[0] + 0.04, hd[1] + 0.08)); x.quadraticCurveTo(...P(nk[0] + 0.06, nk[1] + 0.12), ...P(0.36, -0.48)); x.closePath(); x.fill();
  x.fillStyle = '#2e2228'; x.beginPath(); x.ellipse(...P(hd[0], hd[1]), 0.12 * s, 0.085 * s, pose === 'lower' ? 0.6 : 0.25, 0, 7); x.fill();
  x.fillStyle = '#1a1216'; x.beginPath(); x.ellipse(...P(hd[0] + 0.12, hd[1] + 0.05), 0.06 * s, 0.045 * s, 0.3, 0, 7); x.fill();
  // ember mane down the neck and the cracks on the body, pulsing with heat
  const glow = 0.55 + heat * 0.45 + Math.sin(t * 6) * 0.1;
  x.strokeStyle = `rgba(255,106,43,${glow})`; x.lineWidth = Math.max(1, s * 0.03);
  for (const [a, b, c2, d2] of [[-0.3, -0.7, -0.12, -0.6], [-0.12, -0.6, -0.02, -0.66], [0.06, -0.72, 0.2, -0.62], [-0.38, -0.56, -0.26, -0.5], [0.1, -0.5, 0.24, -0.56]]) { x.beginPath(); x.moveTo(...P(a, b)); x.lineTo(...P(c2, d2)); x.stroke(); }
  x.fillStyle = `rgba(255,179,71,${glow})`;
  for (let i = 0; i < 6; i++) { const u = i / 5, [mx, my] = P(0.24 + (hd[0] - 0.3) * u, -0.84 + (hd[1] + 0.84) * u); x.beginPath(); x.ellipse(mx - 0.03 * s, my - 0.02 * s + Math.sin(t * 9 + i) * 0.015 * s, 0.035 * s, 0.05 * s, 0, 0, 7); x.fill(); }
  // eye
  x.fillStyle = o.eye || '#fff1b8'; const [ex, ey] = P(hd[0] + 0.03, hd[1] - 0.025); x.fillRect(ex - 1, ey - 1, 3, 2);
  // antlers: two branching beams; flames at every tip
  const tips = [];
  const beam = (side) => {
    const base = P(hd[0] - 0.05 + side * 0.06, hd[1] - 0.06), dir = pose === 'lower' ? 0.9 : 0, k = side ? 1 : 0.85;
    let [cx, cy] = base, a = -Math.PI / 2 + (side ? 0.2 : -0.62) - dir * 0.1;
    x.strokeStyle = side ? '#3a2a24' : '#2a1e1a'; x.lineCap = 'round';
    for (let seg = 0; seg < 4; seg++) {
      const L = s * 0.17 * k, nx = cx + Math.cos(a) * L, ny = cy + Math.sin(a) * L;
      x.lineWidth = Math.max(1, s * (0.05 - seg * 0.009)); x.beginPath(); x.moveTo(cx, cy); x.lineTo(nx, ny); x.stroke();
      const ta = a + (seg % 2 ? 0.9 : -0.9), tl = s * 0.11 * k, tx = nx + Math.cos(ta) * tl, ty = ny + Math.sin(ta) * tl;
      x.lineWidth = Math.max(1, s * 0.025); x.beginPath(); x.moveTo(nx, ny); x.lineTo(tx, ty); x.stroke(); tips.push([tx, ty]);
      cx = nx; cy = ny; a += seg % 2 ? -0.32 : 0.22;
    }
    tips.push([cx, cy]);
  };
  beam(0); beam(1);
  for (const [i, [tx, ty]] of tips.entries()) {
    const f = 0.7 + Math.sin(t * 13 + i * 1.7) * 0.3, r = s * 0.05 * f * (0.8 + heat * 0.6);
    x.fillStyle = '#ff6a2b'; x.beginPath(); x.ellipse(tx, ty - r * 0.6, r, r * 1.6, 0, 0, 7); x.fill();
    x.fillStyle = '#ffd23a'; x.beginPath(); x.ellipse(tx, ty - r * 0.3, r * 0.55, r * 0.9, 0, 0, 7); x.fill();
  }
  leg(-0.38, 1.1); leg(0.34, 3.3); // near legs
  // tail
  x.fillStyle = '#ff8a3a'; x.beginPath(); x.ellipse(...P(-0.5, -0.7), 0.04 * s, 0.06 * s, -0.5, 0, 7); x.fill();
  x.restore();
  return tips;
}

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
  const W = 29, H = 46, c = canvas(W, H), x = c.getContext('2d');
  const out = '#163838', lit = snowy ? '#5fa88d' : '#4f9e7f', mid = snowy ? '#3f8770' : '#3a7f68', dark = '#2a6355';
  x.fillStyle = '#2a1c12'; x.fillRect(12, 36, 5, 10); x.fillStyle = '#5e3e28'; x.fillRect(13, 36, 3, 9); x.fillStyle = '#7a5236'; x.fillRect(13, 37, 1, 8);
  const tiers = [[1, 13, 6], [8, 22, 9], [15, 30, 12], [23, 39, 14]];
  tiers.forEach(([top, bot, half], ti) => {
    for (let y = top; y <= bot; y++) {
      const hw = Math.max(1, Math.round((y - top + 1) / (bot - top + 1) * half));
      const cx = 14 + (ti === 0 ? sway : ti === 1 && y < top + 6 ? sway : 0);
      for (let i = -hw; i <= hw; i++) {
        let col = i < -hw / 3 ? lit : i < hw / 3 ? mid : dark;
        if (Math.abs(i) === hw || y === bot) col = out;
        if (snowy && y - top < 2 + (Math.abs(i) < 3 ? 1 : 0) && Math.abs(i) < hw) col = i < 1 ? '#eef5fc' : '#bccfe5';
        else if (y >= bot - 1 && y < bot && Math.abs(i) < hw && (i + seed) % 3 === 0) col = dark;
        else if (!snowy && col === mid && ((i * 3 + y * 5 + seed) % 11 === 0)) col = lit;
        else if (col === lit && ((i * 7 + y * 3 + seed) % 13 === 0)) col = '#76c49a';
        x.fillStyle = col; x.fillRect(cx + i, y, 1, 1);
      }
    }
  });
  if (snowy) { x.fillStyle = '#eef5fc'; x.fillRect(8, 21, 3, 1); x.fillRect(19, 17, 3, 1); x.fillRect(5, 29, 4, 1); x.fillRect(20, 36, 4, 1); }
  return c;
}

/* A round meadow tree: overlapping leaf clumps lit from the top left, with a dark outline. */
export function makeOak(seed = 0, sway = 0, cols = ['#163838', '#2c6b4a', '#3d8a5c', '#55a86e', '#7cc68a']) {
  const W = 32, H = 38, c = canvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#2a1c12'; x.fillRect(13, 20, 6, 17); x.fillRect(11, 35, 10, 2); x.fillStyle = '#5e3e28'; x.fillRect(14, 20, 4, 16); x.fillRect(12, 35, 8, 1);
  x.fillStyle = '#7a5236'; x.fillRect(14, 22, 1, 13); x.fillStyle = '#3c271a'; x.fillRect(17, 24, 1, 4); x.fillRect(15, 30, 1, 3);
  x.fillStyle = '#5e3e28'; x.fillRect(18, 23, 4, 1); x.fillRect(21, 22, 1, 1); x.fillRect(10, 25, 4, 1);
  const k = seed % 2;
  const clumps = [[16, 12, 10.5], [8.5 + k, 17, 7], [23.5 - k, 17, 7], [16, 6, 7.2], [10, 9.5, 5.8], [22, 9.5, 5.8]];
  for (let j = 0; j < 27; j++) for (let i = 0; i < W; i++) {
    const sx = j < 11 ? i - sway : i; let best = -1, inside = false, edge = true;
    for (const [cx, cy, r] of clumps) {
      const d = Math.hypot(sx - cx, j - cy) / r;
      if (d < 1) { inside = true; if (d < 0.86) edge = false; const l = 1 - d - ((sx - cx) + (j - cy)) / r * 0.45; if (l > best) best = l; }
    }
    if (!inside) continue;
    let col = edge ? cols[0] : best > 0.95 ? cols[4] : best > 0.55 ? cols[3] : best > 0.2 ? cols[2] : cols[1];
    if (!edge && col === cols[3] && ((i * 7 + j * 3 + seed) % 13 === 0)) col = cols[4];
    if (!edge && col === cols[2] && ((i * 5 + j * 11 + seed) % 9 === 0)) col = cols[1];
    x.fillStyle = col; x.fillRect(i, j, 1, 1);
  }
  return c;
}

export const EMBER_LEAVES = ['#2a0e0c', '#7a2418', '#b8421e', '#e8702a', '#ffb04a'];
/* Ashgrove's dead trees: a charred trunk with forked branches and ember cracks that glow. */
export function makeCharred(seed = 0, sway = 0) {
  const W = 26, H = 44, c = canvas(W, H), x = c.getContext('2d'), k = seed % 2;
  const limb = (x0, y0, x1, y1, w, top) => { const sw = top ? sway : 0; x.fillStyle = '#120c0e'; pline(x, x0, y0, x1 + sw, y1, w + 1); x.fillStyle = '#2a2024'; pline(x, x0, y0, x1 + sw, y1, w); };
  x.fillStyle = '#120c0e'; x.fillRect(10, 14, 7, 30); x.fillStyle = '#2a2024'; x.fillRect(11, 14, 5, 29); x.fillStyle = '#3e3236'; x.fillRect(11, 16, 1, 26);
  x.fillStyle = '#120c0e'; x.fillRect(8, 41, 11, 3); x.fillStyle = '#2a2024'; x.fillRect(9, 41, 9, 2);
  limb(13, 16, 13, 2, 3, 1); limb(12, 22, 4 + k, 10, 2, 1); limb(15, 19, 23 - k, 8, 2, 1); limb(8, 15, 2, 12, 1, 1); limb(21, 12, 24, 5, 1, 1);
  limb(13, 8, 9, 1, 1, 1); limb(14, 6, 18, 0, 1, 1); limb(11, 30, 5, 26, 1, 0);
  for (const [a, b, col] of [[12, 24, '#ff6a2b'], [13, 25, '#ffb347'], [13, 26, '#ff6a2b'], [14, 33, '#b8321c'], [12, 35, '#ff6a2b'], [15, 18, '#b8321c'], [11, 39, '#ff6a2b']]) { x.fillStyle = col; x.fillRect(a, b, 1, 1); }
  for (const [a, b] of [[13 + sway, 1], [4 + k + sway, 9], [23 - k + sway, 7]]) { x.fillStyle = '#ff8a3a'; x.fillRect(a, b, 1, 1); }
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
export const makeRock = (snowy, ore, basalt) => {
  const r = basalt ? blob(15, 11, 7.4, 5.4, ['#141016', '#2a2530', '#3e3846', '#5a5266'])
    : ore ? blob(15, 11, 7.4, 5.4, ['#3a2f2c', '#5c4a42', '#7a6458', '#9a8272'])
    : blob(15, 11, 7.4, 5.4, ['#3b4456', '#626d82', '#848fa3', '#aab4c5']);
  const x = r.getContext('2d');
  if (basalt) { // cinderite veins glow red-gold; plain basalt only has a hairline crack
    const v = ore ? [[3, 5, '#ff3a2a'], [4, 4, '#ff8a3a'], [5, 4, '#ffd23a'], [6, 5, '#ff8a3a'], [9, 3, '#ff3a2a'], [10, 4, '#ffd23a'], [10, 6, '#ff8a3a'], [7, 7, '#ff3a2a'], [8, 6, '#ffd23a']] : [[5, 5, '#1a161e'], [6, 6, '#1a161e'], [7, 6, '#1a161e']];
    for (const [i, j, c] of v) { x.fillStyle = c; x.fillRect(i, j, 1, 1); }
    return r;
  }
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
export const makeBush = (berries, ember) => ember
  ? blob(13, 11, 6.4, 5.2, ['#2a0e0c', '#5a1e16', '#8a3220', '#b8501e'], berries ? [[3, 4, '#ffd23a'], [4, 4, '#fff1b8'], [8, 3, '#ffd23a'], [9, 6, '#ffb347'], [6, 7, '#ffd23a'], [8, 2, '#fff1b8']] : null)
  : blob(13, 11, 6.4, 5.2, ['#1d4a3c', '#2f6b52', '#3f8a66', '#5aa97c'],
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
  ember: ['....k....', '...kok...', '..koyok..', '.koyWyok.', '.koyyyok.', '..kooook.', '...kkkk..', '.........', '.........'],
  cinder: ['.........', '...kkk...', '..kMrMk..', '.kMMMyMk.', '.kMrMMMk.', 'kMMMMrMMk', 'kMMMMMMMk', '.kkkkkkk.', '.........'],
  pepper: ['....kk...', '...kgk...', '..kkkkk..', '.kyokyok.', '.kookook.', '..kkyok..', '...kook..', '....kk...', '.........'],
  antler: ['k.....k..', 'kk...kk..', '.kk.kk.k.', '..kkk.kk.', '..kWk.k..', '...kWkk..', '...kWWk..', '....kok..', '.....k...'],
  coin: ['.........', '..kkkkk..', '.kyyyyyk.', 'kyWyyyyok', 'kyWyooyok', 'kyyyooyok', '.kyyyyok.', '..kkkkk..', '.........'],
  tonic: ['...kkk...', '...ktk...', '..kkkkk..', '..kzzzk..', '.kzWzzzk.', '.kzWzzzk.', '.kzzzzzk.', '..kkkkk..', '.........'],
  fish: ['.........', '.........', 'k..kkkk..', 'kkkmmmmk.', 'kmmmWmkmk', 'kkkMMMMk.', 'k..kkkk..', '.........', '.........'],
  cfish: ['.........', '.........', 'k..kkkk..', 'kkkmmmmk.', 'kmmmWmkmk', 'kkkMMMMk.', 'k..kkkk..', '.........', '.........'],
  rod: ['.......kk', '......khk', '.....khkW', '....khk.W', '...khk..W', '..khk...W', '.khk....o', 'khk......', 'kk.......'],
  // gear and recipe icons for the menus
  fire: ['....k....', '...kok...', '..koyok..', '.koyWyok.', '.koyWyok.', '..koook..', '.kttkttk.', 'kttkkkttk', '.kk...kk.'],
  pick: ['.kkkkkkk.', 'kWmmmmmMk', 'kMkkhkkMk', 'kk.khk.kk', '...khk...', '...khk...', '...khk...', '...khk...', '....k....'],
  bandage: ['.........', '.kkkkkkk.', 'kWWWWWWWk', 'kWWWzWWWk', 'kWWzzzWWk', 'kWWWzWWWk', 'kWWWWWWWk', '.kkkkkkk.', '.........'],
  wall: ['.k..k..k.', 'khkkhkkhk', 'khtkhtkhk', 'kkkkkkkkk', 'khtkhtkhk', 'khtkhtkhk', 'kkkkkkkkk', 'khtkhtkhk', 'kkkkkkkkk'],
  bed: ['.........', '.........', 'kkkkkkkkk', 'kWWkzzzzk', 'kWWkzZzZk', 'kkkkkkkkk', 'kt.....tk', '.........', '.........'],
  blade: ['.......kk', '......kWk', '.....kWxk', '....kWxk.', '.k.kWxk..', '.kykxxk..', '..kyk....', '.khkyk...', 'kkk..kk..'],
  cloak: ['...kkk...', '..kcCck..', '.kccCcck.', '.kcckcck.', 'kcccCcCck', 'kcCccccCk', 'kccCcccck', 'kcckkkcck', 'kk.....kk'],
  plate: ['.kk...kk.', 'kMMkkkMMk', 'kMMMzMMMk', '.kMMzMMk.', '.kMzzzMk.', '.kMMzMMk.', '.kMMMMMk.', '..kkkkk..', '.........'],
  lantern: ['...kkk...', '..k...k..', '.kkkkkkk.', '.kyeeeyk.', '.kyegeyk.', '.kyeeeyk.', '.kkkkkkk.', '..kyyyk..', '.........'],
};
const ICON_PAL = { m: '#8e9ab0', M: '#5e6a80', W: '#c8d2e2', p: '#5b6ee1', q: '#a9b6ff', g: '#7be08f', e: '#e9fff0', o: '#e07a3a', h: '#c9a27a', t: '#8a6440' };
const ICON_OVR = { coin: { W: '#fff1b8', o: '#c4902a' }, tonic: { z: '#d8403a', W: '#ffb3b3' }, fish: { m: '#6aa8f2', M: '#3f6fb8', W: '#b8dbff' }, cfish: { m: '#c4733f', M: '#8a4a2a', W: '#e0a070' }, rod: { o: '#d8403a' }, fire: { o: '#ff6a2b', y: '#ffd23a', W: '#fff1b8' }, bandage: { W: '#f2ecdc', z: '#d8403a' }, bed: { W: '#f2ecdc', z: '#d8403a', Z: '#8f2430' },
  blade: { W: '#f0f4fa', x: '#9aa6bb', y: '#e0b23a', h: '#6b4630' }, blade2: { W: '#e6f6ff', x: '#8fd3ff', y: '#e0b23a', h: '#6b4630' }, blade3: { W: '#ffffff', x: '#aab4c5', y: '#c9893f', h: '#46301f' },
  blade4: { W: '#e6f6ff', x: '#47b8ff', y: '#8fd3ff', h: '#33456b' }, blade5: { W: '#fff1b8', x: '#ff6a2b', y: '#ffd23a', h: '#2a2024' },
  cloak: { c: '#3f74a8', C: '#8fd3ff' }, plate: { M: '#3a3440', z: '#ff6a2b' }, ember: { o: '#ff6a2b', y: '#ffb347', W: '#fff1b8' }, cinder: { M: '#2e2a33', r: '#ff3a2a', y: '#ffd23a' }, pepper: { y: '#ffd23a', o: '#e8702a', g: '#8a3220' }, antler: { W: '#4a3a34', o: '#ff6a2b' }, meat: { p: '#e8738a', q: '#ffb3c1', W: '#f2ecdc' }, cooked: { b: '#8a4a2a', y: '#c4733f', W: '#f2ecdc' } };
export const icon = name => icon2(name) || sprite(ICONS[name] || ICONS[name.replace(/\d+$/, '')], { ...ICON_PAL, ...(ICON_OVR[name.replace(/^blade1$/, 'blade')] || ICON_OVR[name] || {}) });
export const ITEM_NAMES = { wood: 'Wood', stone: 'Stone', iron: 'Iron ore', berry: 'Frostberries', meat: 'Raw meat', cooked: 'Cooked meat', hide: 'Hide', gel: 'Slime gel', essence: 'Shade essence', lantern: 'Hollow charm', ember: 'Ember mote', cinder: 'Cinderite', pepper: 'Emberberries', antler: 'Cinder antler', coin: 'Coins', tonic: 'Red tonic', fish: 'Raw fish', cfish: 'Grilled fish', rod: 'Fishing rod' };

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
