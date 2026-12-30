import {lineSeconds} from './line-time.js';
// Bonds: Sims-style relationships with the people of Aozora. Tap 💬 Socialize when you talk to someone and pick
// what to do: chat, tell a joke, pay a compliment, share a snack, a hug or a high five once you are friends, swap
// numbers, or hang out for an hour. Jokes and compliments can land or flop: your Charisma and your mood decide.
// Each person has a bond from Stranger up to Best Friend. Good friends sometimes have a gift for you; every best
// friend makes the city feel a bit more like home (XP +2% each, up to five).
const LV = [[-999, 'Not a fan', '#9aa4b8'], [0, 'Stranger', '#c9d2e4'], [10, 'Acquaintance', '#8fd3ff'], [30, 'Friend', '#5fe0c8'], [55, 'Good Friend', '#c99aff'], [80, 'Best Friend', '#ff6ad5']];
const ACTS = [
  ['tip', '🧭', 'Local tips', 'Learn a trick from a local.', 0, 1, [3,3]],
  ['story', '📖', 'First memories', 'Hear their side of the story.', 10, 1, [6,6]],
  ['train', '🏃', 'Train together', 'Energy −8, gain 12 XP.', 10, 1, [5,5]],
  ['music', '🎧', 'Share music', 'Trade songs. Fun +12.', 10, 1, [5,5]],
  ['dream', '✨', 'Future plans', 'Talk about life after the gates.', 30, 1, [8,8]],
  ['watch', '🌆', 'Take a walk', 'An hour together. Fun +20, 10 XP.', 30, 1, [9,9]],
  ['chat', '👋', 'Chat', 'Small talk. Always safe.', 0, 1, [4, 4]],
  ['joke', '😂', 'Tell a joke', 'Big if it lands.', 0, 0.55, [9, -5]],
  ['comp', '💐', 'Compliment', 'Say something nice.', 0, 0.65, [7, -3]],
  ['snack', '🍙', 'Share a snack', 'Costs one food item.', 0, 1, [10, 10]],
  ['five', '🙌', 'High five', 'Friends only.', 30, 0.9, [6, -2]],
  ['hug', '🫂', 'Hug', 'Good friends only.', 55, 0.92, [10, -4]],
  ['num', '📱', 'Swap numbers', 'They will text you.', 10, 1, [5, 5]],
  ['hang', '☕', 'Hang out', 'An hour together. Fun +30.', 30, 1, [14, 14]],
];
const SAY = {
  tip: ['Pin a place and follow the mint arrows. Clear it to see your quest again.', 'Don’t spend your whole paycheck on wheels. Keep dinner money.', 'A soft turn beats a last-second swerve. Try adjusting steering in Settings.'],
  story: ['I used to count the trains when I couldn’t sleep.', 'I got lost on my first shift. A stranger walked me all the way home.', 'The first person I met here handed me a snack before asking my name.'],
  train: ['Again! This time look where you want to land.', 'Good pace. I had to work to keep up.', 'That last lap was yours. Rematch tomorrow?'],
  music: ['Send me that chorus again. I almost have the words.', 'My turn. Listen for the bass after the second verse.', 'This belongs on a late-night drive.'],
  dream: ['I want a little shop with a window facing the park.', 'When this is over, I want to take the train to the last stop.', 'I want a full day where nobody needs rescuing.'],
  watch: ['We took the long way. I’m glad we did.', 'I never noticed how many different trees grow here.', 'Same route next time? I’ll bring lunch.'],
  chat: ['Busy day, huh?', 'The weather\'s been nice.', 'Have you tried Ramen Kaze?', 'Same as always. You?'],
  jokeY: ['Hahaha! Okay, that was good.', 'Pfft. I\'m stealing that.', 'You\'re funny, you know that?'], jokeN: ['…I don\'t get it.', 'Was that a joke?', 'Oof. Tough crowd, huh?'],
  compY: ['Aw, thank you!', 'You\'re sweet.', 'That made my day.'], compN: ['Um. Okay?', 'Smooth. Very smooth.', 'Do you say that to everyone?'],
  snack: ['For me? Thanks!', 'Ooh, my favourite.', 'You remembered I was hungry.'],
  fiveY: ['Yeah!', 'Up top!', 'Nice!'], fiveN: ['…left hanging.', 'Ha, missed!'],
  hugY: ['Aww. Needed that.', 'You give good hugs.'], hugN: ['Whoa, personal space!', 'Haha, maybe later.'],
  num: ['Text me any time!', 'Don\'t spam me, okay?'], hang: ['That was fun. Same time next week?', 'I lost track of time!'],
};
// The campaign shares the same bonds and rewards, told without the city's phones and trains.
const TALE_ACTS = {
  tip: ['Local advice', 'Learn something about the road.'], music: ['Share a song', 'Trade tunes. Fun +12.'],
  dream: ['Future plans', 'Talk about the days ahead.'],
  five: ['Clasp hands', 'Friends only.'], hang: ['Sit together', 'An hour together. Fun +30.'],
  joke: ['Tell a joke', 'A good laugh brings you closer.'],
};
const TALE_SAY = {
  fiveY: ['A friend on the road. That means something.', 'Till we meet again.', 'You can count on me.'],
  fiveN: ['Forgive me. My hands are sore.', 'Another time, perhaps.'],
  story: ['I used to count the lights across the water before I went to sleep.', 'I got lost on my first walk through the birches. A stranger walked me all the way home.', 'I remember the smell of bread before I remember a single face.'],
  tip: ['Fill your flask before the climb.', 'Keep a little back for supper. The road can wait.', 'If the mist comes down, stay by the lamps.'],
  train: ['Again! This time look where you want to land.', 'Good pace. I had to work to keep up.', 'That round was yours. Another tomorrow?'],
  music: ['Hum me that part again. I almost have the words.', 'My turn. Listen for the low note after the second verse.', 'That one belongs by a late fire.'],
  dream: ['I want a little room with a window facing the trees.', 'When this is over, I want to walk the old road to its end.', 'I want a full day where nobody needs rescuing.'],
  chat: ['Busy day, hm?', 'The weather has been kind.', 'Have you eaten?', 'Same as always. You?'],
};
const TALE_MEMORIES = {
  pell: ['I tied a pencil to my first ledger. Someone made off with the string.', 'A little stall by the crossing, with a dry corner for travellers.'],
  mei: ['My first stray was a little grey cat. I thought I’d tamed her. Then she brought me a mouse.', 'A warm stall for every animal that comes to my door.'],
  nettle: ['I served my first broth in a chipped cup. The customer came back with two friends.', 'A pot over the fire all night. Nobody should come off watch hungry.'],
  ilsa: ['My first duty was counting who had not come back. I still remember every name.', 'I want to teach a class that never has to hear the alarm bell.'],
  bram: ['I used to draw rooflines on the backs of old receipts.', 'A quiet place by the road. Somewhere friends can drop in.'],
};
const pick = a => a[(Math.random() * a.length) | 0];
export function initBonds(api) {
  const { P, sfx, toast, float, save, skill, charm, mood, life, food, gainXP } = api;
  const B = () => (P.stats.bonds ||= {});
  const rec = n => { const b = B(), k = n.id || n.name; return b[k] || (b[k] = { p: 0, d: -1, n: 0, num: 0, gift: -1, name: n.name }); };
  const lvOf = p => { let r = LV[0]; for (const L of LV) if (p >= L[0]) r = L; return r; };
  let el = null, who = null;
  const tale = () => !!api.tale?.();
  let remaining = 0;
  function tick(dt) {
    if (remaining<=0 || document.hidden) return;
    remaining -= dt;
    if (remaining<=0) {
      el.querySelector('.bdActs').inert = false;
      el.querySelector('[data-b="x"]').disabled = false;
    }
  }
  function sheet() { if (el) return el; el = document.createElement('div'); el.id = 'bondSheet'; document.body.appendChild(el);
    el.addEventListener('keydown', e => {
      if ((remaining>0 || e.repeat) && (e.code==='Space'||e.code==='Enter')) e.preventDefault();
    });
    el.addEventListener('click', e => { if (remaining>0) return; const b = e.target.closest('[data-b]'); if (!b) { if (e.target === el) close(); return; } if (b.dataset.b === 'x') close(); else act(b.dataset.b); });
    return el; }
  function open(n, msg) { who = n; api.onOpen && api.onOpen(); sheet(); n.cutTalk = 1; P.angle = Math.atan2(n.y - P.y, n.x - P.x); const r = rec(n); r.name = n.name; render(msg); el.classList.add('open'); sfx('ui');
    if (!P.stats.bondTip) { P.stats.bondTip = 1; toast(tale() ? 'Spend time together. Friendship opens new things to share.' : '💬 Build a bond: chat, joke, compliment. Friends unlock more, and good friends bring gifts.', 3600); } }
  function close() { remaining=0; if (el) el.classList.remove('open'); if (who) who.cutTalk = 0; who = null; }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function render(msg) {
    const n = who; if (!n || !el) return; const r = rec(n), L = lvOf(r.p), nxt = LV.find(q => q[0] > r.p), base = L[0] < 0 ? -40 : L[0], f = nxt ? (r.p - base) / (nxt[0] - base) : 1, left = 6 - (r.d === api.day() ? r.n : 0);
    el.innerHTML = `<div class="eatsCard bdCard" style="--c:${L[2]}"><div class="eatsTop"><b>${n.name}</b><small>${tale() ? api.role?.(n) || 'Neighbor' : n.role || 'Aozora local'} · ${L[1]}${r.num && !tale() ? ' · 📱' : ''}</small><button data-b="x" aria-label="Close">✕</button></div>
      <div class="bdBar"><span><s style="width:${Math.max(3, f * 100).toFixed(0)}%"></s></span><em>${L[1]}${nxt ? ` → ${nxt[1]}` : ' ♥'}</em></div>
      ${msg ? `<div class="bdSay"><b>${n.name}:</b> “${msg}”</div>` : ''}
      <div class="bdActs">${ACTS.filter(a => !tale() || a[0] !== 'num').map(([k, ic, name, about, need]) => { const [nm, how] = (tale() && TALE_ACTS[k]) || [name, about]; const lock = r.p < need || (k === 'num' && r.num) || (k === 'snack' && !food(false)); return `<button data-b="${k}" class="${lock ? 'lock' : ''}"><i>${ic}</i><b>${nm}</b><small>${lock && r.p < need ? `Needs ${lvOf(need)[1]}` : k === 'num' && r.num ? 'Already swapped' : k === 'snack' && !food(false) ? 'No food on you' : how}</small></button>`; }).join('')}</div>
      <div class="lfNote">${left > 0 ? `${left} more today before they need a break.` : 'They need a break. Come back tomorrow.'} Charisma ${api.lvl()} · mood helps.</div></div>`;
    remaining = lineSeconds(msg);
    if (remaining>0) {
      el.querySelector('.bdActs').inert = true;
      el.querySelector('[data-b="x"]').disabled = true;
    }
  }
  function act(k) {
    const n = who; if (!n) return; const A = ACTS.find(a => a[0] === k); if (!A || (tale() && k === 'num')) return; const r = rec(n), d = api.day();
    if (r.d !== d) { r.d = d; r.n = 0; } if (r.n >= 6) { sfx('deny'); render('I need a breather. Tomorrow?'); return; }
    if (r.p < A[4]) { sfx('deny'); return; } if (k === 'num' && r.num) return; if (k === 'snack' && !food(true)) { sfx('deny'); return; }
    const md = mood(), chance = Math.min(0.97, A[5] + api.lvl() * 0.04 + (md === 3 ? 0.1 : md === 0 ? -0.15 : 0) + (r.p >= 30 ? 0.1 : 0)), ok = Math.random() < chance, dv = ok ? A[6][0] : A[6][1], was = lvOf(r.p);
    r.p = Math.max(-40, Math.min(100, r.p + dv)); r.n++; skill('charm', ok ? 6 : 2);
    if (k === 'num') { r.num = 1; api.onNum && setTimeout(() => api.onNum(n), 2500); }
    if (k === 'hang') { const L2 = life(); L2.fun(30); L2.nrg(-10); api.passHour && api.passHour(); gainXP(15); }
    if (!tale()) float(n.x, n.y - 44, ok ?(k === 'joke' ? '😂' : k === 'comp' ? '😊' : k === 'hug' ? '🥰' : k === 'five' ? '🙌' : '💗') : (k === 'joke' ? '😐' : '😅'), ok ? '#ff6ad5' : '#c9d2e4', true);
    float(n.x + 10, n.y - 30, `${dv > 0 ? '+' : ''}${dv} ${tale() ? 'bond' : '💗'}`, dv > 0 ? (tale() ? '#e9cc9b' : '#ff9be3') : '#9aa4b8'); sfx(ok ? (dv >= 9 ? 'quest' : 'coin') : 'deny');
    const now = lvOf(r.p); if (now[0] > was[0]) { sfx('rank'); toast(`${tale() ? '' : '💗 '}You and ${n.name} are now ${now[1]}s!${now[1] === 'Good Friend' ? ' They might bring you gifts.' : now[1] === 'Best Friend' ? ` Best friends make ${tale() ? 'this place' : 'the city'} feel like home: XP +2%.` : ''}`, 3400); api.onLevel && api.onLevel(n, now[1]); }
    if (k === 'train') { life().nrg(-8); gainXP(12); }
    if (k === 'music') life().fun(12);
    if (k === 'watch') { life().fun(20); api.passHour?.(); gainXP(10); }
    const memories = {
      ilsa: ['My first assignment was counting missing personnel. I still remember every name.', 'I want to train a class that never has to hear a gate alarm.'],
      nettle: ['I served my first bowl in a chipped cup. The customer came back with two friends.', 'A second counter, open all night. Nobody should finish a shift hungry.'],
      kaji: ['I learned patience fixing the same broken hinge five times.', 'I’d like to teach apprentices. Somebody taught me.'],
      bram: ['I used to draw the skyline on the backs of delivery slips.', 'A quiet place near the tracks. Somewhere friends can drop in.']
    };
    const lines = (tale() && (TALE_SAY[k] || TALE_SAY[k + (ok ? 'Y' : 'N')])) || SAY[k] || SAY[k + (ok ? 'Y' : 'N')];
    const history = (r.topics ||= {});
    const index = history[k] || 0;
    const personal = ((tale() && TALE_MEMORIES[n.id]) || memories[n.id])?.[k === 'story' ? 0 : k === 'dream' ? 1 : -1];
    const line = personal && index === 0 ? personal : lines[index % lines.length];
    history[k] = index + 1;
    save(); render(line);
  }
  // good friends, once a day, have a little something for you when you say hi
  function greet(n) { const r = rec(n), d = api.day(); if (r.p >= 55 && r.gift !== d && Math.random() < 0.5) { r.gift = d; const c = 8 + ((Math.random() * 14) | 0); P.inv.coin = (P.inv.coin || 0) + c; float(n.x, n.y - 44, tale() ? `+${c} mon` : '🎁', tale() ? '#e9cc9b' : '#ff6ad5', true); toast(tale() ? `${n.name} has something for you: ${c} mon and a smile.` : `🎁 ${n.name} has something for you: $${c} and a smile.`, 2600); sfx('chest'); save(); } }
  function bonus(stat) { if (stat !== 'xp') return 0; let bf = 0; for (const r of Object.values(B())) if (r.p >= 80) bf++; return Math.min(5, bf) * 2; }
  function html() { const L = list().slice(0, 6); return `<div class="lfSec">${tale() ? '' : '💗 '}Bonds</div>${L.length ? `<div class="bdList">${L.map(r => `<div><b>${r.name}</b><span><s style="width:${Math.max(4, Math.min(100, (r.p + 40) / 1.4))}%"></s></span><em>${r.num && !tale() ? '📱 ' : ''}${r.lv[1]}</em></div>`).join('')}</div>` : `<div class="lfNote">Talk to people around town and choose ${tale() ? 'Spend time together' : '💬 Socialize'}.</div>`}`; }
  function list() { return Object.values(B()).filter(r => r.p !== 0 || r.num).sort((a, b) => b.p - a.p).map(r => ({ name: r.name, p: r.p, lv: lvOf(r.p), num: r.num })); }
  // conversations move the bond too: a nudge, with the same level-up moments as Socialize
  function bump(n, dv) { const r = rec(n), was = lvOf(r.p); r.name = n.name; r.p = Math.max(-40, Math.min(100, r.p + dv)); const now = lvOf(r.p);
    if (now[0] > was[0]) { sfx('rank'); toast(`${tale() ? '' : '💗 '}You and ${n.name} are now ${now[1]}s!`, 3000); api.onLevel && api.onLevel(n, now[1]); } save(); return r.p; }
  const pts = n => rec(n).p, lvl = n => lvOf(rec(n).p);
  return { tick, bump, pts, lvl, html, open, close, isOpen, greet, bonus, list, get focus() { return isOpen() ? who : null; } };
}
