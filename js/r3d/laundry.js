import * as T from 'three';
import {laundryProp,bedsideProp,workshop} from './handcraft.js';
import {gripFrame,holdAt,plant} from './pose.js';

// Mark all grips in the prop's local frame. Reconstruct even the receiving
// hand on a direct load, without depending on a previous actor or pose.
export function makeLaundry(parent,person,{Leo,Amelia,Elena,Patient},ground,TS){
  const group=new T.Group(),props={};
  group.name='First delivery';
  parent.add(group);
  const left=gripFrame(.8,-.51,.17,0,1,0),right=gripFrame(-.8,-.51,.17,0,1,0);
  const show=gripFrame(-.73,-.48,.28,0,-1,0),base=gripFrame(.78,.29,-.15,0,1,0);
  const push=gripFrame(.86,-.34,-.33,0,-1,0),pull=gripFrame(-.86,-.34,-.33,0,-1,0);
  const target=new T.Vector3(),pole=new T.Vector3(),gaze=new T.Vector3();
  function prop(key,x,y,z,roll=0){
    let mesh=props[key];
    if(!mesh){
      if(key==='water'){
        mesh=new T.Mesh(new T.CylinderGeometry(.013,.009,1,7),new T.MeshBasicMaterial({color:0x9ad4e0}));
      }else if(key==='pool'){
        mesh=new T.Mesh(new T.CircleGeometry(1,18).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x62979c}));
      }else if(key==='flame'){
        mesh=new T.Mesh(new T.SphereGeometry(.014,7,6),new T.MeshBasicMaterial({color:0xffd382}));
      }else mesh=key==='cot'||key==='cup'||key==='quilt'||key==='tray'?bedsideProp(key):laundryProp(key);
      group.add(mesh);props[key]=mesh;
    }
    mesh.visible=true;mesh.position.set(x,y,z);mesh.rotation.set(0,0,roll);
    return mesh;
  }
  function grip(ch,side,obj,x,y,z,frame,weight,curl=.65){
    target.set(x,y,z).applyQuaternion(obj.quaternion).add(obj.position);
    holdAt(ch,side,target,frame,pole.set(ch.root.position.x<obj.position.x?-.34:.34,-1,side==='R'?.61:-.61),weight,curl);
  }
  const pourGrip=gripFrame(.8,-.28,-.24,0,0,-1),support=gripFrame(.8,-.28,.24,0,0,1);
  const near=gripFrame(-.65,-.34,-.32,0,0,-1),far=gripFrame(-.65,-.34,.32,0,0,1);
  const lip=new T.Vector3(),rim=new T.Vector3(),tipFrame=new T.Quaternion(),up=new T.Vector3(0,1,0);
  function bedside(s,P,pl,dt,y){
    const {x,z,tip,lower,sip,tilt,sit,turn}=s,watch=s.beat==='watch';
    prop('cot',x,y-.086,z).material.color.setHex(watch?0xba9284:0xffffff);
    const child=watch?person(Patient,Patient.look,(x+.507)*TS,z*TS,-Math.PI/2,dt,{
      always:true,still:true,snap:40,height:Patient.height,pitch:-1.48,alt:.391}).ch:person(Patient,Patient.look,(x+.324)*TS,z*TS,-1.36,dt,{
      always:true,still:true,snap:40,seated:true,height:Patient.height,alt:.106,
      pitch:.059-.05*sip-.031*tilt,talk:s.talk,
      look:gaze.set(x-.23,y+.87-.18*sip,z+.1)}).ch;
    const me=person(P,pl,(x-.32)*TS,(z+.11)*TS,watch?.74-1.22*turn:1.6,dt,{
      always:true,still:true,snap:40,seated:true,alt:-.065,unarmedScene:true,weapon:'fist',
      pitch:watch?.073-.064*turn:.095+.068*tip-.08*lower,
      look:gaze.set(x+(watch?.34-.88*turn:.08+.24*lower),y+.603+.265*(watch?turn:lower),z+(watch?.18*turn:.07))});
    if(watch){
      const mum=person(Elena,Elena.look,(x-.722)*TS,(z+.035+.09*(1-sit))*TS,.75,dt,{
        height:Elena.height,always:true,still:true,snap:40,seated:sit,alt:-.091*sit,
        pitch:.046+.14*Math.sin(Math.PI*sit),talk:s.talk,
        look:gaze.set(x+.38-.7*turn,y+.84,z+.09)}).ch;
      me.ch.bones['DEF-upper_armR'].localToWorld(target.set(0,-.013,0));
      holdAt(mum,'L',target,left,pole.set(-.18,-1,-.31),turn,.16);
      child.setEyes?.(true);
      prop('quilt',x+.61,y+.348,z).scale.set(.84,.87+.018*s.breath,1);
      prop('tray',x+.68,y+.362,z+.527);
      prop('jug',x+.568,y+.48,z+.527);
      prop('cup',x+.735,y+.416,z+.559);
      prop('flame',x+.867,y+.589,z+.527).scale.y=1.7;
      return me;
    }
    // Keep the rim on the lower lip as the child tips the cup, even
    // when a blink or a change in gaze moves his head during the sip.
    child.face.localToWorld(lip.set(0,1.83,.183));
    const cup=prop('cup',x+.116,y+.563,z+.052,-.38*tilt);
    rim.set(.058,.054,-.02).applyQuaternion(cup.quaternion);
    cup.position.lerp(lip.sub(rim),sip);
    grip(child,'L',cup,0,.003,.056,near,1,.49);
    grip(child,'R',cup,0,.003,-.056,far,1,.49);
    if(s.fill>0){
      const pool=prop('pool',0,0,0);
      pool.position.copy(cup.position);pool.position.y+=-.039+.077*s.fill-.036*tilt;
      pool.scale.setScalar(.038+.014*s.fill);
    }
    const jug=prop('jug',x-.079+.081*tip-.07*lower,y+.554+.141*tip-.064*lower,z+.052+.05*lower);
    jug.rotation.set(0,Math.PI/2,-1.32*tip,'ZYX');
    grip(me.ch,'R',jug,-.127,0,0,tipFrame.setFromAxisAngle(up.set(0,0,1),-.64*tip).multiply(pourGrip),1);
    grip(me.ch,'L',jug,.127,0,0,tipFrame.setFromAxisAngle(up,-.64*tip).multiply(support),1);
    if(s.pour>0){
      lip.set(0,.106,.059).applyQuaternion(jug.quaternion).add(jug.position);
      rim.copy(cup.position);rim.y+=.019;
      const water=prop('water',0,0,0);
      water.position.lerpVectors(lip,rim,.5);
      water.scale.set(.6*s.pour,lip.distanceTo(rim),.6*s.pour);
      water.quaternion.setFromUnitVectors(up.set(0,1,0),lip.sub(rim).normalize());
    }
    return me;
  }
  // Bend at the knees instead of sliding the boots below the paving.
  function planted(ch,y,bend){
    const root=ch.root,side=Math.sign(root.rotation.y);
    for(const leg of ['R','L']){
      target.set(root.position.x+side*.026,y+.046,root.position.z+(leg==='R'?1:-1)*side*.064);
      plant(ch,leg,target,bend,pole.set(side,-.17,.26));
    }
  }
  group.play=(s,P,pl,dt)=>{
    group.visible=true;
    for(const mesh of group.children)mesh.visible=false;
    const {x,z,beat,reach,lift,settle,weight,accept,release,stroke}=s;
    const y=ground(x*TS,z*TS);
    if(s.bedside)return bedside(s,P,pl,dt,y);
    const basket=beat==='basket',sort=beat==='stitches',delivery=beat==='deliver';
    const pump=beat==='pump',share=beat==='share';
    const actor=delivery?Elena:s.well?Leo:Amelia;
    const space=pump?.306:share?.308:beat==='pitcher'?.31:.36;
    const angle=pump?1.92:share?1.33-.21*reach:1.29;
    const bend=share?(1-lift)*reach:0;
    const bow=share?.046+.198*bend:pump?.046+.12*stroke:basket?.19-.17*lift:.095-.077*settle;
    const me=person(P,pl,(x-space)*TS,z*TS,angle,dt,{
      always:true,still:true,snap:40,unarmedScene:true,weapon:'fist',pitch:bow,
      alt:-.135*bend,look:gaze.set(x+space*settle,y+.53+(delivery?.49:.23)*settle,z)});
    const friend=person(actor,actor.look,(x+space)*TS,z*TS,-angle,dt,{
      always:true,still:true,snap:40,height:actor.height,talk:s.talk,pitch:bow+(delivery?.136:basket?.083*(1-lift):0),
      alt:-.082*bend,look:gaze.set(x-space*settle,y+.5+.31*settle,z)}).ch;
    if(basket||sort||delivery){
      const rise=basket?lift:1;
      const tray=prop('basket',x+(delivery?.113*release:0),y+.516+.056*rise+.025*weight+(delivery?.084*release:0),z+.064,.047*weight);
      const take=basket?reach:1;
      grip(me.ch,'R',tray,-.19,0,0,left,delivery?1-release:take);
      grip(friend,'L',tray,.19,0,0,right,1);
      const display=sort?lift:delivery?.54*settle:0;
      const cloth=prop('cloth',tray.position.x+.074*display,tray.position.y-.01+.171*display,z+.058+.017*display,.12*display);
      cloth.rotation.x=.44*display;
      if(sort||delivery)grip(friend,'R',cloth,.089,.007,-.045,show,reach,.26);
      if(delivery)grip(me.ch,'L',tray,-.145,-.071,-.075,base,1-release,.28);
    }else if(pump){
      prop('pump',x,y,z-.231);
      prop('jug',x,y+.301,z+.079);
      const lever=prop('lever',x,y+.628,z-.231);
      lever.rotation.x=-.13+.57*stroke;
      grip(me.ch,'R',lever,-.15,0,.23,push,1);
      grip(friend,'L',lever,.15,0,.23,pull,reach);
      if(s.flow>0){
        const water=prop('water',x,y+.457-.027*s.flow,z+.079);
        water.scale.set(1,.054*s.flow,1);
      }
    }else{
      // Draw the pitcher clear of the spout before lifting it.
      if(share){
        if(bend>0){planted(me.ch,y,bend);planted(friend,y,bend)}
        prop('pump',x,y,z-.231);
        prop('lever',x,y+.628,z-.231).rotation.x=-.13+.94*reach;
      }
      const jug=share?
        prop('jug',x,y+.301+.265*lift-.014*weight,z+.079+.121*s.withdraw-.038*settle,.038*weight):
        prop('jug',x+.048-.093*release,y+.555+.046*lift-.034*weight,z+.055,.085*weight);
      grip(me.ch,'R',jug,-.127,0,0,left,reach);
      grip(friend,'L',jug,.127,0,0,right,share?reach:1-release);
      if(!share)grip(me.ch,'L',jug,-.028,-.125,-.031,base,accept,.2);
    }
    return me;
  };
  return group;
}

// Keep the full jug level through turns. The rig supplies the heading
// and both palms are solved after the walking clip, in the same frame.
export function walkingPitcher(scene){
  const jug=laundryProp('jug');
  jug.name='Water for the infirmary';
  jug.material.userData.keepOpaque=true;
  scene.add(jug);
  const right=gripFrame(.47,-.25,.85,1,0,0),left=gripFrame(-.47,-.25,.85,-1,0,0);
  const q=new T.Quaternion(),point=new T.Vector3(),pole=new T.Vector3();
  const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3();
  function hand(ch,side,sign,frame){
    const rot=jug.quaternion;
    point.set(sign*.127,0,0).applyQuaternion(rot).add(jug.position);
    pole.set(sign*.62,-1,-.14).applyQuaternion(rot);
    holdAt(ch,side,point,q.multiplyQuaternions(rot,frame),pole,1,.68);
  }
  return {jug,carry(ch,calm){
    jug.visible=ch.root.visible;
    jug.quaternion.setFromAxisAngle(up,ch.root.rotation.y);
    const step=calm?0:.008*Math.sin((ch.stridePhase||0)*4*Math.PI);
    ch.bones['DEF-upper_armR'].getWorldPosition(a);
    ch.bones['DEF-upper_armL'].getWorldPosition(b);
    jug.position.set(0,-.106+step,.175).applyQuaternion(jug.quaternion).add(a.lerp(b,.5));
    hand(ch,'R',-1,right);
    hand(ch,'L',1,left);
  }};
}

// The same load on the street. One handle each while the pair walk together.
// Otherwise Amelia keeps it, hugged against her with a hand under each side:
// the handles are too far apart for one child to take both.
export function walkingBasket(scene){
  const basket=laundryProp('basket');
  // A carried prop crosses the lens-to-hero line as Amelia passes behind.
  basket.material.userData.keepOpaque=true;
  basket.scale.setScalar(1.89);basket.visible=false;
  scene.add(basket);
  const solo={L:gripFrame(-.47,-.25,.85,-1,0,0),R:gripFrame(.47,-.25,.85,1,0,0)};
  const held=gripFrame(.8,-.51,0,0,1,0),sides=['L','R'];
  const rel=new T.Vector3(),at=new T.Vector3(),aim=new T.Vector3(),point=new T.Vector3();
  const pole=new T.Vector3(),frame=new T.Quaternion(),turn=new T.Quaternion();
  const up=new T.Vector3(0,1,0);
  let share=0,last=-1;
  // Fingers point from the carrier toward the basket, elbow down and out.
  function handle(ch,side,dx,dz,weight){
    frame.setFromAxisAngle(up,Math.atan2(-dz,dx)).multiply(held);
    holdAt(ch,side,point,frame,pole.set(-dx,-2,-dz),weight,.65);
  }
  return {basket,carry(sister,hero,dt,tick,calm){
    basket.visible=sister.root.visible;
    if(!basket.visible)return;
    const fresh=last!==tick-1;last=tick;
    const a=sister.root.position,yaw=sister.root.rotation.y;
    if(hero)rel.subVectors(hero.root.position,a).multiplyScalar(.5);
    else if(fresh)rel.set(0,0,0);
    const want=hero?1:0;
    share=fresh?want:share+(want-share)*Math.min(1,dt*6);
    // Finish the blend. Otherwise the released hand keeps solving IK for a
    // nearly zero weight every frame after the first interruption.
    if(Math.abs(want-share)<.001)share=want;
    const step=calm?0:.008*Math.sin((sister.stridePhase||0)*4*Math.PI);
    at.set(Math.sin(yaw)*.43,.77,Math.cos(yaw)*.43).add(a);
    aim.copy(a).add(rel);aim.y+=.62;
    // Slightly ahead of the hips, clear of the walking arm swing.
    if(hero){
      aim.x+=.05*Math.sin(hero.root.rotation.y);
      aim.z+=.05*Math.cos(hero.root.rotation.y);
    }
    at.lerp(aim,share);at.y+=step;
    basket.position.copy(at);
    // The two handles are alike, so take the shorter half turn between carries.
    const across=rel.x||rel.z?Math.atan2(rel.z,-rel.x):yaw;
    const swing=across-yaw;
    basket.rotation.y=yaw+(swing-Math.PI*Math.round(swing/Math.PI))*share;
    // Amelia's hand nearest the child moves to the handle; the other lets go.
    const inner=rel.x*Math.cos(yaw)-rel.z*Math.sin(yaw)>0?'L':'R';
    turn.setFromAxisAngle(up,yaw);
    const d=Math.hypot(rel.x,rel.z)||1,dx=rel.x/d,dz=rel.z/d;
    for(const side of sides){
      const near=side===inner?share:0,weight=side===inner?1:1-share;
      if(weight<=0)continue;
      point.set(side==='L'?.24:-.24,-.15,-.21).applyQuaternion(turn).add(at);
      aim.set(-dx*.359,0,-dz*.359).add(at);
      point.lerp(aim,near);
      if(near>.5)handle(sister,side,dx,dz,1);
      else holdAt(sister,side,point,frame.multiplyQuaternions(turn,solo[side]),
        pole.set(side==='L'?.6:-.6,-1,-.14).applyQuaternion(turn),weight,.5);
    }
    if(!hero)return;
    const turnHero=hero.root.rotation.y;
    const side=rel.x*Math.cos(turnHero)-rel.z*Math.sin(turnHero)>0?'R':'L';
    point.set(dx*.359,0,dz*.359).add(at);
    handle(hero,side,-dx,-dz,share);
  }};
}

// A walker's delivery: one basket in both hands, or resting on a stand at
// either end of the route. The goods ride in it the whole way.
export function deliveryBasket(scene,kind){
  const basket=laundryProp('basket');
  basket.scale.setScalar(.9);
  const goods=workshop();
  function add(geo,color,x,y,z,rx=0,rz=0){
    goods.place(geo.rotateZ(rz).rotateX(rx),color,x,y,z);
  }
  if(kind==='groceries'){
    for(const z of [-.05,.035])add(new T.CapsuleGeometry(.036,.13,4,8),0xc98d4a,-.035,0,z,0,Math.PI/2);
    for(const [x,z] of [[.075,-.045],[.092,.025],[.055,.06]])add(new T.SphereGeometry(.036,9,7),0xb4483c,x,0,z);
    for(const x of [.015,.065])add(new T.ConeGeometry(.034,.13,7),0x5d8a45,x,.035,-.072,-.5,-.25);
  }else{
    for(const [x,y] of [[-.052,-.012],[-.047,.012]])add(new T.TorusGeometry(.064,.017,7,18),0xc7ad7a,x,y,.005,Math.PI/2);
    for(const z of [-.055,0,.055])add(new T.CylinderGeometry(.022,.022,.07,9),0x8d6038,.072,0,z,0,Math.PI/2);
  }
  basket.add(goods.finish(kind));
  const wood=workshop();
  wood.place(new T.BoxGeometry(.44,.05,.36),0x60351f,0,-.025,0);
  for(const x of [-.18,.18])for(const z of [-.14,.14])
    wood.place(new T.BoxGeometry(.055,1,.055),0x60351f,x,-.55,z);
  const stand=wood.finish('Basket stand'),stands=[stand,stand.clone()];
  for(const table of stands){table.visible=false;scene.add(table)}
  basket.visible=false;scene.add(basket);
  const point=new T.Vector3(),pole=new T.Vector3(),frame=new T.Quaternion(),turn=new T.Quaternion();
  const up=new T.Vector3(0,1,0),grips={L:gripFrame(0,-.35,.94,-1,0,0),R:gripFrame(0,-.35,.94,1,0,0)};
  // Height of the basket's middle above the ground when it sits on a stand.
  const rest=.62,foot=.162;
  function hide(){basket.visible=stands[0].visible=stands[1].visible=false}
  return {basket,stands,hide,show(ch,spots,load,ground){
    spots.forEach((spot,i)=>{
      const stand=stands[i];
      stand.visible=true;stand.rotation.y=spot.yaw;
      stand.position.set(spot.x,ground(spot.x,spot.z)+rest-foot,spot.z);
    });
    basket.visible=true;
    const held=load.held,end=spots[load.at==='start'?0:1];
    if(!ch||!held){
      basket.position.set(end.x,ground(end.x,end.z)+rest,end.z);basket.rotation.y=end.yaw;
      return;
    }
    const r=ch.root,yaw=r.rotation.y;
    const s=r.scale.y;
    point.set(r.position.x+Math.sin(yaw)*.39*s,r.position.y+1.05*s,r.position.z+Math.cos(yaw)*.39*s);
    basket.position.set(end.x,ground(end.x,end.z)+rest,end.z).lerp(point,held);
    const swing=Math.atan2(Math.sin(yaw-end.yaw),Math.cos(yaw-end.yaw));
    basket.rotation.y=end.yaw+swing*held;
    turn.setFromAxisAngle(up,basket.rotation.y);
    // Hands stay on the handles until it is down, then let go.
    const grip=Math.min(1,held*4);
    for(const side of ['L','R']){
      const sign=side==='L'?1:-1;
      point.set(sign*.171,0,0).applyQuaternion(turn).add(basket.position);
      holdAt(ch,side,point,frame.multiplyQuaternions(turn,grips[side]),
        pole.set(sign*.7,-1,-.4).applyQuaternion(turn),grip,.7);
    }
  }};
}

// The first load, indoors. One handle each: reach on the page, lift on the tap.
// Room x/z for both pairs of boots. The basket rests between them.
export const linenMarks={x:4.95,z:7,side:.68,rest:.34,lift:.48};
const smooth=T.MathUtils.smoothstep;
const handle=new T.Vector3(),elbow=new T.Vector3(),sole=new T.Vector3(),knee=new T.Vector3();
const up=new T.Vector3(0,1,0),side3=new T.Vector3(),aim=new T.Vector3(),flat=new T.Quaternion(),tipped=new T.Quaternion();
const west=gripFrame(.8,-.51,.17,0,1,0),east=gripFrame(-.8,-.51,.17,0,1,0);
// One set of pose options each, rewritten in place every frame.
const stand=sign=>({sign,side:sign<0?'R':'L',frame:sign<0?west:east,
  pose:{house:true,always:true,still:true,snap:40,height:1,unarmedScene:true,weapon:'fist',
    talk:false,pitch:0,alt:0,look:new T.Vector3()}});
const sister=stand(-1),child=stand(1),legs=['R','L'];
export const LINEN_WALK=.8,LINEN_STRIDE=.6;
function carry(mark,actor,look,room,basket,person,dt,tile,reach,lift,talk,walk=1){
  const {sign,side,frame,pose}=mark,m=linenMarks,bend=reach*(1-lift);
  const away=LINEN_STRIDE*(1-smooth(walk,0,1));
  const {x,y,z}=room.g.position,u=x+m.x+sign*m.side,v=z+m.z-away;
  // Walk in facing the boards, then turn to the other handle.
  const moving=walk<1;
  pose.still=!moving;pose.jog=moving?LINEN_STRIDE*6*walk*(1-walk)/LINEN_WALK/.64*.8/(sign<0?actor.height:1)/1.39:0;
  pose.height=sign<0?actor.height:1;pose.talk=talk;
  pose.pitch=.27*bend+.09*reach;pose.alt=-.39*bend;
  pose.look.set(x+m.x-sign*.5*lift,y+.62+.55*lift,v+.1*lift);
  const me=person(actor,look,u*tile,v*tile,-sign*1.29*smooth(walk,.65,1),dt,pose);
  const root=me.ch.root,face=-sign;
  // Squat at the knees. The boots stay flat where they stood upright.
  if(bend>0){
    for(const leg of legs){
      const foot=me.ch.bones['DEF-foot'+leg];
      root.worldToLocal(foot.getWorldPosition(sole)).multiply(root.scale).applyAxisAngle(up,root.rotation.y).add(root.position);
      sole.y+=.39*bend;
      foot.getWorldQuaternion(flat).premultiply(tipped.setFromAxisAngle(side3.set(Math.cos(root.rotation.y),0,-Math.sin(root.rotation.y)),-root.rotation.x));
      // A child's scaled leg lands off the mark. Further passes take up the error.
      aim.copy(sole);
      for(let i=0;i<4;i++){
        plant(me.ch,leg,aim,1,knee.set(-face*.1,-.17,leg==='R'?face:-face));
        // plant already refreshed the foot matrix. Only the next pass needs the error.
        if(i<3)aim.add(sole).sub(knee.setFromMatrixPosition(foot.matrixWorld));
      }
      foot.quaternion.copy(foot.parent.getWorldQuaternion(tipped).invert().multiply(flat)).normalize();
      foot.updateWorldMatrix(false,true);
    }
  }
  basket.localToWorld(handle.set(sign*.19,0,0));
  holdAt(me.ch,side,handle,frame,elbow.set(sign*.34,-1,side==='R'?.61:-.61),reach,.65);
  return me;
}
export function performLinen(shot,room,person,P,look,cast,dt,tile,gentle){
  const beat=shot.linen,taken=beat.take?.visibleTime||0;
  beat.t+=dt;
  const start=beat.walk&&!gentle?LINEN_WALK:0;
  // An early tap hurries the last steps. It never jumps them.
  const walk=start?Math.min(1,Math.max(beat.t/start,beat.take?taken/.3:0)):1;
  if(beat.take&&walk<1)beat.t=Math.max(beat.t,walk*start);
  const reach=gentle?1:Math.max(smooth(beat.t-start,.15,.95),smooth(taken,0,.3));
  const lift=!beat.take?0:gentle?1:smooth(taken,.3,1.33);
  const m=linenMarks,basket=room.g.userData.linenBasket;
  basket.position.set(m.x,m.rest+m.lift*lift,m.z);
  carry(sister,cast.Amelia,cast.Amelia.look,room,basket,person,dt,tile,reach,lift,!gentle&&!beat.take&&beat.t<3.5,walk);
  return carry(child,P,look,room,basket,person,dt,tile,reach,lift,false,walk);
}
