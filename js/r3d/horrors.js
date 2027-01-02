import {sculpt,weathered} from './predators.js';
// The things that come out of the breach. Built to be read from behind a small screen at night: a wrong outline first,
// then one cold light where a face should be. They replace the older, friendlier builders in CREATURE.
import * as T from 'three';
import { box, cyl, sph, cone, CREATURE } from './props.js';

function kit() {
  const mats = [];
  const c = (color, o = {}) => { const m = new T.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0, ...o }); mats.push(m); return m; };
  const glow = (color, i = 1.6) => { const m = new T.MeshStandardMaterial({ color: '#000000', emissive: color, emissiveIntensity: i, roughness: 1 }); m.userData.ember = 1; mats.push(m); return m; };
  return { mats, c, glow };
}
const grp = (...kids) => { const g = new T.Group(); for (const k of kids) if (k) g.add(k); return g; };
const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const scl = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = true; return o; };
const VOID = new T.MeshBasicMaterial({ color: '#010103' });
const lathe = (pts, seg, ragged) => { const g = new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg); if (ragged) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < ragged) p.setY(i, 0.02 + ((i * 7) % 5) * ragged * 0.6); g.computeVertexNormals(); } return g; };
/* a strip of cloth that hangs from its top edge, so turning the group swings it */
const strip = (w, h, m) => { const g = new T.PlaneGeometry(w, h, 1, 3); g.translate(0, -h / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -h * 0.9) p.setX(i, p.getX(i) * 0.35); const o = new T.Mesh(g, m); o.castShadow = true; return o; };
let _soft = null; const soft = () => _soft || (_soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })());
const halo = (col, s) => { const o = new T.Sprite(new T.SpriteMaterial({ map: soft(), color: col, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, fog: false })); o.scale.setScalar(s); return o; };
/* the dark a thing carries with it: a pool on the ground that the grass seems to go out in */
const pool = r => { const o = new T.Mesh(new T.CircleGeometry(r, 20), new T.MeshBasicMaterial({ map: soft(), color: '#000000', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); o.rotation.x = -Math.PI / 2; o.position.y = 0.07; o.renderOrder = 2; return o; };

/* The Hunter of the night you arrived. It follows a sound, not a sight, so it has no eyes: a stag's skull on a neck too
   long, a chest that stands open round a cold light, and arms that reach the ground. When it hears something its head
   turns over on its side like an owl's. Close to, the jaw comes unhinged and the hands come up. */
let maskAsset;
export function prepareHunter(){
  if(!maskAsset){
    maskAsset=import('three/addons/loaders/GLTFLoader.js')
      .then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('../../models/hunter/listener.glb',import.meta.url).href))
      .then(asset=>asset.scene)
      .catch(error=>{
        maskAsset=null;
        console.warn('Keeping procedural Hunter',error);
        return null;
      });
  }
  return maskAsset;
}

function hunter() {
  const k = kit(), cloth = k.c('#0c0b11', { side: T.DoubleSide }), rag = k.c('#17151d', { side: T.DoubleSide }), bone = k.c('#c9c0ae', { roughness: 0.7 }), boneD = k.c('#7d7566'), cold = k.glow('#bfe4ff', 1.8), bell = k.c('#3f4640', { roughness: 0.5, metalness: 0.4 });
  for(const m of [cloth,rag,bone,boneD])weathered(m);
  const robe = mesh(lathe([[0.02, 3.0], [0.2, 2.98], [0.36, 2.8], [0.33, 2.5], [0.2, 2.2], [0.24, 1.9], [0.3, 1.3], [0.42, 0.7], [0.66, 0.1]], 12, 0.2), cloth);
  /* the open chest: a hollow, ribs across it, the light behind them */
  const chest = grp(at(scl(sph(0.24, VOID, 0, 0, 0, 10, 8), 1, 1.25, 0.7), 0, 2.44, 0.16), at(sph(0.09, cold, 0, 0, 0, 8, 6), 0, 2.46, 0.2));
  for (let i = 0; i < 5; i++) { const r = mesh(new T.TorusGeometry(0.27 - Math.abs(i - 2) * 0.02, 0.018, 4, 9, Math.PI), bone); r.rotation.x = Math.PI / 2 - 0.18; r.position.set(0, 2.2 + i * 0.12, 0.08); r.scale.z = 1.1; chest.add(r); }
  chest.add(cyl(0.025, 0.025, 0.62, bone, 0, 2.44, 0.36, 5));
  const glowS = halo('#9fd0ff', 0.7); glowS.position.set(0, 2.46, 0.34); chest.add(glowS);
  const mantle = grp(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.35, s = strip(0.34, 0.75 + (i % 3) * 0.22, rag); const g = grp(s); g.position.set(Math.sin(a) * 0.3, 2.84, Math.cos(a) * 0.24); g.rotation.set(0.28, a, 0); g.userData.ph = i * 1.7; mantle.add(g); }
  const hem = grp(); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, s = strip(0.3, 0.9 + (i % 4) * 0.2, i % 2 ? rag : cloth); const g = grp(s); g.position.set(Math.sin(a) * 0.36, 1.25, Math.cos(a) * 0.36); g.rotation.set(0.22, a, 0); g.userData.ph = i * 2.3; hem.add(g); }
  // Build both rows of splintered teeth in one buffer per moving jaw.
  function teeth(lower){
    const vertices=[];
    for(let i=0;i<23;i++){
      const a=(i/22-.5)*Math.PI, x=.139*Math.sin(a),z=.115+.297*Math.cos(a);
      const y=lower ? .036 : -.097;
      const fang=(lower?1:-1)*(.074+.079*Math.abs(Math.sin(i*1.9))+(i===5||i===17 ? .085 : 0));
      for(let j=0;j<5;j++){
        const ring=k=>[x+.019*Math.cos(k*1.257),y,z+.021*Math.sin(k*1.257)];
        vertices.push(...ring(j),...ring(j+1),x*.76,y+fang,z-.024);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
    return mesh(g,ivory);
  }
  const ivory=k.c('#e6d8b7',{side:T.DoubleSide});
  for(const m of [bone,ivory]){
    m.userData.ember=1;
    m.emissive.set(m===bone?'#222435':'#373745');
  }
  // Cross sections from the back of the skull to the divided nasal opening.
  const plates=[], locks=[];
  const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
  let last;
  for(const [z,w,top,base] of [
    [-.21,.04,.11,.02],[-.09,.206,.255,-.09],[.095,.215,.236,-.12],
    [.21,.115,.152,-.113],[.31,.107,.081,-.095],[.419,.082,.027,-.106],
  ]){
    const ring=Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6;
      return [w*Math.cos(a),(top+base+(top-base)*Math.sin(a))/2,z];
    });
    if(last)for(let i=0;i<12;i++)quad(plates,last[i],last[(i+1)%12],ring[(i+1)%12],ring[i]);
    last=ring;
  }
  const cran=grp(teeth(false),scl(sph(.09,VOID,0,-.044,.397,8,6),1,.79,.26));
  for(const s of [-1,1]){
    cran.add(rot(scl(sph(.11,VOID,s*.132,.055,.147,9,6),.91,.87,.86),0,0,s*.4));
    // Swept brows, hooked cheekbones and a second crown of broken tines.
    function spur(a,b,r){
      const start=new T.Vector3(s*a[0],a[1],a[2]);
      const axis=new T.Vector3(s*b[0],b[1],b[2]).sub(start);
      const u=new T.Vector3(0,0,1).cross(axis).normalize().multiplyScalar(r);
      const v=axis.clone().cross(u).normalize().multiplyScalar(r);
      const point=i=>start.clone().addScaledVector(u,Math.cos(i*Math.PI/3))
        .addScaledVector(v,Math.sin(i*Math.PI/3)).toArray();
      for(let i=0;i<6;i++)plates.push(...point(i),...point(i+1),s*b[0],b[1],b[2]);
    }
    spur([.05,.11,.207],[.282,.224,.101],.052);
    spur([.085,-.064,.259],[.26,.015,.11],.045);
    spur([.18,-.021,.16],[.236,-.23,.194],.035);
    spur([.16,.143,-.016],[.49,.45,-.28],.068);
    spur([.32,.29,-.147],[.39,.62,-.18],.036);
    spur([.32,.29,-.147],[.62,.34,-.12],.028);
    spur([.013,-.091,.42],[0,.051,.433],.013);
    // Torn veil hangs from each temple in a single double-sided mesh.
    for(let j=0;j<23;j++){
      const x=s*(.16+.051*Math.sin(j*17)), z=.128-j*.013;
      const y=-.33-.58*(.5+.5*Math.sin(j*3.7));
      quad(locks,[x,.14,z],[x+s*.048,-.09,z+.035],
        [x+s*(.09+.08*Math.cos(j)),y,z-.14],[x,-.23,z]);
    }
  }
  function facets(vertices,material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.computeVertexNormals();
    return mesh(g,material);
  }
  bone.side=T.DoubleSide;
  cran.add(facets(plates,bone),facets(locks,cloth));
  const jaw=grp(scl(sph(.136,VOID,0,.029,.19,10,6),1,.25,1.62),scl(sph(.14,boneD,0,0,.19,10,6),1.05,.36,1.66),teeth(true));
  jaw.position.set(0,-.165,.015);
  const throat=scl(sph(.139,VOID,0,-.18,.074,8,6),1,1.4,.62);
  /* antlers: one whole, one snapped short. Bells with no tongues hang from the tines on threads */
  const bells = []; const antler = (s, whole) => { const a = grp(cyl(0.003, 0.045, whole ? 1.05 : 0.42, bone, 0, whole ? 0.52 : 0.21, 0, 5)); const tines = whole ? [[0.3, 0.46, 1], [0.58, 0.44, -0.9], [0.82, 0.36, 0.75], [1.0, 0.24, -0.5]] : [[0.25, 0.3, 0.9]];
    for (const [y, l2, r2] of tines) { a.add(rot(cyl(0.001, 0.026, l2, bone, Math.sin(r2) * l2 * 0.45 * s, y + Math.cos(r2) * l2 * 0.45, 0.02, 4), 0.2, 0, -r2 * s)); if (whole || y < 0.3) { const b = grp(cyl(0.003, 0.003, 0.26, VOID, 0, -0.13, 0, 3), scl(sph(0.035, bell, 0, -0.28, 0, 6, 5), 1, 1.2, 1)); b.position.set(Math.sin(r2) * l2 * 0.85 * s, y + Math.cos(r2) * l2 * 0.85, 0.02); b.userData.ph = y * 9; a.add(b); bells.push(b); } }
    a.position.set(s * 0.09, 0.13, -0.05); a.rotation.z = s * -0.55; a.rotation.x = -0.15; return a; };
  const head = grp(cran, jaw, throat, antler(1, true), antler(-1, false)); head.position.set(0, 0.36, 0.1);head.scale.setScalar(1.34);head.name="Listening skull";
  const neck = grp(); for (let i = 0; i < 4; i++) neck.add(sph(0.05 - i * 0.004, boneD, 0, 0.05 + i * 0.085, i * 0.022, 6, 5)); neck.add(head); neck.position.set(0, 2.95, 0.06);
  const arms = []; for (const s of [-1, 1]) { const hand = grp(sph(0.06, boneD, 0, 0, 0, 6, 5)); const fingers = []; for (let i = 0; i < 4; i++) { const f = grp(cyl(0.012, 0.02, 0.3, bone, 0, -0.15, 0, 4), rot(cone(0.014, 0.26, bone, 0, -0.42, 0.03, 4), Math.PI - 0.25, 0, 0)); f.position.set((i - 1.5) * 0.04, -0.03, 0); f.rotation.z = (i - 1.5) * 0.14; hand.add(f); fingers.push(f); }
    hand.position.y = -1.08; const fore = grp(cyl(0.028, 0.02, 1.08, bone, 0, -0.54, 0, 5), cyl(0.02, 0.014, 1.0, boneD, 0.03, -0.54, 0, 4), hand); fore.position.y = -1.08;
    const sl = grp(strip(0.3, 1.0, rag)); sl.position.set(0, -0.1, -0.03); const a = grp(sph(0.07, boneD, 0, 0, 0, 6, 5), cyl(0.04, 0.03, 1.08, bone, 0, -0.54, 0, 5), sl, fore); a.position.set(s * 0.4, 2.76, 0.04); a.userData = { fore, hand, fingers, s, sl }; arms.push(a); }
  const dark = pool(2.3), body = grp(robe, chest, mantle, hem, neck, ...arms), root = grp(dark, body); let tilt = 0, near = 0, lis = 0;
  root.name='The Hunter';
  // The Hunter fills the lens during the catch. Keep its silhouette intact.
  for(const material of k.mats)material.userData.keepOpaque=true;
  // Keep the original rig playable during loading and offline.
  prepareHunter().then(model=>{
    if(!model)return;
    const materials={Mask:bone,Void:VOID,Soot:VOID,Horn:boneD,Mane:cloth,
      Shroud:rag,Jaw:boneD,Gullet:VOID,Lower:ivory,Fangs:ivory};
    const pieces=Object.keys(materials).map(name=>model.getObjectByName(name));
    if(pieces.some(part=>!part?.geometry))return;
    head.clear();
    jaw.clear();
    head.add(jaw);
    bells.length=0;
    for(const part of pieces){
      const name=part.name;
      const piece=mesh(part.geometry,materials[name]);
      piece.name=name;
      piece.castShadow=true;
      const parent=name==='Shroud'?body:['Jaw','Lower','Gullet'].includes(name)?jaw:head;
      parent.add(piece);
    }
    head.name='The Listener';
  });
  let reach=0,probe=0,grip=0,echo=0;
  return { root, mats: k.mats, tick(e, dt, t, sp, options={}) {
    const go = Math.min(1, sp * 0.4), q = Math.min(1, dt * 6); near += ((e.near || 0) - near) * q; lis += ((e.listen ? 1 : 0) - lis) * Math.min(1, dt * 9);
    const lurch = Math.max(0, Math.sin(t * 2.3)) * go; body.position.y = 0.05 + Math.sin(t * 1.3) * 0.05 - lurch * 0.06; body.rotation.z = Math.sin(t * 1.15) * 0.05 * (0.3 + go);
    const calm=options.gentle, attack=e.seize||0;
    const beat=e.counterTime;
    const impact=beat==null?0:Math.sin(Math.PI*Math.max(0,(beat-.25)/.75));
    const open=e.openArm?(beat==null?1:1-T.MathUtils.smoothstep(beat,.25,.59)):0;
    const snap=calm?0:Math.max(0,Math.sin(t*2.15))**32;
    reach+=((attack||near*.62)-reach)*(1-Math.exp(-dt*12));
    // It turns an empty socket toward sound, then unfolds its neck to bite.
    probe+=((e.testing&&!attack?1:0)-probe)*(1-Math.exp(-dt*(calm?5:10)));
    const listen=lis*(1-attack);
    // Even if it was already listening, the bell makes it lift its chin
    // and feel for the new sound. Release before any real counter.
    const seeking=e.echoYaw!=null&&e.listen&&!attack&&!e.gathering&&!e.testing;
    echo+=((seeking?1:0)-echo)*(1-Math.exp(-dt*(calm?4:8)));
    tilt+=((listen*(1.28-.58*echo)+.12*Math.sin(t*.82)+snap*.47*(1-echo)-attack*.26)-tilt)*(1-Math.exp(-dt*(calm?4:14)));
    head.rotation.z=tilt;head.rotation.y=listen*(.69-.37*echo)+Math.sin(t*.83)*.14*(1-attack);
    neck.rotation.x=.21+reach*.84+.28*echo;
    neck.scale.y=1+reach*.93+.27*echo;
    head.rotation.x=.12-neck.rotation.x*.8;
    jaw.rotation.x=.13+reach*1.12+listen*.36+.11*Math.abs(Math.sin(t*9))*near;
    throat.scale.y=1.23+jaw.rotation.x*.58;
    body.position.z=attack*.38;
    body.rotation.x=.045+go*.09+near*.09+attack*.09;
    for (const a of arms) { const u = a.userData, i = u.s > 0 ? 0 : 2.2; a.rotation.x = -0.14 - go * 0.3 - near * 1.2 + Math.sin(t * 1.5 + i) * 0.14; a.rotation.z = u.s * (0.1 + near * 0.28 + Math.sin(t * 1.1 + i) * 0.05); u.fore.rotation.x = -0.12 - near * 0.55 - Math.max(0, Math.sin(t * 1.5 + i + 1)) * 0.1; u.hand.rotation.x = -near * 0.5;
      u.fingers.forEach((f, j) => { f.rotation.x = Math.sin(t * 3.2 + j * 1.4 + i) * 0.12 - near * 0.3; f.rotation.z = (j - 1.5) * (0.14 + near * 0.16); }); u.sl.rotation.x = 0.1 + Math.sin(t * 1.4 + i) * 0.12 + go * 0.35; }
    // Close around the thrown voice. The probing hand stays curled,
    // unlike the spread fingers of the real counter window.
    if(e.gathering||grip) {
      grip+=((e.gathering&&!attack?1:0)-grip)*Math.min(1,dt*5);
      if(grip<.001)grip=0;
      body.rotation.x+=.32*grip;
    }
    if(echo>.001){
      const arm=arms[1],feel=echo*(1-attack)*(1-grip)*(1-probe);
      arm.rotation.x-=.78*feel;
      arm.userData.fore.rotation.x-=1.17*feel;
      arm.rotation.z+=.24*feel;
    }
    if(probe>.001||grip||attack)for(const arm of arms){
      const u=arm.userData;
      arm.rotation.x-=probe*(u.s>0?.82:.18);
      u.fore.rotation.x-=probe*(u.s>0?.54:.1)+grip*.4;
      const curl=grip*1.05+probe*(u.s>0?.72:.15);
      for(const finger of u.fingers){
        finger.rotation.x-=curl;
        finger.rotation.z*=1-.65*curl+attack*.68;
      }
    }
    if(open||impact){
      // The echo runs up the struck side. The free arm stays tucked for
      // the second test, distinct from the long open fingers of a reach.
      body.rotation.x-=.26*impact;
      body.rotation.z+=e.openArm*.13*impact;
      head.rotation.x-=.36*impact;
      jaw.rotation.x+=.46*impact;
      for(const arm of arms){
        const {s,fore,hand,fingers}=arm.userData;
        if(s!==e.openArm)continue;
        arm.rotation.x+=(-.90-arm.rotation.x)*open-.97*impact;
        arm.rotation.z+=s*(.16*impact-.22*open);
        fore.rotation.x+=(-.39-fore.rotation.x)*open-.68*impact;
        hand.rotation.x+=.34*open;
        for(const finger of fingers){
          finger.rotation.x+=.43*open-.82*impact;
          finger.rotation.z*=1+.52*open-.4*impact;
        }
      }
    }
    for (const g of mantle.children) g.rotation.x = 0.28 + Math.sin(t * 1.3 + g.userData.ph) * 0.09 + go * 0.2; for (const g of hem.children) g.rotation.x = 0.22 + Math.sin(t * 1.1 + g.userData.ph) * 0.12 + go * 0.25;
    for (const b of bells) { b.rotation.z = Math.sin(t * 2.4 + b.userData.ph) * (0.12 + go * 0.3); b.rotation.x = Math.cos(t * 2 + b.userData.ph) * 0.1; }
    const p = 0.5 + 0.5 * Math.sin(t * (2.2 + near * 5)); cold.emissiveIntensity = (.86 + p * .34 + lis * .8) * (1-.76*reach)+.8*open+1.4*impact; glowS.material.opacity = 0.1 + p * 0.06 + lis * 0.14 + near * 0.1; glowS.scale.setScalar(0.5 * (1 + lis * 0.4 + near * 0.3 + p * 0.1));
    dark.material.opacity = 0.5 + near * 0.3; dark.scale.setScalar(1 + near * 0.35 + Math.sin(t * 0.9) * 0.05); } };
}

/* The Hollow Pilgrim (the old "shade"): what is left of someone the road did not carry home. A straw hat pulled low, a
   pale mask, hair to the waist, a robe with nothing under the hem. It stands and tilts its head. Before it comes for you
   it rears back and the mask opens down the middle, and that is your warning. */
let pilgrimParts;
function buildPilgrim(){
  const robe=sculpt(),locks=sculpt(),face=sculpt(),fire=sculpt();
  const bone=0xb6a084,ink=0x0a0811;
  robe.sweep(0x292331,[[0,1.53,0,0],[0,1.4,0,.304,.21],[0,1.17,0,.23,.17],[0,.95,0,.19,.16],[0,.64,-.04,.26,.22],[0,.25,-.1,.28,.21],[0,.13,-.15,0]],14);
  for(let j=0;j<17;j++){
    const x=Math.cos(j*2*Math.PI/17),z=Math.sin(j*2*Math.PI/17);
    robe.sweep(j%2?0x241e2d:0x373041,[[x*.15,1,z*.12,.045],[x*.24,.65,z*.19,.065],[x*.27,.32,z*.23-.08,.064],[x*.32,.033*(j%5),z*.26-.19,0]],5);
    locks.sweep(ink,[[x*.126,.125,z*.074-.042,.032],[x*.185,-.1,z*.089-.059,.043],[x*.21,-.37,z*.13-.095,.038],[x*.25,-.58-.112*(j%4),z*.19-.21,0]],5);
  }
  robe.sweep(0x847055,[[0,.96,0,.214,.18],[0,1.015,0,.218,.185]],16);
  for(let i=-2;i<=2;i++){
    const x=i*.074,y=i%2?1.41:1;
    robe.sweep(0xc9b790,[[x,y,.198,.034,.008],[x*.91,y-.127,.234,.037,.008],[x*1.25,y-.27,.248,.031,.008]],4);
    robe.sweep(0x911928,[[x,y-.026,.213,.012],[x*.91,y-.13,.242,.016],[x*1.2,y-.24,.261,0]],4);
  }
  face.sweep(ink,[[0,.19,0,0],[0,.068,0,.155,.134],[0,-.088,0,.128,.104],[0,-.223,0,0]]);
  face.sweep(0x665048,[[0,.315,-.07,0],[0,.189,-.056,.435,.394],[0,.166,-.056,.435,.4],[0,.155,0,0]],19);
  fire.sweep(0xfff3db,[[0,.14,.108,0],[0,.015,.125,.056,.034],[0,-.155,.09,0]]);
  const parts=[robe,locks,face,fire];
  for(const s of [-1,1]){
    const half=sculpt(),arm=sculpt(),hand=sculpt();
    half.sweep(0xe2d3b9,[[s*.048,.167,.04,0],[s*.081,.118,.09,.082,.067],[s*.084,.04,.092,.081,.071],[s*.07,-.078,.103,.07,.065],[s*.023,-.219,.123,0]]);
    half.sweep(ink,[[s*.008,.013,.157,0],[s*.074,.047,.161,.028,.018],[s*.147,.086,.115,0]]);
    half.sweep(0x622230,[[s*.077,.042,.164,.01],[s*.093,-.036,.163,.008],[s*.07,-.109,.154,0]],5);
    for(let j=0;j<5;j++){
      const x=s*(.012+.019*j);
      half.sweep(ink,[[x,-.047,.164,.011],[x,-.08,.158,.009],[x*.65,-.161+j*.009,.146,0]],5);
      half.sweep(bone,[[s*.024,.075-j*.047,.092,.019],[-s*.041,.045-j*.044,.115,0]],5);
    }
    arm.sweep(0x342738,[[0,.08,0,0],[0,-.035,0,.136],[0,-.33,.01,.086],[s*.02,-.56,-.042,.114],[s*.07,-.79,-.15,0]]);
    hand.sweep(0x807276,[[0,.07,0,0],[0,0,0,.059],[0,-.36,.02,.032],[0,-.482,.04,.072,.036],[0,-.54,.04,0]]);
    for(let i=-2;i<=2;i++){
      const x=i*.028,y=-.774+Math.abs(i)*.038;
      hand.sweep(bone,[[x,-.464,.043,.017],[x*1.51,-.566,.056,.015],[x*1.86,y+.058,.11,.011],[x*1.64,y,.172,0]],5);
    }
    if(s<0){
      hand.sweep(0x563933,[[0,-.84,.099,.019],[0,.326,.083,.023],[0,.465,.08,0]],6);
      for(let i=-1;i<=1;i++){
        const hoop=[];
        for(let j=0;j<=10;j++)hoop.push([.046*i+.048*Math.sin(j*Math.PI/5),.337+.056*Math.cos(j*Math.PI/5),.079,.007]);
        hand.sweep(0xc69c5d,hoop,4);
      }
    }
    parts.push(half,arm,hand);
  }
  return parts.map((part,i)=>{
    const g=part.finish();
    if(i===4||i===7)g.translate(i===4?-.146:.146,0,0);
    return g;
  });
}

function pilgrim(tint='#86c5ff'){
  const parts=pilgrimParts??=buildPilgrim();
  const cloth=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:7,specular:0x14101a});
  weathered(cloth);
  cloth.forceSinglePass=true;
  const core=new T.MeshBasicMaterial({color:tint,vertexColors:true});
  core.userData.ember=true;
  const [torso,hair,head,eye,...limbs]=parts.map((geo,i)=>mesh(geo,i===3?core:cloth));
  const root=grp(torso),neck=grp(head),base=new T.Color(tint);
  torso.add(neck);head.add(hair,eye);
  neck.position.set(0,1.45,.02);
  head.position.set(0,.175,.048);
  for(const i of [0,3]){
    const s=i?-1:1;
    const half=limbs[i],arm=limbs[i+1],hand=limbs[i+2];
    half.position.x=s*.146;
    head.add(half);torso.add(arm);arm.add(hand);
    arm.position.set(s*.259,1.383,0);
    hand.position.set(0,-.438,.014);
  }
  let open=0,rush=0;
  return {root,mats:[cloth,core],tick(e,dt,t,speed,o){
    const wind=e.sw>0?Math.max(0,1-e.sw/(e.swMax||.42)):0;
    const hit=Math.min(1,(e.hit||0)/.12);
    rush+=((e.sd>0?1:0)-rush)*(1-Math.exp(-23*dt));
    open+=(Math.max(wind,rush)-open)*(1-Math.exp(-19*dt));
    const ph=e.t??t;
    // The Conductor lifts its arms and parts the mask with the violet circles, then drops the note as they land.
    const sung=e.singAt==null?2:(e.t-e.singAt)/1.15;
    const chant=o?.gentle||sung>=1.35?0:sung<1?T.MathUtils.smoothstep(sung,0,.55):1-T.MathUtils.smoothstep(sung,1,1.35);
    torso.position.y=.138+.052*Math.sin(ph*2)+.1*wind;
    torso.rotation.x=.085-.32*wind+.58*rush-.16*hit;
    torso.rotation.z=.044*Math.sin(ph*1.6);
    neck.rotation.x=.13-.65*rush-.42*chant;
    head.rotation.z=(.23*Math.sin(ph*.81)+.27*wind)*(1-rush);
    hair.rotation.x=.062*Math.sin(ph*2)+.72*rush;
    core.color.copy(base).multiplyScalar(1+Math.max(open,chant)*4);
    for(const i of [0,3]){
      const s=i?-1:1;
      const half=limbs[i],arm=limbs[i+1],hand=limbs[i+2];
      half.rotation.y=s*Math.max(open,.8*chant)*1.18;
      arm.rotation.x=-.18+.48*wind-1.76*rush-(i?.75:1.25)*chant;
      arm.rotation.z=s*(.158+.91*wind+.22*rush+.65*chant+.06*Math.sin(ph*2+i));
      hand.rotation.x=-.25-.75*wind-.23*rush;
    }
  }};
}

CREATURE.hunter = hunter;
CREATURE.shade = pilgrim;
