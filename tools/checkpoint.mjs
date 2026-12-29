import assert from 'node:assert/strict';
import {checkpoint, encodeFloor, decodeFloor, restoreProgress, restoreSupplies, restoreFieldGear} from '../js/checkpoint.js';
import {restoredClock, advanceStoryClock} from '../js/eclipse/calendar.js';
import {initParty} from '../js/party.js';

const json = value => JSON.parse(JSON.stringify(value));
const data = {
  fires: [[1,2,0],[3,4,100]],
  walls: [[5,6,'plot',{g:.42}],[7,8,'sign',{s:'Elias'}],[9,10,'chest',{berry:2}],[11,12,'wall']],
  bed: [13,14], grave: [15,16,{ore:8}]
};
const tornBag=[15,16,{wood:'4',stone:3,berry:null,fish:-1,iron:'two'}];
assert.deepEqual(decodeFloor({grave:tornBag}).grave.items,{wood:4,stone:3});
assert.equal(tornBag[2].wood,'4');
for(const items of [null,'lost',[],{wood:0}])assert.equal(decodeFloor({grave:[1,2,items]}).grave,null);
const {fires,walls,bed,grave} = decodeFloor(json(data));
assert.deepEqual(encodeFloor(fires,[...walls,{gone:true}],bed,grave),data);
assert.equal(decodeFloor({walls:[null,[],...data.walls],fires:true}).walls.length,4);
const carried = {inv:{cooked:'2', wood:5, label:'42'},stats:{got:{cooked:'6'},campKit:{bed:'1'},cooked:'3',fires:'0'}};
const restore = state => restoreSupplies(state,['cooked', 'wood'],['bed','fire']);
restore(carried);
restore(carried);
assert.deepEqual(carried,{inv:{cooked:2,wood:5,label:'42'},stats:{got:{cooked:6},campKit:{bed:1},cooked:3,fires:0}});
carried.stats.fieldNotes={trait:'hardy',protected:'wood'};
carried.stats.openFinds={day:4,ids:[]};
restore(carried);
carried.stats.openFinds.ids['trail-kiln-road']=true;
carried.stats.fieldNotes.stars.wood=true;
restore(carried);
assert.deepEqual(json(carried).stats.openFinds,{day:4,ids:{'trail-kiln-road':true}});
assert.deepEqual(json(carried).stats.fieldNotes,{trait:'hardy',protected:'wood',stars:{wood:true}});
carried.stats.marks={1:'broken',2:{x:'12.5',y:32,label:'Campsite'},3:{x:null,y:0}};
restoreSupplies(carried,[],[]);
assert.deepEqual(carried.stats.marks,{2:{x:12.5,y:32,label:'Campsite'}});
carried.stats.campKit=[];
restore(carried);
carried.stats.campKit.fire=1;
assert.deepEqual(json(carried).stats.campKit,{fire:1});
const p = {inv:{},x:2,y:3,food:90,warm:100,look:{avatar:4},stats:{stags:1,tides:1,mirrors:2},
  floors:{2:data},pk:{rock:true,sx:4,sy:5}};
const clock = restoredClock({day:22,t:0});
assert.equal(clock.night,true);
assert.equal(clock.t,0);
assert.equal(restoredClock({day:0,t:null}).t,.06);
const make = rooms => json(checkpoint(p,clock,1,data,rooms));
const s = make([]);
assert.deepEqual([s.x,s.y],[4,5]);
assert.deepEqual(s.floors,{1:data,2:data});
assert.deepEqual(restoreProgress(s,1,p).cleared,{2:true,3:true,4:true});
assert.equal(restoreProgress(s,1,p).hp,100);
assert.equal(restoreProgress({food:0},1,p).food,0);
// A reload at dawn keeps just the unspent time, including fractional seconds.
assert.equal(restoreProgress(s,1,p).rested,0,'legacy save');
p.rested=91.25;
assert.equal(restoreProgress(make([]),1,p).rested,91.25);
for(const [rested,expected] of [[-1,0],[NaN,0],['150',0],[151,150],[0,0]]){
  assert.equal(restoreProgress({rested},1,p).rested,expected);
}
const interior = make([{inside:false},{inside:true,out:{x:6,y:7}}]);
assert.deepEqual([interior.x,interior.y],[6,7]);
const f = {step:18};
advanceStoryClock(clock,f,null,.9,.25);
assert.equal(f.sky.days,1);
assert.equal(clock.day,22);
const saved = json(f);
advanceStoryClock(clock,saved,null,.9,0);
assert.ok(Math.abs(clock.t-.15)<1e-9);
advanceStoryClock(clock,{step:2,edition:1,dawn:true},null,.04,.25);
assert.equal(clock.t,.69);
assert.equal(clock.sceneWeather,'Rain');
const party = initParty({P:p,blocked:()=> 'story',toast(){},sfx(){}});
const before = [...party.list()];
const click = (key,value) => party.appClick({target:{closest:q=>q==='[data-'+key+']'?{dataset:{[key]:value}}:null}});
click('hsel',5);
assert.doesNotMatch(party.view(), /data-hslot|data-hplay/);
click('hslot',1);
click('hplay');
assert.deepEqual(party.list(),before);
assert.equal(p.look.avatar,4);
console.log('Checkpoint round trip, damaged rows, story clock and protagonist lock passed');

// Partial wallets must accept a level reward without string concatenation or
// NaN. An absent wallet still follows the normal first-login initialization.
for (const [wish,glass] of [[{total:2},0],[{glass:'90',total:'2',log:true},90]]) {
  const slot={inv:{},stats:{wish,got:{}}};
  restore(slot);
  assert.deepEqual(slot.stats.wish,{glass,total:2,p4:0,p5:0,log:[]});
  slot.stats.wish.glass+=80;
  const reloaded=json(slot);
  restore(reloaded);
  assert.equal(reloaded.stats.wish.glass,glass+80);
  assert.deepEqual(reloaded,slot);
}

for(const [blade,expected] of [['2',2],[5,5],[0,1],[null,1],[6,1],[2.1,1],['NaN',1]]){
  assert.equal(restoreProgress({blade},1,p,5).blade,expected);
}

// An interrupted counter must not make an invincible boss or concatenate the next victory.
for(const [legacy,count] of [['2',2],[2,2],['?',0],[true,0],[-1,0],[1.5,0],[{},0],[null,0]]){
  const stats={got:{},stags:legacy,tides:legacy,mirrors:legacy,lattice:legacy};
  const restored=restoreProgress({stats,bossKills:legacy},1,p);
  assert.equal(restored.bossKills,count);
  restore({inv:{},stats});
  for(const [i,key] of ['stags','tides','mirrors','lattice'].entries()){
    assert.equal(stats[key]+1,count+1);
    assert.equal(!!restored.cleared[i+2],count>0);
  }
}

// A torn pouch must never equip a different item after a reload.
const repairGear=s=>restoreFieldGear(s,{hp:['Charm','of Vigor'],crit:['Fang','of the Hawk']},[['Common','',1,'Worn']]);
const charm={s:'hp',v:'8',r:'0'}, tooth={s:'crit',v:4,r:0,n:'Hunter’s Fang'};
for(const rows of [[null,charm,{},tooth],{0:{s:'constructor',r:0,v:7},1:charm,2:{...charm,r:9},3:tooth}]){
  for(const [wornI,expected] of [['1',0],[3,1],[2,-1],[null,-1],[-1,-1]]){
    const stats={mounts:{0:'horse',1:'horse',elk:true},trinkets:rows,wornI};
    repairGear(stats);
    assert.deepEqual(stats,{mounts:['horse','elk'],trinkets:[{s:'hp',r:0,v:8,n:'Worn Charm of Vigor'},tooth],wornI:expected});
    const again=json(stats);
    repairGear(again);
    assert.deepEqual(again,stats);
  }
}
const field={inv:{},stats:{got:{},rares:'2',beasts:{wolf:'3'},rides:'4'}};
restore(field);
assert.deepEqual([field.stats.rares+1,field.stats.beasts.wolf+1,field.stats.rides+1],[3,4,5]);
