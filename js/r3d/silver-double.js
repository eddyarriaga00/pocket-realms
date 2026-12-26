// A suit of silvered glass, split down the old measuring line.
// Articulated at the shoulders, helm and gorget. One opaque mesh per
// joint, plus the eyes and clock. Geometry is shared between summons.
import * as T from 'three';
import {sculptKit} from './sculpt.js';

let plates;
const dark=0x182034,ink=0x0d1528,steel=0x445174,edge=0x8eabcd,glass=0xd8e6f4;
const gold=0xe0b273,wine=0x741d38,red=0xff3841;

function sculpt(){
  const {geo,bake,add,mass,bone}=sculptKit();
  function jewel(col,x,y,z,w,h,d,a=0){
    add(new T.OctahedronGeometry(1).scale(w,h,d).rotateZ(a),col,x,y,z);
  }
  function band(col,y,r,w,d){
    add(new T.TorusGeometry(r,w,5,20).rotateX(Math.PI/2).scale(1,1,d),col,0,y,0);
  }
  // Broken flutes down the skirt expose a second, darker layer between them.
  mass(ink,0,1.89,0,.62,.88,.48);
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,x=Math.sin(a),z=Math.cos(a);
    const end=1.28+.24*Math.sin(3*a);
    const plate=new T.OctahedronGeometry().scale(.26,end,.145)
      .rotateX(-.24).rotateY(a);
    add(plate,i%2?steel:dark,.96*x,1.49,.68*z);
    bone(i%3?edge:gold,[x*.94,1.53,z*.75],[x*1.24,1.55-end,z*.96],.025);
  }
  for(let j=0;j<4;j++){
    const w=.63+j*.085,y=1.93+j*.29;
    mass(j%2?steel:dark,0,y,0,w,.39,.565);
    for(const s of [-1,1]){
      jewel(s>0?edge:steel,s*w*.55,y,.425,w*.61,.3,.21,s*.39);
      bone(j===3?gold:edge,[0,y-.22,.59],[s*w*.93,y+.13,.426],.026,.023);
    }
  }
  band(gold,1.91,.699,.046,.81);
  band(ink,1.805,.677,.06,.83);
  jewel(gold,0,1.83,.61,.194,.242,.08);
  jewel(dark,0,1.83,.68,.104,.137,.048);
  for(let i=0;i<3;i++)band(i===1?wine:0x4f1a33,3.17+i*.112,.77-i*.075,.131,.9);
  jewel(gold,-.55,3.19,.59,.152,.172,.106);
  jewel(ink,-.55,3.19,.67,.079,.097,.06);
  bake('body');

  // Two unlike halves of a mask, held together by a gold seam.
  mass(ink,0,.015,0,.525,.641,.515);
  for(let j=-4;j<=4;j++){
    const angle=j*.425,s=Math.sin(angle),c=Math.cos(angle);
    const g=new T.OctahedronGeometry().scale(.153,.495,.131).rotateX(.21).rotateY(-angle);
    add(g,j%2?steel:dark,.482*s,-.055,-.467*c);
  }
  for(const s of [-1,1]){
    const c=s>0?0x9bbada:steel;
    jewel(c,.225*s,.316,.339,.3,.431,.229,-s*.11);
    jewel(s>0?edge:dark,s*.254,-.145,.364,.231,.358,.185,-s*.26);
    jewel(c,.105*s,-.297,.434,.121,.284,.096,-s*.16);
    jewel(ink,.226*s,.028,.51,.199,.087,.058,s*.227);
    bone(gold,[s*.04,.075,.571],[s*.43,.176,.483],.021,.012);
    bone(gold,[s*.389,-.205,.433],[s*.048,-.527,.441],.021,.026);
    for(let i=0;i<4;i++){
      const x=s*(.438+i*.022),y=.04+i*.113;
      jewel(i%2?steel:edge,x,y,.086,.117,.322,.202,-s*(.31+i*.11));
    }
  }
  bone(gold,[0,-.58,.465],[0,.563,.567],.018,.023);
  jewel(gold,0,.31,.568,.096,.178,.052);
  jewel(wine,0,.31,.6,.059,.12,.041);
  jewel(glass,0,-.068,.573,.05,.127,.042);
  bake('head');
  for(const s of [-1,1])jewel(0xffffff,.218*s,.029,.568,.117,.025,.019,s*.23);
  bake('eyes');

  // Silver hands, one still wound in the thread from the birches.
  for(const s of [-1,1]){
    const x=s*.298;
    mass(dark,0,0,0,.394,.367,.438);
    bone(ink,[0,0,0],[x,-.818,.086],.284,.216);
    for(let i=0;i<3;i++){
      const y=.064-.181*i;
      jewel(s>0?edge:steel,s*(.13+.052*i),y,0,.44-i*.046,.29,.539,s*.16);
      bone(gold,[s*.09,y-.055,.46],[s*.475,y+.09,.135],.028,.017);
    }
    const wrist=[x,-.987,.76];
    bone(steel,[x,-.774,.036],wrist,.251,.142);
    jewel(s>0?glass:edge,x,-.8,.457,.214,.177,.393);
    for(let j=0;j<4;j++){
      add(new T.TorusGeometry(.164-(j*.004),.026,4,13).rotateX(.31).rotateY(.05*Math.sin(j)),
        s<0?red:gold,x,-.94-.014*j,.65+.048*j);
    }
    if(s<0){
      mass(red,x-.168,-.936,.756,.062,.061,.065);
      for(const side of [-1,1]){
        add(new T.TorusGeometry(.071,.018,4,14).scale(1.31,.61,1).rotateZ(side*.3).rotateY(-1.33),
          red,x-.189,-.926,.756+side*.089);
        bone(red,[x-.193,-.936,.756],[x-.251,-1.288,.756+.097*side],.024,.013);
      }
    }
    mass(ink,x,-.984,.963,.186,.166,.158);
    for(let j=-1.5;j<=1.5;j++){
      const u=x+.089*j;
      const tip=-.703-.073*Math.abs(j);
      bone(edge,[u,-.974,1.04],[u,tip,1.107],.049,.042);
      jewel(gold,u,tip,1.108,.052,.058,.05);
      bone(glass,[u,tip,1.107],[u-.024*s,tip+.081,1.004],.046,.023);
    }
    bone(edge,[x-s*.121,-1,.954],[x-s*.238,-.869,1.04],.065,.036);
    bake('arm'+s);
  }
  for(let j=0;j<2;j++)add(new T.TorusGeometry(1.11+j*.137,.024,4,36),j?edge:gold,0,0,0);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,x=Math.sin(a),y=Math.cos(a);
    jewel(i%2?steel:glass,x*1.31,y*1.31,0,.118,i%3?.236:.465,.086,-a);
    jewel(gold,x*1.11,y*1.11,.061,.051,.086,.042,-a);
  }
  bake('clock');
  jewel(glass,0,0,0,.137,.271,.14);
  bake('star');
  return geo;
}

export function silverDouble(gentle){
  plates??=sculpt();
  const shell=new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x464766});
  const light=new T.MeshBasicMaterial({vertexColors:true});
  light.userData.ember=true;
  function part(parent,key,x,y,z,mat=shell){
    const m=new T.Mesh(plates[key],mat);
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const root=new T.Group(),body=part(root,'body',0,0,0);
  const helm=part(body,'head',0,3.917,0);
  part(helm,'eyes',0,0,0,light);
  const wheel=part(body,'clock',0,3.69,-.643);
  const left=part(body,'arm-1',-.933,2.895,0),right=part(body,'arm1',.933,2.895,0);
  const star=part(body,'star',0,2.661,.696,light);
  let lift=0,hand=0;
  return {root,mats:[shell,light],tick(b,dt,t){
    const sway=gentle?0:Math.sin(t*1.89);
    const pulse=b.charge?1-b.charge.t/b.charge.max:0;
    lift+=(pulse-lift)*(-Math.expm1(-dt*16));
    const show=b.phase==='rise'&&b.rise>=1;
    hand+=((show?.85:.15)-hand)*(-Math.expm1(-dt*5));
    body.position.y=.074+.053*sway;
    helm.rotation.y=gentle?0:.17*Math.sin(t*1.34)-.23*hand;
    helm.rotation.x=.051+.29*hand+.043*sway-.19*lift;
    left.rotation.x=-.066-hand*.696-lift*.92;
    left.rotation.z=-.093+.203*hand-.44*lift;
    right.rotation.x=.1+.094*sway-lift*1.25;
    right.rotation.z=.105+.24*lift;
    if(!gentle)wheel.rotation.z+=dt*(b.rage?.33:.11)*(1+lift*6);
    star.scale.setScalar(1+.123*sway+lift);
    light.color.setRGB(b.rage?6:1.73,(b.rage?.71:2.1)+lift,b.rage?.27:4);
  }};
}

export function mirrorShot(camera,look,shot,x,y,z,yaw,gentle){
  const u=gentle?.5:shot.u;
  const wrist=shot.cam==='mirrorWrist',eye=shot.cam==='mirrorFace';
  const a=yaw+(wrist?-1.39+.38*u:eye?.42-.42*u:-.24+.59*u);
  const d=(wrist?.58:eye?.814:1.79)*Math.max(1,.85/camera.aspect)/Math.tan(camera.fov*Math.PI/360);
  const dx=wrist?-1.12:0,dz=wrist?.977:eye?.37:0;
  look.set(x+Math.cos(yaw)*dx+Math.sin(yaw)*dz,y+(wrist?2.144:eye?3.065:2.631),z+Math.cos(yaw)*dz-Math.sin(yaw)*dx);
  camera.position.set(look.x+d*Math.sin(a),look.y+(wrist?.16:eye?-.11:-.72),look.z+d*Math.cos(a));
}
