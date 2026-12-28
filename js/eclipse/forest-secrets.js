import {lampNotes} from './road-lamps.js';
import {bankNote} from './reedbank.js';
import {meadowNote} from './meadow-stops.js';
import {woodNote,brokenRoad} from './woodland.js';
import {hollowNote} from './hollow.js';
// Each carving has a permanent key. The order is only the suggested walk.
export const birds=[
  {id:'wren',name:'Pine wren',x:438.35,z:234.6,
   find:'A little wooden wren. Its belly fits my palm. There’s a fish carved under one wing.',
   after:'I pick soot out of the wren’s eye with a thorn. It takes all morning to get my fingers clean.'},
  {id:'fisher',name:'Kingfisher',x:443.35,z:220.75,
   find:'The kingfisher has a bent nail for a beak. A coil of cord tied with red wool sits under it.',
   after:'The wool is gone. The cord underneath is still dry. I tie my own thread to the beak.'},
  {id:'robin',name:'Redbreast',x:438.05,z:211.75,
   find:'The robin’s chest is painted with the same red as my measuring post. Under its feet, a tiny E.',
   after:'I rub the ash off the little E. Beside it I cut the shape of my hand.'}
];
export {brokenRoad};
export const foundBird=f=>birds.some(b=>f.birds?.[b.id]);
// Repair once on load. Only a recorded 1 or 2 counts as a turned carving.
export function restoreBirds(f){
  if(!f?.campaign||!('birds' in f))return;
  if(!f.birds||typeof f.birds!=='object'){delete f.birds;return}
  // Named discoveries added to an array would be lost on the next save.
  if(Array.isArray(f.birds))f.birds={...f.birds};
  for(const {id} of birds){
    const raw=f.birds[id];
    if(raw===1||raw==='1')f.birds[id]=1;
    else if(raw===2||raw==='2')f.birds[id]=2;
    else delete f.birds[id];
  }
  if(!Object.keys(f.birds).length)delete f.birds;
}
export function birdAt(f,x,z){
  if(!f?.campaign||f.done||z<209||z>237||x<436||x>446)return;
  for(const b of birds){
    if((x-b.x)**2+(z-b.z)**2>1.75**2)continue;
    const state=f.birds?.[b.id];
    if(!state||brokenRoad(f)&&state===1)return b;
  }
}
export function turnBird(f,b){
  const phase=brokenRoad(f)?2:1;
  const records=f.birds??={};
  if((records[b.id]||0)>=phase)return;
  records[b.id]=phase;
  return {line:phase===2?b.after:b.find,complete:birds.every(site=>records[site.id]===phase)};
}
export function birdNotes(f){
  const board=f.rescue!=='bridge'&&plankNote(f);
  const notes=board?[['The crossing',board]]:[];
  const bank=bankNote(f);
  if(bank)notes.push(['The reed trap',bank]);
  if(f.cutterCrossed)notes.push(['Wet boots','The reed cutter took the repaired crossing to the south bank.']);
  const meadow=meadowNote(f);
  if(meadow)notes.push(['The meadow bees',meadow]);
  const woods=woodNote(f);
  if(woods)notes.push(['The false toll',woods]);
  if(f.waysideLights)notes.push(...lampNotes(f));
  const rock=hollowNote(f);
  if(rock)notes.push(['The listening rock',rock]);
  if(!foundBird(f))return notes;

  let hint;
  for(const b of birds){
    const state=f.birds[b.id];
    if(state)notes.push([b.name,state===2?b.after:b.find]);
    if(!hint&&(!state||brokenRoad(f)&&state===1))hint={
      wren:'West of the road, between the meadow and the mile stone.',
      fisher:'On the far bank, east of the bridge, below the wind chimes.',
      robin:'Across the path from the spring, just south of the beacon.'
    }[b.id];
  }
  notes.push(hint?['Another perch',hint]:['The way home',brokenRoad(f)?
    'Three birds face the cottage again. Someone else might need the way.':
    'All three beaks point to the cottage. Even in fog I could find my way back.']);
  return notes;
}

// The strip of wool on the kingfisher marks the spare binding. Inspecting
// the plank first is optional, and neither action owns the story cursor.
export function plankAction(f,x,z){
  if(!f?.campaign||f.done||f.rescue==='bridge'||f.boardBound||Math.abs(z-225.68)>1.18||Math.abs(x-441.44)>1.24)return;
  if(f.birds?.fisher)return {k:'Bind',sub:'Loose board',plank:'bind'};
  if(f.fieldCord)return {k:'Bind',sub:'Use 1 cord',plank:'reed'};
  if(!f.boardSeen)return {k:'Inspect',sub:'Loose board',plank:'look'};
}
export function plankNote(f){
  if(f.boardBound)return 'Two turns round the nail. The board stays quiet under my heel.';
  if(f.birds?.fisher)return 'The cord under the kingfisher would hold the loose board at the south end of the bridge.';
  if(f.fieldCord)return 'One length of reed cord. Bind the board or mend the fish trap.';
  if(f.boardSeen)return 'Red wool on a nail. Find the matching bird across the water, or braid reeds at the trap east of this post.';
}
