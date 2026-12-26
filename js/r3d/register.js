// Aetheris register. Four walls in local coordinates, grouped by surface.
// The speakers retain their own rigs, animation clocks and dialogue cameras.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {swatch} from './masonry.js';

// Hold the witness on the same side as pages turn. Aim across the
// room in landscape to leave the right half clear for the field book.
export function registerShot(camera,look,p,n,tile,ground,page,time,measure,gentle){
  const aspect=camera.aspect,wide=aspect>=1.15;
  const u=gentle?0:Math.min(1,time/4.6),push=u*u*(3-2*u);
  const close=page%2===1,post=!!measure;
  const yaw=Math.atan2(p.x-n.x,p.y-n.y)-(close?.19:.38)+push*.06;
  const x=n.x/tile,z=n.y/tile,eye=ground+.99;
  const half=Math.tan(camera.fov*Math.PI/360);
  const hat=n.id==='ilsa';
  const span=post?.65:close?(hat?.56:.455):(hat?.62:.54);
  const distance=Math.max(span, (post?.397:.205)/(aspect*(wide?.46:1)))/half*(1-.063*push);
  const cx=wide?(post?.14:.224):(post?.31:.5);
  const cy=wide?.40:page===9?.36:hat?.316:.275;
  camera.position.set(x+distance*Math.sin(yaw),eye,z+distance*Math.cos(yaw));
  const aim=yaw-Math.atan((1-2*cx)*aspect*half);
  look.set(camera.position.x-distance*Math.sin(aim),eye-distance*(1-2*cy)*half,
    camera.position.z-distance*Math.cos(aim));
}

export function makeRegister(){
  const room=new T.Group(),batches=new Map();
  room.name='Aetheris register';
  let wall=0;
  function face(kind,tint,a,b,c,d,span=2.4){
    if(!batches.has(kind))batches.set(kind,{xyz:[],rgb:[],uv:[],idx:[]});
    const {xyz,rgb,uv,idx}=batches.get(kind),i=xyz.length/3;
    const col=new T.Color(tint);
    for(const [x,y,z] of [a,b,c,d]){
      if(wall===0)xyz.push(x,y,z);
      else if(wall===1)xyz.push(-z,y,x);
      else if(wall===2)xyz.push(-x,y,-z);
      else xyz.push(z,y,-x);
      rgb.push(col.r,col.g,col.b);
    }
    const len=q=>Math.hypot(a[0]-q[0],a[1]-q[1],a[2]-q[2])/span;
    const u=len(b),v=len(d);
    uv.push(0,0,u,0,u,v,0,v);idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  function panel(kind,col,x,y,z,w,h){
    face(kind,col,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]);
  }
  function beam(kind,col,x,y,z,w,h,d){
    panel(kind,col,x,y,z,w,h);
    for(const s of [-1,1]){
      const u=x+s*w/2;
      face(kind,col,[u,y,z],[u,y,z-d],[u,y+h,z-d],[u,y+h,z]);
    }
    for(const v of [y,y+h])face(kind,col,[x-w/2,v,z],[x+w/2,v,z],[x+w/2,v,z-d],[x-w/2,v,z-d]);
  }
  const gold=0xc69351,wood=0x934e35,ink=0x302336;
  const bindings=[0x983845,0x325671,0x34685d,0x703d57,0x80432e,0xc98c50];
  face('flags',0xa3a2b6,[-6,-.02,6],[6,-.02,6],[6,-.02,-6],[-6,-.02,-6]);
  face('oak',0x513041,[-6,6,6],[6,6,6],[6,6,-6],[-6,6,-6]);
  for(wall=0;wall<4;wall++){
    panel('ashlar',0x77667e,0,-1,-6,12,7);
    beam('oak',wood,0,0,-5.68,12,.29,.32);
    beam('oak',wood,0,3.85,-5.67,12,.23,.33);
    for(let j=-2;j<=2;j++){
      const x=j*2.35;
      if(j===0||Math.abs(j)===2){
        // Paired lancets, lead cames and a small amber sun.
        beam('oak',ink,x,.31,-5.78,2,3.5,.22);
        for(const side of [-1,1]){
          const u=x+side*.415;
          panel('light',0x28466c,u,.56,-5.73,.74,2.2);
          face('light',0x69b8c4,[u-.37,2.76,-5.73],[u+.37,2.76,-5.73],[u+.04,3.37,-5.73],[u-.04,3.37,-5.73]);
          for(let k=0;k<4;k++){
            const y=.59+k*.535;
            const jewel=k%2?0x60c1b9:0xf0ac58;
            face('light',jewel,[u-.31,y+.25,-5.71],[u,y,-5.71],[u+.31,y+.25,-5.71],[u,y+.5,-5.71]);
            const mid=y+.25;
            for(const s of [-1,1]){
              face('light',s<0?0x507494:0x3e627f,[u+s*.355,y+.025,-5.7],[u+s*.064,y+.025,-5.7],
                [u+s*.34,mid-.035,-5.7],[u+s*.355,mid-.035,-5.7]);
            }
            panel('trim',ink,u,y,-5.69,.76,.025);
            panel('trim',ink,u,mid-.014,-5.69,.76,.028);
            panel('trim',ink,u-.005,y,-5.69,.026,.54);
            panel('light',0xffe3a4,u,mid-.039,-5.67,.078,.078);
          }
        }
        beam('ashlar',0xae8a74,x,.34,-5.5,2.03,.18,.5);
      }else{
        beam('oak',ink,x,.22,-5.77,2.04,3.55,.23);
        for(let row=0;row<6;row++){
          const y=.28+row*.56;
          beam('oak',wood,x,y,-5.38,2.06,.076,.42);
          for(let i=0;i<12;i++){
            const u=x-.874+i*.159,h=.32+.027*((i*11+row*7+wall)%6);
            panel('trim',bindings[(i*5+row+wall)%6],u,y+.076,-5.47,.15,h);
            panel('trim',gold,u,y+.16,-5.45,.103,.018);
            if(i%3)panel('trim',0xe2b970,u,y+h-.006,-5.45,.091,.024);
            if((row+i)%3===1)panel('trim',0xead6ac,u,y+.216,-5.45,.076,.081);
          }
        }
      }
      for(const side of [-1,1]){
        const u=x+side*1.08;
        beam('oak',wood,u,0,-5.37,.16,4.2,.63);
        beam('trim',gold,u,.42,-5.35,.19,.07,.2);
      }
    }
    // Silk standards hang forward of the shelves. The two points leave
    // a notch below a gold diamond, repeated on the admission letter.
    for(const side of [-1,1]){
      const x=side*3.52;
      beam('trim',gold,x,3.6,-5.02,1.24,.065,.14);
      const silk=wall%2?0x155869:0x8e2142;
      // Smooth folds between the brass pins, with a brighter warp thread.
      for(let k=0;k<12;k++){
        const left=x-.47+k*.94/12,right=left+.94/12;
        const z=i=>-5.08+.023*Math.sin(i*Math.PI/2);
        face('trim',k%4<2?silk:wall%2?0x113f54:0x651731,
          [left,1.13,z(k)],[right,1.13,z(k+1)],[right,3.62,z(k+1)],[left,3.62,z(k)]);
      }
      for(const s of [-1,1]){
        face('trim',silk,[x,1.13,-5.08],[x+s*.47,1.13,-5.08],[x+s*.47,.68,-5.08],[x+s*.44,.68,-5.08]);
        panel('trim',gold,x+s*.416,.81,-5.05,.026,2.79);
      }
      for(const y of [1.29,2.69,2.88]){
        face('trim',gold,[x-.059,y,-5.03],[x,y-.084,-5.03],[x+.059,y,-5.03],[x,y+.084,-5.03]);
      }
      for(const [r,tint,z] of [[.32,gold,-5.05],[.22,silk,-5.04],[.11,0xffda99,-5.03]]){
        face('trim',tint,[x-r,2,z],[x,2-r*1.6,z],[x+r,2,z],[x,2+r*1.6,z]);
      }
    }
  }
  for(const [kind,{xyz,rgb,uv,idx}] of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    const opts={vertexColors:true,side:T.DoubleSide};
    if(kind!=='light'&&kind!=='trim')opts.map=swatch(kind);
    const mesh=new T.Mesh(geo,kind==='light'?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts));
    mesh.layers.set(2);room.add(mesh);
  }
  return room;
}

// Load the post only for Bram's measurement. A missing decorative asset
// must never hold up the conversation or its two hand-in options.
export function mountMeasure(room){
  const mount=new T.Group();
  room.add(mount);
  let slash,inscription,cut=0,inkTime=0;
  new GLTFLoader().load(new URL('../../models/eclipse/measure.glb',import.meta.url).href,({scene})=>{
    slash=scene.getObjectByName('EclipseNotch');
    scene.traverse(o=>o.layers.set(2));
    if(slash)slash.material=new T.MeshBasicMaterial({vertexColors:true});
    mount.add(scene);
  },undefined,()=>console.warn('Corin’s post unavailable'));
  mount.scale.setScalar(.66);
  return (state,smith,camera,dt,sign,name)=>{
    mount.visible=!!state;
    if(!state)return;
    if(slash){
      slash.visible=state==='ready';
      cut=slash.visible?Math.min(1,cut+dt*3.5):0;
      slash.scale.x=cut;
      slash.position.x=-.17*(1-cut);
      const signed=sign==='name'||sign==='moon';
      if(signed&&!inscription){
        inscription=signature(sign,name);
        mount.add(inscription);
      }
      if(inscription){
        inscription.visible=signed;
        // As the Margin speaks, a faint copy peels away from the fresh cut.
        inkTime=Math.min(1,inkTime+dt);
        const echo=inscription.children[0],u=Math.max(0,(inkTime-.32)/.68);
        echo.position.x=(sign==='name' ? .012 : .067)*u;
        echo.position.y=-.011*u;
        echo.material.opacity=u*.64;
      }
    }
    const yaw=Math.atan2(camera.x-smith.x,camera.z-smith.z);
    const x=Math.sin(yaw),z=Math.cos(yaw);
    mount.position.copy(smith).sub(room.position);
    mount.position.x+=z*.446-x*.14;
    mount.position.z-=x*.446+z*.14;
    mount.rotation.y=yaw-.18;
  };
}

function signature(sign,name){
  const sheet=document.createElement('canvas');
  sheet.width=256;sheet.height=80;
  const ctx=sheet.getContext('2d');
  ctx.fillStyle='#ffe1a3';
  if(sign==='name'){
    ctx.font='bold 62px Georgia, serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(name,128,42,244);
  }else{
    ctx.beginPath();ctx.arc(128,40,34,0,Math.PI*2);ctx.fill();
    ctx.globalCompositeOperation='destination-out';
    ctx.beginPath();ctx.arc(142,30,31,0,Math.PI*2);ctx.fill();
  }
  const ink=new T.CanvasTexture(sheet);ink.colorSpace=T.SRGBColorSpace;
  const mark=new T.Mesh(new T.PlaneGeometry(.26,.081),new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false}));
  mark.position.set(0,1.625,.181);
  mark.name='Signed '+sign;
  mark.layers.set(2);
  const echo=new T.Mesh(mark.geometry,mark.material.clone());
  echo.material.color.set(0xc695ff);echo.material.opacity=0;
  echo.position.z=.002;echo.layers.set(2);
  mark.add(echo);
  return mark;
}
