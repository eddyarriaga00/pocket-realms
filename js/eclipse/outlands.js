// Tile-space plans are shared by movement, the survey and the renderer.
// Keep only footprints here. Meshes belong to the streaming renderer.
export const frontier=[358,111,481,358];
export const outposts=[
  {name:'Snowbell',x:408,z:134,roof:0x43546a,detail:'Slate roofs shelter a row of drying racks. The pass runs south between the houses.'},
  {name:'Reedbank',x:383,z:226,roof:0x695037,detail:'A fishing village above the western shallows. Nets hang from the beams even in winter.'},
  {name:'Kiln End',x:443,z:344,roof:0x744039,detail:'Red tiles mark the potters’ lane beyond the southern inlet.'},
  {name:'Ash Lodge',x:395,z:182,ruin:true,detail:'A burned lodge. Only the stone hearth and a few blackened rafters remain.'},
  {name:'Old Tollhouse',x:381,z:300,ruin:true,detail:'The toll road has disappeared beneath the grass. The gate still stands.'},
  {name:'Hollow Shrine',x:453,z:155,ruin:true,detail:'Walk through the split lintel. The offering shelf is bare.'}
];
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
