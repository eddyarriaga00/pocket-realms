// Characters for the 3D game: the Pocket body (models/body.glb, built in Blender for PocketBasketball) dressed as an
// anime adventurer, moved by the clips in models/player.glb (Quaternius's CC0 mannequin animations, same skeleton).
// One shared mesh; each character gets its own colours (painted per vertex by body region), hair and face parts,
// a toon material, an ink outline, and gear hung on its bones.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptSimplifier as MS } from '../vendor/meshopt_simplifier.module.js';

const bk = n => n.replace(/[.\[\]:/]/g, '');
let TPL = null, loading = null;

export const HAIR = { short: 1, buzz: 2, high: 3, afro: 4, twists: 5, fade: 6, cornrows: 7, bun: 8, mohawk: 9, locs: 10, curly: 14, ponytail: 15, long: 22, spiky: 34, braids: 35 };
// the saved hair style names, mapped onto the model's
const STYLE_MAP = { spiky: 'spiky', long: 'long', short: 'short', pony: 'ponytail', ponytail: 'ponytail', bun: 'bun', twin: 'twin', bob: 'bob', wild: 'wild', messy: 'spiky', hood: 'short', bald: 'buzz' };

export function toonGradient() {
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  const t = new T.DataTexture(d, 4, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t;
}
export const GRAD = toonGradient();
export function inkMaterial(w = 0.014, color = 0x161a2a) {
  const m = new T.MeshBasicMaterial({ color, side: T.BackSide });
  // the shell is also pushed back from the eye by a few times its width, so it only shows past the silhouette and never
  // pokes through the front of the body where it folds (armpits, chest, collar) as black specks
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(4)};`)
    .replace('#include <project_vertex>', `#include <project_vertex>\n { float iw = length((modelViewMatrix * vec4(normalize(normal) * ${w.toFixed(4)}, 0.0)).xyz); mvPosition.xyz += normalize(mvPosition.xyz) * iw * 3.5; gl_Position = projectionMatrix * mvPosition; }`); };
  m.customProgramCacheKey = () => 'ink2' + w;
  return m;
}

// Anime shading: two crisp tones instead of a soft ramp, with the shaded side tinted (cool for cloth, warm for skin)
// rather than just darkened; a thin rim of light on the sunward edge; a band of shine on hair; faces lit almost flat so
// no blotchy nose and chin shadows. Sun, sky light, shadow maps, lamps and fog all still apply.
// anything closer to the lens than uCamFade dithers away (Genshin-style), so poles, signs and passers-by never wall off the shot.
// The renderer keeps uCamFade short of the hero, so they never fade themselves
export const CAMFADE = { value: 0 };
export function patchAnime(sh) {
  sh.uniforms.uCamFade = CAMFADE;
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nfloat gSkin = 0.0, gHair = 0.0, gMetal = 0.0;\nuniform float uCamFade;')
    .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (uCamFade > 0.0) { float cfD = length(vViewPosition); if (cfD < uCamFade && smoothstep(uCamFade * 0.55, uCamFade, cfD) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard; }')
    .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
    .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', `
  vec3 aBase = diffuseColor.rgb, aV = normalize(vViewPosition), aN = normal;
  #if NUM_DIR_LIGHTS > 0
    vec3 aL = directionalLights[0].direction, aLc = directionalLights[0].color;
  #else
    vec3 aL = vec3(0.0, 1.0, 0.0), aLc = vec3(0.0);
  #endif
  if (gSkin > 1.5) aN = normalize(vec3(aN.x, aN.y * 0.12, aN.z + 0.35));
  float aNdl = dot(aN, aL), aSh = getShadowMask(), aLit = smoothstep(-0.03, 0.03, aNdl + (gSkin > 1.5 ? 0.28 : 0.0)) * mix(1.0, smoothstep(0.25, 0.6, aSh), gSkin > 1.5 ? 0.55 : 1.0);
  vec3 aSun = aLc * aBase * RECIPROCAL_PI, aTint = gSkin > 0.5 ? vec3(0.98, 0.66, 0.62) : mix(vec3(0.62, 0.58, 0.86), aBase / max(max(aBase.r, max(aBase.g, aBase.b)), 0.05), 0.35);
  vec3 outgoingLight = reflectedLight.indirectDiffuse * 1.12 + aSun * mix(aTint * 0.42, vec3(1.0), aLit) + max(reflectedLight.directDiffuse - aSun, 0.0) + totalEmissiveRadiance;
  // Skin and hair roll off after the rim light, using one scale for RGB.
  if (gHair < 0.5 && gSkin < 0.5) outgoingLight = mix(outgoingLight, min(outgoingLight, vec3(0.97)), 0.8);
  float edge = 1.0 - clamp(dot(normal, aV), 0.0, 1.0);
  float rim = edge * edge * edge;
  float sunSide = smoothstep(-0.15, 0.5, dot(normal, aL));
  outgoingLight += aLc * (0.1 + 0.25 * aBase) * smoothstep(0.52, 0.6, rim * sunSide) * aSh * RECIPROCAL_PI;
  outgoingLight += mix(vec3(0.55, 0.7, 1.0), aBase, 0.3) * smoothstep(0.5, 0.58, rim * (1.0 - sunSide)) * 0.16 * (0.4 + 0.6 * max(normal.y + 0.3, 0.0));
  if (gHair > 0.5 || gMetal > 0.5) {
    float aNh = dot(normal, normalize(aL + aV));
    float aBand = gMetal > 0.5 ? smoothstep(0.9, 0.93, aNh) : smoothstep(0.78, 0.83, aNh) * (1.0 - smoothstep(0.93, 0.97, aNh));
    outgoingLight += aLc * RECIPROCAL_PI * mix(aBase, vec3(1.0), 0.55) * aBand * aLit * (gMetal > 0.5 ? 0.6 : 0.42);
  }
  if (gHair > 0.5 || gSkin > 0.5) {
    // Retain skin undertones under nearby lamps, including in LDR portraits.
    bool hair = gHair > 0.5;
    float peak = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
    float excess = max(peak - (hair ? 0.58 : 0.76), 0.0);
    float shoulder = hair ? 0.54 : 0.23;
    outgoingLight *= 1.0 - excess * excess / ((shoulder + excess) * max(peak, 0.001));
    if (hair) outgoingLight *= mix(vec3(0.83, 0.89, 1.0), vec3(1.0), smoothstep(0.6, 1.55, peak));
  }
`);
}
// a toon material with the anime shading; kind: 0 cloth, 1 hair (shine band), 2 metal (hard glint)
const AMAT = new Map();
export const HAIR_T = { value: 0 };
// hair moves: every lock sways from its tip, more the further it hangs below the crown
const swayPatch = sh => { sh.uniforms.uHT = HAIR_T; sh.vertexShader = 'uniform float uHT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 { float hk = max(0.0, 2.0 - position.y); hk = hk * hk * (position.z < 0.05 ? 1.0 : 0.35); vec3 wp = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float ph = uHT * 2.3 + wp.x * 1.7 + wp.z * 1.3; transformed.x += sin(ph + position.y * 6.0) * 0.045 * hk; transformed.z += cos(ph * 0.8 + position.x * 9.0) * 0.035 * hk - 0.02 * hk; }`); };
export function animeMat(color, o = {}, kind = 0) {
  const key = color + JSON.stringify(o) + kind; let m = AMAT.get(key); if (m) return m;
  m = new T.MeshToonMaterial({ color, gradientMap: GRAD, ...o });
  m.onBeforeCompile = sh => { patchAnime(sh); if (kind === 1) swayPatch(sh); if (kind) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n ${kind === 1 ? 'gHair' : 'gMetal'} = 1.0;`); };
  m.customProgramCacheKey = () => 'anime' + kind; AMAT.set(key, m); return m;
}

// the rig's rest pose, for anything that wants to copy poses off it: bone key -> world quaternion
export function sourceRest() { const m = {}; TPL.scene.updateMatrixWorld(true); TPL.scene.traverse(o => { if (o.isBone) m[bk(o.name)] = o.getWorldQuaternion(new T.Quaternion()); }); return m; }
export function loadCharacters(base = 'models/') {
  if (TPL) return Promise.resolve(TPL);
  if (!loading) loading = Promise.all([new GLTFLoader().loadAsync(base + 'body.glb'), new GLTFLoader().loadAsync(base + 'player.glb'), MS.ready.catch(() => null)]).then(([gb, gp]) => (TPL = template(gb, gp)));
  return loading;
}

function template(gb, gp) {
  const scene = gb.scene; scene.updateMatrixWorld(true);
  let mesh = null; scene.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const g = mesh.geometry, col = g.attributes.color, pos = g.attributes.position, ix = g.index.array, n = pos.count;
  // what each vertex is: its region (0 skin, 1 top, 2 shorts, 3 shoe, 4 sock, 5 hair, 6 eye white, 7 face ink) and which optional part
  const reg = new Uint8Array(n), tvV = new Uint8Array(n);
  for (let i = 0; i < n; i++) { reg[i] = Math.round(col.getX(i) * 8); tvV[i] = Math.round(col.getY(i) * 32) + 32 * Math.round(col.getZ(i) * 8); }
  const triTV = new Uint8Array(ix.length / 3), triBody = new Uint8Array(ix.length / 3);
  for (let t = 0; t < triTV.length; t++) { const v = ix[t * 3]; triBody[t] = reg[v] < 5 ? 1 : 0; triTV[t] = tvV[v]; }
  // clips: rotations as they are; the hips ride on the Pocket body's longer legs
  gp.scene.updateMatrixWorld(true);
  const pb = {}, bb = {}; gp.scene.traverse(o => { if (o.isBone) pb[bk(o.name)] = o; }); scene.traverse(o => { if (o.isBone) bb[bk(o.name)] = o; });
  const wy = b => b.getWorldPosition(new T.Vector3()).y;
  const legK = wy(bb['DEF-thighL']) / wy(pb['DEF-thighL']);
  const clips = {};
  for (const c of gp.animations) {
    const tracks = [];
    for (const tr of c.tracks) {
      const [node, prop] = [tr.name.slice(0, tr.name.lastIndexOf('.')), tr.name.slice(tr.name.lastIndexOf('.') + 1)];
      if (prop === 'quaternion') tracks.push(tr.clone());
      else if (prop === 'position' && /DEF-hips$/.test(node)) { const k = tr.clone(), v = k.values, r0 = [v[0], v[1], v[2]], h = bb['DEF-hips'].position;
        for (let i = 0; i < v.length; i += 3) { v[i] = h.x + (v[i] - r0[0]); v[i + 1] = h.y + (v[i + 1] - r0[1]) * legK; v[i + 2] = h.z + (v[i + 2] - r0[2]); } tracks.push(k); }
    }
    clips[c.name] = new T.AnimationClip(c.name, c.duration, tracks);
  }
  const box = new T.Box3(); for (let i = 0; i < n; i++) if (reg[i] === 0) box.expandByPoint(new T.Vector3().fromBufferAttribute(pos, i));
  const headInv = bb['DEF-head'].matrixWorld.clone().invert();
  if (typeof location !== 'undefined' && /measure/.test(location.search)) { const hb = new T.Box3(), fb = {}; for (let i = 0; i < n; i++) { const v = new T.Vector3().fromBufferAttribute(pos, i); if (reg[i] === 0 && v.y > 1.76) hb.expandByPoint(v); if (reg[i] >= 5) { const k = reg[i] + ':' + tvV[i]; (fb[k] || (fb[k] = new T.Box3())).expandByPoint(v); } } const f = b => [b.min, b.max].map(v => v.toArray().map(x => +x.toFixed(3)).join(' ')).join(' | '); for (const [lo, hi] of [[1.09, 1.13], [0.7, 0.76], [1.5, 1.56]]) { const wb = new T.Box3(); for (let i = 0; i < n; i++) { const v = new T.Vector3().fromBufferAttribute(pos, i); if (reg[i] < 3 && v.y > lo && v.y < hi && Math.abs(v.x) < 0.3) wb.expandByPoint(v); } console.warn('BAND ' + lo + ' ' + f(wb)); } console.warn('HIPS ' + bb['DEF-hips'].getWorldPosition(new T.Vector3()).toArray().map(x => +x.toFixed(3))); console.warn('HEAD ' + f(hb) + ' headbone ' + bb['DEF-head'].getWorldPosition(new T.Vector3()).toArray().map(x => +x.toFixed(3))); for (const k in fb) console.warn('PART ' + k + ' ' + f(fb[k])); }
  return { scene, mesh, reg, tvV, triTV, triBody, clips, height: box.max.y, sets: {}, headInv, hipsInv: bb['DEF-hips'].matrixWorld.clone().invert(), armInv: bb['DEF-upper_armL'].matrixWorld.clone().invert() };
}

const C = h => new T.Color(h);
// The outfit is painted in the fragment shader from where a point sits on the body at rest, so every edge (cuff, hem,
// collar, belt) is crisp whatever the mesh's triangles do. Palette: 0 skin 1 hair 2 coat 3 coat shade 4 trim 5 legs
// 6 boots 7 belt 8 glove 9 metal
function bodyMaterial(look) {
  const pal = [look.skin || '#f3cfae', look.hair || '#e8e8f0', look.coat || '#1d2740', null, look.trim || '#c23b3b', look.legs || '#2a2f45', look.boots || '#3a2a22', look.belt || '#5a3c24', look.glove || look.boots || '#3a2a22', '#cfc4ff', look.shirt || '#f8f1e2', look.accent || look.eye || '#3a7be0'].map(c => c && C(c));
  pal[3] = pal[2].clone().multiplyScalar(0.74);
  const m = new T.MeshToonMaterial({ gradientMap: GRAD });
  const flags = (look.sleeves === false ? 1 : 0) + (look.gloves === false ? 2 : 0) + (look.skirt ? 4 : 0) + (look.modern ? 8 + (look.modern === 2 ? 16 : 0) + (look.modern === 3 ? 32 : 0) + (look.modern === 4 ? 64 : 0) : 0);
  m.onBeforeCompile = sh => {
    sh.uniforms.uPal = { value: pal }; sh.uniforms.uFlags = { value: flags }; m.userData.sh = sh;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 part;\nvarying vec3 vRest;\nflat varying vec2 vPart;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest = position; vPart = part;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uPal[12]; uniform int uFlags; varying vec3 vRest; flat varying vec2 vPart;
vec3 gold() { gMetal = 1.0; return uPal[9]; }
// the coat's body: collar, an open neck over a pale shirt with a gem at the throat, piping, panel seams, buttons, an emblem on the back
vec3 torso(float y, float ax, float z) {
  vec3 coat = uPal[2] * mix(0.84, 1.08, smoothstep(1.12, 1.62, y));
  if (y > 1.612) return uPal[4];
  if (y > 1.598) return gold();
  if (z > 0.0) {
    float vn = (y - 1.36) * 0.46;
    if (y > 1.36 && ax < vn) { vec2 g = vec2(ax, y - 1.545); if (abs(g.x) * 1.5 + abs(g.y) < 0.03) { gMetal = 1.0; return uPal[11] * 1.25; } if (abs(g.x) * 1.5 + abs(g.y) < 0.041) return gold(); if (ax < 0.008 && y < 1.5) return uPal[10] * 0.82; return uPal[10]; }
    if (y > 1.36 && ax < vn + 0.014) return gold();
    if (y > 1.36 && ax < vn + 0.05) return uPal[4];
    if (y > 1.185 && y <= 1.36) { if (ax < 0.01) return gold(); vec2 bq = vec2(ax - 0.05, mod(y - 1.2, 0.08) - 0.04); if (dot(bq, bq) < 0.00017) return gold(); }
  } else { vec2 e = vec2(ax, y - 1.42); float d = abs(e.x) + abs(e.y) * 0.72; if (d < 0.03) return gold(); if (d < 0.062 && d > 0.046) return uPal[4]; }
  if (ax > 0.118 && ax < 0.128 && y < 1.5) return coat * 0.72;
  if (ax > 0.128) coat *= 0.9;
  return y < 1.115 ? uPal[3] : coat;
}
// street clothes for the modern city. flags: 8 on; +16 an open jacket over a printed tee; +32 a tee with bare arms;
// +64 a long coat. Palette: 2 the top, 10 the tee, 4 an accent, 5 the jeans or trousers, 6 the trainers
vec3 street(float r, float tv, float ax, float y, float z) {
  bool jacket = (uFlags & 16) != 0, tee = (uFlags & 32) != 0, coat = (uFlags & 64) != 0, hoodie = !jacket && !tee && !coat;
  vec3 top = uPal[2], shirt = uPal[10], acc = uPal[4], jean = uPal[5], shoe = uPal[6];
  float rib = 0.88 + 0.12 * step(0.5, fract(vRest.x * 140.0));
  if (r > 4.5) { if (r < 5.5) { gHair = 1.0; return uPal[1] * (0.8 + 0.24 * smoothstep(1.85, 2.2, y)); } if (r < 6.5) return vec3(0.97, 0.97, 0.99); return vec3(0.16, 0.1, 0.12); }
  if (r > 2.5) { if (y < 0.035) return vec3(0.94, 0.95, 0.97); if (y < 0.05) return acc; return shoe; } // trainers: white cupsole, a coloured welt
  bool arm = ax > 0.2 && y > 1.2;
  if (r < 0.5 && arm) {
    if (ax > 0.735) { gSkin = 1.0; return uPal[0]; }
    if (tee && ax > 0.36) { gSkin = 1.0; return uPal[0]; }
    if (tee) return ax > 0.345 ? shirt * 0.85 : shirt;
    if (ax > 0.69) return top * 0.8 * rib;                              // ribbed cuff
    if (jacket && ax > 0.44 && ax < 0.47) return acc;                    // a stripe down the sleeve
    return top * (ax < 0.34 ? 0.92 : 1.0);
  }
  float yLeg = coat ? 0.62 : 0.9;
  if (y < yLeg && (r < 0.5 || r > 1.5)) { // legs: trainers, a white sock line, jeans with a hem, faded knees and a side seam
    if (y < 0.035) return vec3(0.94, 0.95, 0.97); if (y < 0.05) return acc; if (y < 0.13) return z > 0.08 && y > 0.09 ? shoe * 1.12 : shoe;
    if (y < 0.15) return vec3(0.92);
    if (y < 0.175) return jean * 0.78;
    float fade = 1.0 + 0.16 * exp(-pow((y - 0.5) * 9.0, 2.0)) * step(0.0, z);
    if (abs(ax - 0.09) > 0.075 && abs(ax - 0.09) < 0.083) return jean * 0.72;
    if (coat && y > 0.5) return top * 0.9;
    return jean * fade;
  }
  if (y > 1.108 && y < 1.19) { if (hoodie) return top * 0.8 * rib; if (coat) return top * 0.86; if (ax < 0.04 && z > 0.0) { gMetal = 1.0; return vec3(0.75, 0.78, 0.85); } return vec3(0.12, 0.12, 0.15); }
  if (y < 1.108) return coat ? top * 0.92 : jean;
  if (y < 1.655 || (ax > 0.085 && y < 1.72) || r > 0.5) {
    if (y > 1.6 && hoodie) return top * 0.84;                             // the hood bunched round the neck
    if (hoodie) { if (z > 0.0 && y > 1.2 && y < 1.36 && ax < 0.11) return (ax > 0.1 || y > 1.35) ? top * 0.72 : top * 0.9; // the front pocket
      if (z > 0.0 && abs(ax - 0.035) < 0.005 && y > 1.42 && y < 1.6) return vec3(0.95); return top; }
    if (jacket || coat) { if (z > 0.0 && ax < 0.075) { vec2 pq = vec2(ax, y - 1.43); if (length(pq) < 0.045) return acc; if (length(pq) < 0.055) return vec3(0.95); return shirt; }
      if (z > 0.0 && ax < 0.085) { gMetal = 1.0; return vec3(0.7, 0.74, 0.82); } if (y > 1.58) return top * 0.8; return top; }
    if (z > 0.0) { vec2 pq = vec2(ax, y - 1.43); if (length(pq) < 0.05) return acc; if (abs(length(pq) - 0.065) < 0.006) return acc * 0.8; } // a printed tee
    return y > 1.62 ? shirt * 0.85 : shirt;
  }
  gSkin = y > 1.74 ? 2.0 : 1.0; return uPal[0];
}
vec3 pocketColor() {
  float r = vPart.x, tv = vPart.y, ax = abs(vRest.x), y = vRest.y, z = vRest.z;
  if ((uFlags & 8) != 0) return street(r, tv, ax, y, z);
  bool belt = y > 1.108 && y < 1.19;
  if (r < 0.5) {
    if (ax > 0.2 && y > 1.2) { // the arm: epaulette, upper band, a deep cuff with two gold lines, the glove
      if (ax > 0.735) { if ((uFlags & 2) != 0) { gSkin = 1.0; return uPal[0]; } return ax < 0.75 ? gold() : uPal[8]; }
      if (ax > 0.722 || (ax > 0.652 && ax < 0.664)) return gold();
      if (ax > 0.664) return uPal[4];
      if ((uFlags & 1) != 0) { gSkin = 1.0; return uPal[0]; }
      if (ax < 0.3) return ax > 0.288 ? gold() : uPal[4];
      if (ax > 0.43 && ax < 0.442 && vRest.x > 0.0) return gold();
      return uPal[2] * (ax < 0.34 ? 0.9 : 1.0);
    }
    if (y < 0.9) { // the leg: sole, boot with a toe cap, a turned-down cuff edged in gold, a garter on one thigh
      if (y < 0.03) return uPal[6] * 0.55;
      if (y < 0.44) { if (y < 0.11 && z > 0.09) return uPal[6] * 0.72; if (z > 0.02 && abs(ax - 0.09) < 0.007 && y > 0.14) return uPal[6] * 0.7; return uPal[6] * mix(0.86, 1.08, smoothstep(0.03, 0.44, y)); }
      if (y < 0.455) return gold();
      if (y < 0.51) return uPal[4];
      if (y < 0.522) return gold();
      if (vRest.x > 0.0 && y > 0.74 && y < 0.775) return y > 0.75 && y < 0.765 ? uPal[4] : gold();
      return uPal[5];
    }
    if (belt) { if (ax < 0.045 && z > 0.0) { if (ax < 0.022 && abs(y - 1.149) < 0.022) { gMetal = 1.0; return uPal[11] * 1.2; } return gold(); } return y > 1.18 || y < 1.118 ? uPal[7] * 0.7 : uPal[7]; }
    if (y < 1.655 || (ax > 0.085 && y < 1.72)) return torso(y, ax, z);
    gSkin = y > 1.74 ? 2.0 : 1.0; return uPal[0];
  }
  if (r < 2.5 && belt) { if (ax < 0.045 && z > 0.0) { if (ax < 0.022 && abs(y - 1.149) < 0.022) { gMetal = 1.0; return uPal[11] * 1.2; } return gold(); } return y > 1.18 || y < 1.118 ? uPal[7] * 0.7 : uPal[7]; }
  if (r < 1.5) return torso(y, ax, z);
  if (r < 2.5) { if ((uFlags & 4) != 0) return y < 0.735 ? uPal[4] : uPal[3]; return y < 0.725 ? uPal[4] : uPal[3]; }
  if (r < 4.5) return y < 0.03 ? uPal[6] * 0.55 : uPal[6];
  if (r < 5.5) { if (abs(tv - 24.0) < 0.5) return uPal[4]; gHair = 1.0; return uPal[1] * (0.8 + 0.24 * smoothstep(1.85, 2.2, y)); }
  if (r < 6.5) return vec3(0.97, 0.97, 0.99);
  return vec3(0.16, 0.1, 0.12);
}`).replace('#include <color_fragment>', 'diffuseColor.rgb = pocketColor();');
    patchAnime(sh);
  };
  m.customProgramCacheKey = () => 'pocketbody3';
  return m;
}
function geoFor(want) {
  const key = want.join(','); if (TPL.sets[key]) return TPL.sets[key];
  const g0 = TPL.mesh.geometry, src = g0.index.array, mark = new Uint8Array(256); for (const w of want) mark[w] = 1;
  const out = []; for (let t = 0; t < TPL.triTV.length; t++) if (TPL.triBody[t] || mark[TPL.triTV[t]]) out.push(src[t * 3], src[t * 3 + 1], src[t * 3 + 2]);
  const geo = new T.BufferGeometry(); for (const a of ['position', 'normal', 'skinIndex', 'skinWeight']) geo.setAttribute(a, g0.attributes[a]);
  if (!TPL.partAttr) { const n = TPL.reg.length, pa = new Float32Array(n * 2); for (let i = 0; i < n; i++) { pa[i * 2] = TPL.reg[i]; pa[i * 2 + 1] = TPL.tvV[i]; } TPL.partAttr = new T.Float32BufferAttribute(pa, 2); }
  geo.setAttribute('part', TPL.partAttr); geo.setIndex(out);
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 1.1, 0), 1.6); geo.boundingBox = new T.Box3(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2.4, 1));
  return (TPL.sets[key] = geo);
}
// any indexed mesh at a fraction of its triangles (cached)
const LOG = new WeakMap();
function loGeo(g, k = 0.3) {
  if (LOG.has(g)) return LOG.get(g); let lo = null;
  try { const P = g.attributes.position; if (g.index && P.array instanceof Float32Array && !P.isInterleavedBufferAttribute) { const [ix] = MS.simplify(new Uint32Array(g.index.array), P.array, 3, Math.floor(g.index.count * k / 3) * 3, 0.02, []); if (ix.length > 30) { lo = g.clone(); lo.setIndex(new T.BufferAttribute(ix, 1)); } } } catch (e) { lo = null; }
  LOG.set(g, lo); return lo;
}
// the same body with about a fifth of the triangles, for anyone a few steps from the camera (phones draw a crowd of these)
function geoLo(want) {
  const key = want.join(',') + '|lo'; if (TPL.sets[key] !== undefined) return TPL.sets[key];
  const hi = geoFor(want); let lo = null;
  try { const P = hi.attributes.position, pos = P.array instanceof Float32Array && !P.isInterleavedBufferAttribute ? P.array : Float32Array.from({ length: P.count * 3 }, (_, i) => P.getComponent(i / 3 | 0, i % 3));
    const pa = hi.attributes.part.array, at = new Float32Array(P.count); for (let i = 0; i < P.count; i++) at[i] = pa[i * 2] * 0.25; // keep the edges between skin, cloth and hair
    const [ix, err] = MS.simplifyWithAttributes(new Uint32Array(hi.index.array), pos, 3, at, 1, [1], null, Math.floor(hi.index.count * 0.2 / 3) * 3, 0.012, []);
    if (ix.length > 300) { lo = hi.clone(); lo.setIndex(new T.BufferAttribute(ix, 1)); lo.boundingSphere = hi.boundingSphere; lo.boundingBox = hi.boundingBox; } } catch (e) { lo = null; }
  return (TPL.sets[key] = lo);
}
// The face is drawn, not modelled: each eye is a little painting (lash, shaded white, an iris that runs dark to bright,
// pupil, two catchlights, a brow in the hair's colour) on a card that rides the head bone, with a second painting for the blink.
const FACE = { tex: {}, mats: {}, geo: new T.PlaneGeometry(1, 1) };
const hex = c => '#' + c.getHexString(), mixC = (a, b, k) => hex(C(a).lerp(C(b), k));
function eyeTex(col, hair, side, shut) {
  // A closed eye has no iris. Reuse the same brow and lashes for every
  // iris colour, keeping the two orientations and every hair tint distinct.
  const key = [shut ? '' : col, hair, side, shut].join('|'); if (FACE.tex[key]) return FACE.tex[key];
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 176; const x = cv.getContext('2d'), lash = '#2a1a22';
  x.lineCap = 'round'; x.lineJoin = 'round'; x.save(); if (side > 0) { x.translate(128, 0); x.scale(-1, 1); } // painted as a left eye (outer corner on the left), mirrored for the right
  x.strokeStyle = mixC(hair, '#1a1018', 0.45); x.lineWidth = 7; x.beginPath(); x.moveTo(12, 34); x.quadraticCurveTo(58, 6, 116, 24); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(60, 15); x.quadraticCurveTo(96, 14, 118, 24); x.stroke();
  const top = () => { x.moveTo(10, 118); x.bezierCurveTo(22, 66, 92, 54, 118, 98); };
  if (shut) { x.strokeStyle = lash; x.lineWidth = 9; x.beginPath(); x.moveTo(10, 112); x.quadraticCurveTo(64, 138, 118, 108); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(12, 113); x.lineTo(2, 122); x.moveTo(24, 121); x.lineTo(17, 132); x.stroke(); }
  else {
    x.save(); x.beginPath(); top(); x.bezierCurveTo(112, 150, 40, 164, 10, 118); x.closePath(); x.fillStyle = '#f1f2f8'; x.fill(); x.clip();
    let g = x.createLinearGradient(0, 62, 0, 120); g.addColorStop(0, 'rgba(70,80,130,.55)'); g.addColorStop(1, 'rgba(70,80,130,0)'); x.fillStyle = g; x.fillRect(0, 50, 128, 80);
    const cx = 66, cy = 114; g = x.createLinearGradient(0, cy - 46, 0, cy + 44); g.addColorStop(0, mixC(col, '#000010', 0.72)); g.addColorStop(0.45, mixC(col, '#000010', 0.18)); g.addColorStop(0.8, col); g.addColorStop(1, mixC(col, '#ffffff', 0.55));
    x.beginPath(); x.ellipse(cx, cy, 33, 45, 0, 0, 7); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = mixC(col, '#000010', 0.7); x.stroke();
    x.beginPath(); x.ellipse(cx, cy - 2, 13, 20, 0, 0, 7); x.fillStyle = mixC(col, '#000008', 0.86); x.fill();
    x.beginPath(); x.ellipse(cx, cy + 27, 19, 9, 0, 0, 7); x.fillStyle = mixC(col, '#ffffff', 0.7); x.globalAlpha = 0.75; x.fill(); x.globalAlpha = 1;
    x.restore();
    x.strokeStyle = lash; x.lineWidth = 11; x.beginPath(); top(); x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(12, 112); x.lineTo(1, 104); x.moveTo(20, 96); x.lineTo(9, 86); x.stroke();
    x.lineWidth = 3; x.globalAlpha = 0.7; x.beginPath(); x.moveTo(34, 152); x.quadraticCurveTo(66, 162, 98, 146); x.stroke(); x.globalAlpha = 1;
    x.strokeStyle = 'rgba(160,84,74,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(22, 70); x.quadraticCurveTo(62, 46, 108, 64); x.stroke();
  }
  x.restore();
  if (!shut) { const cx = side > 0 ? 62 : 66; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - 13, 94, 9, 12, -0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + 15, 132, 5, 5, 0, 0, 7); x.fill(); } // catchlights sit on the same side of both eyes
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (FACE.tex[key] = t);
}
function mouthTex(kind) {
  const key = 'm' + kind; if (FACE.tex[key]) return FACE.tex[key];
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const x = cv.getContext('2d'); x.lineCap = 'round'; x.strokeStyle = '#8a3f44'; x.lineWidth = 3.2;
  x.beginPath(); if (kind === 1) { x.moveTo(20, 15); x.lineTo(44, 15); } else if (kind === 2) { x.moveTo(18, 12); x.quadraticCurveTo(32, 26, 46, 12); x.closePath(); x.fillStyle = '#b8565a'; x.fill(); } else { x.moveTo(16, 12); x.quadraticCurveTo(32, 22 + kind, 48, 12); } x.stroke();
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return (FACE.tex[key] = t);
}
const faceMat = map => { const k = map.uuid; return FACE.mats[k] || (FACE.mats[k] = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); };
// Shared by all speaking classic rigs. Only the existing mouth plane changes
// size; the speaker never mutates a material used by another character.
let speechMaterial;
function speakingMouth() {
  if (speechMaterial) return speechMaterial;
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 64;
  const x = canvas.getContext('2d');
  x.scale(2, 2);
  x.beginPath();
  x.moveTo(14, 9);
  x.bezierCurveTo(19, 5, 45, 5, 50, 9);
  x.bezierCurveTo(46, 34, 18, 34, 14, 9);
  x.closePath();
  x.fillStyle = '#632438'; x.fill();
  x.save(); x.clip();
  x.fillStyle = '#fff3e9'; x.fillRect(15, 5, 34, 7);
  x.fillStyle = '#ed8891'; x.beginPath(); x.ellipse(32, 27, 13, 7, 0, 0, Math.PI * 2); x.fill();
  x.restore();
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return (speechMaterial = faceMat(texture));
}

function animateMouth(ch, dt, talking) {
  const mouth = ch.mouth;
  if (!mouth || (!talking && !ch.speech)) return;
  if (!mouth.visible || !ch.root.visible) talking = false;
  // Uneven syllable spacing with a short pause between groups.
  const t = ch.t;
  const target = talking ? Math.max(0, .39 + .56 * Math.sin(18*t + .8*Math.sin(5*t))) *
    Math.min(1, Math.max(0, 1.2 + 1.5*Math.sin(3.4*t))) : 0;
  const previous = ch.speech || 0;
  const k = previous + (target - previous) * -Math.expm1(-28 * dt);
  ch.speech = k < .015 ? 0 : k;
  if (k > .12) {
    mouth.material = speakingMouth();
    mouth.scale.set(.056 + .016*k, .012 + .039*k, 1);
  } else {
    mouth.material = ch.restMouth;
    mouth.scale.set(.07, .035, 1);
  }
}
function makeEyes(ch, look) {
  const head = ch.bones['DEF-head'], col = look.eye || '#3a7be0', hair = look.hair || '#e8e8f0', eyes = [];
  const face = new T.Group(); face.applyMatrix4(TPL.headInv); head.add(face); // authored in the body's rest space
  for (const s of [-1, 1]) {
    const open = faceMat(eyeTex(col, hair, s, 0)), shut = faceMat(eyeTex(col, hair, s, 1)), e = new T.Mesh(FACE.geo, open);
    e.scale.set(0.116, 0.1595, 1); e.position.set(s * 0.079, 1.944, 0.173); e.rotation.set(-0.06, s * 0.34, 0); e.renderOrder = 2; e.userData = { open, shut }; face.add(e); eyes.push(e);
  }
  const m = new T.Mesh(FACE.geo, faceMat(mouthTex([0, 3, 1, 5, 2][(look.face | 0) % 5]))); m.scale.set(0.07, 0.035, 1); m.position.set(0, 1.838, 0.176); m.rotation.x = 0.12; m.renderOrder = 2; face.add(m);
  ch.mouth = m; ch.restMouth = m.material;
  ch.face = face; return eyes;
}

// Anime hair: over the model's close cap go sculpted locks, each a curved, tapering, flattened horn: a swept fringe,
// a lock in front of each ear, and a back that depends on the style (spikes, a bob, long hair, a ponytail).
const HC = new T.Vector3(0, 1.97, 0), HAIRGEO = {};
const sp = (az, el, r = 1) => new T.Vector3(Math.sin(az) * Math.cos(el) * 0.176 * r, 1.97 + Math.sin(el) * 0.16 * r, Math.cos(az) * Math.cos(el) * 0.186 * r - 0.004);
function lockGeo(out, p0, pc, p1, w, th) {
  const SEG = 7, RAD = 6, base = out.pos.length / 3, P = new T.Vector3(), Tn = new T.Vector3(), O = new T.Vector3(), S = new T.Vector3();
  for (let i = 0; i <= SEG; i++) { const u = i / SEG, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    P.set(0, 0, 0).addScaledVector(p0, a).addScaledVector(pc, b).addScaledVector(p1, c); Tn.copy(pc).sub(p0).multiplyScalar(2 * (1 - u)).addScaledVector(new T.Vector3().copy(p1).sub(pc), 2 * u).normalize();
    O.copy(P).sub(HC); O.addScaledVector(Tn, -O.dot(Tn)).normalize(); S.crossVectors(Tn, O).normalize();
    const k = Math.pow(1 - u, 0.75) * (0.5 + 0.5 * Math.min(1, u * 5)) + 0.012;
    for (let j = 0; j < RAD; j++) { const q = j / RAD * Math.PI * 2, cs = Math.cos(q), sn = Math.sin(q); out.pos.push(P.x + S.x * cs * w * k + O.x * sn * th * k, P.y + S.y * cs * w * k + O.y * sn * th * k, P.z + S.z * cs * w * k + O.z * sn * th * k); out.u.push(u); } }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = base + i * RAD + j, b = base + i * RAD + (j + 1) % RAD; out.idx.push(a, a + RAD, b, b, a + RAD, b + RAD); }
}
function hairGeo(style) {
  if (HAIRGEO[style]) return HAIRGEO[style];
  const out = { pos: [], idx: [], u: [] }, L = (a, b, c, w, th = w * 0.42) => lockGeo(out, a, b, c, w, th); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // the fringe, swept a little to one side, longer towards the temples
  for (const az of [-0.92, -0.62, -0.33, -0.05, 0.24, 0.52, 0.8, 1.02]) { const side = Math.abs(az + 0.05), el = 0.2 - side * 0.42 - r() * 0.06; L(sp(az * 0.7, 1.12), sp(az * 0.95, 0.72, 1.26), sp(az + 0.1, el, 1.1), 0.062 + r() * 0.014, 0.024); }
  for (const s of [-1, 1]) { L(sp(s * 1.15, 0.85), sp(s * 1.3, 0.1, 1.22), new T.Vector3(s * 0.168, 1.775, 0.1), 0.05, 0.022); L(sp(s * 1.5, 0.9), sp(s * 1.55, 0.1, 1.2), new T.Vector3(s * 0.185, 1.83, 0.02), 0.06, 0.024); }
  // a second, shorter layer under the fringe so the brow reads as a full mass of hair, and one stray lock standing up on top
  for (const az of [-0.78, -0.48, -0.19, 0.1, 0.38, 0.66, 0.92]) L(sp(az * 0.7, 1.05), sp(az * 0.95, 0.78, 1.2), sp(az + 0.06, 0.36 - Math.abs(az) * 0.3, 1.06), 0.075, 0.02);
  if (style !== 'short' && style !== 'fringe') L(new T.Vector3(0, 2.12, 0.03), new T.Vector3(0.02, 2.27, 0.07), new T.Vector3(0.11, 2.2, 0.12), 0.034, 0.02);
  if (style === 'long' || style === 'twin' || style === 'ponytail' || style === 'wild') for (const s2 of [-1, 1]) { L(sp(s2 * 1.05, 0.8), new T.Vector3(s2 * 0.235, 1.86, 0.14), new T.Vector3(s2 * 0.15, 1.5, 0.15), 0.05, 0.02); L(sp(s2 * 1.25, 0.75), new T.Vector3(s2 * 0.25, 1.8, 0.08), new T.Vector3(s2 * 0.19, 1.58, 0.1), 0.04, 0.018); }
  for (const az of [-2.6, -1.9, -1.2, 1.2, 1.9, 2.6, 3.14]) L(new T.Vector3(Math.sin(az) * 0.03, 2.125, Math.cos(az) * 0.03 - 0.02), sp(az, 0.95, 1.16), sp(az + 0.15, 0.35, 1.1), 0.1, 0.03);
  const backs = [-1.95, -2.4, -2.85, 3.14, 2.85, 2.4, 1.95];
  if (style === 'spiky') {
    for (const az of [1.2, 1.75, 2.3, 2.85, -2.85, -2.3, -1.75, -1.2]) for (const el of [0.25, 0.85]) { const a = az + (r() - 0.5) * 0.3, root = sp(a, el, 0.9), o = root.clone().sub(HC).normalize(); L(root, root.clone().addScaledVector(o, 0.1).add(new T.Vector3(0, 0.05, 0)), root.clone().addScaledVector(o, 0.19 + r() * 0.05).add(new T.Vector3(0, -0.03 + el * 0.07, -0.03)), 0.085, 0.045); }
    for (const [x, z] of [[-0.07, 0.03], [0.06, -0.02], [0, -0.09], [0.02, 0.09]]) L(new T.Vector3(x, 2.1, z), new T.Vector3(x * 1.6, 2.22, z * 1.5), new T.Vector3(x * 2.4 + 0.02, 2.25 + r() * 0.03, z * 2.6), 0.075, 0.04);
    for (const az of backs) L(sp(az, 0.2), sp(az, -0.5, 1.2), sp(az, -0.95, 1.12), 0.08, 0.03);
  } else if (style === 'long') {
    for (const az of [-1.7, ...backs, 1.7]) { const x = Math.sin(az) * 0.19, z = Math.cos(az) * 0.2; L(sp(az, 0.55), sp(az, -0.45, 1.45), new T.Vector3(x * 0.95, 1.36 + r() * 0.07, z - 0.05), 0.105, 0.04); }
    for (const s of [-1, 1]) L(sp(s * 1.3, 0.7), sp(s * 1.4, -0.3, 1.25), new T.Vector3(s * 0.16, 1.5, 0.11), 0.055, 0.024);
  } else if (style === 'ponytail') {
    for (const az of backs) L(sp(az, 0.5), sp(az, 0.1, 1.2), sp(az * 0.6 + (az > 0 ? 1.25 : -1.25), 0.42, 1.0).setZ(-0.19), 0.085, 0.03);
    // the tail: a bundle of strands from one tie, full at the top, fanning a little and tapering to points at different lengths
    for (const [dx, dz, len, w] of [[0, 0, 0, 0.12], [-0.045, 0.01, 0.08, 0.085], [0.045, 0.01, 0.05, 0.085], [-0.02, -0.04, 0.12, 0.075], [0.025, -0.035, 0.1, 0.075], [0, 0.03, 0.16, 0.07]])
      L(new T.Vector3(dx * 0.4, 2.07, -0.15 + dz * 0.3), new T.Vector3(dx * 1.6, 2.17, -0.5 + dz), new T.Vector3(dx * 2.2 + (r() - 0.5) * 0.03, 1.5 + len, -0.36 + dz * 1.5), w, w * 0.7);
  } else if (style === 'twin') { // two long tails tied high at the sides, swinging out and down past the shoulders
    for (const az of backs) L(sp(az, 0.5), sp(az, -0.2, 1.2), sp(az, -0.75, 1.08), 0.09, 0.03);
    for (const s of [-1, 1]) { L(sp(s * 1.75, 0.72), new T.Vector3(s * 0.42, 2.06, -0.1), new T.Vector3(s * 0.33, 1.38, -0.04), 0.11, 0.08); L(sp(s * 1.9, 0.66), new T.Vector3(s * 0.46, 1.96, -0.16), new T.Vector3(s * 0.4, 1.5, -0.12), 0.075, 0.055); L(sp(s * 1.6, 0.7), new T.Vector3(s * 0.36, 2.0, 0.0), new T.Vector3(s * 0.27, 1.47, 0.04), 0.06, 0.045); }
  } else if (style === 'bob') { // a rounded bell to the jaw, the ends curling in
    for (const az of [-1.45, -1.7, ...backs, 1.7, 1.45]) { const x = Math.sin(az), z = Math.cos(az); L(sp(az, 0.6), sp(az, -0.25, 1.48), new T.Vector3(x * 0.15, 1.77 + r() * 0.02, z * 0.155 - 0.005), 0.115, 0.045); }
    for (const s of [-1, 1]) L(sp(s * 1.2, 0.75), sp(s * 1.3, -0.1, 1.36), new T.Vector3(s * 0.135, 1.75, 0.11), 0.075, 0.03);
  } else if (style === 'wild') { // a mane: long spikes thrown back off the crown, and hair down to the shoulder blades
    for (const az of [1.1, 1.6, 2.1, 2.6, 3.1, -2.6, -2.1, -1.6, -1.1]) for (const el of [0.2, 0.7, 1.1]) { const a = az + (r() - 0.5) * 0.35, root = sp(a, el, 0.9), o = root.clone().sub(HC).normalize(); L(root, root.clone().addScaledVector(o, 0.16).add(new T.Vector3(0, 0.06, -0.03)), root.clone().addScaledVector(o, 0.3 + r() * 0.08).add(new T.Vector3(0, -0.07 + el * 0.06, -0.1)), 0.09, 0.05); }
    for (const az of backs) { const x = Math.sin(az) * 0.2, z = Math.cos(az) * 0.2; L(sp(az, 0.3), sp(az, -0.5, 1.5), new T.Vector3(x * 1.1, 1.5 + r() * 0.1, z - 0.1), 0.1, 0.04); }
  } else if (style !== 'fringe') for (const az of backs) L(sp(az, 0.5), sp(az, -0.35, 1.22), sp(az, -0.9, 1.1), 0.095, 0.032);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out.pos, 3)); g.setAttribute('lockU', new T.Float32BufferAttribute(out.u, 1)); g.setIndex(out.idx); g.computeVertexNormals(); return (HAIRGEO[style] = g);
}
const PROC_HAIR = { spiky: 1, long: 1, short: 1, ponytail: 1, twin: 1, bob: 1, wild: 1 }, hairInk = inkMaterial(0.007, 0x241a26), lockInk = new T.MeshBasicMaterial({ color: 0x241a26, side: T.BackSide });
lockInk.onBeforeCompile = sh => { swayPatch(sh); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * 0.007;'); }; lockInk.customProgramCacheKey = () => 'lockink';
const HMAT = new Map();
function hairMat(color, tip) { // locks run darker at the root and melt into a second colour at the tip
  const key = color + tip; let m = HMAT.get(key); if (m) return m;
  // jet black reads as a hole in the picture: anime black hair is a deep ink blue that still shows its locks and shine
  const hc = C(color), hl = hc.r * 0.3 + hc.g * 0.59 + hc.b * 0.11; if (hl < 0.03) hc.lerp(C('#2a3052'), 0.7);
  m = new T.MeshToonMaterial({ color: hc, gradientMap: GRAD }); const tc = C(tip);
  m.onBeforeCompile = sh => { patchAnime(sh); swayPatch(sh); sh.uniforms.uTip = { value: tc };
    sh.vertexShader = 'attribute float lockU; varying float vLU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLU = lockU;');
    sh.fragmentShader = 'uniform vec3 uTip; varying float vLU;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n gHair = 1.0; diffuseColor.rgb *= mix(0.8, 1.04, smoothstep(0.0, 0.4, vLU)); diffuseColor.rgb = mix(diffuseColor.rgb, uTip, smoothstep(0.5, 1.0, vLU) * 0.62);'); };
  m.customProgramCacheKey = () => 'hairtip'; HMAT.set(key, m); return m;
}
function makeHair(ch, look, style) {
  const hc = look.hair || '#e8e8f0', tip = look.tip || hex(C(hc).lerp(C(look.accent || look.eye || '#8fd3ff'), 0.42).lerp(C('#ffffff'), 0.22));
  const g = hairGeo(PROC_HAIR[style] ? style : 'fringe'), m = new T.Mesh(g, hairMat(hc, tip)); m.castShadow = true; const ink = new T.Mesh(g, lockInk); ch.face.add(m, ink); ch.gear.hair = m; ch.gear.hairInk = ink;
}

const inkMat = inkMaterial(0.0085, 0x241a26), _d = new T.Vector3(), _up = new T.Vector3(0, 1, 0), _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion();
// look: { skin, hair, style, coat, trim, legs, boots, eye, face (0-7), scarf, cape, sword, height }
// guns and a bat, in the sword's frame: the grip in the fist, the barrel along +y (down the arm when aiming), the grip down -z
const _gm = {}; let GUNS = null; const GR = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('gr') || '0,3.1416,1.5708').split(',').map(Number); // the VRM hand's frame: barrel down the arm, grip down
function gunModels() {
  if (!GUNS) { const metal = animeMat('#2c313d', {}, 2), dark = animeMat('#1b1f28'), acc = animeMat('#6b7690', {}, 2), wood = animeMat('#8a5a3c'), vio = animeMat('#9a7cff', {}, 2), alu = animeMat('#c9d2e2', {}, 2), tape = animeMat('#2a2f40');
    const B = (w, h, d) => new T.BoxGeometry(w, h, d), C = (r1, r2, h, n = 8) => new T.CylinderGeometry(r1, r2, h, n);
    GUNS = { metal, dark, acc, wood, vio, alu, tape, B, C, flashMat: new T.MeshBasicMaterial({ color: 0xfff1e8, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }) }; }
  const { metal, dark, acc, wood, vio, alu, tape, B, C, flashMat } = GUNS, out = {};
  const part = (g, geo, m, x, y, z, rx = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o; };
  const flash = (g, y) => { const f = new T.Group(); for (let i = 0; i < 3; i++) { const p = new T.Mesh(_gm.fp ||= new T.PlaneGeometry(0.09, 0.2).translate(0, 0.1, 0), flashMat); p.rotation.y = i * Math.PI / 3; f.add(p); } f.position.y = y; f.visible = false; g.add(f); g.userData.muzzle = f; };
  { const g = new T.Group(); part(g, _gm.bat ||= C(0.036, 0.017, 0.68, 10).translate(0, 0.34, 0), alu, 0, 0.0, 0); part(g, _gm.batT ||= C(0.019, 0.019, 0.2, 8), tape, 0, 0, 0); part(g, _gm.batK ||= C(0.026, 0.026, 0.02, 10), tape, 0, -0.1, 0); part(g, _gm.batE ||= C(0.0362, 0.0362, 0.04, 10), vio, 0, 0.62, 0); out.bat = g; }
  { const g = new T.Group(); part(g, _gm.pS ||= B(0.032, 0.21, 0.042), metal, 0, 0.07, 0.034); part(g, _gm.pG ||= B(0.03, 0.05, 0.11), dark, 0, -0.012, -0.02, -0.25); part(g, _gm.pT ||= B(0.008, 0.04, 0.03), acc, 0, 0.03, -0.005); part(g, _gm.pM ||= B(0.034, 0.03, 0.01), vio, 0, 0.155, 0.056); flash(g, 0.18); out.pistol = g; }
  { const g = new T.Group(); part(g, _gm.sB ||= B(0.04, 0.3, 0.07), metal, 0, 0.09, 0.04); part(g, _gm.sBr ||= C(0.012, 0.012, 0.1, 6), dark, 0, 0.28, 0.05); part(g, _gm.sG ||= B(0.03, 0.05, 0.1), dark, 0, -0.01, -0.03, -0.2); part(g, _gm.sMag ||= B(0.026, 0.05, 0.16), acc, 0, 0.1, -0.06, 0.1); part(g, _gm.sSt ||= B(0.02, 0.16, 0.03), dark, 0, -0.12, 0.05); part(g, _gm.sR ||= B(0.042, 0.06, 0.012), vio, 0, 0.18, 0.08); flash(g, 0.33); out.smg = g; }
  { const g = new T.Group(); part(g, _gm.gBr ||= C(0.016, 0.016, 0.62, 8).translate(0, 0.31, 0), metal, 0, 0.0, 0.05); part(g, _gm.gTu ||= C(0.014, 0.014, 0.44, 8).translate(0, 0.22, 0), dark, 0, 0.0, 0.02); part(g, _gm.gPu ||= B(0.04, 0.14, 0.045), wood, 0, 0.26, 0.02); part(g, _gm.gRc ||= B(0.045, 0.16, 0.07), metal, 0, -0.02, 0.04); part(g, _gm.gSt ||= B(0.04, 0.3, 0.07), wood, 0, -0.22, 0.0, 0.18); flash(g, 0.64); out.shotgun = g; }
  { const g = new T.Group(); part(g, _gm.rRc ||= B(0.042, 0.34, 0.075), metal, 0, 0.06, 0.04); part(g, _gm.rBr ||= C(0.011, 0.011, 0.36, 6).translate(0, 0.18, 0), dark, 0, 0.23, 0.05); part(g, _gm.rHg ||= B(0.046, 0.2, 0.06), acc, 0, 0.3, 0.04); part(g, _gm.rMag ||= B(0.028, 0.06, 0.14), dark, 0, 0.09, -0.05, 0.25);
    part(g, _gm.rG ||= B(0.03, 0.05, 0.1), dark, 0, -0.04, -0.03, -0.2); part(g, _gm.rSt ||= B(0.04, 0.22, 0.08), metal, 0, -0.22, 0.03); part(g, _gm.rSc ||= C(0.016, 0.016, 0.12, 8), vio, 0, 0.08, 0.1); flash(g, 0.6); out.rifle = g; }
  for (const g of Object.values(out)) { g.rotation.order = 'ZYX'; g.rotation.set(GR[0], GR[1], GR[2]); g.traverse(o => { if (o.isMesh && o.material !== flashMat) o.castShadow = true; }); }
  return out;
}
// one weapon on its own, for icons: the same models the hero holds (the sword with a cool steel guard)
export function weaponModel(id, bladeCol = '#dfe9f5') {
  if(id==='luna'||id==='nova'){
    const g=new T.Group(),moon=id==='luna',h=moon ? .62 : .87;
    const add=(geo,col,y)=>{const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:col}));o.position.y=y;g.add(o);return o;};
    add(new T.CylinderGeometry(.022,.017,h+.1,8),'#6650a9',h*.5-.05);
    add(new T.TorusGeometry(.122,.022,7,20,moon?4.6:Math.PI*2),'#ffce63',h).rotation.z=.72;
    add(new T.OctahedronGeometry(moon ? .066 : .108),moon?'#76f7ff':'#ff73d4',h);
    if(!moon)for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const ray=add(new T.ConeGeometry(.043,.11,5),'#ffc755',h+.166*Math.cos(a));
      ray.position.x=.166*Math.sin(a);ray.rotation.z=-a;
    }
    return g;
  }
  if (id === 'blade') { const g = new T.Group(), steel = animeMat(bladeCol, {}, 2), dark = animeMat('#2a3148'), guardM = animeMat('#b9a6ff', {}, 2);
    const add = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y; g.add(o); return o; };
    add(new T.BoxGeometry(0.05, 0.82, 0.014), steel, 0.5); const tip = add(new T.ConeGeometry(0.025, 0.1, 4), steel, 0.96); tip.scale.z = 0.3; tip.rotation.y = Math.PI / 4;
    add(new T.BoxGeometry(0.22, 0.035, 0.045), guardM, 0.085); add(new T.CylinderGeometry(0.018, 0.018, 0.16, 8), dark, 0); add(new T.SphereGeometry(0.027, 10, 8), guardM, -0.09);
    const fuller = add(new T.BoxGeometry(0.012, 0.62, 0.016), animeMat('#9fb4d8', {}, 2), 0.46); fuller.position.z = 0.001; return g; }
  const g = gunModels()[id]; if (!g) return null; g.rotation.set(0, 0, 0); if (g.userData.muzzle) g.remove(g.userData.muzzle); return g;
}
const oneShots = new Set(['Jump_Start', 'Jump_Land', 'Punch_Jab', 'Hit_Chest', 'Spell_Simple_Shoot']);

// A passing pedestrian usually needs only idle and walk. Bind other clips
// on their first weighted frame, keeping the phase of an already running loop.
function action(ch, name) {
  if (ch.acts[name]) return ch.acts[name];
  const clip = TPL.clips[name];
  if (!clip) return null;
  const a = ch.mixer.clipAction(clip);
  if (oneShots.has(name)) {
    a.setLoop(T.LoopOnce, 1);
    a.clampWhenFinished = true;
    a.time = Math.min(ch.mixer.time, clip.duration);
  } else if (clip.duration > 0) {
    a.time = ch.mixer.time % clip.duration;
  }
  a.setEffectiveWeight(0).play();
  ch.acts[name] = a;
  return a;
}

// Fixed accessory shapes are identical across actors. Lazily create one
// buffer set per shape. Animated capes and coat tails still own their vertices.
const gearGeo = {};
export function makeCharacter(look = {}, poseOnly = false, lazyActions = false) {
  const root = new T.Group(), body = skClone(TPL.scene); root.add(body);
  let mesh = null; body.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const style = HAIR[look.style] ? look.style : STYLE_MAP[look.style] || 'spiky', fN = (look.face | 0) % 5;
  const want = [PROC_HAIR[style] ? HAIR.short : HAIR[style], look.band ? 24 : 0].filter(Boolean);
  const geo = geoFor(want), lo = MS.supported ? geoLo(want) : null;
  mesh.geometry = geo; mesh.material = bodyMaterial(look); mesh.castShadow = true; mesh.frustumCulled = false;
  const ink = new T.SkinnedMesh(geo, inkMat); ink.bind(mesh.skeleton, mesh.bindMatrix); ink.frustumCulled = false; mesh.parent.add(ink);
  // Even with frustum culling off, Three sorts a SkinnedMesh by its own
  // sphere. A null sphere skins every vertex on the CPU on first sight,
  // once for the body and again for the outline. Both share the same
  // authored sort center. Keep the spheres independent of the template.
  mesh.boundingSphere = geo.boundingSphere.clone();
  ink.boundingSphere = geo.boundingSphere.clone();
  const bones = {}; mesh.skeleton.bones.forEach(b => { bones[bk(b.name)] = b; });
  const k = (look.height || 1.78) / (TPL.height + 0.14); body.scale.setScalar(k);
  // proportions: a smaller head on longer legs (about six heads tall), slim hands and feet
  const LEG = look.leg || 1.13; bones['DEF-head'].scale.setScalar(look.head || 0.94);
  for (const sd of ['L', 'R']) { bones['DEF-thigh' + sd].scale.set(0.96, LEG, 0.96); bones['DEF-hand' + sd].scale.setScalar(0.86); bones['DEF-foot' + sd].scale.set(0.9 / 0.96, 0.9 / LEG, 0.9 / 0.96); bones['DEF-upper_arm' + sd].scale.set(0.94, 1.03, 0.94); }
  body.position.y = 0.96 * (LEG - 1) * k;
  const mixer = new T.AnimationMixer(body), acts = {};
  const ch = { root, body, mesh, bones, mixer, acts, cur: null, w: {}, look, gear: {}, blinkT: 2 + Math.random() * 3, swingT: 0, swingK: 0, t: Math.random() * 10 };
  if (!lazyActions) for (const name of Object.keys(TPL.clips)) action(ch, name);
  // Track only per-rig allocations at creation. Body and hair geometry,
  // face textures and toon materials are shared, as are some attachments.
  // Traversing the rig at removal would also catch borrowed scene objects.
  const owned = [mesh.skeleton, mesh.material];
  const own = resource => { owned.push(resource); return resource; };
  ch.dispose = (retainMaterial = null) => {
    for (const resource of owned) if (resource !== retainMaterial) resource.dispose();
    owned.length = 0;
  };
  ch.hairStyle = style;
  // A full-model studio portrait only needs this skeleton for retargeting.
  if (poseOnly) { ch.blinkT = Infinity; return ch; }
  const toon = (color, o = {}, kind = 0) => animeMat(color, o, kind);
  const hang = (bone, m) => { bones[bone].add(m); return m; };
  if (look.scarf) { // a scarf round the neck, its tail down the back
    const s = new T.Group(), m = toon(look.scarf, { side: T.DoubleSide });
    const ring = new T.Mesh((gearGeo.scarf ??= new T.TorusGeometry(0.105, 0.05, 8, 16)), m); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1.15, 0.8); s.add(ring);
    const tail = new T.Mesh((gearGeo.scarfTail ??= new T.BoxGeometry(0.09, 0.42, 0.03).translate(0, -0.21, 0)), m); tail.position.set(0.07, -0.02, -0.11); tail.rotation.x = 0.25; s.add(tail); ch.gear.tail = tail;
    s.position.y = 0.03; hang('DEF-neck', s); ch.gear.scarf = s;
  }
  if (look.cape) { // a short cape off the shoulders, in panels so it can sway
    const m = toon(look.cape, { side: T.DoubleSide }), cg = own(new T.PlaneGeometry(0.5, 0.8, 4, 6)); cg.translate(0, -0.4, 0);
    const cape = new T.Mesh(cg, m); cape.position.set(0, 0.16, -0.13); cape.rotation.x = 0.16; hang('DEF-spine003', cape); ch.gear.cape = cape; cape.castShadow = true;
  }
  if (look.sword !== false) { // a blade for the right hand
    const sw = new T.Group(), bladeG = new T.Group(), steel = toon(look.blade || '#dfe9f5', {}, 2), dark = toon('#2a3148'), gold = toon('#b9a6ff', {}, 2); sw.add(bladeG);
    const blade = new T.Mesh((gearGeo.blade ??= new T.BoxGeometry(0.045, 0.82, 0.012)), steel); blade.position.y = 0.5; bladeG.add(blade);
    const tip = new T.Mesh((gearGeo.tip ??= new T.ConeGeometry(0.0225, 0.09, 4)), steel); tip.position.y = 0.955; tip.scale.z = 0.3; tip.rotation.y = Math.PI / 4; bladeG.add(tip);
    const guard = new T.Mesh((gearGeo.guard ??= new T.BoxGeometry(0.2, 0.03, 0.04)), gold); guard.position.y = 0.085; bladeG.add(guard);
    const grip = new T.Mesh((gearGeo.grip ??= new T.CylinderGeometry(0.016, 0.016, 0.16, 6)), dark); bladeG.add(grip);
    const pom = new T.Mesh((gearGeo.pommel ??= new T.SphereGeometry(0.024, 6, 5)), gold); pom.position.y = -0.09; bladeG.add(pom);
    const edge = new T.Mesh((gearGeo.edge ??= new T.BoxGeometry(0.058, 0.84, 0.02)), own(inkMaterial(0, 0x161a2a))); edge.position.y = 0.5; bladeG.add(edge);
    // the rest of the hotbar, built only for the hero (look.arms): each hangs in the same hand and shows when held
    const weps = { blade: bladeG }; if (look.arms) for (const [k, g] of Object.entries(gunModels())) { g.visible = false; sw.add(g); weps[k] = g; }
    ch.wep = 'blade'; ch.setWep = id => {
      if(look.arms && !weps[id] && (id==='luna'||id==='nova')){weps[id]=weaponModel(id);sw.add(weps[id]);}
      if (id === ch.wep || !weps[id] && id !== 'fist') return; ch.wep = id; for (const [k, g] of Object.entries(weps)) g.visible = k === id; ch.muzzle = weps[id] && weps[id].userData.muzzle || null; };
    const SR = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('sr') || '').split(',').map(Number);
    sw.userData.rest = () => { sw.position.set(0, 0.09, 0.02); sw.rotation.set(SR.length === 3 ? SR[0] : 1.05, SR[1] || 0, SR.length === 3 ? SR[2] : -0.25); };
    sw.userData.rest(); hang('DEF-handR', sw); ch.gear.sword = sw;
  }
  ch.eyes = makeEyes(ch, look); makeHair(ch, look, style);
  if (look.modern) { // street gear instead of armour: headphones, a backpack or a cross-body bag, sometimes a cap
    const rest = new T.Group(); rest.applyMatrix4(TPL.hipsInv); bones['DEF-hips'].add(rest); const dark = toon('#23262f'), accM = toon(look.trim || '#3de8ff'), ink2 = own(inkMaterial(0.006, 0x1a1c26)), g = look.gear || 0;
    if (g === 1) { const band = new T.Mesh((gearGeo.headband ??= new T.TorusGeometry(0.205, 0.016, 6, 18, Math.PI)), dark); band.position.set(0, 1.95, -0.01); const cups = [-1, 1].map(sx => { const c = new T.Mesh((gearGeo.earCup ??= new T.CylinderGeometry(0.055, 0.055, 0.04, 12)), accM); c.rotation.z = Math.PI / 2; c.position.set(sx * 0.205, 1.93, -0.01); return c; }); ch.face.add(band, ...cups); }
    if (g === 2) { const pack = new T.Mesh((gearGeo.pack ??= new T.BoxGeometry(0.26, 0.3, 0.12)), toon(look.legs || '#2e3e5e')); pack.position.set(0, 1.42, -0.2); const pi = new T.Mesh(pack.geometry, ink2); pi.position.copy(pack.position); const fl = new T.Mesh((gearGeo.pocket ??= new T.BoxGeometry(0.2, 0.1, 0.02)), accM); fl.position.set(0, 1.36, -0.265); rest.add(pack, pi, fl);
      for (const sx of [-1, 1]) { const st = new T.Mesh((gearGeo.strap ??= new T.BoxGeometry(0.035, 0.32, 0.02)), dark); st.position.set(sx * 0.1, 1.48, 0.125); st.rotation.x = -0.12; rest.add(st); } }
    if (g === 3) { const bag = new T.Mesh((gearGeo.bag ??= new T.BoxGeometry(0.15, 0.11, 0.05)), accM); bag.position.set(0.17, 1.14, 0.1); bag.rotation.y = 0.7; const bi = new T.Mesh(bag.geometry, ink2); bi.position.copy(bag.position); bi.rotation.copy(bag.rotation);
      const strap = new T.Mesh((gearGeo.sling ??= new T.BoxGeometry(0.03, 0.62, 0.015)), dark); strap.position.set(0.02, 1.4, 0.128); strap.rotation.z = 0.62; rest.add(bag, bi, strap); }
    if (look.cap) { const cap = new T.Mesh((gearGeo.cap ??= new T.SphereGeometry(0.215, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)), toon(look.cap)); cap.position.set(0, 2.0, -0.01); cap.scale.set(1.02, 0.72, 1.05); const brim = new T.Mesh((gearGeo.brim ??= new T.CylinderGeometry(0.16, 0.16, 0.018, 14, 1, false, -Math.PI / 2, Math.PI)), toon(look.cap)); brim.position.set(0, 2.02, 0.12); brim.scale.z = 1.3; ch.face.add(cap, brim); }
  } else { // jewellery and armour: the little asymmetric pieces that make an outfit read as designed
    const acc = look.accent || look.eye || '#3a7be0', gold = toon('#cfc4ff', {}, 2), trimM = toon(look.trim || '#c23b3b'), gemM = own(new T.MeshBasicMaterial({ color: C(acc).lerp(C('#ffffff'), 0.25) })), ink2 = own(inkMaterial(0.006, 0x241a26));
    const rest = new T.Group(); rest.applyMatrix4(TPL.hipsInv); bones['DEF-hips'].add(rest);
    // a glowing gem in a gold ring at the hip, on a short chain
    const gem = new T.Group(); const ring = new T.Mesh((gearGeo.ring ??= new T.TorusGeometry(0.034, 0.009, 6, 14)), gold); const core = new T.Mesh((gearGeo.gem ??= new T.OctahedronGeometry(0.026, 0)), gemM); core.scale.z = 0.6; gem.add(ring, core, new T.Mesh(ring.geometry, ink2));
    gem.position.set(0.155, 1.075, 0.115); gem.rotation.set(0.1, 0.75, 0); rest.add(gem); ch.gear.gem = core;
    // a pouch on the other hip
    const pouch = new T.Mesh((gearGeo.pouch ??= new T.BoxGeometry(0.07, 0.075, 0.04)), toon(look.belt || '#5a3c24')); pouch.position.set(-0.17, 1.09, 0.06); pouch.rotation.y = -0.9; { const pi = new T.Mesh(pouch.geometry, ink2); pi.position.copy(pouch.position); pi.rotation.copy(pouch.rotation); rest.add(pouch, pi); }
    const flap = new T.Mesh((gearGeo.flap ??= new T.BoxGeometry(0.074, 0.03, 0.044)), gold); flap.position.set(-0.17, 1.118, 0.06); flap.rotation.y = -0.9; rest.add(flap);
    // one pauldron, on the left shoulder: two layered plates edged in gold
    const sh = new T.Group(), plate = (gearGeo.shoulder ??= new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52));
    for (const [r2, y2, mat] of [[0.098, 0, trimM], [0.104, -0.006, gold], [0.078, 0.022, trimM]]) { const pm = new T.Mesh(plate, mat); pm.scale.set(r2, r2 * (mat === gold ? 0.5 : 0.62), r2 * 0.95); pm.position.y = y2; sh.add(pm); }
    const stud = new T.Mesh((gearGeo.stud ??= new T.SphereGeometry(0.016, 8, 6)), gemM); stud.position.y = 0.07; sh.add(stud);
    const shHold = new T.Group(); shHold.applyMatrix4(new T.Matrix4().copy(TPL.armInv)); bones['DEF-upper_armL'].add(shHold); sh.position.set(0.225, 1.625, -0.065); sh.rotation.z = -0.5; shHold.add(sh);
    // in the hair: a star pin, or ribbons where the tails are tied
    if (style === 'twin') for (const s2 of [-1, 1]) { const bow = new T.Group(); for (const q of [-1, 1]) { const w = new T.Mesh((gearGeo.ribbon ??= new T.ConeGeometry(0.04, 0.085, 4)), toon(acc, { side: T.DoubleSide })); w.rotation.z = q * Math.PI / 2; w.position.x = q * 0.04; w.scale.z = 0.4; bow.add(w); } bow.add(new T.Mesh((gearGeo.knot ??= new T.SphereGeometry(0.016, 6, 5)), gold)); bow.position.set(s2 * 0.2, 2.1, -0.07); bow.rotation.y = s2 * 1.2; ch.face.add(bow); }
    else if (look.pin !== false) { const pin = new T.Mesh((gearGeo.pin ??= new T.OctahedronGeometry(0.034, 0)), gold); pin.scale.set(1, 1, 0.4); pin.position.set(0.16, 2.02, 0.13); pin.rotation.set(0, 0.9, 0.5); const pg = new T.Mesh((gearGeo.inset ??= new T.OctahedronGeometry(0.014, 0)), gemM); pg.position.copy(pin.position).add(new T.Vector3(0.008, 0, 0.012)); ch.face.add(pin, pg); }
  }
  if (look.tails !== false && !look.modern) { // the coat's skirts: open at the front, flaring to the knee, trimmed at the hem; they stream back as you run
    const AZ = 16, YS = 12, pos = [], col = [], idx = [], cg2 = C('#cfc4ff'), cc = C(look.coat || '#1d2740'), ct = C(look.trim || '#c23b3b'), cd = cc.clone().multiplyScalar(0.8);
    for (let i = 0; i <= AZ; i++) { const az = 0.42 + (i / AZ) * (Math.PI * 2 - 0.84); for (let j = 0; j <= YS; j++) { const d = j / YS, fl = 1.02 + d * 0.42 + Math.sin(az * 4) * 0.03 * d; pos.push(Math.sin(az) * 0.215 * fl, 1.125 - d * (0.5 + 0.06 * Math.cos(az)), -0.01 + Math.cos(az) * 0.135 * fl); const c = j === YS ? ct : j === YS - 1 ? cg2 : (i % 4 === 0 ? cd : cc); col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < AZ; i++) for (let j = 0; j < YS; j++) { const a = i * (YS + 1) + j, b = a + YS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const tails = new T.Mesh(g, animeMat('#ffffff', { vertexColors: true, side: T.DoubleSide })); tails.castShadow = true; tails.userData.base = Float32Array.from(pos);
    const hold = new T.Group(); hold.applyMatrix4(TPL.hipsInv); hold.add(tails, new T.Mesh(g, hairInk)); bones['DEF-hips'].add(hold); ch.gear.tails = tails;
  }
  ch.setEyes = shutNow => { for (const e of ch.eyes) e.material = shutNow ? e.userData.shut : e.userData.open; };
  ch.lodLo = false; const hair = ch.gear.hair, hairHi = hair && hair.geometry, hairLo = hair && MS.supported ? loGeo(hairHi) : null;
  ch.lod = far => { if (far === ch.lodLo) return; ch.lodLo = far; if (lo) mesh.geometry = ink.geometry = far ? lo : geo; if (hairLo) hair.geometry = far ? hairLo : hairHi; if (ch.gear.hairInk) ch.gear.hairInk.visible = !far; };
  return ch;
}

const POSES = ['Idle_Loop','Idle_Talking_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop',
  'Jump_Loop','Dance_Loop','Spell_Simple_Shoot','Crouch_Idle_Loop'];

// pick the clips for a state and blend towards them. state: { speed (world units / s), air, crouch, talk, dance }
export function animate(ch, dt, st = {}) {
  // At most two ground clips contribute to a pose. Keep the blend local
  // without allocating a differently shaped target object for every actor.
  const sp = st.speed || 0;
  let base='Idle_Loop', next=null, blend=0, jumpWeight=0;
  if (st.cast) base='Spell_Simple_Shoot';
  else if (st.crouch) base='Crouch_Idle_Loop';
  else if (st.dance) base='Dance_Loop';
  else if (sp < .25) { if (st.talk) base='Idle_Talking_Loop'; }
  else if (sp < 2.2) { next='Walk_Loop'; blend=Math.min(1,sp/1.6); }
  else if (sp < 5.2) { base='Walk_Loop'; next='Jog_Fwd_Loop'; blend=Math.min(1,(sp-2.2)/2); }
  else { base='Jog_Fwd_Loop'; next='Sprint_Loop'; blend=Math.min(1,(sp-5.2)/2); }
  // Sample the airborne pose against the actual jump arc. The simulation
  // owns height and landing, including short automatic obstacle hops.
  const jumping=st.air && !st.cast && !st.crouch && !st.dance && action(ch, 'Jump_Loop');
  if (jumping) {
    const phase=st.jumpPhase ?? .5, clip=ch.acts.Jump_Loop;
    clip.timeScale=0;
    clip.time=(.1+.75*phase)*clip.getClip().duration;
    const u=Math.min(1,(1-phase)*4);
    jumpWeight=u*u*(3-2*u);
  }
  const rate=jumping || ch.w.Jump_Loop>.001 ? 25 : sp>.25 ? 11 : 8;
  const r = ch.poseReady ? 1-Math.exp(-dt*rate) : 1;
  ch.poseReady=true;
  const pw = ch.punchT > 0 ? Math.min(1, ch.punchT * 5, (0.42 - ch.punchT) * 12) : 0; if (ch.punchT > 0) { ch.punchT -= dt; ch.acts.Punch_Jab.setEffectiveWeight(pw); } else if (ch.punchT > -1 && ch.acts.Punch_Jab) { ch.acts.Punch_Jab.setEffectiveWeight(0); ch.punchT = -1; }
  const baseWeight=(1-blend)*(1-jumpWeight), nextWeight=blend*(1-jumpWeight);
  for (const n of POSES) {
    const from=ch.w[n] || 0;
    const target=n===base ? baseWeight : n===next ? nextWeight : n==='Jump_Loop' ? jumpWeight : 0;
    if (!from && !target) continue;
    const a=action(ch,n);
    if (!a) continue;
    const w=from+(target-from)*r;
    // Exact zero lets Three skip the tracks of clips that finished fading.
    ch.w[n]=Math.abs(w-target)<.0005 ? target : w;
    // We own the fades here. The mixer still advances stable clips.
    const weight=ch.w[n]*(1-pw);
    if (a.weight!==weight) a.setEffectiveWeight(weight);
  }
  // All three clips start at left-foot contact. Blend cadence in cycles
  // per second, then sample the same stride phase through speed changes.
  const walk=ch.acts.Walk_Loop, jog=ch.acts.Jog_Fwd_Loop, sprint=ch.acts.Sprint_Loop;
  const walkW=ch.w.Walk_Loop || 0, jogW=ch.w.Jog_Fwd_Loop || 0, sprintW=ch.w.Sprint_Loop || 0;
  const moving=walkW+jogW+sprintW;
  if (moving>.001) {
    const wd=TPL.clips.Walk_Loop?.duration || 1, jd=TPL.clips.Jog_Fwd_Loop?.duration || 1,
          sd=TPL.clips.Sprint_Loop?.duration || 1;
    const rate=(walkW*Math.max(.6,Math.min(1.6,sp/1.5))/wd +
                jogW*Math.max(.7,Math.min(1.5,sp/3.8))/jd +
                sprintW*Math.max(.8,Math.min(1.45,sp/7))/sd)/moving;
    const phase=ch.stridePhase ?? (ch.t%1);
    if (walk) { walk.time=phase*wd; walk.timeScale=rate*wd; }
    if (jog) { jog.time=phase*jd; jog.timeScale=rate*jd; }
    if (sprint) { sprint.time=phase*sd; sprint.timeScale=rate*sd; }
    ch.stridePhase=(phase+dt*rate)%1;
  }
  // Remove our last additive pose before the mixer runs, even for unkeyed bones.
  const head=ch.bones['DEF-head'];
  if(ch.neutralHead) head.quaternion.copy(ch.neutralHead);
  ch.mixer.update(dt); ch.t += dt;
  if(head) {
    (ch.neutralHead ||= new T.Quaternion()).copy(head.quaternion);
    const idle=!st.gentle && !st.air && !st.aim && !st.cast && !st.dance && !st.crouch && !(ch.swingT>0 || ch.punchT>0);
    const rest=(idle?Math.max(0,1-sp/1.3):0);
    ch.restWeight=(ch.restWeight||0)+(rest-(ch.restWeight||0))*r;
    // Listener keeps eye contact and occasionally dips their chin. Ease in
    // and out independently of the speaker's talking clip.
    if (st.listening || ch.listenWeight) {
      const target=st.listening && idle ? 1 : 0;
      const w=ch.listenWeight || 0;
      ch.listenWeight=w+(target-w)*r;
      if (ch.listenWeight<.001 && !target) ch.listenWeight=0;
    }
    const t=ch.t;
    let nod=st.talk ? .06*Math.sin(5*t)*(.5+.5*Math.cos(2*t)):.018*Math.sin(2*t);
    let glance=st.talk ? .035*Math.sin(t):.17*Math.sin(.72*t)*Math.pow(.5+.5*Math.sin(1.14*t),3);
    if (ch.listenWeight) {
      const beat=Math.max(0,Math.sin(t*2.6));
      nod+=(.095*beat*beat*beat*beat-nod)*ch.listenWeight;
      glance*=1-ch.listenWeight;
    }
    // The deck runs across the stance. Look along the leading shoulder.
    const gaze=st.skating ? -1.02 + (st.gentle?0:st.skating.lean*.16) : glance*ch.restWeight;
    head.quaternion.multiply(_q1.setFromAxisAngle(_up,gaze));
    head.quaternion.multiply(_q1.setFromAxisAngle(_d.set(1,0,0),nod*ch.restWeight));
  }
  if(st.skating){
    const board=st.skating;
    const balance=board.air?1:Math.max(board.manual,Math.min(1,board.v/190));
    ch.root.updateWorldMatrix(true,false);
    const facing=ch.root.getWorldQuaternion(_q3);
    for(let sign=-1;sign<=1;sign+=2){
      const arm=ch.bones[sign>0?'DEF-upper_armR':'DEF-upper_armL'];
      if(!arm)continue;
      arm.parent.updateWorldMatrix(true,false);
      _d.set(-sign,-1.1+balance*.9,.22+(st.gentle?0:board.lean*sign*.38)).normalize().applyQuaternion(facing);
      _q2.setFromUnitVectors(_up,_d);
      arm.parent.getWorldQuaternion(_q1).invert().multiply(_q2);
      arm.quaternion.slerp(_q1,.32+.6*balance);
    }
  }
  HAIR_T.value = performance.now() / 1000;
  // a sword swing laid over the clip: the right arm and the blade reach out as one line and sweep an arc across the front
  // of the body, high on one side to low on the other. Aimed in world space, so it reads the same whatever clip is playing.
  const sw = ch.gear.sword;
  if (ch.swingT > 0) {
    ch.swingT -= dt; const u = 1 - Math.max(0, ch.swingT) / ch.swingD, s = ch.swingDir || 1, B = ch.bones;
    const w = u < 0.18 ? u / 0.18 : u > 0.72 ? Math.max(0, (1 - u) / 0.28) : 1, k = u < 0.18 ? 0 : u > 0.6 ? 1 : (u - 0.18) / 0.42, e = k * k * (3 - 2 * k);
    const ph = (s > 0 ? 2.1 - e * 3.0 : -0.9 + e * 3.0), hy = s > 0 ? 0.55 - e * 0.85 : -0.3 + e * 0.8;
    ch.root.updateWorldMatrix(true, false); const arm = B['DEF-upper_armR']; arm.parent.updateWorldMatrix(true, false);
    _d.set(-Math.sin(ph), hy, Math.cos(ph)).normalize().applyQuaternion(ch.root.getWorldQuaternion(_q1));
    _q2.setFromUnitVectors(_up, _d); arm.parent.getWorldQuaternion(_q1).invert().multiply(_q2);
    arm.quaternion.slerp(_q1, w); B['DEF-forearmR'].quaternion.slerp(_q2.identity(), w * 0.85); if (B['DEF-handR']) B['DEF-handR'].quaternion.slerp(_q2, w);
    B['DEF-spine002'].quaternion.multiply(_q2.setFromAxisAngle(_up, s * (e - 0.4) * 0.7 * w));
    if (sw) { sw.userData.rest(); sw.quaternion.slerp(_q2.identity(), w); }
  } else if (sw && ch.swingT > -1) { sw.userData.rest(); ch.swingT = -1; }
  // a gun held up: the right arm points straight ahead, two-handed guns bring the left hand to the barrel, and a shot kicks both up a touch
  const aimW = ch.aimW = (ch.aimW || 0) + ((st.aim ? 1 : 0) - (ch.aimW || 0)) * Math.min(1, dt * 14);
  if (aimW > 0.01 && !(ch.swingT > 0)) { const B = ch.bones; ch.root.updateWorldMatrix(true, false); const rq = ch.root.getWorldQuaternion(_q3);
    const aimArm = (sd, x, y, w) => { const arm = B['DEF-upper_arm' + sd]; if (!arm) return; arm.parent.updateWorldMatrix(true, false); _d.set(x, y, 1).normalize().applyQuaternion(rq); _q2.setFromUnitVectors(_up, _d); arm.parent.getWorldQuaternion(_q1).invert().multiply(_q2); arm.quaternion.slerp(_q1, w); B['DEF-forearm' + sd].quaternion.slerp(_q2.identity(), w * 0.9); if (B['DEF-hand' + sd]) B['DEF-hand' + sd].quaternion.slerp(_q2.identity(), w); };
    const kick = st.recoil ? 0.16 : 0; aimArm('R', AIM[0], AIM[1] + kick, aimW); if (st.aim === 2) aimArm('L', AIM[2], AIM[3] + kick, aimW * 0.9);
    if (sw) { sw.userData.rest(); sw.quaternion.slerp(_q2.identity(), aimW); } }
  
  if (ch.gear.cape) { const pa = ch.gear.cape.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const y = -pa.getY(i); pa.setZ(i, -y * (0.12 + Math.min(0.6, sp * 0.1)) + Math.sin(ch.t * 3 + y * 5 + pa.getX(i) * 3) * 0.035 * y * (1 + sp * 0.3)); } pa.needsUpdate = true; ch.gear.cape.geometry.computeVertexNormals(); }
  if (ch.gear.tails && (sp > 0.05 || ch.tailsMoved || (ch.tailF = (ch.tailF | 0) + 1) % 3 === 0)) { const g = ch.gear.tails.geometry, pa = g.attributes.position.array, b = ch.gear.tails.userData.base, back = Math.min(0.22, sp * 0.034);
    for (let i = 0; i < pa.length; i += 3) { const d = (1.125 - b[i + 1]) * 2, w = Math.sin(ch.t * (2.2 + sp * 0.8) + b[i] * 9 + b[i + 2] * 7) * (0.012 + Math.min(0.03, sp * 0.006)) * d; pa[i] = b[i] * (1 + w); pa[i + 2] = b[i + 2] * (1 + w) - d * d * back; pa[i + 1] = b[i + 1] + d * d * back * 0.35; }
    g.attributes.position.needsUpdate = true; ch.tailsMoved = sp > 0.05; }
  if (ch.gear.tail) ch.gear.tail.rotation.x = 0.25 + Math.min(0.9, sp * 0.16) + Math.sin(ch.t * 4) * 0.08;
  if (st.talk || ch.speech) animateMouth(ch, dt, st.talk && !st.gentle);
  if ((ch.blinkT -= dt) < 0) { ch.setEyes(ch.blinkT > -0.12); if (ch.blinkT < -0.12) ch.blinkT = 2 + Math.random() * 4; }
}
const AIM = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('aim') || '0.06,-0.04,-0.32,-0.1').split(',').map(Number); // arm directions (x, y) for right and left, in the body's frame
export function punch(ch) { const a = action(ch, 'Punch_Jab'); if (!a) { swing(ch, 0.22, 1); return; } a.reset(); a.timeScale = 1.6; a.play(); ch.punchT = 0.42; }
export function swing(ch, dur = 0.32, dir = 1) { ch.swingT = ch.swingD = dur; ch.swingDir = dir; }
