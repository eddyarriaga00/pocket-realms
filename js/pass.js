// The Neon Pass: a 28-day season of forty reward tiers, all free (no money anywhere in Aozora). Pass XP comes from what you
// already do: foes, chests, commissions, races, trials, stunt jumps, heists and the world boss, plus six weekly missions
// worth 150 each. Like the daily list, progress is the rise in a stat since the season (or week) began, so nothing else
// needs a hook. Rewards wait on the track until you claim them; tier 40 paints your Kaze 600 in Aurora.
export const PASS_COL = '#ff6ad5';
const DAY = 86400000, EPOCH = Date.UTC(2026, 10, 30), SEASON = 28 * DAY, LV_XP = 100, MAX = 40, WEEK_XP = 150;
const NAMES = [['Neon Bloom', '#ff6ad5', '#6a4ad8'], ['Midnight Circuit', '#5fb8ff', '#3a2a8c'], ['Tidewave', '#5fe0c8', '#1f5a8c'], ['Starfall', '#b77bff', '#8c2a6a']];
export function initPass(api) {
  const { P, sfx, toast, banner, save, cash, glass, relic, shine, gainXP, phoneBadge, renderInv } = api;
  const sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const STAT = { kills: () => P.stats.kills || 0, comms: () => P.stats.comms || 0, clears: () => P.stats.dailyClears || 0, prism: () => P.stats.wbKills || 0, heists: () => P.stats.heists || 0,
    chests: () => (P.stats.chests || []).length, races: () => P.stats.races || 0, trials: () => P.stats.trials || 0, jumps: () => P.stats.jumps || 0, shards: () => (P.stats.shards || []).length,
    reacts: () => sum(P.stats.reacts), shields: () => P.stats.shields || 0, bursts: () => P.stats.storms || 0, photos: () => P.stats.photos || 0, warps: () => P.stats.warps || 0, beats: () => P.stats.beats || 0, pdodges: () => P.stats.pdodges || 0, spire: () => P.stats.spireClears || 0, tags: () => (P.stats.tags || []).length };
  const EARN = { kills: 2, comms: 40, clears: 80, prism: 150, heists: 120, chests: 12, races: 40, trials: 40, jumps: 25, shards: 20, beats: 30, pdodges: 6, spire: 60, tags: 30 }; // pass XP for each one
  const WEEK = {
    foes: { t: 'Defeat 60 foes', n: 60, s: 'kills', ic: '⚔', col: '#ff6a8a' }, chests: { t: 'Open 6 chests', n: 6, s: 'chests', ic: '▣', col: '#ffb38a' },
    heist: { t: 'Pull off a heist', n: 1, s: 'heists', ic: '$', col: '#ff4f7b' }, prism: { t: 'Defeat the Aether Prism', n: 1, s: 'prism', ic: '◈', col: '#8ff6ff' },
    race: { t: 'Finish 3 street races', n: 3, s: 'races', ic: '🏁', col: '#ff7ad9' }, react: { t: 'Trigger 25 elemental reactions', n: 25, s: 'reacts', ic: '✦', col: '#b57aff' },
    trial: { t: 'Clear 2 time trials', n: 2, s: 'trials', ic: '⏱', col: '#5fb8ff' }, jump: { t: 'Land 4 stunt jumps', n: 4, s: 'jumps', ic: '⤴', col: '#ff9a6b' },
    comms: { t: 'Complete 12 commissions', n: 12, s: 'comms', ic: '✓', col: '#5fe0c8' }, shields: { t: 'Break 8 elemental shields', n: 8, s: 'shields', ic: '⬡', col: '#4fb4ff' },
    burst: { t: 'Unleash 10 elemental bursts', n: 10, s: 'bursts', ic: '✺', col: '#ff7aa8' }, photo: { t: 'Take 3 photos', n: 3, s: 'photos', ic: '◉', col: '#c9b8ff' },
    beat: { t: 'Play 3 songs in Neon Beat', n: 3, s: 'beats', ic: '♪', col: '#ff6ad5' }, pdodge: { t: 'Land 10 perfect dodges', n: 10, s: 'pdodges', ic: '⚡', col: '#a36bff' }, spire: { t: 'Clear 4 Spire floors', n: 4, s: 'spire', ic: '▲', col: '#7ab8ff' },
  };
  // the track: glass, cash and talent Essence on most tiers, Shine every third, a relic every fifth, big glass at 10 / 20 / 30, the paint at 40
  const reward = L => L === MAX ? { k: 'paint', n: 1, name: 'Aurora paint', sub: 'for the Kaze 600', ic: '✧', col: '#5fe0c8', big: true }
    : L % 10 === 0 ? { k: 'glass', n: 480, name: '480 Star Glass', sub: 'three wishes', ic: '◆', col: '#ff6ad5', big: true }
    : L % 5 === 0 ? { k: 'relic', n: 1, name: 'Relic', sub: '4★ or better', ic: '⬢', col: '#b77bff' }
    : L % 3 === 0 ? { k: 'shine', n: 200, name: '200 Shine', sub: 'relic upgrades', ic: '✧', col: '#9fe8ff' }
    : L % 4 === 2 ? { k: 'essence', n: 6, name: '6 Essence', sub: 'talents', ic: '✦', col: '#b57aff' }
    : L % 2 ? { k: 'glass', n: 60, name: '60 Star Glass', sub: '', ic: '◆', col: '#ff9ae6' } : { k: 'cash', n: 150, name: '$150', sub: '', ic: '$', col: '#5fe0c8' };
  const seasonNo = () => Math.max(0, Math.floor((Date.now() - EPOCH) / SEASON)), weekNo = () => Math.floor((Date.now() - EPOCH) / (7 * DAY));
  function S() {
    let s = P.stats.pass; const n = seasonNo();
    if (!s || s.season !== n) { const base = {}; for (const k in STAT) base[k] = STAT[k](); s = P.stats.pass = { season: n, base, bonus: 0, claimed: [], week: -1, wk: [] }; }
    for (const k in STAT) if (s.base[k] === undefined) s.base[k] = STAT[k](); // stats added since the season began count from now
    const w = weekNo(); if (s.week !== w) { // six missions for the week, seeded by its number so a reload keeps them
      const keys = Object.keys(WEEK), pick = []; let r = (w * 2654435761) >>> 0; for (let g = 0; pick.length < 6 && g < 300; g++) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; const k = keys[(r >>> 16) % keys.length]; if (!pick.includes(k)) pick.push(k); }
      s.week = w; s.wk = pick.map(k => ({ k, base: STAT[WEEK[k].s](), done: false })); }
    return s;
  }
  const xp = () => { const s = S(); let n = s.bonus; for (const k in EARN) n += Math.max(0, STAT[k]() - (s.base[k] || 0)) * EARN[k]; return n; };
  const level = () => Math.min(MAX, Math.floor(xp() / LV_XP));
  const wprog = m => Math.min(WEEK[m.k].n, Math.max(0, STAT[WEEK[m.k].s]() - m.base));
  const claimable = () => { const s = S(), L = level(); let n = 0; for (let i = 1; i <= L; i++) if (!s.claimed.includes(i)) n++; return n; };
  let t = 0, lastL = -1;
  function tick(dt) {
    if ((t -= dt) > 0) return; t = 1; const s = S(); let changed = false;
    for (const m of s.wk) if (!m.done && wprog(m) >= WEEK[m.k].n) { m.done = true; s.bonus += WEEK_XP; changed = true; sfx('quest'); toast(`Weekly mission done: ${WEEK[m.k].t} · +${WEEK_XP} pass XP`, 3000); }
    const L = level(); if (lastL >= 0 && L > lastL) { banner('NEON PASS', `TIER ${L}`, `${reward(L).name} is waiting · Phone → Pass`, 'level', 2600); sfx('level'); phoneBadge('pass', true); changed = true; } lastL = L;
    if (changed) save();
  }
  function give(L) {
    const r = reward(L);
    if (r.k === 'glass') glass(r.n); else if (r.k === 'cash') P.inv.coin = (P.inv.coin || 0) + r.n; else if (r.k === 'essence') P.inv.essence = (P.inv.essence || 0) + r.n; else if (r.k === 'shine') shine(r.n); else if (r.k === 'relic') relic(2, 'Neon Pass');
    else if (r.k === 'paint') { const p = (P.stats.paints ||= []); if (!p.includes('aurora')) p.push('aurora'); P.stats.bikePaint = 'aurora'; }
  }
  function claimAll() {
    const s = S(), L = level(), got = []; for (let i = 1; i <= L; i++) if (!s.claimed.includes(i)) { s.claimed.push(i); give(i); got.push(reward(i)); }
    if (!got.length) { toast('Nothing to claim yet. Earn pass XP to reach the next tier.'); sfx('deny'); return; }
    const g = got.filter(r => r.k === 'glass').reduce((a, r) => a + r.n, 0), c = got.filter(r => r.k === 'cash').reduce((a, r) => a + r.n, 0), sh = got.filter(r => r.k === 'shine').reduce((a, r) => a + r.n, 0), rl = got.filter(r => r.k === 'relic').length;
    const bits = [g && `${g} Star Glass`, c && cash(c), sh && `${sh} Shine`, rl && `${rl} relic${rl > 1 ? 's' : ''}`, got.some(r => r.k === 'paint') && 'Aurora paint'].filter(Boolean);
    banner('REWARDS CLAIMED', `${got.length} TIER${got.length > 1 ? 'S' : ''}`, bits.join(' · '), 'level', 2800); sfx('coin'); gainXP(10 * got.length); phoneBadge('pass', false); renderInv(); save();
  }
  function view() {
    const s = S(), x = xp(), L = level(), into = L >= MAX ? LV_XP : x - L * LV_XP, [nm, c1, c2] = NAMES[s.season % NAMES.length], left = Math.max(0, Math.ceil((EPOCH + (s.season + 1) * SEASON - Date.now()) / DAY));
    const nc = claimable(), wl = Math.max(0, Math.ceil((EPOCH + (s.week + 1) * 7 * DAY - Date.now()) / DAY));
    const tiles = []; for (let i = 1; i <= MAX; i++) { const r = reward(i), st = s.claimed.includes(i) ? 'got' : i <= L ? 'ready' : 'lock';
      tiles.push(`<div class="nptile ${st}${r.big ? ' big' : ''}${i === Math.min(MAX, L + 1) ? ' next' : ''}" style="--c:${r.col}"><small>${i}</small><i>${r.ic}</i><b>${r.name}</b>${r.sub ? `<span>${r.sub}</span>` : ''}</div>`); }
    return `<div class="npass"><div class="nphero" style="--a:${c1};--b:${c2}"><div><small>SEASON ${s.season + 1} · ${left} DAYS LEFT</small><b>${nm}</b><span>All 40 tiers free · earn pass XP by playing</span></div>
      <div class="nplv"><em>TIER</em><b>${L}</b></div><div class="npbar"><s style="width:${(into / LV_XP * 100).toFixed(1)}%"></s></div><div class="npxp">${L >= MAX ? 'Season complete' : `${into} / ${LV_XP} XP to tier ${L + 1}`}</div></div>
      <div class="nptrack" data-scroll="${Math.max(0, L - 1)}">${tiles.join('')}</div>
      <button class="npclaim${nc ? ' on' : ''}" data-pass="claim">${nc ? `Claim ${nc} reward${nc > 1 ? 's' : ''}` : 'All rewards claimed'}</button>
      <div class="npweek daily"><div class="dhead"><b>Weekly missions</b><span>+${WEEK_XP} XP each · new in ${wl}d</span></div>${s.wk.map(m => { const W = WEEK[m.k], p = wprog(m);
        return `<div class="dcard${m.done ? ' done' : ''}" style="--c:${W.col}"><i>${W.ic}</i><div><b>${W.t}</b><u><s style="width:${(p / W.n * 100).toFixed(0)}%"></s></u><small>${m.done ? 'Done · +' + WEEK_XP + ' XP' : `${p} / ${W.n}`}</small></div></div>`; }).join('')}</div>
      <div class="npsrc"><b>Pass XP from everything</b><span>Foe 2 · chest 12 · stunt jump 25 · commission 40 · race 40 · trial 40 · all four dailies 80 · heist 120 · Aether Prism 150</span></div></div>`;
  }
  function appClick(e) { const b = e.target.closest('[data-pass]'); if (!b) return false; if (b.dataset.pass === 'claim') { claimAll(); return true; } return false; }
  return { tick, view, appClick, level, xp, claimable, get season() { return S().season; } };
}
