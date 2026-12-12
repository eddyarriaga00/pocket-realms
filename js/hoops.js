// Hoops: a basketball court in every town. Ten shots on a timing meter: stop the marker in the zone to score, dead
// centre for a swish. The zone shrinks and the marker speeds up as your streak grows. Baskets pay cash.
export function initHoops(api) {
  const { P, T, sfx, banner, cash, save, gainXP, roadside } = api, SHOTS = 10, DX = 0, DY = 4.0;
  const ui = document.createElement('div'); ui.id = 'hoopUI'; ui.className = 'mgUI';
  ui.innerHTML = '<div class="hp-top"><b>HOOPS</b><span></span><small></small></div><div class="hp-msg"></div><div class="hp-meter"><i class="hp-zone"></i><i class="hp-sweet"></i><u></u></div><button class="hp-shoot" aria-label="Shoot">SHOOT</button><button class="hp-quit">Done</button>';
  document.body.appendChild(ui);
  const eScore = ui.querySelector('.hp-top span'), eSub = ui.querySelector('.hp-top small'), eMsg = ui.querySelector('.hp-msg'), eZone = ui.querySelector('.hp-zone'), eSweet = ui.querySelector('.hp-sweet'), eMark = ui.querySelector('.hp-meter u');
  let S = null, list = null, key = null;
  const courts = () => { const R = roadside(); if (key !== R) { key = R; list = R.filter(q => q.kind === 'hoop'); } return list; };
  const near = () => { const px = P.x / T, py = P.y / T; for (const q of courts()) if (Math.hypot(px - q.x, py - (q.y + 2.5)) < 4.2) return q; return null; };
  function zone() { S.hw = Math.max(0.055, 0.14 - S.streak * 0.012); S.zc = S.hw + 0.04 + Math.random() * (1 - 2 * S.hw - 0.08); eZone.style.left = (S.zc - S.hw) * 100 + '%'; eZone.style.width = S.hw * 200 + '%'; eSweet.style.left = (S.zc - S.hw * 0.3) * 100 + '%'; eSweet.style.width = S.hw * 60 + '%'; }
  function hud() { eScore.textContent = `${S.made} / ${S.n}`; eSub.textContent = S.n >= SHOTS ? 'Final' : `Shot ${Math.min(SHOTS, S.n + 1)} of ${SHOTS}${S.streak > 1 ? ' · streak ' + S.streak : ''}`; }
  function start(q) { if (S) return; S = { q, n: 0, made: 0, streak: 0, top: 0, swish: 0, ph: Math.random(), dir: 1, wait: 0, fb: null, hw: 0.14, zc: 0.5 }; q.ball = null; zone(); hud(); eMsg.textContent = 'Tap SHOOT when the marker is in the zone'; ui.classList.add('on'); document.body.classList.add('hoops'); sfx('open'); }
  function end() { if (!S) return; const s = S, st = (P.stats.hoops ||= { n: 0, best: 0, made: 0 }); S = null; s.q.ball = null; ui.classList.remove('on'); document.body.classList.remove('hoops');
    if (!s.n) return; const pay = s.made * 6 + s.top * 4 + s.swish * 4; st.n++; st.made += s.made; const rec = s.made > st.best; if (rec) st.best = s.made; if (pay) { P.inv.coin = (P.inv.coin || 0) + pay; gainXP(8 + s.made * 3); }
    banner('HOOPS', `${s.made} OF ${s.n}`, `${pay ? '+' + cash(pay) + ' · ' : ''}best streak ${s.top}${s.swish ? ' · ' + s.swish + ' swish' + (s.swish > 1 ? 'es' : '') : ''}${rec && s.n >= SHOTS ? ' · new best' : ''}`, 'level', 3400); sfx(s.made >= 6 ? 'quest' : 'coin'); save(); }
  function shoot() { if (!S || S.wait > 0 || S.n >= SHOTS) return; const d = Math.abs(S.ph - S.zc), hit = d < S.hw, perfect = d < S.hw * 0.3; S.n++; S.q.ball = { t: 0, hit, dx: hit ? 0 : (S.ph > S.zc ? 0.42 : -0.42) }; S.wait = 1.5; S.fb = { t: 0.85, hit, perfect }; sfx('jump'); eMsg.textContent = ''; }
  function tick(dt) { if (!S) return; const q = S.q; if (P.dead || P.car || P.pk) { end(); return; } P.x = (q.x + DX) * T; P.y = (q.y + DY) * T; P.vx = P.vy = 0; P.moving = false; P.angle = -Math.PI / 2; P.face = 'up';
    if (q.ball) { q.ball.t += dt; if (q.ball.t > 1.7) q.ball = null; }
    if (S.fb) { S.fb.t -= dt; if (S.fb.t <= 0) { const f = S.fb; S.fb = null; if (f.hit) { S.made++; S.streak++; S.top = Math.max(S.top, S.streak); if (f.perfect) S.swish++; eMsg.textContent = f.perfect ? 'SWISH!' : S.streak > 2 ? `IN! ${S.streak} in a row` : 'IN!'; sfx(f.perfect ? 'quest' : 'coin'); } else { S.streak = 0; eMsg.textContent = 'Off the rim'; sfx('step'); } eMsg.className = 'hp-msg ' + (f.hit ? 'good' : 'bad'); hud(); } }
    if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0) { if (S.n >= SHOTS) { end(); return; } zone(); } return; }
    S.ph += S.dir * dt * (0.95 + S.n * 0.07 + S.streak * 0.05); if (S.ph > 1) { S.ph = 1; S.dir = -1; } else if (S.ph < 0) { S.ph = 0; S.dir = 1; } eMark.style.left = S.ph * 100 + '%'; }
  ui.querySelector('.hp-shoot').addEventListener('click', e => { e.stopPropagation(); shoot(); });
  ui.querySelector('.hp-quit').addEventListener('click', e => { e.stopPropagation(); end(); });
  return { tick, start, near, shoot, end, get on() { return !!S; }, get s() { return S; } };
}
