// The first floor's bell keeper. All rigid details are baked once, including
// the antler tines and all six vanes of the lantern. Only the joints move.
import * as T from 'three';

let sculpture;
function carve(){
  const night=0x161526,cloth=0x334465,hem=0x567387,brass=0xc58949,
    gold=0xffdd90,bone=0xead3ae,horn=0x896043,steel=0x455979;
  const geo={},pos=[],rgb=[],tint=new T.Color();
  function bake(name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    geo[name]=g;
    pos.length=rgb.length=0;
  }
  function tri(c,a,b,d){
    pos.push(...a,...b,...d);
    tint.setHex(c);
    for(let i=0;i<3;i++)rgb.push(tint.r,tint.g,tint.b);
  }
  // Stack elliptical cross-sections from bottom to top. Pleats and the
  // uneven hem share seams so no daylight leaks through when turning.
  function lathe(c,rows,n=10,pleat=0){
    let lo;
    for(const [y,r,rz=r,z=0,x=0,rag=0,col=c] of rows){
      const hi=[];
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n,k=1-(i%2)*pleat;
        hi.push([x+r*k*Math.sin(a),y+rag*((i%2)*.62+.3*Math.sin(5*a)),z+rz*k*Math.cos(a)]);
      }
      if(lo)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        tri(col,lo[i],lo[j],hi[i]);tri(col,hi[i],lo[j],hi[j]);
      }
      lo=hi;
    }
  }
  function stem(c,a,b,r,end,n=6){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u);
    const point=(p,r,i)=>new T.Vector3().fromArray(p).addScaledVector(u,r*Math.cos(i*2*Math.PI/n))
      .addScaledVector(v,r*Math.sin(i*2*Math.PI/n)).toArray();
    let l=point(a,r,0),h=point(b,end,0);
    for(let i=1;i<=n;i++){
      const j=point(a,r,i),k=point(b,end,i);
      tri(c,l,j,h);if(end)tri(c,h,j,k);
      l=j;h=k;
    }
  }
  lathe(cloth,[[.03,1.46,1.04,-.23,0,.58],[.1,1.44,1.03,-.23,0,.58,brass],
    [.21,1.4,1,-.21,0,.58,night],[1.15,1.06,.88,-.12],[2.14,.76,.63],
    [2.7,.99,.78],[3.2,1.21,.73],[3.61,.51,.49],[3.7,0]],32,.16);
  lathe(steel,[[2.14,.98,.84,0,0,.38],[2.21,1,.86,0,0,.38,gold],
    [2.35,1.06,.91,0,0,.35,night],[3.17,1.26,.86],[3.43,.95,.64,0,0,0,hem],
    [3.54,.52,.58,0,0,0,brass]],24,.11);
  for(const s of [-1,1]){
    stem(brass,[s*.83,3.33,.53],[0,2.97,.91],.048,.033);
    stem(gold,[s*.7,3.36,.63],[0,3.13,.89],.023,.021);
    stem(brass,[s*.32,2.28,.72],[s*.65,.46,.68],.048,.018);
    stem(hem,[s*.33,2.16,.72],[0,1.77,.69],.046,.034);
  }
  // Brass lantern. Its heart is at y=2.62 (34 pixels after story scaling).
  lathe(brass,[[2.02,0,0,1],[2.28,.42,.42,1],[2.33,.42,.42,1,0,0,gold],[2.4,.2,.2,1]],8);
  lathe(brass,[[2.87,.28,.28,1],[2.92,.43,.43,1,0,0,gold],[3.12,0,0,1]],8);
  for(let i=0;i<6;i++){
    const a=(i+.5)*Math.PI/3,x=.38*Math.sin(a),z=1+.38*Math.cos(a);
    stem(brass,[x,2.31,z],[x,2.94,z],.026,.028);
  }
  bake('mantle');
  lathe(0xffffff,[[-.35,0],[0,.34],[.35,0]],8);
  bake('fire');
  // Head relative to the neck hinge. The split ivory mask sits in the cowl.
  lathe(night,[[-.32,.41,.45],[.12,.69,.63],[.7,.63,.6],[1.05,.31,.31,-.17],[1.17,0,0,-.23]],12);
  lathe(bone,[[-.26,.07,.08,.78],[.16,.21,.18,.72],[.51,.45,.21,.57],
    [.81,.38,.18,.5],[.92,0,0,.39]],8);
  for(const s of [-1,1]){
    const a=[.37*s,.72,0],b=[.84*s,1,.03],c=[1.18*s,1.47,.02];
    stem(horn,a,b,.17,.123);stem(bone,b,c,.13,.077);stem(bone,c,[s*1.27,2.08,.15],.077,0);
    stem(bone,b,[s*.71,1.65,.22],.082,0);
    stem(bone,c,[s*1.7,1.75,-.14],.072,0);
    stem(horn,b,[s*1.51,1,.12],.068,0);
    stem(gold,[.42*s,.74,0],[.57*s,.84,0],.18,.15);
    stem(brass,[s*.51,.38,.53],[s*.25,.04,.71],.1,.014);
    stem(night,[s*.07,.34,.91],[s*.39,.49,.72],.089,.103);
    stem(brass,[s*.34,.83,.65],[0,.49,.88],.064,.025);
  }
  stem(gold,[0,.54,.8],[.01,1.2,.53],.082,0);
  bake('crown');
  for(const s of [-1,1])stem(0xffffff,[s*.08,.35,.99],[s*.36,.46,.83],.045,.016);
  bake('eyes');
  lathe(cloth,[[-.94,.15],[-.52,.25],[-.52,.37],[-.45,.38,.38,0,0,0,brass],
    [-.22,.43],[-.16,.46,.46,0,0,0,gold],[.09,.41],[.29,.22,.22,0,0,0,hem],[.36,0]],8);
  bake('arm');
  lathe(steel,[[-1.04,0,0,.1],[-.94,.21,.19,.08],[-.72,.19],[-.65,.22,.22,0,0,0,brass],
    [-.24,.28],[-.17,.29,.29,0,0,0,gold],[.04,.17],[.14,0]],8);
  for(const i of [-1,0,1]){
    const tip=[i*.2,-1.26+.07*Math.abs(i),.12];
    stem(bone,[i*.12,-.9,.12],tip,.073,.047);
    stem(bone,tip,[i*.16,-1.37,.3],.047,0);
  }
  bake('hand');
  return geo;
}

export function choirHollow(gentle){
  sculpture??=carve();
  const robe=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x373442});
  const light=new T.MeshBasicMaterial({color:0x8effe1,side:T.DoubleSide});
  light.userData.ember=true; // keep the flame lit through hit flashes
  const root=new T.Group();
  function joint(parent,name,x,y,z,mat=robe){
    const part=new T.Mesh(sculpture[name],mat);
    part.name=name;part.position.set(x,y,z);parent.add(part);
    return part;
  }
  joint(root,'mantle',0,0,0);
  const head=joint(root,'crown',0,3.52,0),flame=joint(root,'fire',0,2.62,1,light);
  joint(head,'eyes',0,0,0,light);
  const arms=[-1,1].map(side=>{
    const arm=joint(root,'arm',side*1.08,3.12,0);
    return {side,arm,hand:joint(arm,'hand',0,-.9,0)};
  });
  let cast=0;
  return {root,mats:[robe,light],tick(b,dt,t){
    const wind=b.charge?1-b.charge.t/b.charge.max:0;
    // Open the arms at the cue, then follow through as the orbs leave.
    cast=Math.max(wind,cast*Math.exp(-dt*6));
    const k=gentle?0:1,breath=k*Math.sin(t*1.63),fade=b.phase==='fade'?1-b.rise:0;
    root.position.y=breath*.058;
    head.rotation.x=.06+breath*.039+cast*.18+fade*.82-(b.hit||0)*k*2.8;
    head.rotation.y=.13*k*Math.sin(t*.93);
    flame.scale.setScalar(.86+.08*breath+cast*.52);
    light.color.setHex(b.rage?0xff9659:0x8effe1).multiplyScalar(1+cast);
    for(const {side,arm,hand} of arms){
      arm.rotation.z=side*(.31+.06*breath+cast*(b.charge?.kind==='volley'?.24:.95));
      arm.rotation.x=-.16+side*.08*breath-.7*cast+.35*fade;
      hand.rotation.x=-.67+side*.14*breath-.7*cast;
      hand.rotation.z=-side*(.22+.29*cast);
    }
  }};
}
