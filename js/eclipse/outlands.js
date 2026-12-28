// Tile-space plans are shared by movement, the survey and the renderer.
// Keep only footprints here. Meshes belong to the streaming renderer.
export const frontier=[358,111,481,358];
export const outposts=[
  {id:'bell',name:'Snowbell',x:408,z:134,roof:0x43546a,detail:'A bronze bell hangs under a slate roof. The pass runs south between the houses.'},
  {id:'boat',name:'Reedbank',x:383,z:226,roof:0x695037,detail:'Look for a fishing boat drawn up between the houses, above the western shallows.'},
  {id:'kiln',name:'Kiln End',x:443,z:344,roof:0x744039,detail:'Red tiles mark the potters’ lane. Look for the round kiln by the road.'},
  {id:'hearth',name:'Ash Lodge',x:395,z:182,ruin:true,detail:'A burned lodge. Two cups still sit on the blackened hearth.'},
  {id:'wheel',name:'Old Tollhouse',x:381,z:300,ruin:true,detail:'A cart lost a wheel at the gate. The toll road has vanished under the grass.'},
  {id:'shrine',name:'Hollow Shrine',x:453,z:155,ruin:true,detail:'Go under the red gate. Look for a stone fox among the paper prayers.'}
];
// Each lantern sits on an existing hearth/shelf or beside the village path.
// The lamp, interaction and collision queries all use this tile-space plan.
const streets=new Map();
const laneKey=(x,z)=>(x>>4)+32*(z>>4);
for(const s of outposts){
  s.light=s.ruin?{x:s.x,z:s.z-.7}:{x:s.x-1.88,z:s.z-.48};
  if(!s.ruin)s.stand={x:s.light.x,z:s.light.z,w:1,d:.6,h:s.id==='bell'?3.28:s.id==='kiln'?2:1.65};
  const r=s.ruin?4:10;
  for(let x=(s.x-r)>>4;x<=(s.x+r)>>4;x++)for(let z=(s.z-r)>>4;z<=(s.z+r)>>4;z++)streets.set(x+32*z,s);
}
export const nearbyStreet=(x,z)=>streets.get(laneKey(x,z));
export function wornGround(s,x,z){
  const u=Math.abs(x-s.x),v=Math.abs(z-s.z);
  if(s.ruin)return u<2.35&&v<1.91||u<.85&&v<2.82;
  if(v>9)return false;
  return u<.93||u<7.8&&(Math.abs(v-6)<2.05||v<2.08)&&u>2.65||
    Math.abs(x-s.light.x)<1.24&&Math.abs(z-s.light.z)<1.12;
}
const cells=new Map();
const key=(x,z)=>Math.floor(x/16)+32*Math.floor(z/16);
export const districts=[];
for(const site of outposts){
  const layout=site.ruin?[[0,0]]:[[-5,-6],[5,-6],[-6,0],[6,0],[-5,6],[5,6]];
  for(const [variant,[dx,dz]] of layout.entries()){
    const x=site.x+dx,z=site.z+dz,id=key(x,z);
    if(!cells.has(id)){
      const cell={x:Math.floor(x/16)*16+8,z:Math.floor(z/16)*16+8,plots:[]};
      cells.set(id,cell);districts.push(cell);
    }
    // Ruins have a walkable south opening and a broken east wall.
    const walls=site.ruin?[[0,-1.65,2.25,.15],[-2.1,0,.15,1.65],[2.1,-1,.15,.65],
      [-1.55,1.65,.7,.15],[1.55,1.65,.7,.15],[0,-1.1,.68,.4]]:[[0,0,2.24,1.86]];
    cells.get(id).plots.push({x,z,site,walls,variant});
  }
}
export function outlandHit(x,z,r){
  if(x<370||x>463||z<121||z>356)return false;
  const stand=nearbyStreet(x,z)?.stand;
  if(stand&&Math.abs(x-stand.x)<stand.w+r&&Math.abs(z-stand.z)<stand.d+r)return true;
  for(let i=Math.floor((x-r-2.3)/16);i<=Math.floor((x+r+2.3)/16);i++)
    for(let j=Math.floor((z-r-2)/16);j<=Math.floor((z+r+2)/16);j++){
      const cell=cells.get(i+32*j);
      if(cell)for(const plot of cell.plots)for(const [u,v,w,d] of plot.walls)
        if(Math.abs(x-plot.x-u)<w+r&&Math.abs(z-plot.z-v)<d+r)return true;
    }
  return false;
}
export function clearPlot(x,z){
  if(x<370||x>463||z<121||z>356)return false;
  for(const s of outposts)if(Math.abs(x-s.x)<(s.ruin?4:10)&&Math.abs(z-s.z)<(s.ruin?4:10))return true;
  return false;
}
export function outlandClutter(o){
  return (o.type==='tree'||o.type==='rock'||o.type==='bush')&&clearPlot(o.x/16,o.y/16);
}
