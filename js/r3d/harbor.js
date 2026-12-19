import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Build each loaner on first use. Only the propeller needs a separate draw.
export function makeRide(type) {
  const parts=[], ink=0x192942, ivory=0xfff3d6, mint=0x13c7ac, red=0xff4e35, steel=0x90aec2;
  function part(g,color,x,y,z) {
    const c=new T.Color(color), rgb=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(g.translate(x,y,z));
  }
  const box=(color,x,y,z,w,h,d,r=0)=>part(new T.BoxGeometry(w,h,d).rotateX(r),color,x,y,z);
  if(type==='cart'){
    box(mint,0,.28,0,1,.19,1.62);
    box(ivory,0,1.51,0,1.1,.08,1.54);
    box(mint,0,.51,.59,1,.31,.44);
    box(ink,0,.56,-.34,.9,.15,.43);
    box(ivory,0,.77,-.55,.92,.41,.1);
    box(ink,0,.77,.35,.36,.045,.27,-.48);
    /* a wheel on a raked column, within the driver's reach */
    box(steel,0,.83,.2,.035,.035,.3,-.62);
    part(new T.TorusGeometry(.12,.022,6,16).rotateX(-.62),ink,0,.92,.08);
    for(const s of [-1,1]){
      for(const end of [-1,1]){
        box(ink,s*.45,.99,end*.57,.04,1.01,.04);
        for(const hub of [false,true]){
          const r=hub?.094:.2;
          part(new T.CylinderGeometry(r,r,hub?.04:.17,12).rotateZ(Math.PI/2),hub?steel:ink,s*(hub?.56:.47),.2,end*.56);
        }
      }
      box(0xffeb91,s*.32,.56,.82,.22,.1,.04);
      box(red,s*.36,.37,-.81,.16,.09,.04);
      box(s===1?ink:red,s*.19,.61,-.75,.28,.68,.23);
      for(let i=-1;i<=1;i++){
        box(steel,s*.19+i*.075,1,-.75,.023,.42+i*.1,.023);
        box(ivory,s*.19+i*.075,1.21+i*.05,-.75,.066,.05,.08);
      }
    }
  } else if(type==='skiff'){
    box(ivory,0,.025,0,1.12,.23,2.2);
    box(0xb5794e,0,.15,0,1,.04,2.06);
    box(mint,0,.23,.96,1.14,.32,.45,-.28);
    box(ink,0,.21,-1.17,.33,.56,.31);
    box(red,0,.51,-1.17,.34,.08,.32);
    box(0x277edd,0,.31,-.69,.63,.32,.36);
    box(ivory,0,.49,-.69,.66,.06,.39);
    box(ivory,0,.34,-.16,1,.08,.28);
    /* the outboard's tiller, swung toward the helm's right hand */
    part(new T.BoxGeometry(.045,.045,.54).rotateY(.46),ink,-.12,.58,-.86);
    part(new T.BoxGeometry(.06,.06,.12).rotateY(.46),red,-.24,.58,-.62);
    for(const s of [-1,1]){
      box(mint,s*.53,.2,0,.13,.33,2.2);
      box(ivory,s*.53,.37,0,.16,.05,2.23);
      part(new T.TorusGeometry(.15,.043,6,16).rotateY(Math.PI/2),red,s*.62,.25,.4);
    }
  } else {
    part(new T.SphereGeometry(1,16,10).scale(.42,.43,1.67),red,0,0,0);
    part(new T.SphereGeometry(1,16,10).scale(.35,.37,.67),0x17456e,0,.28,.28);
    box(ivory,0,-.06,.31,4.72,.13,.78);
    box(ivory,0,.11,-1.32,1.72,.09,.44);
    box(red,0,.37,-1.29,.1,.68,.47,-.32);
    box(ivory,0,.47,-1.36,.11,.1,.46);
    for(const s of [-1,1]){
      box(red,s*2.06,-.06,.31,.23,.14,.79);
      box(s===1?red:mint,s*2.37,-.06,.31,.1,.14,.53);
      box(steel,s*.39,-.47,.14,.05,.47,.06);
      box(ivory,s*.39,-.71,0,.28,.24,2.13);
      box(red,s*.39,-.66,1.1,.28,.22,.34,-.38);
    }
  }
  const m=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}));
  parts.forEach(g=>g.dispose());
  if(type==='cart'){m.userData.bar=[m,.12,.92,.08];m.userData.seat=-.2}
  if(type==='skiff'){m.userData.tiller=new T.Vector3(-.24,.6,-.62);m.userData.seat=-.56}
  if(type==='plane'){
    const prop=new T.Mesh(new T.BoxGeometry(.09,1.36,.05),new T.MeshLambertMaterial({color:ink}));
    prop.position.z=1.68; m.add(prop);
  }
  return m;
}

export function makeTackle(scene) {
  const bob=new T.Mesh(new T.SphereGeometry(.092,10,8),new T.MeshBasicMaterial({color:0xff4723}));
  const stripe=new T.Mesh(new T.CylinderGeometry(.094,.094,.046,10),new T.MeshBasicMaterial({color:0xffffff}));
  bob.add(stripe);
  const geo=new T.BufferGeometry(), pts=new T.BufferAttribute(new Float32Array(9),3);
  geo.setAttribute('position',pts);
  const line=new T.Line(geo,new T.LineBasicMaterial({color:0xfff7cc,transparent:true,opacity:.8}));
  line.frustumCulled=false;
  /* a rod from the angler's hand to the tip the line hangs from */
  const rod=new T.Mesh(new T.CylinderGeometry(.006,.02,1,6).translate(0,.5,0),new T.MeshLambertMaterial({color:0x2b2f3d}));
  const up=new T.Vector3(0,1,0),along=new T.Vector3();
  rod.visible=false;
  scene.add(line,bob,rod);
  return {hide(){line.visible=bob.visible=rod.visible=false;},draw(x,y,z,bx,by,bz,f,hand){
    line.visible=bob.visible=true;
    rod.visible=!!hand;
    if(hand){
      along.set(x,y,z).sub(hand);
      rod.position.copy(hand);
      rod.scale.set(1,along.length(),1);
      rod.quaternion.setFromUnitVectors(up,along.normalize());
    }
    by+=f.bite>0?.08*Math.sin(f.age*32):.025*Math.sin(f.age*4);
    bob.position.set(bx,by,bz);
    bob.scale.setScalar(f.bite>0?1.55:1);
    pts.setXYZ(0,x,y,z).setXYZ(1,(x+bx)/2,(y+by)/2-.15,(z+bz)/2).setXYZ(2,bx,by,bz);
    pts.needsUpdate=true;
  }};
}
