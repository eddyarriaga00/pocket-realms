import {KIT} from './kit.js';
import {swatch} from './masonry.js';
import * as T from 'three';

// The game loop sleeps during the Chronicle. Borrow its canvas and context
// until the last page closes. Each page owns only its own scene resources.
export function projectChronicle(renderer,art,calm,saver,restore){
  const canvas=renderer.domElement,parent=canvas.parentNode,next=canvas.nextSibling;
  const camera=new T.PerspectiveCamera(42,1,.12,120);
  let scene,animate,frame,start,last,closed=false,width=0,height=0;
  const interval=1000/(saver?15:30);
  function clear(){
    cancelAnimationFrame(frame);
    disposeStage(scene);
    scene=animate=null;
  }
  function close(){
    if(closed)return;
    closed=true;
    observer.disconnect();
    document.removeEventListener('visibilitychange',redrawStill);
    canvas.removeEventListener('webglcontextrestored',redrawStill);
    art.classList.remove('projecting');
    if(canvas.parentNode===art)parent.insertBefore(canvas,next?.parentNode===parent?next:null);
    try{clear()}finally{restore()}
  }
  function failed(error){
    close();
    art.dispatchEvent(new Event('projectionfailed'));
    console.warn('Chronicle using photographs',error);
  }
  function draw(now){
    if(closed||!animate)return;
    try{
      if(!document.hidden&&now-last>=interval-1){
        last=now-last>2*interval?now:last+interval;
        const w=art.clientWidth,h=art.clientHeight;
        if(!w||!h){frame=requestAnimationFrame(draw);return}
        if(width!==w||height!==h){
          width=w;height=h;
          // The picture occupies just one panel. Leave the text at native resolution.
          renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio||1,saver?1.25:2,Math.sqrt(900000/(w*h))));
          camera.aspect=w/h;
          camera.fov=Math.max(40,Math.min(66,48/camera.aspect));
          camera.updateProjectionMatrix();
        }
        const t=calm?3.6:(now-start)*.001;

        const travel=1-Math.exp(-t*.21);
        camera.position.set(-.9+1.45*travel,2.2+.28*travel,9.4-1.35*travel);
        camera.lookAt(0,1.65,0);
        animate(t);
        renderer.setRenderTarget(null);
        renderer.render(scene,camera);
        if(canvas.parentNode!==art)art.append(canvas);
        art.classList.add('projecting');
      }
      if(!calm)frame=requestAnimationFrame(draw);
    }catch(error){failed(error)}
  }
  // A still has no animation frame waiting after a hidden page turn
  // or GPU reset. Redraw it once when the panel is usable again.
  function redrawStill(){
    if(!calm||closed||document.hidden)return;
    // Changing the canvas size inside ResizeObserver can trigger a
    // second layout in WebKit. Coalesce the notifications into one frame.
    cancelAnimationFrame(frame);
    last=-Infinity;
    frame=requestAnimationFrame(draw);
  }
  if(calm){
    document.addEventListener('visibilitychange',redrawStill);
    canvas.addEventListener('webglcontextrestored',redrawStill);
  }
  const observer=new ResizeObserver(redrawStill);
  observer.observe(art);
  return {close,page(index){
    if(closed)return;
    clear();scene=new T.Scene();
    try{
      animate=stage(scene,index);
      start=performance.now();last=-Infinity;
      draw(start);
    }catch(error){failed(error)}
  }};
}

export function disposeStage(scene){
  const assets=new Set();
  scene?.userData.chronicleMask?.dispose();
  scene?.traverse(o=>{
    if(o.geometry&&!o.userData.borrowed)assets.add(o.geometry);
    if(o.material)assets.add(o.material);
    if(o.isInstancedMesh)assets.add(o);
  });
  for(const a of assets)a.dispose();
}

export function stage(scene,index){
  let seed=171+index;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const [night,haze,moon]=[
    [0x272342,0xf2b084,0xffedb2],[0x211932,0xd35b41,0xffb551],
    [0x090e27,0x5e88a7,0x9ffaff],[0x211639,0x977399,0xffd5f8],
    [0x07132c,0x388b89,0xcfffee],[0x060d22,0x486083,0xa5d7ff]
  ][index];
  scene.fog=new T.FogExp2(haze,index<2?.046:.064);
  const sky=new T.Mesh(new T.SphereGeometry(80,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{topInk:{value:new T.Color(night)},horizon:{value:new T.Color(haze)},disc:{value:new T.Color(moon)}},
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform vec3 topInk,horizon,disc;
    void main(){
      vec3 d=normalize(v);
      float r=length(d-normalize(vec3(-.15,.145,-1.)));
      vec3 ink=mix(horizon,topInk,smoothstep(-.08,.36,d.y));
      ink+=disc*(.24*exp(-10.*r)+1.-smoothstep(.054,.056,r));
      gl_FragColor=vec4(ink,1.);
      #include <colorspace_fragment>
    }`
  }));
  scene.add(sky,new T.HemisphereLight(0xffede1,0x494171,1.45));
  const sun=new T.DirectionalLight(moon,2.2);
  sun.position.set(-4,6,-2);scene.add(sun);
  const shapes={box:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,7),stone:new T.DodecahedronGeometry(1)};
  const matte=new T.MeshLambertMaterial({flatShading:true}),lit=new T.MeshBasicMaterial({fog:false});
  const batches=new Map(),tmp=new T.Object3D(),color=new T.Color();
  function piece(kind,x,y,z,w,h,d,c,roll=0,yaw=0,light=false){
    const key=kind+(light?'Lit':'');
    if(!batches.has(key))batches.set(key,{kind,light,parts:[]});
    tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,roll);tmp.scale.set(w,h,d);tmp.updateMatrix();
    batches.get(key).parts.push([tmp.matrix.clone(),c]);
  }
  const box=(...args)=>piece('box',...args);
  const shine=(x,y,z,w,h,d,c,r=0)=>box(x,y,z,w,h,d,c,r,0,true);
  const timber=0x271c29,slate=0x323040,brass=0xce8953;
  // Borrow the same buffers and maps as the playable woods. Each kind
  // costs one draw per material, regardless of the number of trees.
  const water=index===1;
  const floor=new T.PlaneGeometry(85,76);
  const uv=floor.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*21,uv.getY(i)*19);
  const soil=new T.Mesh(floor,new T.MeshLambertMaterial({
    color:water?0x292139:index===0?0xd9c5ca:0x65504b,
    map:water?null:swatch('loam')
  }));
  soil.rotation.x=-Math.PI/2;soil.position.y=-.014;scene.add(soil);
  function scatter(name,count,place,tint){
    const parts=KIT.parts[name]||KIT.parts[name.replace(/_far$/, '')];
    if(!parts)return;
    const matrices=Array.from({length:count},()=>{
      const [x,z,k]=place();
      tmp.position.set(x,-.02,z);tmp.rotation.set(0,random()*6,0);
      tmp.scale.setScalar(k);tmp.updateMatrix();
      return tmp.matrix.clone();
    });
    for(const {geo,role,tex} of parts){
      const cut=role.startsWith('leaf')||role==='plants'||role==='flowers';
      const mat=new T.MeshLambertMaterial({map:tex,vertexColors:!!geo.attributes.color,
        color:cut?tint:0x907e82,alphaTest:cut?.42:0,side:cut?T.DoubleSide:T.FrontSide});
      const mesh=new T.InstancedMesh(geo,mat,count);
      mesh.userData.borrowed=true;
      matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
      scene.add(mesh);
    }
  }
  const sign=()=>random()<.5?-1:1;
  for(let i=0;i<15;i++){
    const x=random()*51-25,z=-17-random()*17,h=6+random()*11;
    piece('stone',x,-1,z,6,h*.63,4,0x363352,random()*.6-.3,random()*3);
    if(index===0)piece('cone',x,h*.49,z,3,h*.31,3,0xf3e4e5,.15,random()*3);
  }
  scatter('Pine_1_far',26,()=>[sign()*(3+random()*11),water?-8-random()*10:4-random()*21,.5+random()*.66],0x335053);
  scatter('Pine_3_far',13,()=>[sign()*(3.55+random()*3),water?-8-random()*4:4-random()*14,.6+random()*.48],0x214143);
  scatter('Rock_Medium_1_far',27,()=>[sign()*(1.9+random()*5),water?-6-random()*3:5-random()*13,.26+random()*.72]);
  if(!water){
    const fringe=()=>[sign()*((index<4?2.25:1.13)+random()*2.1),5-random()*11,.14+random()*.29];
    scatter('Fern_1_far',42,fringe,0x94a477);
    scatter('Flower_3_Group_far',18,fringe,0xffb8ac);
  }
  const lamp=new T.PointLight([0xff8938,0xff732f,0xffbd65,0xe1778b,0xffae55,0xff993a][index],4,7,1.6);
  lamp.position.set(index===5?1:0,index===5?2.12:1.56, index===5?-.7:1.5);
  scene.add(lamp);
  const motion=[t=>{lamp.intensity=(water?22:index===2?2:4)*(.95+.07*Math.sin(t*5)+.04*Math.sin(t*9))}];

  // One soft mask per set for both contact shadows and light bloom.
  const tile=document.createElement('canvas');
  tile.width=tile.height=64;
  const pen=tile.getContext('2d'),grad=pen.createRadialGradient(32,32,0,32,32,32);
  for(const [r,a] of [[0,1],[.27,.58],[.65,.12],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')');
  pen.fillStyle=grad;pen.fillRect(0,0,64,64);
  const mask=new T.CanvasTexture(tile);
  scene.userData.chronicleMask=mask;
  const glow=new T.Sprite(new T.SpriteMaterial({map:mask,color:lamp.color,depthWrite:false,
    fog:false,transparent:true,blending:T.AdditiveBlending}));
  const [gx,gy,gz,size]=[
    [0,1.25,1.12,1.6],[0,1.36,.89,5],[0,2.24,-.53,1.38],
    [0,1.86,.51,3],[0,1.56,.46,3],[1.11,2.12,-.78,1.6]
  ][index];
  glow.position.set(gx,gy,gz);
  glow.scale.set(size,index===3?size*1.7:size,1);
  if(index===3)glow.material.color.set(0x6bdaff);
  scene.add(glow);
  motion.push(t=>{glow.material.opacity=(index===2?.17:.49)+.05*Math.sin(5*t)});
  const contacts=[];
  function shade(x,z,width,depth){
    tmp.position.set(x,-.007,z);tmp.rotation.set(-Math.PI/2,0,0);tmp.scale.set(width,depth,1);
    tmp.updateMatrix();contacts.push(tmp.matrix.clone());
  }
  if(!water){
    for(let i=0;i<14;i++)for(const side of [-1,1])shade(side*(2.6+random()),4-i,5.6,4.7);
    if(index===0||index===4)shade(0,.74,3.8,2.8);
    if(index===3)shade(0,0,9,5);
  }
  function banner(x,z,c){
    box(x,2,z,.073,4,.073,timber);
    piece('cone',x,4.04,z,.11,.4,.11,brass);
    box(x,3.65,z,1.23,.065,.065,brass);
    const cloth=new T.PlaneGeometry(1,2.52,8,14);
    const p=cloth.attributes.position;
    for(let i=p.count-9;i<p.count;i++)p.setY(i,p.getY(i)+Math.abs(p.getX(i))*.7);
    const flag=new T.Mesh(cloth,new T.MeshLambertMaterial({color:c,map:swatch('lime'),side:T.DoubleSide}));
    flag.position.set(x,2.36,z);scene.add(flag);
    const v=cloth.attributes.position;
    motion.push(t=>{
      for(let j=0;j<v.count;j++){
        const a=1.26-v.getY(j);
        v.setZ(j,a*(.11*Math.sin(3*t-2*a+v.getX(j)+x)+.05*Math.cos(9*v.getX(j))));
      }
      v.needsUpdate=true;cloth.computeVertexNormals();
    });
  }
  if(index===0){
    for(const side of [-1,1]){
      banner(side*2.07,-.45,side<0?0x831f37:0x213e66);
      for(let i=0;i<28;i++){
        const x=side*(.85+random()*5),z=2-random()*13;
        shade(x,z,1.3,1);
        box(x,.38,z,.088,.86,.088,timber,.12*side);
        box(x,.57,z,.46,.09,.1,timber,.12*side);
        piece('stone',x,.04,z,.38,.18,.24,slate);
      }
    }
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      piece('stone',Math.cos(a)*.39,.67,1+Math.sin(a)*.32,.15,.11,.13,brass);
    }
    for(let i=0;i<4;i++)box(0,.09+i*.17,1,1.45-i*.2,.17,1-i*.12,slate);
    for(const x of [-.18,0,.18]){
      box(x,.94,1,.027,.59,.027,timber);
      shine(x,1.25,1,.04,.08,.04,0xffae49);
    }
  }else if(water){
    for(let i=0;i<19;i++)box(-1.78,.12,6-i*.32,1.18,.16,.294,0x493033,random()*.04);
    box(-1.24,.48,1.62,.2,1,.2,timber);
    for(let i=0;i<15;i++){
      const x=-1.18+i*.09;
      box(x,.68-.38*Math.sin(i*.19),1.62-i*.088,.11,.042,.14,0xc18c5a);
    }
    for(let i=-6;i<=6;i++){
      const y=.37+i*i*.009;
      box(i*.36,y,0,.38,.61,1.37,timber,0,.05*i);
      shine(i*.36,y+.34,.68,.35,.032,.06,0xff9943);
    }
    for(const side of [-1,1]){
      for(let i=0;i<9;i++)box(side*2.34,.52+.029*i,.08*i,.13,.45,.085,brass,side*.28);
      for(let j=0;j<3;j++)box(side*1.22,.19+.19*j,.698,2.25,.055,.048,0x60382c,side*.13);
    }
    box(.58,1.92,0,.12,3.54,.13,timber,-.18);
    box(.75,2.71,0,2.46,.095,.12,timber,-.31);
    const fire=new T.InstancedMesh(shapes.cone,lit,62);scene.add(fire);
    for(let i=0;i<62;i++)fire.setColorAt(i,color.set(i%3?0xfa5225:0xffd372));
    motion.push(t=>{
      for(let i=0;i<62;i++){
        const x=Math.sin(i*72)*1.9,h=(.42+.48*Math.abs(Math.sin(8*t+i)))*(2.45-Math.abs(x));
        tmp.position.set(x,.76+h*(i%3?.45:.27),i%3?.38:.77);tmp.rotation.set(0,0,-.19+.14*Math.sin(t*6+i));
        tmp.scale.set(.18,i%3?h:h*.66,.14);tmp.updateMatrix();fire.setMatrixAt(i,tmp.matrix);
      }
      fire.instanceMatrix.needsUpdate=true;
    });
    for(let i=0;i<120;i++)shine(random()*4-2,.023,.9+random()*5,random()*.54,.014,.026,i%3?0xd84a29:0xff9a33);
  }else if(index===2){
    for(let i=0;i<8;i++){
      const x=(i%2?1:-1)*1.85,z=1-i*1.65;
      shade(x,z,2.6,2.2);
      box(x,1.46,z,.52,3,.52,slate);
      for(const h of [.14,.37,2.62])box(x,h,z,.63,.12,.63,brass);
      box(x,2.87,z,.81,.25,.81,timber);
      piece('cone',x,3.63,z,.69,.49,.69,timber);
      const jewel=new T.Mesh(shapes.stone,new T.MeshBasicMaterial({color:moon}));
      jewel.scale.set(.17,.34,.17);jewel.position.set(x,3.19,z);scene.add(jewel);
      motion.push(t=>{jewel.material.color.set(t>1+(7-i)*.54?0x19182c:moon)});
      for(let j=0;j<3;j++)box(x,1+j*.48,z+.27,.21,.21,.04,brass,.785);
    }
    box(0,3.08,-1,4.55,.2,.29,timber);
    for(let i=0;i<8;i++){
      const r=.19+.21*Math.pow(i/7,3);
      piece('stone',0,2.59-.082*i,-1,r,.18,r,i===6?timber:0xd59149);
    }
    for(const side of [-1,1]){
      box(side*1.36,2.66,-1,1.35,.11,.19,brass,side*.66);
      box(side*1.85,3.14,-1,.35,.55,.42,timber);
    }
    box(0,2.84,-1,.07,.46,.07,timber);
    piece('stone',0,1.86,-1,.1,.13,.1,brass);
  }else if(index===3){
    for(let j=0;j<4;j++)box(0,j*.15,0,5-j*.33,.24,2.9-j*.3,slate);
    for(const side of [-1,1]){
      box(side*1.48,1.82,0,.43,2.72,.56,0x722335);
      for(const h of [.64,.97,2.77])box(side*1.48,h,0,.57,.105,.65,brass);
      for(let j=0;j<9;j++)box(side*(.15+j*.265),3.98-.082*j,0,.13,.15,2.27,0x564660,-side*.3);
      box(side*1.12,3,0,2.1,.29,.64,timber);
      box(side*1.24,3.62,0,2.55,.32,2.15,slate,-side*.3);
      for(let j=0;j<5;j++)box(side*(.24+j*.29),2.38+j*.06,.14,.19,.47,.02,0xffdfb3,.1*j);
    }
    for(let j=0;j<22;j++)shine(Math.sin(j*.8)*.077,.57+j*.17,.42,.046,.215,.055,0xc4faff,.3*Math.cos(j*.8));
    banner(-2.61,1,0x68263b);
    for(let j=0;j<13;j++)shine(Math.sin(j*.5)*.07,.57,.39+.105*j,.049,.022,.16,0xc4faff);
  }else{
    for(let i=0;i<94;i++){
      const x=(i%2?-1:1)*(1.23+random()*4);
      piece('stone',x,.025,random()*14-9,.3,.15,.38,0x233633);
    }
    if(index===4){
      for(const side of [-1,1]){
        box(side*.75,.55,.5,.1,1.1,.12,timber);
        piece('stone',side*.75,1.16,.5,.14,.16,.14,brass);
      }
      shine(0,.668,.5,1.04,.024,.77,0xc38942);
      box(0,.23,.5,1.75,.45,1.2,slate);
      box(0,.55,.5,1.15,.2,.94,timber);
      const fish=new T.Group();scene.add(fish);
      for(const [geo,x,y,w,h,c] of [[shapes.stone,0,0,.6,.29,0xcf7342],[shapes.cone,-.65,0,.3,.45,0x924926],[shapes.stone,.33,.06,.045,.05,0xfff4be]]){
        const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c,map:swatch('oak')}));
        m.position.set(x,y,y ? .21 : 0);m.scale.set(w,h,.19);if(x<0)m.rotation.z=-Math.PI/2;fish.add(m);
      }
      for(const side of [-1,1]){
        const fin=new T.Mesh(shapes.stone,new T.MeshLambertMaterial({color:0xad5128}));
        fin.position.set(-.11,.21*side,0);fin.rotation.z=.48*side;fin.scale.set(.24,.16,.09);fish.add(fin);
      }
      motion.push(t=>{fish.position.set(0,1.68+.13*Math.sin(1.6*t),.5);fish.rotation.y=.5*Math.sin(t*.77)});
    }else{
      const print=new T.MeshBasicMaterial({color:0xb6ecff});
      for(let j=0;j<12;j++){
        const mark=new T.Mesh(shapes.stone,print);
        mark.position.set((j%2?1:-1)*.19,.006,-6+j*.87);mark.scale.set(.085,.018,.21);
        mark.rotation.y=j%2?.19:-.19;
        scene.add(mark);motion.push(t=>{mark.visible=t>.5+j*.47});
      }
      box(1.64,1.27,-1,.16,2.62,.18,timber);
      box(1.35,2.54,-1,.91,.12,.14,timber);
      shine(1.11,2.13,-1,.3,.46,.3,0xffb44f);
      for(const side of [-1,1])box(1.11+side*.137,2.13,-.83,.035,.48,.035,timber);
      piece('cone',1.11,2.47,-1,.34,.21,.34,slate);
      for(const y of [1.88,2.38])box(1.11,y,-1,.42,.07,.42,timber);
    }
  }
  if(contacts.length){
    const shadows=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
      color:0x100a1b,map:mask,transparent:true,opacity:.84,depthWrite:false
    }),contacts.length);
    contacts.forEach((m,i)=>shadows.setMatrixAt(i,m));
    scene.add(shadows);
  }
  for(const {kind,light,parts} of batches.values()){
    const mesh=new T.InstancedMesh(shapes[kind],light?lit:matte,parts.length);
    parts.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))});
    scene.add(mesh);
  }
  const dust=new T.InstancedMesh(shapes.box,lit,110);
  scene.add(dust);
  const rain=index===5;
  color.set(water?0xffa352:rain?0x758bad:0xffe8b2);
  for(let i=0;i<dust.count;i++)dust.setColorAt(i,color);
  motion.push(t=>{
    for(let i=0;i<110;i++){
      const h=(i*.37+t*(rain?2.8:.12))%5;
      const x=water?Math.sin(i)*1.88:index===0?Math.sin(i)*.36:Math.sin(i)*6;
      tmp.position.set(x+.14*Math.sin(i+t+h),rain?5-h:h+(index===0?1.22:.2),water?0:index===0?1:Math.cos(i)*5);
      tmp.rotation.set(0,0,rain?-.16:i+t);tmp.scale.set(.012,rain ? .26 : .026,.012);tmp.updateMatrix();
      dust.setMatrixAt(i,tmp.matrix);
    }
    dust.instanceMatrix.needsUpdate=true;
  });
  return t=>{for(const tick of motion)tick(t)};
}
