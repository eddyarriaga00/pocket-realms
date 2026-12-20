// Trees, bushes, rocks and plants from Quaternius' Stylized Nature MegaKit (CC0, quaternius.com), packed by
// tools/build_nature.mjs into models/nature.glb. Each model comes as a near copy and a lighter "_far" copy.
// Leaves are white masks: the world tints them per tree (maple red, blossom pink, frosted pines) through instance colours.
import * as T from 'three';
import { cherryFlowers } from './sakura.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GRAD, patchAnime } from './character.js';

export const KIT = { ready: false, parts: {} }; // model name -> [{ geo, role, tex }]
const CUT = new Set(['cherry', 'leafN', 'leafT', 'leafP', 'plants', 'flowers']); // alpha-cut cards
const LEAF = new Set(['cherry', 'leafN', 'leafT', 'leafP']);

// the file is quantized and meshopt-packed; unpack every attribute to plain floats in world units
export function plain(a) { const n = a.count, s = a.itemSize, o = new Float32Array(n * s);
  for (let i = 0; i < n; i++) { o[i * s] = a.getX(i); if (s > 1) o[i * s + 1] = a.getY(i); if (s > 2) o[i * s + 2] = a.getZ(i); if (s > 3) o[i * s + 3] = a.getW(i); } return new T.BufferAttribute(o, s); }

// Bake the short-range contact shadow into the existing vertex colour
// stream once. Old offline files use white, with no shader variant.
export function kitColor(src){
  const {position,color,_cavity}=src.attributes;
  const out=new Uint8Array(position.count*3);
  if(!color&&!_cavity)out.fill(255);
  else for(let i=0,j=0;i<position.count;i++){
    const shade=_cavity?Math.round(255*_cavity.getX(i)):255;
    out[j++]=color?Math.round(shade*color.getX(i)):shade;
    out[j++]=color?Math.round(shade*color.getY(i)):shade;
    out[j++]=color?Math.round(shade*color.getZ(i)):shade;
  }
  return new T.BufferAttribute(out,3,true);
}

// a white bark with dark marks, for birches
function birchTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#ece7dc'; x.fillRect(0, 0, 128, 128);
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${40 + r() * 30},${36 + r() * 24},${34 + r() * 20},${0.5 + r() * 0.45})`; const w = 6 + r() * 26, px = r() * 128, py = r() * 128, h = 1.5 + r() * 3; for (const ox of [-128, 0, 128]) x.fillRect(px + ox, py, w, h); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
let _birch = null;

export const CROWN = 5; /* height where foliage starts, before the tree's own scale */
export const kitLoad = new Promise(res => {
  // Procedural mode never uses this asset or the late model swap.
  if (/[?&]drawn\b/.test(location.search)) return res(KIT);
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(new URL('../../models/nature.glb', import.meta.url).href, g => {
    g.scene.updateMatrixWorld(true);
    for (const node of g.scene.children) {
      const meshes = node.isMesh ? [node] : node.children.filter(c => c.isMesh);
      KIT.parts[node.name] = meshes.map(m => { const src = m.geometry, geo = new T.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) if (src.attributes[k]) geo.setAttribute(k, plain(src.attributes[k]));
        geo.setAttribute('color',kitColor(src));
        // The transform only changes vertices. Keep the loader's typed index
        // unless its view would retain a larger shared glTF buffer.
        const index = src.index;
        geo.setIndex(index.array.byteLength === index.array.buffer.byteLength ? index : index.clone());
        geo.applyMatrix4(m.matrixWorld); geo.computeBoundingSphere();
        const tex = m.material.map; if (tex) tex.anisotropy = 4;
        return { geo, role: m.material.name, tex }; });
      /* Tall trunks, high crowns. The kit's trees start their foliage at head height, which puts the camera inside
         the leaves. Lift every crown to CROWN and stretch the trunk under it, like the cedars of an old forest. */
      if (/^(Pine|CommonTree)_/.test(node.name)) { const ps = KIT.parts[node.name]; let low = 99;
        for (const q of ps) if (!/^bark/.test(q.role)) { const a = q.geo.attributes.position; for (let i = 0; i < a.count; i++) low = Math.min(low, a.getY(i)); }
        if (low > .3 && low < CROWN) { const L = CROWN - low, k = CROWN / low;
          for (const q of ps) { const a = q.geo.attributes.position, bark = /^bark/.test(q.role); for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setY(i, bark && y < low ? y * k : y + L); } a.needsUpdate = true; q.geo.computeBoundingSphere(); } } }
    }
    KIT.ready = true; res(KIT);
  }, undefined, e => { console.warn('nature kit did not load; keeping the drawn trees', e); res(KIT); });
});

// Share vertex displacement between visible foliage and its shadow silhouette.
// The depth pass already samples the cutout, so no extra geometry is needed.
function applyWind(s, UT, leaf) {
  s.uniforms.uT = UT;
  s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz; float sw = min(5.0, max(0.0, position.y - 0.9));
        transformed.x += sin(uT * 1.5 + ip.x * 0.5 + ip.z * 0.3) * 0.03 * sw; transformed.z += cos(uT * 1.1 + ip.x * 0.3) * 0.02 * sw;
        ${leaf ? 'transformed += normal * sin(uT * 2.7 + position.x * 3.1 + position.z * 2.3 + ip.x) * 0.035 * min(sw, 1.5);' : ''}
      #endif`);
}

const MATS = new Map();
// toon-shaded like the rest of the world; leaves sway in the wind and let some light through
// Both LODs use the same seasonal tint. Never rebuild tree instances
// while the snow settles or a player resumes a winter task.
export const canopyFrost={value:0};
export function kitMat(role, tex, ghost, UT) {
  const k = role + '|' + ghost; let m = MATS.get(k); if (m) return m;
  const cut = CUT.has(role), leaf = LEAF.has(role);
  // Alpha testing runs after texture alpha is multiplied by opacity.
  // Keep the same cutout shape as the solid canopy. Many leaf cards overlap
  // along the sightline, so each needs much less opacity than the trunk.
  if (ghost && leaf) {
    // Only the translucent silhouette is needed here. Avoid lighting every
    // overlapping card and keep a clear window over the player at screen center.
    const opacity = .012;
    m = new T.MeshBasicMaterial({ vertexColors: true, map: tex, side: T.DoubleSide,
      transparent: true, depthWrite: false, forceSinglePass: true, opacity, alphaTest: opacity * .5 });
    m.onBeforeCompile = s => {
      applyWind(s, UT, true);
      s.vertexShader = 'varying float vClearance;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vec2 screen = gl_Position.xy / max(gl_Position.w, 0.001);
        vClearance = smoothstep(.06, .52, dot(screen, screen));`);
      s.fragmentShader = 'varying float vClearance;\n' + s.fragmentShader.replace('#include <alphatest_fragment>',
        '#include <alphatest_fragment>\n diffuseColor.a *= vClearance;');
    };
    m.customProgramCacheKey = () => 'kitCanopySilhouette';
    MATS.set(k, m);
    return m;
  }
  const opacity = ghost ? .13 : 1;
  m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD, map: tex,
    alphaTest: cut ? opacity * .5 : 0, side: T.DoubleSide, transparent: ghost,
    opacity, depthWrite: !ghost, forceSinglePass: ghost });
  m.customProgramCacheKey = () => 'kit' + cut + leaf + ghost;
  m.onBeforeCompile = s => { patchAnime(s); applyWind(s, UT, leaf);
    if(leaf){
      s.uniforms.uFrost=canopyFrost;
      s.fragmentShader='uniform float uFrost;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',
        `#include <alphatest_fragment>
          float snowLight=dot(diffuseColor.rgb,vec3(.24,.62,.14));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.71,.86)*(.56+.62*snowLight),uFrost*.95);`);
    }
    if (cut) { // cards keep the normal they were given (rounded over the crown), lit the same on both faces
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
      if (leaf) s.fragmentShader = s.fragmentShader.replace('aSh = getShadowMask(),', 'aSh = mix(getShadowMask(), 1.0, 0.4),'); } };
  MATS.set(k, m); return m;
}
const DEPTH = new Map();
export function kitDepth(role, tex, UT) {
  if (!CUT.has(role)) return undefined;
  let d = DEPTH.get(role);
  if (!d) {
    d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.5, side: T.DoubleSide });
    if (LEAF.has(role)) {
      d.onBeforeCompile = s => applyWind(s, UT, true);
      d.customProgramCacheKey = () => 'kitLeafDepth';
    }
    DEPTH.set(role, d);
  }
  return d;
}

// One kind of plant drawn as several instanced meshes (bark, leaves, flowers) that move together.
// It answers to the same calls as an InstancedMesh, so the world can fill it the same way.
const WHITE = new T.Color(1, 1, 1);
export class KitSet {
  constructor(name, cap, UT, o = {}) {
    let parts = KIT.parts[name] || []; if (o.birch) parts = parts.map(p => p.role === 'bark' ? { ...p, role: 'barkB', tex: _birch || (_birch = birchTex()) } : p);
    if (o.cherry) parts = parts.map(p => LEAF.has(p.role) ? { ...p, role:'cherry', tex:cherryFlowers() } : p);
    this.cap = cap; this.tint = o.tint || null;
    this.parts = parts.map(p => { const s = new T.InstancedMesh(p.geo, kitMat(p.role, p.tex, !!o.ghost, UT), cap);
      s.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); s.frustumCulled = false; s.count = 0;
      if (o.ghost) s.renderOrder = 5; else { s.castShadow = o.shadow !== false; s.receiveShadow = true; s.customDepthMaterial = kitDepth(p.role, p.tex, UT); }
      s.userData.role = p.role; return s; });
    const self = this;
    this.instanceMatrix = { set needsUpdate(v) { for (const p of self.parts) p.instanceMatrix.needsUpdate = v; } };
    this.instanceColor = { set needsUpdate(v) { for (const p of self.parts) p.instanceColor.needsUpdate = v; } };
  }
  addTo(g) { for (const p of this.parts) g.add(p); return this; }
  removeFrom(g) { for (const p of this.parts) g.remove(p); }
  setMatrixAt(i, m) { for (const p of this.parts) p.setMatrixAt(i, m); }
  // c tints every part; with a tint function, each part asks it for its own colour (bark one colour, leaves another)
  setColorAt(i, c, hs = 0) { for (const p of this.parts) p.setColorAt(i, this.tint ? this.tint(p.userData.role, hs, c) : c || WHITE); }
  set count(n) { for (const p of this.parts) p.count = n; }
  get count() { return this.parts.length ? this.parts[0].count : 0; }
}
