import {forms} from './boxing.js';

// Contact landmarks in the four authored sword poses. The school demos,
// player and defenders use the same frame of each arc.
export const cutContact=[.46,.42,.505,.55];
const clamp=x=>Math.min(1,Math.max(0,x));

// Transient simulation state. Nothing here belongs to a save. The fixed
// clock also drives the rig, including the frame held during an impact.
export function stroke(p,weapon,form,cut,ring=null){
  const hands=weapon==='fist',paired=weapon==='twin',heavy=cut===2||form==='rise'||form==='over';
  const target=hands?forms[form][2]:cutContact[cut];
  const skill=p.stats.footwork;
  const trained=skill?.xp>=18;
  const light=trained&&skill.school!=='bolt'&&p.moving;
  const tired=clamp((25-(p.stam??100))/25);
  // The first footfall takes 70 ms. Never test a distant foe before the
  // closing step finishes, even at the fastest moving jab.
  const load=hands?forms[form][1]*target*.79:paired?(heavy?.122:.084):heavy?.165:.114;
  const contact=Math.max(.07,load*(light?.86:1)*(1+.22*tired));
  const recovery=hands?(heavy?.17:.124):paired?.152:heavy?.29:.21;
  return {weapon,form,cut,ring,angle:p.angle,heavy,target,contact,
    recovery:recovery*(1+.28*tired)*(light?.89:1),age:0,u:.001,result:null};
}

// One edge crossing per swing, even if the display dropped a frame.
// A block checks and reverses the arm. A whiff commits the shoulder further
// through the arc. A solid blow follows through from the contact frame.
export function advanceStroke(s,dt){
  s.age+=dt;
  if(s.weapon==='twin'&&!s.ring&&!s.charged){
    const before=s.contact+.05;
    // The short blade arrives three simulation ticks after the long one.
    // Mirror the actual tick of impact, including the rounding to 60 Hz.
    const t=s.age-(s.secondAt??before);
    s.leftU=t<=0?s.target*clamp(1+t/s.contact):
      s.target+(1-s.target)*clamp(t/Math.max(.05,s.recovery-.05));
  }
  if(!s.result){
    s.u=Math.min(1,s.age/s.contact)*s.target;
    if(s.age+1e-8<s.contact)return false;
    if(s.leftU!=null)s.secondAt=s.age+.05;
    s.result='miss';
    return true;
  }
  const held=s.result==='block',miss=s.result==='miss';
  const t=clamp((s.age-s.contact)/(s.recovery*(held?.88:miss?1.12:1)));
  s.u=held?s.target*(1-t)*(1-t):s.target+(1-s.target)*t;
  s.done=t>=1;
  return false;
}

export function registerContact(s,result,crit=false){
  if(s.result==='hit'&&result!=='hit')return;
  if(s.result==='break'&&result==='block')return;
  s.result=result;
  if(crit)s.crit=true;
}

export function impact(s){
  if(s.result==='miss'||!s.result)return null;
  const steel=s.weapon!=='fist',big=s.heavy||s.crit;
  if(s.result==='block')return {sound:steel?'bladeBind':'guardCatch',stop:.03,kick:0,buzz:5};
  if(s.result==='break')return {sound:'shatter',stop:.09,kick:.21,buzz:16};
  const flow=s.flow||0;
  return {sound:steel?big?'edgeHeavy':'edgeBite':big?'bodyBlow':'gloveHit',
    stop:(big?.069:steel?.043:.025)+flow*.006,kick:(big?.19:steel?.095:.05)+flow*.02,
    buzz:(big?15:7)+flow*3};
}
