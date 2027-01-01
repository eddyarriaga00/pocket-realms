import {forms,sequence} from '../eclipse/boxing.js';
import {replyGap} from '../eclipse/thread.js';
import {palmLocal} from './grip.js';
import {reach,plant,foldLeg,fist,cutPose,startCut,carryPose,support,shoulderGun,dashPose,hookPose,swimPose,downPose,stancePose,bracePose,heedPose,landingPose,twistHips,aerialPose,HILT,hiltLocal,bowPose,BOW_GRIP,HILT_L,restShoulder} from './pose.js';
import {registrarHat,bramCap,pellFrames,nettleComb} from './registrar.js';
import {oathBlade} from './oath.js';
import {loadKnight,knightMaterial} from './knight.js';
import {ages} from '../eclipse/growth.js';
// Eclipse cast with Quaternius CC0 motion clips.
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

// the rig's rest pose, for anything that wants to copy poses off it: bone key -> world quaternion

export function loadCharacters(base = 'models/') {
  if (TPL) return Promise.resolve(TPL);
  if (!loading) loading = Promise.all([
    new GLTFLoader().loadAsync(base + 'eclipse/growth.glb'),
    MS.ready.catch(() => null),
    loadKnight(base).catch(e=>{console.warn('Knight unavailable',e);return null})
  ]).then(([gb,,knight]) => (TPL = {...template(gb),knight}));
  return loading;
}

function template(gb) {
  const scene = gb.scene; scene.updateMatrixWorld(true);
  let mesh = null; scene.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const g = mesh.geometry, col = g.attributes.color, pos = g.attributes.position, ix = g.index.array, n = pos.count;
  // Blender packs dye and outfit IDs in the two normalized colour channels.
  const reg=new Uint8Array(n), tvV=new Uint8Array(n);
  for(let i=0;i<n;i++){
    reg[i]=Math.round(col.getX(i)*255/16);
    tvV[i]=Math.round(col.getY(i)*255/16);
  }
  // Group triangle indices once. Birthdays only select a different face group.
  const groups=Array.from({length:7+ages.length},()=>[]);
  for(let i=0;i<ix.length;i+=3)groups[tvV[ix[i]]].push(ix[i],ix[i+1],ix[i+2]);
  const sections=groups.map(indices=>new Uint16Array(indices));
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

  return { scene, mesh, reg, tvV, sections, clips, height: 2.12, sets: {}, headInv, hipsInv: bb['DEF-hips'].matrixWorld.clone().invert(), armInv: bb['DEF-upper_armL'].matrixWorld.clone().invert() };
}

const C = h => new T.Color(h);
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
// Cheek width, jaw flare, chin length and bridge projection. Both passes use
// this deformation so there is no gap between the silhouette and the skin.
const profiles=[
  [1,1,0,1],[.94,1.12,.015,1.12],[.99,.91,.002,.85],
  [.97,1.03,-.002,.92],[.945,.89,.006,.96],[1.02,1.07,.005,1.06],[.925,.93,.011,1.08]
].map(v=>new T.Vector4(...v));
function sculpt(shader,id){
  shader.uniforms.uFace={value:profiles[id]||profiles[0]};
  shader.vertexShader='uniform vec4 uFace; attribute vec2 part;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    if(part.y>6.5){
      float jaw=1.-smoothstep(1.775,1.912,position.y);
      float brow=1.-smoothstep(1.92,2.01,position.y);
      transformed.x*=mix(1.,uFace.x,brow)*mix(1.,uFace.y,jaw);
      transformed.y-=jaw*jaw*uFace.z;
      transformed.z+=(uFace.w-1.)*max(0.,position.z-.173);
    }
  `);
}
const outlines=new Map();
function characterInk(id){
  if(outlines.has(id))return outlines.get(id);
  const ink=inkMaterial(.0055,0x1c1321),base=ink.onBeforeCompile;
  ink.onBeforeCompile=sh=>{base(sh);sculpt(sh,id)};
  ink.customProgramCacheKey=()=> 'profileInk';
  outlines.set(id,ink);
  return ink;
}

// A shared painted value map in rest coordinates. The field runs from
// temple to temple and chin to hairline. White preserves the base skin.
let complexion;
function facePaint(){
  if(complexion)return complexion;
  const c=document.createElement('canvas');c.width=c.height=512;
  const x=c.getContext('2d');
  x.fillStyle='#ffffff';x.fillRect(0,0,512,512);
  function wash(u,v,w,h,col){
    x.save();x.translate(u,v);x.scale(w,h);
    const g=x.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();
  }
  for(const side of [-1,1]){
    x.save();x.translate(256,0);x.scale(side,1);
    wash(99,212,119,76,'rgba(81,40,69,.48)');
    wash(112,304,92,56,'rgba(219,82,73,.15)');
    wash(202,308,58,133,'rgba(95,46,68,.34)');
    wash(23,262,20,77,'rgba(140,53,58,.17)');
    x.restore();
  }
  wash(256,94,362,107,'rgba(46,24,56,.53)');
  wash(256,365,50,14,'rgba(149,45,49,.17)');
  wash(256,378,30,9,'rgba(92,32,51,.17)');
  x.fillStyle='rgba(134,46,46,.24)';
  x.beginPath();x.moveTo(248,262);x.lineTo(232,308);x.lineTo(255,322);
  x.lineTo(272,312);x.lineTo(251,312);x.closePath();x.fill();
  x.fillStyle='rgba(79,32,45,.54)';
  for(const u of [243,269]){
    x.beginPath();x.ellipse(u,313,4.8,1.6,u<256?.34:-.34,0,Math.PI*2);x.fill();
  }
  complexion=new T.CanvasTexture(c);
  return complexion;
}
function bodyMaterial(look) {
  const pal = [look.skin || '#f3cfae', look.hair || '#e8e8f0', look.coat || '#1d2740', null, look.trim || '#c23b3b', look.legs || '#2a2f45', look.boots || '#3a2a22', look.belt || '#5a3c24', look.glove || look.boots || '#3a2a22', '#d9a45c', look.shirt || '#f8f1e2', look.accent || look.eye || '#3a7be0','#96adca'].map(c => c && C(c));
  pal[3] = pal[2].clone().multiplyScalar(0.48);
  pal.push(pal[0].clone().multiply(new T.Color(.74,.41,.38)));
  const m = new T.MeshToonMaterial({ gradientMap: GRAD });
  m.onBeforeCompile=sh=>{
    sh.uniforms.uPal={value:pal};
    sh.uniforms.uComplexion={value:facePaint()};
    sh.vertexShader='varying vec3 vBind; flat varying float vDye; varying float vFold;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBind=position; vDye=part.x;'+`
      // Evaluate cloth folds in bind space, before skinning. No texture reads.
      float drape = smoothstep(.12,.28,length(position.xz));
      float pleat = .5+.5*cos(8.0*atan(position.x,position.z+.0001)+position.y*1.6);
      vFold = (.74+.4*smoothstep(.35,1.6,position.y)) * mix(1.,.66+.57*pleat,drape);
      if(part.x<.5){
        // Socket, cheek, nose and chin shading stays locked to the rest pose.
        vec2 p=vec2(abs(position.x),position.y-1.92);
        vec2 eye=(p-vec2(.074,.019))*vec2(16.,37.);
        float brow=exp(-dot(eye,eye));
        vFold=.79+.21*smoothstep(1.77,1.85,position.y)-.21*brow
           -.23*smoothstep(1.94,2.026,position.y)+.16*smoothstep(.17,.204,position.z);
        // Retain a narrow cel shadow below the nose even in frontal light.
        if(position.z>.181 && position.y<1.896 && p.x<.032)
          vFold*=.71+.29*smoothstep(-.45,.23,normal.y);
      }
    `);
    sculpt(sh,look.avatar);
    sh.fragmentShader='varying vec3 vBind; uniform sampler2D uComplexion; flat varying float vDye; varying float vFold; uniform vec3 uPal[14];\n'+sh.fragmentShader.replace('#include <color_fragment>', `
      int dye=int(vDye+0.5);
      diffuseColor.rgb=uPal[dye];
      if(dye>=2 && dye<=5)diffuseColor.rgb*=vFold;
      if(dye==0){
        gSkin=2.0;
        diffuseColor.rgb*=vec3(.31+.69*vFold,vFold,vFold);
        if(vBind.y>1.725 && vBind.z>.035){
          vec2 uv=(vBind.xy-vec2(-.2,1.72))/.4;
          // A face can cover less than one fragment quad in a crowd.
          // Select a stable mip without derivatives inside a divergent branch.
          float lod=clamp(log2(max(.5,vViewPosition.z*1.35)),0.,7.);
          vec3 wash=textureLod(uComplexion,uv,lod).rgb;
          diffuseColor.rgb*=mix(vec3(1),wash*wash,smoothstep(.035,.117,vBind.z));
          vec2 gleam=(vBind.xy-vec2(.003,1.88))*vec2(167.,270.);
          diffuseColor.rgb+=.16*max(0.,1.-dot(gleam,gleam));
        }
      }
      if(dye==1)gHair=1.0;
      if(dye==9||dye==12)gMetal=1.0;
    `);
    patchAnime(sh, 1);
  };
  m.customProgramCacheKey=()=> 'eclipseFace';
  return m;
}
function geoFor(want) {
  const key = want.join(','); if (TPL.sets[key]) return TPL.sets[key];
  const g0=TPL.mesh.geometry;
  const [suit,face]=want;
  const parts=[TPL.sections[0],TPL.sections[suit]||[],TPL.sections[face]];
  if(!suit||suit>6)parts[1]=[];
  const out=new Uint16Array(parts[0].length+parts[1].length+parts[2].length);
  let offset=0;
  for(const part of parts){out.set(part,offset);offset+=part.length;}
  const geo = new T.BufferGeometry(); for (const a of ['position', 'normal', 'skinIndex', 'skinWeight']) geo.setAttribute(a, g0.attributes[a]);
  if (!TPL.partAttr) { const n = TPL.reg.length, pa = new Float32Array(n * 2); for (let i = 0; i < n; i++) { pa[i * 2] = TPL.reg[i]; pa[i * 2 + 1] = TPL.tvV[i]; } TPL.partAttr = new T.Float32BufferAttribute(pa, 2); }
  geo.setAttribute('part', TPL.partAttr); geo.setIndex(new T.BufferAttribute(out,1));
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 1.1, 0), 1.6); geo.boundingBox = new T.Box3(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2.4, 1));
  return (TPL.sets[key] = geo);
}
// any indexed mesh at a fraction of its triangles (cached)
const LOG = new WeakMap();
function loGeo(g, k = 0.3) {
  if (LOG.has(g)) return LOG.get(g); let lo = null;
  try { const P = g.attributes.position; if (g.index && P.array instanceof Float32Array && !P.isInterleavedBufferAttribute) { const [ix] = MS.simplify(new Uint32Array(g.index.array), P.array, 3, Math.floor(g.index.count * k / 3) * 3, 0.02, []); if (ix.length > 30) { lo = new T.BufferGeometry(); for(const [name,a] of Object.entries(g.attributes))lo.setAttribute(name,a); lo.setIndex(new T.BufferAttribute(ix, 1)); } } } catch (e) { lo = null; }
  LOG.set(g, lo); return lo;
}
// the same body with about a fifth of the triangles, for anyone a few steps from the camera (phones draw a crowd of these)
function geoLo(want) {
  const key = want.join(',') + '|lo'; if (TPL.sets[key] !== undefined) return TPL.sets[key];
  const hi = geoFor(want); let lo = null;
  try { const P = hi.attributes.position, pos = P.array instanceof Float32Array && !P.isInterleavedBufferAttribute ? P.array : Float32Array.from({ length: P.count * 3 }, (_, i) => P.getComponent(i / 3 | 0, i % 3));
    const at=TPL.dyeWeights??=Float32Array.from(TPL.reg,dye=>dye*.25); // keep the edges between skin, cloth and hair
    const [ix, err] = MS.simplifyWithAttributes(new Uint32Array(hi.index.array), pos, 3, at, 1, [1], null, Math.floor(hi.index.count * 0.2 / 3) * 3, 0.012, []);
    if (ix.length > 300) { lo = new T.BufferGeometry(); for(const [name,a] of Object.entries(hi.attributes))lo.setAttribute(name,a); lo.setIndex(new T.BufferAttribute(ix, 1)); lo.boundingSphere = hi.boundingSphere; lo.boundingBox = hi.boundingBox; } } catch (e) { lo = null; }
  return (TPL.sets[key] = lo);
}
// The sculpt carries curved eye decals with independent open and closed poses.
const FACE = { tex: {}, mats: {}, geo: new T.PlaneGeometry(1, 1) };
const hex = c => '#' + c.getHexString(), mixC = (a, b, k) => hex(C(a).lerp(C(b), k));
function eyeTex(col, hair, side, shut, id, youth) {
  // A closed eye has no iris. Reuse the same brow and lashes for every
  // iris colour, keeping the two orientations and every hair tint distinct.
  const key = [shut ? '' : col, hair, side, shut, id, youth].join('|'); if (FACE.tex[key]) return FACE.tex[key];
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 176; const x = cv.getContext('2d'), lash = '#2a1a22';
  x.lineCap = 'round'; x.lineJoin = 'round'; x.save(); if (side > 0) { x.translate(128, 0); x.scale(-1, 1); } // painted as a left eye (outer corner on the left), mirrored for the right
  const angle=([0,10,-4,3,5,-6,9][id]||0)*(1-youth);
  const inner=55+angle-youth*26;
  x.fillStyle=mixC(hair,'#211327',.85);
  x.beginPath(); x.moveTo(1,44);x.quadraticCurveTo(34,19,51,28);
  x.lineTo(123,inner);x.lineTo(115,inner+11);x.quadraticCurveTo(41,32,4,44);x.fill();
  const top=()=>{x.moveTo(7,82);x.bezierCurveTo(34,84-youth*22,82,78-youth*18,117,107-angle*.2);};
  if (shut) { x.strokeStyle = lash; x.lineWidth = 9; x.beginPath(); x.moveTo(10, 112); x.quadraticCurveTo(64, 138, 118, 108); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(12, 113); x.lineTo(2, 122); x.moveTo(24, 121); x.lineTo(17, 132); x.stroke(); }
  else {
    x.save(); x.beginPath(); top(); x.bezierCurveTo(92, 140+youth*12, 28, 139+youth*9, 7, 82); x.closePath(); x.fillStyle = '#f1f2f8'; x.fill(); x.clip();
    let g = x.createLinearGradient(0, 62, 0, 120); g.addColorStop(0, 'rgba(70,80,130,.55)'); g.addColorStop(1, 'rgba(70,80,130,0)'); x.fillStyle = g; x.fillRect(0, 50, 128, 80);
    const cx = 66, cy = 103; g = x.createLinearGradient(0, cy - 46, 0, cy + 44); g.addColorStop(0, mixC(col, '#000010', 0.72)); g.addColorStop(0.45, mixC(col, '#000010', 0.18)); g.addColorStop(0.8, col); g.addColorStop(1, mixC(col, '#ffffff', 0.55));
    x.beginPath(); x.ellipse(cx, cy, 23+youth*8, 30+youth*8, 0, 0, 7); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = mixC(col, '#000010', 0.7); x.stroke();
    // Short radial striations follow the iris, clipped under the lashes.
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1.5;
    for(let n=0;n<19;n++){
      const a=.1+n*.16,c=Math.cos(a),s=Math.sin(a);
      x.beginPath();x.moveTo(cx+15*c,cy+16*s);
      x.lineTo(cx+(23+n%3)*c,cy+(25+n%4)*s);x.stroke();
    }
    x.beginPath(); x.ellipse(cx, cy - 2, 9+youth*4, 17+youth*5, 0, 0, 7); x.fillStyle = mixC(col, '#000008', 0.86); x.fill();
    x.beginPath(); x.ellipse(cx, cy + 27, 19, 9, 0, 0, 7); x.fillStyle = mixC(col, '#ffffff', 0.7); x.globalAlpha = 0.75; x.fill(); x.globalAlpha = 1;
    x.restore();
    x.strokeStyle = lash; x.lineWidth = 7; x.beginPath(); top(); x.stroke();
    x.fillStyle=lash;x.beginPath();top();x.quadraticCurveTo(76,59-youth*21,21,76-youth*5);
    x.lineTo(0,65);x.lineTo(12,93);x.fill(); x.lineWidth = 7; x.beginPath(); x.moveTo(14, 91); x.lineTo(2, 75); x.moveTo(23, 86); x.lineTo(14, 74); x.stroke();
    x.lineWidth = 2.7; x.globalAlpha = 0.73; x.beginPath(); x.moveTo(24, 126); x.quadraticCurveTo(51, 143, 90, 131); x.stroke(); x.globalAlpha = 1;
    x.strokeStyle = 'rgba(160,84,74,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(22, 70); x.quadraticCurveTo(62, 46, 108, 64); x.stroke();
  }
  if(id===3||id===5){
    x.fillStyle='rgba(103,49,22,.58)';
    for(const [a,b] of [[28,149],[46,143],[72,151],[56,156],[83,144]]){
      x.beginPath();x.arc(a,b,2.6,0,Math.PI*2);x.fill();
    }
  }else if(id===6 && side===1){
    x.fillStyle=lash;x.beginPath();x.arc(35,148,4.5,0,Math.PI*2);x.fill();
  }else if(id===4){
    x.fillStyle='#822e73';x.beginPath();x.moveTo(28,135);x.lineTo(35,148);x.lineTo(28,162);x.lineTo(21,148);x.fill();
  }
  const blush=x.createRadialGradient(35,149,0,35,149,39);
  blush.addColorStop(0,'rgba(202,72,74,.29)'); blush.addColorStop(1,'rgba(204,62,60,0)');
  x.fillStyle=blush;x.fillRect(0,118,87,58);
  x.restore();
  if (!shut) { const cx = side > 0 ? 62 : 66; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - 12, 94, 6+youth*2, 7+youth*3, -0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + 15, 120, 5, 5, 0, 0, 7); x.fill(); } // catchlights sit on the same side of both eyes
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (FACE.tex[key] = t);
}
function mouthTex(kind) {
  const key = 'm' + kind; if (FACE.tex[key]) return FACE.tex[key];
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const x = cv.getContext('2d'); x.lineCap = 'round'; x.strokeStyle = '#63373b'; x.lineWidth = 3.4;
  x.beginPath(); if (kind === 1) { x.moveTo(12, 17); x.quadraticCurveTo(27,12,48,17); } else if (kind === 2) { x.moveTo(18, 12); x.quadraticCurveTo(32, 26, 46, 12); x.closePath(); x.fillStyle = '#b8565a'; x.fill(); } else { x.moveTo(11, 14); x.quadraticCurveTo(31, 22 + kind, 53, 11); } x.stroke();
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return (FACE.tex[key] = t);
}
const faceMat = map => { const k = map.uuid; return FACE.mats[k] || (FACE.mats[k] = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); };
// Shared by all speaking rigs. Only the existing mouth plane changes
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

function animateMouth(ch, dt, talking, level) {
  const mouth = ch.mouth;
  if (!mouth || (!talking && !ch.speech)) return;
  if (!mouth.visible || !ch.root.visible) talking = false;
  // Uneven syllable spacing with a short pause between groups.
  const t = ch.t;
  const target = talking ? level ?? Math.max(0, .39 + .56 * Math.sin(18*t + .8*Math.sin(5*t))) *
    Math.min(1, Math.max(0, 1.2 + 1.5*Math.sin(3.4*t))) : 0;
  const previous = ch.speech || 0;
  const k = previous + (target - previous) * -Math.expm1(-28 * dt);
  ch.speech = k < .015 ? 0 : k;
  if (k > .12) {
    mouth.material = speakingMouth();
    mouth.scale.set(.056 + .016*k, .012 + .039*k, 1);
  } else {
    mouth.material = ch.restMouth;
    mouth.scale.set(ch.mouthWidth, .035, 1);
  }
}
// Curved decals stay against the temples in three-quarter and profile shots.
// Coordinates are in bind space, so hair, blink and brows share one transform.
const eyeCards=new Map();
function eyeCard(side,youth,expression){
  const key=[side,youth,expression].join('/');
  if(eyeCards.has(key))return eyeCards.get(key);
  const width=.108+.007*youth;
  const height=(expression===2?.108:.124)+.03*youth;
  const geo=new T.PlaneGeometry(width,height,10,6);
  const p=geo.attributes.position;
  for(let j=0;j<p.count;j++){
    const x=side*.076+p.getX(j);
    const y=1.942-.008*youth+p.getY(j)+side*p.getX(j)*(1-youth)*(expression===2?.082:expression===1?-.056:0);
    const z=.185-1.42*x*x-20*x**4-.01*Math.max(0,(1.911-y)/.058);
    p.setXYZ(j,x,y,z);
  }
  eyeCards.set(key,geo);
  return geo;
}
function makeEyes(ch, look, youth) {
  const head = ch.bones['DEF-head'], col = look.eye || '#3a7be0', hair = look.hair || '#e8e8f0', eyes = [];
  const face = new T.Group(); face.applyMatrix4(TPL.headInv); head.add(face); // authored in the body's rest space
  for (const s of [-1, 1]) {
    const open = faceMat(eyeTex(col, hair, s, 0,look.avatar,youth)), shut = faceMat(eyeTex(col, hair, s, 1,look.avatar,youth)), e = new T.Mesh(eyeCard(s,youth,look.face),open);
    e.renderOrder = 2; e.userData = { open, shut }; face.add(e); eyes.push(e);
  }
  const m = new T.Mesh(FACE.geo, faceMat(mouthTex([0, 3, 1, 5, 2][(look.face | 0) % 5]))); m.scale.set(.114-.024*youth,.035,1); m.position.set(0,1.827+.014*youth,.18); m.rotation.x = 0.12; m.renderOrder = 2; face.add(m);
  ch.mouth = m; ch.mouthWidth=m.scale.x; ch.restMouth = m.material;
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
    const k = Math.pow(1 - u, 0.92) * (0.5 + 0.5 * Math.min(1, u * 5)) + 0.012;
    for (let j = 0; j < RAD; j++) { const q = j / RAD * Math.PI * 2, cs = Math.cos(q), sn = Math.sin(q); out.pos.push(P.x + S.x * cs * w * k + O.x * sn * th * k, P.y + S.y * cs * w * k + O.y * sn * th * k, P.z + S.z * cs * w * k + O.z * sn * th * k); out.u.push(u);out.ridge.push(cs); } }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = base + i * RAD + j, b = base + i * RAD + (j + 1) % RAD; out.idx.push(a, a + RAD, b, b, a + RAD, b + RAD); }
}
function hairGeo(style,id=0) {
  const key=style+'-'+id;
  if (HAIRGEO[key]) return HAIRGEO[key];
  const out = { pos: [], idx: [], u: [], ridge: [] }, L = (a, b, c, w, th = w * 0.42) => lockGeo(out, a, b, c, w, th); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // Vary the part and the sweep of the bangs with the hairstyle.
  const sweep=style==='short'?-.33:style==='bob'?.29:style==='long'?.21:style==='ponytail'?-.24:.09;
  // A part line anchors each grouping. Angles describe the sweep around
  // the temples. The second value controls where a lock crosses the brow.
  const cuts=[
    null,
    [[-1.35,-.49],[-1.08,-.29],[-.92,.05],[-.71,.19],[-.44,.24],[-.12,-.04],[.11,-.25],[.29,.03],[.56,.28],[.85,.14],[1.16,-.31]],
    [[-1.23,-.43],[-.99,-.13],[-.77,.16],[-.5,.14],[-.23,.04],[.07,-.21],[.28,.03],[.57,.21],[.74,.25],[1.03,-.22]],
    [[-1.25,-.36],[-.95,.06],[-.73,.21],[-.33,.24],[-.09,.09],[.09,-.18],[.5,.07],[.77,.17],[1.09,-.21]],
    [[-1.4,-.49],[-1.1,-.31],[-.89,-.11],[-.66,.22],[-.32,.24],[.18,.19],[.54,.27],[.79,.09],[1.07,-.51]],
    [[-1.25,-.48],[-1.01,-.22],[-.84,.15],[-.55,.27],[-.26,.35],[.12,.31],[.46,.22],[.84,.06],[1.13,-.37]],
    [[-1.21,-.28],[-1.08,-.07],[-.84,.11],[-.49,.24],[-.29,.16],[-.14,-.17],[.1,.14],[.34,.27],[.71,.1],[1.15,-.38]]
  ];
  const part=[0,.42,-.62,-.34,.04,-.48,.29][id];
  if(cuts[id]){
    for(const [az,el] of cuts[id]){
      const sign=az<part?-1:1;
      const root=sp(part+.39*(az-part),1.14,1.23);
      const arc=sp(az*.73+part*.27+sign*.25,.72,1.48+r()*.14);
      const tip=sp(az,el,1.18);
      L(root,arc,tip,.051+r()*.014,.028);
      // Fine split tips, with a different curve from the primary mass.
      L(root,sp(az+sign*.13,.56,1.39),sp(az+.081,el-.065,1.16),.014,.008);
    }
    if(id===1){
      // Wind-swept crest, alternating long points and shorter slips.
      for(let j=0;j<11;j++){
        const a=1.09+j*.41;
        const t=j%2?.13:.04;
        L(sp(a,.96),sp(a+.03,1.22,1.48),sp(a+.44,.73+t+r()*.4,1.62+t),.054,.027);
      }
    }
    if(id===3){
      for(let j=-3;j<=3;j++){
        L(new T.Vector3(j*.047,2.082,.117),
          new T.Vector3(j*.062,2.256,.032),
          new T.Vector3(j*.029,2.102,-.224),.066,.025);
      }
    }
    if(id===4||id===5){
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const a=side*(1.03+i*.15);
        L(sp(a*.46,1,1.16),sp(a,.41,1.63),sp(a+.12*side,-.47-i*.08,1.22),.041,.016);
      }
    }
  }else{
  // the fringe, swept a little to one side, longer towards the temples
  for (const az of [-0.92, -0.62, -0.33, -0.05, 0.24, 0.52, 0.8, 1.02]) { const side = Math.abs(az + 0.05), el = .16 + Math.abs(az+sweep)*.09 - side * .51 - r() * 0.06; L(sp(az*.7-sweep, 1.12,1.23), sp(az*.95, .67, 1.39), sp(az+sweep,el,1.13), 0.062 + r() * 0.014, 0.024); }
  }
  for (const s of [-1, 1]) { L(sp(s * 1.15, 0.85), sp(s * 1.3, 0.1, 1.22), new T.Vector3(s * 0.168, 1.775, 0.1), 0.05, 0.022); L(sp(s * 1.5, 0.9), sp(s * 1.55, 0.1, 1.2), new T.Vector3(s * 0.185, 1.83, 0.02), 0.06, 0.024); }
  // Thin, off-centre strands break the outline of the broad locks.
  if(!id)for(const az of [-.89,-.6,-.29,.12,.46,.8]){
    const a=az+sweep*.7;
    L(sp(az-sweep,.95,1.22),sp(a,.53,1.38),
      sp(a+.13,.095-.43*Math.abs(az)+r()*.12,1.16),.019,.009);
  }
  // a second, shorter layer under the fringe so the brow reads as a full mass of hair, and one stray lock standing up on top
  for (const az of [-0.78, -0.48, -0.19, 0.1, 0.38, 0.66, 0.92]) L(sp(az * 0.7, 1.05), sp(az * 0.95, 0.78, 1.2), sp(az + 0.06, 0.36 - Math.abs(az) * 0.3, 1.06), 0.075, 0.02);
  if (!id && PROC_HAIR[style] && style !== 'short') L(new T.Vector3(0, 2.12, 0.03), new T.Vector3(0.02, 2.27, 0.07), new T.Vector3(0.11, 2.2, 0.12), 0.034, 0.02);
  if (style === 'long' || style === 'twin' || style === 'ponytail' || style === 'wild') for (const s2 of [-1, 1]) { L(sp(s2 * 1.05, 0.8), new T.Vector3(s2 * 0.235, 1.86, 0.14), new T.Vector3(s2 * 0.15, 1.5, 0.15), 0.05, 0.02); L(sp(s2 * 1.25, 0.75), new T.Vector3(s2 * 0.25, 1.8, 0.08), new T.Vector3(s2 * 0.19, 1.58, 0.1), 0.04, 0.018); }
  for (const az of [-2.6, -1.9, -1.2, 1.2, 1.9, 2.6, 3.14]) L(new T.Vector3(Math.sin(az) * 0.03, 2.125, Math.cos(az) * 0.03 - 0.02), sp(az, 0.95, 1.16), sp(az + 0.15, 0.35, 1.1), 0.1, 0.03);
  // Two staggered layers sweep over the crown and taper at the nape.
  // The back of the head fills the centre of the normal play camera.
  if(!['buzz','fade','cornrows'].includes(style)){
    const crop=style==='short'||style==='bob';
    for(let i=0;i<15;i++){
      const a=1.32+i*.26;
      const dx=Math.sin(a),dz=Math.cos(a);
      L(new T.Vector3(-.035,2.133,-.012),sp(a-.14,.83,1.59),
        sp(a+.18,.12+r()*.26,1.14),.078,.034);
      L(sp(a,.76,1.07),sp(a+.11,.04,1.45),
        new T.Vector3(dx*.176+.018,1.716+r()*.092+(crop?.02:0),dz*.23-.033),.061,.028);
    }
  }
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
  // Older saves name styles whose geometry used to live on the retired body.
  // Build the silhouettes once per style and share them across residents.
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  if(style==='high'||style==='mohawk'||style==='bun'){
    for(let j=0;j<12;j++){
      const a=Math.PI*j/6,x=Math.sin(a),z=Math.cos(a);
      if(style==='bun')L(v(x*.06,2.08,z*.05-.12),v(x*.22,2.24,z*.21-.13),v(0,2.26,-.12),.085,.065);
      else if(style==='high')L(sp(a,.94),v(x*.19,2.32,z*.17),v(x*.12,2.32,z*.12),.083,.065);
      else L(v(0,2.09,(j-6)*.026),v(.04,2.24,(j-6)*.036),v(0,2.32-Math.abs(j-6)*.021,(j-6)*.049),.058,.036);
    }
  }else if(style==='afro'||style==='curly'){
    const size=style==='afro'?1.54:1.28;
    for(let i=0;i<35;i++){
      const a=i*2.4,e=.02+1.35*i/35;
      L(sp(a,e,.89),sp(a+.26,e,size+.25),sp(a+.46,e-.12,size-.15),.092,.08);
    }
  }else if(['locs','twists','braids'].includes(style)){
    for(let i=0;i<13;i++){
      const a=1.23+i*.32,len=style==='twists'?.25:style==='braids'?.61:.45;
      const x=Math.sin(a)*.215,z=Math.cos(a)*.21;
      L(sp(a,.84),sp(a,-.08,1.28),v(x,1.98-len+r()*.08,z),.046,.038);
      if(style==='braids')L(sp(a+.13,.61),v(x-.06,1.72,z),v(x+.04,1.39,z),.031,.027);
    }
  }else if(style==='cornrows'||style==='fade'||style==='buzz'){
    for(let j=-4;j<=4;j++){
      const x=j*.039,h=style==='buzz'?2.2:style==='fade'?2.29:2.33;
      L(v(x,2.03,.16),v(x,h-.007*j*j,0),v(x,2,-.18),style==='cornrows'?.018:.042,.024);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out.pos, 3)); g.setAttribute('ridge',new T.Float32BufferAttribute(out.ridge,1)); g.setAttribute('lockU', new T.Float32BufferAttribute(out.u, 1)); g.setIndex(out.idx); g.computeVertexNormals(); return (HAIRGEO[key] = g);
}
const PROC_HAIR = { spiky: 1, long: 1, short: 1, ponytail: 1, twin: 1, bob: 1, wild: 1 }, hairInk = inkMaterial(0.007, 0x241a26), lockInk = new T.MeshBasicMaterial({ color: 0x241a26, side: T.BackSide });
lockInk.onBeforeCompile = sh => { swayPatch(sh); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * 0.0045;'); }; lockInk.customProgramCacheKey = () => 'lockink';
const HMAT = new Map();
function hairMat(color, tip) { // locks run darker at the root and melt into a second colour at the tip
  const key = color + tip; let m = HMAT.get(key); if (m) return m;
  // jet black reads as a hole in the picture: anime black hair is a deep ink blue that still shows its locks and shine
  const hc = C(color), hl = hc.r * 0.3 + hc.g * 0.59 + hc.b * 0.11; if (hl < 0.03) hc.lerp(C('#2a3052'), 0.7);
  m = new T.MeshToonMaterial({ color: hc, gradientMap: GRAD }); const tc = C(tip);
  m.onBeforeCompile = sh => { patchAnime(sh, 1); swayPatch(sh); sh.uniforms.uTip = { value: tc };
    sh.vertexShader = 'attribute float lockU; attribute float ridge; varying float vLU; varying float vRidge;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLU = lockU; vRidge=ridge;');
    sh.fragmentShader='uniform vec3 uTip; varying float vLU; varying float vRidge;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      gHair=1.;
      float across=abs(vRidge);
      float core=1.-smoothstep(.45,1.,across);
      float sheen=1.-smoothstep(.035,.085,abs(vLU-.54+.07*vRidge));
      float streak=smoothstep(.972,1.,cos(16.*vRidge+vLU*2.));
      diffuseColor.rgb*=mix(.48,1.04,core)*mix(.72,1.,smoothstep(.1,.38,vLU));
      diffuseColor.rgb=mix(diffuseColor.rgb,uTip,smoothstep(.55,1.,vLU)*.41);
      diffuseColor.rgb+=vec3(.065,.069,.09)*(sheen*.57+streak*.15)*core;
    `);
  };
  m.customProgramCacheKey = () => 'hairtip'; HMAT.set(key, m); return m;
}
function makeHair(ch, look, style) {
  const hc = look.hair || '#e8e8f0', tip = look.tip || hex(C(hc).lerp(C(look.accent || look.eye || '#8fd3ff'), 0.42).lerp(C('#ffffff'), 0.22));
  const g = hairGeo(style,look.modern?0:look.avatar), m = new T.Mesh(g, hairMat(hc, tip)); m.castShadow = true; const ink = new T.Mesh(g, lockInk); ch.face.add(m, ink); ch.gear.hair = m; ch.gear.hairInk = ink;
}

const _d = new T.Vector3(), _up = new T.Vector3(0, 1, 0), _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion();
// look: { skin, hair, style, coat, trim, legs, boots, eye, face (0-7), scarf, cape, sword, height }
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
  if(look.avatar!==1||look.modern||look.relation==='Elias'||look.relation==='Leo')return look;
  return {...look,avatar:6};
}
export function makeCharacter(look = {}, poseOnly = false, lazyActions = false) {
  if(look.relation)look=nonPlayerLook(look);
  if (look.avatar && !look.modern) look={...look,...suits[look.avatar]};
  const root = new T.Group(), body = skClone(TPL.scene); root.add(body);
  let mesh = null; body.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const style = (PROC_HAIR[look.style] || HAIR[look.style]) ? look.style : STYLE_MAP[look.style] || 'spiky';
  const age=ages.includes(look.age)?look.age:18;
  const youth=(18-age)/6;
  // The common body, one costume and one facial sculpt share a single draw.
  const want = [suits[look.avatar]?look.avatar:0,7+ages.indexOf(age)];
  const order=!look.modern && TPL.knight?.[look.avatar];
  const knight=order?.stories?.[look.relation]?.() ||
    (!look.relation && age===18 && order?.college?.()) ||
    (age===12 && order?.apprentice) || order;
  const geo = knight ? (look.sword===false?(knight.empty||(look.unarmedScene&&knight.unarmed)||knight.sheathed):knight.geometry) : geoFor(want), lo = !knight && lazyActions && MS.supported ? geoLo(want) : null;
  mesh.geometry = geo; mesh.material = knight ? knightMaterial(knight,youth,look.avatar,look.relation,look.stitch,look.wool) : bodyMaterial(look); mesh.castShadow = true; mesh.frustumCulled = false;
  // Story companions use the embroidered costume shader instead of
  // patchAnime. Only their free-camera view may veil a foreground body.
  if(knight&&look.relation){
    const costume=mesh.material.onBeforeCompile;
    mesh.material.onBeforeCompile=(shader,renderer)=>{
      costume(shader,renderer);
      patchFade(shader);
      shader.uniforms.uCamFade=COMPANION_FADE;
    };
    mesh.material.customProgramCacheKey=()=>'embroidered-companion';
  }
  const ink = knight ? null : new T.SkinnedMesh(geo, characterInk(look.avatar));
  if(ink){ink.bind(mesh.skeleton, mesh.bindMatrix); ink.frustumCulled = false; mesh.parent.add(ink);}
  // Even with frustum culling off, Three sorts a SkinnedMesh by its own
  // sphere. A null sphere skins every vertex on the CPU on first sight,
  // once for the body and again for the outline. Both share the same
  // authored sort center. Keep the spheres independent of the template.
  // Draw outlines after opaque surfaces even if a moving limb shifts the
  // computed sort centre. This also keeps close facial contours stable.
  if(ink)ink.renderOrder=1;
  mesh.boundingSphere = geo.boundingSphere.clone();
  if(ink)ink.boundingSphere = geo.boundingSphere.clone();
  const bones = {}; mesh.skeleton.bones.forEach(b => { bones[bk(b.name)] = b; });
  const k = (look.height || 1.78) / (TPL.height + 0.14); body.scale.setScalar(k);
  // Grow the legs and reach independently. Compensate at the hips so
  // the soles stay on the ground, and at the head to preserve face width.
  const LEG=look.leg||1.19-.235*youth;
  const width=(knight?[0,1.075,.927,.964,.932,1.004,1.036][look.avatar]:1.035)-.147*youth,head=look.head||(knight ? (look.avatar===1 ? .646+.227*youth : .699+.174*youth) : .77+.242*youth);
  body.scale.x*=width;
  const stature=knight?[0,1,.951,.981,1.012,.993,1][look.avatar]:1;
  body.scale.multiplyScalar(stature);
  const skullWidth=head*(knight&&look.avatar===1?1-.053*(1-youth):1);
  bones['DEF-head'].scale.set(skullWidth/width,head,head);
  for (const sd of ['L','R']){
    bones['DEF-thigh'+sd].scale.set(.96,LEG,.96);
    bones['DEF-foot'+sd].scale.set(.9/.96,.9/LEG,.9/.96);
    const tailored=knight && look.avatar>=2 && look.avatar<=5;
    // A child's palm should still reach below the belt. Distribute the
    // reach between arm and forearm and keep the glove large enough to grip.
    const palm=knight ? (tailored ? .91 : .98)-.05*youth : .92-.072*youth;
    bones['DEF-hand'+sd].scale.setScalar(palm);
    const reach=knight?1.109-.095*youth:1.055-.125*youth;
    bones['DEF-upper_arm'+sd].scale.set(.965-.055*youth,reach,.965-.055*youth);
    if(knight)bones['DEF-forearm'+sd].scale.y=1.054;
  }
  body.position.y=.96*(LEG-1)*body.scale.y;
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
  if (!knight && look.scarf) { // a scarf round the neck, its tail down the back
    const s = new T.Group(), m = toon(look.scarf, { side: T.DoubleSide });
    const ring = new T.Mesh((gearGeo.scarf ??= new T.TorusGeometry(0.105, 0.05, 8, 16)), m); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1.15, 0.8); s.add(ring);
    const tail = new T.Mesh((gearGeo.scarfTail ??= new T.BoxGeometry(0.09, 0.42, 0.03).translate(0, -0.21, 0)), m); tail.position.set(0.07, -0.02, -0.11); tail.rotation.x = 0.25; s.add(tail); ch.gear.tail = tail;
    s.position.y = 0.03; hang('DEF-neck', s); ch.gear.scarf = s;
  }
  if (!knight && look.cape) { // a short cape off the shoulders, in panels so it can sway
    const m = toon(look.cape, { side: T.DoubleSide }), cg = own(new T.PlaneGeometry(0.5, 0.8, 4, 6)); cg.translate(0, -0.4, 0);
    const cape = new T.Mesh(cg, m); cape.position.set(0, 0.16, -0.13); cape.rotation.x = 0.16; hang('DEF-spine003', cape); ch.gear.cape = cape; cape.castShadow = true;
  }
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
  if(knight){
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
  ch.eyes = makeEyes(ch, look, youth); makeHair(ch, look, style);

  if (look.tails !== false && !lazyActions) { // the coat's skirts: open at the front, flaring to the knee, trimmed at the hem; they stream back as you run
    const AZ = 16, YS = 12, pos = [], col = [], idx = [], cg2 = C('#cfc4ff'), cc = C(look.coat || '#1d2740'), ct = C(look.trim || '#c23b3b'), cd = cc.clone().multiplyScalar(0.8);
    for (let i = 0; i <= AZ; i++) { const az = 0.42 + (i / AZ) * (Math.PI * 2 - 0.84); for (let j = 0; j <= YS; j++) { const d = j / YS, fl = 1.02 + d * 0.42 + Math.sin(az * 4) * 0.03 * d; pos.push(Math.sin(az) * 0.215 * fl, 1.125 - d * (0.5 + 0.06 * Math.cos(az)), -0.01 + Math.cos(az) * 0.135 * fl); const c = j === YS ? ct : j === YS - 1 ? cg2 : (i % 4 === 0 ? cd : cc); col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < AZ; i++) for (let j = 0; j < YS; j++) { const a = i * (YS + 1) + j, b = a + YS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const tails = new T.Mesh(g, animeMat('#ffffff', { vertexColors: true, side: T.DoubleSide })); tails.castShadow = true; tails.userData.base = Float32Array.from(pos);
    const hold = new T.Group(); hold.applyMatrix4(TPL.hipsInv); hold.add(tails, new T.Mesh(g, hairInk)); bones['DEF-hips'].add(hold); ch.gear.tails = tails;
  }
  ch.setEyes = shutNow => { for (const e of ch.eyes) e.material = shutNow ? e.userData.shut : e.userData.open; };
  ch.lodLo = false; const hair = ch.gear.hair, hairHi = hair && hair.geometry, hairLo = lazyActions && hair && MS.supported ? loGeo(hairHi) : null;
  ch.lod = far => { if (far === ch.lodLo) return; ch.lodLo = far; if (lo) mesh.geometry = ink.geometry = far ? lo : geo; if (hairLo) hair.geometry = far ? hairLo : hairHi; if (ch.gear.hairInk) ch.gear.hairInk.visible = !far; };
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
  if (ch.gear.cape) { const pa = ch.gear.cape.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const y = -pa.getY(i); pa.setZ(i, -y * (0.12 + Math.min(0.6, sp * 0.1)) + Math.sin(ch.t * 3 + y * 5 + pa.getX(i) * 3) * 0.035 * y * (1 + sp * 0.3)); } pa.needsUpdate = true; ch.gear.cape.geometry.computeVertexNormals(); }
  if (ch.gear.tails && (sp > 0.05 || ch.tailsMoved || (ch.tailF = (ch.tailF | 0) + 1) % 3 === 0)) { const g = ch.gear.tails.geometry, pa = g.attributes.position.array, b = ch.gear.tails.userData.base, back = Math.min(0.22, sp * 0.034);
    for (let i = 0; i < pa.length; i += 3) { const d = (1.125 - b[i + 1]) * 2, w = Math.sin(ch.t * (2.2 + sp * 0.8) + b[i] * 9 + b[i + 2] * 7) * (0.012 + Math.min(0.03, sp * 0.006)) * d; pa[i] = b[i] * (1 + w); pa[i + 2] = b[i + 2] * (1 + w) - d * d * back; pa[i + 1] = b[i + 1] + d * d * back * 0.35; }
    g.attributes.position.needsUpdate = true; ch.tailsMoved = sp > 0.05; }
  if (ch.gear.tail) ch.gear.tail.rotation.x = 0.25 + Math.min(0.9, sp * 0.16) + Math.sin(ch.t * 4) * 0.08;
  if (st.talk || ch.speech) animateMouth(ch, dt, st.talk && !st.gentle, st.perform ? st.voiceLevel : null);
  // Tighten the eyes through a cut, then relax back into the idle pose.
  // Keep the eye centre fixed and leave shared materials untouched.
  if(ch.eyes && !ch.lodLo){
    const target=st.gentle?0:ch.swingT>0||st.cast||st.aim?1:0;
    if(target || ch.focus){
      ch.focus=(ch.focus||0)+(target-(ch.focus||0))*(-Math.expm1(-dt*(target?23:10)));
      if(ch.focus<.002)ch.focus=0;
      for(const eye of ch.eyes){
        eye.scale.y=1-.165*ch.focus;
        eye.position.y=1.925*(1-eye.scale.y);
      }
    }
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
