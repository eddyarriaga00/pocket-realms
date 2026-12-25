import {roadTraders} from './road-trade.js';

const orders=Object.values(roadTraders).map(t=>t.order.id);
export function completedOrders(stats){
  let n=0;
  for(const id of orders)if(stats.nq?.done?.[id])n++;
  return n;
}

// The dossier reads existing milestones, including those in older journeys.
// Levels confer experience. Positions of trust also require service.
export const honours=[
  {id:'trail',name:'Trail Scout',rank:1,goal:3,unit:'levels',count:p=>p.lvl,
    line:'Scout, is the lower path still dry? I’ve got flour in this sack.'},
  {id:'stag',name:'Friend of the Stag',rank:1,goal:1,unit:'stag befriended',count:p=>+!!p.stats.trailBonds?.deer?.known,
    line:'The stag stayed when you came past. I’ve been trying that for years.',shop:'mei',saving:1},
  {id:'blade',name:'Thornblade',rank:2,level:5,goal:10,unit:'foes defeated',count:p=>p.stats.kills||0,
    line:'Thornblade, will you take the bend first? Something’s moving in the bracken.',shop:'kaji',saving:1},
  {id:'lamp',name:'Lamp Bearer',rank:2,goal:3,unit:'road orders',count:p=>completedOrders(p.stats),
    line:'Lamp Bearer! I saw the light at the turn. Got my cart across before dark.',saving:1},
  {id:'warden',name:'Road Warden',rank:3,level:12,goal:orders.length,unit:'road orders',count:p=>completedOrders(p.stats),
    line:'Warden. All six stops accounted for. I’ll walk the last stretch with the stragglers.',saving:2}
];
export function earned(p,h){return p.lvl>=(h.level||1)&&h.count(p)>=h.goal}
export function standing(p){
  if(!p.stats.lostForest?.campaign||p.stats.roadTitle==='none')return null;
  const choice=p.stats.roadTitle;
  let best=null;
  for(const h of honours){
    if(!earned(p,h))continue;
    if(h.id===choice)return h;
    if(!best||h.rank>=best.rank)best=h;
  }
  return best;
}
export function concession(h,id){
  return h?.saving&&Object.hasOwn(roadTraders,id)&&(!h.shop||h.shop===id)?h.saving:0;
}
export function officeRank(role){
  if(!role)return 0;
  if(/forest keeper|examiner|master|captain|warden/i.test(role))return 3;
  return /keeper|registrar|sergeant/i.test(role)?2:0;
}

// One short acknowledgment per encounter. Ignore equal rank, busy actors
// and remote titles. The current speaker's performance always has priority.
export function noticeSuperior(person,near,playerRank,unit){
  let rank=person.office||0,target=null,best=Infinity;
  if(playerRank>rank&&person.range<2.8){
    rank=playerRank;target='hero';best=person.range**2;
  }
  for(const other of near){
    if(other===person||!other.office||other.office<rank||other.office<=person.office)continue;
    const d=((other.px-person.px)**2+(other.py-person.py)**2)/(unit*unit);
    if(d>2.8**2||d<.2**2||other.office===rank&&d>=best)continue;
    target=other;rank=other.office;best=d;
  }
  return target;
}

const salutations={
  'Pass courier':[
    'Scout, does the shortcut still come out by the post?',
    'That stag knows you? He made me wait half an hour to deliver a letter.',
    'Thornblade, I’ve a letter for the far bank. Is it safe to cross?',
    'Lamp Bearer, I read the addresses by your light last night.',
    'Warden. Seal’s intact. You have my word.'
  ],
  'Reed cutter':[
    'Scout! Walk along the reeds. The mud holds a print till morning.',
    'I left a strip of reeds standing for your stag. He likes to hide there.',
    'Thornblade, I heard fighting upriver. Glad to see you came back.',
    'Lamp Bearer, I saved you the dry rushes. They make a fine wick.',
    'Warden, the bank’s holding. I checked it with my pole.'
  ],
  'Net mender':[
    'Scout, watch the floats. They’ll tell you which way the river turns.',
    'Your stag came to drink today. I put down my work and watched.',
    'Thornblade! I’d shake your hand if I could get mine out of this knot.',
    'Lamp Bearer, I saw the lights from my boat. I knew where to land.',
    'Warden. Both boats are in. That’s everyone on this bank.'
  ]
};
export function saluteLine(h,name){
  return salutations[name]?.[honours.indexOf(h)]||h.line;
}
