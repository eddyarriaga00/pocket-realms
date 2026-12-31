import {streamLamps} from './road-lamps.js';
import {swatch} from './masonry.js';
import * as T from 'three';
import {districts} from '../eclipse/outlands.js';

// All four sheets share one draw and one geometry per handedness. Fade to
// clear below the eaves, leaving a cool catch of sky at the top of the glass.
function panes(side){
  const xyz=[],rgba=[];
  function pane(x,z,dx,dz,y,half){
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      xyz.push(x+dx*u,y+v*half,z+dz*u);
      rgba.push(.55,.77,.96,v>0?.13:.025);
    }
  }
  for(const dir of [-1,1]){
    pane(dir*1.3,1.72,.455,0,1.55,.49);
    pane(side*2.117,dir*1.006,0,-side*.28,1.48,.41);
  }
  // Feather the desk candle into the same transparent batch. The flame
  // sits behind the mullions and casts no extra dynamic lights.
  for(let i=0;i<12;i++){
    xyz.push(1.02,1.415,.536);rgba.push(1,.71,.22,.96);
    for(const t of [i,i+1]){
      const a=t*Math.PI/6;
      xyz.push(1.02+.24*Math.cos(a),1.415+.31*Math.sin(a),.536);
      rgba.push(1,.42,.07,0);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  return geo;
}

// Match the dining side and writing desk of lodgingRoom. The exterior is
// smaller than the playable room. Batch the deep reveals and fittings with
// the existing timbers, so they cast no extra draws or lights.
function livingRoom(box,side,dye,variant,plaster,wood,trim){
  box(0,1.39,-1.61,4.2,2.24,.18,plaster);
  box(-side*2.01,1.39,0,.18,2.24,3.04,plaster);
  // Front openings, 0.9 x 0.96. Frame instead of painting over a wall.
  for(const [lo,hi] of [[.27,1.07],[2.03,2.51]])box(0,(lo+hi)/2,1.61,4.2,hi-lo,.18,plaster);
  box(0,1.55,1.61,1.7,.96,.18,plaster);
  for(const dir of [-1,1]){
    box(dir*1.925,1.55,1.61,.35,.96,.18,plaster);
    const x=dir*1.3;
    for(const j of [-1,1]){
      box(x+j*.49,1.55,1.72,.08,1.09,.14,wood);
      box(x,1.55+j*.52,1.72,1.05,.08,.14,wood);
    }
    box(x,1.01,1.74,1.15,.08,.31,trim);
    // The two narrower gable windows face the lane.
    box(side*2.01,1.48,dir*1.403,.18,.82,.234,plaster);
    for(const j of [-1,1]){
      box(side*2.14,1.48,dir*1.006+j*.317,.14,.97,.074,wood);
      box(side*2.14,1.48+j*.447,dir*1.006,.14,.074,.71,wood);
    }
  }
  box(side*2.01,1.48,0,.18,.82,1.452,plaster);
  for(const [lo,hi] of [[.27,1.07],[1.89,2.51]])box(side*2.01,(lo+hi)/2,0,.18,hi-lo,3.04,plaster);

  box(0,.31,0,3.84,.08,3.04,0x70412a);
  box(0,1.37,-1.51,3.84,2.08,.04,0x71402e);
  for(const u of [-1.8,0,1.8])box(u,1.37,-1.46,.105,2.11,.1,wood);
  // Pantry, shelves of crockery and a quilt under the rafters.
  box(-1.02,1.1,-1.31,1.28,1.5,.32,0x482621);
  for(const h of [1.05,1.44,1.86])box(-1.02,h,-1.12,1.36,.065,.36,trim);
  for(let j=0;j<4;j++)box(-1.48+.3*j,1.58,-1.09,.19,.22,.18,j%2?dye:0xd89962);
  box(1.31,.57,-.85,1.03,.44,1.3,wood);
  box(1.31,.84,-.85,1.02,.15,1.29,dye);
  box(1.31,.97,-1.27,.76,.13,.25,0xffdbb2);
  for(const x of [-1.1+.115*(variant%3-1),1.28]){
    const z=x<0?(variant>=3?.28:0):.49;
    box(x,.68,z,.73,.66,.36,wood);
    box(x,1,z,1.02,.083,.58,trim);
    box(x+.16,1.057,z,.435,.033,.32,0xffce8f,0,0,.17);
    box(x-.26,1.12,z,.117,.16,.11,dye);
    box(x-.26,1.284,z,.075,.176,.078,0xffda89);
  }
}

function build(plot,height,geometry,material,glass){
  const {x,z,site,walls,variant}=plot,parts=[];
  const wood=site.ruin?0x392c2b:0x563124,stone=0x635c58,trim=0xa16a42;
  const box=(x,y,z,w,h,d,color,roll=0,pitch=0,yaw=0)=>parts.push([x,y,z,w,h,d,color,roll,pitch,yaw]);
  if(site.ruin){
    walls.forEach(([u,v,w,d],i)=>{
      const h=[1.3,1.06,.62,.44,.76,.38][i];
      box(u,h/2-.12,v,w*2,h+.24,d*2,stone);
      for(let j=0;j<Math.floor(w*3);j++)box(u-w+.34+j*.66,h+.08,v,.61,.18,d*1.96,0x827667);
    });
    for(const s of [-1,1]){
      box(s*.96,1.22,1.65,.18,2.44,.22,wood);
      box(s*2.1,1.2,-1.65,.2,2.4,.2,wood);
    }
    // The lodge lost its lintel in the fire. Leave the centre of the shot
    // open from the entrance, so the two cups can still be seen from outside.
    if(site.id==='hearth'){
      for(const s of [-1,1]){
        box(1.06*s,2.39,1.65,.896,.226,.249,0x231e24,s*.154);
        box(.689*s,2.32,1.64,.346,.053,.154,0x7c5343,.207*s);
        for(let j=0;j<4;j++)box(s*(1.16+.21*j),.68+.096*j,1.66,.158,.43+j*.211,.155,wood,.158*s);
      }
    }else box(0,2.42,1.65,2.68,.23,.3,site.id==='shrine'?0x843529:wood,-.04);
    if(site.id!=='shrine')for(let j=0;j<3;j++)box(-1.96+j*.512,1.88+j*.11,-.52,.14,.15,2.76,wood,0,.38);
    // Spalled edges, lichen and the odd pale flake of mortar.
    for(let j=0;j<12;j++){
      const x=-1.98+j*.36;
      box(x,1.29+.047*Math.sin(j*51),-1.49,.32,.133,.061,j%3?0x526139:0x988977,j*.83);
      if(Math.abs(x)>1.11)box(x,.947,-1.486,.306,.197,.055,j%2?0x8e7868:0x726861,.08*j);
    }
    for(let j=0;j<13;j++){
      const v=-1.32+j*.21;
      box(-2.1,.4,v,.316,.033,.185,0x483e3c);
      box(-1.4-.22*Math.sin(j*7),.045,v,.29,.1,.17,j%2?stone:0x505238,0,0,j*.56);
    }
    box(0,.39,-1.1,1.36,.12,.8,trim);
    if(site.id==='hearth'){
      for(const s of [-1,1])box(s*.47,.88,-1.18,.25,1,.48,stone);
      box(0,1.43,-1.18,1.26,.23,.53,stone);
      box(0,1.94,-1.31,.69,.95,.46,stone);
      box(0,.86,-1.46,.71,.83,.09,0x171419);
    }else if(site.id==='shrine'){
      box(0,2.88,1.65,3.38,.18,.36,0x9e4035);
      for(const s of [-1,1])box(s*.96,2.66,1.65,.18,.51,.21,wood);
      for(let j=0;j<5;j++)box(-.62+j*.31,2.22,1.65,.09,.28,.02,0xe6dcb5,j*.08);
      for(const s of [-1,1]){
        box(1.58*s,2.959,1.65,.85,.164,.403,0x9e4035,.245*s);
        box(1.58*s,3.078,1.65,.894,.071,.443,0x323142,.245*s);
        box(.96*s,1.518,1.65,.23,1.64,.239,0xb72a1b);
        for(const h of [.714,2.245])box(.96*s,h,1.65,.268,.086,.262,0xd09149);
      }
      box(0,3,1.65,2.49,.067,.443,0x323142);
      box(0,2.653,1.826,.31,.364,.124,0x4f272b);
      box(0,2.653,1.899,.126,.126,.038,0xe9a94a,.785);
    }else{
      for(let j=0;j<5;j++)box(-1.7+.19*j,1.26,1.65,.12,1.46,.14,wood);
      box(-1.32,1.34,1.54,1.21,.1,.1,trim,.47);
    }
    for(let j=0;j<8;j++)box(-1.8+.1*j,.08,-1.2+j*.33,.24,.17,.21,stone,j*.4);
  }else{
    const cold=site.id==='bell',river=site.id==='boat';
    const roof=site.roof,plaster=(cold?[0xa7acb4,0xb2a08a,0x78879a]:
      river?[0x98b3a6,0xa99975,0xc1b693]:[0xce945f,0xbb744c,0xf6bd77])[variant%3];
    box(0,.04,0,4.46,.5,3.7,stone);
    const dye=cold?0x45526d:river?0x257977:0xa1332c;
    livingRoom(box,variant%2?-1:1,dye,variant,plaster,wood,trim);
    for(const s of [-1,1]){
      for(const u of [-2,-.62,.62,2])box(u,1.38,s*1.72,.13,2.35,.14,wood);
      for(const y of [.36,.65,2.34])box(0,y,s*1.73,4.36,.12,.14,wood);
      for(const y of [.46,2.29])box(s*2.1,y,0,.13,.15,3.54,wood);
      for(const u of [-.23,0,.23])box(s*1.3+u,1.55,1.82,.037,.99,.045,wood);
      box(s*1.3,1.55,1.82,.98,.05,.05,wood);
      box(0,2.94,s*1.08,4.96,.2,2.58,roof,0,s*.53);
      for(let j=0;j<5;j++)box(0,3.62-j*.235,s*j*.4,5,.075,.1,wood);
    }
    for(let j=0;j<6;j++)box(0,2.56+j*.18,0,4.18,.2,3.4-j*.54,wood);
    box(0,3.7,0,5.1,.2,.22,roof);
    // Behind the leaf: a lamp-lit entry, hidden until the door swings out.
    box(0,1.29,1.704,1.09,1.98,.004,0x2a1a1c);
    box(0,.52,1.708,1.09,.44,.004,0x6b4030);
    for(let j=0;j<4;j++)box(-.4+j*.27,.52,1.712,.02,.44,.002,0x472a22);
    box(.29,1.55,1.71,.34,.46,.004,0x8a4f33);
    box(.29,1.58,1.714,.14,.2,.004,0xffcf86);
    box(.29,1.78,1.714,.02,.2,.004,0x171419);
    box(-.24,1.5,1.712,.46,.06,.008,trim);
    box(-.34,1.62,1.712,.12,.17,.006,dye);box(-.14,1.6,1.712,.1,.13,.006,0xd89962);
    box(0,2.06,1.87,1.37,.38,.05,variant%2?0x64313a:0x304255);
    box(0,.14,1.99,1.48,.28,.42,stone);
    // The gables face the lane. Fit each trade's signs to the inward wall.
    const side=variant%2?-1:1, edge=side*2.18;
    for(const dz of [-1.4,-.63,.63,1.4])box(edge,1.375,dz,.107,2.275,.127,wood);
    for(const dz of [-1.17,1.17]){
      box(edge,2.845,dz*.652,.124,1.922,.147,wood,-Math.sign(dz)*1.045);
      box(edge*1.02,1.47,dz*.86,.057,.93,.043,wood);
      box(edge*1.02,1.49,dz*.86,.065,.052,.596,wood);
    }
    box(edge,2.93,0,.124,1.196,.121,wood);
    box(edge,2.29,0,.156,.229,1.42,wood);
    for(let j=-1;j<=1;j++){
      const dz=j*.326,h=.81+.021*Math.cos(j+variant);
      box(edge*1.047,1.822,dz,.04,h,.303,dye,0,.041*j,-.095*side);
      box(edge*1.064,1.786,dz,.048,.14,.14,0xf1c183,.786);
      box(edge*1.059,1.488,dz,.046,.031,.303,0xd2ba82);
    }
    if(cold){
      for(let i=-3;i<=3;i++)box(edge,2.99-.095*Math.abs(i),i*.128,.21,.103,.124,0x546575);
      for(const v of [-1,1])box(0,2.328,v*2.16,4.977,.165,.115,0x5a4134);
    }else if(river){
      for(const v of [-1,1]){
        box(side*2.297,1.066,v*1.035,.099,1.89,.074,trim,.187*v);
        box(side*2.297,.562,v*1.129,.129,.593,.165,0x436864,.187*v);
      }
    }else{
      for(let j=0;j<5;j++){
        const v=-1.392+.187*j;
        box(edge*1.036,.794,v,.264,.45,.152,j%2?0x87432d:0x9e5230,.038*j);
      }
      box(edge*1.036,.523,-1,.39,.083,1.215,wood);
    }
    if(variant===1||variant===4){
      box(1.42,3.18,-.81,.49,1.56,.46,stone);
      box(1.42,3.97,-.81,.62,.13,.57,wood);
    }
    if(variant===2||variant===5){
      box(0,2.48,1.94,4.6,.11,.94,roof,0,.29);
      for(const side of [-1,1])box(side*2.04,1.15,2.16,.12,2.3,.12,wood);
    }
    for(let j=0;j<3;j++){
      const u=2.15-j*.52;
      box(u,.39,-1.92,.38,.76,.39,site.roof===0x744039?0xa55537:trim);
      box(u,.76,-1.92,.31,.07,.31,wood);
    }
    if(site.roof!==0x744039){
      for(const u of [-1.9,-.53])box(u,.87,-1.91,.08,1.74,.08,wood);
      box(-1.2,1.72,-1.91,1.72,.09,.08,trim);
      for(let j=0;j<9;j++)box(-1.78+j*.14,1.22,-1.91,.035,.97,.04,plaster);
      for(let j=0;j<4;j++)box(-1.22,.86+j*.2,-1.91,1.18,.032,.04,plaster);
    }
  }
  const mesh=new T.InstancedMesh(geometry,material,parts.length),stamp=new T.Object3D(),color=new T.Color();
  mesh.position.set(x,height(x,z),z);
  mesh.name=site.name+' · '+variant;
  parts.forEach(([u,y,v,w,h,d,c,roll,pitch,yaw],i)=>{
    stamp.position.set(u,y,v);stamp.scale.set(w,h,d);stamp.rotation.set(pitch,yaw,roll);
    stamp.updateMatrix();mesh.setMatrixAt(i,stamp.matrix);mesh.setColorAt(i,color.setHex(c));
  });
  if(!site.ruin){
    // Plank leaf on its own hinge, at the left jamb.
    const leaf=new T.InstancedMesh(geometry,material,8);
    const plank=(i,u,y,v,w,h,d,c)=>{
      stamp.position.set(u,y,v);stamp.scale.set(w,h,d);stamp.rotation.set(0,0,0);
      stamp.updateMatrix();leaf.setMatrixAt(i,stamp.matrix);leaf.setColorAt(i,color.setHex(c));
    };
    plank(0,.565,1.3,0,1.13,2,.1,wood);
    for(let j=0;j<6;j++)plank(j+1,.105+j*.18,1.26,.07,.15,1.83,.05,trim);
    plank(7,.98,1.2,.11,.07,.16,.05,0xd9a066);
    leaf.name='Village door';leaf.position.set(-.565,0,1.75);leaf.receiveShadow=true;
    mesh.add(leaf);mesh.userData.leaf=leaf;
    const hand=variant%2;
    const pane=new T.Mesh(glass.shapes[hand]??=panes(hand?-1:1),glass.mat);
    pane.name='Village glass';
    mesh.add(pane);
  }
  mesh.receiveShadow=true;
  return mesh;
}

export function streamOutlands(scene,height,glow){
  const lamps=streamLamps(scene,height,glow,swatch);
  const loaded=new Map();
  let geometry,material,glass;
  return (enabled,x,z,camera,chapter,t=0,lightAt,doorway,dt=1)=>{
    lamps(enabled,x,z,chapter,t,lightAt);
    for(const cell of districts){
      const d=Math.max(Math.abs(x-cell.x),Math.abs(z-cell.z));
      let items=loaded.get(cell);
      if(!enabled||d>48){
        if(items){
          for(const mesh of items){scene.remove(mesh);mesh.userData.leaf?.dispose();mesh.dispose()}
          loaded.delete(cell);
        }
        continue;
      }
      if(!items&&d<=40){
        geometry??=new T.BoxGeometry();
        material??=new T.MeshLambertMaterial({map:swatch('lichen')});
        glass??={shapes:[],mat:new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true})};
        items=cell.plots.map(p=>build(p,height,geometry,material,glass));
        scene.add(...items);loaded.set(cell,items);
      }
      if(!items)continue;
      for(const mesh of items){
        const leaf=mesh.userData.leaf;
        if(!leaf)continue;
        const open=doorway&&Math.abs(doorway.x-mesh.position.x)<.1&&Math.abs(doorway.z-mesh.position.z)<.1;
        // Swung past square so the sill is clear for the walk in.
        leaf.rotation.y+=((open?-1.75:0)-leaf.rotation.y)*Math.min(1,dt*(open?14:6));
      }
      if(!camera){for(const mesh of items)mesh.visible=true;continue}
      const dx=camera.x-x,dz=camera.z-z,len=dx*dx+dz*dz||1;
      items.forEach((mesh,i)=>{
        const p=cell.plots[i],u=p.x-x,v=p.z-z,q=(u*dx+v*dz)/len;
        mesh.visible=p.site.ruin||q<0||q>1.3||(u-q*dx)**2+(v-q*dz)**2>6.25;
      });
    }
    if(!loaded.size&&geometry){
      geometry.dispose();material.dispose();geometry=material=null;
      glass.shapes.forEach(g=>g.dispose());glass.mat.dispose();glass=null;
    }
    return loaded.size;
  };
}
