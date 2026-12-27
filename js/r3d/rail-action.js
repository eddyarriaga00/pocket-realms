import * as T from 'three';
import {reach,fist,gripFrame,holdAt} from './pose.js';
import {palmWorld} from './grip.js';
import {stableBrush,springPail} from './handcraft.js';

// One soft patch of trampled earth under the rail close-ups. Bake the
// straw, scuffs and contact beneath the standing feet into the same mesh.
function railBed(){
  const points=[],colors=[],faces=[];
  const dye=new T.Color();
  // Match the raised end of the bridleway without covering the hoof walls.
  const height=z=>.046+.034*z;
  function spot(x,z,w,d,color,strength,n=9,angle=0){
    const first=points.length/3;
    const c=Math.cos(angle),s=Math.sin(angle);
    dye.set(color);
    points.push(x,height(z),z);
    colors.push(dye.r,dye.g,dye.b,strength);
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n,u=w*Math.cos(a),v=d*Math.sin(a);
      const dz=z+v*c+u*s;
      points.push(x+u*c-v*s,height(dz),dz);
      colors.push(dye.r,dye.g,dye.b,0);
      faces.push(first,first+1+(i+1)%n,first+1+i);
    }
  }
  spot(0,.05,1.08,1.68,0x523221,.89,20);
  spot(-.15,.33,.91,1.13,0x8f5c30,.83,18);
  spot(-.36,.44,.59,.84,0x735038,.88,16);
  for(let i=0;i<72;i++){
    const x=.58*Math.sin(i*9.46),z=.21+.79*Math.cos(i*2.19);
    const straw=i%3;
    spot(x,z,.025+.054*(i%7)/7,straw ? .008:.027,straw?0xd8aa68:0x311f1d,.76,4,i*2.27);
  }
  for(const z of [-.34,.35])for(const x of [-.11,.11])
    spot(x,z,.146,.198,0x1d1119,.86);
  const geo=new T.BufferGeometry();
  geo.setIndex(faces);
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geo.computeVertexNormals();
  const bed=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  bed.name='Trampled straw';
  return bed;
}

// Render-only blocking. The saved rider and horse positions stay untouched.
export function railAction(scene){
  const wrist=new T.Vector3(),pole=new T.Vector3(-.3,-1,.4);
  const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
  const brush=stableBrush(),pail=springPail(true);
  pail.name='Drinking pail';
  const burr=new T.Mesh(new T.IcosahedronGeometry(.031,0),new T.MeshLambertMaterial({color:0xb18b39}));
  burr.name='Burr';
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(.012,0),new T.MeshLambertMaterial({color:0xfff7de}),24);
  grains.name='Sea salt';
  const matrix=new T.Matrix4();
  // Seconds to first contact, from the shoulder up to the poll.
  const sweep=[.04,.09,.19,.32,.46,1.72,2.82,2.96];
  const grip=gripFrame(.25,1,0,1,0,0),frame=new T.Quaternion();
  const handle=new T.Mesh(new T.CylinderGeometry(.014,.018,1,8),new T.MeshLambertMaterial({color:0x784021}));
  const axis=new T.Vector3(0,1,0),delta=new T.Vector3();
  const bed=railBed(),props=[brush,pail,burr,grains,handle,bed];
  for(const obj of props){
    obj.material.userData.keepOpaque=true;
    scene.add(obj);
  }
  return (shot,mare,ch,gentle)=>{
    for(const obj of props)obj.visible=false;
    if(!ch||!mare?.root.visible||!shot?.rail)return;
    if(shot.action==='comeHome'){
      // Cup a hand to call, then open it under her nose as she stops.
      const t=shot.elapsed,meet=smooth(t,1.49,2.36);
      wrist.copy(ch.root.position);
      wrist.x+=.155;wrist.y+=.744;wrist.z+=.093;
      if(meet){
        mare.head.updateWorldMatrix(true,false);
        delta.set(-.056,-.07,.68).applyMatrix4(mare.head.matrixWorld);
        delta.y-=.04;
        wrist.lerp(delta,meet);
      }
      const call=smooth(t,0,.27)-smooth(t,.56,1.04);
      reach(ch,'R',wrist,call+meet,pole.set(-.22,-1,.49));
      fist(ch,'R',.16*call);
      return;
    }
    const wash=shot.action==='brush',drink=shot.action==='drink',pick=shot.action==='burr';
    const offer=shot.action==='offer',graze=shot.action==='graze';
    const palm=shot.action==='palm',hum=shot.action==='hum';
    if(!wash&&!drink&&!pick&&!offer&&!graze&&!palm&&!hum)return;
    const t=gentle?3.5:shot.elapsed;
    // mareTick resets the world mark before each performance.
    bed.position.copy(mare.root.position);
    mare.root.position.y+=.038;
    const {x,y,z}=mare.root.position;
    bed.visible=true;
    mare.root.rotation.y=0;
    const boy=ch.root;
    if(palm||hum){
      const settle=smooth(t,.32,1.68),breath=.018*Math.sin(3*t)*settle;
      const beat=a=>Math.sin(Math.PI*smooth(t,a,a+.34));
      const tap=hum?beat(1.25)+beat(2.01):0;
      boy.position.set(x-(palm ? .281:.227),y,z+(palm ? .887:1.378));
      boy.rotation.set(0,palm?1.13:2.77,0);
      mare.legs[0].rotation.x-=.53*tap;
      mare.lows[0].rotation.x+=.8*tap;
      mare.neck.rotation.x=(palm?1.08+.175*settle:.835+.115*settle)+breath+.058*tap;
      mare.head.rotation.x=1.27-mare.neck.rotation.x;
      mare.head.rotation.y=-.12-.18*settle;
      mare.ears[0].rotation.x+=.46*settle;
      mare.ears[1].rotation.x+=.31*tap;
      mare.eyes.scale.y*=1-.9*(smooth(t,1.56,1.9)-smooth(t,2.23,2.74));
      if(palm){
        mare.head.updateWorldMatrix(true,false);
        wrist.set(-.086,-.072,.683).applyMatrix4(mare.head.matrixWorld);
        wrist.y-=.04+.075*(1-settle);
        reach(ch,'R',wrist,smooth(t,0,.66),pole.set(-.42,-1,.33));
        fist(ch,'R',.06);
      }
      return;
    }
    if(graze||offer){
      const meet=smooth(t,.25,1.75);
      boy.position.set(x-.225,y,z+.97);
      boy.rotation.set(0,Math.PI/2,0);
      mare.neck.rotation.x=graze?2.3-1.52*meet:1.17+.38*meet;
      mare.head.rotation.x=(graze?1.5:1.19)-mare.neck.rotation.x;
      mare.head.rotation.y=offer?-.24:-.09;
      if(offer){
        mare.head.updateWorldMatrix(true,false);
        wrist.set(-.095,-.08,.69).applyMatrix4(mare.head.matrixWorld);
        wrist.y-=.043;
        reach(ch,'R',wrist,smooth(t,0,.95),pole.set(-.35,-1,.45));
        fist(ch,'R',0);
      }
      return;
    }
    const groom=wash&&shot.seaSalt;
    const lower=smooth(t,1.1,3.2),pull=smooth(t,.7,1.6);
    // Start a little lower for the child's reach at the shoulder.
    const incline=groom ? 1.605+.255*lower : 1.37+.49*lower;
    mare.neck.rotation.x=drink?1.93+.042*Math.sin(5*t):pick ? .67:incline;
    mare.head.rotation.x=(drink?1.55:1.14)-mare.neck.rotation.x;
    mare.head.rotation.y=pick ? .34*pull:-.09;
    boy.position.set(x-(pick||drink ? .49 : .31),y,z+(pick||drink ? -.07 : groom ? .575 : .65));
    boy.rotation.set(0,Math.PI/2,0);
    if(drink){
      pail.visible=true;
      // Same bucket as the spring. Rest the base on the raised straw
      // and line up the lip of the muzzle with the water during each sip.
      pail.position.set(x-.032,y+.028,z+.79);
      const shift=smooth(t,1.6,2.2);
      mare.legs[0].rotation.x=-.3*shift;
      burr.visible=true;
      burr.position.set(x-.27,y+.87,z+.04);
      wrist.set(x-.33,y+.76+.11*shift,z+.04);
      reach(ch,'R',wrist,smooth(t,.75,1.85),pole.set(-.35,-1,.45));
      fist(ch,'R',.24);
      return;
    }
    if(pick){
      const listen=smooth(t,2.55,3.32);
      mare.ears[0].rotation.x+=listen*.8;
      mare.ears[1].rotation.x-=listen*.36;
      mare.head.rotation.y+=listen*.35;
      burr.position.set(x-.27-.1*pull,y+.87-.24*pull,z+.04+.13*pull);
      wrist.copy(burr.position);wrist.x-=.055;
      burr.visible=t<2.5;
    }else{
      brush.visible=true;
      // Finish the last stroke just behind her ear, then let her lean in.
      const cycle=groom?(gentle?3.5:Math.min(t*.83,3.5)):t*.83;
      const stroke=.5-.5*Math.cos(cycle*2*Math.PI);
      if(groom){
        const rest=gentle?1:smooth(t,4.22,5.25);
        mare.ears[0].rotation.x+=.39*rest;
        mare.eyes.scale.y*=1-.78*rest;
      }
      const height=(groom ? .36+.238*lower : .285+.313*lower)+.245*stroke;
      mare.neck.updateWorldMatrix(true,false);
      const coat=(v,h)=>v.set(-(.332-.184*h),h,.02+(h-.3)*.51).applyMatrix4(mare.neck.matrixWorld);
      coat(brush.position,height);
      brush.position.x-=.037+.024*Math.max(0,-Math.sin(cycle*2*Math.PI));
      brush.rotation.x=mare.neck.rotation.x-1;
      grains.visible=groom ? !gentle&&t<3.79 : t<4.6;
      for(let i=0;i<grains.count&&grains.visible;i++){
        const h=.27+.61*(i%8)/8;
        const start=groom ? sweep[i%8]+.06*Math.floor(i/8) : .25+i*.15;
        const fall=gentle?1:smooth(t,start,start+.7);
        const point=coat(pole,h);
        point.z+=(Math.floor(i/8)-1)*.031;
        point.x-=.038+.09*fall;point.y-=.32*fall;
        matrix.makeScale(1-fall,1-fall,1-fall).setPosition(point);
        grains.setMatrixAt(i,matrix);
      }
      if(grains.visible)grains.instanceMatrix.needsUpdate=true;
      if(groom&&ch.bones['DEF-handR']){
        // The carved handle is 45 mm behind the brush back along X.
        // Follow the solved palm even at the limit of a short arm.
        frame.multiplyQuaternions(brush.quaternion,grip);
        wrist.copy(brush.position);wrist.x-=.045;
        holdAt(ch,'R',wrist,frame,pole.set(-.35,-1,.45),1,.77);
        palmWorld(ch.bones['DEF-handR'],delta);
        brush.position.copy(delta);brush.position.x+=.045;
        return;
      }
      wrist.copy(brush.position);wrist.x-=.082;
    }
    // He opens his fingers and drops the hand once the burr is free.
    const release=pick?smooth(t,2.28,3.41):0;
    reach(ch,'R',wrist,1-release,pole.set(-.35,-1,.45));
    fist(ch,'R',.72*(1-release));
    const hand=ch.bones['DEF-handR'];
    if(!hand)return;
    hand.getWorldPosition(wrist);
    if(wash){
      // Join the back of the brush to the palm even at maximum reach.
      delta.subVectors(brush.position,wrist);
      handle.visible=true;
      handle.position.lerpVectors(wrist,brush.position,.5);
      handle.scale.y=delta.length();
      handle.quaternion.setFromUnitVectors(axis,delta.normalize());
    }else if(pull>0){
      wrist.x+=.042;
      burr.position.lerp(wrist,pull);
    }
  };
}
