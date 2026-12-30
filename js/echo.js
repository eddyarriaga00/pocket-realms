// Local agency case file. Save only choices and counters, never live NPC positions.
const trail = [
  ['pell', 'Pell', 'Carbon copy', 'Pell’s till prints a receipt every night at 00:01. The paper is blank. Hold your phone near the rollers.', 'Heat brings up a child’s drawing of a house. Under a blue roof, someone has written “Table for two. Keep the broth hot.” Pell slips the drawing into your pocket.'],
  ['nettle', 'Nettle', 'Table for two', 'Find the cook who leaves a second bowl out after closing.', '“That’s my sister Yui’s handwriting.” Nettle taps a spoon against the empty bowl. Three notes. A fourth answers from the pipes. “She used to finish every tune I started.”'],
  ['bram', 'Bram', 'The blue roof', 'Ask the architect where the pipes lead.', 'Bram folds the drawing along its creases. The windows line up like piano keys. “I built the first ward relay under this house. We asked for a volunteer to test it. I forgot who came back.”'],
  ['ilsa', 'Ilsa', 'Fourth note', 'Take the folded plan to your mentor. Someone kept the original recording.', 'Ilsa rewinds a tape. Yui speaks over the hum. “I came back, but the ward kept a copy of my voice. If my sister forgets, play this for her.” There’s only enough signal for one clean transfer.']
];
const endings = {
  archive: ['Keep the tape', 'Recover 3 HP per monster defeated.', 'Nettle hears the fourth note in private. She sets down her spoon, records the fifth and passes the tape to you. “For when she gets home.”'],
  relay: ['Broadcast it', 'Dash cooldown drops by 20%.', 'Every crossing in Aozora sings four notes. From a flat above the shop a stranger sings a fifth. Nettle is already halfway up the stairs.']
};
const replies = {
  pell: ['I filed a copy of her name in the till. Paper remembers even when we don’t.', 'I had a queue out the door. Everyone wanted a receipt with the song printed on it.'],
  nettle: ['I’m going to play it at breakfast. Just once. Then I’ll tell you about the time she burned the soup.', 'That stranger upstairs? Yui taught her piano. We’re putting a bench outside for lessons.'],
  bram: ['I drew the house again. This time I remembered the little step where she sat.', 'All that time I thought I was building a wall. Turns out I made a musical instrument.'],
  ilsa: ['I put the tape in your custody. The Agency can ask Nettle’s permission like everyone else.', 'Thirty reports of a singing crosswalk. I told dispatch to leave it alone.']
};
export function echoReply(id, end) {
  if (!end || !replies[id]) return '';
  return replies[id][end === 'relay' ? 1 : 0];
}
const ranks = [[0,'Tin'],[5,'Copper'],[15,'Jade'],[35,'Opal'],[75,'Aurora']];
const button = (id, text) => `<button data-echo="${id}">${text}</button>`;
const card = (color, icon, title, caption, body) => `<section class="wjob" style="--c:${color}"><div class="wj-top"><i>${icon}</i><div><b>${title}</b><small>${caption}</small></div></div>${body}</section>`;

export function initEcho({ P, T, npcs, floor, markOf, setMark, save, gainXP, toast, sfx }) {
  const step = () => P.stats.echoStep || 0;
  const count = () => P.stats.echoHunts || 0;
  const rank = () => ranks.filter(([n]) => count() >= n).length - 1;
  function target() {
    if (floor() !== 1 || !trail[step()]) return null;
    const n = npcs().find(n => n.id === trail[step()][0]);
    return n && { x: n.x / T, y: n.y / T + 1, label: 'Echo · ' + n.name, echo: true };
  }
  const near = q => q && !P.dead && Math.hypot(P.x / T - q.x, P.y / T - q.y) <= 2.6;
  let timer = 0, notified = -1;
  function echoTick(dt) {
    if (!P.stats.echoTracking || (timer -= dt) > 0) return;
    timer = 0.5;
    const q = target();
    if (!q) return;
    const pin = markOf();
    // Follow the NPC without rewriting the save as they walk. Never move another pin.
    if (pin?.echo) Object.assign(pin, q);
    if (!near(q)) { notified = -1; return; }
    if (notified !== step()) {
      notified = step();
      toast('Signal found · Phone → Echo → Scan', 4000);
    }
  }
  function recordHunt() {
    const old = rank();
    P.stats.echoHunts = count() + 1;
    if (rank() > old) {
      const bonus = rank() * 40;
      gainXP(bonus);
      toast((P.stats.lostForest?.campaign ? '' : 'Echo · ') + ranks[rank()][1] + ' hunter · +' + bonus + ' XP');
    }
  }
  function echoAct(action) {
    const q = target();
    if (action === 'track' && q) {
      notified = -1;
      P.stats.echoTracking = true;
      setMark(q);
      return true;
    }
    if (action === 'scan' && near(q)) {
      P.stats.echoStep = step() + 1;
      P.stats.echoTracking = false;
      if (markOf()?.echo) setMark(null);
      sfx('ui');
      save();
    } else if (step() === trail.length && !P.stats.echoEnd && Object.hasOwn(endings, action)) {
      P.stats.echoEnd = action;
      gainXP(150);
      save();
    }
    return false;
  }
  function echoView() {
    const i = step(), end = endings[P.stats.echoEnd], current = trail[i], r = rank(), next = ranks[r + 1];
    let body = i ? '<p>' + trail[i - 1][4] + '</p>' : '';
    if (end) body = `<p>${end[2]}</p><b>${end[1]}</b><p>Ask each witness about Yui in person.</p>`;
    else if (current) {
      const found = near(target());
      body += `<p>${current[3]}</p><div class="wj-foot"><span>${current[1]} · Aozora</span>${floor() !== 1 ? 'Return to F1' : found ? button('scan','Scan signal') : button('track','Track GPS')}</div>`;
    } else {
      body += '<p>Choose once · 150 XP and a permanent perk</p>';
      for (const [key, [name, perk]] of Object.entries(endings)) body += `<div class="wj-foot"><span>${perk}</span>${button(key,name)}</div>`;
    }
    return '<div class="work echo">' + card('#ae62ff','♫','The fourth note',end ? end[0] : i + '/4 · ' + (current?.[2] || 'Choose the ending'),body)
      + card('#138d91','◇', ranks[r][1] + ' hunter',count() + ' monster defeats',`<p>${next ? 'Reach ' + next[0] + ' for ' + next[1] + ' and ' + (r + 1) * 40 + ' XP.' : 'Highest field grade earned.'} Street fights, hares and Rampage don’t count.</p><div class="wj-bar"><i style="width:${next ? 100 * count()/next[0] : 100}%"></i></div>`)
      + (i ? '<details><summary>Recovered recordings</summary>' + trail.slice(0,i).map(t => '<h4>' + t[1] + '</h4><p>' + t[4] + '</p>').join('') + '</details>' : '') + '</div>';
  }
  return { echoView, echoAct, echoTick, recordHunt };
}

const voices = {
  ilsa: ['That hum skipped a beat.', 'Forty days. Why today?', 'Keep the rookies inside.', 'Who signed this licence?'],
  bram: ['Blue tiles. I remember.', 'Did I build those stairs?', 'A home needs a light.', 'One more room upstairs…'],
  pell: ['Ink on my cuffs again.', 'Who erased that cross?', 'Another blank receipt…', 'Ten thousand and one.'],
  nettle: ['Two bowls, as always.', 'Was that the fourth note?', 'Extra chilli tonight.', 'Save the window seat.'],
  mei: ['That paw print is huge.', 'Walkies before sunset!', 'Where did I put the treats?']
};
const day = ['One more lap of the park.', 'Did I miss the train?', 'Lunch on the roof today.', 'That pink flat is for rent!', 'Lucky socks, race day.', 'I can hear the ward.', 'Call home after work.', 'Coffee first. Then heroes.', 'A cab or a long walk?', 'Fountain wishes still work?', 'Could use a new playlist.', 'Left my keys upstairs…'];
const night = ['Last train already?', 'Neon looks good on me.', 'Ramen at midnight…', 'The stars feel closer.', 'Five minutes, then bed.', 'I love the city after dark.', 'Wish I had a rooftop.', 'Who’s singing upstairs?'];
const rain = ['Spare umbrella, anyone?', 'I left the washing out!', 'Neon in every puddle.', 'Wet shoes all day…', 'The park smells like tea.', 'Race you to the awning.'];
const concern = ['Someone get a tonic!', 'You need a breather.', 'Stay inside the ward.', 'That looked painful.'];
const alarm = ['Stay off the road!', 'Sirens again?', 'Get everyone inside!', 'There goes my quiet walk.'];
const fieldVoices = {
  ilsa: ['A short wick burns clean.', 'One lamp left to fill.', 'Where did I put the snips?'],
  bram: ['That plank’s starting to cup.', 'Two pegs should hold it.', 'Oak for the rail, I think.'],
  pell: ['One more blanket to fold.', 'Best air these bedrolls.', 'The wool’s still damp.'],
  nettle: ['Two more bowls, please.', 'Mind the hot lid.', 'There’s bread by the fire.'],
  mei: ['Found a little paw print.', 'Easy now. Let them come to you.', 'Who’s been in the feed sack?'],
  kaji: ['A loose buckle again.', 'That stitch should hold.', 'Where’s my roll of linen?']
};
const lateVoices = {
  ilsa:'Steady now, little flame.',bram:'I’ll leave the sawing till morning.',
  pell:'One more bed by the fire.',nettle:'Keep the lid on. It’ll stay warm.',
  mei:'Come on, little ones. In you come.',kaji:'Last buckle for tonight.'
};
const fieldDay = ['The river’s running high.', 'Was that the bell?', 'I left my cloak by the gate.'];
const fieldNight = ['I’ll leave a light on.', 'The stars feel closer.', 'Hear the owls?'];
const fieldRain = ['Pull your hood up.', 'I left the washing out!', 'Mind the slick stones.'];
export function thought(id, seed, time, nightTime, wanted, stats, raining, wounded) {
  const beat = Math.floor(time / 6);
  if (stats.lostForest?.campaign) {
    if(nightTime&&!wounded&&!raining&&beat%2===0&&Object.hasOwn(lateVoices,id))return lateVoices[id];
    const lines = wounded ? concern : raining && beat % 2 === 0 ? fieldRain : fieldVoices[id] || (nightTime ? fieldNight : fieldDay);
    return lines[(beat + seed) % lines.length];
  }
  if (!wanted && id && stats.echoEnd && beat % 2 === 0 && replies[id])
    return stats.echoEnd === 'relay' ? 'The whole city sang.' : 'Nettle heard her voice.';
  if (!wanted && id && stats.echoTracking && trail[stats.echoStep || 0]?.[0] === id) return '♫ Scan here with Echo';
  const lines = wanted ? alarm : wounded ? concern : raining && beat % 2 === 0 ? rain : voices[id] || (nightTime ? night : day);
  return lines[(beat + seed) % lines.length];
}

export function drawThoughts({ P, T, ux, DPR, occupiedTags, tagBlocked, npcs, walkers, seen3, inView, toS, hudZone, time, clock, wanted }) {
  const { width, height } = ux.canvas;
  let best = 8 * T, pick;
  function consider(x, y, id, seed) {
    const d = Math.hypot(P.x - x, P.y - y);
    if (d >= best || !inView(x,y)) return;
    const [sx, sy] = toS(x, y, 22), cy = sy - 34 * DPR;
    if (sx < 20 * DPR || sx > width - 20 * DPR || cy < 65 * DPR || cy > height * .73 || hudZone(sx,cy)) return;
    best = d;
    pick = { sx, cy, id, seed };
  }
  if (!P.car) npcs.forEach((n,i) => { if (seen3(n)) consider(n.x, n.y, n.id, i); });
  walkers?.forEach((w,i) => { if (!w.hide && !w.cross?.started && (!P.car || w.honkUntil>performance.now() || w.line==='Watch it!')) consider(w.x * T, w.z * T, '', i); });
  if (!pick) return;
  const { sx, cy, id, seed } = pick;
  const streetLine=!id && walkers?.[seed]?.line;
  const txt = streetLine==='Watch it!' ? streetLine : P.car ? ['Hey! I’m walking here!', 'Nice ride!', 'Was that for me?', 'Easy on the horn!', 'You in a hurry?'][seed%5] : streetLine || thought(id, seed, time, clock.night, wanted, P.stats, clock.rain, P.hp < P.maxHp * 0.3);
  ux.save();
  ux.scale(DPR, DPR);
  // Eclipse speaks in the field journal's ink and brass; Classic keeps its bright bubbles.
  const tale = !!P.stats.lostForest?.campaign;
  const contrast = tale && document.body.classList.contains('contrast');
  ux.font = tale ? '600 13px "EB Garamond",Georgia,serif' : 'bold 11px system-ui,sans-serif';
  const w = Math.min(ux.measureText(txt).width + 20, width/DPR - 8);
  let x = Math.max(w/2 + 4, Math.min(width/DPR - w/2 - 4, sx/DPR));
  let y = cy/DPR;
  // Leave room for the speaker's name and title under the thought bubble.
  for(let i=0;i<(occupiedTags?.length||0);i+=4){
    if((x-w/2)*DPR<occupiedTags[i+1]&&(x+w/2)*DPR>occupiedTags[i]&&
      (y-12)*DPR<occupiedTags[i+3]&&(y+26)*DPR>occupiedTags[i+2]){
      y=occupiedTags[i+2]/DPR-28;
      if(y<46||hudZone(sx,y*DPR)){ux.restore();return}
      i=-4; // recheck the raised bubble against earlier labels
    }
  }
  // A name can fit beside the quest where a wider remark cannot. Try the
  // centre side of the speaker first, keeping the pointer above their head.
  if (tale && tagBlocked) {
    const top=(y-12)*DPR, bottom=(y+17)*DPR;
    if (tagBlocked((x-w/2)*DPR,(x+w/2)*DPR,top,bottom)) {
      const shift = w*.35;
      const offset = sx < width/2 ? shift : -shift;
      x = sx/DPR + offset;
      if (tagBlocked((x-w/2)*DPR,(x+w/2)*DPR,top,bottom)) {
        x = sx/DPR - offset;
        if (tagBlocked((x-w/2)*DPR,(x+w/2)*DPR,top,bottom)) { ux.restore(); return; }
      }
    }
    // Later combat cues should steer around the caption as well.
    occupiedTags?.push((x-w/2)*DPR,(x+w/2)*DPR,top,bottom);
  }
  ux.fillStyle = contrast ? '#000' : tale ? '#100d14ee' : wanted ? '#ffe1ce' : id ? '#c0fff1' : '#ffe4fa';
  ux.strokeStyle = contrast ? '#fff' : tale ? wanted ? '#d8404a' : '#d4ae70' : '#271946'; ux.lineWidth = tale ? 1 : 1.5;
  ux.beginPath();
  if (ux.roundRect) ux.roundRect(x - w/2, y - 11, w, 22, tale ? 2 : 11);
  else ux.rect(x - w/2, y - 11, w, 22);
  ux.fill(); ux.stroke();
  if (tale) {
    const tip = Math.max(x-w/2+6, Math.min(x+w/2-6, sx/DPR));
    ux.beginPath();
    ux.moveTo(tip-4,y+11); ux.lineTo(tip,y+15); ux.lineTo(tip+4,y+11);
    ux.fill(); ux.stroke();
  } else {
    for (const r of [3, 1.6]) { ux.beginPath(); ux.arc(sx/DPR + r, y + 24 - r*3, r, 0, Math.PI*2); ux.fill(); ux.stroke(); }
  }
  ux.fillStyle = contrast ? '#fff' : tale ? '#f1e3c4' : '#21183c';
  ux.textAlign = 'center'; ux.textBaseline = 'middle';
  ux.fillText(txt, x, y, Math.max(1, w - 20));
  ux.restore();
}
