// Elias's room stands where it is walked into. Room-local tiles map to the
// forest by one origin, so story offsets keep their meaning. The authored
// shell (5.1 x 3.4 units) is stretched around the 14 x 10 room.
export const cottageSite={
  x:440.5, z:196, halfW:7.3, halfD:5.2,
  origin:{x:433.5,z:191.2},
  scale:{x:2.86,y:1.45,z:3.06},
  floor:.87, front:201.2
};
export const toForest=(lx,lz)=>({x:cottageSite.origin.x+lx,z:cottageSite.origin.z+lz});
export const inCottage=(x,z,r=0)=>
  Math.abs(x-cottageSite.x)<cottageSite.halfW+r&&Math.abs(z-cottageSite.z)<cottageSite.halfD+r;
// Older saves may stand where the larger cottage now is. Put them on the step.
export const legacySpot=(x,z)=>inCottage(x,z)?
  {x:Math.max(439.9,Math.min(441.1,x)),z:cottageSite.front+.7}:null;
// Height of the porch treads above the clearing, 0 away from the door.
export function porchRise(x,z){
  if(z<cottageSite.front-.1||z>203.92)return 0;
  // Stones flare towards the lane. Blend off the sides instead of
  // standing on empty air beside the smaller steps.
  const width=.89+.18*ease(202.1,203.55,z);
  const support=1-ease(width-.04,width+.2,Math.abs(x-cottageSite.x));
  const u=Math.max(0,Math.min(1,(z-202.1)/1.82));
  return cottageSite.floor*support*(1-u*u*(3-2*u));
}
// Actors grow to the room's furniture over the first stride past the sill.
export function indoorScale(z){
  const u=Math.max(0,Math.min(1,(cottageSite.front-z)/1.4));
  return 1+.39*u*u*(3-2*u);
}
const ease=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
// The fitted porch stones, in house units: the drawing and the boots share them.
export const porchStones={z:1.993,depth:.119,hw:.31,flare:.022};
// Height of the stone or mat under a boot, measured from the floor. Null off the porch.
export function porchTread(x,z){
  const {z:first,depth,hw,flare}=porchStones,{scale}=cottageSite;
  const local=(z-cottageSite.z)/scale.z,dx=Math.abs(x-cottageSite.x),i=Math.floor((local-first)/depth);
  if(local<1.7||i>3)return null;
  if(i<0)return dx<.325*scale.x?0:null;
  if(dx>(hw+i*flare)*scale.x)return null;
  return porchRise(cottageSite.x,cottageSite.z+(first+(i+.5)*depth)*scale.z)-cottageSite.floor;
}
// How far the lens lines up with the aperture. Only someone in its lane and
// heading in or out is led; walking past the porch keeps the player's view.
export function doorPull(x,z,angle,supper=false){
  const depth=cottageSite.front-z;
  // The supper exchange starts two steps before the door. Settle into
  // one shot there, including while the child turns to listen to Elias.
  const approach=supper?ease(-5,-2.2,depth):ease(-2.4,-.9,depth)*ease(.75,.95,Math.abs(Math.sin(angle)));
  return (1-ease(.55,1.15,Math.abs(x-cottageSite.x)))*approach*(1-ease(1,2.6,depth));
}
// Someone still in the frame: an open door must not swing shut through them.
export const inDoorFrame=(x,z)=>
  Math.abs(x-cottageSite.x)<1&&z>cottageSite.front-1.7&&z<cottageSite.front+.75;
