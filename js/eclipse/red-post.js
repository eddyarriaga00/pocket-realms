import {stroke,registerContact} from './contact.js';
import {practice} from './forest.js';

// The post has a square collision base (12.32 pixels with the hero).
// Plant beside the nearest face so even a diagonal approach can reach
// the straw. At 13 pixels the child rig reaches it with all three cuts.
const bladeReach=13,contactReach=14;
export const humNotes=['lilyNote1','lilyNote2','lilyNote3'];

export const morningPractice=f=>!!(practice(f)&&f.step===5&&f.age===12&&f.edition===1&&
  f.dawn&&!f.away&&f.mode!=='hardcore');

// One tap, one stroke. The closing step lasts exactly as long as the wind-up.
export function postStroke(p,f,post){
  const s=stroke(p,'blade','',Math.min(2,f.cuts||0));
  const dx=post.x-p.x,dy=post.y-p.y,side=Math.abs(dx)>Math.abs(dy);
  const inset=(v,n)=>Math.sign(v)*Math.min(n,Math.abs(v));
  const x=inset(dx,side?bladeReach:2),y=inset(dy,side?2:bladeReach);
  s.dx=dx-x;s.dy=dy-y;
  s.angle=Math.atan2(y,x);
  s.step=Math.hypot(s.dx,s.dy);
  // Let a full stride take longer than a planted swing, within the
  // original attack cooldown. Only the wind-up changes.
  s.contact=Math.max(s.contact,Math.min(.22,.076+s.step*.006));
  s.practice=f;s.post=post;
  return s;
}

export const canStrike=(s,p,f)=>s.practice===f&&morningPractice(f)&&s.cut===(f.cuts||0)&&
  Math.hypot(s.post.x-p.x,s.post.y-p.y)<=contactReach;

// Count on contact, never on the tap. An interrupted wind-up saves nothing.
export function strikePost(s,p,f){
  if(!canStrike(s,p,f))return 0;
  f.cuts=(f.cuts||0)+1;
  registerContact(s,'hit');
  return f.cuts;
}
