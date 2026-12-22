import * as T from 'three';
import {crag,seam} from '../eclipse/ridge.js';

// One opaque draw including the broken slate, quartz holds and summit cairn.
export function gullRock(base){
  const p=[],c=[],tone=new T.Color();
  function tri(a,b,d,color,light){
    p.push(...a,...b,...d);
    tone.setHex(color).multiplyScalar(light);
    for(let i=0;i<3;i++)c.push(tone.r,tone.g,tone.b);
  }
  function slab(x,y,z,w,h,d,color,seed,rough){
    const rings=[];
    for(let j=0;j<3;j++){
      const ring=[];
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,shape=v=>Math.sign(v)*Math.abs(v)**.46;
        const r=(j===1?1:j===0?.91:.86)+rough*Math.sin(i*17+seed+j);
        ring.push([x+w*r*shape(Math.sin(a)),y+h*([0,.72,1][j]+(j===1?.12*Math.sin(i+seed):0)),z+d*r*shape(Math.cos(a))]);
      }
      rings.push(ring);
    }
    for(let i=0;i<12;i++){
      const n=(i+1)%12;
      for(let j=0;j<2;j++){
        const a=rings[j],b=rings[j+1],l=.83+.1*Math.cos(i+seed);
        tri(a[i],a[n],b[i],color,l);
        tri(b[i],a[n],b[n],color,l+.09);
      }
      tri(rings[2][i],rings[2][n],[x,y+h,z],color,1.18);
    }
  }
  for(let i=0;i<6;i++){
    const y=i?i*1.1-.26:-3;
    slab(0,y,-1.82,2.42+.13*Math.cos(i),i*1.1+.9-y,1.78,
      [0x494754,0x625e64,0x595760][i%3],i,.052);
  }
  // Fractured shoulders break up the horizontal strata. Keep the route clear.
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const x=side*(1.29+.62*Math.sin(j*2.7)**2);
      const h=1.8+.73*j;
      slab(x,-2,-.58-.64*Math.cos(j*2.2),.49+j*.036,h+2,.61,0x625b5d,j,.21);
      slab(x,h-.05,-.58-.64*Math.cos(j*2.2),.46,.09,.53,0x626a40,j,.19);
    }
  }
  for(let i=0;i<14;i++){
    const u=i/14;
    const x=seam(u)+(i%2?.13:-.13),y=u*crag.height/.93;
    const w=.27+.17*Math.cos(i*7.5)**2;
    slab(x,y-.23,-.26,w+.11,.32,.43,0x796e69,i,.22);
    slab(x,y+.04,-.19,w,.07+.06*Math.sin(i)**2,.39,0xdac5a1,i,.21);
    slab(x+(i%2?1:-1)*.58,y-.09,-.24,.33,.13,.32,0x646445,i,.23);
  }
  for(let i=0;i<5;i++)slab(.98+.05*Math.sin(i),crag.height+i*.19,-1.91,.46-i*.073,.21,.35-i*.05,i===4?0xb94632:0xa79a87,i,.16);
  // Wind-scoured lichen and loose shale around the cairn.
  for(let i=0;i<24;i++){
    const x=1.46*Math.cos(i*3.75),z=-1.72+1.18*Math.sin(i*2.1);
    const w=.1+.15*Math.sin(i*12)**2;
    slab(x,crag.height-.024,z,w,i%3?.051:.119,w*.72,i%3?0x818154:0x847772,i,.26);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  m.position.set(crag.x,base,crag.z);
  m.name='Gull Rock';
  m.receiveShadow=true;
  return m;
}
