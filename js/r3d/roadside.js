import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ROADSIDE} from '../eclipse/childhood.js';

// One culled draw per stop, with the same ground anchor as the Look action.
export function roadside(yard,height){
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  const parts=[];
  function part(g,color,x,y,z,rz=0,ry=0){
    g.rotateZ(rz).rotateY(ry).translate(x,y,z);
    const n=g.attributes.position.count, rgb=new Float32Array(n*3), c=new T.Color(color);
    for(let i=0;i<n;i++)c.toArray(rgb,i*3);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(g);
  }
  function stop(id){
    const [x,z]=ROADSIDE[id],m=new T.Mesh(mergeGeometries(parts),mat);
    m.name='Roadside '+id;
    m.position.set(x,height(x,z),z);
    m.receiveShadow=true;
    yard.add(m);
    parts.length=0;
    return m;
  }
  const box=(w,h,d,...args)=>part(new T.BoxGeometry(w,h,d),...args);
  const round=(r,s,h,...args)=>part(new T.CylinderGeometry(r,s,h,8),...args);
  const moss=0x799149, bark=0x563625;
  round(.22,.31,.59,0xb3aba0,0,.24,0,.06);
  round(.14,.235,.085,moss,-.018,.56,0,.06);
  for(const side of [-1,1]){
    for(const x of [-.04,.04])box(.027,.16,.046,0x494238,x,.33,side*.226,.1);
    round(.08,.14,.13,moss,side*.19,.065,.16);
    round(.06,.105,.12,0x968c7f,side*.23,.045,-.15);
  }
  stop('stone');

  for(let row=0;row<5;row++)for(let i=0;i<5-row;i++){
    const x=(i-(4-row)/2)*.212,y=.1+row*.18;
    for(const [r,h,color] of [[.106,.62,bark],[.083,.63,0xe3b476]])
      part(new T.CylinderGeometry(r,r,h,8).rotateX(Math.PI/2),color,x,y,.03*Math.sin(i+row));
  }
  stop('logs');

  box(1.21,.16,.72,0x503527,0,.065,0);
  for(const s of [-1,1])box(1.25,.19,.06,0x98704b,0,.09,s*.36);
  for(let i=0;i<12;i++)for(const s of [-1,1])
    part(new T.SphereGeometry(1,5,4).scale(.075,.19,.06),[0x84ad63,0x974f69,0x50834a][i%3],
      (i%4-1.5)*.285+s*.065,.27, (Math.floor(i/4)-1)*.22,-s*.6,i);
  stop('herbs');

  round(.13,.13,.33,0xffcf79,0,.155,0,1.37);
  for(const s of [-1,1])round(.155,.155,.055,bark,s*.18,.155-s*.035,0,1.37);
  for(const z of [-.13,.13])box(.37,.026,.024,bark,0,.155,z,-.2);
  return stop('lantern');
}
