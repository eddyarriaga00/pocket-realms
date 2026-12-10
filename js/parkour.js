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
      const rate = 5.2 + k.h * 0.22; // tall towers go quicker, hand over hand k.alt = Math.min(k.h, k.alt + rate * dt); const u = Math.min(1, k.t / 0.25); P.x = k.sx + (k.tx - k.sx) * u * 0.6; P.y = k.sy + (k.ty - k.sy) * u * 0.6;
      if (k.alt >= k.h) { P.x = k.tx; P.y = k.ty; k.mode = 'roof'; k.alt = k.h; sfx('step'); burst(P.x, P.y, '#e8e2d0', 6, 30); }
      return true; }
    if (k.mode === 'roof') { // free running inside the roof's edges; past an edge, the glider opens
      P.x += dx; P.y += dy; if (!inside(k.b, P.x, P.y, -2)) { launch(false); toast('Gliding', 900); } return true; }
    if (k.mode === 'glide') { // a long gentle fall: steer, and keep a little of your speed when you let go
      const m = Math.hypot(dx, dy); if (m > 0.01) { k.gx = dx / m; k.gy = dy / m; } const g = (sp * 1.45 * (k.v || 1)) * dt * (m > 0.01 ? 1 : 0.45);
      P.x += (k.gx || 0) * g; P.y += (k.gy || 0) * g; k.alt -= (1.7 + k.alt * 0.07) * dt; if (k.v > 1) k.v = Math.max(1, k.v - dt * 0.4);
      for (const b of buildings()) if (inside(b, P.x, P.y, -3)) { const h = heightOf(b); if (k.alt <= h && k.alt > h - 1.2) { land(b, h); return true; } if (k.alt < h - 1.2) { k.alt = 0; break; } } // a roof below you catches you; a wall stops you
      if (k.alt <= 0) land(null); return true; }
    return false;
  }
  // walking into a wall for a moment starts a climb (as long as you mean it)
  function stuckInto(ang, stuck) { if (P.pk || P.car || P.riding || stuck < 0.35) return false; const b = wallAhead(ang, 10); return b ? start(b) : false; }
  return { walk, start, launch, wallAhead, stuckInto, get on() { return !!P.pk; } };
}
