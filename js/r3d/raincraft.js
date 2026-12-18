// Eight waxed panels, a folded binding and a turned hardwood shaft.
// Same two geometries for the entire street, including the player's clear silk.
import {palmWorld} from './grip.js';
import * as T from 'three';
let canopy,handle;
const fabrics=new Map();
function shape(roof){
  const xyz=[],colors=[],index=[],color=new T.Color();
  const n=roof?40:8;
  function row(radius,y,paint,join=true){
    const base=xyz.length/3;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n;
      const fold=roof?Math.sin(i%5*Math.PI/5):0;
      const r=radius*(1-.052*fold);
      xyz.push(Math.cos(a)*r,y+.047*fold*radius*radius,Math.sin(a)*r);
      color.setHex(paint);
      if(roof)color.multiplyScalar((Math.floor(i/5)%2?.92:1)*(i%5===0?.52:1));
      colors.push(color.r,color.g,color.b);
      if(!join)continue;
      const b=base+i,c=base+(i+1)%n;
      index.push(b-n,c-n,b,b,c-n,c);
    }
  }
  if(roof){
    row(0,.47,0xffffff,false);
    row(.32,.415,0xffffff);
    row(.65,.272,0xdfdeda);
    row(.92,.068,0xffffff);
    row(.945,.049,0xffdc9b);
    row(.95,.045,0x694634);
    row(1,0,0xd7b797);
  }else{
    for(const [r,h,c] of [[0,.577,0xffdb8c],[.035,.53,0xdea95f],[.068,.472,0xa76a3c],
      [.074,.452,0x533632],[.019,.437,0x57342b],[.019,-.725,0x81523b],
      [.038,-.732,0xe4b767],[.031,-.765,0x562e20],[.036,-.96,0x2c1a19],
      [.038,-.978,0xa87443],[0,-1,0x643d29]])row(r,h,c,h<.577);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);geo.computeVertexNormals();
  return geo;
}
export function rainshade(dye,clear=false){
  canopy??=shape(true);
  handle??=new T.Mesh(shape(false),new T.MeshLambertMaterial({vertexColors:true}));
  const group=new T.Group();
  group.name='Bound rainshade';
  const key=dye+(clear?0x1000000:0);
  if(!fabrics.has(key))fabrics.set(key,new T.MeshLambertMaterial({
    vertexColors:true,color:dye,side:T.DoubleSide,transparent:clear,
    opacity:clear?.38:1,depthWrite:!clear
  }));
  group.add(new T.Mesh(canopy,fabrics.get(key)),handle.clone());
  return group;
}

// Move the grip with the glove. Telescope only the shaft, keeping the
// canopy above the head and the brass ferrule flush with its crown.
export function holdShade(group,ch){
  const {root,bones}=ch,hand=bones['DEF-handL'],at=group.position;
  if(hand)root.worldToLocal(palmWorld(hand,at));
  else at.set(.29,1.34,.3);
  const shaft=group.children[1],grip=(2.25-at.y)/.95;
  shaft.scale.y=(.47+grip)/1.32;
  shaft.position.y=.47*(1-shaft.scale.y);
  at.y=2.25;
  if(group.parent!==root){
    group.scale.setScalar(.95*root.scale.y);
    root.localToWorld(at);
    group.quaternion.copy(root.quaternion);
  }
}
