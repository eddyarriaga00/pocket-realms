// Rooftop Rescue: hero work in town. Now and then a kid at the foot of a building downtown cries for help: their cat got
// up on the roof and will not come down. Get up there (grapple, or climb), pick the cat up, get it down again (leap off and
// glide), and hand it back on the street. The kid's thanks, some cash, XP, and Chirp hears about the local hero.
// Only in the city, only while nothing else is going on; if you leave it long enough the cat finds its own way down.
const KIDS = [['Hina', { hair: 'ink', style: 'twin', coat: 'rose' }], ['Sota', { hair: 'chestnut', style: 'spiky', coat: 'sky' }], ['Mei', { hair: 'azure', style: 'bob', coat: 'mint' }], ['Riku', { hair: 'moss', style: 'spiky', coat: 'night' }]];
const CATS = [['Mochi', '#f4f1ea', '#ffffff', '#4f9dff'], ['Kuro', '#2a2e3a', '#5a5f6e', '#7ad08a'], ['Sakura', '#e8b0a0', '#fff2ee', '#8f6aff'], ['Tama', '#9aa4b8', '#e8eef8', '#4f9dff']];
export function initRescue(api) {
  const { P, T, sfx, toast, float, burst, save, gainXP, give, buildings, heightOf, busy, mark, onDone, inCity } = api;
  let ev = null, cool = 80 + Math.random() * 60;
  const pick = a => a[(Math.random() * a.length) | 0];
  const front = b => { const [, , w, h] = b.rect, f = b.face || 0, fx = [0, -1, 0, 1][f], fy = [1, 0, -1, 0][f], half = (f & 1 ? w : h) / 2, cx = (b.rect[0] + w / 2) * T, cy = (b.rect[1] + h / 2) * T; return { x: cx + fx * (half + 1.4) * T, y: cy + fy * (half + 1.4) * T }; };
  function start() {
    const bs = buildings().filter(b => { const h = heightOf(b); if (!(h > 3 && h < 14)) return false; const cx = (b.rect[0] + b.rect[2] / 2) * T, cy = (b.rect[1] + b.rect[3] / 2) * T, d = Math.hypot(cx - P.x, cy - P.y) / T; return d > 7 && d < 34; });
    if (!bs.length) return false; const b = pick(bs), K = pick(KIDS), C = pick(CATS), kid = front(b);
    ev = { b, h: heightOf(b), cat: { x: (b.rect[0] + b.rect[2] / 2) * T, y: (b.rect[1] + b.rect[3] / 2) * T }, kid, K, C, t: 0, carry: false, catE: { kind: 'rescat' }, kidE: { name: K[0] } };
    float(kid.x, kid.y - 40, `Help! ${C[0]} is stuck on the roof!`, '#ff9ab8', true); toast(`🐱 ${K[0]} needs a hero: ${C[0]} the cat is stuck on a rooftop. Get up there!`, 3200); sfx('quest');
    ev.pin = { x: kid.x / T, y: kid.y / T, label: 'Rooftop rescue' };
    mark(ev.pin);
    return true;
  }
  function end() {
    if (!ev) return;
    if (!api.currentMark || api.currentMark() === ev.pin) mark(null);
    ev = null;
  }
  function tick(dt) {
    if (!ev) { if (busy()) return; if ((cool -= dt) <= 0) { cool = 150 + Math.random() * 120; if (!inCity(P.x, P.y) || !start()) cool = 30; } return; }
    ev.t += dt;
    if (!ev.carry && ev.t > 240) { float(ev.kid.x, ev.kid.y - 40, `${ev.C[0]} jumped down by themself!`, '#cfe8ff'); end(); return; }
    if (!ev.carry && Math.random() < dt * 0.1) float(ev.cat.x, ev.cat.y - 20 - ev.h * T * 0.5, 'mew…', '#ffd6f2');
    if (ev.carry && P.dead) { toast(`${ev.C[0]} got away safe, at least.`); end(); }
  }
  const near = (a, r) => Math.hypot(a.x - P.x, a.y - P.y) < r * T;
  function action() {
    if (!ev) return null;
    if (!ev.carry && P.pk && P.pk.mode === 'roof' && P.pk.b === ev.b && near(ev.cat, 2.2)) return { k: 'Rescue', sub: `Pick up ${ev.C[0]}`, rescue: 1 };
    if (ev.carry && !P.pk && !P.car && near(ev.kid, 2)) return { k: 'Return cat', sub: `Give ${ev.C[0]} back to ${ev.K[0]}`, rescue: 1 };
    return null;
  }
  function use(a) {
    if (!a?.rescue || action()?.k !== a.k || !ev) return false;
    if (a.k === 'Rescue') { ev.carry = true; sfx('pet'); burst(P.x, P.y - 20, '#ffd6f2', 10, 40); float(P.x, P.y - 34, `Got you, ${ev.C[0]}!`, '#ff9be3'); toast(`Now get down safe (leap off and glide) and take ${ev.C[0]} to ${ev.K[0]}.`, 2800); return true; }
    if (a.k === 'Return cat') { const n = 30 + P.lvl * 3, cash = 20 + ((Math.random() * 16) | 0); give('coin', cash, P.x, P.y - 30); gainXP(n); P.stats.rescues = (P.stats.rescues || 0) + 1;
      float(ev.kid.x, ev.kid.y - 40, `${ev.C[0]}!! Thank you, hero! ❤️`, '#ff9be3', true); burst(ev.kid.x, ev.kid.y - 20, '#ff9be3', 16, 60); sfx('quest'); toast(`🐱 Rescue complete · +$${cash} · +${n} XP`, 2400); onDone && onDone(ev.C[0]); end(); save(); return true; }
    return false;
  }
  function view() { return ev && { b: ev.b, h: api.roofCenter?.(ev.b) ?? ev.h, cat: ev.cat, carry: ev.carry, col: ev.C.slice(1), kid: ev.kid, look: ev.K[1], catE: ev.catE, kidE: ev.kidE }; }
  return { tick, action, use, view, start, end, get on() { return !!ev; } };
}
