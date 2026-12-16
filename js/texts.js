// Texts: the people you swapped numbers with text you. Small talk you can answer (warm, funny or dry), and now and
// then an invite: "meet me at Sakura Park before 18:00". Say yes and it drops a marker; turn up in time and they are
// there waiting, and the meetup is worth a lot more than a chat. Stand them up and they will tell you about it.
const TOPICS = {
  day: ['Check in', 'How’s your day going?', ['Slow morning. I made tea twice and forgot to drink it twice.', 'Just got a break. Tell me something good?', 'I managed to finish early! Might take the long way home.']],
  food: ['Food', 'What should we get for dinner?', ['Ramen with extra spring onions. No debate.', 'Something we can eat by the fountain. Bring napkins.', 'I’m leaning toward curry. Can you handle the spicy one?']],
  song: ['Music', 'What’s playing in your headphones?', ['That song you showed me. Third time today.', 'A live recording. You can hear a train right before the chorus.', 'Nothing yet. What would you put on for a night drive?']],
  secret: ['Confide', 'Tell me something most people don’t know.', ['I still have my first train ticket. It lives in my phone case.', 'Sometimes I practice introductions in the mirror.', 'I write down a good thing every night. Today it’s this conversation.']],
  plans: ['Meet up', 'Feel like meeting up today?', []]
};
const SMALL = [
  ['hey, it\'s {n}! saving your number 🌸', 0], ['was that you on the news earlier??', 0], ['the bus was late AGAIN', 0], ['what are you up to today?', 0],
  ['ok random question: ramen or curry?', 0], ['saw a cat that looked exactly like you lol', 0], ['it\'s so nice out today', 0], ['did you hear about the gate break? stay safe out there', 0],
  ['come by sometime, i\'ll make tea ☕', 30], ['thinking about that joke you told. still funny', 30], ['you\'re my favourite person to run into 💗', 55], ['i told everyone at work about you lol', 55],
  ['honestly the city feels less lonely with you in it', 80], ['best friend check-in: did you eat today? 🍙', 80],
  ['just saw someone do a perfect rooftop landing. please tell me that was you', 0],
  ['the vending machine gave me two drinks. finally, some luck', 0],
  ['what song would you put on for a midnight drive?', 0],
  ['there’s a tiny paw print in the pavement outside work', 0],
  ['I took the long route today and found a new lunch spot', 0],
  ['do you ever ride the train just to watch the city go by?', 0],
  ['my shift is over! I can finally sit down', 0],
  ['I tried making those rice balls. the shape needs work', 0],
  ['found a shortcut. it took ten minutes longer', 0],
  ['someone left flowers on the bench by the fountain', 0],
  ['if you had a day with no missions, where would you go?', 10],
  ['you know what we need? a day trip with no GPS', 10],
  ['I made a playlist for our next walk', 30],
  ['remember when we were too shy to swap numbers?', 30],
  ['I kept the seat next to me free in case you stopped by', 55],
  ['you’re still the first person I want to tell when something goes right', 80],
];
const INVITE = ['want to meet up at {p}? i\'ll be there till {h}', 'free later? come find me at {p} before {h} ☕', 'i\'m heading to {p}. join me? until {h} or so 🌸'];
const REPLY = [['warm', '💗', 'Aw, that\'s nice!', 3], ['fun', '😂', 'Send me a meme', 2], ['dry', '👍', 'k', -2]];
function replyOptions(message) {
  const choices = {
    food: ['Save me a seat!', 'Already did. By the window.', 'I’m bringing dessert.', 'I’ll take two, obviously.'],
    day: ['Proud of you.', 'That means a lot today.', 'Time for a break?', 'Five minutes. Then back to it.'],
    song: ['Send me the track.', 'I’ll put it on our playlist.', 'Turn it up!', 'The neighbors disagree 😂'],
    secret: ['Thanks for trusting me.', 'I knew I could tell you.', 'Our secret.', 'Deal. Pinky promise.']
  }[message.topic];
  return choices ? [['warm','💗',choices[0],3,choices[1]],['fun','💬',choices[2],2,choices[3]],['dry','👋','Talk later',0]] : REPLY;
}
const STOOD = ['you never showed up… 😤', 'waited for you. guess you were busy.', 'ok so i sat there alone. cool. cool cool.'];
const MET = ['You made it! 🌸', 'There you are!', 'Hey! I saved you a seat.'];
const pick = a => a[(Math.random() * a.length) | 0];
export function initTexts(api) {
  const { P, T, sfx, toast, save } = api;
  const S = () => (P.stats.texts ||= { th: {}, cd: 45, meet: null, un: {} });
  const now = () => api.abs(); // absolute game hours, never wraps
  const hh = h => `${String(Math.floor(h % 24)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  let cur = null, placedNpc = null;
  function push(id, m) { const s = S(), th = (s.th[id] ||= []); th.push(m); if (th.length > 48) th.splice(0, th.length - 48); }
  function incoming(id, name, m) { push(id, { ...m, t: now() }); const s = S(); s.un[id] = 1; api.badge(true); sfx('bell'); toast(`📱 ${name}: ${m.s.length > 46 ? m.s.slice(0, 44) + '…' : m.s}`, 3000); save(); }
  // swapping numbers starts the thread
  function first(n) { const id = n.id || n.name; if (S().th[id]) return; incoming(id, n.name, { s: SMALL[0][0].replace('{n}', n.name.split(' ').pop()) }); }
  function contacts() { const b = P.stats.bonds || {}; return Object.entries(b).filter(([, r]) => r.num).map(([id, r]) => ({ id, ...r })); }
  function tick(dt) {
    const s = S(); if (!tick.on) { tick.on = 1; api.badge(Object.keys(s.un).length > 0); } if (s.meet) meetTick(s.meet);
    if ((s.cd -= dt) > 0) return; if (api.busy()) { s.cd = 5; return; }
    s.cd = api.chatter() ? 32 + Math.random() * 46 : 70 + Math.random() * 90;
    const C = contacts().filter(c => c.p > -10 && !s.un[c.id] &&
      !(s.th[c.id]?.at(-1)?.inv?.until > now()) && s.meet?.id !== c.id); if (!C.length || api.busy()) return;
    const c = pick(C.length > 1 ? C.filter(q => q.id !== s.previous) : C), h = api.hour(), pl = api.places().filter(q => q.m && q.x != null);
    s.previous = c.id;
    if (!s.meet && c.p >= 10 && api.npcs().some(n => (n.id || n.name) === c.id) && h >= 8 && h <= 19 && pl.length && Math.random() < 0.4) {
      const q = pick(pl.slice(0, 6)), uh = Math.floor(h) + 3;
      incoming(c.id, c.name, { s: pick(INVITE).replace('{p}', q.name).replace('{h}', hh(uh)), inv: { p: q.name, ic: q.ic || '📍', x: q.x, y: q.y, until: now() + (uh - h), uh, f: api.floor() } });
    } else { const recent = (s.th[c.id] || []).slice(-10);
      const L = SMALL.slice(1).filter(([line,level]) => c.p >= level && !recent.some(m => m.s === line));
      incoming(c.id, c.name, { s: pick(L)[0] }); }
  }
  function bump(id, dv) { const r = (P.stats.bonds || {})[id]; if (!r) return; r.p = Math.max(-40, Math.min(100, r.p + dv)); }
  function startTopic(id, topic) {
    const c = contacts().find(q => q.id === id), spec = TOPICS[topic], s = S();
    if (!c || !spec || (topic === 'secret' && c.p < 30)) return;
    const last = s.th[id]?.at(-1);
    if (last?.inv && !last.rep && last.inv.until > now()) return;
    if (topic === 'plans') {
      if (s.meet || c.p < 10) return;
      if (!api.npcs().some(n => (n.id || n.name) === id)) return toast('They are on another floor.');
      const place = api.places().find(p => p.name === 'Sakura Park' && p.m > 8) || api.places().find(p => p.m > 8);
      if (!place) return toast('No meeting spot nearby.');
      const until = now() + 3;
      push(id, { me:1, s:spec[1] });
      push(id, { s:'Yes! How about ' + place.name + '?', t:now(), inv:{
        p:place.name, ic:place.ic, x:place.x, y:place.y, until, uh:api.hour()+3, f:api.floor()
      } });
    } else {
      const r = P.stats.bonds[id], turns = (r.calls ||= {});
      const i = turns[topic] || 0;
      turns[topic] = i+1;
      let answer = spec[2][i % spec[2].length];
      if (!i && topic === 'day' && id === 'ilsa') answer = 'Going over the gate reports. Don’t forget your check-in, rookie.';
      if (!i && topic === 'food' && id === 'nettle') answer = 'You know my answer. Your usual bowl is waiting at the counter.';
      if (!i && topic === 'song' && !r.topics?.music) answer = 'A station I found on the way home. We should trade songs sometime.';
      push(id, { me:1, s:spec[1] });
      push(id, { s:answer, topic, t:now() });
      if (r.textDay !== api.day()) { r.textDay = api.day(); bump(id,2); api.skill('charm',2); }
    }
    save();
  }
  function reply(id, k) {
    const th = S().th[id], last = th && th[th.length - 1]; if (!last || last.me || last.rep) return; last.rep = 1;
    if (last.inv) {
      if (k === 'yes' && (S().meet || last.inv.until <= now() || last.inv.f !== api.floor())) {
        last.rep = 0; toast('This meetup is unavailable. Check the time and floor.'); return;
      }
      if (k === 'yes') { const iv = last.inv; S().meet = { id, name: (P.stats.bonds[id] || {}).name || id, ...iv }; api.mark({ x: iv.x, y: iv.y, label: S().meet.name }); push(id, { me: 1, s: 'On my way! 🏃' }); toast(`📍 Meet ${S().meet.name} at ${iv.p} before ${hh(iv.uh)}. It's on your map.`, 3400); sfx('quest'); }
      else { push(id, { me: 1, s: 'Can\'t today, sorry!' }); push(id, { s: 'no worries, next time!', t: now() }); }
    } else {
      const R = replyOptions(last).find(r => r[0] === k);
      if (!R) return;
      const sent = { me:1, s:R[2] };
      push(id, sent); bump(id, R[3]); api.skill('charm', R[3] > 0 ? 3 : 1);
      setTimeout(() => {
        if (R[3] <= 0 || S().th[id]?.at(-1) !== sent) return;
        push(id, { s:R[4] || (k === 'fun' ? 'Okay, you win 😂' : 'You’re the best.'), t:now(), rep:1 });
        if (cur === id) api.refresh();
        save();
      }, 900);
    }
    save();
  }
  // the meetup: they are waiting at the spot; walk up to them
  function meetTick(m) {
    if (now() >= m.until) { const s = S(); s.meet = null; bump(m.id, -6); restore(); api.unmark(m.name); incoming(m.id, m.name, { s: pick(STOOD) }); return; }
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
      const pending = last?.inv && !last.rep && last.inv.until > now();
      const compose = !pending && c ? Object.entries(TOPICS).filter(([key]) =>
        (key !== 'secret' || c.p >= 30) && (key !== 'plans' || (!s.meet && c.p >= 10)))
        .map(([key,[label]]) => `<button data-tx="topic:${key}">${label}</button>`).join('') : '';
      const ask = last && (!last.inv || pending) && !last.me && !last.rep && (last.inv ? (s.meet ? '<button data-tx="no">Can’t today</button>' : `<button data-tx="yes" class="go">✅ I'm in</button><button data-tx="no">Can't today</button>`) : replyOptions(last).map(([k, ic, tx]) => `<button data-tx="${k}">${ic} ${tx}</button>`).join(''));
      return `<div class="txApp"><div class="txHead"><i style="--c:${c ? lvCol(c.p) : '#8fd3ff'}">${ini(c ? c.name : "?")}</i><b>${c ? c.name : 'Unknown'}<small>${c ? lvName(c.p) : ''}</small></b></div>
        <div class="txThread">${th.map(m => `<div class="txB${m.me ? ' me' : ''}">${esc(m.s)}${m.inv ? `<div class="txInv"><i>${m.inv.ic}</i><b>${esc(m.inv.p)}<small>Until ${hh(m.inv.uh)}${s.meet && s.meet.id === cur && s.meet.until === m.inv.until ? ' · on your map' : ''}</small></b></div>` : ''}</div>`).join('')}</div>
        ${compose ? `<div class="txCompose">${compose}</div>` : ''}
        ${ask ? `<div class="txAsk">${ask}</div>` : ''}</div>`; }
    if (!C.length) return '<div class="txApp"><div class="txEmpty">📱<b>No contacts yet</b><small>Socialize with someone until you\'re Acquaintances, then Swap numbers.</small></div></div>';
    const pw = api.partyWhy ? api.partyWhy() : 'x';
    return `<div class="txApp">${api.partyWhy ? `<button class="txParty${pw ? ' lock' : ''}" data-tx="party"><i>🎉</i><b>Throw a house party<small>${pw ? esc(pw) : 'Invite your contacts over. Snacks $20.'}</small></b></button>` : ''}${s.meet ? `<div class="txMeet">📍 Meeting <b>${esc(s.meet.name)}</b> at ${esc(s.meet.p)} before ${hh(s.meet.uh)}</div>` : ''}${C.sort((a, b) => ((s.th[b.id] || []).slice(-1)[0]?.t || 0) - ((s.th[a.id] || []).slice(-1)[0]?.t || 0)).map(c => { const th = s.th[c.id] || [], l = th[th.length - 1];
      return `<button class="txRow${s.un[c.id] ? ' un' : ''}" data-tx="open:${c.id}"><i style="--c:${lvCol(c.p)}">${ini(c.name)}</i><b>${esc(c.name)}<small>${l ? (l.me ? 'You: ' : '') + esc(l.s) : 'Say hi!'}</small></b><em>${lvName(c.p)}</em></button>`; }).join('')}</div>`;
  }
  function act(k) { if (k === 'party') { api.party(); return; } if (k === 'back') cur = null; else if (k.startsWith('open:')) cur = k.slice(5); else if (cur && k.startsWith('topic:')) startTopic(cur,k.slice(6)); else if (cur) reply(cur, k); sfx('ui'); }
  const LV = [[-999, 'Not a fan', '#9aa4b8'], [0, 'Stranger', '#c9d2e4'], [10, 'Acquaintance', '#8fd3ff'], [30, 'Friend', '#5fe0c8'], [55, 'Good Friend', '#c99aff'], [80, 'Best Friend', '#ff6ad5']];
  const lvOf = p => { let r = LV[0]; for (const L of LV) if (p >= L[0]) r = L; return r; }, lvCol = p => lvOf(p)[2], lvName = p => lvOf(p)[1];
  const ini = s => String(s).split(" ").pop()[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return { tick, first, view, act, reset: () => { cur = null; }, inThread: () => !!cur, unread: () => Object.keys(S().un).length > 0, get meet() { return S().meet; } };
}
