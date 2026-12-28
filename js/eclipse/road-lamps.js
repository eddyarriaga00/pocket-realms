import {nearbyStreet,outposts} from './outlands.js';
import {woodWorld,brokenRoad} from './woodland.js';

// Remember which line the player actually saw. Repairing a trap tomorrow
// must not rewrite today's notebook. No quest cursor, charges or currency.
const lamps={
  bell:{sub:'Pass bell',sound:'bell',lines:[
    'The bronze bell gives one low note. A smaller bell answers from the pass.',
    'Two peals from the pass. I wait for the second one to fade before I let go.',
    'I let the big bell ring alone. I know where its answer is. I hung it at Ash Lodge.',
    'The bronze rings out. Two little clay notes answer right beside my ear.'
  ]},
  boat:{sub:'Bow lamp',sound:'cord',lines:[
    'A footrest just my size under the bow seat. Someone learned to fish in this boat.',
    'I know that knot. I used it on the fish trap by the bridge.'
  ]},
  kiln:{sub:'Kiln',sound:'crockery',lines:[
    'A thumbprint in the blue glaze. Someone small held this jug while the clay was soft.',
    'The blue glaze catches the fire. For a moment I can see our kitchen in it.'
  ]},
  hearth:{sub:'Hearth',sound:'cupDown',lines:[
    'Two cups on the mantel. I leave the handles turned out so cold hands can find them.',
    'The fire catches. I turn one handle to the side Elias liked.'
  ]},
  wheel:{sub:'Gate lamp',sound:'brassTurn',lines:[
    'Under a tally of carts, someone carved “Walkers pass free.”',
    '“Walkers pass free.” Corvin left that part off his board.'
  ]},
  shrine:{sub:'Fox lamp',sound:'violetChime',lines:[
    'Someone tucked a grain of rice under the fox’s paw. I leave it there.',
    'Another wooden bird. I know the little E cut into its belly.'
  ]}
};
const version=(f,id)=>{
  const n=f?.waysideLights?.[id];
  return n===1||n===2||id==='bell'&&(n===3||n===4)?n:0;
};
export const lampLit=(f,id)=>version(f,id)>0;
export function lampNear(f,x,z){
  if(!f?.away||!woodWorld(f))return;
  const site=nearbyStreet(x,z);
  if(!site)return;
  const dx=x-site.light.x,dz=z-site.light.z;
  // Never reach through the back or side wall of a ruin.
  if(site.ruin?dz<-.15||Math.abs(dx)>1.54||dx*dx+dz*dz>3.35:
    Math.abs(dx)>2.15||Math.abs(dz)>1.82||dx*dx+dz*dz>4.9)return;
  return site;
}
export function lampAction(f,x,z){
  const site=lampNear(f,x,z);
  if(!site)return;
  const id=site.id;
  return {k:lampLit(f,id)?'Recall':id==='kiln'||id==='hearth'?'Kindle':'Light',sub:lamps[id].sub,lampId:id};
}
function remembered(f,id){
  switch(id){
    case 'boat':return f.trapMended===true;
    case 'wheel':return f.woods?.demanded===true;
    case 'shrine':return !!f.birds?.robin;
    default:return brokenRoad(f);
  }
}
export function tendLamp(f,x,z,action){
  const site=lampNear(f,x,z);
  if(!site||site.id!==action.lampId||lampAction(f,x,z).k!==action.k)return;
  const id=site.id,def=lamps[id],record=version(f,id);
  if(record)return {line:def.lines[record-1],sound:'page'};
  const hung=id==='bell'&&f.errands?.bell;
  const n=hung==='home'?3:hung==='pair'?4:remembered(f,id)?2:1;
  if(!f.waysideLights||typeof f.waysideLights!=='object'||Array.isArray(f.waysideLights))f.waysideLights={};
  f.waysideLights[id]=n;
  return {line:def.lines[n-1],sound:def.sound,light:site.light};
}
export function lampNotes(f){
  const notes=[];
  for(const {id,name} of outposts){
    const n=version(f,id);
    if(n)notes.push([name,lamps[id].lines[n-1]]);
  }
  return notes;
}
export function waysideEmbers(f,x,z){
  const s=nearbyStreet(x,z);
  if(!f?.away||!woodWorld(f)||!s||!lampLit(f,s.id)||s.id!=='hearth'&&s.id!=='kiln')return 0;
  const d=(x-s.light.x)**2+(z-s.light.z)**2;
  return d>=36?0:(1-d/36)/(1+.22*d);
}
