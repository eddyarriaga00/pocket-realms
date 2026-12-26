// Scholarship night. Positions are relative to the washhouse, with the two
// rows of three facing each other. A checkpoint can open on any line.
import * as T from 'three';
import {supperNote} from './college-action.js';
import {supperProp} from './handcraft.js';
import {reach,fist} from './pose.js';

const smooth=T.MathUtils.smoothstep,pi=Math.PI;
const aim=new T.Vector3(),wrist=new T.Vector3(),pole=new T.Vector3(),grip=new T.Vector3();
// Target x, z, height, yaw, tilt and distance in each aspect.
const views={
  flip:[6.39,4.18,1.58,.13,.4,1.62,1.84],
  leo:[6.68,4.21,1.49,-.14,.57,1.48,1.62],
  elena:[6.32,5.95,1.66,2.97,.23,1.8,2.1],
  daniel:[7.91,5.94,1.68,-2.94,.21,1.69,1.92],
  boots:[6.19,4.19,1.54,-.29,.31,1.62,1.76],
  watch:[7,4.74,1.21,.028,.37,3.36,4.31],
  sign:[6.56,5.56,1.1,.08,1.04,1.02,1.08]
};
export function frameSupper(shot,room,aspect,gentle){
  const {id}=shot;
  const [x,z,y,yaw,pitch,wide,tall]=views[id];
  const push=gentle?0:smooth(shot.elapsed,.1,3.7);
  const narrow=smooth(1/aspect,.8,1.5);
  const reveal=id==='flip'?(gentle?1:smooth(shot.elapsed,1.53,3.4)):0;
  shot.at.x=room.x+x+.05*reveal;
  shot.at.y=room.y+z+.31*reveal+.075*(1-narrow)*(id==='leo'||id==='flip'?1:-1);
  shot.y=y-.11*(1-narrow)-.24*reveal;
  shot.pitch=pitch+.64*reveal;shot.yaw=yaw+.04*push;
  shot.dist=wide+(tall-wide)*narrow-.1*push-(.47+.23*narrow)*reveal;
  shot.rim=id==='sign' ? .2 : 1.14-.85*reveal;
  // The ends of the table sit outside the narrower portrait gate.
  // Split the frame between the speaker and the person receiving the gift.
  if(id==='elena'||id==='daniel'){
    const side=id==='elena'?1:-1;
    shot.at.x=room.x+7-side*(.56-.075*push);
    shot.at.y=room.y+5.96;
    shot.y=1.54-.09*(1-narrow);
    shot.dist=1.95+.64*narrow-.12*push;
    shot.yaw=side*(2.99+.055*push);
    shot.pitch=.28;
  }else if(id==='leo'||id==='boots'||id==='flip'){
    shot.at.x-=.15*narrow;
    shot.dist+=.33*narrow;
    shot.y-=.075*narrow;
    if(id==='boots')shot.yaw+=.29;
  }else if(id==='watch'){
    // Look past the player's shoulder to Leo's tapping hand.
    shot.at.x+=.12;
    shot.at.y-=.21;
    shot.yaw=-.41;
    shot.pitch=.42;
    shot.dist+=.56*narrow;
  }
  if(id==='sign'){
    const pass=gentle?1:smooth(shot.elapsed,0,.94);
    shot.at.y-=.56*(1-pass);
    shot.dist+=.49*(1-pass);
  }
}

export function performSupper(shot,room,person,P,look,cast,dt,tile,gentle){
  const {x,y,z}=room.g.position;
  const {id,family,visits}=shot,t=gentle?3.8:shot.elapsed;
  const signing=id==='sign',giving=id==='elena',packing=id==='daniel',boots=id==='boots';
  const props=room.supperProps??={};
  for(const key in props)props[key].visible=false;
  function prop(key,u,h,v){
    let m=props[key];
    if(!m){m=props[key]=supperProp(key);room.g.add(m)}
    m.position.set(u,h,v);m.visible=true;
    m.rotation.set(0,0,0);
    return m;
  }
  const letter=room.note??=supperNote(room.g,null,null,family);
  const flip=id==='flip'?smooth(t,.5,2.15):1;
  const arc=flip===1?0:Math.sin(pi*flip);
  // Follow the letter along the clear strip between the bowls. Keep the
  // bag, ink and bowl contents in place on cuts and direct page restores.
  const pass=signing?smooth(t,0,.94):0;
  const cx=6.44+.09*pass,cz=4.47+1.09*pass;
  letter.scale.setScalar(1.19);
  // Turn about the corner nearest Lily. The centre of the paper moves
  // toward her wrist while the sheet is upright, then falls away flat.
  letter.position.set(cx-.146*arc,.855+.18*arc,cz-.014*arc);
  letter.rotation.set(-pi/2,flip*pi,0,'XYZ');
  const later=id==='watch'||boots||signing;
  if(packing||later)prop('satchel',7.63,.844,5.52).rotation.y=pi-.61;
  if((packing||later)&&!visits.broth)prop('dumpling',6.94,.956,5.57);
  if(signing)prop('ink',6.83,.84,5.11);
  else if(family==='accept'&&id!=='leo')prop('ink',id==='flip'?6.76:6.702,.842,id==='flip'?4.29:4.404);
  const focus=views[id];
  function seat(actor,u,v,a,speaks,lean=0){
    const child=actor===cast.Lily||actor===cast.Leo;
    const exchange=giving?cast.Elena:packing?cast.Daniel:null;
    if(exchange&&(actor===exchange||actor===P)&&t>(giving?1.74:2.12)){
      const turn=smooth(t,giving?1.74:2.12,3.14),side=giving?-1:1;
      aim.set(x+7+(actor===P?1.06*side:0),y+1.24,z+6.1);
      a+=side*(actor===P?-1:1)*turn*.34;
    }
    else if(packing&&(actor===cast.Daniel||actor===P))aim.set(x+7.73,y+1,z+5.57);
    else if(giving&&(actor===cast.Elena||actor===P))aim.set(x+6.4,y+1.11,z+5.74);
    else if(id==='flip'||id==='leo'||signing)aim.set(x+cx,y+.9,z+cz);
    else if(speaks)aim.set(x+7,y+1.21,z+6.14);
    else aim.set(x+focus[0],y+1.18,z+focus[1]);
    return person(actor,actor===P?look:actor.look,(x+u)*tile,(z+v)*tile,a,dt,
      {house:true,always:true,still:true,snap:40,height:actor===P?1:actor.height,
        unarmedScene:true,weapon:'fist',seated:!child,alt:child ? .282 : -.111,
        talk:speaks&&!gentle&&t<3.7,pitch:lean,look:aim});
  }
  const lily=seat(cast.Lily,6.091,4.09,.53,boots||id==='flip',.12*arc).ch;
  const leo=seat(cast.Leo,6.855,4.09,-.32,id==='leo'||id==='watch',id==='leo' ? .14 : 0).ch;
  seat(cast.Amelia,8.07,3.94,-.46,false);
  const elena=seat(cast.Elena,5.94,6.12,2.66,giving,.09).ch;
  const daniel=seat(cast.Daniel,8.07,6.12,-2.91,packing,.095).ch;
  const hero=seat(P,7,6.14,-2.86,false,signing ? .18 : .04);
  function take(ch,side,u,h,v,weight=1){
    wrist.set(x+u,y+h,z+v);
    reach(ch,side,wrist,weight,pole.set(0,-1,v<5?-.32:.32));
    ch.bones['DEF-hand'+side].getWorldPosition(grip).sub(room.g.position);
    return grip;
  }
  if(id==='flip'){
    take(lily,'L',cx-.149,.882+.164*arc,cz-.132,1-smooth(t,1.43,1.92));
  }else if(id==='leo'){
    const slideIn=smooth(t,.1,.94),point=slideIn*(1-smooth(t,2.74,3.57));
    const offer=family==='time',slide=family==='accept';
    const u=slide?6.76-.058*slideIn:6.63,v=4.29+(slide ? .114 : .04)*slideIn;
    if(slide)prop('ink',u,.842,v);
    const hand=take(leo,'R',u,.911+(offer ? .15 : .05)*point,v,point);
    if(offer){
      prop('pen',hand.x,hand.y,hand.z).rotation.z=.93;
      fist(leo,'R',.67);
    }
  }else if(giving){
    const lift=smooth(t,.18,1.34)*(1-smooth(t,1.88,3.24)),taste=!!visits.broth;
    const u=taste?6.23+.022*lift:6.27+.335*lift;
    const hand=take(elena,'R',u,1.015+(taste ? .162*lift : .12*Math.sin(pi*lift)),5.68+(taste ? .166*lift : 0));
    const spoon=prop('spoon',hand.x,hand.y,hand.z);
    spoon.rotation.y=taste?pi:0;
    fist(elena,'R',.61);
    if(!taste){
      const drop=smooth(t,1.36,1.64);
      prop('dumpling',T.MathUtils.lerp(hand.x+.174,6.94,drop),T.MathUtils.lerp(hand.y+.042,.956,drop),T.MathUtils.lerp(hand.z,5.57,drop));
      spoon.rotation.z=-.34*drop;
    }
  }else if(packing){
    const check=smooth(t,.14,.92)*(1-smooth(t,2.05,2.85));
    take(daniel,'L',7.78,.971,5.53,check);
    fist(daniel,'L',check*.55);
  }else if(boots){
    const shake=.052*Math.sin(t*16)*smooth(t,0,.34)*(1-smooth(t,.92,1.11));
    const hand=take(lily,'L',6.41,1.056+shake,4.275);
    prop('boots',hand.x-.08,hand.y,hand.z).rotation.z=-.24;
    take(lily,'R',hand.x-.18,hand.y,hand.z);
    const fall=smooth(t,.94,1.32),roll=smooth(t,1.32,1.84);
    if(fall)prop('coin',hand.x+.1*fall+.03*roll,T.MathUtils.lerp(hand.y,.868,fall)-.015*roll,hand.z+.3*fall+.09*roll).rotation.x=(1-roll)*1.2;
  }else if(id==='watch'){
    const tap=visits.watch&&t<1.9?Math.pow(Math.sin(pi*smooth(t,.28,1.9)*3),2):0;
    take(leo,'L',7.24,.89+.088*tap,4.31);
  }else if(signing){
    const lower=smooth(t,.86,1.95);
    const hand=take(hero.ch,'L',6.73,.951+.166*(1-lower),5.74);
    prop('pen',hand.x-.072,hand.y+.034,hand.z+.042).rotation.z=-.34;
    fist(hero.ch,'L',.7);
  }
  return hero;
}
