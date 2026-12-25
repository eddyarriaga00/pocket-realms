// The armour is part of the hide. Each articulated section shares a single
// indexed, vertex-painted surface. Only the cold glass has its own light.
import {patchFade} from './character.js';
import * as T from 'three';
import {sculpt,surface} from './predators.js';

const hide=0x574e57, slate=0x788a9b, edge=0x9eacb2, shadow=0x252332,
      horn=0xcab195, ivory=0xf2d6af, mouth=0x531d2c;
let cast;
// Bake the contact shade and crystal spill into the moving sections once.
// The mask travels with the joints, without point lights or another draw pass.
function shade(section,part){
  const g=section.finish();
  const {position:p,normal:n,color:c}=g.attributes;
  const spill=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i),up=n.getY(i);
    const facing=Math.sign(p.getX(i))*n.getX(i);
    const bone=c.getX(i)>c.getZ(i)*1.25;
    const ao=.68+.52*Math.max(0,up)+.32*Math.max(0,facing);
    const k=ao*(bone?1.85:1.48);
    c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);
    let glow=0;
    if(part==='trunk')glow=(y-.16)*1.65*(1-.75*x);
    if(part==='neck')glow=(y+.1)*(.62-z);
    if(part==='head')glow=.65-3.5*Math.hypot(x-.405,y-.137,z-.31);
    if(part==='tail')glow=-z-.8;
    if(part==='thigh')glow=(y-.08)*.82;
    spill[i]=255*T.MathUtils.clamp(glow*(.68+.32*up),0,1);
  }
  g.setAttribute('spill',new T.BufferAttribute(spill,1,true));
  return g;
}

function shadeArmor(shader){
  patchFade(shader);
  shader.vertexShader='attribute float spill; varying float vSpill;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\n vSpill=spill;');
  shader.fragmentShader='varying float vSpill;\n'+shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float rim=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
    totalEmissiveRadiance+=vec3(.014,.031,.052)*rim*rim
      +vec3(.016,.184,.252)*vSpill*vSpill;`);
}

// Bake the cut planes once. No transparency sorting or per-frame shader work.
function glass(s){
  const indexed=s.finish(),g=indexed.toNonIndexed();
  indexed.dispose();
  g.computeVertexNormals();
  const {position:p,normal:n,color:c}=g.attributes;
  for(let i=0;i<p.count;i++){
    const h=T.MathUtils.clamp((p.getY(i)+.04)/1.16,0,1);
    const glint=Math.abs(.68*n.getX(i)+.42*n.getY(i)+.6*n.getZ(i));
    const k=(.18+1.6*glint**3)*(.21+1.29*h);
    const rim=.76*h**5;
    c.setXYZ(i,c.getX(i)*k+rim,c.getY(i)*k+rim,c.getZ(i)*k+rim+.043);
  }
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  return g;
}
function build(){
  const trunk=sculpt(),neck=sculpt(),head=sculpt(),jaw=sculpt(),tail=sculpt();
  const lights=sculpt(),crest=sculpt(),veins=sculpt(),barb=sculpt();
  // Narrow waist between the pelvis and the high, forward shoulder girdle.
  trunk.sweep(hide,[[0,0,-1.52,0],[0,0,-1.36,.46,.42],[0,.02,-.97,.66,.61],
    [0,.05,-.61,.59,.51],[0,.09,-.29,.55,.48],[0,.03,.13,.68,.63],
    [0,.04,.54,.76,.74],[0,.11,.89,.69,.72],[0,.13,1.21,.48,.54],[0,.15,1.47,0]],16);
  trunk.sweep(0x967b6c,[[0,-.29,-.62,0],[0,-.36,.04,.44,.22],[0,-.42,.66,.5,.32],[0,-.13,1.27,0]],10);
  // The spinal ridge is one mesh. The wide faces and bright fractured tips
  // are painted separately so the silhouette survives the nighttime palette.
  for(let i=0;i<9;i++){
    const z=1.02-i*.275,h=[.58,.96,1.18,.83,.99,.74,.58,.66,.44][i];
    const y=.22-.17*Math.min(1,Math.abs(z-.78)),x=.055*Math.sin(i*7);
    crest.sweep(0x60e0fb,[[0,y-.2,z,.125,.13],[x,y+.12,z-.08,.15,.155],
      [x*2,y+h*.68,z-.26,.086,.105],[x*3,y+h,z-.49,0]],5);
    for(const s of [-1,1]){
      const r=.53+.15*Math.cos((z-.6)*2);
      const top=.55+.16*Math.cos((z-.7)*1.6);
      const plate=i%3===0?0x87929b:0x707e8d;
      trunk.sweep(plate,[[s*.05,top-.08,z+.14,.23,.17],[s*.29,top-.015,z,.235,.17],
        [s*r*.85,top*.64,z-.13,.17,.14],[s*r,top*.34,z-.32,.095,.075],[s*r,.07,z-.52,0]],7);
      trunk.sweep(edge,[[s*.17,top+.11,z+.02,0],[s*.38,top+.065,z-.12,.042],
        [s*r,top*.59,z-.23,.024],[s*r,.16,z-.44,0]],5);
      crest.sweep(0x318eaf,[[s*.24,y-.14,z,.12],[s*.34,y+.01,z-.11,.12,.12],
        [s*(.46+h*.12),y+.4*h,z-.34,.058],[s*(.53+h*.17),y+.51*h,z-.55,0]],4);
      if(i>0&&i<8){
        const x0=r+.07;
        trunk.sweep(0x494757,[[s*x0,.32,z,.105],[s*x0,.05,z-.07,.15,.095],
          [s*(x0-.04),-.19,z+.02,.135,.07],[s*(x0-.18),-.41,z-.09,0]],7);
        veins.sweep(0x368f9d,[[s*(x0+.111),.23,z,0],[s*(x0+.15),.04,z-.075,.019],
          [s*(x0+.102),-.12,z,.012],[s*(x0+.033),-.25,z-.06,0]],4);
      }
    }
  }
  neck.sweep(hide,[[0,0,-.46,.47,.46],[0,.1,-.1,.53,.53],[0,.09,.3,.45,.47],[0,.02,.72,.31,.33]],12);
  for(let i=0;i<3;i++){
    const z=.5-i*.23;
    neck.sweep(slate,[[0,.31,z+.17,0],[0,.45,z,.29,.19],[0,.52,z-.19,.19,.16],[0,.68,z-.43,0]],7);
  }
  // A wedge-shaped bone mask around deep sockets, swept horns and exposed gums.
  head.sweep(hide,[[0,.05,-.34,0],[0,.05,-.19,.34,.36],[0,.04,.1,.43,.4],
    [0,.025,.35,.35,.32],[0,-.04,.54,.26,.2],[0,-.08,.78,.235,.157],[0,-.095,.85,0]],14);
  head.sweep(horn,[[0,.28,-.16,0],[0,.32,.06,.27,.17],[0,.28,.31,.21,.14],
    [0,.13,.57,.13,.088],[0,.026,.81,.16,.058],[0,-.045,.87,0]],8);
  head.sweep(shadow,[[0,-.05,.695,.2,.14],[0,-.08,.81,.233,.136],[0,-.09,.889,.18,.105],[0,-.11,.91,0]],10);
  head.sweep(mouth,[[0,-.19,.2,.23,.11],[0,-.21,.53,.26,.07],[0,-.19,.8,0]],10);
  jaw.sweep(hide,[[0,.02,-.15,0],[0,-.02,.04,.31,.17],[0,-.08,.33,.227,.112],
    [0,-.073,.64,.185,.086],[0,-.044,.746,0]],10);
  jaw.sweep(0x893e45,[[0,.04,.08,0],[0,.02,.27,.21,.062],[0,-.01,.63,.147,.045],[0,-.02,.7,0]],9);
  for(const s of [-1,1]){
    head.sweep(shadow,[[s*.29,.084,.13,0],[s*.37,.115,.24,.105,.111],[s*.27,.088,.48,0]],9);
    lights.sweep(0xb2ffff,[[s*.428,.17,.205,0],[s*.429,.127,.29,.039,.047],[s*.39,.116,.36,.031],[s*.303,.087,.47,0]],7);
    head.sweep(0xddd0b9,[[s*.206,.18,.54,0],[s*.316,.2,.39,.088,.068],
      [s*.4,.263,.156,.135,.092],[s*.46,.326,-.04,.089],[s*.527,.35,-.28,0]],7);
    head.sweep(horn,[[s*.19,.21,.12,.13],[s*.325,.36,.02,.168],[s*.467,.5,-.19,.12],
      [s*.54,.54,-.45,.078],[s*.61,.62,-.67,.042],[s*.59,.79,-.82,0]],9);
    head.sweep(slate,[[s*.27,-.08,.46,0],[s*.374,-.042,.23,.102],[s*.44,.032,-.045,.145],
      [s*.56,.092,-.26,.089],[s*.69,.17,-.49,0]],7);
    head.sweep(shadow,[[s*.109,-.067,.86,0],[s*.135,-.078,.883,.047,.039],[s*.2,-.061,.83,0]],7);
    for(let i=0;i<6;i++){
      const z=.32+i*.085,x=s*(.26-.013*i),l=i===3?.31:i===0?.2:.115;
      head.sweep(ivory,[[x,-.16,z,.05],[x,-.235,z,i===3?.059:.034],[x,-.21-l,z-.044,0]],6);
      jaw.sweep(ivory,[[x*.85,-.045,z-.11,.041],[x*.86,.014,z-.11,.034],[x*.91,i===5?.17:.09,z-.086,0]],5);
    }
    jaw.sweep(horn,[[s*.17,-.077,.35,0],[s*.248,-.06,.16,.081],[s*.324,-.1,-.045,.074],[s*.402,-.24,-.26,0]],6);
    neck.sweep(slate,[[s*.27,.17,.6,0],[s*.43,.19,.29,.19,.18],[s*.56,.26,.04,.12],[s*.66,.39,-.36,0]],7);
  }
  tail.sweep(hide,[[0,0,.24,.328],[0,-.035,-.35,.25],[0,-.16,-.811,.156],
    [0,-.15,-1.22,.105],[0,-.08,-1.57,0]],10);
  for(let i=0;i<6;i++){
    const z=-i*.22,r=.275-i*.023,y=-.028*i;
    tail.sweep(slate,[[0,y,z+.11,r*.58],[0,y,z,r],[0,y+.018,z-.15,r*.91],[0,y+.065,z-.25,0]],8);
  }
  for(const s of [-1,0,1])barb.sweep(0x68dcea,[[0,-.14,-1.04,0],[s*.08,-.11,-1.33,.133],[s*.28,.12,-1.79+.22*Math.abs(s),0]],5);
  return {trunk:shade(trunk,'trunk'),neck:shade(neck,'neck'),head:shade(head,'head'),jaw:shade(jaw,'jaw'),tail:shade(tail,'tail'),
    eyes:lights.finish(),veins:veins.finish(),crest:glass(crest),barb:barb.finish(),limbs:[limb(1),limb(-1)]};
}

function limb(dir){
  const thigh=sculpt(),paw=sculpt();
  thigh.sweep(hide,[[0,.52,0,0],[0,.31,0,.24,.32],[0,.05,.02,.32,.398],
    [0,-.29,-dir*.07,.26,.31],[0,-.58,-dir*.18,.172,.195],[0,-.7,-dir*.18,0]],11);
  thigh.sweep(slate,[[0,.56,-.04,0],[0,.292,0,.32,.398],[0,.07,.01,.354,.435],
    [0,-.08,-.02,.286,.357],[0,-.26,-.19,0]],9);
  thigh.sweep(edge,[[0,.04,0,.3,.4],[0,.01,0,.35,.435],[0,-.022,0,.334,.406]],9);
  paw.sweep(hide,[[0,.19,0,0],[0,0,0,.185,.185],[0,-.25,dir*.036,.142,.151],
    [0,-.51,dir*.15,.167,.163],[0,-.64,dir*.17,.225,.264],[0,-.695,dir*.17,0]],9);
  paw.sweep(slate,[[0,.03,0,.16],[0,-.14,.023*dir,.215,.22],[0,-.38,.095*dir,.156],[0,-.475,.13*dir,0]],8);
  for(const s of [-1,0,1]){
    const z=dir*.17+.05-.04*Math.abs(s);
    paw.sweep(0x514752,[[0,-.568,z-.168,0],[s*.12,-.566,z,.11,.125],
      [s*.146,-.603,z+.139,.106,.112],[s*.164,-.637,z+.21,0]],7);
    paw.sweep(horn,[[s*.14,-.592,z+.146,.068],[s*.155,-.594,z+.216,.068],[s*.184,-.693,z+.347,0]],6);
  }
  return [shade(thigh,'thigh'),shade(paw,'paw')];
}

export function glassbackRig(){
  const g=cast??=build();
  const armor=new T.MeshStandardMaterial({vertexColors:true,map:surface(false),roughness:.54,metalness:.12});
  armor.onBeforeCompile=shadeArmor;
  const light=new T.MeshBasicMaterial({vertexColors:true});
  light.userData.ember=true;
  const part=(parent,geometry,x=0,y=0,z=0,mat=armor)=>{
    const o=new T.Mesh(geometry,mat);
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  };
  const root=new T.Group(),body=new T.Group();
  root.name='Glassback';
  root.add(body);
  const spine=part(body,g.trunk,0,1.3),neck=part(spine,g.neck,0,.082,1.1);
  const head=part(neck,g.head,0,-.081,.59),jaw=part(head,g.jaw,0,-.215,.065);
  const tail=part(spine,g.tail,0,.033,-1.25);
  part(head,g.eyes,0,0,0,light);
  part(spine,g.veins,0,0,0,light);
  part(tail,g.barb,0,0,0,light);
  const crest=part(spine,g.crest,0,.463,0,light);
  const legs=[],feet=[];
  for(const dir of [1,-1])for(const s of [-1,1]){
    const [thigh,paw]=g.limbs[dir===1?0:1];
    const leg=part(body,thigh,s*.546,1.295,dir*.828);
    legs.push(leg);
    feet.push(part(leg,paw,0,-.588,-dir*.18));
  }
  return {root,body,spine,neck,head,jaw,tail,crest,legs,feet,mats:[armor,light]};
}
