import * as T from 'three';
import {INKS} from '../kitbag.js';

const solid=color=>new T.MeshBasicMaterial({color});
function part(group,geo,material,x,y,z){
  const m=new T.Mesh(geo,material);
  m.position.set(x,y,z);group.add(m);return m;
}

// Built only after an apartment is visited.
export function deskKit(g,top){
  const pieces={},ink=solid(INKS[1]),dark=solid('#202541'),paper=solid('#fff1cf');
  const group=name=>{const m=pieces[name]=new T.Group();m.name="desk-"+name;g.add(m);return m;};
  const box=(p,w,h,d,x,y,z,m)=>part(p,new T.BoxGeometry(w,h,d),m,x,y,z);
  const keyboard=group('keyboard');
  box(keyboard,.19,.024,.49,.86,.785,5.05,dark);
  const keys=new T.InstancedMesh(new T.BoxGeometry(.03,.008,.039),ink,40);
  for(let i=0;i<40;i++)keys.setMatrixAt(i,new T.Matrix4().makeTranslation(.80+.04*(i%4),.801,4.84+.046*Math.floor(i/4)));
  keyboard.add(keys);
  const mouse=group('mouse');
  box(mouse,.25,.009,.2,.88,.772,4.64,ink);
  part(mouse,new T.SphereGeometry(.065,10,6),dark,.88,.797,4.64).scale.set(1.2,.58,.78);
  box(mouse,.035,.012,.01,.855,.835,4.64,paper);
  const charger=group('charger');
  box(charger,.2,.02,.14,.54,.78,5.86,dark);
  box(charger,.04,.24,.13,.54,.89,5.86,ink).rotation.z=.18;
  box(charger,.015,.032,.07,.575,.91,5.86,paper);
  const lights=group('lights');
  box(lights,.16,.04,.15,.55,.79,4.29,dark);
  box(lights,.03,.58,.03,.55,1.08,4.29,dark);
  box(lights,.34,.045,.07,.68,1.38,4.29,ink);
  const markers=group('markers');
  for(let i=0;i<4;i++)box(markers,.15,.023,.021,.61,.784,5.58+.037*i,solid(INKS[i])).rotation.y=.12*i;
  const pins=group('pins');
  box(pins,.035,.57,.59,.18,1.43,5.89,solid('#ad6d47'));
  box(pins,.015,.36,.38,.21,1.43,5.89,paper);
  box(pins,.015,.225,.31,.226,1.46,5.89,ink);
  for(const z of [5.73,6.05])part(pins,new T.SphereGeometry(.025,7,5),solid('#ec4866'),.25,1.59,z);
  let last=-1;
  return s=>{
    s=s||{};
    const mask=(s.desk||0)*1024+(s.ink??1)*128+Number(!!s.lights)*32+Number(!!s.pins)*16+Number(!!s.mouse)*8+Number(!!s.keyboard)*4+Number(!!s.charger)*2+Number(!!s.markers);
    if(mask===last)return;
    last=mask;
    ink.color.set(INKS[s.ink]||INKS[1]);
    top.color.set(['#d8c2a8','#354267','#f6efeb'][s.desk||0]);
    for(const k in pieces)pieces[k].visible=!!s[k];
  };
}

export function sports(scene,G,TS,gy,camera){
  const models={};
  let ball;
  function launch(id){
    const golf=id==='golf',r=golf ? .074 : .115;
    if(!models[id]){
      const c=document.createElement('canvas');c.width=128;c.height=64;
      const x=c.getContext('2d');x.fillStyle='#fffdf2';x.fillRect(0,0,128,64);
      if(golf){
        x.fillStyle='#a6bdd6';
        for(let j=0;j<9;j++)for(let i=0;i<16;i++){x.beginPath();x.arc(i*8+(j%2)*4,j*8,2.3,0,Math.PI*2);x.fill();}
      }else{
        x.fillStyle='#ce2546';
        for(let i=0;i<128;i+=4)for(const sign of [-1,1])x.fillRect(i,30+sign*(12+6*Math.cos(i*Math.PI/32)),2,5);
      }
      const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
      models[id]=part(scene,new T.SphereGeometry(r,16,12),new T.MeshLambertMaterial({map}),0,0,0);
      models[id].castShadow=true;
    }
    if(ball)ball.m.visible=false;
    const p=G.P,x=p.x/TS,z=p.y/TS;
    const dir=camera.getWorldDirection(new T.Vector3());
    ball={m:models[id],r,speed:golf?8:5,vy:golf?1.35:4.4,a:Math.atan2(dir.z,dir.x),ttl:6,world:G.world};
    ball.m.name='kit-'+id;
    ball.m.visible=true;ball.m.position.set(x,gy(p.x,p.y)+(golf?r:.88),z);
  }
  function tick(dt){
    if(!ball)return;
    const b=ball,v=b.m.position;
    if(G.indoor || G.world!==b.world || G.P.dead || b.ttl<=0){b.m.visible=false;ball=null;return;}
    if(G.streetPaused)return;
    b.ttl-=dt;
    const dx=Math.cos(b.a)*b.speed*dt,dz=Math.sin(b.a)*b.speed*dt;
    if(G.ballBlocked((v.x+dx)*TS,(v.z+dz)*TS)){b.a+=Math.PI;b.speed*=.48;}
    else {v.x+=dx;v.z+=dz;}
    b.vy-=9.8*dt;v.y+=b.vy*dt;
    const floor=gy(v.x*TS,v.z*TS)+b.r;
    if(v.y<=floor){v.y=floor;b.vy=Math.abs(b.vy)>.6?-b.vy*.55:0;b.speed*=Math.exp(-dt*1.7);}
    b.m.rotation.z-=dt*b.speed/b.r;
  }
  return {launch,tick};
}

export function accessories(){
  const faceTransform=new T.Matrix4(),start=new T.Vector3(),end=new T.Vector3(),up=new T.Vector3(0,1,0);
  const objects={},pink=solid('#ff628c'),gold=solid('#ffd36c'),blue=solid('#85fafa');
  function accessory(name,parent,enabled,make){
    let o=objects[name];
    if(!enabled || !parent){if(o)o.removeFromParent();return;}
    if(!o){o=objects[name]=new T.Group();make(o);}
    if(o.parent!==parent)parent.add(o);
    o.visible=true;
    return o;
  }
  return (me,s)=>{
    const {ch,skin}=me,B=ch.bones;
    const bones=skin?.anchors || B;
    function locate(item,a,b,fraction,align){
      if(!item || !bones[a] || !bones[b])return;
      ch.root.worldToLocal(bones[a].getWorldPosition(start));
      ch.root.worldToLocal(bones[b].getWorldPosition(end));
      item.position.lerpVectors(start,end,fraction);
      if(align)item.quaternion.setFromUnitVectors(up,start.sub(end).normalize());
    }
    const watch=accessory('watch',ch.root,s?.watch,g=>{
      part(g,new T.CylinderGeometry(.056,.056,.044,12),gold,0,0,0);
      part(g,new T.SphereGeometry(.036,10,6),blue,0,0,.05);
    });
    locate(watch,'DEF-forearmL','DEF-handL',.84,true);
    for(const side of ['L','R']){
      const sock=accessory(side,ch.root,s?.socks,g=>{
      part(g,new T.CylinderGeometry(.076,.059,.17,12),blue,0,0,0);
      part(g,new T.CylinderGeometry(.078,.078,.02,12),pink,0,.061,0);
    });
      locate(sock,'DEF-shin'+side,'DEF-foot'+side,.73,true);
    }
    const chain=accessory('chain',ch.root,s?.chain,g=>{
      const loop=part(g,new T.TorusGeometry(.134,.009,6,24),gold,0,0,.022);
      loop.rotation.x=2.08;
      part(g,new T.OctahedronGeometry(.038),gold,0,-.079,.142);
    });
    locate(chain,'DEF-neck','DEF-hips',.14,false);
    const g=accessory('makeup',skin?ch.root:ch.face,s?.makeup,o=>{
      for(const sign of [-1,1]){
        const star=new T.Shape();
        for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2 ? .006 : .014;star[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));}
        part(o,new T.ShapeGeometry(star),pink,.05*sign,.032,.099);
      }
    });
    if(g){
      g.quaternion.identity();g.scale.setScalar(1);g.position.set(0,0,0);
      if(skin?.headK && skin.head){
        skin.head.updateWorldMatrix(true,false);
        faceTransform.copy(ch.root.matrixWorld).invert().multiply(skin.head.matrixWorld);
        faceTransform.decompose(g.position,g.quaternion,g.scale);
        g.quaternion.multiply(skin.headK);
      }
      else {g.position.set(0,1.828,.018);g.scale.setScalar(1.66);}
    }
  };
}
