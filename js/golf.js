// The driving range: a tee in the meadow by the Sky Wheel. Eight balls a bucket. Each swing is two taps on one meter:
// the first sets power (the pink band is a pure strike), the second sets aim (the centre flies straight).
export function initGolf(api) {
  const { P, T, sfx, toast, banner, cash, save, gainXP, site } = api, BALLS = 8, FEE = 4, MAXT = 40, M = 5.5;
  const ui = document.createElement('div'); ui.id = 'golfUI'; ui.className = 'mgUI';
  ui.innerHTML = '<div class="hp-top"><b>DRIVING RANGE</b><span></span><small></small></div><div class="hp-msg"></div><div class="hp-meter"><i class="hp-zone"></i><i class="hp-sweet"></i><u></u></div><button class="hp-shoot" aria-label="Swing">POWER</button><button class="hp-quit">Done</button>';
  document.body.appendChild(ui);
  const eScore = ui.querySelector('.hp-top span'), eSub = ui.querySelector('.hp-top small'), eMsg = ui.querySelector('.hp-msg'), eZone = ui.querySelector('.hp-zone'), eSweet = ui.querySelector('.hp-sweet'), eMark = ui.querySelector('.hp-meter u'), eBtn = ui.querySelector('.hp-shoot');
  const St = () => (P.stats.golf ||= { n: 0, best: 0, long: 0 });
  let S = null, at = null, tryAt = 0, item = null; const NONE = [];
  function tee() { if (at) return at; const now = Date.now(); if (now < tryAt) return null; tryAt = now + 2500; at = site() || null; if (at) item = [{ id: 'tee', kind: 'tee', x: at.x, y: at.y, yaw: 0, shot: null, max: MAXT }]; return at; }
  const list = () => (tee() ? item : NONE);
  const near = () => { const a = tee(); return a && !S && Math.hypot(P.x / T - a.x, P.y / T - (a.y + 0.8)) < 2.6 ? a : null; };
  function band(mode) { if (mode === 'power') { eZone.style.left = '62%'; eZone.style.width = '30%'; eSweet.style.left = '80%'; eSweet.style.width = '9%'; } else { eZone.style.left = '32%'; eZone.style.width = '36%'; eSweet.style.left = '46%'; eSweet.style.width = '8%'; } eBtn.textContent = mode === 'power' ? 'POWER' : 'AIM'; }
  function hud() { eScore.textContent = Math.round(S.total) + ' m'; eSub.textContent = S.n >= BALLS ? 'Final' : `Ball ${Math.min(BALLS, S.n + 1)} of ${BALLS}${S.long ? ' · longest ' + Math.round(S.long) + ' m' : ''}`; }
  function start() { const a = tee(); if (!a || S) return; if ((P.inv.coin || 0) < FEE) { toast(`A bucket of balls is ${cash(FEE)}.`); sfx('deny'); return; } P.inv.coin -= FEE;
    S = { n: 0, total: 0, long: 0, pure: 0, mode: 'power', ph: 0, dir: 1, pw: 0, wait: 0, fb: null }; item[0].shot = null; band('power'); hud(); eMsg.className = 'hp-msg'; eMsg.textContent = 'Tap POWER in the pink band, then AIM in the centre'; ui.classList.add('on'); document.body.classList.add('hoops'); sfx('open'); }
  function end() { if (!S) return; const s = S, st = St(); S = null; item[0].shot = null; ui.classList.remove('on'); document.body.classList.remove('hoops'); if (!s.n) return;
    if (s.fb) { s.total += s.fb.m; s.long = Math.max(s.long, s.fb.m); if (s.fb.pure) s.pure++; } // a ball still in the air when you leave counts
    const pay = Math.round(s.total / 22 + s.pure * 5); st.n++; const rec = s.total > st.best; if (rec) st.best = Math.round(s.total); st.long = Math.max(st.long, Math.round(s.long)); if (pay) { P.inv.coin = (P.inv.coin || 0) + pay; gainXP(8 + Math.round(s.total / 60)); }
    banner('DRIVING RANGE', `${Math.round(s.total)} M`, `${pay ? '+' + cash(pay) + ' · ' : ''}longest ${Math.round(s.long)} m${s.pure ? ' · ' + s.pure + ' pure' : ''}${rec && s.n >= BALLS ? ' · new best' : ''}`, 'level', 3400); sfx(s.total > 900 ? 'quest' : 'coin'); save(); }
  function swing() { if (!S || S.wait > 0 || S.n >= BALLS) return;
    if (S.mode === 'power') { S.pw = S.ph; S.mode = 'aim'; S.ph = Math.random() < 0.5 ? 0 : 1; S.dir = S.ph ? -1 : 1; band('aim'); sfx('ui'); return; }
    const p = S.pw, pure = p >= 0.8 && p <= 0.89, k = p <= 0.89 ? 0.3 + p / 0.89 * 0.7 : 1 - (p - 0.89) * 5.5, off = (S.ph - 0.5) * 2, straight = Math.abs(off) < 0.08, tiles = Math.max(3, MAXT * k * (1 - Math.abs(off) * 0.35)), m = tiles * M;
    S.n++; item[0].shot = { t: 0, dist: tiles, side: off * tiles * 0.45, dur: 1.3 + tiles / 28 }; S.wait = item[0].shot.dur + 0.9; S.fb = { t: item[0].shot.dur, m, pure: pure && straight, off }; S.mode = 'power'; sfx('jump'); eMsg.textContent = ''; eBtn.textContent = '· · ·'; }
  function tick(dt) { if (!S) return; const a = at; if (P.dead || P.car || P.pk) { end(); return; } P.x = a.x * T; P.y = (a.y + 0.8) * T; P.vx = P.vy = 0; P.moving = false; P.angle = -Math.PI / 2; P.face = 'up';
    const sh = item[0].shot; if (sh) { sh.t += dt; if (sh.t > sh.dur + 0.8) item[0].shot = null; }
    if (S.fb) { S.fb.t -= dt; if (S.fb.t <= 0) { const f = S.fb; S.fb = null; S.total += f.m; S.long = Math.max(S.long, f.m); if (f.pure) S.pure++; eMsg.textContent = f.pure ? `PURE! ${Math.round(f.m)} m` : Math.abs(f.off) > 0.5 ? `${f.off > 0 ? 'Sliced' : 'Hooked'} · ${Math.round(f.m)} m` : `${Math.round(f.m)} m`; eMsg.className = 'hp-msg ' + (f.m > 150 ? 'good' : Math.abs(f.off) > 0.5 ? 'bad' : ''); sfx(f.pure ? 'quest' : 'coin'); hud(); } }
    if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0) { if (S.n >= BALLS) { end(); return; } band('power'); S.ph = 0; S.dir = 1; } return; }
    S.ph += S.dir * dt * (S.mode === 'power' ? 1.15 : 1.5); if (S.ph > 1) { S.ph = 1; S.dir = -1; } else if (S.ph < 0) { S.ph = 0; S.dir = 1; } eMark.style.left = S.ph * 100 + '%'; }
  eBtn.addEventListener('click', e => { e.stopPropagation(); swing(); });
  ui.querySelector('.hp-quit').addEventListener('click', e => { e.stopPropagation(); end(); });
  return { tick, start, near, swing, end, list, view: () => tee(), get on() { return !!S; }, get s() { return S; }, get state() { return St(); } };
}
