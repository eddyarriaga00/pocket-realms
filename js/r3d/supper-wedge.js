// The stool answer: Elias's folded paper and the short leg it settles.
// Every frame is a function of the page clock, so reloads and skips hold.
import * as T from 'three';
import {workshop} from './handcraft.js';
import {gripFrame,holdAt,foldLeg} from './pose.js';
import {palmWorld} from './grip.js';

const pass=gripFrame(.67,.02,.74,0,1,0),crease=gripFrame(.75,-.33,.56,0,-1,0);
const receive=gripFrame(-.65,.24,-.72,0,-1,0),place=gripFrame(-.44,-.88,.14,0,-1,0);
const test=gripFrame(.55,-.2,.8,0,-1,0),grip=new T.Quaternion();

const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
// Room x/z. The morning spot is clear of the table from the dawn camera.
export const STOOL={supper:[6.35,5.15],morning:[3,7.45]};
export const SHORT_LEG=[.13,-.12],GAP=.035;
const DROP=GAP/.176; // tilt about the two level feet beside the short leg
const axis=new T.Vector3(.13,0,.12).normalize();
const from=new T.Vector3(),to=new T.Vector3(),at=new T.Vector3(),pole=new T.Vector3(),aim=new T.Vector3();
const path=new T.Vector3(),bend=new T.Vector3();

function makeStool(){
  const {place,rod,finish}=workshop();
  for(const x of [-.13,.13])for(const z of [-.12,.12])
    rod([x,x===SHORT_LEG[0]&&z===SHORT_LEG[1]?GAP:0,z],[x*.88,.32,z*.88],.02,0x6b3921);
  place(new T.BoxGeometry(.34,.05,.32),0x8e5229,0,.335,0);
  return finish('Rocking supper stool');
}
function makeWedge(){
  const {place,rod,finish}=workshop();
  const profile=new T.Shape();
  profile.moveTo(-.035,0);profile.lineTo(.085,0);profile.lineTo(.085,.008);
  profile.lineTo(.02,GAP);profile.lineTo(-.035,GAP);profile.closePath();
  place(new T.ExtrudeGeometry(profile,{depth:.075,bevelEnabled:false}),0xf3e2b8,0,0,-.0375);
  for(const y of [.012,.024])rod([-.035,y,.039],[.047,y,.039],.0025,0xa98552);
  rod([.085,.009,-.038],[.02,GAP+.001,.038],.0025,0xa98552);
  return finish('Folded paper wedge');
}
function props(room){
  if(!room.wedge){
    room.wedge={stool:makeStool(),paper:makeWedge()};
    room.g.add(room.wedge.stool,room.wedge.paper);
  }
  return room.wedge;
}
// Where the paper rests once it is under the short leg.
function underLeg([x,z],out){return out.set(x+SHORT_LEG[0],0,z+SHORT_LEG[1])}

export function restWedge(room,place){
  if(!place){
    if(room.wedge)room.wedge.stool.visible=room.wedge.paper.visible=false;
    return;
  }
  const {stool,paper}=props(room),spot=STOOL[place];
  stool.visible=paper.visible=true;
  stool.position.set(spot[0],0,spot[1]);stool.quaternion.identity();
  underLeg(spot,paper.position);
  paper.rotation.set(0,0,0);paper.scale.set(1,1,1);
}

export function performWedge(shot,room,person,P,look,keeperActor,dt,tile){
  const {x,y,z}=room.g.position,t=shot.elapsed;
  restWedge(room,'supper');
  const {stool,paper}=room.wedge,spot=STOOL.supper;
  const play=(actor,x0,z0,yaw,pose)=>person(actor,actor===P?look:actor.look,
    (x+x0)*tile,(z+z0)*tile,yaw,dt,{house:true,always:true,still:true,snap:40,
      unarmedScene:true,weapon:'fist',...pose});

  const fold=smooth(t,.08,.55),offer=smooth(t,.55,1.15),release=smooth(t,1.35,1.8);
  const take=smooth(t,.75,1.25),carry=smooth(t,1.35,2.1);
  const turn=smooth(t,1.4,1.75),kneel=smooth(t,1.5,1.95);
  const settled=smooth(t,2.08,2.24),press=smooth(t,2.24,2.55);
  const rock=Math.sin(Math.PI*2*smooth(t,2.5,3.5))*press;

  const keeper=play(keeperActor,5.42,4.02,.785,{height:keeperActor.height,
    pitch:.1+.14*offer*(1-release),talk:t<1.6,
    look:aim.set(x+6.12+.23*turn,y+.95-.6*kneel,z+4.72+.3*turn)}).ch;
  const yaw=mix(3.927,1.15,turn),lean=carry*(1-press);
  const hero=play(P,6.12-.10*kneel-.13*lean,4.72-.033*kneel-.046*lean,yaw,{kneel,pitch:.09+.29*kneel+.76*lean+.09*rock,
    look:aim.set(x+5.42,y+1.18,z+4.02).lerp(bend.set(x+6.48,y+.12,z+5.03),turn)});
  const knee=hero.ch.bones['DEF-shinR'];
  if(kneel&&knee){
    // The child's torso tips forward. Keep the shins level on the rug.
    grip.setFromAxisAngle(aim.set(0,1,0),yaw);
    for(const side of ['L','R']){
      if(hero.ch.bones['DEF-foot'+side])foldLeg(hero.ch,side,grip,true,kneel);
    }
    knee.updateWorldMatrix(true,false);
    hero.ch.root.position.y+=kneel*(y+.056-knee.matrixWorld.elements[13]);
  }

  // Folded in both hands, then held out over the corner of the table.
  at.set(x+5.61,y+.92,z+4.19).lerp(to.set(x+5.78,y+.95,z+4.36),offer);
  holdAt(keeper,'L',at,pass,pole.set(.8,-1,0),1-release,.35);
  palmWorld(keeper.bones['DEF-handL'],from);
  from.y+=.005;
  holdAt(keeper,'R',at.copy(from).add(pole.set(-.045,.02,.01)),crease,pole.set(-.8,-1,0),1-offer,.36);
  underLeg(spot,to).add(room.g.position);
  // One target from Elias's hand, round the knee to the leg, then onto the
  // seat. Press toward the corner that dropped, then away from it.
  if(take){
    path.copy(from).add(pole.set(.064,.028,.018));
    bend.set(x+6.62,y+.62,z+4.68);
    path.lerp(bend,carry).lerp(bend.lerp(aim.copy(to).add(pole.set(.05,.04,0)),carry),carry);
    path.lerp(at.set(x+spot[0]+.05*rock,y+.355,z+spot[1]-.047*rock),press);
    pole.set(.7,-1,-.3).lerp(aim.set(.7,-.5,-.3),carry).lerp(aim.set(.8,-.4,0),press);
    grip.copy(receive).slerp(place,carry).slerp(test,press);
    holdAt(hero.ch,'R',path,grip,pole,take,.42-.26*press);
  }
  const passed=smooth(t,1.25,1.4);
  if(passed){
    palmWorld(hero.ch.bones['DEF-handR'],at);
    at.add(aim.set(-.064,-.028,-.018).lerp(pole.set(-.045,-.035,0),carry));
    from.lerp(at,passed);
  }
  from.lerp(to,settled*settled);
  paper.position.copy(from).sub(room.g.position);
  paper.scale.set(1,.2+.8*fold,1.8-.8*fold);
  stool.quaternion.setFromAxisAngle(axis,-DROP*(1-settled));
  return hero;
}
