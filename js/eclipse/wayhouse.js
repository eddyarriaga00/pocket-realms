// Wayhouse deed. Nights are settled from the saved day, so sleep,
// travel and reload reach the same ledger. An unfunded night costs nothing.
import {site} from './wayhouse-site.js';
import {shortage,complaint} from './timber-writ.js';

export const LEASE=12,BUYOUT=40,WAGE=2,GUARD_PAY=2,CHEST=2,RENT=1,TRUST=3,EARNED=3;
export const PURSE_STEP=8,PURSE_MAX=64,FUEL_STEP=3,FUEL_MAX=15,LOG_MAX=12;
export const repairs=[
  {item:'Roof',name:'Patch the roof',wood:4,coin:8,gain:'One dry bed. A keeper can open the door.'},
  {item:'Hearth and windows',name:'Set the windows and hearth',wood:3,coin:12,gain:'Lit windows, a fire to warm by, and grounds to ask the council for stewardship.'},
  {item:'Kitchen and bunk',name:'Fit the kitchen and second bunk',wood:6,coin:16,gain:'Two beds, and a keeper’s meal after each staffed night.'}
];
export const policies={
  low:{title:'Keep prices low',pay:2,text:'2 mon a bed, and nobody waits while a bed is free. Three such nights earn 2 Iron Vale regard.'},
  guard:{title:'Pay a road guard',pay:4,text:'4 mon a bed, 2 mon more each night for the guard. After three guarded nights, the Press roadside bundle holds one extra while the guard stays paid.'},
  crossing:{title:'Fund a public crossing',pay:3,text:'3 mon a bed, 2 mon each night to the crossing chest. After each of the first three paid nights, the town puts up a lantern. The third earns 1 regard in all three marches.'}
};
export const keeperName='Tamsin Roe';
const travellers=['Wen the salt carrier','Old Hatch','Miri Vale','Joren Pike','Ansa Reed','Brother Colm','Dell the tinker','Rosa Quill'];

// Tiles from the Copperleaf Press door: open grass west of the crossing road.
export {site};
// The building and the walk up to its open front.
export function atSite(press,x,y,tile){
  if(!press)return false;
  const u=(x-press.x)/tile-site.x,v=(y-press.y)/tile-site.z;
  return Math.abs(u)<=2.23&&v>=-1.58&&v<=2.6;
}

export function eligible(f){
  if(!f?.campaign||f.child&&!f.child.done)return false;
  return !!(f.done||f.away&&Number(f.age)>=18);
}
export function record(stats){
  const w=stats?.wayhouse;
  return w&&w.v===1&&Number.isInteger(w.day)&&Number.isInteger(w.settled)&&Array.isArray(w.log)&&
    Number.isInteger(w.stage)&&w.stage>=0&&w.stage<=repairs.length&&
    Number.isInteger(w.purse)&&w.purse>=0&&w.purse<=PURSE_MAX&&
    Number.isInteger(w.fuel)&&w.fuel>=0&&w.fuel<=FUEL_MAX&&
    Number.isInteger(w.till)&&w.till>=0&&(!w.policy||Object.hasOwn(policies,w.policy))?w:null;
}
// One lasting entrance lantern per paid crossing night, read from the same
// count older saves already keep.
const lanterns=w=>Number.isInteger(w.crossing)&&w.crossing>0?Math.min(EARNED,w.crossing):0;
// The player's own map pin, on the open grass in front of the house.
export const routePin=pad=>({x:pad.x,y:pad.z+2.1,label:'Copperleaf wayhouse',field:'wayhouse'});
// Returning to the main story closes the ledger, but the keeper still works.
const holding=stats=>stats?.lostForest?.campaign?record(stats):null;

const nightly=w=>WAGE+(w.steward&&w.policy==='guard'?GUARD_PAY:w.steward&&w.policy==='crossing'?CHEST:0);
const funded=w=>!!(w.keeper&&w.stage&&w.purse>=nightly(w)&&w.fuel>=1);
// Who knocks on a given night. Regulars come first.
const caller=(day,i)=>travellers[(day*3+i*5)%travellers.length];
// The night's answer to the one guest who found the beds full. It is written
// on a settled day, and only the first overflow guest can have asked.
function visitOf(w){
  const v=w.visit;
  return v&&Number.isInteger(v.d)&&v.d>0&&v.d<=w.settled&&(v.kind==='mat'||v.kind==='away')&&
    (v.name===caller(v.d,1)||w.stage>=3&&v.name===caller(v.d,2))?v:null;
}
function lodging(stats,w,day){
  const beds=w.stage>=3?2:1;
  const short=shortage(stats,day),low=w.steward&&w.policy==='low';
  // Two beds overflow during a shortage, and every third night of low prices.
  const count=short||low?(beds===2&&(short||day%3===0)?3:2):1+day%2;
  // An answered guest keeps that answer, even if a bed or the rules change.
  const held=visitOf(w)?.d===day?w.visit.name:'';
  const list=Array.from({length:count},(_,i)=>caller(day,i)).filter(n=>n!==held);
  const names=list.slice(0,beds);
  return {guests:names.length,names,away:list[beds]||''};
}
// Who is waiting for an answer tonight, or ''.
export function asking(stats,day,night){
  const w=record(stats);
  if(!night||!w||!eligible(stats.lostForest)||!funded(w)||visitOf(w)?.d===day)return '';
  return lodging(stats,w,day).away;
}

// Settle every night up to this morning, once. The first night that cannot be
// paid ends the run; the rest are idle, with no debt and nothing lost.
export function settle(stats,day){
  const w=holding(stats);
  if(!w||day<=w.settled)return 0;
  let nights=0;
  const seen=visitOf(w);
  for(let d=w.settled;d<day;d++,nights++){
    // A guest given an answer is written down even if the house went unfunded.
    const open=funded(w),visit=seen?.d===d?seen:null;
    if(!open&&!visit)break;
    const entry={d,names:[],away:'',take:0,rent:0,cost:0};
    if(open){
      const rule=w.steward?w.policy:'',{guests,names,away}=lodging(stats,w,d);
      const take=guests*(policies[rule]?.pay||3),rent=w.title?0:Math.min(RENT,take),cost=nightly(w);
      w.purse-=cost;w.fuel--;w.till+=take-rent;w.worked++;
      if(rule){w[rule]=(w[rule]||0)+1;if(rule==='guard')w.guardDay=d}
      w.lastWorked=d;
      Object.assign(entry,{names,away,take,rent,cost});
    }
    if(visit){
      entry.visitor=visit.name;entry.visit=visit.kind;
      if(visit.kind==='mat')w.hosted||=d;
    }
    w.log.push(entry);
    if(w.log.length>LOG_MAX)w.log.splice(0,w.log.length-LOG_MAX);
  }
  w.settled=day;
  return nights;
}

// Pure. world3d reads this; null means there is nothing to build.
export function wayhouseView(stats,day,night){
  const w=record(stats);
  if(!w)return null;
  const on=funded(w),plan=on&&night?lodging(stats,w,day):{guests:0,names:[],away:''};
  const seen=night&&visitOf(w)?.d===day?w.visit:null;
  const visit=seen?.kind||(asking(stats,day,night)?'waiting':'');
  return {lamps:lanterns(w),visit,visitor:visit==='mat'?seen.name:visit==='waiting'?plan.away:'',stage:w.stage,keeper:on,lit:!!(night&&on&&w.stage>=2),guests:plan.guests,
    policy:w.steward&&w.policy||'none',hired:!!w.keeper,title:!!w.title,steward:!!w.steward,
    keeperName,guestNames:plan.names,turnedAway:visit==='mat'?'':plan.away,
    task:!on?'away':night?'door':['sweeping','splitting','resting'][day%3]};
}

export function standing(stats,key){
  const w=record(stats),earned=n=>n>=EARNED;
  if(!w)return 0;
  const crossing=earned(w.crossing)?1:0;
  if(key==='iron')return (earned(w.worked)?1:0)+(earned(w.low)?2:0)+(Number.isInteger(w.hosted)&&w.hosted>0?1:0)+crossing;
  return key==='lantern'||key==='tide'?crossing:0;
}
// Only the Press bundle, and only the morning after a paid guard.
export function bonus(stats,id,day){
  const w=record(stats);
  return Number(!!(w&&id===2&&w.steward&&w.policy==='guard'&&w.guard>=EARNED&&w.guardDay===day-1));
}

// Every change starts from a settled ledger. `local` is the Iron Vale region.
export function act(p,what,day,local,night){
  const stats=p.stats,inv=p.inv;
  if(!eligible(stats.lostForest))return false;
  if(what==='lease'){
    if(record(stats)||stats.wayhouse||!(inv.coin>=LEASE))return false;
    inv.coin-=LEASE;
    stats.wayhouse={v:1,day,settled:day,title:0,stage:0,keeper:0,purse:0,fuel:0,till:0,policy:'',steward:0,worked:0,low:0,guard:0,crossing:0,log:[]};
    return true;
  }
  const w=record(stats);
  if(!w)return false;
  settle(stats,day);
  if(what==='buyout'){
    if(w.title||!(inv.coin>=BUYOUT))return false;
    inv.coin-=BUYOUT;w.title=day;
  }else if(what==='repair1'||what==='repair2'||what==='repair3'){
    const stage=+what.at(-1),job=repairs[stage-1];
    if(w.stage!==stage-1||!(inv.coin>=job.coin&&inv.wood>=job.wood))return false;
    inv.coin-=job.coin;inv.wood-=job.wood;w.stage=stage;
  }else if(what==='hire'){
    if(w.keeper||!w.stage)return false;
    w.keeper=1;
  }else if(what==='dismiss'){
    if(!w.keeper)return false;
    w.keeper=0;
  }else if(what==='pay'){
    if(w.purse+PURSE_STEP>PURSE_MAX||!(inv.coin>=PURSE_STEP))return false;
    inv.coin-=PURSE_STEP;w.purse+=PURSE_STEP;
  }else if(what==='withdraw'){
    if(!w.purse)return false;
    inv.coin=(inv.coin||0)+w.purse;w.purse=0;
  }else if(what==='fuel'){
    if(w.fuel+FUEL_STEP>FUEL_MAX||!(inv.wood>=FUEL_STEP))return false;
    inv.wood-=FUEL_STEP;w.fuel+=FUEL_STEP;
  }else if(what==='collect'){
    if(!w.till)return false;
    inv.coin=(inv.coin||0)+w.till;w.till=0;
  }else if(what==='petition'){
    if(w.steward||w.petition||!w.stage)return false;
    w.petition=day;delete w.ruling;
  }else if(what==='mat'||what==='away'){
    const name=asking(stats,day,night);
    if(!name||what==='mat'&&!(inv.wood>=1))return false;
    if(what==='mat')inv.wood--;
    w.visit={d:day,name,kind:what};
  }else if(what==='resign'){
    if(!w.steward)return false;
    w.steward=0;w.policy='';
  }else if(Object.hasOwn(policies,what)){
    if(!w.steward||w.policy===what||!local||local.warrants.length)return false;
    w.policy=what;
  }else return false;
  return true;
}

// The council sits overnight and answers once.
export function hear(stats,day,local){
  const w=holding(stats);
  if(!w?.petition||day<=w.petition)return null;
  const c=complaint(stats,day);
  const why=local.warrants.length?'A warrant is open against you. Settle it first.':
    c&&!c.closed?'The timber complaint is still open. Answer it at the bridge notice.':
    w.stage<2?'Set the windows and hearth before asking again.':
    local.respect<TRUST?'Iron Vale does not know you well enough yet: '+local.respect+' of '+TRUST+' regard. Keep the house staffed or help Bram and Kaji.':'';
  const turned=w.log.findLast(n=>travellers.includes(n?.away)),seen=visitOf(w);
  const memory=seen&&seen.d<day?' '+seen.name+(seen.kind==='mat'?' told the council you found them a spare mat on Day ':' told the council you turned them away on Day ')+seen.d+'.':'';
  w.ruling={day,ok:!why,text:(why||'The council grants you stewardship. The road stays public.')+
    (memory||(!why&&turned?' '+turned.away+' testified that the beds were full on Day '+Number(turned.d)+'.':''))};
  if(!why)w.steward=day;
  delete w.petition;
  return w.ruling;
}
// One warm meal for the morning after a staffed night.
export function meal(stats,day){
  const w=holding(stats);
  if(!eligible(stats.lostForest)||!w||w.stage<3||w.lastWorked!==day-1||w.meal===day)return false;
  w.meal=day;
  return true;
}
export const hearth=(stats,day)=>{const w=holding(stats);return !!(eligible(stats.lostForest)&&w&&w.stage>=2&&funded(w))};

const cost=job=>job.wood+' wood · '+job.coin+' mon';
export function guide(f){
  if(!f?.campaign)return '';
  return '<details><summary>Roadside wayhouse</summary><p>From age 18 in free roam, or after finishing the campaign. Go to Copperleaf Press, read the Bridge notice and choose <b>Deed ledger</b>. The house stands on the grass west of the Press door. After leasing, choose <b>Show route</b> in the ledger or search for <b>Wayhouse</b> on your map. Reaching the house clears the mark.</p>'+
    '<p>Lease '+LEASE+' mon, once. Buy the lease out for '+BUYOUT+' mon to own the parcel. Until then, House Dain takes '+RENT+' mon from each staffed night’s takings.</p>'+
    repairs.map(r=>'<p>'+r.name+' · '+cost(r)+'. '+r.gain+'</p>').join('')+
    '<p>Keeper '+WAGE+' mon and 1 wood a night. Fill the wage box '+PURSE_STEP+' mon at a time and the woodpile '+FUEL_STEP+' wood at a time. An empty box or woodpile leaves the house idle. There is no debt and nothing is lost.</p>'+
    '<p>Stewardship is separate from owning. It needs repaired windows, '+TRUST+' Iron Vale regard, no warrant or open complaint, and the council’s answer the next day. You can resign. Three staffed nights earn 1 regard.</p>'+
    '<p>Entrance lanterns stay after you resign or change the rules, and cost nothing to light. Earlier paid crossing nights count.</p>'+
    Object.values(policies).map(r=>'<p>'+r.title+': '+r.text+'</p>').join('')+
    '<p>When the last bed fills at night, look for a traveller on the bench. Choose <b>Tend</b> to offer shelter or turn them away. The spare mat costs 1 wood from your bag for the fire. The guest pays nothing. If you leave without answering, they go without a bed. Your first guest on the mat earns 1 Iron Vale regard. With two beds, look during a shortage or on nights numbered 3, 6, 9 and so on while prices are low.</p></details>';
}

const button=(what,label,off)=>'<button data-way="'+what+'"'+(off?' disabled':'')+'>'+label+'</button>';
// `here` is the house itself. Deeds are signed only at the Press.
const safe=text=>String(text??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function board(p,day,here,local,night){
  const stats=p.stats,w=record(stats),coin=Number(p.inv.coin)||0,wood=Number(p.inv.wood)||0;
  let h='<header><div><small>Iron Vale</small><h2 id="writTitle">Wayhouse</h2></div><button data-writ="shut" aria-label="Close ledger">✕</button></header>'+
    '<p class="writYard">You carry '+coin+' mon and '+wood+' wood.</p>';
  const guest=here?asking(stats,day,night):'';
  if(guest)h+='<section class="wayGuest"><h3>'+guest+' asks for shelter</h3><p>'+(w.stage>=3?'Both beds are':'The bed is')+' taken. Use 1 wood to keep the fire lit. The guest pays nothing.'+(w.hosted?'':' Your first guest on the mat earns 1 Iron Vale regard.')+'</p>'+
    '<div class="wayFunds">'+button('mat','Spare mat · 1 wood',wood<1)+button('away','Turn them away')+'</div></section>';
  const seen=w&&visitOf(w);
  if(seen)h+='<p class="writYard"><b>Tamsin’s note · Day '+safe(seen.d)+'.</b> '+(seen.kind==='mat'?seen.name+(seen.d<day?' had':' has')+' the spare mat. We used one piece of firewood and charged no rent.'+(w.hosted===seen.d?' Iron Vale regard rose by one.':''):'I had to turn '+seen.name+' away.')+'</p>';
  if(!w)return h+'<p>West of the Press · Rent is '+RENT+' mon per staffed night until you own it.</p>'+
    '<p>'+repairs.map(r=>r.item+' · '+cost(r)).join('<br>')+'<br>Keeper · '+WAGE+' mon and 1 wood a night<br>Buyout '+BUYOUT+' mon · Council vote to govern.</p>'+
    button('lease','Sign the lease · '+LEASE+' mon',coin<LEASE);
  if(!here)h+=button('route',stats.marks?.[1]?.field==='wayhouse'?'Clear route':'Show route');
  h+='<h3>Title</h3><p>'+(w.title?'You own the land. Signed Day '+safe(w.title)+'. No ground rent due.':'Leased on Day '+safe(w.day)+'. House Dain takes '+RENT+' mon per staffed night.')+'</p>';
  if(!w.title&&!here)h+=button('buyout','Buy out the lease · '+BUYOUT+' mon',coin<BUYOUT);
  h+='<h3>Building · '+safe(w.stage)+' of 3</h3>';
  const job=repairs[w.stage];
  h+=job?'<p>'+job.gain+'</p>'+button('repair'+(w.stage+1),job.name+' · '+cost(job),coin<job.coin||wood<job.wood):'<p>Roof, windows, kitchen and both bunks are sound.</p>';
  if(!w.stage)return h;
  const lit=lanterns(w);
  if(lit||w.policy==='crossing')h+='<h3>Entrance lanterns · '+lit+' of '+EARNED+'</h3><p>'+(lit<EARNED?'Fund the public crossing for another night to add a lantern.':'All three are hung.')+(lit?' The lanterns stay lit every night for free.':'')+'</p>';
  const on=funded(w),nights=Math.min(w.fuel,Math.floor(w.purse/nightly(w)));
  h+='<h3>'+keeperName+' · '+(on?nights+(nights===1?' night':' nights')+' covered':w.keeper?'Off duty':'Keeper')+'</h3>'+
    '<p>Each night costs '+nightly(w)+' mon and 1 wood. '+(!w.keeper?'Hire Tamsin to welcome travellers.':!on?'Restock to reopen.':'')+'</p>'+
    '<p class="writYard">Wage box '+safe(w.purse)+' mon · Woodpile '+safe(w.fuel)+' · Till '+safe(w.till)+' mon</p>'+
    (!w.keeper?button('hire','Hire '+keeperName):'')+
    '<div class="wayFunds">'+button('pay','Deposit '+PURSE_STEP+' mon',coin<PURSE_STEP||w.purse+PURSE_STEP>PURSE_MAX)+
    button('fuel','Stack '+FUEL_STEP+' wood',wood<FUEL_STEP||w.fuel+FUEL_STEP>FUEL_MAX)+
    button('withdraw','Withdraw wages',!w.purse)+button('collect','Collect takings',!w.till)+'</div>';
  if(here){
    if(w.stage>=2)h+=button('warm','Warm your hands at the hearth',!on);
    if(w.stage>=3)h+=button('meal','Take the keeper’s meal',w.lastWorked!==day-1||w.meal===day);
  }
  if(w.keeper)h+=button('dismiss','Let the keeper go');
  h+='<h3>Stewardship</h3>';
  if(w.ruling)h+='<p class="writYard wayRuling">Day '+safe(w.ruling.day)+' · '+safe(w.ruling.text)+'</p>';
  if(w.steward){
    h+='<p>Choose how the house serves the road.</p>';
    if(local.warrants.length)h+='<p>Clear your warrant before changing the rules.</p>';
    for(const [key,r] of Object.entries(policies))h+='<p>'+r.text+'</p><button data-way="'+key+'" aria-pressed="'+(w.policy===key)+'"'+(local.warrants.length?' disabled':'')+'>'+r.title+(w.policy===key?' ✓':'')+' · '+Math.min(EARNED,w[key])+'/'+EARNED+'</button>';
    h+=button('resign','Resign stewardship');
  }else{
    h+='<p>Iron Vale regard '+local.respect+' of '+TRUST+'. Staff three nights for 1 regard. Help Bram or Kaji to earn more. Repair the windows and clear any charge before the hearing.</p>'+
      (w.petition?'<p>Your petition is before the council. Its answer comes tomorrow.</p>':button('petition','Ask the council for stewardship'));
  }
  h+='<h3>Night register</h3>';
  if(!w.log.length)h+='<p>No staffed nights yet.</p>';
  for(const n of w.log.slice(-LOG_MAX).reverse())if(Array.isArray(n?.names))h+='<article><small>Night of Day '+safe(n.d)+'</small><b>'+safe(n.names.join(' and ')||'No paying guest')+'</b><p>Paid '+safe(n.take)+' mon · wages and chest '+safe(n.cost)+(n.rent?' · ground rent '+safe(n.rent):'')+(n.away?'. No bed for '+safe(n.away):'')+(n.visit==='mat'?'. Spare mat for '+safe(n.visitor)+', for 1 wood':n.visit==='away'?'. Turned away · '+safe(n.visitor):'')+'.</p></article>';
  return h;
}
