// The roadside houses' sliding paper doors, the lamp-lit entry behind them and
// the keeper who paces between the windows. Two instanced draws for every stop.
import * as T from 'three';

// Seconds and x along the house. Windows sit at +-1.74, the door at 0.
const round=[[0,.3],[6,.3],[9,-1.74],[13,-1.74],[16,.3],[19,.3],[21,1.74],[24,1.74],[26,.3]];
export function keeperAt(time){
  const t=((time%26)+26)%26;
  let i=1;
  while(round[i][0]<t)i++;
  const [t0,a]=round[i-1],[t1,b]=round[i],u=(t-t0)/(t1-t0);
  return {x:a+(b-a)*u*u*(3-2*u),walking:a!==b};
}
// The part of a figure that shows between two jambs.
export function between(x,width,lo,hi){
  const a=Math.max(lo,x-width/2),b=Math.min(hi,x+width/2);
  return b>a?[(a+b)/2,b-a]:null;
}

// colour, then x, y, z, width, height, depth
const entry=[
  ['#8a4f33',0,1.21,1.537,1.76,1.86,.002],['#c98252',.5,1.75,1.539,.46,.54,.002],
  ['#6b4030',0,.42,1.541,1.76,.3,.002],['#4a2c2a',-.46,1.55,1.541,.68,.06,.003],
  ['#5f8a86',-.66,1.66,1.541,.13,.16,.003],['#d9a066',-.46,1.64,1.541,.11,.12,.003],
  ['#7f2f3a',-.28,1.67,1.541,.12,.18,.003],['#2f2226',.5,2.02,1.549,.025,.22,.003],
  ['#ffd793',.5,1.78,1.551,.2,.27,.003],['#5a342c',.5,1.93,1.552,.26,.05,.003],
  ['#5a342c',.5,1.63,1.552,.26,.05,.003]
];
const counter=[['#5a342c',0,.72,1.548,1.76,.42,.003],['#a2704a',0,.95,1.549,1.76,.07,.003]];
const lattice=[[-.19,1.22,.028,1.66],[.19,1.22,.028,1.66],[0,1.02,.84,.028],[0,1.52,.84,.028]];
const LIT=1+entry.length+counter.length+6, MATTE=1+lattice.length*2;

export function relayDoors(){
  const cube=new T.BoxGeometry(1,1,1),group=new T.Group(),stamp=new T.Object3D(),color=new T.Color();
  const materials=[new T.MeshBasicMaterial({toneMapped:false}),new T.MeshLambertMaterial()];
  let lit,matte,stops=[];
  function put(mesh,i,x,y,z,w,h,d){
    stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.updateMatrix();
    mesh.setMatrixAt(i,stamp.matrix);
  }
  const paint=(mesh,i,c)=>mesh.setColorAt(i,color.set(c));
  function pose(s,n,time,dressed){
    const {x,y,z}=s,slide=.62*s.open;
    let i=n*LIT,j=n*MATTE;
    const box=(mesh,at,u,v,w,width,height,depth)=>put(mesh,at,x+u,y+v,z+w,width,height,depth);
    const hide=at=>put(lit,at,x,y-4,z,0,0,0);
    box(lit,i++,-.46-slide,1.22,1.585,.86,1.72,.03);
    for(const p of entry)dressed?box(lit,i++,p[1],p[2],p[3],p[4],p[5],p[6]):hide(i++);
    const keeper=keeperAt(time),bob=keeper.walking?Math.abs(Math.sin(time*7))*.035:Math.sin(time*2.1)*.008;
    const inside=between(keeper.x,.42,-.86,.86),arm=keeper.walking?0:Math.max(0,Math.sin(time*3.3))*.08;
    const figure=(part,dx,v,w,width,height)=>{
      const span=dressed&&inside&&between(keeper.x+dx,width,-.88,.88);
      span?box(lit,part,span[0],v+bob,w,span[1],height,.002):hide(part);
    };
    figure(i++,0,1.12,1.5445,.42,.66);figure(i++,0,1.02,1.546,.24,.46);
    figure(i++,0,1.6,1.5465,.24,.26);figure(i++,0,1.74,1.547,.27,.09);
    for(const p of counter)dressed?box(lit,i++,p[1],p[2],p[3],p[4],p[5],p[6]):hide(i++);
    // The same keeper, seen as a shadow on the window paper.
    const window=keeper.x<0?[-2.33,-1.15]:[1.15,2.33];
    for(const [v,width,height,part] of [[1.22,.4,.66,arm],[1.68,.24,.26,0]]){
      const span=dressed&&between(keeper.x,width+part,...window);
      span?box(lit,i++,span[0],v+bob,1.5565,span[1],height,.002):hide(i++);
    }
    box(matte,j++,.46+slide,1.22,1.585,.86,1.72,.03);
    for(const side of [-1,1])for(const [u,v,w,h] of lattice){
      if(dressed)box(matte,j++,side*(.46+slide)+u,v,1.605,w,h,.012);
      else put(matte,j++,x,y-4,z,0,0,0);
    }
  }
  function rebuild(sites,height){
    for(const mesh of group.children)mesh.dispose();
    group.clear();lit=matte=null;
    stops=sites.filter(q=>q.shop).map(q=>({id:q.id,x:q.x/16,z:q.y/16,y:height(q.x/16,q.y/16),tint:q.tint,open:0}));
    if(!stops.length)return;
    lit=new T.InstancedMesh(cube,materials[0],stops.length*LIT);
    matte=new T.InstancedMesh(cube,materials[1],stops.length*MATTE);
    stops.forEach((s,n)=>{
      let i=n*LIT,j=n*MATTE;
      paint(lit,i++,'#ffe2c8');
      for(const p of entry)paint(lit,i++,p[0]);
      for(const c of ['#2f3552',s.tint||'#c8423a','#d9a07c','#2b1f24'])paint(lit,i++,c);
      for(const p of counter)paint(lit,i++,p[0]);
      paint(lit,i++,'#b9876a');paint(lit,i++,'#b9876a');
      paint(matte,j++,'#4a383c');
      while(j<(n+1)*MATTE)paint(matte,j++,'#33262b');
      pose(s,n,0,false);
    });
    matte.receiveShadow=true;
    for(const mesh of [lit,matte]){mesh.frustumCulled=false;group.add(mesh)}
  }
  // doorway is the building centre of the one door being held open.
  function update(dt,time,px,pz,doorway,campaign,gentle){
    let moved=false;
    for(let n=0;n<stops.length;n++){
      const s=stops[n];
      if(Math.abs(s.x-px)>20||Math.abs(s.z-pz)>20)continue;
      const want=doorway&&Math.abs(doorway.x-s.x)<.1&&Math.abs(doorway.z-s.z)<.1?1:0;
      s.open=gentle?want:s.open+(want-s.open)*Math.min(1,dt*(want?14:6));
      pose(s,n,gentle?21.5:time+s.id*3.7,campaign);moved=true;
    }
    if(moved)lit.instanceMatrix.needsUpdate=matte.instanceMatrix.needsUpdate=true;
  }
  return {group,rebuild,update,get stops(){return stops}};
}
