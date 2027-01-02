import {wellStand} from '../eclipse/exam.js';
import {firStand} from './pines.js';
import {DETAIL} from './surf.js';
import {rainOnOak} from './wet-surfaces.js';
import {riverShader} from './river.js';
import {reflection} from './atmosphere.js';
import {passPaint,crestHeight} from './far-range.js';
import {trap} from '../eclipse/reedbank.js';
import {ford,bend,stoneTop,riverLevel} from '../eclipse/ford.js';
import {projectSurface,swatch} from './masonry.js';
import {deerPath} from '../eclipse/ridge.js';
import {lastCart,gatePiers} from '../eclipse/forest.js';
import * as T from 'three';

// The perimeter lies beyond the playable ward. Build each side as a single
// static coloured mesh so the renderer culls whole streets in one test.
export function district(terrain,city,waterTime={value:0},frost={value:0},wet={value:0},patchFade){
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
      if(key==='oak')rainOnOak(m,reflection,waterTime,wet,frost,patchFade,ford);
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
  // A square-cut timber or cord between any two points.
  function strut(a,b,r,color){
    const along=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const side=new T.Vector3(0,1,0).cross(along);
    if(side.lengthSq()<.01)side.set(1,0,0);
    side.setLength(r);
    const up=along.clone().cross(side).setLength(r);
    const ring=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,v])=>
      [p[0]+u*side.x+v*up.x,p[1]+u*side.y+v*up.y,p[2]+u*side.z+v*up.z]);
    const from=ring(a),to=ring(b);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(from[i],from[j],to[j],to[i],color,.82+.06*i);
    }
  }
  let seed=city?1509:1204;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  if(city){
    const lamps=[];
    // Street windows are flush with solid backing. Spend the old box
    // budget on leaded panes and a gradient, still one batch per street.
    function casement([x,y,z,warm]){
      const glass=warm?0xffcb87:0x88adcb;
      const at=(u,v)=>[x,y+v,z+u];
      for(const [bottom,top] of [[0,.58],[.62,.93]]){
        const start=colors.length;
        face(at(-.155,bottom),at(.155,bottom),at(.155,top),at(-.155,top),glass);
        for(let i=0;i<4;i++){
          const gain=warm?(i<2?1:.53):(i<2?.28:.6);
          colors[start+i*3]*=gain;
          colors[start+i*3+1]*=gain*(warm?.81:1);
          colors[start+i*3+2]*=gain*(warm?.62:1);
        }
      }
      // A lead chevron above the crossbar.
      for(const s of [-1,1])face(at(0,.93),at(.155*s,.725),at(.155*s,.68),at(0,.885),0x392836);
    }
    // Cull a facade and its windows together when the orbit camera
    // moves behind it. Other streets stay visible across the lane.
    function facade(name,edge){
      const masonry=edge==='north'||edge==='south';
      batch(name,surface(masonry?'ashlar':'lime')).userData.edge=edge;
      for(const pane of lamps)if(pane.length===4)casement(pane);else block(...pane);
      batch(name+' lights',light).userData.edge=edge;
      lamps.length=0;
    }
    const slate=[0x38496a,0x57394c,0x48527a,0x734137];
    for(const side of [-1,1]){
      for(let j=0;j<6;j++){
        if((side<0&&j===2)||(side>0&&j===4))continue;
        // Recess the shop behind the west-road shelter, keeping its awning off the canvas.
        const recess=side<0&&j===3?2.25:0;
        const x=416.5+side*(6.4+rand()*.54+recess),z=188.4+j*4.1;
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
          for(const offset of [-.31,0,.31]){
            const plane=door-side*.004,mid=z+v+offset;
            face([plane,y+.09,mid],[plane,y+.09,mid+.018],[plane,y+2.18,mid+.018],[plane,y+2.18,mid],0x21191e);
          }
          for(const cross of [.31,1.78]){
            block(door,y+cross,z+v,.04,.075,1.13,0x232437);
          }
          block(door,y+1.1,z+v+.29,.08,.13,.13,0xd99e52);
          for(const level of [h*.61+.32,2.51]){
            if(level===2.51&&h<5.85)continue;
            block(u,y+level,z+v,.11,1.26,1,0x422e39);
            block(u-side*.09,y+level-.03,z+v,.24,.09,1.17,0x77523a);
            const warm=rand()>.3;
            // Keep the original sequence of seeded building placements.
            const shade=rand();
            for(const pane of [-.19,.19])lamps.push([u-side*.074,y+level+.13,z+v+pane,warm]);
            const shutter=u-side*.062;
            for(const dir of [-1,1]){
              const edge=z+v+dir*.52,tip=edge+dir*(.12+.13*shade);
              face([shutter,y+level,edge],[shutter,y+level,tip],[shutter,y+level+1.21,tip],[shutter,y+level+1.21,edge],side<0?0x39716c:0x813d40);
            }
          }
        }
        // Scalloped awnings above the shops, clear of the walking lane.
        for(let k=0;k<8;k++){
          const at=z-1.68+k*.48,col=k%2?0xc9ae7a:j%2?0x316060:0x963d41;
          const hem=(d,h,w)=>[front-side*d,y+h,at+w];
          const sag=.046*Math.sin(Math.PI*(k+.5)/8);
          const cloth=(d,h,q,r,gain)=>face(hem(d,h,-.24),hem(d,h,.24),hem(q,r,.24),hem(q,r,-.24),col,gain);
          cloth(.08,2.51,.66,2.29,1);
          cloth(.66,2.29,1.16,2.23,.91);
          cloth(1.16,2.23,1.16,2.08,.84);
          cloth(1.161,2.11,1.161,2.08,1.12);
          face(hem(1.16,2.08,-.24),hem(1.16,2.08,.24),hem(1.16,2-sag,.14),hem(1.16,2-sag,-.14),col,.78);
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
    for(const x of gatePiers){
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
      const torch=x+side*.52;
      block(torch,y+2.36,209.37,.37,.13,.31,0x4e3542);
      block(torch,y+2.96,209.37,.43,.26,.43,0xbb8547,.07,.07);
      lamps.push([torch,y+2.49,209.32,.21,.47,.13,0xffab52]);
      // Radiating stones on the inside face of the old toll arch.
      for(let i=0;i<8;i++){
        const point=(j,r)=>[416.5+side*r*Math.cos(j*Math.PI/16),
          y+2.61+r*.67*Math.sin(j*Math.PI/16),209.82];
        face(point(i,2.07),point(i+.96,2.07),point(i+.96,2.68),point(i,2.68),
          i%2?0xd8bca0:0xb7a089);
      }
      for(const dx of [.18,.8,1.42]){
        const u=416.5+side*dx;
        block(u,y+4.71,209.964,.44,.08,.32,0x322a3b);
        lamps.push([u,y+4.78,209.9,.092,.21,.05,0xffbe66]);
      }
    }
    block(416.5,y+3.94,209.8,.54,1,.22,0xb7a58b,.8,.22);
    const jewel=(x,h)=>[416.5+x,y+h,209.66];
    face(jewel(0,4.02),jewel(.27,4.35),jewel(0,4.68),jewel(-.27,4.35),0x16415e);
    lamps.push([416.5,y+4.16,209.61,.068,.38,.04,0x8de8f7]);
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
    // Sen's signal lamp beside the ward well, dark until the player lights it.
    const {x:lx,z:lz}=wellStand,ly=ground(lx,lz);
    block(lx,ly,lz,.1,1.42,.1,0x6e4a34);
    block(lx,ly+1.42,lz,.34,.05,.34,iron);
    block(lx,ly+1.47,lz,.2,.32,.2,0x46606a);
    for(const a of [-.13,.13])for(const b of [-.13,.13])block(lx+a,ly+1.47,lz+b,.035,.34,.035,iron);
    block(lx,ly+1.81,lz,.38,.16,.38,brass,.08,.08);
    batch('Well lamp',surface('oak')).userData.wellLamp='post';
    block(lx,ly+1.48,lz,.22,.31,.22,0xffb454,.16,.16);
    batch('Well flame',light).userData.wellLamp='flame';
    // The examiner's second light belongs to the last child outside the
    // gate. The hood and lamp disappear together once help is offered.
    const road=ground(416.25,213.5);
    // The silhouettes share the unlit signal batch. Bake folds and shading
    // into the rings so the cloak stays legible against a night sky.
    function mantle(rings,color,pleat=0){
      let prev;
      for(const [y,w,d,lean=0] of rings){
        const ring=[];
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8,r=1+(i%2?pleat:-pleat);
          ring.push([416.25+lean+w*r*Math.sin(a),road+y,213.5-d*r*Math.cos(a)]);
        }
        if(prev)for(let i=0;i<16;i++){
          const j=(i+1)%16;
          face(prev[i],prev[j],ring[j],ring[i],color,.78+.23*Math.sin(i*.39)+(i%2?-.18:0));
        }
        prev=ring;
      }
    }
    for(const dx of [-.105,.105]){
      block(416.25+dx,road,213.5,.106,.44,.18,0x302030);
      block(416.25+dx,road,213.43,.135,.114,.3,0x423337);
      block(416.25+dx,road+.139,213.49,.126,.04,.21,0x86573a);
    }
    mantle([[.22,.32,.26],[.27,.31,.25]],0xb08355,.09);
    mantle([[.27,.31,.25],[.74,.189,.163],[.82,.243,.165],[.95,.121,.12]],0x403758,.09);
    mantle([[.9,.19,.17],[1.04,.231,.236],[1.23,.189,.206,-.028],
      [1.32,.125,.14,-.055],[1.37,0,0,-.079]],0x39344f);
    block(416.25,road+.948,213.258,.265,.046,.218,0x241d2b,.192,.04);
    block(416.25,road+.979,213.229,.156,.024,.123,0xbb7750,.213,.018);
    for(const dx of [-.052,.052])block(416.25+dx,road+1.04,213.208,.029,.03,.035,0x251e30);
    mantle([[.837,.18,.2],[.901,.231,.227],[.976,.185,.239]],0xaf423c);
    block(416.143,road+.61,213.303,.104,.075,.29,0x972e37,.13,.09);
    block(416.143,road+.63,213.26,.104,.01,.023,0xedac61);
    block(416.25,road+.8,213.299,.067,.04,.075,0xf2b851);
    block(416.011,road+.542,213.484,.13,.228,.287,0x352b43,.084,.163);
    block(416.51,road+.694,213.47,.293,.16,.165,0x55446d);
    block(416.644,road+.712,213.45,.102,.14,.109,0x875739);
    block(416.68,road+.77,213.46,.04,.16,.04,0xbc8238);
    for(const dx of [-.087,.087])block(416.68+dx,road+.36,213.363,.021,.022,.32,0x855535);
    for(const [x,y,z] of [[cx+.51,cy+1.2,cz+.81],[416.68,road+.36,213.46]]){
      block(x,y,z,.19,.32,.19,0xffcf69);
      block(x,y+.32,z,.27,.12,.27,0x95553e,.06,.06);
      block(x,y-.03,z,.24,.04,.24,0x753c32);
    }
    batch('Road signals',light).userData.signal=true;
  }else{
    // Water and the old crossing continue the south road beyond the seal.
    const x=ford.x,y=ground(x,227.6),z=ford.z; /* sampled off the deck: on it, the ground the feet stand on is the planks */
    // Shared bank colours continue across each strip and along the bend.
    const water=[0x66805e,0x378a7a,0x174d5b,0x133e51,0x367b6a,0x678b68].map(c=>new T.Color(c));
    function bankTint(j,i){
      const depth=.93+.09*Math.sin(j*1.7+i*.83)+.06*Math.cos(j*.72-i);
      const c=water[i];
      colors.push(c.r*depth,c.g*depth,c.b*depth);
    }
    // Mark the channel and foam within the existing batch. Neither bank
    // foliage nor the fish trap should move with the water.
    const flow=[];
    const level=u=>y+riverLevel(u);
    // A fractured shelf and a smaller stone break up each bank. Use the
    // bend index instead of drawing from the seeded woodland generator.
    function slate(cx,cz,size,height,phase){
      const first=positions.length/3, rim=[],shoulder=[],cap=[];
      const sides=size<.39 ? 5 : 8;
      const foot=level(cx-x)-.104;
      for(let k=0;k<sides;k++){
        const angle=phase-k*2*Math.PI/sides;
        const radius=size*(.88+.18*Math.sin(k*3.6+phase));
        const dx=radius*Math.cos(angle),dz=.76*radius*Math.sin(angle);
        rim.push([cx+dx,foot-.08-size*.35,cz+dz]);
        shoulder.push([cx+dx,foot+height*.5+dz*.3,cz+dz]);
        cap.push([cx+dx*.62+.18*size,foot+height+dx*.29,cz+dz*.63]);
      }
      for(let k=0;k<sides;k++){
        const n=(k+1)%sides;
        const shade=.89+.15*Math.sin(k+phase);
        face(rim[k],rim[n],shoulder[n],shoulder[k],0x444956,shade);
        face(shoulder[k],shoulder[n],cap[n],cap[k],0x696975,shade);
        bough(cap[k],[cx,foot+height+.046,cz],cap[n],k%3?0x9a9782:0x778551,shade);
      }
      for(let k=first;k<positions.length/3;k++)flow[k]=2;
    }
    // A cleft between the rocks feeds the first fall. Break up the seam
    // where the channel sinks below sea level with a fan of shallow ribs.
    for(const [u,v,r,h] of [[-14,-1.47,.92,.83],[-14.45,-.49,.9,.37],[-14.32,.48,.84,.46],
        [-14,1.58,1.01,1.12],[-13.46,.81,.43,.32],[-13.86,-.78,.54,.27],[13,-1.41,.56,.24],[13.51,.27,.35,.21],[13.18,1.39,.47,.32]])
      slate(x+u,z+bend(u)+v,r,h,v*4);
    function channelVertex(u,off){
      const ledge=u<-5&&u>-14 ? .135*Math.sin(off*2.8+u)+.097*Math.sin(off*4.6-u*3) : 0;
      const fan=Math.max(0,u-12)*.5;
      const finger=fan*(.18*Math.cos(off*3.6)-.04*Math.abs(off));
      positions.push(x+u+ledge+finger,level(u)-.19*ledge,z+off*(1+.14*fan)+bend(u));
    }
    for(let j=-ford.span;j<=ford.span;j++){
      const base=positions.length/3;
      const wave=bend(j);

      // Continuous shallows on both banks. Keep the old random sequence
      // so the fir silhouettes stay in place across saved playthroughs.
      const banks=ford.banks;
      for(let i=0;i<banks.length-1;i++){
        const l=banks[i],r=banks[i+1];
        const v=positions.length/3;
        channelVertex(j,l);channelVertex(j,r);channelVertex(j+1,r);channelVertex(j+1,l);
        bankTint(j,i);bankTint(j,i+1);bankTint(j+1,i+1);bankTint(j+1,i);
        indices.push(v,v+1,v+2,v,v+2,v+3);
      }
      for(let k=base;k<positions.length/3;k++)flow[k]=1;
      // Retire the long diamond highlights but preserve the forest seed.
      if(j<ford.span)for(let n=0;n<8;n++)rand();
      // Offset each lip across the current and expose just the crowns of
      // the rock ribs. Leave an unobstructed channel down the middle.
      if(j<-5){
        const side=j%2?1:-1;
        slate(x+j+.27,z+wave+1.38*side,.62,.36,j*.9);
        slate(x+j+.11,z+wave+.84*side,.34,.22,j*1.85);
        slate(x+j-.16,z+wave-1.54*side,.59,.38,-j*.7);
        if(j===-11||j===-8||j===-6)slate(x+j+.65,z+wave-side*.42,.37,.23,j*.54);
      }
      // Earth and reed beds close the water's edge even where the hillside
      // is below it. Keep these in the river batch and out of the flow mask.
      if(Math.abs(j+.5)<1.5 || j>=13)continue;
      for(const side of [-1,1]){
        const bank=side<0?banks[0]:banks[banks.length-1];
        const edge=(u,offset,lift)=>{
          const px=x+u, pz=z+bend(u)+bank+side*offset;
          return [px,Math.max(ground(px,pz)-.035,level(u)+lift),pz];
        };
        const A=edge(j,-.27,-.12), B=edge(j+1,-.27,-.12);
        const C=edge(j,.13,.046), D=edge(j+1,.13,.046);
        const E=edge(j,.62,-.2), F=edge(j+1,.62,-.2);
        const earth=positions.length/3;
        face(A,B,D,C,0x52453f);
        // Turn the outer shoulder into the ground under steep stretches.
        face(E,F,[F[0],F[1]-.68,F[2]],[E[0],E[1]-.68,E[2]],0x45403d);
        face(C,D,F,E,0x626742,.92+.12*Math.cos(j*3.61));
        for(let k=earth;k<positions.length/3;k++)flow[k]=3;
        if(Math.abs(j+.5)<2 || j>=13)continue;
        const u=j+.5+.22*Math.sin(8*j+side),p=x+u,q=z+bend(u)+bank;
        const size=.19+.21*(.5+.5*Math.sin(j*4.1+side));
        slate(p,q,size,.14+size*.34,j*1.82);
        slate(p-.28,q-side*.16,.15,.112,-j*3.3);
        if(j%2===side || j<-7 || j>9)slate(p+.38,q+side*.11,.36,.22,j*.7);
        if(Math.cos(1.8*j+side)>.62)continue;
        // Fanned sedges with shaded roots, pale tips and occasional russet
        // seed heads. Share the bend vertices to stay under 54 per clump.
        const seed=Math.sin(j*2.31+side*3.7);
        const cx=p-.26+.14*seed,cz=q+side*(.24+.11*Math.sin(j));
        const height=.47+.15*seed;
        const root=Math.max(level(cx-x),ground(cx,cz))-.073;
        const tuft=seed>-.34;
        for(let i=0;i<(tuft?7:10);i++){
          const a=2.4*i+j+side,dx=Math.sin(a),dz=Math.cos(a);
          const h=height*(.62+.37*Math.cos(i*4+j)**2),r=.29-.19*h;
          const v=positions.length/3;
          const px=cx+dx*.07,pz=cz+dz*.07;
          for(const t of [0,.54,1]){
            const w=t===0?.024:t===1?0:.032;
            const reach=t*t*r;
            ink.set(t===0?0x354a32:t===1?(i%3?0xc1cb76:0xe6cf80):0x829e50);
            for(const offset of w?[-w,w]:[0]){
              positions.push(px+dx*reach+dz*offset,root+h*t,pz+dz*reach-dx*offset);
              colors.push(ink.r,ink.g,ink.b);
            }
          }
          indices.push(v,v+1,v+2,v+2,v+1,v+3,v+2,v+3,v+4);
        }
        if(tuft){
          const top=root+height+.084,lean=.085*seed;
          for(const axis of [0,1]){
            const dx=axis?.009:0,dz=axis?0:.009;
            face([cx-dx,root,cz-dz],[cx+dx,root,cz+dz],[cx+lean+dx,top,cz+dz],[cx+lean-dx,top,cz-dz],0x9ca258);
            const k=cx+lean;
            face([k-3*dx,top-.02,cz-3*dz],[k+3*dx,top-.02,cz+3*dz],
              [k+lean*.24+2*dx,top+.14,cz+2*dz],[k+lean*.24-2*dx,top+.14,cz-2*dz],axis?0x9e5436:0xbd7143);
          }
        }
      }
    }
    // Willow creel on the south shelf. Weave the static ribs into the
    // existing river batch. The repaired lip and raised float change alone.
    const bx=trap.x,bz=trap.z-.62;
    const willow=(a,h,r)=>[bx+r*Math.cos(a),y+.115+h,bz+r*Math.sin(a)];
    const tau=Math.PI*2;
    for(let i=0;i<16;i++){
      const a=i*tau/16,b=(i+1)*tau/16;
      face(willow(a,0,.26),willow(a+.095,0,.26),willow(a+.095,.53,.415),willow(a,.53,.415),0x995632);
      for(let j=0;j<6;j++){
        if(j>3&&i>=3&&i<6)continue;
        const h=.06+j*.087,r=.27+.31*h+(i%2===j%2 ? .019 : -.009);
        face(willow(a,h,r),willow(b,h,r),willow(b,h+.05,r+.015),willow(a,h+.05,r+.015),j===5?0xf1c481:0xb37a42,.86+.14*(i%2));
      }
    }
    for(const side of [-1,1]){
      block(bx+side*.465,y-.04,bz,.075,.86,.075,0x774632,.048,.048);
      block(bx+side*.465,y+.68,bz,.088,.066,.088,0xe89c5a);
      for(let j=0;j<6;j++){
        const u=bx+side*(.61+.065*j),v=bz-.16+.16*Math.cos(j);
        bough([u-.035,y+.08,v],[u+.035,y+.08,v],[u+.13*side,y+.71+.26*Math.sin(j*4),v-.18],j%2?0x859942:0xadb95b,1);
      }
    }
    block(bx+.66,y,bz+.55,.31,.49,.33,0x67462e,.27,.28);
    block(bx+.66,y+.49,bz+.55,.27,.02,.28,0xd3ae78);
    block(bx+.66,y+.51,bz+.55,.04,.13,.1,0xaab6b9);
    block(bx+.66,y+.64,bz+.55,.055,.18,.08,0x48291d);
    // Fitted flags cap the four bridge steps. Dark bedding shows through
    // the joints, with moss caught away from the walked middle.
    for(const side of [-1,1])for(let k=0;k<2;k++){
      const q=z+side*(2.55+.38*k),half=(2.52-k*.18)/2,deep=(.608-k*.139)-.33;
      const top=y+deep+.002,d=.397/2;
      face([x-half,top,q-d],[x-half,top,q+d],[x+half,top,q+d],[x+half,top,q-d],0x201b19);
      let left=x-half;
      for(let i=0;i<5;i++){
        const wide=i===4?x+half-left:half*(.4+.09*Math.sin(i*2.6+k*4+side));
        const l=left+.012,r=left+wide-.012,h=top+.006+.004*Math.sin(i*3+k+side);
        const skew=.022*Math.sin(i*5+k*2+side);
        const tint=[0x756856,0x625b50,0x83705a,0x58594f][(i+k*2+(side+1))%4];
        const a=[l+skew,h,q-d+.018],b=[l-skew,h,q+d-.014],c=[r-skew,h,q+d-.02],e=[r+skew,h,q-d+.013];
        face(a,b,c,e,tint,i===2?1.1:.94);
        // Worn nosing toward the road, and a hairline split in every other flag.
        const nose=side<0?[a,e]:[b,c];
        face(nose[0],nose[1],[nose[1][0],top-.035,nose[1][2]+side*.024],[nose[0][0],top-.035,nose[0][2]+side*.024],tint,.62);
        if(i%2)bough([l+.05,h+.001,q-.08],[l+wide*.5,h+.001,q+.012],[l+wide*.52,h+.001,q-.006],0x3e3a35,1);
        if(i===0||i===3){
          const u=r+.012,v=q+.08*Math.sin(i+k*3);
          bough([u-.05,h+.002,v],[u+.01,h+.002,v-.09],[u+.055,h+.002,v+.02],0x5d6e36,1);
          bough([u-.05,h+.002,v],[u+.055,h+.002,v+.02],[u,h+.002,v+.085],0x46592f,1);
        }
        left+=wide;
      }
    }
    const current=wool.clone();
    const channel=batch('River current',current);
    const mask=new Uint8Array(channel.geometry.attributes.position.count);
    mask.set(flow);
    channel.geometry.setAttribute('flow',new T.BufferAttribute(mask,1));
    // Height above the running water, for the wet foot and the snow line.
    const at=channel.geometry.attributes.position;
    const rise=Float32Array.from(mask,(_,i)=>at.getY(i)-level(at.getX(i)-x));
    channel.geometry.setAttribute('rise',new T.BufferAttribute(rise,1));
    const deckHeight={value:y+.42};
    riverShader(current,{time:waterTime,frost,wet,noise:DETAIL.B,sky:reflection,ford,deckHeight});
    for(let i=2;i<7;i++){
      for(const h of [.4,.47]){
        const a=i*tau/16,b=(i+1)*tau/16,r=.3+h*.3;
        face(willow(a,h,r),willow(b,h,r),willow(b,h+.047,r+.01),willow(a,h+.047,r+.01),0xe1c077);
      }
    }
    batch('Reed lashings').userData.trapLash=true;
    block(bx,y+.18,bz,.035,.72,.035,0xd2a36b);
    block(bx,y+.74,bz,.14,.17,.14,0xe15332,.085,.085);
    block(bx,y+.91,bz,.085,.075,.085,0xffedc2);
    batch('Cork float').userData.trapFloat=true;

    function plank(k,dz){
      const w=2.58+.096*Math.sin(4*k),cx=x+.048*Math.cos(5*k);
      const top=y+.423+.009*Math.sin(3*k);
      block(cx,y+.25,z+dz,w,top-y-.25,.398, [0x895e42,0x9b7150,0x7d573f,0x946a4c,0x8b6a53][(k+5)%5],w-.022,.38);
      // A rubbed arris on one edge and a damp shadow along the other.
      for(const [at,tint] of [[-.178,0xc4976b],[.174,0x4a3123]])
        face([cx-w*.47,top+.0012,z+dz+at-.011],[cx-w*.47,top+.0012,z+dz+at+.011],
          [cx+w*.47,top+.0012,z+dz+at+.011],[cx+w*.47,top+.0012,z+dz+at-.011],tint);
      for(const side of [-1,1]){
        block(x+side*.91,top,z+dz,.061,.013,.064,0x453b34,.045,.044);
        block(x+side*.91,top,z+dz+.105,.042,.01,.044,0x453b34,.03,.03);
        // Pale end grain with a weather check running in from the edge.
        const end=cx+side*(w*.5-.005);
        face([end,y+.27,z+dz-.17],[end,y+.27,z+dz+.17],[end,top-.012,z+dz+.17],[end,top-.012,z+dz-.17],0xc39668);
        bough([end-side*.006,top+.002,z+dz-.035],[end-side*.006,top+.002,z+dz-.012],
          [end-side*(.3+.08*Math.sin(k*5+side)),top+.002,z+dz-.03],0x3b261a,1);
        const u=cx+side*w*.5;
        bough([u-side*.02,top+.002,z+dz-.048],[u-side*.02,top+.002,z+dz+.018],
          [u-side*(.18+.09*Math.cos(k)),top+.002,z+dz],0x573825,.8);
        // Moss keeps to the plank ends, clear of the boots.
        const m=cx+side*(w*.5-.13),q=z+dz+.1*Math.sin(k*7+side);
        if(Math.sin(k*3.1+side*2)>-.2){
          bough([m-.11,top+.003,q],[m+.07,top+.003,q-.085],[m+.12,top+.003,q+.07],0x718044,1);
          bough([m-.11,top+.003,q],[m+.12,top+.003,q+.07],[m-.02,top+.003,q+.11],0x596c3b,1);
        }
      }
      // Two faint tracks where boots and cart wheels have rubbed the oak.
      for(const side of [-1,1]){
        const u=cx+side*.43+.033*Math.sin(k*2+side),half=.071+.03*Math.cos(k*5+side);
        face([u-half,top+.0015,z+dz-.188],[u-half,top+.0015,z+dz+.188],
          [u+half,top+.0015,z+dz+.188],[u+half,top+.0015,z+dz-.188],k%2?0x966b4b:0xa07452,.95+.08*Math.sin(k+side));
      }
      // Open grain, staggered so that no two boards match.
      for(let n=0;n<3;n++){
        const u=cx+.69*Math.sin(k*4.3+n*2.2),q=z+dz-.11+n*.11,l=.19+.09*Math.cos(k+n*3);
        bough([u-l,top+.0025,q],[u,top+.0025,q-.009],[u+l,top+.0025,q+.012],0x4b3022,1);
      }
    }
    for(const side of [-1,1]){
      for(const dz of [-1.45,1.45]){
        const px=x+side*1.22,pz=z+dz;
        block(px,y-.07,pz,.29,1.62,.29,0x4b3025);
        block(px,y+1.45,pz,.37,.19,.37,0xb5844a,.16,.16);
        for(const h of [.49,1.08,1.35])block(px,y+h,pz,.312,.068,.312,0x403739);
        for(let i=0;i<4;i++)block(px,y+.71+i*.058,pz,.33,.044,.33,0xbf935c);
        block(px,y+1.64,pz,.13,.13,.13,0xffb942,.045,.045);
      }
      for(let k=3;k<6;k++)if(side<0||k!==4)plank(k*side,.42*k*side);
      // A tied-off tail stays on each post, whether or not the span holds.
      for(const dz of [-1.45,1.45]){
        const px=x+side*1.4,pz=z+dz;
        strut([px-side*.02,y+.81,pz],[px+side*.02,y+.69,pz+.03],.022,0xd8b878);
        strut([px+side*.02,y+.69,pz+.03],[px,y+.47,pz-.01],.018,0xc29d62);
        block(px,y+.42,pz-.01,.05,.07,.05,0x9e7b4c,.035,.035);
      }
      // Bed the unbroken ends on stone abutments, even after the span falls.
      block(x,y-.33,z+side*2.01,2.69,.58,.69,0x655244,2.53,.67);
      for(let k=0;k<2;k++){
        block(x,y-.33,z+side*(2.55+.38*k),2.52-k*.18,.608-k*.139,.397,0x80604a);
      }
    }
    batch('East fork',surface('oak'));
    // Pivot on the west nail. Only the free end lifts above foot level.
    plank(4,1.68);
    block(x+1.04,y+.425,z+1.68,.07,.037,.29,0xc24635);
    const loose=batch('Loose board',surface('oak'));
    loose.geometry.translate(-x+.91,-y-.42,-z-1.68);
    loose.position.set(x-.91,y+.42,z+1.68);
    loose.userData.board=true;
    for(const u of [.84,.98]){
      block(x+u,y+.428,z+1.68,.048,.029,.426,0xeab669);
      for(const end of [-1,1])block(x+u,y+.24,z+1.68+end*.21,.048,.21,.03,0xcd9856);
    }
    batch('Double binding').userData.binding=true;
    // All spanning timbers, including the support beams and rails, must
    // vanish together when the crossing is lost.
    for(let k=-2;k<=2;k++)plank(k,.42*k);
    for(const side of [-1,1]){
      block(x+side*.91,y+.104,z,.182,.151,4.55,0x533726);
      block(x+side*1.22,y+1.18,z,.15,.14,3.2,0x694535);
      for(let j=-2;j<=2;j++)block(x+side*1.22,y+.4,z+j*.45,.076,.79,.086,0x79543b);
      // Pegged knee braces, then a slack handline lashed along the outside.
      for(const end of [-1,1]){
        strut([x+side*1.22,y+.86,z+end*1.32],[x+side*1.22,y+1.2,z+end*.96],.043,0x8a6042);
        block(x+side*1.303,y+1.228,z+end*1.04,.024,.044,.044,0xe0bc85);
      }
      for(let j=-2;j<=2;j++)block(x+side*1.303,y+1.228,z+j*.45,.024,.044,.044,0xe0bc85);
      const knots=[-1.45,-.9,-.45,0,.45,.9,1.45];
      const tied=i=>[x+side*(i===0||i===6?1.4:1.29),y+(i===0||i===6?.82:.78),z+knots[i]];
      for(let i=0;i<6;i++){
        const a=tied(i),b=tied(i+1);
        const sag=[(a[0]+b[0])/2,(a[1]+b[1])/2-.085,(a[2]+b[2])/2];
        strut(a,sag,.022,0xd8b878);strut(sag,b,.022,0xc29d62);
        if(i)block(a[0]-side*.02,a[1]-.04,a[2],.09,.08,.066,0xb08d58);
      }
    }
    const crossing=batch('Last crossing',surface('oak'));
    crossing.userData.crossing=true;
    // Keep the reflected span in step with the rescue and collapse.
    channel.onBeforeRender=()=>{deckHeight.value=crossing.visible?y+.42+crossing.position.y:-1000};
    // Old stone steps below the cart road. Their weathered rims, shale
    // chips and wakes are one replacement draw for the missing timbers.
    for(let k=-2;k<=2;k++){
      const p=x+.066*Math.sin(k*5+2),q=z+.425*k;
      const top=y+stoneTop(q-z);
      const rim=[],lip=[],foot=[];
      const tint=[0xb5b6a4,0xb2a593,0xbabdaf,0xaab2ab,0xa6a99d][k+2];
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5+.04*Math.sin(k*6+i);
        const dx=Math.cos(a)*(1.03+.069*Math.sin(k*2+i*14));
        const dz=Math.sin(a)*.214;
        const wear=.011*Math.sin(i*4+k*6);
        rim.push([p+dx*.91,top+wear,q+dz*.87]);
        lip.push([p+dx,top-.033+wear,q+dz]);
        foot.push([p+dx*1.14,y+.035,q+dz*.94]);
      }
      for(let i=0;i<10;i++){
        const j=(i+1)%10;
        face(foot[j],foot[i],lip[i],lip[j],0x445656,.86+.06*(i%5));
        face(lip[j],lip[i],rim[i],rim[j],0x879189,.86+.08*(i%4));
        bough(rim[i],rim[j],[p,top,q],tint,.91+.03*(i%4));
      }
      for(const s of [-1,1]){
        const u=p+s*.84,v=q+.067*Math.sin(k+s),h=top+.016;
        bough([u,h,v],[u-s*.092,h,v+.025],[u+s*.054,h,v+.052],0x69745a,.84);
        const edge=p+s*1.05;
        for(let i=0;i<3;i++){
          const a=edge+s*.063*i,b=q-.12+.085*i;
          bough([a,y+.126,b],[a+.19,y+.125,b+.07],[a+.06,y+.125,b+.046],0xb8e2de,.78+i*.07);
        }
      }
    }
    const stone=wool.clone();
    stone.map=DETAIL.B.value;
    stone.name='fordSlate';
    stone.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        float split=texture2D(map,vMapUv*2.1).g;
        diffuseColor.rgb*=mix(vec3(.34,.42,.48),vec3(.96,1.,.94),smoothstep(.59,.89,split));
      `);
    };
    batch('Old slate steps',stone).userData.stones=true;
    // The river stays on the map when the player walks off the story.
    for(const piece of group.children)piece.userData.river=true;
    const firs=firStand();
    function spruce(x,y,z,h){
      const twist=rand()*6;
      // Hold the seeded sequence, so every later fir and crest stays where it was.
      for(let i=0;i<125;i++)rand();
      if(y>.08&&Math.abs(z-ford.z-bend(x-ford.x))>2.38)firs.add(x,y,z,h,twist);
    }
    for(const side of [-1,1]){
      for(let i=0;i<38;i++){
        let x=440.5+side*(11.8+rand()*4.5);
        let z=189+i+rand();
        // The perimeter firs are baked into a mesh, independent of the
        // seeded trees. Leave room for both horses and the camera.
        if(side>0&&x>454.6&&z>202&&z<214)x-=2.1;
        if(side>0&&Math.abs(z-deerPath(x))<2.65){
          z=deerPath(x)+(z<deerPath(x)?-1:1)*(2.7+.4*(i%3));
        }
        if(Math.abs(z-ford.z)<2.6)z+=z<ford.z?-2.65:2.65;
        spruce(x,ground(x,z),z,3.6+rand()*7.8);
      }
      group.add(firs.bake(side<0?'Western firs':'Eastern firs'));
    }
    // Two broken crests, with independent snow tongues and fluted rock
    // below each cornice. Share the entire vertical seam between spans.
    function ridge(z,profile,far){
      let prev;
      for(let i=0;i<=(profile.length-1)*6;i++){
        const x=403+i*.88,y=crestHeight(profile,i/6)+rand()*.6;
        const depth=z+Math.sin(i*.24)*1.7+rand()*.9;
        const line=Math.min(y-.06,far?14+rand()*5:10+rand()*5);
        const fold=rand()*1.8;
        const next=[[x,y,depth],[x+.2+Math.sin(i)*.33,line,depth+(y-line)*.34],
          [x+.4,line*.54,depth+2.4+fold],[x+.8,-5,depth+5+fold]];
        if(prev){
          const bright=prev[0][1]<y;
          const shade=.8+.23*rand();
          face(prev[0],prev[1],next[1],next[0],bright?0xe3e5ed:0x879dc4,shade);
          if(y-line>1.2){
            // Pale fingers of snow follow the split between two facets.
            const depth=.22+.17*Math.sin(i*2);
            const toe=next[1].map((v,k)=>v+(next[2][k]-v)*depth);
            toe[2]+=.06;
            bough(prev[1],next[1],toe,bright?0xdbe5f7:0x91acd6,shade);
          }
          face(prev[1],prev[2],next[2],next[1],far?(bright?0x9caed2:0x677ba7):(bright?0x7585ad:0x485884),shade);
          face(prev[2],prev[3],next[3],next[2],far?0x586688:0x334366,shade);
        }
        prev=next;
      }
    }
    const passStone=wool.clone();
    passStone.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{uDB:DETAIL.B,uRain:wet});
      // Keeps the camera window the renderer gives unpatched materials.
      patchFade?.(s);
      passPaint(s);
    };
    ridge(162,[11,16,13,21,16,23,17,15,20,26,17,20,13,17,10],true);
    ridge(177,[7,9,14,10,16,12,11,7,8,12,16,11,8,10,6],false);
    batch('War pass',passStone);
    for(let i=0;i<39;i++){
      const x=420+i+rand(),z=185+rand()*3;
      spruce(x,ground(x,z),z,3.8+rand()*5.6);
    }
    group.add(firs.bake('Northern firs'));
  }
  return group;
}
