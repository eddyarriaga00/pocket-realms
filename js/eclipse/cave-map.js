// Only chart a passage with dry footing and room on both sides of its lip.
// A gully in the erosion mask alone doesn't make a cave.
import {N,T,solidTile} from '../world.js';
import {inStream} from './ford.js';
import {objectHit} from '../footprints.js';

const surveys=new WeakMap(),empty=[];
export const caveEntrances=world=>surveys.get(world)||empty;

function clear(world,x,z){
  const i=Math.floor(x),j=Math.floor(z);
  if(i<1||j<1||i>=N-1||j>=N-1||solidTile(world.tiles[j*N+i]))return false;
  for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){
    for(const o of world.grid[b*N+a]){
      if((o.solid||(!o.cleared&&(o.type==='tree'||o.type==='rock')))&&objectHit(o,x*T,z*T,4,T))return false;
    }
  }
  return true;
}

export function approach(world,{m,n:[dx,dz]}){
  const x=m%N+.5,z=Math.floor(m/N)+.5;
  for(const step of [-1,-.5,0,.5])if(!clear(world,x+dx*step,z+dz*step))return 0;
  // Favour the dry side of the ford, and a clear run into the chamber.
  if(world.floor===1&&inStream(x+dx,z+dz,true))return 0;
  if(!clear(world,x+dx,z+dz))return 1;
  return clear(world,x-2*dx,z-2*dz)&&clear(world,x+2*dx,z+2*dz)?2.5:2;
}

export function surveyCaves(world,mouths){
  const pins=[];
  for(const e of mouths)if(e.main&&approach(world,e)){
    pins.push([e.m%N+.5,Math.floor(e.m/N)+.5]);
  }
  surveys.set(world,pins);
  return pins;
}
