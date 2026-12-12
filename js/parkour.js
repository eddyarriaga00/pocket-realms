// Parkour: every building in Aozora can be climbed. Walk into a wall (or tap Climb) and you scale it hand over hand;
// on the roof you run free inside its edges; step off an edge, or jump, and the glider opens: a long gentle fall,
// faster than running, that lands you on the street or on any roof low enough to meet you. P.pk holds the state:
// { mode: 'climb' | 'roof' | 'glide', b, alt } with alt in tiles above the ground.
export function initParkour(api) {
  const { P, T, sfx, burst, toast, buildings, heightOf, unstick, onLand } = api;
  const inside = (b, x, y, pad = 0) => x >= b.rect[0] * T - pad && x <= (b.rect[0] + b.rect[2]) * T + pad && y >= b.rect[1] * T - pad && y <= (b.rect[1] + b.rect[3]) * T + pad;
  // a building whose wall is right in front of you (or right beside you)
  function wallAhead(ang, reach = 12) {
    const fx = P.x + Math.cos(ang) * reach, fy = P.y + Math.sin(ang) * reach * 0.8;
    for (const b of buildings()) if (inside(b, fx, fy) && !inside(b, P.x, P.y)) return b; return null;
  }
  function start(b) {
    if (!b || P.pk) return false; const h = heightOf(b); if (!(h > 1)) return false;
    // stand flush with the wall where you are
    const x0 = b.rect[0] * T, x1 = (b.rect[0] + b.rect[2]) * T, y0 = b.rect[1] * T, y1 = (b.rect[1] + b.rect[3]) * T;
    const cx = Math.min(x1 - 4, Math.max(x0 + 4, P.x)), cy = Math.min(y1 - 4, Math.max(y0 + 4, P.y)), ix = cx + (cx - P.x === 0 ? 0 : 0), iy = cy;
    P.pk = { mode: 'climb', b, h, alt: 0, sx: P.x, sy: P.y, tx: ix, ty: iy, t: 0 }; P.vx = P.vy = 0; sfx('jump'); return true;
  }
  function launch(boost) { if (!P.pk || P.pk.mode === 'climb') return; P.pk.mode = 'glide'; P.pk.alt += boost ? 0.5 : 0; P.pk.v = boost ? 1.25 : 1; sfx('dash'); burst(P.x, P.y, '#e8f3ff', 6, 30); }
  function land(b, alt) { if (b) { P.pk = { mode: 'roof', b, h: alt, alt }; sfx('step'); burst(P.x, P.y, '#e8e2d0', 6, 30); return; }
    P.pk = null; sfx('step'); burst(P.x, P.y, '#e8e2d0', 8, 40); unstick(); onLand(); }
  // movement while climbing, on a roof or gliding; returns true when it took over this frame
  function walk(dx, dy, dt, sp) {
    const k = P.pk; if (!k) return false; k.t = (k.t || 0) + dt;
    if (k.mode === 'climb') { // hand over hand: rise along the wall, then pull up and over the lip
      const rate = 5.2 + k.h * 0.22; k.alt = Math.min(k.h, k.alt + rate * dt); // tall towers go quicker const u = Math.min(1, k.t / 0.25); P.x = k.sx + (k.tx - k.sx) * u * 0.6; P.y = k.sy + (k.ty - k.sy) * u * 0.6;
      if (k.alt >= k.h) { P.x = k.tx; P.y = k.ty; k.mode = 'roof'; k.alt = k.h; sfx('step'); burst(P.x, P.y, '#e8e2d0', 6, 30); }
      return true; }
    if (k.mode === 'zip') { // reeling in: fast, rising, a little swing out and over the lip
      const u = Math.min(1, k.t / k.dur), e = 1 - (1 - u) * (1 - u); P.x = k.sx + (k.tx - k.sx) * e; P.y = k.sy + (k.ty - k.sy) * e; k.alt = k.a0 + (k.h - k.a0) * e + Math.sin(Math.PI * u) * (0.8 + k.d * 0.09);
      if (u >= 1) { P.pk = { mode: 'roof', b: k.b, h: k.h, alt: k.h }; sfx('step'); burst(P.x, P.y, '#e8e2d0', 8, 36); api.onZip && api.onZip(); } return true; }
    if (k.mode === 'roof') { // free running inside the roof's edges; past an edge, the glider opens
      P.x += dx; P.y += dy; if (!inside(k.b, P.x, P.y, -2)) { launch(false); toast('Gliding', 900); } return true; }
    if (k.mode === 'plunge') { // a plunging attack: drop like a stone, a streak behind you, and a shockwave where you land
      k.alt -= (16 + k.t * 40) * dt; if ((k.sp = (k.sp || 0) - dt) <= 0) { k.sp = 0.03; burst(P.x, P.y - 18, api.plungeCol ? api.plungeCol() : '#e8f3ff', 2, 20, 0.25, -60); }
      for (const b of buildings()) if (inside(b, P.x, P.y, -3)) { const h = heightOf(b); if (k.alt <= h && k.alt > h - 2.5) { const d = k.h0 - h; land(b, h); api.onPlunge && api.onPlunge(d); return true; } }
      if (k.alt <= 0) { const d = k.h0; land(null); api.onPlunge && api.onPlunge(d); } return true; }
    if (k.mode === 'glide') { // a long gentle fall: steer, and keep a little of your speed when you let go
      const m = Math.hypot(dx, dy); if (m > 0.01) { k.gx = dx / m; k.gy = dy / m; } const tw = api.tailwind && api.tailwind() ? 1 : 0, g = (sp * 1.45 * (k.v || 1) * (1 + tw * 0.3)) * dt * (m > 0.01 ? 1 : 0.45);
      P.x += (k.gx || 0) * g; P.y += (k.gy || 0) * g; const up = api.updraft ? api.updraft(P.x, P.y) : 0; k.lift = up > k.alt ? 1 : 0; // a wind current carries you up to its top
      if (up > k.alt) k.alt = Math.min(up, k.alt + (5.5 + (up - k.alt) * 0.25) * dt); else if (up && up - k.alt < 0.6) k.alt = Math.max(k.alt - 0.3 * dt, up - 0.4); else k.alt -= (1.7 + k.alt * 0.07) * dt * (tw ? 0.6 : 1); if (k.v > 1) k.v = Math.max(1, k.v - dt * 0.4);
      for (const b of buildings()) if (inside(b, P.x, P.y, -3)) { const h = heightOf(b); if (k.alt <= h && k.alt > h - 1.2) { land(b, h); return true; } if (k.alt < h - 1.2) { k.alt = 0; break; } } // a roof below you catches you; a wall stops you
      if (k.alt <= 0) land(null); return true; }
    if (k.mode === 'fly') { // on the dragon: the stick steers, Jump flaps you higher, and you sink slowly between flaps
      if (k.landing) { const fl = roofUnder(P.x, P.y); k.alt = Math.max(fl, k.alt - 7 * dt); k.cruise = 0; if (k.alt <= fl + 0.25) { const b = fl > 0 && buildings().find(b => inside(b, P.x, P.y, -2) && heightOf(b) === fl); if (b) land(b, fl); else land(null); } return true; }
      const m = Math.hypot(dx, dy), g = sp * (k.heli ? 4.6 : 2.7) * (k.v || 1) * dt; if (m > 0.01) { k.gx = dx / m; k.gy = dy / m; k.cruise = Math.min(1, (k.cruise || 0) + dt * 2); } else k.cruise = Math.max(0, (k.cruise || 0) - dt * 1.5);
      const nx = Math.max(40, Math.min(api.size - 40, P.x + (k.gx || 0) * g * k.cruise)), ny = Math.max(40, Math.min(api.size - 40, P.y + (k.gy || 0) * g * k.cruise)); if (k.v > 1) k.v = Math.max(1, k.v - dt * 0.5);
      if (k.heli) { const ru = roofUnder(nx, ny); if (ru > k.alt - 1.4) k.alt = Math.min(40, k.alt + 9 * dt); if (ru <= k.alt - 0.3) { P.x = nx; P.y = ny; } } else
      if (roofUnder(nx, ny) > k.alt - 0.1) { k.cruise = 0; if (!(k.hintT > 0)) { k.hintT = 3; toast('Too tall: flap higher (Jump)', 1400); } } else { P.x = nx; P.y = ny; } if (k.hintT > 0) k.hintT -= dt; // a tower in the way: climb over it
      const floor = roofUnder(P.x, P.y); k.alt = Math.max(floor + 0.2, k.alt - (k.heli ? 0 : 0.55) * dt); k.low = k.alt - floor < 0.6; return true; }
    return false;
  }
  // the grapple line: pick the rooftop ahead of you (up to 14 tiles off, within a wide cone of where you face), fire a line
  // at its lip, and it reels you in along a rising arc and over the edge. Chain it: leap off, glide, fire again mid-air.
  function grappleTarget(ang) {
    const k = P.pk, alt = k ? k.alt : 0, cur = k && k.b; let best = null, bs = 1e9;
    for (const b of buildings()) { if (b === cur) continue; const h = heightOf(b); if (!(h > 1.5) || h - alt > 16 || inside(b, P.x, P.y)) continue;
      const x0 = b.rect[0] * T + 5, x1 = (b.rect[0] + b.rect[2]) * T - 5, y0 = b.rect[1] * T + 5, y1 = (b.rect[1] + b.rect[3]) * T - 5;
      const cx = Math.min(x1, Math.max(x0, P.x)), cy = Math.min(y1, Math.max(y0, P.y)), dx = cx - P.x, dy = cy - P.y, d = Math.hypot(dx, dy) / T; if (d < 1.2 || d > (alt > 1 ? 24 : 15)) continue;
      const da = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - ang), Math.cos(Math.atan2(dy, dx) - ang))); if (da > 0.95) continue;
      const sc = d + da * 7 + Math.abs(h - alt) * 0.12; if (sc < bs) { const ux = dx / (d * T), uy = dy / (d * T); bs = sc; best = { b, h, ax: cx, ay: cy, tx: Math.min(x1, Math.max(x0, cx + ux * 14)), ty: Math.min(y1, Math.max(y0, cy + uy * 14)), d }; } }
    return best;
  }
  function grapple(g) {
    if (!g || P.car || P.riding) return false; const a0 = P.pk ? P.pk.alt : 0;
    P.pk = { mode: 'zip', b: g.b, h: g.h, a0, sx: P.x, sy: P.y, tx: g.tx, ty: g.ty, ax: g.ax, ay: g.ay, d: g.d, t: 0, dur: 0.32 + g.d * 0.04 + Math.max(0, g.h - a0) * 0.012 };
    P.vx = P.vy = 0; P.angle = Math.atan2(g.ty - P.y, g.tx - P.x); sfx('dash'); burst(P.x, P.y - 20, '#bff6ff', 8, 50); return true;
  }
  function roofUnder(x, y) { let h = 0; for (const b of buildings()) if (inside(b, x, y, 6)) h = Math.max(h, heightOf(b)); return h; }
  // the sky dragon: up you go, and down again where you choose
  function fly(on, heli) {
    if (on) { if (P.car || P.riding) return false; const base = P.pk ? P.pk.alt : 0; P.pk = { mode: 'fly', alt: Math.max(base, 0) + (heli ? 6 : 2.5), v: 1, cruise: 0, heli: !!heli }; if (heli) { sfx('rev'); return true; } sfx('roar'); burst(P.x, P.y, '#bffff0', 18, 70); return true; }
    if (!P.pk || P.pk.mode !== 'fly') return false; if (P.pk.heli) { if (!P.pk.landing) { P.pk.landing = true; toast('Setting down…', 1400); } return true; } const h = roofUnder(P.x, P.y), b = h > 0 && buildings().find(b => inside(b, P.x, P.y, -2) && heightOf(b) === h);
    if (b) { P.pk = { mode: 'roof', b, h, alt: h }; sfx('step'); return true; } if (P.pk.alt - h > 3) { P.pk.mode = 'glide'; P.pk.v = 1; toast('Gliding down', 1200); return true; } land(null); return true;
  }
  // out of the helicopter door: the glider opens and the pilot flies home without you
  function bail() { const k = P.pk; if (!k || k.mode !== 'fly' || !k.heli || k.landing || k.alt - roofUnder(P.x, P.y) < 8) return false; P.pk = { mode: 'glide', alt: k.alt - 0.6, v: 1.2, gx: k.gx || 0, gy: k.gy || 0, dive: k.alt }; sfx('dash'); burst(P.x, P.y, '#e8f3ff', 10, 50); return true; }
  function flap() { if (!P.pk || P.pk.mode !== 'fly') return false; P.pk.alt = Math.min(40, P.pk.alt + 2.6); sfx('dash'); return true; }
  // walking into a wall for a moment starts a climb (as long as you mean it)
  function stuckInto(ang, stuck) { if (P.pk || P.car || P.riding || stuck < 0.35) return false; const b = wallAhead(ang, 10); return b ? start(b) : false; }
  function plunge() { const k = P.pk; if (!k || k.mode !== 'glide' || k.alt < 1.2) return false; k.mode = 'plunge'; k.h0 = k.alt; k.t = 0; sfx('dash'); return true; }
  return { walk, start, launch, plunge, bail, wallAhead, grappleTarget, grapple, stuckInto, fly, flap, roofUnder, get on() { return !!P.pk; }, get flying() { return !!(P.pk && P.pk.mode === 'fly'); }, get heli() { return !!(P.pk && P.pk.mode === 'fly' && P.pk.heli); } };
}
