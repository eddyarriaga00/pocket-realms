import {roadTraders} from './road-trade.js';

// A household knows its own business immediately. Its trading partner
// hears the news at dawn. No global event log or daily simulation.
export const houses={
  ilsa:['Ilsa','pell','oil for the last lamp','I kept the last lamp burning till the milk cart came.','I had to put out the last lamp early.'],
  bram:['Old Bram','kaji','nails for the bridge','There’s a rail on the little ones’ side of the bridge now.','I pulled nails out of my own shutters for that rail.'],
  mei:['Mei','nettle','milk for the strays','The smallest one’s steady on her feet again.','I watered down the last bowl. Even the old tom noticed.'],
  kaji:['Kaji','bram','linen for the injured','The porter can close his hand again.','The porter had to bind his hand in a strip of his shirt.'],
  nettle:['Nettle','mei','supper for the late shift','Six bowls and nobody had to share.','I had six men in here and enough for four.'],
  pell:['Pell','ilsa','a bed for a stranger','We got a mother and her boy off the floor that night.','A boy slept in his boots on my floor that night.']
};
const keys=Object.keys(houses);
export function completedOrders(stats){
  let n=0;
  for(const id of keys)if(stats.nq?.done?.[roadTraders[id].order.id])n++;
  return n;
}
export function reputation(p){
  const orders=completedOrders(p.stats);
  let gifts=0,debts=0,amends=0;
  for(const id of keys){
    const m=p.stats.houseWord?.[id];
    if(m?.gift)gifts++;
    if(m?.paid)amends++;
    else if(m?.took)debts++;
  }
  const respect=orders+gifts*2+(p.stats.lostForest?.cutterCrossed?1:0);
  return {orders,gifts,debts,amends,respect,fear:debts*3+amends};
}
export function remember(p,id,act,day){
  if(!Object.hasOwn(houses,id)||!p.stats.lostForest?.campaign)return false;
  const m=p.stats.houseWord?.[id]||{};
  const coin=p.inv.coin||0;
  if(act==='give'){
    if(m.gift||coin<5)return false;
    p.inv.coin=coin-5;m.gift=day||1;
  }else if(act==='take'){
    if(m.took)return false;
    p.inv.coin=coin+8;m.took=day||1;
  }else if(act==='repay'){
    if(!m.took||m.paid||coin<10)return false;
    p.inv.coin=coin-10;m.paid=day||1;
  }else return false;
  (p.stats.houseWord||={})[id]=m;
  return true;
}
export function opinion(stats,id,day){
  const m=stats.houseWord?.[id];
  if(m?.took&&!m.paid)return 'afraid';
  if(m?.paid)return 'wary';
  const other=stats.houseWord?.[houses[id]?.[1]];
  if(other?.took<day&&!(other.paid<day))return 'warned';
  if(m?.gift)return 'grateful';
  if(other?.gift<day)return 'friendly';
  if(stats.nq?.done?.[roadTraders[id]?.order.id])return 'trusted';
  return '';
}
export function recollection(stats,id,day){
  const h=houses[id];
  if(!h)return '';
  const other=houses[h[1]][0],state=opinion(stats,id,day);
  if(state==='afraid')return stats.houseWord[id].took===day?'You’ve had your coin. Let me get back to work.':h[4]+' Don’t ask me for money again.';
  if(state==='wary')return 'You came back with what you owed. I remember both visits.';
  if(state==='warned')return other+' told me what you took. Leave your hands where I can see them.';
  if(state==='grateful')return stats.houseWord[id].gift===day?'I’ll put your five mon aside for '+h[2]+'.':h[3]+' That was your doing.';
  if(state==='trusted')return ({ilsa:'I still trim the lamps you filled.',bram:'Those boards you carried have seen three carts this morning.',mei:'She still waits beside that bowl you filled.',kaji:'That wrist you helped bind is mending well.',nettle:'The late shift still asks about the fish you brought.',pell:'I keep your bedroll by the stairs, in case the bell goes.'})[id];
  if(state==='friendly')return other+' told me about the five mon. There’s a place for you at our table.';
  return '';
}
const contacts={'Pass courier':'ilsa','Kiln porter':'kaji','Net mender':'mei','Reed cutter':'bram'};
// News takes a night. Seeing a repayment settles this particular debt at once.
function stillWary(stats,who,name,day){
  const m=stats.houseWord?.[who];
  return m?.took<day&&!(m.paid<day)&&!(m.paid!=null&&stats.testimony?.[who]?.repay?.seen?.includes(name));
}
export function hearsThreat(stats,name,day){
  const id=contacts[name];
  if(!id)return false;
  for(const who of [id,houses[id][1]]){
    if(stillWary(stats,who,name,day))return true;
  }
  return false;
}
export function rumor(stats,name,day){
  const id=contacts[name];
  if(!id)return '';
  for(const who of [id,houses[id][1]]){
    if(stillWary(stats,who,name,day))return houses[who][0]+' warned me about you. I’ve nothing in my pockets.';
  }
  for(const who of [id,houses[id][1]]){
    const m=stats.houseWord?.[who],person=houses[who][0];
    if(m?.paid<day)return person+' says you paid it back. Most folk wouldn’t have come back at all.';
    if(m?.gift<day)return 'I heard you paid for '+houses[who][2]+'. Word travels faster than a cart.';
  }
  return '';
}

// Stable IDs keep previously chosen titles valid. The stars are precedence,
// not a combat multiplier. Trades and offices can be earned independently.
export const honours=[];
function add(group,id,name,rank,unit,goal,count,level=1,shop='',saving=0){
  honours.push({group,id,name,rank,unit,goal,count,level,shop,saving});
}
const level=p=>p.lvl, kills=p=>p.stats.kills||0;
add('Common standing','trail','Hired Hand',1,'levels',3,level);
add('Common standing','freeman','Freeman',1,'levels',7,level);
add('Common standing','burgess','Burgess',2,'respect',6,(p,r)=>r.respect,8);
add('Common standing','patron','Patron of the Parish',2,'houses supported',3,(p,r)=>r.gifts,1,'',1);
add('Common standing','benefactor','Benefactor',3,'houses supported',6,(p,r)=>r.gifts,1,'',2);
add('Guilds','stag','Gamekeeper',1,'stag befriended',1,p=>+!!p.stats.trailBonds?.deer?.known,1,'mei',1);
for(const [skill,trade,master,shop] of [
  ['wood','Woodcutter','Master Forester','pell'],['mine','Miner','Mine Warden','kaji'],
  ['cook','Cook','Master of the Kitchen','nettle'],['fish','Fisher','Master Angler','mei'],
  ['build','Carpenter','Master Carpenter','pell']
]){
  const xp=p=>p.stats.sk?.[skill]||0;
  add('Guilds',skill,trade,1,skill+' XP',5,xp,1,shop,1);
  add('Guilds',skill+'Master',master,2,skill+' XP',45,xp,1,shop,2);
}
add('Watch and militia','blade','Man-at-Arms',2,'foes defeated',10,kills,5,'kaji',1);
add('Watch and militia','sergeant','Sergeant',2,'foes defeated',30,kills,8,'kaji',2);
add('Watch and militia','captain','Captain of the Watch',3,'foes defeated',75,kills,15,'kaji',2);
add('Civic offices','lamp','Constable',2,'road orders',3,(p,r)=>r.orders,1,'',1);
add('Civic offices','warden','Bailiff',3,'road orders',6,(p,r)=>r.orders,12,'',2);
add('Civic offices','reeve','High Reeve',4,'respect',16,(p,r)=>r.respect,18,'',2);
add('Repute','collector','Strongarm',0,'unpaid threats',1,(p,r)=>r.debts);
add('Repute','outlaw','Outlaw',0,'unpaid threats',3,(p,r)=>r.debts);
add('Repute','penitent','Penitent',1,'debts repaid',1,(p,r)=>r.amends);
export function earned(p,h,r=reputation(p)){return p.lvl>=h.level&&h.count(p,r)>=h.goal}
export function standing(p,r){
  if(!p.stats.lostForest?.campaign||p.stats.roadTitle==='none')return null;
  r||=reputation(p);
  let best=null;
  for(const h of honours){
    if(!earned(p,h,r))continue;
    if(h.id===p.stats.roadTitle)return h;
    if(h.rank&&(!best||h.rank>=best.rank))best=h;
  }
  return best;
}
export function concession(h,id,stats,day){
  if(!Object.hasOwn(roadTraders,id))return 0;
  const state=stats&&opinion(stats,id,day);
  if(state==='afraid'||state==='warned')return -1;
  const saving=h?.saving&&(!h.shop||h.shop===id)?h.saving:0;
  return Math.max(saving,state==='grateful'||state==='friendly'||state==='trusted'?1:0);
}
export function saluteLine(h,name){
  switch(name){
    case 'Pass courier':return h.rank?'A letter for the '+h.name+'? Let me check my satchel.':'I carry letters, '+h.name+'. No silver.';
    case 'Net mender':return 'They call you '+h.name+' now? My daughter heard it first.';
    case 'Reed cutter':return 'The '+h.name+', out here in the mud with us. Mind your boots.';
    default:return 'Room for the '+h.name+'! These wheels don’t stop on a slope.';
  }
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
