// Close photography for short actions. One temporary set, no extra WebGL
// context, render target, shadow maps, downloads or permanent world actors.
import * as T from 'three';
import {makeCharacter,animate} from './character.js';
import {reach,fist,gripFrame,holdAt} from './pose.js';
import {stage,disposeStage} from './chronicle.js';
import {flourMap} from './flour-map.js';
import {packingAction,PACK_END,SPOT} from './packing-action.js';
import {insertView} from '../eclipse/insert.js';

const pi=Math.PI,step=T.MathUtils.smoothstep;
const brass=0xd79547,gold=0xffdd91,ink=0x28182a,paper=0xe9c996,red=0x982239,blue=0x267592,
  iron=0x536077,wood=0x7e4330,oak=0x3a2022,light=0xffdd85,ice=0x91f4ff;
export function insertCamera(renderer,getLook){
  let set;
  return gentle=>{
    const shot=insertView();
    if(set&&set.shot!==shot){set.dispose();set=null}
    if(!shot)return false;
    set??=shot.index!=null?history(shot):build(shot,getLook(shot.id));
    const cv=renderer.domElement;
    set.draw(cv.clientWidth/Math.max(1,cv.clientHeight),gentle);
    renderer.setRenderTarget(null);
    renderer.render(set.scene,set.camera);
    return true;
  };
}

function history(shot){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.12,120);
  const animate=stage(scene,shot.index);
  return {scene,camera,shot,dispose:()=>disposeStage(scene),draw(aspect,gentle){
    const t=gentle?3.6:shot.t,travel=1-Math.exp(-t*.21);
    camera.fov=Math.max(40,Math.min(66,48/aspect));
    camera.position.set(-.9+1.45*travel,2.2+.28*travel,9.4-1.35*travel);
    camera.lookAt(0,1.65,0);
    camera.setViewOffset(aspect*1000,1000,0,115,aspect*1000,1000);
    animate(t);
  }};
}

// Ink on two loose leaves. Both sheets use one small texture and travel with
// the leather cover when the book is set aside for the last pear.
function notebook(keep,sketch){
  const sheet=document.createElement('canvas');
  sheet.width=512;sheet.height=320;
  const c=sheet.getContext('2d'),brown='#57362b',red='#9a382c';
  const paper=c.createLinearGradient(0,0,512,0);
  for(const [x,color] of [[0,'#c39b65'],[.12,'#f9dfaf'],[.48,'#ebca8d'],[.5,'#946439'],[.53,'#ebca8d'],[.84,'#f8dea9'],[1,'#c89d64']])
    paper.addColorStop(x,color);
  c.fillStyle=paper;c.fillRect(0,0,512,320);
  c.lineCap=c.lineJoin='round';
  const stroke=(color,w,...coords)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();
    for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    c.stroke();
  };
  for(const x of [13,273]){
    c.strokeStyle='#ab7646';c.strokeRect(x,12,226,296);
    for(const y of [35,47,59,250,262,274,286]){
      if(sketch&&x===13&&y>=250)continue;
      for(let i=0;i<37;i++){
        const a=x+14+5*i,b=y+Math.sin(i*y)*1.8;
        if(i%7!==4)stroke(brown,1.7,a,b,a+2,b-3,a+2,b,a+5,b-1);
      }
    }
  }
  // The charcoal slip tucked under the bridge study shares the page texture.
  if(sketch){
    c.save();c.translate(22,251);c.rotate(-.025);
    c.fillStyle='#ae784c';c.fillRect(2,3,207,50);
    c.fillStyle='#ffebbc';c.fillRect(0,0,207,50);
    if(sketch==='steps'){
      stroke('#332839',4,12,8,37,8,37,15,62,15,62,22,87,22,87,29,112,29,112,36,137,36);
      stroke(red,4,165,39,178,10,189,40);stroke(red,3,170,28,186,28);
    }else{
      stroke('#332839',5,53,41,51,7,69,6,71,41);
      stroke(red,5,40,24,85,22);
      stroke(red,4,168,39,168,10,177,11,187,17,189,27,182,36,168,39);
    }
    for(let x=sketch==='steps'?93:8;x<140;x+=22){
      const y=sketch==='steps'?42:29;
      stroke('#325563',3,x,y,x+9,y-3,x+18,y);
    }
    c.restore();
  }
  // Span, keystone and cart tracks.
  stroke(brown,5,27,147,224,147);
  for(let i=0;i<2;i++){
    c.strokeStyle=brown;c.lineWidth=3;c.beginPath();c.arc(126,215,59+i*10,Math.PI,2*Math.PI);c.stroke();
    const x=29+165*i;
    stroke(brown,4,x,149,x,211,x+26,211,x+26,149);
  }
  for(let i=0;i<=12;i++){
    const a=i*Math.PI/12;
    stroke(brown,2,126+59*Math.cos(a),215-59*Math.sin(a),126+69*Math.cos(a),215-69*Math.sin(a));
  }
  for(let i=0;i<6;i++){
    const x=48+29*i,y=106+(i%3)*2;
    c.fillStyle=red;c.beginPath();c.arc(x,y-5,4,0,2*Math.PI);c.fill();
    stroke(red,4,x,y,x-3,125,x-9,141);
    stroke(red,3,x-3,125,x+5,141,x-2,141);
    stroke(red,3,x-2,116,x+7,120,x+11,113);
    stroke(brown,2,x+6,105,x+15,138);
    stroke(brown,6,x+14,134,x+15,140);
  }
  for(let i=0;i<3;i++){
    const y=217+i*7;
    for(let x=37;x<207;x+=28)stroke('#4c6771',2,x,y,x+8,y-2,x+18,y);
  }
  // Open palm and the paths to the fingertips.
  stroke(brown,4,356,231,354,209,324,167,309,139,316,133,349,158,340,95,348,91,369,143,
    366,79,375,76,389,140,396,76,405,80,405,143,428,99,436,106,427,168,401,210,404,231);
  for(const [x,y] of [[322,147],[351,108],[374,91],[400,88],[429,114]]){
    stroke(red,3,377,230,379,199,(x+379)*.5,172,x,y);
  }
  const map=keep(new T.CanvasTexture(sheet));map.colorSpace=T.SRGBColorSpace;
  return keep(new T.MeshPhongMaterial({map,shininess:3}));
}

function build(shot,look){
  const {id,options:opt}=shot;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.03,50);
  const actions=[],resources=new Set(),mats=new Map();
  const keep=x=>{resources.add(x);return x};
  const cube=keep(new T.BoxGeometry()),ball=keep(new T.SphereGeometry(1,20,12));
  const pole=keep(new T.CylinderGeometry(1,1,1,16));
  function put(obj,parent,x,y,z){
    parent.add(obj);obj.position.set(x,y,z);return obj;
  }
  const group=(p,x=0,y=0,z=0)=>put(new T.Group(),p,x,y,z);
  function mesh(p,geo,c,x,y,z){
    if(!mats.has(c))mats.set(c,keep(c===ice||c===light?
      new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:c===brass||c===iron?54:9,
        specular:c===brass||c===iron?0xa48664:0x241b19,side:T.DoubleSide})));
    return put(new T.Mesh(keep(geo),mats.get(c)),p,x,y,z);
  }
  function scale(o,x,y,z){o.scale.set(x,y,z);return o}
  const box=(p,c,x,y,z,w,h,d)=>scale(mesh(p,cube,c,x,y,z),w,h,d);
  const bulb=(p,c,x,y,z,w,h=w,d=w)=>scale(mesh(p,ball,c,x,y,z),w,h,d);
  const cyl=(p,c,x,y,z,r,h)=>scale(mesh(p,pole,c,x,y,z),r,h,r);
  function ring(p,c,x,y,z,r,w=.018){
    const m=mesh(p,new T.TorusGeometry(r,w,7,36),c,x,y,z);m.rotation.x=pi/2;return m;
  }
  function line(p,c,pts,w=.018){
    const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
    return mesh(p,new T.TubeGeometry(path,Math.max(8,pts.length*5),w,7),c,0,0,0);
  }
  const act=fn=>actions.push(fn);
  const map=['flour','crossing','ferry','toll','homeLight'].includes(id);
  const outdoor=map||['tinder','notch','watch','snag','brace','escort','soundPost','wellTest','cairn','echo','knot','span'].includes(id);
  const props=group(scene);
  const packing=id==='pear'&&shot.benchLeft!=null;
  let elevation=outdoor?.38:.74,span=3.12,pack;
  scene.background=new T.Color(outdoor?0x243147:0x180e19);
  scene.fog=new T.FogExp2(outdoor?0x35405b:0x24131e,.068);
  scene.add(new T.HemisphereLight(0xffefdb,0x9980ad,1.15));
  put(new T.DirectionalLight(0x99cfff,1.56),scene,2,3,-3);
  const fire=put(new T.PointLight(0xffb765,8,6,1.65),scene,-1.34,1.75,.84);
  const rim=put(new T.PointLight(0xff713d,3,5,2),scene,1,.7,-1.65);
  if(map){
    // A dedicated miniature set avoids building the full forest backdrop,
    // motes and character rig for every chapter of the telling.
    scene.background.setHex(0x16101b);
    box(scene,0x372127,0,-.065,0,14,.13,12);
    const frame=flourMap({shot,props,keep,fire,rim,camera});
    return {shot,scene,camera,draw(aspect,gentle){
      frame(shot.t,aspect,gentle,true);
    },dispose(){for(const obj of resources)obj.dispose()}};
  }
  // Fine end-grain, cut marks and old stain along the edges of each board.
  const pad=document.createElement('canvas');pad.width=512;pad.height=128;
  const ctx=pad.getContext('2d');
  ctx.fillStyle=outdoor?'#343639':'#59302a';ctx.fillRect(0,0,512,128);
  for(let i=0;i<330;i++){
    ctx.fillStyle=i%2?'#00000023':'#efbf8f15';
    ctx.fillRect((i*97)%553-90,i*31%128,20+i*7%247,1+i%3);
  }
  const grain=keep(new T.CanvasTexture(pad));grain.colorSpace=T.SRGBColorSpace;
  mats.set('grain',keep(new T.MeshPhongMaterial({map:grain,shininess:6})));
  if(outdoor){
    box(scene,0x2b3029,0,-.09,0,12,.18,11);
    const grass=new T.InstancedMesh(keep(new T.ConeGeometry(1,1,4)),keep(new T.MeshLambertMaterial({color:0x789363})),360);
    const stem=new T.Object3D();
    for(let i=0;i<360;i++){
      const theta=i*137.5;
      stem.position.set((i%2?1:-1)*(1.28+.88*Math.sin(theta)**2),.046,2.2-5*(i*31%359)/359);
      stem.scale.set(.026,.14+.14*Math.sin(i*.16)**2,.02);
      stem.rotation.set(.64*Math.cos(theta),0,.73*Math.sin(theta));
      stem.updateMatrix();grass.setMatrixAt(i,stem.matrix);
    }
    scene.add(keep(grass));
  }else for(let i=packing?-1:-6;i<=4;i++)box(scene,'grain',0,-.09,i*.63,10,.18,.622);
  for(let k=0;k<18;k++){
    const x=(k%9-4)*.96,z=-2.3-(k*13%10)*.29;
    cyl(scene,outdoor?0x192033:oak,x,1,z,.06+k%4*.046,6);
    if(outdoor)for(let j=0;j<3;j++)
      mesh(scene,new T.ConeGeometry(.8-.14*j,1.82,8),0x132832,x,1+j*.72,z);
    if(k%3===0)bulb(scene,light,x,1+.58*Math.sin(k),z+.29,.032);
  }
  // Contact shadows; one soft radial texture for every object on this set.
  const tile=document.createElement('canvas');tile.width=tile.height=64;
  const pen=tile.getContext('2d'),glow=pen.createRadialGradient(32,32,0,32,32,32);
  glow.addColorStop(0,'#000e');glow.addColorStop(1,'#0000');
  pen.fillStyle=glow;pen.fillRect(0,0,64,64);
  mats.set('shade',keep(new T.MeshBasicMaterial({map:keep(new T.CanvasTexture(tile)),transparent:true,depthWrite:false})));
  const plane=keep(new T.PlaneGeometry());
  function shade(p,x,z,w,d){
    const m=scale(mesh(p,plane,'shade',x,.006,z),w,d,1);m.rotation.x=-pi/2;
    return m;
  }
  shade(scene,0,0,3.1,1.7);
  function candle(p,x,z,h){
    const a=group(p,x,0,z);
    cyl(a,brass,0,.034,0,.153,.068);cyl(a,paper,0,h/2+.05,0,.079,h);
    cyl(a,ink,0,h+.09,0,.01,.11);
    const f=bulb(a,light,0,h+.17,0,.04,.109,.042);
    act((t,g)=>{if(!g)f.rotation.z=.13*Math.sin(12*t+x)});
    return a;
  }
  if(!outdoor){
    candle(scene,-1.49,-.86,.71);candle(scene,-1.76,-.73,.35);
    for(let i=0;i<4;i++){
      const book=group(scene,1.69,.065+i*.136,-.8);
      book.rotation.y=.21*Math.cos(i*4);
      box(book,i%2?0x3f2231:0x24344a,0,0,0,1,.13,.83);
      box(book,paper,0,0,.403,.88,.078,.04);
      for(const x of [-.4,.4])box(book,brass,x,0,.43,.04,.12,.02);
    }
  }
  const motes=new T.InstancedMesh(ball,mats.get(light)||keep(new T.MeshBasicMaterial({color:light})),36);
  scene.add(keep(motes));motes.frustumCulled=false;
  const matrix=new T.Matrix4();
  function slash(x,y,z,parent=props,clock=t=>t){
    const a=group(parent,x,y,z);
    for(const [c,r] of [[0x090713,.048],[ice,.017]]){
      const edge=line(a,c,[[-.24,1.12,0],[0,.38,0],[.015,-.43,0],[-.2,-1.1,0]],r);
      if(c===ice)edge.position.x=.044;
    }
    act((t,g)=>{
      const u=step(clock(t),2.23,2.91);
      a.visible=u>0&&u<1;
      a.rotation.z=-.52+.45*u;
      a.position.set(x+(u-.5)*.91,y+.61-u*1.18,z);
      a.scale.setScalar(Math.sin(pi*u)*(g?.38:1));
    });
    const chips=new T.InstancedMesh(ball,mats.get(ice),14);parent.add(keep(chips));chips.frustumCulled=false;
    act((t,g)=>{
      const u=step(clock(t),2.5,3.56);chips.visible=!g&&u>0&&u<1;
      if(!chips.visible)return;
      for(let i=0;i<14;i++)chips.setMatrixAt(i,matrix.makeScale(.012,.044*(1-u),.01).setPosition(
        x+Math.cos(i*31)*u*.72,y+Math.sin(i*17)*u*.56+.34*u-.5*u*u,z+.34*u*Math.cos(i)));
      chips.instanceMatrix.needsUpdate=true;
    });
  }
  function sleeve(p){
    const a=group(p,.08,.46,.05);
    const fabric=cyl(a,id==='cuff'?blue:0x603e33,.51,0,0,.28,1.1);fabric.rotation.z=pi/2;
    for(const x of [.14,.23,.71,.92])ring(a,id==='cuff'?0x286381:0x382331,x,0,0,.267,.023).rotation.set(0,pi/2,0);
    ring(a,id==='cuff'?0x172a4a:0x261d21,.045,0,0,.267,.061).rotation.set(0,pi/2,0);
    for(let i=0;i<8;i++)box(a,gold,.154,.14-.04*i,.286-.005*(i-3.5)**2,.033,.018,.018);
    return a;
  }
  function leaf(p,x,y,z,w=1.44,d=1.04){
    const a=group(p,x,y,z);
    box(a,paper,0,0,0,w,.025,d);
    for(const side of [-1,1])box(a,brass,side*(w*.5-.065),.015,0,.008,.004,d-.1);
    for(let i=0;i<7;i++)box(a,0x835244,0,.016,(i-3)*d*.108,w*(.58+.11*Math.cos(i*5)),.005,.011);
    return a;
  }
  function key(p,x,y,z){
    const k=group(p,x,y,z);
    ring(k,brass,-.36,0,0,.145,.038);ring(k,gold,-.36,0,0,.09,.013);
    box(k,brass,.08,0,0,.63,.068,.065);
    for(let i=0;i<3;i++)box(k,brass,.22+.074*i,0,.06,.046,.064,.1+i%2*.09);
    return k;
  }
  // Reveal the saved hero's handwriting from left to right. The paper and
  // signature share the same prop transform, even while a page is moving.
  function autograph(parent,x,y,z,start,end){
    const sheet=document.createElement('canvas');
    sheet.width=384;sheet.height=112;
    const pen=sheet.getContext('2d');
    pen.font='italic bold 88px Georgia,serif';
    pen.fillStyle='#25142a';
    pen.textAlign='center';pen.textBaseline='middle';
    pen.fillText(opt.heroName||'Traveler',192,56,360);
    const map=keep(new T.CanvasTexture(sheet));
    map.colorSpace=T.SRGBColorSpace;
    const mat=keep(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    const geo=keep(new T.PlaneGeometry(.86,.27,64,1));
    put(new T.Mesh(geo,mat),parent,x,y,z).rotation.x=-pi/2;
    act(t=>geo.setDrawRange(0,6*Math.floor(64*step(t,start,end))));
  }
  if(id==='notch'){
    elevation=.19;
    box(props,'grain',0,.65,0,3.1,.58,.29).rotation.z=pi/2;
    for(let i=0;i<6;i++){
      box(props,ink,-.06,.16+i*.12,.15,.32,.025,.018).rotation.z=.033*Math.cos(i*3);
    }
    const newMark=box(props,paper,0,.9,.15,.37,.027,.02);
    const knife=group(props,0,.9,.16);
    box(knife,oak,-.56,0,0,.44,.11,.08);
    box(knife,brass,-.34,0,0,.06,.19,.08);
    box(knife,iron,-.15,.018,0,.31,.055,.045);
    act(t=>{
      const cut=step(t,1.89,2.75);
      knife.position.set(-.23+.37*cut,.9-.42*step(t,3,4),.16+.32*(1-step(t,.7,1.85)+step(t,2.8,4)));
      knife.rotation.z=-.32*step(t,2.84,4);
      newMark.scale.x=.37*cut;newMark.position.x=-.23+.185*cut;
    });
  }else if(id==='tinder'){
    elevation=.24;
    for(const y of [.1,1.23])cyl(props,iron,0,y,0,.54,.11);
    for(const x of [-.37,.37])for(const z of [-.24,.24])cyl(props,brass,x,.64,z,.025,1.12);
    mesh(props,new T.ConeGeometry(.71,.39,6),oak,0,1.45,0);
    cyl(props,oak,0,.26,0,.24,.23);
    cyl(props,ink,0,.41,0,.025,.14);
    const wick=bulb(props,light,0,.63,0,.113,.25,.113);
    const striker=box(props,iron,-.21,.54,.12,.46,.11,.07);
    act((t,g)=>{
      const u=step(t,2.62,3.6),strike=Math.pow(Math.max(0,Math.cos((t-.74)*2*pi/.95)),8)*(1-step(t,2.7,3));
      striker.position.y=.78-strike*.32-step(t,2.86,3.8);
      striker.rotation.z=.36-.94*strike;
      wick.scale.setScalar(.09*strike+u*(g?.19:.19+.015*Math.sin(12*t)));wick.scale.y*=1.76;
    });
  }else if(id==='pear'||id==='shaving'){
    elevation=.43;
    box(props,'grain',0,.067,0,2.29,.115,1.28);
    box(props,0xdda86b,0,.137,0,2.27,.036,1.26);
    for(let i=0;i<11;i++)box(props,0xb57844,-.71+.12*i,.156,-.39+.069*i,.27,.002,.006).rotation.y=.14*Math.sin(i);
    let bench=props;
    if(packing){
      pack={at:0,rest:.06};
      const book=group(props,0,.16,0);
      box(book,0x492432,0,.029,0,1.94,.058,1.18);
      box(book,paper,0,.092,0,1.88,.082,1.12);
      const leaves=put(new T.Mesh(plane,notebook(keep,shot.sketch)),book,0,.137,0);
      leaves.rotation.x=-pi/2;leaves.scale.set(1.88,1.12,1);
      for(const side of [-1,1])for(const end of [-1,1])
        box(book,brass,.929*side,.048,.556*end,.088,.084,.074);
      box(book,red,-.045,.14,.465,.043,.009,.51);
      const chart=group(book,.05,.15,.04);
      box(chart,paper,0,.003,0,.64,.01,.91);
      for(let i=0;i<5;i++){
        box(chart,ink,-.085,.01,i*.142-.28,.31,.004,.016);
        if(i!==3)box(chart,red,.17,.01,i*.142-.28,.035+i*.033,.004,.026);
      }
      mesh(chart,new T.TorusGeometry(.058,.009,7,32,pi*1.71),red,.17,.013,.145).rotation.x=pi/2;
      const fruitSet=group(props,0,.099,0);
      fruitSet.scale.setScalar(.38);
      const shadeRing=group(fruitSet,0,.157,0);
      Object.assign(pack,{book,fruitSet,shadeRing});
      let turned=false,splitSound=false;
      // The two pears wait on a low tray behind the board.
      const tray=box(props,oak,.74,.13,-.76,.78,.26,.36);
      act((t,g)=>{
        const page=shot.prelude,read=page&&page!=='ready';
        const u=g?1:step(shot.t,0,1.25);
        if(page)shot.benchLeft=read?PACK_END:g?0:Math.max(0,PACK_END-shot.t);
        const at=PACK_END-shot.benchLeft;
        if(read)pack.rest=page==='healing'?-.065:.06;
        if(!pack.now||pack.at!==at)pack.now=packingAction(at);
        pack.at=at;
        const k=pack.now;
        if(k.cleave&&shot.onSplit){
          shot.onSplit();shot.onSplit=null;
        }
        if(!document.hidden&&!g&&(page||!shot.t)){
          if(!turned&&at>.16){turned=true;globalThis.__lessonSound?.('page')}
          if(!splitSound&&k.cleave){splitSound=true;globalThis.__lessonSound?.('pearSplit')}
        }
        fruitSet.visible=tray.visible=!read;
        chart.visible=page==='limits';chart.position.z=-.17+u*.22;chart.rotation.y=.32-u*.2;
        book.position.set(-1.12*k.book,.16,.1*k.book);
        book.rotation.y=pack.rest+(-1.75-pack.rest)*k.book;
      });
      bench=fruitSet;
    }
    const fruit=id==='pear';
    if(fruit){
      const profile=[[0,0],[.23,.015],[.4,.11],[.46,.29],[.435,.46],[.33,.624],[.25,.76],[.218,.97],[.17,1.035],[0,1.07]];
      const shape=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),40);
      if(!packing)shape.computeVertexNormals();
      const home=packing?group(bench):bench;
      const skin=mesh(home,shape,0xdba932,0,.16,0);
      if(packing){
        // A freckled blush on the lit side. Keep the lathe's seam normals.
        const colors=[],pos=shape.attributes.position;
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
          const blush=step(-x+.27*z,-.1,.49);
          const fleck=.94+.06*Math.sin(x*56+y*71+z*91);
          colors.push(fleck,1-blush*.76,.9-blush*.7);
        }
        shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        skin.material.vertexColors=true;
      }
      const crown=p=>{
        line(p,wood,[[0,1.18,0],[.04,1.31,0],[.012,1.45,0]],.027);
        bulb(p,0x728335,-.128,1.34,0,.19,.041,.075).rotation.z=.33;
      };
      crown(home);
      const flesh=bulb(bench,0xffebac,.077,.51,.435,.103,.15,.01);
      if(packing){
        flesh.position.set(.071,.50,.443);
        flesh.rotation.set(.14,.15,.29);
        flesh.scale.set(.065,.158,.024);
      }
      act(t=>flesh.visible=t>2.44);
      if(packing){
        // The first pear: whole until the cut, then two halves laid face up.
        const {fruitSet,shadeRing}=pack;
        const units=(v,out)=>out.set(v[0]/.38,(v[1]-fruitSet.position.y)/.38,v[2]/.38);
        const outline=profile.map(v=>new T.Vector2(...v));
        const face=new T.ShapeGeometry(new T.Shape([...outline,
          ...outline.slice(1,-1).reverse().map(v=>new T.Vector2(-v.x,v.y))]));
        face.rotateY(pi/2);
        const first=group(fruitSet),centre=new T.Vector3(SPOT[0]/.38,0,SPOT[2]/.38);
        const halves=[1,-1].map(sign=>{
          const half=group(first,0,.59,0),inner=group(half,0,-.43,0);
          const geo=new T.LatheGeometry(outline,20,sign>0?0:pi,pi);
          const pos=geo.attributes.position,colors=[];
          for(let i=0;i<pos.count;i++){
            const x=pos.getX(i),z=pos.getZ(i),blush=step(-x+.27*z,-.1,.49);
            colors.push(1,1-blush*.76,.9-blush*.7);
          }
          geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
          put(new T.Mesh(keep(geo),skin.material),inner,0,0,0);
          const cut=mesh(inner,face.clone(),0xf9e4a1,0,0,0);
          if(sign>0)cut.rotation.y=pi;
          if(sign>0)crown(inner);
          bulb(inner,ink,-sign*.012,.36,0,.012,.062,.027);
          const lie=new T.Quaternion().setFromEuler(new T.Euler(0,sign*(pi/2-.24),-sign*pi/2,'YXZ'));
          return {sign,half,cut,lie,shadow:shade(shadeRing,centre.x,centre.z,.8,.9)};
        });
        face.dispose();
        const nick=box(fruitSet,ink,centre.x,.153,centre.z,.035,.008,.78);
        const lastShade=shade(shadeRing,0,0,1.3,1.1);
        act(()=>{
          const k=pack.now,split=k.part;
          units(k.first,first.position);first.position.y-=.16;
          units(k.last,home.position);home.position.y-=.16;
          lastShade.position.set(home.position.x,lastShade.position.y,home.position.z);
          lastShade.visible=k.last[2]>-.55&&k.last[1]<.33;
          for(const {sign,half,cut,lie,shadow} of halves){
            cut.visible=k.cleave;
            shadow.visible=k.first[2]>-.55&&k.first[1]<.33;
            half.position.set(sign*.48*split,.59+.02*split+.16*Math.sin(pi*split),0);
            half.quaternion.identity().slerp(lie,split);
            shadow.position.x=first.position.x+sign*.48*split;
            shadow.position.z=first.position.z;
          }
          nick.visible=k.cleave;
        });
        slash(centre.x,.62,centre.z+.48,fruitSet,()=>pack.at+.68);
      }
    }else{
      box(bench,oak,0,.34,.04,1.93,.39,.65);
      box(bench,paper,0,.34,.05,.47,.4,.65);
      for(const x of [-.86,.86])cyl(bench,brass,x,.54,.06,.036,.016);
    }
    const peel=group(bench);
    const path=Array.from({length:32},(_,i)=>[i*.012-.17,.11*Math.sin(i*.29),.1*Math.cos(i*.29)]);
    line(peel,fruit?0xffc432:paper,path,.037);
    act(t=>{
      const u=step(t,2.47,4.18);
      peel.visible=t>2.4;
      peel.position.set(.11+.48*u,(fruit?.59:.61)-.32*u+.22*Math.sin(pi*u),fruit?.48:.31+.18*u);
      peel.rotation.z=(1-u)*1.34+u*2*pi;peel.scale.x=.46+u;
    });
    slash(.08,.58,packing?.445:.61,bench);
  }else if(id==='knot'||id==='span'||id==='splint'){
    elevation=.46;
    const splint=id==='splint',measure=id==='span';
    const post=cyl(props,splint?0xae7049:wood,0,.46,0,.29,2.73);post.rotation.z=pi/2;
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      box(props,0x633027,0,.46+.29*Math.cos(a),.29*Math.sin(a),2.62,.009,.008);
    }
    for(const x of [-1.18,1.18])ring(props,brass,x,.46,0,.29,.026).rotation.set(0,pi/2,0);
    if(splint){
      box(props,paper,0,.47,.269,2,.18,.096);
      const wrap=box(props,0xeee2cc,0,.48,.334,.48,.25,.07);
      act(t=>wrap.position.y=.48+.89*(1-step(t,1.2,2.76)));
    }
    for(let i=-1;i<=1;i++){
      const a=group(props,i*.69,.46,0);
      for(const d of [-1,1])ring(a,i===0&&!measure?red:blue,d*.04,0,0,.315,.033).rotation.set(0,pi/2,0);
      bulb(a,i===0&&!measure?red:gold,0,.05,.334,.079);
      if(measure)act(t=>a.scale.setScalar(step(t,.4+i+1,1.2+i+1)));
      else if(!i){
        const tie=line(a,red,[[0,.06,.34],[.26,-.02,.43],[.32,-.26,.54],[.27,-.43,.59]],.042);
        act(t=>{const u=step(t,2.47,3.8);tie.position.y=-.24*u;tie.rotation.z=-.32*u;a.scale.setScalar(1+.13*u);if(!splint){a.position.y=.46-.39*u;a.position.z=.83*u;a.rotation.x=1.33*u}});
      }
    }
    if(id==='knot')slash(.19,.51,.47);
  }else if(id==='snag'||id==='brace'){
    const coat=sleeve(props),thorn=group(props,-.17,.48,.44);
    line(props,wood,[[-1.58,.38,.21],[-1,.41,.2],[-.69,.55,.27],[-.17,.48,.44]],.117);
    line(thorn,wood,[[0,0,0],[.18,.05,.02],[.26,.16,-.08],[.22,.26,-.19]],.061);
    for(let i=0;i<4;i++)mesh(props,new T.ConeGeometry(.062,.32,7),wood,-1.26+i*.27,.6+i%2*.1,.23).rotation.z=.51;
    const guard=box(props,oak,.029,.51,.364,.46,.48,.029);
    if(opt.rope)line(props,paper,[[-.89,1.95,.4],[-.73,.38,.42],[-.59,.45,.22],[-.52,2,.22]],.031);
    act(t=>{
      if(id==='brace')guard.position.y=.51+1.28*(1-step(t,.82,3.5));
      else{
        const u=step(t,2.5,3.59);
        thorn.rotation.z=-2*u;thorn.position.y=.48-.37*u;thorn.position.z=.44+.29*u;
        coat.position.x=.08+.85*step(t,3.19,4.52);guard.position.y=.51-.26*u;
      }
    });
    if(id==='snag')slash(-.14,.56,.57);
  }else if(id==='wardStrand'||id==='wardLab'||id==='aligned'){
    elevation=.31;
    cyl(props,oak,0,.06,0,.98,.12);ring(props,brass,0,.13,0,.96);
    const sun=id==='aligned',loose=id==='wardStrand';
    for(let j=0;j<3;j++){
      const a=group(props,0,.83,0);
      const r=.46+j*.138;
      ring(a,[0xc06741,0xb0c7d9,brass][j],0,0,0,r,.033);
      for(let k=0;k<8;k++)bulb(a,gold,r*Math.sin(k*pi/4),0,r*Math.cos(k*pi/4),k?.023:.062);
      act((t,g)=>{
        const u=j<opt.pins?1:step(t,j*.73+.33,j*.73+2.86);
        a.rotation.set(1.23+(1-u)*(g?0:.75*Math.cos(t+j)),.09*j,(1-u)*(g?0:2.61)+[1,3,2][j]*pi/2);
      });
    }
    bulb(props,sun?light:ice,0,.83,0,.124);
    line(props,ice,[[-2,.63,.4],[0,.83,.38],[2,.96,.43]],.016);
    if(loose){
      const loop=ring(props,0xcc6233,0,.75,.415,.18,.033);
      act(t=>{const u=step(t,2.49,3.62);loop.position.y=.76-.56*u;loop.rotation.x=u*1.51;loop.position.z=.42+.13*u});
      slash(.04,.86,.54);
    }
  }else if(id==='seal'){
    elevation=1.04;
    box(props,oak,0,.19,0,2.3,.35,1.54);
    const page=leaf(props,0,.39,0,1.71,1.13);
    const flap=group(page,0,.05,-.575);
    box(flap,paper,0,0,.34,1.71,.036,.69);
    cyl(flap,red,0,.065,.66,.18,.069);ring(flap,gold,0,.104,.66,.113);
    const k=key(props,.09,.581,.38);
    act(t=>{
      const u=step(t,2.52,4.6);
      flap.rotation.x=1.56*step(t,2.95,4.7);
      k.position.set(.09+.47*u,.581+.37*u,.38+.05*u);
      k.rotation.y=.15-.86*u;
    });
    slash(-.27,.59,.12);
  }else if(id==='herbs'){
    elevation=.35;
    box(props,'grain',0,.16,0,2.45,.32,.66);
    box(props,ink,0,.322,0,2.36,.06,.56);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.37;
      const a=group(props,x,.31,0);
      line(a,0x365239,[[0,0,0],[.06,.38,.04],[0,.77,0]],.019);
      for(let j=0;j<5;j++){
        const side=j%2?1:-1;
        bulb(a,j%2?0x518d4c:0x839748,side*.108,.12+j*.134,.06,.168,.049,.1).rotation.z=side*.72;
      }
      if(i===1||i===4)bulb(a,gold,0,.79,0,.09,.064,.087);
      if(i===2||i===3)act(t=>{const u=step(t,i-.14,i+1.2);a.position.y=.31+.48*u;a.rotation.z=-.81*u});
    }
  }else if(id==='watch'||id==='escort'){
    // At the first two knocks the child is still pinned in the pines.
    // Save the lit arch and the walk through it for the return journey.
    const walk=id==='escort';
    elevation=walk?.19:.12;
    if(walk){
      for(const x of [-1,1]){
        cyl(props,wood,x,.97,0,.117,2.02);
        for(const y of [.21,1.26,1.56])ring(props,brass,x,y,0,.12,.021);
        const lamp=bulb(props,light,x,1.32,.143,.087,.12,.09);
        act(t=>lamp.visible=t>(x<0?.97:2.28));
      }
      box(props,red,0,1.98,0,2.49,.144,.27);
      for(const x of [-1,1])box(props,oak,x*.81,1.73,0,.09,.49,.09).rotation.z=-x*.82;
      const stone=keep(new T.DodecahedronGeometry(1,0));
      for(let i=0;i<8;i++)
        scale(mesh(props,stone,i%2?0x51413b:iron,.16*Math.sin(i),0,.98-i*.37),.54,.044,.24).rotation.y=.19*Math.sin(i);
    }else{
      span=2.02;
      cyl(props,oak,1.09,1,-.47,.26,4.8);
      line(props,wood,[[1.16,.91,-.41],[.87,.42,.11],[.36,.34,.26],[-.21,.13,.41],[-1.35,.07,.57]],.115);
      line(props,wood,[[.36,.34,.26],[.22,.52,.22],[.26,.64,.09]],.048);
      const thorn=keep(new T.ConeGeometry(.039,.19,6));
      for(let i=0;i<4;i++)mesh(props,thorn,oak,.47+i*.14,.53+.03*i,.19-i*.05).rotation.z=.51;
      fire.position.set(-1.25,1.15,1.56);
    }
    if(look){
      const kid=keep(makeCharacter(look,false,true));
      scene.add(kid.root);
      kid.root.scale.setScalar(.95);
      const aim=new T.Vector3(),poleDir=new T.Vector3(-1,-.2,0);
      const hand=kid.bones['DEF-handR'];
      const lamp=walk&&opt.lamp&&hand?group(scene):null;
      if(lamp){
        ring(lamp,brass,0,-.056,0,.063,.009).rotation.x=0;
        cyl(lamp,light,0,-.19,0,.062,.14);
        for(const y of [-.12,-.26])cyl(lamp,oak,0,y,0,.083,.028);
        for(const x of [-.067,.067])box(lamp,brass,x,-.19,0,.012,.14,.012);
      }
      const rope=walk&&opt.rope&&hand?group(scene):null;
      if(rope)line(rope,paper,[[0,0,0],[-.12,-.09,.46],[-.25,-.12,1.1],[-.57,.12,3.8]],.014);
      let last=0;
      act((t,g)=>{
        const u=step(t,.69,4.35);
        kid.root.position.set(walk?-.37+.33*u:-.08,0,walk?-1.54+2.15*u:-.12);
        kid.root.rotation.y=walk?.23:-.08;
        animate(kid,Math.min(.07,t-last),{speed:walk&&u>0&&u<1?1.24:0,crouch:!walk,look:aim.set(0,walk?1.55:1.83,2),gentle:g,talk:!walk&&t>3&&t<4.75});
        last=t;
        kid.root.updateMatrixWorld(true);
        const lift=step(t,.84,1.56)-step(t,3.22,4.37);
        if(!walk)reach(kid,'L',aim.set(.24,.49,.23),1,poleDir.set(1,-.3,0));
        const height=walk?(rope ? .83 : .93+.36*lift):.91+.16*lift;
        reach(kid,'R',aim.set(kid.root.position.x-.34,height,kid.root.position.z+.29),
          lamp||rope?1:lift,poleDir.set(-.6,-1,-.3));
        fist(kid,'R',lamp||rope ? .82 : .23);
        if(lamp||rope)hand.getWorldPosition((lamp||rope).position);
      });
    }
  }else if(id==='board'){
    elevation=.66;span=3.4;
    box(props,oak,0,.09,0,2.93,.18,1.89);
    box(props,0x5d5146,0,.19,0,2.88,.049,1.83);
    box(props,0x85614b,0,.23,0,.61,.04,1.79);
    // Keep all seven counters readable while the player decides.
    box(props,iron,0,.35,-.76,2.78,.28,.17);
    for(let i=-5;i<=5;i++)box(props,iron,i*.25,.52,-.76,.13,.12,.17);
    const n=7;
    for(let i=0;i<n;i++){
      const a=group(props,-1.11+.353*i,.24,.61);
      cyl(a,i>=5?iron:brass,0,.045,0,.104,.09);
      mesh(a,new T.ConeGeometry(.09,.28,12),i>=5?iron:red,0,.18,0);
      bulb(a,gold,0,.301,0,.066);
      act(t=>{
        const at=i>=5?.41+(i-5)*.61:1.93+i*.43;
        const u=step(t,at,at+1.07);
        a.position.y=.25+.11*Math.sin(pi*u);
        if(i>=5){
          a.position.y+=.08*u;
          a.rotation.x=-pi*.5*u;
        }else if(i<3){
          a.position.x=-1.11+.353*i+.34*u;
          a.position.z=.61-.85*u;
        }
      });
    }
  }else if(id==='cairn'){
    const stones=[];
    for(let i=0;i<6;i++){
      const r=.67-i*.08;
      const a=scale(mesh(props,new T.DodecahedronGeometry(1,1),i%2?0x5c5654:0x756456,0,0,0),r,.148,r*.74);
      a.rotation.y=i*1.7;stones.push(a);
    }
    const ribbon=line(props,red,[[-.39,1.11,0],[0,1.29,.08],[.36,1.16,.1],[.52,.6,.14]],.067);
    act(t=>{
      stones.forEach((a,i)=>a.position.y=.138+.207*i+2.31*(1-step(t,i*.61,i*.61+.67)));
      ribbon.position.y=1.9*(1-step(t,3.8,4.7));
    });
  }else if(id==='bolt'||id==='soundPost'||id==='groove'){
    elevation=.24;
    const door=id==='bolt';
    for(let i=door?-4:-1;i<=(door?4:1);i++){
      const a=box(props,'grain',i*.41,.9,0,2.89,.4,.33);a.rotation.z=pi/2;
    }
    for(const y of [.29,1.45]){
      box(props,iron,0,y,.19,door?3.6:1.22,.144,.07);
      for(const x of [-.49,.49])bulb(props,brass,x,y,.24,.04);
    }
    if(door){
      const bar=group(props,.56,.82,.29);
      if(opt.keeperBolt){
        box(bar,iron,.03,0,0,2.79,.17,.17);
        box(bar,0x9e9991,.03,.072,.085,2.78,.009,.007);
        box(bar,oak,.41,0,.126,.075,.08,.11);
        for(const x of [-.71,.09,1.19]){
          box(props,0x392e36,x,.82,.426,.165,.43,.064);
          for(const sign of [-1,1]){
            box(props,iron,x,.82+sign*.159,.319,.165,.11,.222);
            bulb(props,brass,x,.82+sign*.158,.462,.031,.031,.018);
          }
        }
        for(let i=0;i<4;i++){
          const cut=box(props,0xc3814b,.24+i*.031,1.117+.026*Math.cos(i),.166,.008,.14+i*.008,.006);
          cut.rotation.z=-.32+.04*i;
        }
      }else{
        box(bar,iron,0,0,0,1.69,.17,.17);
        for(const x of [-.71,.09,.71])box(props,oak,x,.82,.33,.18,.36,.24);
      }
      bulb(bar,brass,.41,0,.188,.109);
      // The keeper catches the sliding knob. Bram's cupboard shares the
      // ironwork but has its own story and no keeper in the room.
      if(opt.keeperBolt&&look){
        const arm=keep(makeCharacter({...look,sword:false,unarmedScene:true},false,true));
        scene.add(arm.root);
        arm.root.scale.setScalar(3.48);
        arm.root.rotation.y=-1.48;
        const shoulder=arm.bones['DEF-upper_armR'],pivot=new T.Vector3(),target=new T.Vector3();
        const palm=gripFrame(-1,.47,.13,-.23,-.13,-1),pole=new T.Vector3(1,-1,.42);
        act((t,gentle)=>{
          const grab=step(t,.45,1.52),press=step(t,3,3.39);
          const shake=gentle?0:.023*Math.sin(36*t)*(step(t,1.54,1.86)-press);
          bar.position.x=.56-.6*step(t,.8,1.62)+shake+.11*press;
          animate(arm,0,{speed:0,still:true,gentle:true});
          arm.root.position.set(0,0,0);
          shoulder.getWorldPosition(pivot);
          arm.root.position.set(1.73,1.06-.05*press,1.57).sub(pivot);
          arm.root.updateMatrixWorld(true);
          target.set(bar.position.x+.419+.13*(1-grab),.793+.15*(1-grab)-.019*press,.584+.30*(1-grab));
          holdAt(arm,'R',target,palm,pole,1,.08+.37*grab+.17*press);
        });
      }else act(t=>bar.position.x=.56-.6*step(t,.8,2.43)+.021*Math.sin(54*t)*(step(t,2.7,3)-step(t,3.5,3.8)));
    }else{
      const mallet=id==='soundPost'?key(props,0,.87,.4):box(props,brass,0,.54,.28,1.3,.077,.06);
      for(let i=0;i<20;i++)box(props,i===19?red:ink,0,.41+.048*i,.173,.76,.014,.018);
      act(t=>{
        mallet.position.y=.57+.79*step(t,.3,2);
        mallet.position.z=.41-.18*Math.pow(Math.max(0,Math.cos((t-2.44)*9)),5)*(step(t,1.9,2.22)-step(t,3.3,3.5));
      });
    }
  }else if(id==='wellTest'){
    elevation=.63;
    cyl(props,0x102434,0,.32,0,1,.64);
    for(let i=0;i<20;i++){
      const a=i*pi/10;
      box(props,i%2?iron:0x786866,.978*Math.sin(a),.36,.978*Math.cos(a),.297,.71,.207).rotation.y=a;
    }
    const sun=ring(props,light,.32,.65,.28,.23,.026),shade=bulb(props,ink,.34,.66,.28,.23,.017,.22);
    const bucket=group(props,-.26,.56,0);
    cyl(bucket,wood,0,.14,0,.207,.32);cyl(bucket,ink,0,.305,0,.178,.01);
    for(const y of [0,.279])ring(bucket,brass,0,y,0,.21);
    line(bucket,paper,[[.2,.27,0],[0,.58,0],[0,3,0]]);
    act(t=>{bucket.position.y=.59+.61*step(t,.46,2.23);shade.position.x=-.55+1.21*step(t,2.25,4.72)});
  }else if(id==='nightRoom'||id==='vigil'||id==='bells'){
    elevation=.37;
    if(id==='vigil'){
      for(let i=-2;i<=2;i++){
        const a=candle(props,i*.44,.06,i%2?.62:.89);
        act(t=>a.scale.y=i?step(t,1.18+Math.abs(i)*.62,2.36+Math.abs(i)*.62):1);
      }
    }else{
      const notes=id==='bells'?opt.notes:[0,1,1,0];
      for(let i=0;i<(id==='bells'?3:2);i++){
        const a=group(props,id==='bells'?(i-1)*.84:i?.58:-.58,.15,0);
        const cup=[ [.033,0],[.18,0],[.29,.14],[.36,.35],[.36,.43],[.33,.43],[.325,.36],[.26,.14],[.16,.04],[0,.043]];
        mesh(a,new T.LatheGeometry(cup.map(v=>new T.Vector2(...v)),32),i?iron:0xb56936,0,0,0);
        ring(a,gold,0,.43,0,.351);ring(a,brass,0,.03,0,.17);
        const echo=ring(a,ice,0,.45,0,.37,.009);
        act(t=>{const n=(t-.82)/.85,u=n-Math.floor(n);
          echo.visible=notes[Math.floor(n)]===i;
          echo.position.y=.45+u*.49;echo.scale.setScalar(1+u*.5);
          a.rotation.z=echo.visible?.104*Math.sin(u*24)*(1-u):0});
      }
    }
  }else{
    // Bound records, rubbings and the first-term evidence.
    elevation=.98;
    box(props,oak,0,.121,0,2.51,.22,1.72);
    for(const s of [-1,1]){
      box(props,paper,.598*s,.239,0,1.153,.086,1.52);
      leaf(props,.598*s,.303,0,1.151,1.5);
    }
    const moving=group(props,.57,.37,0);
    const page=leaf(moving,0,0,0,1.07,1.32);
    const overlay=id==='inkRoom'||id==='notes'||id==='dispatch';
    const mark=group(moving,['register','pin','signature'].includes(id)?-.065:0,.047,0);
    if(id==='echo'){
      for(let i=0;i<6;i++){
        const stair=box(props,brass,.32+i*.095,.32,.38-i*.14,.44,.048,.14);
        act(t=>stair.position.y=.32+.085*(i+1)*step(t,.41+i*.45,1.46+i*.45));
      }
      key(props,-.48,.41,.17);
    }else if(id==='cuff'){
      const coat=sleeve(props);coat.position.set(-.52,.51,-.14);
      for(let i=0;i<4;i++){
        const seam=line(props,i===3?ink:gold,[[-.52,.72,.03],[-.34,.84,.24],[.32,.52,.36],[1,.39,.38]],.017);
        seam.position.z=i*.056;
        if(i===3)act(t=>seam.scale.x=step(t,1.55,3.58)*(1-step(t,3.6,4.1)));
      }
      slash(.11,.77,.5);
    }else if(id==='stamp'){
      const handle=group(moving,0,.06,0);
      cyl(handle,brass,0,.11,0,.19,.17);cyl(handle,wood,0,.36,0,.083,.39);bulb(handle,oak,0,.56,0,.145);
      cyl(mark,red,0,0,0,.2,.022);
      act(t=>{handle.position.y=.049+.88*(1-step(t,.74,2.12)+step(t,2.24,3.49));mark.visible=t>=2.12});
      line(mark,ice,[[-.16,.02,.1],[.12,.027,-.03],[.08,.025,-.09],[.31,.025,-.18]],.011);
    }else if(id==='pin'||id==='register'){
      // The mark on Bram's charcoal print echoes the page chosen at Ilsa's
      // counter. Hold the changed page in frame even when the player skips.
      if(id==='pin'){
        const pin=group(props,-.51,.45,0);
        line(pin,brass,[[-.39,0,.17],[.09,0,.16],[.33,0,-.14],[.43,0,-.22]],.059);
        ring(pin,brass,-.43,0,.17,.091,.027);
        act(t=>{pin.rotation.y=2.37*(1-step(t,.57,2.62));pin.position.y=.45+.38*(1-step(t,.74,2.8))});
      }else{
        const brassKey=key(props,-.51,.43,-.24);
        if(opt.dispatch==='line'||opt.dispatch==='sound'){
          autograph(props,-.59,.36,.29,3.08,4.78);
        }else{
          const script=line(props,ink,[[-.9,.36,.37],[-.72,.36,.17],[-.67,.36,.43],[-.58,.36,.22],[-.43,.36,.37],[-.2,.36,.14]],.018);
          act(t=>script.geometry.setDrawRange(0,6*Math.floor(script.geometry.index.count*step(t,3.08,4.78)/6)));
        }
        if(opt.dispatch==='line'){
          const shade=group(props,-.85,.33,.13);
          bulb(shade,ink,0,0,0,.115,.007,.17);
          for(let i=-1;i<=2;i++)
            bulb(shade,ink,i*.049,0,.15,.022,.007,.125-.019*Math.abs(i));
          act(t=>{
            shade.visible=t>=2.57&&t<5.38;
            shade.position.x=-.93+.72*step(t,3.08,4.78);
            shade.scale.setScalar(step(t,2.57,3.12)*(1-step(t,4.78,5.38)));
          });
        }
        act(t=>brassKey.rotation.y=-.38*(1-step(t,.45,1.72)));
      }
      // A small relief lifts out of the charcoal after the outlines appear.
      act(t=>{
        mark.scale.setScalar(.001+step(t,1.86,3.19));
        mark.scale.y*=.055+.945*step(t,2.94,4.14);
      });
      if(opt.drawing==='lamp'){
        ring(mark,ink,0,0,-.33,.065);
        for(const side of [-1,1]){
          line(mark,ink,[[0,0,-.29],[side*.19,0,-.15],[side*.16,0,.2],[0,0,.23]],.021);
        }
        box(mark,ink,0,0,-.14,.44,.022,.035);
        const lantern=group(mark,0,.093,.19);
        lantern.rotation.x=-.88;
        cyl(lantern,oak,0,.045,0,.156,.06);
        for(const s of [-1,1])box(lantern,brass,s*.117,.204,0,.023,.28,.052);
        const flame=bulb(lantern,light,0,.19,0,.083,.127,.086);
        cyl(lantern,oak,0,.35,0,.167,.041);
        mesh(lantern,new T.ConeGeometry(.18,.128,8),iron,0,.429,0);
        ring(lantern,brass,0,.522,0,.046,.012).rotation.x=0;
        act((t,gentle)=>flame.scale.y=.127+(gentle?0:.013*Math.sin(t*9)));
      }else if(opt.drawing==='well'){
        ring(mark,ink,0,0,0,.32,.026);
        cyl(mark,blue,0,.023,0,.25,.03);
        for(let i=0;i<10;i++){
          const a=i*pi/5;
          box(mark,i%2?iron:0x727581,.278*Math.sin(a),.066,.278*Math.cos(a),.158,.128,.076).rotation.y=a;
        }
        for(const s of [-1,1])box(mark,oak,s*.26,.254,0,.05,.35,.056);
        box(mark,wood,0,.42,0,.65,.056,.06);
        cyl(mark,brass,0,.303,0,.011,.22);
        cyl(mark,oak,0,.17,0,.066,.096);
        ring(mark,brass,0,.215,0,.068,.009);
        const ripple=ring(mark,ice,0,.044,0,.215);
        act(t=>ripple.scale.setScalar(.04+.96*step(t,3,4.59)));
      }else{
        // The drawing was lost from this save. Compare the surviving key.
        key(props,-.52,.44,.44);
        for(let i=0;i<3;i++)box(mark,ink,-.18+i*.18,0,0,.08,.025,i===1?.46:.24);
        box(mark,ink,0,0,-.14,.63,.025,.055);
      }
    }else{
      if(id==='notes'){
        for(let i=0;i<3;i++){
          const a=group(mark,0,0,(i-1)*.31);
          line(a,red,[[-.14,0,0],[0,0,-.14],[.14,0,0]],.022);a.rotation.y=[-1.57,1.57,pi][i];
        }
      }else if(id==='signature'&&opt.signature==='name'){
        autograph(mark,.05,.01,.235,1.68,4.05);
      }else if(id==='signature'){
        if(opt.signature==='moon'){
          const crescent=mesh(mark,new T.TorusGeometry(.285,.029,7,32,4.5),ink,0,.01,0);
          crescent.rotation.set(pi/2,0,.89);
          const lid=line(mark,0x652969,[[.18,.01,-.22],[-.095,.01,0],[.18,.01,.22]],.022);
          act(t=>{lid.visible=t>2.5;lid.position.x=.14*(1-step(t,2.5,4.5))});
        }else{
          box(mark,ink,0,0,.05,.68,.02,.038);
          const groove=box(mark,0x652969,0,0,-.07,.68,.02,.038);
          act(t=>groove.scale.x=.68*step(t,2.68,4.01));
        }
      }else{
        const path=line(mark,id==='inkRoom'?red:id==='reverse'?0x924dbd:ink,[[-.37,0,.08],[-.24,0,-.16],[-.15,0,.11],[.05,0,-.09],[.09,0,.07],[.36,0,-.19]],.022);
        act(t=>{const geo=path.geometry;geo.setDrawRange(0,6*Math.floor(geo.index.count*step(t,1.62,3.95)/6))});
      }
      if(id==='reverse'){
        const taper=candle(props,-.77,.36,.49);
        act(t=>{taper.position.x=-.83+1.37*step(t,.48,3.2);fire.position.x=taper.position.x});
      }
      act(t=>{moving.position.x=.57-(overlay?1.16:0)*step(t,.67,3.21);
        moving.rotation.y=(1-step(t,.47,3.19))*.34;moving.position.y=.37+.27*(1-step(t,.53,3.46))});
    }
  }
  // Use a private rig with the saved hero's face, age and outfit. Never
  // reparent or pose the actor who must resume from the campaign checkpoint.
  const casting=['shaving','pear','knot','snag','seal','wardStrand'].includes(id);
  const actor=look&&!['tinder','notch','bolt','watch','escort','wellTest','cairn','soundPost'].includes(id)
    ?makeCharacter({...look,sword:false,unarmedScene:true},false,true):null;
  const aim=new T.Vector3(),poleDir=new T.Vector3(-1,-.38,-.18);
  const pageGrip=packing&&gripFrame(.18,-.09,1,0,-1,0);
  const boardGrip=packing&&gripFrame(-.12,-.09,1,0,-1,0);
  const pearGrip=packing&&gripFrame(-.2,-.25,1,-1,0,0),grip=new T.Quaternion();
  const bookPoint=new T.Vector3(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0);
  let prevTime=0;
  if(actor){
    keep(actor);
    actor.root.scale.setScalar(2.33);
    actor.root.position.set(.07,-1.52,-1.03);
    scene.add(actor.root);
    actor.root.updateMatrixWorld(true);
    const shoulder=actor.bones['DEF-upper_armR'];
    if(shoulder)actor.root.position.y+=(packing?1.02:1.21)-shoulder.getWorldPosition(aim).y;
  }
  function draw(aspect,gentle){
    const page=shot.prelude,reading=page&&page!=='ready';
    const t=page?0:shot.t,u=t/shot.duration;
    const drift=gentle?1:step(shot.t,0,3.35);
    const side=page==='bridge'?-1:page==='healing'?1:0;
    for(const fn of actions)fn(t,gentle);
    // Reframe at the point of contact and hold the result for the reply.
    const detail=gentle?0:step(t,1.55,2.38)-step(t,3.56,5.5);
    const reverse=['shaving','seal','snag','wardLab','notes','splint'].includes(id);
    const yaw=gentle?.09:(reverse?-1:1)*(-.29+.48*u+.15*detail);
    const pitch=elevation+(gentle?0:.09*u+.091*detail);
    // Keep the child's head below the title during the walk, including the
    // far side of the arch in landscape. The gate itself stays in frame.
    const maxAspect=id==='escort' ? .85 : id==='watch' ? .82 : 1.34;
    const dist=span*(1-.136*detail)/(.65*Math.min(maxAspect,aspect));
    // Start on the eyes, then cut down to the hands and ease back on the reply.
    const closeAtStart=!['shaving','seal','register','notes','inkRoom','span'].includes(id);
    const holdOnProp=['pear','wardStrand','snag','board','knot','vigil','aligned','dispatch','pin','signature','register'].includes(id);
    // Coming straight from the bench, stay on the hands.
    const face=!page&&!packing&&actor&&!gentle&&((closeAtStart&&t<1.18)||(!holdOnProp&&t>shot.duration-1.21));
    if(actor){
      const dt=Math.max(0,Math.min(.06,shot.t-prevTime));prevTime=shot.t;
      actor.root.rotation.y=.08;
      if(packing)actor.root.position.z=-1.03+.136*pack.now.lean;
      animate(actor,dt,{speed:0,look:aim.set(0,.45,.1),gentle,still:true});
      actor.root.updateMatrixWorld(true);
      const stroke=id==='register'?0:step(t,1.48,2.55)-step(t,2.96,4.2);
      const cross=step(t,2.21,2.84);
      const hx=casting?-.71+.48*stroke+.46*stroke*cross:-.83+.39*stroke;
      const hy=casting?.88+stroke*(.68-.57*cross):.57+.17*stroke;
      const bench=packing&&(page||pack.at<PACK_END)?pack.now:null;
      if(reading){
        pack.readPalm??=new T.Vector3();
        pack.readPalm.set(-.78+(side<0?.24:.04)*drift,.33,-.42+.10*drift);
        holdAt(actor,'R',pack.readPalm,pageGrip,poleDir,1,.12);
      }else{
        if(packing)aim.set(hx*.68,.22+hy*.54,-.2+.33*stroke);
        else aim.set(hx,hy,-.25+.39*stroke);
        const k=bench;
        if(k){
          const toward=(x,y,z,w)=>aim.lerp(bookPoint.set(x,y,z),w);
          aim.set(-.6,.62,-.4);
          toward(-.62,1.02,-.3,k.raise);toward(-.2,.68,-.05,k.flick);toward(-.483,.695,-.2,k.settle);
        }
        reach(actor,'R',aim,1,poleDir);
        fist(actor,'R',casting?.23:.51);
        if(k&&k.bookHeld>0){
          // The palm rides the same spot on the cover from start to finish.
          const {book,rest}=pack;
          bookPoint.set(-.5,.17,-.45).applyAxisAngle(up,book.rotation.y).add(book.position);
          if(pack.readPalm)bookPoint.lerp(pack.readPalm,1-step(pack.at,0,.23));
          grip.copy(turn.setFromAxisAngle(up,(book.rotation.y-rest)*.3)).multiply(pageGrip);
          holdAt(actor,'R',bookPoint,grip,poleDir,k.bookHeld,.12);
        }
      }
      poleDir.set(1,-.42,-.33);
      if(bench&&!reading){
        const k=bench;
        grip.copy(boardGrip).slerp(pearGrip,k.grip);
        holdAt(actor,'L',aim.fromArray(k.left),grip,poleDir,1,.13+.17*k.grip);
      }else if(packing){
        holdAt(actor,'L',aim.set(.74,reading?.33:.205,-.43),boardGrip,poleDir,1,.13);
      }else{
        const margin=id==='signature'||id==='register'||id==='pin';
        reach(actor,'L',aim.set(margin?1.11:.91,.53,margin?-.32:-.16),1,poleDir);
        fist(actor,'L',.39);
      }
      poleDir.set(-1,-.38,-.18);
    }
    const y=id==='escort' ? .93 : id==='watch' ? .72 : .62;
    camera.position.set(Math.sin(yaw)*dist*Math.cos(pitch),y+dist*Math.sin(pitch),Math.cos(yaw)*dist*Math.cos(pitch));
    camera.lookAt(0,y,0);
    props.visible=!face;
    if(face){
      actor.bones['DEF-head'].getWorldPosition(aim);
      const d=2.33/Math.min(1,aspect*1.38);
      camera.position.set(aim.x+(t<1.18?.84:-.64),aim.y+.13,aim.z+d-.16*u);
      camera.lookAt(aim.x,aim.y+.09,aim.z);
    }
    let offset=135;
    if(packing){
      const wide=aspect>1.15;
      // Frame the page that was saved. The bench holds still while it plays.
      let x=reading?side*(.31+.105*drift):.05,h=reading?.30:.36;
      let width=reading?(side?1.95:2.56):page?1.9:1.28-detail*.37;
      let tilt=reading?1.05:.41+.22*detail;
      let pan=reading?-.1*side-.12+.08*drift:page?.12:yaw;
      offset=page==='choice'?-66:wide?-106:-120;
      const fit=Math.min(reading?1.03:1.12,aspect);
      if(!reading){
        // Keep both pears in view until the second one is on the board.
        const k=page?0:gentle?1:step(shot.t,0,1.18);
        const wideShot=gentle?0:1-step(pack.at,2.6,PACK_END);
        x+=(.10+.1*wideShot)*(1-k);
        const start=1.96+.20*wideShot;
        h-=.09*wideShot*(1-k);
        tilt+=.09*wideShot*(1-k);
        width=start+(width-start)*k;pan=.12+(pan-.12)*k;
        if(!page)offset+=((wide?22:-48)-offset)*k;
      }
      const distance=width/(.65*fit);
      camera.position.set(x+Math.sin(pan)*distance*Math.cos(tilt),h+distance*Math.sin(tilt),Math.cos(pan)*distance*Math.cos(tilt));
      camera.lookAt(x,h,0);
    }
    if(opt.keeperBolt){
      const x=.71-.15*detail,d=(2.12-.24*detail)/Math.min(1,aspect*1.12);
      camera.position.set(x-.21*d,.84+.34*d,.31+d);
      camera.lookAt(x,.8,.31);offset=100;
    }
    camera.setViewOffset(aspect*1000,1000,0,offset,aspect*1000,1000);
    fire.intensity=gentle?6:6+.44*Math.sin(7*t);
    rim.intensity=3+Math.sin(u*pi)*2;
    for(let i=0;i<36;i++){
      const a=i*37.47;
      motes.setMatrixAt(i,matrix.makeScale(.007,.007,.007).setPosition(
        Math.cos(a)*2.3,((i*.39+(gentle?0:t*.19))%2.7),.84*Math.sin(a*3.71)-.37));
    }
    motes.instanceMatrix.needsUpdate=true;
  }
  return {shot,scene,camera,draw,dispose(){for(const obj of resources)obj.dispose()}};
}
