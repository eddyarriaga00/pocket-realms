// The same broken star is set into the paving, the window and the tags.
// No transparent overlays, render targets or per-frame tessellation.
import * as T from 'three';
import {batch} from './cinderfall.js';
const brass=0xc39059,slate=0x232137,ink=0x301c31,wall=0x42395b,ivory=0xf6dda7;
const ice=new T.Color(.32,1.86,2.8);

export function meridian(x,z,height){
  const {tri,quad,geometry}=batch();
  const point=(r,a,h=.031)=>{
    const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
    return [u,height(u,v)+h,v];
  };
  const tile=[0x524965,0x584d71,0x524e6a,0x4e4868,0x655376];
  const step=Math.PI/24;
  for(let i=0;i<48;i++){
    const a=step*i;
    for(let k=0;k<10;k++){
      const r=.04+k*.67,angle=a+(k%2)*step*.5;
      const mark=(d,u)=>point(r+d,angle+step*u);
      const t=(i*31+i*k+k*3)%5;
      if(k===9&&t>1)continue;
      quad(mark(0,0),mark(.65,0),mark(.65,.978),mark(0,.978),tile[t]);
      if(k===4||k===8)
        quad(mark(0,0),mark(.049,0),mark(.049,.978),mark(0,.978),i%4?brass:ivory);
    }
    const tick=(r,n)=>point(r,a+n*step,.056);
    quad(tick(5.31,0),tick(i%4?5.14:4.86,0),tick(i%4?5.14:4.86,-.1),tick(5.31,-.1),i%4?brass:ivory);
    if(i%3)continue;
    const end=i%6?2.56:4.28;
    tri(tick(.36,0),tick(1.07,-1.5),tick(end,0),i%6?0x527496:ivory);
    tri(tick(.36,0),tick(end,0),tick(1.07,1.5),i%6?0x343455:brass);
  }
  const m=new T.Mesh(geometry(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  m.receiveShadow=true;
  return m;
}

function dial(b,x,y,z,r){
  for(let i=0;i<48;i++){
    const a=Math.PI*i/24;
    b.box(x+r*Math.sin(a),y+r*Math.cos(a),z,r*.134,.029,.031,brass,-a);
    const s=i%4?.033:.097;
    b.box(x+(r-s/2)*Math.sin(a),y+(r-s/2)*Math.cos(a),z+.01,.013,s,.022,i%4?brass:ivory,-a);
  }
}

export function lensRoom(){
  const room=new T.Group(),dome=batch(),orbit=batch(),rack=batch(),tags=batch();
  const {box,tri}=dome;
  box(0,1.4,-2.1,18,7,.25,wall);
  box(0,.01,0,12,.05,7,slate);
  for(let i=-3;i<=3;i++){
    const x=i*1.64+.59;
    box(x,1.42,-1.89,1.53,2.9,.14,slate);
    box(x,1.52,-1.81,1.28,1.74,.06,0x363452);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6+.24;
      const pt=(d,t)=>[x+d*Math.sin(t),1.53+d*Math.cos(t),-1.74];
      tri(pt(.09,a),pt(.55,a+.23),pt(.54,a-.23),j%3?0x7799bb:ice);
    }
    dial(dome,x,1.53,-1.72,.59);
    box(x,1.53,-1.71,.13,.13,.09,brass,Math.PI/4);
    box(x,.83,-1.72,1.64,.041,.16,brass);
    box(x+.81,1.53,-1.69,.127,3.4,.2,ink);
    box(x+.81,1.53,-1.58,.018,3.4,.028,brass);
    for(let j=0;j<9;j++){
      const h=.18+.136*(.5+.5*Math.cos(3.6*j+i));
      box(x-.56+.14*j,.4+h/2,-1.52,.131,h,.33,[0x873644,0x312840,0x3d6478][j%3]);
      box(x-.56+.14*j,.46,-1.34,.091,.023,.022,brass);
    }
  }
  box(0,.66,.68,2.73,.089,.73,0x50313a);
  box(0,.71,.91,2.64,.018,.014,brass);
  box(0,.314,.89,2.68,.624,.12,ink);
  for(let j=-3;j<=3;j++){
    const x=j*.37;
    box(x,.307,.956,.329,.5,.036,slate);
    box(x,.356,.98,.108,.108,.013,brass,.785);
    box(x,.356,.99,.084,.084,.011,ink,.785);
    box(x,.185,.98,.014,.157,.013,brass);
  }
  for(const s of [-1,1]){
    box(.86*s,1,-.68,.017,2.28,.019,brass);
    box(.86*s,1.4,-.68,.151,.151,.11,ice,.785);
    box(.52*s,.82,.72,.024,.25,.045,brass);
    box(.52*s,.729,.72,.14,.049,.103,slate);
  }
  // The crossed-out numbers are built into five hanging brass frames.
  // Swing the rack around its axle when Sable turns it to the light.
  rack.box(0,0,0,1.09,.025,.022,brass);
  for(let i=-2;i<=2;i++){
    const x=i*.179;
    rack.box(x,0,0,.167,.23,.023,brass);
    rack.box(x,0,.014,.154,.206,.011,ivory);
    rack.box(x,.065,.022,.033,.033,.008,0x4b3959,.785);
    // 10001, in the camp clerk's hand.
    for(let k=-2;k<=2;k++){
      const c=x+k*.027;
      if(Math.abs(k)===2){
        rack.box(c,0,.022,.005,.042,.005,ink);
        rack.box(c-.004,.018,.022,.011,.005,.005,ink,.67);
      }else for(const s of [-1,1]){
        rack.box(c+s*.008,0,.022,.004,.042,.005,ink);
        rack.box(c,s*.019,.022,.017,.004,.005,ink);
      }
    }
    tags.box(x,0,.027,.145,.008,.004,0x9d1337,.23);
    rack.box(x,-.062,.022,.078,.004,.005,ink);
  }
  dial(orbit,0,0,0,.432);
  orbit.box(0,0,.018,.85,.02,.023,brass,.63);
  orbit.box(.34,.25,.027,.097,.097,.045,ice,.785);
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const wheel=new T.Mesh(orbit.geometry(),material);
  const bar=new T.Mesh(rack.geometry(),material);
  const lines=new T.Mesh(tags.geometry(),material);
  bar.add(lines);bar.position.set(0,.944,.72);
  wheel.position.set(-.97,1.53,-1.18);
  room.add(new T.Mesh(dome.geometry(),material),wheel,bar);
  room.traverse(o=>o.layers.set(2));
  room.userData.pose=(time,gentle,reveal,age)=>{
    wheel.rotation.z=gentle?.56:time*.22;
    bar.visible=reveal;
    const u=gentle?1:Math.min(1,age/1.13);
    bar.rotation.x=1.6*(1-u)*(1-u);
    lines.geometry.setDrawRange(0,36*Math.min(5,Math.floor(u*7)));
  };
  return room;
}
