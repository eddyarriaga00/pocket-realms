// Apply after seeded generation. Keep every object index, world coordinate of
// player builds, cache key and ward boundary identical across old and new saves.
import {T,N} from '../world.js';

const square={gate:[-66,-66],bell:[73,-68],shrine:[0,-70],qboard:[89,43]};
function move(w,o,dx,dy){
  const cell=()=>Math.floor(o.y/T)*N+Math.floor(o.x/T);
  const old=w.grid[cell()],index=old.indexOf(o);
  if(index>=0)old.splice(index,1);
  o.x=w.spawn.x+dx;
  o.y=w.spawn.y+dy;
  const k=cell();
  if(!w.grid[k].length)w.grid[k]=[];
  w.grid[k].push(o);
}

export function settleOutpost(w,f){
  if(!f?.campaign||!w.town||w.town.trails)return w;
  // Village markets survive the old city teardown even in the Lost Forest.
  // Retire their traffic props without reindexing harvest or cache saves.
  const tide=w.floor===3,prism=w.floor===4,garden=w.floor===5,central=!!w.town.city;
  w.town.trails=true;
  for(const ham of w.town.hamlets||[])ham.fuel=null;
  for(const o of w.objects){
    if(o.type==='shrine')w.town.trailShrine=o;
    if(o.type==='car'||o.type==='tlight'||o.type==='block'&&o.car||
       o.type==='furn'&&o.kind!=='bench'){
      o.gone=true;
      o.solid=false;
      o.type='retired';
      delete o.model;
      delete o.car;
    }else if(o.type==='stall'){
      delete o.truck;
      o.kiln=true;
    }else if(o.type==='lamppost'){
      delete o.city;
      o.kiln=true;
    }else if(o.rect&&(o.type==='house'||o.type==='bldg')){
      delete o.model;
      delete o.shop;
      o.kiln=true;
    }
    if(o.kiln&&tide)o.tide=true;
    if(o.kiln&&prism)o.prism=true;
    if(o.kiln&&garden)o.garden=true;
  }
  for(let k=0;k<w.road.length;k++){
    if(w.road[k]===4)w.road[k]=0;
    else if(w.road[k]===3)w.road[k]=1;
  }
  if(!central)return w;
  const {si,sj,EXT}=w.town.city;
  const town=w.town.timber={si,sj,EXT};
  if(garden)w.town.garden=town;
  else if(prism)w.town.prism=town;
  else if(tide)w.town.harbour=town;
  else w.town.kiln=town;
  w.town.city=null;
  for(const z of w.wards.zones)if(z.kind==='city'){
    z.name=garden?'The Spire Garden':prism?'Glassreach':tide?'Tidewood landing':'Cinderfall';
    z.kind='town';
  }
  for(const o of w.objects){
    if(square[o.type]){
      move(w,o,...square[o.type]);
      o.kiln=true;
    }else if(o.type==='stall'&&!o.town)move(w,o,o.v?111:-100,o.v?-38:42);
    else if(o.type==='lamppost'&&o.x===w.spawn.x)
      move(w,o,o.y>w.spawn.y?52:-42,o.y-w.spawn.y);
    else if(o.type==='well')delete o.fountain;
  }
  // Keep the inner firebrick clear of grass tufts.
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)
    if(i*i+j*j<=36)w.road[(sj+j)*N+si+i]=2;
  return w;
}
