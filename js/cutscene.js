import {lineSeconds} from './line-time.js';
// Proper cutscenes: a small film director. A scene is a list of shots. Each shot names a camera move (wide, low,
// over-the-shoulder, close-up, orbit, crane, two-shot), the two actors it frames, a subtitle with the speaker's name,
// and, for a boss, a Genshin-style name card. Shots cut hard, the lens drifts a little inside each one, the HUD goes
// and letterbox bars come in. Dialogue plays through. Silent shots can still be shortened.
// The renderer reads view() each frame and places the lens; this file only decides what the shot is.
const HERO_LINES = { // what your hero says in a scene, by their character
  1: { taunt: 'Talk less. Swing more.', home: '…Quiet. I like it.', city: 'So this is Aozora.', clear: 'Stay down.' },
  2: { taunt: 'Statistically, you should run.', home: 'Shelves! So many shelves!', city: 'Aozora. I have read so much about it.', clear: 'Notes: they fold easily.' },
  3: { taunt: 'Ooh, a big one! Finally!', home: 'Mine! All mine!', city: 'Wow. Look at all the lights!', clear: 'Too slow, too slow!' },
  4: { taunt: 'Keep up with the beat, big guy.', home: 'Good acoustics. I am throwing a party.', city: 'This city has a rhythm.', clear: 'And… scene.' },
  5: { taunt: 'Walk away. This is your last chance.', home: 'A place to rest. Thank you, city.', city: 'Breathe. A new start.', clear: 'It is over. Go home.' },
  6: { taunt: 'The night is young. You are not.', home: 'Dark curtains. Perfect.', city: 'Neon and shadows. My kind of town.', clear: 'Embers remember.' },
};
import { openPrologue } from './prologue.js';
export function initCuts(api) {
  const { P, $, sfx, babble, hold, heroName, settings = {} } = api;
  document.body.insertAdjacentHTML('beforeend', '<div id="cutUI" aria-live="polite"><div id="cutTitle"><small></small><b></b><span></span></div><div id="cutSub"><b></b><span></span></div><button id="cutTap" aria-label="Next"></button><button id="cutSkip">Skip ››</button></div>');
  const ui = $('#cutUI'), sub = $('#cutSub'), title = $('#cutTitle');
  let cut = null, opening=null;
  const line = kind => (HERO_LINES[P.look.avatar | 0] || HERO_LINES[1])[kind];
  /* ---------- the scenes ---------- */
  function gateLine(cam,who,text,ring=false){
    return {cam,a:'hero',b:'gate',dur:2.8,line:{who,text,col:'#f1c4ce'},on:ring?()=>sfx('bell'):null};
  }
  // The Choir films keep the hero on stage, acting out their own lines.
  // A null speaker is the hero. A chosen name can match one of the voices.
  function choirLine(cam,who,text,ring=false){
    const own=who===null,shot=gateLine(cam,own?heroName():who,text,ring);
    shot.line.v=own?330:240;
    // A hero flinches at someone else's bell, never in the middle of their own line.
    return {...shot,cast:true,ring:ring&&!own,on(){P.cutTalk=own?1:0;shot.on?.()}};
  }
  const SCENES = {
    firstAlarm:()=>[
      gateLine('gateWide',heroName(),'I’ve got the rope, Sable. Tell me when.'),
      gateLine('gateBell','Sable','Now. Let go before the pull comes back.',true)
    ],
    firstReply:()=>[
      gateLine('gateBell',heroName(),'That was my hand on the other side.'),
      gateLine('gateWide','Sable','Step back. It’s winding the rope again.',true)
    ],
    secondAlarm:()=>[
      gateLine('gateBell','A familiar voice','Heels against the post.',true),
      gateLine('gateWide',heroName(),'You’ve got his voice. You forgot he told me to keep moving.')
    ],
    glassReply:()=>[
      gateLine('gateWide','Sable','Nothing left on the road. Why is it still ringing?'),
      gateLine('gateBell',heroName(),'Two tugs. Wait. There’s the answer.',true)
    ],
    gardenBell:()=>[
      gateLine('vigilBell','Ada','When it calls the last name, don’t let go of the rope.'),
      {...gateLine('vigilFlames','The Lattice','Ten thousand. The roll is closed.'),b:'shrine',on:()=>sfx('bellFar')},
      {...gateLine('vigilChoir',heroName(),'One more. I’ll meet you beyond the garden.'),b:'shrine'}
    ],
    glassBell:()=>[
      gateLine('vigilBell','Sable','It’s counting the space between the knocks.'),
      {...gateLine('vigilFlames','The other side','Two to say I’m safe. Two to bring me home.'),b:'shrine',on:()=>sfx('bellFar')},
      {...gateLine('vigilChoir',heroName(),'Leave the gate open, Sable. I’ll draw it past the ward.'),b:'shrine'}
    ],
    secondSelf:()=>[
      gateLine('mirrorWrist',heroName(),'Look at its wrist. It even copied the knot.'),
      gateLine('mirrorFace','The Mirror','I waited for him, too.'),
      gateLine('mirrorCrown',heroName(),'Then you know he never pulled back.')
    ],
    ashWatch:()=>[
      gateLine('gateWide',heroName(),'Vara? There’s a strip of paper in the bell.'),
      gateLine('gateBell','In Vara’s voice','Cancel both beds.',true),
      gateLine('gateWide',heroName(),'She wouldn’t leave her sister behind.')
    ],
    numberCalled:()=>[
      gateLine('gateBell','The Lattice','Ten thousand and one.',true),
      gateLine('gateWide',heroName(),'That’s the number Pell wrote down for me.')
    ],
    tideBell:()=>[
      gateLine('vigilBell','Wren','Thirty-eight. Thirty-nine.'),
      {...gateLine('vigilFlames','Ilsa','Wren, there’s a blank beside the last name.'),b:'shrine',on:()=>sfx('bellFar')},
      {...gateLine('vigilChoir',heroName(),'Leave it open. I’m going out past the ward.'),b:'shrine'}
    ],
    fortyNames:()=>[
      gateLine('tideCoat','Jun','That one. He fixed the strap on my bag.'),
      gateLine('tideHelm',heroName(),'Bram. Your little girl’s waiting for you.')
    ],
    emberBell:()=>[
      gateLine('vigilBell',heroName(),'Four hundred and twelve. Maren.'),
      {...gateLine('vigilFlames','A small voice','Is she still waiting?'),b:'shrine',on:()=>sfx('bellFar')},
      {...gateLine('vigilChoir',heroName(),'She saved you a bed by the window.'),b:'shrine'}
    ],
    antlers:()=>[
      gateLine('stagCrown','Maren','You walk too fast.'),
      gateLine('stagEye',heroName(),'I’ll wait. Take your time.')
    ],
    vigil:()=>[
      gateLine('vigilBell',heroName(),'Corin. Ansel. Rue.'),
      {...gateLine('vigilFlames','Two more voices','Here. We’re still here.'),b:'shrine',on:()=>sfx('bellFar')},
      {...gateLine('vigilChoir','Ilsa','Five. I’ve got the sixth. Draw it south!'),b:'shrine',on:()=>sfx('bellFar')}
    ],
    rollCall:()=>[
      choirLine('gateWide','A voice beyond the stones','Ilsa?'),
      choirLine('gateHero',null,'She sent me. Who’s taking the roll?'),
      choirLine('gateWide','The Choir','One voice in her place. Step forward.',true)
    ],
    splitPine:()=>[
      choirLine('gateBell','One voice','Tell Ilsa I kept her shield.'),
      choirLine('gatePine',null,'The pine on the rubbing. Even the bend in that branch.'),
      choirLine('gateHero',null,'I’m taking this back to her.')
    ],
    noonBell:()=>[
      choirLine('gateHero',null,'Pell, keep your eyes on that page.'),
      choirLine('gateBell','The Choir','Strike out the living. Call back the dead.',true)
    ],
    threeCrosses:()=>[
      choirLine('gateWide','Three voices','Corin. Ansel. Rue.'),
      choirLine('gateHero',null,'Three names. Did you get them, Pell?',true)
    ],
    rook: c => [ // the first time you walk into a Fang boss
      { dur: 2.2, cam: 'wide', a: 'hero', b: 'foe', side: 1, line: { who: 'Rook', text: 'Well, well. Fresh meat on Fang turf.', col: '#ff6ad5', v: 150 }, on: () => { c.foe.cutTalk = 1; } },
      { dur: 3.0, cam: 'low', a: 'hero', b: 'foe', side: -1, title: { s: 'CRIMSON FANG BOSS', b: 'Rook', sub: 'Gets back up. Once.' }, line: { who: 'Rook', text: 'Name\'s Rook. Remember it. It\'s the last thing you\'ll hear.', col: '#ff6ad5', v: 150 }, act: (u, dt) => step(c.foe, c.hero, dt, 18) },
      { dur: 2.0, cam: 'ots', a: 'foe', b: 'hero', side: 1, line: { who: heroName(), text: line('taunt'), col: '#b6f7ea' }, on: () => { c.foe.cutTalk = 0; P.cutTalk = 1; } },
      { dur: 1.5, cam: 'close', a: 'hero', b: 'foe', side: -1, line: { who: 'Rook', text: 'Get them!', col: '#ff6ad5', v: 150 }, on: () => { P.cutTalk = 0; c.foe.cutTalk = 1; } },
    ],
    rookAgain: c => [ // every boss after: just the name card
      { dur: 2.4, cam: 'low', a: 'hero', b: 'foe', side: Math.random() < 0.5 ? 1 : -1, title: { s: 'CRIMSON FANG BOSS', b: 'Rook', sub: 'Back for another round.' }, line: { who: 'Rook', text: ['You again? Good.', 'This time you stay down.', 'Fang never forgets.'][(Math.random() * 3) | 0], col: '#ff6ad5', v: 150 }, on: () => { c.foe.cutTalk = 1; } },
    ],
    prism: c => [ // the world boss wakes
      { dur: 2.6, cam: 'crane', a: 'hero', b: 'foe', side: 1, line: { who: '', text: 'The ground hums. Light folds in on itself.', col: '#c9d2e4' } },
      { dur: 3.0, cam: 'low', a: 'hero', b: 'foe', side: -1, title: { s: 'WORLD BOSS', b: 'Aether Prism', sub: 'Break its elemental shell, then strike the core.' } },
      { dur: 1.7, cam: 'close', a: 'foe', b: 'hero', side: 1, line: { who: heroName(), text: line('taunt'), col: '#b6f7ea' }, on: () => { P.cutTalk = 1; } },
    ],
    home: c => (c.street = { x: c.hero.x * 2 - c.at.x, y: c.hero.y * 2 - c.at.y }, [ // you just bought a house: the house, then you in front of it
      { dur: 3.0, cam: 'wide', a: 'hero', b: 'at', side: 1, title: { s: 'YOUR PLACE', b: 'Home Sweet Home', sub: 'Bed, wardrobe, TV, kitchen, shower. Tap Home at the door.' } },
      { dur: 2.2, cam: 'low', a: 'street', b: 'hero', side: -1, line: { who: heroName(), text: line('home'), col: '#b6f7ea' }, on: () => { P.cutTalk = 1; } },
    ]),
    city: c => [ // first steps downtown
      { dur: 3.4, cam: 'orbitHi', a: 'hero', b: 'hero', side: 1, title: P.stats.lostForest?.college ? {s:'AETHERIS',b:'Vigil Square',sub:'Six candles. Only one still burning.'} : { s: 'NOW ENTERING', b: 'Aozora Downtown', sub: 'Shops, jobs, cars, trouble. Your city now.' } },
      { dur: 2.0, cam: 'close', a: 'ahead', b: 'hero', side: 1, line: { who: heroName(), text: P.stats.lostForest?.college?'That bell sounds like the one outside our cottage.':line('city'), col: '#b6f7ea' }, on: () => { P.cutTalk = 1; } },
    ],
    turf: c => [ // the last of a gang goes down
      { dur: 2.4, cam: 'orbit', a: 'hero', b: 'hero', side: 1, line: { who: heroName(), text: line('clear'), col: '#b6f7ea' }, title: { s: 'CRIMSON FANG', b: 'Turf Cleared', sub: c.sub || '' } },
    ],
  };
  function step(e, to, dt, stop) { if (!e || !to) return; const d = Math.hypot(to.x - e.x, to.y - e.y); if (d > stop) { e.x += (to.x - e.x) / d * 26 * dt; e.y += (to.y - e.y) / d * 26 * dt; } e.ang = Math.atan2(to.y - e.y, to.x - e.x); }
  /* ---------- running a scene ---------- */
  function play(id, ctx = {}) {
    if(cut || opening)return false;
    if(id==='opening'){
      hold(true);
      document.body.classList.add('cut');
      opening=openPrologue({...api,ilsa:ctx.ilsa,save:ctx.save,finish:parcel=>{
        opening=null;
        document.body.classList.remove('cut');
        hold(false);
        ctx.after(parcel);
      }});
      return true;
    }
    if(!SCENES[id])return false;
    const c = { hero: P, ...ctx }; if (!c.ahead) { const a = P.angle || 0; c.ahead = { x: P.x + Math.cos(a) * 40, y: P.y + Math.sin(a) * 40 }; }
    const shots = SCENES[id](c).map(s => ({ ...s, dur: Math.max(s.dur, s.line ? Math.max(1 + s.line.text.length / 24,lineSeconds(s.line.text,s.line.voiceSeconds)) : 0) * (s.line && settings.longMessages ? 2 : 1) }));
    cut = { id, c, shots, i: -1, t: 0, k: 0, typed: 0 }; hold(true); document.body.classList.add('cut'); if(ctx.gate)document.body.classList.add('westFilm');else sfx('dash'); next(); return true;
  }
  function next() {
    const c = cut; if (!c) return; c.i++; c.t = 0; c.typed = 0; if (c.i >= c.shots.length) return end();
    const s = c.shots[c.i];
    // Shorten silent travel only when there is no dialogue left to miss.
    $('#cutSkip').hidden = c.shots.slice(c.i).some(shot=>shot.line);
    $('#cutTap').disabled = !!s.line;
    if (s.on) s.on(); const A = actor(s.a), B = actor(s.b);
    if (A && B && s.a === 'hero' && B !== P) P.angle = Math.atan2(B.y - (s.cast ? 32 : 0) - P.y, B.x - P.x); // the hero squares up to whoever they face; the arch stands north of its mark
    sub.classList.toggle('on', !!s.line); if (s.line) { sub.querySelector('b').textContent = s.line.who || ''; sub.querySelector('b').style.color = s.line.col || '#b6f7ea'; sub.querySelector('span').textContent = ''; sub.classList.toggle('nar', !s.line.who); }
    if (s.title) { title.querySelector('small').textContent = s.title.s; title.querySelector('b').textContent = s.title.b; title.querySelector('span').textContent = s.title.sub || ''; title.classList.remove('on'); void title.offsetWidth; title.classList.add('on'); sfx(c.i ? 'rank' : 'quest'); }
    else if (c.i&&!c.c.gate) sfx('ui');
  }
  function end() {
    const c = cut; if (!c) return; cut = null; for (const o of [P, c.c.foe]) if (o) o.cutTalk = 0;
    document.body.classList.remove('cut','westFilm'); sub.classList.remove('on'); title.classList.remove('on'); hold(false); if (c.c.after) c.c.after();
  }
  function actor(k) { const c = cut && cut.c; return c ? c[k] || null : null; }
  function tick(dt) {
    if ((!cut && !opening) || document.hidden) return;
    if(opening)return opening.tick(dt);
    const c = cut; if (!c) return; const s = c.shots[c.i]; if (!s) return; c.t += dt;
    if (s.act) s.act(Math.min(1, c.t / s.dur), dt);
    if (s.line) { const n = s.line.text.length, was = Math.floor(c.typed); c.typed = settings.instant ? n : Math.min(n, c.typed + dt * 40); if (Math.floor(c.typed) !== was) { sub.querySelector('span').textContent = s.line.text.slice(0, Math.floor(c.typed)); if (was % 6 === 0 && s.line.who) babble(s.line.v || (s.line.who === heroName() ? 330 : 240)); } }
    if (c.t >= s.dur) next();
  }
  function tap() { if (cut && !cut.shots[cut.i]?.line) next(); }
  function skipSilent() {
    if (!cut || $('#cutSkip').hidden) return;
    sfx('ui'); end();
  }
  $('#cutTap').addEventListener('click', e => { e.stopPropagation(); tap(); });
  $('#cutSkip').addEventListener('click', e => { e.stopPropagation(); skipSilent(); });
  addEventListener('keydown', e => {
    if (opening) return opening.key(e);
    if (!cut || !['Escape','Space','Enter','KeyJ'].includes(e.code)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) e.code==='Escape' ? skipSilent() : tap();
  }, true);
  function view() {
    if(opening)return opening.view();
    const c = cut; if (!c) return null; const s = c.shots[c.i]; if (!s) return null; const A = actor(s.a), B = actor(s.b); if (!A || !B) return null;
    const big = o => o === P ? 1 : o.wb ? 3.2 : o.gang && o.ty === 'boss' ? 1.18 : o.big ? 2 : 1;
    return { cam: s.cam, side: s.side || 1, u: Math.min(1, c.t / s.dur), id: c.id + c.i, A: { x: A.x, y: A.y, h: A.x === undefined ? 1 : big(A) }, B: { x: B.x, y: B.y, h: big(B) }, cast: s.cast, ring: s.ring, talk: !!P.cutTalk, t: c.t };
  }
  return { play, tick, view, end, get on() { return !!(cut || opening); }, get id() { return opening?'opening':cut && cut.id; } };
}
