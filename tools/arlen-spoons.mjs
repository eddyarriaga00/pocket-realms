// Arlen supper spoons: the real room builder, with world3d's room key and
// visibility rules, across visits, the first meal and Hardcore.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';

const vendor=new URL('../js/vendor/',import.meta.url);
registerHooks({resolve(spec,context,next){
  if(spec==='three')return {url:new URL('three.module.min.js',vendor).href,shortCircuit:true};
  if(spec.startsWith('three/addons/'))return {url:new URL('addons/'+spec.slice(13),vendor).href,shortCircuit:true};
  return next(spec,context);
}});
const T=await import('three');
const {furnishChapter}=await import('../js/r3d/chapter-rooms.js');
const {chapterLayout}=await import('../js/eclipse/interiors.js');
// Canvas textures are never drawn here.
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})};

const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const take=pattern=>{const found=world.match(pattern);assert.ok(found,String(pattern));return found[0]};
const roomKey=new Function('v',take(/const key=v\.key[^;]*;/)+'return key;');
const show=new Function('L','F','G',
  take(/    if\(L\.house&&F\.g\.userData\.keepsakes\)\{[\s\S]*?\n    \}\n/)+
  take(/    const places=F\.g\.userData\.supperSpoons;\n.*\n/));
const shapes={box:()=>new T.BoxGeometry(),cylinder:(...a)=>new T.CylinderGeometry(...a),
  sphere:(...a)=>new T.SphereGeometry(...a),cone:(...a)=>new T.ConeGeometry(...a),plane:(...a)=>new T.PlaneGeometry(...a)};

function layout(forest,meal){
  const L=chapterLayout('washHome',forest);
  L.house={people:[],mem:forest.household,supper:!meal&&forest.step===9};
  if(meal){L.firstMeal=true;L.studySketch=forest.mode!=='hardcore'}
  return L;
}
function build(L){
  const g=new T.Group();
  furnishChapter(L,g,shapes,()=>new T.Texture(),[],[]);
  return g;
}
for(const mode of ['standard','hardcore'])for(const spoon of [0,1,2,3]){
  const forest={campaign:true,edition:1,mode,age:12,step:9,household:{spoon}},G={P:{stats:{lostForest:forest}}};
  const label=mode+' spoon '+spoon;
  let cached,key,built=0;
  // Visit, meal, visit again, as roomDraw reuses one room until its key changes.
  const enter=(step,meal)=>{
    forest.step=step;
    const L=layout(forest,meal),next=roomKey({key:'washHome',L});
    if(next!==key){cached=build(L);key=next;built++}
    show(L,{g:cached},G);
    const {supperSpoons,mealSpoon,keepsakes}=cached.userData;
    return {places:!!supperSpoons?.visible,bent:!!mealSpoon,
      sixth:keepsakes.find(m=>m.name==='spoon').visible,count:supperSpoons?.children[1].count};
  };
  const standard=mode==='standard';
  const visit={places:standard,bent:false,sixth:spoon===3,count:5};
  assert.deepEqual(enter(9),visit,'supper visit '+label);
  assert.deepEqual(enter(10,true),{places:false,bent:true,sixth:!standard&&spoon===3,count:undefined},'first meal '+label);
  assert.deepEqual(enter(9),visit,'visit after the meal '+label);
  assert.equal(built,3,'cinematic and interactive rooms stay apart');
  assert.deepEqual(enter(10),{...visit,places:false},'same room after supper '+label);
  assert.equal(built,3,'no rebuild when supper ends');
  forest.step=9;
  if(spoon===2){
    enter(9);forest.household.spoon=3;
    const before=built;
    assert.equal(enter(9).sixth,true,'set spoon appears');
    assert.equal(built,before,'no rebuild when the spoon is set');
    forest.household.spoon=2;
  }
  assert.equal(forest.household.spoon,spoon,'choice untouched '+label);
}
console.log('Arlen supper spoons: ok');
