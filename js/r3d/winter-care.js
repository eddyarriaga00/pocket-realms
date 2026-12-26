// Leo's fever. Each page can be the first frame after a reload, so both
// blocking and props are functions of the current line and its own clock.
import * as T from 'three';
import {careProp} from './handcraft.js';
import {reach,fist} from './pose.js';

const smooth=T.MathUtils.smoothstep;
const wrist=new T.Vector3(),pole=new T.Vector3(),aim=new T.Vector3(),from=new T.Vector3(),to=new T.Vector3();
// Room x/z, target height in rig units, yaw, tilt, wide and portrait distance.
const views={
  cloth:[3.1,2.17,1.46,.31,.14,1.83,1.91],
  joke:[2.94,2.32,1.5,.63,.12,1.49,1.54],
  remedy:[7,2.68,1.74,-.25,.07,1.96,2.62],
  spoon:[3.14,2.38,1.51,-.01,.11,2.12,2.13],
  crust:[7.02,6.54,1.47,.02,.16,2.68,3.81]
};
export function frameCare(shot,room,aspect,gentle){
  const [x,z,y,yaw,pitch,wide,tall]=views[shot.id];
  const push=gentle?0:smooth(shot.elapsed,0,3.4);
  const narrow=smooth(1/aspect,.8,1.5);
  shot.at.x=room.x+x;shot.at.y=room.y+z;
  shot.y=y+.025*(1-narrow);
  shot.pitch=pitch;shot.yaw=yaw+.05*push;
  shot.dist=wide+(tall-wide)*narrow-.12*push;
  shot.rim=shot.id==='crust'?3.48:shot.id==='remedy'?1.25:shot.id==='spoon'?1.69:.74;
}

function propAt(room,kind,point){
  const cache=room.care||(room.care={});
  if(!cache[kind]){
    cache[kind]=careProp(kind);
    room.g.add(cache[kind]);
  }
  const m=room.careProp=cache[kind];
  m.visible=true;
  m.position.copy(point).sub(room.g.position);
  return m;
}

export function performCare(shot,room,person,P,look,cast,dt,tile,gentle){
  const {x,y,z}=room.g.position;
  const {id,wrongBell}=shot;
  const wait=wrongBell ? .86 : .17;
  const t=gentle?(id==='crust' ? .5 : id==='spoon'?wait+1.8:1.62):shot.elapsed;
  const play=(actor,x0,z0,yaw,pose)=>person(actor,actor===P?look:actor.look,
    (x+x0)*tile,(z+z0)*tile,yaw,dt,{house:true,always:true,still:true,snap:40,
      height:actor===P?1:actor.height,unarmedScene:true,weapon:'fist',...pose});
  if(id==='remedy'){
    const offer=smooth(t,.56,1.53),take=smooth(t,1.03,1.81);
    const mum=play(cast.Elena,6.57,2.56,1.02,{talk:!gentle&&t<4.4,
      pitch:.055*offer,look:aim.set(x+7.47,y+1.43,z+2.88)}).ch;
    const hero=play(P,7.48,2.79,-1.72,{pitch:.07*take,
      look:aim.set(x+6.57+.4*take,y+1.45-.36*take,z+2.56)});
    wrist.set(x+6.81+.21*offer,y+1.185+.083*Math.sin(Math.PI*offer),z+2.69);
    reach(mum,'R',wrist,1,pole.set(-.7,-.94,.33));
    mum.bones['DEF-handR'].getWorldPosition(from);
    from.x+=.055;from.y+=.045;
    propAt(room,id,from);
    reach(hero.ch,'L',wrist.copy(from).add(pole.set(.05,-.1,.02)),take,pole.set(.65,-1,.26));
    fist(mum,'R',.61);
    return hero;
  }
  if(!room.footstool){
    room.footstool=careProp('stool');
    room.g.add(room.footstool);
  }
  const breakfast=id==='crust';
  room.footstool.position.set(breakfast?7:3.21,0,breakfast?6.08:2.13);
  room.footstool.visible=true;
  if(id==='crust'){
    const wind=smooth(t,.12,.62),throwing=smooth(t,.62,.92),hit=smooth(t,.91,1.42);
    const flinch=hit*(1-smooth(t,1.6,2.21)),laugh=smooth(t,1.45,2.46);
    const boy=play(cast.Leo,6.08,6.48,1.18,{roll:.12*(wind-throwing),talk:!gentle&&t>1.46&&t<2.36,
      look:aim.set(x+8.03,y+1.46,z+6.5)}).ch;
    const girl=play(cast.Lily,7,6.44-.27*laugh,.5,{seated:laugh,alt:-.128*laugh,pitch:.16*laugh,roll:-.075*laugh,
      talk:!gentle&&t>1.61&&t<3.3,look:aim.set(x+7.98,y+1.27,z+6.53)}).ch;
    const hero=play(P,7.97,6.54,-1.39,{roll:.14*flinch,pitch:.14*flinch,
      look:aim.set(x+6.08,y+1.01,z+6.45)});
    wrist.set(x+6.24-.24*wind+.48*throwing,y+.71+.37*wind-.15*throwing,z+6.67);
    reach(boy,'R',wrist,1-smooth(t,1.5,2.1),pole.set(-.6,-.34,.72));
    boy.bones['DEF-handR'].getWorldPosition(from);
    hero.ch.bones['DEF-head'].getWorldPosition(to);
    to.y+=.08;to.z+=.067;to.x-=.075;
    const drop=smooth(t,1.42,1.91);
    from.lerp(to,hit);from.y+=.42*Math.sin(hit*Math.PI)-.7*drop;
    from.x-=.2*drop;from.z+=.44*drop;
    if(drop<1)propAt(room,id,from).rotation.z=hit*5.5+drop*2;
    reach(hero.ch,'L',to,flinch,pole.set(.3,-.44,1));
    girl.bones['DEF-head'].getWorldPosition(to);
    reach(girl,'R',to.add(pole.set(-.027,.009,.12)),laugh,pole.set(-.48,-1,.2));
    return hero;
  }
  const dose=id==='spoon',joke=id==='joke';
  const press=smooth(t,.25,1.23)*(1-smooth(t,2.43,3.19));
  const feed=dose?smooth(t,.65+wait,1.53+wait)*(1-smooth(t,2.18+wait,2.98+wait)):0;
  const boy=play(cast.Leo,2.84,2.35,1.15,{alt:.21,seated:true,pitch:.08-.043*feed,
    talk:!gentle&&(joke?t<3.55:dose&&t>2.6+wait&&t<3.62+wait),
    look:aim.set(x+3.63,y+(joke?1.37:1.17),z+(joke?3.15:2.51))}).ch;
  const girl=play(cast.Lily,3.21,2.13,-.78,{alt:.33,pitch:.048+.04*press,
    talk:!gentle&&!joke&&t<2.6,look:aim.set(x+2.84,y+1.15,z+2.37)}).ch;
  const hero=play(P,dose?3.63:4.26,dose?2.42:2.79,dose?-1.54:-2.08,{pitch:dose ? .14+.03*feed : .09,
    look:aim.set(x+2.85,y+1.1,z+2.35)});
  boy.bones['DEF-head'].getWorldPosition(to);
  if(dose){
    const stop=wrongBell?smooth(t,.12,.44)*(1-smooth(t,.72,1.2)):0;
    wrist.set(x+3.33,y+.99+.09*stop,z+2.5).lerp(from.copy(to).add(pole.set(.245,.007,.12)),feed);
    reach(hero.ch,'L',wrist,1,pole.set(.52,-1,.46));
    hero.ch.bones['DEF-handL'].getWorldPosition(from);
    const spoon=propAt(room,id,from);
    spoon.rotation.set(0,2.83,-.13+.17*feed);
    fist(hero.ch,'L',.58);
    reach(girl,'L',from,stop,pole.set(.78,-1,-.37));
  }else if(!joke){
    wrist.set(x+3.16,y+.94,z+2.3).lerp(from.copy(to).add(pole.set(.136,.116,.056)),press);
    reach(girl,'L',wrist,1,pole.set(.8,-.72,.5));
    girl.bones['DEF-handL'].getWorldPosition(from);
    from.x-=.034;
    propAt(room,id,from).rotation.set(.16,1.06,.09);
  }else{
    const hush=smooth(t,1.27,1.68)*(1-smooth(t,2.12,2.73));
    reach(boy,'R',to.add(pole.set(.087,-.066,.12)),hush,pole.set(.06,-.9,.4));
  }
  return hero;
}
