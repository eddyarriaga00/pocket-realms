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
import {trailProfile} from '../js/map.js';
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

// The parcel stands on clear ground, and the prompt stays off the Press queue.
const world=genWorld(FLOORS[1].seed,1),press=world.sites.find(o=>o.id===writ.PRESS).door,pad=parcel(world,T);
assert.deepEqual(pad,{x:press.x/T+way.site.x,z:press.y/T+way.site.z});
const solid=(x,z,r)=>wayhouseSolid(pad,x,z,r);
const route=trailProfile({cost:new Float32Array(N*N).fill(1)},forestTrails('Walk',adult().stats.lostForest,{annex:pad,extra:solid}));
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
    closeTalk(){},sfx(){},toast(){},jlog(){},renderInv(){},give(){},save:()=>out.saves++};
  runInNewContext(code,c);
  const tap=(name,value,wait=400)=>{
    now+=wait;
    assert.ok(box.innerHTML.includes('data-'+name+'="'+value+'"'),value+' is on the page');
    on.click({target:{closest:q=>q==='[data-'+name+']'?{dataset:{[name]:value}}:null}});
  };
  return {c,P,box,out,edge,tap,rotate:()=>on.realmsviewport(),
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
// No road stop or street object can be in reach from the wayhouse zone.
for(let x=pad.x-4;x<=pad.x+4;x+=.25)for(let z=pad.z-3;z<=pad.z+4;z+=.25){
  if(!way.atSite(press,x*T,z*T,T))continue;
  for(const o of world.sites)assert.ok(Math.hypot(o.door.x-x*T,o.door.y-z*T)>26,o.name);
  for(const o of world.objects)if(['bell','trial','cache','qboard','car'].includes(o.type))
    assert.ok(Math.hypot(o.x-x*T,o.y-z*T)>30,o.type);
}
console.log('Wayhouse: gates, deeds, payday, absence, council, policies, slots and the Press order passed');
