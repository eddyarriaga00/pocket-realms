/* PocketRealms social layer: friends, messages, crews, mail and the daily gift.
   There is no game server yet, so the people here are a cast of simulated players who keep their own hours, have their own
   ways of talking and remember you. Everything you build with them (friendship, your crew, its bank and level) is saved
   with your character in P.stats.soc. When the WebSocket transport lands (roadmap M3), the same screens read real players. */

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const ago = ms => { const m = Math.round(ms / 60000); return m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

/* ---------- the cast. Five of them walk the streets with you (BOTS in game.js); the rest are elsewhere in Aozora ---------- */
// [name, colour, level, path, personality, crew, hours online [from, to), short bio]
const CAST = [
  ['Mira', '#ff5a7a', 7, 'Reaver', 'pro', 'neon', [0, 24], 'Speedruns the Rift. Will not admit she plays support.'],
  ['tobi_77', '#47b8ff', 4, 'Guardian', 'hype', 'blue', [0, 24], 'Seventeen. Here every day after school. Loves cars more than swords.'],
  ['Kestrel', '#b47cff', 6, 'Mender', 'chill', 'night', [0, 24], 'Heals first, asks questions never. Collects city photos.'],
  ['ashfern', '#ff7aa8', 5, 'Reaver', 'meme', 'neon', [0, 24], 'Posts every crit. Somehow always has snacks.'],
  ['Duun', '#7be08f', 8, 'Guardian', 'shy', 'mint', [0, 24], 'Tank. Types slowly. Has never once left a party mid-fight.'],
  ['Sora', '#5fd0ff', 11, 'Mender', 'chill', 'blue', [17, 26], 'Night-owl medic. Knows every ramen counter on Neon Row.'],
  ['Vix', '#ff6a9a', 13, 'Reaver', 'pro', 'neon', [19, 28], 'Crew officer of the Neon Saints. Keeps a spreadsheet of boss timers.'],
  ['Juno', '#9a8bff', 9, 'Guardian', 'hype', 'night', [15, 23], 'Shouts “LET’S GO” before every pull. Usually right.'],
  ['Pip', '#5fe0c8', 3, 'Mender', 'shy', 'mint', [9, 17], 'New hero. Asks good questions. Remembers everyone’s birthday.'],
  ['Hatch', '#8fb4ff', 15, 'Guardian', 'pro', 'night', [21, 30], 'Night Shift leader. Calm on voice, terrifying in the Rift.'],
  ['Lumen', '#c99bff', 12, 'Mender', 'chill', 'blue', [7, 15], 'Paints the skyline at dawn. Leads the Bluebell Club tea runs.'],
  ['Rook', '#6fa0d8', 10, 'Reaver', 'meme', 'mint', [12, 20], 'Lost a duel to a slime once. Has not lived it down.'],
  ['Nami', '#ff8fb8', 8, 'Mender', 'hype', 'neon', [16, 24], 'Streams her runs. Her chat thinks you are cool.'],
  ['Calder', '#7ad0a8', 14, 'Guardian', 'pro', 'mint', [6, 14], 'Mint Condition’s founder. Crafts everything. Sells nothing.'],
  ['Wisp', '#a8c8ff', 6, 'Reaver', 'shy', 'blue', [22, 32], 'Only logs in after midnight. Nobody has seen Wisp in daylight.'],
  ['Bex', '#ff7a7a', 9, 'Reaver', 'meme', 'night', [13, 21], 'Drives like the speed limit is a suggestion. It is.'],
  ['Orrin', '#8fe0d0', 16, 'Guardian', 'chill', 'mint', [18, 26], 'The oldest hero anyone knows. Tells stories about launch night.'],
  ['Kaida', '#d68fff', 12, 'Mender', 'pro', 'night', [10, 18], 'Theorycrafts the Lattice. Thinks the Margin is a person.'],
];
const BY = Object.fromEntries(CAST.map(c => [c[0], { name: c[0], col: c[1], lvl: c[2], cls: c[3], p: c[4], crew: c[5], hrs: c[6], bio: c[7] }]));
const STATUS = ['in the Undercity Rift', 'cruising the ring road', 'at the ramen bar on Neon Row', 'fishing off the east pier', 'on an Agency job', 'duelling in the plaza',
  'in Sakura Park', 'crafting at the workshop', 'shopping downtown', 'AFK at the beacon', 'watching the sunset from a rooftop', 'looking for group'];

/* ---------- how they talk. A topic you send, by personality ---------- */
const QUICK = [['hi', 'Hey! 👋'], ['rift', 'Rift tonight?'], ['gg', 'GG earlier'], ['tip', 'Any tips?'], ['story', 'What do you remember?'], ['crew', 'Join my crew?']];
const REPLY = {
  hi: { pro: ['hey. you warmed up?', 'yo. good timing'], hype: ['HEYYY 👋👋', 'omg hi!! what are we doing'], chill: ['heyy :)', 'oh hi, nice to see you on'], meme: ['hello fellow hero', 'it is I. the guy.'], shy: ['hi :)', 'oh! hi'] },
  rift: { pro: ['yes. bring tonics, the Choir hits hard', 'sure. i call the dodges'], hype: ['YES. RIFT. NOW.', 'say less, queueing'], chill: ['sure, after my ramen', 'yeah ok, i will heal'], meme: ['only if i get the loot (i will not get the loot)', 'rift? i hardly know her'], shy: ['ok… i will try not to die', 'i can tank if you want'] },
  gg: { pro: ['gg. your dodge on the slam was clean', 'gg. we can shave 20 s off that'], hype: ['GGGG that was insane', 'gg!! did you see my crit'], chill: ['gg, that was fun', 'gg :) good vibes'], meme: ['gg no re (re pls)', 'gg ez (it was not ez)'], shy: ['gg… thanks for carrying', 'gg :)'] },
  tip: { pro: ['dash THROUGH rings, not away. i-frames', 'save your burst for the boss, not the adds'], hype: ['hold attack, it combos!! also cars are fast', 'grab a car to cross town, way quicker'], chill: ['eat before fights, the heal adds up', 'nights are calmer near the lamps'], meme: ['step 1: dont get hit. step 2: see step 1', 'the secret is to hit them until they stop'], shy: ['the job board at the Agency is good early', 'i always carry two tonics'] },
  story: { pro: ['launch night. the exit went grey at 21:04. i was timing it', 'i remember my team’s server name. not their faces'], hype: ['i had a dog!! i think. a big one', 'my school had a blue roof. that’s all i got'], chill: ['the smell of rain on a hot street. that one stays', 'a song. i hum it but i lost the words'], meme: ['i remember my wifi password. i do NOT remember my mum’s face. priorities', 'i remember being cool. allegedly'], shy: ['my sister’s voice… i think', 'a window over a canal. it might not be mine'] },
  crew: { pro: ['show me your clears first', 'maybe. what are your weekly numbers'], hype: ['ok but what is the crew NAME', 'YES if we get matching jackets'], chill: ['i’m comfy where i am, but thank you', 'aw, that’s sweet'], meme: ['depends. is there a snack budget', 'only if i can be Minister of Vibes'], shy: ['i’m not very good…', 'you want me? really?'] },
};
const OPENERS = { pro: ['you free? need one more for a Rift clear', 'bounty board refreshed. the weekly one is worth it', 'saw your last run. clean.'], hype: ['DUDE the sunset right now', 'i got a new car!! well. borrowed', 'wanna race the ring road??'], chill: ['the rain on Neon Row is so pretty tonight', 'found a quiet rooftop. come chill', 'ramen? my treat'], meme: ['a slime just stole my lunch. this is war', 'i named my sword Steve', 'do shades have feelings. asking for me'], shy: ['um. thanks for earlier', 'i made you something. check your mail', 'is it ok if i follow you around a bit'] };
const CREW_TALK = ['who’s up for the weekly?', 'bank’s looking healthy, nice', 'rift in 10, bring tonics', 'new recruit, say hi everyone', 'gg on that clear', 'anyone got spare iron?',
  'feast tonight? the bank can cover it', 'just hit the next rank!!', 'the Lattice talked again. creepy', 'lf 1 for the Choir', 'love this crew fr', 'who parked on the crossing again'];

const BONDS = [[0, 'Stranger'], [2, 'Acquaintance'], [4, 'Friend'], [6, 'Good friend'], [8, 'Close friend'], [10, 'Best friend']];
const bondOf = h => { let i = 0; while (i < BONDS.length - 1 && h >= BONDS[i + 1][0]) i++; return i; };

/* ---------- crews ---------- */
const CREWS = {
  neon: { name: 'Neon Saints', tag: 'NEON', col: '#ff5fa2', motto: 'Loud lights, louder blades.', lead: 'Vix' },
  blue: { name: 'Bluebell Club', tag: 'BLUE', col: '#4fa8ff', motto: 'Tea first. Then the Rift.', lead: 'Lumen' },
  night: { name: 'Night Shift', tag: 'NGHT', col: '#8f7bff', motto: 'We run when the city sleeps.', lead: 'Hatch' },
  mint: { name: 'Mint Condition', tag: 'MINT', col: '#3fd6b0', motto: 'Collectors, crafters, cozy gate-runners.', lead: 'Calder' },
};
const SWATCH = ['#ff5fa2', '#4fa8ff', '#8f7bff', '#3fd6b0', '#ff7a5a', '#5fd0ff'];
const RANKS = [[0, 'Recruit'], [120, 'Member'], [500, 'Officer'], [1400, 'Vice-captain']];
const crewNeed = l => Math.round(240 * Math.pow(l, 1.45)); // XP from level l to l + 1
const PERKS = [ // [level, text, key, value]
  [1, 'Crew chat and your tag by your name', '', 0], [2, 'Agency jobs pay 5% more', 'pay', 5], [3, 'Crew Feast: spend $80 from the bank for +20% XP for ten minutes', 'feast', 0],
  [4, '+5% XP from everything', 'xp', 5], [5, 'Rifts drop one extra trinket roll', 'loot', 1], [6, 'Creatures drop 10% more cash', 'coin', 10], [8, '+10% XP from everything', 'xp', 5], [10, 'The title “Crew Legend”', 'title', 0]];
const WEEKLY = [['kills', 'Defeat 150 creatures as a crew', 150, 1], ['jobs', 'Finish 14 Agency jobs as a crew', 14, 9], ['rift', 'Clear 6 Rift encounters as a crew', 6, 20], ['bank', 'Put $600 in the crew bank', 600, 0.5]];

/* ---------- the daily gift: seven days, the streak survives one missed day (from PocketCity's gift calendar) ---------- */
const DAILY = [[['coin', 25]], [['tonic', 2]], [['coin', 45]], [['essence', 3]], [['coin', 70], ['cooked', 3]], [['trinket', 1]], [['coin', 120], ['tonic', 3]]];

export function initSocial(api) {
  const { P, $, esc, sfx, toast, chat, give, banner, save, cash, phoneBadge } = api;
  const S = () => { const s = (P.stats.soc ||= {}); s.fr ||= {}; s.rq ||= []; s.dm ||= {}; s.aff ||= {}; s.mail ||= []; s.seen ||= {}; return s; };
  let tab = 'friends', sub = null, typing = null, rootEl = null, rerender = () => {};
  const now = () => Date.now();

  /* who is on right now: the five in the street always; the rest keep their own hours (your clock), with a little flicker */
  const onlineAt = n => {
    if (api.inWorld(n)) return true; const c = BY[n]; if (!c) return false;
    const h = new Date().getHours() + new Date().getMinutes() / 60, [a, b] = c.hrs, hh = h < a ? h + 24 : h;
    return hh >= a && hh < b && (hash(n + Math.floor(now() / 600000)) % 7) !== 0;
  };
  const statusOf = n => api.inWorld(n) ? (api.inParty(n) ? 'In your party' : 'Here with you') : onlineAt(n) ? STATUS[hash(n + Math.floor(now() / 900000)) % STATUS.length] : 'Offline';
  const lvlOf = n => (BY[n] ? BY[n].lvl : 5) + Math.floor((P.lvl || 1) / 3);
  const hearts = n => (S().fr[n] ? S().fr[n].h : S().aff[n] || 0);
  const isFriend = n => !!S().fr[n];

  function addAff(n, k, why) { // friendship grows from time spent together; strangers who like you send a request
    if (!BY[n]) return; const s = S();
    if (s.fr[n]) { const was = bondOf(s.fr[n].h); s.fr[n].h = clamp(s.fr[n].h + k, 0, 10); const b = bondOf(s.fr[n].h);
      if (b > was) { toast(`${n} is now your ${BONDS[b][1].toLowerCase()} ♥`, 3200); sfx('quest'); if (b >= 4) mail(n, `For my ${BONDS[b][1].toLowerCase()}`, pick(['found this in a Rift and thought of you', 'you have been really good to me. take this', 'no reason. ok one reason: you’re great']), [[b >= 5 ? 'trinket' : 'essence', b >= 5 ? 1 : 3]]); }
      return; }
    s.aff[n] = (s.aff[n] || 0) + k;
    if (s.aff[n] >= 2 && !s.rq.includes(n)) { s.rq.push(n); toast(`${n} sent you a friend request${why ? ' · ' + why : ''}`, 3400); sfx('ui'); phoneBadge('friends', true); }
  }
  function befriend(n) { const s = S(); s.rq = s.rq.filter(x => x !== n); if (s.fr[n]) return; s.fr[n] = { h: Math.max(2, s.aff[n] || 0), d: now() }; delete s.aff[n];
    say(n, pick(['yay, friends!', 'added you back :)', 'friends! finally', 'o7 friend'])); api.feat(); save(); }

  /* messages */
  function say(n, text, me) { const t = (S().dm[n] ||= []); t.push([me ? 1 : 0, text, now()]); if (t.length > 40) t.splice(0, t.length - 40); if (!me && !(sub && sub.dm === n)) { S().seen[n] = 0; phoneBadge('friends', true); } }
  function send(n, topic) {
    const q = QUICK.find(x => x[0] === topic); if (!q) return; say(n, q[1], true); sfx('ui');
    const c = BY[n], line = pick(REPLY[topic][c.p]);
    if (topic === 'crew') { const cr = S().crew; if (cr && cr.own && !cr.members.includes(n) && hearts(n) >= 4) setTimeout(() => { say(n, 'ok yes. i’m in!'); joinMember(n); rerender(); }, 1600);
      else setTimeout(() => { say(n, cr && cr.own ? line : 'you need your own crew first! start one in the Crew tab'); rerender(); }, 1300); }
    else setTimeout(() => { say(n, line); addAff(n, 0.25); rerender(); }, 900 + Math.random() * 1400);
    if (topic === 'rift' && api.inWorld(n) && !api.inParty(n) && hearts(n) >= 2) setTimeout(() => { api.invite(n); rerender(); }, 2600);
    rerender();
  }

  /* mail */
  function mail(from, sub2, body, gifts) { const m = { id: now() + Math.random(), from, sub: sub2, body, gifts: gifts || [], read: 0, got: 0, at: now() }; S().mail.unshift(m); if (S().mail.length > 30) S().mail.length = 30; phoneBadge('friends', true); return m; }
  function collect(m) {
    if (m.got || !m.gifts.length) return; m.got = 1; m.read = 1;
    for (const [k, n] of m.gifts) { if (k === 'trinket') api.trinket(1); else give(k, n, P.x, P.y - 24); }
    sfx('quest'); save();
  }
  function daily() { // once a calendar day, the next gift in the week arrives by mail
    const s = S(), d = today(); if (s.dGift === d) return; const prev = s.dGift ? new Date(Math.floor(s.dGift / 10000), Math.floor(s.dGift / 100) % 100 - 1, s.dGift % 100) : null;
    const gap = prev ? Math.round((new Date().setHours(0, 0, 0, 0) - prev.getTime()) / 864e5) : 1; s.streak = gap <= 2 ? (s.streak || 0) + 1 : 1; s.dGift = d;
    const i = (s.streak - 1) % 7; mail('Aozora City', `Daily gift · day ${i + 1} of 7`, `Thanks for diving in today. ${s.streak > 1 ? `Streak: ${s.streak} days.` : 'Come back tomorrow for the next gift.'} Day 7 is the big one.`, DAILY[i]);
  }

  /* the crew */
  const crew = () => S().crew || null;
  const crewLvl = () => crew() ? crew().lvl : 0;
  const perk = k => crew() ? PERKS.filter(p => p[2] === k && p[0] <= crew().lvl).reduce((t, p) => t + p[3], 0) : 0;
  const myRank = () => { const c = crew(); if (!c) return ''; if (c.own) return 'Captain'; let i = 0; while (i < RANKS.length - 1 && c.me >= RANKS[i + 1][0]) i++; return RANKS[i][1]; };
  function crewXP(n, me) {
    const c = crew(); if (!c || n <= 0) return; c.xp += n; if (me) c.me = (c.me || 0) + n;
    while (c.lvl < 10 && c.xp >= crewNeed(c.lvl)) { c.xp -= crewNeed(c.lvl); c.lvl++; const pk = PERKS.find(p => p[0] === c.lvl);
      banner(c.name.toUpperCase(), `CREW LEVEL ${c.lvl}`, pk ? pk[1] : 'The crew grows stronger', 'level', 3600); sfx('rank'); crewLine('', `${c.name} reached crew level ${c.lvl}!`); }
  }
  function weekly(k, n) { const c = crew(); if (!c) return; const w = api.week(); if (c.wk.w !== w) c.wk = { w, i: w % WEEKLY.length, p: 0, got: 0 };
    const W = WEEKLY[c.wk.i]; if (W[0] === k && !c.wk.got) c.wk.p = Math.min(W[2], c.wk.p + n); }
  function crewLine(n, text) { const c = crew(); if (!c) return; (c.log ||= []).push([n, text, now()]); if (c.log.length > 40) c.log.splice(0, c.log.length - 40); chat(n ? `[${c.tag}] ${n}` : '', n ? text : `[${c.tag}] ${text}`, 'crew'); }
  function joinMember(n) { const c = crew(); if (!c || c.members.includes(n)) return; c.members.push(n); crewLine('', `${n} joined the crew.`); setTimeout(() => crewLine(n, pick(['hi everyone!', 'o7 reporting in', 'happy to be here', 'where do i put my snacks'])), 1500); save(); }
  function joinCrew(id) {
    const C = CREWS[id]; S().crew = { id, name: C.name, tag: C.tag, col: C.col, motto: C.motto, own: false, lvl: 3 + hash(id) % 3, xp: 0, bank: 400 + hash(id) % 900, me: 0, members: CAST.filter(c => c[5] === id).map(c => c[0]), wk: { w: -1 }, log: [], joined: now() };
    weekly('', 0); banner('CREW', C.name.toUpperCase(), `You joined [${C.tag}] · ${C.motto}`, 'level', 3400); sfx('rank'); api.feat();
    setTimeout(() => crewLine(C.lead, pick(['welcome aboard!', 'new face! welcome', 'glad to have you. weekly’s on the board'])), 1200); save();
  }
  function createCrew(name, col) {
    if ((P.inv.coin || 0) < 100) { toast('Starting a crew costs $100.'); sfx('deny'); return false; }
    name = name.replace(/\s+/g, ' ').trim().slice(0, 18); if (name.length < 3) { toast('Give your crew a name (3 letters or more).'); sfx('deny'); return false; }
    P.inv.coin -= 100; api.renderInv(); const tag = (name.split(' ').map(w => w[0]).join('') + name.replace(/\s/g, '')).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    S().crew = { id: 'own', name, tag, col, motto: 'Founded on day ' + api.day() + '.', own: true, lvl: 1, xp: 0, bank: 0, me: 0, members: [], wk: { w: -1 }, log: [], joined: now() };
    weekly('', 0); banner('CREW FOUNDED', name.toUpperCase(), `[${tag}] · you are the Captain · invite friends from their profile`, 'level', 4000); sfx('rank'); api.feat();
    for (const n of Object.keys(S().fr).filter(n => hearts(n) >= 6).slice(0, 3)) setTimeout(() => joinMember(n), 2500 + Math.random() * 4000);
    save(); return true;
  }
  function leaveCrew() { const c = crew(); if (!c) return; chat('', `You left ${c.name}.`, 'sys'); S().crew = null; S().feastT = 0; save(); }

  /* ticks: the cast talks, crews grow, the weekly fills, gifts arrive */
  let tT = 20, cT = 30, xT = 60;
  function tick(dt) {
    if ((tT -= dt) <= 0) { tT = 70 + Math.random() * 110; const on = Object.keys(S().fr).filter(onlineAt); if (on.length) { const n = pick(on); say(n, pick(OPENERS[BY[n].p])); toast(`💬 ${n}: new message`, 2400); sfx('ui'); } }
    const c = crew(); if (!c) return;
    if ((cT -= dt) <= 0) { cT = 50 + Math.random() * 80; const on = c.members.filter(onlineAt); if (on.length) crewLine(pick(on), pick(CREW_TALK)); }
    if ((xT -= dt) <= 0) { xT = 60; const on = c.members.filter(onlineAt).length; crewXP(on * 4); weekly(WEEKLY[(c.wk.i ?? 0)][0], Math.max(0, Math.round(on * WEEKLY[c.wk.i ?? 0][3] * 0.6 * Math.random()))); if (c.own && Math.random() < 0.12 && c.members.length < 8) { const cand = CAST.map(x => x[0]).filter(n => !c.members.includes(n) && !api.inWorld(n) && CREWS[BY[n].crew] && Math.random() < 0.2); if (cand.length) { mail(cand[0], `Application to ${c.name}`, `Hi Captain. ${BY[cand[0]].bio} Can I join?`, []); S().apps = [...new Set([...(S().apps || []), cand[0]])]; } } }
    if (S().feastT > now()) {} else if (S().feastT) { S().feastT = 0; toast('The crew feast wears off.'); }
  }

  /* hooks from the game */
  function event(k, n, who) {
    if (k === 'kill') { crewXP(1, true); weekly('kills', 1); }
    else if (k === 'job') { crewXP(12, true); weekly('jobs', 1); }
    else if (k === 'rift') { crewXP(70, true); weekly('rift', 1); for (const b of who || []) addAff(b, 0.6, 'after your Rift clear'); }
    else if (k === 'party') addAff(n, 0.8, 'after partying up');
    else if (k === 'duel') addAff(n, 1, 'after your duel');
    else if (k === 'gift') addAff(n, 1, 'after your gift');
    else if (k === 'level' && n % 3 === 0) { const st = CAST.map(c => c[0]).filter(x => !api.inWorld(x) && !isFriend(x) && !S().rq.includes(x)); if (st.length) { const x = pick(st); S().rq.push(x); say(x, pick(['saw you on the Agency board. add me?', 'you were in my Rift group! add?', 'congrats on the level :) add me'])); phoneBadge('friends', true); } }
  }
  const xpBonus = () => perk('xp') + (S().feastT > now() ? 20 : 0);

  /* ---------- the Social app ---------- */
  const unread = () => ({ friends: S().rq.length + Object.keys(S().dm).filter(n => S().seen[n] === 0).length, mail: S().mail.filter(m => !m.read || (!m.got && m.gifts.length)).length, crew: (S().apps || []).length, rifts: 0 });
  const av = (n, col, big) => `<i class="av${big ? ' big' : ''}" style="--c:${col}">${esc((n || '?')[0].toUpperCase())}</i>`;
  const heartBar = h => `<span class="hearts">${[0, 1, 2, 3, 4].map(i => `<u class="${h >= (i + 1) * 2 ? 'f' : h >= i * 2 + 1 ? 'h' : ''}"></u>`).join('')}</span>`;
  const dot = n => `<s class="${onlineAt(n) ? 'on' : ''}"></s>`;

  function view() {
    const u = unread(), T = [['friends', 'Friends'], ['crew', 'Crew'], ['rifts', 'Rifts'], ['mail', 'Mail']];
    let h = `<div class="stabs">${T.map(([k, l]) => `<button data-st="${k}" class="${tab === k && !sub ? 'on' : ''}">${l}${u[k] ? `<em>${u[k]}</em>` : ''}</button>`).join('')}</div>`;
    if (sub && sub.who) return h + profile(sub.who);
    if (sub && sub.dm) return h + thread(sub.dm);
    if (sub && sub.mail != null) return h + letter(sub.mail);
    if (sub && sub.make) return h + maker();
    return h + ({ friends, crew: crewView, rifts: api.riftView, mail: mailView }[tab])();
  }
  function friends() {
    const s = S(), fr = Object.keys(s.fr), on = fr.filter(onlineAt).sort((a, b) => api.inWorld(b) - api.inWorld(a) || hearts(b) - hearts(a)), off = fr.filter(n => !onlineAt(n));
    const here = api.worldNames().filter(n => !s.fr[n]);
    const row = (n, extra = '') => { const c = BY[n], last = (s.dm[n] || []).slice(-1)[0]; return `<button class="srow" data-who="${esc(n)}">${av(n, c.col)}${dot(n)}<span><b>${esc(n)} <small class="lv">Lv ${lvlOf(n)}</small></b><small>${s.seen[n] === 0 && last ? '<em class="new">●</em> ' + esc(last[1]) : esc(statusOf(n))}</small></span>${extra || (s.fr[n] ? heartBar(hearts(n)) : '')}</button>`; };
    let h = `<p class="phnote">${fr.length} friend${fr.length === 1 ? '' : 's'} · ${on.length} online. Party, duel, gift and run gates with people to become friends.</p>`;
    if (s.rq.length) h += `<h5 class="sh">Friend requests</h5>` + s.rq.map(n => `<div class="srow req">${av(n, BY[n].col)}<span><b>${esc(n)} <small class="lv">Lv ${lvlOf(n)}</small></b><small>${esc(BY[n].bio)}</small></span><div class="rq2"><button data-acc="${esc(n)}" class="go">✓</button><button data-dec="${esc(n)}">✕</button></div></div>`).join('');
    if (on.length) h += `<h5 class="sh">Online</h5>` + on.map(n => row(n)).join('');
    if (here.length) h += `<h5 class="sh">Nearby</h5>` + here.map(n => row(n, `<em class="m">${api.distOf(n)}</em>`)).join('');
    if (off.length) h += `<h5 class="sh">Offline</h5>` + off.map(n => row(n)).join('');
    if (!fr.length && !s.rq.length) h += `<div class="empty">👋<b>No friends yet</b><small>Tap someone in the street, or the Nearby list, to party up, duel or hand them a gift.</small></div>`;
    return h;
  }
  function profile(n) {
    const c = BY[n], s = S(), f = s.fr[n], hb = hearts(n), b = bondOf(hb), cw = CREWS[c.crew], mine = crew(), here = api.inWorld(n);
    return `<div class="prof" style="--c:${c.col}"><button class="sback" data-back>‹ Back</button>${av(n, c.col, 1)}<b class="pn">${esc(n)}</b><small>Lv ${lvlOf(n)} · ${c.cls} · ${esc(statusOf(n))}</small>
      ${cw ? `<span class="ctag" style="--c:${cw.col}">[${cw.tag}] ${cw.name}</span>` : ''}<p>${esc(c.bio)}</p>
      ${f ? `<div class="bond">${heartBar(hb)}<small>${BONDS[b][1]}${b < 5 ? ` · ${BONDS[b + 1][1]} at ${BONDS[b + 1][0] / 2} ♥` : ''}</small></div>` : `<small class="dim">Not friends yet${s.aff[n] ? ` · warming up (${Math.round(s.aff[n] * 50)}%)` : ''}</small>`}</div>
      <div class="pbtns">${f ? `<button data-dm="${esc(n)}" class="go">💬 Message</button><button data-coffee="${esc(n)}">☕ Send a coffee · $8</button>` : `<button data-add="${esc(n)}" class="go">＋ Add friend</button>`}
      ${here ? `<button data-meet="${esc(n)}">📍 ${api.inParty(n) ? 'In your party · open' : 'Party / duel / trade'}</button>` : onlineAt(n) && f ? `<button data-dm="${esc(n)}">Ask to team up</button>` : ''}
      ${f && mine && mine.own && !mine.members.includes(n) ? `<button data-recruit="${esc(n)}">🛡 Invite to ${esc(mine.name)}</button>` : ''}${f ? `<button data-unf="${esc(n)}" class="ghost">Remove friend</button>` : ''}</div>`;
  }
  function thread(n) {
    const s = S(), t = s.dm[n] || [], c = BY[n]; s.seen[n] = 1;
    return `<div class="dmh"><button class="sback" data-back>‹</button>${av(n, c.col)}<span><b>${esc(n)}</b><small>${esc(statusOf(n))}</small></span></div><div class="dm">${t.map(([me, x, at]) => `<p class="${me ? 'me' : ''}">${esc(x)}<small>${ago(now() - at)}</small></p>`).join('') || `<small class="dim">Say hi to ${esc(n)}.</small>`}</div>
      <div class="quick">${QUICK.map(([k, l]) => `<button data-q="${k}">${l}</button>`).join('')}</div>`;
  }
  function crewView() {
    const c = crew();
    if (!c) return `<p class="phnote">Crews are guilds: a shared chat, a bank, weekly goals and perks that grow with the crew's level.</p>
      <button class="mk" data-make>＋ Start your own crew · $100</button><h5 class="sh">Crews looking for members</h5>` +
      Object.entries(CREWS).map(([id, C]) => `<div class="crow" style="--c:${C.col}"><i>${C.tag}</i><span><b>${C.name}</b><small>${C.motto}<br>${CAST.filter(x => x[5] === id).length + 6 + hash(id) % 14} members · lead ${C.lead}</small></span><button data-join="${id}" class="go">Join</button></div>`).join('');
    weekly('', 0); const W = WEEKLY[c.wk.i], need = crewNeed(c.lvl), apps = S().apps || [], feast = S().feastT > now();
    const roster = [[api.me(), myRank(), true], ...c.members.map((n, i) => [n, !c.own && n === (CREWS[c.id] || {}).lead ? 'Captain' : ['Officer', 'Member', 'Member', 'Recruit'][Math.min(3, i % 5)], false])];
    return `<div class="cbanner" style="--c:${c.col}"><i>${esc(c.tag)}</i><span><b>${esc(c.name)}</b><small>${esc(c.motto)}</small></span><em>Lv ${c.lvl}</em></div>
      <div class="cxp"><u style="width:${c.lvl >= 10 ? 100 : c.xp / need * 100}%"></u></div><small class="dim">${c.lvl >= 10 ? 'Max level' : `${Math.round(c.xp)} / ${need} crew XP`} · you are ${myRank()} · you gave ${Math.round(c.me || 0)}</small>
      <div class="cgrid"><div><small>Bank</small><b>${cash(Math.round(c.bank))}</b><button data-dep>Deposit $50</button></div><div><small>Feast ${feast ? '· on' : ''}</small><b>${feast ? Math.ceil((S().feastT - now()) / 60000) + ' min' : '+20% XP'}</b><button data-feast ${c.lvl < 3 || feast ? 'disabled' : ''}>${c.lvl < 3 ? 'Crew Lv 3' : 'Cook · $80 bank'}</button></div></div>
      <h5 class="sh">This week</h5><div class="wk"><b>${W[1]}</b><span class="jbar"><u style="width:${c.wk.p / W[2] * 100}%"></u></span><small>${c.wk.p} / ${W[2]} · reward $${60 + c.lvl * 15}, a trinket, 150 crew XP</small>${c.wk.p >= W[2] && !c.wk.got ? '<button data-wk class="go">Claim</button>' : c.wk.got ? '<small>✓ Claimed</small>' : ''}</div>
      ${apps.length && c.own ? `<h5 class="sh">Applications</h5>` + apps.map(n => `<div class="srow req">${av(n, BY[n].col)}<span><b>${esc(n)}</b><small>Lv ${lvlOf(n)} · ${BY[n].cls}</small></span><div class="rq2"><button data-app-ok="${esc(n)}" class="go">✓</button><button data-app-no="${esc(n)}">✕</button></div></div>`).join('') : ''}
      <h5 class="sh">Perks</h5><div class="perks">${PERKS.map(p => `<p class="${p[0] <= c.lvl ? 'on' : ''}"><i>${p[0]}</i>${p[1]}</p>`).join('')}</div>
      <h5 class="sh">Crew chat</h5><div class="dm crewdm">${(c.log || []).slice(-12).map(([n, x]) => n ? `<p class="${n === api.me() ? 'me' : ''}"><b>${esc(n)}</b> ${esc(x)}</p>` : `<p class="sys">${esc(x)}</p>`).join('') || '<small class="dim">Quiet in here.</small>'}</div>
      <div class="quick">${['hey crew 👋', 'rift anyone?', 'gg all', 'bank topped up'].map(l => `<button data-cs="${esc(l)}">${l}</button>`).join('')}</div>
      <h5 class="sh">Members · ${roster.length}</h5>${roster.map(([n, r, me]) => `<div class="srow">${av(n, me ? '#5fe0c8' : (BY[n] || {}).col || '#888')}${me ? '<s class="on"></s>' : dot(n)}<span><b>${esc(n)}${me ? ' (you)' : ''}</b><small>${r}${me ? '' : ' · ' + esc(statusOf(n))}</small></span></div>`).join('')}
      <button class="ghost wide" data-leave>${c.own ? 'Disband crew' : 'Leave crew'}</button>`;
  }
  function maker() {
    return `<button class="sback" data-back>‹ Back</button><div class="maker"><b>Start a crew</b><small>Costs $100. You become its Captain. Friends at Good friend or better may join you at once; more apply over time.</small>
      <input id="crewName" maxlength="18" placeholder="Crew name" value="${esc(sub.name || '')}" autocomplete="off"><div class="sw">${SWATCH.map(c => `<button data-sw="${c}" class="${sub.col === c ? 'on' : ''}" style="--c:${c}"></button>`).join('')}</div>
      <button class="go wide" data-found>Found the crew · $100</button></div>`;
  }
  function mailView() {
    const m = S().mail; if (!m.length) return `<div class="empty">✉️<b>No mail</b><small>Daily gifts, notes from friends and Rift loot arrive here.</small></div>`;
    return `<p class="phnote">Daily gift streak: ${S().streak || 0} day${S().streak === 1 ? '' : 's'}. Come back each day; day 7 is the big one.</p><div class="cal">${DAILY.map((d, i) => `<span class="${i < ((S().streak - 1) % 7) + 1 ? 'got' : ''}">${i + 1}</span>`).join('')}</div>` +
      m.map((x, i) => `<button class="srow mail ${x.read ? '' : 'unread'}" data-mail="${i}">${av(x.from, BY[x.from] ? BY[x.from].col : '#5fe0c8')}<span><b>${esc(x.sub)}</b><small>${esc(x.from)} · ${ago(now() - x.at)}</small></span>${x.gifts.length ? `<em class="m">${x.got ? '✓' : '🎁'}</em>` : ''}</button>`).join('');
  }
  function letter(i) {
    const m = S().mail[i]; if (!m) { sub = null; return mailView(); } m.read = 1;
    return `<button class="sback" data-back>‹ Mail</button><div class="letter"><b>${esc(m.sub)}</b><small>From ${esc(m.from)} · ${ago(now() - m.at)}</small><p>${esc(m.body)}</p>
      ${m.gifts.length ? `<div class="gifts">${m.gifts.map(([k, n]) => `<span>${api.itemIcon(k)}<b>${k === 'coin' ? '$' + n : n}</b></span>`).join('')}</div><button class="go wide" data-collect ${m.got ? 'disabled' : ''}>${m.got ? 'Collected' : 'Collect'}</button>` : ''}
      <button class="ghost wide" data-del>Delete</button></div>`;
  }

  function click(e) {
    const t = e.target, d = k => t.closest(`[data-${k}]`), v = k => d(k).dataset[k.replace(/-(.)/g, (_, c) => c.toUpperCase())];
    if (d('st')) { tab = v('st'); sub = null; sfx('ui'); }
    else if (d('back')) { sub = sub && sub.mail != null ? null : sub && sub.dm ? { who: sub.dm } : null; sfx('ui'); }
    else if (d('who')) { const n = v('who'); if (S().fr[n] || BY[n]) sub = { who: n }; sfx('ui'); }
    else if (d('acc')) { befriend(v('acc')); sfx('quest'); }
    else if (d('dec')) { const n = v('dec'); S().rq = S().rq.filter(x => x !== n); S().aff[n] = 0; sfx('ui'); }
    else if (d('add')) { const n = v('add'); if (hearts(n) >= 1 || onlineAt(n)) { befriend(n); toast(`You and ${n} are friends now.`); } else { addAff(n, 1); toast(`Request sent to ${n}.`); } sfx('quest'); }
    else if (d('unf')) { const n = v('unf'); delete S().fr[n]; sub = null; toast(`Removed ${n}.`); sfx('ui'); }
    else if (d('dm')) { sub = { dm: v('dm') }; sfx('ui'); }
    else if (d('q')) { send(sub.dm, v('q')); return; }
    else if (d('coffee')) { const n = v('coffee'); if ((P.inv.coin || 0) < 8) { toast('Not enough cash.'); sfx('deny'); return; } P.inv.coin -= 8; api.renderInv(); say(n, '☕ sent you a coffee', true); addAff(n, 0.7); setTimeout(() => { say(n, pick(['thank youuu ☕', 'coffee!! you get me', 'aw. next one is on me'])); rerender(); }, 1200); sfx('coin'); }
    else if (d('meet')) { api.meet(v('meet')); return; }
    else if (d('recruit')) { const n = v('recruit'); if (hearts(n) >= 4) { say(n, `want to join ${crew().name}?`, true); setTimeout(() => { say(n, 'yes!! i’m in'); joinMember(n); rerender(); }, 1400); } else { toast(`${n} doesn't know you well enough yet (Friend ♥♥ needed).`); sfx('deny'); } }
    else if (d('make')) { sub = { make: 1, col: SWATCH[0], name: '' }; sfx('ui'); }
    else if (d('sw')) { sub.name = ($('#crewName') || {}).value || ''; sub.col = v('sw'); sfx('ui'); }
    else if (d('found')) { if (createCrew(($('#crewName') || {}).value || '', sub.col)) { sub = null; tab = 'crew'; } }
    else if (d('join')) { joinCrew(v('join')); }
    else if (d('leave')) { if (confirm(crew().own ? 'Disband your crew? The bank is lost.' : 'Leave the crew?')) { leaveCrew(); sfx('ui'); } }
    else if (d('dep')) { const c = crew(); if ((P.inv.coin || 0) < 50) { toast('You need $50.'); sfx('deny'); return; } P.inv.coin -= 50; c.bank += 50; crewXP(50, true); weekly('bank', 50); api.renderInv(); sfx('coin'); crewLine('', `${api.me()} put $50 in the bank.`); }
    else if (d('feast')) { const c = crew(); if (c.bank < 80) { toast('The bank needs $80.'); sfx('deny'); return; } c.bank -= 80; S().feastT = now() + 600000; banner(c.name.toUpperCase(), 'CREW FEAST', '+20% XP for ten minutes', 'level', 3000); sfx('rank'); crewLine('', `${api.me()} cooked a feast. +20% XP for everyone!`); }
    else if (d('wk')) { const c = crew(); c.wk.got = 1; give('coin', 60 + c.lvl * 15, P.x, P.y - 24); api.trinket(1); crewXP(150, true); banner(c.name.toUpperCase(), 'WEEKLY GOAL', 'Claimed · see you next week', 'clear', 3200); sfx('level'); }
    else if (d('cs')) { const c = crew(), l = v('cs'); crewLine(api.me(), l); const on = c.members.filter(onlineAt); if (on.length) setTimeout(() => { crewLine(pick(on), pick(['o7', 'yes!', 'gg', 'ty captain', 'on my way', '❤️'])); rerender(); }, 1200); }
    else if (d('app-ok')) { const n = v('app-ok'); S().apps = (S().apps || []).filter(x => x !== n); joinMember(n); }
    else if (d('app-no')) { const n = v('app-no'); S().apps = (S().apps || []).filter(x => x !== n); }
    else if (d('mail')) { sub = { mail: +v('mail') }; sfx('ui'); }
    else if (d('collect')) collect(S().mail[sub.mail]);
    else if (d('del')) { S().mail.splice(sub.mail, 1); sub = null; sfx('ui'); }
    else if (api.riftClick && api.riftClick(t)) return;
    else return;
    save(); rerender();
  }
  function mount(el, re) { rootEl = el; rerender = () => { if (!rootEl.isConnected) return; const st = rootEl.scrollTop; rootEl.innerHTML = view(); const dm = rootEl.querySelector('.dm'); if (dm) dm.scrollTop = dm.scrollHeight; rootEl.scrollTop = st; const b = unread(); phoneBadge('friends', b.friends + b.mail + b.crew > 0); if (re) re(); }; rerender(); }
  function open(t, who) { tab = t || tab; sub = who ? { who } : null; }

  return { tick, event, mail, daily, xpBonus, perk, crew, crewTag: () => (crew() ? crew().tag : ''), title: () => crewLvl() >= 10, isFriend, hearts, mount, click, open, rerender: () => rerender(), unread, befriend, addAff, BY };
}
