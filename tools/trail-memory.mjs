import assert from 'node:assert/strict';
import {restoreTrailBonds,animalFooting,inRange,trailLife,patrol,cottagePets,petOrder,petCare,observeStag,shyAnimal,companion,greetAnimal,supperMemory,familiarGreeting} from '../js/eclipse/trail-life.js';
import {checkpoint} from '../js/checkpoint.js';
import {populate,tickHouse} from '../js/eclipse/household.js';
for(const fps of [20,60,120]){
 for(const [kind,low,signal] of [['dog',false,'tap'],['dog',true,'hand'],['cat',false,'blink'],['cat',true,'palm']]){
  let bonds={};
  const e={pose:{},route:['',kind],clear:()=>true};
  function wait(x,day,seconds){
    for(let i=0;i<seconds*fps;i++){
      Object.assign(e.pose,{x:0,z:0});
      companion(e,kind,x,0,true,1/fps,bonds,day);
    }
  }
  wait(1,1,2);
  assert.equal(greetAnimal(e,bonds[kind],low,7),undefined);
  wait(1,1,2);
  assert.equal(bonds[kind].level,1);
  assert.ok(greetAnimal(e,bonds[kind],low,7));
  assert.equal(greetAnimal(e,bonds[kind],low,7),undefined);
  wait(1,1,4);
  assert.equal(bonds[kind].level,1);
  wait(12,1,1);wait(1,2,4);
  assert.equal(bonds[kind].level,2);
  assert.ok(greetAnimal(e,bonds[kind],!low,8));
  const slot=JSON.parse(JSON.stringify(checkpoint({stats:{trailBonds:bonds}},{day:2},1,{},[])));
  assert.deepEqual(slot.stats.trailBonds[kind],{signal,metAt:7,returns:1,level:2,day:2});
  assert.ok(supperMemory({},bonds));
  assert.ok(familiarGreeting(kind==='dog'?'Reed cutter':'Net mender',slot.stats,0));
  bonds={};wait(1,3,1);
  assert.equal(e.greeted,false);
  assert.equal(bonds[kind],undefined);
  wait(0,3,2);
  assert.ok(Math.hypot(e.ox,e.oz)>.7);
 }
}
assert.equal(supperMemory({},undefined),'');
assert.equal(familiarGreeting('Net mender',{},0),undefined);
const f={step:0,child:{done:true,waved:true}};
function kitchen(){
 const L={chapter:'keeperHome'};
 populate(L,f);
 for(let i=0;i<195;i++)tickHouse(L,1/60,2,8);
 return L.house.text||'';
}
assert.match(kitchen(),/grass/);
assert.doesNotMatch(kitchen(),/grass/);
f.step=1;f.edition=1;f.seen={measure:true};f.household={};
assert.doesNotMatch(kitchen(),/grass/);
console.log('Four signals, visits, trust, slots, spacing, Elias and alarm priority passed');
const stag={route:['','deer'],pose:{x:0,z:0},ox:0,oz:0,alarm:0},stats={};
for(let i=0;i<3;i++)assert.equal(observeStag(stag,stats,4,true,1),false);
observeStag(stag,stats,4,false,.1);
for(let i=0;i<4;i++)assert.equal(observeStag(stag,stats,4,true,1),i===3);
assert.equal(observeStag(stag,stats,4,true,1),false);
assert.ok(stats.trailBonds.deer.known);
assert.equal(shyAnimal(stag,2.6,0,.016,()=>true,true),false);
assert.equal(shyAnimal(stag,2.6,0,.016,()=>true,false),true);
assert.equal(observeStag(stag,{},4,true,.016),false);
console.log('Stag familiarity, interruption, slot isolation and flight passed');

for(const fps of [20,60,120]){
  const bonds={dog:{level:1,signal:'tap'},cat:{level:1,signal:'blink'}};
  const inv={cfish:1,cooked:2};
  assert.equal(petOrder(bonds,'dog','follow'),false);
  assert.ok(petOrder(bonds,'dog','adopt'));
  const pet=bonds.dog;
  assert.equal(petCare(pet,'trick',inv,1),false);
  for(let day=1;day<=3;day++){
    for(const action of ['pet','play','brush','feed'])assert.ok(petCare(pet,action,inv,day));
    assert.equal(petCare(pet,'feed',inv,day),false);
    assert.ok(petCare(pet,'brush',inv,day));
    assert.equal(pet.affection,day*4);
    assert.ok(petCare(pet,'trick',inv,day));
    assert.equal(petCare(pet,'find',inv,day),day>=2);
    assert.equal(petCare(pet,'find',inv,day),false);
  }
  assert.deepEqual(inv,{cfish:0,cooked:0});
  assert.equal(petCare(pet,'feed',inv,4),false);
  const e={pose:{},route:['','dog'],clear:(x,z)=>z>=0};
  function step(x){
    Object.assign(e.pose,{x:0,z:0});
    companion(e,'dog',x,1,false,1/fps,bonds,4);
  }
  for(let i=0;i<fps*10;i++)step(4*i/fps);
  assert.ok(e.pose.x>37&&e.pose.x<40);
  const corner={x:42,z:3};
  for(let i=0;i<fps*3;i++)companion(e,'dog',40,1,true,1/fps,bonds,4,corner);
  assert.ok(e.sitting&&Math.hypot(e.pose.x-42,e.pose.z-3)<.01);
  assert.equal(pet.order,'follow');
  for(let i=0;i<fps*2;i++)step(40);
  assert.ok(Math.hypot(e.pose.x-40,e.pose.z-1)<1.2);
  assert.ok(petOrder(bonds,'dog','stay',e.pose));
  const pos=e.pose.x;
  step(89);assert.equal(e.pose.x,pos);
  assert.ok(petOrder(bonds,'dog','follow'));
  step(89);assert.ok(e.pose.x>87);
  assert.ok(petOrder(bonds,'cat','adopt'));
  assert.equal(pet.order,'home');
  assert.ok(petOrder(bonds,'dog','follow'));
  assert.equal(bonds.cat.order,'home');
  companion(e,'dog',20,0,true,.02,{},5);
  assert.equal(e.atX,null);
}
console.log('Companion care, orders, slot isolation, daily limits and travel passed');

for(const fps of [20,60,120]){
  const L={chapter:'keeperHome'},bonds={dog:{adopted:true,order:'follow'},cat:{adopted:true,order:'home'}};
  populate(L,{step:1,seen:{}});
  const h=L.house,dt=1/fps;
  let met=false,spoke=false,slept=false;
  for(let i=0;i<52*fps;i++){
    tickHouse(L,dt,7,6.3);
    const r=cottagePets(h,bonds,dt,false,7,6.3);
    if(r.cat.nuzzle&&r.dog.nuzzle)met=true;
    if(h.text?.includes('Warm paws'))spoke=true;
    if(r.cat.sleep&&r.dog.sleep)slept=true;
    for(const e of [r.cat,r.dog]){
      assert.ok(e.x>5.85&&e.x<9);
      assert.ok(e.z>1.68&&e.z<9);
    }
  }
  assert.ok(met&&spoke&&slept);
  assert.equal(h.pets.cat.sleep,false);
  bonds.cat.order='stay';
  assert.equal(cottagePets(h,bonds,dt,false,7,6).cat,null);
  h.alarm=true;
  assert.equal(cottagePets(h,bonds,dt,false,7,6),null);
  assert.equal(cottagePets({people:[]},{},dt,false,7,6),null);
}
console.log('Hearth greeting, companionship, naps, outdoor stay and alarm isolation passed');
{
  const L={chapter:'keeperHome'},bonds={dog:{adopted:true,order:'follow'}};
  populate(L,{step:1,seen:{}});
  for(let i=0;i<34*60;i++){
    const x=i<20*60?7.04:7.65;
    tickHouse(L,1/60,x,4.8);
    cottagePets(L.house,bonds,1/60,false,x,4.8);
  }
  assert.equal(L.house.pets.spoken,true,'a delayed Elias can still greet the hound');
  assert.equal(cottagePets({people:[],windowLesson:true},bonds,1/60,true,7,4),null);
}

// Return to an empty house after the breach. Both pets can join you,
// even if you stand where they usually meet.
for(const step of [4,5])for(const fps of [20,60,120]){
  const L={chapter:'keeperHome'},bonds={dog:{adopted:true,order:'follow'},cat:{adopted:true,order:'home'}};
  const f={campaign:true,edition:1,mode:'standard',step,seen:{farewell:'wick'}};
  populate(L,f);
  const frame=(x,z)=>cottagePets(L.house,bonds,1/fps,false,x,z);
  for(let i=0;i<7*fps;i++)frame(7,3.5);
  const {dog,cat}=L.house.pets;
  for(const e of [dog,cat]){
    assert.ok(Math.hypot(e.x-7,e.z-3.5)>.6);
    assert.ok(!e.nuzzle);
  }
  for(let i=0;i<fps;i++)frame(6.78,2.27);
  assert.ok(dog.nuzzle&&cat.nuzzle,'rejoin when the rug is clear');
  Object.assign(dog,{reaction:'pet',response:2.4,sideAngle:-Math.PI/2});
  for(let i=0;i<1.5*fps;i++){
    const x=dog.x,z=dog.z;
    frame(6.78,2.27);
    assert.ok(Math.hypot(dog.x-x,dog.z-z)<=1.31/fps+1e-6);
    assert.ok(dog.x>6&&dog.x<9&&dog.z>2);
  }
  assert.ok(Math.abs(dog.x-6.78)>.6&&Math.abs(dog.z-2.27)<.05);
  for(let i=0;i<fps/2;i++)frame(4,7);
  assert.ok(dog.x>6&&dog.z<3,'keep the reach on the rug');
  for(const mode of [{edition:0},{mode:'hardcore'},{step:8}]){
    const other={chapter:'keeperHome'};
    populate(other,{...f,...mode});
    assert.ok(!other.house.quietRug);
  }
}
console.log('Morning rug clearance, care and room isolation passed');

// Patrols, flight, trust and returns must share the same physical boundaries.
for(const [x,z] of [[441.5,206.7],[439.9,209.2],[440.5,201.9],[443.9,205.6]])
  assert.equal(animalFooting(x,z),false);
for(const route of trailLife){
  const kind=route[1];
  if(kind==='person')continue;
  const e={route,pose:{},clear:animalFooting,ox:0,oz:0,alarm:0};
  const bonds={[kind]:{level:2}};
  for(let i=0;i<1200;i++){
    patrol(route,i/20,e.pose);
    assert.ok(inRange(route,e.pose.x,e.pose.z)&&animalFooting(e.pose.x,e.pose.z),route[0]);
  }
  for(let i=0;i<600;i++){
    patrol(route,0,e.pose);
    const x=e.pose.x+e.ox+Math.cos(i/90),z=e.pose.z+e.oz+Math.sin(i/90);
    if(kind==='deer'||kind==='pigeon')shyAnimal(e,x,z,.05,animalFooting);
    else companion(e,kind,x,z,false,.05,bonds,1);
    assert.ok(inRange(route,e.pose.x,e.pose.z)&&animalFooting(e.pose.x,e.pose.z),route[0]);
  }
}
console.log('Animal ranges and clear story entrances passed');

{
  const dog={name:'Rowan',signal:'tap',level:'2',adopted:true,order:'follow',care:{feed:'4',pet:'4'},affection:'8',found:'4'};
  const cat={name:'Moss',signal:'blink',level:'3',adopted:true,order:'stay',waitAt:[382,226],care:[],affection:'2'};
  const old={trailBonds:{dog,cat,deer:{known:true}}};
  restoreTrailBonds(old);
  const food={cooked:2};
  assert.equal(petCare(dog,'feed',food,4),false);
  assert.equal(petCare(dog,'find',food,4),false);
  assert.ok(petCare(dog,'pet',food,4));
  assert.equal(dog.affection,8);
  assert.ok(petCare(cat,'brush',food,4));
  assert.equal(cat.affection,3);
  const saved=JSON.parse(JSON.stringify(old));
  restoreTrailBonds(saved);
  assert.deepEqual(saved,old);
  assert.deepEqual(saved.trailBonds.cat.waitAt,[382,226]);
  assert.ok(petCare(dog,'feed',food,5));
  assert.equal(food.cooked,1);
  assert.ok(petCare(dog,'find',food,5));
  cat.waitAt=[null];
  restoreTrailBonds(old);
  assert.equal(cat.order,'home');
  delete cat.signal; // An existing adoption survives an interrupted first greeting.
  assert.ok(petOrder(old.trailBonds,'cat','follow'));
  assert.equal(cat.signal,undefined);
  assert.equal(dog.order,'home');
  const interrupted={trailBonds:[]};
  restoreTrailBonds(interrupted);
  assert.deepEqual(interrupted.trailBonds,{});
}

{
  const cat={adopted:true,order:'follow',affection:'14'};
  const dog={adopted:true,order:'follow',level:2,signal:'tap'};
  const old={trailBonds:{cat,dog}};
  restoreTrailBonds(old,498);
  assert.deepEqual([cat.order,dog.order,cat.affection,cat.level],['follow','home',12,1]);
  assert.equal(petOrder(old.trailBonds,'dog','follow'),true);
  assert.equal(cat.order,'home');
  dog.order='stay';dog.waitAt=[-10,480];
  restoreTrailBonds(old,498);
  assert.equal(dog.order,'home');
  assert.equal(dog.waitAt,undefined);
  assert.equal(dog.signal,'tap');
}
