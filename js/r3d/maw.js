// Shared sculpt. Keep the throat independent so its light can signal a bite.
import * as T from 'three';
import {weathered} from './predators.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

let sculpt;
function build(){
  const hide=[],bone=[],light=[];
  function add(list,g,color){
    g.deleteAttribute('uv');
    const p=g.attributes.position,c=new T.Color(color),values=[];
    for(let i=0;i<p.count;i++){
      const k=.68+.32*Math.min(1,p.getY(i)*1.7);
      values.push(c.r*k,c.g*k,c.b*k);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(values,3));
    list.push(g);
  }
  function oval(list,c,x,y,z,w,h,d,tilt=0){
    add(list,new T.SphereGeometry(1,10,7).scale(w,h,d).rotateZ(tilt).translate(x,y,z),c);
  }
  // Taper along a curved spine, keeping a closed tip.
  function spine(list,c,r,...points){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    const g=new T.TubeGeometry(curve,5,r,6,false),p=g.attributes.position;
    for(let i=0;i<6;i++){
      const center=curve.getPointAt(i/5);
      for(let j=i*7;j<i*7+7;j++){
        const v=new T.Vector3().fromBufferAttribute(p,j).lerp(center,(i/5)**1.6);
        p.setXYZ(j,v.x,v.y,v.z);
      }
    }
    g.computeVertexNormals();add(list,g,c);
  }
  oval(hide,0x35444f,0,.32,-.09,.43,.33,.52);
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const z=.22-j*.17;
      spine(hide,j%2?0x435666:0x263141,.085,[side*.27,.27,z],[side*.48,.08,z-.07],[side*(.67-j*.05),.025,z+.18-j*.19]);
      spine(hide,0x667785,.053,[side*.36,.33,z],[side*.27,.61,z-.06],[side*.12,.68,z-.27]);
    }
    spine(hide,0x536371,.085,[side*.25,.51,.2],[side*.4,.71,.03],[side*.36,.92,-.24]);
    spine(bone,0xc59d72,.055,[side*.3,.36,.32],[side*.41,.19,.53],[side*.21,.16,.72]);
    oval(hide,0x101326,side*.194,.59,.289,.132,.069,.079,side*.44);
    oval(light,0xffc27a,side*.19,.599,.357,.086,.024,.029,side*.44);
    spine(bone,0xbfa784,.05,[side*.07,.61,.34],[side*.22,.69,.25],[side*.39,.76,.13]);
  }
  oval(bone,0x170f20,0,.34,.36,.29,.27,.17);
  oval(light,0xd23227,0,.36,.53,.09,.094,.026);
  oval(bone,0x150f1b,0,.36,.556,.026,.084,.009);
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,x=Math.cos(a),y=Math.sin(a),l=i%2?.155:.114;
    spine(bone,i%2?0xc79872:0xead7ae,.036,[x*.25,.34+y*.225,.403],[x*.21,.34+y*.187,.519],[x*l,.34+y*l,.568]);
  }
  return [hide,bone,light].map(group=>mergeGeometries(group));
}

export function maw(tint='#77a7b2'){
  sculpt??=build();
  const root=new T.Group();
  const mats=sculpt.map((geo,i)=>{
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:i===0?.38:.62});
    if(i!==2)weathered(m);
    if(!i)m.color.lerp(new T.Color(tint),.56);
    if(i===2){m.userData.ember=true;m.emissive.set(0xff4517)}
    root.add(new T.Mesh(geo,m));
    return m;
  });
  return {root,mats,tick(e,dt,t){
    const air=e.air>0?Math.sin(e.air/.35*Math.PI):0;
    const coil=e.aim&&e.heading!=null?Math.max(0,1-e.hop/.36):0;
    const recoil=Math.min(1,(e.hit||0)*6);
    const breath=Math.sin(t*4+(e.t||0))*.035;
    root.scale.set(1+coil*.14,1+breath-coil*.24+air*.14,1-coil*.1+air*.18);
    root.position.set(0,air*.53,-recoil*.08);
    root.rotation.x=.09+air*.21-recoil*.19-coil*.14;
    mats[2].emissiveIntensity=.4+coil*2.8+air;
  }};
}
