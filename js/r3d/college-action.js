import * as T from 'three';
import {reach,fist} from './pose.js';
import {makeBucket} from './handcraft.js';

const smooth=T.MathUtils.smoothstep;
const pi=Math.PI;

function piece(parent,geometry,color,x=0,y=0,z=0){
  const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,mat);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}
function print(parent,w,h,x,y,z,paint){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=Math.round(512*h/w);
  const ctx=canvas.getContext('2d');
  paint(ctx,canvas.width,canvas.height);
  const page=piece(parent,new T.PlaneGeometry(w,h),0xffffff,x,y,z);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  page.material.map=map;
  return page;
}
function paper(ctx,w,h){
  ctx.fillStyle='#efdab0';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#ae7c42';ctx.lineWidth=4;ctx.strokeRect(16,16,w-32,h-32);
  ctx.fillStyle='#43261d';ctx.textAlign='center';
}
function supperNote(root,choice,hero){
  const note=new T.Group();root.add(note);
  note.name=choice?'Letter at the gate':'Family letter';
  print(note,.3,.37,0,0,.002,(c,w,h)=>{
    paper(c,w,h);c.font='bold 46px Georgia';c.fillText('AETHERIS',256,105);
    for(let i=0;i<6;i++)c.fillRect(65,160+i*39,i===5?205:370,5);
    c.fillStyle='#9e3128';c.beginPath();c.arc(256,484,60,0,2*pi);c.fill();
    c.fillStyle='#ffc783';c.font='76px Georgia';c.fillText('☀',256,510);
  });
  print(note,.3,.37,0,0,-.002,(c,w,h)=>{
    paper(c,w,h);
    ['Daniel','Elena','Lily','Leo','Amelia'].forEach((name,i)=>{
      c.save();c.translate(244+26*Math.sin(i*4),96+i*99);c.rotate([-.1,.07,-.04,.13,-.06][i]);
      c.font=['bold 68px serif','italic 76px Georgia','70px cursive','bold 58px sans-serif','italic bold 68px serif'][i];
      c.fillStyle=['#482519','#593933','#682746','#212835','#263945'][i];c.fillText(name,0,0);c.restore();
    });
    if(choice==='draw'){
      for(let i=0;i<6;i++){
        c.save();c.translate(80+i*70,554+5*Math.sin(i));c.rotate(.1*Math.cos(i));
        c.strokeStyle='#3b4863';c.lineWidth=4;
        c.beginPath();c.ellipse(0,0,25,6,0,0,2*pi);c.stroke();
        c.beginPath();c.moveTo(-25,0);c.quadraticCurveTo(0,49,25,0);c.stroke();
        c.fillRect(-9,23,18,4);c.restore();
      }
    }else{
      if(choice==='name'){
        c.font='italic 61px Georgia';c.fillStyle='#303d5a';c.fillText(hero||'You',256,569,386);
      }
      c.fillRect(105,choice?583:566,302,3);
    }
  }).rotation.y=pi;
  return note;
}
function register(root,name){
  const book=new T.Group();book.name='Open admissions register';root.add(book);
  const leaf=new T.Group();book.add(leaf);
  for(const side of [-1,1]){
    const parent=side<0?leaf:book;
    piece(parent,new T.BoxGeometry(.352,.47,.018),0x5f3024,side*.176,0,-.013);
    print(parent,.326,.436,side*.167,0,0,(c,w,h)=>{
      paper(c,w,h);c.font='bold 47px Georgia';c.fillText(side<0?'AETHERIS':'ADMISSIONS',256,96);
      const entries=side<0?['Hana','Ren','Sora','Yui']:['Kei','Nao',name||'You',''];
      entries.forEach((entry,i)=>{
        c.fillStyle='#ac9060';c.fillRect(46,247+106*i,420,2);
        if(!entry)return;
        c.fillStyle='#834835';c.font='36px Georgia';c.fillText(String(i+(side<0?1:5)).padStart(2,'0'),91,218+106*i);
        c.font='italic 58px Georgia';c.fillStyle='#301f25';c.fillText(entry,301,218+106*i,289);
      });
    });
  }
  const ribbon=piece(book,new T.BoxGeometry(.305,.006,.004),0x963e31,.17,0,.006);
  return {book,leaf,ribbon};
}
function tally(root,linen){
  const slip=new T.Group();
  slip.name=linen?'Laundry tally':'Seventh strip';root.add(slip);
  print(slip,.61,.38,0,0,0,(c,w,h)=>{
    paper(c,w,h);
    c.font='bold 27px Georgia';c.fillText(linen?'ARLEN  ·  WASHHOUSE':'INFIRMARY  ·  NIGHT ROLL',256,60);
    c.fillStyle='#876242';c.font='20px Georgia';
    c.fillText(linen?'OUT     VI             BACK     VI':'HOME     VI             SLIP     VII',256,109);
    c.fillRect(45,128,422,2);
    c.save();c.translate(256,196);
    if(!linen)c.scale(-1,1);
    c.font='italic 48px Georgia';c.fillStyle='#483440';
    c.fillText(linen?'Elena Arlen':'Daniel Arlen',0,0);c.restore();
    c.setLineDash([5,5]);c.strokeStyle='#9c7146';c.lineWidth=2;
    c.beginPath();c.moveTo(35,256);c.lineTo(477,256);c.stroke();
  });
  for(const x of linen?[-.019,.019]:[0]){
    const stitch=piece(slip,new T.CylinderGeometry(.006,.006,.066,7),0x234b91,x,-.115,.005);
    stitch.rotation.z=-.31;
  }
  // Held against the lens. The wash table can cross the camera during the insert.
  for(const mesh of slip.children){
    mesh.material.depthTest=mesh.material.depthWrite=false;
    mesh.renderOrder=mesh.geometry.isPlaneGeometry?90:91;
  }
  return slip;
}
function pocketWatch(root){
  const watch=new T.Group();root.add(watch);watch.name='Sen’s watch';
  piece(watch,new T.TorusGeometry(.022,.004,6,18),0xb48341,0,.108,0);
  piece(watch,new T.TorusGeometry(.092,.008,8,36),0xd9ab61);
  piece(watch,new T.CircleGeometry(.093,40),0xf4dfb8);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    piece(watch,new T.BoxGeometry(.004,i%3 ? .01:.018,.002),0x39262a,.078*Math.sin(a),.078*Math.cos(a),.002).rotation.z=-a;
  }
  const hands=[.045,.068].map((len,i)=>{
    const pivot=new T.Group();watch.add(pivot);
    pivot.name=i?'Minute hand':'Hour hand';
    piece(pivot,new T.BoxGeometry(i ? .004:.007,len,.002),0x271b2a,0,len/2,.005+i*.002);
    return pivot;
  });
  piece(watch,new T.CircleGeometry(.007,10),0xad3925,0,0,.01);
  const points=[];
  for(let i=0;i<=96;i++){
    const a=i*pi/16;
    points.push(new T.Vector3((.092+.009*Math.cos(a/3))*Math.cos(a),(.092+.009*Math.cos(a/3))*Math.sin(a),.007+i*.00012));
  }
  const thread=piece(watch,new T.TubeGeometry(new T.CatmullRomCurve3(points),96,.003,5,false),0x170e18);
  thread.name='Black thread';
  return {watch,hands,thread};
}
function rigWell(root,repair){
  const group=new T.Group();root.add(group);
  const pail=makeBucket(repair||'wrap');pail.name='Suspended bucket';group.add(pail);
  pail.material.userData.keepOpaque=true;
  const cord=piece(group,new T.CylinderGeometry(.012,.012,1,7),0x946039);
  const shadows=[-.27,.23].map((dx,i)=>{
    const shadow=piece(group,new T.CircleGeometry(1,28),0x182032,dx,.603,.08);
    shadow.rotation.x=-pi/2;shadow.scale.set(i ? .083:.15,.55,1);
    shadow.material.transparent=true;shadow.material.opacity=.77;
    return shadow;
  });
  return {group,pail,cord,shadows};
}

export function collegeActions(scene){
  const root=new T.Group();scene.add(root);
  const target=new T.Vector3(),pole=new T.Vector3();
  let note,ledger,clock,well,goodbye;
  const slips={};
  function grip(ch,side,point,w=1){
    if(!ch)return;
    reach(ch,side,point,w,pole.set(side==='R'?-.55:.55,-1,-.22));
    fist(ch,side,.6*w);
  }
  return (sc,hero,lily,sen,camera,ground,player,calm)=>{
    root.visible=!!sc?.performance;
    if(!root.visible)return;
    for(const obj of root.children)obj.visible=false;
    const t=calm?4:sc.elapsed;
    switch(sc.performance){
      case 'goodbye':{
        goodbye??=supperNote(root,player.stats.lostForest.seen.lastMeal,player.name);
        const h=Math.tan(camera.fov*pi/360),rise=smooth(t,0,1.2);
        goodbye.visible=true;
        goodbye.position.set(-.06*(1-rise),h*(.38-.38*(1-rise)),-1).applyMatrix4(camera.matrixWorld);
        goodbye.quaternion.copy(camera.quaternion);
        goodbye.rotateY(pi);goodbye.rotateX(.1+.53*(1-rise));goodbye.rotateZ(.04+.18*(1-rise));
        goodbye.scale.setScalar(h*Math.min(2.45,camera.aspect*4.4));
        break;
      }
      case 'letter':{
        note??=supperNote(root);note.visible=true;
        const flip=sc.page?1:smooth(t,.5,2.15);
        const y=ground(415.55*16,196.5*16)+.736;
        const arc=Math.sin(pi*flip);
        note.position.set(415.82+.14*arc,y+.16*arc,196.86);
        note.rotation.set(-pi/2,flip*pi,0,'XYZ');
        if(!sc.page&&lily){
          lily.root.position.set(416.13,y-.39,196.99);lily.root.rotation.y=-pi/2;
          target.set(note.position.x+.15*Math.cos(pi*flip),y+.31*arc+.01,196.92);
          const hold=1-smooth(flip,.5,.75);
          grip(lily,'R',target,hold);
          // Match the moving edge to the child's shorter reach until release.
          const hand=lily.bones['DEF-handR'];
          if(hand&&hold){
            hand.getWorldPosition(pole).sub(target).clampLength(0,.12);
            note.position.addScaledVector(pole,hold*arc);
          }
        }
        break;
      }
      case 'intake':
      case 'laundry':{
        const linen=sc.performance==='laundry';
        const both=sc.page&&(linen?player.stats.lostForest.hall.intake:player.stats.lostForest.hall.laundry);
        const h=Math.tan(camera.fov*pi/360);
        const scale=h*Math.min(both?1.12:1.84,camera.aspect*2.64);
        const rise=smooth(t,0,1.18);
        for(const key of ['laundry','intake']){
          if(!both&&key!==sc.performance)continue;
          const slip=slips[key]??=tally(root,key==='laundry');
          slip.visible=true;
          const side=key==='laundry'?1:-1;
          slip.position.set(.025*side*(1-rise),h*(.39+(both?side*.229:0)-.41*(1-rise)),-1)
            .applyMatrix4(camera.matrixWorld);
          slip.quaternion.copy(camera.quaternion);
          slip.rotateZ(side*(.025+.21*(1-rise)));
          slip.rotateX(-.1-.55*(1-rise));
          slip.scale.setScalar(scale);
        }
        break;
      }
      case 'book':{
        ledger??=register(root,player.name);
        const {book,leaf,ribbon}=ledger;book.visible=true;
        const h=Math.tan(camera.fov*pi/360);
        book.position.set(0,h*.31,-1).applyMatrix4(camera.matrixWorld);
        book.quaternion.copy(camera.quaternion);
        book.rotateX(-.22+.06*smooth(t,0,2));
        book.scale.setScalar(h*Math.min(1.94,camera.aspect*2.36));
        leaf.rotation.y=2.85*(1-smooth(t,0,1.2))+.07;
        ribbon.position.y=.058-.135*smooth(t,1.3,3.4);
        break;
      }
      case 'well':{
        well??=rigWell(root,player.stats.lostForest.seen.handle);
        const {group,pail,cord,shadows}=well;
        group.visible=true;
        const y=ground(414*16,205.5*16);
        group.position.set(414,y,205.5);
        const lift=sc.page ? .12:.028*smooth(t,1.6,2.3);
        pail.position.set(.6,.719+lift,.38);
        cord.position.set(.6,1.9+lift/2,.38);cord.scale.y=1.18-lift;
        shadows[1].position.x=.21+.19*smooth(t,1.4,3.4);
        shadows[0].position.z=.12+lift;
        if(hero){
          hero.root.position.set(414.97,y+.11,205.99);hero.root.rotation.y=-1.68;
          grip(hero,'R',target.set(414.72,y+1.28+lift,205.9),smooth(t,.16,1.45));
        }
        break;
      }
      case 'watch':{
        clock??=pocketWatch(root);
        const {watch,hands,thread}=clock;
        watch.visible=true;
        const y=ground(415.65*16,193*16);
        const rise=smooth(t,0,1.12);
        watch.position.set(415.65,y+.63+.26*rise,193.315);
        watch.rotation.set(-.2,.15,-.12+.13*rise);
        const wind=sc.cuff?smooth(t,.98,3.5):0;
        thread.geometry.setDrawRange(0,Math.floor(96*wind)*30);
        const reverse=sc.cuff?Math.max(0,t-2.25):0;
        hands[0].rotation.z=-1.1+reverse*.14;
        hands[1].rotation.z=-2.47+reverse*1.68;
        if(sen){
          sen.root.rotation.y=.01;
          grip(sen,'L',target.copy(watch.position).add(pole.set(.085,-.065,-.04)));
          target.set(.115*Math.cos(6*pi*wind),.112*Math.sin(6*pi*wind),.012).add(watch.position);
          grip(sen,'R',target,sc.cuff?1:.18);
        }
        break;
      }
    }
  };
}
