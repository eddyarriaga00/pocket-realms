// Doors for the Lost Forest buildings that have no world-object room of their own:
// the village houses (drawn from the district plots) and the eight roadside houses.
// Rooms refit the existing layouts to the period. They hold no searchable stock.
import {lodgeRooms,copperleafRoom} from './sunwheel.js';
import {T} from '../world.js';
import {chapterLayout,chapterDoors} from './interiors.js';
import {districts} from './outlands.js';
import {roadStops} from './road-trade.js';
import {inWard,inClearing} from './forest.js';
import {collapsedHome} from './house-fall.js';

// Each family leaves a note at its worktable. These are local observations,
// not quest items or clues that can expire on a later visit.
const villages={
  bell:{color:'#425875',wall:'#907c77',notes:[
    'We wrapped the clapper in wool. Let the baby sleep until dawn.',
    'One stroke for a walker on the pass. Two if they need a hand.',
    'A rubbing of the bell rim. Someone has circled a hairline crack.',
    'The first snow came early. Hang the wet mittens over the stove.',
    'Found a little brass bell on the south road. Ask at the last house.',
    'If you hear the bell in fog, follow the stakes down to the houses.'
  ]},
  boat:{color:'#286361',wall:'#849995',notes:[
    'Two oars out this morning. Three back. Who lost the blue one?',
    'The little one tied her first fishing knot. We saved it in the ledger.',
    'Dry the nets inside tonight. The fox has learned where we hang them.',
    'The boat is up above the reeds. Leave the plug out until the rain stops.',
    'A child has drawn six fish, then crossed one out and drawn a very fat cat.',
    'Mend the green sail first. The red one can wait until the river falls.'
  ]},
  kiln:{color:'#873f2f',wall:'#ad805e',notes:[
    'The cups with the crooked handles are ours. Leave the straight ones for market.',
    'A tiny handprint in dried clay. Five finger marks and the edge of a sleeve.',
    'Let the oven cool on its own. Last time every blue bowl split.',
    'Keep the cracked pots. The seedlings need somewhere to grow.',
    'The black glaze turned green in the fire. Try another spoonful of ash.',
    'Six roof tiles for the next house. Take a loaf back if they offer.'
  ]}
};
const trades={'Snowbell':'Snowbell house','Reedbank':'Reedbank fishing house','Kiln End':'Kiln End potter’s house'};
export const villageHouses=districts.flatMap(cell=>cell.plots)
  .filter(p=>!p.site.ruin)
  .map(p=>({type:'lodging',id:p.site.id+'/'+p.variant,village:p.site.id,variant:p.variant,name:trades[p.site.name],
    x:p.x*T,y:p.z*T,door:{x:p.x*T,y:(p.z+2.35)*T},solid:false}));

// Use the same physical thresholds as the scripted visits.
export const facadeHouses=chapterDoors.map(([id,name,x,z])=>
  ({type:'lodging',id,name,ward:id!=='keeperHome',reach:1.95*T,x:x*T,y:z*T,door:{x:x*T,y:z*T}}));

function facadeOpen(o,f){
  if(!f)return false;
  if(o.ward)return !!(inWard(f)&&f.away);
  return !inWard(f)&&!!(!f.campaign||f.away||f.done)&&!collapsedHome(f);
}

export function lodgingName(o){
  if(o.type==='relay')return roadStops[o.id][0];
  if(o.kiln&&o.kind==='store')return o.garden?'Orchard pantry':o.prism?'Star market':o.tide?'Harbour provisions':'Kiln provisions';
  return o.name;
}

// Villages stand only while the forest road is drawn; roadside houses always stand.
export function lodgingAt(sites,x,y,f,preview=0){
  // Only the renderer passes a wider radius. Keep the interaction order below.
  if(preview){
    let closest,best=preview*preview;
    const consider=o=>{
      const dx=o.door.x-x,dy=o.door.y-y,d=dx*dx+dy*dy;
      if(d<best){closest=o;best=d;}
    };
    for(const o of sites)if(o.type==='relay')consider(o);
    if(inClearing(f))for(const o of villageHouses)consider(o);
    for(const o of facadeHouses)if(facadeOpen(o,f))consider(o);
    return closest;
  }
  const near=o=>{
    const dx=o.door.x-x,dy=o.door.y-y,r=o.reach||22;
    return dx*dx+dy*dy<r*r;
  };
  return sites.find(o=>o.type==='relay'&&near(o))||
    (inClearing(f)?villageHouses.find(near):undefined)||
    facadeHouses.find(o=>near(o)&&facadeOpen(o,f));
}

const modern=new Set(['tv','fridge','elevator','cart','bike','bulbs','cables','poster','icemaker','pc','shoes',
  'logo','cabinet','claw','espresso','case','screen','vending','globe','locker','barshelf','menuboard']);
const swaps={coldcase:'cupboard'};
// base layout, food menu, keeper and greeting, by the trade drawn on the facade
const fits={
  cottage:{base:'cottage'},
  smith:{base:'smith',keeper:['Smith','Mind the hot iron by the door.']},
  cafe:{base:'cafe',menu:'menu:pear',keeper:['Tea keeper','Sit a while. The kettle is on.']},
  library:{base:'library',keeper:['Clerk','Shake the rain off before you touch the pages.']},
  inn:{base:'inn',menu:'menu:star',keeper:['Innkeeper','There’s a bed made up if you need one.']},
  arcade:{base:'library',keeper:['Lamp keeper','Trim the wick low and it lasts till morning.']},
  ramen:{base:'ramen',menu:'menu:heron',keeper:['Cook','Broth’s hot. Bowls are by your elbow.']}
};
const tips=['A lamp in a window means there is room by the fire.','Set your boots near the hearth, not on it.','Ask at the next door which way the road is washed out.'];

// Borrow the actual furniture, fireplace and bed positions without starting a
// chapter, staging the family or unlocking discoveries on a journal detour.
function visitingRoom(key,f){
  const room=chapterLayout(key,{step:f.step,age:f.age,family:f.family,seen:f.seen});
  room.visiting=true;
  room.lodging=key;
  room.sub='Leave by the south mat to continue your journey.';
  room.noSearch=true;
  for(const [type,,,,,opts] of room.pieces){
    const a=opts.act;
    if(!a||a.do==='sit')continue;
    // Small, repeatable observations. No journal stamps or story flags.
    const text=key==='washHome'?({
      quilt:'A blue thread holds the corner of the quilt together.',
      shelf:'A pressed violet marks a page in the ledger.',
      study:'Two pencils, sharpened down to the last inch.'
    })[type]:null;
    opts.act={k:a.k,sub:a.sub,do:'line:'+(text||a.text)};
  }
  return room;
}

export function lodgingRoom(o,layouts,f={}){
  if(o.type==='lodging'&&o.ward!==undefined)return visitingRoom(o.id,f);
  const store=o.kiln&&o.kind==='store';
  const fit=fits[store?'cafe':o.type==='relay'?o.shop:'cottage'];
  const menu=store?(o.garden?'menu:pear':o.prism?'menu:star':o.tide?'menu:heron':'menu:kiln'):fit.menu;
  const base=layouts[fit.base],name=lodgingName(o),pieces=[];
  const village=villages[o.village];
  for(const [type,x,y,w,h,source] of base.pieces){
    if(modern.has(type))continue;
    const opts={...source};
    delete opts.pc;
    if(opts.act){
      const {do:what}=opts.act;
      if(what.startsWith('menu:'))opts.act={k:'Supper',sub:'Food and drink',do:menu};
      else if(what==='legacy:Rest')opts.act={k:'Rest',sub:'A room and a hot meal',do:what};
      else if(what!=='sit'&&what!=='read'&&what!=='anvil')delete opts.act;
    }
    if(opts.fill&&opts.fill!=='books')opts.fill='parts';
    if(['chair','sofa','rug'].includes(type))opts.col='#733d36';
    if(type==='counter'||type==='desk')opts.col='#754737';
    let u=x,z=y;
    if(village){
      if(type==='rug'||type==='sofa')opts.col=village.color;
      if(type==='desk')opts.act={k:'Read',sub:'Household note',do:'line:'+village.notes[o.variant]};
      // Move the entire dining group together and leave the centre aisle clear.
      if(type==='table'||type==='chair'||type==='rug'&&x<7){
        u+=.48*(o.variant%3-1);
        z+=o.variant>=3 ? .46 : -.28;
      }
    }
    pieces.push([swaps[type]||type,u,z,w,h,opts]);
  }
  const people=fit.keeper&&base.people.length?[[fit.keeper[0],...base.people[0].slice(1,5),
    {modern:0,avatar:3,relation:fit.keeper[0]},[fit.keeper[1]]]]:[];
  const clutter=['book','cup','bottle'];
  const room={name,sub:store?'Order a meal at the counter':o.type==='relay'?'Come in from the road':'Read the note at the writing desk.',lodging:store?'store':o.id,
    kiln:true,noSearch:true,people,pieces,tips,clutter,counter:clutter,desk:clutter,
    floor:'wood',wall:village?.wall||'#a98d72',village:o.village,acc:'#d69552'};
  if(o.type==='relay'&&o.id===2&&f.campaign)return copperleafRoom(room);
  return o.type==='relay'&&o.shop==='inn'&&f.campaign?lodgeRooms(room):room;
}
