// See-through windows: real openings with something real behind them.
import * as T from 'three';
import {projectSurface} from './masonry.js';
import {cottageSite,porchRise,porchStones} from '../eclipse/cottage-place.js';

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
function cull(mesh,[x0,y0,z0,x1,y1,z1],removed){
  const g=mesh.geometry,p=g.attributes.position,ix=g.index?.array;
  const keep=[],count=ix?ix.length:p.count;
  const inside=i=>p.getX(i)>=x0&&p.getX(i)<=x1&&p.getY(i)>=y0&&p.getY(i)<=y1&&p.getZ(i)>=z0&&p.getZ(i)<=z1;
  for(let i=0;i<count;i+=3){
    const t=[0,1,2].map(k=>ix?ix[i+k]:i+k);
    if(t.every(inside))removed?.push(...t);
    else keep.push(...t);
  }
  g.setIndex(keep);
}

// The keeper's log courses: bottom, top and which of the two timbers.
const courses=[[.28,.48,0],[.48,.69,0],[.69,.89,1],[.89,1.095,0],[1.095,1.30,1],
  [1.30,1.505,1],[1.505,1.71,0],[1.71,1.915,0],[1.915,2.12,1],[2.12,2.33,1]];
// Everything inside the log walls belongs to the real room.
const cavity=[-2.46,.2,-1.62,2.46,2.42,1.62];
export const cottageOpenings=[-1,1].map(s=>[s<0?-2.12:1.14,.94,1.6,s<0?-1.14:2.12,2.06,1.75]);

// Recessed firebox with a stone arch and stepped timber mantel.
// The flame is a separate moving batch, shared by the two hearth designs.
function hearth(list,y,z){
  const put=(x,h,u,w,b,d,color)=>list.push(at(x,y+h,z+u,w,b,d,color));
  put(0,0,0,1.09,1,.21,0x392225);
  put(0,.06,.11,.69,.69,.045,0x1c1116);
  for(let row=0;row<6;row++){
    const w=.19+row%2*.025+(row===5?.08:0);
    for(const s of [-1,1])put(s*(.54-w/2),row*.134,.16,w,.127,.17,row%2?0x79514a:0x63423e);
  }
  for(let i=-3;i<=3;i++)put(i*.147,.795,.17,.141,.142,.16,i%2?0x8c6050:0x775349);
  put(0,.95,.15,1.19,.076,.31,0x48241c);
  put(0,1.026,.16,1.21,.033,.33,0xb57040);
  put(0,0,.19,1.16,.072,.4,0x4d3834);
  put(0,.074,.23,.65,.047,.19,0xb7481b);
  for(const x of [-.23,-.07,.1,.22])put(x,.09,.297,.14,.058,.083,0x422020);
  for(const x of [-.46,.4]){
    put(x,1.06,.22,.069,.116,.069,0xebbd88);
    put(x,1.176,.22,.032,.068,.032,0xffed9f);
  }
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
  // Painted stand-ins for furniture would now stand inside the real room.
  for(const m of Object.values(meshes))if(!/^(733822|925032)$/.test(m.material.name))cull(m,cavity);
  const logs=['733822','925032'].map(n=>meshes[n]),frame=meshes['582e23'];
  if(!logs[0]||!logs[1]||!frame)return ()=>{};
  const holes=[cavity,...cottageOpenings,...[[-1.31,-.79],[.79,1.31]].map(([a,b])=>[a,1.17,-1.75,b,2.18,-1.6]),[-.28,.6,1.61,.28,1.92,1.71]];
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

  // Two tracks, each holding one half of both storm shutters. Leave slits
  // between the boards. A lit room still shows through in bad weather.
  const leaves=[];
  for(const hand of [-1,1]){
    const boards=[];
    for(const x of [-1.63,1.63]){
      const a=x+(hand<0?-.475:.002);
      for(let j=0;j<7;j++){
        const y=1.061+j*.133;
        boards.push([a,y,1.874,a+.473,y+.119,1.902]);
      }
      for(const dx of [.019,.423])boards.push([a+dx,1.05,1.903,a+dx+.036,1.99,1.926]);
    }
    const leaf=trim(boards);
    leaf.name='Keeper storm shutters';
    leaf.position.x=hand*.477;
    cottage.add(leaf);leaves.push(leaf);
  }
  let shut=0;
  return (_light,rain=false,dt=0,sashOpen=false)=>{
    shut=T.MathUtils.clamp(shut+(rain&&!sashOpen?1:-1)*dt*1.25,0,1);
    const slide=.477*(1-T.MathUtils.smoothstep(shut,0,1));
    leaves[0].position.x=-slide;leaves[1].position.x=slide;
    for(const leaf of leaves)leaf.visible=!sashOpen;
  };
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
  let plaster=subtractBox([-2.56,.465,1.71,2.56,4.275,1.75],[-.65,.45,1.7,.65,2,1.76]);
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

// Keep the original painted door, braces and brasswork together on a pivot.
// Split the baked batches once at load. Only the triangle lists are new.
function moveToLeaf(mesh,bounds,leaf){
  const g=mesh.geometry,part=[];
  cull(mesh,bounds,part);
  if(!part.length)return;
  const geo=new T.BufferGeometry();
  for(const k in g.attributes)geo.setAttribute(k,g.attributes[k]);
  geo.setIndex(part);
  const panel=new T.Mesh(geo,mesh.material);
  panel.name='Door leaf';
  panel.castShadow=panel.receiveShadow=true;
  panel.position.copy(leaf.position).negate();
  leaf.add(panel);
}

const homeKeys={cottage:'keeperHome',arlen:'washHome',infirmary:'herbHall',college:'starHall'};
export function homeThreshold(scene,name,detail){
  const cottage=name==='cottage',key=homeKeys[name];
  const parts={};
  scene.traverse(o=>{if(o.isMesh&&o.material.name)parts[o.material.name]=o});
  const wood=parts[cottage?'49253a':'925032'];
  if(!wood||!parts['966037']||!parts.edb24a)return;
  const leaf=new T.Group();leaf.name='Door leaf hinge';
  leaf.position.set(cottage?-.616:-.66,0,cottage?1.82:2.06);
  scene.add(leaf);
  if(cottage){
    // These are authored in building coordinates, including the glowing
    // ward. The moving pieces must never hang in the air when the door opens.
    for(const label of ['Keeper latch','Binding on the cottage door','StormBrace','SootSun']){
      const o=scene.getObjectByName(label);
      if(o)leaf.attach(o);
    }
  }
  const bounds=cottage?[-.682,.19,1.68,.682,2.18,2.09]:[-.71,-.01,2,.71,2.01,2.27];
  for(const m of [wood,parts['966037'],parts.edb24a])moveToLeaf(m,bounds,leaf);

  if(cottage){
    // The log shell widened to fit the beds. Keep the door and all its
    // hardware on a human scale, with the hinge on the left jamb.
    leaf.scale.set(.35,.66,.33);
    leaf.position.set(-.616*.35,.6-.21*.66,1.73);
  }
  const list=[];
  if(!cottage){
    const rug=name==='arlen'?0x315477:name==='college'?0x383559:0x326b5a;
    const floor=.465;
    list.push(at(0,floor,1.24,.79,.013,1.44,rug),
      at(0,floor-.12,1.81,1.28,.12,.42,0x71422b));
    // Rise from the lane in low, brass-edged treads, flush with the runner.
    for(let i=0;i<3;i++){
      const y=floor-(i+1)*.132,z=2.05+i*.154;
      list.push(at(0,y-.16,z,1.26,.16,.19,0x633828),at(0,y-.02,z+.09,1.27,.025,.024,0xa37443));
    }
    for(const side of [-1,1]){
      list.push(at(.339*side,floor+.014,1.24,.02,.005,1.43,0xf2b963));
      list.push(at(.68*side,.15,1.67,.08,1.91,.69,0x442b27));
    }
    for(const z of [1.69,1.74,1.85])list.push(at(0,floor+.014,z,.67,.005,.018,0xe9aa5e));
    // Cut the two continuous plinth courses back to the new jambs.
    for(const [mat,w,y,h,d,col] of [['645c70',2.675,-.65,.95,1.825,0x645c70],['582e23',2.7,.505,.695,1.89,0x582e23]]){
      cull(parts[mat],[-w-.001,y-.001,-d-.001,w+.001,h+.001,d+.001]);
      for(const b of subtractBox([-w,y,-d,w,h,d],[-.65,.45,-.1,.65,1,2]))list.push([...b,col]);
    }
    cull(parts['302539'],[-.78,-.12,1.76,.78,2.12,2.04]);
    list.push(at(0,2,1.89,1.55,.116,.28,0x392736),
      at(0,.409,1.03,1.3,.056,1.97,0x9a5f3a),at(0,floor,.12,1.32,1.65,.07,0xad7043),
      at(0,1.97,1.01,1.33,.05,1.83,0x442b27));
    for(const s of [-1,1])list.push(at(.662*s,floor,.83,.04,1.55,1.39,0x794331));
    if(name==='arlen'){
      hearth(list,floor,.28);
      list.push(at(0,.883,1.05,1.11,.075,.44,0x824026),at(0,.957,1.05,.22,.012,.44,rug));
      for(const x of [-.36,.36]){
        list.push(at(x,floor,1.05,.079,.42,.34,0x512822),
          at(x,.96,1.13,.165,.08,.144,0xdfb684),at(x,1.041,1.13,.151,.011,.132,0xcd5322));
      }
    }else{
      const school=name==='college';
      list.push(at(0,floor,.18,1.28,1.56,.06,school?0x23293e:0x154439));
      if(school){
        list.push(at(0,.48,.92,.64,.11,.52,0x57341b),at(0,.59,.92,.114,.4,.11,0x704424),
          at(0,.97,.92,.62,.058,.47,0xeab45b));
      }else{
        list.push(at(0,1.15,.24,.11,.62,.034,0xffdf88),at(0,1.45,.24,.43,.11,.032,0xffdf88),
          at(0,floor,.68,1.16,.44,.23,0x573026),at(0,.907,.68,1.22,.065,.32,0x936340));
        for(const x of [-.46,-.32,.22,.38]){
          list.push(at(x,.975,.71,.104,.126,.1,x<0?0x77b5b2:0x894242),
            at(x,1.1,.71,.05,.053,.055,0xe8bb91));
        }
      }
      for(const x of [-.54,.54]){
        list.push(at(x,1.15,.42,.113,.72,.11,0x402626),at(x,1.42,.48,.08,.225,.08,0xffda8e));
      }
    }
  }
  let spill=null;
  if(cottage){
    // The model's porch slabs stretched with the house. Fitted boards and
    // stones replace them; together with the frame they cost one static batch.
    cull(parts['966037'],[-.91,-.05,1.29,.91,.27,2.38]);
    const box=(x0,y0,z0,x1,y1,z1,c)=>list.push([x0,y0,z0,x1,y1,z1,c]);
    // Infill the log shell's old, wider cutout. Recess the horizontal
    // boards behind the pegged uprights. The leaf swings clear of both.
    const timber=[0x683a29,0x552c22,0x603323,0x4e291e];
    for(const side of [-1,1]){
      const fit=(x,y,z,w,h,d,color)=>list.push(at(side*x,y,z,w,h,d,color));
      fit(.456,-.055,1.641,.45,2.14,.112,0x301a17);
      for(let i=0;i<10;i++){
        const y=.197+i*.186;
        fit(.454,y,1.739,.395,.178,.032,timber[(i+(side>0?1:0))%4]);
        fit(.453,y+.006,1.758,.389,.012,.007,0x875039);
      }
      // Outer corner, bottom rail, lintel and the pegged iron feet.
      fit(.602,.075,1.727,.068,1.984,.118,0x3c201a);
      fit(.432,.56,1.765,.347,.072,.052,0x321b16);
      fit(.257,.59,1.726,.065,1.38,.099,0x49231b);
      fit(.257,.71,1.779,.039,1.085,.009,0x76432c);
      for(const x of [.257,.602]){
        fit(x,.02,1.709,.092,.22,.162,0x514651);
        for(const y of [.6,1.775]){
          fit(x,y,1.789,.08,.137,.016,0x30212a);
          fit(x,y+.049,1.801,.017,.035,.012,0xc5924b);
        }
      }
    }
    box(-.34,1.89,1.605,.34,2.113,1.74,0x36211d);
    box(-.67,1.904,1.704,.67,2.015,1.807,0x48251a);
    box(-.62,1.92,1.808,.62,1.931,1.813,0xa36b36);
    // Worn stone sill, then boards running out from the door.
    box(-.29,.555,1.62,.29,.6,1.8,0x8a8391);
    for(let i=0;i<6;i++){
      const x=-.318+i*.106;
      box(x+.003,.55,1.8,x+.103,.598,1.993,[0x703d29,0x623324,0x693827][i%3]);
    }
    box(-.325,.505,1.94,.325,.55,2,0x46241a);
    box(-.3,-.06,1.74,.3,.51,1.93,0x2c1818);
    // Treads sample the walking height, so boots meet the stone.
    const rows=[];
    for(let i=0;i<4;i++){
      const z0=porchStones.z+i*porchStones.depth,z1=z0+porchStones.depth,hw=porchStones.hw+i*porchStones.flare;
      const top=porchRise(cottageSite.x,cottageSite.z+(z0+z1)/2*cottageSite.scale.z)/cottageSite.scale.y;
      rows.push([z0,z1,top,hw]);
      const joints=i%2?[-1,-.2,.46,1]:[-1,-.44,.22,1];
      for(let j=0;j<3;j++){
        const x0=joints[j]*hw+.004,x1=joints[j+1]*hw-.004;
        box(x0,-.06,z0,x1,top-.022,z1,[0x586073,0x454961,0x586073][(i+j)%3]);
        const wear=(i+j)%2*.003;
        box(x0,top-.022,z0,x1,top-wear,z1+.01,[0x7b7485,0x6c687c,0x817a89][(i+j)%3]);
        // A rubbed edge and shadow under the nose help separate the stones at night.
        box(x0+.007,top-.009-wear,z1+.01,x1-.007,top-wear,z1+.012,0x9c9189);
        box(x0,top-.046,z1,x1,top-.023,z1+.002,0x302936);
      }
    }
    // Woven band and stepped diamond echo the rug inside. Same static batch.
    box(-.14,.598,1.804,.14,.604,1.979,0x762535);
    const gold=0xe4b064;
    for(const s of [-1,1])box(s*.122-.004,.604,1.804,s*.122+.004,.606,1.979,gold);
    for(const z of [1.819,1.953])box(-.117,.604,z,.117,.606,z+.008,gold);
    for(let i=-3;i<=3;i++){
      const w=.014*(4-Math.abs(i)),z=1.883+i*.014;
      box(-w,.604,z,w,.606,z+.014,gold);
      if(Math.abs(i)<2)box(-w+.027,.606,z,w-.027,.607,z+.014,0x652239);
    }
    // Hearth light lying on the sill, boards and treads. No lamp: an additive
    // wash whose strength follows the real door.
    const position=[],color=[],index=[];
    const wash=(z0,z1,y,hw)=>{
      const base=position.length/3;
      for(const z of [z0,z1]){
        const near=Math.max(0,1-(z-1.7)/.72),w=hw*(.7+(z-1.7)*.6);
        for(const [x,k] of [[-w-.07,0],[-w*.55,near],[w*.55,near],[w+.07,0]]){
          position.push(x,y,z);color.push(k,k*.55,k*.2);
        }
      }
      for(let i=0;i<3;i++){const a=base+i;index.push(a,a+4,a+1,a+1,a+4,a+5)}
    };
    wash(1.73,1.8,.609,.28);wash(1.8,1.993,.609,.28);
    for(const [z0,z1,top,hw] of rows)wash(z0,z1+.01,top+.003,hw);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(position,3));
    g.setAttribute('color',new T.Float32BufferAttribute(color,3));
    g.setIndex(index);
    spill=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,
      blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));
    spill.name='Hearth spill';spill.visible=false;
  }
  const hall=new T.Mesh(paint(list),new (cottage?T.MeshLambertMaterial:T.MeshBasicMaterial)({vertexColors:true,toneMapped:false}));
  hall.name='Threshold';scene.add(hall);
  if(spill)hall.add(spill);
  let u=0;
  const latch=new T.Vector3();
  return (door,dt,still,f,fall,t=0,hold=false,opening=null)=>{
    const locked=cottage&&(fall!=null||f?.step===2||f?.step===3);
    const target=!locked&&(door?.home===key||hold&&u>0)?1:0;
    if(detail){
      detail.visible=!!(target||u);
      if(detail.visible){
        if(name==='college')detail.rotation.y=still?0:t*.58;
        else detail.scale.y=still?1:1+.075*Math.sin(t*9)+.042*Math.sin(t*15);
      }
    }
    if(cottage&&opening&&!locked){
      u=opening.open;
      leaf.rotation.y=1.5*u*u*(3-2*u);
      opening.latch=leaf.localToWorld(latch.set(1.011,1.02,.125));
    }else if(u!==target){
      u=locked||still?target:Math.max(0,Math.min(1,u+(target?3.8:-2.6)*dt));
      // Swing into the room so neither the child nor a companion gets swept.
      leaf.rotation.y=1.5*u*u*(3-2*u);
    }
    if(spill){
      const lit=fall==null&&f&&(f.step<2||f.step>=5);
      const glow=lit?u*u*(3-2*u)*.3*(still?1:1+.05*Math.sin(t*7.3)):0;
      spill.visible=glow>0;spill.material.opacity=glow;
    }
  };
}

// Lift the roof and front logs away while the keeper's room is occupied.
// The pieces share their vertices, so the collapse still moves them.
export function cottageCutaway(scene){
  const cottage=scene.getObjectByName('cottage');
  if(!cottage)return ()=>{};
  const lifted=[];
  for(const mesh of cottage.children.filter(m=>m.isMesh)){
    const g=mesh.geometry,p=g.attributes.position,ix=g.index?.array;
    const keep=[],gone=[],count=ix?ix.length:p.count;
    for(let i=0;i<count;i+=3){
      const t=[0,1,2].map(k=>ix?ix[i+k]:i+k);
      const z=t.reduce((n,v)=>n+p.getZ(v),0)/3,y=t.reduce((n,v)=>n+p.getY(v),0)/3;
      (z>1.55||y>2.36?gone:keep).push(...t);
    }
    if(!gone.length)continue;
    const geo=new T.BufferGeometry();
    for(const k in g.attributes)geo.setAttribute(k,g.attributes[k]);
    geo.setIndex(gone);g.setIndex(keep);
    const top=new T.Mesh(geo,mesh.material);
    top.name='Cutaway';top.castShadow=top.receiveShadow=true;
    lifted.push([top,mesh]);
  }
  for(const [top,mesh] of lifted)mesh.add(top);
  let was=false;
  return open=>{
    if(open!==was){
      was=open;
      for(const [top] of lifted)top.visible=!open;
    }
    for(const o of scene.children){
      // The treads and the swung door stay: they are part of the floor you cross.
      if(o===cottage||o.name==='Threshold'||o.name==='Door leaf hinge')continue;
      if(open){o.userData.shown??=o.visible;o.visible=false}
      else if(o.userData.shown!==undefined){o.visible=o.userData.shown;delete o.userData.shown}
    }
  };
}
