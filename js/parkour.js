// Parkour: every building in Aozora can be climbed. Walk into a wall (or tap Climb) and you scale it hand over hand;
// on the roof you run free inside its edges; step off an edge, or jump, and the glider opens: a long gentle fall,
// faster than running, that lands you on the street or on any roof low enough to meet you. P.pk holds the state:
// { mode: 'climb' | 'roof' | 'glide', b, alt } with alt in tiles above the ground.
export function initParkour(api) {
  const { P, T, sfx, burst, toast, buildings, heightOf, unstick, onLand } = api;
  const inside = (b, x, y, pad = 0) => x >= b.rect[0] * T - pad && x <= (b.rect[0] + b.rect[2]) * T + pad && y >= b.rect[1] * T - pad && y <= (b.rect[1] + b.rect[3]) * T + pad;
  // a building whose wall is right in front of you (or right beside you)
  function wallAhead(ang, reach = 12) {
    const fx = P.x + Math.cos(ang) * reach, fy = P.y + Math.sin(ang) * reach * 0.8;
    for (const b of buildings()) if (inside(b, fx, fy) && !inside(b, P.x, P.y)) return b; return null;
  }
  function surface(b,x,y) {
    const sampled=api.surface?.(b,x,y);
    return sampled===undefined ? heightOf(b) : sampled;
  }
  // Lot rectangles include sidewalks and cutouts. Search inward for actual
  // support, keeping the hook on the lip and the landing further in.
  function ledge(b) {
    const [i,j,w,d]=b.rect, mx=(i+w/2)*T, my=(j+d/2)*T;
    const x=Math.max(i*T+3,Math.min((i+w)*T-3,P.x));
    const y=Math.max(j*T+3,Math.min((j+d)*T-3,P.y));
    const steps=Math.max(1,Math.ceil(Math.hypot(mx-x,my-y)/4));
    let lip;
    for(let n=0;n<=steps;n++){
      const tx=x+(mx-x)*n/steps, ty=y+(my-y)*n/steps;
      const h=surface(b,tx,ty);
      if(!(h>1))continue;
      if(!lip)lip={ax:tx,ay:ty,anchorH:h};
      if(n===steps || Math.hypot(tx-lip.ax,ty-lip.ay)>=10)
        return {...lip,b,tx,ty,h};
    }
    return lip && {...lip,b,tx:lip.ax,ty:lip.ay,h:lip.anchorH};
  }
  function start(b) {
    if (!b || P.pk || P.car || P.riding) return false;
    const target=ledge(b);
    if(!target)return false;
    P.pk={...target,mode:'climb',alt:0,sx:P.x,sy:P.y,t:0};
    P.jT=P.jz=P.vx=P.vy=0;
    sfx('jump');
    return true;
  }
  function launch(boost) {
    const k=P.pk;
    if (!k || (k.mode!=='roof' && k.mode!=='zip')) return;
    const angle=k.mode==='zip' ? Math.atan2(k.ty-k.sy,k.tx-k.sx) : P.angle;
    P.pk={mode:'glide',alt:k.alt+(boost ? .5 : 0),v:boost?1.25:1,gx:Math.cos(angle),gy:Math.sin(angle)};
    sfx('dash'); burst(P.x,P.y,'#e8f3ff',6,30);
  }
  function land(b, alt) { if (b) { alt=surface(b,P.x,P.y) ?? alt; P.pk = { mode: 'roof', b, h: alt, alt }; sfx('step'); burst(P.x, P.y, '#e8e2d0', 6, 30); return; }
    P.pk = null; sfx('step'); burst(P.x, P.y, '#e8e2d0', 8, 40); unstick(); onLand(); }
  // movement while climbing, on a roof or gliding; returns true when it took over this frame
  function walk(dx, dy, dt, sp) {
    const k = P.pk; if (!k) return false; k.t = (k.t || 0) + dt;
    if (k.mode==='climb' || k.mode==='zip') {
      const zip=k.mode==='zip', top=Math.max(k.anchorH,k.h);
      const u=Math.min(1,k.t/(zip ? k.dur : top/(5.2+top*.22)));
      const ease=u*u*(3-2*u), pull=Math.max(0,(u-.72)/.28);
      const rise=Math.min(1,u/.72), over=pull*pull*(3-2*pull);
      const approach=zip ? ease : .18*rise+.82*over;
      P.x=k.sx+(k.tx-k.sx)*approach;
      P.y=k.sy+(k.ty-k.sy)*approach;
      const peak=Math.max(top,k.a0||0)+(zip ? .6+.05*k.d : .18);
      const progress=zip ? rise*(2-rise) : rise;
      k.alt=(k.a0||0)*(1-progress)+peak*progress+(k.h-peak)*over;
      if(u===1){
        P.x=k.tx; P.y=k.ty;
        const h=surface(k.b,P.x,P.y);
        if(h==null){ P.pk={mode:'glide',alt:k.alt,v:1}; return true; }
        land(k.b,h);
        if(zip)api.onZip?.();
      }
      return true;
    }
    if (k.mode==='roof') {
      if(!dx && !dy && k.checked)return true;
      const x=P.x+dx,y=P.y+dy;
      const h=inside(k.b,x,y,-1) ? surface(k.b,x,y) : null;
      if(h!=null && h>k.alt+.8)return true;
      P.x=x; P.y=y;
      if(h==null || h<k.alt-1){
        launch(false);
        if(dx||dy){ const d=Math.hypot(dx,dy); P.pk.gx=dx/d; P.pk.gy=dy/d; }
        toast('Gliding',900);
      } else { k.h=k.alt=h; k.checked=true; }
      return true;
    }
    if (k.mode === 'plunge') { // a plunging attack: drop like a stone, a streak behind you, and a shockwave where you land
      k.alt -= (16 + k.t * 40) * dt; if ((k.sp = (k.sp || 0) - dt) <= 0) { k.sp = 0.03; burst(P.x, P.y - 18, api.plungeCol ? api.plungeCol() : '#e8f3ff', 2, 20, 0.25, -60); }
      for (const b of buildings()) if (inside(b, P.x, P.y, -3)) { const h = surface(b,P.x,P.y); if(h==null)continue; if (k.alt <= h && k.alt > h - 2.5) { const d = k.h0 - h; land(b, h); api.onPlunge && api.onPlunge(d); return true; } }
      if (k.alt <= 0) { const d = k.h0; land(null); api.onPlunge && api.onPlunge(d); } return true; }
    if (k.mode === 'glide') { // a long gentle fall: steer, and keep a little of your speed when you let go
      const m = Math.hypot(dx, dy); if (m > 0.01) { k.gx = dx / m; k.gy = dy / m; } const tw = api.tailwind && api.tailwind() ? 1 : 0, g = (sp * 1.45 * (k.v || 1) * (1 + tw * 0.3)) * dt * (m > 0.01 ? 1 : 0.45);
      P.x += (k.gx || 0) * g; P.y += (k.gy || 0) * g; const up = api.updraft ? api.updraft(P.x, P.y) : 0; k.lift = up > k.alt ? 1 : 0; // a wind current carries you up to its top
      if (up > k.alt) k.alt = Math.min(up, k.alt + (5.5 + (up - k.alt) * 0.25) * dt); else if (up && up - k.alt < 0.6) k.alt = Math.max(k.alt - 0.3 * dt, up - 0.4); else k.alt -= (1.7 + k.alt * 0.07) * dt * (tw ? 0.6 : 1); if (k.v > 1) k.v = Math.max(1, k.v - dt * 0.4);
      for (const b of buildings()) if (inside(b, P.x, P.y, -3)) { const h = surface(b,P.x,P.y); if(h==null)continue; if (k.alt <= h && k.alt > h - 1.2) { land(b, h); return true; } if (k.alt < h - 1.2) { k.alt = 0; break; } } // a roof below you catches you; a wall stops you
      if (k.alt <= 0) land(null); return true; }
    if (k.mode === 'fly') { // on the dragon: the stick steers, Jump flaps you higher, and you sink slowly between flaps
      if(k.landing){
        // The aircraft stays in place during descent. Sample once, then check
        // again at contact in case a streamed shell was replaced en route.
        k.cruise=0;
        k.bank=(k.bank||0)*Math.exp(-6*dt);
        k.touchdown??=landingSite().h;
        k.alt=Math.max(k.touchdown,k.alt-7*dt);
        if(k.alt<=k.touchdown+.25){
          const site=landingSite();
          k.touchdown=site.h;
          if(k.alt<=site.h+.25)land(site.b,site.h);
        }
        return true;
      }
      const m = Math.hypot(dx, dy), g = sp * (k.plane ? 5.35 : k.heli ? 4.6 : 2.7) * (k.v || 1) * dt;
      if(k.heli){
        // Preserve the shortest turn across north. Partial stick allows fine positioning.
        let turn=0;
        if(m>.05){
          const aim=Math.atan2(dx,dy);
          k.heading??=aim;
          const delta=aim-k.heading, limit=(k.plane?1.85:4.8)*dt;
          turn=Math.max(-limit,Math.min(limit,Math.atan2(Math.sin(delta),Math.cos(delta))));
          k.heading+=turn;
          k.gx=Math.sin(k.heading); k.gy=Math.cos(k.heading);
          P.angle=Math.PI/2-k.heading;
        }
        k.bank=((k.bank||0)-turn*1.8)*Math.exp(-6*dt);
        const target=m>.05?Math.min(1,m):0;
        k.cruise+=Math.sign(target-k.cruise)*Math.min(Math.abs(target-k.cruise),dt*(k.plane?1.1:2.6));
      } else if (m > 0.01) { k.gx = dx / m; k.gy = dy / m; k.cruise = Math.min(1, (k.cruise || 0) + dt * 2); } else k.cruise = Math.max(0, (k.cruise || 0) - dt * 1.5);
      const nx = Math.max(40, Math.min(api.size - 40, P.x + (k.gx || 0) * g * k.cruise)), ny = Math.max(40, Math.min(api.size - 40, P.y + (k.gy || 0) * g * k.cruise)); if (k.v > 1) k.v = Math.max(1, k.v - dt * 0.5);
      if (k.heli) { const ru = roofUnder(nx, ny); if (ru > k.alt - 1.4) k.alt = Math.min(40, k.alt + 9 * dt); if (ru <= k.alt - 0.3) { P.x = nx; P.y = ny; } } else
      if (roofUnder(nx, ny) > k.alt - 0.1) { k.cruise = 0; if (!(k.hintT > 0)) { k.hintT = 3; toast('Too tall: flap higher (Jump)', 1400); } } else { P.x = nx; P.y = ny; } if (k.hintT > 0) k.hintT -= dt; // a tower in the way: climb over it
      const floor = roofUnder(P.x, P.y); k.alt = Math.max(floor + 0.2, k.alt - (k.heli ? 0 : 0.55) * dt); k.low = k.alt - floor < 0.6; return true; }
    return false;
  }
  // Clip the hook segment against intervening building footprints. Reject a
  // target behind a higher wall, but allow lines over shorter buildings.
  function clearLine(g,alt) {
    const dx=g.ax-P.x,dy=g.ay-P.y;
    for(const b of buildings()){
      if(b===g.b || b===P.pk?.b || b.gone)continue;
      const [i,j,w,d]=b.rect;
      const x0=i*T,x1=(i+w)*T,y0=j*T,y1=(j+d)*T;
      if(Math.max(P.x,g.ax)<=x0 || Math.min(P.x,g.ax)>=x1 ||
         Math.max(P.y,g.ay)<=y0 || Math.min(P.y,g.ay)>=y1)continue;
      const ax=(x0-P.x)/(dx||1e-9),bx=(x1-P.x)/(dx||1e-9);
      const ay=(y0-P.y)/(dy||1e-9),by=(y1-P.y)/(dy||1e-9);
      const enter=Math.max(0,Math.min(ax,bx),Math.min(ay,by));
      const leave=Math.min(1,Math.max(ax,bx),Math.max(ay,by));
      if(enter>=leave)continue;
      const z=alt+.95, low=z+(g.anchorH-z)*(z<g.anchorH ? enter : leave);
      if(heightOf(b)>low)return false;
    }
    return true;
  }
  let cached;
  function grappleTarget(ang) {
    const k=P.pk, alt=k?.alt||0, list=buildings();
    if(k && k.mode!=='roof' && k.mode!=='glide')return null;
    if(cached && cached.list===list && cached.x===P.x && cached.y===P.y &&
       cached.ang===ang && cached.alt===alt && cached.k===k)return cached.best;
    const fx=Math.cos(ang),fy=Math.sin(ang),reach=alt>1 ? 24 : 15;
    let best=null,score=Infinity;
    for(const b of list){
      if(b===k?.b || b.gone || inside(b,P.x,P.y))continue;
      const [i,j,w,h]=b.rect;
      const dx=Math.max(i*T,Math.min((i+w)*T,P.x))-P.x;
      const dy=Math.max(j*T,Math.min((j+h)*T,P.y))-P.y;
      const d=Math.hypot(dx,dy)/T;
      if(d>reach || d>=score || dx*fx+dy*fy<0)continue;
      const g=ledge(b);
      if(!g || g.h-alt>16 || g.anchorH-alt>16)continue;
      const x=g.ax-P.x,y=g.ay-P.y;
      g.d=Math.hypot(x,y)/T;
      if(g.d<.65 || g.d>reach)continue;
      const da=Math.abs(Math.atan2(fx*y-fy*x,fx*x+fy*y));
      const cost=g.d+da*8+Math.abs(g.h-alt)*.12;
      if(da>.95 || cost>=score || !clearLine(g,alt))continue;
      score=cost;best=g;
    }
    cached={list,x:P.x,y:P.y,ang,alt,k,best};
    return best;
  }
  function grapple(g) {
    if(!g?.b || P.car || P.riding || P.dead || g.b.gone)return false;
    const current=grappleTarget(P.angle);
    if(g.b!==current?.b)return false;
    g=current;
    const a0=P.pk?.alt || (P.jz||0)*.64;
    P.pk={...g,mode:'zip',a0,sx:P.x,sy:P.y,t:0,dur:.36+g.d*.036+Math.abs(g.h-a0)*.015};
    P.jT=P.jz=P.vx=P.vy=P.stuck=P.dashT=P.lungeT=0;
    P.angle=Math.atan2(g.ty-P.y,g.tx-P.x);
    sfx('dash');burst(P.x,P.y-20,'#bff6ff',8,50);
    return true;
  }
  // Static lot footprints belong to a world. Reuse a padded neighborhood
  // for nearby flight and skydive queries, keeping streamed heights live.
  const radius=8*T, nearby=[];
  let source, count, centerX, centerY;
  function flightLots(x,y){
    const lots=buildings();
    if(source!==lots || count!==lots.length || Math.abs(x-centerX)>radius || Math.abs(y-centerY)>radius){
      source=lots; count=lots.length; centerX=x; centerY=y;
      nearby.length=0;
      for(const b of lots)if(inside(b,x,y,radius+6))nearby.push(b);
    }
    return nearby;
  }
  function roofUnder(x,y){
    let h=0;
    for(const b of flightLots(x,y))if(inside(b,x,y,6))h=Math.max(h,heightOf(b));
    return h;
  }
  function landingSite(){
    const {x,y}=P;
    let b=null,h=0;
    for(const lot of flightLots(x,y)){
      if(!inside(lot,x,y,-2))continue;
      const top=surface(lot,x,y);
      if(top>h){b=lot;h=top;}
    }
    return {b,h};
  }
  // the sky dragon: up you go, and down again where you choose
  function fly(on, heli, plane=false) {
    if (on) { if (P.car || P.riding) return false; const base = P.pk ? P.pk.alt : 0; P.pk = { mode: 'fly', alt: Math.max(base, 0) + (heli ? 6 : 2.5), v: 1, cruise: 0, heli: !!heli, plane }; if (heli) { sfx('rev'); return true; } sfx('roar'); burst(P.x, P.y, '#bffff0', 18, 70); return true; }
    if (!P.pk || P.pk.mode !== 'fly') return false; if (P.pk.heli) { if (!P.pk.landing) { P.pk.landing = true; toast('Setting down…', 1400); } return true; } const {b,h}=landingSite();
    if (b) { land(b,h); return true; } if (P.pk.alt - h > 3) { P.pk.mode = 'glide'; P.pk.v = 1; toast('Gliding down', 1200); return true; } land(null); return true;
  }
  // out of the helicopter door: the glider opens and the pilot flies home without you
  function bail() { const k = P.pk; if (!k || k.mode !== 'fly' || !k.heli || k.landing || k.alt - roofUnder(P.x, P.y) < 8) return false; P.pk = { mode: 'glide', alt: k.alt - 0.6, v: 1.2, gx: k.gx || 0, gy: k.gy || 0, dive: k.alt }; sfx('dash'); burst(P.x, P.y, '#e8f3ff', 10, 50); return true; }
  function flap() { if (!P.pk || P.pk.mode !== 'fly') return false; P.pk.alt = Math.min(40, P.pk.alt + 2.6); sfx('dash'); return true; }
  // walking into a wall for a moment starts a climb (as long as you mean it)
  function stuckInto(ang, stuck) { if (P.pk || P.car || P.riding || stuck < 0.35) return false; const b = wallAhead(ang, 10); return b ? start(b) : false; }
  function plunge() { const k = P.pk; if (!k || k.mode !== 'glide' || k.alt < 1.2) return false; k.mode = 'plunge'; k.h0 = k.alt; k.t = 0; sfx('dash'); return true; }
  return { walk, start, launch, plunge, bail, wallAhead, grappleTarget, grapple, stuckInto, fly, flap, roofUnder, get on() { return !!P.pk; }, get flying() { return !!(P.pk && P.pk.mode === 'fly'); }, get heli() { return !!(P.pk && P.pk.mode === 'fly' && P.pk.heli && !P.pk.plane); } };
}
