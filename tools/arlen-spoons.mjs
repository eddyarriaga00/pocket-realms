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
// The hand-over and the placing live on the room clock, never in the save.
const {populate,tickHouse,interact}=await import('../js/eclipse/household.js');
for(const mode of ['standard','hardcore']){
  const f={campaign:true,edition:1,mode,age:12,step:9,household:{},seen:{}};
  const L=chapterLayout('washHome',f);populate(L,f);
  const h=L.house,leo=h.people.find(a=>a.name==='Leo'),live=mode==='standard';
  const run=(seconds,x,z)=>{for(let t=0;t<seconds;t+=.05)tickHouse(L,.05,x,z)};
  interact(L,f,{resident:'Lily'});
  assert.equal(h.asked.text,h.text,'an unrecorded answer holds for reading');
  assert.ok(h.asked.until>h.time+2&&h.asked.until<=h.until);
  interact(L,f,{resident:'Leo'});
  assert.equal(f.household.spoon,2);
  assert.equal(!!h.spoonGive,live,mode+' hand-over');
  const x=leo.x+1.6,z=leo.z;
  run(1,x,z);
  if(live){
    assert.equal(leo.work,'handOver');
    assert.ok(Math.hypot(x-leo.x,z-leo.z)<1.6,'Leo closes the step');
    run(2,x,z);
    assert.equal(h.spoonGive,null);assert.notEqual(leo.work,'handOver');
    // Leaving before contact lets go of Leo and starts one short glide.
    f.household.spoon=1;interact(L,f,{resident:'Leo'});
    run(.2,leo.x+4,leo.z);
    assert.ok(h.spoonGive.left!=null&&!h.spoonGive.person,'walking away releases Leo');
    run(.5,leo.x+4,leo.z);assert.equal(h.spoonGive,null);
    run(.5,leo.x+1.2,leo.z);
    assert.equal(h.spoonGive,null,'coming back does not offer a second spoon');
    assert.equal(f.household.spoon,2);
    // After contact the spoon is already held, so there is nothing to glide.
    f.household.spoon=1;interact(L,f,{resident:'Leo'});
    h.spoonGive.at=h.time-1.7;run(.05,leo.x+4,leo.z);assert.equal(h.spoonGive,null);
  }
  interact(L,f,{job:'spoon'});
  assert.equal(f.household.spoon,3,'saved at the tap');
  assert.equal(!!h.spoonPlace,live,mode+' placing');
  if(live){h.spoonPlace.reach=h.time;run(2,6.5,6.1);assert.equal(h.spoonPlace,null)}
  assert.deepEqual(Object.keys(f.household),['spoon'],'no gesture state is saved');
  const again=chapterLayout('washHome',f);populate(again,f);
  assert.ok(!again.house.spoonGive&&!again.house.spoonPlace,'reload shows the resting spoon');
}
// Frame by frame on a two-bone arm: neither the hand nor the spoon may jump.
const {spoonTick}=await import('../js/r3d/spoon-handoff.js');
function arm(x,z){
  const root=new T.Group(),up=new T.Bone(),fore=new T.Bone(),hand=new T.Bone();
  root.position.set(x,0,z);up.position.set(0,1,0);fore.position.set(0,.3,0);hand.position.set(0,.25,0);
  root.add(up);up.add(fore);fore.add(hand);
  const rest=()=>{up.quaternion.setFromAxisAngle(new T.Vector3(0,0,1),Math.PI*.94);fore.quaternion.identity()};
  rest();
  return {root,rest,bones:{'DEF-upper_armR':up,'DEF-forearmR':fore,'DEF-handR':hand}};
}
for(const leaveAt of [null,.6,1.4]){
  const room=new T.Group(),keepsake=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  keepsake.name='spoon';room.userData.keepsakes=[keepsake];
  const child=arm(0,0),leo=arm(0,-.75);
  const house={mem:{spoon:2},time:0,spoonGive:{at:0}};
  let lastPalm,lastSpoon;
  for(let frame=0;frame<180;frame++){
    house.time=frame/60;
    if(leaveAt!=null&&house.time>=leaveAt&&house.spoonGive?.at===0)house.spoonGive={left:house.time};
    const away=leaveAt!=null&&house.time>=leaveAt;
    child.rest();
    spoonTick(room,house,child,leo,{active:true,moving:away,gentle:false,yaw:0});
    child.root.updateWorldMatrix(true,true);
    const palm=child.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
    const carried=room.getObjectByName('Carried spoon');
    assert.ok(carried.visible,'spoon on screen at '+house.time);
    const where='left '+leaveAt+' at '+house.time.toFixed(2)+'s';
    // Starting to walk hands the arm straight to the walk animation.
    if(lastPalm&&!away)assert.ok(palm.distanceTo(lastPalm)<.05,'arm jumps '+where);
    if(lastSpoon)assert.ok(carried.position.distanceTo(lastSpoon)<.09,'spoon jumps '+where);
    lastPalm=palm;lastSpoon=carried.position.clone();
  }
}
console.log('Arlen supper spoons: ok');
