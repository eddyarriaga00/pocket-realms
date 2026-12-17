// The skateboard: tap 🛹 in the hotbar (or K) to drop it and hop on, anywhere on dry land.
// Push with the stick and it builds speed and carries momentum; let go and you coast. Jump to ollie; in the air,
// the dash button flips the board (kickflip, heelflip, shove-it, 360 flip, then a 540 if you chain enough).
// Land a trick to bank its points; land again inside three seconds to keep the combo going. Hit a wall flat out and
// you bail. A good line gives XP and Groove.
const TRICKS = [['Kickflip', 'flip', 100], ['Heelflip', 'heel', 110], ['Shove-it', 'shove', 90], ['360 Flip', 'tre', 180], ['540 Spin', 'spin', 260]];
export function initSkate(api) {
  const { P, sfx, toast, float, burst, blocked, moveIn, save, gainXP, skill, can } = api;
  let on = false, v = 0, head = 0, air = false, tricks = [], combo = { pts: 0, n: 0, t: 0, mult: 1 }, trick = null, bailT = 0, pushT = 0, rollT = 0;
  let lean=0, manual=0, settle=0, brake=false;
  function toggle(force) { const want = force === undefined ? !on : force; if (want === on) return;
    if (want) { if (bailT > 0) return; const why = can(); if (why) { toast(why, 1800); sfx('deny'); return; } on = true; v = Math.max(v, 30); head = P.angle || 0; sfx('equip'); float(P.x, P.y - 30, '🛹', '#ff6ad5');
      if (!P.stats.skateTip) { P.stats.skateTip = 1; toast('Push to roll, pull back to brake. Tap Ollie then Flip, or balance with Manual.', 4200); } }
    else { on = false; v = 0; air = false; trick = null; tricks = []; sfx('step'); bank(); }
    lean=manual=settle=pushT=rollT=0; brake=false;
    P.board = on ? P.board || {} : null; }
  // the board's own movement, called in place of walking; returns [dirX, dirY, speed]
  function move(dt, ix, iy, mag) {
    const B = P.board; if (!B) return null;
    if (P.jT > 0) { B.air = true; return [Math.cos(head), Math.sin(head), v]; } // the ollie's arc carries you
    let steer=0;
    brake=false;
    if(mag>.05){
      const turn=Math.atan2(iy*Math.cos(head)-ix*Math.sin(head),ix*Math.cos(head)+iy*Math.sin(head));
      // Brake before turning around. At walking speed the board can pivot quickly.
      brake=Math.abs(turn)>2.25 && v>16;
      const rate=brake?0:2.6+4.8*Math.max(0,1-v/100);
      const delta=Math.max(-rate*dt,Math.min(rate*dt,turn));
      head+=delta;
      steer=delta/Math.max(dt*3,.001);
      const push=Math.min(mag,1)*Math.max(0,Math.cos(turn));
      const accel=brake?-245:push*105-Math.min(1,Math.abs(turn))*14;
      v=Math.max(0,Math.min(170*(1+api.speedK()/100),v+accel*dt));
      if((pushT-=dt)<=0 && v<150 && push>.2 && !manual){pushT=.7;sfx('step');}
    }else v=Math.max(0,v-22*dt);
    lean+=(steer*Math.min(1,v/120)-lean)*(1-Math.exp(-10*dt));
    if(manual && (brake || v<30))manual=0;
    P.angle=head; B.v=v; B.head=head;
    if(v<1)return [0,0,0];
    if ((rollT -= dt) <= 0) { rollT = 0.22; if (v > 60 && Math.random() < 0.5) burst(P.x - Math.cos(head) * 6, P.y - Math.sin(head) * 6, '#e8e2d0', 1, 10, 0.25, 0); }
    return [Math.cos(head), Math.sin(head), v];
  }
  function after(x0, y0, dt) { // how far the board really went: a wall at speed means a bail
    if (!on || air || P.jT > 0 || v < 20) return; const went = Math.hypot(P.x - x0, P.y - y0), meant = v * dt;
    if (went < meant * 0.35) { if (v > 105) bail('Bail!'); else v *= 0.4; } }
  function bail(msg) { sfx('hurt'); float(P.x, P.y - 34, msg, '#ff8a9a', true); burst(P.x, P.y, '#e8e2d0', 8, 40); combo = { pts: 0, n: 0, t: 0, mult: 1 }; tricks = []; toggle(false); bailT = 1.2; api.stumble && api.stumble(); }
  function ollie() {
    if (!on || P.jT > 0) return false; const a = head, d0 = Math.max(10, v * 0.52); let d = 0;
    // Sweep once from the tail to the furthest reachable landing. Low props
    // may be cleared in flight, but never choose one as a landing spot.
    const dx=Math.cos(a),dy=Math.sin(a);
    for(let k=2;k<=d0;k+=2){
      const x=P.x+dx*k,y=P.y+dy*k;
      if(blocked(x,y,3,true))break;
      if(k>=4 && !blocked(x,y,4))d=k;
    }
    manual=0; brake=false; lean=0;
    P.jx0 = P.x; P.jy0 = P.y; P.jx1 = P.x + Math.cos(a) * d; P.jy1 = P.y + Math.sin(a) * d; P.jD = P.jT = 0.5 + Math.min(0.2, v / 900); P.jH = 0.75 + v / 260; P.stuck = 0;
    air = true; tricks = []; trick = null; sfx('jump'); P.board.air = true; return true; }
  function doTrick() {
    if(!on)return false;
    if(!air){
      if(v>40 && !manual && !brake){manual=.82;sfx('equip');}
      return true;
    }
    if(trick && trick.t<trick.dur*.7)return true;
    // A late tap catches the deck instead of starting an impossible rotation.
    if(P.jT<.20)return true;
    const [x,y]=moveIn(), side=y*Math.cos(head)-x*Math.sin(head);
    const first=side<-.28?1:side>.28?2:0;
    const [nm,k,pts]=TRICKS[tricks.length===0?first:tricks.length===1?3:4];
    trick = { k, t: 0, dur: Math.min(P.jT, k === 'spin' ? .42 : .32) }; tricks.push([nm, pts]); sfx('swing'); P.board.trick = trick; return true; }
  function addPts(nm, pts) { combo.pts += pts; combo.n++; combo.t = 3; combo.mult = 1 + Math.floor(combo.n / 3) * 0.5; combo.last = nm; }
  function land() { // touchdown: did the board come round in time?
    air = false; if (P.board) P.board.air = false; const bad = trick && trick.t < trick.dur * 0.85;
    if (bad) { trick = null; return bail('Bail!'); }
    settle=.22; sfx('deckLand'); burst(P.x, P.y, '#e8e2d0', 4, 26);
    if (tricks.length) { for (const [nm, p] of tricks) addPts(nm, p); const names = tricks.map(t => t[0]).join(' + '); float(P.x, P.y - 40, `${names} · ${Math.round(combo.pts * combo.mult)}`, '#ff6ad5', true); sfx(tricks.length > 1 ? 'crit' : 'coin'); P.stats.tricks = (P.stats.tricks || 0) + tricks.length; }
    else { addPts('Ollie', 25); }
    tricks = []; trick = null; }
  function bank() { if (combo.pts >= 150) { const s = Math.round(combo.pts * combo.mult), xp = Math.round(s / 40); gainXP(xp); skill('groove', Math.round(s / 60)); float(P.x, P.y - 52, `🛹 Line banked · ${s} · +${xp} XP`, '#c99aff', true); P.stats.skateBest = Math.max(P.stats.skateBest || 0, s); save(); }
    combo = { pts: 0, n: 0, t: 0, mult: 1 }; }
  function tick(dt) {
    if (bailT > 0) bailT -= dt;
    if (on) { const why = can(true); if (why) { toggle(false); return; } }
    settle=Math.max(0,settle-dt);
    if(manual>0 && (manual=Math.max(0,manual-dt))===0){
      addPts('Manual',40);sfx('coin');float(P.x,P.y-30,'Manual +40','#8fd3ff');
    }
    if (trick) { trick.t += dt; if (trick.t >= trick.dur) { trick = null; if (P.board) P.board.trick = null; } }
    if (on && air && !(P.jT > 0)) land();
    if (combo.t > 0 && !air) { combo.t -= dt; if (combo.t <= 0) bank(); }
  }
  return { toggle, move, after, ollie, trick: doTrick, tick, get on() { return on; }, get v() { return v; }, combo: () => combo.n ? { n: combo.n, pts: Math.round(combo.pts * combo.mult), mult: combo.mult, last: combo.last, t: combo.t } : null, view: () => on ? { v, head, lean, brake, manual:manual?Math.sin(Math.PI*manual/.82):0, settle:settle/.22, air: P.jT > 0, trick: trick && { k: trick.k, u: Math.min(1, trick.t / trick.dur) } } : null };
}
