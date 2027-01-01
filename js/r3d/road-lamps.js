// The six wayside lamps. Build in tile space around the footprint shared by
// the street, camera and player. Timber, metalwork and plants are one batch.
import * as T from 'three';
import {corners} from './woodland.js';
import {workshop,weatherSurface} from './meadow-stops.js';
import {lampLit} from '../eclipse/road-lamps.js';
import {outposts} from '../eclipse/outlands.js';

const oak=0x904b2d,cut=0xcc9254,cedar=0x53302a,soot=0x2b2128,iron=0x33303e,
  copper=0xcc8046,brass=0xffc56c,rope=0xc2a06c,red=0xc63a27,linen=0xffe8c0,
  slate=0x384a5c,jade=0x45847a,stone=0x8a837d,chalk=0xd2bfa7;
function bellHouse(k){
  const {add,cube,log,beam,rock,loop,bud}=k;
  for(const s of [-1,1]){
    for(const v of [-.38,.38]){
      const x=s*.81;
      add(rock,stone,x,.095,v,.46,.44,.46);
      add(cube,cedar,x,1.21,v,.154,2.32,.154);
      for(const y of [.32,.39,1.94,2.12])add(cube,y>.5?cut:iron,x,y,v,.184,.062,.184);
      beam(oak,x,1.62,v,x*.51,2.14,v,.119,cube);
    }
    add(cube,oak,0,2.12,s*.38,2.19,.16,.15);
    add(cube,cut,0,2.23,s*.38,2.32,.064,.15);
    add(cube,cedar,s*.81,2.03,0,.135,.14,1.18);
    for(let j=0;j<6;j++){
      const x=.95-j*.18,y=2.4+j*.113;
      add(cube,j%2?slate:0x4f6979,x*s,y,0,.346,.079,1.58,0,0,-s*.48);
      add(cube,cut,x*s,y-.034,.798,.27,.055,.052,0,0,-s*.48);
    }
  }
  add(log,iron,0,3.06,0,.17,1.81,.17,Math.PI/2);
  add(bud,brass,0,3.07,.93,.19,.21,.12);
  add(log,cedar,0,2.22,0,.17,1.04,.17,Math.PI/2);
  for(const s of [-1,1]){
    beam(cedar,0,2.967,.512,s*.993,2.354,.512,.118,cube);
    add(cube,oak,0,2.66,s*.457,.143,.61,.123);
  }
  add(bud,brass,0,2.624,.546,.186,.261,.092);
  // Keep the pivot at the yoke. Only the bronze casting and cord swing.
  const frame=k.finish('Snowbell frame');
  add(loop,brass,0,1.98,0,.22,.28,.34);
  add(rock,0x517e73,0,1.65,0,.75,.59,.75);
  add(log,0x428378,0,1.45,0,.794,.58,.794);
  for(const [y,r] of [[1.79,.64],[1.71,.715],[1.31,.84],[1.2,.89],[1.14,.97]])add(log,brass,0,y,0,r,.054,r);
  for(let j=0;j<8;j++){
    const a=j*Math.PI*.25;
    add(bud,copper,.368*Math.sin(a),1.51,.368*Math.cos(a),.12,.215,.1,0,a);
  }
  add(log,soot,0,1.107,0,.855,.021,.855);
  add(rock,copper,0,1.05,0,.23,.26,.23);
  beam(rope,0,1,0,-.21,.48,.33,.043);
  for(let i=0;i<6;i++)add(cube,red,-.21+i*.023,.365,.32,.022,.22,.045,0,0,i*.085);
  const bronze=k.finish('Pass bell');
  bronze.geometry.translate(0,-2.02,0);
  bronze.position.y=2.02;
  return [.8,1.31,.61,frame,bronze];
}

function fishingYard(k){
  const {add,cube,log,beam,rock,loop,bud,twig}=k;
  // A clinker-built skiff out of the water, cradled on two trestles.
  for(const s of [-1,1]){
    for(const v of [-1,1])beam(cedar,.59*s,0,.4*v,.59*s,.49,-.19*v,.099,cube);
    add(cube,oak,.59*s,.24,0,.13,.105,.92);
  }
  for(let i=0;i<3;i++){
    const row=i*.107;
    for(const s of [-1,1])for(let j=-3;j<3;j++){
      const plank=n=>[n*(.288+.023*i),.307+row+.177*(n/3)**4,s*(.229+.087*i)*(1-.99*(n/3)**2)];
      beam([cedar,jade,cut][i],...plank(j),...plank(j+1),.123,cube);
    }
  }
  add(cube,cedar,0,.313,0,1.31,.12,.328);
  for(const x of [-.37,.32])add(cube,oak,x,.517,0,.21,.069,.61);
  beam(cut,-.9,.49,.34,.82,.784,-.11,.052);
  add(cube,cut,-.69,.526,.277,.462,.064,.159,.28,.25,.16);
  for(const s of [-1,1]){
    add(log,cedar,.93*s,.83,-.41,.104,1.82,.114);
    add(log,rope,.93*s,1.58,-.41,.139,.146,.135);
  }
  const line=(x,r)=>[x,1.36+.28*x*x-r,-.41+.22*r];
  for(let i=-5;i<=5;i++){
    const x=i*.162;
    if(i<5)beam(rope,...line(x,0),...line(x+.162,0),.027);
    for(const s of [-1,1])beam(0x99ab91,...line(x,0),...line(x+.206*s,.486),.019,twig);
    if(!(i%2))add(rock,i%4?red:linen,...line(x,0),.119,.145,.122);
    if(i%3===0){
      add(bud,0x9dc7c9,x,1.057,-.22,.102,.39,.094,0,0,.147);
      add(bud,jade,x-.025,1.239,-.22,.155,.135,.054);
    }
  }
  for(let i=0;i<3;i++)add(loop,rope,-.67,.056+i*.04,.4,.494,.41,.58,1.57);
  beam(oak,.93,1.679,-.56,.93,1.679,.28,.092,cube);
  return [.93,1.32,.19];
}

function pottersKiln(k){
  const {add,log,rock,cube,loop}=k;
  const clay=0xac5638;
  add(log,stone,-.17,.155,0,1.42,.359,1.29);
  add(log,clay,-.17,.56,0,1.31,.74,1.19);
  add(rock,0xd67b45,-.17,.911,0,1.33,.95,1.17);
  add(log,soot,-.17,1.41,-.12,.477,.572,.46);
  add(log,clay,-.17,1.506,-.12,.53,.305,.54);
  add(log,cedar,-.17,1.68,-.12,.64,.11,.61);
  add(log,iron,-.17,.862,0,1.332,.065,1.238);
  for(let i=0;i<9;i++){
    const a=i*Math.PI/8;
    add(cube,i%2?0xdf9261:cut,-.17+.374*Math.cos(a),.403+.44*Math.sin(a),.52,.18,.14,.224,0,0,a);
  }
  add(log,soot,-.17,.472,.57,.614,.068,.631,1.571);
  add(cube,soot,-.17,.321,.58,.55,.264,.081);
  for(let i=0;i<4;i++)add(cube,0x6b2b24,-.36+.12*i,.284,.613,.071,.086,.14);
  const pot=(x,y,z,r,c)=>{
    add(rock,c,x,y+.435*r,z,r,r,r);
    add(log,c,x,y+.847*r,z,r*.58,.31*r,r*.58);
    add(log,chalk,x,y+.975*r,z,r*.717,.086*r,r*.717);
    add(log,soot,x,y+1.022*r,z,r*.53,.025*r,r*.53);
    add(loop,brass,x,y+.458*r,z,r*.965,r*.965,r*.537,1.57);
  };
  add(cube,cedar,.74,.488,.044,.514,.96,.87);
  pot(.745,.974,-.125,.436,jade);
  pot(.688,.98,.198,.273,clay);
  pot(.576,.017,.591,.548,jade);
  pot(.951,.017,.637,.331,cut);
  return [-.17,.431,.713];
}

// A pair of chipped mugs, a broken wheel, and a fox with a red bib.
// The ruin shelves are centred .4 tiles behind the wick.
function ashLodge(k){
  const {add,cube,log,beam,rock,bud,loop}=k;
  for(const s of [-1,1]){
    for(let i=0;i<7;i++)
      add(rock,i%2?0x61514f:0x837368,s*(.499+.024*Math.sin(i)),.501+.129*i,-.229,.442,.236,.357);
    const x=s*.499;
    add(log,s===1?jade:cut,x,1.639,-.431,.174,.158,.174);
    add(loop,cut,x+s*.103,1.64,-.43,.089,.097,.137);
    add(log,soot,x,1.723,-.431,.129,.011,.129);
  }
  for(let i=0;i<6;i++){
    const a=i*2.41;
    beam(soot,-.34,.497,-.46+i*.064,.284,.539+.098*Math.sin(a),-.315+.123*Math.cos(a),.102);
    add(bud,copper,-.23+i*.084,.578,-.202,.064,.046,.072);
  }
  for(let i=0;i<9;i++)add(cube,i%2?soot:cedar,-1.87+.19*i,.077,.35+Math.sin(i*33)*.26,.171,.066,1.283,.025,i*.106);
  // One shattered beam still rests against the chimney.
  beam(soot,-1.71,.17,-.48,-.68,2.033,-.569,.179,cube);
  beam(soot,-.68,2.033,-.569,-.64,2.203,-.544,.093, k.twig);
  return [0,.82,-.14];
}

function cartWheel(k){
  const {add,log,loop,beam,cube}=k;
  add(loop,cut,-.82,.79,-.046,1.51,1.51,1.7);
  add(loop,iron,-.82,.79,-.04,1.57,1.57,1.41);
  add(log,cedar,-.82,.79,-.04,.269,.368,.269,1.57);
  add(log,brass,-.82,.79,.157,.144,.044,.144,1.57);
  for(let i=1;i<12;i++){
    const a=i*Math.PI/6,r=i===2?.233:.76;
    beam(oak,-.82,.79,-.048,-.82+r*Math.cos(a),.79+r*Math.sin(a),-.048,.073,cube);
  }
  for(const x of [.015,.579])add(cube,cedar,x,1.135,-.51,.084,1.394,.08);
  for(let i=0;i<4;i++)add(cube,i===0?red:oak,.308,1.73-i*.141,-.46,.892,.137,.054,0,0,.066);
  for(let i=0;i<3;i++)add(cube,linen,.2+i*.093,1.45,-.428,.027,.219,.027,0,0,-.137);
  add(cube,linen,.287,1.45,-.411,.344,.024,.02,0,0,.241);
  for(let j=0;j<4;j++)add(log,brass,.57,.471+j*.018,-.164,.09,.02,.09);
  return [.265,.692,-.212];
}

function stoneFox(k){
  const {add,rock,bud,beam,cube,log}=k;
  add(rock,stone,0,.55,-.371,.94,.335,.647);
  add(rock,chalk,0,.999,-.448,.643,.859,.52);
  add(rock,chalk,0,1.473,-.399,.625,.579,.512);
  add(rock,red,0,1.257,-.356,.655,.169,.518);
  add(bud,red,0,1.122,-.166,.389,.452,.105);
  add(bud,linen,0,.995,-.109,.108,.121,.047);
  for(const s of [-1,1]){
    add(bud,chalk,.2*s,1.729,-.416,.228,.627,.225,0,0,-.195*s);
    add(bud,cedar,.2*s,1.767,-.353,.12,.33,.121,0,0,-.195*s);
    add(rock,stone,s*.143,.842,-.287,.191,.47,.228);
    add(bud,soot,.124*s,1.498,-.188,.11,.052,.081,0,0,.276*s);
  }
  add(bud,chalk,0,1.417,-.18,.399,.276,.366);
  add(rock,soot,0,1.423,-.006,.075,.057,.07);
  add(rock,stone,.302,.857,-.521,.287,.701,.322,0,0,-.477);
  add(bud,chalk,.465,1.135,-.563,.298,.477,.195,0,0,-.429);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=s*(.63+i*.305),h=1.902+(x*x)*.097;
      beam(rope,x,h,-.774,x+s*.305,1.902+(x+s*.305)**2*.097,-.774,.042);
      add(cube,i%3?linen:red,x,h-.146,-.752,.113,.282,.023,.16,0,.22*Math.sin(i*3.71));
    }
    add(log,red,1.965*s,1.327,-.79,.143,2.64,.143);
    add(rock,brass,1.965*s,2.627,-.79,.169,.23,.169);
  }
  return [0,.677,.014];
}

// Low, chipped stone setts and a worn earth bed. The site plateaus have a
// level central street. Stagger the joints and taper the verges at both ends.
function paving(k,site){
  const {add,rock,log,pick,random,twig,beam,bud}=k;
  const offset=site.x-site.light.x,mid=site.z-site.light.z;
  const stone=site.id==='bell'?[0x89949e,0x777b87,0x91877d]:
    site.id==='kiln'?[0xab6745,0xb3795b,0x8a593f]:[0x837b69,0x655e5e,0x8a8478];
  const ground=site.ruin?[0x4a403b,0x4e4935,0x4a3f37]:[0x73503b,0x654432,0x544235];
  const steps=site.ruin?6:24;
  for(let i=0;i<steps;i++){
    const z=mid+(site.ruin?.025+i*.464:(i-11.5)*.715);
    const x=offset+.139*Math.sin(i*1.957),r=random();
    const taper=Math.min(1,.54+.23*Math.min(i,steps-1-i));
    add(log,pick(ground),x,-.078,z,(1.934+.309*r)*taper,.184+.009*r,1.53,0,i*1.45);
    if(site.ruin&&i===2)continue;
    if(site.id==='boat'&&i%5===2){
      for(let j=0;j<3;j++)add(k.cube,pick([cedar,oak,cut]),x,.038,z-.217+j*.216,1.308-r*.41,.066,.198,0,.063*(j-1));
    }else{
      const split=i%4===1;
      if(split)add(rock,pick(stone),x,.012,z,1.19+r*.163,.161,.768,0,i*.426);
      else for(const s of [-1,1]){
        add(rock,pick(stone),x+s*.268,.018,z+.14*(random()-.5),.56+random()*.204,.112+r*.016,.626+random()*.199,0,random()*.46);
      }
    }
    for(const s of [-1,1]){
      add(rock,pick(stone),x+s*(.691+random()*.34),.032,z+random()*.63,.17+r*.087,.095,.145,0,i*3);
      if(random()>.56)add(bud,0x958146,x+s*.66,.083,z,.103,.031,.16,0,i*3);
    }
  }
  if(!site.ruin){
    // The branches out to the doorsteps are worn in the same direction.
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const door=mid+(i-1)*6+2.22,end=i===1?5.26:4.32;
      for(let j=1;j<6;j++){
        const x=offset+side*(.464+j*(end-.39)/5);
        add(rock,pick(stone),x,.017,door+random()*.271-.135,.878+random()*.216,.119,.65+random()*.334,0,random());
      }
      // Hand-cut kindling and reeds along the sheltered side of each plot.
      const x=offset+side*(i===1?3.528:2.57),z=door-1.04;
      for(let j=0;j<5;j++){
        const v=z-.63*j;
        add(rock,j%2?0x616046:0x817842,x,.079,v,.46,.394,.53,0,j*1.3);
        if(site.id==='boat')for(let m=-1;m<2;m++){
          const h=.59+.456*random();
          beam(0xb4955b,x,0,v,x+.162*m,h,v,.04,twig);
          add(bud,0xcfaf75,x+.162*m,h,v,.076,.291,.07,0,0,-.148*m);
        }
      }
    }
  }
}

const builders={bell:bellHouse,boat:fishingYard,kiln:pottersKiln,hearth:ashLodge,wheel:cartWheel,shrine:stoneFox};
function buildMarker(site,height,glow,texture){
  const k=workshop();
  k.rock=corners(k.rock);
  k.bud=corners(k.bud);
  const [u,y,v,frame,bronze]=builders[site.id](k);
  const open=site.id==='kiln'||site.id==='hearth';
  if(!open){
    for(const s of [-1,1]){
      k.add(k.log,iron,u,y+.174*s,v,.338,.048,.338);
      k.add(k.log,brass,u,y+.143*s,v,.292,.018,.292);
      for(const r of [-1,1])k.add(k.cube,cedar,u+.102*r,y,v+.1*s,.026,.335,.026);
    }
    k.add(k.rock,cedar,u,y+.21,v,.37,.146,.37);
    k.add(k.loop,brass,u,y+.304,v,.102,.139,.245);
  }
  // A ragged edge of small stones, ferns and roadside flowers.
  for(const s of [-1,1])for(let j=0;j<9;j++){
    const x=s*(site.ruin?1.487:.775)+.412*(k.random()-.5);
    const z=(site.ruin?-.564:-.622)+j*(site.ruin?.369:.17);
    const radius=.149+.192*k.random();
    k.add(k.rock,k.pick([stone,0x6a6462,0x5b6641]),x,.03,z,radius,radius*.791,radius,0,j);
    if(j%2)continue;
    for(let i=-1;i<=1;i++)k.add(k.bud,i===0?0xacc055:0x668741,x+.104*i,.145,z,.131,.35,.055,j*.019,0,-i*.72);
    if(j%4===0)k.add(k.bud,site.ruin?0xd9544a:0xffca4e,x,.33,z,.165,.118,.164);
  }
  paving(k,site);
  const root=k.finish('Wayside · '+site.name);
  root.position.set(site.light.x,height(site.light.x,site.light.z),site.light.z);
  root.receiveShadow=true;
  weatherSurface(root,texture);
  if(frame){
    weatherSurface(frame,texture);
    weatherSurface(bronze,texture);
    root.add(frame,bronze);
  }
  // Build only after a bell has been hung, and release it with the site.
  let clay;
  function hangBell(){
    const pass=site.id==='bell',shrine=site.id==='shrine';
    const x=pass?-.59:shrine?.765:0,y=pass?2.07:shrine?1.959:1.57,z=pass?.39:shrine?-.77:-.035;
    k.add(k.cube,cut,x,y,z,.047,.043,.22);
    k.beam(rope,x,y,z+.084,x,y-.241,z+.084,.022);
    k.add(k.rock,0xde6737,x,y-.342,z+.084,.211,.263,.211);
    k.add(k.log,copper,x,y-.422,z+.084,.242,.071,.242);
    k.add(k.log,linen,x,y-.397,z+.084,.246,.019,.246);
    k.add(k.rock,brass,x,y-.479,z+.084,.078,.088,.078);
    clay=k.finish('The answering bell');
    clay.geometry.translate(-x,-y,-z);
    clay.position.set(x,y,z);
    if(texture)weatherSurface(clay,texture);
    root.add(clay);
  }
  let glass;
  if(open){
    for(let i=-2;i<=2;i++){
      const h=.469-.094*Math.abs(i);
      k.add(k.bud,i%2?0xff6a23:0xffab32,i*.074,h*.36,0,.153,h,.15,0,0,-i*.182);
      k.add(k.bud,0xffec8d,i*.081,.067,.049,.134,h*.49,.109,0,0,i*.097);
      k.add(k.rock,0xf44917,i*.105,.019,.049,.15,.092,.118);
    }
    glass=k.finish('Coals');
    glass.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  }else glass=new T.Mesh(new T.CylinderGeometry(.128,.133,.291,8),
    new T.MeshBasicMaterial({toneMapped:false}));
  glass.position.set(u,open?y-.156:y,v);
  root.add(glass);
  const halo=glow&&new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  if(halo){halo.position.set(u,y,v+.107);root.add(halo)}
  const x=root.position.x+u,z=root.position.z+v,h=root.position.y+y;
  let last,litAt=-10,wasHung,rangAt=-10;
  return {
    root,
    tick(lit,t,lightAt,story){
      const hung=site.id==='hearth'&&story==='home'||site.id==='bell'&&story==='pair'||site.id==='shrine'&&story==='fox';
      if(hung&&!clay)hangBell();
      if(hung&&wasHung===false&&t>0)rangAt=t;
      wasHung=hung;
      if(clay){
        clay.visible=hung;
        const swing=t-rangAt;
        clay.rotation.z=hung&&swing>0&&swing<3?.36*Math.sin(swing*13)*Math.exp(-1.55*swing):0;
      }
      if(last===false&&lit&&t>0)litAt=t;
      if(last!==lit){
        last=lit;
        glass.material.color.setHex(open?(lit?0xffffff:0x893224):(lit?0xffefad:0x879a9c));
        if(halo)halo.material.color.setHex(lit?0xff8c2d:open?0xd85728:0x77b8ca);
      }
      const age=t-litAt;
      const flare=age>0&&age<1.32?Math.sin(age*Math.PI/1.32):0;
      if(bronze)bronze.rotation.z=age>0&&age<3?.256*Math.sin(age*9)*Math.exp(-1.65*age):0;
      if(open){
        glass.scale.y=lit?.901+.109*Math.sin(t*12.6)+.095*Math.cos(t*19.8)+flare*.27:.114;
        glass.rotation.z=lit?.087*Math.sin(t*8.97):0;
      }
      const pulse=lit?.045*Math.sin(t*6.13)+.025*Math.sin(t*9.41)+.19*flare:.047*Math.sin(t*2.1);
      if(halo){
        halo.material.opacity=(lit?.756:.301)+pulse;
        halo.scale.setScalar((lit?2.14:1.06)+pulse);
      }
      lightAt?.(x,h,z+.243,lit?0xff9a4a:open?0xff6239:0x8fc5e1,(lit?4.4:1.36)*(1+pulse),lit?4.35:3.35);
    },
    dispose(){
      root.removeFromParent();
      for(const mesh of [root,glass]){mesh.geometry.dispose();mesh.material.dispose()}
      clay?.geometry.dispose();
      frame?.geometry.dispose();
      bronze?.geometry.dispose();
      halo?.material.dispose();
      root.dispatchEvent({type:'dispose'});
    }
  };
}

// Stream only around the player; geometry is never built at the cottage.
// The heat shimmer uses the existing nearest-lights pool, no added lights.
export function streamLamps(scene,height,glow,swatch){
  const active=new Map();
  return (enabled,x,z,chapter,t,lightAt)=>{
    if(!enabled&&!active.size)return;
    for(const site of outposts){
      const d=Math.max(Math.abs(site.x-x),Math.abs(site.z-z));
      let item=active.get(site);
      if(!enabled||d>36){
        if(item){item.dispose();active.delete(site)}
        continue;
      }
      if(!item&&d<31){
        item=buildMarker(site,height,glow,swatch?.('lichen'));
        scene.add(item.root);active.set(site,item);
      }
      if(item)item.tick(lampLit(chapter,site.id),t,lightAt,chapter?.errands?.bell);
    }
  };
}
