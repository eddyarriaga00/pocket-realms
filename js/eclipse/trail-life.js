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

export const greetings={
  'Reed cutter': ['Hear that whistle? Wind through the cut reeds. Scared me silly my first morning.', 'Mind the wet end of this bundle. I just hauled it out.'],
  'Pass courier': ['Would you look at that. Dry boots. Which way did you come?', 'I carry the letters under my shirt when it rains. The ink runs before I do.'],
  'Net mender': ['Hold still a moment. There’s a kingfisher on the far post.', 'See this knot? My daughter tied it. Best one in the whole net.'],
  'Kiln porter': ['Warm your hands a minute. These bricks hold their heat all the way down the lane.', 'That grey on my sleeves washes out. The red clay never does.']
};

// Keep a fleeing animal in its home clearing and walk it back after the danger passes.
export function shyAnimal(entry,px,pz,dt,clear){
  const {pose,route}=entry, bird=route[1]==='pigeon';
  const x=pose.x+entry.ox,z=pose.z+entry.oz;
  const distance=Math.hypot(x-px,z-pz);
  if(distance<(bird?1.6:3))entry.alarm=1.8;
  else entry.alarm=Math.max(0,entry.alarm-dt);
  const fleeing=entry.alarm>0;
  const speed=fleeing?(bird?2.6:3.6):.65;
  const heading=fleeing?Math.atan2(x-px,z-pz):Math.atan2(-entry.ox,-entry.oz);
  const step=Math.min(dt,.08)*speed;
  const length=fleeing?step:Math.min(step,Math.hypot(entry.ox,entry.oz));
  if(length>.00001){
    for(const turn of [0,.8,-.8,1.5,-1.5]){
      const yaw=heading+turn;
      const ox=entry.ox+Math.sin(yaw)*length,oz=entry.oz+Math.cos(yaw)*length;
      if(Math.hypot(ox,oz)>9||!clear(pose.x+ox,pose.z+oz))continue;
      entry.ox=ox;entry.oz=oz;pose.yaw=yaw;break;
    }
  }
  pose.x+=entry.ox;pose.z+=entry.oz;
  return fleeing;
}
