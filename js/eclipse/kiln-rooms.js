import {gardenHouses} from './spire-garden.js';
import {glassHouses} from './glassreach.js';
import {harbourHouses} from './tidewood.js';

// Keep the existing desks, costs, visit counters and activity IDs. Only
// Cinderfall uses these fixtures, residents and accounts of the ash trail.
export const houses={
  guild:['The Kiln Hall','Trail work and notices',
    ['Steward Aya','Sign at the long table. I keep the names of the missing on the back.'],
    ['Scout Ren','The ash closes over your tracks. Look back for the lanterns.'],
    ['Scout Mio','A warm print in cold ash means something is still close.']],
  inn:['The Red Clay Inn','Supper and a bed',
    ['Innkeeper','Wipe your boots. The smaller pair by the fire stays where it is.'],
    ['Cook','Take the blue cup. The brown ones leak.'],
    ['Wayfarer','The bell rattles the spoons all the way out here.']],
  smith:['The Coal Forge','Tools, blades and plate',
    ['Smith Goro','Give the plate a breath between blows. See the colour leave the edge?']],
  tower:['The Cistern','Keep water flowing to the kilns',
    ['Daichi','Let the air out of the pipes. We need every drop for the clay.']],
  library:['The Ash Archive','Field accounts and quiet study',
    ['Archivist','Ink fades in this heat. We scratch the names into wet clay before it goes in.'],
    ['Reader','I came to look up my own name.']],
  hospital:['The Burn Ward','Cooling salves and treatment',
    ['Healer Emi','Leave your gloves by the basin. Let me see your hands.'],
    ['Kuro','Keep the burn cool. That means a day away from the forge.'],
    ['Porter','I took hold of the wrong end of the poker.']],
  police:['The Cinder Watch','Hunting writs',
    ['Watchkeeper','We pay for the beast, not the chase. Bring me word when it falls.'],
    ['Warden','Keep the road to the western breach clear.']],
  school:['Aetheris field school','Lessons from the college',
    ['Tutor','Lay the ash on dark paper. On white you lose half the marks.'],
    ['Apprentice','I keep breaking the chalk.'],
    ['Novice','I know the shape of the ward. I just can’t hold it.']],
  cottage:['Ashwood cottage','A pantry and a writing desk']
};
export const kilnBooks=[
  ['The Long Watch','A. Kurose','At first we sent a runner when the bell sounded. After the third winter the runners knew to set out when the birds went quiet.'],
  ['Firing Tests','Vara','One scoop of ground cinderite for blue. Two for a beautiful blue that runs clean off the bowl. Never two.'],
  ['The First Hearth','Kiln Hall','The first twelve families brought no bricks. Each dug one handful of clay every night until the fire had a roof.'],
  ['After the Bell','Unsigned','There was a silence after the last voice. I could hear a sleeve brushing against the rope. Someone was still holding on.'],
  ['Supper for a Company','Nettle','A pot for six will feed eight if you break the bread into it before you count the bowls.'],
  ['On Finding the Road','Watch ledger','Follow the lights in pairs. One light can be an ember. Two at the same height mean you are nearly home.']
];
export const writs={
  glass:'A shade takes the shape of a late watchman on the west road.',
  tusk:'A boar has broken two carts and the axle of a third.',
  fang:'A wolf stalks the ash carriers beyond the ward.',
  wick:'A live spark has burnt straight through three sacks of flour.'
};
export const kilnTips=[
  'The west road leads beyond the ward. Fight there, away from the houses.',
  'A live ember leaves a warm mote. Vara buys them at the square.',
  'Cinderite fires blue. Look for red seams in the black crags.'
];
const omit=new Set(['tv','fridge','elevator','cart','bike','bulbs','cables','poster','locker','icemaker','pc','shoes']);
const replace={screen:'board',panel:'bench',vending:'cupboard',coldcase:'cupboard',tank:'crate',pump:'crate'};
export function outpostDesk(o,kind=o.kind){
  return o.kiln?(o.garden?gardenHouses:o.prism?glassHouses:o.tide?harbourHouses:houses)[kind]:null;
}
export function fitKilnRoom(base,key,tide=false,prism=false,garden=false){
  const [name,sub,...cast]=(garden?gardenHouses:prism?glassHouses:tide?harbourHouses:houses)[key],pieces=[];
  for(const [type,x,y,w,h,source] of base.pieces){
    if(omit.has(type))continue;
    const o={...source};
    delete o.pc;
    if(o.act){
      const a=o.act={...o.act};
      if(a.do.startsWith('line:'))delete o.act;
      else if(a.do==='menu:bar')Object.assign(a,{k:'Supper',sub:'Food and drink',do:garden?'menu:pear':prism?'menu:star':tide?'menu:heron':'menu:kiln'});
      else if(a.do==='menu:vend')Object.assign(a,{k:'Drink',sub:'From the pantry',do:'menu:water'});
      else if(a.do==='valve')Object.assign(a,{k:'Valve',sub:garden?'Water the orchard':prism?'Wind the water clock':tide?'Open the sluice':'Bleed the cistern'});
      else if(a.do==='legacy:Hospital')Object.assign(a,{k:'Healer',sub:'Treatment and tonics'});
      else if(a.do==='legacy:Police')Object.assign(a,{k:'Writs',sub:'Watch bounties'});
      else if(a.do==='legacy:Rest')Object.assign(a,{k:'Rest',sub:'A room and a hot meal'});
      else if(a.do==='rank')a.sub='The hunters’ roll';
      else if(a.do==='guild')a.sub='Trail work';
      else if(a.do==='sit')a.sub='Rest a moment';
      else if(a.do==='bed')a.sub='Full treatment · 20 coins';
    }
    if(type==='logo')o.text=name.toUpperCase();
    if(type==='screen')o.text='HUNTERS';
    if(type==='counter'||type==='desk')o.col=garden?'#634233':prism?'#493849':tide?'#60504a':'#754737';
    if(['chair','sofa','rug'].includes(type))o.col=garden?'#34594f':prism?'#443c71':tide||key==='hospital'?'#375356':'#733d36';
    if(type==='shelf'&&o.fill!=='books')o.fill='parts';
    pieces.push([replace[type]||type,x,y,w,h,o]);
  }
  const people=base.people.map(([,x,y,yaw,look],i)=>{
    const [who,line]=cast[i]||['Traveler','My feet still feel the road.'];
    return [who,x,y,yaw,look,{modern:0,avatar:2+(who.length+i)%5,relation:who},[line]];
  });
  const clutter=['book','cup','bottle'];
  return {name,sub,people,pieces,tide,prism,garden,kiln:true,clutter,counter:clutter,desk:clutter,
    floor:'wood',wall:garden?'#938269':prism?'#697394':tide?'#698486':'#9b735b',acc:garden?'#d4ac6c':prism?'#b7c9ec':tide?'#83caba':'#d69552'};
}
