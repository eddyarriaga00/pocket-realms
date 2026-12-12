// Falling stars: on clear nights a meteor comes down somewhere near you every so often and leaves a glowing fragment
// where it lands. Reach it before it fades for cash; one in six is a bright star worth far more.
export function initStars(api) {
  const { P, T, sfx, toast, banner, cash, save, gainXP, night, ok, land } = api, LIFE = 210, MAX = 3;
  const S = () => (P.stats.star ||= { n: 0, bright: 0 });
  let wait = 14, id = 0; const frags = [], falls = [], V = { frags, falls };
  function drop() { for (let k = 0; k < 24; k++) { const a = Math.random() * 6.283, d = 13 + Math.random() * 20, x = Math.floor(P.x / T + Math.cos(a) * d) + 0.5, y = Math.floor(P.y / T + Math.sin(a) * d) + 0.5; if (!land(x, y)) continue;
      falls.push({ id: ++id, x, y, t: 0, dur: 1.5, bright: Math.random() < 1 / 6, sx: (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 14), sz: -(10 + Math.random() * 16) }); sfx('sight'); return true; } return false; }
  function tick(dt) {
    for (let i = falls.length - 1; i >= 0; i--) { const f = falls[i]; f.t += dt; if (f.t >= f.dur) { falls.splice(i, 1); frags.push({ id: f.id, x: f.x, y: f.y, t: 0, bright: f.bright, flash: 0.5 }); sfx('shard'); toast(f.bright ? '☄️ A bright star came down nearby. It is on your map.' : '☄️ A star fell nearby. It is on your map.', 3200); } }
    const px = P.x / T, py = P.y / T;
    for (let i = frags.length - 1; i >= 0; i--) { const f = frags[i]; f.t += dt; f.flash = Math.max(0, f.flash - dt); if (f.t > LIFE || (!night() && f.t > 20)) { frags.splice(i, 1); continue; }
      if (Math.hypot(f.x - px, f.y - py) < 1.7 && !P.dead) { frags.splice(i, 1); const s = S(), pay = f.bright ? 180 + ((Math.random() * 60) | 0) : 30 + ((Math.random() * 45) | 0); s.n++; if (f.bright) s.bright++; P.inv.coin = (P.inv.coin || 0) + pay; gainXP(f.bright ? 40 : 12); sfx(f.bright ? 'quest' : 'coin');
        if (f.bright) banner('BRIGHT STAR', '+' + cash(pay), `${s.n} fallen star${s.n > 1 ? 's' : ''} collected`, 'level', 2600); else toast(`☄️ Star fragment: +${cash(pay)}`, 2200); save(); } }
    if (!ok() || !night()) { wait = Math.max(wait, 10); return; } wait -= dt; if (wait > 0) return; if (frags.length + falls.length >= MAX) { wait = 15; return; } wait = drop() ? 38 + Math.random() * 40 : 6; }
  return { tick, view: () => V, list: () => frags, get state() { return S(); }, force: () => { wait = 0; } };
}
