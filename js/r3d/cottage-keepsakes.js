// Tabletop cutaways. Coordinates are in the furnished room, independent of
// the side the player approached from. These shots never move the player.
import * as T from 'three';

const ease=T.MathUtils.smoothstep;
export function frameKeepsake(camera,aim,room,shot,still,winter){
  const wide=camera.aspect>1;
  const u=still?1:ease(shot.elapsed,0,3.8);
  // Keep the subject in the space above the captions, even after rotation.
  const view=(x,y,z,azimuth,pitch,depth)=>{
    const d=depth*(wide?.84:Math.max(1,.68/camera.aspect));
    const range=Math.cos(pitch)*d;
    aim.set(room.x+x,room.y+y,room.z+z);
    camera.position.set(aim.x+range*Math.sin(azimuth),aim.y+d*Math.sin(pitch),aim.z+range*Math.cos(azimuth));
    // Offset the optical axis down the view plane, maintaining the angle.
    const drop=(wide?.115:.088)*d;
    aim.y-=drop*Math.cos(pitch);
    aim.x+=drop*Math.sin(pitch)*Math.sin(azimuth);
    aim.z+=drop*Math.sin(pitch)*Math.cos(azimuth);
  };
  switch(shot.memory){
    case 'guide':view(1.02,1.23,8.27,.24-.29*u,.79+.12*u,2.22-.33*u);break;
    case 'thread':view(10.41,.99,7.76,-.34+.35*u,.89+.27*u,2.47-.56*u);break;
    case 'boots':view(11.98,.38-.15*u,3.58,.29-.22*u,.38-.14*u,2.69-.74*u);break;
    case 'moon':case 'dawn':{
      const moon=shot.memory==='moon';
      // Look past the fire from the other side of the room, then settle
      // on the opposite woodcut without crossing the deep stone chimney.
      const side=moon?1:-1;
      view(moon?2.02:11.98,1.66+.08*u,.53,side*(.78-.32*u),-.06+.08*u,5.72-1.47*u);
      break;
    }
    case 'bowl':{
      // Follow the gaze to the empty place. On short screens the far
      // edge of the ring used to disappear behind the chapter rule.
      const across=winter ? (winter.household?.goodBowl ? .12 : .36)*u : 0;
      view(4.02,.91,5.35-across,.5-.35*u,.61+.10*u,2.8-(winter&&wide ? .16 : .65)*u);
      break;
    }
    case 'root':view(10.22,1.06,4.97,-.6+.42*u,.48+.1*u,3.1-.49*u);break;
  }
  return aim;
}

// Bound paper on a pull-out shelf. Bake the ink once on first inspection.
// The two leaves bow up from a stitched fold, with a separate leather cover.
function fieldGuide(canvasTex){
  const book=new T.Group();
  book.name='Field guide • first snare';
  const map=canvasTex(768,448,c=>{
    const ink='#432b22',rust='#9c3824';
    const tint=c.createLinearGradient(0,0,768,0);
    for(const [x,col] of [[0,'#ac7245'],[.05,'#e7be84'],[.31,'#ffe5b0'],[.46,'#e6be83'],[.5,'#795031'],[.54,'#edc887'],[.7,'#ffe6af'],[1,'#cd9864']])tint.addColorStop(x,col);
    c.fillStyle=tint;c.fillRect(0,0,768,448);
    c.fillStyle='#793b211c';
    for(let i=0;i<2100;i++)c.fillRect((i*297.442)%768,(i*i*136.467)%448,1+i%4,1);
    c.lineCap='round';
    const line=(d,w=3,color=ink)=>{
      c.lineWidth=w;c.strokeStyle=color;c.stroke(new Path2D(d));
    };
    for(const x of [16,404]){
      c.lineWidth=2;c.strokeStyle='#8543279a';c.strokeRect(x,17,348,414);
      c.strokeRect(x+5,22,338,404);
    }
    c.fillStyle=rust;c.textAlign='center';c.font='bold 23px Georgia,serif';
    c.fillText('THE SOUTH MEADOW',190,65);
    line('M48 82H332 M466 77H682 M466 341H682',2,rust);
    // Forked hazel, a bent trigger, twisted cord and the backward knot.
    line('M83 334L118 194 100 137 112 132 135 174 172 131 182 140 144 200 112 339Z',5);
    for(let i=0;i<7;i++)line('M'+(93+i*5)+' 311l21 -87',1.5);
    line('M129 189Q185 183 258 232L284 221 289 239 247 244 133 201Z',4);
    line('M205 211Q220 180 236 203Q242 225 216 217Q207 193 244 197L258 144Q300 98 317 144Q324 177 247 188Q245 232 303 284C339 337 188 354 185 303Q180 264 234 220',5,rust);
    line('M196 312Q217 344 283 319 M55 350Q161 328 331 348 M79 360l124 -11 M109 369l177 -11',2);
    for(let i=0;i<16;i++)line('M'+(58+i*16)+' 343l'+(i%3*6-9)+' -'+(8+i%5*4),1.5);
    c.font='italic 24px Georgia,serif';c.fillStyle=ink;c.fillText('First snare',190,402);
    // The keeper pressed a fern between his notes.
    c.save();c.translate(577,148);c.rotate(.31);
    line('M0 58Q-9 4 0 -58',3,'#53502d');
    for(let i=0;i<8;i++)for(const side of [-1,1]){
      c.save();c.translate(-4,39-12*i);c.scale(side*(1-i*.094),1);
      c.fillStyle=i%2?'#555531':'#696332';c.fill(new Path2D('M0 0Q17 -20 56 -19Q30 0 0 0'));c.restore();
    }
    c.restore();
    c.font='italic 39px Georgia,serif';c.fillText('Held until',576,251);c.fillText('morning.',576,300);
    c.fillStyle=rust;c.font='italic 28px Georgia,serif';c.fillText('E. V.',578,395);
  });
  const leaf=new T.PlaneGeometry(1,.606,24,1);
  const pos=leaf.attributes.position;
  for(let i=0;i<pos.count;i++){
    const k=Math.abs(pos.getX(i))*2;
    pos.setZ(i,.035*Math.sin(Math.PI*k)+.018*k);
  }
  leaf.computeVertexNormals();
  const paper=new T.Mesh(leaf,new T.MeshLambertMaterial({map,emissive:0x312217}));
  paper.rotation.x=-Math.PI/2;book.add(paper);
  for(const [w,h,d,color,y] of [[1.026,.052,.62,0xd39f6a,-.025],[1.074,.036,.651,0x572331,-.069],[1.205,.06,.72,0x763d27,-.118]]){
    const slab=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));
    slab.position.y=y;book.add(slab);
  }
  return book;
}

export function bindKeepsakes(g,canvasTex){
  let book,cord,wasWinter=false;
  g.userData.readKeepsake=(shot,still,winter)=>{
    const frame=shot?.memory;
    const bowl=g.userData.chippedBowl;
    if(bowl){
      // Filing the note finishes the turn, even on an early tap. The
      // same room can be reused when changing saves, so reset unread tables.
      if(winter?.bowlTurned===true)bowl.rotation.y=2.38;
      else if(frame==='bowl')bowl.rotation.y=2.38*(still?1:ease(shot.elapsed,.7,2.25));
      else if(winter||wasWinter)bowl.rotation.y=0;
      wasWinter=!!winter;
    }
    if(book)book.visible=frame==='guide';
    if(cord)cord.visible=frame==='thread';
    if(frame==='guide'){
      if(!book){book=fieldGuide(canvasTex);g.add(book)}
      const open=still?1:ease(shot.elapsed,0,1.03);
      book.position.set(1.02,1.27,8.07+.20*open);
      book.rotation.x=.08+.24*open;
    }else if(frame==='thread'){
      if(!cord){
        // Follow the print on the *actual* desk, with a strand of red silk.
        const at=(x,y)=>new T.Vector3(10.41+(x/720-.5)*.92,.987,7.76+(y/450-.5)*.593);
        const path=new T.CurvePath();
        path.add(new T.CubicBezierCurve3(at(167,245),at(178,345),at(256,368),at(341,355)));
        path.add(new T.CubicBezierCurve3(at(341,355),at(426,342),at(493,338),at(536,219)));
        cord=new T.Mesh(new T.TubeGeometry(path,40,.006,5,false),new T.MeshBasicMaterial({color:0xa4231f}));
        cord.name='Birch signal • tracing thread';g.add(cord);
      }
      const traced=still?1:ease(shot.elapsed,.21,1.96);
      const count=30*Math.round(40*traced);
      cord.geometry.setDrawRange(shot.returning?1200-count:0,count);
    }
  };
}

// The bowl turns separately from the other dishes. A chip on the near rim
// and a dark ring on the opposite board are visible even with kits offline.
export function winterTable(g,x,y,z){
  const vertices=[],colors=[],indices=[];
  function ceramic(name,dz){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices.slice());geo.computeVertexNormals();
    vertices.length=colors.length=indices.length=0;
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
    mesh.name=name;mesh.position.set(x,y,z+dz);g.add(mesh);
    return mesh;
  }
  const tint=new T.Color();
  function wheel(dx,dz,profile,chip=false){
    const base=vertices.length/3,n=48;
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n;
      for(let j=0;j<profile.length;j++){
        const [r,h,c]=profile[j];
        const nick=chip&&j>=4&&j<=8&&i===4;
        vertices.push(dx+r*Math.sin(a),h-(nick?.032:0),dz+r*Math.cos(a));
        tint.set(nick?0x583128:c);
        colors.push(tint.r,tint.g,tint.b);
        if(!j)continue;
        const p=base+i*profile.length+j,q=base+(i+1)%n*profile.length+j;
        indices.push(p-1,q-1,p,q-1,q,p);
      }
    }
  }
  const clay=0xdeaa71,blue=0x345569,milk=0xffdfab,ochre=0xaa572f;
  wheel(0,0,[[.12,0,blue],[.12,.025,blue],[.17,.043,clay],[.224,.098,blue],[.241,.132,blue],
    [.243,.143,milk],[.242,.155,ochre],[.227,.154,ochre],[.224,.143,milk],[.202,.10,milk],
    [.152,.062,milk],[.093,.048,clay],[.086,.047,blue],[.08,.047,milk],[0,.047,clay]],true);
  g.userData.chippedBowl=ceramic('One setting • the chipped bowl',.45);
  wheel(.36,.43,[[.073,0,clay],[.093,.13,blue],[.095,.153,clay],[.092,.199,blue],
    [.095,.215,milk],[.078,.215,ochre],[.063,.044,0x503232],[0,.044,0x321b20]]);
  wheel(-.52,-.145,[[.118,0,0x542426],[.19,.05,ochre],[.212,.18,0x88412a],[.207,.207,clay],
    [.194,.228,0x923826],[.109,.284,0x683322],[.092,.33,0x682427],[.117,.34,clay],
    [.117,.364,ochre],[.079,.36,0x401b26],[.067,.248,0x2d1718],[0,.248,0x26181b]]);
  wheel(0,-.49,[[.215,.009,0xd3ac7b],[.197,.009,0xe6c593]]);
  ceramic('Empty place • cup and jug',0);
}
