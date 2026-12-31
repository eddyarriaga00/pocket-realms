// PocketRealms: the map. A painted top-down picture of the floor (relief shading from the 3D heights, contours, water depth,
// roads, roofs and tree crowns), a pan-and-zoom view of it with icons and fog over the regions you have not found, and
// routes: A* over the tiles, preferring roads, from you to a marker you place.
import { routeProfile } from './navigation.js';
import { T, N, DEEP, WATER, SHORE, GRASS, FOREST, SNOW, STONE, tileColors, solidTile } from './world.js';

const S = 4; // pixels per tile
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
// Adjacent pixels reuse the same lattice corners. Keep only two rows,
// tagged by y so jumping between map blocks cannot reuse stale samples.
function terrainNoise() {
  const stride = Math.ceil(N * 2.3) + 2;
  const rows = new Float64Array(2 * stride), tags = new Int32Array(rows.length).fill(-1);
  function sample(x, y) {
    const k = (y & 1) * stride + x;
    if (tags[k] !== y) {
      tags[k] = y;
      rows[k] = h2(x, y);
    }
    return rows[k];
  }
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (sample(i,j)*(1-u) + sample(i+1,j)*u)*(1-v)
      + (sample(i,j+1)*(1-u) + sample(i+1,j+1)*u)*v;
  };
}
const grain = terrainNoise();
// the ground's tint by biome, as in the 3D view (rust under maples, pink under blossom, olive marsh, gold steppe)
const BMUL = { 3: [1.04, 1.1, 0.9], 5: [1.25, 0.98, 0.66], 6: [1.12, 0.98, 1.08], 7: [0.8, 0.88, 0.72], 11: [1.3, 1.15, 0.72] };
const TREE_COL = { pine: '#2f6b4a', pineS: '#dfe9f0', oak: '#4f9a52', maple: '#d8405a', blossom: '#ee9cc0', birch: '#6fc49a', willow: '#5f9a5a', charred: '#3a3034' };
const ROOF = { guild: '#c8443c', inn: '#3e7cc4', smith: '#5a5f6e', store: '#2f9a78', home: '#d27a3a', tower: '#6a58b8' };

// World generation fixes terrain positions. Later additions use world.add,
// and removals set gone. Keep references in insertion order so dynamic flags,
// owned cars and overlapping tree crowns retain the original draw behavior.
const BLOCK = 32, MARGIN = 3;
const mapIndexes = new WeakMap();
export function mapObjects(world) {
  const objects = world.objects;
  let index = mapIndexes.get(objects);
  if (!index || index.end > objects.length) {
    index = {
      end: 0, landmarks: [], stalls: [], cars: [],
      rows: Array.from({length:Math.ceil(N/BLOCK)}, () => [])
    };
    mapIndexes.set(objects, index);
  }
  for (; index.end < objects.length; index.end++) {
    const o = objects[index.end];
    switch (o.type) {
      case 'car': index.cars.push(o); continue;
      case 'stall': index.stalls.push(o); continue;
      case 'gate': case 'qboard': case 'bell': case 'cache':
        index.landmarks.push(o); continue;
      case 'house': index.landmarks.push(o); break;
      case 'tree': case 'rock': case 'bldg': case 'relay': break;
      default: continue;
    }
    const point = o.type === 'tree' || o.type === 'rock';
    if (!point && !o.rect) continue;
    const top = point ? o.y/T : o.rect[1];
    const bottom = point ? top : top + o.rect[3];
    // Inclusive edges allow a shadow or a large roof to span adjacent strips.
    const first = Math.max(0, Math.ceil((top-MARGIN)/BLOCK)-1);
    const last = Math.min(index.rows.length-1, Math.floor((bottom+MARGIN)/BLOCK));
    for (let row=first; row<=last; row++) index.rows[row].push(o);
  }
  return index;
}

/* ---------- the painted base ---------- */
export function paintBase(w, FL, heightAt) {
  return createAtlas(w,FL,heightAt)();
}

// One backing canvas. Populate the blocks touched by the minimap or viewport,
// with a border for filtering. Reuse every painted block until the floor changes.
export function createAtlas(w, FL, heightAt, tracks) {
  const W = N * S, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d');
  const tiles = w.tiles, tc = tileColors(FL), cols = tc.map(c => hex(c[0])), n1 = N + 1;
  // Only one horizontal strip is rasterized at a time. Reuse bounded
  // scratch rows even on a full-map draw. Coast shading needs a ten-tile
  // apron and the height stencil needs two extra corners on either side.
  const block=BLOCK, apron=10, cells=N*(block+2*apron);
  const Hc=new Float32Array(n1*(block+5));
  const land=new Uint8Array(cells), C=new Float32Array(cells*3), dl=new Float32Array(cells);
  function prepare(left,top,right,bottom) {
    const x0=Math.max(0,left-apron),y0=Math.max(0,top-apron);
    const x1=Math.min(N,right+apron),y1=Math.min(N,bottom+apron);
    if(heightAt)for(let j=Math.max(0,top-2);j<=Math.min(N,bottom+2);j++)
      for(let i=Math.max(0,left-2);i<=Math.min(N,right+2);i++)Hc[(j-top+2)*n1+i]=heightAt(i,j);
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
      const k=(j-y0)*N+i, tile=j*N+i,t=tiles[tile],c=cols[t];
      const m=t>=GRASS && t<=FOREST && w.biome && BMUL[w.biome[tile]];
      land[k]=t>WATER?1:0;
      C[k*3]=c[0]*(m?m[0]:1);C[k*3+1]=c[1]*(m?m[1]:1);C[k*3+2]=c[2]*(m?m[2]:1);
      dl[k]=land[k]?0:99;
      if(land[k])continue;
      if(i>x0)dl[k]=Math.min(dl[k],dl[k-1]+1);
      if(j>y0)dl[k]=Math.min(dl[k],dl[k-N]+1,
        i>x0?dl[k-N-1]+1.41:99,i+1<x1?dl[k-N+1]+1.41:99);
    }
    for(let j=y1-1;j>=y0;j--)for(let i=x1-1;i>=x0;i--){
      const k=(j-y0)*N+i;
      if(land[k])continue;
      if(i+1<x1)dl[k]=Math.min(dl[k],dl[k+1]+1);
      if(j+1<y1)dl[k]=Math.min(dl[k],dl[k+N]+1,
        i>x0?dl[k+N-1]+1.41:99,i+1<x1?dl[k+N+1]+1.41:99);
    }
  }
  // Both map axes use the same pixel lattice. Hoist all five relief
  // sample locations out of the hot loop, retaining double precision at the edges.
  function axis(offset, limit) {
    const cell = new Uint16Array(W), mix = new Float64Array(W);
    for (let p=0; p<W; p++) {
      const v = (p+.5)/S + offset;
      cell[p] = clamp(Math.floor(v),0,limit);
      mix[p] = limit===N-2 ? clamp(v-cell[p]) : v-cell[p];
    }
    return {cell,mix};
  }
  const center=axis(-.5,N-2), mid=axis(0,N-1), low=axis(-.35,N-1), high=axis(.35,N-1);
  function blend(A,k,stride,u,v) {
    return (A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+stride]*(1-u)+A[k+stride+1]*u)*v;
  }
  const deep = FL === 2 ? [70, 26, 20] : [38, 84, 150], shal = FL === 2 ? [190, 70, 30] : [96, 180, 214], ring = FL === 2 ? [255, 170, 90] : [214, 242, 250];
  const count=Math.ceil(N/block), ready=new Uint8Array(count*count);
  // Use one reusable tile buffer for approach, departure and warp work.
  // A cold visible viewport is always drawn immediately by viewport().
  let aheadPixels;
  viewport.prepareOne = function(cx,cy,rx,ry) {
    const x0=Math.max(0,Math.floor((cx-rx-2)/block));
    const y0=Math.max(0,Math.floor((cy-ry-2)/block));
    const x1=Math.min(count,Math.ceil((cx+rx+2)/block));
    const y1=Math.min(count,Math.ceil((cy+ry+2)/block));
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
      if(ready[j*count+i]) continue;
      const width=Math.min(block,N-i*block)*S, height=Math.min(block,N-j*block)*S;
      const pixels=paint(i*block*S,j*block*S,width,height,aheadPixels);
      if(width===block*S && height===block*S)aheadPixels=pixels;
      ready[j*count+i]=1;
      return true;
    }
    return false;
  };
  viewport.release = () => { cv.width = cv.height = 1; };
  return viewport;
  function viewport(cx=N/2,cy=N/2,rx=N,ry=N,dx=0,dy=0) {
    let scratch; // Reuse equal-sized rows only within this draw.
    const first=Math.max(0,Math.floor((cx-rx-2)/block)), last=Math.min(count,Math.ceil((cx+rx+2)/block));
    const end=Math.min(count,Math.ceil((cy+ry+2)/block));
    for(let j=Math.max(0,Math.floor((cy-ry-2)/block));j<end;j++){
      let i=first;
      while(i<last){
        if(ready[j*count+i]){i++;continue;}
        const start=i;
        while(i<last && !ready[j*count+i])i++;
        scratch=paint(start*block*S,j*block*S,(Math.min(N,i*block)-start*block)*S,Math.min(block,N-j*block)*S,scratch);
        ready.fill(1,j*count+start,j*count+i);
      }
    }
    // Only on a warm driving frame, prepare one block from the leading
    // edge. A diagonal crossing can otherwise demand five blocks at once.
    if (!scratch && (dx || dy)) viewport.prepareOne(cx+dx,cy+dy,rx,ry);
    return cv;
  };
  function paint(x0,y0,width,height,scratch){
    const landStart=Math.max(0,y0/S-apron), heightStart=y0/S-2;
    prepare(x0/S,y0/S,(x0+width)/S,(y0+height)/S);
    const im = scratch?.width===width && scratch.height===height ? scratch : x.createImageData(width,height);
    const d = im.data;
    for (let py = y0; py < y0+height; py++) {
      const row = (py/S|0)*N, j = center.cell[py]-landStart, fv = center.mix[py];
      const hRow = (mid.cell[py]-heightStart)*n1, hy = mid.mix[py];
      const highRow=(high.cell[py]-heightStart)*n1, lowRow=(low.cell[py]-heightStart)*n1;
      for (let px = x0; px < x0+width; px++) {
        // Roads, sidewalks and plaza paving below cover whole tiles opaquely.
        // Their fractional borders still composite over fully shaded neighbours.
        const tile = row+(px/S|0), paving = w.road?.[tile];
        if (paving >= 2 && paving <= 4) { px += S-1; continue; }
        const u = (px + 0.5) / S, v = (py + 0.5) / S, o = ((py-y0)*width+px-x0)*4;
        // Noise moves the coastline by at most 0.11. Only the ring and lip
        // between 0.37 and 0.56 can change outside the land/water cutoff.
        const i=center.cell[px], fu=center.mix[px], q=j*N+i;
        const mask = blend(land,q,N,fu,fv);
        const L = mask > 0.25 && mask < 0.68
          ? mask + (grain(u * 0.9, v * 0.9) - 0.5) * 0.22 : mask;
        let r, g, b;
        if (L < 0.5) { // water: deeper further out, with pale rings following the coast
          const dd = blend(dl,q,N,fu,fv), k = sm(0.3, 7, dd); r = shal[0] + (deep[0] - shal[0]) * k; g = shal[1] + (deep[1] - shal[1]) * k; b = shal[2] + (deep[2] - shal[2]) * k;
          const rg = Math.max(sm(0.06, 0, Math.abs(L - 0.43)) * 0.9, sm(0.16, 0.02, Math.abs(dd - 1.35)) * 0.32, sm(0.14, 0.02, Math.abs(dd - 2.6)) * 0.16);
          r += (ring[0] - r) * rg; g += (ring[1] - g) * rg; b += (ring[2] - b) * rg;
        } else {
          // Share the four land-only interpolation weights across RGB.
          // At four pixels per tile all weights are binary fractions and
          // their sum is exactly the unperturbed mask (positive on land).
          const a = land[q]*(1-fu)*(1-fv), east = land[q+1]*fu*(1-fv);
          const south = land[q+N]*(1-fu)*fv, se = land[q+N+1]*fu*fv;
          const k = q*3, next = k+N*3;
          r = (C[k]*a + C[k+3]*east + C[next]*south + C[next+3]*se)/mask;
          g = (C[k+1]*a + C[k+4]*east + C[next+1]*south + C[next+4]*se)/mask;
          b = (C[k+2]*a + C[k+5]*east + C[next+2]*south + C[next+5]*se)/mask;
          // relief: light from the north-west, steeper slopes darker or brighter; contours every metre and a half
          const col=mid.cell[px], hx=mid.mix[px], h=blend(Hc,hRow+col,n1,hx,hy);
          const gx=(blend(Hc,hRow+high.cell[px],n1,high.mix[px],hy)-blend(Hc,hRow+low.cell[px],n1,low.mix[px],hy))/.7;
          const gy=(blend(Hc,highRow+col,n1,hx,high.mix[py])-blend(Hc,lowRow+col,n1,hx,low.mix[py]))/.7;
          const sl=Math.hypot(gx,gy), t=tiles[tile];
          let sh = 1 + clamp((gx + gy) * 0.22, -0.4, 0.3);
          if (t === STONE || sl > 1.4) { const rk = FL === 2 ? [96, 76, 80] : [168, 164, 160], q = sm(0.9, 2.2, sl) * (t === STONE ? 1 : 0.6); r += (rk[0] - r) * q; g += (rk[1] - g) * q; b += (rk[2] - b) * q; }
          const ci2 = h / 1.5, f = ci2 - Math.floor(ci2), lw = sl / 1.5 / S * 1.1; if (h > 0.4 && Math.min(f, 1 - f) < lw) sh *= 0.9;
          const nz = 0.95 + grain(u * 2.3, v * 2.3) * 0.08 + (h2(px, py) - 0.5) * 0.03; sh *= nz;
          if (L < 0.56) sh *= 0.86 + (L - 0.5) / 0.06 * 0.14; // a darker lip where land meets water
          r *= sh; g *= sh; b *= sh;
          // a soft lift towards a painted look
          r = r * 0.9 + 22; g = g * 0.9 + 22; b = b * 0.9 + 24;
        }
        d[o] = clamp(r, 0, 255); d[o + 1] = clamp(g, 0, 255); d[o + 2] = clamp(b, 0, 255); d[o + 3] = 255;
      }
    }
    x.putImageData(im,x0,y0);
    x.save();
    x.beginPath(); x.rect(x0,y0,width,height); x.clip();
    const left=Math.max(0,x0/S-MARGIN), right=Math.min(N,(x0+width)/S+MARGIN);
    const top=Math.max(0,y0/S-MARGIN), bottom=Math.min(N,(y0+height)/S+MARGIN);
    const near=o=>o.x>=left*T && o.x<=right*T && o.y>=top*T && o.y<=bottom*T;

    // Bake the same narrow earth paths into the cached forest tiles.
    if(tracks&&right>=426&&left<=479&&bottom>=196&&top<=289){
      x.save();x.lineCap='round';x.lineJoin='round';x.beginPath();
      for(const line of tracks){
        x.moveTo(line[0][0]*S,line[0][1]*S);
        for(let i=1;i<line.length;i++)x.lineTo(line[i][0]*S,line[i][1]*S);
      }
      x.strokeStyle='#624b36';x.lineWidth=S*1.45;x.stroke();
      x.strokeStyle='#c09d6b';x.lineWidth=S*1.05;x.stroke();x.restore();
    }
    // roads: a dark edge then the packed earth, drawn as joined strokes so they read as paths, not tiles
    const road = w.road, isR = (i, j, v) => i >= 0 && j >= 0 && i < N && j < N && road && road[j * N + i] === v;
    if (road) { x.lineCap = 'round'; x.lineJoin = 'round';
      for (const [lw, col] of [[S * 1.25, FL === 2 ? '#3a2c28' : '#684827'], [S * 0.92, FL === 2 ? '#8a7a70' : '#ffda89']]) { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = lw; x.beginPath();
        for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) { if (!isR(i, j, 1)) continue; const cx = (i + 0.5) * S, cy = (j + 0.5) * S; x.moveTo(cx, cy); x.lineTo(cx + 0.01, cy);
          for (const [a, b] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) if (isR(i + a, j + b, 1) || isR(i + a, j + b, 2)) { if (a && b && (isR(i + a, j, 1) || isR(i, j + b, 1))) continue; x.moveTo(cx, cy); x.lineTo(cx + a * S, cy + b * S); } }
        x.stroke(); }
      // the city: asphalt streets with a white centre line, pale sidewalks
      for (const [v, col] of [[3, FL === 2 ? '#3a3236' : '#303e5c'], [4, FL === 2 ? '#8a7e7a' : '#aecde1']]) { x.fillStyle = col; for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) if (isR(i, j, v)) x.fillRect(i * S - 0.5, j * S - 0.5, S + 1, S + 1); }
      if (w.town && w.town.city) { const C = w.town.city; x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = Math.max(1, S * 0.12); x.setLineDash([S * 0.8, S * 0.8]); x.beginPath();
        for (const sc of C.streets) { x.moveTo((C.si + sc) * S, (C.sj - C.EXT) * S); x.lineTo((C.si + sc) * S, (C.sj + C.EXT + 1) * S); x.moveTo((C.si - C.EXT) * S, (C.sj + sc) * S); x.lineTo((C.si + C.EXT + 1) * S, (C.sj + sc) * S); } x.stroke(); x.setLineDash([]); }
      // the plaza: pale paving with a fine edge
      x.fillStyle = FL === 2 ? '#7a6a66' : '#ce867d'; for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) if (isR(i, j, 2)) x.fillRect(i * S - 0.5, j * S - 0.5, S + 1, S + 1);
      x.fillStyle = FL === 2 ? '#8e7e78' : '#ffb598'; for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) if (isR(i, j, 2)) { x.fillRect(i * S + 1, j * S + 1, S * .22, S * .22); x.fillRect(i * S + S / 2 + 0.5, j * S + S / 2 + 0.5, S * .22, S * .22); } }

    // Cull once, retaining draw order and room for shadows across block edges.
    const trees = [], rocks = [], roofs = [], houses = [];
    for (const o of mapObjects(w).rows[y0/(S*block)]) {
      if (o.type === 'tree' || o.type === 'rock') {
        if (!o.gone && near(o)) {
          if (o.type === 'rock') rocks.push(o);
          else if (!o.down) trees.push(o);
        }
      } else if (o.rect && (o.type === 'house' || o.type === 'bldg' || o.type === 'relay')) {
        const [i,j,wid,depth] = o.rect;
        if (i <= right && j <= bottom && i+wid >= left && j+depth >= top)
          (o.type === 'house' ? houses : roofs).push(o);
      }
    }
    // rocks, then tree crowns (a shadow to the south-east, the crown, a highlight to the north-west)
    for (const o of rocks) { const X = o.x / T * S, Y = o.y / T * S; x.fillStyle = 'rgba(30,30,40,.35)'; x.beginPath(); x.arc(X + 1.5, Y + 1.5, S * 0.36, 0, 7); x.fill(); x.fillStyle = o.ore ? '#9a8a7a' : FL === 2 ? '#5a4a50' : '#b4b4b8'; x.beginPath(); x.arc(X, Y, S * 0.34, 0, 7); x.fill(); }
    for (const o of trees) { const X = o.x / T * S, Y = o.y / T * S, r = S * (o.oak ? 0.78 : 0.62) * (0.85 + h2(o.x, o.y) * 0.3); x.fillStyle = 'rgba(10,30,20,.32)'; x.beginPath(); x.arc(X + r * 0.35, Y + r * 0.4, r, 0, 7); x.fill(); }
    for (const o of trees) { const X = o.x / T * S, Y = o.y / T * S, r = S * (o.oak ? 0.78 : 0.62) * (0.85 + h2(o.x, o.y) * 0.3), key = o.charred ? 'charred' : o.kind === 'pine' || !o.kind ? (o.snowy ? 'pineS' : 'pine') : o.kind;
      const c = TREE_COL[key] || TREE_COL.oak; x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(X - r * 0.3, Y - r * 0.3, r * 0.5, 0, 7); x.fill(); }
    // Each roof follows its own collider. Never merge the lots across an alley.
    for (const o of roofs) {
      const [i,j,a,b]=o.rect,X=i*S,Y=j*S,width=a*S,height=b*S;
      x.fillStyle='#283850';x.fillRect(X,Y,width,height);
      x.fillStyle=o.tint || (o.ham!==undefined?'#d68f68':FL===2?'#8e7776':'#94adc4');
      const inset=Math.max(.75,S*.3);
      x.fillRect(X+inset,Y+inset,width-2*inset,height-2*inset);
      x.fillStyle='rgba(255,255,255,.42)';x.fillRect(X+inset,Y+inset,width-2*inset,S*.42);
      x.fillStyle='rgba(24,42,71,.28)';x.fillRect(X+width*.26,Y+height*.48,width*.48,height*.24);
      if(o.shop){
        x.fillStyle='#fff3b7';
        x.fillRect(X+width*.5-S*.6,Y+(o.face===2?0:height-S*.52),S*1.2,S*.52);
      }
    }
    // houses: a shadow, the walls, a two-tone roof with its ridge
    for (const o of houses) { const [i,j,width,depth]=o.rect, X=i*S, Y=j*S, ww=width*S, hh=depth*S, ns = o.face === 0 || o.face === 2, rc = ROOF[o.kind] || ROOF.home;
      x.fillStyle = 'rgba(10,15,30,.35)'; x.fillRect(X + S*.35, Y + S*.45, ww, hh); x.fillStyle = '#efe6d6'; x.fillRect(X - 1, Y - 1, ww + 2, hh + 2);
      x.fillStyle = rc; x.fillRect(X, Y, ww, hh); x.fillStyle = 'rgba(0,0,0,.18)'; if (ns) x.fillRect(X, Y + hh / 2, ww, hh / 2); else x.fillRect(X + ww / 2, Y, ww / 2, hh);
      x.fillStyle = 'rgba(255,255,255,.35)'; if (ns) x.fillRect(X, Y + hh / 2 - 1, ww, 2); else x.fillRect(X + ww / 2 - 1, Y, 2, hh); }
    x.restore();
    return im;
  }
}

/* ---------- routes ---------- */
// cost grid: water and building tiles are closed (bridges open), roads are quick, crags and thick woods are slow
export function costGrid(w, bridges, extraBlocked) {
  const c = new Float32Array(N * N);
  for (let k = 0; k < N * N; k++) { const t = w.tiles[k]; c[k] = solidTile(t) ? 0 : w.road && w.road[k] ? 0.45 : t === STONE ? 2.4 : t === FOREST ? 1.25 : 1; }
  for (const o of w.objects) { if (o.gone) continue; const k = ((o.y / T) | 0) * N + ((o.x / T) | 0); if (o.type === 'block') c[k] = 0; else if ((o.type === 'tree' && !o.down) || o.type === 'rock') c[k] = c[k] && c[k] + 1.6; }
  if (bridges) for (const key of bridges) { const [i, j] = key.split(',').map(Number); if (i >= 0 && j >= 0 && i < N && j < N) c[j * N + i] = 0.6; }
  if (extraBlocked) for (const key of extraBlocked) { const [i, j] = key.split(',').map(Number); if (i >= 0 && j >= 0 && i < N && j < N) c[j * N + i] = 0; }
  return c;
}
// Construction publishes new sets when rooms are rebuilt. Compare contents
// only on those edits. Replacing one wall at the build limit keeps the count.
function sameTiles(a, b) {
  if (a === b) return true;
  if (a.size !== b.size) return false;
  for (const tile of a) if (!b.has(tile)) return false;
  return true;
}

// The GPS and dispatch share one driving grid. Retain just one additional
// travel mode so getting in and out can reuse the walking rows.
export function createRoutePlanner() {
  let terrain, floor, bridges, walls, base, driving, other, otherMode, paths;
  return function profile(world, level, spans, blocked, mode, trails=null) {
    if (world !== terrain || level !== floor ||
        !sameTiles(bridges, spans) || !sameTiles(walls, blocked)) {
      base = costGrid(world, spans, blocked);
      terrain = world;
      floor = level;
      driving = other = null;
    }
    bridges = spans;
    walls = blocked;
    if (mode === 'Drive') return driving ||= routeProfile(base, world, mode, N);
    if (!other || otherMode !== mode || paths !== trails) {
      other = routeProfile(base, world, mode, N);
      if (trails) other = trailProfile(other, trails);
      otherMode = mode;
      paths = trails;
    }
    return other;
  };
}

// Price one trail district over a mode's own costs, still a row at a time.
export function trailProfile(grid, trails) {
  const {cost, ensure} = grid, [left, top, right, bottom] = trails.box, done = new Uint8Array(N);
  // Price the isolated parcel on its own rows. Enlarging the trail
  // district would also enlarge every short-distance search window.
  const pad=trails.annex;
  return {cost, trails, ensure(y) {
    if (y < 0 || y >= N || done[y]) return;
    ensure?.(y);
    done[y] = 1;
    if(pad&&Math.abs(y+.5-pad.z)<2)
      for(let x=Math.floor(pad.x-3);x<=pad.x+3;x++)
        if(trails.hit(x+.5,y+.5,.3))cost[y*N+x]=0;
    if (y >= top && y <= bottom)
      for (let x = left; x <= right; x++) cost[y * N + x] = trails.cost(x, y, cost[y * N + x]);
  }};
}

// A* from tile (si, sj) to (ti, tj); returns tile centres in tile units, smoothed, or null
// Synchronous searches share the same workspace. Only the result escapes.
let workspace;
export function findRoute(grid, si, sj, ti, tj, wide=false) {
  const cost=grid.cost || grid, ensure=grid.ensure;
  // Endpoints can snap up to seven tiles onto nearby passable ground.
  // Prepare those rows only when the endpoint itself is blocked.
  const ok = (i, j) => i >= 0 && j >= 0 && i < N && j < N && cost[j * N + i] > 0;
  const near = (i,j) => {
    if(ensure)ensure(j);
    if(ok(i,j))return [i,j];
    if(ensure)for(let y=j-7;y<=j+7;y++)ensure(y);
    let best=null,d=64;
    for(let y=j-7;y<=j+7;y++)for(let x=i-7;x<=i+7;x++){
      const dist=(y-j)**2+(x-i)**2;
      if(dist<d && ok(x,y)){best=[x,y];d=dist;}
    }
    return best;
  };
  const s = near(si, sj), t = near(ti, tj); if (!s || !t) return null;
  // A trip within the trail district needs the true cheapest way, or the
  // eager estimate cuts through the woods. A padded window bounds that work
  // and still allows a short way out of the district and back.
  const trails=grid.trails, box=trails?.box;
  const local=!wide&&!!box&&[s,t].every(([x,y])=>x>=box[0]&&x<=box[2]&&y>=box[1]&&y<=box[3]);
  const west=local?Math.max(0,box[0]-32):0, north=local?Math.max(0,box[1]-32):0;
  const east=local?Math.min(N-1,box[2]+32):N-1, south=local?Math.min(N-1,box[3]+32):N-1;
  const estimate=local?trails.weight:.83;
  // Indexed priority queue. Each tile has at most one live entry, including
  // when a cheaper path is found. Negative indices distinguish closed nodes.
  const {G,from,pos,heap,score} = workspace ||= {
    G:new Float32Array(N*N),from:new Int32Array(N*N),pos:new Int32Array(N*N).fill(-1),
    heap:new Int32Array(N*N),score:new Float32Array(N*N)
  };
  // Open tiles occupy the front. Keep popped tiles at the unused back so
  // a reroute only resets visited positions, not three full-floor arrays.
  // A tile is never reopened, so the two spans cannot overlap.
  let size=0, closed=heap.length;
  function offer(k,col,row) {
    let i=pos[k]<0?size++:pos[k];
    const x=Math.abs(col-t[0]), y=Math.abs(row-t[1]);
    // Weighted octile distance favours forward progress on long coastal routes.
    score[k]=G[k]+(Math.max(x,y)+.4142*Math.min(x,y))*estimate;
    while(i>0){
      const p=(i-1)>>1, other=heap[p];
      if(score[other]<=score[k])break;
      heap[i]=other;pos[other]=i;i=p;
    }
    heap[i]=k;pos[k]=i;
  }
  function pop(){
    const k=heap[0], last=heap[--size];
    if(size){
      let i=0;
      while(2*i+1<size){
        let j=2*i+1;
        if(j+1<size && score[heap[j+1]]<score[heap[j]]) j++;
        if(score[last]<=score[heap[j]])break;
        heap[i]=heap[j];pos[heap[i]]=i;i=j;
      }
      heap[i]=last;pos[last]=i;
    }
    heap[--closed]=k;
    pos[k]=-2;
    return k;
  }
  const sk=s[1]*N+s[0],tk=t[1]*N+t[0];
  let low=s[1],high=low;
  G[sk]=0;offer(sk,s[0],s[1]);
  while(size){
    const k=pop();if(k===tk) break;
    const x=k%N,y=Math.floor(k/N);
    // Connected expansion can only enter the next row on either edge.
    // Fill it before checking passability, including diagonal corners.
    if(ensure){
      if(y===low && low>0)ensure(--low);
      if(y===high && high<N-1)ensure(++high);
    }
    const left=x<=west?0:-1,right=x>=east?0:1,bottom=y>=south?0:1;
    for(let b=y<=north?0:-1;b<=bottom;b++)for(let a=left;a<=right;a++){
      const m=k+b*N+a;
      if(pos[m]===-2 || !(cost[m]>0))continue;
      if(a && b && (!cost[k+a] || !cost[k+b*N])) continue;
      const g=Math.fround(G[k]+(a && b ? .70710678 : .5)*(cost[k]+cost[m]));
      if(pos[m]===-1 || g<G[m]){G[m]=g;from[m]=k;offer(m,x+a,y+b);}
    }
  }
  const found=pos[tk]===-2;
  for(let i=0;i<size;i++)pos[heap[i]]=-1;
  for(let i=closed;i<heap.length;i++)pos[heap[i]]=-1;
  if(!found){
    // The closed list still sits at the back of the heap. A detour can only
    // start if this component reached a window edge inside the map.
    if(!local)return null;
    const rim=k=>{
      const x=k%N, y=Math.floor(k/N);
      return (x===west&&west>0)||(x===east&&east<N-1)||(y===north&&north>0)||(y===south&&south<N-1);
    };
    while(closed<heap.length&&!rim(heap[closed]))closed++;
    if(closed===heap.length)return null;
    // Reuse only rows the first search prepared. Touching unknown ground
    // means we still need the full search, just like touching the rim.
    if(enclosed(cost,t,rim,west,north,east,south,ensure?low:0,ensure?high:N-1))return null;
    return findRoute(grid,si,sj,ti,tj,true);
  }
  const pts = []; for (let k = tk; k >= 0; k = from[k]) { pts.push([k % N + 0.5, ((k / N) | 0) + 0.5]); if (k === sk) break; } pts.reverse();
  // A* only permits diagonal steps if both side tiles are open. Keep
  // each smoothed point inside its original tile so the segment between
  // points cannot cut across a blocked corner. Leave a walking radius
  // (4 of 16 pixels) at the edges and reuse the output pairs in place.
  for(let pass=0;pass<3;pass++)for(let i=1;i<pts.length-1;i++){
    const prev=pts[i-1], point=pts[i], next=pts[i+1];
    if(trails?.point(point[0]|0,point[1]|0))continue;
    for(let axis=0;axis<2;axis++){
      const v=point[axis], tile=Math.floor(v);
      point[axis]=clamp((prev[axis]+2*v+next[axis])*.25,tile+.25,tile+.75);
    }
  }
  // Smoothing never pulls a trail step off its painted centre line.
  if(trails)for(let i=0;i<pts.length;i++){
    const line=trails.point(pts[i][0]|0,pts[i][1]|0);
    if(line){pts[i][0]=line[0];pts[i][1]=line[1];}
  }
  // A step the walker cannot fit through returns to its tile centres.
  // Long trips may leave the forest. Outside those bounds the ordinary
  // radius-clamped smoothing already applies and there is no trail to snap.
  if(trails)for(let moved=true;moved;){
    moved=false;
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i];
      if(x<box[0]-2||x>box[2]+2||y<box[1]-2||y>box[3]+2||clearWalk(grid,pts[i-1],pts[i]))continue;
      for(const p of [pts[i-1],pts[i]])for(let axis=0;axis<2;axis++){
        const centre=Math.floor(p[axis])+.5;
        if(p[axis]!==centre){p[axis]=centre;moved=true;}
      }
    }
  }
  return pts;
}
// Whether the goal's whole region stays inside the failed window, so a wider
// search cannot reach it either. Borrows the idle workspace and restores it.
function enclosed(cost,[i,j],rim,west,north,east,south,low,high){
  if(j<low||j>high)return false;
  const {pos,heap}=workspace;
  let size=1,head=0;
  heap[0]=j*N+i;pos[heap[0]]=-2;
  // Stop early in large open areas. Only exhausting the queue proves a seal.
  for(;head<size&&size<=2048;head++){
    const k=heap[head],x=k%N,y=Math.floor(k/N);
    if(rim(k)||(y===low&&low>0)||(y===high&&high<N-1))break;
    const left=x<=west?0:-1,right=x>=east?0:1,bottom=y>=south?0:1;
    for(let b=y<=north?0:-1;b<=bottom;b++)for(let a=left;a<=right;a++){
      const m=k+b*N+a;
      if(pos[m]===-2 || !(cost[m]>0))continue;
      if(a && b && (!cost[k+a] || !cost[k+b*N])) continue;
      pos[m]=-2;heap[size++]=m;
    }
  }
  const closed=head===size;
  for(let n=0;n<size;n++)pos[heap[n]]=-1;
  return closed;
}
// The walker's footprint along one step: its four tile probes and the scenery.
function clearWalk({cost,ensure,trails},[ax,ay],[bx,by]) {
  const n=Math.ceil(Math.hypot(bx-ax,by-ay)*8)||1;
  const open=(x,y)=>{ensure?.(y|0);return cost[(y|0)*N+(x|0)]>0;};
  for(let k=0;k<=n;k++){
    const x=ax+(bx-ax)*k/n, y=ay+(by-ay)*k/n;
    if(!open(x-.25,y)||!open(x+.25,y)||!open(x,y-.15)||!open(x,y+.15)||trails.hit(x,y,.25))return false;
  }
  return true;
}
// Tie a tile route to where the walker stands and the mark they chose. On
// trails, keep the tile step whenever the exact point cannot be reached directly.
export function joinRoute(pts, from, to, grid) {
  const trails=grid.trails;
  if(pts.length===1)pts.push(trails?[...pts[0]]:to);
  if(!trails||clearWalk(grid,from,pts[1]))pts[0]=from;
  else pts.unshift(from);
  grid.ensure?.(to[1]|0);
  if(!grid.cost[(to[1]|0)*N+(to[0]|0)]||trails?.hit(to[0],to[1],.25))return pts;
  if(!trails||clearWalk(grid,pts.at(-2),to))pts[pts.length-1]=to;
  else if(clearWalk(grid,pts.at(-1),to))pts.push(to);
  return pts;
}
export const routeLen = pts => { let d = 0; for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return d; };

/* ---------- icons ---------- */
// each icon: a dark disc with a white rim and a white glyph, as a small sprite drawn once per size
const ICONS = {}, GLYPH = {
  shrine(x) { x.beginPath(); x.moveTo(0, -6); x.lineTo(4, 0); x.lineTo(0, 6); x.lineTo(-4, 0); x.closePath(); x.fill(); },
  gate(x) { x.beginPath(); x.moveTo(-5, 6); x.lineTo(-5, -1); x.arc(0, -1, 5, Math.PI, 0); x.lineTo(5, 6); x.lineTo(2.5, 6); x.lineTo(2.5, -1); x.arc(0, -1, 2.5, 0, Math.PI, true); x.lineTo(-2.5, 6); x.closePath(); x.fill(); },
  trial(x) { star(x, 6, 2.6); },
  metro(x) { x.beginPath(); x.moveTo(-5.5, 5); x.lineTo(-5.5, -5); x.lineTo(0, 1); x.lineTo(5.5, -5); x.lineTo(5.5, 5); x.lineWidth = 2.6; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.stroke(); },
  bus(x) { x.beginPath(); x.roundRect ? x.roundRect(-5.5, -6, 11, 10, 2) : x.rect(-5.5, -6, 11, 10); x.fill(); x.fillStyle = '#1c2238'; x.fillRect(-4, -4.5, 8, 3.5); x.beginPath(); x.arc(-3, 5, 1.5, 0, 7); x.arc(3, 5, 1.5, 0, 7); x.fill(); x.fillStyle = '#fff'; },
  home(x) { x.beginPath(); x.moveTo(0, -6.5); x.lineTo(6.5, 0); x.lineTo(4.5, 0); x.lineTo(4.5, 6); x.lineTo(-4.5, 6); x.lineTo(-4.5, 0); x.lineTo(-6.5, 0); x.closePath(); x.fill(); x.fillStyle = '#1c2238'; x.fillRect(-1.6, 2, 3.2, 4); x.fillStyle = '#fff'; },
  atm(x) { x.fillRect(-5, -6, 10, 12); x.fillStyle = '#1c2238'; x.fillRect(-3.5, -4.5, 7, 4); x.fillRect(-3, 2, 6, 1.4); x.fillStyle = '#fff'; },
  food(x) { x.beginPath(); x.moveTo(-6, -1); x.lineTo(6, -1); x.quadraticCurveTo(5.5, 6, 0, 6); x.quadraticCurveTo(-5.5, 6, -6, -1); x.fill(); x.fillRect(-1, -7, 1.2, 5.5); x.fillRect(1.8, -7, 1.2, 5.5); },
  spray(x) { x.fillRect(-3, -2, 6, 8); x.fillRect(-1.5, -5, 3, 3); x.beginPath(); x.arc(4, -6, 1, 0, 7); x.arc(6, -3.5, 0.9, 0, 7); x.arc(6.5, -7, 0.8, 0, 7); x.fill(); },
  quest(x) { x.fillRect(-1.5, -6, 3, 8); x.fillRect(-1.5, 4, 3, 3); },
  heli(x) { x.fillRect(-6.5, -5.6, 13, 1.4); x.fillRect(-0.7, -5.6, 1.4, 2.6); x.beginPath(); x.ellipse(-0.5, 0.6, 4.6, 3.3, 0, 0, 7); x.fill(); x.fillRect(3, -0.4, 4.4, 1.5); x.fillRect(6.2, -2.4, 1.2, 3.6); x.fillRect(-4.5, 5, 8, 1.2); x.fillStyle = '#1c2238'; x.beginPath(); x.arc(-2, 0, 1.7, 0, 7); x.fill(); x.fillStyle = '#fff'; },
  fuel(x) { x.fillRect(-5.5, -6, 7.5, 12); x.fillStyle = '#1c2238'; x.fillRect(-4, -4.5, 4.5, 3.5); x.fillStyle = '#fff'; x.lineWidth = 1.6; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(2, -1); x.lineTo(5, -3.5); x.lineTo(5, 4.5); x.stroke(); },
  cam(x) { x.fillRect(-6, -3, 12, 8.5); x.fillRect(-2.2, -5.6, 4.4, 2.8); x.fillStyle = '#1c2238'; x.beginPath(); x.arc(0, 1.2, 2.7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 1.2, 1, 0, 7); x.fill(); },
  scrap(x) { x.fillRect(-6.5, 0, 13, 3.8); x.beginPath(); x.moveTo(-3.6, 0); x.lineTo(-2, -4.4); x.lineTo(2.6, -4.4); x.lineTo(4.4, 0); x.closePath(); x.fill(); x.fillStyle = '#1c2238'; x.beginPath(); x.arc(-3.4, 4, 1.7, 0, 7); x.arc(3.4, 4, 1.7, 0, 7); x.fill(); x.fillStyle = '#fff'; },
  turnin(x) { x.beginPath(); x.moveTo(-5, 0); x.lineTo(-1.5, 4); x.lineTo(5, -4); x.lineWidth = 2.6; x.strokeStyle = '#fff'; x.stroke(); },
  goal(x) { x.lineWidth = 2; x.strokeStyle = '#fff'; x.beginPath(); x.arc(0, 0, 5, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 1.8, 0, 7); x.fill(); },
  fire(x) { x.beginPath(); x.moveTo(0, -6); x.quadraticCurveTo(5, 0, 3, 5); x.quadraticCurveTo(0, 7, -3, 5); x.quadraticCurveTo(-5, 0, 0, -6); x.fill(); },
  bed(x) { x.fillRect(-6, -1, 12, 4); x.fillRect(-6, -4, 4, 3); x.fillRect(-6, 3, 1.6, 3); x.fillRect(4.4, 3, 1.6, 3); },
  grave(x) { x.beginPath(); x.moveTo(-4, 6); x.lineTo(-4, -2); x.arc(0, -2, 4, Math.PI, 0); x.lineTo(4, 6); x.closePath(); x.fill(); },
  boss(x) { x.beginPath(); x.arc(0, -1, 5, 0, 7); x.fill(); x.fillRect(-3, 3, 6, 3); x.fillStyle = '#1b2240'; x.beginPath(); x.arc(-2, -1, 1.4, 0, 7); x.arc(2, -1, 1.4, 0, 7); x.fill(); },
  cave(x) { x.beginPath(); x.moveTo(-6, 5); x.quadraticCurveTo(-6, -6, 0, -6); x.quadraticCurveTo(6, -6, 6, 5); x.closePath(); x.fill(); x.fillStyle = '#1b2240'; x.beginPath(); x.moveTo(-3, 5); x.quadraticCurveTo(-3, -2, 0, -2); x.quadraticCurveTo(3, -2, 3, 5); x.closePath(); x.fill(); },
  chest(x) { x.fillRect(-5, -2, 10, 7); x.beginPath(); x.moveTo(-5, -2); x.quadraticCurveTo(0, -7, 5, -2); x.fill(); x.fillStyle = '#1b2240'; x.fillRect(-5, -1, 10, 1.2); x.fillRect(-1, 0, 2, 2.4); },
  guild(x) { x.beginPath(); x.moveTo(-6, -1); x.lineTo(0, -6); x.lineTo(6, -1); x.closePath(); x.fill(); x.fillRect(-4.5, -1, 9, 6); x.fillStyle = '#1b2240'; x.fillRect(-1.2, 1, 2.4, 4); },
  inn(x) { x.fillRect(-6, 0, 12, 2.4); x.fillRect(-6, -4, 2.4, 9); x.fillRect(3.6, 0, 2.4, 5); x.beginPath(); x.arc(-1, -1, 2, 0, 7); x.fill(); },
  smith(x) { x.fillRect(-6, -3, 10, 3); x.beginPath(); x.moveTo(4, -3); x.lineTo(7, -1.5); x.lineTo(4, 0); x.fill(); x.fillRect(-2, 0, 4, 3); x.fillRect(-4, 3, 8, 2.4); },
  store(x) { x.beginPath(); x.moveTo(-5, -2); x.lineTo(5, -2); x.lineTo(4, 6); x.lineTo(-4, 6); x.closePath(); x.fill(); x.lineWidth = 1.6; x.strokeStyle = '#fff'; x.beginPath(); x.arc(0, -2, 3, Math.PI, 0); x.stroke(); },
  board(x) { x.fillRect(-5, -5, 10, 8); x.fillRect(-4.5, 3, 1.6, 3); x.fillRect(2.9, 3, 1.6, 3); x.fillStyle = '#1b2240'; x.fillRect(-3, -3, 6, 1.2); x.fillRect(-3, -0.5, 4, 1.2); },
  bell(x) { x.beginPath(); x.moveTo(-5, 4); x.quadraticCurveTo(-4, -6, 0, -6); x.quadraticCurveTo(4, -6, 5, 4); x.closePath(); x.fill(); x.beginPath(); x.arc(0, 5, 1.6, 0, 7); x.fill(); },
  friend(x) { x.beginPath(); x.arc(0, -2.5, 2.8, 0, 7); x.fill(); x.beginPath(); x.arc(0, 6, 5, Math.PI, 0); x.fill(); },
  school(x) { x.beginPath(); x.moveTo(-7, -1); x.lineTo(0, -5); x.lineTo(7, -1); x.lineTo(0, 3); x.closePath(); x.fill(); x.fillRect(-4, 1, 8, 4); },
  library(x) { x.fillRect(-6, -5, 5, 11); x.fillRect(-0.5, -5, 5, 11); x.fillStyle = '#1b2240'; x.fillRect(-1, -5, 1, 11); },
  hospital(x) { x.fillStyle = '#ff5a6e'; x.fillRect(-2, -6, 4, 12); x.fillRect(-6, -2, 12, 4); },
  police(x) { x.beginPath(); x.moveTo(0, -6.5); x.lineTo(5.5, -4); x.lineTo(5, 1.5); x.quadraticCurveTo(3.5, 5, 0, 6.5); x.quadraticCurveTo(-3.5, 5, -5, 1.5); x.lineTo(-5.5, -4); x.closePath(); x.fill(); },
  tune(x) { x.lineWidth = 2.2; x.strokeStyle = '#fff'; x.lineCap = 'round'; x.beginPath(); x.moveTo(-4.5, 4.5); x.lineTo(1.5, -1.5); x.stroke(); x.beginPath(); x.arc(3, -3, 3, 0, 7); x.fill(); x.fillStyle = '#1b2240'; x.beginPath(); x.moveTo(3, -3); x.lineTo(6.5, -4.5); x.lineTo(4.5, -6.5); x.closePath(); x.fill(); },
  car(x) { x.beginPath(); x.moveTo(-6, 3); x.lineTo(-6, 0); x.lineTo(-4, -1); x.lineTo(-2.5, -4); x.lineTo(2.5, -4); x.lineTo(4, -1); x.lineTo(6, 0); x.lineTo(6, 3); x.closePath(); x.fill(); x.fillStyle = '#1b2240'; x.beginPath(); x.arc(-3.3, 3.3, 1.7, 0, 7); x.arc(3.3, 3.3, 1.7, 0, 7); x.fill(); },
  tt(x) { x.lineWidth = 2; x.strokeStyle = '#fff'; x.beginPath(); x.arc(0, 1, 5.2, 0, 7); x.stroke(); x.fillRect(-1.6, -7.5, 3.2, 2.2); x.beginPath(); x.moveTo(0, 1); x.lineTo(0, -2.6); x.moveTo(0, 1); x.lineTo(2.6, 2.4); x.stroke(); },
  wboss(x) { x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 0); x.lineTo(0, 7); x.lineTo(-5, 0); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -3.5); x.lineTo(2.4, 0); x.lineTo(0, 3.5); x.lineTo(-2.4, 0); x.closePath(); x.fill(); },
  van(x) { x.fillRect(-6.5, -3.5, 9, 6.5); x.fillRect(2.5, -1.5, 4, 4.5); x.fillStyle = '#fff'; x.beginPath(); x.arc(-3.5, 3.6, 1.8, 0, 7); x.arc(4, 3.6, 1.8, 0, 7); x.fill(); },
  drop(x) { x.lineWidth = 2; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(-5, -5); x.lineTo(5, -5); x.lineTo(5, 5); x.lineTo(-5, 5); x.closePath(); x.stroke(); x.font = '900 8px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('$', 0, 0.5); },
  jump(x) { x.beginPath(); x.moveTo(-6.5, 4.5); x.lineTo(5.5, 4.5); x.lineTo(5.5, -1); x.closePath(); x.fill(); x.lineWidth = 1.8; x.strokeStyle = '#fff'; x.lineCap = 'round'; x.beginPath(); x.moveTo(-2, -2.5); x.quadraticCurveTo(1.5, -8, 6.5, -4.5); x.stroke(); },
  wp(x) { x.beginPath(); x.moveTo(0, -7); x.lineTo(3.6, -1.5); x.lineTo(0, 3.5); x.lineTo(-3.6, -1.5); x.closePath(); x.fill(); x.fillRect(-5, 4.5, 10, 2.2); x.fillRect(-1, 3, 2, 2); },
  mark(x) { x.beginPath(); x.moveTo(0, 6); x.lineTo(-4.5, -1); x.arc(0, -2, 4.6, Math.PI * 0.85, Math.PI * 0.15); x.closePath(); x.fill(); x.fillStyle = '#1b2240'; x.beginPath(); x.arc(0, -2, 1.8, 0, 7); x.fill(); },
};
function star(x, R, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); }
export function icon(kind, px, ring = '#ffffff', fill = '#1b2240') { // a canvas px wide
  const key = kind + px + ring + fill; if (ICONS[key]) return ICONS[key]; const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), k = px / 24;
  x.translate(px / 2, px / 2); x.scale(k, k); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.arc(0.6, 1.2, 10.5, 0, 7); x.fill();
  x.fillStyle = ring; x.beginPath(); x.arc(0, 0, 10.5, 0, 7); x.fill(); x.fillStyle = fill; x.beginPath(); x.arc(0, 0, 8.6, 0, 7); x.fill();
  x.fillStyle = '#fff'; (GLYPH[kind] || GLYPH.goal)(x); return (ICONS[key] = c);
}

/* ---------- fog over regions not yet found ---------- */
export function paintFog(regions, disc, RG) {
  // a veil of cloud over the regions you have not walked yet: the island's shape still shows through
  const W = N * 2, M = Math.ceil(N / RG), known = new Set(disc), has = new Set(regions.map(r => r.k));
  const m = document.createElement('canvas'); m.width = m.height = W; const q = m.getContext('2d');
  for (let cy = 0; cy < M; cy++) for (let cx = 0; cx < M; cx++) { const k = cx + cy * M; if (!has.has(k) || known.has(k)) continue;
    q.fillStyle = 'rgba(26,36,78,.6)'; q.fillRect(cx * RG * 2, cy * RG * 2, RG * 2, RG * 2);
    for (let n = 0; n < 18; n++) { const X = (cx * RG + h2(k * 7 + n, 3) * RG) * 2, Y = (cy * RG + h2(k * 3, n * 5) * RG) * 2, r = (5 + h2(n, k) * 9) * 2, g = q.createRadialGradient(X, Y, 0, X, Y, r);
      g.addColorStop(0, 'rgba(132,150,214,.3)'); g.addColorStop(1, 'rgba(132,150,214,0)'); q.fillStyle = g; q.beginPath(); q.arc(X, Y, r, 0, 7); q.fill(); } }
  const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); x.filter = 'blur(7px)'; x.drawImage(m, 0, 0); x.filter = 'none';
  m.width = m.height = 1;
  return c;
}
