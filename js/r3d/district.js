import {projectSurface,swatch} from './masonry.js';
import {lastCart} from '../eclipse/forest.js';
import * as T from 'three';

// The perimeter lies beyond the playable ward. Build each side as a single
// static coloured mesh so the renderer culls whole streets in one test.
export function district(terrain,city){
  const ground=(x,z)=>terrain(x*16,z*16);
  const group=new T.Group();
  group.name=city?'Arlen streets':'Keeper valley';
  group.userData.path=true;
  group.userData.district=true;
  const wool=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const finishes=new Map();
  function surface(key){
    if(!finishes.has(key)){
      const m=wool.clone();
      m.map=swatch(key);
      m.color.setScalar(key==='oak'?1.95:1.45);
      m.name=key;
      finishes.set(key,m);
    }
    return finishes.get(key);
  }
  const ink=new T.Color();
  let positions=[],colors=[],indices=[];
  function batch(name,material=wool){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    if(material.map)projectSurface(g,material.name);
    const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=material!==light;
    group.add(mesh);positions=[];colors=[];indices=[];
    return mesh;
  }
  function face(a,b,c,d,color,shade=1){
    const i=positions.length/3;
    ink.set(color).multiplyScalar(shade);
    for(const p of [a,b,c,d]){
      positions.push(...p);colors.push(ink.r,ink.g,ink.b);
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function bough(a,b,c,color,shade){
    const i=positions.length/3;
    ink.set(color).multiplyScalar(shade);
    positions.push(...a,...c,...b);
    for(let k=0;k<3;k++)colors.push(ink.r,ink.g,ink.b);
    indices.push(i,i+1,i+2);
  }
  // The same profile makes half timber, cornices and steep slate roofs.
  function block(x,y,z,w,h,d,color,topW=w,topD=d){
    const corners=(a,b,v)=>[[x-a/2,v,z-b/2],[x-a/2,v,z+b/2],[x+a/2,v,z+b/2],[x+a/2,v,z-b/2]];
    const base=corners(w,d,y),cap=corners(topW,topD,y+h);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(base[i],base[j],cap[j],cap[i],color,i%2?.94:.82);
    }
    face(...cap,color);
  }
  let seed=city?1509:1204;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  if(city){
    const lamps=[];
    // Cull a facade and its windows together when the orbit camera
    // moves behind it. Other streets stay visible across the lane.
    function facade(name,edge){
      const masonry=edge==='north'||edge==='south';
      batch(name,surface(masonry?'ashlar':'lime')).userData.edge=edge;
      for(const pane of lamps)block(...pane);
      batch(name+' lights',light).userData.edge=edge;
      lamps.length=0;
    }
    const slate=[0x38496a,0x57394c,0x48527a,0x734137];
    for(const side of [-1,1]){
      for(let j=0;j<6;j++){
        if((side<0&&j===2)||(side>0&&j===4))continue;
        const x=416.5+side*(6.4+rand()*.54),z=188.4+j*4.1;
        const y=ground(x,z),h=4.3+rand()*3.7,front=x-side*1.81;
        block(x,y-2,z,3.6,h+2,3.96,j%2?0xb3967e:0xc8b69b);
        block(x,y-1.4,z,3.73,2.6,4,0x615867);
        for(const v of [-1.86,0,1.86])block(front,y,z+v,.16,h,.14,0x452f35);
        for(const v of [1.18,h*.61,h-.08])block(front,y+v,z,.18,.15,4.08,0x533d40);
        block(x,y+h,z,4.11,1.95,4.26,slate[(j+(side+1))%4],.24,3.8);
        block(x+.66,y+h+.85,z+1,.54,1.65,.51,0x7d6159);
        block(x+.66,y+h+2.5,z+1,.66,.15,.62,0x453746);
        for(const v of [-.93,.93]){
          const u=front-side*.085;
          block(u,y+.08,z+v,.1,2.25,1.26,0x493337);
          block(u-side*.1,y+2.19,z+v,.28,.18,1.57,0x704b3e);
          // Split doors with iron strap hinges and a brass pull.
          const door=u-side*.064;
          for(const cross of [.31,1.78]){
            block(door,y+cross,z+v,.04,.075,1.13,0x232437);
          }
          block(door,y+1.1,z+v+.29,.08,.13,.13,0xd99e52);
          for(const level of [h*.61+.32,2.51]){
            if(level===2.51&&h<5.85)continue;
            block(u,y+level,z+v,.11,1.26,1,0x422e39);
            for(const pane of [-.19,.19])lamps.push([u-side*.07,y+level+.13,z+v+pane,.045,.93,.31,rand()>.3?0xffc575:0x64859c]);
          }
        }
        // Scalloped awnings above the shops, clear of the walking lane.
        for(let k=0;k<8;k++){
          const at=z-1.68+k*.48,col=k%2?0xc9ae7a:j%2?0x316060:0x963d41;
          block(front-side*.57,y+2.29,at,1.24,.14,.48,col);
          block(front-side*1.16,y+2.11,at,.08,.23,.48,col);
        }
      }
      facade(side<0?'Weavers’ row':'Apothecaries’ row',side<0?'west':'east');
    }
    // Bell towers and a second roofline behind the examination hall.
    for(const x of [409,413,420,424]){
      const z=184+rand()*2,y=ground(x,z),h=9+rand()*5;
      block(x,y-2,z,3,h+2,3,0x968999);
      block(x,y+h,z,3.35,.38,3.35,0x594f60);
      block(x,y+h+.38,z,3.58,4.49,3.58,0x36436b,.09,.09);
      block(x,y+h+4.8,z,.11,.94,.11,0xe4bd79);
      for(const dx of [-.65,0,.65])lamps.push([x+dx,y+h-2.5,z+1.53,.34,1.89,.08,0xffd88d]);
    }
    facade('Aetheris bell towers','north');
    // An open gate frames the southern road and the exam cart.
    const y=ground(416.5,211);
    for(const x of [412.9,420.1]){
      block(x,y-2,211,3,8,3,0x847a81);
      block(x,y+6,211,3.52,3.13,3.52,0x423c5d,.26,.26);
      block(x,y+2.3,209.45,1.16,2.72,.09,0x9e3540);
      block(x,y+2.54,209.38,.9,.09,.06,0xe4bd79);
    }
    block(416.5,y+4.2,211,5,1.09,1.95,0x746574);
    for(let i=-2;i<=2;i++)block(416.5+i,y+5.29,211,.55,.56,1.83,0x978382);
    for(const side of [-1,1]){
      const x=416.5+side*2.12;
      for(let i=0;i<6;i++){
        block(x-side*(i*.12),y+3.05+i*.18,211,.33,.24,2.1,0xa99a89);
      }
      for(let i=0;i<4;i++)block(416.5+side*3.6,y+i*1.34,211,3.12,.14,3.12,0x655965);
      lamps.push([x+side*.52,y+2.49,209.4,.21,.47,.13,0xffab52]);
    }
    block(416.5,y+3.94,209.95,.56,.98,.25,0xb7a58b,.81,.25);
    facade('South gate','south');

    // The practical exam's two-wheel handcart. Rim faces and spokes
    // share the same draw as the slatted bed, mirror and tied bundles.
    const {x:cx,z:cz}=lastCart,cy=ground(cx,cz)+.04;
    const oak=0x955532,iron=0x443744,brass=0xe5ae57;
    block(cx,cy+.42,cz,1.42,.1,.11,iron);
    block(cx,cy+.53,cz,1.1,.11,1.74,oak);
    for(const side of [-1,1]){
      const wx=cx+side*.646;
      const rim=(angle,r,offset=0)=>[wx+offset,cy+.47+r*Math.cos(angle),cz+r*Math.sin(angle)];
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,b=a+Math.PI/8;
        face(rim(a,.47,-.055),rim(a,.47,.055),rim(b,.47,.055),rim(b,.47,-.055),iron);
        for(const d of [-.055,.055])face(rim(a,.47,d),rim(b,.47,d),rim(b,.39,d),rim(a,.39,d),oak);
        if(i%2===0)face(rim(a-.23,.07),rim(a+.23,.07),rim(a+.053,.41),rim(a-.053,.41),brass);
      }
      block(wx,cy+.39,cz,.2,.16,.16,brass);
      block(cx+side*.43,cy+.55,cz-.99,.073,.09,1.15,oak);
      for(const v of [-.81,.81])block(cx+side*.51,cy+.6,cz+v,.088,.62,.088,iron);
      for(let i=0;i<3;i++){
        block(cx+side*.51,cy+.66+i*.18,cz,.066,.145,1.66,oak);
        block(cx,cy+.66+i*.18,cz+side*.81,1.02,.145,.066,0x704328);
      }
      block(cx,cy+.66,cz+side*.37,.88,.66,.69,side>0?0x30727b:0x973942,.65,.52);
      block(cx,cy+1.32,cz+side*.37,.068,.016,.53,brass);
    }
    block(cx+.48,cy+1.1,cz-.76,.06,.62,.06,oak);
    block(cx+.48,cy+1.57,cz-.76,.33,.36,.08,brass);
    block(cx+.48,cy+1.61,cz-.76,.26,.28,.092,0xa9dce6);
    batch('Last cart',surface('oak')).userData.practical=true;
    // The lamp and the second light farther down the road.
    for(const [x,y,z] of [[cx+.51,cy+1.2,cz+.81],[416.6,ground(416.6,211)+1.1,211]]){
      block(x,y,z,.19,.32,.19,0xffcf69);
      block(x,y+.32,z,.27,.12,.27,0x95553e,.06,.06);
      block(x,y-.03,z,.24,.04,.24,0x753c32);
    }
    batch('Road signals',light).userData.signal=true;
  }else{
    // Water and the old crossing continue the south road beyond the seal.
    const x=440.5,y=ground(x,222),z=224;
    for(let j=-14;j<14;j++){
      const wave=Math.sin(j*.46)*.55;
      const next=Math.sin((j+1)*.46)*.55;
      face([x+j,y+.1,z-1.9+wave],[x+j,y+.1,z+2.1+wave],
        [x+j+1,y+.1,z+2.1+next],[x+j+1,y+.1,z-1.9+next],j%3?0x246774:0x267984);
      for(let n=0;n<4;n++)block(x+j,y+.12,z+wave+rand()*3.2-1.6,.15+rand()*.7,.012,.04,0x99e5d7);
    }
    batch('River current');
    for(const side of [-1,1]){
      for(const dz of [-1.45,1.45]){
        block(x+side*1.22,y-.07,z+dz,.29,1.62,.29,0x4b3025);
        block(x+side*1.22,y+1.45,z+dz,.37,.19,.37,0xb5844a);
      }
      for(let k=0;k<3;k++)block(x,y+.25,z+side*(1.28+.42*k),2.59,.17,.4,0x805639);
    }
    batch('East fork',surface('oak'));
    for(let k=-2;k<=2;k++)block(x,y+.25,z+k*.42,2.57,.17,.4,k%2?0x895e42:0x946a4c);
    for(const side of [-1,1])block(x+side*1.22,y+1.18,z,.15,.14,3.2,0x694535);
    batch('Last crossing',surface('oak')).userData.crossing=true;
    // Scalloped whorls leave gaps between the boughs. Each bank is still
    // one draw, including the smaller second growth near the tree line.
    function spruce(x,y,z,h){
      const r=h*.014;
      block(x,y-1,z,r*2,h*.86+1,r*2,0x533932,r,r);
      const twist=rand()*6;
      for(let j=0;j<5;j++){
        const base=y+h*(.14+.157*j),radius=h*(.194-.026*j);
        const crown=[x,base+h*(j===4?.25:.35),z];
        let first,last;
        for(let k=0;k<=12;k++){
          const a=twist+k*Math.PI/6+j*.7,d=radius*(k%2?.6:.88+rand()*.27);
          const tip=k===12?first:[x+d*Math.cos(a),base+h*(k%2?.075:rand()*.035),z+d*Math.sin(a)];
          if(last)bough(last,tip,crown,[0x102e39,0x123d42,0x185052,0x246461,0x38786c][j],.75+.38*rand());
          else first=tip;
          last=tip;
        }
      }
    }
    for(const side of [-1,1]){
      for(let i=0;i<38;i++){
        const x=440.5+side*(11.8+rand()*4.5),z=189+i+rand();
        spruce(x,ground(x,z),z,3.6+rand()*7.8);
      }
      batch(side<0?'Western firs':'Eastern firs');
    }
    // Two broken crests, with independent snow tongues and fluted rock
    // below each cornice. Share the entire vertical seam between spans.
    function ridge(z,profile,far){
      let prev;
      for(let i=0;i<=(profile.length-1)*6;i++){
        const k=Math.floor(i/6),u=i/6-k;
        const x=403+i*.88,y=profile[k]*(1-u)+(profile[k+1]||0)*u+rand()*1.15;
        const depth=z+Math.sin(i*.24)*1.7+rand()*.9;
        const line=Math.min(y-.06,far?14+rand()*5:10+rand()*5);
        const fold=rand()*1.8;
        const next=[[x,y,depth],[x+.2+Math.sin(i)*.33,line,depth+(y-line)*.34],
          [x+.4,line*.54,depth+2.4+fold],[x+.8,-5,depth+5+fold]];
        if(prev){
          const bright=prev[0][1]<y;
          const shade=.8+.23*rand();
          face(prev[0],prev[1],next[1],next[0],bright?0xe3e5ed:0x879dc4,shade);
          face(prev[1],prev[2],next[2],next[1],far?(bright?0x9caed2:0x677ba7):(bright?0x7585ad:0x485884),shade);
          face(prev[2],prev[3],next[3],next[2],far?0x586688:0x334366,shade);
        }
        prev=next;
      }
    }
    ridge(162,[11,16,13,21,16,23,17,15,20,26,17,20,13,17,10],true);
    ridge(177,[7,9,14,10,16,12,11,7,8,12,16,11,8,10,6],false);
    for(let i=0;i<39;i++){
      const x=420+i+rand(),z=185+rand()*3;
      spruce(x,ground(x,z),z,3.8+rand()*5.6);
    }
    batch('War pass');
  }
  return group;
}
