// Coordinates are map tiles, with south positive. The world renderer uses +Z for south.
export function driveInput(c, x, y, pads, dt, sensitivity) {
  const speed = Math.abs(c.v);
  // A physical pedal takes priority over accidental vertical thumb motion.
  const raw = pads.brake ? -1 : pads.gas || pads.boost ? 1 : -y;
  let throttle = Math.abs(raw) < 0.14 ? 0 : raw;
  if (throttle < 0 && c.v > 4) c.reverseWait = 0.28;
  if (throttle >= 0) c.reverseWait = 0;
  if (c.reverseWait && c.v <= 4) {
    c.reverseWait = Math.max(0, c.reverseWait - dt);
    throttle = 0;
  }
  const axis = Math.max(0, (Math.abs(x) - 0.075) / 0.925);
  const target = Math.sign(x) * Math.min(1, axis ** 1.3 * sensitivity);
  const response = !target || target * c.steer < 0 ? 15 : 11 - 4 * Math.min(1, speed / c.max);
  c.steer += (target - c.steer) * (1 - Math.exp(-response * dt));
  return throttle;
}

// Advance along the local part of a route, never jump across a distant hairpin.
export function advanceRoute(path, x, y, tolerance) {
  let best = Infinity, index = 0;
  for (let i = 1; i < Math.min(path.length, 16); i++) {
    const [a,b] = path[i-1], dx = path[i][0]-a, dy = path[i][1]-b;
    const u = Math.min(1, Math.max(0, ((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy || 1)));
    const d = Math.hypot(x-a-u*dx, y-b-u*dy);
    if (d < best) { best = d; index = i-1 + (u > 0.94 ? 1 : 0); }
  }
  if (best > tolerance) return false;
  path.splice(0, Math.min(index, path.length-2));
  return true;
}

// Sample across several smoothed tiles so a rounded corner still produces a turn.
export function nextTurn(path, x, y) {
  let distance = 0, prev = [x,y], best = null;
  for (let i = 1; i < path.length-1; i++) {
    const p = path[i], a = path[Math.max(0,i-3)], b = path[Math.min(path.length-1,i+3)];
    distance += Math.hypot(p[0]-prev[0], p[1]-prev[1]);
    prev = p;
    if (best && distance > best.d + 2.5) break;
    const h = Math.atan2(b[1]-p[1], b[0]-p[0]);
    const delta = h - Math.atan2(p[1]-a[1],p[0]-a[0]);
    const angle = Math.atan2(Math.sin(delta),Math.cos(delta));
    if (Math.abs(angle) > (best?.angle ?? 0.56) && distance > 0.35)
      best = { dir: angle > 0 ? 'right' : 'left', d: distance, sharp: Math.abs(angle)>2.2,
        angle: Math.abs(angle), x:p[0]+3*Math.cos(h), y:p[1]+3*Math.sin(h) };
  }
  return best;
}
