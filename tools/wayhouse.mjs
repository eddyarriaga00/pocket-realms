import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as way from '../js/eclipse/wayhouse.js';
import * as writ from '../js/eclipse/timber-writ.js';
import * as charter from '../js/eclipse/charters.js';
import {region,storeBonus} from '../js/eclipse/charters.js';
import {checkpoint} from '../js/checkpoint.js';
import {slotWriter} from '../js/save-guard.js';
import {genWorld,FLOORS,N,T} from '../js/world.js';
import {forestTrails} from '../js/eclipse/trails.js';
import {trailProfile,findRoute} from '../js/map.js';
import {parcel,onParcel,wayhouseSolid} from '../js/eclipse/wayhouse-site.js';

const adult=(extra={})=>({inv:{coin:200,wood:80},stats:{lostForest:{campaign:true,step:20,away:true,age:18,mode:'standard',...extra}}});
const local=(respect=3,warrants=[])=>({respect,warrants});
const iron=(p,day)=>region(p.stats,'iron',day);
const reload=p=>JSON.parse(JSON.stringify(checkpoint({name:"Ash",x:1,y:1,hp:1,floors:{},...p},{t:.2,day:1},1,{},[])));
const loaded=p=>{const s=reload(p);return {inv:s.inv,stats:s.stats}};
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
function refused(p,what,day=1,l=local()){
  const before=JSON.stringify(p);
  assert.equal(way.act(p,what,day,l),false,what);
  assert.equal(JSON.stringify(p),before,what+' changed the save');
}
function built(stage=3,day=1,extra){
  const p=adult(extra);
  assert.ok(way.act(p,'lease',day));
  for(let n=1;n<=stage;n++)assert.ok(way.act(p,'repair'+n,day));
  return p;
}
const staffed=(p,day,pay=4,fuel=4)=>{
  if(!p.stats.wayhouse.keeper)assert.ok(way.act(p,'hire',day));
  for(let n=0;n<pay;n++)assert.ok(way.act(p,'pay',day));
  for(let n=0;n<fuel;n++)assert.ok(way.act(p,'fuel',day));
};
const steward=(p,day)=>{
  assert.ok(way.act(p,'petition',day));
  assert.equal(way.hear(p.stats,day,local()),null);
  assert.ok(way.hear(p.stats,day+1,local()).ok);
};

// Age, childhood, Classic and saves that never opted in.
for(const f of [undefined,{},{away:true,age:30},{done:true},{campaign:true,age:18},{campaign:true,away:true},
  {campaign:true,away:true,age:17},{campaign:true,away:true,age:18,child:{done:false}},{campaign:true,done:true,child:{done:false}}]){
  assert.equal(way.eligible(f),false);
  refused({inv:{coin:99,wood:99},stats:{lostForest:f}},'lease');
}
for(const f of [{campaign:true,away:true,age:18},{campaign:true,done:true},{campaign:true,away:true,age:'18',mode:'hardcore'}])assert.ok(way.eligible(f));
for(const stats of [{},adult().stats,{wayhouse:null},{wayhouse:{v:9}}]){
  const before=JSON.stringify(stats);
  assert.equal(way.wayhouseView(stats,9,true),null);
  assert.equal(way.settle(stats,9),0);
  assert.equal(way.hear(stats,9,local()),null);
  assert.equal(way.standing(stats,'iron'),0);
  assert.equal(way.bonus(stats,2,9),0);
  assert.equal(JSON.stringify(stats),before);
}

// Lease, buyout and repairs take exact amounts once.
const poor=adult();poor.inv={coin:way.LEASE-1,wood:0};refused(poor,'lease');
const p=adult();p.inv={coin:100,wood:13};
for(const what of ['buyout','repair1','hire','petition'])refused(p,what);
assert.ok(way.act(p,'lease',1));assert.equal(p.inv.coin,88);refused(p,'lease');
assert.equal(way.wayhouseView(p.stats,1,true).stage,0);
refused(p,'hire');refused(p,'repair2');
assert.ok(way.act(p,'repair1',1));same(p.inv,{coin:80,wood:9});refused(p,'repair1');
assert.ok(way.act(p,'repair2',1));assert.ok(way.act(p,'repair3',1));same(p.inv,{coin:52,wood:0});refused(p,'repair3');
refused(p,'fuel');
assert.ok(way.act(p,'buyout',1));assert.equal(p.inv.coin,12);refused(p,'buyout');
assert.equal(way.wayhouseView(p.stats,1,false).title,true);
assert.equal(way.wayhouseView(p.stats,1,false).steward,false);
assert.ok(way.act(p,'pay',1));refused(p,'pay');refused(p,'low');

// Payday is once a morning. Saving before or after it reaches the same ledger.
const worker=built(3);staffed(worker,1,1,1);
const before=loaded(worker);
assert.equal(way.settle(worker.stats,1),0);
assert.equal(way.settle(worker.stats,2),1);
const after=loaded(worker);
assert.equal(way.settle(before.stats,2),1);
same(before.stats.wayhouse,worker.stats.wayhouse);
assert.equal(way.settle(after.stats,2),0);
same(after.stats.wayhouse,worker.stats.wayhouse);
same([worker.stats.wayhouse.purse,worker.stats.wayhouse.fuel],[6,2]);
assert.equal(worker.stats.wayhouse.till,worker.stats.wayhouse.log[0].take-way.RENT);
const till=worker.stats.wayhouse.till,coin=worker.inv.coin;
assert.ok(way.act(worker,'collect',2));assert.equal(worker.inv.coin,coin+till);refused(worker,'collect',2);

// A long absence stops when the box is empty. No debt, no lost holding.
assert.equal(way.settle(worker.stats,40),2);
const idle=worker.stats.wayhouse;
assert.deepEqual([idle.stage,idle.keeper,idle.purse,idle.fuel,idle.settled],[3,1,2,0,40]);
const held=way.wayhouseView(worker.stats,40,true);
assert.deepEqual([held.keeper,held.lit,held.guests,held.task],[false,false,0,'away']);
const money=worker.inv.coin;
assert.ok(way.act(worker,'withdraw',40));assert.equal(worker.inv.coin,money+2);refused(worker,'withdraw',40);
// Refilling does not pay for the nights already missed.
staffed(worker,40,1,1);assert.equal(way.settle(worker.stats,40),0);
assert.equal(idle.worked,3);
// The register stays bounded.
const long=built(3);
for(let day=1;day<40;day+=3){staffed(long,day,1,1);way.settle(long.stats,day+3)}
assert.ok(long.stats.wayhouse.worked>way.LOG_MAX);
assert.equal(long.stats.wayhouse.log.length,way.LOG_MAX);

// The same holding shows the day and night schedule without being changed.
const home=built(3);staffed(home,1);
const text=JSON.stringify(home.stats);
const night=way.wayhouseView(home.stats,1,true),noon=way.wayhouseView(home.stats,1,false);
assert.deepEqual([night.stage,night.keeper,night.lit,night.policy,night.task,night.keeperName],[3,true,true,'none','door',way.keeperName]);
assert.deepEqual([noon.keeper,noon.lit,noon.guests,noon.guestNames.length],[true,false,0,0]);
for(let day=1;day<9;day++){
  const v=way.wayhouseView(home.stats,day,true);
  assert.ok((v.guests===1||v.guests===2)&&v.guestNames.length===v.guests&&new Set(v.guestNames).size===v.guests);
}
assert.equal(new Set([1,2,3].map(d=>way.wayhouseView(home.stats,d,false).task)).size,3);
assert.equal(JSON.stringify(home.stats),text);
const small=built(1);staffed(small,1);
assert.deepEqual([way.wayhouseView(small.stats,1,true).guests,way.wayhouseView(small.stats,1,true).lit],[1,false]);
assert.ok(way.wayhouseView(small.stats,1,true).turnedAway);

// Meals and the hearth need repairs and a staffed house.
assert.equal(way.meal(home.stats,1),false);
way.settle(home.stats,2);
assert.ok(way.meal(home.stats,2));assert.equal(way.meal(loaded(home).stats,2),false);
assert.ok(way.hearth(home.stats,2));assert.equal(way.hearth(small.stats,1),false);

// Staffed nights are remembered locally. Idle nights are not.
const known=built(2),start=iron(known,1).respect;
staffed(known,1,1,1);way.settle(known.stats,30);
assert.equal(iron(known,30).respect,start+1);
assert.equal(iron(built(2),30).respect,start);

// The council answers the next day, with a reason when it says no.
const ask=(stage,l,stats={})=>{
  const q=built(stage);Object.assign(q.stats,stats);
  assert.ok(way.act(q,'petition',1));refused(q,'petition');
  const r=way.hear(q.stats,2,l);
  assert.equal(way.hear(q.stats,3,l),null);
  return [r,q];
};
assert.match(ask(1,local())[0].text,/windows/);
assert.match(ask(2,local(2))[0].text,/2 of 3/);
assert.match(ask(2,local(9,['bram']))[0].text,/warrant/);
const [no,again]=ask(2,local(0));
assert.equal(no.ok,false);assert.ok(way.act(again,'petition',3));
const [yes,ruler]=ask(2,local());
assert.ok(yes.ok&&ruler.stats.wayhouse.steward===2&&!ruler.stats.wayhouse.title);

// The Pass 9 timber complaint delays stewardship until it is answered.
const charged=built(2);
writ.sign(charged.stats,'shelter',1,['bram']);
way.act(charged,'petition',2);
assert.match(way.hear(charged.stats,3,local(9)).text,/complaint/);
charged.inv.wood=writ.AMENDS;assert.ok(writ.amend(charged,3));
way.act(charged,'petition',3);assert.ok(way.hear(charged.stats,4,local(9)).ok);
// A closed crossing fills both beds and never touches the deeds or the order.
const war=built(3);writ.sign(war.stats,'close',1,[]);staffed(war,2,1,1);
const order=JSON.stringify(war.stats.timberWrit);
assert.equal(way.wayhouseView(war.stats,2,true).guests,2);
way.settle(war.stats,9);
assert.equal(JSON.stringify(war.stats.timberWrit),order);
assert.equal(war.stats.wayhouse.stage,3);
assert.deepEqual(writ.kindling(war.stats,2),{count:2,price:10});

// Policies are chosen, paid for and earned over three staffed nights.
function run(policy){
  const q=built(3);steward(q,1);
  assert.equal(way.wayhouseView(q.stats,2,false).policy,'none');
  if(policy){assert.ok(way.act(q,policy,2,local()));refused(q,policy,2)}
  staffed(q,2,2,1);
  return q;
}
const rank=(q,key)=>region(q.stats,key,9).respect;
const plain=run();way.settle(plain.stats,5);
const low=run('low');way.settle(low.stats,5);
assert.equal(rank(low,'iron'),rank(plain,'iron')+2);
assert.ok(low.stats.wayhouse.log.every(n=>n.names.length===2&&n.take===4));
const guard=run('guard');
assert.equal(storeBonus(guard.stats,2,2),0);
way.settle(guard.stats,5);
assert.equal(guard.stats.wayhouse.purse,4);
assert.equal(way.bonus(guard.stats,2,5),1);
assert.equal(way.bonus(guard.stats,3,5),0);
assert.equal(storeBonus(guard.stats,2,5),storeBonus(plain.stats,2,5)+1);
assert.equal(way.bonus(guard.stats,2,6),0);
const crossing=run('crossing');way.settle(crossing.stats,4);
for(const key of ['lantern','tide'])assert.equal(rank(crossing,key),rank(plain,key));
way.settle(crossing.stats,5);
for(const key of ['lantern','tide'])assert.equal(rank(crossing,key),rank(plain,key)+1);
// Lanterns follow paid crossing nights, then stay. Older saves already carry the count.
const lamps=q=>way.wayhouseView(q.stats,9,true).lamps;
const lit=run('crossing'),entrance=()=>way.board(lit,2,false,local());
assert.equal(lamps(lit),0);assert.match(entrance(),/Entrance lanterns · 0 of 3/);
for(const [day,count] of [[3,1],[4,2],[5,3]]){
  way.settle(lit.stats,day);
  assert.equal(lamps(lit),count);assert.equal(lamps(loaded(lit)),count);
}
const paid=JSON.stringify(lit.inv);
assert.ok(way.act(lit,'resign',5));assert.ok(way.act(lit,'dismiss',5));
assert.deepEqual([lamps(lit),JSON.stringify(lit.inv)],[3,paid]);
assert.match(entrance(),/Entrance lanterns · 3 of 3/);
assert.equal(lamps(loaded(lit)),3,'resigned lanterns survive reload');
lit.stats.wayhouse.crossing=40;assert.equal(lamps(lit),3);
for(const bad of [undefined,-1,'2',1.5,NaN]){lit.stats.wayhouse.crossing=bad;assert.equal(lamps(lit),0,String(bad))}
for(const policy of ['low','guard']){const q=run(policy);way.settle(q.stats,9);assert.equal(lamps(q),0)}
const unpaid=run('crossing');assert.ok(way.act(unpaid,'withdraw',2));assert.ok(way.act(unpaid,'pay',2));
assert.equal(way.settle(unpaid.stats,40),2);assert.equal(lamps(unpaid),2,'idle nights hang nothing');

assert.ok(way.act(crossing,'resign',5));refused(crossing,'resign',5);refused(crossing,'low',5);
assert.equal(way.wayhouseView(crossing.stats,5,false).policy,'none');
assert.equal(crossing.stats.wayhouse.stage,3);

// Two slots keep their own deeds.
const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
const one=slotWriter(storage,'one',null),two=slotWriter(storage,'two',null);
one(reload(built(3)));two(reload(adult()));
const slot=k=>JSON.parse(disk.get(k)).stats;
assert.equal(way.wayhouseView(slot('one'),1,false).stage,3);
assert.equal(way.wayhouseView(slot('two'),1,false),null);

// Costs are visible before purchase. Nothing arrives preselected.
const help=way.guide(adult().stats.lostForest);
for(const n of [way.LEASE+' mon',way.BUYOUT+' mon',way.WAGE+' mon',...way.repairs.map(r=>r.wood+' wood · '+r.coin+' mon'),'west of the Press door','18'])assert.ok(help.includes(n),n);
assert.equal(way.guide(undefined),'');
const offer=way.board(adult(),1,false,local());
assert.match(offer,/data-way="lease"/);assert.match(offer,/Buyout 40 mon/);
const broke=adult();broke.inv={coin:0,wood:0};
assert.match(way.board(broke,1,false,local()),/data-way="lease" disabled/);
const chooser=way.board(ruler,2,false,local());
assert.equal((chooser.match(/aria-pressed="false"/g)||[]).length,3);
assert.ok(!chooser.includes('aria-pressed="true"')&&!chooser.includes('autofocus'));
assert.match(chooser,/data-way="buyout"/);
assert.doesNotMatch(way.board(ruler,2,true,local()),/data-way="(lease|buyout)"/);

const detour=built();staffed(detour,1,1,1);
detour.stats.lostForest.away=detour.stats.lostForest.done=false;
assert.equal(way.settle(detour.stats,2),1);
refused(detour,'collect',2);
detour.stats.lostForest.away=true;
assert.equal(way.settle(detour.stats,2),0);
detour.stats.wayhouse.log[0].names=['<b>guest</b>'];
assert.match(way.board(detour,2,true,local()),/&lt;b&gt;guest/);

// A full house at night asks once, and either answer or none is safe.
const full=(stage=1,day=1,extra)=>{const q=built(stage,day,extra);staffed(q,day,2,3);q.inv.wood=1;return q};
const answer=(q,what,day=1,night=true)=>way.act(q,what,day,local(),night);
const view=(q,day=1,night=true)=>way.wayhouseView(q.stats,day,night);
const porch=full(),knock=view(porch);
assert.equal(knock.visit,'waiting');
assert.ok(knock.visitor&&!knock.guestNames.includes(knock.visitor));
assert.deepEqual([view(porch,1,false).visit,view(porch,1,false).visitor],['','']);
const offered=way.board(porch,1,true,local(),true);
assert.ok(offered.includes(knock.visitor+' asks for shelter')&&offered.indexOf('data-way="mat"')<offered.indexOf('<h3>Title'));
assert.ok(offered.includes('data-way="away"')&&offered.includes('data-way="dismiss"')&&!offered.includes('aria-pressed'));
assert.doesNotMatch(way.board(porch,1,false,local(),true),/data-way="(mat|away)"/);
assert.doesNotMatch(way.board(porch,1,true,local(),false),/data-way="(mat|away)"/);
for(const what of ['mat','away'])assert.equal(answer(porch,what,1,false),false);
porch.inv.wood=0;assert.equal(answer(porch,'mat'),false);
assert.match(way.board(porch,1,true,local(),true),/data-way="mat" disabled/);
porch.inv.wood=1;
// Nothing done is the ordinary night.
const ignored=loaded(porch);way.settle(ignored.stats,2);
assert.deepEqual([ignored.stats.wayhouse.log[0].away,ignored.stats.wayhouse.log[0].visit,ignored.stats.wayhouse.hosted,ignored.inv.wood],[knock.visitor,undefined,undefined,1]);
const refusedGuest=loaded(porch);assert.ok(answer(refusedGuest,'away'));
assert.equal(refusedGuest.inv.wood,1);assert.equal(answer(refusedGuest,'mat'),false);
assert.deepEqual([view(refusedGuest).visit,view(refusedGuest).visitor],['away','']);
way.settle(refusedGuest.stats,2);
assert.deepEqual([refusedGuest.stats.wayhouse.log[0].visit,refusedGuest.stats.wayhouse.till,refusedGuest.stats.wayhouse.hosted],['away',ignored.stats.wayhouse.till,undefined]);
assert.ok(answer(porch,'mat'));assert.equal(porch.inv.wood,0);
porch.inv.wood=5;for(const what of ['mat','away'])assert.equal(answer(porch,what),false);
assert.equal(porch.inv.wood,5);
const kept=loaded(porch);
assert.deepEqual([view(kept).visit,view(kept).visitor,view(kept).turnedAway],['mat',knock.visitor,'']);
assert.equal(way.asking(kept.stats,1,true),'');
const base=iron(kept,1).respect;
assert.equal(way.settle(kept.stats,2),1);assert.equal(way.settle(loaded(kept).stats,2),0);
const night1=kept.stats.wayhouse.log[0];
assert.deepEqual([night1.d,night1.visitor,night1.visit,night1.take,kept.stats.wayhouse.till],[1,knock.visitor,'mat',3,ignored.stats.wayhouse.till]);
assert.equal(iron(kept,2).respect,base+1);
assert.match(way.board(kept,2,true,local(),false),new RegExp('Tamsin’s note · Day 1\\.</b> '+knock.visitor));
assert.ok(answer(kept,'mat',2)||way.asking(kept.stats,2,true)==='');
way.settle(kept.stats,3);assert.equal(iron(kept,3).respect,base+1,'regard is earned once');
// Long absence: the answered night first, then ordinary nights.
const gone=loaded(porch);way.settle(gone.stats,40);
assert.equal(gone.stats.wayhouse.log.filter(n=>n.visit).length,1);
assert.deepEqual([gone.stats.wayhouse.log[0].d,gone.stats.wayhouse.log[0].visit],[1,'mat']);
// The paid-for guest stays through staffing, upgrade and price changes.
for(const change of ['dismiss','withdraw']){
  const q=loaded(porch);assert.ok(answer(q,change));
  assert.deepEqual([view(q).visitor,view(q).visit,view(q).guests],[knock.visitor,'mat',0]);
  assert.equal(way.settle(q.stats,9),1);
  assert.deepEqual([q.stats.wayhouse.log[0].visitor,q.stats.wayhouse.log[0].take,q.stats.wayhouse.log[0].cost,q.stats.wayhouse.fuel,q.stats.wayhouse.hosted],[knock.visitor,0,0,9,1]);
}
for(const what of ['mat','away']){
  const q=full();assert.ok(answer(q,what));
  q.inv.wood=20;for(const n of [2,3])assert.ok(answer(q,'repair'+n));
  Object.assign(q.stats.wayhouse,{steward:1,policy:'low'});
  assert.ok(!view(q).guestNames.includes(knock.visitor));
  assert.equal(view(q).visit,what);
  way.settle(q.stats,2);
  assert.ok(!q.stats.wayhouse.log[0].names.includes(knock.visitor));
}
// Two beds overflow only on some crowded nights, and keep both regulars.
const roomy=full(3);
for(let d=1;d<8;d++)assert.equal(way.asking(roomy.stats,d,true),'');
writ.sign(roomy.stats,'close',1,[]);
assert.equal(view(roomy,2).visit,'waiting');
assert.deepEqual([view(roomy,2).guests,view(roomy,2).guestNames.includes(view(roomy,2).visitor)],[2,false]);
assert.match(way.board(roomy,2,true,local(),true),/Both beds are/);
const cheap=full(3);Object.assign(cheap.stats.wayhouse,{steward:1,policy:'low'});
for(let d=1;d<10;d++)assert.equal(!!way.asking(cheap.stats,d,true),d%3===0,'low prices, day '+d);
// The hearing names the real answer.
for(const [what,text] of [['mat','found them a spare mat on Day 1'],['away','turned them away on Day 1']]){
  const q=full(2);assert.ok(answer(q,what));assert.ok(answer(q,'petition'));
  way.settle(q.stats,2);
  const r=way.hear(q.stats,2,local());
  assert.ok(r.ok&&r.text.includes(view(porch).visitor+' told the council you '+text),r.text);
}
// Saved text is never trusted, old saves and story detours never ask.
const forged=full();forged.stats.wayhouse.visit={d:1,name:'<img src=x>',kind:'mat'};
assert.equal(view(forged).visit,'waiting');
forged.stats.wayhouse.log=[{d:1,names:['<i>'],away:'<b>',visit:'mat',visitor:'<img>',take:'<a>',rent:'<s>',cost:'<u>'}];
assert.doesNotMatch(way.board(forged,1,true,local(),true),/<(img|i|b>&|a|s|u)[ >]/);
// A visit must be dated on a settled day and name that night's overflow guest.
const plainNight=view(full());
for(const bad of [{d:5,name:view(full(1,5),5).visitor},{d:0,name:'Wen the salt carrier'},{d:-1,name:'Old Hatch'},
  {d:1,name:plainNight.guestNames[0]},{d:1,name:'Old Hatch'}].map(v=>({...v,kind:'mat'}))){
  const q=full();q.stats.wayhouse.visit=bad;
  assert.deepEqual([view(q).visit,view(q).guestNames,view(q).visitor],['waiting',plainNight.guestNames,plainNight.visitor],JSON.stringify(bad));
  assert.doesNotMatch(way.board(q,1,true,local(),true),/Tamsin’s note/);
  q.inv.wood=6;staffed(q,1,0,2);way.settle(q.stats,9);
  assert.ok(q.stats.wayhouse.log.length>=5&&q.stats.wayhouse.log.every(n=>!n.visit),JSON.stringify(bad));
  assert.equal(q.stats.wayhouse.hosted,undefined);
}
// The third caller only exists once there are two beds.
const third=full();third.stats.wayhouse.visit={d:1,name:view(full(3,1),1).guestNames[0],kind:'mat'};
assert.equal(view(third).visit,'waiting');
const early=full();early.stats.lostForest.away=false;
assert.deepEqual([way.asking(early.stats,1,true),view(early).visit],['','']);
const old=loaded(full());assert.equal(old.stats.wayhouse.v,1);assert.equal(view(old).visit,'waiting');
const slotA=slotWriter(storage,'mat',null),slotB=slotWriter(storage,'none',null);
slotA(reload(porch));slotB(reload(full()));
assert.equal(way.wayhouseView(slot('mat'),1,true).visit,'mat');
assert.equal(way.wayhouseView(slot('none'),1,true).visit,'waiting');
assert.match(way.guide(adult().stats.lostForest),/spare mat costs 1 wood/);

// The parcel stands on clear ground, and the prompt stays off the Press queue.
const world=genWorld(FLOORS[1].seed,1),press=world.sites.find(o=>o.id===writ.PRESS).door,pad=parcel(world,T);
assert.deepEqual(pad,{x:press.x/T+way.site.x,z:press.y/T+way.site.z});
const solid=(x,z,r)=>wayhouseSolid(pad,x,z,r);
const route=trailProfile({cost:new Float32Array(N*N).fill(1)},forestTrails('Walk',adult().stats.lostForest,{annex:pad,extra:solid}));
assert(solid(pad.x+1.1,pad.z+1.05,.3),'the bench blocks walking through a guest');
assert(!solid(pad.x-1.1,pad.z+1.1,.3),'the opposite side stays open');
for(let z=0;z<3;z+=.1)assert.equal(solid(pad.x,pad.z+z,.375),false,'aisle blocked');
for(const [x,z] of [[1.5,0],[-1.5,0],[0,-1],[2,1],[-2,1],[1,-1.5]]){
  assert(solid(pad.x+x,pad.z+z,.3));
  assert(!wayhouseSolid(null,pad.x+x,pad.z+z,.3));
}
for(let j=Math.floor(pad.z-2);j<=pad.z+2;j++)for(let i=Math.floor(pad.x-3);i<=pad.x+3;i++){
  route.ensure(j);
  assert.equal(route.cost[j*N+i]===0,solid(i+.5,j+.5,.3),'GPS '+i+','+j);
  if(!onParcel(pad,i+.5,j+.5))continue;
  const k=j*N+i;
  assert.ok(world.tiles[k]>=2&&!world.lot[k]&&!world.road[k],'ground '+i+','+j);
  assert.ok(!world.grid[k].some(o=>!o.gone&&o.solid),'prop '+i+','+j);
}
const pin=way.routePin(pad);
assert.ok(way.atSite(press,pin.x*T,pin.y*T,T)&&!solid(pin.x,pin.y,.375));
assert.ok(Math.hypot(pin.x-press.x/T,pin.y-press.y/T)>2.2,'not already arrived at the Press');
assert.ok(findRoute(route,press.x/T|0,press.y/T|0,pin.x|0,pin.y|0)?.length>1,'walkable route');
assert.ok(way.atSite(press,pad.x*T,pad.z*T,T)&&way.atSite(press,pad.x*T,(pad.z+2)*T,T));
assert.equal(way.atSite(press,press.x,press.y,T),false);
assert.equal(way.atSite(undefined,press.x,press.y,T),false);
for(const choice of Object.keys(writ.choices)){
  const q=adult();writ.sign(q.stats,choice,1,['bram']);
  for(const day of [2,9])for(const a of writ.scene(q.stats,day).folk)
    assert.equal(way.atSite(press,press.x+a.x*T,press.y+a.z*T,T),false,choice);
}

// Run the panel and use-button code from game.js against a stand-in page.
const game=readFileSync('js/game.js','utf8');
const cut=(from,to)=>{
  const a=game.indexOf(from),b=game.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return game.slice(a,b);
};
const code=cut('// The Press notice never pauses the road.','// Cache the waiting places')+
  'function useHouse(useOk){'+cut('{ const house=wayNear();','\n  if(tale){')+'}'+
  'function dispatch(a){'+cut('if(a.wayhouse){','\n  if(a.roadStop){')+'}'+
  'this.panel=()=>({open:writOpen,page:writPage});';
const marks=cut('function markOf() {','\nfunction mapBase(');
function panel(hero,width=640,height=435){
  const on={},out={saves:0},edge=[];
  let now=1000,inside=true;
  const box={hidden:true,innerHTML:'',scrollTop:0,focus(){},contains:()=>false,
    style:{setProperty:(k,v)=>edge.push(v),removeProperty(){}},
    getBoundingClientRect:()=>({left:10,top:8}),addEventListener:(type,fn)=>on[type]=fn};
  const use={getBoundingClientRect:()=>({width:60,left:width-90,top:height-110})};
  const P={...hero,x:press.x,y:press.y};
  const c={writ,way,charter,P,T,FLOOR:1,boss:null,npcs:[],r3:null,blocked:()=>false,
    G3:{get indoor(){return inside}},world,clock:{day:1,night:false},
    ROOM:{get inside(){return inside},view:()=>({L:{press:true,people:[]}}),action:()=>({act:{do:'writ'}})},
    $:q=>q==='#writ'?box:use,document:{},performance:{now:()=>now},innerWidth:width,innerHeight:height,
    addEventListener:(type,fn)=>on[type]=fn,requestAnimationFrame:fn=>fn(),
    closeTalk(){},retiredPlace:/^$/,inTale:()=>true,MAP:{},gpsT:0,wayPlot:()=>pad,sfx(){},toast(){},jlog(){},renderInv(){},give(){},save:()=>out.saves++};
  runInNewContext(marks+code,c);
  const tap=(name,value,wait=400)=>{
    now+=wait;
    assert.ok(box.innerHTML.includes('data-'+name+'="'+value+'"'),value+' is on the page');
    on.click({target:{closest:q=>q==='[data-'+name+']'?{dataset:{[name]:value}}:null}});
  };
  return {c,P,box,out,edge,tap,wait:ms=>now+=ms,rotate:()=>on.realmsviewport(),
    leave(){inside=false;P.x=press.x;P.y=press.y+9*T;c.writTick()},
    enter(){inside=true},
    walk(){inside=false;P.x=pad.x*T;P.y=pad.z*T}};
}
for(const size of [[640,435],[435,640]]){
  const v=panel(adult(),...size),{c,P,box,tap}=v;
  c.roomWrit('writ',{id:writ.PRESS});
  assert.equal(c.panel().page,'notice');
  tap('way','page:ledger');
  assert.equal(c.panel().page,'ledger');
  tap('way','lease',0);
  assert.equal(P.stats.wayhouse,undefined,'a double tap does not sign');
  tap('way','lease');
  assert.deepEqual([P.inv.coin,v.out.saves],[200-way.LEASE,1]);
  v.rotate();
  assert.ok(c.panel().open&&c.panel().page==='ledger'&&v.edge.length);
  tap('way','page:notice');
  assert.match(box.innerHTML,/Copperleaf Crossing/);
  tap('way','page:ledger');
  // The ledger sets and clears the player's own pin, at no cost.
  const coin=P.inv.coin;
  P.stats.marks={1:{field:'grave',x:16,y:15}};
  c.confirm=()=>false;tap('way','route');
  assert.ok(c.panel().open&&P.stats.marks[1].field==='grave','cancel keeps the earlier marker');
  c.confirm=()=>true;tap('way','route');
  assert.equal(JSON.stringify(P.stats.marks[1]),JSON.stringify(way.routePin(pad)));
  assert.ok(!c.panel().open);
  c.roomWrit('writ',{id:writ.PRESS});tap('way','page:ledger');
  assert.match(box.innerHTML,/Clear route/);
  tap('way','route');
  assert.deepEqual([P.stats.marks[1],P.inv.coin],[null,coin]);
  c.roomWrit('writ',{id:writ.PRESS});tap('way','page:ledger');
  v.leave();
  assert.ok(!c.panel().open&&box.hidden);
  v.enter();c.roomWrit('writ',{id:writ.PRESS});
  assert.equal(c.panel().page,'notice');
  tap('writ','shut');
  // At the house the use button opens the ledger, without the deeds.
  v.walk();
  const prompt=c.useHouse(()=>true);
  assert.equal(prompt.sub,'Wayhouse');
  assert.equal(c.useHouse(()=>false),undefined,'another action can take its place');
  c.dispatch(prompt);
  assert.equal(c.panel().page,'house');
  assert.doesNotMatch(box.innerHTML,/data-way="(lease|buyout)"/);
  tap('way','repair1');
  assert.equal(P.stats.wayhouse.stage,1);
  c.writTick();assert.ok(c.panel().open);
  v.leave();assert.ok(!c.panel().open);
  v.walk();c.dispatch(c.useHouse(()=>true));
  assert.match(box.innerHTML,/Building · 1 of 3/);
  c.dispatch(prompt);assert.ok(!c.panel().open);
}
// The door offer through the real click handler: night falls, one tap, one spend.
{
  const q=full();q.inv.wood=4;
  const v=panel(q);v.walk();v.c.dispatch(v.c.useHouse(()=>true));
  assert.doesNotMatch(v.box.innerHTML,/data-way="mat"/);
  v.c.clock.night=true;v.c.writTick();
  assert.match(v.box.innerHTML,/asks for shelter/);
  v.tap('way','mat',0);assert.equal(v.P.inv.wood,4,'a shifting page takes no tap');
  // An open page is redrawn for the clock, not on every frame.
  const asks=v.c.way.asking;let calls=0;
  v.c.way={...v.c.way,asking:(...a)=>(calls++,asks(...a))};
  for(let n=0;n<60;n++)v.c.writTick();
  assert.equal(calls,0);
  v.c.way={...v.c.way,asking:asks};
  v.tap('way','mat');
  assert.deepEqual([v.P.inv.wood,v.out.saves,v.P.stats.wayhouse.visit.kind],[3,1,'mat']);
  assert(v.box.hidden,'answer exposes the guest');
  v.c.dispatch(v.c.useHouse(()=>true));
  assert.doesNotMatch(v.box.innerHTML,/data-way="(mat|away)"/);
  v.c.clock.day=2;v.c.clock.night=false;v.c.writTick();
  assert.deepEqual([v.P.stats.wayhouse.hosted,v.out.saves],[1,2]);
  // A button drawn for one night never answers the next one.
  v.c.clock.day=3;v.c.clock.night=true;v.c.writTick();
  assert.match(v.box.innerHTML,/data-way="mat"/);
  v.c.clock.day=5;v.wait(400);
  v.c.wayClick('mat');
  assert.deepEqual([v.P.inv.wood,v.P.stats.wayhouse.visit.d],[3,1]);
}
// A held deed never surfaces in a save without the campaign, the Classic rule.
for(const f of [undefined,{away:true,done:true,age:30},{campaign:false,done:true}]){
  const q=built(1);q.stats.lostForest=f;
  const v=panel(q);v.walk();
  assert.equal(v.c.useHouse(()=>true),undefined);
  v.enter();
  assert.equal(v.c.roomWrit('writ',{id:writ.PRESS}),false);
  assert.ok(!v.c.panel().open);
}
const hard=panel(built(1,1,{mode:'hardcore'}));hard.walk();
assert.equal(hard.c.useHouse(()=>true).sub,'Wayhouse');
// The real GPS tick: arrival, story detours and the quest it temporarily covers.
{
  const P={x:press.x,y:press.y,stats:{marks:{1:way.routePin(pad)},trackedQuest:'s1'}},toasts=[];
  let chapter=false;
  const c={P,T,way,writ,writDoor:()=>press,FLOOR:1,MAP:{},ROOM:{inside:false},HOME:{inside:false},G3:{indoor:false,storm:false},SET:{guidance:true},RACE:{on:false},
    qtCache:{x:pad.x*T+40*T,y:pad.z*T},qtT:0,traveling:false,historyTrail:{record(){}},grave:null,errands:{reach:2},gpsT:0,gpsKey:'',
    retiredPlace:/^$/,inTale:()=>true,inForestChapter:()=>chapter,mobility:()=>'Walk',directMode:()=>false,routeTolerance:()=>1,
    navigationProfile:()=>route,findRoute,joinRoute:r=>r,advanceRoute:()=>false,save(){},sfx(){},toast:t=>toasts.push(t)};
  runInNewContext(marks+cut('function mapRoute(dt) {','\nconst mapMetres'),c);
  const tick=()=>c.mapRoute(1),pin=()=>P.stats.marks[1]?.field;
  tick();
  assert.ok(!c.MAP.guide.quest&&c.MAP.route.length>1&&pin()==='wayhouse');
  P.x=pad.x*T;P.y=(pad.z+3.5)*T;tick();
  assert.equal(pin(),'wayhouse','a player on the road still needs guidance to Tend');
  chapter=true;P.x=pad.x*T;P.y=(pad.z+2.1)*T;tick();
  assert.ok(pin()==='wayhouse'&&c.MAP.guide.quest,'a story chapter keeps its own guidance and the stored pin');
  chapter=false;c.G3.indoor=true;tick();assert.equal(pin(),'wayhouse','no arrival indoors');
  c.G3.indoor=false;tick();
  assert.deepEqual([P.stats.marks[1],toasts],[null,['Arrived: Copperleaf wayhouse']]);
  tick();
  assert.ok(c.MAP.guide.quest&&P.stats.trackedQuest==='s1','the tracked quest leads again');
}
// The scene's cached view follows a new lantern, even with wages and wood unchanged.
{
  const world3d=readFileSync('js/r3d/world3d.js','utf8'),a=world3d.indexOf('function houseState('),b=world3d.indexOf('// Pose the traveller',a);
  assert.ok(a>=0&&b>a);
  const c={wayhouseView:way.wayhouseView,lastHouse:{}};
  runInNewContext(world3d.slice(a,b),c);
  const q=built(3),clock={day:2,night:true};
  assert.equal(c.houseState(q.stats,clock).lamps,0);
  q.stats.wayhouse.crossing=1;
  assert.equal(c.houseState(q.stats,clock).lamps,1);
}
// No road stop or street object can be in reach from the wayhouse zone.
for(let x=pad.x-4;x<=pad.x+4;x+=.25)for(let z=pad.z-3;z<=pad.z+4;z+=.25){
  if(!way.atSite(press,x*T,z*T,T))continue;
  for(const o of world.sites)assert.ok(Math.hypot(o.door.x-x*T,o.door.y-z*T)>26,o.name);
  for(const o of world.objects)if(['bell','trial','cache','qboard','car'].includes(o.type))
    assert.ok(Math.hypot(o.x-x*T,o.y-z*T)>30,o.type);
}
console.log('Wayhouse: gates, deeds, payday, absence, council, policies, slots and the Press order passed');
