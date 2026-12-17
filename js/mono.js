// The island monorail: an elevated line from Aozora City out to each town, running beside the country road. One train
// shuttles up and down each line and waits at both ends. Board at a station while it is in, and enjoy the view.
export function initMono(api) {
  const { P, T, N, sfx, toast, cash, save, towns } = api, FARE = 8, SPEED = 15, DWELL = 9, OFF = 5, PAD = 5;
  let lines = null, key = null, ride = null, want = null; const MV = { lines: null, riding: null };
  function build() { const Hs = towns(); if (key === Hs) return lines; key = Hs; lines = []; ride = null; want = null;
    Hs.forEach((H, n) => { const rd = H.road; if (!rd || rd.length < 40) return; const short = rd.length < 56; const raw = rd.map(k => [(k % N) + 1, Math.floor(k / N) + 1]);
      const sm = (A, w) => A.map((p, i) => { let x = 0, y = 0, c = 0; for (let q = Math.max(0, i - w); q <= Math.min(A.length - 1, i + w); q++) { x += A[q][0]; y += A[q][1]; c++; } return [x / c, y / c]; });
      const c0 = sm(raw, 4), off = c0.map((p, i) => { const a = c0[Math.max(0, i - 3)], b = c0[Math.min(c0.length - 1, i + 3)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * OFF, p[1] + dx / L * OFF]; });
      const pts = sm(off.slice(short ? 6 : 10, off.length - (short ? 9 : 18)), 5), m = pts.length - 1; if (m < 24) return; const a = pts[PAD], b = pts[m - PAD];
      lines.push({ id: 'mono' + n, n, name: H.name, pts, m, s: PAD + ((n * 37) % (m - 2 * PAD)), dir: n % 2 ? 1 : -1, dwell: 0, A: { x: a[0], y: a[1], name: 'Aozora City', end: 0 }, B: { x: b[0], y: b[1], name: H.name, end: 1 } }); });
    return lines; }
  const at = (L, s) => { const k = Math.max(0, Math.min(L.m - 1, s | 0)), f = Math.max(0, Math.min(1, s - k)), a = L.pts[k], b = L.pts[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const docked = L => L.dwell > 0 ? (L.s <= PAD + 0.01 ? L.A : L.B) : null, other = (L, st) => st === L.A ? L.B : L.A;
  // Integrate the same acceleration and braking curve used by tick.
  const edgeTime=d=>(10*Math.log1p(Math.min(d,8.4)/1.6)+Math.max(0,d-8.4))/SPEED;
  function eta(L,st){
    if(docked(L)===st)return 0;
    const length=L.m-2*PAD, full=2*edgeTime(length/2);
    const along=L.dir>0?L.s-PAD:L.m-PAD-L.s;
    const remaining=along<length/2?full-edgeTime(along):edgeTime(length-along);
    return Math.max(0,L.dwell)+remaining+((L.dir>0)===(st===L.B)?0:DWELL+full);
  }
  function near(){
    let best=3.8, result=null;
    for(const L of build())for(const st of [L.A,L.B]){
      const d=Math.hypot(P.x/T-st.x,P.y/T-st.y);
      if(d>=best)continue;
      best=d;
      result={L,st,docked:docked(L)===st,eta:Math.ceil(eta(L,st)),to:other(L,st).name,waiting:want?.st===st};
    }
    return result;
  }
  function status(){
    if(!ride)return '';
    const {L,from}=ride, to=other(L,from);
    return L.dwell>0?'Departs in '+Math.ceil(L.dwell)+'s':to.name+' · '+Math.ceil(eta(L,to))+'s';
  }
  function board(L, st) { if ((P.inv.coin || 0) < FARE) { toast(`The monorail is ${cash(FARE)}.`); sfx('deny'); want = null; return false; } P.inv.coin -= FARE; ride = { L, from: st }; want = null; P.stats.mono = (P.stats.mono || 0) + 1; sfx('door'); toast(`🚝 Monorail to ${other(L, st).name}. Sit back.`, 2600); seat(); save(); return true; }
  function seat() { const p = at(ride.L, ride.L.s); P.x = p[0] * T; P.y = p[1] * T; P.vx = P.vy = 0; P.moving = false; }
  function off(st) { const L = ride.L; ride = null; const k = st === L.A ? PAD : L.m - PAD, a = L.pts[k - 2], b = L.pts[k + 2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; P.x = (st.x - dy / l * 2.4) * T; P.y = (st.y + dx / l * 2.4) * T; api.unstick && api.unstick(); sfx('door'); toast(`🚝 ${st.name}. Mind the gap.`, 2400); save(); }
  function use() { if (ride) { toast(`Next stop: ${other(ride.L, ride.from).name}`, 1600); return; } const q = near(); if (!q) return; if(q.waiting){ want=null; toast('Boarding cancelled.'); return; }
    if((P.inv.coin||0)<FARE){toast('Fare '+cash(FARE));sfx('deny');return;}
    if (q.docked) { board(q.L, q.st); return; } want = { L: q.L, st: q.st }; sfx('tick'); toast(`🚝 The train to ${q.to} is ${q.eta}s away. Wait here and you will board.`, 2800); }
  function tick(dt) { const Ls = build(); if (ride && P.dead) ride = null;
    for (const L of Ls) { const lo = PAD, hi = L.m - PAD; if (L.dwell > 0) { L.dwell -= dt; continue; }
      const edge = Math.min(L.s - lo, hi - L.s), v = SPEED * Math.max(0.16, Math.min(1, edge / 10 + 0.16)); L.s += L.dir * v * dt;
      if (L.s >= hi || L.s <= lo) { const st = L.s >= hi ? L.B : L.A; L.s = st === L.B ? hi : lo; L.dir = st === L.B ? -1 : 1; L.dwell = DWELL; if (ride && ride.L === L && ride.from !== st) { off(st); L.dwell = DWELL; } } }
    if (ride) seat();
    else if (want) { const d = Math.hypot(P.x / T - want.st.x, P.y / T - want.st.y); if (d >= 3.8 || P.car || P.pk || P.dead || P.riding || P.swim || api.busy?.()) want = null; else if (docked(want.L) === want.st && d < 5) board(want.L, want.st); } }
  const stations = () => build().flatMap(L => [L.A, L.B].map(st => ({ x: st.x, y: st.y, name: st.name, to: other(L, st).name })));
  return { tick, near, use, stations, view: () => { MV.lines = build(); MV.riding = ride ? ride.L : null; return MV; }, get riding() { return !!ride; }, get status(){return status();}, get dest() { return ride ? other(ride.L, ride.from).name : ''; } };
}
