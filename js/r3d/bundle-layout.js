// The first-winter keepsakes rest on a cloth outside the cottage.
// Offsets are from the child's feet; +z is the way he faces. Pure, for tests.
export const PLANK={top:.467,z:.224,width:.55,depth:.22};

// `grip` is half the width the two hands close on while the object still rests.
export const REST={
  bell:{x:-.17,y:PLANK.top+.063,z:PLANK.z,turn:[0,0,0],grip:.04},
  thread:{x:-.015,y:PLANK.top+.042,z:PLANK.z+.022,turn:[0,0,Math.PI/2],grip:.045},
  book:{x:.16,y:PLANK.top+.03,z:PLANK.z-.005,turn:[-Math.PI/2,0,0],grip:.072}
};

const ease=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};

// Hands find the object, raise it clear of its neighbours, then draw it in.
export function pickUp(t){
  return {hands:ease(t,0,.55),rise:ease(t,.55,1.15),draw:ease(t,.7,1.55)};
}

// One open hand passes over each object in turn, then comes to rest.
const TURNS=[['bell','R'],['thread','R'],['book','L']];
export function considering(t){
  if(!(t>=.35))return null;
  const i=Math.floor((t-.35)/1.1);
  if(i>=TURNS.length)return null;
  const u=t-.35-i*1.1,[kind,side]=TURNS[i];
  return {kind,side,weight:ease(u,0,.45)*(1-ease(u,.7,1.1))};
}

// He watches the plank, then looks up once the choice is safely in his hands.
export function bundleLook({bundle,elapsed,consider,from}){
  const reach=considering(bundle?from:consider);
  const seen=reach?REST[reach.kind].x*reach.weight:0;
  if(!bundle)return {x:seen,y:PLANK.top,z:PLANK.z};
  const item=REST[bundle],away=ease(elapsed,.55,1.55),up=ease(elapsed,2.1,3.55);
  return {x:(seen+(item.x-seen)*pickUp(elapsed).hands)*(1-away)||0,y:PLANK.top+(.48-PLANK.top)*away+.73*up,z:PLANK.z+(.54-PLANK.z)*away};
}
