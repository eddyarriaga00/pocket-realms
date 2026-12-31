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
  if(Math.abs(x-cottageSite.x)>1.8||z<cottageSite.front-.1||z>203.92)return 0;
  const u=Math.max(0,Math.min(1,(z-202.1)/1.82));
  return cottageSite.floor*(1-u*u*(3-2*u));
}
// Actors grow to the room's furniture over the first stride past the sill.
export function indoorScale(z){
  const u=Math.max(0,Math.min(1,(cottageSite.front-z)/1.4));
  return 1+.39*u*u*(3-2*u);
}
