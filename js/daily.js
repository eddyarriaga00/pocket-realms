// Daily commissions: four small tasks a day, drawn from everything Aozora offers (reactions, races, shifts, the
// animals, hero swaps, bursts, foes). Each pays on the spot; clear all four and the Agency adds a bonus. The list
// turns over at local midnight. Progress is the rise in a stat since the list was drawn, so nothing else needs hooks.
export function initDaily(api) {
  const { P, sfx, toast, banner, gainXP, cash, save, renderInv, phoneBadge, checkFeats } = api;
  const sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const POOL = {
    react: { t: 'Trigger 3 elemental reactions', n: 3, ic: '✦', col: '#b57aff', v: () => sum(P.stats.reacts) },
    burst: { t: 'Unleash an elemental burst', n: 1, ic: '✺', col: '#ff7aa8', v: () => P.stats.storms || 0 },
    swap: { t: 'Swap heroes 4 times in a day', n: 4, ic: '⇄', col: '#5fe0c8', v: () => P.stats.swaps || 0 },
    foes: { t: 'Defeat 8 foes', n: 8, ic: '⚔', col: '#ff6a8a', v: () => P.stats.kills || 0 },
    race: { t: 'Finish a street race', n: 1, ic: '🏁', col: '#ff7ad9', v: () => P.stats.races || 0 },
    shift: { t: 'Complete a work shift', n: 1, ic: '💼', col: '#ff9a6b', v: () => sum((P.stats.work || {}).done) },
    pet: { t: 'Pet 2 of the city\'s animals', n: 2, ic: '🐾', col: '#9fefff', v: () => P.stats.petted || 0 },
    drive: { t: 'Take a car for a spin', n: 1, ic: '🚗', col: '#7ab8ff', v: () => P.stats.drives || 0 },
    shard: { t: 'Find a Sky Shard', n: 1, ic: '◆', col: '#8fdcff', v: () => (P.stats.shards || []).length },
    shield: { t: 'Break 2 elemental shields', n: 2, ic: '⬡', col: '#4fb4ff', v: () => P.stats.shields || 0 },
    plunge: { t: 'Land 2 plunging attacks', n: 2, ic: '⤓', col: '#c9b8ff', v: () => P.stats.plunges || 0 },
    fire: { t: 'Put out a street fire', n: 1, ic: '🔥', col: '#ff6a2b', v: () => P.stats.firesOut || 0 },
  };
  const PAY = 45, XP = 35, BONUS = 160;
  const today = () => new Date().toDateString();
  function D() {
    let d = P.stats.daily;
    const day = today();
    let changed = false;
    if (!d || d.day !== day) { // a fresh list: four tasks, seeded by the date so a reload keeps the same ones
      const keys = Object.keys(POOL), seed = [...day].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), pick = [];
      let r = seed; for (let g = 0; pick.length < 4 && g < 200; g++) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; const k = keys[(r >>> 16) % keys.length]; if (!pick.includes(k)) pick.push(k); }
      for (const k of keys) if (pick.length < 4 && !pick.includes(k)) pick.push(k);
      d = P.stats.daily = { day, list: pick.map(k => ({ k, base: POOL[k].v(), done: false })), bonus: false };
      changed = true;
    }
    // A final shard collected today still counts. Replace only an impossible starting goal.
    const shard = d.list.find(c => c.k === 'shard' && !c.done);
    if (shard && api.shardCount) {
      const [, total] = api.shardCount();
      if (total > 0 && shard.base >= total) {
        const k = Object.keys(POOL).find(key => !d.list.some(c => c.k === key));
        Object.assign(shard, { k, base: POOL[k].v() });
        changed = true;
      }
    }
    if (changed) {
      phoneBadge('daily', true);
      save();
    }
    return d;
  }
  const prog = c => Math.min(POOL[c.k].n, Math.max(0, POOL[c.k].v() - c.base));
  let t = 0;
  function tick(dt) {
    if ((t -= dt) > 0) return; t = 1; const d = D(); let changed = false;
    for (const c of d.list) if (!c.done && prog(c) >= POOL[c.k].n) { c.done = true; changed = true; P.stats.comms = (P.stats.comms || 0) + 1; P.inv.coin = (P.inv.coin || 0) + PAY; api.glass && api.glass(20); gainXP(XP); sfx('quest'); toast(`Commission done: ${POOL[c.k].t} · +${cash(PAY)}`, 3200); phoneBadge('daily', true); }
    if (!d.bonus && d.list.every(c => c.done)) {
      d.bonus = true;
      changed = true;
      P.inv.coin = (P.inv.coin || 0) + BONUS;
      P.stats.dailyClears = (P.stats.dailyClears || 0) + 1;
      gainXP(XP * 2);
      api.glass?.(60);
      // Only delay the banner. A reload must never cancel a paid reward.
      api.relic?.(2, 'Commission reward');
      setTimeout(() => banner('DAILY COMMISSIONS', 'ALL CLEAR', `The Agency adds a bonus · +${cash(BONUS)}`, 'level', 3200), 900);
    }
    if (changed) { renderInv(); checkFeats(); save(); }
  }
  function view() {
    const d = D(), n = d.list.filter(c => c.done).length;
    return `<div class="daily"><div class="dhead"><b>Daily Commissions</b><span>${n}/4 · new list at midnight</span></div>` + d.list.map(c => { const Q = POOL[c.k], p = prog(c);
      return `<div class="dcard${c.done ? ' done' : ''}" style="--c:${Q.col}"><i>${Q.ic}</i><div><b>${Q.t}</b><u><s style="width:${(p / Q.n * 100).toFixed(0)}%"></s></u><small>${c.done ? 'Done · paid' : `${p} / ${Q.n} · ${cash(PAY)} · ${XP} XP · 20 Star Glass`}</small></div></div>`; }).join('') +
      `<div class="dbonus${d.bonus ? ' done' : ''}"><b>${d.bonus ? 'Bonus collected' : 'Clear all four'}</b><span>${cash(BONUS)} · ${XP * 2} XP · 60 Star Glass · 1 relic</span></div></div>`;
  }
  return { tick, view, open: () => phoneBadge('daily', false) };
}
