/* PocketRealms: the title scene. The Hollow towers over a cliff; a wanderer with a storm blade stands against it.
   Drawn small, scaled up, redrawn every frame. */
import { canvas, sprite, pixelize, drawHollow, boltPath, drawBolt, pline, heroSprites } from './art.js';

export function titleScene(el) {
  const W = 150, H = 210, x = el.getContext('2d');
  el.width = W; el.height = H; x.imageSmoothingEnabled = false;
  const ghost = canvas(W, H), gx = ghost.getContext('2d', { willReadFrequently: true });
  const hero = heroSprites();
  const back = hero.up[0];

  // static layers: sky and cliffs
  const sky = canvas(W, H), sx = sky.getContext('2d');
  const bands = ['#cdeefb', '#c2e8f8', '#b5e0f5', '#a8d7f1', '#9bceec', '#90c5e7', '#86bce2', '#7db3dc'];
  bands.forEach((c, i) => { sx.fillStyle = c; sx.fillRect(0, Math.round(i * H / bands.length), W, Math.ceil(H / bands.length)); });
  // distant ridge
  sx.fillStyle = '#a9cde8'; sx.beginPath(); sx.moveTo(0, 150);
  for (let i = 0; i <= W; i += 6) sx.lineTo(i, 138 + Math.sin(i * 0.09) * 6 + Math.sin(i * 0.31) * 3);
  sx.lineTo(W, H); sx.lineTo(0, H); sx.fill();
  const cliff = canvas(W, H), cx = cliff.getContext('2d');
  const rock = (pts, fill, edge) => { cx.fillStyle = fill; cx.beginPath(); cx.moveTo(...pts[0]); for (const p of pts.slice(1)) cx.lineTo(...p); cx.closePath(); cx.fill(); if (edge) { cx.fillStyle = edge; for (let i = 1; i < pts.length; i++) pline(cx, ...pts[i - 1], ...pts[i], 1); } };
  rock([[0, 176], [22, 168], [46, 171], [70, 164], [96, 170], [120, 160], [150, 150], [150, 210], [0, 210]], '#e8f1fa', '#ffffff');
  rock([[88, 210], [100, 178], [118, 168], [140, 158], [150, 160], [150, 210]], '#5b7fa8', '#9bbbe0');
  rock([[104, 210], [116, 186], [132, 178], [150, 176], [150, 210]], '#3e5f88');
  rock([[0, 192], [30, 186], [58, 190], [80, 200], [80, 210], [0, 210]], '#c9dcef');
  pixelize(cliff);

  const flakes = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 6 + Math.random() * 14, p: Math.random() * 7 }));
  const debris = Array.from({ length: 7 }, (_, i) => ({ x: 4 + i * 9 + Math.random() * 6, y: 160 + Math.random() * 20, s: 1 + (Math.random() * 2 | 0), p: Math.random() * 7 }));
  let bolts = [], bt = 0, flash = 0, last = performance.now(), t = 0;
  const HX = 26, HY = 138; // hero top-left, drawn at 3x
  const hand = [HX + 34, HY + 31], tip = [HX + 104, HY + 46];

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    x.drawImage(sky, 0, 0);
    // the Hollow
    gx.clearRect(0, 0, W, H);
    drawHollow(gx, 84, 58, 76, t, { fade: 1.5 });
    pixelize(ghost);
    x.drawImage(ghost, 0, Math.round(Math.sin(t * 0.9) * 2));
    x.drawImage(cliff, 0, 0);
    // scarf, streaming left in the wind
    const nx = HX + 18, ny = HY + 22;
    let px = nx, py = ny;
    for (let i = 1; i <= 9; i++) {
      const qx = nx - i * 4.2, qy = ny - i * 2 + Math.sin(t * 8 - i * 0.7) * i * 0.6;
      x.fillStyle = i > 6 ? '#8f2430' : '#d8403a'; pline(x, px, py, qx, qy, i < 4 ? 5 : i < 7 ? 4 : 2); px = qx; py = qy;
    }
    // the wanderer (from behind, twice size)
    x.drawImage(back, HX, HY, 36, 48);
    // sword: guard, then a blade of light
    x.fillStyle = '#c9893f'; pline(x, hand[0] - 2, hand[1] - 3, hand[0] + 2, hand[1] + 3, 2);
    x.fillStyle = 'rgba(120,200,255,.6)'; pline(x, ...hand, ...tip, 4);
    x.fillStyle = '#e9f6ff'; pline(x, ...hand, ...tip, 2);
    // lightning crackling off the blade
    bt -= dt;
    if (bt <= 0) {
      bt = 0.07 + Math.random() * 0.08;
      bolts = [];
      for (let i = 0; i < 3; i++) {
        const u = 0.3 + Math.random() * 0.7, sx0 = hand[0] + (tip[0] - hand[0]) * u, sy0 = hand[1] + (tip[1] - hand[1]) * u;
        const a = Math.random() * Math.PI * 2, l = 10 + Math.random() * 22;
        bolts.push(boltPath(sx0, sy0, sx0 + Math.cos(a) * l, sy0 + Math.sin(a) * l * 0.7 + 6, 5));
      }
      bolts.push(boltPath(tip[0], tip[1], tip[0] + 8 + Math.random() * 8, 210, 7));
      if (Math.random() < 0.06) { bolts.push(boltPath(20 + Math.random() * 110, 0, tip[0], tip[1], 14)); flash = 0.35; }
    }
    for (const b of bolts) drawBolt(x, b);
    x.fillStyle = '#ffffff'; x.fillRect(tip[0] - 1, tip[1] - 1, 3, 3);
    // kicked-up rubble and snow
    for (const d of debris) { x.fillStyle = '#5a6a86'; x.fillRect(Math.round(d.x), Math.round(d.y + Math.sin(t * 2 + d.p) * 3), d.s, d.s); }
    x.fillStyle = '#ffffff';
    for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(t + f.p) * 8 * dt - 4 * dt; if (f.y > H) { f.y = -2; f.x = Math.random() * W; } x.fillRect(Math.round(f.x), Math.round(f.y), 1, 1); }
    if (flash > 0) { x.fillStyle = `rgba(255,255,255,${flash})`; x.fillRect(0, 0, W, H); flash -= dt * 2; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
