// Texts: the people you swapped numbers with text you. Small talk you can answer (warm, funny or dry), and now and
// then an invite: "meet me at Sakura Park before 18:00". Say yes and it drops a marker; turn up in time and they are
// there waiting, and the meetup is worth a lot more than a chat. Stand them up and they will tell you about it.
const SMALL = [
  ['hey, it\'s {n}! saving your number 🌸', 0], ['was that you on the news earlier??', 0], ['the bus was late AGAIN', 0], ['what are you up to today?', 0],
  ['ok random question: ramen or curry?', 0], ['saw a cat that looked exactly like you lol', 0], ['it\'s so nice out today', 0], ['did you hear about the gate break? stay safe out there', 0],
  ['come by sometime, i\'ll make tea ☕', 30], ['thinking about that joke you told. still funny', 30], ['you\'re my favourite person to run into 💗', 55], ['i told everyone at work about you lol', 55],
  ['honestly the city feels less lonely with you in it', 80], ['best friend check-in: did you eat today? 🍙', 80],
];
const INVITE = ['want to meet up at {p}? i\'ll be there till {h}', 'free later? come find me at {p} before {h} ☕', 'i\'m heading to {p}. join me? until {h} or so 🌸'];
const REPLY = [['warm', '💗', 'Aw, that\'s nice!', 3], ['fun', '😂', 'Send me a meme', 2], ['dry', '👍', 'k', -2]];
const STOOD = ['you never showed up… 😤', 'waited for you. guess you were busy.', 'ok so i sat there alone. cool. cool cool.'];
const MET = ['You made it! 🌸', 'There you are!', 'Hey! I saved you a seat.'];
const pick = a => a[(Math.random() * a.length) | 0];
export function initTexts(api) {
  const { P, T, sfx, toast, save } = api;
  const S = () => (P.stats.texts ||= { th: {}, cd: 45, meet: null, un: {} });
  const now = () => api.abs(); // absolute game hours, never wraps
  const hh = h => `${String(Math.floor(h % 24)).padStart(2, '0')}:00`;
  let cur = null, placedNpc = null;
  function push(id, m) { const s = S(), th = (s.th[id] ||= []); th.push(m); if (th.length > 24) th.splice(0, th.length - 24); }
  function incoming(id, name, m) { push(id, { ...m, t: now() }); const s = S(); s.un[id] = 1; api.badge(true); sfx('bell'); toast(`📱 ${name}: ${m.s.length > 46 ? m.s.slice(0, 44) + '…' : m.s}`, 3000); save(); }
  // swapping numbers starts the thread
  function first(n) { const id = n.id || n.name; if (S().th[id]) return; incoming(id, n.name, { s: SMALL[0][0].replace('{n}', n.name.split(' ').pop()) }); }
  function contacts() { const b = P.stats.bonds || {}; return Object.entries(b).filter(([, r]) => r.num).map(([id, r]) => ({ id, ...r })); }
  function tick(dt) {
    const s = S(); if (!tick.on) { tick.on = 1; api.badge(Object.keys(s.un).length > 0); } if (s.meet) meetTick(s.meet);
    if ((s.cd -= dt) > 0) return; s.cd = 70 + Math.random() * 90;
    const C = contacts().filter(c => c.p > -10); if (!C.length || api.busy()) return;
    const c = pick(C), h = api.hour(), pl = api.places().filter(q => q.m && q.x != null);
    if (!s.meet && c.p >= 10 && h >= 8 && h <= 19 && pl.length && Math.random() < 0.4) {
      const q = pick(pl.slice(0, 6)), uh = Math.floor(h) + 3;
      incoming(c.id, c.name, { s: pick(INVITE).replace('{p}', q.name).replace('{h}', hh(uh)), inv: { p: q.name, ic: q.ic || '📍', x: q.x, y: q.y, until: now() + (uh - h), uh, f: api.floor() } });
    } else { const L = SMALL.filter(l => c.p >= l[1]); incoming(c.id, c.name, { s: pick(L.slice(1))[0] }); }
  }
  function bump(id, dv) { const r = (P.stats.bonds || {})[id]; if (!r) return; r.p = Math.max(-40, Math.min(100, r.p + dv)); }
  function reply(id, k) {
    const th = S().th[id], last = th && th[th.length - 1]; if (!last || last.me || last.rep) return; last.rep = 1;
    if (last.inv) {
      if (k === 'yes') { const iv = last.inv; S().meet = { id, name: (P.stats.bonds[id] || {}).name || id, ...iv }; api.mark({ x: iv.x, y: iv.y, label: S().meet.name }); push(id, { me: 1, s: 'On my way! 🏃' }); toast(`📍 Meet ${S().meet.name} at ${iv.p} before ${hh(iv.uh)}. It's on your map.`, 3400); sfx('quest'); }
      else { push(id, { me: 1, s: 'Can\'t today, sorry!' }); push(id, { s: 'no worries, next time!', t: now() }); }
    } else { const R = REPLY.find(r => r[0] === k); if (!R) return; push(id, { me: 1, s: R[2] }); bump(id, R[3]); api.skill('charm', R[3] > 0 ? 3 : 1);
      setTimeout(() => { if (R[3] > 0) { push(id, { s: k === 'fun' ? pick(['lmaooo', 'hahaha ok you win 😂', 'i\'m crying']) : pick(['🥰', 'you\'re the best', 'hehe']), t: now() }); if (cur === id) api.refresh(); } save(); }, 900); }
    save();
  }
  // the meetup: they are waiting at the spot; walk up to them
  function meetTick(m) {
    if (now() > m.until) { const s = S(); s.meet = null; bump(m.id, -6); restore(); api.unmark(m.name); incoming(m.id, m.name, { s: pick(STOOD) }); return; }
    if (api.floor() !== m.f) return;
    const px = m.x * T, py = m.y * T, d = Math.hypot(P.x - px, P.y - py);
    if (!placedNpc && d < 14 * T) { const n = api.npcs().find(q => (q.id || q.name) === m.id); if (n) { placedNpc = n; n._mhx = n.hx; n._mhy = n.hy; n.hx = px + 10; n.hy = py + 6; n.x = n.hx; n.y = n.hy; n.goal = null; n.moving = false; } }
    if (placedNpc && Math.hypot(P.x - placedNpc.x, P.y - placedNpc.y) < 46 && !api.busy()) {
      const n = placedNpc; S().meet = null; api.unmark(m.name); bump(m.id, 10); api.life().fun(25); api.skill('charm', 12); api.gainXP(25); sfx('quest');
      toast(`☕ You met up with ${n.name} at ${m.p}. Bond +10, Fun +25.`, 3200); api.open(n, pick(MET)); setTimeout(restore, 20000); save();
    }
  }
  function restore() { const n = placedNpc; if (!n) return; if (n._mhx != null) { n.hx = n._mhx; n.hy = n._mhy; } n.goal = null; placedNpc = null; }
  // the phone app
  function view() {
    const s = S(), C = contacts();
    if (cur) { const c = C.find(q => q.id === cur); const th = s.th[cur] || [], last = th[th.length - 1]; delete s.un[cur]; api.badge(Object.keys(s.un).length > 0);
      const ask = last && !last.me && !last.rep && (last.inv ? (s.meet ? '' : `<button data-tx="yes" class="go">✅ I'm in</button><button data-tx="no">Can't today</button>`) : REPLY.map(([k, ic, tx]) => `<button data-tx="${k}">${ic} ${tx}</button>`).join(''));
      return `<div class="txApp"><div class="txHead"><i style="--c:${c ? lvCol(c.p) : '#8fd3ff'}">${ini(c ? c.name : "?")}</i><b>${c ? c.name : 'Unknown'}<small>${c ? lvName(c.p) : ''}</small></b></div>
        <div class="txThread">${th.map(m => `<div class="txB${m.me ? ' me' : ''}">${esc(m.s)}${m.inv ? `<div class="txInv"><i>${m.inv.ic}</i><b>${esc(m.inv.p)}<small>Until ${hh(m.inv.uh)}${s.meet && s.meet.id === cur && s.meet.until === m.inv.until ? ' · on your map' : ''}</small></b></div>` : ''}</div>`).join('')}</div>
        ${ask ? `<div class="txAsk">${ask}</div>` : ''}</div>`; }
    if (!C.length) return '<div class="txApp"><div class="txEmpty">📱<b>No contacts yet</b><small>Socialize with someone until you\'re Acquaintances, then Swap numbers.</small></div></div>';
    const pw = api.partyWhy ? api.partyWhy() : 'x';
    return `<div class="txApp">${api.partyWhy ? `<button class="txParty${pw ? ' lock' : ''}" data-tx="party"><i>🎉</i><b>Throw a house party<small>${pw ? esc(pw) : 'Invite your contacts over. Snacks $20.'}</small></b></button>` : ''}${s.meet ? `<div class="txMeet">📍 Meeting <b>${esc(s.meet.name)}</b> at ${esc(s.meet.p)} before ${hh(s.meet.uh)}</div>` : ''}${C.sort((a, b) => ((s.th[b.id] || []).slice(-1)[0]?.t || 0) - ((s.th[a.id] || []).slice(-1)[0]?.t || 0)).map(c => { const th = s.th[c.id] || [], l = th[th.length - 1];
      return `<button class="txRow${s.un[c.id] ? ' un' : ''}" data-tx="open:${c.id}"><i style="--c:${lvCol(c.p)}">${ini(c.name)}</i><b>${esc(c.name)}<small>${l ? (l.me ? 'You: ' : '') + esc(l.s) : 'Say hi!'}</small></b><em>${lvName(c.p)}</em></button>`; }).join('')}</div>`;
  }
  function act(k) { if (k === 'party') { api.party(); return; } if (k === 'back') cur = null; else if (k.startsWith('open:')) cur = k.slice(5); else if (cur) reply(cur, k); sfx('ui'); }
  const LV = [[-999, 'Not a fan', '#9aa4b8'], [0, 'Stranger', '#c9d2e4'], [10, 'Acquaintance', '#8fd3ff'], [30, 'Friend', '#5fe0c8'], [55, 'Good Friend', '#c99aff'], [80, 'Best Friend', '#ff6ad5']];
  const lvOf = p => { let r = LV[0]; for (const L of LV) if (p >= L[0]) r = L; return r; }, lvCol = p => lvOf(p)[2], lvName = p => lvOf(p)[1];
  const ini = s => String(s).split(" ").pop()[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return { tick, first, view, act, reset: () => { cur = null; }, inThread: () => !!cur, unread: () => Object.keys(S().un).length > 0, get meet() { return S().meet; } };
}
