// The painted Lost Forest trails, as walking costs. Coordinates are in tiles.
import {N} from '../world.js';
import {trailX,approach,forestHit} from './forest.js';
import {deerPath,rockHit} from './ridge.js';
import {inStream,ford} from './ford.js';
import {PATH,cedarHit} from './hunt.js';
import {stations} from './winter.js';

const sample=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n));
const lane=sample(48,t=>{const z=201.9+16.75*t;return [trailX(z),z]});
export const bridleway=[[trailX(204),204],[444,deerPath(444)],
  ...sample(112,t=>{const x=444+28*t;return [x,deerPath(x)+.13*Math.sin(t*112*.22)]}).slice(1)];
export const trails=[
  [...lane,[440.5,221],[440.5,227.6],...PATH.slice(0,-1).reverse()],
  ...Object.values(stations).map(([x,z])=>sample(12,t=>approach(x,z,t))),
  // The open ground past the hitching rail joins the lane to the bridleway.
  bridleway
];
export const trailBox=[426,196,479,289];
const TRAIL=.35,WADE=8;

// Each trail tile remembers the nearest point of its centre line.
const centre=new Map();
for(const line of trails)for(let n=1;n<line.length;n++){
  const [ax,ay]=line[n-1],[bx,by]=line[n],dx=bx-ax,dy=by-ay;
  for(let j=Math.floor(Math.min(ay,by))-1;j<=Math.max(ay,by)+1;j++)
    for(let i=Math.floor(Math.min(ax,bx))-1;i<=Math.max(ax,bx)+1;i++){
      const u=Math.max(0,Math.min(1,((i+.5-ax)*dx+(j+.5-ay)*dy)/(dx*dx+dy*dy||1)));
      const x=ax+dx*u,y=ay+dy*u,d=Math.hypot(i+.5-x,j+.5-y);
      const key=j*N+i,old=centre.get(key);
      if(d<=.5001&&(!old||d<old[2]))centre.set(key,[x,y,d]);
    }
}
export const trailPoint=(i,j)=>centre.get(j*N+i);

let held,heldKey;
// One overlay per collision state. A new object tells the GPS to plan again.
export function forestTrails(mode,f,{chased=false,extra,annex=null,version=''}={}){
  if(!f?.campaign||(mode!=='Walk'&&mode!=='Ride'&&mode!=='Skate'))return null;
  // Horses cannot ford during the story; feet can, though the deck is better.
  const dry=mode==='Ride'&&!f.done&&!f.away;
  const fallen=!chased&&cedarHit(f,441.6+.4,245.9-1.15,0);
  // Identity matters: another save or rebuilt scenery needs its own closures.
  const key=[f,dry,fallen,annex,...[version].flat()];
  if(held&&key.length===heldKey.length&&key.every((v,i)=>v===heldKey[i]))return held;
  heldKey=key;
  const hit=(x,z,r)=>forestHit(x,z,r)||rockHit(x,z,r)||fallen&&cedarHit(f,x,z,r)||!!extra?.(x,z,r);
  return held={box:trailBox,annex,weight:TRAIL,point:trailPoint,hit,
    cost(i,j,base){
      const x=i+.5,z=j+.5;
      if(!base||hit(x,z,.3))return 0;
      if(centre.has(j*N+i))return TRAIL;
      if(inStream(x,z,false)&&Math.abs(x-ford.x)>1.15)return dry?0:WADE;
      return base;
    }};
}
