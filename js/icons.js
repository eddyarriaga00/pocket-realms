// Painted item icons, drawn in code: soft gradients, a tinted outline, a highlight on the upper left.
// Each icon is drawn on a 96x96 canvas; icon2(name) returns a cached canvas, or null if there is no painting for it.
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const lite = (c, k = 0.35) => mix(c, '#ffffff', k), dark = (c, k = 0.35) => mix(c, '#241a3a', k);

// one painted shape: path(x) lays the outline; it gets a dark rim, a top-left to bottom-right gradient, a gloss and a floor shade
function shape(x, path, col, o = {}) {
  const ol = o.ol === undefined ? 5 : o.ol;
  x.save(); x.lineJoin = x.lineCap = 'round';
  if (ol) { x.beginPath(); path(x); x.strokeStyle = o.rim || dark(col, 0.62); x.lineWidth = ol * 2; x.stroke(); }
  x.beginPath(); path(x); const g = x.createLinearGradient(o.gx0 ?? 22, o.gy0 ?? 14, o.gx1 ?? 70, o.gy1 ?? 84); g.addColorStop(0, lite(col, o.hi ?? 0.3)); g.addColorStop(0.5, col); g.addColorStop(1, dark(col, o.lo ?? 0.3)); x.fillStyle = g; x.fill();
  if (o.gloss !== 0) { x.clip(); x.globalAlpha = o.gloss ?? 0.32; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(o.glx ?? 34, o.gly ?? 26, o.glr ?? 20, (o.glr ?? 20) * 0.55, -0.6, 0, 7); x.fill(); }
  x.restore();
}
const poly = pts => x => { x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath(); };
const circ = (cx, cy, r, ry = r, rot = 0) => x => { x.moveTo(cx + r, cy); x.ellipse(cx, cy, r, ry, rot, 0, Math.PI * 2); };
const rrect = (a, b, w, h, r) => x => { x.roundRect(a, b, w, h, r); };
const curve = (pts, closed = true) => x => { // a smooth blob through the points
  const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(0); x.moveTo(s[0], s[1]); for (let i = 1; i <= n; i++) { const p = pts[i % n], q = m(i); x.quadraticCurveTo(p[0], p[1], q[0], q[1]); } if (closed) x.closePath(); };
const line = (x, pts, col, w, rim = dark(col, 0.62), rw = 4) => { x.save(); x.lineCap = x.lineJoin = 'round'; for (const [c, lw] of [[rim, w + rw * 2], [col, w]]) { if (!lw || (c === rim && !rw)) continue; x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); } x.restore(); };
const glow = (x, cx, cy, r, col, a = 0.6) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.restore(); };
const spark = (x, cx, cy, r, col = '#fff') => { x.save(); x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); x.restore(); };
const leaf = (x, cx, cy, rot, col = '#6fcf5a', s = 1) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); shape(x, c => { c.moveTo(0, 0); c.quadraticCurveTo(10, -12, 24, -2); c.quadraticCurveTo(10, 8, 0, 0); c.closePath(); }, col, { ol: 3.5, gloss: 0, gx0: 0, gy0: -8, gx1: 22, gy1: 6 }); x.restore(); };

function sword(x, steel, edge, guard, grip) {
  x.save(); x.translate(48, 48); x.rotate(Math.PI / 4);
  shape(x, poly([[-7, 14], [-7, -34], [0, -46], [7, -34], [7, 14]]), steel, { gx0: -8, gy0: -40, gx1: 8, gy1: 10, gloss: 0 });
  x.fillStyle = edge; x.globalAlpha = 0.9; x.beginPath(); x.moveTo(0, -44); x.lineTo(5, -33); x.lineTo(5, 13); x.lineTo(0, 13); x.closePath(); x.fill(); x.globalAlpha = 1;
  x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(-4, -30, 2.4, 38);
  shape(x, rrect(-4.5, 20, 9, 18, 3), grip, { gloss: 0, gx0: -6, gy0: 18, gx1: 6, gy1: 40 });
  shape(x, rrect(-17, 12, 34, 9, 4.5), guard, { gx0: -16, gy0: 10, gx1: 16, gy1: 24, gloss: 0.3, glx: -6, gly: 14, glr: 9 });
  shape(x, circ(0, 41, 5.5), guard, { gloss: 0, ol: 4 });
  x.restore();
}
const BLADES = { blade: ['#dfe6f2', '#aab6cb', '#f0c04a', '#7a5236'], blade1: ['#dfe6f2', '#aab6cb', '#f0c04a', '#7a5236'], blade2: ['#dff3ff', '#7fcaff', '#f0c04a', '#7a5236'], blade3: ['#f4f6fb', '#9aa6bb', '#d99a4a', '#57402c'], blade4: ['#e0f4ff', '#3fb2ff', '#9fdcff', '#3a4f7c'], blade5: ['#fff0b0', '#ff7a2e', '#ffd23a', '#3a2a30'] };

const DRAW = {
  wood(x) {
    x.save(); x.translate(48, 50); x.rotate(-0.42);
    shape(x, rrect(-34, -17, 62, 34, 15), '#a8683a', { gx0: -30, gy0: -18, gx1: 20, gy1: 18, glx: -8, gly: -9, glr: 22, gloss: 0.22 });
    x.strokeStyle = 'rgba(70,36,18,.45)'; x.lineWidth = 2.2; x.lineCap = 'round'; for (const [a, b, c] of [[-22, -6, 14], [-16, 5, 20], [-4, -2, 12]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + c, b); x.stroke(); }
    shape(x, circ(26, 0, 11, 17), '#f0c98a', { gx0: 16, gy0: -16, gx1: 36, gy1: 16, gloss: 0 });
    x.strokeStyle = '#c08a4e'; x.lineWidth = 2.2; x.beginPath(); x.ellipse(26, 0, 6, 10, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(26, 0, 2, 3.5, 0, 0, 7); x.stroke();
    x.restore(); leaf(x, 30, 24, -0.9, '#7ed957', 0.85);
  },
  stone(x) {
    shape(x, poly([[14, 66], [20, 38], [40, 20], [64, 24], [82, 48], [78, 70], [50, 78], [24, 76]]), '#9aa6bd', { glx: 40, gly: 34, glr: 18 });
    x.fillStyle = 'rgba(255,255,255,.34)'; x.beginPath(); poly([[24, 40], [41, 25], [60, 28], [48, 44], [30, 50]])(x); x.fill();
    x.fillStyle = 'rgba(40,40,80,.2)'; x.beginPath(); poly([[48, 44], [60, 28], [78, 49], [75, 68], [52, 74]])(x); x.fill();
  },
  iron(x) {
    shape(x, poly([[14, 64], [22, 36], [42, 20], [66, 26], [82, 50], [76, 72], [48, 78], [24, 76]]), '#6f7890', { glx: 38, gly: 32, glr: 16, gloss: 0.22 });
    for (const [a, b, s] of [[34, 44, 1], [58, 40, 0.8], [52, 62, 1.1], [28, 64, 0.7]]) { shape(x, poly([[a - 8 * s, b + 2 * s], [a - 2 * s, b - 8 * s], [a + 8 * s, b - 3 * s], [a + 5 * s, b + 7 * s], [a - 4 * s, b + 8 * s]]), '#f0894a', { ol: 2.5, gloss: 0, gx0: a - 8, gy0: b - 8, gx1: a + 8, gy1: b + 8, hi: 0.5 }); }
    spark(x, 60, 30, 7);
  },
  berry(x, col = '#6c7cf2', lf = '#6fcf5a') {
    line(x, [[48, 18], [44, 34], [30, 46]], '#5a8a3a', 3, '#2c4a24', 2); line(x, [[44, 34], [62, 44]], '#5a8a3a', 3, '#2c4a24', 2);
    leaf(x, 48, 20, -0.3, lf, 1.1);
    for (const [a, b, r] of [[30, 56, 15], [64, 54, 14], [48, 70, 15]]) { shape(x, circ(a, b, r), col, { gx0: a - r, gy0: b - r, gx1: a + r, gy1: b + r, glx: a - r * 0.35, gly: b - r * 0.4, glr: r * 0.5, gloss: 0.6 }); }
  },
  pepper(x) { DRAW.berry(x, '#ff7a3a', '#c8d94a'); },
  gel(x) {
    shape(x, curve([[48, 12], [66, 40], [76, 62], [62, 82], [34, 82], [20, 62], [30, 40]]), '#4fd6c0', { glx: 38, gly: 46, glr: 12, gloss: 0.7 });
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(58, 66, 4, 0, 7); x.fill();
  },
  essence(x) {
    glow(x, 48, 48, 44, '#8dffb0', 0.55);
    shape(x, poly([[48, 10], [74, 48], [48, 86], [22, 48]]), '#3fd98a', { gloss: 0 });
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); poly([[48, 10], [48, 48], [22, 48]])(x); x.fill();
    x.fillStyle = 'rgba(10,60,60,.28)'; x.beginPath(); poly([[48, 86], [48, 48], [74, 48]])(x); x.fill();
    spark(x, 66, 24, 8); spark(x, 28, 70, 5);
  },
  meat(x) {
    line(x, [[62, 34], [78, 18]], '#f6efe0', 8, '#8a7a6a', 3.5); shape(x, circ(80, 14, 5), '#f6efe0', { ol: 3.5, gloss: 0 }); shape(x, circ(84, 22, 5), '#f6efe0', { ol: 3.5, gloss: 0 });
    shape(x, curve([[20, 46], [38, 26], [62, 30], [72, 52], [60, 76], [34, 80], [16, 66]]), '#ef6f88', { glx: 36, gly: 42, glr: 16 });
    x.strokeStyle = 'rgba(255,225,230,.9)'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(30, 60); x.quadraticCurveTo(44, 50, 58, 60); x.stroke();
  },
  cooked(x) {
    line(x, [[60, 36], [78, 18]], '#f6efe0', 8, '#8a7a6a', 3.5); shape(x, circ(80, 14, 5), '#f6efe0', { ol: 3.5, gloss: 0 }); shape(x, circ(84, 22, 5), '#f6efe0', { ol: 3.5, gloss: 0 });
    shape(x, curve([[18, 52], [34, 30], [58, 30], [70, 50], [60, 76], [34, 82], [16, 70]]), '#c8743a', { glx: 36, gly: 44, glr: 15, gloss: 0.4 });
    x.strokeStyle = 'rgba(90,40,16,.5)'; x.lineWidth = 3.5; x.lineCap = 'round'; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(28 + k * 10, 66 - k * 2); x.lineTo(40 + k * 10, 50 - k * 2); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2.5; for (const a of [34, 50]) { x.beginPath(); x.moveTo(a, 22); x.quadraticCurveTo(a - 5, 15, a, 9); x.stroke(); }
  },
  jerky(x) {
    for (const [dx, c] of [[-14, '#9a4a2e'], [2, '#b4573a'], [18, '#9a4a2e']]) shape(x, curve([[40 + dx, 18], [52 + dx, 30], [46 + dx, 50], [54 + dx, 70], [44 + dx, 82], [34 + dx, 70], [40 + dx, 50], [32 + dx, 30]]), c, { ol: 4, gloss: 0.2, glx: 40 + dx, gly: 30, glr: 8 });
    line(x, [[16, 20], [80, 14]], '#e8d0a0', 3, '#6a5030', 2.5);
  },
  hide(x) {
    shape(x, curve([[48, 14], [62, 22], [80, 16], [74, 38], [82, 62], [66, 62], [58, 82], [48, 72], [38, 82], [30, 62], [14, 62], [22, 38], [16, 16], [34, 22]]), '#d6a672', { glx: 40, gly: 34, glr: 16, gloss: 0.22 });
    x.strokeStyle = 'rgba(110,70,36,.45)'; x.lineWidth = 2.5; x.setLineDash([5, 5]); x.beginPath(); curve([[48, 26], [64, 36], [66, 54], [48, 62], [30, 54], [32, 36]])(x); x.stroke(); x.setLineDash([]);
  },
  ember(x) {
    glow(x, 48, 52, 44, '#ffb347', 0.6);
    shape(x, curve([[48, 8], [60, 34], [76, 48], [70, 74], [48, 86], [26, 74], [20, 50], [34, 40], [36, 22]]), '#ff6a2b', { gloss: 0 });
    shape(x, curve([[48, 36], [60, 54], [58, 72], [48, 80], [38, 72], [36, 56]]), '#ffd23a', { ol: 0, gloss: 0, hi: 0.6 });
    spark(x, 72, 22, 6, '#fff1b8');
  },
  fire(x) {
    line(x, [[18, 78], [70, 66]], '#a8683a', 11, '#4a2a18', 3.5); line(x, [[78, 78], [26, 66]], '#8f5530', 11, '#4a2a18', 3.5);
    glow(x, 48, 44, 40, '#ffb347', 0.5);
    shape(x, curve([[48, 6], [58, 30], [72, 42], [68, 62], [48, 72], [28, 62], [24, 44], [36, 36], [38, 20]]), '#ff6a2b', { gloss: 0 });
    shape(x, curve([[48, 30], [58, 46], [56, 60], [48, 66], [40, 60], [38, 48]]), '#ffd23a', { ol: 0, gloss: 0, hi: 0.6 });
  },
  cinder(x) {
    glow(x, 48, 52, 42, '#ff5a3a', 0.45);
    shape(x, poly([[30, 80], [18, 52], [34, 22], [50, 12], [64, 30], [80, 50], [70, 80]]), '#3a3442', { gloss: 0.18, glx: 38, gly: 34, glr: 14 });
    x.strokeStyle = '#ff5a2a'; x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; x.shadowColor = '#ffb347'; x.shadowBlur = 8; x.beginPath(); x.moveTo(40, 28); x.lineTo(46, 46); x.lineTo(36, 60); x.lineTo(44, 76); x.moveTo(46, 46); x.lineTo(62, 54); x.lineTo(60, 70); x.stroke(); x.shadowBlur = 0;
    x.strokeStyle = '#ffe08a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(40, 28); x.lineTo(46, 46); x.lineTo(36, 60); x.stroke();
  },
  antler(x) {
    const c = '#5a463e';
    line(x, [[40, 84], [44, 56], [36, 34], [40, 14]], c, 9); line(x, [[44, 56], [62, 44], [70, 24]], c, 8); line(x, [[38, 40], [22, 30], [18, 16]], c, 7); line(x, [[60, 46], [78, 48]], c, 6);
    for (const [a, b] of [[40, 14], [70, 24], [18, 16], [78, 48]]) { glow(x, a, b, 12, '#ff8a3a', 0.8); shape(x, circ(a, b, 4), '#ffb347', { ol: 0, gloss: 0 }); }
  },
  coin(x) {
    shape(x, circ(48, 50, 32), '#f2b632', { glx: 38, gly: 36, glr: 16, gloss: 0.5, rim: '#8a5a10' });
    x.strokeStyle = 'rgba(140,84,10,.7)'; x.lineWidth = 3.5; x.beginPath(); x.arc(48, 50, 23, 0, 7); x.stroke();
    x.fillStyle = '#fff3c0'; spark(x, 48, 50, 14, '#fff3c0'); x.strokeStyle = 'rgba(140,84,10,.5)'; x.lineWidth = 1.5;
    spark(x, 74, 22, 8);
  },
  tonic(x) {
    shape(x, rrect(40, 10, 16, 12, 4), '#c89a62', { ol: 4, gloss: 0 });
    shape(x, x2 => { x2.moveTo(41, 22); x2.lineTo(55, 22); x2.lineTo(55, 36); x2.quadraticCurveTo(80, 48, 74, 70); x2.quadraticCurveTo(68, 86, 48, 86); x2.quadraticCurveTo(28, 86, 22, 70); x2.quadraticCurveTo(16, 48, 41, 36); x2.closePath(); }, '#e6f2ff', { gloss: 0, hi: 0.5, lo: 0.12, rim: '#4a567c' });
    x.save(); x.beginPath(); x.moveTo(26, 56); x.quadraticCurveTo(48, 48, 70, 56); x.quadraticCurveTo(76, 70, 68, 78); x.quadraticCurveTo(60, 83, 48, 83); x.quadraticCurveTo(36, 83, 28, 78); x.quadraticCurveTo(20, 70, 26, 56); x.closePath(); const g = x.createLinearGradient(26, 50, 70, 84); g.addColorStop(0, '#ff7a86'); g.addColorStop(1, '#c8283a'); x.fillStyle = g; x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(34, 58, 4, 9, 0.5, 0, 7); x.fill(); x.beginPath(); x.arc(56, 66, 3, 0, 7); x.fill(); x.beginPath(); x.arc(46, 74, 2, 0, 7); x.fill();
  },
  fish(x, col = '#5aa8f2', belly = '#d6ecff') {
    shape(x, poly([[70, 48], [88, 30], [86, 48], [88, 68]]), dark(col, 0.12), { gloss: 0 });
    shape(x, curve([[12, 50], [30, 30], [56, 30], [74, 48], [56, 68], [30, 68]]), col, { glx: 36, gly: 38, glr: 16 });
    x.save(); x.beginPath(); curve([[12, 50], [30, 30], [56, 30], [74, 48], [56, 68], [30, 68]])(x); x.clip(); x.fillStyle = belly; x.globalAlpha = 0.75; x.beginPath(); x.ellipse(40, 68, 30, 12, 0, 0, 7); x.fill(); x.restore();
    shape(x, poly([[40, 30], [52, 16], [58, 32]]), dark(col, 0.12), { ol: 3.5, gloss: 0 });
    x.fillStyle = '#fff'; x.beginPath(); x.arc(26, 46, 5.5, 0, 7); x.fill(); x.fillStyle = '#1c2340'; x.beginPath(); x.arc(25, 46, 3, 0, 7); x.fill();
  },
  cfish(x) {
    line(x, [[8, 84], [88, 14]], '#c89a62', 4, '#5a3a20', 2.5);
    x.save(); x.translate(48, 48); x.rotate(-0.72); x.translate(-48, -48); DRAW.fish(x, '#c8743a', '#f0c08a');
    x.strokeStyle = 'rgba(80,36,14,.5)'; x.lineWidth = 3; x.lineCap = 'round'; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(36 + k * 10, 40); x.lineTo(40 + k * 10, 58); x.stroke(); } x.restore();
  },
  rod(x) {
    line(x, [[14, 84], [80, 12]], '#b4783e', 5.5, '#4a2c16', 3); line(x, [[14, 84], [30, 66]], '#7a4a2a', 8, '#3a2212', 3);
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(80, 12); x.quadraticCurveTo(86, 40, 70, 58); x.stroke();
    shape(x, circ(70, 66, 9), '#ffffff', { ol: 3.5, gloss: 0, rim: '#5a3040' }); x.save(); x.beginPath(); x.arc(70, 66, 9, Math.PI, 0); x.closePath(); x.fillStyle = '#f0485a'; x.fill(); x.restore();
    shape(x, circ(38, 58, 6), '#aab6cb', { ol: 3, gloss: 0 });
  },
  pick(x) {
    line(x, [[26, 82], [62, 30]], '#b4783e', 8, '#4a2c16', 3.5);
    shape(x, x2 => { x2.moveTo(22, 30); x2.quadraticCurveTo(56, 4, 88, 40); x2.quadraticCurveTo(66, 26, 58, 36); x2.lineTo(50, 28); x2.quadraticCurveTo(38, 24, 22, 30); x2.closePath(); }, '#aab6cb', { glx: 50, gly: 20, glr: 16, gloss: 0.5 });
  },
  bandage(x) {
    shape(x, rrect(14, 30, 68, 40, 14), '#f6efe0', { glx: 36, gly: 40, glr: 16, gloss: 0.5, rim: '#8a7a6a' });
    shape(x, circ(72, 50, 9, 19), '#e4d8c0', { ol: 3, gloss: 0, rim: '#8a7a6a' });
    x.fillStyle = '#f0485a'; x.beginPath(); x.roundRect(34, 36, 9, 28, 3); x.fill(); x.beginPath(); x.roundRect(24.5, 45.5, 28, 9, 3); x.fill();
  },
  wall(x) {
    for (const [a, c] of [[14, '#a8683a'], [36, '#b8743e'], [58, '#a8683a']]) shape(x, poly([[a, 84], [a, 30], [a + 12, 14], [a + 24, 30], [a + 24, 84]]), c, { gx0: a, gy0: 14, gx1: a + 24, gy1: 84, gloss: 0.16, glx: a + 8, gly: 34, glr: 8 });
    line(x, [[12, 46], [84, 46]], '#7a4a2a', 6, '#3a2212', 3); line(x, [[12, 70], [84, 70]], '#7a4a2a', 6, '#3a2212', 3);
    for (const a of [26, 48, 70]) { x.fillStyle = '#e8d0a0'; x.beginPath(); x.arc(a, 46, 2.2, 0, 7); x.arc(a, 70, 2.2, 0, 7); x.fill(); }
  },
  bed(x) {
    shape(x, rrect(10, 50, 76, 22, 6), '#a8683a', { gloss: 0, gx0: 10, gy0: 50, gx1: 86, gy1: 72 });
    shape(x, rrect(34, 36, 54, 26, 10), '#f0485a', { glx: 56, gly: 42, glr: 14, gloss: 0.3 });
    shape(x, rrect(12, 34, 28, 22, 9), '#f6efe0', { glx: 22, gly: 40, glr: 8, gloss: 0.5, rim: '#8a7a6a' });
    line(x, [[16, 72], [16, 84]], '#7a4a2a', 7, '#3a2212', 3); line(x, [[80, 72], [80, 84]], '#7a4a2a', 7, '#3a2212', 3);
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(44, 50); x.lineTo(82, 50); x.stroke();
  },
  cloak(x) {
    shape(x, curve([[48, 10], [66, 20], [72, 40], [86, 82], [64, 76], [48, 86], [32, 76], [10, 82], [24, 40], [30, 20]]), '#4f8fe0', { glx: 36, gly: 40, glr: 14, gloss: 0.3 });
    shape(x, curve([[48, 20], [60, 30], [58, 46], [48, 52], [38, 46], [36, 30]]), '#22335e', { ol: 0, gloss: 0 });
    shape(x, circ(48, 56, 5.5), '#ffd23a', { ol: 3, gloss: 0.6, glx: 46, gly: 54, glr: 2.5 });
    x.strokeStyle = 'rgba(180,225,255,.8)'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(16, 78); x.quadraticCurveTo(30, 70, 48, 80); x.quadraticCurveTo(66, 70, 80, 78); x.stroke();
  },
  plate(x) {
    shape(x, x2 => { x2.moveTo(20, 20); x2.quadraticCurveTo(34, 28, 48, 20); x2.quadraticCurveTo(62, 28, 76, 20); x2.lineTo(84, 40); x2.lineTo(72, 46); x2.quadraticCurveTo(74, 70, 48, 86); x2.quadraticCurveTo(22, 70, 24, 46); x2.lineTo(12, 40); x2.closePath(); }, '#4a4456', { glx: 36, gly: 36, glr: 14, gloss: 0.25 });
    x.strokeStyle = '#ff7a2e'; x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; x.shadowColor = '#ffb347'; x.shadowBlur = 6; x.beginPath(); x.moveTo(48, 28); x.lineTo(48, 76); x.moveTo(32, 50); x.quadraticCurveTo(48, 60, 64, 50); x.stroke(); x.shadowBlur = 0;
    shape(x, circ(48, 42, 6), '#ffd23a', { ol: 3, gloss: 0.6, glx: 46, gly: 40, glr: 3 });
  },
  lantern(x) {
    glow(x, 48, 54, 44, '#8dffb0', 0.55);
    x.strokeStyle = '#4a3a20'; x.lineWidth = 7; x.beginPath(); x.arc(48, 22, 10, Math.PI, 0); x.stroke(); x.strokeStyle = '#f2b632'; x.lineWidth = 3.5; x.beginPath(); x.arc(48, 22, 10, Math.PI, 0); x.stroke();
    shape(x, rrect(24, 26, 48, 10, 5), '#f2b632', { gloss: 0, gx0: 24, gy0: 26, gx1: 72, gy1: 36, rim: '#7a5010' });
    shape(x, rrect(28, 36, 40, 36, 8), '#c8ffe0', { gloss: 0, hi: 0.6, rim: '#7a5010' });
    glow(x, 48, 54, 18, '#3fd98a', 0.9); spark(x, 48, 54, 10);
    shape(x, rrect(24, 72, 48, 10, 5), '#f2b632', { gloss: 0, gx0: 24, gy0: 72, gx1: 72, gy1: 82, rim: '#7a5010' });
    x.fillStyle = '#7a5010'; x.fillRect(46, 36, 4, 36);
  },
};
for (const k of Object.keys(BLADES)) DRAW[k] = x => sword(x, ...BLADES[k]);

const cache = new Map();
export function icon2(name) {
  let c = cache.get(name); if (c !== undefined) return c;
  const fn = DRAW[name] || DRAW[name.replace(/\d+$/, '')]; if (!fn || typeof document === 'undefined') { cache.set(name, null); return null; }
  c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); try { fn(x); } catch (e) { console.warn('icon', name, e); c = null; } cache.set(name, c); return c;
}
export const ICON_NAMES = Object.keys(DRAW);
