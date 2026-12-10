// Neon Beat: a four-lane rhythm game on your phone. Every song is written here from a seed (chords, bass, drums and a
// lead that repeats its phrases with small changes) and the chart is made from the same notes, so each tap lands on
// something you can hear. Tap a lane as its note crosses the line: Perfect, Great or Good, or it slips past as a Miss.
const LANE_COL = ['#ff6ad5', '#b57aff', '#5fe0c8', '#4fb4ff'];
const SONGS = [
  { id: 'drift', name: 'Sakura Drift', by: 'Aozora Lo-fi', bpm: 96, bars: 20, seed: 11, diff: 'Easy', lv: 2, root: 57, scale: [0, 3, 5, 7, 10], prog: [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], travel: 1.5, density: 0.42, col: '#ff9ae6' },
  { id: 'rush', name: 'Neon Rush', by: 'Midtown FM', bpm: 124, bars: 24, seed: 29, diff: 'Normal', lv: 5, root: 60, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]], travel: 1.2, density: 0.62, col: '#b57aff' },
  { id: 'storm', name: 'Stormcall', by: 'Vita', bpm: 148, bars: 28, seed: 47, diff: 'Hard', lv: 8, root: 62, scale: [0, 3, 5, 7, 10], prog: [[0, 3, 7, 12], [-4, 0, 3, 8], [-2, 2, 5, 10], [-5, -2, 2, 7]], travel: 0.98, density: 0.8, col: '#5fe0c8' },
];
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// the song: intro (drums and pads), verse, a busier chorus, verse, chorus, a short outro. 16th-note grid.
function compose(S) {
  const R = rng(S.seed), st = 60 / S.bpm / 4, ev = [], notes = [], bar = 16 * st, hard = S.diff === 'Hard', easy = S.diff === 'Easy';
  const sec = b => b < 2 ? 'intro' : b >= S.bars - 2 ? 'outro' : (Math.floor((b - 2) / 4) % 2 ? 'chorus' : 'verse');
  // two lead phrases (two bars each) written once, then replayed with small changes: that is what makes it a tune
  const phrase = () => { const out = []; let d = 2 + Math.floor(R() * 3); for (let s = 0; s < 32; s += 2) { if (R() < S.density * (s % 8 === 0 ? 1.4 : s % 4 === 0 ? 1 : 0.7)) { d = Math.max(0, Math.min(9, d + [-2, -1, -1, 0, 1, 1, 2][(R() * 7) | 0])); out.push({ s, d, len: R() < 0.25 ? 4 : 2 }); } } return out; };
  const P = [phrase(), phrase(), phrase()];
  for (let b = 0; b < S.bars; b++) {
    const t0 = b * bar, ch = S.prog[b % 4], sc = sec(b), root = S.root + ch[0];
    ev.push({ t: t0, k: 'chord', m: ch.map(c => S.root + c), d: bar * 0.95 });
    for (let s = 0; s < 16; s++) { const t = t0 + s * st;
      if (sc !== 'intro' || b === 1) { if (s === 0 || s === 8 || (sc === 'chorus' && s === 10) || (hard && s === 14 && b % 2)) ev.push({ t, k: 'kick' }); if (s === 4 || s === 12) ev.push({ t, k: sc === 'chorus' ? 'clap' : 'snare' }); }
      if (s % 2 === 0) ev.push({ t, k: 'hat', v: s % 4 === 2 ? 0.035 : 0.02 }); else if (sc === 'chorus' && hard) ev.push({ t, k: 'hat', v: 0.015 });
      if (sc !== 'intro' && (s % 4 === 0 || (sc === 'chorus' && s % 4 === 3))) ev.push({ t, k: 'bass', m: root - 12 + (s === 12 ? 7 : 0), d: st * (s % 4 === 3 ? 1 : 3) }); }
    if (sc === 'intro' || sc === 'outro') { if (sc === 'outro' && b === S.bars - 1) ev.push({ t: t0, k: 'lead', m: S.root + 12, d: bar * 0.9 }); continue; }
    const ph = P[sc === 'chorus' ? 2 : (b % 2 ? 1 : 0)], half = (b % 2) * 16;
    for (const n of ph) { if (n.s < half || n.s >= half + 16) continue; const s = n.s - half, t = t0 + s * st;
      const m = S.root + 12 + S.scale[n.d % 5] + 12 * Math.floor(n.d / 5) + (b >= 10 && sc === 'chorus' && R() < 0.1 ? 12 : 0);
      ev.push({ t, k: 'lead', m, d: st * n.len * 0.95, w: sc === 'chorus' ? 'square' : 'triangle' });
      if (easy && s % 4) continue; notes.push({ t, lane: Math.max(0, Math.min(3, Math.floor((n.d - 1) / 2))) }); } // higher notes sit further right
    // drum notes fill the chart's gaps on the beat, and Hard adds a second lane on the downbeats of the chorus
    for (let s = 0; s < 16; s += 4) { const t = t0 + s * st; if (!notes.some(n => Math.abs(n.t - t) < st * (easy ? 2.5 : 1.5))) notes.push({ t, lane: [0, 3, 1, 2][(b + s / 4) % 4] }); }
    if (hard && sc === 'chorus') { const t = t0; const n0 = notes.find(n => Math.abs(n.t - t) < 1e-6); if (n0) notes.push({ t, lane: (n0.lane + 2) % 4 }); }
  }
  ev.sort((a, b) => a.t - b.t); notes.sort((a, b) => a.t - b.t);
  // never two notes in the same lane closer than a 16th and a half
  const last = [-9, -9, -9, -9], chart = []; for (const n of notes) { if (n.t - last[n.lane] < st * 1.5) continue; last[n.lane] = n.t; chart.push({ ...n, hit: 0, j: '' }); }
  return { ev, chart, len: S.bars * bar };
}

export function initBeat(api) {
  const { P, sfx, toast, save, glass, start, stop, clock, tap } = api;
  let sel = null, run = null, raf = 0, cv = null, lastRes = null;
  const best = () => P.stats.beat || (P.stats.beat = {});
  const GRADE = a => a >= 0.95 ? 'S' : a >= 0.88 ? 'A' : a >= 0.75 ? 'B' : a >= 0.6 ? 'C' : 'D';
  const JW = { p: 0.05, g: 0.095, o: 0.14 };

  function view() {
    if (run) return `<div class="nbeat play"><canvas id="nbc"></canvas><div class="nbtop"><b>${run.S.name}</b><span id="nbsc">0</span><button data-nb="quit" aria-label="Stop">✕</button></div></div>`;
    if (lastRes) { const r = lastRes, S = r.S, nb = r.newBest;
      return `<div class="nbeat res" style="--c:${S.col}"><div class="nbgrade g${r.grade}">${r.grade}</div><b class="nbname">${S.name}</b><small>${S.diff} · Lv ${S.lv}${nb ? ' · new best!' : ''}</small>
        <div class="nbstats"><div><em>${r.score.toLocaleString()}</em><span>Score</span></div><div><em>${(r.acc * 100).toFixed(1)}%</em><span>Accuracy</span></div><div><em>${r.maxCombo}</em><span>Max combo</span></div></div>
        <div class="nbj"><span class="p">Perfect ${r.n.p}</span><span class="g">Great ${r.n.g}</span><span class="o">Good ${r.n.o}</span><span class="m">Miss ${r.n.m}</span></div>
        ${r.prize ? `<div class="nbprize">${r.prize}</div>` : ''}<div class="nbbtns"><button data-nb="again">Play again</button><button data-nb="back" class="alt">Songs</button></div></div>`; }
    const B = best();
    return `<div class="nbeat list"><div class="nbhero"><b>NEON BEAT</b><small>Tap each lane as its note hits the line. Sound on!</small></div>` + SONGS.map(S => { const b = B[S.id];
      return `<button class="nbsong" data-song="${S.id}" style="--c:${S.col}"><i>${'♪'}</i><div><b>${S.name}</b><small>${S.by} · ${S.bpm} BPM</small><span class="nbd">${S.diff} <em>Lv ${S.lv}</em></span></div>${b ? `<div class="nbbest"><em class="g${b.grade}">${b.grade}</em><small>${b.score.toLocaleString()}</small></div>` : '<div class="nbbest new">NEW</div>'}</button>`; }).join('') +
      `<p class="nbfoot">First A or better on a song: 40 Star Glass. Each song pays $40 once a day.</p></div>`;
  }

  function begin(S) {
    const { ev, chart, len } = compose(S); const t0 = start(ev, 1.6); if (t0 == null) { toast('Tap the screen once to wake the sound, then try again.'); return false; }
    run = { S, chart, len, t0, score: 0, combo: 0, maxCombo: 0, n: { p: 0, g: 0, o: 0, m: 0 }, fx: [], flash: [0, 0, 0, 0], judge: null, done: false }; lastRes = null; return true;
  }
  function finish() {
    const r = run; stop(); run = null; cancelAnimationFrame(raf); raf = 0;
    const total = r.chart.length, acc = total ? (r.n.p + r.n.g * 0.7 + r.n.o * 0.4) / total : 0, grade = GRADE(acc), B = best(), old = B[r.S.id], newBest = !old || r.score > old.score;
    api.skill && api.skill('groove', Math.round(8 + acc * 30));
    if (newBest) B[r.S.id] = { score: r.score, acc, grade: old && 'SABCD'.indexOf(old.grade) < 'SABCD'.indexOf(grade) ? old.grade : grade };
    else if ('SABCD'.indexOf(grade) < 'SABCD'.indexOf(old.grade)) old.grade = grade;
    let prize = ''; const day = new Date().toDateString(), paid = P.stats.beatDay || (P.stats.beatDay = {});
    if (paid[r.S.id] !== day && r.n.p + r.n.g + r.n.o > total * 0.3) { paid[r.S.id] = day; P.inv.coin = (P.inv.coin || 0) + 40; prize = '+$40'; }
    const firsts = P.stats.beatA || (P.stats.beatA = {}); if ((grade === 'S' || grade === 'A') && !firsts[r.S.id]) { firsts[r.S.id] = 1; glass(40); prize += (prize ? ' · ' : '') + '+40 Star Glass'; }
    P.stats.beats = (P.stats.beats || 0) + 1; lastRes = { S: r.S, score: r.score, acc, grade, maxCombo: r.maxCombo, n: r.n, newBest, prize };
    sfx(grade === 'S' || grade === 'A' ? 'wish4' : 'quest'); save(); api.render();
  }

  function judge(lane, now) {
    const r = run; if (!r) return; r.flash[lane] = 1; tap(lane);
    let best = null, bd = 1; for (const n of r.chart) { if (n.hit || n.lane !== lane) continue; const d = now - (r.t0 + n.t); if (d < -JW.o) break; if (Math.abs(d) < bd) { bd = Math.abs(d); best = n; } }
    if (!best || bd > JW.o) return;
    const k = bd < JW.p ? 'p' : bd < JW.g ? 'g' : 'o'; best.hit = 1; best.j = k; r.n[k]++; r.combo++; r.maxCombo = Math.max(r.maxCombo, r.combo);
    r.score += ({ p: 300, g: 200, o: 100 })[k] * (1 + Math.min(r.combo, 100) / 100); r.score = Math.round(r.score);
    r.judge = { k, t: now }; r.fx.push({ lane, t: now, k });
  }

  function frame() {
    if (!run || !cv || !cv.isConnected) { raf = 0; if (run) { stop(); run = null; } return; }
    raf = requestAnimationFrame(frame);
    const r = run, now = clock(), x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const lw = W / 4, hitY = H * 0.84, travel = r.S.travel, beat = 60 / r.S.bpm, ph = ((now - r.t0) / beat) % 1, pulse = now > r.t0 ? Math.pow(1 - (ph < 0 ? ph + 1 : ph), 3) : 0;
    // the stage: lanes in perspective-free glass, a beat pulse along the line
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b0e1e'); bg.addColorStop(1, '#1a1030'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, LANE_COL[i] + (r.flash[i] > 0.05 ? '55' : '22')); x.fillStyle = g; x.fillRect(i * lw + 2, 0, lw - 4, H); r.flash[i] *= 0.86;
      x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(i * lw, 0, 1, H); }
    for (let k = 0; k < 8; k++) { const bt = Math.ceil((now - r.t0) / beat) + k, y = hitY - ((r.t0 + bt * beat - now) / travel) * hitY; if (y < 0) break; x.fillStyle = bt % 4 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.12)'; x.fillRect(0, y, W, 1); }
    x.fillStyle = `rgba(255,255,255,${0.35 + pulse * 0.5})`; x.fillRect(0, hitY - 1.5, W, 3);
    for (let i = 0; i < 4; i++) { x.strokeStyle = LANE_COL[i]; x.globalAlpha = 0.5 + r.flash[i] * 0.5; x.lineWidth = 2; x.beginPath(); x.roundRect(i * lw + 8, hitY - 9, lw - 16, 18, 9); x.stroke(); x.globalAlpha = 1; }
    // notes
    let missed = false;
    for (const n of r.chart) { if (n.hit) continue; const dt = r.t0 + n.t - now; if (dt > travel) break; if (dt < -JW.o) { n.hit = 1; n.j = 'm'; r.n.m++; r.combo = 0; r.judge = { k: 'm', t: now }; missed = true; continue; }
      const y = hitY - (dt / travel) * hitY, c = LANE_COL[n.lane]; x.shadowColor = c; x.shadowBlur = 14; x.fillStyle = c; x.beginPath(); x.roundRect(n.lane * lw + 8, y - 8, lw - 16, 16, 8); x.fill(); x.shadowBlur = 0;
      x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.roundRect(n.lane * lw + 14, y - 3, lw - 28, 4, 2); x.fill(); }
    if (missed) navigator.vibrate && navigator.vibrate(18);
    // hit bursts
    r.fx = r.fx.filter(f => now - f.t < 0.35); for (const f of r.fx) { const u = (now - f.t) / 0.35, cx = f.lane * lw + lw / 2; x.strokeStyle = LANE_COL[f.lane]; x.globalAlpha = 1 - u; x.lineWidth = 3 * (1 - u) + 1; x.beginPath(); x.ellipse(cx, hitY, lw * 0.3 + u * lw * 0.4, 10 + u * 18, 0, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }
    // combo and the last judgement
    if (r.combo >= 3) { x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '800 34px system-ui,sans-serif'; x.fillText(r.combo, W / 2, H * 0.38); x.font = '700 11px system-ui,sans-serif'; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillText('COMBO', W / 2, H * 0.38 + 16); }
    if (r.judge && now - r.judge.t < 0.5) { const u = (now - r.judge.t) / 0.5, J = { p: ['PERFECT', '#ff9ae6'], g: ['GREAT', '#b57aff'], o: ['GOOD', '#5fe0c8'], m: ['MISS', '#7a83a6'] }[r.judge.k];
      x.textAlign = 'center'; x.globalAlpha = 1 - u * u; x.fillStyle = J[1]; x.font = `900 ${22 + (1 - u) * 6}px system-ui,sans-serif`; x.fillText(J[0], W / 2, H * 0.52 - u * 10); x.globalAlpha = 1; }
    if (now < r.t0) { x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '900 40px system-ui,sans-serif'; x.fillText(Math.ceil(r.t0 - now), W / 2, H * 0.45); }
    const sc = document.getElementById('nbsc'); if (sc) sc.textContent = r.score.toLocaleString();
    const pr = document.querySelector('.nbeat.play'); if (pr) pr.style.setProperty('--prog', Math.max(0, Math.min(1, (now - r.t0) / r.len)));
    if (now > r.t0 + r.len + 0.6) finish();
  }
  function mount(root) {
    if (!run) return; cv = root.querySelector('#nbc'); if (!cv) return;
    const down = e => { e.preventDefault(); const b = cv.getBoundingClientRect(); for (const t of e.changedTouches || [e]) judge(Math.max(0, Math.min(3, Math.floor((t.clientX - b.left) / (b.width / 4)))), clock()); };
    cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('mousedown', down);
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function key(e) { if (!run) return false; const i = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(e.code); if (i < 0) return false; if (!e.repeat) judge(i, clock()); return true; }
  function appClick(e) {
    const t = e.target, s = t.closest('[data-song]'); if (s) { const S = SONGS.find(q => q.id === s.dataset.song); sel = S; sfx('ui'); return begin(S); }
    const b = t.closest('[data-nb]'); if (!b) return false; const k = b.dataset.nb;
    if (k === 'quit') { stop(); run = null; cancelAnimationFrame(raf); raf = 0; sfx('ui'); return true; }
    if (k === 'again' && sel) { sfx('ui'); return begin(sel); }
    if (k === 'back') { lastRes = null; sfx('ui'); return true; }
    return false;
  }
  function halt() { if (run) { stop(); run = null; } cancelAnimationFrame(raf); raf = 0; }
  return { view, appClick, mount, key, halt, get playing() { return !!run; }, get run() { return run; }, judge, SONGS, compose };
}
