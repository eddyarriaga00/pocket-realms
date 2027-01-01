// The arch is scenery for two assignments. Batch by moving part once, on
// first approach. The bell and the crooked pine double as camera targets.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function makeWestGate(){
  const gate=new T.Group();
  gate.name='West gate';
  const pieces=[], aged=0x95603a, brass=0xf4be69, iron=0x292436, red=0x922738;
  function add(g,c,x,y,z,a=0){
    g.rotateZ(a).translate(x,y,z);
    const count=g.attributes.position.count,colors=new Float32Array(3*count),color=new T.Color(c);
    for(let i=0;i<count;i++)color.toArray(colors,i*3);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    pieces.push(g.index?g.toNonIndexed():g);
  }
  function box(c,x,y,z,w,h,d,a){add(new T.BoxGeometry(w,h,d),c,x,y,z,a)}
  function ring(c,y,r,h){add(new T.CylinderGeometry(r,r,h,24),c,0,y,0)}
  function batch(name,metalness=0){
    const geo=mergeGeometries(pieces);
    for(const g of pieces)g.dispose();
    pieces.length=0;
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness}));
    mesh.name=name;
    gate.add(mesh);
    return mesh;
  }
  const stone=[0x655d68,0x948783,0x716a72,0x827976];
  const span=1.54, spring=2.3;
  for(const s of [-1,1]){
    const x=span*s;
    box(iron,x,.03,0,.88,1,.86);
    box(stone[2],x,.54,0,.76,.21,.78);
    for(let i=0;i<5;i++)box(stone[(i+(s+1))%4],x,.8+.30*i,0,.55,.294,.62);
    box(iron,x,1.46,.322,.32,1.52,.05);
    box(red,x,1.47,.355,.23,1.4,.024);
    for(let i=-1;i<2;i++)box(brass,x,1.48+i*.24,.372,.11,.11,.025,Math.PI/4);
    box(aged,x,2.16,0,.65,.07,.71);
    box(stone[1],x,2.29,0,.78,.19,.8);
    box(iron,x,2.41,0,.72,.07,.69);
    box(aged,x*1.24,2.19,0,.66,.07,.12);
    box(red,x*1.39,1.63,0,.35,1.18,.06);
    box(brass,x*1.39,1.23,.04,.35,.035,.02);
  }
  const count=13,step=Math.PI/count;
  for(let i=0;i<count;i++){
    const a=i*step+.005,keystone=i===6;
    const face=new T.Shape();
    for(let k=0;k<8;k++){
      const r=k<4?(keystone?1.15:1.29):(keystone?1.93:1.8);
      const theta=a+(step-.01)*Math.min(k,7-k)/3;
      if(!k)face.moveTo(r*Math.cos(theta),r*Math.sin(theta));
      else face.lineTo(r*Math.cos(theta),r*Math.sin(theta));
    }
    const depth=keystone?.8:.6;
    add(new T.ExtrudeGeometry(face,{depth,bevelEnabled:false}),stone[(i*3)%4],0,spring,-depth/2);

  }
  box(aged,0,3.85,.41,.31,.31,.045,Math.PI/4);
  box(brass,0,3.85,.44,.18,.18,.04,Math.PI/4);
  box(iron,0,3.42,0,.46,.13,.38);
  batch('Masonry');
  const profile=[[.07,0],[.11,-.13],[.22,-.16],[.29,-.25],[.32,-.61],[.39,-.76],[.49,-.83],[.49,-.87],[.43,-.88],[.31,-.77],[.25,-.61],[.19,-.23],[0,-.21]];
  add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),32),0xc68242,0,0,0);
  for(const [r,y] of [[.298,-.29],[.329,-.59],[.347,-.65],[.49,-.859]])ring(brass,y,r,.032);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const emboss=new T.BoxGeometry(.113,.113,.028);
    emboss.rotateZ(Math.PI/4).rotateY(a);
    add(emboss,i%2?aged:brass,.314*Math.sin(a),-.437,.314*Math.cos(a));
  }
  const bell=batch('Company bell',.38);
  bell.position.y=3.38;
  ring(iron,-.54,.034,.91);
  add(new T.SphereGeometry(.092,10,8),aged,0,-.933,0);
  ring(red,-1.35,.021,.74);
  ring(brass,-1.67,.04,.045);
  const rope=batch('Clapper');
  rope.position.y=3.38;

  const outline=new T.Shape();
  outline.moveTo(-.38,.44);
  outline.lineTo(0,.37);outline.lineTo(.38,.44);outline.lineTo(.365,-.06);
  outline.quadraticCurveTo(.345,-.37,0,-.55);
  outline.quadraticCurveTo(-.345,-.37,-.365,-.06);
  outline.closePath();
  for(const [scale,z,c] of [[1,0,aged],[.93,.055,iron],[.81,.086,0x6c2536]]){
    const panel=new T.ExtrudeGeometry(outline,{depth:.044,bevelThickness:.011,bevelSize:.01,bevelSegments:1});
    panel.scale(scale,scale,1);
    add(panel,c,0,0,z);
  }
  for(const s of [-1,1])for(let i=0;i<4;i++)add(new T.SphereGeometry(.017,6,4),brass,s*.33,.33-i*.13,.12);
  box(brass,0,-.04,.15,.036,.6,.03);
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    if(s===-1&&i===1){
      box(brass,-.055,.024,.15,.15,.034,.03,.75);
      box(brass,-.157,-.01,.15,.114,.034,.03,-.25);
    }else box(brass,s*(.055+.026*i),.17-i*.167,.15,.16+i*.06,.034,.03,-s*.75);
  }
  const shield=batch('Corin’s shield',.18);
  shield.position.set(span,1.33,.44);
  shield.rotation.z=-.10;
  // The forged note is caught under the lip of the ash bell. Mount at
  // the pin, so it can swing against the motion of the clapper.
  box(0xfce5ac,0,-.21,0,.19,.452,.009);
  for(let i=0;i<4;i++)box(0x5d2727,0,-.11-i*.04,.006,i%2?.108:.149,.012,.004,-.045);
  add(new T.CylinderGeometry(.038,.038,.016,12).rotateX(Math.PI/2),red,.027,-.324,.007);
  add(new T.SphereGeometry(.024,8,5),brass,0,0,.013);
  const note=batch('Forged order');
  bell.add(note);
  note.position.set(.087,-.8,.502);
  // Five pieces of silvered glass repeat the star in Sable's window.
  // Attach them to the lip so the answering ring moves the entire set.
  for(let j=-2;j<=2;j++){
    const x=j*.164,drop=.19+.086*(2-Math.abs(j));
    box(brass,x,-drop*.5,0,.009,drop,.011);
    add(new T.OctahedronGeometry(.1).scale(.62,1.31,.47),j%2?0x85abf5:0xc1fbff,x,-drop,0);
    box(brass,x,-drop,.054,.033,.033,.011,.785);
  }
  const chimes=batch('Silvered chimes');
  bell.add(chimes);
  chimes.position.set(0,-.856,.439);
  gate.userData.pose=(v,t,gentle)=>{
    chimes.visible=!!v.glass;
    if(v.glass){
      chimes.rotation.z=gentle?0:.15*Math.sin(t*3.7-1.5);
      chimes.material.emissive.setHex(v.active?0x214b80:0x102848);
    }
    note.visible=!!v.ash;
    if(v.ash){
      note.rotation.x=gentle?0:-.14-.1*Math.sin(t*4);
      note.rotation.z=gentle?0:.12*Math.sin(t*3.7-1.2);
    }
    const swing=gentle?0:v.active?.26:.038;
    bell.rotation.z=swing*Math.sin(t*3.7);
    rope.rotation.z=swing*.67*Math.sin(t*3.7-1.7);
    shield.visible=!v.glass&&!v.ash&&(!!v.shield||v.round===2);
    bell.material.emissive.setHex(v.active?0x492557:0x24110a);
  };
  return gate;
}

// The hero's three-quarter close view. Swing round until the arm clears the arch.
function heroShot(camera,look,lens,u,hero,x,z){
  const face=Math.atan2(x-hero.x,z-hero.z),d=.93*lens*(1-.07*u);
  let px,pz;
  for(const a of [.72,-.72,1.5,-1.5,2.3,-2.3]){
    px=hero.x+d*Math.sin(face+a);pz=hero.z+d*Math.cos(face+a);
    let clear=true;
    for(let k=.25;k<=1;k+=.125){
      if(Math.abs(hero.x+(px-hero.x)*k-x)<2.5&&Math.abs(hero.z+(pz-hero.z)*k-z)<.7)clear=false;
    }
    if(clear)break;
  }
  look.set(hero.x,hero.y+1,hero.z);
  camera.position.set(px,hero.y+1.35,pz);
}

export function gateShot(camera,look,cut,x,y,z,hero,gentle){
  const u=gentle?.5:cut.u*cut.u*(3-2*cut.u);
  const lens=Math.max(1,.87/camera.aspect)/Math.tan(camera.fov*Math.PI/360);
  if(cut.cam==='gateHero'){
    heroShot(camera,look,lens,u,hero,x,z);
  }else if(cut.cam==='gateBell'){
    look.set(x,y+2.68,z);
    camera.position.set(x-.52+.39*u,y+2.28,z+.91*lens);
  }else if(cut.cam==='gatePine'){
    look.set(x+1.54,y+1.17,z+.55);
    camera.position.set(x+1.12+.29*u,y+1.61,z+.55+.95*lens);
  }else{
    look.set(x,y+1.63+.13*u,z);
    camera.position.set(x+1.33-.68*u,y+1.24,z+3.29*lens);
  }
}
