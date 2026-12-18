// The city's signage: neon blade signs on shopfronts, billboards on the low roofs and big screens on the towers.
// Everything is drawn once into small canvases and shared; at night the panels are pushed past white so the bloom
// pass turns them into neon. No yellow anywhere: pinks, cyans, violets, reds, mint and white.
import * as T from 'three';
import { CITY, NIGHT, CTIME } from './city.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GRAD } from './character.js';

const NEON = ['#ff4fa3', '#3de8ff', '#a77bff', '#ff5a6e', '#5affc8', '#7aa8ff', '#ff8ad8', '#ffffff'];
const BLADE = ['RAMEN', 'HOTEL', 'CAFE', 'KARAOKE', 'BAR', 'ARCADE', '24H', 'SUSHI', 'CLUB', 'NOODLE', 'BOOKS', 'GYM', 'PHONE', 'DINER', 'MANGA', 'TEA'];
const ADS = [['NEO PULSE', 'energy drink', '#ff4fa3', '#3a1a5e'], ['SKYLINE FM', '104.7 live', '#3de8ff', '#0c2a4a'], ['AURORA', 'new phone · out now', '#a77bff', '#1a1640'],
  ['RIFT RUN', 'season 3', '#ff5a6e', '#2a0e22'], ['KAZE AIR', 'fly further', '#5affc8', '#0b2b2e'], ['STARLINE', 'idol tour 2026', '#ff8ad8', '#2a1238'], ['VOLT', 'electric. quiet. fast.', '#7aa8ff', '#101c3a']];
const TEX = new Map();
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const FONT = '"Inter", "Segoe UI", system-ui, sans-serif';

function bladeTex(word, col) {
  const k = 'b' + word + col; if (TEX.has(k)) return TEX.get(k);
  const t = canvas(96, 384, (x, w, h) => {
    x.fillStyle = '#0d0f1a'; x.fillRect(0, 0, w, h); x.strokeStyle = col; x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 14; x.strokeRect(9, 9, w - 18, h - 18);
    const n = word.length, fs = Math.min(70, (h - 60) / n * 0.95); x.font = `900 ${fs}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const y = 30 + (h - 60) * (i + 0.5) / n; x.shadowBlur = 18; x.fillStyle = col; x.fillText(word[i], w / 2, y); x.shadowBlur = 4; x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillText(word[i], w / 2, y); }
  }); TEX.set(k, t); return t;
}
// Only stage artwork already created by streamed buildings. The renderer
// still uploads a visible sign immediately if the camera gets there first.
const billboardMaps = [];
export function warmBillboard(renderer, index) {
  if (index >= billboardMaps.length) return index;
  renderer.initTexture(billboardMaps[index]);
  return index + 1;
}
export function adTex(i) {
  const k = 'ad' + i; if (TEX.has(k)) return TEX.get(k); const [name, sub, col, bg] = ADS[i];
  const t = canvas(512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, bg); g.addColorStop(1, '#05060c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    // a bold graphic: rings and diagonal bars in the brand colour
    x.globalAlpha = 0.9; x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 24;
    for (let r = 40; r < 160; r += 34) { x.beginPath(); x.arc(w * 0.78, h * 0.5, r, 0, 7); x.stroke(); }
    x.globalAlpha = 0.35; x.fillStyle = col; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(j * 70 - 40, h); x.lineTo(j * 70 + 30, 0); x.lineTo(j * 70 + 52, 0); x.lineTo(j * 70 - 18, h); x.fill(); }
    x.globalAlpha = 1; x.shadowBlur = 22; x.fillStyle = '#fff'; x.font = `900 62px ${FONT}`; x.textBaseline = 'alphabetic'; x.fillText(name, 26, h * 0.56);
    x.shadowBlur = 8; x.fillStyle = col; x.font = `700 28px ${FONT}`; x.fillText(sub.toUpperCase(), 30, h * 0.56 + 44);
    x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12);
  });
  billboardMaps.push(t);
  TEX.set(k, t); return t;
}
// a screen that plays: scrolling bars and a sweep of light across the ad
const MATS = new Map();
export function glowMat(tex, screen = false) {
  const k = tex.uuid + screen; if (MATS.has(k)) return MATS.get(k);
  const m = new T.MeshBasicMaterial({ map: tex });
  m.onBeforeCompile = s => { s.uniforms.uNight = NIGHT; s.uniforms.uCT = CTIME;
    s.fragmentShader = 'uniform float uNight, uCT;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      ${screen ? '{ vec2 u = vMapUv; float sw = 1.0 - smoothstep(0.0, 0.08, abs(fract(u.x * 0.6 - uCT * 0.25) - 0.5 + u.y * 0.15)); gl_FragColor.rgb += sw * 0.35; gl_FragColor.rgb *= 0.92 + 0.08 * sin(u.y * 240.0); }' : ''}
      gl_FragColor.rgb *= 0.95 + uNight * 1.7;`); };
  m.customProgramCacheKey = () => 'sign' + screen; MATS.set(k, m); return m;
}
const FRAME = new T.MeshLambertMaterial({ color: '#2a2e3a' });
const box = (w, h, d, mats) => new T.Mesh(new T.BoxGeometry(w, h, d), mats);

// hang signs on a building group (in its own frame, front facing +z). seed picks what goes up
const CIVIC_SIGN = { school: ['AOZORA ACADEMY', '#7aa8ff', 'cap'], library: ['HOSHI LIBRARY', '#a77bff', 'book'], hospital: ['AOZORA GENERAL', '#ff5a6e', 'cross'], police: ['POLICE', '#3de8ff', 'star'] };
function emblemTex(kind, col) { // a round lit badge beside a civic sign
  const k = 'em' + kind + col; if (TEX.has(k)) return TEX.get(k);
  const t = canvas(128, 128, (x, w, h) => { x.fillStyle = '#10121c'; x.fillRect(0, 0, w, h); x.shadowColor = col; x.shadowBlur = 14; x.strokeStyle = col; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.stroke(); x.fillStyle = kind === 'cross' ? '#ffffff' : col; x.strokeStyle = x.fillStyle; x.lineWidth = 9; x.lineJoin = 'round';
    if (kind === 'cross') { x.fillStyle = '#ff5a6e'; x.fillRect(52, 26, 24, 76); x.fillRect(26, 52, 76, 24); }
    else if (kind === 'book') { x.beginPath(); x.moveTo(30, 40); x.quadraticCurveTo(48, 32, 64, 44); x.quadraticCurveTo(80, 32, 98, 40); x.lineTo(98, 90); x.quadraticCurveTo(80, 82, 64, 94); x.quadraticCurveTo(48, 82, 30, 90); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(64, 44); x.lineTo(64, 94); x.stroke(); }
    else if (kind === 'cap') { x.beginPath(); x.moveTo(20, 56); x.lineTo(64, 36); x.lineTo(108, 56); x.lineTo(64, 76); x.closePath(); x.fill(); x.beginPath(); x.moveTo(40, 66); x.lineTo(40, 86); x.quadraticCurveTo(64, 100, 88, 86); x.lineTo(88, 66); x.stroke(); }
    else { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 40; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.closePath(); x.fill(); } });
  TEX.set(k, t); return t;
}
// The campaign uses painted trade boards. Each design is shared across
// streets. The valance and the sloped roof form one strip of canvas.
const houses={school:'AOZORA ACADEMY',library:'HOSHI LIBRARY',hospital:'AOZORA GENERAL',police:'POLICE',
  store:'GENERAL STORE',guild:'GUILD HALL',inn:'THE LANTERN INN',smith:'SMITHY'};
const trades=['TEA HOUSE','THE RED QUILL','WICK & WAX','NORTH LOOM','BRASS LEAF','THE OLD KEY','THE ROOK','BLUE HART'];
const dyes=['#7b2438','#175352','#37476b','#68402b'];
const plaqueGeo=new T.PlaneGeometry(1,1);
let canopyGeo;
function paintedBoard(word,dye){
  const id='trade:'+word;
  if(MATS.has(id))return MATS.get(id);
  const map=canvas(384,72,(x,w,h)=>{
    x.fillStyle='#36201e';x.fillRect(0,0,w,h);
    x.fillStyle=dye;x.fillRect(4,4,w-8,h-8);
    for(let i=0;i<32;i++){
      x.strokeStyle=i%2?'#ffffff0c':'#00000014';
      x.beginPath();x.moveTo(4,4+i*2);
      x.bezierCurveTo(126,i*2+9,271,i*2-4,w-4,i*2+4);x.stroke();
    }
    x.strokeStyle='#f29cc8';x.lineWidth=2;x.strokeRect(7,7,w-14,h-14);
    for(const a of [27,w-27]){
      x.save();x.translate(a,h/2);x.rotate(Math.PI/4);
      x.fillStyle='#ffb3dc';x.fillRect(-8,-8,16,16);x.fillStyle='#482637';x.fillRect(-4,-4,8,8);x.restore();
    }
    x.font='bold 36px Georgia,serif';x.textAlign='center';x.textBaseline='middle';
    x.shadowColor='#1f1315';x.shadowBlur=3;x.shadowOffsetY=2;
    x.fillStyle='#ffe6f4';x.fillText(word,w/2,h/2+2,285);
  });
  const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x967747});
  MATS.set(id,mat);return mat;
}
function clothRoof(dye){
  if(!canopyGeo){
    const xyz=[],uv=[],indices=[];
    for(let i=0;i<=40;i++){
      const x=i/40;
      const hem=-.59-.075*Math.sin((i%4)*Math.PI/4);
      xyz.push(x-.5,0,0,x-.5,-.41,.96,x-.5,hem,.96);
      uv.push(x,1,x,.27,x,0);
      for(let j=i*3;i>0&&j<i*3+2;j++)indices.push(j-3,j-2,j,j,j-2,j+1);
    }
    canopyGeo=new T.BufferGeometry();
    canopyGeo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    canopyGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    canopyGeo.setIndex(indices);canopyGeo.computeVertexNormals();
  }
  const id='cloth:'+dye;
  if(!MATS.has(id)){
    const map=canvas(240,96,(x,w,h)=>{
      for(let i=0;i<10;i++){
        x.fillStyle=i%2?dye:'#d9bc8a';x.fillRect(i*24,0,24,h);
        x.fillStyle='#40282166';x.fillRect(i*24,0,2,h);
        x.fillStyle='#fff4d128';x.fillRect(i*24+2,0,1,h);
      }
      x.fillStyle='#2e182a77';x.fillRect(0,68,w,5);
      x.fillStyle='#ffcf76';x.fillRect(0,88,w,3);
      x.fillStyle='#3c2324';x.fillRect(0,93,w,3);
    });
    MATS.set(id,new T.MeshLambertMaterial({map,side:T.DoubleSide}));
  }
  return new T.Mesh(canopyGeo,MATS.get(id));
}
function tradeFront(g,name,sx,cx,fz,H,seed){
  const index=Math.abs(Math.floor(seed*7))%trades.length;
  const word=houses[name]||trades[index];
  const dye=dyes[(houses[name]?word.length:index)%dyes.length];
  const width=Math.min(sx*.72,4.6);
  const board=new T.Mesh(plaqueGeo,paintedBoard(word,dye));
  board.name='Trade board';
  board.position.set(cx,Math.min(1.88,H-.34),fz+.076);
  board.scale.set(width,.56,1);g.add(board);
  if(H<3||sx<3)return;
  const roof=clothRoof(dye);
  roof.name='Scalloped canopy';roof.position.set(cx,2.99,fz-.04);
  roof.scale.x=width+.36;roof.castShadow=roof.receiveShadow=true;g.add(roof);
}

export function addSigns(g, model, k, seed, name, eclipse=false) {
  const p = CITY.parts[model.replace('/', '')]; if (!p) return; const bb = p.geo.boundingBox, sx = (bb.max.x - bb.min.x) * k, sz = (bb.max.z - bb.min.z) * k, H = bb.max.y * k, cx = (bb.max.x + bb.min.x) / 2 * k, fz = bb.max.z * k;
  if(eclipse && !/suburban|industrial/.test(model))return tradeFront(g,name,sx,cx,fz,H,seed);
  if (CIVIC_SIGN[name]) { const [word, col, em] = CIVIC_SIGN[name], w = Math.min(sx * 0.78, 4.6), f = box(w, 0.7, 0.1, [FRAME, FRAME, FRAME, FRAME, glowMat(fasciaTex(word, col)), FRAME]); f.position.set(cx, Math.min(H - 0.5, 3.1), fz + 0.08); g.add(f);
    const e = box(0.9, 0.9, 0.1, [FRAME, FRAME, FRAME, FRAME, glowMat(emblemTex(em, col)), FRAME]); e.position.set(cx + w / 2 + 0.6 > sx / 2 ? cx - w / 2 - 0.55 : cx + w / 2 + 0.6, Math.min(H - 0.5, 3.1), fz + 0.08); g.add(e); return; }
  const r = i => { const s = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return s - Math.floor(s); };
  if (/commercial/.test(model)) roofKit(g, p.geo, k, bb, r);
  if (/suburban|industrial/.test(model)) return;
  // a neon blade sign sticking out from a front corner
  if (H > 4.4 && r(1) < 0.8) {
    const col = NEON[(r(2) * NEON.length) | 0], word = BLADE[(r(3) * BLADE.length) | 0], mat = glowMat(bladeTex(word, col)), side = r(4) < 0.5 ? -1 : 1;
    const bh = Math.min(3.2, H * 0.4), s = box(0.1, bh, bh / 4, [mat, mat, FRAME, FRAME, FRAME, FRAME]); s.position.set(cx + side * (sx / 2 - 0.35), Math.min(H - bh / 2 - 0.3, 2.3 + bh / 2), fz + bh / 8 + 0.12); g.add(s);
    const arm = box(0.06, 0.06, bh / 4 + 0.15, FRAME); arm.position.set(s.position.x, s.position.y + bh / 2 - 0.15, fz + bh / 8); g.add(arm);
  }
  // a lit fascia over the ground floor
  if (r(5) < 0.55 && sx > 3) { const col = NEON[(r(6) * NEON.length) | 0], word = BLADE[(r(7) * BLADE.length) | 0], t = fasciaTex(word, col), f = box(Math.min(sx * 0.6, 4.2), 0.55, 0.08, [FRAME, FRAME, FRAME, FRAME, glowMat(t), FRAME]); f.position.set(cx, 1.85, fz + 0.06); g.add(f); }
  // a striped awning over the shopfront: a sloped canvas with a scalloped valance, in one of a few pastel stripes
  if (r(13) < 0.62 && sx > 3) { const w = Math.min(sx * 0.62, 4.6), m = awningMat((r(14) * AWN.length) | 0), a = new T.Mesh(new T.BoxGeometry(w, 0.04, 1.05), m);
    a.rotation.x = 0.42; a.position.set(cx, 2.62, fz + 0.48); const v = new T.Mesh(new T.BoxGeometry(w, 0.2, 0.03), m); v.position.set(cx, 2.33, fz + 0.97);
    for (const o of [a, v]) { o.castShadow = o.receiveShadow = true; g.add(o); }
    for (const sgn of [-1, 1]) { const arm = box(0.03, 0.03, 0.95, FRAME); arm.position.set(cx + sgn * (w / 2 - 0.05), 2.5, fz + 0.47); arm.rotation.x = 0.42; g.add(arm); } }
  // a billboard on a low roof, or a big screen down the side of a tower
  if (H < 10 && r(8) < 0.6 && sx > 3) {
    const w = Math.min(sx * 0.85, 5.5), h = w / 2, b = box(w, h, 0.14, [FRAME, FRAME, FRAME, FRAME, glowMat(adTex((r(9) * ADS.length) | 0)), FRAME]); b.position.set(cx, H + 0.5 + h / 2, (bb.max.z + bb.min.z) / 2 * k + sz * 0.2); g.add(b);
    for (const sgn of [-1, 1]) { const leg = box(0.1, 0.6, 0.1, FRAME); leg.position.set(cx + sgn * w * 0.35, H + 0.3, b.position.z - 0.1); g.add(leg); }
  } else if (H >= 10 && r(10) < 0.85) {
    const w = sz * 0.6, h = Math.min(w / 2, H * 0.3), side = r(11) < 0.5 ? -1 : 1, scr = box(0.14, h, w, [glowMat(adTex((r(12) * ADS.length) | 0), true), glowMat(adTex((r(12) * ADS.length) | 0), true), FRAME, FRAME, FRAME, FRAME]);
    scr.position.set(cx + side * (sx / 2 + 0.08), H * 0.62, (bb.max.z + bb.min.z) / 2 * k); g.add(scr);
  }
}
const AWN = [['#ff8fb0', '#fff4f8'], ['#5fd6c4', '#f2fffc'], ['#7a8cff', '#f4f6ff'], ['#c79bff', '#fbf6ff'], ['#ff7a6e', '#fff6f4'], ['#34406a', '#eef1f8']];
function awningMat(i) {
  const k = 'awn' + i; if (MATS.has(k)) return MATS.get(k); const [a, b] = AWN[i];
  const t = canvas(128, 16, (x, w, h) => { for (let j = 0; j < 10; j++) { x.fillStyle = j % 2 ? b : a; x.fillRect(j * w / 10, 0, w / 10 + 1, h); } x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, h - 3, w, 3); });
  const m = new T.MeshToonMaterial({ map: t, gradientMap: GRAD }); MATS.set(k, m); return m;
}
function fasciaTex(word, col) {
  const k = 'f' + word + col; if (TEX.has(k)) return TEX.get(k);
  const t = canvas(384, 64, (x, w, h) => { x.fillStyle = '#10121c'; x.fillRect(0, 0, w, h); x.font = `900 40px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = col; x.shadowBlur = 16; x.fillStyle = col; x.fillText(word, w / 2, h / 2 + 2); x.shadowBlur = 3; x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillText(word, w / 2, h / 2 + 2); x.fillStyle = col; x.fillRect(0, h - 5, w, 5); });
  TEX.set(k, t); return t;
}

// night light that costs no lamps: soft pools on the pavement under the street lights, headlight beams on the road,
// and the lamps themselves (head and tail lights) pushed past white so they bloom
// Keep RGB white even in fully transparent texels. Only alpha attenuates
// the light, avoiding colour speckles on WebKit's low-alpha canvas gradients.
const RAD=(()=>{
  const pixels=new Uint8Array(64*64*4).fill(255);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const r=Math.min(1,Math.hypot(x-31.5,y-31.5)/32);
    pixels[(y*64+x)*4+3]=Math.round(255*(r<.35?1-.45*r/.35:.55*(1-r)/.65));
  }
  const texture=new T.DataTexture(pixels,64,64);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
})();
const addMat = color => new T.MeshBasicMaterial({ map: RAD, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
export const POOL = addMat('#cfdcff'), BEAM = addMat('#e6eeff');
export const HEAD = new T.MeshBasicMaterial({ color: '#ffffff' }), TAIL = new T.MeshBasicMaterial({ color: '#ff2a48' });
const flat = (w, d) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); return g; };
const POOL_G = flat(6, 6), BEAM_G = flat(2.6, 5.5), LAMP_G = new T.BoxGeometry(0.26, 0.12, 0.05);
const AMBER_POOL=addMat('#ffbd72');
export function lampPool(warm=false) { const m = new T.Mesh(POOL_G, warm?AMBER_POOL:POOL); m.position.y = 0.06; m.renderOrder = 2; return m; }
const PAIR_G = new Map();
export function carLights(g, len = 1.2, w = 0.42, y = 0.42) {
  // both headlights are one mesh, and both tail lights another: two draw calls a car instead of four
  let pg = PAIR_G.get(w); if (!pg) { const pos = [], idx = [], src = LAMP_G.attributes.position.array, si = LAMP_G.index.array, n = src.length / 3; for (const s of [-1, 1]) { const o = pos.length / 3; for (let i = 0; i < n; i++) pos.push(src[i * 3] + s * w, src[i * 3 + 1], src[i * 3 + 2]); for (const i of si) idx.push(i + o); } pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); pg.setIndex(idx); PAIR_G.set(w, pg); }
  const h = new T.Mesh(pg, HEAD); h.position.set(0, y, len); g.add(h); const t = new T.Mesh(pg, TAIL); t.position.set(0, y + 0.05, -len); g.add(t);
  const b = new T.Mesh(BEAM_G, BEAM); b.position.set(0, 0.05, len + 2.6); b.renderOrder = 2; g.add(b);
  return {head:h,tail:t,beam:b};
}
export function tickGlow(n, t = 0) { BLINK.color.setRGB((Math.sin(t * 3.2) > 0.55 ? 1 : 0.18) * (1 + 2.5 * n), 0.06, 0.12); AMBER_POOL.opacity = POOL.opacity = 0.42 * n; BEAM.opacity = 0.5 * n; AMBER_POOL.visible = POOL.visible = BEAM.visible = n > 0.01; /* by day the light pools are not drawn at all */ HEAD.color.setScalar(0.95 + 2.6 * n); TAIL.color.setRGB(0.9 + 2.2 * n, 0.08 + 0.15 * n, 0.18 + 0.25 * n); }

// the front of a drinks machine: a lit header, three shelves of cans and bottles with price tags, the buttons and the slot
export function vendTex(v = 0) {
  const k = 'v' + v; if (TEX.has(k)) return TEX.get(k); const body = ['#e8eef8', '#d0405a', '#2a6ad0', '#1e2a3a'][v % 4], head = ['#3de8ff', '#ffffff', '#ff4fa3', '#5affc8'][v % 4];
  const t = canvas(128, 256, (x, w, h) => {
    x.fillStyle = body; x.fillRect(0, 0, w, h); x.fillStyle = '#0d1220'; x.fillRect(8, 8, w - 16, 150);
    x.fillStyle = head; x.fillRect(8, 8, w - 16, 22); x.fillStyle = '#0d1220'; x.font = `900 15px ${FONT}`; x.textAlign = 'center'; x.fillText('DRINKS', w / 2, 25);
    const can = ['#ff4fa3', '#3de8ff', '#ffffff', '#5affc8', '#a77bff', '#ff5a6e', '#7aa8ff', '#f0f4fa'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const cx = 16 + i * 17.5, cy = 40 + row * 40, c = can[(row * 3 + i * 5 + v) % can.length];
      x.fillStyle = c; x.fillRect(cx, cy, 12, 24); x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(cx + 2, cy + 2, 3, 20); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(cx, cy + 9, 12, 4);
      x.fillStyle = '#5affc8'; x.fillRect(cx + 1, cy + 28, 10, 4); }
    x.fillStyle = 'rgba(255,255,255,0.15)'; x.beginPath(); x.moveTo(8, 8); x.lineTo(60, 8); x.lineTo(8, 120); x.fill(); // glare on the glass
    x.fillStyle = '#20252f'; x.fillRect(84, 170, 30, 40); x.fillStyle = '#5affc8'; x.fillRect(88, 176, 22, 8); x.fillStyle = '#9aa3b4'; x.fillRect(94, 192, 10, 12);
    x.fillStyle = '#10141c'; x.fillRect(14, 214, 64, 30); x.fillStyle = '#2a3040'; x.fillRect(18, 218, 56, 22);
  }); TEX.set(k, t); return t;
}

// the roofline: air-con units, a water tank, vents and on the tall ones an antenna with a blinking red light. Each piece is
// dropped onto the model's real roof (a ray straight down) and only kept where the roof is flat; one mesh per building
const RC = new T.Raycaster(), DOWN = new T.Vector3(0, -1, 0), PROBE = new T.Mesh(undefined, new T.MeshBasicMaterial({ side: T.DoubleSide }));
export const BLINK = new T.MeshBasicMaterial({ color: '#ff2a48' });
const ROOF_M = new T.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD });
function roofY(x, z) { RC.set(new T.Vector3(x, 500, z), DOWN); const h = RC.intersectObject(PROBE, false)[0]; return h ? h.point.y : -1; }
function painted(geo, hex) { const c = new T.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new T.BufferAttribute(a, 3)); if (geo.index) geo = geo.toNonIndexed(); return geo; }
function roofKit(g, geo, k, bb, r) {
  PROBE.geometry = geo; PROBE.scale.setScalar(k); PROBE.updateMatrixWorld(true);
  const x0 = bb.min.x * k, x1 = bb.max.x * k, z0 = bb.min.z * k, z1 = bb.max.z * k, H = bb.max.y * k, parts = [];
  const put = (gg, x, y, z, ry = 0) => { gg.rotateY(ry); gg.translate(x, y, z); parts.push(gg); };
  const flatAt = (x, z, w) => { const y = roofY(x, z); if (y < H * 0.45) return -1; for (const [a, b] of [[-w, -w], [w, -w], [-w, w], [w, w]]) if (Math.abs(roofY(x + a, z + b) - y) > 0.06) return -1; return y; };
  let tries = 0, n = 0, want = 2 + ((r(20) * 4) | 0);
  while (n < want && tries++ < 14) { const x = x0 + (x1 - x0) * (0.2 + 0.6 * r(30 + tries)), z = z0 + (z1 - z0) * (0.2 + 0.6 * r(50 + tries)), y = flatAt(x, z, 0.4); if (y < 0) continue; n++;
    const q = r(70 + tries);
    if (q < 0.55) { put(painted(new T.BoxGeometry(0.7, 0.45, 0.55), '#c9ced8'), x, y + 0.225, z, r(90 + tries) < 0.5 ? 0 : Math.PI / 2); put(painted(new T.CylinderGeometry(0.17, 0.17, 0.03, 12), '#3a4050'), x, y + 0.46, z); } // an air-con unit, fan on top
    else if (q < 0.8) { put(painted(new T.CylinderGeometry(0.42, 0.42, 0.8, 12), '#8d97ab'), x, y + 0.75, z); put(painted(new T.ConeGeometry(0.46, 0.25, 12), '#5c667c'), x, y + 1.27, z); for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) put(painted(new T.BoxGeometry(0.05, 0.35, 0.05), '#3b4252'), x + a, y + 0.175, z + b); } // a water tank on legs
    else { put(painted(new T.BoxGeometry(0.4, 0.3, 0.4), '#9aa3b4'), x, y + 0.15, z); put(painted(new T.CylinderGeometry(0.1, 0.1, 0.35, 8), '#6a7386'), x, y + 0.45, z); } } // a vent
  if (H > 9) { const x = (x0 + x1) / 2 + (x1 - x0) * 0.15 * (r(110) - 0.5), z = (z0 + z1) / 2 + (z1 - z0) * 0.15 * (r(111) - 0.5), y = roofY(x, z); if (y > H * 0.8) { const ah = 1.6 + r(112) * 1.4;
    put(painted(new T.CylinderGeometry(0.04, 0.06, ah, 6), '#c9ced8'), x, y + ah / 2, z); put(painted(new T.BoxGeometry(0.5, 0.04, 0.04), '#c9ced8'), x, y + ah * 0.6, z);
    const l = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), BLINK); l.position.set(x, y + ah + 0.05, z); g.add(l); } }
  if (!parts.length) return; const m = new T.Mesh(mergeGeometries(parts), ROOF_M); m.castShadow = m.receiveShadow = true; g.add(m);
}
