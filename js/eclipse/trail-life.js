// Routes follow the open trail and the centre lanes between outpost houses.
// Distances are tiles, speeds are tiles per second.
export const trailLife=[
  ['Reed cutter','person',440.05,204.2,440.08,214.7,.78,3,2],
  ['Pass courier','person',408,128,408,140,1.08,4,5],
  ['Net mender','person',383,221,383,231,.72,5,3],
  ['Kiln porter','person',443,340,443,349,.83,3,6],
  ['Forest stag','deer',442.4,211.7,443.1,215.8,.62,6],
  ['Trail hound','dog',440.9,204.5,441,213.6,1.04,3],
  ['Boathouse cat','cat',382,223,382,229,.57,6],
  ['Kiln dove','pigeon',442.1,343,443.7,345,.42,4],
  ['Pass dove','pigeon',409.2,133,409.8,136,.47,3]
];

export function patrol(route,time,pose){
  const [, ,x,z,endX,endZ,speed,pause]=route;
  const dx=endX-x,dz=endZ-z,travel=Math.hypot(dx,dz)/speed;
  const leg=travel+pause,phase=time%(2*leg),back=phase>=leg;
  const elapsed=back?phase-leg:phase;
  const progress=Math.min(1,elapsed/travel);
  const u=back?1-progress:progress;
  pose.x=x+dx*u;
  pose.z=z+dz*u;
  pose.resting=elapsed>=travel;
  pose.yaw=Math.atan2(back?-dx:dx,back?-dz:dz);
}
