// Chirp: the city's social feed, on your phone. Aozora talks about itself all day (the news desk, the Metro, the food
// trucks, the Hunter Association, your crew), and it talks about you: rob the Aozora Mart and a clerk's shaky post goes
// round, lead the police on a chase and the traffic account films it, hold a Gate and the hunters cheer. Like posts,
// post your own status, and watch the likes come in; followers grow from them, and at dawn a sponsor pays a little for
// every hundred. A dot on the app when someone mentions you.
const ACCT = {
  news: ['Aozora News', '@aozora_news', '📰', '#5fe0c8'], metro: ['Sakura Line', '@sakura_line', '🚇', '#ff6ad5'], eats: ['Neon Row Eats', '@neonrow_eats', '🍜', '#ff8a5a'],
  hunt: ['Hunter Assoc.', '@gatewatch', '🌀', '#b57aff'], traffic: ['AozoraTraffic', '@aozora_traffic', '🚦', '#8fd3ff'], mart: ['Aozora Mart', '@aozoramart', '🏪', '#5fe0c8'],
  cafe: ['Café Hoshi', '@cafe_hoshi', '☕', '#ff9ab8'], police: ['Aozora PD', '@aozora_pd', '🚓', '#7aa8ff'], exch: ['Aozora Exchange', '@aoz_exchange', '📈', '#5fe0c8'], hana: ['Hana (Mart clerk)', '@hana_nightshift', '🌱', '#7ad08a'],
  cab: ['Aozora Cabs', '@aozoracabs', '🌸', '#ff6ad5'], busk: ['Kai plays guitar', '@kai_underground', '🎸', '#b57aff'], club: ['Neon Club', '@neonclub_aozora', '🪩', '#ff6ad5'], weather: ['Sky Watch', '@aozora_sky', '☁', '#cfe8ff'], bus: ['Sakura Loop', '@route8', '🚌', '#5fe0c8'],
};
const CHATTER = [
  ['news', 'City council approves two more Sakura Line trains for rush hour. #SakuraLine'], ['metro', 'All Sakura Line services running on time. Mind the gap 🌸'],
  ['eats', 'Takoyaki truck parked by the plaza till late tonight. Get there before the hunters do. #NeonRowEats'], ['hunt', 'Reminder: Gate activity is confined to the west clearing. The city itself is safe. #GateWatch'],
  ['traffic', 'Light traffic on the ring road. Buses running every few minutes. #AozoraTraffic'], ['mart', 'Karaage Bento restocked. Hot coffee is always on. #AozoraMart'],
  ['bus', 'Route 8 is the cheapest sightseeing tour in Aozora: $2, eight stops, sea views. #SakuraLoop'], ['cab', 'Need a ride? Open the Cabs app. Pink cars, fair meters. #AozoraCabs'],
  ['hana', 'someone bought 6 melon pans at 3am and honestly respect'], ['hana', 'the coffee machine is making a noise I do not like'],
  ['news', 'Aozora Bank reports record deposits this quarter. "People feel safer with money in the bank," says a spokesperson.'], ['exch', 'Hollow Labs up on Gate research news. Analysts split. #AOZX'],
  ['police', 'Officers patrolling downtown tonight. If you see something, say something. #AozoraPD'], ['hunt', 'New hunters: an S-rank never fights alone. Bring your party. #GateWatch'],
  ['eats', 'Ramen tip: spicy broth = crit buff. Trust us. #NeonRowEats'], ['metro', 'Neon Row station looking gorgeous tonight 🌃 #SakuraLine'], ['busk', 'new spot on the platform today. come say hi, bring requests 🎸'], ['metro', 'Tip: tap Wait on the platform and the next train is never far. #SakuraLine'],
];
const FRIEND = [['Kestrel', '#b47cff'], ['ashfern', '#7ad08a'], ['tobi_77', '#8fd3ff'], ['Mira', '#ff6ad5'], ['Duun', '#ff8a5a']];
const FRIEND_LINES = ['anyone up for a Rift raid later?', 'the view from the bus at sunset >>>', 'just lost all my cash to a hospital bill. use the bank kids', 'konbini chicken is elite. that is all',
  'who keeps tagging the walls downtown, they are actually good', 'flash step timing finally clicked for me', 'saw a dropped wallet on the sidewalk and someone got there first. pain', 'Neon Beat high score: do not ask'];
export function initFeed(api) {
  const { P, sfx, toast, save, badge, name, clock, stars, rerender, onCash } = api;
  const F = () => (P.stats.chirp ||= { posts: [], fol: 12, lastPost: -1, payDay: -1, nid: 1 });
  let chatT = 6, lastStars = 0, redraw = 0;
  const stamp = () => { const c = clock(), h = ((c.t + 0.25) % 1) * 24; return `Day ${c.day} · ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; };
  function post(who, text, o = {}) {
    const f = F(), a = ACCT[who], fr = !a && FRIEND.find(q => q[0] === who); const p = { id: f.nid++, who, name: a ? a[0] : fr ? fr[0] : who, h: a ? a[1] : o.me ? me() : '@' + (fr ? fr[0].toLowerCase() : who), av: a ? a[2] : (fr ? fr[0][0] : '★'), col: a ? a[3] : fr ? fr[1] : '#ff6ad5',
      text, img: o.img || null, t: stamp(), likes: o.likes ?? ((Math.random() * 40) | 0), liked: false, me: !!o.me, grow: o.me ? 20 + ((Math.random() * 60) | 0) : 0, hot: !!o.hot };
    f.posts.unshift(p); if (f.posts.length > 40) f.posts.length = 40; let ni = 0; for (const q of f.posts) if (q.img && ++ni > 4) q.img = null; /* only the newest few photos keep their picture: saves stay small */ if (o.mention) { badge(true); toast(`💬 Chirp: ${p.name} mentioned you.`, 1800); } rerender(); return p;
  }
  const me = () => '@' + String(name() || 'you').toLowerCase().replace(/[^a-z0-9_]/g, '');
  // what the city says when you do something
  function event(k, d) {
    const m = me();
    if (k === 'rob') { post('hana', `someone just held up the register at gunpoint. i'm fine. hands are still shaking. #AozoraMart`, { hot: true, likes: 340 }); post('news', `BREAKING: armed robbery at the Aozora Mart downtown. Police are looking for ${m}. #AozoraPD`, { hot: true, mention: true, likes: 812 }); }
    else if (k === 'shoplift') post('hana', `${m} just walked out with a basket they did not pay for. i saw your face. #AozoraMart`, { mention: true, likes: 96 });
    else if (k === 'chase') post('traffic', `Police pursuit in progress downtown, ${d || 3} stars. Avoid the area. Is that ${m}?? 🚓🚓🚓`, { hot: true, mention: true, likes: 1204 });
    else if (k === 'busted') post('police', `Suspect ${m} in custody. Fined and released. Stay out of trouble. #AozoraPD`, { mention: true, likes: 233 });
    else if (k === 'wasted') post('news', `Hunter hospitalised downtown, now recovering. Reminder: Aozora Bank keeps your cash safe. #StaySafe`, { likes: 58 });
    else if (k === 'gate') post('hunt', 'GATE BREAK west of the city! All available hunters to the clearing. #GateWatch', { hot: true, likes: 520 });
    else if (k === 'gateWin') post('hunt', `Gate sealed. Thank you ${m} and every hunter who held the line 🌸 #GateWatch`, { mention: true, likes: 960 });
    else if (k === 'cabrun') post('cab', `To the passenger who ran off without paying the fare: we have your face on the dashcam, ${m}. #AozoraCabs`, { mention: true, likes: 410 });
    else if (k === 'buy') post('mart', d === 'laptop' ? `Another Aozora Air laptop sold today. Welcome to the Exchange, ${m} 💻` : `${m} picked up a new book bag. Looks good on you 🎒`, { mention: true, likes: 40 });
    else if (k === 'fare') post('metro', `Fare evasion is a crime. We saw that vault at the gates, ${m}. $4 is cheaper than a fine 🌸 #SakuraLine`, { mention: true, likes: 180 });
    else if (k === 'car') post('traffic', `${m} just drove a brand-new ${(d || 'car').toLowerCase()} off the Aozora Motors lot. Fresh plates, zero miles 🚗✨ #AozoraMotors`, { mention: true, likes: 240 + ((Math.random() * 300) | 0) });
    else if (k === 'red') post('traffic', `Spotted: ${m} blowing straight through a red at a downtown junction. In front of a squad car. Bold. 🚦 #AozoraTraffic`, { mention: true, likes: 140 + ((Math.random() * 200) | 0) });
    else if (k === 'gang') post('police', `Reports of Crimson Fang members gathering on a downtown corner. Residents are advised to steer clear. #AozoraPD`, { likes: 90 + ((Math.random() * 120) | 0) });
    else if (k === 'turf') post('news', `${m} just ran the Crimson Fang off a downtown corner, bare-handed. The street is cheering 👊✨ #AozoraHero`, { mention: true, hot: true, likes: 420 + ((Math.random() * 500) | 0) });
    else if (k === 'cook') post('news', `Home cooking is back: ${m} just plated a picture-perfect ${({ tkg: 'tamago gohan', salad: 'garden bowl', matcha: 'matcha latte', parfait: 'berry parfait', don: 'salmon don', ramen: 'bowl of miso ramen', okono: 'okonomiyaki', curry: 'katsu curry' })[d] || 'dinner'} 🍳✨ #AozoraEats`, { mention: true, likes: 180 + ((Math.random() * 260) | 0) });
    else if (k === 'spray') post('police', `Units lost visual on a suspect vehicle near the west avenue. It seems to have... changed colour? Stay alert. #AozoraPD`, { likes: 310 + ((Math.random() * 200) | 0) });
    else if (k === 'jack') post('traffic', `Carjacking on a downtown street: a ${(d || 'car').toLowerCase()} was taken at the lights. Witnesses name ${m}. 🚓 #AozoraTraffic`, { hot: true, mention: true, likes: 300 + ((Math.random() * 400) | 0) });
    else if (k === 'rescue') post('news', `Local hero ${m} grappled up a downtown rooftop to rescue ${d || 'a cat'} the cat 🐱 The kid says thank you. #AozoraHeroes`, { mention: true, likes: 600 + ((Math.random() * 600) | 0) });
    else if (k === 'club') post('club', `${m} owned the dance floor tonight 🪩 DJ Kira on the decks till 4. #NeonClub`, { mention: true, likes: 120 + ((Math.random() * 160) | 0) });
    else if (k === 'busk') post('busk', `shoutout to ${m} for the tip today 🎸 playing ${d || 'underground'} all week. #SakuraLine`, { mention: true, likes: 25 + ((Math.random() * 40) | 0) });
    else if (k === 'party') post('news', `Neighbours report music, dancing and a LOT of snacks at ${m}'s place tonight. Spotted: ${d} 🎉🪩 #AozoraNights`, { mention: true, hot: true, likes: 150 + ((Math.random() * 300) | 0) });
    else if (k === 'job') post('cafe', `Big news at Café Hoshi: ${m} just made ${d}! Come say hi, they make a mean latte ☕🌸`, { mention: true, likes: 60 + ((Math.random() * 120) | 0) });
    else if (k === 'bond') { const [nm, lv] = String(d).split('|'); post(nm, lv === 'Best Friend' ? `${m} is officially my best friend now. no take-backs 💗` : `hung out with ${m} today. we're ${lv.toLowerCase()}s now, i think? 🌸`, { mention: true, likes: 30 + ((Math.random() * 90) | 0) }); }
    else if (k === 'stock') post('exch', d, { likes: 70 });
    else if (k === 'news') post('news', d, { likes: 120 });
    save();
  }
  // the player's own posts: a few ready-made lines that fit what is going on
  function mine() {
    const c = clock(), s = stars(), L = [];
    if (s) L.push(`cops on me rn, ${s} stars. wish me luck 🚨`); if (c.rain) L.push('rainy day in Aozora. umbrella szn ☔'); if (c.night) L.push('Neon Row at night hits different 🌃');
    L.push('just a hunter on the Sakura Line, vibing 🌸', 'konbini run. bento + coffee = perfect', 'who wants to run a Gate tonight? 🌀', 'new personal best on the Neon Beat app 🎧', 'saving up for a Nova Pro 💻');
    return L.slice(0, 4);
  }
  function myPost(i) {
    const f = F(), c = clock(), L = mine(); if (f.lastPost === Math.floor(c.day * 24 + ((c.t + 0.25) % 1) * 24)) { sfx('deny'); toast('You already posted this hour. Let it breathe.'); return; }
    f.lastPost = Math.floor(c.day * 24 + ((c.t + 0.25) % 1) * 24); post(name() || 'You', L[i % L.length], { me: true, likes: 0 }); sfx('ui'); save();
  }
  // a photo from the phone camera, posted with a small thumbnail
  let lastPhoto = -99;
  function photo(img, place, filter) {
    const now = performance.now() / 1000; if (now - lastPhoto < 20) return; lastPhoto = now;
    const lines = [`out in ${place} 📸`, `${place} hits different today`, `caught this in ${place}`, `${place}. no filter needed${filter && filter !== 'none' ? ' (ok one filter)' : ''}`];
    const p = post(name() || 'You', lines[(Math.random() * lines.length) | 0] + ' #AozoraSnaps', { me: true, likes: 0, img }); p.grow = 60 + ((Math.random() * 140) | 0); save();
    toast('📸 Posted to Chirp. Watch the likes roll in.', 1800);
  }
  function like(id) { const p = F().posts.find(q => q.id === id); if (!p) return; p.liked = !p.liked; p.likes += p.liked ? 1 : -1; sfx('tick'); rerender(); }
  function tick(dt) {
    const f = F(), s = stars();
    if (s >= 3 && lastStars < 3) event('chase', s); lastStars = s;
    for (const p of f.posts) if (p.grow > 0 && Math.random() < dt * 2) { const n = 1 + ((Math.random() * 3) | 0); p.likes += n; p.grow -= n; if (p.me) f.fol += Math.random() < 0.4 ? 1 : 0; redraw = 1; }
    if (redraw && Math.random() < dt) { redraw = 0; rerender(); }
    if ((chatT -= dt) <= 0) { chatT = 45 + Math.random() * 50; if (Math.random() < 0.35) { const fr = FRIEND[(Math.random() * FRIEND.length) | 0]; post(fr[0], FRIEND_LINES[(Math.random() * FRIEND_LINES.length) | 0]); } else { const c = CHATTER[(Math.random() * CHATTER.length) | 0]; post(c[0], c[1]); } }
    // a sponsor pays at dawn for every hundred followers
    const d = clock().day; if (f.payDay !== d) { if (f.payDay >= 0 && f.fol >= 100) { const n = Math.floor(f.fol / 100) * 5; onCash(n); toast(`💬 Chirp sponsor: +$${n} for your ${f.fol} followers.`, 2400); } f.payDay = d; }
  }
  function view() {
    const f = F(), L = mine(), tags = ['#AozoraMart', '#GateWatch', '#SakuraLine', '#NeonRowEats', '#AozoraPD'];
    const hot = f.posts.filter(p => p.hot).slice(0, 1)[0];
    return `<div class="chirp"><div class="chHead"><div><b>Chirp</b><small>${f.fol.toLocaleString()} followers · ${me()}</small></div><span>${tags.slice(0, 3).map(t => `<em>${t}</em>`).join('')}</span></div>
      <div class="chCompose"><small>✎ Tap to post</small><div>${L.map((t, i) => `<button data-chirp="post" data-v="${i}">${t}</button>`).join('')}</div></div>
      ${hot ? `<div class="chTrend">▲ Trending: ${hot.text.slice(0, 70)}${hot.text.length > 70 ? '…' : ''}</div>` : ''}
      <div class="chList">${f.posts.map(p => `<div class="chPost${p.me ? ' me' : ''}${p.hot ? ' hot' : ''}"><i style="--c:${p.col}">${p.av}</i><div><b>${p.name}<small>${p.h} · ${p.t}</small></b>${p.img ? `<img class="chImg" src="${p.img}" alt="">` : ''}<p>${p.text.replace(/(#\w+)/g, '<em>$1</em>').replace(/(@[a-z0-9_]+)/gi, '<u>$1</u>')}</p>
        <button data-chirp="like" data-v="${p.id}" class="${p.liked ? 'on' : ''}">${p.liked ? '♥' : '♡'} ${p.likes.toLocaleString()}</button></div></div>`).join('') || '<div class="chEmpty">Nothing yet. The city is waking up.</div>'}</div></div>`;
  }
  function click(e) { const b = e.target.closest('[data-chirp]'); if (!b) return false; if (b.dataset.chirp === 'like') like(+b.dataset.v); else if (b.dataset.chirp === 'post') myPost(+b.dataset.v); return true; }
  return { post, event, tick, view, click, photo, get followers() { return F().fol; } };
}
