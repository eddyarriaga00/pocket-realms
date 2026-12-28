import assert from 'node:assert/strict';
import {restoreRivalries,circuit,placeCue,sprintBonus,train,mastery,speedBook,rivalryBook} from '../js/eclipse/rivalries.js';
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

// The scored frame must contain the contact pose even when the renderer
// misses the precise beat. Also cover reverse-facing and reduced motion.
const {exchange}=await import('../js/eclipse/school-ring.js');
const {forms}=await import('../js/eclipse/boxing.js');
const impact=a=>a.weapon==='blade'?[.46,.42,.505,.55][a.cut]:forms[a.form][2];
for(const weapon of ['blade','fist'])for(const rate of [16,20,30,60,120])
for(const direction of [-1,1])for(const gentle of [false,true])
for(const round of [0,1,2])for(const winner of [0,1]){
  const pair=[{weapon},{weapon}],cam={at:{}};
  const site={x:100,y:80,direction};
  const sample=t=>exchange(pair,cam,site,16,round,winner,t,gentle);
  sample(0);
  const angle=cam.yaw;
  for(let i=1;i<=rate*3;i++){
    const t=i/rate;
    sample(t);
    assert.ok([cam.yaw,cam.pitch,cam.dist,cam.at.x,...pair.flatMap(a=>[a.x,a.y,a.u])].every(Number.isFinite));
    assert.ok((pair[1].x-pair[0].x)*direction>6);
    if(gentle)assert.equal(angle,cam.yaw);
    if(i===Math.ceil(1.02*rate))assert.equal(pair[1].u,impact(pair[1]));
    if(i===Math.ceil(1.5*rate)&&!winner)assert.equal(pair[0].u,impact(pair[0]));
    if(winner)assert.equal(pair[0].u,0);
  }
  assert.ok(pair.every(a=>a.plant&&!a.duck&&!a.dash&&(a.u===0||a.u===1)));
}
for(const host of ['ilsa','bram']){
  npcs[0].id=host;
  p.stats={};tick(1);start();
  dice=0;
  tick(30);
  const [a,b]=c.ring.pair;
  assert.equal(a.points,0);assert.ok(a.u>0&&a.u<impact(a));
  tick(1);assert.equal(a.u,impact(a));assert.equal(a.points,1);
  for(let i=0;i<100&&!c.ring.round;i++)tick(1);
  assert.equal(c.ring.round,1);
  tick(31);
  assert.equal(b.u,impact(b));assert.ok(c.ring.reversal);assert.equal(a.points,1);
  tick(8);
  assert.equal(a.u,impact(a));assert.equal(a.points,2);
  c.enter(p,c.prompt(p).bout);
  assert.equal(a.u,0);assert.equal(b.u,0);
  let left=100;
  while(!c.ring.recoil&&left--)tick(1);
  assert.equal(c.ring.recoil,1);
  assert.equal(c.ring.foe.u,impact(c.ring.foe));
  tick(13);assert.equal(c.ring.foe.u,1);
}
console.log('Hand and blade contacts, return after block and stepping into a live exchange passed');

// Bout cues stay at the fighter, step past the HUD either way and are never lost.
const spot=(x,y,...sets)=>{const at=placeCue(x,y,40,20,3,594,368,sets);return {x:at.x,y:Math.round(at.y*10)/10}};
assert.deepEqual(spot(300,200,[0,594,20,90]),{x:300,y:200});
assert.deepEqual(spot(300,110,[200,500,20,105]),{x:300,y:125},'under the objective');
assert.deepEqual(spot(300,305,[200,500,300,368]),{x:300,y:297},'over the controls');
assert.deepEqual(spot(300,110,[200,500,20,105],[200,500,110,150]),{x:300,y:170},'past a stacked score and caption');
assert.deepEqual(spot(300,200,[200,500,0,368]),{x:300,y:200},'no clear line still draws');
assert.deepEqual(spot(-30,500),{x:40,y:365},'kept on screen');
// Fractional bounds must always make progress, under and over.
assert.equal(spot(300,30,[200,500,0,15.9]).y,35.9);
for(let n=1;n<4000;n++){
  const edge=n*.0917,at=spot(300,edge+10,[200,500,0,edge],[200,500,edge+50.3,edge+90.7]);
  assert.ok(Number.isFinite(at.y));
}
console.log('Bout cue placement passed');
