import * as T from 'three';
import {reach,fist,gripFrame,holdAt,plant,turnHand} from './pose.js';
import {palmWorld} from './grip.js';
import {stableBrush,springPail,pailBail,BAIL} from './handcraft.js';

const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
const mix=(a,b,u)=>a+(b-a)*u;
// Offsets from Kasumi's mark: beside her muzzle, the set-down, the saddle.
const FROM={x:-.62,z:1.22},SET={x:-.325,z:.73},SADDLE={x:-.49,z:-.07};
const PAIL={x:-.032,y:.028,z:.79};

// Pose only the free arm after the riding pose has planted both legs.
// Aim at the wreck in world space, even if Kumo stopped at a different angle.
const shoulder=new T.Vector3(),target=new T.Vector3(),down=new T.Vector3(-.28,-1,.37);
const forefinger=['DEF-f_index01R','DEF-f_index02R','DEF-f_index03R'];
const along=gripFrame(.81,-.17,.56,-.55,-1,.6),pinch=gripFrame(.2,.92,.32,.58,.2,-.6);
export function ferryHands(shot,keeper){
  const arm=keeper?.bones['DEF-upper_armR'];
  if(!arm)return;
  arm.getWorldPosition(shoulder);
  const {beams,tar,rub}=shot,weight=beams||tar;
  if(beams){
    target.set(475.6,1,218.6).sub(shoulder).setLength(.54).add(shoulder);
  }else{
    target.set(.21+.014*rub,.09+.02*rub,.29).add(shoulder);
  }
  reach(keeper,'R',target,weight,down);
  turnHand(keeper,'R',beams?along:pinch,weight,true);
  fist(keeper,'R',.24+.52*beams+.32*tar+.08*rub,.5+.18*beams+.35*tar+.12*rub);
  if(beams){
    // Extend only his index finger. Force the riding grip to be rebuilt
    // next frame so repeated holds and interrupted pages cannot leave it out.
    for(const key of forefinger){
      const rest=keeper.fingerRest[key];
      if(rest)keeper.bones[key].quaternion.slerp(rest,beams);
    }
    keeper.fistNow.R=null;
  }
}

// The child's first bucket for Kasumi, in visible seconds. The world poses the
// walk clip from this beat and the rail props follow the same clock.
export function drinkBeat(elapsed,gentle=false){
  const t=gentle?8:elapsed,face=Math.PI/2;
  const inU=ease(t,0,.9),outU=ease(t,3.7,5.3);
  // Slope of the smoothstep in elapsed time, so the stride matches the ground.
  const pace=(a,b,d)=>{const p=T.MathUtils.clamp((t-a)/(b-a),0,1);return 6*p*(1-p)*Math.hypot(d.x,d.z)/(b-a)};
  const first={x:SET.x-FROM.x,z:SET.z-FROM.z},then={x:SADDLE.x-SET.x,z:SADDLE.z-SET.z};
  const inward=Math.atan2(first.x,first.z),back=Math.atan2(then.x,then.z)+2*Math.PI;
  return {t,
    x:mix(mix(FROM.x,SET.x,inU),SADDLE.x,outU),
    z:mix(mix(FROM.z,SET.z,inU),SADDLE.z,outU),
    yaw:mix(inward,face,ease(t,.65,1.05))+(back-face)*(ease(t,3.35,3.8)-ease(t,5.15,5.6)),
    speed:pace(0,.9,first)+pace(3.7,5.3,then),
    // Watch the pail, then the saddle, and drop to the burr as she shifts.
    look:t<5.45?[PAIL.x,.25,PAIL.z]:[-.27,1.02-.15*ease(t,6.2,6.6),.04],
    bend:ease(t,.94,1.69)-ease(t,1.96,2.96),
    lower:ease(t,.95,1.75),
    fold:ease(t,1.88,2.42),
    hold:1-ease(t,1.77,2.19),
    sip:.45*ease(t,1.3,2.6)+.55*ease(t,3.05,3.8),
    saddle:ease(t,5.45,6.15),
    shift:ease(t,6.2,6.8)
  };
}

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
  const brush=stableBrush(),pail=springPail(true,true),bail=pailBail();
  pail.name='Drinking pail';
  bail.rotation.x=BAIL.fold;
  bail.material.userData.keepOpaque=true;
  pail.add(bail);
  const carryGrip=gripFrame(-.6,-.8,0,.8,-.6,0),turn=new T.Quaternion();
  const rest=new T.Vector3(),grasp=new T.Vector3(),offset=new T.Vector3(),elbow=new T.Vector3();
  const soles=[new T.Vector3(),new T.Vector3()],shoes=[new T.Quaternion(),new T.Quaternion()];
  const loop=(out,fold)=>out.set(0,BAIL.y+BAIL.r*Math.cos(fold),BAIL.r*Math.sin(fold)).multiply(pail.scale);
  // Sink the hips over planted feet, then bow from the waist.
  function stoop(ch,depth){
    const B=ch.bones,hips=B['DEF-hips'],feet=[B['DEF-footL'],B['DEF-footR']];
    if(depth<=0||!hips||!feet[0]||!feet[1])return;
    ch.root.updateWorldMatrix(true,true);
    feet.forEach((foot,i)=>{foot.getWorldPosition(soles[i]);foot.getWorldQuaternion(shoes[i])});
    hips.getWorldPosition(offset);
    offset.y-=.18*depth;
    offset.addScaledVector(elbow.set(0,0,.01).applyQuaternion(ch.root.quaternion),depth);
    hips.position.copy(hips.parent.worldToLocal(offset));
    hips.updateWorldMatrix(false,true);
    feet.forEach((foot,i)=>{
      plant(ch,i?'R':'L',soles[i],1,elbow.set(i?-.2:.2,0,1).applyQuaternion(ch.root.quaternion));
      foot.parent.getWorldQuaternion(turn).invert().multiply(shoes[i]);
      foot.quaternion.copy(turn).normalize();
    });
    for(const name of ['DEF-spine001','DEF-spine002','DEF-spine003'])B[name]?.rotateX(.29*depth);
    B['DEF-head']?.rotateX(-.22*depth);
    ch.root.updateWorldMatrix(false,true);
  }
  function carryDrink(shot,mare,ch,gentle,x,y,z){
    const beat=shot.drinkPose||drinkBeat(shot.elapsed,gentle),{t}=beat,boy=ch.root,hand=ch.bones['DEF-handR'];
    boy.position.set(x+beat.x,y,z+beat.z);
    boy.rotation.set(0,beat.yaw,0);
    pail.visible=true;
    bail.rotation.x=BAIL.fold*beat.fold;
    rest.set(x+PAIL.x,y+PAIL.y,z+PAIL.z);
    // The loop runs fore and aft in the hand and is square on once set down.
    pail.rotation.set(0,mix(beat.yaw-Math.PI/2,0,beat.lower),0);
    stoop(ch,beat.bend);
    mare.neck.rotation.x=mix(1.12,1.93,beat.sip)+(gentle?0:.042*Math.sin(5*t)*ease(t,3.75,4.1));
    mare.head.rotation.x=1.55-mare.neck.rotation.x;
    mare.head.rotation.y=-.09;
    mare.legs[0].rotation.x=-.3*beat.shift;
    pail.position.copy(rest);
    if(hand&&beat.hold>0){
      boy.updateWorldMatrix(true,true);
      turn.setFromAxisAngle(axis,beat.yaw);
      grasp.set(-.17,.53,.08).applyQuaternion(turn).add(boy.position);
      loop(offset,bail.rotation.x).applyQuaternion(pail.quaternion).add(rest);
      grasp.lerp(offset,beat.lower);
      wrist.copy(grasp);
      frame.multiplyQuaternions(turn,carryGrip);
      holdAt(ch,'R',wrist,frame,elbow.set(-.4,-.8,-.65).applyQuaternion(turn),beat.hold,.8);
      // Hang the pail from the solved palm until the straw takes its weight.
      if(beat.lower<1){
        palmWorld(hand,grasp);
        loop(offset,bail.rotation.x).applyQuaternion(pail.quaternion);
        pail.position.copy(grasp).sub(offset).lerp(rest,ease(beat.lower,.9,1));
      }
    }else if(!beat.saddle)fist(ch,'R',.24);
    if(beat.saddle){
      wrist.set(x-.33,y+.76+.11*beat.shift,z+.04);
      reach(ch,'R',wrist,beat.saddle,pole.set(-.35,-1,.45));
      fist(ch,'R',.24);
    }
    // She only notices it once the strap moves.
    burr.visible=beat.shift>0;
    burr.position.set(x-.27,y+.87,z+.04);
  }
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
  let leaned;
  const flat=gripFrame(.92,.07,-.38,0,1,0),cup=gripFrame(.2,.94,-.25,-1,0,0);
  return (shot,mare,ch,gentle,keeper)=>{
    for(const obj of props)obj.visible=false;
    // The idle horse owns pitch and yaw, so clear the shoulder lean here.
    if(leaned){leaned.rotation.z=0;leaned=null}
    if(!ch||!mare?.root.visible)return;
    if(shot?.action==='rideEnd'){
      const head=ch.bones['DEF-head'];
      if(head&&shot.whistle){
        head.updateWorldMatrix(true,false);
        wrist.set(.045,.092,.213).applyMatrix4(head.matrixWorld);
        holdAt(ch,'R',wrist,cup,pole.set(.35,-1,.67),shot.whistle,.44);
      }
      if(keeper&&shot.invite){
        wrist.copy(keeper.root.position);
        wrist.x-=.5;wrist.y+=.75;wrist.z+=.32;
        reach(keeper,'L',wrist,shot.invite,pole.set(.12,-1,.8));
      }
      return;
    }
    if(!shot?.rail)return;
    if(shot.meeting){
      // Keep the heading and hoof marks from the playable strokes.
      // At contact the neck breathes with the palm instead of the idle clock.
      mare.neck.rotation.x=mix(mare.neck.rotation.x,2.36*shot.muzzle+.022*shot.nuzzle,shot.palm);
      mare.head.rotation.y=-.06+.13*shot.palm+.043*shot.nuzzle;
      mare.ears[0].rotation.x+=.22*shot.palm;
      mare.eyes.scale.y*=1-.86*shot.nuzzle;
      if(shot.palm){
        mare.head.updateWorldMatrix(true,false);
        // Let her reach the outstretched hand, then follow her breath.
        wrist.set(-.04,-.092,.68).applyMatrix4(mare.head.matrixWorld);
        wrist.y=ch.root.position.y+.501-.016*shot.nuzzle;
        wrist.x=Math.min(wrist.x,ch.root.position.x+.168);
        wrist.z=Math.max(wrist.z,ch.root.position.z-.067);
        holdAt(ch,'R',wrist,flat,pole.set(-.34,-1,.56),shot.palm,0);
      }
      if(keeper&&shot.point){
        wrist.copy(keeper.root.position);
        wrist.x+=.18;wrist.y+=.92;wrist.z+=.64;
        reach(keeper,'L',wrist,shot.point,pole.set(-.48,-1,.3));
        fist(keeper,'L',.24-.16*shot.point);
      }
      return;
    }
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
    const palm=shot.action==='palm',hum=shot.action==='hum';
    if(!wash&&!drink&&!pick&&!palm&&!hum)return;
    const t=gentle?3.5:shot.elapsed;
    // mareTick resets the world mark before each performance.
    bed.position.copy(mare.root.position);
    mare.root.position.y+=.038;
    const {x,y,z}=mare.root.position;
    bed.visible=true;
    mare.root.rotation.y=0;
    const boy=ch.root;
    bail.rotation.x=BAIL.fold;
    pail.rotation.set(0,0,0);
    if(drink&&shot.drinkAt){
      carryDrink(shot,mare,ch,gentle,x,y,z);
      return;
    }
    // The water stays on the straw as we turn to the strap.
    if(pick&&shot.atStrap){
      pail.visible=true;
      pail.position.set(x+PAIL.x,y+PAIL.y,z+PAIL.z);
    }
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
      if(groom&&shot.familiar==='hum'&&!gentle){
        // Match the two stamps she learned before the ride.
        const tap=Math.sin(Math.PI*smooth(t,1.25,1.59))+Math.sin(Math.PI*smooth(t,2.01,2.35));
        mare.legs[0].rotation.x-=.52*tap;
        mare.lows[0].rotation.x+=.8*tap;
        mare.ears[1].rotation.x+=.38*tap;
      }
      const lean=groom&&shot.familiar==='palm'?(gentle?1:smooth(t,.18,1.28)):0;
      if(lean){
        leaned=mare.neck;
        leaned.rotation.z=.097*lean;
        mare.head.rotation.y-=.18*lean;
        mare.eyes.scale.y*=1-.76*(lean-smooth(t,1.56,2.36));
      }
      const height=(groom ? .36+.238*lower : .285+.313*lower)+.245*stroke;
      mare.neck.updateWorldMatrix(true,false);
      const coat=(v,h)=>v.set(-(.332-.184*h),h,.02+(h-.3)*.51).applyMatrix4(mare.neck.matrixWorld);
      if(lean){
        // Rest the free hand at the shoulder, below the strokes on her mane.
        wrist.set(x-.17-.04*(1-lean),y+.884,z+.48);
        holdAt(ch,'L',wrist,grip,pole.set(-.45,-1,-.5),gentle?1:smooth(t,.18,.88),0);
        fist(ch,'L',0);
      }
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
