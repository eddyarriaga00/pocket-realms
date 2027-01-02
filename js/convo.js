import {pressGuard} from './eclipse/reading.js';
import {lineSeconds} from './line-time.js';
import {choiceLabel,replyLine,sayReply,spokenReply} from './eclipse/hero-reply.js';
// Conversations: real back-and-forth with anyone in Aozora. The camp folk have hand-written dialogue trees with their own
// stories, which open up as your bond grows (Friend, then Good Friend). Every stranger on the pavement can be stopped
// too: each has a name, a job, a mood and a memory of you, and the talk branches on what you say. Replies carry a tone
// (warm, playful, blunt, curious, flirty, rude). Some are Charisma checks with the odds shown, and they can land or flop.
// Things said can mark places on your map, pay out, start a coffee hangout, or start a street fight.
const TONE = { warm: ['💗', '#ff9be3'], fun: ['🎈', '#ff7aa8'], cool: ['🧊', '#8fd3ff'], ask: ['❓', '#c99aff'], flirt: ['🌸', '#ff6ad5'], rude: ['💢', '#ff5a7a'], go: ['📍', '#5fe0c8'], cash: ['💸', '#5fe0c8'], hang: ['☕', '#c9a3ff'], bye: ['🚪', '#9aa4b8'], fight: ['👊', '#ff5a7a'] };
const pick = a => a[(Math.random() * a.length) | 0];
const hs = (s, k) => { let h = 2166136261 ^ k; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };

/* ---------- rumours: the city talks about what is really going on in the game ---------- */
const RUMOURS = [
  ['An armoured van does a cash run through downtown. People say if you stop it, the back doors pop.', null],
  ['Crimson Fang have been hanging around the mid-block pavements. If one flashes a pink "!", hit first.', null],
  ['Café Hoshi is short-staffed. There\'s a STAFF sign by the counter if you want shifts.', 'Café'],
  ['Someone saw a cat stuck on a roof again. The fire brigade won\'t come for cats, apparently.', null],
  ['The Prism Core in the plaza hums at night. The tough crews go after it in groups.', null],
  ['There\'s free cash on the pavements if you look down once in a while. People drop everything here.', null],
  ['My cousin swears the stock app is rigged. Buy low, sell high, and never panic sell, he says.', null],
  ['The metro is faster than any cab. Five stations and they\'re never late.', null],
  ['A friend threw a house party last week. The neighbours still talk about it.', null],
  ['The Sakura Wash will make any car shine like new, even after a police chase.', null],
  ['The Academy library is open all night. Nobody checks who goes in.', 'Library'],
  ['If you\'re hurt, the hospital patches you up. Fast and cheap.', 'Hospital'],
];
/* ---------- the people on the pavement ---------- */
const FIRST = ['Haru', 'Rin', 'Sora', 'Kaito', 'Mio', 'Yuna', 'Ren', 'Aoi', 'Daichi', 'Hina', 'Riku', 'Emi', 'Sho', 'Nana', 'Kenta', 'Saki', 'Toma', 'Airi', 'Jun', 'Koharu', 'Leo', 'Mika', 'Noa', 'Ivy', 'Ezra', 'Zoe', 'Kai', 'Luna'];
const LAST = ['Aoki', 'Mori', 'Sato', 'Kuroda', 'Hayashi', 'Ishida', 'Nakano', 'Fujii', 'Ono', 'Takeda', 'Vance', 'Reyes', 'Park', 'Okafor'];
const ARCH = {
  student: { role: 'Academy student', job: "I'm at the Academy. Second year. Exams are eating me alive.", warm: "Right? Thanks. Nobody asks how we're doing.", cold: "Wow. Okay. Not everyone gets to be a wanderer with no homework.", joke: ["Hah! I'm putting that in my notes.", "…that's an old one. My teacher tells that one."], hobby: "I play Neon Beat on the bus. My high score is embarrassing.", tip: "The library's the best place to study. Reading there levels you up, I swear.", tough: 0 },
  office: { role: 'Office worker', job: "Spreadsheets. Twelve hours a day. I dream in cells.", warm: "You're sweet. My boss could learn a thing or two.", cold: "Says the person with no boss. Must be nice.", joke: ["Ha! Okay, I needed that today.", "…I'll laugh at that later. Maybe."], hobby: "I trade on the stock app during lunch. Don't tell anyone.", tip: "ATMs pay interest if you leave money in the bank overnight. Small, but it adds up.", tough: 0 },
  artist: { role: 'Street artist', job: "I paint walls. Legally, mostly. Look for the pink tags.", warm: "Finally, someone with taste.", cold: "Art isn't for everyone. Clearly.", joke: ["Hahaha, that's going on a wall.", "Hm. Abstract. Like your sense of humour."], hobby: "I spray tags all over downtown. There's a spot for yours too.", tip: "Spray paint tags around the city. Every one you find counts.", tough: 0 },
  streamer: { role: 'Streamer', job: "I stream. City walks, mostly. Say hi to chat!", warm: "Chat says you're nice. Chat is never wrong.", cold: "Chat is calling you mid. Just so you know.", joke: ["LOL. Clipping that.", "Chat didn't laugh. Sorry."], hobby: "I post everything on Chirp. Follow me, maybe?", tip: "Do something wild and it ends up on the Chirp feed. Everyone sees.", tough: 0 },
  nurse: { role: 'Nurse', job: "Night shifts at the hospital. Coffee is my blood type.", warm: "That's kind. We don't hear it often.", cold: "I'll remember that when you're on my table.", joke: ["Ha! Laughter is medicine, right?", "That joke needs urgent care."], hobby: "When I'm off I sleep. That's the whole hobby.", tip: "Eat real food. Snacks keep you going, but a proper meal does more.", tough: 0 },
  skater: { role: 'Skater', job: "I skate. That's it. That's the job.", warm: "Respect. You should try it.", cold: "Whatever, poser.", joke: ["Hah, sick.", "Bro. No."], hobby: "Kickflips off the plaza steps. Grind the rails at night when nobody yells.", tip: "Skateboards are way faster than walking. And grinds give you points.", tough: 1 },
  chef: { role: 'Line cook', job: "Line cook at a ramen place. Burns on every finger.", warm: "Thanks. Come by, I'll sneak you extra pork.", cold: "Cook your own dinner then.", joke: ["Hahaha. Okay, you're funny.", "Ugh. That one was overcooked."], hobby: "I cook at home too. Never get sick of it.", tip: "If you cook at home, get the timing right. A perfect dish fills you up for ages.", tough: 0 },
  retiree: { role: 'Retiree', job: "I'm retired. I watch the pigeons and judge the drivers.", warm: "What a polite young person. Rare these days.", cold: "In my day, we had manners.", joke: ["Ho ho! You're a funny one.", "Eh? Speak up, dear."], hobby: "Chess in the park. I've won forty games in a row.", tip: "Sit on a bench once in a while. The city's nicer slowly.", tough: 0 },
  courier: { role: 'Courier', job: "Courier. I run packages all over the city. Paid by the drop.", warm: "Cheers. Most people just sign and slam the door.", cold: "Yeah? Try running forty drops before lunch.", joke: ["Ha! Good one.", "Nope. Not landing."], hobby: "I race the buses. I always win.", tip: "The Jobs app has courier runs. Easy money if you're fast.", tough: 1 },
  idol: { role: 'Idol trainee', job: "I'm training to be an idol. Dance at six, vocals at nine.", warm: "Eee, thank you! I'll remember you when I'm famous.", cold: "…my manager says ignore haters. So.", joke: ["Hehe! That's cute.", "Um. Was that a joke?"], hobby: "Dancing. All the time. Even at crosswalks.", tip: "Music makes everything better. Turn the car radio up.", tough: 0 },
  punk: { role: 'Local tough', job: "What I do is none of your business.", warm: "…huh. Thanks, I guess.", cold: "Say that again. I dare you.", joke: ["Heh. Fine. That's funny.", "Are you laughing at me?"], hobby: "Hanging around. Watching people like you.", tip: "Crimson Fang run the mid-blocks. Don't stare at them.", tough: 2 },
};
const AKEYS = Object.keys(ARCH);
const MOOD = { sunny: ["Oh, hi! Nice day, isn't it?", "Hey there! What's up?", "Hi! Do I know you?"], tired: ["Mm? Oh. Hi.", "Sorry, I'm half asleep. What's up?", "Long day. Hi."], busy: ["Make it quick, I'm late.", "Hey. I've got like a minute.", "Yes? I'm in a hurry."] };

export function initConvo(api) {
  const { P, sfx, toast, float, save, gainXP } = api;
  const S = () => (P.stats.cv ||= {});
  let el = null, cur = null; // cur: { who, kind: 'npc' | 'ped', w, tree, node, me, f }
  const tale = () => !!api.tale?.();
  const mem = id => {
    const r = S()[id] ||= { met: 0, d: -1 };
    r.used ||= {};
    r.f ||= {};
    return r;
  };
  /* ---------- the sheet ---------- */
  function sheet() { if (el) return el; el = document.createElement('div'); el.id = 'cvSheet'; document.body.appendChild(el);
    pressGuard(el, () => !typing && !reply, e => !!reply && (e.target === el || e.target.closest('[data-cv="x"]')));
    el.addEventListener('keydown', e => {
      if ((typing || e.repeat) && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault();
    });
    el.addEventListener('click', e => {
      if (typing) return;
      const b = e.target.closest('[data-cv]');
      if (e.target === el || b?.dataset.cv === 'x') close();
      else if (b) choose(+b.dataset.cv);
    });
    return el;
  }
  // Share the game's foreground clock. Leaving the app never spends a reply.
  let typing = null, reply = null;
  const hush = () => { reply?.cancel(); reply = null; };
  function type(node, s) {
    const end = cur.node === '__end';
    const i = api.instant() ? s.length : 0;
    typing = {node, s, i, end, left: Math.max(end ? 1.4 : 0, lineSeconds(s))};
    node.textContent = s.slice(0,i);
    el.querySelector('.cvOpts').inert = true;
    el.querySelector('[data-cv="x"]').disabled = true;
  }
  function tick(dt) {
    reply?.tick(dt);
    const t = typing;
    if (!t || document.hidden) return;
    const before = Math.floor(t.i);
    t.i = Math.min(t.s.length, t.i + dt * 52);
    if (Math.floor(t.i) !== before) {
      t.node.textContent = t.s.slice(0,t.i);
      if (Math.floor(t.i/6) !== Math.floor(before/6)) api.blip?.();
    }
    t.left -= dt;
    if (t.left > 0 || t.i < t.s.length) return;
    typing = null;
    if (t.end) return close();
    const opts = el.querySelector('.cvOpts');
    opts.inert = false;
    opts.classList.add('in');
    el.querySelector('[data-cv="x"]').disabled = false;
  }
  const chance = o => { const L = api.lvl(), md = api.mood(), b = cur.who ? pts() : 0; return Math.max(0.08, Math.min(0.95, (o.chk || 0.5) + L * 0.05 + (md === 3 ? 0.1 : md === 0 ? -0.12 : 0) + (b >= 30 ? 0.1 : b < 0 ? -0.1 : 0))); };
  const pts = () => api.bond ? api.bond.pts(cur.who) : 0;
  function render(said, res) {
    const c = cur, nd = c.tree[c.node]; if (!nd) { close(); return; }
    const line = typeof nd.s === 'function' ? nd.s(c) : nd.s; c.opts = (nd.o || []).filter(o => !o.need || o.need(c)).filter(o => !o.once || !c.f.f[o.once]); if (c.opts.length > 7) { const by = c.opts.find(o => o.t === 'bye'); c.opts = c.opts.filter(o => o !== by).slice(0, by ? 6 : 7).concat(by ? [by] : []); }
    if (!c.opts.length) c.opts = [{ t: 'bye', l: 'See you around.', go: null }];
    // Keep the button, reply turn and the transcript after the NPC responds in sync.
    c.labels = c.opts.map(o => {
      const label = typeof o.l === 'function' ? o.l(c) : o.l;
      return tale() ? choiceLabel(label, P.look?.avatar) : label;
    });
    const L = api.bond ? api.bond.lvl(c.who) : [0, 'Stranger', '#c9d2e4'], p = pts(), f = Math.max(4, Math.min(100, (p + 40) / 1.4));
    el.innerHTML = `<div class="cvCard" style="--c:${L[2]}"><div class="cvTop"><canvas class="cvFace" width="96" height="96"></canvas><div class="cvWho"><b>${c.who.name}</b><small>${c.role} · ${L[1]}</small><span class="cvBar"><s style="width:${f.toFixed(0)}%"></s></span></div><button data-cv="x" aria-label="Close">✕</button></div>
      ${said ? `<div class="cvMe"><span>${said}</span></div>` : ''}${res ? `<div class="cvRes ${res[0] ? 'ok' : 'no'}">${res[1]}</div>` : ''}
      <div class="cvThem"><b>${c.kind === 'ped' ? c.who.name.split(' ')[0] : c.who.name}</b><p></p></div>
      <div class="cvOpts">${c.opts.map((o, i) => { const T = TONE[o.t] || TONE.ask, ch = o.chk ? Math.round(chance(o) * 100) : 0; return `<button data-cv="${i}" style="--t:${T[1]}"><i>${T[0]}</i><span>${c.labels[i]}</span>${o.chk ? `<em>Charm ${ch}%</em>` : o.tag ? `<em>${o.tag}</em>` : ''}</button>`; }).join('')}</div></div>`;
    api.portrait(el.querySelector('.cvFace'), c);
    type(el.querySelector('.cvThem p'), line);
  }
  function choose(i) {
    const c = cur; if (!c || typing || reply) return; const o = c.opts && c.opts[i]; if (!o) return;
    const said = c.labels[i];
    // Story talks are voiced. The city's Classic chats stay as they were.
    const line = tale() && (typeof o.l === 'string' && replyLine(o.l) ? spokenReply(o.l, P.look?.avatar) : replyLine(said));
    if (!line) return answer(c, o, i, said);
    el.querySelector('.cvOpts').innerHTML = '';
    el.querySelector('.cvMe')?.remove();
    el.querySelector('.cvTop').insertAdjacentHTML('afterend', `<div class="cvMe"><span><b>You</b> <data>${line}</data></span></div>`);
    reply = sayReply(line, { words: el.querySelector('.cvMe data'), manual: true, alive: () => cur === c && isOpen(), done: () => { reply = null; answer(c, o, i, line); } });
  }
  function answer(c, o, i, said) {
    let go = o.go, res = null;
    if (o.once) c.f.f[o.once] = 1;
    if (o.chk) { const ok = Math.random() < chance(o); go = ok ? o.ok : o.no; res = [ok, ok ? '✓ Charm check passed' : '✗ Charm check failed']; api.skill('charm', ok ? 6 : 2); sfx(ok ? 'coin' : 'deny'); }
    const day = api.day(), key = c.node + ':' + i; if (c.f.d !== day) { c.f.d = day; c.f.used = {}; }
    let b = o.b || 0; if (res) b = res[0] ? (o.bY || 6) : (o.bN || -3);
    if (b && api.bond) { if (b > 0 && c.f.used[key]) b = 0; else c.f.used[key] = 1; if (b) { api.bond.bump(c.who, b); float(c.who.x, c.who.y - 40, `${b > 0 ? '+' : ''}${b} ${tale() ? 'bond' : '💗'}`, b > 0 ? (tale() ? '#e9cc9b' : '#ff9be3') : '#9aa4b8'); } }
    if (o.fx) { const r = o.fx(c); if (r === false) return; if (typeof r === 'string') go = r; }
    // Credit a promised gift on the choice that sets the story flag.
    // Closing the reply, retyping it or reopening a save cannot grant it again.
    c.tree[go]?.give?.();
    save();
    if (go === null || go === undefined) { const bye = o.end || (o.t === 'bye' ? pick(['See you.', 'Take care!', 'Bye now.', 'Later!']) : null); if (bye) { render0(said, bye); } else close(); return; }
    c.node = go; sfx('ui'); render(said, res);
  }
  function render0(said, line) { const c = cur; c.tree.__end = { s: line, o: [] }; c.node = '__end'; render(said); el.querySelector('.cvOpts').innerHTML = ''; }
  function close() { hush(); if (el) el.classList.remove('open'); typing = null; if (cur) { if (cur.w) { cur.w.talk = 0; cur.w.pause = 0.8; } if (cur.who) cur.who.cutTalk = 0; } cur = null; }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function start(c) { api.onOpen && api.onOpen(); sheet(); hush(); cur = c; c.f = mem(c.id); const first = !c.f.met; c.first = first; c.f.met = (c.f.met || 0) + 1; c.node = c.tree.start(c); el.classList.add('open'); render(); sfx('ui');
    if (!P.stats.cvTip) { P.stats.cvTip = 1; toast((tale() ? '' : '💬 ') + 'Pick what to say. Tones change how people feel about you, and "Charm" replies are checks you can fail.', 4200); } }

  /* ---------- the camp folk ---------- */
  function open(n) { if (!n) return; n.cutTalk = 1; const trees = tale() ? CAMP : NAMED; const tr = (trees[n.id] || trees.local)(n); start({ id: n.id, who: n, kind: 'npc', role: tale() ? api.role(n) : n.role || 'Local', tree: tr }); }
  /* ---------- a stranger on the pavement ---------- */
  function person(w, i) { const h = k => hs('ped' + i, k);
    const nm = FIRST[(h(1) * FIRST.length) | 0] + ' ' + LAST[(h(2) * LAST.length) | 0], ak = h(9) < 0.08 ? 'punk' : AKEYS.filter(k => k !== 'punk')[(h(3) * (AKEYS.length - 1)) | 0];
    w.who ||= { id: 'ped' + i, name: nm, role: ARCH[ak].role, ak, x: 0, y: 0, look: w.look }; return w.who; }
  function openPed(w, i) { const who = person(w, i); who.x = w.x * api.T; who.y = w.z * api.T; w.talk = 1; w.pause = 1e9;
    const moods = ['sunny', 'sunny', 'tired', 'busy'], md = moods[(hs(who.id, (api.day() * 7) | 0) * moods.length) | 0];
    start({ id: who.id, who, w, kind: 'ped', role: who.role, tree: pedTree(who, ARCH[who.ak], md) }); }
  /* ---------- shared topics ---------- */
  const rumour = (c, back) => ({ s: cc => { cc.rm = pick(RUMOURS); return cc.rm[0]; }, o: [
    { t: 'go', l: 'Can you mark that for me?', need: cc => !!cc.rm[1] && !!api.place(cc.rm[1]), fx: cc => { const p = api.place(cc.rm[1]); api.mark({ x: p.x, y: p.y, label: p.name }); toast(`${tale() ? "" : "📍 "}${p.name} marked on your map.`, 2200); sfx('quest'); }, go: back },
    { t: 'ask', l: 'Heard anything else?', go: 'rumour2' },
    { t: 'warm', l: 'Thanks, good to know.', b: 2, go: back }] });
  const dirs = back => ({ s: cc => { cc.pl = api.places().filter(p => p.m);
      if (tale()) {
        cc.pl = cc.pl.slice(0, 3);
        return cc.pl.length ? 'Let me mark your map. Which way are you headed?' : 'I haven’t walked this stretch myself.';
      }
      cc.pl = cc.pl.sort(() => Math.random() - 0.5).slice(0, 3); return cc.pl.length ? `Depends what you need. ${cc.pl.map(p => p.name).join(', ')}… all close-ish.` : "Honestly? I just walk until I find something."; },
    o: [0, 1, 2].map(k => ({ t: 'go', l: cc => cc.pl[k] ? `Mark ${cc.pl[k].name} · ${cc.pl[k].m} m` : '', need: cc => !!cc.pl[k], tag: 'Map', fx: cc => { const p = cc.pl[k]; api.mark({ x: p.x, y: p.y, label: p.name }); toast(`${tale() ? "" : "📍 "}${p.name} marked on your map.`, 2200); sfx('quest'); }, go: back }))
      .concat([{ t: 'warm', l: 'Never mind, thanks.', go: back }]) });
  const reward = (k, v, msg) => () => { if (k === 'coin') P.inv.coin = (P.inv.coin || 0) + v; else P.inv[k] = (P.inv[k] || 0) + v; api.inv(); sfx('chest'); toast(msg, 3000); };
  /* ---------- the pavement tree: built from who they are and how their day is going ---------- */
  function pedTree(who, A, md) {
    const tough = A.tough, hub = { s: c => pick(["Anything else?", "So, what else?", "Mm-hm. And?", "Anything else on your mind?"]), o: null };
    const T = {
      start: c => (c.f.met > 1 ? 'again' : 'hi'),
      hi: { s: c => pick(MOOD[md]) + (md === 'busy' ? '' : ` I'm ${who.name.split(' ')[0]}.`), o: null },
      again: { s: c => pick([`Oh, it's you again! ${P.name}, right?`, `Hey, ${P.name}! Small city.`, `${P.name}! Back for more of my wisdom?`]) + (md === 'tired' ? ' Sorry, I\'m wiped.' : ''), o: null },
      hub,
      job: { s: A.job, o: [{ t: 'warm', l: 'That sounds really cool.', b: 4, go: 'jobW' }, { t: 'fun', l: 'Tell a joke about it', chk: 0.5, bY: 7, bN: -3, ok: 'jobJY', no: 'jobJN' }, { t: 'cool', l: 'Sounds boring.', b: -5, go: 'jobC' }, { t: 'ask', l: 'What do you do for fun?', go: 'hobby' }] },
      jobW: { s: A.warm, o: null }, jobC: { s: A.cold, o: null }, jobJY: { s: A.joke[0], o: null }, jobJN: { s: A.joke[1], o: null },
      hobby: { s: A.hobby, o: [{ t: 'warm', l: 'I\'d love to try that.', b: 3, go: 'tipQ' }, { t: 'ask', l: 'Any tips for someone new?', go: 'tip' }, { t: 'cool', l: 'Huh. Okay.', go: 'hub' }] },
      tipQ: { s: "Yeah? Then here's a tip from me.", o: [{ t: 'ask', l: 'Go on.', go: 'tip' }] },
      tip: { s: A.tip, o: [{ t: 'warm', l: 'Thanks, I\'ll remember that.', b: 2, fx: () => gainXP(5), go: 'hub' }] },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      comp: { s: "Oh? What about me?", o: [{ t: 'flirt', l: 'Your style is honestly amazing.', chk: 0.55, bY: 7, bN: -2, ok: 'compY', no: 'compN' }, { t: 'warm', l: 'You just seem really nice.', b: 3, go: 'compW' }, { t: 'cool', l: 'Forget it.', go: 'hub' }] },
      compY: { s: c => pick(["Stop it! …No, keep going.", "Aw. You just made my whole week.", "Ha! You're smooth. I like that."]), o: null },
      compN: { s: c => pick(["Um. Thanks? That was a lot.", "Do you say that to everyone on this street?", "Okay, that was a bit weird."]), o: null },
      compW: { s: "That's sweet of you to say.", o: null },
      cash: { s: c => tough ? "You're asking ME for money? Bold." : md === 'busy' ? "I really don't have time for this." : "Money? Hm. Why?", o: [
        { t: 'warm', l: 'I\'m new here and broke. Anything helps.', chk: 0.4, bY: 1, bN: -2, ok: 'cashY', no: 'cashN' },
        { t: 'fun', l: 'Investment opportunity. In me.', chk: 0.3, bY: 3, bN: -2, ok: 'cashY', no: 'cashN' },
        { t: 'cool', l: 'Never mind.', go: 'hub' }] },
      cashY: { s: c => { const v = 5 + ((Math.random() * 16) | 0); c.got = v; P.inv.coin = (P.inv.coin || 0) + v; api.inv(); sfx('coin'); float(P.x, P.y - 40, `+$${v}`, '#5fe0c8'); return pick([`Here, $${v}. Pay it forward.`, `Fine. $${v}. Don't spend it on vapes.`, `Ha, okay. $${v}, for the pitch alone.`]); }, o: null },
      cashN: { s: c => pick(["Nice try.", "Ask someone else, please.", "I'm saving for rent myself."]), o: null },
      hang: { s: "Coffee? …Sure, why not. Just one.", o: [{ t: 'hang', l: 'My treat. ($8)', tag: '1 hour', need: () => (P.inv.coin || 0) >= 8, fx: c => { P.inv.coin -= 8; api.inv(); api.hang(c.who); c.f.f.coffee = api.day(); }, go: 'hangD' }, { t: 'cool', l: 'Actually, maybe another time.', go: 'hub' }] },
      hangD: { s: c => pick([`That was nice. ${A.hobby.split('.')[0]}, by the way. Remember that.`, "I didn't expect to talk that long! Let's do that again.", "Thanks for the coffee. You're alright, you know."]), o: null },
      rude: tough ? { s: A.cold, o: [{ t: 'bye', l: 'My bad. Forget it.', b: -2, end: 'Yeah. Walk away.', go: null }, { t: 'fight', l: 'Yeah? What are you gonna do?', tag: 'Fight', fx: c => api.fight(c), go: null, end: tough > 1 ? 'Boys! Over here!' : 'Alright. Let\'s go.' }] }
        : { s: pick(["Excuse me?! Rude.", "Wow. Have a nice day too.", "Who even says that?"]), o: [{ t: 'warm', l: 'Sorry, bad day. I didn\'t mean it.', chk: 0.55, bY: 2, bN: -2, ok: 'sorryY', no: 'sorryN' }, { t: 'rude', l: 'You heard me.', b: -6, end: 'Unbelievable.', go: null }] },
      sorryY: { s: "…Okay. We all have those. Apology accepted.", o: null }, sorryN: { s: "Yeah, sure you didn't.", o: [{ t: 'bye', l: 'Okay. Bye.', go: null }] },
    };
    const main = [
      { t: 'ask', l: 'So what do you do?', go: 'job', once: null },
      { t: 'ask', l: 'Heard anything interesting lately?', go: 'rumour' },
      { t: 'go', l: 'Know anywhere good around here?', go: 'dirs' },
      { t: 'flirt', l: 'Can I say something?', go: 'comp', need: c => md !== 'busy' },
      { t: 'hang', l: 'Want to grab a coffee?', go: 'hang', need: c => pts() >= 12 && c.f.f.coffee !== api.day() && !tough },
      { t: 'ask', l: 'Something else…', go: 'more' },
      { t: 'bye', l: 'Catch you later.', go: null },
    ];
    T.more = { s: c => pick(["Hm? What is it?", "Go on…", "Yes?"]), o: [
      { t: 'cash', l: 'Could you spare a little cash?', go: 'cash', need: c => c.f.f.cash !== api.day(), fx: c => { c.f.f.cash = api.day(); } },
      { t: 'rude', l: 'Watch where you\'re walking.', go: 'rude', need: () => !api.busyFight() },
      { t: 'ask', l: 'What do you think of me?', go: 'think' },
      { t: 'ask', l: 'Never mind.', go: 'hub' }] };
    T.think = { s: c => { const p = pts(); return p >= 30 ? pick(["Honestly? You're one of my favourite people in this city.", "You're good people. Don't let anyone tell you otherwise."]) : p >= 10 ? pick(["You're alright. Kind of growing on me.", "I like talking to you. Weird, but true."]) : p < 0 ? pick(["Honestly? Not a fan.", "You've been kind of rude, so…"]) : pick(["I barely know you!", "Ask me again in a week."]); }, o: [{ t: 'warm', l: 'Fair enough.', go: 'hub' }, { t: 'bye', l: 'See you around.', go: null }] };
    T.hi.o = T.again.o = hub.o = main;
    for (const k of ['jobW', 'jobC', 'jobJY', 'jobJN', 'compY', 'compN', 'compW', 'cashY', 'cashN', 'hangD', 'sorryY']) T[k].o = [{ t: 'ask', l: 'Anyway…', go: 'hub' }, { t: 'bye', l: 'I should go. See you!', go: null }];
    if (md === 'busy') { T.hi.o = T.again.o = main.filter(o => o.t !== 'flirt' && o.t !== 'hang'); }
    return T;
  }
  /* ---------- the camp folk: written by hand ---------- */
  const hub = (n, extra) => [...extra, { t: 'ask', l: 'Heard anything around town?', go: 'rumour' }, { t: 'go', l: 'Where should I go next?', go: 'dirs' }, { t: 'bye', l: 'I\'ll let you work.', go: null }];
  const back = { t: 'ask', l: 'Can I ask something else?', go: 'hub' };
  const NAMED = {
    ilsa: n => ({
      start: c => c.first ? 'first' : pts() >= 55 && !c.f.f.ilsa2 && c.f.f.ilsa1 ? 'deepHi' : 'hi',
      first: { s: "You again. Good. People who come back are people who survive. What do you want?", o: null },
      hi: { s: c => pts() >= 30 ? `${P.name}. The registry has your line now, in ink. That doesn't happen often.` : "licence roll's open. Questions are free. Answers depend on my mood.", o: null },
      hub: { s: "What else?", o: null },
      reg: { s: "Ten thousand lines. Every hero who woke here, the hour they woke, what they remembered. Most remember nothing. You?", o: [
        { t: 'warm', l: 'Bits and pieces. A voice. Rain.', b: 4, go: 'regW' }, { t: 'cool', l: 'Nothing. And I\'m fine with that.', b: 1, go: 'regC' }, { t: 'fun', l: 'I remember being devastatingly handsome.', chk: 0.4, bY: 6, bN: -2, ok: 'regJY', no: 'regJN' }] },
      regW: { s: "Rain. Write that down somewhere. The ones who hold on to one small thing tend to hold on to the rest.", o: [back] },
      regC: { s: "Fine is a strong word. Keep it, though. Fine has kept a lot of heroes alive.", o: [back] },
      regJY: { s: "…Ha. That's the first time anyone's made me laugh at this desk. Don't tell anyone.", o: [back] },
      regJN: { s: "I'll put 'delusional' in the margin.", o: [back] },
      you: { s: "I keep the list. I keep the gate. That's all anyone needs to know about me.", o: [
        { t: 'ask', l: 'Nobody is just a job.', need: () => pts() >= 30, go: 'arc1' }, { t: 'warm', l: 'That sounds lonely.', b: 3, go: 'lonely' }, back] },
      lonely: { s: "Lonely is a luxury. Some nights I'd kill for lonely. Instead it's slimes.", o: [back] },
      arc1: { s: "…Fine. Line one of the registry is blank. Before Ada, before anyone. I've never shown anyone. I think it's mine.", o: [
        { t: 'warm', l: 'Then we find out who you were. Together.', b: 8, once: 'ilsa1', fx: reward('essence', 2, '💠 Ilsa trusts you with the blank line. +2 Essence'), go: 'arc1b' },
        { t: 'cool', l: 'Maybe it\'s better not to know.', b: 2, once: 'ilsa1', go: 'arc1c' }] },
      arc1b: { s: "Together. Hm. Nobody's said that to me in this city. Take these. Essence stores memory, they say. Maybe some of mine.", o: [back] },
      arc1c: { s: "Maybe. You're the first person who didn't push. I appreciate that more than you know.", o: [back] },
      deepHi: { s: c => `${P.name}. I've been thinking about line one. I found something.`, o: [
        { t: 'ask', l: 'What did you find?', go: 'arc2' }, { t: 'bye', l: 'Tell me later. I\'m in a hurry.', go: null }] },
      arc2: { s: "A pen mark. Faint. The first letter is an I. Either I wrote my own name and erased it, or someone erased it for me. Both are bad.", o: [
        { t: 'warm', l: 'Whatever happened, you\'re still you.', b: 8, once: 'ilsa2', fx: reward('coin', 150, '🎁 Ilsa gives you her old agency pay: $150. "I never spend it."'), go: 'arc2b' },
        { t: 'fun', l: 'I is for Incredible. Obviously.', chk: 0.55, bY: 8, bN: 0, once: 'ilsa2', ok: 'arc2j', no: 'arc2b' }] },
      arc2b: { s: "Still me. Right. Thank you. Take this. I never spend it, and you look like someone who will.", o: [back] },
      arc2j: { s: "…You are impossible. And right, maybe. Here. Don't argue.", o: [{ ...back, fx: reward('coin', 150, '🎁 Ilsa gives you $150. "Don\'t argue."') }] },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      _hub: c => hub(n, [{ t: 'ask', l: 'Tell me about the registry.', go: 'reg' }, { t: 'ask', l: 'What about you?', go: 'you' }, { t: 'ask', l: 'About line one…', need: cc => cc.f.f.ilsa1 && pts() >= 55 && !cc.f.f.ilsa2, go: 'arc2' }]),
    }),
    bram: n => ({
      start: c => c.first ? 'first' : 'hi',
      first: { s: "Ah, the new one! Still standing? Good. Building's half standing up, you know.", o: null },
      hi: { s: c => pick(["Mind the sawdust. Actually, don't. It's character.", `${P.name}! Built anything I should be jealous of?`, "Measure twice. Then measure again, because you forgot."]), o: null },
      hub: { s: "Anything else, kid?", o: null },
      build: { s: "Building's easy. Floor, walls, roof. The hard part is making somebody want to live in it.", o: [
        { t: 'warm', l: 'How do you do that part?', b: 3, go: 'build2' }, { t: 'fun', l: 'Step one: blame the wood.', chk: 0.6, bY: 6, bN: -1, ok: 'buildJY', no: 'buildJN' }, back] },
      build2: { s: "Plants. Light. A chair by a window. People think homes are walls. Homes are places to sit.", o: [{ t: 'warm', l: 'I\'ll remember that.', b: 2, fx: () => gainXP(10), go: 'hub' }] },
      buildJY: { s: "HAH! Stealing my lines now? You'll go far.", o: [back] }, buildJN: { s: "That's MY line. Get your own.", o: [back] },
      you: { s: "Me? I've built half this outpost. Hands like sandpaper, back like a creaky door.", o: [
        { t: 'ask', l: 'Do you have family?', need: () => pts() >= 30, go: 'arc1' }, { t: 'warm', l: 'The agency is lucky to have you.', b: 3, go: 'lucky' }, back] },
      lucky: { s: "Lucky? Ha! Tell that to my knees.", o: [back] },
      arc1: { s: "A daughter. Hana. She went out past the city limits years ago, after a fight about… well, about nothing. I built her a dollhouse once. It's still in my workshop.", o: [
        { t: 'warm', l: 'Have you tried writing to her?', b: 6, once: 'bram1', go: 'arc1b' }, { t: 'cool', l: 'Some people don\'t come back.', b: -3, once: 'bram1', go: 'arc1c' }] },
      arc1b: { s: "…Every week. I never send them. Maybe I should. Here, take some wood. I've got more than I'll ever use.", o: [{ ...back, fx: reward('wood', 12, '🪵 Bram gives you 12 wood. "Build something worth living in."') }] },
      arc1c: { s: "Aye. I know. Doesn't stop me hoping, though.", o: [back] },
      deep: { s: "I sent one. The letter. To Hana. Can you believe it? Fifteen pages. She wrote back. One line: 'Is the dollhouse still there?'", o: [
        { t: 'warm', l: 'Bram, that\'s wonderful!', b: 10, once: 'bram2', fx: reward('stone', 15, '🎁 A beaming Bram gives you 15 stone and a hug.'), go: 'deep2' }] },
      deep2: { s: "It is, isn't it? It is. I'm fixing the roof on it tonight. Thank you, kid. I mean it.", o: [back] },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      _hub: c => hub(n, [{ t: 'ask', l: 'Got any building advice?', go: 'build' }, { t: 'ask', l: 'What about you, Bram?', go: 'you' }, { t: 'warm', l: 'Any news from Hana?', need: cc => cc.f.f.bram1 && pts() >= 55 && !cc.f.f.bram2, go: 'deep' }]),
    }),
    pell: n => ({
      start: c => c.first ? 'first' : 'hi',
      first: { s: "A customer! Or a browser. Browsers are just customers who haven't decided yet.", o: null },
      hi: { s: c => pick(["Prices are fair, mostly. What can Pell do for you?", `${P.name}! My favourite almost-customer.`, "Everything has a price. Even conversation. This one's free, though."]), o: null },
      hub: { s: "What else is on your mind?", o: null },
      biz: { s: "Business? Business is good. Business is always good if you say it is.", o: [
        { t: 'ask', l: 'Any money tips?', go: 'tip' }, { t: 'fun', l: 'Give me a discount and business gets better.', chk: 0.35, bY: 5, bN: -2, ok: 'discY', no: 'discN' }, back] },
      tip: { s: "Three rules. Bank your cash, interest pays. Buy stocks when the news is bad. Never rob the konbini near my store.", o: [{ t: 'warm', l: 'Wise words, Pell.', b: 2, fx: () => gainXP(8), go: 'hub' }] },
      discY: { s: "Ha! I like you. Here's a little something instead of a discount. Don't tell the others.", o: [{ ...back, fx: reward('coin', 25, '💸 Pell slips you $25. "Marketing budget."') }] },
      discN: { s: "Discounts are for people I've known longer than five minutes.", o: [back] },
      you: { s: "Me? I'm the guy who sells the rope you climb out with. That's all I've ever been.", o: [
        { t: 'ask', l: 'Who did you used to be?', need: () => pts() >= 30, go: 'arc1' }, back] },
      arc1: { s: "Between us? I was a hero too. Ran with a crew in the Rift, floor three. Lost them all in the Sump. I came back up and opened a shop, because a shop doesn't die on you.", o: [
        { t: 'warm', l: 'I\'m sorry, Pell.', b: 6, once: 'pell1', go: 'arc1b' }, { t: 'ask', l: 'Would you ever go back down?', b: 2, once: 'pell1', go: 'arc1c' }] },
      arc1b: { s: "Don't be. They'd laugh at me, selling rods. Here. A tonic, on the house. For when you go further than I did.", o: [{ ...back, fx: reward('tonic', 2, '🧪 Pell gives you 2 tonics. "Go further than I did."') }] },
      arc1c: { s: "Back down? …If someone I trusted asked me to. Ask me again when you're stronger.", o: [back] },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      _hub: c => hub(n, [{ t: 'ask', l: 'How\'s business?', go: 'biz' }, { t: 'ask', l: 'What\'s your story?', go: 'you' }]),
    }),
    kaji: n => ({
      start: c => c.first ? 'first' : 'hi',
      first: { s: "Licence first, questions second. …You don't have a licence. Fine. Questions.", o: null },
      hi: { s: c => pick(["Keep your hands where I can see them. Habit.", `${P.name}. Still alive. Good sign.`, "Shop's open. Talk's cheap. Ammo isn't."]), o: null },
      hub: { s: "Something else?", o: null },
      gang: { s: "Crimson Fang. Kids with knives and one big guy they call Rook. They own the mid-blocks after dark.", o: [
        { t: 'ask', l: 'How do I beat them?', go: 'gang2' }, { t: 'cool', l: 'They don\'t scare me.', chk: 0.5, bY: 5, bN: -2, ok: 'brave', no: 'reckless' }, back] },
      gang2: { s: "Watch for the flash. When one of them goes pink, hit first: that's your counter. Hold your attack for a heavy. Never fight with your back to a wall.", o: [{ t: 'warm', l: 'Thanks, Kaji.', b: 2, fx: () => gainXP(10), go: 'hub' }] },
      brave: { s: "…Heh. That's the right answer, said the right way. Maybe you'll do.", o: [back] },
      reckless: { s: "That's what the last three said. I sold their guns back the next week.", o: [back] },
      you: { s: "I was a cop. Twelve years. Now I sell guns. Don't make that face.", o: [
        { t: 'ask', l: 'Why did you quit?', need: () => pts() >= 30, go: 'arc1' }, { t: 'fun', l: 'What face? This is just my face.', chk: 0.5, bY: 5, bN: -1, ok: 'faceY', no: 'faceN' }, back] },
      faceY: { s: "Ha. …Don't tell anyone I laughed.", o: [back] }, faceN: { s: "That's worse.", o: [back] },
      arc1: { s: "A heist. Armoured van, three crews, one rookie with a camera. I was told to look the other way. I didn't. Lost the badge, kept my conscience.", o: [
        { t: 'warm', l: 'You did the right thing.', b: 7, once: 'kaji1', go: 'arc1b' }, { t: 'cool', l: 'Was it worth it?', b: 3, once: 'kaji1', go: 'arc1c' }] },
      arc1b: { s: "Most people say I was stupid. …Here. A box of rounds for your piece, if you've got one. Use them on the right people.", o: [{ ...back, fx: () => { api.ammo(); } }] },
      arc1c: { s: "Ask me on a good day and yes. Ask me on rent day and… still yes. Here, take some rounds.", o: [{ ...back, fx: () => { api.ammo(); } }] },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      _hub: c => hub(n, [{ t: 'ask', l: 'Tell me about Crimson Fang.', go: 'gang' }, { t: 'ask', l: 'Who are you, really?', go: 'you' }]),
    }),
    mei: n => ({
      start: c => c.first ? 'first' : 'hi',
      first: { s: "Hi hi hi! Don't mind the hare, he bites but only with love. Are you here to adopt?!", o: null },
      hi: { s: c => pick([`${P.name}! The shiba missed you. I missed you. Mostly the shiba.`, "Welcome back! Wash your hands, the cat is judging you.", "Hiii! Someone just had puppies. Okay, not here, but somewhere!"]), o: null },
      hub: { s: "What else, what else?", o: null },
      pets: { s: "Every pet here follows you around and helps. The shiba sniffs out cash, the cat… judges. The whelp grows into something enormous.", o: [
        { t: 'ask', l: 'What\'s the best pet?', go: 'best' }, { t: 'warm', l: 'You really love them, huh.', b: 3, go: 'love' }, back] },
      best: { s: "Asking a pet-shop owner that is like asking a mum which kid is her favourite. …It's the whelp. Don't tell the others.", o: [back] },
      love: { s: "More than people! …No offence. You're one of the good ones.", o: [back] },
      you: { s: "Me? I talk to animals all day and to humans when I have to. I'm a simple girl.", o: [
        { t: 'ask', l: 'Where did the whelp really come from?', need: () => pts() >= 30, go: 'arc1' }, { t: 'flirt', l: 'Simple is not the word I\'d use.', chk: 0.5, bY: 6, bN: -2, ok: 'flY', no: 'flN' }, back] },
      flY: { s: "Oh! Um. Oh. Okay. I'll be red for an hour now. Thanks.", o: [back] }, flN: { s: "Hm? Is that a pet joke? I don't get it.", o: [back] },
      arc1: { s: "Okay, truth? A hero brought the egg from the Rift. Floor five. She said, 'Keep it warm, I'll come back.' That was two years ago. She never came back.", o: [
        { t: 'warm', l: 'Maybe I can find out what happened to her.', b: 7, once: 'mei1', go: 'arc1b' }, { t: 'ask', l: 'What was her name?', b: 3, once: 'mei1', go: 'arc1c' }] },
      arc1b: { s: "You'd do that? …Okay, I'm crying. Take these treats. They're for your pet. Or for you, I don't judge.", o: [{ ...back, fx: reward('cooked', 3, '🍖 Mei gives you 3 "treats". They look like good meat.') }] },
      arc1c: { s: "Ada. She said her name was Ada. She had silver hair and very sad eyes.", o: [{ ...back, fx: reward('cooked', 2, '🍖 Mei gives you 2 treats.') }] },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      _hub: c => hub(n, [{ t: 'ask', l: 'Tell me about the pets.', go: 'pets' }, { t: 'ask', l: 'What about you?', go: 'you' }]),
    }),
    nettle: n => ({
      start: c => c.first ? 'first' : 'hi',
      first: { s: "Sit. Eat. Talk if you must. The broth has been on since launch night.", o: null },
      hi: { s: c => pick(["Sit. The broth doesn't wait and neither do I.", `${P.name}. You look hungry. You always look hungry.`, "Bowl's hot. What do you want, besides noodles?"]), o: null },
      hub: { s: "More?", o: null },
      cook: { s: "Cooking is time and attention. Most people have neither. That's why they eat konbini rice balls on the bus.", o: [
        { t: 'ask', l: 'Teach me something.', go: 'teach' }, { t: 'fun', l: 'Konbini rice balls are elite.', chk: 0.45, bY: 5, bN: -3, ok: 'onY', no: 'onN' }, back] },
      teach: { s: "At home, watch the pan, not your phone. Pull it the second it turns gold. Late is burnt, early is raw. Perfect is a heartbeat.", o: [{ t: 'warm', l: 'A heartbeat. Got it.', b: 2, fx: () => { api.skill('cook', 12); toast('🍳 Cooking skill up from Nettle\'s lesson.', 2200); }, go: 'hub' }] },
      onY: { s: "…The salmon ones are acceptable. Fine. You win this round.", o: [back] }, onN: { s: "Get out of my shop. …Sit back down. I'm joking. Mostly.", o: [back] },
      you: { s: "I've cooked for heroes since the first ones woke. Fed ten thousand. Remembered every order.", o: [
        { t: 'ask', l: 'What\'s in the broth, really?', need: () => pts() >= 30, go: 'arc1' }, { t: 'warm', l: 'That\'s a lot of love in bowls.', b: 4, go: 'love' }, back] },
      love: { s: "Love. Hm. It's salt, mostly. But you're not wrong.", o: [back] },
      arc1: { s: "…Nobody's asked in years. Bones, ginger, a burnt onion, and one memory. Every cook puts one in. Mine is my mother's kitchen. I don't know if it was real.", o: [
        { t: 'warm', l: 'If it tastes like this, it was real.', b: 8, once: 'nettle1', fx: reward('cooked', 4, '🍜 Nettle hands you 4 bowls to go. "Real enough."'), go: 'arc1b' }, { t: 'cool', l: 'Memories here are fake anyway.', b: -4, once: 'nettle1', go: 'arc1c' }] },
      arc1b: { s: "…Real enough. Take some to go. Don't argue, I've seen you fight on an empty stomach.", o: [back] },
      arc1c: { s: "Maybe. But it still tastes like her. Eat your noodles.", o: [back] },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      _hub: c => hub(n, [{ t: 'ask', l: 'Talk to me about cooking.', go: 'cook' }, { t: 'ask', l: 'Tell me about yourself.', go: 'you' }]),
    }),
    local: n => ({
      start: c => 'hi',
      hi: { s: c => n.idle || "Hello there.", o: null },
      hub: { s: "Anything else?", o: null },
      rumour: rumour(null, 'hub'), rumour2: rumour(null, 'hub'), dirs: dirs('hub'),
      _hub: c => hub(n, [{ t: 'warm', l: 'How are you holding up?', b: 3, go: 'fine' }]),
      fine: { s: "Better for being asked. Thank you.", o: [back] },
    }),
  };
  /* ---------- the campaign's camp folk: the same flags, bond gates and rewards, told on the Aetheris road ---------- */
  const leave = { t: 'bye', l: 'I’ll let you work.', go: null, end: 'Safe travels.' };
  const ask = (l, go, more) => ({ t: 'ask', l, go, ...more });
  const warm = (l, go, b, more) => ({ t: 'warm', l, go, b, ...more });
  const cool = (l, go, b, more) => ({ t: 'cool', l, go, b, ...more });
  const check = (t, l, chk, bY, bN, ok, no, more) => ({ t, l, chk, bY, bN, ok, no, ...more });
  const then = s => ({ s, o: [back] });
  const gift = (s, k, v, msg) => ({ s, o: [back], give: reward(k, v, msg) });
  const lesson = xp => () => gainXP(xp);
  const known = c => pts() >= 30 && !c.f.f[c.id + '1'];
  const later = (first, second) => c => c.f.f[first] && pts() >= 55 && !c.f.f[second];
  const camp = (first, hi, menu, nodes) => () => {
    const o = [...menu, ask('Any word from the road?', 'news'), ask('Can you show me the way?', 'dirs'), leave];
    return { start: c => c.first ? 'first' : 'hi', first: { s: first, o }, hi: { s: hi, o }, hub: { s: 'What else?', o },
      news: { s: () => pick([
        'The hunters have been seen in broad daylight. Don’t wait for dusk to start watching the road.',
        'The monsters come out after dark. If you’re hurt, find a bed and rest till morning.',
        'See the lamps along the trail? Follow them in the mist. It’s easy to miss a turn.'
      ]), o: [warm('I’ll remember that.', 'hub', 2), back] },
      dirs: dirs('hub'), ...nodes };
  };
  const CAMP = {
    ilsa: camp('You came back. Good. Ask what you need.', 'Sit a moment. The lamps can wait that long.',
      [ask('Tell me about the lamps.', 'reg'), ask('What about you?', 'you'), ask('About that blank line…', 'arc2', { need: later('ilsa1', 'ilsa2') })], {
        reg: { s: 'I write down who walks out and who walks back. What do you remember of your first night?', o: [
          warm('A voice. Rain.', 'regW', 4), cool('Not much.', 'regC', 1), check('fun', 'I remember being very handsome.', 0.4, 6, -2, 'regJY', 'regJN')] },
        regW: then('Hold on to that. One small thing can bring the rest with it.'),
        regC: then('Then we start from today. That counts too.'),
        regJY: then('Ha. Do not tell anyone you made me laugh at this desk.'),
        regJN: then('I will leave that out of the record.'),
        you: { s: 'I tend the lamps and keep the count.', o: [ask('There is more to you than that.', 'arc1', { need: known }), warm('That sounds lonely.', 'lonely', 3), back] },
        lonely: then('Some nights. Fewer, when someone stops to ask.'),
        arc1: { s: 'The first line of my book is blank. I think the missing name was mine.', o: [
          warm('Then we find it together.', 'arc1b', 8, { once: 'ilsa1', fx: reward('essence', 2, 'Ilsa trusts you with the blank line. +2 Essence') }), cool('Maybe some things rest.', 'arc1c', 2, { once: 'ilsa1' })] },
        arc1b: then('Together. Take these, and remember that you offered.'),
        arc1c: then('Perhaps. Thank you for not pushing.'),
        arc2: { s: 'I found a faint mark on that line. The letter I, scraped away.', o: [
          warm('You are still you.', 'arc2b', 8, { once: 'ilsa2', fx: reward('coin', 150, 'Ilsa gives you 150 mon she had put by.') }), check('fun', 'I is for Incredible.', 0.55, 8, 0, 'arc2j', 'arc2b', { once: 'ilsa2' })] },
        arc2b: then('Still me. I needed to hear that.'),
        arc2j: { s: 'You are impossible. Here, and do not argue.', o: [back], give: reward('coin', 150, 'Ilsa gives you 150 mon. “Don’t argue.”') },
      }),
    bram: camp('Still standing? Good. Mind the sawdust.', 'Measure twice, then once more.',
      [ask('Any building advice?', 'build'), ask('What about you, Bram?', 'you'), warm('Any news from Hana?', 'deep', undefined, { need: later('bram1', 'bram2') })], {
        build: { s: 'Walls are the easy part. The work is making someone want to sit inside them.', o: [
          warm('How do you do that?', 'build2', 3), check('fun', 'Start by blaming the wood.', 0.6, 6, -1, 'buildY', 'buildN'), back] },
        build2: { s: 'Light by a window. A chair that fits. Somewhere to hang a coat.', o: [warm('I’ll remember that.', 'hub', 2, { fx: lesson(10) })] },
        buildY: then('Hah! You will make a carpenter yet.'), buildN: then('That one is mine. Get your own.'),
        you: { s: 'Hands like bark and a back like an old gate.', o: [ask('Do you have family?', 'arc1', { need: known }), warm('The road is lucky to have you.', 'lucky', 3), back] },
        lucky: then('Tell that to my knees.'),
        arc1: { s: 'A daughter. Hana. We quarrelled over nothing and she went her own way. Her dollhouse is still on my bench.', o: [
          warm('Have you written to her?', 'arc1b', 6, { once: 'bram1' }), cool('Some people don’t come back.', 'arc1c', -3, { once: 'bram1' })] },
        arc1b: gift('Every week. I never send them. Maybe I should. Take some timber.', 'wood', 12, 'Bram gives you 12 wood.'),
        arc1c: then('Aye. I still hope.'),
        deep: { s: 'I sent one. She wrote back and asked if the dollhouse is still here.', o: [
          warm('That’s wonderful, Bram.', 'deep2', 10, { once: 'bram2', fx: reward('stone', 15, 'A beaming Bram gives you 15 stone.') })] },
        deep2: then('I am mending its roof tonight. Thank you.'),
      }),
    pell: camp('A customer, or nearly one. Come in.', 'Prices are fair, mostly. Talk is free.',
      [ask('How is trade?', 'biz'), ask('What’s your story?', 'you')], {
        biz: { s: 'Trade is good if you say it firmly enough.', o: [ask('Any advice?', 'tip'), check('fun', 'A discount would help trade.', 0.35, 5, -2, 'discY', 'discN'), back] },
        tip: { s: 'Pack dry socks first. Sell what you can spare. Never carry what you won’t use.', o: [warm('Wise words.', 'hub', 2, { fx: lesson(8) })] },
        discY: gift('No discount. A little something instead. Don’t tell the others.', 'coin', 25, 'Pell slips you 25 mon.'),
        discN: then('Discounts are for people I have known longer than a cup of tea.'),
        you: { s: 'I sell the rope you climb out with.', o: [ask('What did you do before?', 'arc1', { need: known }), back] },
        arc1: { s: 'I walked the deep road with friends. I came back alone and opened a stall.', o: [
          warm('I’m sorry, Pell.', 'arc1b', 6, { once: 'pell1' }), ask('Would you go back?', 'arc1c', { b: 2, once: 'pell1' })] },
        arc1b: gift('Then take these, and come back from farther than I did.', 'tonic', 2, 'Pell gives you 2 tonics.'),
        arc1c: then('If someone I trusted asked me. Ask again when you are stronger.'),
      }),
    kaji: camp('Questions first or straps first? Questions, then.', 'Still on your feet. Good.',
      [ask('What should I watch for out there?', 'gang'), ask('Who are you, really?', 'you')], {
        gang: { s: 'Packs test the slowest step. They circle before they rush.', o: [ask('How do I answer that?', 'gang2'), check('cool', 'They don’t scare me.', 0.5, 5, -2, 'brave', 'reckless'), back] },
        gang2: { s: 'Keep a wall behind you and wait for the lunge.', o: [warm('Thanks, Kaji.', 'hub', 2, { fx: lesson(10) })] },
        brave: then('Said steadily. You may do.'), reckless: then('I have mended the packs of people who said that.'),
        you: { s: 'I stood a watch for years. Now I fit straps. Don’t make that face.', o: [ask('Why did you leave the watch?', 'arc1', { need: known }), check('fun', 'This is just my face.', 0.5, 5, -1, 'faceY', 'faceN'), back] },
        faceY: then('Ha. Tell nobody I laughed.'), faceN: then('That is worse.'),
        arc1: { s: 'I was told to look away from something. I didn’t, and it cost me the post.', o: [
          warm('You did right.', 'arc1b', 7, { once: 'kaji1' }), cool('Was it worth it?', 'arc1c', 3, { once: 'kaji1' })] },
        arc1b: { s: 'Some called it foolish. Here, for the road.', o: [back], give: api.ammo },
        arc1c: { s: 'Yes, even on lean days. Here, for the road.', o: [back], give: api.ammo },
      }),
    mei: camp('Come in slowly. The hound bites only with affection.', 'The strays noticed you before I did.',
      [ask('Tell me about the animals.', 'pets'), ask('What about you?', 'you')], {
        pets: { s: 'Give one time and it will walk beside you.', o: [ask('Which is your favourite?', 'best'), warm('You really love them.', 'love', 3), back] },
        best: then('Never ask that where they can hear.'), love: then('Very much. You’re one of the good ones too.'),
        you: { s: 'I talk to animals all day and people when I must.', o: [ask('Who left that egg with you?', 'arc1', { need: known }), check('flirt', 'You’re good company.', 0.5, 6, -2, 'flY', 'flN'), back] },
        flY: then('Oh. Thank you. I’ll be pink for an hour.'), flN: then('Is that about the hound?'),
        arc1: { s: 'A silver-haired traveller asked me to keep it warm. She never came back.', o: [
          warm('I can ask after her.', 'arc1b', 7, { once: 'mei1' }), ask('What was her name?', 'arc1c', { b: 3, once: 'mei1' })] },
        arc1b: gift('You would? Take these for the road.', 'cooked', 3, 'Mei gives you 3 cooked meals.'),
        arc1c: gift('Ada. She had very sad eyes.', 'cooked', 2, 'Mei gives you 2 cooked meals.'),
      }),
    nettle: camp('Sit. Eat. Talk if you must.', 'The bowl is hot. What else?',
      [ask('Talk to me about cooking.', 'cook'), ask('Tell me about yourself.', 'you')], {
        cook: { s: 'Time and attention. Hurry one and you waste both.', o: [ask('Teach me something.', 'teach'), check('fun', 'Burnt edges are the best part.', 0.45, 5, -3, 'onY', 'onN'), back] },
        teach: { s: 'Watch the pan. Lift it the moment the edges turn gold.', o: [warm('Got it.', 'hub', 2, { fx: () => { api.skill('cook', 12); toast('Cooking skill up from Nettle’s lesson.', 2200); } })] },
        onY: then('The salmon skin, perhaps. You win this once.'), onN: then('Out. No, sit back down.'),
        you: { s: 'I feed whoever comes down the road and remember what they like.', o: [ask('What goes in the broth?', 'arc1', { need: known }), warm('That’s a lot of care in a bowl.', 'love', 4), back] },
        love: then('It is mostly salt. But you’re not wrong.'),
        arc1: { s: 'Bones, ginger, a burnt onion, and my mother’s kitchen. I’m no longer sure I remember it rightly.', o: [
          warm('If it tastes like this, it was real.', 'arc1b', 8, { once: 'nettle1', fx: reward('cooked', 4, 'Nettle wraps 4 meals for you.') }), cool('Memory makes things up.', 'arc1c', -4, { once: 'nettle1' })] },
        arc1b: then('Real enough. Take some with you.'), arc1c: then('Maybe. It still tastes like her.'),
      }),
    local: n => ({ start: () => 'hi', hi: { s: n.idle || 'Hello there.', o: [warm('How are you holding up?', 'fine', 3), leave] },
      hub: { s: 'Anything else?', o: [warm('How are you holding up?', 'fine', 3), leave] }, fine: then('Better for being asked. Thank you.') }),
  };
  // the camp trees share one menu: fill it in once, lazily, for the person in front of you
  for (const k of Object.keys(NAMED)) { const f = NAMED[k]; NAMED[k] = n => { const T = f(n), H = T._hub(); for (const id of ['first', 'hi', 'hub']) if (T[id] && !T[id].o) T[id].o = H; return T; }; }
  return { open, openPed, close, tick, isOpen, person, get on() { return cur && { id: cur.id, node: cur.node, opts: (cur.opts || []).map(o => (typeof o.l === 'function' ? o.l(cur) : o.l)) }; }, choose };
}
