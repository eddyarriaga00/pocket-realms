import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as writ from '../js/eclipse/timber-writ.js';
import {roadGreeting} from '../js/eclipse/road-trade.js';
import {report,region,societyBook,witnesses,witnessName} from '../js/eclipse/charters.js';
import {initRooms} from '../js/rooms.js';

const hero=(mode='standard',extra={})=>({inv:{coin:30,wood:4},stats:{lostForest:{campaign:true,away:true,mode,...extra}}});
const text=(s,day)=>writ.reports(s,day,witnessName).map(r=>[r.at,r.from,r.day,r.reliability,r.text].join(' ')).join('\n');
const reload=p=>JSON.parse(JSON.stringify(p));

// Old saves, Classic and an unfinished childhood keep ordinary stock and standing.
for(const stats of [{},{timberWrit:{choice:'oops',day:1,saw:[]}},{lostForest:{campaign:true,away:true}}]){
  const before=JSON.stringify(stats);
  assert.equal(writ.shortage(stats,9),null);
  assert.deepEqual(writ.kindling(stats,9),{count:3,price:9});
  assert.equal(writ.basket(stats,writ.PRESS,9,2),2);
  assert.equal(writ.scene(stats,9),null);
  assert.equal(writ.freshReports(stats,9),0);
  assert.equal(writ.bookEntry(stats,9),'');
  assert.deepEqual(writ.standingFrom(stats,'iron',9),{respect:0,fear:0});
  assert.equal(JSON.stringify(stats),before);
}
for(const f of [undefined,{away:true},{campaign:true},{campaign:true,away:true,child:{done:false}}])
  assert.equal(writ.sign({lostForest:f},'cross',1,[]),false);

for(const mode of ['standard','hardcore'])for(const choice of Object.keys(writ.choices))for(const saw of [[],['bram']]){
  const p=hero(mode,{age:16}),s=p.stats,c=writ.choices[choice];
  assert.ok(writ.sign(s,choice,5,saw));
  assert.equal(writ.sign(s,'close',5,saw),false);
  // Nothing moves and nobody distant knows before dawn.
  assert.equal(writ.shortage(s,5),null);
  assert.equal(writ.scene(s,5),null);
  assert.equal(writ.complaint(s,5),null);
  assert.equal(writ.reports(s,5).length,1);
  const next=writ.shortage(s,6);
  assert.equal(next,c);
  assert.ok(writ.kindling(s,6).price<=writ.PRICE_CAP);
  assert.ok(writ.basket(s,writ.PRESS,6,2)>=1);
  assert.equal(writ.basket(s,writ.LODGE,6,1),1);
  const view=writ.scene(s,6,12);
  assert.equal(view.lamps,c.lamps);
  assert.equal(view.folk.filter(a=>a.role!=='guard').length,c.queue);
  assert.ok(view.folk.some(a=>a.role==='guard'));
  assert.equal(new Set(view.folk.map(a=>a.key)).size,view.folk.length);
  assert.equal(!!writ.complaint(s,6),choice==='shelter'&&!!saw.length);
  const all=text(s,20);
  assert.equal(all.includes('A note from home'),!!saw.length);
  assert.equal(all.includes('Old Bram'),!!saw.length);
  assert.ok(!text(s,6).includes('Dawn Infirmary'));
  assert.ok(all.includes('Dawn Infirmary'));
  // Sleep, travel and reload reach the same morning from the saved date.
  const saved=reload(s);
  for(const day of [6,7,8,30]){
    assert.deepEqual(writ.scene(saved,day,3),writ.scene(s,day,3));
    assert.equal(text(saved,day),text(s,day));
    assert.equal(societyBook(saved,day),societyBook(s,day));
  }
  assert.ok(writ.freshReports(saved,30)>0);
  assert.equal(writ.freshReports(reload(saved),30),0);
  const open=writ.reopens(s.timberWrit);
  assert.equal(writ.shortage(s,open),null);
  assert.deepEqual(writ.kindling(s,open),{count:3,price:9});
  assert.equal(writ.scene(s,open).lamps,null);
  assert.equal(writ.scene(s,open).braces,0);
  const page=writ.board(p,6,[],witnessName);
  assert.ok(page.includes('One order, three laws')&&!page.includes('autofocus'));
}

// The same deed, judged on each side of a border.
const shelter=hero();
writ.sign(shelter.stats,'shelter',2,['bram']);
assert.ok(region(shelter.stats,'iron',3).fear>0);
assert.equal(region(shelter.stats,'iron',3).respect,0);
assert.equal(region(shelter.stats,'lantern',3).respect,2);
assert.notEqual(writ.judge('shelter','iron'),writ.judge('shelter','lantern'));
assert.match(text(shelter.stats,3),/sold for coin/);

// The false sale charge needs a receipt carried from the lodge.
assert.equal(writ.contest(shelter.stats,3),false);
assert.equal(writ.collectReceipt(shelter.stats,2),false);
assert.match(writ.board(shelter,3,[]),/data-writ="contest" disabled/);
assert.ok(writ.collectReceipt(shelter.stats,3));
assert.equal(writ.collectReceipt(shelter.stats,3),false);
assert.ok(writ.contest(shelter.stats,4));
assert.equal(region(shelter.stats,'iron',4).fear,1);
shelter.inv.wood=3;assert.equal(writ.amend(shelter,4),false);assert.equal(shelter.inv.wood,3);
shelter.inv.wood=5;assert.ok(writ.amend(shelter,4));assert.equal(shelter.inv.wood,1);
assert.equal(writ.amend(shelter,4),false);
assert.equal(region(reload(shelter.stats),'iron',5).fear,0);
assert.equal(writ.scene(shelter.stats,5).folk.filter(a=>a.role==='guard').length,1);

// An empty yard cannot be turned into a named charge, even with the receipt.
const unseen=hero();
writ.sign(unseen.stats,'shelter',2,[]);
writ.collectReceipt(unseen.stats,3);
assert.equal(writ.complaint(unseen.stats,9),null);
assert.equal(writ.amend(unseen,9),false);
assert.equal(region(unseen.stats,'iron',9).fear,0);

// A witness must be close to the Press door and in sight of it.
const door={x:0,y:0},bram={npc:true,id:'bram',x:2,y:0};
assert.deepEqual(witnesses(door,{x:0,y:1},[bram],1,()=>false),['bram']);
assert.deepEqual(witnesses(door,{x:0,y:1},[{...bram,x:20}],1,()=>false),[]);
assert.deepEqual(witnesses(door,{x:0,y:1},[bram],1,()=>true),[]);

// Room prompts reach the board and the guest book. Prices follow the Press only.
const T=16,noop=()=>{};
let day=3;
const p={...hero(),x:0,y:0};p.inv.coin=40;
const calls=[],lines=[];
let handled=true;
const press={id:writ.PRESS,type:'relay',shop:'library',door:{x:100,y:100}};
const inn={...press,id:writ.LODGE,shop:'inn'};
const room=initRooms({P:p,T,day:()=>day,onOpen:noop,sfx:noop,save:noop,float:noop,give:(k,n)=>p.inv[k]+=n,
  toast:t=>lines.push(t),legacy:noop,night:()=>false,
  writ:(kind,b)=>{calls.push([kind,b.id]);return handled},
  kindling:()=>writ.kindling(p.stats,day),lamps:o=>o.id===writ.LODGE?writ.shortage(p.stats,day)?.lamps??null:null});
const find=sub=>{
  for(let x=0;x<=14;x+=.25)for(let z=0;z<=10;z+=.25){
    p.x=(room.view().x+x)*T;p.y=(room.view().y+z)*T;
    if(!room.blocked(p.x,p.y,4)&&room.action()?.sub===sub)return room.action();
  }
  assert.fail(sub);
};
writ.sign(p.stats,'shelter',day,[]);
room.enter({kind:'library',o:press});
assert.ok(room.use(find('3 wood · 9 mon')));
assert.deepEqual([p.inv.coin,p.inv.wood],[31,7]);
room.use(find('Bridge notice'));
assert.deepEqual(calls.at(-1),['writ',writ.PRESS]);
handled=false;room.use(find('Bridge notice'));
assert.match(lines.at(-1),/loosened the nails/);
room.leave();
day=4;room.enter({kind:'library',o:press});
assert.equal(find('2 wood · 12 mon').k,'Buy');
room.leave();
room.enter({kind:'inn',o:inn});
assert.equal(room.view().L.shelterLamps,3);
room.use(find('Guest book'));
assert.deepEqual(calls.at(-1),['writLedger',writ.LODGE]);
assert.match(lines.at(-1),/little sun/);

day=7;room.tick(.1);
assert.equal(room.view().L.shelterLamps,null);
const young=hero('standard',{age:12});
writ.sign(young.stats,'cross',6,['bram']);
assert.ok(!text(young.stats,10).includes('A note from home'));
assert.ok(!writ.board(young,6,[]).includes('Praised'));
assert.ok(!writ.board(young,7,[]).includes('Praised'));
assert.ok(writ.board(young,8,[]).includes('Praised'));
// When a player has already helped build the bridge, the flood notice
// remembers that fact. A damaged crossing should not get glowing reviews.
for(const [guild,detail] of [['care','handrail'],['work','iron straps']]){
  const p=hero(),s=p.stats;
  s.charters={iron:{guild,day:3}};
  const first=writ.board(p,6,[],witnessName);
  assert.ok(first.includes(detail));
  assert.equal((first.match(/<details name="writOrders"/g)||[]).length,3);
  assert.ok(!first.includes(' open')&&!first.includes('autofocus'));
  writ.sign(s,'close',6,['bram']);
  assert.equal(report(s,'iron',7,'Kiln porter'),'');
  assert.ok(report(s,'iron',8,'Kiln porter'));
  s.nq={done:{'road-planks':true}};
  assert.equal(roadGreeting('Reed cutter',s,{day:7},'other',1),'other');
  assert.match(roadGreeting('Reed cutter',s,{day:8},'other',1),/full load/);
}

const css=readFileSync('css/hud.css','utf8');
assert.match(css,/body\.menu-open #writ/);
assert.match(readFileSync('play.html','utf8'),/<aside id="writ"[^>]*hidden/);
console.log('Timber writ: three orders, witnessed and unseen, dawn, reload, appeal, borders and room prompts passed');
