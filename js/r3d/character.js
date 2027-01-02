import {forms,sequence} from '../eclipse/boxing.js';
import {replyGap} from '../eclipse/thread.js';
import {palmLocal} from './grip.js';
import {reach,plant,foldLeg,fist,cutPose,startCut,carryPose,support,shoulderGun,dashPose,hookPose,swimPose,downPose,stancePose,bracePose,heedPose,landingPose,twistHips,aerialPose,HILT,hiltLocal,bowPose,BOW_GRIP,HILT_L,restShoulder} from './pose.js';
import {registrarHat,bramCap,pellFrames,nettleComb} from './registrar.js';
import {oathBlade} from './oath.js';
import {loadKnight,knightMaterial} from './knight.js';
import {ages} from '../eclipse/growth.js';
// Eclipse cast with Quaternius CC0 motion clips.
// All ages, saved looks and villagers use the same sculpted cast.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
const bk = n => n.replace(/[.\[\]:/]/g, '');
let TPL = null, loading = null;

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

// Set by the renderer for the outdoor draw only, never portraits or inserts.
export const MOONLIT = { value: 0 };
export const SCENIC = { value: 0 };
// Anime shading: two crisp tones instead of a soft ramp, with the shaded side tinted (cool for cloth, warm for skin)
// rather than just darkened; a thin rim of light on the sunward edge; a band of shine on hair; faces lit almost flat so
// no blotchy nose and chin shadows. Sun, sky light, shadow maps, lamps and fog all still apply.
// anything closer to the lens than uCamFade dithers away (Genshin-style), so poles, signs and passers-by never wall off the shot.
// The renderer keeps uCamFade short of the hero, so they never fade themselves
export const CAMFADE = { value: 0 }; export const CAMFADE_B = { value: 0 };
export const COMPANION_FADE = { value: 0 };
export const CAMHERO = { value: new T.Vector3(0, 0, -3) }; // the hero in view space: the fade follows the line from the lens to them
const CF_GLSL = 'if (uCamFade > 0.0) { float cfD = length(vViewPosition); vec3 cfP = -vViewPosition; float cfR = length(cfP - uCamHero * clamp(dot(cfP, uCamHero) / max(dot(uCamHero, uCamHero), 0.0001), 0.0, 1.0)), cfN = min(uCamFade, 1.5); /* a soft-edged window along the line from the lens to the hero, and a short fade for anything right against the lens */ float cfH = dot(cfP - uCamHero, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); /* what lies at the feet of the hero (paths, planks, low grass) is never in the way */ float cfK = min(max(max(smoothstep(uCamFade * 0.86, uCamFade, cfD), smoothstep(0.34, 0.78, cfR)), 1.0 - smoothstep(-0.36, -0.2, cfH)), smoothstep(cfN * 0.55, cfN, cfD)); if (cfK < 0.999 && cfK < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard; }';
// the same window for plain props (set-pieces loaded from files), which have no anime shading of their own
export function patchFade(sh) { sh.uniforms.uCamFade = CAMFADE; sh.uniforms.uCamHero = CAMHERO; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCamFade; uniform vec3 uCamHero;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n ' + CF_GLSL); }
// Test the actual visible trunk or leaf, independent of model height and LOD.
// View-space depth follows the rider even when the camera is off-centre.
// Keep the shadow pass intact and feather the edges with screen-space dither.
export const TREE_FOCUS = { value: new T.Vector3() };
export const TREE_VERTICAL = { value: 1 };
const TREE_FADE = `
  float heroDepth = -uCamHero.z;
  if (heroDepth > 0.0 && vViewPosition.z < heroDepth + 0.3) {
    float depth = vViewPosition.z;
    vec2 delta = vViewPosition.xy + uCamHero.xy * (depth / heroDepth);
    delta.y *= uTreeVertical;
    float radius = max(1.45, depth * 0.24);
    float edge = smoothstep(radius, radius + 0.55, length(delta));
    float lens = smoothstep(1.3, 2.25, depth);
    float visibility = max(min(edge, lens), smoothstep(heroDepth, heroDepth + 0.3, depth));
    if (visibility < 1.0 && visibility <= fract(52.9829189 *
        fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
  }
`;
// The valley firs use a snow-covered Lambert material instead of the kit.
export function patchValleyTrees(sh) {
  sh.uniforms.uCamHero = TREE_FOCUS;
  sh.uniforms.uTreeVertical = TREE_VERTICAL;
  const varying = 'varying vec3 vFirView;\n';
  sh.vertexShader = varying + sh.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n vFirView = -mvPosition.xyz;');
  sh.fragmentShader = varying + 'uniform float uTreeVertical; uniform vec3 uCamHero;\n' + sh.fragmentShader.replace(
    '#include <clipping_planes_fragment>',
    '#include <clipping_planes_fragment>\n' + TREE_FADE.replaceAll('vViewPosition', 'vFirView'));
}
export function patchAnime(sh, body, tree = false) {
  if(tree){
    sh.uniforms.uTreeVertical = TREE_VERTICAL;
    sh.fragmentShader = 'uniform float uTreeVertical;\n' + sh.fragmentShader;
  }
  sh.uniforms.uMoonlit = MOONLIT;
  if(body){
    sh.uniforms.uScenic=SCENIC;
    sh.fragmentShader='uniform float uScenic;\n'+sh.fragmentShader;
  }
  sh.uniforms.uCamFade = body ? CAMFADE_B : CAMFADE; /* people keep a wider margin than props, so the hero's own cloak never thins */ sh.uniforms.uCamHero = tree ? TREE_FOCUS : CAMHERO;
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nfloat gSkin = 0.0, gHair = 0.0, gMetal = 0.0;\nuniform float uMoonlit;\nuniform float uCamFade; uniform vec3 uCamHero;')
    .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n ' + (tree ? TREE_FADE : CF_GLSL))
    .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
    .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', `
  vec3 aBase = diffuseColor.rgb, aV = normalize(vViewPosition), aN = normal;
  #if NUM_DIR_LIGHTS > 0
    vec3 aL = directionalLights[0].direction, aLc = directionalLights[0].color;
  #else
    vec3 aL = vec3(0.0, 1.0, 0.0), aLc = vec3(0.0);
  #endif
  if (gSkin > 1.5) aN = normalize(vec3(aN.x, aN.y * 0.54, aN.z + 0.18));
  float aNdl = dot(aN, aL), aSh = getShadowMask(), aLit = smoothstep(-0.19, 0.32, aNdl + (gSkin > 1.5 ? 0.13 : 0.0)) * mix(1.0, smoothstep(0.13, 0.87, aSh), gSkin > 1.5 ? 0.55 : 1.0);
  // Roll the half-light into the sunlit planes. Keep the shadow hook
  // above intact for translucent foliage and the procedural tree fallback.
  aLit *= .79 + .21 * max(0., aNdl);
  vec3 aSun = aLc * aBase * RECIPROCAL_PI, aTint = gSkin > 0.5 ? vec3(0.98, 0.66, 0.62) : mix(vec3(0.62, 0.58, 0.86), aBase / max(max(aBase.r, max(aBase.g, aBase.b)), 0.05), 0.35);
  vec3 outgoingLight = reflectedLight.indirectDiffuse * 1.12 + aSun * mix(aTint * 0.38, vec3(1.0), aLit) + max(reflectedLight.directDiffuse - aSun, 0.0) + totalEmissiveRadiance;
  // Skin and hair roll off after the rim light, using one scale for RGB.
  if (gHair < 0.5 && gSkin < 0.5) outgoingLight = mix(outgoingLight, min(outgoingLight, vec3(0.97)), 0.8);
  float edge = 1.0 - clamp(dot(normal, aV), 0.0, 1.0);
  float rim = edge * edge * edge;
  float sunSide = smoothstep(-0.15, 0.5, dot(normal, aL));
  outgoingLight += aLc * (0.1 + 0.25 * aBase) * smoothstep(0.29, 0.82, rim * sunSide) * aSh * RECIPROCAL_PI;
  outgoingLight += mix(vec3(0.55, 0.7, 1.0), aBase, 0.3) * smoothstep(0.32, 0.84, rim * (1.0 - sunSide)) * 0.13 * (0.48 + 0.52 * max(dot(normal, viewMatrix[1].xyz), 0.0));
  // A silver edge on the moon side separates figures and trunks from the dusk.
  outgoingLight += vec3(0.30, 0.48, 0.90) * (0.095 * uMoonlit * aSh * smoothstep(0.22, 0.78, rim) * sunSide);
${body ? `  // People only: a warm sunward and cool shaded edge against foliage. Skin keeps its own colour.
  float aEdge = uScenic * smoothstep(0.12, 0.62, edge * edge) * (1.0 - step(0.5, gSkin));
  outgoingLight += mix(vec3(0.09, 0.17, 0.34), vec3(0.27, 0.18, 0.07) * aSh, sunSide) * aEdge;
` : ''}  if (gHair > 0.5 || gMetal > 0.5) {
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
  m.onBeforeCompile = sh => { patchAnime(sh, 1); if (kind === 1) swayPatch(sh); if (kind) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n ${kind === 1 ? 'gHair' : 'gMetal'} = 1.0;`); };
  m.customProgramCacheKey = () => 'anime' + kind; AMAT.set(key, m); return m;
}

export function loadCharacters(base = 'models/') {
  if (TPL) return Promise.resolve(TPL);
  if (loading) return loading;
  const rig=()=>new GLTFLoader().loadAsync(base + 'eclipse/growth.glb');
  loading = Promise.all([
    rig().catch(rig),
    loadKnight(base)
  ]).then(([gb,knight]) => (TPL = {...template(gb),knight}))
    .catch(error=>{loading=null;throw error;});
  return loading;
}

function template(gb) {
  const scene = gb.scene; scene.updateMatrixWorld(true);
  let mesh = null; scene.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const bb={}, legK=1.16;
  scene.traverse(o=>{if(o.isBone)bb[bk(o.name)]=o});
  const clips = {};
  /* Hip heights (the third value: the armature is z-up) are kept relative to the clip's first frame, so a clip that starts crouched would lose its drop.
     The crouch clips measure height from the standing idle instead. */
  const idleHips=gb.animations.find(c=>c.name==='Idle_Loop')?.tracks.find(t=>/DEF-hips\.position$/.test(t.name));
  for (const c of gb.animations) {
    const tracks = [];
    for (const tr of c.tracks) {
      const [node, prop] = [tr.name.slice(0, tr.name.lastIndexOf('.')), tr.name.slice(tr.name.lastIndexOf('.') + 1)];
      if (prop === 'quaternion') tracks.push(tr.clone());
      else if (prop === 'position' && /DEF-hips$/.test(node)) { const k = tr.clone(), v = k.values, low = /^Crouch/.test(c.name) && idleHips, r0 = [v[0], v[1], low ? idleHips.values[2] : v[2]], h = bb['DEF-hips'].position, kz = low ? 1.3 * h.z / idleHips.values[2] : 1; /* deeper than the source: these legs are longer (legK) */
        for (let i = 0; i < v.length; i += 3) { v[i] = h.x + (v[i] - r0[0]); v[i + 1] = h.y + (v[i + 1] - r0[1]) * legK; v[i + 2] = h.z + (v[i + 2] - r0[2]) * kz; } tracks.push(k); }
    }
    clips[c.name] = new T.AnimationClip(c.name, c.duration, tracks);
  }

  const headInv = bb['DEF-head'].matrixWorld.clone().invert();

  return {scene, mesh, clips, height:2.12, headInv};
}

const suits = [
  null,
  ['short','#d2dfec','#142842','#27778a','#77f3fc','#e5bc9e',2],
  ['bob','#242344','#172348','#28729c','#5cd2fd','#c48769',0],
  ['ponytail','#aa3922','#55252c','#ce4226','#ffb54b','#efaf81',1],
  ['long','#c5aadf','#301c4b','#8b4299','#da83fb','#efc7bd',0],
  ['braids','#c1813a','#193b36','#518465','#99db85','#985738',4],
  ['short','#29172a','#281c30','#a41733','#ff6250','#e4a688',2]
].map(s=>s && ({style:s[0],hair:s[1],coat:s[2],trim:s[3],eye:s[4],accent:s[4],
  skin:s[5],face:s[6],legs:'#211e29',boots:'#382327',glove:'#301c22',belt:'#70412a',tails:false}));
const _d = new T.Vector3(), _up = new T.Vector3(0, 1, 0), _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion();
// guns and a bat, in the sword's frame: the grip in the fist, the barrel along +y (down the arm when aiming), the grip down -z
const _gm = {}; let GUNS = null; const GR = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('gr') || '0,3.1416,1.5708').split(',').map(Number); // the hand frame: barrel down the arm, grip down
function gunModels() {
  if (!GUNS) { const metal = animeMat('#2c313d', {}, 2), dark = animeMat('#1b1f28'), acc = animeMat('#6b7690', {}, 2), wood = animeMat('#8a5a3c'), vio = animeMat('#9a7cff', {}, 2), alu = animeMat('#c9d2e2', {}, 2), tape = animeMat('#2a2f40');
    const B = (w, h, d) => new T.BoxGeometry(w, h, d), C = (r1, r2, h, n = 8) => new T.CylinderGeometry(r1, r2, h, n);
    GUNS = { metal, dark, acc, wood, vio, alu, tape, B, C, flashMat: new T.MeshBasicMaterial({ color: 0xfff1e8, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }) }; }
  const { metal, dark, acc, wood, vio, alu, tape, B, C, flashMat } = GUNS, out = {};
  const part = (g, geo, m, x, y, z, rx = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o; };
  const flash = (g, y) => { const f = new T.Group(); for (let i = 0; i < 3; i++) { const p = new T.Mesh(_gm.fp ||= new T.PlaneGeometry(0.09, 0.2).translate(0, 0.1, 0), flashMat); p.rotation.y = i * Math.PI / 3; f.add(p); } f.position.y = y; f.visible = false; g.add(f); g.userData.muzzle = f; };
  { const g = new T.Group(); part(g, _gm.bat ||= C(0.036, 0.017, 0.68, 10).translate(0, 0.34, 0), alu, 0, 0.0, 0); part(g, _gm.batT ||= C(0.019, 0.019, 0.2, 8), tape, 0, 0, 0); part(g, _gm.batK ||= C(0.026, 0.026, 0.02, 10), tape, 0, -0.1, 0); part(g, _gm.batE ||= C(0.0362, 0.0362, 0.04, 10), vio, 0, 0.62, 0); out.bat = g; }
  { const g = new T.Group(); part(g, _gm.pS ||= B(0.032, 0.21, 0.042), metal, 0, 0.07, 0.034); part(g, _gm.pG ||= B(0.03, 0.05, 0.11), dark, 0, -0.012, -0.02, -0.25); part(g, _gm.pT ||= B(0.008, 0.04, 0.03), acc, 0, 0.03, -0.005); part(g, _gm.pM ||= B(0.034, 0.03, 0.01), vio, 0, 0.155, 0.056); flash(g, 0.18); g.userData.fore = new T.Vector3(0, -0.02, -0.035); g.userData.pistol = true; out.pistol = g; }
  { const g = new T.Group(); part(g, _gm.sB ||= B(0.04, 0.3, 0.07), metal, 0, 0.09, 0.04); part(g, _gm.sBr ||= C(0.012, 0.012, 0.1, 6), dark, 0, 0.28, 0.05); part(g, _gm.sG ||= B(0.03, 0.05, 0.1), dark, 0, -0.01, -0.03, -0.2); part(g, _gm.sMag ||= B(0.026, 0.05, 0.16), acc, 0, 0.1, -0.06, 0.1); part(g, _gm.sSt ||= B(0.02, 0.16, 0.03), dark, 0, -0.12, 0.05); part(g, _gm.sR ||= B(0.042, 0.06, 0.012), vio, 0, 0.18, 0.08); flash(g, 0.33); g.userData.fore = new T.Vector3(0, 0.2, -0.01); out.smg = g; }
  { const g = new T.Group(); part(g, _gm.gBr ||= C(0.016, 0.016, 0.62, 8).translate(0, 0.31, 0), metal, 0, 0.0, 0.05); part(g, _gm.gTu ||= C(0.014, 0.014, 0.44, 8).translate(0, 0.22, 0), dark, 0, 0.0, 0.02); part(g, _gm.gPu ||= B(0.04, 0.14, 0.045), wood, 0, 0.26, 0.02); part(g, _gm.gRc ||= B(0.045, 0.16, 0.07), metal, 0, -0.02, 0.04); part(g, _gm.gSt ||= B(0.04, 0.3, 0.07), wood, 0, -0.22, 0.0, 0.18); flash(g, 0.64); g.userData.fore = new T.Vector3(0, 0.26, -0.015); out.shotgun = g; }
  { const g = new T.Group(); part(g, _gm.rRc ||= B(0.042, 0.34, 0.075), metal, 0, 0.06, 0.04); part(g, _gm.rBr ||= C(0.011, 0.011, 0.36, 6).translate(0, 0.18, 0), dark, 0, 0.23, 0.05); part(g, _gm.rHg ||= B(0.046, 0.2, 0.06), acc, 0, 0.3, 0.04); part(g, _gm.rMag ||= B(0.028, 0.06, 0.14), dark, 0, 0.09, -0.05, 0.25);
    part(g, _gm.rG ||= B(0.03, 0.05, 0.1), dark, 0, -0.04, -0.03, -0.2); part(g, _gm.rSt ||= B(0.04, 0.22, 0.08), metal, 0, -0.22, 0.03); part(g, _gm.rSc ||= C(0.016, 0.016, 0.12, 8), vio, 0, 0.08, 0.1); flash(g, 0.6); g.userData.fore = new T.Vector3(0, 0.3, 0.0); out.rifle = g; }
  for (const g of Object.values(out)) { g.rotation.order = 'ZYX'; g.rotation.set(GR[0], GR[1], GR[2]); g.traverse(o => { if (o.isMesh && o.material !== flashMat) o.castShadow = true; }); }
  return out;
}
// one weapon on its own, for icons: the same models the hero holds (the sword with a cool steel guard)
// A hunting bow of yew: two limbs bending back from a wrapped grip, a string that
// follows the draw, and one nocked arrow. Local +Z is the way the arrow flies.
export function bowModel(){
  const g=new T.Group(),wood=animeMat('#7a4a2b'),wrap=animeMat('#2f2a33'),steel=animeMat('#cfd6e2',{},2),feather=animeMat('#e9e1d4');
  const L=.56,B0=.15,D=.4;
  const curve=new T.CatmullRomCurve3([new T.Vector3(0,-L,-B0),new T.Vector3(0,-L*.62,-.035),new T.Vector3(0,-.12,.012),new T.Vector3(0,0,.016),new T.Vector3(0,.12,.012),new T.Vector3(0,L*.62,-.035),new T.Vector3(0,L,-B0)]);
  g.add(new T.Mesh(new T.TubeGeometry(curve,28,.013,6),wood));
  const grip=new T.Mesh(new T.CylinderGeometry(.019,.019,.15,8),wrap);grip.position.z=.014;g.add(grip);
  for(const y of [-L,L]){const tip=new T.Mesh(new T.SphereGeometry(.017,6,5),wrap);tip.position.set(0,y,-B0);g.add(tip)}
  const pts=new Float32Array([0,-L,-B0, 0,0,-B0, 0,L,-B0]),sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(pts,3));
  const string=new T.Line(sg,new T.LineBasicMaterial({color:0xf2ead8}));string.frustumCulled=false;g.add(string);
  const arrow=new T.Group(),AL=.7;
  const shaft=new T.Mesh(new T.CylinderGeometry(.006,.006,AL,5).rotateX(Math.PI/2).translate(0,0,AL/2),animeMat('#c9a26b'));
  const head=new T.Mesh(new T.ConeGeometry(.016,.06,5).rotateX(Math.PI/2).translate(0,0,AL+.03),steel);
  arrow.add(shaft,head);
  for(let i=0;i<3;i++){const f=new T.Mesh(new T.PlaneGeometry(.03,.09).rotateX(Math.PI/2).translate(.017,0,.07),feather);f.material.side=T.DoubleSide;f.rotation.z=i*2.094;arrow.add(f)}
  arrow.visible=false;g.add(arrow);
  g.userData.nockZ=d=>-B0-D*Math.max(0,Math.min(1,d));
  g.userData.setDraw=d=>{const z=g.userData.nockZ(d);if(pts[5]!==z){pts[5]=z;sg.attributes.position.needsUpdate=true}arrow.position.z=z;arrow.visible=d>.04};
  return g;
}
export function weaponModel(id, bladeCol = '#dfe9f5', named) {
  if(id==='bow'){const b=bowModel();b.userData.setDraw(.35);return b}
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
  if (id === 'twin') { const g = new T.Group(), a = weaponModel('blade', bladeCol), b = weaponModel('blade', bladeCol); a.rotation.z = .32; b.rotation.z = -.32; b.scale.setScalar(.78); b.position.x = .06; a.position.x = -.06; g.add(a, b); return g; }
  if (id === 'blade') {
    const sword=new T.Mesh(oathBlade(bladeCol,named),animeMat('#ffffff',{vertexColors:true},2));
    sword.name='EliasBlade';
    return sword;
  }
  const g = gunModels()[id]; if (!g) return null; g.rotation.set(0, 0, 0); if (g.userData.muzzle) g.remove(g.userData.muzzle); return g;
}
const oneShots = new Set(['Jump_Start', 'Jump_Land', 'Hit_Chest', 'Spell_Simple_Shoot']);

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

// Daniel's field dressing follows the left shin from knee to ankle.
// Bake the cut branch, bindings and knot into one vertex-coloured draw.
function fieldSplint(){
  const positions=[],colors=[],indices=[];
  function part(geo,tint,x,y,z,tilt=0){
    geo.rotateZ(tilt).translate(x,y,z);
    const base=positions.length/3,col=new T.Color(tint);
    positions.push(...geo.attributes.position.array);
    for(let i=0;i<geo.attributes.position.count;i++) colors.push(col.r,col.g,col.b);
    for(const i of geo.index.array) indices.push(i+base);
    geo.dispose();
  }
  part(new T.CylinderGeometry(.016,.022,.38,8),0x895133,.094,.235,0,.071);
  part(new T.CylinderGeometry(.016,.016,.006,8),0xeab777,.081,.425,0,.071);
  for(const [y,r] of [[.124,.115],[.316,.101]]){
    part(new T.CylinderGeometry(r-.004,r,.053,16),0xc4ac8b,.009,y,0);
    part(new T.CylinderGeometry(r+.002,r+.005,.026,16),0xf1e2c3,.009,y+.01,0,.135);
    part(new T.BoxGeometry(.034,.029,.032),0xe6d5b2,.023,y,r);
    part(new T.BoxGeometry(.018,.067,.012),0xcbb394,.041,y+.027,r,-.45);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}
// Only the player's Shibu can resolve to the first knight wardrobe.
// Elias and Leo have dedicated story meshes with their own garments.
export function nonPlayerLook(look){
  if(+look.avatar!==1||look.relation==='Elias'||look.relation==='Leo')return look;
  return {...look,avatar:6};
}
// Older saves and ambient actors can supply only a hair style and dyes.
// Resolve those records once, without changing the saved look or hero identity.
const styleWardrobe=new Map([
  ['bob',2],['twin',3],['ponytail',3],['pony',3],['long',4],['bun',4],
  ['braids',5],['afro',5],['twists',5],['curly',5],['locs',5],['cornrows',5],
  ['short',6],['spiky',6],['hood',6]
]);
export function makeCharacter(look = {}, poseOnly = false, lazyActions = false) {
  if(look.relation)look=nonPlayerLook(look);
  let avatar=+look.avatar;
  const legacy=!!look.modern||!suits[avatar];
  if(legacy){
    const role=look.relation && TPL.knight.findIndex(k=>k?.stories?.[look.relation]);
    if(role>0)avatar=role;
    else if(!suits[avatar])avatar=styleWardrobe.get(look.style) || 2+Math.abs(look.face|0)%5;
  }
  const dyes=legacy&&!look.relation ? {cloth:look.coat,hair:look.hair,trim:look.trim,iris:look.eye} : null;
  look={...look,...suits[avatar],avatar,modern:false};
  const root = new T.Group(), body = skClone(TPL.scene); root.add(body);
  let mesh = null; body.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const age=ages.includes(look.age)?look.age:18;
  const youth=(18-age)/6;
  const order=TPL.knight[avatar];
  const knight=order?.stories?.[look.relation]?.() ||
    (!look.relation && age===18 && order?.college?.()) ||
    (age===12 && order?.apprentice) || order;
  const unarmed=look.unarmedScene||legacy;
  const geo=look.sword===false ? knight.empty || (unarmed && knight.unarmed) || knight.sheathed : knight.geometry;
  mesh.geometry=geo;
  mesh.material=knightMaterial(knight,youth,avatar,look.relation,look.stitch,look.wool,{moonlit:MOONLIT,scenic:SCENIC,dyes});
  mesh.castShadow=true;
  mesh.frustumCulled=false;
  if(look.relation||legacy){
    const costume=mesh.material.onBeforeCompile;
    mesh.material.onBeforeCompile=(shader,renderer)=>{
      costume(shader,renderer);
      patchFade(shader);
      shader.uniforms.uCamFade=COMPANION_FADE;
    };
    mesh.material.customProgramCacheKey=()=>'embroidered-companion';
  }
  // Avoid skinning every vertex on the CPU for the initial sort.
  mesh.boundingSphere=geo.boundingSphere.clone();
  const bones = {}; mesh.skeleton.bones.forEach(b => { bones[bk(b.name)] = b; });
  const k = (look.height || 1.78) / (TPL.height + 0.14); body.scale.setScalar(k);
  // Grow the legs and reach independently. Compensate at the hips so
  // the soles stay on the ground, and at the head to preserve face width.
  const LEG=look.leg||1.19-.235*youth;
  const width=[0,1.075,.927,.964,.932,1.004,1.036][avatar]-.147*youth;
  const head=look.head||(avatar===1 ? .646+.227*youth : .699+.174*youth);
  body.scale.x*=width;
  const stature=[0,1,.951,.981,1.012,.993,1][avatar];
  body.scale.multiplyScalar(stature);
  const skullWidth=head*(avatar===1?1-.053*(1-youth):1);
  bones['DEF-head'].scale.set(skullWidth/width,head,head);
  for (const sd of ['L','R']){
    bones['DEF-thigh'+sd].scale.set(.96,LEG,.96);
    bones['DEF-foot'+sd].scale.set(.9/.96,.9/LEG,.9/.96);
    const tailored=avatar>=2 && avatar<=5;
    // A child's palm should still reach below the belt. Distribute the
    // reach between arm and forearm and keep the glove large enough to grip.
    const palm=(tailored ? .91 : .98)-.05*youth;
    bones['DEF-hand'+sd].scale.setScalar(palm);
    const reach=1.109-.095*youth;
    bones['DEF-upper_arm'+sd].scale.set(.965-.055*youth,reach,.965-.055*youth);
    bones['DEF-forearm'+sd].scale.y=1.054;
  }
  body.position.y=.96*(LEG-1)*body.scale.y;
  const mixer = new T.AnimationMixer(body), acts = {};
  const ch = { root, body, mesh, bones, mixer, acts, cur: null, w: {}, look, gear: {}, blinkT: 2 + Math.random() * 3, swingT: 0, swingK: 0, t: Math.random() * 10 };
  if (!lazyActions) for (const name of Object.keys(TPL.clips)) action(ch, name);
  // Geometry and texture atlases are shared.
  // Traversing the rig at removal would also catch borrowed scene objects.
  const owned = [mesh.skeleton, mesh.material];
  ch.dispose = (retainMaterial = null) => {
    for (const resource of owned) if (resource !== retainMaterial) resource.dispose();
    owned.length = 0;
  };
  ch.hairStyle = look.style;
  // A full-model studio portrait only needs this skeleton for retargeting.
  if (poseOnly) { ch.blinkT = Infinity; return ch; }
  const hang = (bone, m) => { bones[bone].add(m); return m; };
  if (look.sword !== false) { // a blade for the right hand
    const sw = new T.Group(), bladeG = weaponModel('blade',look.blade);
    sw.add(bladeG);
    if(look.arms){
      let current;
      ch.dressBlade=named=>{
        if(named===current)return;
        current=named;
        bladeG.geometry=oathBlade(look.blade,named);
        bladeG.name=named?.name||'EliasBlade';
      };
    }
    // the rest of the hotbar, built only for the hero (look.arms): each hangs in the same hand and shows when held
    const weps = { blade: bladeG }; if (look.arms) for (const [k, g] of Object.entries(gunModels())) { g.visible = false; sw.add(g); weps[k] = g; }
    ch.wep = 'blade'; ch.setWep = id => {
      if(look.arms && !weps[id] && (id==='luna'||id==='nova')){weps[id]=weaponModel(id);sw.add(weps[id]);}
      if (id === ch.wep || !weps[id] && id !== 'fist' && id !== 'bow' && id !== 'twin' && id !== 'charm') return; ch.wep = id; ch.twin = id === 'twin'; sw.userData.rest(); for (const [k, g] of Object.entries(weps)) g.visible = k === id || (k === 'blade' && id === 'twin'); if (ch.bow) ch.bow.visible = id === 'bow'; if (ch.offBlade) ch.offBlade.visible = id === 'twin'; ch.muzzle = weps[id] && weps[id].userData.muzzle || null; ch.foreOf = weps[id] && weps[id].userData.fore ? weps[id] : null; };
    const SR = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('sr') || '').split(',').map(Number);
    // Blades, bats and staves sit in the closed fist. Guns keep the frame their models were built for.
    const GUN = { pistol: 1, smg: 1, shotgun: 1, rifle: 1 };
    sw.userData.rest = () => { if (!GUN[ch.wep] && SR.length !== 3) { hiltLocal(sw.position); sw.quaternion.copy(HILT); return; } palmLocal(sw.position); sw.rotation.set(SR.length === 3 ? SR[0] : 1.05, SR[1] || 0, SR.length === 3 ? SR[2] : -0.25); };
    sw.userData.gun = () => !!GUN[ch.wep];
    sw.userData.rest(); hang('DEF-handR', sw); ch.gear.sword = sw;
    if (look.arms) { const bow = bowModel(); bow.visible = false; bow.position.set(.026, .098, .004); bow.quaternion.copy(BOW_GRIP); hang('DEF-handL', bow); ch.bow = bow;
      /* the short sword of a pair, in the left hand */
      const off = weaponModel('blade', look.blade); off.visible = false; off.scale.setScalar(.78); off.position.set(.026, .098, .004); off.quaternion.copy(HILT_L); hang('DEF-handL', off); ch.offBlade = off; }
  }
  ch.stature=stature;
  ch.helmet=knight.helmet;
  if(ch.setWep){
    const equip=ch.setWep;
    ch.setWep=(id,step=3,unarmedScene=false)=>{
      const beforeBlade=knight.empty&&step<3;
      equip(beforeBlade||unarmedScene?'fist':id);
      // The hilt and scabbard are part of the body mesh, independent of the hand prop.
      mesh.geometry=beforeBlade?(step===0?knight.empty:knight.bell)
        :unarmedScene?(knight.bell||knight.unarmed||knight.geometry)
        :ch.wep==='blade'||ch.wep==='twin'?knight.geometry:knight.sheathed;
    };
  }
  ch.face=new T.Group();
  ch.face.applyMatrix4(TPL.headInv);
  bones['DEF-head'].add(ch.face);
  if(look.relation==='Nettle')ch.face.add(nettleComb());
  if(look.relation==='Pell')ch.face.add(pellFrames());
  if(look.relation==='Bram')ch.face.add(bramCap());
  if(look.relation==='Ilsa')ch.face.add(registrarHat());
  ch.mantle=mesh.material.userData.motion;
  ch.gaze=mesh.material.userData.gaze;
  ch.mantleStride=mesh.material.userData.stride;
  ch.setEyes=closed=>{ch.mantle.z=Number(closed)};
  return ch;
}

const HOLDS = { drawSteel:['R',1], shadeGrip:['R',1], lowerSteel:['R',1], firstToll: ['R', .9], rainshade: ['L', 1], carryPeel: ['L', .9], cradle: ['L', .5], jar: ['L', .85], lantern: ['L', 1], breakGrip: ['R', 1], birchPull: ['R', .88], pullLine: ['R', .9], answerLine: ['L', .9], inspectVial: ['L', .7], ladle: ['R', 1], stir: ['R', 1], write: ['R', .75] };
const POSES = ['Idle_Loop','Idle_Talking_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop',
  'Jump_Loop','Dance_Loop','Spell_Simple_Shoot','Crouch_Idle_Loop','Crouch_Fwd_Loop'];

// Short fixations between longer periods looking straight ahead. Return
// to centre before a cut, and keep reduced-motion portraits still.
function fixation(t,start,hold){
  const phase=t-start;
  const k=Math.max(0,Math.min(1,phase/.075,(hold+.12-phase)/.12));
  return k*k*(3-2*k);
}

// Hands and knees. Infants and adults crawl trot-like: diagonal limbs move as pairs (left hand with right knee),
// and a hand stays planted about a quarter longer than a knee (Patrick et al. 2009; Righetti et al. 2015). The hips
// drop to thigh height, the trunk lies along the ground, the spine sways a little with each pair and the head
// lifts to look ahead. Limb targets are world points, so planted hands and knees hold still while the body passes.
const _cpole=new T.Vector3(),_cf=new T.Vector3(),_cl=new T.Vector3(),_co=new T.Vector3(),_ct=new T.Vector3(),_cp=new T.Vector3(),_cq=new T.Quaternion(),_cq2=new T.Quaternion(),_cr=new T.Quaternion();
function crawlPose(ch,dt,sp,st){
  ch.crawlW=(ch.crawlW||0)+((st.crawl?1:0)-(ch.crawlW||0))*(1-Math.exp(-dt*7));
  const B=ch.bones,hips=B['DEF-hips'];
  if(ch.crawlW<.002){ch.crawlW=0;ch.crawlLimbs=ch.crawlPrev=null;ch.crawlYaw=null;return}
  const w=ch.crawlW*ch.crawlW*(3-2*ch.crawlW);
  if(!hips)return;
  ch.root.updateWorldMatrix(true,true);
  const q=ch.root.getWorldQuaternion(_cq2);
  ch.root.getWorldPosition(_co);
  const ground=_co.y;
  _cf.set(0,0,1).applyQuaternion(q);_cl.set(1,0,0).applyQuaternion(q);
  const len=(a,b)=>{const A=B[a],C=B[b];return A&&C?A.getWorldPosition(_ct).distanceTo(C.getWorldPosition(_cp)):0};
  const thigh=ch.crawlLen?.[0]||len('DEF-thighL','DEF-shinL'),shin=ch.crawlLen?.[1]||len('DEF-shinL','DEF-footL');
  ch.crawlLen||=[thigh,shin];
  /* sizes follow the body: a child's hands land closer together and step shorter */
  const sc=thigh/.43,S=.3*sc;
  /* The cycle runs with the ground actually covered (and with turning on the spot), not with the speed asked for: one
     cycle per stride S, so a planted hand or knee keeps still while the body passes over it. */
  const prev=ch.crawlPrev||(ch.crawlPrev=_co.clone());
  const yaw=Math.atan2(_cf.x,_cf.z),dyaw=ch.crawlYaw==null?0:Math.atan2(Math.sin(yaw-ch.crawlYaw),Math.cos(yaw-ch.crawlYaw));ch.crawlYaw=yaw;
  let travel=Math.hypot(_co.x-prev.x,_co.z-prev.z);prev.copy(_co);
  travel=travel>.8*sc?0:travel+Math.abs(dyaw)*.24*sc;
  ch.crawlV=(ch.crawlV||0)+((dt>0?travel/dt:0)-(ch.crawlV||0))*(1-Math.exp(-dt*6));
  const moving=Math.min(1,ch.crawlV/(.1*sc));
  if(!st.gentle)ch.crawlPhase=((ch.crawlPhase||0)+Math.min(travel/S,dt*1.9))%1;
  const phase=ch.crawlPhase||0,t=ch.t||0,still=1-moving;
  /* hips: down to the knees' height, pitched forward until the back lies level; at rest he breathes */
  hips.getWorldPosition(_ct);
  _cp.set(_co.x,ground+thigh*.98+.03*sc+.008*sc*still*Math.sin(t*2.1)+.012*sc*moving*Math.cos(4*Math.PI*phase),_co.z).addScaledVector(_cf,-.06*sc);
  _ct.lerp(_cp,w);
  hips.parent.worldToLocal(_ct);hips.position.copy(_ct);
  const sway=moving*.07*Math.sin(2*Math.PI*phase);
  _cr.setFromAxisAngle(_cl,1.05*w); /* about the actor-left axis: positive tips the chest forward */
  hips.getWorldQuaternion(_cq).premultiply(_cr);
  _cr.setFromAxisAngle(_up,sway*w);_cq.premultiply(_cr);
  hips.parent.getWorldQuaternion(_q1).invert().multiply(_cq);hips.quaternion.copy(_q1);
  hips.updateWorldMatrix(false,true);
  /* the chest comes back up a little and the head looks ahead; lying still, he slowly looks about */
  const scan=still*(.32*Math.sin(t*.37)+.1*Math.sin(t*1.13));
  for(const [n,a,y] of [['DEF-spine002',-.1,0],['DEF-spine003',-.12,.15],['DEF-neck',-.62,.35],['DEF-head',-.5,.5]]){
    const b=B[n];if(!b)continue;
    _cr.setFromAxisAngle(_cl.set(1,0,0).applyQuaternion(q),a*w);
    b.getWorldQuaternion(_cq).premultiply(_cr);
    if(y&&scan){_cr.setFromAxisAngle(_up,scan*y*w);_cq.premultiply(_cr);}
    b.parent.getWorldQuaternion(_q1).invert().multiply(_cq);b.quaternion.copy(_q1);b.updateWorldMatrix(false,true);
  }
  _cl.set(1,0,0).applyQuaternion(q);
  /* One limb, planted in the world. Stance: it stays where it landed while the body passes (re-set only if dragged far,
     after a sharp turn or a jump in position). Swing: from where it lifted to a spot a little ahead of its rest place. */
  const L=ch.crawlLimbs||(ch.crawlLimbs={});
  const limb=(key,off,duty,rest)=>{
    const u=((phase+off)%1+1)%1,s=L[key]||(L[key]={p:rest.clone(),from:rest.clone(),swing:false});
    const lead=S*duty*.5*moving;
    if(u<duty||!moving&&!s.swing){
      if(s.swing){s.p.copy(rest).addScaledVector(_cf,lead);s.swing=false;}
      if(s.p.distanceTo(rest)>S*1.2+.06*sc)s.p.copy(rest);
      else if(!moving)s.p.lerp(rest,1-Math.exp(-dt*5)); /* at rest, hands and knees settle under the body */
      return _cs.copy(s.p);
    }
    const v=(u-duty)/(1-duty);
    if(!s.swing){s.from.copy(s.p);s.swing=true;}
    _cs.copy(rest).addScaledVector(_cf,lead);
    const e=v*v*(3-2*v);
    _cs.lerp(s.from,1-e);_cs.y=rest.y+Math.sin(Math.PI*v)*moving*.08*sc;
    if(!moving){s.p.copy(_cs);_cs.y=rest.y;} /* stopped mid-step: put it down where it is */
    return _cs;
  };
  for(const side of ['L','R']){
    const sgn=side==='L'?1:-1;
    /* knees: right knee with the left hand. The knee is what stays planted; the shin trails flat behind it, so the
       leg is never asked to stretch past its length */
    _ct.copy(_co).addScaledVector(_cl,sgn*.11*sc).addScaledVector(_cf,-.06*sc);_ct.y=ground+.07*sc;
    limb('k'+side,side==='R'?0:.5,.5,_ct);
    const th=B['DEF-thigh'+side],sh=B['DEF-shin'+side],ft=B['DEF-foot'+side];
    if(th&&sh&&ft){
      aimAt(th,sh,_cs,w);
      sh.getWorldPosition(_cp);const lift=_cs.y-(ground+.07*sc);
      _ct.copy(_cp).addScaledVector(_cf,-shin);_ct.y=ground+.07*sc+lift*.6;
      aimAt(sh,ft,_ct,w);
    }
    /* hands: under the shoulders, a little wide, palms flat */
    B['DEF-upper_arm'+side]?.getWorldPosition(_cp);
    _ct.set(_cp.x,ground+.05*sc,_cp.z).addScaledVector(_cl,sgn*.05*sc).addScaledVector(_cf,.05*sc);
    reach(ch,side,limb('h'+side,side==='L'?0:.5,.62,_ct),w,_cpole.copy(_cf).multiplyScalar(-1).addScaledVector(_cl,sgn*.6).normalize());
    fist(ch,side,.15*w,.1*w);
  }
}
const _cs=new T.Vector3(),_ah=new T.Vector3(),_af=new T.Vector3(),_aq=new T.Quaternion(),_aw=new T.Quaternion(),_ap=new T.Quaternion();
/* turn a bone about its head so its child's head points at a world point (a crawl's thigh at its knee, shin along the ground) */
function aimAt(bone,child,to,w){
  bone.updateWorldMatrix(true,true);
  bone.getWorldPosition(_ah);child.getWorldPosition(_af);
  _af.sub(_ah).normalize();_d.copy(to).sub(_ah);if(_d.lengthSq()<1e-8)return;_d.normalize();
  _aq.setFromUnitVectors(_af,_d);
  bone.getWorldQuaternion(_aw).premultiply(_aq);bone.parent.getWorldQuaternion(_ap).invert().multiply(_aw);
  if(w>=1)bone.quaternion.copy(_ap);else bone.quaternion.slerp(_ap,w);
  bone.updateWorldMatrix(false,true);
}
// A mixer can skip a bone when two samples have the same keys. Restore the
// clean sample before advancing it. Otherwise a previous reach, flinch or
// glance can become the input of the next pose. Fingers belong to fist().
const layeredJoints=['hips','spine001','spine002','spine003','neck','head',
  'upper_armL','forearmL','handL','upper_armR','forearmR','handR',
  'thighL','shinL','footL','thighR','shinR','footR'];
function sampleClip(ch,dt){
  const hips=ch.bones['DEF-hips'].position;
  let pose=ch.clipPose;
  if(!pose){
    const joints=layeredJoints.map(name=>ch.bones['DEF-'+name].quaternion);
    pose=ch.clipPose={hips:hips.clone(),joints,rotations:joints.map(q=>q.clone())};
  }else{
    if(!hips.equals(pose.hips))hips.copy(pose.hips);
    for(let i=0;i<pose.joints.length;i++){
      const q=pose.joints[i],clean=pose.rotations[i];
      if(!q.equals(clean))q.copy(clean);
    }
  }
  ch.mixer.update(dt);
  pose.hips.copy(hips);
  for(let i=0;i<pose.joints.length;i++)pose.rotations[i].copy(pose.joints[i]);
  ch.t+=dt;
}
/* Picking something up: animate drops into the crouch clip for the squat; here the back tips forward and the left hand
   (the free one: the right keeps the sword) goes down to the find and back. st.pick runs 0..1 over the move; st.pickAt is the world point, or the ground ahead if absent. */
/* Crouched and still: a slow look about over the shoulders, the way someone hiding checks the ground around them */
function crouchLife(ch,dt,sp,st){
  const want=st.crouch&&!st.crawl&&!st.look&&!st.gentle&&sp<.15&&!(st.pick>0&&st.pick<1)?1:0;
  ch.crouchStill=(ch.crouchStill||0)+(want-(ch.crouchStill||0))*(1-Math.exp(-dt*(want?1.2:6)));
  if(ch.crouchStill<.003){ch.crouchStill=0;return}
  const t=ch.t||0,k=ch.crouchStill,yaw=k*(.42*Math.sin(t*.41)+.12*Math.sin(t*1.27)),pitch=k*.06*Math.sin(t*.73);
  const neck=ch.bones['DEF-neck'],head=ch.bones['DEF-head'];
  if(neck)neck.quaternion.multiply(_q1.setFromAxisAngle(_up,yaw*.4));
  if(head)head.quaternion.multiply(_q1.setFromAxisAngle(_up,yaw*.6)).multiply(_q1.setFromAxisAngle(_d.set(1,0,0),pitch));
}
function pickPose(ch,dt,sp,st){
  const u=st.pick||0,ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const want=u>0&&u<1&&!st.crawl&&!st.air?ss(u/.32)*ss((1-u)/.42)*Math.max(0,1-sp/1.2):0;
  ch.pickW=(ch.pickW||0)+(want-(ch.pickW||0))*(1-Math.exp(-dt*18));
  if(ch.pickW<.003){ch.pickW=0;return}
  const k=ch.pickW,B=ch.bones,hips=B['DEF-hips'];if(!hips)return;
  ch.root.updateWorldMatrix(true,true);
  const q=ch.root.getWorldQuaternion(_cq2);ch.root.getWorldPosition(_co);const ground=_co.y;
  _cf.set(0,0,1).applyQuaternion(q);_cl.set(1,0,0).applyQuaternion(q);
  for(const [n,a] of [['DEF-hips',.3],['DEF-spine002',.16],['DEF-spine003',.14],['DEF-neck',-.12],['DEF-head',-.16]]){
    const b=B[n];if(!b)continue;_cr.setFromAxisAngle(_cl,a*k);
    b.getWorldQuaternion(_cq).premultiply(_cr);b.parent.getWorldQuaternion(_q1).invert().multiply(_cq);b.quaternion.copy(_q1);b.updateWorldMatrix(false,true);
  }
  if(st.pickAt&&st.pickAt.distanceTo(_co)<.9)_ct.copy(st.pickAt);else _ct.copy(_co).addScaledVector(_cf,.4).addScaledVector(_cl,.13);
  _ct.y=ground+.07;
  reach(ch,'L',_ct,k,_cpole.copy(_cl).multiplyScalar(.8).addScaledVector(_cf,-.3).addScaledVector(_up,.3).normalize());
  fist(ch,'L',.45*k*Math.min(1,Math.max(0,(u-.4)*5)),.3*k);
}

// pick the clips for a state and blend towards them. state: { speed (world units / s), air, crouch, talk, dance }
/* The ground speed of each stride played at its own pace, in the units of `state.speed` (0.8 of a metre of rig per
   second). Measured from the clips by tools/footing.cjs: the speed of a foot as it passes under the hips. */
const GAIT={Walk_Loop:1.07,Jog_Fwd_Loop:3.9,Sprint_Loop:6.8},CROUCH_PACE=.41; /* crouch-walk measured the same way, crouch:true */
/* Conversation acting for the heroes and named cast (st.perform). Gestures follow the recorded line's loudness and
   pauses when there is one, and an irregular phrase clock when there isn't. Everything is layered over the sampled
   clip from the waist up, so feet, stride and grips on the ground stay where the clip put them. */
// [shoulder forward, elbow out, elbow bend, forearm turn, hand inward, share taken by a second free arm]
const GESTURES={
  offer:[.3,.08,.95,1.1,.05,0], beat:[.2,.05,.8,.3,.1,0], open:[.2,.3,.72,.95,-.25,.85],
  chest:[.64,.08,1.1,.15,.55,0], point:[.5,.06,.55,-.35,0,0], weigh:[.24,.16,1.05,1.25,-.1,.5], still:[0,0,.08,0,0,0]};
// [amplitude, tempo, favoured side (1 left), head cant, attentive lean, gestures]
const MANNER={
  1:[.95,1,-1,.025,.03,['beat','offer','still','chest']], 2:[1.1,1.12,1,-.05,.02,['open','offer','weigh','beat']],
  3:[.82,.86,1,.05,.045,['offer','chest','still','beat']], 4:[1.15,1.2,-1,.03,.015,['point','open','beat','weigh']],
  5:[1,.95,-1,-.04,.04,['chest','weigh','offer','open']], 6:[.9,.9,1,-.02,.025,['beat','weigh','point','still']],
  Elias:[.8,.82,-1,.04,.05,['offer','beat','still','chest']]};
const ACT=['flexL','outL','bendL','turnL','inL','flexR','outR','bendR','turnR','inR','lean','sway','nod','yaw','roll','eyeX','eyeY'];
const _turnW=new T.Quaternion(),_turnP=new T.Quaternion(),_turnR=new T.Quaternion(),_turnA=new T.Vector3();
/* Turn a bone about an axis of the actor. Rotations are chained by hand: the rig's uneven arm scales skew a
   world matrix, and its decomposed rotation jumps as an elbow bends. */
function actorTurn(ch,bone,x,y,z,angle){
  if(Math.abs(angle)<1e-4)return;
  _turnP.identity();
  for(let p=bone.parent;p&&p!==ch.root;p=p.parent)_turnP.premultiply(p.quaternion).normalize();
  _turnW.copy(_turnP).multiply(bone.quaternion).premultiply(_turnR.setFromAxisAngle(_turnA.set(x,y,z),angle));
  bone.quaternion.copy(_turnP.invert().multiply(_turnW));
}
function newPerformance(look){
  let seed=2166136261;
  for(const c of String(look.relation||look.avatar||look.hair||''))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  const own=MANNER[look.relation]||(!look.relation&&MANNER[look.avatar]);
  const keys=Object.keys(GESTURES);
  const manner=own||[.85+(seed%31)/100,.85+(seed>>>5)%31/100,seed&1?1:-1,((seed>>>9)%11-5)/100,.02+(seed>>>13)%4/100,
    [0,1,2,3].map(i=>keys[(seed>>>(3*i+2))%(keys.length-1)])];
  const p={seed,manner,x:{},v:{},to:{},t:0};
  for(const k of ACT)p.x[k]=p.v[k]=p.to[k]=0;
  return restPerformance(p);
}
function restPerformance(p){
  for(const k of ACT)p.x[k]=p.v[k]=p.to[k]=0;
  p.role=null;p.voiced=false;p.quiet=9;p.slow=0;p.since=0;p.gesture='still';p.side=p.manner[2];
  p.accentAt=-9;p.nodAt=-9;p.nodTwice=false;p.heard=0;p.hush=0;p.next=0;p.phraseEnd=0;p.resume=0;p.glanceAt=0;p.gx=p.gy=0;p.tilt=0;p.headYaw=0;p.live=false;
  return p;
}
function roll(p){
  p.seed=(p.seed+0x6d2b79f5)>>>0;
  let v=Math.imul(p.seed^p.seed>>>15,p.seed|1);
  v^=v+Math.imul(v^v>>>7,v|61);
  return((v^v>>>14)>>>0)/4294967296;
}
function newPhrase(p){
  const list=p.manner[5];
  let pick=list[Math.floor(roll(p)*list.length)];
  if(pick===p.gesture)pick=list[(list.indexOf(pick)+1)%list.length];
  p.gesture=pick;p.since=0;
  p.side=roll(p)<.74?p.manner[2]:-p.manner[2];
  p.tilt=(roll(p)-.5)*.12;p.headYaw=(roll(p)-.5)*.2;
  p.size=.78+roll(p)*.34;
}
function perform(ch,dt,sp,st){
  // Cuts, attacks and reduced motion clear at once. Everything else lets the pose ease away.
  if(!st.perform||st.gentle||st.cutToMark||st.vigil||st.down||st.aim||st.cast||st.dash||st.art||st.ring||
     st.stance||st.boxing||st.brace||st.aerial||ch.swingT>0||ch.hookT>0){if(ch.act?.live)restPerformance(ch.act);return}
  const away=ch.lodLo||st.air||st.dance||st.swim||st.skating||st.crawl||st.pick>0&&st.pick<1;
  if(away){
    const p=ch.act;
    if(!p?.live)return;
    for(const k of ACT)p.to[k]=0;
    p.voiced=false;p.quiet=9;p.role=null;p.nodAt=-9;
    pose(ch,p,Math.min(.05,Math.max(0,dt)));
    if(ACT.every(k=>Math.abs(p.x[k])<.004))restPerformance(p);
    return;
  }
  const p=ch.act||(ch.act=newPerformance(ch.look));
  // A long frame advances the springs once; it never replays missed gestures.
  const h=Math.min(.05,Math.max(0,dt));
  p.t+=h;p.since+=h;p.live=true;
  const [amp,tempo,favoured,cant,lean]=p.manner;
  const recorded=st.speech!=null,other=st.heard!=null;
  let talking=false,level=0;
  if(st.voiceHold||other&&!recorded){/* loading, interrupted or someone else's line */}
  else if(recorded){level=st.speech;talking=true}
  else if(st.talk){
    if(p.t>=p.phraseEnd&&p.t>=p.resume){
      p.phraseEnd=p.t+(1+roll(p)*1.7)/tempo;p.resume=p.phraseEnd+.3+roll(p)*.55;p.next=p.t+.2+roll(p)*.3;
    }
    if(p.t<p.phraseEnd){
      level=.34;talking=true;
      if(p.t>=p.next){level=.85;p.next=p.t+(.45+roll(p)*.7)/tempo}
    }
  }else p.phraseEnd=p.resume=0;
  // Speech with a short stutter stays one phrase; a real pause lets the hands settle.
  const sound=talking&&level>(p.voiced?.055:.12);
  if(sound){
    if(!p.voiced||p.quiet>.3){newPhrase(p);p.voiced=true}
    else if(p.since>2.7/tempo&&level-p.slow>.12)newPhrase(p);
    if(level-p.slow>.2&&p.t-p.accentAt>.45/tempo)p.accentAt=p.t;
    p.quiet=0;
  }else{
    p.quiet+=h;
    if(!talking&&p.quiet>.08||p.quiet>.34)p.voiced=false;
  }
  p.slow+=(level-p.slow)*(1-Math.exp(-h*5));
  const speaking=p.voiced;
  const attending=!speaking&&!talking&&(other||!!st.listening);
  // Nods answer the end of the other speaker's phrase, not a metronome.
  if(attending){
    if(p.role!=='listen'){p.role='listen';p.next=p.t+1.2+roll(p)*2.4;p.tilt=cant+(roll(p)-.5)*.07;p.headYaw=(roll(p)-.5)*.07;p.heard=p.hush=0}
    let cue=false;
    if(other){
      if(st.heard>.12){p.heard+=h;p.hush=0}
      else if(st.heard<.06){p.hush+=h;if(p.hush>.22){cue=p.heard>.45&&roll(p)<.75;p.heard=0}}
    }else if(p.t>=p.next){cue=true;p.next=p.t+2.6+roll(p)*3.6}
    if(cue&&p.t-p.nodAt>1.5){p.nodAt=p.t+.12+roll(p)*.22;p.nodTwice=roll(p)<.3}
  }else{
    if(speaking)p.role='speak';
    else if(!talking&&p.role){p.role=null;p.tilt=0;p.headYaw=0}
    p.nodAt=-9;
  }
  if(p.t>=p.glanceAt){
    // Speakers look off while choosing words; listeners mostly hold the speaker's eye.
    const away=roll(p)<(speaking?.34:attending?.12:.45);
    p.gx=away?(roll(p)<.5?-1:1)*(1+roll(p)*1.6):(roll(p)-.5)*.5;
    p.gy=away?(roll(p)-.6)*.9:(roll(p)-.5)*.25;
    p.glanceAt=p.t+(away?.3+roll(p)*.55:.8+roll(p)*2.2);
  }
  const to=p.to;
  for(const k of ACT)to[k]=0;
  const walking=Math.min(1,sp/.8),jog=Math.max(0,Math.min(1,(2.6-sp)/.8));
  const posed=st.chore||ch.workBlend>.02;
  const head=(posed?.3:1)*jog;
  const arms=st.hands===false||posed||st.testimony||st.measure||st.seated||st.kneel||st.pitch||st.roll||st.crouch||st.grip||st.bow||ch.wep==='bow'?0:jog*(1-.45*walking);
  const nodded=p.t-p.nodAt;
  const nodBeat=nodded>0&&nodded<.5?Math.sin(Math.PI*nodded/.5):p.nodTwice&&nodded>.56&&nodded<.94?.6*Math.sin(Math.PI*(nodded-.56)/.38):0;
  const hit=p.t-p.accentAt,accent=hit>=0&&hit<.36?Math.sin(Math.PI*hit/.36):0;
  to.eyeX=p.gx*head;to.eyeY=p.gy*head;
  if(speaking){
    const g=GESTURES[p.gesture],k=amp*(p.size||1)*arms;
    const rightBusy=ch.gear.sword&&ch.gear.sword.visible!==false&&ch.wep&&ch.wep!=='fist';
    // The idle right arm hangs further back, so only the left hand can reach the chest without sinking into it.
    const side=ch.twin?(rightBusy||p.gesture==='chest'?0:-1):rightBusy||p.gesture==='chest'?1:p.side;
    // The hand keeps travelling a little through a long phrase instead of freezing at its pose.
    const drift=Math.sin(p.since*2.1*tempo);
    for(const s of side?[1,-1]:[]){
      if(s<0&&rightBusy||s>0&&ch.twin)continue;
      const share=(s===side?1:g[5])*(walking>.5&&s!==side?0:1)*k;
      if(!share)continue;
      const n=s>0?'L':'R';
      to['flex'+n]=share*(g[0]+.05*drift+.07*accent);
      to['out'+n]=share*(g[1]+.03*drift);
      to['bend'+n]=share*(g[2]+.09*drift+.3*accent);
      to['turn'+n]=share*g[3];
      to['in'+n]=share*g[4];
    }
    to.lean=(.018+.035*p.slow+.025*accent)*amp*head;
    to.sway=-favoured*p.headYaw*.25*head;
    to.nod=(.085*accent+.035*p.slow-.015)*amp*head;
    to.yaw=p.headYaw*head;to.roll=(p.tilt+cant*.5)*head;
  }else if(attending){
    to.lean=lean*head;
    to.nod=(.025+.14*nodBeat)*head;
    to.yaw=p.headYaw*head;to.roll=p.tilt*head;
  }else{
    // A held breath between phrases, and small irregular looks when nobody is talking.
    to.nod=(talking?-.01:0)*head;
    to.yaw=(talking?p.headYaw*.6:p.gx*.045)*head;to.roll=(talking?p.tilt*.5:cant*.4)*head;
  }
  pose(ch,p,h);
}
function pose(ch,p,h){
  const to=p.to;
  for(const k of ACT){
    // Resting joints need no spring calculation.
    if(!to[k]&&!p.x[k]&&!p.v[k])continue;
    const w=k[0]==='e'?22:k==='nod'?15:k==='bendL'||k==='bendR'?8:7;
    const d=p.x[k]-to[k],c=(p.v[k]+w*d)*h,e=Math.exp(-w*h);
    p.v[k]=(p.v[k]-w*c)*e;p.x[k]=to[k]+(d+c)*e;
    if(!to[k]&&Math.abs(p.x[k])+Math.abs(p.v[k])<1e-5)p.x[k]=p.v[k]=0;
  }
  const x=p.x,B=ch.bones,chest=B['DEF-spine003'],skull=B['DEF-head'];
  if(chest){actorTurn(ch,chest,1,0,0,x.lean);actorTurn(ch,chest,0,1,0,x.sway)}
  for(const s of [1,-1]){
    const n=s>0?'L':'R',upper=B['DEF-upper_arm'+n],fore=B['DEF-forearm'+n],palm=B['DEF-hand'+n];
    if(!upper||!fore||Math.abs(x['flex'+n])+Math.abs(x['bend'+n])+Math.abs(x['out'+n])<.002)continue;
    actorTurn(ch,upper,1,0,0,-x['flex'+n]);actorTurn(ch,upper,0,0,1,s*x['out'+n]);actorTurn(ch,upper,0,1,0,-s*x['in'+n]);
    actorTurn(ch,fore,1,0,0,-x['bend'+n]);actorTurn(ch,fore,0,1,0,-s*x['in'+n]*.5);
    fore.rotateY(s*x['turn'+n]*.55);palm?.rotateY(s*x['turn'+n]*.45);
  }
  if(skull)skull.quaternion.multiply(_q1.setFromAxisAngle(_up,x.yaw))
    .multiply(_q1.setFromAxisAngle(_d.set(1,0,0),x.nod)).multiply(_q1.setFromAxisAngle(_d.set(0,0,1),x.roll));
  if(ch.gaze){ch.gaze.x+=x.eyeX;ch.gaze.y+=x.eyeY}
}
export function animate(ch, dt, st = {}) {
  restShoulder(ch);
  // A staged cut can interrupt a jump, crouch, dash or conversation.
  // Discard only render-time overlays. The simulation owns combat and saves.
  if(st.cutToMark){
    if(ch.shotT>0)ch.acts[ch.shot]?.setEffectiveWeight(0);
    ch.shotT=ch.airT=ch.dashW=ch.twist=ch.crawlW=ch.crouchStill=ch.pickW=0;
    ch.wasAir=ch.poseReady=ch.stanceOn=false;
    ch.travelSign=null;
    ch.lookYaw=ch.lookPitch=ch.lookW=ch.listenWeight=ch.workBlend=ch.aerialW=ch.swimW=0;
    ch.guardW=ch.stagW=ch.windW=ch.aimW=ch.boxW=0;
    // A restored ride starts astride. Boarding still blends from the mount pose.
    if(st.aerial==='ride'&&ch.look?.relation==='Elias')ch.aerialW=1;
  }
  // At most two ground clips contribute to a pose. Keep the blend local
  // without allocating a differently shaped target object for every actor.
  // Only the escort uses the dressing. A cached rig can reappear later
  // at the washhouse, where Daniel has recovered.
  // A strand of Elias’s cord survives every outfit and age change. The
  // right wrist and the weapon have independent attachments on the rig.
  if(st.keepsake&&!ch.gear.keepsake&&ch.bones['DEF-handR']){
    if(!gearGeo.thread){
      const turns=[];
      for(let i=0;i<=48;i++){
        const a=i*Math.PI/8;
        turns.push(new T.Vector3(.069*Math.cos(a),i*.0012-.053,.062*Math.sin(a)));
      }
      gearGeo.thread=new T.TubeGeometry(new T.CatmullRomCurve3(turns),48,.008,5);
      gearGeo.redCord=new T.MeshBasicMaterial({color:0xdc2e40});
    }
    const cord=new T.Mesh(gearGeo.thread,gearGeo.redCord);
    cord.name='Elias’s keepsake';ch.bones['DEF-handR'].add(cord);
    ch.gear.keepsake=cord;
  }
  if(ch.gear.keepsake)ch.gear.keepsake.visible=!!st.keepsake;
  if(st.splint && !ch.gear.splint){
    const brace=new T.Mesh(gearGeo.splint ??= fieldSplint(),
      gearGeo.linen ??= new T.MeshLambertMaterial({vertexColors:true}));
    brace.name='Arlen field splint';
    ch.bones['DEF-shinL'].add(brace);
    ch.gear.splint=brace;
  }
  if(ch.gear.splint)ch.gear.splint.visible=!!st.splint;
  const sp = st.splint ? Math.min(2.17,st.speed||0) : st.speed || 0;
  let base='Idle_Loop', next=null, blend=0, jumpWeight=0;
  if (st.swim || st.down || st.aerial) base='Idle_Loop';
  else if (st.cast) base='Spell_Simple_Shoot';
  /* crouched: the low idle, and the crouch-walk clip mixed in with speed. A crawl starts from the same low pose
     and crawlPose below takes the limbs onto hands and knees */
  else if (st.crouch || st.crawl || (st.pick > .02 && st.pick < .6 && sp < 1.2)) { base='Crouch_Idle_Loop'; if (sp > .15 && !st.crawl) { next='Crouch_Fwd_Loop'; blend=Math.min(1,sp/.6); } }
  else if (st.dance) base='Dance_Loop';
  else if (sp < .08 || (sp < .25 && st.talk)) {
    if (st.talk&&!st.perform&&!st.testimony&&!st.directed&&!st.chore&&!st.seated&&!st.kneel) base='Idle_Talking_Loop';
  }
  /* Each gait covers the ground at its own pace (GAIT, below). Below a full walk the idle pose shortens the step,
     and between gaits the two strides are mixed, so a planted foot always travels at the speed of the ground. */
  else if (sp < 1.5) { next='Walk_Loop'; blend=Math.min(1,(sp-.08)/(GAIT.Walk_Loop-.08)); }
  else if (sp < GAIT.Jog_Fwd_Loop) { base='Walk_Loop'; next='Jog_Fwd_Loop'; blend=Math.min(1,(sp-1.5)/2.1); }
  else {
    base='Jog_Fwd_Loop';next='Sprint_Loop';
    blend=Math.min(1,(sp-GAIT.Jog_Fwd_Loop)/(GAIT.Sprint_Loop-GAIT.Jog_Fwd_Loop));
  }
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
  // A settled crouch goes down and comes back up slowly. Walking off ends it.
  if(st.settle)ch.settling=true;
  else if(ch.settling&&(sp>.25||st.cutToMark||(ch.w.Crouch_Idle_Loop||0)<.02))ch.settling=false;
  const striding=st.onFoot&&!ch.settling&&(sp>.08||ch.w.Walk_Loop>.01||ch.w.Jog_Fwd_Loop>.01||ch.w.Sprint_Loop>.01);
  const rate=st.ring?.plant?23:jumping || ch.w.Jump_Loop>.001 ? 25 : striding ? 17 : sp>.25 ? 11 : ch.settling?3.2 : 8;
  const r = ch.poseReady ? 1-Math.exp(-dt*rate) : 1;
  ch.poseReady=true;
  // A landing or a flinch plays once over the pose and hands back to it.
  if (ch.wasAir && !st.air && ch.airT > .24 && st.brace?.absorb==null && !st.crouch && !st.seated && !st.skating) react(ch, 'Jump_Land', .36, Math.min(.8, ch.airT * 1.5) * (sp > 2.5 ? .45 : 1));
  /* the push off the ground, for a real jump from standing or a walk */
  if (st.air && !ch.wasAir && ch.poseReady && (st.jumpPhase ?? 1) < .15 && sp < 3 && !st.crouch && !st.skating) react(ch, 'Jump_Start', .16, .7);
  ch.airT = st.air ? (ch.airT || 0) + dt : 0; ch.wasAir = !!st.air;
  let ow = 0;
  if (ch.shotT > 0) { const a = ch.acts[ch.shot]; ch.shotT -= dt; ow = ch.shotT > 0 ? Math.max(0, Math.min(1, (ch.shotD - ch.shotT) * 16, ch.shotT * 7)) * ch.shotK : 0; if (a) a.setEffectiveWeight(ow); }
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
    const weight=ch.w[n]*(1-ow);
    if (a.weight!==weight) a.setEffectiveWeight(weight);
  }
  // All three clips start at left-foot contact. Blend cadence in cycles
  // per second, then sample the same stride phase through speed changes.
  const walk=ch.acts.Walk_Loop, jog=ch.acts.Jog_Fwd_Loop, sprint=ch.acts.Sprint_Loop;
  const walkW=ch.w.Walk_Loop || 0, jogW=ch.w.Jog_Fwd_Loop || 0, sprintW=ch.w.Sprint_Loop || 0;
  const moving=walkW+jogW+sprintW;
  // Walk and crouch share the same direction change. A reversal slows
  // through zero instead of instantly playing the feet backwards.
  const low=(ch.w.Crouch_Fwd_Loop||0)>.001;
  const direction=st.back?-1:1;
  const way=ch.travelSign=moving>.001||low
    ? (ch.travelSign==null?direction:ch.travelSign+T.MathUtils.clamp(direction-ch.travelSign,-dt*23,dt*23))
    : null;
  if (moving>.001) {
    const wd=TPL.clips.Walk_Loop?.duration || 1, jd=TPL.clips.Jog_Fwd_Loop?.duration || 1,
          sd=TPL.clips.Sprint_Loop?.duration || 1;
    /* how fast this mix of strides covers the ground when played at its own pace; idle in the mix shortens the step */
    const still=ch.w.Idle_Loop || 0, pace=(walkW*GAIT.Walk_Loop+jogW*GAIT.Jog_Fwd_Loop+sprintW*GAIT.Sprint_Loop)/(moving+still);
    // Let both soles come to rest as the final stride blends out.
    const quick=Math.max(st.onFoot?0:.72,Math.min(1.5,sp/Math.max(.05,pace)));
    const rate=quick*(walkW/wd+jogW/jd+sprintW/sd)/moving;
    const phase=ch.stridePhase ?? (ch.t%1);
    if (walk) { walk.time=phase*wd; walk.timeScale=rate*wd*way; }
    if (jog) { jog.time=phase*jd; jog.timeScale=rate*jd*way; }
    if (sprint) { sprint.time=phase*sd; sprint.timeScale=rate*sd*way; }
    ch.stridePhase=(phase+dt*rate*way+1)%1;
  }
  if(low)ch.acts.Crouch_Fwd_Loop.timeScale=way*Math.max(.55,Math.min(2.6,sp/CROUCH_PACE));
  if(st.vigil){
    // seal-vigil.js owns this body. Hold one idle sample so nothing
    // breathes, sways or ripples on its own after he is still.
    const idle=action(ch,'Idle_Loop');
    for(const n of POSES)if(ch.w[n]||n==='Idle_Loop'){
      ch.w[n]=n==='Idle_Loop'?1:0;action(ch,n)?.setEffectiveWeight(ch.w[n]);
    }
    idle.time=0;ch.t=Math.min(st.vigil.t,4.96);ch.shotT=0;ch.restWeight=0;
  }
  sampleClip(ch,st.vigil?0:dt);
  const head=ch.bones['DEF-head'],spine=ch.bones['DEF-spine002'];
  const twist=ch.twist||0;
  ch.twist=twist+((st.twist||0)-twist)*-Math.expm1(-10*dt);
  if(Math.abs(ch.twist)>.001)twistHips(ch,ch.twist);
  if(st.chore?.work==='breakGrip'&&!st.gentle){
    const t=st.chore.beat,step=T.MathUtils.smoothstep;
    const caught=step(t,1.89,2.23)-step(t,2.65,3.14);
    const strike=step(t,2.88,3.31)-step(t,3.51,4.41);
    spine.rotateX(.16*caught+.27*strike+.14*(step(t,4.05,4.44)-step(t,4.69,5.5)));
    spine.rotateY(.31*caught-.5*strike);
    spine.rotateZ(.13*caught-.11*strike);
  }else if(st.splint){
    // Bend from the waist so both soles stay on the walk cycle. Favour
    // the uninjured side on contact and keep the gaze on the path.
    const shift=st.gentle?0:moving*Math.cos(2*Math.PI*(ch.stridePhase||0));
    spine.rotateX(.17+.025*shift);
    spine.rotateZ(.072+.043*shift);
  }
  crawlPose(ch,dt,sp,st);pickPose(ch,dt,sp,st);crouchLife(ch,dt,sp,st);
  if(head) {
    const idle=!st.vigil && !st.gentle && !st.air && !st.aim && !st.cast && !st.dance && !st.crouch && !(ch.swingT>0 || ch.hookT>0);
    // Let a line start or end mid-reach without snapping the head or eyes.
    let voice=st.talk?1:0;
    if(voice||ch.lineVoice){
      const prev=ch.lineVoice||0;
      voice=ch.lineVoice=prev+(voice-prev)*(-Math.expm1(-7*dt));
      if(!st.talk&&voice<.001)voice=ch.lineVoice=0;
    }
    let eyeX=0,eyeY=0;
    if(ch.gaze&&idle&&!(st.perform&&!ch.lodLo)&&!st.skating&&!st.listening&&sp<1.3){
      const phase=ch.t%8.3;
      const left=fixation(phase,1.25,.52),down=fixation(phase,3.73,.34),right=fixation(phase,6.55,.69);
      const weight=(1-sp/1.3)*(1-.4*voice);
      eyeX=weight*(3.5*right-3*left-1.2*down);
      eyeY=weight*(1.65*down-.7*left);
    }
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
    let nod=voice<1?(1-voice)*.018*Math.sin(2*t):0;
    let glance=voice<1?(1-voice)*.17*Math.sin(.72*t)*Math.pow(.5+.5*Math.sin(1.14*t),3):0;
    if(voice){
      nod+=voice*.06*Math.sin(5*t)*(.5+.5*Math.cos(2*t));
      glance+=voice*.035*Math.sin(t);
    }
    if (st.perform && !ch.lodLo) nod=glance=0;
    if (ch.listenWeight && !(st.perform && !ch.lodLo)) {
      const beat=Math.max(0,Math.sin(t*2.6));
      nod+=(.095*beat*beat*beat*beat-nod)*ch.listenWeight;
      glance*=1-ch.listenWeight;
    }
    if(st.bow&&idle)nod+=st.bow;
    if(st.chore?.hearth){
      const {heel,jump}=st.chore.hearth;
      glance=0;
      head.rotateX(.33+.09*jump);
      spine.rotateZ(.04*heel);
      spine.rotateX(-.046*jump);
    }
    // The deck runs across the stance. Look along the leading shoulder.
    const studying=st.chore?.work==='firstToll';
    // A specific target takes priority over idle glances. Relax the gaze
    // between speakers rather than looking away from a prop mid-gesture.
    const gaze=studying ? -.25 : st.skating ? -1.02 + (st.gentle?0:st.skating.lean*.16) : glance*ch.restWeight*(1-(ch.lookW||0));
    head.quaternion.multiply(_q1.setFromAxisAngle(_up,gaze));
    head.quaternion.multiply(_q1.setFromAxisAngle(_d.set(1,0,0),studying ? .32 : nod*ch.restWeight));
    // Turn to whoever is near: chest a little, neck more, head most. Nobody cranes to look behind.
    if(st.look||ch.lookW){
      let yaw=0,pitch=0,on=0;
      if(st.look&&!st.gentle&&!studying&&!st.skating&&!st.aim&&!st.cast&&!st.dance&&!st.air&&!(ch.swingT>0)&&sp<2.6){
        ch.root.updateWorldMatrix(true,false);
        head.getWorldPosition(_d).sub(st.look).negate().applyQuaternion(ch.root.getWorldQuaternion(_q1).invert());
        yaw=Math.atan2(_d.x,_d.z);pitch=Math.atan2(_d.y,Math.hypot(_d.x,_d.z));
        if(Math.abs(yaw)<1.85){on=1-T.MathUtils.smoothstep(Math.abs(yaw),1.36,1.85);yaw=Math.max(-1.05,Math.min(1.05,yaw));pitch=Math.max(-.4,Math.min(.45,pitch))}
        else yaw=pitch=0;
      }
      // Eyes find the speaker or prop just ahead of the head. Ease the
      // iris back as the neck catches up. The face atlas has Y down.
      if(ch.gaze&&on){
        eyeX+=(T.MathUtils.clamp(4*yaw-3*(ch.lookYaw||0)*(ch.lookW||0),-3,3)-eyeX)*on;
        eyeY+=(T.MathUtils.clamp(-5*pitch+2*(ch.lookPitch||0)*(ch.lookW||0),-1.8,1.8)-eyeY)*on;
      }
      const f=1-Math.exp(-dt*5.5);
      ch.lookW=(ch.lookW||0)+(on-(ch.lookW||0))*f;
      if(on){ch.lookYaw=(ch.lookYaw||0)+(yaw-(ch.lookYaw||0))*f;ch.lookPitch=(ch.lookPitch||0)+(pitch-(ch.lookPitch||0))*f}
      if(ch.lookW<.004&&!on)ch.lookW=0;
      const y=(ch.lookYaw||0)*ch.lookW,p=(ch.lookPitch||0)*ch.lookW;
      const chest=ch.bones['DEF-spine003'],neck=ch.bones['DEF-neck'];
      if(chest)chest.quaternion.multiply(_q1.setFromAxisAngle(_up,y*.18));
      if(neck)neck.quaternion.multiply(_q1.setFromAxisAngle(_up,y*.3));
      head.quaternion.multiply(_q1.setFromAxisAngle(_up,y*.5)).multiply(_q1.setFromAxisAngle(_d.set(1,0,0),-p*.7));
    }
    if(ch.gaze){
      if(ch.act){ch.gaze.x=ch.gazeX??ch.gaze.x;ch.gaze.y=ch.gazeY??ch.gaze.y}
      const seek=st.gentle?1:-Math.expm1(-dt*28);
      ch.gaze.x+=(eyeX-ch.gaze.x)*seek;
      ch.gaze.y+=(eyeY-ch.gaze.y)*seek;
      ch.gazeX=ch.gaze.x;ch.gazeY=ch.gaze.y;
    }
  }
  perform(ch,dt,sp,st);
  if(st.seated||st.kneel){
    // Preserve the foot orientation from the idle clip as the knees bend.
    // Extend the splinted leg farther, keeping the other foot under the knee.
    const q=ch.root.getWorldQuaternion(_q3);
    const weight=Number(st.kneel||st.seated);
    foldLeg(ch,'R',q,st.kneel,weight);
    foldLeg(ch,'L',q,st.kneel,weight);
  }
  if(st.chore?.hearth){
    // The swaddle rides on the chest. Lift it with both supporting arms,
    // then listen at the child's cheek as the last echo fails to answer.
    const h=st.chore.hearth,sec=h.visibleTime;
    const lift=1-T.MathUtils.smoothstep(sec,.08,1.41);
    const listen=T.MathUtils.smoothstep(sec,2.09,2.98)*(1-T.MathUtils.smoothstep(sec,3.53,4.47));
    spine.rotateX(.32*lift+.085*listen);
    spine.rotateY(-.19*lift+.07*listen);
    head.rotateZ(.15*listen-.07*lift);
  }
  // Blend work over the same locomotion skeleton. Aim in actor space so
  // hands reach the table even when a station faces the opposite wall.
  if(st.chore||ch.workBlend){
    const active=st.chore&&(sp<.25||st.chore.work==='cedar'||st.chore.work==='hunterGuard'||st.chore.work==='echoCounter'||st.chore.work==='sillBrace'||st.chore.work==='pullCart'||st.chore.work==='firstToll'||st.chore.work==='rainshade'||st.chore.work==='lantern'||st.chore.work==='carryPeel'||st.chore.work==='cradle'||st.chore.work==='jar'||st.chore.work==='toss');
    ch.workBlend=(ch.workBlend||0)+((active?1:0)-(ch.workBlend||0))*(1-Math.exp(-10*dt));
    if(st.chore?.hearth)ch.workBlend=1; // Already carrying the baby on the first indoor frame.
    if(active){
      ch.task=st.chore.work;ch.workTime=st.chore.beat;
      if(ch.task==='handOver')ch.gift=st.chore.gift;
      ch.toss=st.chore.toss;
    }
    if(!active&&ch.workBlend<.001)ch.workBlend=0;
    if(active&&ch.task==='inspectVial'){
      const remaining=st.chore.wait;
      ch.vialLift=st.gentle?.55:Math.min(T.MathUtils.smoothstep(5-remaining,.45,1.45),
        T.MathUtils.smoothstep(remaining,.48,1.5));
    }
    const k=ch.task,t=ch.workTime||0,amp=st.gentle?0:1;
    const wave=Math.sin(t*3)*amp,arc=Math.cos(t*3)*amp;
    ch.root.updateWorldMatrix(true,false);
    const facing=ch.root.getWorldQuaternion(_q3);
    for(const sign of [-1,1]){
      const side=sign>0?'L':'R',arm=ch.bones['DEF-upper_arm'+side];
      if(!arm)continue;
      let x=sign*.1,y=-.72,z=.87,bend,fx=sign*.06,fz=1;
      // The free arm draws a sound from his chest and flings it wide of the road.
      const tossing=sign<0&&ch.toss!=null&&(k==='toss'||k==='cradle')&&!st.chore?.sheltered;
      // The carrying arm stays clear of the hip while the free arm swings.
      // The elbow bends as the forearm reaches out to meet the handle.
      if(tossing){
        const ease=T.MathUtils.smoothstep,u=ch.toss,draw=ease(u,0,.25),fling=ease(u,.28,.55);
        x=-.16-.74*fling;y=-1+.5*draw+.62*fling;z=.55+.25*fling;
        fx=.75-1.65*fling;bend=.45*draw-.2*fling;fz=.45+.2*fling;
      }else switch(k){
        case 'toss':continue;
        case 'pullCart':
          // Shafts extend behind each hip. Leave the legs on the walking clip.
          x=sign*.24;y=-1;z=-.34;
          fx=sign*.09;bend=-.94;fz=-.24;
          break;
        case 'petWelcome':
          if(sign>0)continue;
          x=-.13;y=-1;z=.48;fx=.18;bend=-.85+.15*wave;fz=.95;
          break;
        case 'petReach':
          if(sign>0)continue;
          x=-.22;y=-.72;z=.96;
          fx=.18;bend=-.24+.15*wave;fz=1;
          break;
        case 'sendSound':
        case 'stillBreath':{
          if(sign<0)continue;
          // Both memories begin close to the chest. The sound leaves his
          // fingers. In the quiet version his hand stays on his heart.
          const ease=T.MathUtils.smoothstep;
          const release=k==='sendSound'?ease(t,.9,1.66):0;
          const lift=ease(t,.06,.68)*(1-ease(t,2.37,3.46));
          const reach=release*lift;
          x=.2+.28*reach;y=-1+.53*reach;z=.31+.29*reach;
          fx=(-.78+1.08*release)*lift;bend=-.82+1.72*lift-.62*reach;fz=.31+.58*reach;
          break;
        }
        case 'dough':{
          // Raise both sticky hands once, then hold them clear of the board.
          const lift=T.MathUtils.smoothstep(t,sign>0?.31:.23,sign>0?1.19:1.04);
          x=sign*(.2+.28*lift);y=-1+.35*lift;z=.5+.14*lift;
          fx=-sign*.14*lift;bend=-.24+1.22*lift;fz=.87-.44*lift;
          break;
        }
        case 'thanks':{
          if(sign<0)continue;
          // A brief hand over the heart, then lower it beside the table.
          const lift=Math.min(1,t*3,(1.5-t)*2.5);
          x=.18;y=-1;z=.48;
          fx=-.78*lift;bend=-1+1.88*lift;fz=.21;
          break;
        }
        case 'handOver':{
          // Match the offering hand to the prop. Reduced motion holds it still.
          const gift=ch.gift,both=gift==='scarf';
          if(!both&&(sign>0)!==(gift==='pin'))continue;
          const ease=T.MathUtils.smoothstep;
          const lift=amp?ease(t,.1,.6)*(1-ease(t,2.1,2.55)):1;
          const count=gift==='mitten'&&amp?ease(t,.3,.55)-ease(t,.6,.85)+ease(t,.95,1.2)-ease(t,1.25,1.5):0;
          x=sign*(both?.22:.14);y=-1+.22*lift;z=.15+.45*lift;
          fx=-sign*(both?.04:.12)*lift;fz=.25+.75*lift;
          bend=-1+(gift==='pin'?1.45:gift==='wedge'?.95:1.12)*lift+.55*count;
          break;
        }
        case 'greet':
          if(sign>0)continue;
          x=-.56;y=-.40;z=.63;
          fx=-.13+.22*wave;bend=.92;fz=.40;
          break;
        case 'firstToll':
          if(sign>0)continue;
          x=-.22;y=-.52;z=.85;bend=.98;
          break;
        case 'rainshade':
          if(sign<0)continue;
          x=.14;y=-1;z=.14;bend=.89;
          break;
        case 'carryPeel':
          if(sign<0)continue;
          x=.27;y=-.88;z=.62;
          bend=.75+.03*wave;
          break;
        case 'cradle': {
          if(st.chore?.sheltered){
            // Support the head in the crook of his right elbow. Bring the
            // other glove under the feet instead of crossing both wrists.
            x=.08*sign;y=-.9;z=sign<0?.61:.46;
            fx=-.92*sign;fz=.46;
            bend=(sign<0?.02:-.13)+.02*wave;
            break;
          }
          const rock=st.chore?.rock||0;
          if(sign<0){
            if(!rock)continue;
            x=-.16;y=-.62;z=.6;bend=.24;fx=.9;fz=.44;
          }else{
            const c=globalThis.__cr||[];
            x=c[0]??.12;y=(c[1]??-1)+.2*rock;z=(c[2]??.2)+.1*rock;
            bend=(c[3]??.12)+.015*wave+.12*rock;fx=c[4]??-.9;fz=c[5]??.5;
          }
          break;
        }
        case 'jar':
          /* a jar carried by its cord, a little out from the hip so it does not knock the knee */
          if(sign<0){
            if(!st.chore?.wave)continue;
            x=-.56;y=-.40;z=.63;fx=-.13+.22*wave;bend=.92;fz=.40;
            break;
          }
          x=.2;y=-1;z=.16;bend=-.72+.03*wave;fx=.1;fz=.55;
          break;
        case 'lantern':
          if(sign<0)continue;
          x=.31;y=-1;z=.13;
          bend=-.39+.045*wave;
          break;
        case 'answerLine':
        case 'pullLine':{
          // The child gives each pull by hand. Elias answers in time with
          // the two lower notes. The free arm keeps the ordinary idle pose.
          const reply=k==='answerLine';
          if((sign>0)!==reply)continue;
          const pull=age=>age>0&&age<.32?Math.sin(age*Math.PI/.32)*amp:0;
          const flex=reply?pull(t)+pull(t-replyGap):pull(t);
          x=sign*(.15+.13*flex);y=-.69-.19*flex;z=.88-.58*flex;
          bend=.04+.24*flex;
          break;
        }
        case 'knock':{
          // Keep the other hand braced while the right wrist rebounds.
          const strike=sign<0?Math.max(0,1-t/.32):0;
          x=sign*.26;y=-.36-.24*strike;z=.9+.21*strike;
          bend=.25+.23*strike;break;
        }
        case 'atLamp':{
          const reach=T.MathUtils.smoothstep(t,1.14,1.98)-T.MathUtils.smoothstep(t,3.65,4.98);
          const who=st.chore?.person;
          if(sign>0&&who!=='Daniel')continue;
          if(who==='Daniel'){
            x=sign*.32;y=-.87;z=.28+.29*reach;fx=-sign*.62;bend=-.77+.92*reach;fz=.7;
            break;
          }
          if(who==='Elena'){
            x=-.17;y=-.8;z=.22+.53*reach;fx=.68;fz=.31;bend=-.49+1.68*reach;
            break;
          }
          const count=who==='Lily'?Math.sin(t*5.55)*.18*reach:0;
          x=-.14;y=-1+.33*reach;z=.23+.44*reach;
          fx=.25;bend=-.81+1.26*reach+count;fz=.62;break;
        }
        case 'drawSteel':
        case 'lowerSteel':{
          if(sign>0)continue;
          const draw=k==='drawSteel';
          // Pull against the buried blade, catch the weight, then roll the
          // guard toward the eyes. On the return let the elbow fall first.
          const lift=draw?T.MathUtils.smoothstep(t,.2,.81):1-T.MathUtils.smoothstep(t,.16,1.44);
          const tug=draw?Math.sin(lift*Math.PI):0;
          const examine=draw?T.MathUtils.smoothstep(t,.82,1.68):0;
          x=-.28-.21*tug;y=-.95+.24*lift;z=.12+.47*lift-.37*tug;
          fx=.08+.09*lift+.09*examine;bend=-.8+1.01*lift+.07*tug;fz=.75-.07*examine;
          break;
        }
        case 'shadeGrip':{
          // Free the sword arm while the other hand tries to loosen the strand.
          const brace=T.MathUtils.smoothstep(t,.02,.54);
          const ready=T.MathUtils.smoothstep(t,.45,1.17);
          if(sign>0){
            x=.31;y=-.74;z=.4;
            fx=-.62;bend=-.46+1.4*brace+.05*wave;fz=.55-.39*brace;
          }else{
            x=-.55;y=-.84;z=.14-.38*brace;
            fx=-.24+.16*ready;bend=-.42+.56*ready+.055*wave;fz=.81-.31*ready;
          }
          break;
        }
        case 'keepThread':{
          const lift=1-T.MathUtils.smoothstep(t,1.35,3.14);
          const pull=(st.chore?.pull||0)*(sign>0?.24:1);
          x=sign*.18;y=-.91;z=.18+.37*lift-.21*pull;
          fx=-sign*.58;bend=(sign>0?-.44+.58*lift:.12+.54*lift)+.27*pull;fz=.47;
          break;
        }
        case 'breakGrip':{
          // Keep the thread in the right fist. The left hand draws back,
          // crosses the caught wrist and follows through past the cut.
          const brace=T.MathUtils.smoothstep(t,1.6,2.15)-T.MathUtils.smoothstep(t,3.29,4.6);
          const slash=T.MathUtils.smoothstep(t,2.88,3.36)-T.MathUtils.smoothstep(t,3.65,4.58);
          if(sign<0){
            x=-.35-.55*brace;y=-.46+.28*brace;z=.8;
            const recoil=T.MathUtils.smoothstep(t,3.17,3.7)-T.MathUtils.smoothstep(t,4.5,5.64);
            fx=-.25-.51*brace+.66*recoil;bend=.19-.14*brace+.09*recoil;fz=.75-.21*recoil;
          }else{
            x=.41-.98*slash;y=-.97+.78*brace-.39*slash;z=.24+.48*brace;
            fx=-.26-.95*slash;bend=-.4+1.42*brace-1.8*slash;fz=.52;
            const gather=T.MathUtils.smoothstep(t,3.91,4.53)-T.MathUtils.smoothstep(t,4.8,5.73);
            x-=.56*gather;fx-=.59*gather;bend+=1.02*gather;
          }
          break;
        }
        case 'birchPull':{
          if(sign>0)continue;
          const pulse=(start,duration)=>t>start&&t<start+duration?Math.sin(Math.PI*(t-start)/duration):0;
          const draw=pulse(0,.52);
          const slack=T.MathUtils.smoothstep(t,.58,1.1);
          x=-.28;y=-.58-.26*draw+.24*slack;z=1.04-.48*draw-.29*slack;
          bend=.15+.27*draw-.08*slack;break;
        }
        case 'cedar':{
          const free=T.MathUtils.smoothstep(t,.44,.79);
          x=sign*(.28+.73*free);y=-.48-.27*free;z=1.28-1.85*free;
          bend=-.24-.31*free;fz=1-.96*free;break;
        }
        case 'echoCounter':{
          // Deflect with the near palm. The opposite sleeve guards his throat.
          const drive=T.MathUtils.smoothstep(t,0,.22)-T.MathUtils.smoothstep(t,.35,.92);
          if(st.chore?.arm===sign){
            x=sign*(.34-.22*drive);y=-.5+.96*drive;z=.77;
            fx=-sign*(.6-.57*drive);bend=.85-.45*drive;fz=.68;
          }else{
            x=sign*.28;y=-.52;z=.72;fx=-sign*.85;bend=.91;fz=.3;
          }
          break;
        }
        case 'hunterGuard':{
          // Shield the face with one sleeve, then open the empty palms
          // on the flash. The first cut precedes learning to use a blade.
          const pull=Math.abs(t),open=Math.max(0,-t);
          x=sign*(.24+open);z=.2+pull*.84-open*.85;
          y=-1.1+pull*(sign>0?1.08:.67);
          bend=-1+pull*(sign>0?1.87:1.38)-open*.9;
          fx=-sign*(.48-open);fz=.52;break;
        }
        case 'sillBrace':{
          const push=Math.sin(Math.PI*t);
          x=sign*.37;y=-.14-.77*push;z=1.05-.65*push;
          bend=-.22-.3*push;break;
        }
        case 'lastReach':{
          // One hand stays planted while the other reaches, hesitates and returns.
          const reach=sign>0?Math.sin(Math.PI*Math.min(1,t))**2:0;
          x=sign*(.45-.25*reach);y=-.47+.42*reach;z=1.13+.21*reach;
          bend=.18*reach;break;
        }
        case 'brace':{
          // He lifts the bound wrist once as he asks for a light. The
          // other hand stays on the seal, even if the player waits.
          const at=st.chore?.askAt;
          const reach=sign>0&&at!=null&&amp?Math.sin(Math.PI*T.MathUtils.clamp((t-at)/1.85,0,1))**2:0;
          x=sign*(.45+.05*wave-.21*reach);y=-.47+.06*arc+.39*reach;z=1.13+.12*reach;
          if(reach)bend=.15*reach;
          break;
        }
        case 'warm':y=-.18+.06*wave;x=sign*.24;break;
        case 'fold':x=sign*(.12+.36*wave);y+=.28*arc;break;
        case 'inspectVial':{
          if(sign<0)continue;
          const lift=ch.vialLift;
          x=.16-.25*lift;y=-.81-.22*lift;z=1-.47*lift;
          bend=-.32+1.64*lift;
          break;
        }
        case 'ladle':
          if(sign>0)continue;
          x=.04+.27*wave;y=-.68;z=.92+.23*arc;
          bend=.26+.08*arc;
          break;
        case 'stir':if(sign<0){x+=.34*wave;z+=.32*arc}else y=-1.6;break;
        case 'count':if(sign>0)continue;x=.47*wave;y+=.18*arc;break;
        case 'smooth':z+=.38*wave;y-=.15*arc;break;
        case 'write':if(sign<0)x+=.14*amp*Math.sin(t*9);break;
        case 'sort':y+=sign*.32*wave;z+=sign*.31*arc;break;
      }
      arm.parent.updateWorldMatrix(true,false);
      _d.set(x,y,z).normalize().applyQuaternion(facing);
      _q2.setFromUnitVectors(_up,_d);
      arm.parent.getWorldQuaternion(_q1).invert().multiply(_q2);
      const weight=ch.workBlend*(tossing?T.MathUtils.smoothstep(ch.toss,0,.18)*(1-T.MathUtils.smoothstep(ch.toss,.82,1.2)):
        k==='cradle'&&sign<0?(st.chore?.rock||0):1);
      arm.quaternion.slerp(_q1,weight);
      const fore=ch.bones['DEF-forearm'+side];
      if(fore&&bend!=null){
        arm.updateWorldMatrix(false,false);
        _d.set(fx,bend,fz).normalize().applyQuaternion(facing);
        _q2.setFromUnitVectors(_up,_d);
        arm.getWorldQuaternion(_q1).invert().multiply(_q2);
        fore.quaternion.slerp(_q1,weight);
        ch.bones['DEF-hand'+side]?.quaternion.slerp(_q2.identity(),.91*weight);
      }else fore?.quaternion.slerp(_q2.identity(),.78*ch.workBlend);
    }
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
  // a sword cut laid over the clip (pose.js): the wrist follows a path from the shoulder, the hips and chest drive it, and
  // the fist keeps hold of the grip. Aimed in the actor's frame, so it reads the same whatever clip is playing.
  const sw = ch.gear.sword;
  const melee = sw && ch.wep !== 'fist' && !sw.userData.gun();
  if(st.art!==ch.art){
    if(st.art)startCut(ch,1,st.art.id==='comet'?3:0);
    else if(ch.art)ch.swingT=0;
    ch.art=st.art;
  }
  const ring=st.ring;
  if(ring){
    const active=ring.u>0&&ring.u<1;
    if(ring.weapon==='blade'||ring.weapon==='twin'){
      if(active){
        if(!(ch.swingT>0)||ch.swingCut!==ring.cut||ch.swingOf!==ring)startCut(ch,1,ring.cut);
        ch.swingOf=ring;
      }else ch.swingT=0;
    }else{
      ch.hookForm=ring.form;
      ch.hookD=1;
      ch.hookT=active?1-ring.u:0;
      st.boxing=st.stance!=='stag';
      if(st.boxing)st.stance=null;
    }
  }
  if (ch.swingT > 0) {
    if (sw) sw.userData.rest();
    if (melee) fist(ch, 'R', 1);
    // The cut lifts off the carried blade, not the bare run clip under it.
    if (melee) carryPose(ch, dt, sp, st.air ? 0 : 1);
    cutPose(ch, dt, sp, !!st.air, st.art,ring?.u,ring);
  } else {
    if (sw && ch.swingT > -1) { sw.userData.rest(); ch.swingT = -1; }
    // Fingers close on whatever the hand holds and hang loose when it is empty.
    // Story work closes the hand that holds the tool: a lantern ring, a bell line, a ladle, a pen.
    const held = ch.workBlend > .3 && HOLDS[ch.task], holdR = st.grip ? .9 : held && held[0] === 'R' ? held[1] : 0, holdL = st.grip ? .9 : held && held[0] === 'L' ? held[1] : 0;
    // Keep one pair of wrist targets through contact, recovery and guard.
    // Running a second stance pose on top used to pull the jab back mid-hit.
    if(ch.hookT>0||st.boxing||ch.boxW>0){
      if(melee||st.chore||st.seated||st.swim||st.down||st.dash||st.cast||st.grip||ch.wep==='bow'){
        ch.hookT=ch.boxW=0;
      }else{
        ch.boxW=(ch.boxW||0)+((st.boxing?1:0)-(ch.boxW||0))*Math.min(1,dt*(st.boxing?18:12));
        if(!st.boxing&&ch.boxW<.015)ch.boxW=0;
        hookPose(ch,ring?0:dt,ch.boxW,st.air||st.aerial?0:Math.max(0,1-sp/1.65),ring);
      }
    }
    const boxing=ch.hookT>0||ch.boxW>.25;
    fist(ch, 'R', melee && !st.grip ? 1 : sw && ch.wep !== 'fist' && !st.grip ? .8 : boxing ? .9 : holdR || .24, melee ? 1 : holdR || .5);
    fist(ch, 'L', boxing ? .9 : st.aim ? .6 : holdL || .24, holdL || .5);
    /* a dash folds the body forward before the blade settles */
    ch.dashW = (ch.dashW || 0) + ((st.dash ? 1 : 0) - (ch.dashW || 0)) * Math.min(1, dt * 16); if (ch.dashW > .02) dashPose(ch, ch.dashW);
    if (melee && ch.dashW < .5) carryPose(ch, dt, sp, st.grip || st.aim || st.cast || st.dance || st.crouch || st.crawl || st.pick > 0 && st.pick < 1 || st.seated || st.skating || st.chore || st.air || ch.hookT > 0 ? 0 : 1);
  }
  /* in the water and on the ground the whole body has its own shape */
  ch.swimW = (ch.swimW || 0) + ((st.swim ? 1 : 0) - (ch.swimW || 0)) * Math.min(1, dt * 6);
  if (ch.swimW > .02) { ch.swimGo = (ch.swimGo ?? 0) + ((sp > .4 ? 1 : 0) - (ch.swimGo ?? 0)) * Math.min(1, dt * 3.5); swimPose(ch, dt, ch.swimGo, ch.swimW); }
  if (st.aerial || ch.aerialW > .02) { if (st.aerial) ch.aerialKind = st.aerial; ch.aerialW = (ch.aerialW || 0) + ((st.aerial ? 1 : 0) - (ch.aerialW || 0)) * Math.min(1, dt * 9); aerialPose(ch, ch.aerialKind, dt, ch.aerialW); }
  if (st.brace?.absorb!=null) landingPose(ch,st.brace.absorb,st.brace.ground);
  else if (st.brace) bracePose(ch, st.brace.kneel, st.brace.jolt, st.brace.ground);
  if (st.heed) heedPose(ch, st.heed.glance, st.heed.flinch);
  if (st.down > 0) downPose(ch, Math.min(1, +st.down));
  else if (st.stance || ch.stanceOn) { const k = Math.min(1, dt * 11), busy = ch.swingT > 0 || ch.hookT > 0;
    ch.guardW = (ch.guardW || 0) + ((st.stance === 'guard' && !busy ? 1 : 0) - (ch.guardW || 0)) * k;
    ch.windW = (ch.windW || 0) + ((st.stance === 'wind' && !busy ? 1 : 0) - (ch.windW || 0)) * k;
    ch.stagW = (ch.stagW || 0) + ((st.stance === 'stag' ? 1 : 0) - (ch.stagW || 0)) * k * .6;
    ch.stanceOn = ch.guardW + ch.windW + ch.stagW > .02; ch.stanceT = (ch.stanceT || 0) + dt;
    if (ch.stanceOn) { stancePose(ch, ch.guardW, ch.windW, ch.stagW, ch.stanceT,ring); if (ch.guardW + ch.windW > .3) { fist(ch, 'L', .9); if (ch.wep === 'fist') fist(ch, 'R', .9); } } }
  // a gun held up: the right arm points straight ahead, two-handed guns bring the left hand to the barrel, and a shot kicks both up a touch
  const aimW = ch.aimW = (ch.aimW || 0) + ((st.aim ? 1 : 0) - (ch.aimW || 0)) * Math.min(1, dt * 14);
  if (aimW > 0.01 && !(ch.swingT > 0)) { const B = ch.bones; ch.root.updateWorldMatrix(true, false); const rq = ch.root.getWorldQuaternion(_q3);
    const aimArm = (sd, x, y, w) => { const arm = B['DEF-upper_arm' + sd]; if (!arm) return; arm.parent.updateWorldMatrix(true, false); _d.set(x, y, 1).normalize().applyQuaternion(rq); _q2.setFromUnitVectors(_up, _d); arm.parent.getWorldQuaternion(_q1).invert().multiply(_q2); arm.quaternion.slerp(_q1, w); B['DEF-forearm' + sd].quaternion.slerp(_q2.identity(), w * 0.9); if (B['DEF-hand' + sd]) B['DEF-hand' + sd].quaternion.slerp(_q2.identity(), w); };
    const kick = st.recoil ? 0.16 : 0; if (st.aim && ch.foreOf) shoulderGun(ch, aimW, kick, !!ch.foreOf.userData.pistol); else aimArm('R', AIM[0], AIM[1] + kick, aimW);
    /* shouldered, the fist is the right way up, so the gun turns over in it */
    if (sw) { sw.userData.rest(); sw.quaternion.slerp(st.aim && ch.foreOf ? _q2.set(0, 1, 0, 0) : _q2.identity(), aimW); }
    /* long guns: the off hand goes to the fore-end itself, wherever the kick has put it */
    if (st.aim) { const g = ch.foreOf; if (g) { B['DEF-handR'].updateWorldMatrix(true, false); sw.updateWorldMatrix(false, false); g.updateWorldMatrix(false, false); support(ch, _d.copy(g.userData.fore).applyMatrix4(g.matrixWorld), aimW); } else if (st.aim === 2) aimArm('L', AIM[2], AIM[3] + kick, aimW * 0.9); } }
  // The field book has a live speaker, a listening pause and an
  // unsigned reply from the Margin. Let the hand settle between phrases.
  if(st.testimony&&!st.gentle){
    // An acted line lifts the hand with its own loudness and lets it rest in the pauses.
    const acted=st.perform&&ch.act?.live?ch.act:null;
    const voice=ch.phraseWeight=(ch.phraseWeight||0)+(((acted?acted.voiced:st.talk)?1:0)-(ch.phraseWeight||0))*(-Math.expm1(-dt*6));
    const accent=voice*(acted?Math.min(1,acted.slow*1.6):.5+.5*Math.sin(4.1*ch.t+.7*Math.cos(1.3*ch.t)));
    const left=st.testimony==='pell'||!!st.measure;
    if(st.measure)_ct.set(.51,1.38+.12*accent,.24);
    else if(st.testimony==='sable')_ct.set(-.173,1.39+.14*accent,.22-.064*accent);
    else if(st.testimony==='turnTags')_ct.set(-.41,1.25+.05*accent,.58);
    else if(st.testimony==='bram')_ct.set(-.21,1+.18*accent,.4+.13*accent);
    else if(st.testimony==='nettle')_ct.set(-.04,1.33+.025*accent,.24);
    else if(left)_ct.set(.12,1.28+.18*accent,.33);
    else _ct.set(-.125,1.19+.14*accent,.36+.1*accent);
    ch.root.updateWorldMatrix(true,false);
    _ct.applyMatrix4(ch.root.matrixWorld);
    _cpole.set(left?.65:-.65,-1,-.26).transformDirection(ch.root.matrixWorld);
    const weight=st.measure?.94:st.testimony==='nettle'?.9:.38+.58*voice;
    reach(ch,left?'L':'R',_ct,weight,_cpole);
  }else if(ch.phraseWeight)ch.phraseWeight=0;
  if (ch.twin && !st.grip) fist(ch, 'L', 1);
  if (ch.bow && ch.wep === 'bow' && !(ch.swingT > 0)) bowPose(ch, dt, ch.bowDraw || 0, ch.bowAim);
  if(ch.mantle){
    ch.mantle.x=ch.t;
    if(ch.mantleStride)ch.mantleStride.value=(ch.stridePhase??0)*2*Math.PI;
    ch.mantle.y+= (Math.min(1,sp*.16)-ch.mantle.y)*(1-Math.exp(-dt*7));
    // Keep lips and jaw on the same level as gestures. Use the usual talking
    // rhythm for unvoiced scenes, and keep reduced-motion faces at rest.
    let speech=0;
    if(!st.gentle&&st.voiceLevel!=null)speech=st.voiceLevel;
    else if(st.talk&&!st.gentle){
      const t=ch.t;
      const phrase=Math.min(1,Math.max(0,2+3*Math.cos(2.85*t+.4*Math.sin(1.6*t))));
      speech=phrase*Math.max(0,.43+.38*Math.sin(19*t)+.18*Math.sin(31*t));
    }
    ch.mantle.w+=(speech-ch.mantle.w)*(1-Math.exp(-dt*26));
  }
  if(st.vigil){
    const shut=st.vigil.shut;
    if(ch.mantle)ch.mantle.z=shut;
    else ch.setEyes(shut>.5);
    ch.vigilEyes=true;
  }else if(ch.vigilEyes){
    ch.setEyes(false);ch.vigilEyes=false;
  }else if ((ch.blinkT -= dt) < 0) {
    if(ch.mantle){
      // Faster downstroke and a short hold so a slow frame can still show closure.
      const elapsed=-ch.blinkT;
      const lid=Math.max(0,Math.min(1,elapsed/.06,(.2-elapsed)/.11));
      ch.mantle.z=st.gentle?0:lid*lid*(3-2*lid);
    }
    else ch.setEyes(ch.blinkT>-.12);
    if(ch.blinkT<=-(ch.mantle ? .2 : .12)){
      ch.setEyes(false);
      ch.blinkT=2+Math.random()*4;
    }
  }
}
const AIM = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('aim') || '0.06,-0.04,-0.32,-0.1').split(',').map(Number); // arm directions (x, y) for right and left, in the body's frame
// Play a one-shot clip over the current pose: `dur` seconds on screen at weight `k`.
export function react(ch, name, dur = .4, k = 1) { const a = action(ch, name); if (!a) return; if (ch.shotT > 0 && ch.shot !== name && ch.acts[ch.shot]) ch.acts[ch.shot].setEffectiveWeight(0); a.reset(); a.timeScale = 1.25; a.play(); a.setEffectiveWeight(0); ch.shot = name; ch.shotT = ch.shotD = dur; ch.shotK = k; }
export function flinch(ch) { react(ch, 'Hit_Chest', .42, .85); }
// Fit recovery into the next legal input. Never stretch out a missed punch.
export function punch(ch, blow = 0, form = '', cadence = 0) {
  ch.hookForm=forms[form]?form:sequence(blow);
  const duration=forms[ch.hookForm][1];
  ch.hookT=ch.hookD=cadence>0?Math.min(duration,Math.max(.18,cadence)):duration;
}
// dir is the old two-way call: 1 opens the combo, -1 answers it. `cut` picks a move outright (0, 1, or 2 for the finisher).
// The cut lands inside `dur`; the follow-through and recovery run on after it.
// Called without a cut (companions, rivals, other players), blows that follow closely run through the combo on their own.
export function swing(ch, dur = 0.32, dir = 1, cut) {
  if (cut == null) cut = ch.t - (ch.swingAtT ?? -9) < 1.3 ? ((ch.swingCut || 0) + 1) % 3 : dir > 0 ? 0 : 1;
  ch.swingAtT = ch.t; ch.swingDir = dir; startCut(ch, dur * 1.9, cut);
}
