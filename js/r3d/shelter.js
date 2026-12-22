import {schoolBench} from '../eclipse/forest.js';
import * as T from 'three';

// Built once per settlement. Canvas, posts, bedding and lashings share one draw.
export function makeShelter(ground,method){
  const parts=[];
  const beam=(x,y,z,w,h,d,color,roll=0)=>parts.push([x,y,z,w,h,d,color,roll]);
  const wood=0x673d29, flax=0xe1c589;
  for(const z of [-1.12,1.12]){
    for(const x of [-.84,.84]){
      beam(x,.8,z,.08,1.6,.08,wood);
      beam(x,1.43,z,.12,.12,.12,flax);
    }
    beam(0,1.53,z,1.88,.08,.08,wood);
  }
  for(const sign of [-1,1]){
    beam(.53*sign,1.86,0,1.27,.06,2.86,0x467476,-.53*sign);
    for(const z of [-1.32,1.32])beam(.53*sign,1.9,z,1.27,.04,.1,flax,-.53*sign);
    beam(.99*sign,1.43,0,.13,.28,2.86,0x315056);
    beam(.99*sign,1.32,0,.14,.04,2.87,flax);
  }
  beam(0,2.19,0,.12,.12,3,wood);
  const raised=method==='raise';
  for(const z of [-.51,.51]){
    if(raised)for(const x of [-.42,.42])beam(x,.17,z,.74,.34,.75,0x935b32);
    const y=raised?.41:.09;
    beam(0,y,z,1.63,.15,.78,flax);
    beam(.65,y+.13,z,.27,.15,.58,0xeeddbc);
    beam(-.22,y+.1,z,1.1,.09,.8,z>0?0x8c3542:0x405b8b);
    beam(.26,y+.15,z,.055,.015,.8,flax);
  }
  if(!raised)for(const s of [-1,1])beam(.96+s*.069,1.09,1.12,.035,.44,.035,flax,.32*s);
  const mesh=woodwork(parts);
  mesh.name='West road shelter';
  mesh.position.set(411.9,ground(411.9*16,200.8*16),200.8);
  return mesh;
}

export function makeBucket(){
  const parts=[];
  for(const side of [-1,1]){
    parts.push([side*.17,.19,0,.032,.38,.35,0x935632,0],
      [0,.19,side*.16,.31,.38,.032,0xb77946,0],
      [side*.17,.46,0,.023,.28,.03,0x39343a,0]);
  }
  parts.push([0,.59,0,.38,.044,.044,0xb38457,0],[0,.24,0,.3,.02,.29,0x325e70,0]);
  for(const y of [.07,.32])for(const side of [-1,1]){
    parts.push([side*.19,y,0,.014,.035,.37,0x514347,0],
      [0,y,side*.18,.38,.035,.014,0x514347,0]);
  }
  return woodwork(parts);
}

function woodwork(parts,geometry=new T.BoxGeometry()){
  const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),parts.length);
  const temp=new T.Object3D(),color=new T.Color();
  parts.forEach(([x,y,z,w,h,d,c,r],i)=>{
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.z=r;temp.updateMatrix();
    mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,color.set(c));
  });
  mesh.userData.chapterProp=true;
  mesh.receiveShadow=mesh.castShadow=true;
  return mesh;
}

// One draw per state, with a split down the middle of the oak top.
export function makeBench(ground,stage){
  const parts=[];
  for(const x of [-.62,.62]){
    for(const z of [-.22,.22])parts.push([x,.37,z,.1,.74,.1,0x694530,0]);
    parts.push([x,.24,0,.08,.11,.6,0x805030,0]);
  }
  parts.push([0,.51,0,1.35,.15,.1,0x513320,0]);
  for(const side of [-1,1]){
    parts.push([side*.405,.8,0,.8,.12,.65,0xa06a40,stage===1?side*.095:0]);
    if(stage===1)parts.push([side*.13,.89,.03,.026,.24,.06,0xf1bf83,side*.52]);
    if(stage===2)parts.push([side*.16,.88,.24,.036,.02,.04,0x352622,0]);
  }
  if(stage===0){
    // A bow under load, tied down to the iron jaw.
    for(let i=-4;i<=4;i++){
      const x=i*.135;
      parts.push([x,1.15-.6*x*x,0,.155,.054,.05,0x593621,-Math.atan(1.2*x)]);
    }
    parts.push([0,.97,0,1.18,.023,.027,0xc83d35,0],
      [-.6,.96,0,.12,.2,.21,0x3c4252,0],[.6,.96,0,.12,.2,.21,0x3c4252,0]);
  }
  if(stage===3){
    parts.push([0,.9,0,.69,.08,.64,0xe4b076,0]);
    for(const side of [-1,1]){
      const x=side*.21;
      parts.push([x,.98,0,.055,.063,.79,0x374255,0],
        [x,.87,.37,.055,.29,.06,0x374255,0],
        [x,.73,.31,.07,.055,.18,0xc28042,0]);
    }
  }
  if(stage===2)parts.push([0,.865,0,.45,.018,.62,0xe3b075,0]);
  const mesh=woodwork(parts);
  const {x,z}=schoolBench;
  mesh.position.set(x,ground(x*16,z*16)+.038,z);
  return mesh;
}

// A narrow lane south of the arch. Keep the central four tiles clear for
// the escort and for the reverse camera looking back toward the banners.
export function makePineRoad(ground){
  const parts=[];
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const x=416.5+side*(2.7+(i%2)*.7),z=213.65+i*1.53;
      const y=ground(x*16,z*16),h=3.8+.48*((i+side+2)%3);
      parts.push([x,y+h*.42,z,.24,h*.84,.24,0x543528,.04*side]);
      for(let j=0;j<4;j++){
        const w=1.88-.36*j;
        parts.push([x,y+h*(.52+j*.14),z,w,.82,w,j%2?0x265246:0x193e3a,.08*side]);
      }
    }
  }
  // A small trail breaks away from the wheel ruts toward the fallen pine.
  for(let i=0;i<23;i++){
    const x=416.48+.64*(i/22)**3+(i%2 ? .085 : -.085),z=209.1+i*.234;
    const h=ground(x*16,z*16)+(z<212.2?.038:0);
    parts.push([x,h+.024,z,.086,.012,.119,0x513931,0],
      [x,h+.024,z-.092,.068,.012,.04,0x513931,0]);
  }
  const y=ground(417.54*16,214.95*16);
  for(let i=0;i<9;i++){
    const x=417.25+i*.197;
    parts.push([x,y+.3+i*.044,214.93,.032,.29+i%3*.07,.04,0x48281e,i%2 ? .56 : -.61]);
  }
  parts.push([418.1,y+.38,214.95,1.95,.24,.24,0x674030,.23],
    [417.45,y+.51,214.95,.07,.7,.07,0x885938,-.65],
    [417.24,y+.33,214.95,.12,.17,.15,0x925b37,0]);
  return woodwork(parts);
}

// Six settings and a letter on the washhouse trestle.
export function makeSupper(ground){
  const bowls=[];
  const parts=[[0,.62,0,1.15,.085,2.3,0x915836,0],[0,.673,0,.39,.014,2.32,0x88384a,0],
    [0,.688,.21,.27,.015,.34,0xffe5ac,0],[0,.7,.25,.065,.02,.065,0x9c2024,0]];
  for(const side of [-1,1]){
    for(const z of [-.91,.91])parts.push([side*.43,.3,z,.1,.6,.1,0x593524,0]);
    for(const z of [-.74,0,.74]){
      bowls.push([side*.384,.716,z,.266,.102,.266,0xa6714c,0],
        [side*.384,.769,z,.23,.012,.23,0xe4bd89,0],
        [side*.384,.777,z,.204,.008,.204,0x984227,0],
        [side*.45,.689,z+.19,.077,.02,.06,0xaba59b,0]);
      parts.push([side*.35,.688,z+.19,.16,.014,.017,0x706151,0]);
    }
    parts.push([0,.8,side*.73,.072,.25,.072,0xffdfb0,0],
      [0,.958,side*.73,.044,.084,.044,0xffaf47,.13]);
  }
  const table=woodwork(parts);
  table.add(woodwork(bowls,new T.CylinderGeometry(.5,.29,1,12)));
  table.position.set(415.55,ground(415.55*16,196.5*16)+.038,196.5);
  return table;
}

// Trace the anomalous shadow along the paving. Both pulses use the same
// curve and geometry. Nothing is allocated by the animation loop.
export function makeEchoTrail(ground){
  const g=new T.Group();
  g.name='The second reading';
  g.userData.chapterProp=true;
  const knots=[[414.71,205.66],[415.55,204.7],[416,203.3],[416.82,201.8],
    [416.36,200.46],[416.58,199.7],[417.6,198.35],[417.35,197.56],[418.75,196.6]];
  const curve=new T.CatmullRomCurve3(knots.map(([x,z])=>new T.Vector3(x,ground(x*16,z*16)+.115,z)));
  const stroke=new T.Mesh(new T.TubeGeometry(curve,52,.048,5,false),new T.MeshBasicMaterial({color:0x201930}));
  const thread=new T.Mesh(new T.TubeGeometry(curve,52,.014,4,false),new T.MeshBasicMaterial({color:0xabfaff}));
  thread.position.y=.053;g.add(stroke,thread);
  const bead=new T.Mesh(new T.OctahedronGeometry(.072),new T.MeshBasicMaterial({color:0xfff5ae}));
  const pair=bead.clone();
  g.add(bead,pair);
  g.userData.update=(time,reverse,calm)=>{
    const t=calm ? .52 : (time*.22)%1;
    for(let i=0;i<2;i++){
      const point=i?pair:bead,phase=(1+t-i*.075)%1;
      curve.getPoint(reverse?phase:1-phase,point.position);
      point.position.y+=.12;
    }
  };
  return g;
}
