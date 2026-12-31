// See-through windows: real openings with something real behind them.
import * as T from 'three';
import {chapterLayout} from '../eclipse/interiors.js';
import {projectSurface} from './masonry.js';

// Boxes are [x0,y0,z0,x1,y1,z1].
export function subtractBox(box,hole){
  if([0,1,2].some(a=>hole[a]>=box[a+3]||hole[a+3]<=box[a]))return [box];
  const rest=[...box],parts=[];
  for(let a=0;a<3;a++){
    if(hole[a]>rest[a]){const p=[...rest];p[a+3]=hole[a];parts.push(p);rest[a]=hole[a]}
    if(hole[a+3]<rest[a+3]){const p=[...rest];p[a]=hole[a+3];parts.push(p);rest[a+3]=hole[a+3]}
  }
  return parts;
}

// One indexed mesh for any number of coloured boxes. Face shade is baked in,
// so these can use an unlit material.
function paint(list){
  const position=[],normal=[],color=[],index=[],c=new T.Color();
  const unit=new T.BoxGeometry(1,1,1),p=unit.attributes.position,n=unit.attributes.normal;
  for(const [x0,y0,z0,x1,y1,z1,hex,flat] of list){
    const base=position.length/3;
    c.set(hex);
    for(let i=0;i<p.count;i++){
      position.push(p.getX(i)<0?x0:x1,p.getY(i)<0?y0:y1,p.getZ(i)<0?z0:z1);
      normal.push(n.getX(i),n.getY(i),n.getZ(i));
      const shade=flat||n.getY(i)>0?1:n.getZ(i)>0?.85:n.getY(i)<0?.55:.7;
      color.push(c.r*shade,c.g*shade,c.b*shade);
    }
    for(const i of unit.index.array)index.push(base+i);
  }
  unit.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(index);
  return g;
}
const at=(x,y,z,w,h,d,hex)=>[x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,hex];

// Drop the triangles wholly inside a box, leaving the vertices alone.
function cull(mesh,[x0,y0,z0,x1,y1,z1]){
  const g=mesh.geometry,p=g.attributes.position,ix=g.index?.array;
  const keep=[],count=ix?ix.length:p.count;
  const inside=i=>p.getX(i)>=x0&&p.getX(i)<=x1&&p.getY(i)>=y0&&p.getY(i)<=y1&&p.getZ(i)>=z0&&p.getZ(i)<=z1;
  for(let i=0;i<count;i+=3){
    const t=[0,1,2].map(k=>ix?ix[i+k]:i+k);
    if(!t.every(inside))keep.push(...t);
  }
  g.setIndex(keep);
}

// The keeper's log courses: bottom, top and which of the two timbers.
const courses=[[.28,.48,0],[.48,.69,0],[.69,.89,1],[.89,1.095,0],[1.095,1.30,1],
  [1.30,1.505,1],[1.505,1.71,0],[1.71,1.915,0],[1.915,2.12,1],[2.12,2.33,1]];
const cavity=[-2.45,.48,.1,2.45,2.12,1.62];
export const cottageOpenings=[-1,1].map(s=>[s<0?-2.12:1.14,.94,1.6,s<0?-1.14:2.12,2.06,1.75]);

// A shallow copy of the keeper's room, laid out from the real floor plan.
function keeperMiniature(){
  const floor=.6,list=[
    [-2.44,.49,.11,2.44,floor,1.61,'#8a5a38'],
    [-2.44,floor,.11,2.44,2.11,.14,'#a98464'],
    [-2.445,floor,.14,-2.41,2.11,1.61,'#8d6a50'],[2.41,floor,.14,2.445,2.11,1.61,'#8d6a50'],
    [-2.44,2.08,.14,2.44,2.11,1.61,'#4b2d22'],
  ];
  // Echo the timber courses and moon prints seen above the two beds.
  for(let j=0;j<10;j++)list.push(at(0,floor+j*.146,.147,4.84,.14,.012,j%2?'#81523b':'#774530'));
  for(const s of [-1,1]){
    list.push(at(s*1.62,1.41,.18,.58,.45,.04,'#40292a'),
      at(s*1.62,1.44,.206,.53,.39,.019,'#29304a'),
      at(s*1.62,1.47,.225,.53,.043,.012,'#825451'));
    for(let j=-4;j<=4;j++){
      const h=Math.sqrt(20-j*j)*.019;
      list.push(at(s*1.62+j*.019,1.65-h,.224,.019,2*h,.012,'#ffc577'));
    }
    for(let j=0;j<6;j++)list.push(at(s*1.62+(j-2.5)*.083,1.49,.243,.021,.03+(j*17%5)*.017,.01,'#1a202d'));
  }
  for(const x of [-1.9,-.8,.8,1.9])list.push(at(x,floor,.16,.09,1.48,.05,'#5a3526'));
  for(const [type,px,pz,pw,pd] of chapterLayout('keeperHome',{step:0}).pieces){
    const x=px/14*4.7-2.35,z=.2+pz/10*1.3,w=pw/14*4.7,d=pd/10*1.3;
    const add=(u,y,v,a,h,b,c)=>list.push(at(x+u,floor+y,z+v,a,h,b,c));
    if(type==='quilt'){
      add(0,0,0,w,.22,d,'#6a3a28');add(0,.22,0,w*.94,.09,d*.96,'#f1ddb8');
      add(0,.31,d*.12,w*.96,.05,d*.68,px<7?'#3f6f8c':'#9a3f4c');
      add(0,.31,-d*.35,w*.6,.09,d*.2,'#fff2d6');add(0,0,-d/2,w,.72,.05,'#7a462e');
      for(const u of [-1,1]){
        add(u*w*.48,0,-d*.5,.056,.78,.07,'#402329');
        add(u*w*.48,.78,-d*.5,.061,.04,.074,'#cc9049');
        add(u*w*.43,.363,d*.12,.018,.006,d*.67,'#f3c999');
      }
      for(const offset of [.36,.41])add(0,.363,d*offset,w*.93,.006,.014,'#d9aa68');
    }else if(type==='hearth'){
      add(0,0,0,w,.95,.24,'#77706f');add(0,.08,.1,w*.56,.52,.08,'#24130f');
      for(const u of [-.14,0,.13])add(u,.1,.16,.12,.2+.1*(u===0),.05,u?'#ff7a2c':'#ffd36a');
      add(0,.95,.02,w*1.1,.08,.3,'#6a3a28');
    }else if(type==='shelf'){
      add(0,0,0,w*.6,1.2,d*.5,'#5b3425');
      for(let i=0;i<9;i++)add((i%3-1)*w*.17,.18+.34*(i/3|0),d*.26,w*.12,.24,.03,['#326978','#944055','#b77839'][i%3]);
      for(let j=0;j<4;j++)add(0,.122+.34*j,d*.25,w*.65,.04,.09,'#9d6340');
    }else{
      // Supper table, field notes and the apothecary bench.
      add(0,.42,0,w*.8,.07,d,'#a4683f');
      for(const u of [-1,1])add(u*w*.32,0,0,.07,.42,d*.7,'#6a3a28');
      for(const u of [-.22,.22])add(u*w,.49,0,.16,.09,.16,type==='brew'?'#4f9a8c':'#e9d3ac');
      add(0,.49,d*.2,.084,.032,.084,'#b5793a');
      add(0,.522,d*.2,.045,.14,.045,'#ebc998');
      add(0,.662,d*.2,.026,.052,.026,'#fff9ce');
    }
  }
  return list;
}

function glazing(){
  return new T.MeshBasicMaterial({color:0xbfe4ff,transparent:true,opacity:.078,depthWrite:false});
}

// Turn the painted front windows into glass over a furnished hollow. Call
// once on the keeper's own cottage instance, after its surfaces are finished.
export function openCottageWindows(scene){
  const cottage=scene.getObjectByName('cottage'),sash=scene.getObjectByName('EscapeSash');
  if(!cottage||!sash)return ()=>{};
  const meshes=Object.fromEntries(cottage.children.filter(m=>m.isMesh).map(m=>[m.material.name,m]));
  const logs=['733822','925032'].map(n=>meshes[n]),frame=meshes['582e23'];
  if(!logs[0]||!logs[1]||!frame)return ()=>{};
  const holes=[cavity,...cottageOpenings];
  logs.forEach((mesh,tone)=>{
    let boxes=courses.filter(c=>c[2]===tone).map(([y0,y1])=>[-2.55,y0,-1.7,2.55,y1,1.7]);
    for(const hole of holes)boxes=boxes.flatMap(b=>subtractBox(b,hole));
    const g=paint(boxes.map(b=>[...b,0xffffff]));
    g.deleteAttribute('color');projectSurface(g,'oak');
    mesh.geometry.dispose();mesh.geometry=g;
  });
  // The painted panes and the boards that backed them.
  if(meshes['ffad33*'])cull(meshes['ffad33*'],[-3,0,1,3,2.1,3]);
  cull(frame,[-2.23,.86,1.65,-1.02,2.14,1.82]);
  if(meshes['49253a'])cull(meshes['49253a'],[1.05,.85,.55,2.2,2.15,1.45]);
  for(const o of sash.children){
    if(o.material?.name==='ffad33*')o.visible=false;
    if(o.material?.name==='582e23')cull(o,[1.14,.95,1.65,2.12,2.05,1.81]);
  }

  const trim=list=>{
    const g=paint(list.map(b=>[...b,0xffffff]));
    projectSurface(g,'oak');
    // The oak material also draws the baked timber, which has RGBA colours.
    // Without them three.js swaps shader variants on every draw. This is the
    // value WebGL already supplies for a missing colour.
    const ink=new Uint8Array(g.attributes.position.count*4);
    for(let i=3;i<ink.length;i+=4)ink[i]=255;
    g.setAttribute('color',new T.BufferAttribute(ink,4,true));
    const m=new T.Mesh(g,frame.material);
    m.castShadow=m.receiveShadow=true;return m;
  };
  const cross=x=>[[x-.03,1.02,1.77,x+.03,1.98,1.86],[x-.44,1.47,1.77,x+.44,1.53,1.86]];
  const left=trim([
    ...[-2.22,-1.13].map(x=>[x,.88,1.53,x+.09,2.12,1.81]),
    ...[.89,2.04].map(y=>[-2.17,y,1.52,-1.09,y+.08,1.76]),
    ...cross(-1.63),
  ]);
  left.name='Keeper window frame';cottage.add(left);
  // The casement keeps a rim where it had a solid board.
  sash.add(trim([...cross(1.63),
    ...[1.15,2.05].map(x=>[x,.96,1.66,x+.06,2.04,1.8]),
    ...[.96,1.96].map(y=>[1.21,y,1.66,2.05,y+.08,1.8]),
  ]));

  const glass=glazing();
  for(const [x,parent] of [[-1.63,cottage],[1.63,sash]]){
    const pane=new T.Mesh(new T.PlaneGeometry(.92,.96).translate(x,1.5,1.81),glass);
    pane.name='Cottage window glass';parent.add(pane);
  }

  const inside=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const room=new T.Mesh(paint(keeperMiniature()),inside);
  room.name='Cottage room behind the glass';cottage.add(room);

  const cold=new T.Color(0x2b3552),warm=new T.Color(0xf4e2cc);
  return power=>inside.color.copy(cold).lerp(warm,Math.max(0,Math.min(1,power)));
}

// Keep the horizon, near bank and pines at different distances. The back
// and side returns hide the water under the room even at grazing angles.
// All the colour and shading lives in one static buffer per view size.
const views=new Map();
function view(half){
  if(views.has(half))return views.get(half);
  const w=half+5,positions=[],colors=[],ink=new T.Color();
  const noise=i=>.5+.5*Math.sin(i*87.12+Math.cos(i*71.83)*5.6);
  function point(p,c){
    positions.push(...p);ink.setHex(c);colors.push(ink.r,ink.g,ink.b);
  }
  function quad(a,b,c,d,lo,hi=lo){
    point(a,lo);point(b,lo);point(c,hi);
    point(a,lo);point(c,hi);point(d,hi);
  }
  const strip=(x,y,z,width,h,lo,hi)=>quad([x,y,z],[x+width,y,z],[x+width,y+h,z],[x,y+h,z],lo,hi);
  strip(-w,0,-9,2*w,6,0xffdeb0,0x699ac2);
  for(const x of [-w,w])quad([x,0,0],[x,0,-9],[x,6,-9],[x,6,0],0x73917d,0x99bad3);
  quad([-w,6,0],[w,6,0],[w,6,-9],[-w,6,-9],0x99bad3);
  quad([-w,0,0],[w,0,0],[w,0,-9],[-w,0,-9],0x3e6339,0x9eaa69);
  for(let layer=0;layer<3;layer++){
    const z=-8.96+layer*1.6,base=2.2-layer*.52;
    const ridge=x=>base+.43*Math.sin(x*1.33+layer*4)+noise(x)*.43;
    for(let x=-w;x<w;x+=.46){
      const b=Math.min(w,x+.46);
      quad([x,0,z],[b,0,z],[b,ridge(b),z],[x,ridge(x),z],
        [0x7690a2,0x698b83,0x4a735f][layer],[0x9aacc0,0x7b9b9a,0x668b6b][layer]);
    }
  }
  for(let i=0;i<2*w;i++){
    const x=-w+i+.4*noise(i),z=-5.5+noise(i+4)*2.74,h=1.4+1.89*noise(i+2);
    strip(x-.061,0,z,.122,h*.72,0x473531,0x63493d);
    for(let k=0;k<6;k++){
      const y=h*(.21+.122*k),r=(.63-.076*k)*(.74+noise(k+i*5)*.43);
      for(const s of [-1,1]){
        const d=z+.05+.009*k;
        point([x,y+.09,d],0x234339);
        point([x+r*s,y-.14*noise(k+s+i),d],s>0?0x49705a:0x32554b);
        point([x,y+h*.27,d],s>0?0x678458:0x3c735b);
      }
    }
  }
  for(let x=-w;x<w;x+=.85){
    strip(x,.01,-1.75,.085,.79,0x624434,0xa67a49);
    for(const y of [.31,.64])strip(x,y,-1.71,.86,.076,0x74513a,0xb89060);
  }
  for(let i=0;i<Math.ceil(w*16);i++){
    const x=-w+i/8,z=-.51-.72*noise(i),h=.28+.45*noise(i+3);
    for(const d of [-.19,.14]){
      point([x-.11,0,z],0x284736);point([x+.09,0,z],0x335837);
      point([x+d,h,z-.14],0x90b361);
    }
    if(i%3===1)strip(x,h-.08,z+.06,.058,.065,0xf39982,0xffefac);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  views.set(half,geo);
  return geo;
}

export function windowView(half){
  const material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false,side:T.DoubleSide});
  const mesh=new T.Mesh(view(half),material);
  mesh.name='Window view';mesh.userData.sharedWindow=true;
  mesh.userData.sky=(night,rain)=>material.color.set(night?0x39456e:rain?0x8d9aab:0xffffff);
  return mesh;
}

export function windowPane(w,h){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),glazing());
  mesh.name='Window glass';
  return mesh;
}

// The Arlen, academy and infirmary fronts use the same four lancets.
// Cut only the front plaster face. Keep the roof, bottles, linen, jewels,
// clock and brass leading in the original baked batches.
export function openWardWindows(scene,name){
  const school=name==='college',clinic=name==='infirmary';
  const byName={};
  scene.traverse(m=>{if(m.isMesh)byName[m.material.name]=m});
  const wall=byName[school?'b9b2a4':'f1cf97'],frame=byName['302539'],paper=byName['ffd27a*'];
  if(!wall||!frame||!paper)return;
  cull(wall,[-2.57,.46,1.749,2.57,4.28,1.751]);
  let plaster=[[-2.56,.465,1.71,2.56,4.275,1.75]];
  const inset=[],panes=[];
  for(const x of [-1.77,1.77])for(const y of [1.43,3.22]){
    const opening=[x-.255,y-.5,1.68,x+.255,y+.5,2];
    plaster=plaster.flatMap(box=>subtractBox(box,opening));
    cull(frame,[x-.36,y-.61,1.76,x+.36,y+.61,1.96]);
    cull(paper,[x-.26,y-.51,1.92,x+.26,y+.51,2]);
    panes.push(at(x,y-.5,1.94,.51,1,.01,0xffffff));
    const put=(u,h,z,w,b,d,color)=>inset.push(at(x+u,y+h,z,w,b,d,color));
    for(const s of [-1,1]){
      put(s*.305,-.6,1.8,.1,1.2,.3,0x422d32);
      put(0,s*.55-.05,1.8,.51,.1,.3,0x4a3033);
      put(s*.61,-.58,.93,.08,1.2,1.49,0x55322c);
      put(0,s*.54-.04,.93,1.2,.08,1.49,0x704127);
    }
    put(0,-.58,.21,1.22,1.2,.08,0xb57d50);
    for(const h of [-.35,.12]){
      put(0,h,.45,1.14,.056,.37,0x603325);
      for(let i=-2;i<=2;i++){
        const color=school?[0x764340,0x273957,0x566b66]:clinic?[0x367369,0x764459,0x956239]:[0xe2c7a2,0x598697,0xab4d46];
        const dye=color[(i+2+(x<0?1:0))%3];
        if(clinic){
          put(.18*i,h+.056,.53,.13,.16,.11,dye);
          put(.18*i,h+.216,.53,.06,.06,.07,0xf5cf91);
        }else put(.18*i,h+.056,.53,.16,school?.28+.04*i:.11,.14,dye);
      }
    }
    put(0,-.5,1.15,.92,.18,.39,0x803d28);
    put(.13,-.32,1.23,.084,.19,.08,0xf6d5a3);
    put(.13,-.13,1.23,.044,.09,.04,0xffed97);
  }
  const add=(list,mat,label)=>{
    const g=paint(list);
    if(!mat.vertexColors)g.deleteAttribute('color');
    const m=new T.Mesh(g,mat);m.name=label;wall.parent.add(m);
    return m;
  };
  const facade=add(plaster,wall.material,'Ward plaster');
  facade.castShadow=facade.receiveShadow=true;
  add(inset,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),'Ward shelves');
  add(panes,glazing(),'Ward glass');
}

// Free visits only. Hinge a leaf over the baked front door and show a
// lamplit vestibule behind it. Story scenes keep their own seal and lock.
export function homeThreshold(scene,cottage){
  const w=cottage?1.31:1.22,h=cottage?1.73:1.79;
  const group=new T.Group(),m=new T.MeshBasicMaterial({vertexColors:true});
  group.position.set(-w/2,cottage?.36:.235,cottage?2.04:2.25);
  const inside=[at(w/2,0,0,w,h,.02,0x392326),at(w/2,0,.023,w,.44,.02,0xae653a),
    at(.45,0,.04,.34,.41,.01,cottage?0x922d39:0x234966),at(.33,0,.05,.02,.41,.01,0xdb9942),
    at(.57,0,.05,.02,.41,.01,0xdb9942),at(.36,.44,.026,.66,1.03,.014,0x744039),
    at(.36,.53,.041,.54,.82,.01,0xcb864b),at(.36,.53,.055,.04,.82,.01,0x4f2c22),
    at(.36,.9,.055,.54,.04,.01,0x4f2c22),at(.95,1.19,.04,.025,h-1.19,.02,0xa77139),
    at(.95,1.04,.053,.21,.29,.04,0xffdf95),at(.95,1.32,.058,.24,.042,.045,0x402529),
    at(.95,1.02,.058,.24,.042,.045,0x402529),at(.95,.44,.035,.52,.29,.022,0x5c352a),
    at(.95,.73,.044,.54,.035,.021,0xb06c3a)];
  inside.push(at(w/2,-.205,.033,w,.214,.085,0x482720),at(w/2,-.046,.084,w,.049,.058,0xbb7946));
  for(let j=0;j<5;j++)inside.push(at(.36,.65+j*.14,.054,.54,.019,.011,0x613d2c));
  for(const y of [1.11,1.24])inside.push(at(.95,y,.083,.21,.012,.012,0xd08143));
  for(let j=0;j<3;j++)inside.push(at(.92,.79+j*.058,.074,.25-j*.029,.051,.038,j%2?0xd6bc80:0x364565));
  const plank=[];
  for(let i=0;i<7;i++)plank.push(at((i+.5)*w/7,0,0,w/7-.003,h,.046,i%2?0x492b26:0x552f25));
  for(const y of [.18,h-.22]){
    plank.push(at(w/2,y,.024,w-.06,.069,.045,0x321c1e));
    for(const x of [.12,w-.12])plank.push(at(x,y+.012,.052,.036,.037,.013,0xbf854e));
  }
  plank.push(at(w-.2,.83,.068,.086,.092,.081,0xac723b));
  const leaf=new T.Mesh(paint(plank),m);
  leaf.position.z=.111;
  group.add(new T.Mesh(paint(inside),m),leaf);group.visible=false;scene.add(group);
  let u=0;
  return (door,dt,still,free)=>{
    const target=door?.home===(cottage?'keeperHome':'washHome')?1:0;
    u=!free?0:still?target:Math.max(0,Math.min(1,u+(target?4:-3)*dt));
    group.visible=u>0;
    if(!group.visible)return;
    const t=u*u*(3-2*u);
    if(cottage)leaf.rotation.y=-1.74*t;
    else leaf.position.x=-w*t; // the washhouse lane is too narrow for a swing
  };
}
