import assert from 'node:assert/strict';
import {woodPaths,woodSolid,woodClutter,quietVerge,woodPath} from '../js/eclipse/woodland-layout.js';
import {walkPoint} from '../js/eclipse/meadow-layout.js';
import {underRack,woodWorld,woodSites,woodState,woodActions,workWoods,woodNote} from '../js/eclipse/woodland.js';
import {birdNotes} from '../js/eclipse/forest-secrets.js';

const fresh=()=>({campaign:true,away:true,mode:'standard'});
const at=(id,dz=2)=>[woodSites[id].x,woodSites[id].z+dz];
const jobs=(f,id,day=1,berries=5)=>woodActions(f,...at(id),day,berries).map(a=>a.woods);

// The tracks are wide enough to approach each stop from the road.
for(const path of woodPaths)for(let j=0;j<=96;j++){
  const [x,z]=walkPoint(path,j/96);
  assert.ok(woodPath(x,z));
  assert.ok(!woodSolid(x,z,.25));
  assert.ok(woodClutter({x:x*16,y:z*16,type:'tree'}));
  assert.ok(!woodClutter({x:x*16,y:z*16,type:'chest'}));
}
for(const type of ['tree','bush','rock'])
  assert.ok(woodClutter({x:439*16,y:224*16,type}));
assert.ok(!woodClutter({x:439*16,y:224*16,type:'bridge'}));
assert.ok(woodSolid(436,218.3,.25));
assert.ok(!woodSolid(436,218.3,.25,true));
assert.ok(woodSolid(437.27,218.3,.25,true));
for(const id in woodSites)assert.ok(quietVerge(fresh(),...at(id,1)));
assert.ok(!quietVerge(fresh(),455,214));
assert.ok(!quietVerge({...fresh(),away:false},440,214));
for(const mode of ['hardcore','classic']){
  const f={...fresh(),mode,woods:{rack:true}};
  assert.ok(!woodWorld(f)&&!quietVerge(f,440,214)&&!underRack(f,...at('yard',1)));
}
const sheltered=fresh();
assert.ok(!underRack(sheltered,...at('yard',1)));
workWoods(sheltered,...at('yard'),1,'search');
assert.ok(underRack(sheltered,...at('yard',1)));
assert.ok(!underRack(sheltered,...at('yard',2)));
const old=sheltered.woods;
workWoods(sheltered,...at('bend'),1,'demand');
assert.notEqual(sheltered.woods,old,'renderer must see each state change');

// Gating: only active Standard free roam. Older saves may lack a mode.
for(const f of [undefined,null,{},{campaign:true},{away:true},{...fresh(),done:true},
  {...fresh(),mode:'hardcore'},{...fresh(),mode:'classic'},{...fresh(),mode:null},{...fresh(),away:false}])
  for(const id in woodSites){
    assert.deepEqual(jobs(f,id),[]);
    assert.equal(workWoods(f,...at(id),1,'search'),undefined);
    assert.equal(f?.woods,undefined);
  }
assert.deepEqual(jobs({campaign:true,away:true},'yard'),['search']);
assert.deepEqual(woodActions(fresh(),400,300,1,5),[]);
for(const woods of [undefined,null,[],7,'x',{}]){
  const f={...fresh(),woods};
  assert.deepEqual(jobs(f,'yard'),['search']);
  assert.ok(workWoods(f,...at('yard'),1,'search'));
  assert.equal(f.woods.rack,true);
}
assert.deepEqual(woodState(),{fled:{bend:false,camp:false},present:{bend:false,camp:false},barrier:'up',cache:'hidden',
  rack:'stripped',goods:null,shelter:false,paid:false});
assert.equal(woodNote({}),undefined);
assert.deepEqual(woodState(fresh()).present,{bend:true,camp:true});
assert.deepEqual(woodState({...fresh(),done:true}).present,{bend:false,camp:false});

// Wrong-typed saved fields count as unset.
for(const bad of ['false','junk',1,{},[]]){
  const woods=Object.fromEntries(['rack','slate','goods','demanded','paid','corvinFled','dessaFled','warned','refunded','thanks']
    .map(k=>[k,bad]));
  const f={...fresh(),woods};
  assert.deepEqual(woodState(f),woodState(fresh()));
  assert.deepEqual(jobs(f,'yard'),['search']);
  assert.deepEqual(jobs(f,'bend'),['demand']);
  assert.deepEqual(jobs(f,'camp'),['warn','slate']);
  assert.equal(woodNote(f),undefined);
}

// Camp first: restocking before any search still opens the shelter.
const campFirst=fresh(),work=(id,job,day=1)=>workWoods(campFirst,...at(id),day,job,0);
for(const job of ['slate','confront','recover'])assert.ok(work('camp',job));
assert.deepEqual(jobs(campFirst,'yard'),['restock']);
assert.ok(work('yard','restock'));
assert.equal(woodState(campFirst).shelter,true);
assert.equal(woodState(campFirst).rack,'stocked');
assert.deepEqual(jobs(campFirst,'yard'),[]);
assert.deepEqual(jobs(campFirst,'yard',2),['thanks']);
assert.ok(work('yard','thanks',2));
assert.deepEqual(jobs(campFirst,'yard',3),[]);
assert.equal(birdNotes({}).length,0);

// The toll needs a demand first and is never taken without enough berries.
const poor=fresh();
assert.deepEqual(jobs(poor,'bend',1,1),['demand']);
assert.equal(workWoods(poor,...at('bend'),1,'pay',5),undefined);
workWoods(poor,...at('bend'),1,'demand',1);
assert.deepEqual(jobs(poor,'bend',1,1),['demand']);
assert.equal(workWoods(poor,...at('bend'),1,'pay',1),undefined);
assert.deepEqual(jobs(poor,'bend',1,2),['demand','pay']);
assert.equal(workWoods(poor,...at('bend'),1,'bluff',9),undefined,'no proof, no bluff');

// Each piece of evidence works on either villain.
for(const [site,job] of [['yard','search'],['camp','slate']]){
  const f=fresh();
  workWoods(f,...at(site),1,job);
  workWoods(f,...at('bend'),1,'demand');
  assert.ok(jobs(f,'bend').includes('bluff'));
  assert.ok(jobs(f,'camp').includes('confront'));
}
assert.ok(!jobs(fresh(),'camp').includes('confront'));

// Every sensible order, choosing every offered action, with reloads between.
const seen=new Set(),ends=new Set();
let paths=0;
function walk(f,net,xp,used,day){
  const key=JSON.stringify([f,net,day]);
  if(seen.has(key))return;
  seen.add(key);
  let moved=false;
  for(const id in woodSites)for(const job of jobs(f,id,day,5+net)){
    const next=JSON.parse(JSON.stringify(f));
    const result=workWoods(next,...at(id),day,job,5+net);
    assert.ok(result.line);
    if(job!=='demand')assert.ok(!used.includes(job),'once only: '+job);
    if(job!=='demand'){
      const retry=JSON.parse(JSON.stringify(next));
      assert.equal(workWoods(retry,...at(id),day,job,5+net),undefined,'retry: '+job);
      assert.deepEqual(retry,next);
    }
    assert.ok(woodNote(next));
    moved||=JSON.stringify(next)!==JSON.stringify(f);
    walk(next,net+(result.berries||0)-(result.cost||0),xp+(result.xp||0),[...used,job],day);
  }
  if(day<2){walk(f,net,xp,used,day+1);return}
  if(!moved){
    const s=woodState(f);
    assert.deepEqual(s.fled,{bend:true,camp:true},'no dead ends');
    assert.equal(s.goods,'returned');
    assert.equal(s.cache,'taken');
    assert.equal(net,2,'toll refunded, grocery reward stays small');
    assert.ok(xp<=32);
    assert.equal(used.includes('pay'),used.includes('refund'));
    for(const j of ['bluff','confront','recover','restock'])assert.ok(used.includes(j));
    ends.add(used.join());paths++;
  }
}
walk(fresh(),0,0,[],1);
assert.ok(paths);
for(const first of ['search','demand','warn','slate'])
  assert.ok([...ends].some(e=>e.startsWith(first)),first+' can come first');
console.log('Woodland logic passed:',seen.size,'states');

// Exercise the actual Three.js scene as well as the saved flags.
import * as modules from 'node:module';
const three=new URL('../js/vendor/three.module.min.js',import.meta.url).href;
function resolve(spec,context,next){
  return spec==='three'?{url:three,shortCircuit:true}:next(spec,context);
}
if(modules.registerHooks)modules.registerHooks({resolve});
else modules.register('data:text/javascript,'+encodeURIComponent(
  'const three='+JSON.stringify(three)+';export '+resolve));
const {forestWaysides}=await import('../js/r3d/woodland.js');
const view=forestWaysides(()=>0,null,{value:0});
const save=fresh();
function frame(x,z,day=1){
  view.update({x:x*16,y:z*16},save,0,1/30,false,day);
}
let vertices=0,draws=0;
view.root.traverse(o=>{
  if(!o.geometry)return;
  const p=o.geometry.attributes.position;
  assert.ok(p.array.every(Number.isFinite));
  vertices+=p.count;
});
assert.ok(vertices<25000);
frame(437.5,258.5);
view.root.traverseVisible(o=>{if(o.geometry)draws++});
assert.equal(draws,0);
const prop=name=>view.root.getObjectByName(name);
const sacks=id=>prop(id).getObjectByName('Three cuts • winter stores').visible;
assert.ok(sacks('camp')&&!sacks('yard'));
for(const [id,job] of [['bend','demand'],['bend','pay'],['camp','slate'],['camp','confront'],
    ['camp','recover'],['bend','bluff'],['bend','refund'],['yard','restock']]){
  const {x,z}=woodSites[id];
  assert.ok(workWoods(save,x,z,1,job,5));
  frame(x,z);
  if(job==='pay')assert.ok(prop('Toll tin').visible);
  if(job==='confront')assert.ok(!prop('Dying embers').visible);
  if(job==='recover')assert.ok(!sacks('camp')&&!sacks('yard'));
}
assert.ok(!prop('Toll tin').visible&&sacks('yard')&&!prop('In chalk').visible);
for(let i=0;i<20;i++)frame(...at('yard'),2);
assert.ok(prop('In chalk').visible&&prop('The false toll').position.y<.2);
save.mode='hardcore';
frame(...at('yard'),2);
assert.equal(view.root.visible,false);
console.log('Woodland meshes, toll, supplies and return on a later day passed');
