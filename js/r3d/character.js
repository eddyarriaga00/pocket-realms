// Characters for the 3D game: the Pocket body (models/body.glb, built in Blender for PocketBasketball) dressed as an
// anime adventurer, moved by the clips in models/player.glb (Quaternius's CC0 mannequin animations, same skeleton).
// One shared mesh; each character gets its own colours (painted per vertex by body region), hair and face parts,
// a toon material, an ink outline, and gear hung on its bones.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

const bk = n => n.replace(/[.\[\]:/]/g, '');
let TPL = null, loading = null;

export const HAIR = { short: 1, buzz: 2, high: 3, afro: 4, twists: 5, fade: 6, cornrows: 7, bun: 8, mohawk: 9, locs: 10, curly: 14, ponytail: 15, long: 22, spiky: 34, braids: 35 };
// the 2D game's hair styles, mapped onto the model's
const STYLE_MAP = { spiky: 'spiky', long: 'long', short: 'short', pony: 'ponytail', ponytail: 'ponytail', bun: 'bun', twin: 'braids', bob: 'curly', messy: 'spiky', hood: 'short', bald: 'buzz' };

export function toonGradient() {
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  const t = new T.DataTexture(d, 4, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t;
}
export const GRAD = toonGradient();
export function inkMaterial(w = 0.014, color = 0x161a2a) {
  const m = new T.MeshBasicMaterial({ color, side: T.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ink' + w;
  return m;
}

export function loadCharacters(base = 'models/') {
  if (TPL) return Promise.resolve(TPL);
  if (!loading) loading = Promise.all([new GLTFLoader().loadAsync(base + 'body.glb'), new GLTFLoader().loadAsync(base + 'player.glb')]).then(([gb, gp]) => (TPL = template(gb, gp)));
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
  return { scene, mesh, reg, tvV, triTV, triBody, clips, height: box.max.y, sets: {}, headInv };
}

const C = h => new T.Color(h);
// The outfit is painted in the fragment shader from where a point sits on the body at rest, so every edge (cuff, hem,
// collar, belt) is crisp whatever the mesh's triangles do. Palette: 0 skin 1 hair 2 coat 3 coat shade 4 trim 5 legs
// 6 boots 7 belt 8 glove 9 metal
function bodyMaterial(look) {
  const pal = [look.skin || '#f3cfae', look.hair || '#e8e8f0', look.coat || '#1d2740', null, look.trim || '#c23b3b', look.legs || '#2a2f45', look.boots || '#3a2a22', look.belt || '#5a3c24', look.glove || look.boots || '#3a2a22', '#e0b23a'].map(c => c && C(c));
  pal[3] = pal[2].clone().multiplyScalar(0.74);
  const m = new T.MeshToonMaterial({ gradientMap: GRAD });
  const flags = (look.sleeves === false ? 1 : 0) + (look.gloves === false ? 2 : 0) + (look.skirt ? 4 : 0);
  m.onBeforeCompile = sh => {
    sh.uniforms.uPal = { value: pal }; sh.uniforms.uFlags = { value: flags }; m.userData.sh = sh;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 part;\nvarying vec3 vRest;\nflat varying vec2 vPart;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest = position; vPart = part;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uPal[10]; uniform int uFlags; varying vec3 vRest; flat varying vec2 vPart;
vec3 pocketColor() {
  float r = vPart.x, tv = vPart.y, ax = abs(vRest.x), y = vRest.y, z = vRest.z;
  if (r < 0.5) {
    if (ax > 0.2 && y > 1.2) { if (ax > 0.735) return (uFlags & 2) != 0 ? uPal[0] : uPal[8]; if (ax > 0.7) return uPal[4]; return (uFlags & 1) != 0 ? uPal[0] : (ax < 0.26 ? uPal[3] : uPal[2]); }
    if (y < 0.9) { if (y < 0.03) return uPal[6] * 0.6; if (y < 0.47) return uPal[6]; if (y < 0.51) return uPal[4]; return uPal[5]; }
    if (y < 1.655 || (ax > 0.085 && y < 1.72)) return y > 1.6 && ax < 0.13 ? uPal[4] : uPal[2];
    return uPal[0];
  }
  if (r < 2.5 && y > 1.115 && y < 1.185) return ax < 0.04 && z > 0.0 ? uPal[9] : uPal[7];
  if (r < 1.5) { if (y > 1.6) return uPal[4]; if (ax < 0.011 && z > 0.0 && y > 1.185) return uPal[4]; return y < 1.115 ? uPal[3] : uPal[2]; }
  if (r < 2.5) { if ((uFlags & 4) != 0) return y < 0.735 ? uPal[4] : uPal[3]; return y < 0.725 ? uPal[4] : uPal[3]; }
  if (r < 4.5) return y < 0.03 ? uPal[6] * 0.6 : uPal[6];
  if (r < 5.5) return abs(tv - 24.0) < 0.5 ? uPal[4] : uPal[1] * (0.86 + 0.14 * smoothstep(1.9, 2.15, y));
  if (r < 6.5) return vec3(0.97, 0.97, 0.99);
  return vec3(0.16, 0.1, 0.12);
}`).replace('#include <color_fragment>', 'diffuseColor.rgb = pocketColor();');
  };
  m.customProgramCacheKey = () => 'pocketbody';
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
// big anime eyes, drawn as layered discs on the face and carried by the head bone
const EYE = { geo: new T.CircleGeometry(1, 20), white: new T.MeshBasicMaterial({ color: 0xffffff }), ink: new T.MeshBasicMaterial({ color: 0x1a1420 }), mats: {} };
function makeEyes(ch, look) {
  const head = ch.bones['DEF-head'], inv = TPL.headInv, col = look.eye || '#3a7be0';
  const iris = EYE.mats[col] || (EYE.mats[col] = new T.MeshBasicMaterial({ color: col })), irisD = EYE.mats[col + 'd'] || (EYE.mats[col + 'd'] = new T.MeshBasicMaterial({ color: C(col).multiplyScalar(0.5) }));
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(), disc = (mat, rx, ry, x, y, z) => { const m = new T.Mesh(EYE.geo, mat); m.scale.set(rx, ry, 1); m.position.set(x, y, z); e.add(m); return m; };
    disc(EYE.ink, 0.047, 0.056, 0, 0.004, 0);            // the lash line and outline
    disc(EYE.white, 0.041, 0.048, 0, 0, 0.001);
    disc(irisD, 0.031, 0.043, s * -0.004, -0.002, 0.002);
    disc(iris, 0.027, 0.034, s * -0.004, -0.008, 0.003);
    disc(EYE.ink, 0.013, 0.02, s * -0.004, -0.002, 0.004);
    disc(EYE.white, 0.011, 0.013, s * -0.004 + 0.012, 0.018, 0.005);
    disc(EYE.white, 0.005, 0.006, s * -0.004 - 0.012, -0.02, 0.005);
    e.position.copy(new T.Vector3(s * 0.078, 1.935, 0.168).applyMatrix4(inv)); e.rotation.y = s * 0.3; e.rotation.x = -0.05;
    head.add(e); eyes.push(e);
  }
  return eyes;
}

const inkMat = inkMaterial(0.013), _d = new T.Vector3(), _up = new T.Vector3(0, 1, 0), _q1 = new T.Quaternion(), _q2 = new T.Quaternion();
// look: { skin, hair, style, coat, trim, legs, boots, eye, face (0-7), scarf, cape, sword, height }
export function makeCharacter(look = {}) {
  const root = new T.Group(), body = skClone(TPL.scene); root.add(body);
  let mesh = null; body.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const style = HAIR[look.style] ? look.style : STYLE_MAP[look.style] || 'spiky', fN = (look.face | 0) % 5;
  const want = [HAIR[style], 26 + fN, look.band ? 24 : 0].filter(Boolean);
  const geo = geoFor(want);
  mesh.geometry = geo; mesh.material = bodyMaterial(look); mesh.castShadow = true; mesh.frustumCulled = false;
  const ink = new T.SkinnedMesh(geo, inkMat); ink.bind(mesh.skeleton, mesh.bindMatrix); ink.frustumCulled = false; mesh.parent.add(ink);
  const bones = {}; mesh.skeleton.bones.forEach(b => { bones[bk(b.name)] = b; });
  const k = (look.height || 1.72) / (TPL.height + 0.1); body.scale.setScalar(k);
  bones['DEF-head'].scale.setScalar(look.head || 1.3);
  const mixer = new T.AnimationMixer(body), acts = {};
  for (const [name, clip] of Object.entries(TPL.clips)) { const a = mixer.clipAction(clip); a.enabled = true; a.setEffectiveWeight(0); a.play(); acts[name] = a; }
  for (const n of ['Jump_Start', 'Jump_Land', 'Punch_Jab', 'Hit_Chest', 'Spell_Simple_Shoot']) if (acts[n]) { acts[n].setLoop(T.LoopOnce, 1); acts[n].clampWhenFinished = true; }
  const ch = { root, body, mesh, bones, mixer, acts, cur: null, w: {}, look, gear: {}, blinkT: 2 + Math.random() * 3, swingT: 0, swingK: 0, t: Math.random() * 10 };
  const toon = (color, o = {}) => new T.MeshToonMaterial({ color, gradientMap: GRAD, ...o });
  const hang = (bone, m) => { bones[bone].add(m); return m; };
  if (look.scarf) { // a scarf round the neck, its tail down the back
    const s = new T.Group(), m = toon(look.scarf, { side: T.DoubleSide });
    const ring = new T.Mesh(new T.TorusGeometry(0.105, 0.05, 8, 16), m); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1.15, 0.8); s.add(ring);
    const tail = new T.Mesh(new T.BoxGeometry(0.09, 0.42, 0.03), m); tail.geometry.translate(0, -0.21, 0); tail.position.set(0.07, -0.02, -0.11); tail.rotation.x = 0.25; s.add(tail); ch.gear.tail = tail;
    s.position.y = 0.03; hang('DEF-neck', s); ch.gear.scarf = s;
  }
  if (look.cape) { // a short cape off the shoulders, in panels so it can sway
    const m = toon(look.cape, { side: T.DoubleSide }), cg = new T.PlaneGeometry(0.5, 0.8, 4, 6); cg.translate(0, -0.4, 0);
    const cape = new T.Mesh(cg, m); cape.position.set(0, 0.16, -0.13); cape.rotation.x = 0.16; hang('DEF-spine003', cape); ch.gear.cape = cape; cape.castShadow = true;
  }
  if (look.sword !== false) { // a blade for the right hand
    const sw = new T.Group(), steel = toon(look.blade || '#dfe9f5'), dark = toon('#2a3148'), gold = toon('#e0b23a');
    const blade = new T.Mesh(new T.BoxGeometry(0.045, 0.82, 0.012), steel); blade.position.y = 0.5; sw.add(blade);
    const tip = new T.Mesh(new T.ConeGeometry(0.0225, 0.09, 4), steel); tip.position.y = 0.955; tip.scale.z = 0.3; tip.rotation.y = Math.PI / 4; sw.add(tip);
    const guard = new T.Mesh(new T.BoxGeometry(0.2, 0.03, 0.04), gold); guard.position.y = 0.085; sw.add(guard);
    const grip = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.16, 6), dark); sw.add(grip);
    const pom = new T.Mesh(new T.SphereGeometry(0.024, 6, 5), gold); pom.position.y = -0.09; sw.add(pom);
    const edge = new T.Mesh(new T.BoxGeometry(0.058, 0.84, 0.02), inkMaterial(0, 0x161a2a)); edge.position.y = 0.5; sw.add(edge);
    const SR = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('sr') || '').split(',').map(Number);
    sw.userData.rest = () => { sw.position.set(0, 0.09, 0.02); sw.rotation.set(SR.length === 3 ? SR[0] : 1.05, SR[1] || 0, SR.length === 3 ? SR[2] : -0.25); };
    sw.userData.rest(); hang('DEF-handR', sw); ch.gear.sword = sw;
  }
  ch.eyes = makeEyes(ch, look);
  ch.setEyes = shutNow => { for (const e of ch.eyes) e.scale.y = shutNow ? 0.12 : 1; };
  return ch;
}

// pick the clips for a state and blend towards them. state: { speed (world units / s), air, crouch, talk, dance }
export function animate(ch, dt, st = {}) {
  const sp = st.speed || 0, want = {};
  if (st.dance) want.Dance_Loop = 1;
  else if (st.air) want.Jump_Loop = 1;
  else if (sp < 0.25) want[st.talk ? 'Idle_Talking_Loop' : 'Idle_Loop'] = 1;
  else if (sp < 2.2) { const k = Math.min(1, sp / 1.6); want.Idle_Loop = 1 - k; want.Walk_Loop = k; }
  else if (sp < 5.2) { const k = Math.min(1, (sp - 2.2) / 2); want.Walk_Loop = 1 - k; want.Jog_Fwd_Loop = k; }
  else { const k = Math.min(1, (sp - 5.2) / 2); want.Jog_Fwd_Loop = 1 - k; want.Sprint_Loop = k; }
  const r = Math.min(1, dt * 9);
  for (const n of ['Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Jump_Loop', 'Dance_Loop']) { const a = ch.acts[n]; if (!a) continue; const w = (ch.w[n] || 0) + ((want[n] || 0) - (ch.w[n] || 0)) * r; ch.w[n] = w; a.setEffectiveWeight(w); }
  // keep the legs in step with the ground covered
  if (ch.acts.Walk_Loop) ch.acts.Walk_Loop.timeScale = Math.max(0.6, Math.min(1.6, sp / 1.5));
  if (ch.acts.Jog_Fwd_Loop) ch.acts.Jog_Fwd_Loop.timeScale = Math.max(0.7, Math.min(1.5, sp / 3.8));
  ch.mixer.update(dt); ch.t += dt;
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
  if (ch.gear.cape) { const pa = ch.gear.cape.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const y = -pa.getY(i); pa.setZ(i, -y * (0.12 + Math.min(0.6, sp * 0.1)) + Math.sin(ch.t * 3 + y * 5 + pa.getX(i) * 3) * 0.035 * y * (1 + sp * 0.3)); } pa.needsUpdate = true; ch.gear.cape.geometry.computeVertexNormals(); }
  if (ch.gear.tail) ch.gear.tail.rotation.x = 0.25 + Math.min(0.9, sp * 0.16) + Math.sin(ch.t * 4) * 0.08;
  if ((ch.blinkT -= dt) < 0) { ch.setEyes(ch.blinkT > -0.12); if (ch.blinkT < -0.12) ch.blinkT = 2 + Math.random() * 4; }
}
export function swing(ch, dur = 0.32, dir = 1) { ch.swingT = ch.swingD = dur; ch.swingDir = dir; }
