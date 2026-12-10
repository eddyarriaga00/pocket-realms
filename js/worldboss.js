// The Aether Prism: a world boss that sleeps in a ring of broken obelisks out on the meadow past the city. Walk into the
// ring and it wakes. It wears an elemental shell (the shield system every elite uses: the right element breaks it
// fastest); while the shell holds it fights back with crystal spikes that erupt under you, a shockwave you jump or dash
// through, and a sweeping beam. Break the shell and it drops, dazed and open, for a few seconds of real damage. At half
// health it rises out of reach and plants three pylons that heal it: smash them to bring it down. It recharges five
// minutes after a kill and pays out cash, glass, XP and relics.
export const WB_COL = '#8ff6ff';
const ORDER = ['pyro', 'hydro', 'cryo', 'electro'];
export function initWorldBoss(api) {
  const { P, T, sfx, toast, banner, burst, float, shake, hurt, gainXP, glass, relic, coin, save, enemies, city, walkable, blocked, bar, music, ring, giveShield, busy, stop, height } = api;
  let site = null, B = null, tele = [], spikes = [], nova = null, beam = null, pylons = [], wakeTip = 0, nextAt = 0, lastFar = 0;
  const now = () => Date.now() / 1000;
  // the ring: out on open ground past the outer avenue, every point of it walkable
  function findSite() {
    const C = city(); if (!C || height(0, 0) === null) return null; const cx = (C.si + 0.5) * T, cy = (C.sj + 0.5) * T; let best = null;
    for (let k = 0; k < 300; k++) { const a = 0.6 + k * 2.39996, d = (48 + (k % 7) * 4) * T, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; let ok = walkable(x, y) && !blocked(x, y, 12), lo = 1e9, hi = -1e9, clutter = 0;
      for (let i = 0; ok && i < 16; i++) { const b = i / 16 * Math.PI * 2; for (const r of [0, 2, 4, 6, 7.5, 9, 10.5]) { const px = x + Math.cos(b) * r * T, py = y + Math.sin(b) * r * T;
        if (!walkable(px, py)) { if (r <= 7.5) { ok = false; break; } clutter += 1; continue; } if (blocked(px, py, 5)) { if (r <= 6) { ok = false; break; } clutter += r < 9 ? 1 : 0.5; } if (r <= 7.5) { const h = height(px, py); lo = Math.min(lo, h); hi = Math.max(hi, h); } } }
      const score = hi - lo + clutter * 0.12; if (ok && (!best || score < best.score)) best = { x, y, span: hi - lo, score }; if (best && best.score < 0.5) break; } // the flattest, clearest open ground going
    return best;
  }
  const R = 7 * T; // the ring's radius: leave it and the fight resets
  function wake() {
    const hp = Math.round(900 + P.lvl * 70);
    B = { kind: 'prism', wb: true, x: site.x, y: site.y, hp, max: hp, t: 0, hit: 0, kx: 0, ky: 0, fade: 1, hop: 0, air: 0, state: 'boss', st: 0, face: 1, h: 40, sh: 0, walk: 0, big: true, rad: 22,
      phase: 'shell', el: 0, atkT: 2.4, openT: 0, alt: 1, rose: false, heal: 0, t0: now(), took: 0 };
    shell(); enemies().push(B); tele = []; spikes = []; nova = null; beam = null; pylons = [];
    if (!((P.stats.wbSeen || 0) < 3 && api.cut && api.cut('prism', { foe: B }))) banner('WORLD BOSS', 'AETHER PRISM', 'Break its elemental shell, then strike the core', 'warn', 2800); sfx('roar'); shake(0.6); music('boss');
    bar(true, 'AETHER PRISM', 'WORLD BOSS'); P.stats.wbSeen = (P.stats.wbSeen || 0) + 1;
  }
  function shell() { const el = ORDER[B.el++ % 4]; giveShield(B); B.shield.el = el; B.shield.hp = B.shield.max = Math.round(120 + P.lvl * 8); B.elite = true; B.phase = 'shell'; B.atkT = 1.6; }
  function sleep(why) { if (B) { B.dead = true; B.gone = true; } for (const p of pylons) p.dead = true; B = null; tele = []; spikes = []; nova = null; beam = null; pylons = []; bar(false); music(null); if (why) toast(why, 2600); }
  // attacks
  function atkSpikes(n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = i ? 18 + Math.random() * 40 : 0, lead = i ? 0 : 0.4; tele.push({ x: P.x + (P.vx || 0) * lead * 0 + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: 24, t: 0, max: 1.15 }); } sfx('torch'); }
  function atkNova() { nova = { r: 20, t: 0, max: 1.5, hit: false }; sfx('burstCharge'); }
  function atkBeam() { const a0 = Math.atan2(P.y - B.y, P.x - B.x), dir = Math.random() < 0.5 ? 1 : -1; beam = { a: a0 - dir * 1.3, dir, t: -0.7, max: 2.2, hitT: 0 }; sfx('storm'); }
  function tick(dt, t) {
    if (!site) { site = findSite(); if (!site) return; }
    const d = Math.hypot(P.x - site.x, P.y - site.y);
    if (!B) {
      if (d < R * 0.75 && !P.car && !P.dead && !(P.pk && P.pk.mode === 'fly')) {
        const left = Math.ceil(nextAt - now()); if (left > 0) { if (t - wakeTip > 8) { wakeTip = t; toast(`The Aether Prism is recharging: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, 2200); } return; }
        const no = busy(); if (no) { if (t - wakeTip > 8) { wakeTip = t; toast(no); } return; } wake();
      }
      return;
    }
    if (B.dead && !B.gone) return win();
    if (!enemies().includes(B)) return sleep();
    if (P.dead) return sleep('The Aether Prism falls back to sleep.');
    if (d > R + 6 * T) { if (!lastFar) lastFar = t; if (t - lastFar > 3) return sleep('You left the ring. The Aether Prism goes quiet and mends.'); } else lastFar = 0;
    B.t += dt; B.kx = B.ky = 0; B.x = site.x; B.y = site.y; // it never moves off its point
    if (d < 20 && B.phase !== 'open' && !P.dead) { const a = Math.atan2(P.y - site.y, P.x - site.x) || 0.1; P.x = site.x + Math.cos(a) * 20; P.y = site.y + Math.sin(a) * 20; } // the shell keeps you off the core
    // phases: shell (fights), open (dazed, takes real damage), rise (pylons heal it)
    if (B.phase === 'shell' && !B.shield) { B.phase = 'open'; B.openT = 6.5; B.stun = 0; tele = []; beam = null; float(B.x, B.y - 60, 'CORE EXPOSED', '#ffffff', true); sfx('shatter'); }
    if (B.phase === 'open') { B.openT -= dt; if (B.openT <= 0) { shell(); ring(B.x, B.y, 60, '#ffffff'); sfx('seal'); } }
    if (!B.rose && B.hp < B.max * 0.5) { B.rose = true; B.phase = 'rise'; B.shield = null; B.immune = true; tele = []; beam = null; nova = null;
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5, hp = Math.round(60 + P.lvl * 5), p = { kind: 'pylon', wbPart: true, x: site.x + Math.cos(a) * 4.6 * T, y: site.y + Math.sin(a) * 4.6 * T, hp, max: hp, t: 0, hit: 0, kx: 0, ky: 0, fade: 1, hop: 0, air: 0, state: 'pylon', st: 0, face: 1, h: 20, sh: 0, walk: 0, rad: 8 }; pylons.push(p); enemies().push(p); }
      banner('OVERLOAD', 'PYLONS', 'It draws power from three pylons. Smash them!', 'warn', 2400); sfx('roar'); shake(0.5); }
    if (B.phase === 'rise') { for (const p of pylons) { p.kx = p.ky = 0; } const live = pylons.filter(p => !p.dead).length; B.hp = Math.min(B.max, B.hp + B.max * 0.006 * live * dt);
      if (!live) { B.immune = false; B.phase = 'open'; B.openT = 8; pylons = []; banner('', 'IT FALLS', 'The core is open. Hit it with everything.', 'level', 1800); sfx('shatter'); shake(0.6); } }
    B.alt += ((B.phase === 'open' ? 0.35 : B.phase === 'rise' ? 1.8 : 1) - B.alt) * Math.min(1, dt * 3);
    // attacks
    const rage = B.hp < B.max * 0.5;
    if (B.phase !== 'open') { B.atkT -= dt; if (B.atkT <= 0 && !beam && !nova) { const r = Math.random(); if (B.phase === 'rise' || r < 0.42) atkSpikes(rage ? 5 : 3); else if (r < 0.72) atkNova(); else atkBeam(); B.atkT = rage ? 1.8 : 2.5; } }
    for (const s of tele) { s.t += dt; if (s.t >= s.max) { spikes.push({ x: s.x, y: s.y, r: s.r, t: 0 }); burst(s.x, s.y, WB_COL, 10, 70, 0.5, -60); sfx('crack2'); if (Math.hypot(P.x - s.x, P.y - s.y) < s.r && !(P.jz > 6)) hurt(Math.round(12 + P.lvl * 0.6), s.x, s.y); } }
    tele = tele.filter(s => s.t < s.max); for (const s of spikes) s.t += dt; spikes = spikes.filter(s => s.t < 0.8);
    if (nova) { nova.t += dt; nova.r = 20 + (nova.t / nova.max) * 170; const pd = Math.hypot(P.x - B.x, P.y - B.y); if (!nova.hit && Math.abs(pd - nova.r) < 9 && !(P.jz > 4)) { nova.hit = true; hurt(Math.round(10 + P.lvl * 0.5), B.x, B.y); } if (nova.t >= nova.max) nova = null; }
    if (beam) { beam.t += dt; if (beam.t > 0) { beam.a += beam.dir * 2.6 / beam.max * dt; beam.hitT -= dt; const pa = Math.atan2(P.y - B.y, P.x - B.x), off = Math.abs(Math.atan2(Math.sin(pa - beam.a), Math.cos(pa - beam.a))), pd = Math.hypot(P.x - B.x, P.y - B.y);
      if (off < 0.11 + 6 / Math.max(20, pd) && pd < 175 && beam.hitT <= 0) { beam.hitT = 0.6; hurt(Math.round(8 + P.lvl * 0.4), B.x, B.y); } } if (beam.t >= beam.max) beam = null; }
  }
  function win() {
    const b = B, secs = Math.round(now() - b.t0); B = null; tele = []; spikes = []; nova = null; beam = null; bar(false); music(null); nextAt = now() + 300;
    P.stats.wbKills = (P.stats.wbKills || 0) + 1; const best = P.stats.wbBest; if (!best || secs < best) P.stats.wbBest = secs;
    shake(1); stop(0.25); sfx('bossDie'); burst(b.x, b.y - 40, WB_COL, 40, 160, 0.9, -40); burst(b.x, b.y - 40, '#ffffff', 20, 120, 0.7, -20); for (let i = 0; i < 3; i++) ring(b.x, b.y, 50 + i * 40, i ? WB_COL : '#ffffff');
    coin(500, b.x, b.y - 30); coin(12, b.x, b.y - 46, 'essence'); glass(40); gainXP(300); relic(3, 'Aether Prism'); if (Math.random() < 0.5) setTimeout(() => relic(2, 'Aether Prism'), 1800);
    banner('WORLD BOSS DEFEATED', 'AETHER PRISM', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}${!best || secs < best ? ' · new best' : ''} · +$500 · +40 glass · 12 essence · relics`, 'clear', 4200); save();
  }
  // damage into the core: dazed it takes more, and during the pylon phase nothing gets through
  function absorb(e, n) { if (e.immune) return 0; return e.phase === 'open' ? Math.round(n * 1.4) : n; }
  const k = v => v / T;
  return {
    tick, absorb, sleep,
    get site() { return site; }, get fight() { return !!B; }, get hpK() { return B ? Math.max(0, B.hp / B.max) : 0; },
    get shieldInfo() { return B && B.shield ? B.shield : null; }, get phase() { return B ? B.phase : null; },
    get ready() { return now() >= nextAt; }, cool: () => Math.max(0, Math.ceil(nextAt - now())),
    view() { if (!site) return null; return { x: k(site.x), y: k(site.y), R: k(R), on: !!B, ready: now() >= nextAt, phase: B ? B.phase : 'sleep', alt: B ? B.alt : 1, el: B && B.shield ? B.shield.el : null, sk: B && B.shield ? B.shield.hp / B.shield.max : 0, hit: B ? B.hit : 0,
      tele: tele.map(s => ({ x: k(s.x), y: k(s.y), r: k(s.r), u: s.t / s.max })), spikes: spikes.map(s => ({ x: k(s.x), y: k(s.y), r: k(s.r), u: s.t / 0.8 })), nova: nova && { r: k(nova.r), u: nova.t / nova.max }, beam: beam && { a: beam.a, on: beam.t > 0, u: Math.max(0, beam.t) / beam.max },
      pylons: pylons.map(p => ({ x: k(p.x), y: k(p.y), dead: !!p.dead, hit: p.hit })) }; },
  };
}
