// House party, Sims style: from the Texts app, invite the friends whose numbers you have over to your place. Head
// home and they turn up one by one at the door, then dance around the living room. Walk up to each guest to mingle
// and keep the vibe going: fill the Vibe bar before the night is over for a great party. Everyone who came likes
// you a bit more, and a great party gets talked about on Chirp. Once a day; snacks cost $20.
const LINES = ['Love your place!', 'Who picked this song? Iconic.', 'Is there more cake?', 'Best party this year!', 'Okay, one more dance.', 'Your view is unreal.'];
const SPOTS = [[4.2, 6.6], [6.4, 7.6], [3.4, 8.2], [7.6, 6.2], [5.4, 8.8]];
const pick = a => a[(Math.random() * a.length) | 0];
export function initHouseParty(api) {
  const { P, T, sfx, toast, float, save, gainXP } = api;
  let pt = null, box = null;
  function guests() { const b = P.stats.bonds || {}; return Object.entries(b).filter(([, r]) => r.num && r.p >= 10).sort((a, c) => c[1].p - a[1].p).slice(0, 5); }
  function why() { if (!api.ownsHome()) return 'You need a place first. Homes are for sale around the city.'; if (P.stats.partyDay === api.day()) return 'One party a day. Your neighbours need sleep.'; if (!guests().length) return 'No one to invite yet. Swap numbers with an Acquaintance or better.'; if ((P.inv.coin || 0) < 20) return 'Snacks and drinks cost $20.'; if (pt) return 'Your party is already on.'; return ''; }
  function throwIt() {
    const w = why(); if (w) { toast(w, 2600); sfx('deny'); return false; }
    P.inv.coin -= 20; P.stats.partyDay = api.day(); const G = guests();
    pt = { t: 0, dur: 90, on: false, vibe: 0, g: G.map(([id, r], i) => ({ id, name: r.name, at: 1.5 + i * 2.6, in: false, cd: 0, n: null })) };
    toast(`🎉 Invites sent to ${G.map(g => g[1].name.split(' ').pop()).join(', ')}! Head home: they'll come when you're there.`, 3800); sfx('quest'); save(); return true;
  }
  function hud() {
    if (!box) { box = document.createElement('div'); box.id = 'hpBox'; document.body.appendChild(box); }
    if (!pt || !pt.on) { box.classList.remove('on'); return; }
    const inn = pt.g.filter(g => g.in).length, left = Math.max(0, pt.dur - pt.t);
    box.classList.add('on'); box.innerHTML = `<b>🎉 House Party</b><small>${inn}/${pt.g.length} here · ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')} · walk up to guests to mingle</small><span><s style="width:${Math.min(100, pt.vibe).toFixed(0)}%"></s></span><em>Vibe ${Math.min(100, pt.vibe) | 0}%</em>`;
  }
  function tick(dt) {
    if (!pt) return; const H = api.home();
    if (!H) { if (pt.on) end(); return; } // not home (yet)
    if (!pt.on) { pt.on = true; pt.ox = H.x; pt.oy = H.y; toast('🎶 Party time! Your friends are on their way up.', 2600); sfx('door'); }
    pt.t += dt; let inn = 0;
    pt.g.forEach((g, i) => {
      if (!g.in && pt.t >= g.at) { const n = api.npcs().find(q => (q.id || q.name) === g.id); if (n) { g.n = n; g.in = true; n._phx = n.x; n._phy = n.y; n._phhx = n.hx; n._phhy = n.hy; const s = SPOTS[i % SPOTS.length]; n.x = n.hx = (pt.ox + s[0]) * T; n.y = n.hy = (pt.oy + s[1]) * T; n.goal = null; n.party = 1; sfx('bell'); toast(`🚪 ${g.name} arrived!`, 1600); float(n.x, n.y - 44, '🎉', '#ff6ad5', true); } else g.in = 'gone'; }
      if (g.in === true) { inn++; const n = g.n; if ((g.cd -= dt) <= 0 && Math.hypot(P.x - n.x, P.y - n.y) < 34) { g.cd = 9; pt.vibe += 12; api.bump(g.id, 2); api.skill('charm', 3); float(n.x, n.y - 46, pick(LINES), '#ffffff'); float(n.x + 8, n.y - 30, '+vibe', '#ff9be3'); sfx('coin'); } }
    });
    pt.vibe += dt * inn * 0.35; hud();
    if (pt.t >= pt.dur || pt.vibe >= 100) end();
  }
  function end() {
    const q = pt; if (!q) return; pt = null; const came = q.g.filter(g => g.in === true), great = q.vibe >= 100;
    for (const g of came) { const n = g.n; n.party = 0; n.x = n._phx; n.y = n._phy; n.hx = n._phhx; n.hy = n._phhy; n.goal = null; api.bump(g.id, great ? 10 : 6); }
    hud();
    if (!q.on || !came.length) { toast('🎉 The party fizzled out. Be home when your guests arrive!', 2600); save(); return; }
    const L = api.life(); L.fun(great ? 50 : 30); L.nrg(-10); gainXP(great ? 40 : 20); api.skill('charm', great ? 25 : 12); sfx(great ? 'level' : 'quest');
    toast(great ? `🌟 Legendary party! ${came.length} friends, Fun +50, everyone likes you more.` : `🎉 Nice party. ${came.length} came by. Fun +30, bonds up.`, 3800);
    if (great) api.feed(came.map(g => g.name.split(' ').pop()).join(', ')); save();
  }
  return { throwIt, why, tick, end, get on() { return !!(pt && pt.on); }, get pending() { return !!pt; } };
}
