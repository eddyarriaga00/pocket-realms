// Full anime character models (VRM, made in VRoid Studio, CC0) worn as a "skin" over the game's own animated rig.
// The game keeps animating its hidden body; each frame the pose is copied bone by bone onto the model, so every
// clip the game already has (idle, walk, run, sword swing) works on any model without re-authoring.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VRMLoaderPlugin, VRMUtils } from '../vendor/three-vrm.module.min.js';
import { CAMFADE } from './character.js';

export const AVATARS = [null, { name: 'Shibu' }, { name: 'Shino' }, { name: 'Vivi' }, { name: 'Vita' }, { name: 'Victoria' }, { name: 'Fumiriya' }];
// VRM humanoid bone -> the game rig's bone
const MAP = { hips: 'DEF-hips', spine: 'DEF-spine001', chest: 'DEF-spine002', upperChest: 'DEF-spine003', neck: 'DEF-neck', head: 'DEF-head' };
for (const [s, S] of [['left', 'L'], ['right', 'R']]) Object.assign(MAP, { [s + 'Shoulder']: 'DEF-shoulder' + S, [s + 'UpperArm']: 'DEF-upper_arm' + S, [s + 'LowerArm']: 'DEF-forearm' + S, [s + 'Hand']: 'DEF-hand' + S, [s + 'UpperLeg']: 'DEF-thigh' + S, [s + 'LowerLeg']: 'DEF-shin' + S, [s + 'Foot']: 'DEF-foot' + S, [s + 'Toes']: 'DEF-toe' + S });
const FINGERS = ['Index', 'Middle', 'Ring', 'Little'].flatMap(f => ['Proximal', 'Intermediate', 'Distal'].map(p => f + p));

const TPL = new Map(), LOADING = new Map(); let loader = null, srcRest = null;
export function setSourceRest(map) { srcRest = map; } // the game rig's rest pose: bone key -> world quaternion
export const skinReady = id => TPL.has(id);
const failures = new Map();
export const skinFailed = id => failures.has(id);
export const skinBusy = () => LOADING.size > 0; // a model still downloading
export const LOADP = {}; // download progress of each model, 0 to 1
// Do not decompress all six hero previews at once on memory-constrained phones.
let mobileQueue = Promise.resolve();
export function loadSkin(id, base = 'models/avatars/') {
  if (TPL.has(id)) return Promise.resolve(TPL.get(id));
  if (LOADING.has(id)) return LOADING.get(id);
  const failure = failures.get(id);
  if (failure && performance.now() < failure.retryAt) return failure.result;
  if (!loader) { loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p)); }
  // Render and portrait requests share one retry budget. A missing file
  // must not monopolize the mobile download queue on every animation frame.
  const load = async () => {
    try {
      const g = await loader.loadAsync(`${base}a${id}.vrm`, e => {
        if (e.total) LOADP[id] = e.loaded / e.total;
      });
      const t = prepare(g.userData.vrm);
      TPL.set(id, t);
      failures.delete(id);
      return t;
    } catch (e) {
      const delay = Math.min(30000, failure ? failure.delay * 2 : 1000);
      failures.set(id, {delay, retryAt: performance.now() + delay, result: Promise.resolve(null)});
      delete LOADP[id];
      console.warn('avatar', id, e);
      return null;
    } finally {
      LOADING.delete(id);
    }
  };
  const pr = matchMedia('(pointer: coarse)').matches ? (mobileQueue = mobileQueue.then(load)) : Promise.resolve().then(load);
  LOADING.set(id, pr); return pr;
}

// one model has 70 to 110 little meshes (every lock of hair is its own). Meshes that share a material and a skeleton
// are welded into one, which takes a character from ~90 draw calls to ~20
function sharedGeometry(list, names) {
  // VRM exports each lock as an index range over the same vertex streams.
  // Joining the ranges avoids duplicating the full head for every lock.
  const first = list[0].geometry;
  if (!list.every(({geometry:g}) => g.index &&
      names.every(n => g.attributes[n] === first.attributes[n]))) return null;
  const Index = first.attributes.position.count < 65535 ? Uint16Array : Uint32Array;
  const indices = new Index(list.reduce((n,m) => n + m.geometry.index.count, 0));
  let offset = 0;
  for (const {geometry:g} of list) {
    indices.set(g.index.array, offset);
    offset += g.index.count;
  }
  const result = new T.BufferGeometry();
  for (const n of names) result.setAttribute(n,first.attributes[n]);
  result.setIndex(new T.BufferAttribute(indices,1));
  return result;
}
function weld(scene) {
  const groups = new Map();
  scene.traverse(o => { if (!o.isSkinnedMesh || o.geometry.morphAttributes.position) return; const mats = Array.isArray(o.material) ? o.material : [o.material]; const key = o.parent.uuid + '|' + mats.map(m => m.uuid).join(','); (groups.get(key) || groups.set(key, []).get(key)).push(o); });
  for (const list of groups.values()) { if (list.length < 2) continue;
    const names = Object.keys(list[0].geometry.attributes); if (!list.every(m => Object.keys(m.geometry.attributes).length === names.length && names.every(n => m.geometry.attributes[n]))) continue;
    let geo = sharedGeometry(list,names); if (!geo) try { geo = mergeGeometries(list.map(m => { const g = m.geometry.clone(); g.clearGroups(); return g; }), false); } catch (e) { geo = null; } if (!geo) continue;
    const first = list[0], mats = Array.isArray(first.material) ? first.material : [first.material]; if (mats.length > 1) for (let i = 0; i < mats.length; i++) geo.addGroup(0, geo.index.count, i);
    const m = new T.SkinnedMesh(geo, first.material); m.name = first.name + '_welded'; m.bind(first.skeleton, first.bindMatrix); m.frustumCulled = false; first.parent.add(m);
    for (const o of list) { o.parent.remove(o); o.geometry.dispose(); }
  }
}
// the same near-lens dither the game's own materials use (see patchAnime), on the models' MToon shaders
function camFade(m) { if (!m || m.userData.camFade) return; m.userData.camFade = 1; const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); if (!sh.fragmentShader.includes('#include <clipping_planes_fragment>') || !sh.fragmentShader.includes('vViewPosition')) return; sh.uniforms.uCamFade = CAMFADE;
    sh.fragmentShader = 'uniform float uCamFade;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (uCamFade > 0.0) { float cfD = length(vViewPosition); if (cfD < uCamFade && smoothstep(uCamFade * 0.55, uCamFade, cfD) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard; }');
    // a soft knee on the lit colour: pale hair and white cloth under a near lamp roll off gently instead of clipping to a white glare
    const knee = '\n { float kM = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); if (kM > 0.8) gl_FragColor.rgb *= (0.8 + (kM - 0.8) / (1.0 + (kM - 0.8) * 4.0)) / kM; }';
    for (const inc of ['#include <dithering_fragment>', '#include <fog_fragment>']) if (sh.fragmentShader.includes(inc)) { sh.fragmentShader = sh.fragmentShader.replace(inc, inc + knee); break; } }; }
// Group only identical skinning palettes. A mesh keeps its own bind matrix,
// material and morph weights. Bone order and every inverse must agree.
function paletteGroups(scene) {
  const groups = new Map();
  scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh || groups.has(mesh.skeleton)) return;
    const s = mesh.skeleton;
    for (const p of groups.values()) {
      if (p.bones.length === s.bones.length && p.bones.every((bone, i) =>
        bone === s.bones[i] && p.boneInverses[i].equals(s.boneInverses[i]))) {
        groups.set(s, p);
        return;
      }
    }
    groups.set(s, s);
  });
  return groups;
}

// Record the imported hierarchy before the hero can attach equipment.
// A fresh actor only copies these nodes, never the hero's live children.
// Parent and bone indices are stable even when node names repeat.
function bodyLayout(scene) {
  const nodes = [], indices = new Map(), bindings = [];
  const groups = paletteGroups(scene), palettes = new Map();
  scene.traverse(source => {
    const index = nodes.length;
    indices.set(source, index);
    nodes.push({source, parent: indices.get(source.parent)});
    if (source.isSkinnedMesh) bindings.push({index, palette: groups.get(source.skeleton)});
  });
  for (const palette of new Set(groups.values())) {
    palettes.set(palette, palette.bones.map(b => indices.get(b)));
  }
  return {nodes, bindings, palettes};
}

function cloneBody(layout, skeletons, byName, weights) {
  const copies = new Array(layout.nodes.length);
  for (let i=0; i<copies.length; i++) {
    const {source, parent} = layout.nodes[i];
    const copy = copies[i] = source.clone(false);
    if (i) copies[parent].add(copy);
    byName[copy.name] = copy;
    if (copy.morphTargetInfluences?.length) {
      copy.morphTargetInfluences.fill(0);
      weights.set(copy.geometry, copy.morphTargetInfluences);
    }
  }
  for (const [palette, indices] of layout.palettes) {
    const bones = indices.map(index => copies[index]);
    skeletons.set(palette, new T.Skeleton(bones, palette.boneInverses));
  }
  for (const {index, palette} of layout.bindings) {
    const mesh = copies[index];
    mesh.bind(skeletons.get(palette), mesh.bindMatrix);
  }
  return copies[0];
}

function prepare(vrm) {
  VRMUtils.rotateVRM0(vrm); // older models face backwards
  vrm.humanoid.autoUpdateHumanBones = false; // we pose the real bones ourselves
  weld(vrm.scene);
  vrm.scene.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; for (const m of Array.isArray(o.material) ? o.material : [o.material]) camFade(m); } });
  vrm.scene.updateMatrixWorld(true);
  const names = {}, rest = {}; let headY = 1.4;
  for (const h of [...Object.keys(MAP), ...['left', 'right'].flatMap(s => FINGERS.map(f => s + f))]) { const n = vrm.humanoid.getRawBoneNode(h); if (!n) continue; names[h] = n.name; rest[h] = n.getWorldQuaternion(new T.Quaternion()); if (h === 'head') headY = n.getWorldPosition(new T.Vector3()).y; }
  // fingers: the sword hand closes round the grip, the other hangs relaxed
  for (const [s, curl] of [['right', 1.15], ['left', -0.4]]) for (const f of FINGERS) { const n = vrm.humanoid.getRawBoneNode(s + f); if (n) n.quaternion.multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), curl * (f.endsWith('Proximal') ? 0.8 : 1))); }
  const hips = vrm.humanoid.getRawBoneNode('hips'), hipsY = hips.getWorldPosition(new T.Vector3()).y, hipsParentInv = hips.parent.matrixWorld.clone().invert();
  return { vrm, layout: bodyLayout(vrm.scene), names, rest, hipsY, headY, hipsParentInv, used: false };
}

const _scale = new T.Vector3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _ri = new T.Quaternion(), _v = new T.Vector3(), _m = new T.Matrix4();
// The VRM expression manager owns the original face. Resolve its morph targets
// once per clone using shared geometry, but only write the clone's own weights.
function cloneFace(weights, manager) {
  if (!manager) return null;
  const channels=[];
  for(const key of ['blink','aa','happy','sad']) {
    for(const bind of manager.getExpression(key)?.binds || []) {
      for(const source of bind.primitives || []) {
        const values=weights.get(source.geometry);
        if(values && bind.index<values.length)channels.push({key,values,index:bind.index,scale:bind.weight});
      }
    }
  }
  if(!channels.length)return null;
  let next=1+Math.random()*4;
  const face={blink:0,aa:0,happy:0,sad:0};
  return (dt,t,talk,panic,gentle)=>{
    next-=dt;
    if(next<-.16)next=2.3+Math.random()*3.6;
    const k=1-Math.exp(-dt*12);
    face.blink=next<0?Math.sin(-next*Math.PI/.16):0;
    const syllable=talk && !panic?Math.max(0,Math.sin(t*15)*.35+.26)*(.65+.35*Math.sin(t*4)):0;
    face.aa+=((panic ? .36 : syllable)-face.aa)*k;
    face.happy+=((talk && !panic ? .31 : 0)-face.happy)*k;
    face.sad+=((panic ? (gentle ? .22 : .53) : 0)-face.sad)*k;
    for(const c of channels)c.values[c.index]=c.scale*face[c.key];
  };
}

// A weighted vertex lies within the union's bounding box when the bone
// weights sum to one. Cache bind-space limits once per shared mesh. Facial
// morphs keep the existing whole-body bound since they move vertices too.
const influenceCache = new WeakMap();
function influenceBounds(mesh) {
  const geo = mesh.geometry;
  if (geo.morphAttributes.position?.length || mesh.bindMode !== 'attached') return null;
  if (influenceCache.has(geo)) return influenceCache.get(geo);
  const {position, skinIndex, skinWeight} = geo.attributes;
  if (!skinIndex || !skinWeight) return null;
  const boxes = [], weights = new T.Vector4(), p = new T.Vector3();
  // Most vertices only use one or two bones. Fetch indices only for
  // nonzero influences, keeping BufferAttribute decoding for packed models.
  function include(bone) {
    (boxes[bone] ||= new T.Box3()).expandByPoint(p);
  }
  const seen = new Uint8Array(position.count);
  const count = geo.index?.count ?? position.count;
  for (let k = 0; k < count; k++) {
    const i = geo.index ? geo.index.getX(k) : k;
    if (seen[i]) continue;
    seen[i] = 1;
    weights.fromBufferAttribute(skinWeight, i);
    if (Math.abs(weights.x + weights.y + weights.z + weights.w - 1) > .0001) {
      influenceCache.set(geo, null);
      return null;
    }
    p.fromBufferAttribute(position, i);
    if (weights.x > 0) include(skinIndex.getX(i));
    if (weights.y > 0) include(skinIndex.getY(i));
    if (weights.z > 0) include(skinIndex.getZ(i));
    if (weights.w > 0) include(skinIndex.getW(i));
  }
  const parts = [];
  boxes.forEach((box, index) => parts.push({
    index, center: box.getCenter(new T.Vector3()),
    extent: box.getSize(new T.Vector3()).multiplyScalar(.5)
  }));
  influenceCache.set(geo, parts);
  return parts;
}
const posedBox = new T.Box3(), boneTransform = new T.Matrix4();
const partCenter = new T.Vector3(), partExtent = new T.Vector3(), corner = new T.Vector3();
function updateBounds({mesh,parts}) {
  posedBox.makeEmpty();
  const {bones,boneInverses} = mesh.skeleton;
  for (const {center,extent,index} of parts) {
    boneTransform.multiplyMatrices(bones[index].matrixWorld,boneInverses[index]).multiply(mesh.bindMatrix);
    // For an affine transform, the projection of a box on each axis is
    // the sum of its projected half-edges. This includes negative scale
    // and shear, without transforming eight corners per bone per frame.
    partCenter.copy(center).applyMatrix4(boneTransform);
    const m = boneTransform.elements, {x,y,z} = extent;
    partExtent.set(
      Math.abs(m[0])*x + Math.abs(m[4])*y + Math.abs(m[8])*z,
      Math.abs(m[1])*x + Math.abs(m[5])*y + Math.abs(m[9])*z,
      Math.abs(m[2])*x + Math.abs(m[6])*y + Math.abs(m[10])*z
    );
    posedBox.min.min(corner.subVectors(partCenter,partExtent));
    posedBox.max.max(corner.addVectors(partCenter,partExtent));
  }
  // Keep a margin for the ink outline and floating point rounding.
  posedBox.expandByScalar(.08).getBoundingSphere(mesh.boundingSphere).applyMatrix4(mesh.bindMatrixInverse);
}

// The animated source is hidden under a worn model. Retargeting reads
// only mapped joints and their ancestors. Leave accessories, secondary
// bones and meshes for Three's normal scene traversal later in the frame.
const poseChains=new WeakMap();
function refreshSource(ch){
  let chain=poseChains.get(ch);
  if(!chain){
    const nodes=new Set();
    function include(node){
      if(!node || node===ch.root || nodes.has(node))return;
      include(node.parent);
      nodes.add(node);
    }
    for(const key of Object.values(MAP))include(ch.bones[key]);
    chain=Array.from(nodes);
    poseChains.set(ch,chain);
  }
  ch.root.updateWorldMatrix(true,false);
  for(const node of chain)node.updateWorldMatrix(false,false);
}

// make a wearable instance. The first one made with prime gets the original (with hair and skirt physics); the rest are clones
export function makeSkin(id, prime) {
  const t = TPL.get(id); if (!t || !srcRest) return null;
  const own = prime && !t.used, skeletons = new Map();
  const byName = {}, posed = [], weights = own ? null : new Map();
  const scene = own ? t.vrm.scene : cloneBody(t.layout, skeletons, byName, weights);
  if (own) t.used = true;
  const root = new T.Group(); root.add(scene);
  // The bind-pose mesh bounds miss moving hands. Use one padded body volume,
  // transformed into each rigid mesh frame once, instead of scanning every
  // skinned vertex for each camera and shadow test.
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (own) { byName[o.name] = o; return; }
    if (!o.isSkinnedMesh) return;
    for(let n=o.parent;n && n!==scene;n=n.parent)if(n.isBone)return;
    const bounds=new T.Sphere(new T.Vector3(0,t.headY*.55,0),Math.max(1.6,t.headY*1.12));
    o.boundingSphere=bounds.applyMatrix4(_m.copy(o.matrixWorld).invert());
    o.frustumCulled=true;
    const parts = influenceBounds(o);
    if (parts?.length) posed.push({mesh:o,parts});
  });
  // the mapped bones, parents before children, each with the constant that turns a source pose into a target pose
  const list = []; for (const [h, src] of Object.entries(MAP)) { const node = byName[t.names[h]]; if (!node || !srcRest[src]) continue; let depth = 0; for (let p = node; p && p !== scene; p = p.parent) depth++; list.push({ h, src, node, depth, K: srcRest[src].clone().invert().multiply(t.rest[h]), cq: new T.Quaternion() }); }
  list.sort((a, b) => a.depth - b.depth); const mapped = new Map(list.map(b => [b.node, b]));
  const sceneQ = scene.quaternion.clone();
  // a node's rotation in the character's own space: mapped bones know theirs, the rest inherit down the chain
  const charQ = (node, out) => { if (node === scene) return out.copy(sceneQ); const b = mapped.get(node); if (b) return out.copy(b.cq); charQ(node.parent, out); return out.multiply(node.quaternion); };
  const hips = byName[t.names.hips], scale = 1 + (1.42 / t.headY - 1) * 0.7; root.scale.setScalar(scale);
  const expression=own?null:cloneFace(weights,t.vrm.expressionManager);
  const anchors={};
  for(const bone of list)anchors[bone.src]=bone.node;
  const skin = { id, root, scene, scale, own, anchors,
    refreshBounds() { for (const entry of posed) updateBounds(entry); }, head: byName[t.names.head], headK: t.rest.head ? t.rest.head.clone().invert() : null, hand: byName[t.names.rightHand], handK: t.rest.rightHand.clone().invert().multiply(srcRest['DEF-handR']),
    update(ch, dt, talk=false, panic=false, gentle=false) {
      const sr = ch.root; root.scale.setScalar(scale * sr.scale.x); root.position.copy(sr.position); root.quaternion.copy(sr.quaternion); root.visible = sr.visible; if (!sr.visible) return;
      // Read the refreshed pose directly. getWorldQuaternion() on every
      // bone would recompute its entire chain of ancestors each time.
      refreshSource(ch); sr.matrixWorld.decompose(_v,_ri,_scale); _ri.invert();
      for (const b of list) { const sb = ch.bones[b.src]; if (!sb) continue; sb.matrixWorld.decompose(_v,_q,_scale); b.cq.copy(_ri).multiply(_q).multiply(b.K); charQ(b.node.parent, _q2).invert(); b.node.quaternion.copy(_q2).multiply(b.cq); }
      // the hips ride at the source's height, scaled to this model's legs
      _v.setFromMatrixPosition(ch.bones['DEF-hips'].matrixWorld).applyMatrix4(_m.copy(sr.matrixWorld).invert());
      const restY = 1.06 * ch.body.scale.y + ch.body.position.y; _v.multiplyScalar(t.hipsY / restY); hips.position.copy(_v.applyMatrix4(t.hipsParentInv));
      if(expression)expression(dt,ch.t,talk,panic,gentle);
      if (own) { const em = t.vrm.expressionManager; // a face that lives: blinks every few seconds, eases between moods, talks
        if (em) { skin.bT -= dt; if (skin.bT < -0.14) skin.bT = 2.2 + Math.random() * 3.5; const bk = skin.bT < 0 ? Math.sin(-skin.bT / 0.14 * Math.PI) : 0;
          for (const k in skin.mood) { skin.cur[k] = (skin.cur[k] || 0) + (skin.mood[k] - (skin.cur[k] || 0)) * Math.min(1, dt * 8); try { em.setValue(k, skin.cur[k]); } catch (e) { } }
          em.setValue('blink', Math.max(bk, skin.cur.angry ? skin.cur.angry * 0.3 : 0) * (1 - (skin.cur.happy || 0) * 0.5)); }
        t.vrm.update(Math.min(dt, 0.05)); } // hair and cloth physics, the face
    },
    bT: 2, mood: { happy: 0, aa: 0, angry: 0, surprised: 0 }, cur: {},
    blink(k) { if (own && t.vrm.expressionManager) t.vrm.expressionManager.setValue('blink', k); },
    dispose() { if (root.parent) root.parent.remove(root); if (own) t.used = false;
      // Clones share geometry and materials, but each owns GPU bone textures.
      else for (const skeleton of skeletons.values()) skeleton.dispose();
    } };
  return skin;
}
