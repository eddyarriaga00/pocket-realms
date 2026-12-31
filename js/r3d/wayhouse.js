import * as T from 'three';
import {coverlet} from './coverlet.js';
import {settleBench} from '../eclipse/wayhouse-site.js';

// All fixed details in a section share one draw. Keep each wall separate
// so only the part between the camera and the player needs to come away.
export function buildWayhouse(){
  const root=new T.Group(),box=new T.BoxGeometry(),wood=new T.MeshLambertMaterial();
  const paper=new T.MeshBasicMaterial({toneMapped:false});
  const ink='#312029',oak='#814633',scar='#4d3031',gold='#d69c51',ecru='#e1c291',iron='#25263a';
  const transform=new T.Object3D(),empty=new T.Color(),parts={};
  const add=(part,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.set(rx,ry,rz);
    transform.updateMatrix();(parts[part]??=[]).push([transform.matrix.clone(),c]);
  };
  // Crossing beacons belong to the public road. Their paper stays lit even
  // when the keeper has run out of fuel and the windows have gone dark.
  const beacon=new T.MeshBasicMaterial({toneMapped:false});
  let stage=-1,roofParts=0,perLamp=0;
  const batches={};
  function build(level){
    for(const mesh of Object.values(batches)){root.remove(mesh);mesh.dispose()}
    for(const k in batches)delete batches[k];
    const roof=level>=1,hearth=level>=2,loft=level>=3;
    stage=level;
    for(let i=0;i<12;i++)add('floor',0,.005,-1.39+i*.247,4.35,.036,.243,[scar,'#67402e','#684538'][i%3]);
    for(let i=0;i<4;i++)add('floor',(i%2?-.22:.16),.025,1.72+i*.297,1.03,.06,.29,i%3?'#847167':'#685859',0,.06*(i%3-1));
    for(const sign of [-1,1]){
      const side=sign<0?'west':'east',x=sign*2.12;
      for(let i=0;i<6;i++)add('floor',x,.13,-1.25+.5*i,.22,.34,.484,i%2?'#74605a':'#584e51');
      for(const z of [-1.47,-.03,1.45]){
        add(side,x,1.02,z,.17,2,.17,scar);
        for(const y of [.3,1.72])add(side,x,y,z,.19,.087,.19,ink);
      }
      for(let i=0;i<8;i++)if(roof||i<4||i%2)add(side,x,.36+.145*i,-.72,.115,.14,1.36,i%3?oak:scar);
      add(side,x,.5,.72,.11,.46,1.37,oak);
      if(hearth){
        const board=side+'Board',face=x+sign*.118;
        for(let i=0;i<8;i++)add(board,face,1.19,-1.34+i*.166,.058,.849,.16,i%3?oak:scar);
        for(const level of [.86,1.51]){
          add(board,face+sign*.044,level,-.76,.035,.065,1.32,ink);
          for(const z of [-1.3,-.23])add(board,face+sign*.075,level,z,.025,.053,.057,gold);
        }
        add(board,face+sign*.067,1.19,-.76,.036,.07,1.34,scar,.49);
      }
      for(const y of [.77,1.61,1.9])add(side,x,y,0,.18,.09,3.1,ink);
      for(let i=1;i<6;i++)add(side,x,1.19,i*.235,.11,.81,.038,ink);
      if(hearth)add(side+'Light',x,1.19,.71,.024,.79,1.36,'#ffc579');
      const bx=sign*1.53;
      add('floor',bx,.12,-.3,.96,.21,1.84,scar);
      for(let i=0;i<9;i++)add('floor',bx,.234,-1.12+i*.204,.94,.03,.195,oak);
      if(roof&&(sign<0||loft)){
        add('floor',bx,.285,-.3,.88,.08,1.82,'#ebd3a3');
        add('floor',bx,.372,-.98,.61,.09,.24,ecru);
        const wool=sign<0?'#5a354a':'#365450';
        add('floor',bx,.345,-.065,.896,.075,1.34,wool);
        for(const z of [-.62,.43,.49])add('floor',bx,.386,z,.896,.012,.023,gold);
        for(const d of [.156,.106])add('floor',bx,.39+(d<.12 ? .01 : 0),.18,d,.012,d,d<.12?wool:gold,0,.78);
      }
      // The crest on the hanging cloth echoes the bridge repair seal.
      // Front lintel and copper caps stay with the walls when the roof is cut away.
      const u=sign*1.87;
      if(sign<0)add('front',0,1.93,1.72,4.55,.095,.21,scar);
      add('front',sign*2.12,1.8,1.51,.23,.14,.24,gold);
      if(!roof){
        add('front',sign*1.63,.86,1.41,.14,1.94,.09,oak,0,0,-sign*.39);
      }
      add('front',u,1.65,1.52,.41,.64,.034,roof?'#80353a':scar);
      add('front',u,1.38,1.542,.405,.028,.018,gold);
      for(const d of [.22,.154])add('front',u,1.67,1.55+(d<.2?.01:0),d,d,.015,d<.2?'#80353a':gold,0,0,.785);
      if(hearth){
        add('front',sign*1.34,1.81,1.79,.03,.29,.03,ink);
        for(const y of [1.43,1.74])add('front',sign*1.34,y,1.79,.24,.046,.24,ink);
        add('frontLight',sign*1.34,1.585,1.79,.205,.29,.205,'#ffd281');
        for(const y of [1.5,1.66])add('front',sign*1.34,y,1.79,.215,.018,.215,oak);
      }
      // Sloping rafters and individually weathered courses. Keep the
      // holes in the old roof aligned with the surviving rafters.
      for(let i=-3;i<=3;i++)add('roof',i*.7,2.295,sign*.91,.095,.122,2.23,scar,sign*.43);
      for(let i=0;i<7;i++)for(let k=0;k<7;k++){
        if(!roof&&(i===1||i===4||i===5||((k+sign*i+13)%5===1)))continue;
        const z=.14+i*.287;
        add('roof',(k-3)*.72,2.846-z*.44,sign*z,.715,.105,.353,
          (i+k)%3===0?'#434458':(i+2*k)%3?'#343549':'#525365',sign*.38);
      }
      add('roof',0,1.971,sign*1.55,4.93,.15,.21,ink);
      add('roof',0,2.02,sign*1.945,5.13,.103,.085,scar);
      add('roof',sign*2.15,2.977,0,.43,.14,.2,gold,0,0,sign*.26);
    }
    add('roof',0,2.888,0,5.14,.18,.24,iron);
    for(let i=0;i<10;i++)add('back',0,.135+i*.193,-1.47,4.21,.187,.14,i%2?scar:oak);
    for(const x of [-1.24,1.24]){
      if(hearth)add('backLight',x,1.21,-1.385,1.14,.89,.04,'#ffd78b');
      for(const y of [.75,1.2,1.68])add('back',x,y,-1.34,1.28,.06,.062,ink);
      for(let j=-2;j<=2;j++)add('back',x+.3*j,1.21,-1.34,.048,.92,.055,ink);
    }
    add('floor',0,.24,-1.17,.94,.44,.48,iron);
    if(hearth){
      add('floorLight',0,.38,-.92,.62,.09,.04,'#ff7632');
      add('floor',0,.56,-1.17,.45,.18,.34,'#43414a');
      add('floor',0,.665,-1.17,.5,.04,.4,ink);
      add('floor',0,.71,-1.17,.1,.06,.1,gold);
      add('roof',.14,2.65,-1.16,.38,1.12,.38,'#60545c');
      add('roof',.14,3.21,-1.16,.49,.11,.49,iron);
    }
    if(loft){
      for(const side of [-1,1]){
        const x=side*.363;
        add('floor',x,.52,-1.1,.132,.081,.13,ecru);
        add('floor',x,.564,-1.1,.146,.018,.144,scar);
      }
      add('back',0,1.19,-1.28,.82,.075,.22,oak);
      for(const x of [-.24,0,.24]){
        add('back',x,1.32,-1.28,.16,.217,.136,'#526e67');
        add('back',x,1.445,-1.28,.12,.045,.1,gold);
      }
    }
    // The centre of the front aisle stays open when the bench becomes a bed.
    const b=settleBench;
    for(const end of [-1,1]){
      add('floor',b.x+end*.64,.146,b.z,.115,.258,.63,scar);
      add('floor',b.x+end*.64,.072,b.z,.144,.067,.67,ink);
    }
    for(let i=-1;i<=1;i++)add('floor',b.x,.26,b.z+i*.246,b.length,.09,.24,i?oak:scar);
    if(roof){
      add('floor',b.x,.322,b.z,b.length-.035,.036,.708,'#ba9266');
      for(const d of [-.72,-.685,.685,.72])add('floor',b.x+d,.342,b.z,.017,.007,.69,scar);
      add('floor',b.x+.61,.385,b.z,.25,.1,.51,'#ece2c9');
      for(const d of [-.195,.195])add('floor',b.x+.61,.388,b.z+d,.254,.105,.043,'#925347');
    }
    // Copper-capped watch lights. Put the tallest over the centre aisle,
    // then add one to each side on the next two paid crossing nights.
    // Mount the brackets on the pitched roof, clear of the walkable path.
    // The lamp frames are the last repeated pieces of the roof batch.
    // Reveal one more with its instance count, without rebuilding the house.
    roofParts=parts.roof.length;
    if(hearth)for(let i=0;i<3;i++){
      const x=i===0?0:i===1?-.84:.84,z=1.12,mid=i===0?3.29:2.99;
      const w=i===0?.52:.427,h=i===0?.72:.55;
      const base=mid-h/2,top=mid+h/2;
      add('roof',x,(base+2.26)/2,z,.152,base-2.26,.152,ink);
      add('roof',x,2.43,z,.31,.11,.35,oak,.41);
      add('roof',x,base-.13,z,.228,.05,.228,gold);
      add('beacons',x,mid,z,w,h,w,'#ffca65');
      for(const dx of [-1,1])for(const dz of [-1,1])
        add('roof',x+dx*w/2,mid,z+dz*w/2,.043,h,.043,ink);
      for(const sign of [-1,1]){
        add('roof',x,mid+sign*(h/2-.087),z,w+.02,.025,w+.02,scar);
        add('roof',x,mid+sign*h/2,z,w+.094,.071,w+.094,ink);
        add('roof',x,mid+sign*(h/2+.04),z,w+.104,.018,w+.104,gold);
        for(const [size,c] of [[.18,scar],[.097,gold]])
          add('roof',x,mid,z+sign*(w/2+(c===gold?.023:.01)),size,size,.014,c,0,0,Math.PI/4);
      }
      add('roof',x,top+.089,z,w+.21,.065,w+.21,iron);
      add('roof',x,top+.148,z,w,.068,w,scar);
      add('roof',x,top+.206,z,.23,.067,.23,ink);
      add('roof',x,top+.282,z,.093,.113,.093,gold,0,.785);
    }
    perLamp=(parts.roof.length-roofParts)/3;
    for(const [k,list] of Object.entries(parts)){
      const m=batches[k]=new T.InstancedMesh(box,k==='beacons'?beacon:k.endsWith('Light')?paper:wood,list.length);
      if(k.endsWith('Board'))m.name=k;
      if(k==='beacons')m.name='Crossing lamps';
      list.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,empty.set(col))});
      // Include future lamps in the culling bounds before reducing count.
      if(k==='beacons'||k==='roof')m.computeBoundingSphere();
      root.add(m);delete parts[k];
    }
  }
  // The same lip position guides the fingers and the fabric. Reuse one
  // cloth per bed, updating its vertices only until the fold settles.
  const wool=[];
  function cover(slot,dims,bed,t){
    const s=wool[slot]??={floor:0,bed:{...bed,x:0,z:0}};
    if(s.dims!==dims){s.fold=-1;s.dims=dims}
    if(s.fold!==1||t<3){
      s.bed.t=t;
      coverlet(root,s,s.bed);
      s.cloth.scale.y=.68;
      s.cloth.rotation.y=slot===2?-Math.PI/2:0;
      s.cloth.position.set(slot===2?settleBench.x:slot?1.53:-1.53,bed.y,slot===2?settleBench.z:-.3);
      s.cloth.frustumCulled=true;
      s.cloth.geometry.computeBoundingSphere();
    }
    s.cloth.visible=true;
  }
  // Paired weather boards slide along the outside walls, never through a
  // guest or across the central aisle. Reuse the shell material and geometry.
  let closed=0,heated=false;
  function frame(pad,y,state,night,storm,dt=.016){
    const level=state?.stage??0,lit=!!state?.lit;
    const count=state?.lamps||0;
    if(stage!==level)build(level);
    heated=level>=2&&!!state.keeper;
    if(batches.beacons){
      closed=T.MathUtils.clamp(closed+(storm?1:-1)*dt*1.24,0,1);
      batches.westBoard.position.z=batches.eastBoard.position.z=1.47*closed*closed*(3-2*closed);
      batches.roof.count=roofParts+count*perLamp;
      batches.beacons.count=count;
      beacon.color.set(night?'#fffbe3':'#ad876e');
    }
    root.position.set(pad.x,y,pad.z);root.visible=true;
    for(const s of wool)if(s?.cloth)s.cloth.visible=false;
    paper.color.set(lit?'#fff9e9':'#483e45');
  }
  function cut(camera,x,z){
    if(!root.visible)return;
    const u=x-root.position.x,v=z-root.position.z,cx=camera.x-root.position.x,cz=camera.z-root.position.z;
    const inside=Math.abs(u)<2.4&&Math.abs(v)<1.89;
    const show=(key,on)=>{
      batches[key].visible=on;
      if(batches[key+'Board'])batches[key+'Board'].visible=on;
      if(batches[key+'Light'])batches[key+'Light'].visible=on;
    };
    // Also cut when the player walks behind the building with the
    // camera outside. A ray crossing the footprint must leave a view.
    const dx=cx-u,dz=cz-v;
    const k=T.MathUtils.clamp(-(u*dx+v*dz)/(dx*dx+dz*dz||1),0,1);
    const between=inside||Math.abs(u+k*dx)<2.27&&Math.abs(v+k*dz)<1.65;
    show('roof',!between);
    if(batches.beacons)batches.beacons.visible=!between&&batches.beacons.count>0;
    show('front',!between);
    show('west',!between||cx> -2&&u> -2);
    show('east',!between||cx<2&&u<2);
    show('back',!between||cz> -1.39&&v> -1.39);
  }
  return {root,frame,cut,cover,get heated(){return heated},get repaired(){return root.visible&&stage>0}};
}
