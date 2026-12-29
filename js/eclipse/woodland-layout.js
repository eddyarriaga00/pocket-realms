// Coordinates in tiles. Keep the actual road clear for escorts, the cart and the chase.
import {woodSites,woodWorld} from './woodland.js';
import {walkPoint} from './meadow-layout.js';
const {yard,bend,camp}=woodSites;
export const roadStumps=[[437.1,240.45],[444.2,229.8],[438.1,227.66],[438.1,222],[442.57,214.29],[435.74,211.32],[436.34,201.36]];
export const woodPaths=[
  [[440.34,207.48],[439.55,206.45],[437.27,206.68],[yard.x,206.53]],
  [[440.44,220.56],[438.56,220.5],[437.49,219.52],[bend.x,219.83]],
  [[441.58,234.12],[443.5,235.85],[445.15,235.07],[camp.x,234.96]]
];
export const woodBounds=[
  {name:'rack',x:yard.x,z:yard.z-.21,w:1.16,d:.58,h:1.94},
  {x:bend.x,z:bend.z-.31,w:1.46,d:.34,h:1.04,rail:true},
  {x:camp.x,z:camp.z-.55,w:1.39,d:.98,h:1.67},
  {name:'block',x:yard.x-1.57,z:yard.z+.245,w:.29,d:.29,h:.57},
  {x:yard.x-2.72,z:yard.z-.52,w:.067,d:.067,h:2.28},
  {x:camp.x+1.56,z:camp.z+.99,w:.38,d:.38,h:.46},
  {x:bend.x-1.27,z:bend.z-.26,w:.15,d:.15,h:1.7},
  {x:bend.x+1.42,z:bend.z-.32,w:.38,d:.36,h:1.7},
  {name:'herbs',x:yard.x-2.2,z:yard.z+.245,w:.38,d:1,h:.5}
];
const paths=new Map();
for(const walk of woodPaths)for(let i=0;i<=24;i++){
  const pt=walkPoint(walk,i/24);
  for(let x=Math.floor(pt[0]-.54);x<=pt[0]+.54;x++)
    for(let z=Math.floor(pt[1]-.54);z<=pt[1]+.54;z++){
      const k=x+512*z;
      if(!paths.has(k))paths.set(k,[]);
      paths.get(k).push(pt);
    }
}
export function woodSolid(x,z,r,open=false){
  if(x<432||x>450||z<202||z>236)return false;
  for(let i=0;i<woodBounds.length;i++){
    const b=woodBounds[i];
    if(open&&b.rail)continue; // The rail has dropped. Only the posts remain solid.
    if(Math.abs(z-b.z)<b.d+r&&Math.abs(x-b.x)<b.w+r)return true;
  }
  return false;
}
export function woodPath(x,z,r=.42){
  if(x<432||x>450||z<202||z>236)return false;
  if(woodSolid(x,z,.29))return true;
  const points=paths.get(Math.floor(x)+512*Math.floor(z));
  if(points)for(let i=0;i<points.length;i++){
    const p=points[i];
    if((x-p[0])**2+(z-p[1])**2<r*r)return true;
  }
  return false;
}
export function woodClutter(o){
  if(o.x<432*16||o.x>450*16||o.y<202*16||o.y>236*16)return false;
  const tree=o.type==='tree';
  if(!tree&&o.type!=='rock'&&o.type!=='bush')return false;
  const x=o.x/16,z=o.y/16;
  // The story already keeps the bridge clear. Keep the same corridor
  // when a detour releases the story camera and its scenery filters.
  if(Math.abs(x-440.5)<(z>=220.9&&z<=227.1?1.85:tree?1.49:.98))return true;
  return woodSolid(x,z,tree?1.45:.48)||woodPath(x,z,.53);
}
// Trade is possible along the short stretch between the cottage
// and the south bank. Never despawn pursuers or cancel an existing fight.
export function quietVerge(f,x,z){
  if(x<432||x>450||z<201||z>239||!f?.away||!woodWorld(f))return false;
  return Math.abs(x-440.7)<4.2||woodSolid(x,z,3.6);
}
