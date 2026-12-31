// Positions and sizes shared by collision, the Use prompt and the bed models.
import {deliverySpots,quietRoad} from './eclipse/trail-life.js';
import {stations} from './eclipse/winter.js';
import {woodBounds} from './eclipse/woodland-layout.js';
import {woodWorld} from './eclipse/woodland.js';
import {ROADSIDE} from './eclipse/childhood.js';
import {BED} from './bed-layout.js';
export {BED,TRAIL_COTS} from './bed-layout.js';
export const BED_REACH=12;

export const isBed=o=>o.type==='bed'||o.piece==='hbed';

// World pixels. Built pieces are drawn on their tile's middle, camp gear on its saved point.
export function bedBox(o,tile){
  const built=o.piece==='hbed';
  const size=built||o.trail?BED.raised:BED.roll;
  return {
    x:built?(Math.floor(o.x/tile)+.5)*tile:o.x,
    y:built?(Math.floor(o.y/tile)+.5)*tile:o.y,
    hw:size.hw*tile,hh:size.hl*tile
  };
}
const gap=(x,y,b)=>Math.hypot(Math.max(0,Math.abs(x-b.x)-b.hw),Math.max(0,Math.abs(y-b.y)-b.hh));
export const bedGap=(o,x,y,tile)=>gap(x,y,bedBox(o,tile));
export function bedHit(o,x,y,r,tile){
  const d=bedGap(o,x,y,tile);
  return d===0||d<r;
}

// Fixture positions are shared with the renderer. The chopping block and
// planting rails use woodSolid, the work stations already use forestHit.
const [lx,lz]=ROADSIDE.logs,[hx,hz]=ROADSIDE.herbs;
const roadside=[{name:'logs',x:lx,z:lz,w:.54,d:.35},{name:'planter',x:hx,z:hz,w:.625,d:.39}];
const benches=Object.entries(stations).map(([name,[x,z,w,d]])=>({name,x,z,w,d}));
const yard=[...woodBounds.filter(b=>b.name),...roadside,...benches];
const trail=[...roadside,...benches];

const stands=Object.values(deliverySpots).flat();
export function standSolid(f,x,z,r){
  if(!f?.campaign||x<382-r||x>409+r||z<127-r||z>232+r||quietRoad(f))return false;
  for(const b of stands)if(Math.abs(x-b.x)<.22+r&&Math.abs(z-b.z)<.18+r)return true;
  return false;
}
export function fixtureSolid(f,x,z,r){
  if(standSolid(f,x,z,r))return true;
  if(!f?.campaign||z<205-r||z>208+r)return false;
  for(const b of roadside)if(Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r)return true;
  return false;
}
export function fixtureNear(f,x,z,reach){
  if(!f?.campaign||x<431||x>446||z<201||z>221)return;
  let best;
  for(const b of woodWorld(f)?yard:trail){
    const dx=Math.abs(x-b.x)-b.w,dz=Math.abs(z-b.z)-b.d;
    if(dx>=reach||dz>=reach)continue;
    const d=Math.hypot(Math.max(0,dx),Math.max(0,dz));
    if(d<reach){reach=d;best=b.name}
  }
  return best;
}

// One cutting at a time. A sprig kept overnight can still be brewed. Never
// touch winter errand ingredients or spend the keeper's stolen supplies.
export function yardOffer(id,state,day){
  const a=(k,sub,line,sound='rustle',reward)=>({k,sub,prop:id,line,sound,reward});
  switch(id){
    case 'rack':return a('Shelter','Supply rack','Under the eaves, your hands warm up.','restCloth','warm');
    case 'block':case 'logs':{
      const block=id==='block',sub=block?'Chopping block':'Woodpile';
      if(state?.[id]===day)return a('Check',sub,'Leave the rest for the hearth. More tomorrow.');
      return a(block?'Split':'Gather',sub,'Dry kindling for your next campfire.',block?'chop':'rustle','wood');
    }
    case 'herbs':case 'planter':{
      const sub=id==='herbs'?'Herb bed':'Herb planter';
      if(state?.sprig===true)return a('Check',sub,'Take your sprig to the copper still behind the rack.');
      if(state?.picked===day)return a('Check',sub,'Let the new shoots grow until tomorrow.');
      return a('Pick',sub,'A sprig of mugwort. Brew it at the copper still behind the rack.','rustle','sprig');
    }
    case 'still':return state?.sprig===true
      ?a('Brew','Red tonic','You bottle a red tonic for the road.','splash','tonic')
      :a('Check','Copper still','Pick mugwort from the herb bed beside the supply rack.');
    case 'spring':return a('Drink','Spring','Cold, clear water. Your stamina returns.','splash','stam');
    case 'loom':return a('Mend','Loom','A loose strand of wool closes the gap in your cuff.','restCloth','warm');
    case 'chimes':return a('Ring','Wind chimes','A clear note carries across the water.','iceChime');
    case 'resin':return a('Check','Pitch pail','A skin of amber has formed. The keeper uses it to seal the roof.');
  }
}

// Built furniture snaps to tile centres, regardless of the placement cursor.
// Sizes include the same model scale as attachStruct in world3d.
const surfaces={
  table:[.33,.26,0,'Craft','Table'],
  bench:[.342,.13,0,'Craft','Workbench'],
  shelf:[.36,.15,-.2,'Read','Bookshelf'],
  chair:[.16,.16,0,'Sit','Chair']
};
export function surfaceBox(o,tile){
  const size=surfaces[o.piece];
  if(!Array.isArray(size))return;
  const [w,d,z,k,sub]=size;
  return {x:(Math.floor(o.x/tile)+.5)*tile,y:(Math.floor(o.y/tile)+.5+z)*tile,hw:w*tile,hh:d*tile,k,sub};
}
export const surfaceGap=gap;
