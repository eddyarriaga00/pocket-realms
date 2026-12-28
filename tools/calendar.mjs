import assert from 'node:assert/strict';
import {CHILD} from '../js/eclipse/childhood.js';
import {currentFront,front,outlook} from '../js/forecast.js';
import {canRestOnWalk,untilDawn,civilTime,dark,seasonOf,seasons,solarTime,storySeason,storyTime,sunrise,sunset} from '../js/eclipse/calendar.js';

for(let day=1;day<=56;day++){
  const season=seasonOf(day);
  assert.equal(season,seasons[Math.floor((day-1)/7)%4]);
  for(let slot=0;slot<5;slot++){
    const weather=front(day,1,slot);
    if(['Snow','Blizzard'].includes(weather.kind))assert.equal(season,'Winter');
    if(season==='Winter')assert.equal(weather.rain,0);
    const walk=currentFront(day,1,slot,season,'Walk');
    assert.ok(!['Thunderstorm','Blizzard'].includes(walk.kind));
    assert.equal(currentFront(day,1,slot,season,'Mist').rain,0);
    assert.equal(currentFront(day,1,slot,season,'Rain').rain,.76);
  }
  assert.deepEqual(outlook(day,1,.98)[1],front(day+1,1,0));
}
for(const season of [...seasons,'Scene']){
  let last=-1;
  for(let i=0;i<1440;i++){
    const t=i/1440,solar=solarTime(t,season);
    assert.ok(solar>=0&&solar>last&&solar<1);
    assert.equal(dark(t,season),solar<.04||solar>=.64);
    last=solar;
  }
  assert.equal(solarTime(sunrise(season),season),.04);
  assert.equal(solarTime(sunset(season),season),.64);
}
assert.ok(sunset('Summer')>sunset('Winter'));
assert.ok(sunrise('Summer')<sunrise('Winter'));
const f={step:0,child:{},seen:{}};
for(const [i,beat] of CHILD.entries()){
  f.child.beat=i;
  const sky=storyTime(f,beat,beat.hour,4,storySeason(f,beat));
  if(beat.asElias||beat.kind==='run'||beat.kind==='game')assert.equal(sky.t,beat.hour);
  if(beat.ride)assert.ok(sky.t<.64);
}
assert.equal(storySeason({step:5,cuts:3}),"Winter");
for(const step of [6,7,8,9])assert.equal(storySeason({step}),"Spring");
Object.assign(f,{step:14,child:null});
const tick=d=>storyTime(f,null,.19,d,storySeason(f));
assert.equal(tick(0).season,'Summer');
assert.equal(tick(.85).days,1);
f.sky=JSON.parse(JSON.stringify(f.sky));
assert.ok(Math.abs(tick(0).t-.04)<1e-9);
f.seen.brace=true;
assert.equal(tick(0).season,'Winter');
f.seen.thaw=true;
assert.equal(tick(0).season,'Spring');
f.step=15;f.cuts=2;
assert.equal(tick(0).season,'Autumn');
f.step=16;
assert.equal(tick(1).season,'Winter');
assert.equal(tick(.5).t,.19);
f.step=19;assert.equal(tick(2).t,.19);
console.log('56 days of forecasts, solar boundaries, childhood cues, term transitions and restore passed');
assert.equal(civilTime(0),'06:00');
assert.equal(civilTime(.75),'00:00');
assert.equal(civilTime(1),'06:00');

const departure={step:20,publicExam:true,seen:{}};
const at=(delta=0)=>storyTime(departure,null,.41,delta,'Spring').t;
assert.equal(at(),.41);
departure.seen.promiseHome='visits';
assert.equal(at(),.047);
departure.seen.award=true;
assert.equal(at(),.535);
departure.seen.lastMeal='draw';
assert.equal(at(),.075);
departure.step=21;
assert.equal(at(),.09);
at(.016);
departure.sky=JSON.parse(JSON.stringify(departure.sky));
assert.equal(at(),.09+.016);
for(const [flag,time] of [['review',.047],['award',.535],['lastMeal',.075],['walk',.075]]){
  const partial={step:20,publicExam:true,seen:{[flag]:true}};
  assert.equal(storyTime(partial,null,.41,0,'Spring').t,time);
}

assert.equal(storySeason({step:14,seen:{shaving:true}}),'Winter');
assert.equal(storySeason({step:14,seen:{homework:'six'}}),'Spring');

for(let day=1;day<=28;day++){
  const lightSeason=seasonOf(day);
  for(const t of [0,sunrise(lightSeason)-.001,sunset(lightSeason),.999]){
    const target=t+untilDawn({day,t,lightSeason},false);
    const next=day+Math.floor(target);
    assert.equal(next,t<sunrise(lightSeason)?day:day+1);
    assert.ok(Math.abs(target%1-sunrise(seasonOf(next))-.01)<1e-7);
    const local=t+untilDawn({day,t,lightSeason},true);
    assert.ok(Math.abs(local%1-sunrise(lightSeason)-.01)<1e-7);
  }
}
assert.ok(canRestOnWalk({step:5,child:{done:true}}));
for(const f of [{step:2},{step:5,line:0},{step:5,child:{}},{step:5,interlude:'storm'}])assert.ok(!canRestOnWalk(f));
