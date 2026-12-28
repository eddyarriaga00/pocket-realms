import assert from 'node:assert/strict';
import {birds,birdAt,birdNotes,turnBird} from '../js/eclipse/forest-secrets.js';
import {ford,inStream,deckLift,stoneTop,crossingHint} from '../js/eclipse/ford.js';

for(const first of birds){
  const road=[first,...birds.filter(b=>b!==first)];
  let f={campaign:true,step:0,mode:'hardcore',child:{beat:2,i:0}};
  assert.deepEqual(birdNotes(f),[]);
  for(const phase of [1,2]){
    f.step=phase===1?0:3;
    for(const [i,b] of road.entries()){
      f.away=i===1;
      assert.equal(inStream(b.x,b.z,true),false);
      assert.equal(birdAt(f,b.x+2,b.z),undefined);
      assert.equal(birdAt(f,b.x,b.z),b);
      assert.equal(turnBird(f,b).complete,i===2);
      f=JSON.parse(JSON.stringify(f));
      assert.equal(turnBird(f,b),undefined);
      assert.equal(birdAt(f,b.x,b.z),undefined);
      assert.equal(birdNotes(f).at(-1)[0],i===2?'The way home':'Another perch');
      assert.equal(f.mode,'hardcore');
      assert.deepEqual(f.child,{beat:2,i:0});
    }
  }
}
console.log('Bird trail, saved discoveries and post-breach repairs passed');

import {plankAction} from '../js/eclipse/forest-secrets.js';
const crossing={campaign:true,step:0};
const plank=()=>plankAction(crossing,440.9,225.7);
assert.equal(plank().plank,'look');
crossing.boardSeen=true;
assert.equal(plank(),undefined);
crossing.birds={fisher:1};
crossing.away=true;
assert.equal(plank().plank,'bind');
assert.equal(plankAction(crossing,440.9,223),undefined);
crossing.rescue='bridge';
assert.equal(plank(),undefined);
crossing.rescue='clinic';
crossing.boardBound=true;
assert.equal(plank(),undefined);

// Both outcomes stay walkable. A cart or horse still needs the intact deck.
assert.equal(inStream(ford.x,ford.z,true),true);
assert.equal(inStream(ford.x,ford.z,false),false);
for(const x of [0,.73,1.08,1.25,1.32]){
  for(const broken of [false,true]){
    let prev=0;
    for(let i=-320;i<=320;i++){
      const z=i*.01,k=deckLift(x,z,broken);
      assert.ok(k>=0&&k<=1&&Math.abs(k-prev)<.025);
      assert.equal(k,deckLift(-x,-z,broken));
      if(!broken&&x<=1.08&&Math.abs(z)<2.17)assert.equal(k,1);
      if(broken&&x<=.73&&Math.abs(z)<=.84)assert.ok(Math.abs(k*.425-stoneTop(z))<1e-8);
      prev=k;
    }
  }
}
const escort={step:8,dawn:{road:1},seen:{}};
const cue=(change,riding=false)=>crossingHint({...escort,...change},ford.x,226,riding);
assert.equal(cue({}),undefined);
assert.match(cue({rescue:'bridge'}),/stones/);
assert.match(cue({rescue:'straps'}),/bridge/);
assert.match(cue({rescue:'bridge'},true),/Dismount/);
assert.equal(cue({rescue:'bridge',seen:{rest:'song'}}),undefined);
assert.equal(cue({rescue:'bridge',step:7}),undefined);
console.log('Escort deck heights, horse restrictions and local instructions passed');

import {foundBird,restoreBirds} from '../js/eclipse/forest-secrets.js';
import {readFileSync} from 'node:fs';
const reload=f=>{f=JSON.parse(JSON.stringify(f));restoreBirds(f);return f};
const save=(birdRecords,extra)=>reload({campaign:true,step:3,mode:'hardcore',away:true,birds:birdRecords,...extra});
for(const bad of [null,0,1,'1',true,[],{},{fisher:'0'},{fisher:0},{wren:'',robin:true,fisher:3}]){
  const f=save(bad);
  assert.equal('birds' in f,false,JSON.stringify(bad));
  assert.equal(foundBird(f),false);
  assert.deepEqual(birdNotes(f),[]);
  assert.equal(plankAction(f,441.44,225.68).plank,'look');
  assert.equal(turnBird(f,birds[0]).complete,false);
  assert.equal(reload(f).birds.wren,2);
}
assert.equal(foundBird({birds:{}}),false);

// Prior and partial records keep their phase, then mend once each.
let old=save({wren:'1',fisher:1,robin:'2',owl:'kept'},{boardBound:true,extra:7});
assert.deepEqual(old.birds,{wren:1,fisher:1,robin:2,owl:'kept'});
assert.deepEqual([old.mode,old.away,old.boardBound,old.extra,old.step],['hardcore',true,true,7,3]);
assert.equal(birdNotes(old).at(-1)[0],'Another perch');
assert.equal(birdAt(old,birds[2].x,birds[2].z),undefined);
assert.equal(turnBird(old,birds[0]).complete,false);
old=reload(old);
assert.equal(turnBird(old,birds[1]).complete,true);
old=reload(reload(old));
assert.deepEqual(old.birds,{wren:2,fisher:2,robin:2,owl:'kept'});
for(const b of birds)assert.equal(turnBird(old,b),undefined);
assert.equal(birdNotes(old).at(-1)[0],'The way home');

const partial=save({wren:'2',fisher:'0'});
assert.deepEqual(partial.birds,{wren:2});
assert.equal(birdAt(partial,birds[1].x,birds[1].z),birds[1]);
for(const untouched of [{birds:'1'},{campaign:false,birds:[]}]){
  const before=structuredClone(untouched);
  restoreBirds(untouched);
  assert.deepEqual(untouched,before);
}
for(const raw of ['0x1','1e0',' 2 ','2 ','1.0','01','+1',1.5,3,false])
  assert.equal('birds' in save({wren:raw}),false,JSON.stringify(raw));
const unknown=save({owl:'1'});
assert.deepEqual(unknown.birds,{owl:'1'});
assert.equal(foundBird(unknown),false);
assert.deepEqual(birdNotes(unknown),[]);

const stuck=save({wren:'1'});
assert.equal(birdAt(stuck,birds[0].x,birds[0].z),birds[0]);

// Run the shipped game.js blocks with stubs; no browser or full load().
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const block=(from,to)=>{
  const a=game.indexOf(from),b=game.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return game.slice(a,b);
};
const loadBlock=new Function('forest','s','N','restoreStoryCursor','restoreWinter','restoreBirds','let resumeCellarQuestion;'+
  block('    if(forest?.campaign){\n      restoreStoryCursor','    restoreTerm(P.stats'));
const detour={campaign:true,away:true,step:3,birds:{wren:'1',fisher:'0'}};
loadBlock(detour,{},0,()=>{},()=>{},restoreBirds);
assert.deepEqual(detour.birds,{wren:1});

const tea=new Function('b','P','pages','foundBird',block("  if(b.age===7&&b.mid==='tea'","  // Offered on the line")+'return pages;');
const supper=f=>tea({age:7,mid:'tea'},{stats:{lostForest:reload(f)}},[],foundBird).length;
for(const records of [{},[],{owl:1},{fisher:'0'},'1'])assert.equal(supper({campaign:true,birds:records}),0);
assert.equal(supper({campaign:true,birds:{wren:'1'}}),1);

const touch=new Function('a','P','carvingAction','turnBird','faceAngle','T','gainXP','give','sfx','toast','save','renderUsePrompt',
  block('  if(a.bird){','  if(a.waveHome){'));
let xp=0,iron=0;
const press=(f,b)=>{
  const a={bird:b,k:'Mend'};
  touch(a,{x:0,y:0,stats:{lostForest:f}},()=>a,turnBird,()=>0,16,n=>xp+=n,(id,n)=>iron+=n,()=>{},()=>{},()=>{},()=>{});
};
let emptied=save([]);
for(const b of birds){press(emptied,b);emptied=reload(emptied)}
assert.deepEqual([xp,iron],[30,2]);
for(const b of birds){
  assert.equal(birdAt(emptied,b.x,b.z),undefined);
  press(emptied,b);
  emptied=reload(emptied);
}
assert.deepEqual([xp,iron],[30,2]);
console.log('Malformed, prior and repeat bird restores passed');
