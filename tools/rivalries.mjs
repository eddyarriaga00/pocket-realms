import assert from 'node:assert/strict';
import {restoreRivalries,circuit,sprintBonus,train,mastery,speedBook,rivalryBook} from '../js/eclipse/rivalries.js';
const p={x:4,y:0,stats:{},hp:60},npcs=[{id:'ilsa',x:0,y:0}];
let day=1, saves=0, dice=1;
const noop=()=>{};
const c=circuit({tile:16,blocked:()=>false,signal:noop,say:noop,sound:noop,save:()=>saves++,reward:n=>train(p.stats,n),random:()=>dice});
const tick=(n,ok=true)=>{for(let i=0;i<n;i++)c.tick(p,.05,day,npcs,ok)};
const start=()=>{
  p.x=4;p.y=0;c.clear(0);tick(1);
  assert.ok(c.ring);
  p.x=c.ring.site.x;p.y=c.ring.site.y+10;
};
const join=()=>{start();c.enter(p,c.prompt(p).bout);assert.ok(c.fighting)};
const win=()=>{
  join();
  for(let i=0;i<3;i++){
    let t=100;while(!c.ready&&t-->0)tick(1);
    assert.ok(c.ready);c.strike(p,day,'fist');
    c.strike(p,day,'fist');assert.equal(c.ring.score,i+1);
  }
  assert.ok(!c.fighting);
};
tick(100,false);assert.equal(c.ring,null);
start();tick(410);assert.equal(saves,1);
assert.deepEqual(p.stats.rivals[0].wins,[1,0]);
dice=.3;start();tick(410);assert.deepEqual(p.stats.rivals[0].wins,[1,1]);
assert.equal(p.stats.rivals[0].heat,3);
assert.match(rivalryBook(p.stats),/Bitter rivals/);
join();tick(230);assert.equal(p.stats.rivals[0].lost,1);assert.equal(p.hp,60);
win();win();assert.equal(mastery(p.stats),3);
day++;win();assert.equal(mastery(p.stats),6);
join();p.x+=200;tick(1);assert.equal(c.ring,null);
join();tick(1,false);assert.equal(c.ring,null);
assert.deepEqual([p.stats.rivals[0].won,p.stats.rivals[0].lost],[3,1]);
const old=JSON.parse(JSON.stringify(p.stats));
join();p.stats={};tick(1);assert.equal(c.ring,null);
assert.equal(mastery(p.stats),0);assert.equal(old.rivals[0].heat,3);
for(let n=0;n<60;n++)train(p.stats,1);
assert.equal(mastery(p.stats),45);assert.match(speedBook(p.stats),/Storm runner · 45/);
assert.match(speedBook(p.stats),/data-school="bolt"/);
assert.deepEqual([0,9,10,29,30,44,45].map(xp=>sprintBonus({footwork:{xp}})),[0,0,.05,.05,.1,.1,.15]);

for(const [host,i,style] of [['mei',0,'fist'],['bram',1,'blade'],['kaji',1,'blade'],['pell',2,'fist'],['nettle',2,'fist']]){
  npcs[0].id=host;
  start();
  assert.equal(c.ring.index,i);
  assert.equal(c.ring.pair[0].weapon,style);
  tick(480);
  assert.equal(p.stats.rivals[i].wins.reduce((a,b)=>a+b),host==='kaji'||host==='nettle'?2:1);
}
npcs[0].id='bram';
join();
for(let t=0;t<200&&c.fighting;t++){
  tick(1);
  if(c.ready)c.strike(p,day,'blade');
}
assert.equal(p.stats.rivals[1].won,1);
assert.equal(mastery(p.stats),45);
console.log('Autonomous results, heat, losses, rematches, daily rewards, withdrawal and slot isolation passed');
npcs[0].id='ilsa';
join();
const untilReady=()=>{for(let i=0;i<120&&!c.ready;i++)tick(1);assert.ok(c.ready)};
untilReady();
c.parry(p);
assert.equal(c.ring.deflect,1);
assert.equal(c.ready,false);
for(let i=0;i<12&&!c.ring.counter;i++)tick(1);
assert.equal(c.ring.counter,true);
assert.equal(c.ring.foe.points,0);
c.strike(p,day,'fist');
assert.equal(c.ring.score,1);
assert.equal(c.ring.counter,false);
untilReady();
tick(12);assert.equal(c.ring.recoil,1);
assert.equal(p.hp,60);


// Restore an interrupted scorecard, then finish the rematch twice on the
// original day and once after dawn. Only the first new day pays.
p.stats={footwork:{xp:'15',school:'bolt'},rivals:{
  0:{won:'1',lost:'2',paid:'4',heat:'1',last:'6'},
  1:{wins:{0:'4',1:'1'},last:'1',playerWon:true,heat:3},
  2:true
}};
restoreRivalries(p.stats);
assert.equal(p.stats.rivals[0].last,undefined);
assert.equal(p.stats.rivals[1].last,1);
assert.equal(p.stats.rivals[1].playerWon,true);
assert.equal(p.stats.rivals[2],undefined);
assert.match(rivalryBook(p.stats),/Rin 4 · Osric 1/);
day=4;tick(1);win();win();
assert.equal(mastery(p.stats),15);
assert.match(rivalryBook(p.stats,day),/Marks claimed today/);
assert.match(rivalryBook({footwork:{xp:44}},day),/First win today · \+1 speed mark</);
assert.match(rivalryBook({footwork:{xp:45}},day),/Speedster training complete/);
assert.equal(p.stats.rivals[0].won,3);
day++;win();
assert.equal(mastery(p.stats),18);
assert.equal(p.stats.footwork.school,'bolt');
assert.deepEqual([p.stats.rivals[0].paid,p.stats.rivals[0].lost],[5,2]);
const roundTrip=JSON.parse(JSON.stringify(p.stats));
restoreRivalries(roundTrip);
assert.deepEqual(roundTrip,p.stats);
const broken={footwork:[],rivals:false};
restoreRivalries(broken);
train(broken,1);
assert.equal(mastery(JSON.parse(JSON.stringify(broken))),1);
assert.equal(mastery({}),0);
console.log('Legacy pairing records, previous payout and retained discipline passed');
