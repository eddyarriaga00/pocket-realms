// The walk into Elias's cottage, on a throwaway chapter fixture.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as entry from '../js/eclipse/door-entry.js';
import {chapterDoor} from '../js/eclipse/interiors.js';
import {forestHit} from '../js/eclipse/forest.js';
import {genWorld,solidTile,FLOORS} from '../js/world.js';
import {initRooms} from '../js/rooms.js';
import {checkpoint} from '../js/checkpoint.js';

const T=16,world=genWorld(FLOORS[1].seed,1);
const chapter=()=>({campaign:true,edition:1,mode:'standard',dawn:{},step:1,age:12,line:null,seen:{measure:true}});
const blockedPx=(x,y,r)=>forestHit(x/T,y/T,r/T,false,chapter())||
  [[-r,0],[r,0],[0,-r*.6],[0,r*.6]].some(([a,b])=>solidTile(world.tileAt(x+a,y+b)));
const blocked=(x,z)=>blockedPx(x*T,z*T,4);

// Story gate.
assert.ok(entry.stormEntry(chapter()));
assert.equal(entry.stormEntry({...chapter(),mode:'hardcore'}),false);
for(const other of [{step:0},{step:4},{age:15},{line:0},{seen:{}},{campaign:false},{edition:0},{done:true},{away:true}])
  assert.equal(entry.stormEntry({...chapter(),...other}),false,JSON.stringify(other));

// Every clear spot that offers the door has a walkable route to the latch.
let starts=0;
for(let x=438.4;x<=442.6;x+=.1)for(let z=199.9;z<=203.9;z+=.1){
  const p={x:x*T,y:z*T,stats:{lostForest:chapter()}};
  if(blocked(x,z)||!chapterDoor(p,T,false))continue;
  starts++;
  assert.ok(z>201.36,'door is never reached from behind the wall');
  const path=entry.doorRoute(x,z,blocked);
  assert.ok(path,`route from ${x.toFixed(1)},${z.toFixed(1)}`);
  const w=entry.newEntry(path);
  let at={x,z},n=0;
  for(;;){
    const s=entry.stepEntry(w,at.x,at.z,1/60);at=s;
    assert.ok(!blocked(at.x,at.z),'walk stays clear');
    if(s.done)break;
    assert.ok(++n<150,'walk is short');
  }
  assert.ok(Math.hypot(at.x-entry.threshold.x,at.z-entry.threshold.z)<.001);
}
assert.ok(starts>100);
assert.equal(entry.doorRoute(440.5,199,blocked),null,'no walk through the cottage');

// The wiring in game.js, run as written.
const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const slice=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
const wiring=slice('function enterChapterRoom(','function use(a0) {');
const guard=source.split('function use(a0) {')[1].split('  if(CH.cottageWalk){')[0];

function game({gentle=false,x=440.5,z=203,wall=false,escape}={}){
  const log={entered:0,steps:0,used:0,recentred:0,sounds:[]};
  let now=1000;
  const P={x:x*T,y:z*T,angle:0,atkT:0,dashT:0,jz:0,stats:{lostForest:chapter()}};
  if(escape)P.stats.lostForest.household={escape};
  const none=()=>{};
  const ROOM=initRooms({P,T,sfx:(...a)=>log.sounds.push(a),toast:none,float:none,save:none,gainXP:none,recentre:()=>log.recentred++});
  const enter=ROOM.enter;
  ROOM.enter=room=>{log.entered++;enter(room)};
  const c={...entry,T,P,ROOM,G3:{gentle},input:{v:[0,0]},traveling:null,useMoreT:0,
    performance:{now:()=>now},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),faceAngle:()=>'up',
    toast:none,passage:()=>null,blocked:wall?()=>true:blockedPx,releaseControls(){},renderQuest(){},renderUsePrompt(){},
    playerStep(){log.steps++},log};
  c.moveIn=()=>c.input.v;
  vm.createContext(c);
  vm.runInContext(`let doorEntry=null,doorTapGuard=0;${wiring}
    function tap(a0){${guard}log.used++}
    function tick(){if(doorEntry)doorEntryTick(1/60)}
    function active(){return !!doorEntry}
    function insideStride(){return !!doorEntry?.inside}`,c);
  const run=()=>{for(let i=0;i<300&&c.active();i++){c.tick();c.tap()}assert.equal(c.active(),false)};
  const saved=()=>checkpoint(P,{t:0,day:1},1,{},[ROOM]);
  const toInside=()=>{for(let i=0;i<150&&!c.insideStride();i++)c.tick();assert.ok(c.insideStride())};
  return {c,P,log,ROOM,run,saved,toInside,wait:ms=>now+=ms};
}

{ // Repeated taps: one entry, no instant Leave or Freeze, ordinary controls after.
  const g=game();g.c.startDoorEntry();
  assert.equal(g.log.entered,0,'not a snap');
  g.run();
  assert.equal(g.log.entered,1);assert.equal(g.log.used,0);
  const mat=g.ROOM.exitPoint;
  assert.ok(Math.abs(g.P.y-(mat.y-.8*T))<.001,'ends on the old mat spot');
  assert.ok(Math.abs(g.ROOM.out.y-entry.threshold.z*T)<.01,'door exit returns to the latch');
  assert.equal(g.log.recentred,1);
  assert.deepEqual(g.log.sounds,[['door','storm']]);
  assert.ok(g.log.steps>=2,'footfalls outside and in');
  g.c.tap();assert.equal(g.log.used,0);
  g.wait(399);g.c.tap();assert.equal(g.log.used,0);
  g.wait(2);g.c.tap();assert.equal(g.log.used,1);
  assert.ok(g.ROOM.household().some(a=>a.k==='Freeze'),'Freeze is offered on the mat, not chosen');
  assert.equal(g.P.stats.lostForest.household?.response,undefined);
}
for(const gentle of [false,true])for(const x of [440.5,441.8]){
  // Outside to inside: no frame may move the actor more than a stride.
  const g=game({gentle,x});let last={x:g.P.x/T,z:g.P.y/T},far=0;
  g.c.startDoorEntry();
  for(let i=0;i<300&&g.c.active();i++){
    g.c.tick();g.ROOM.tick(1/60);
    const at={x:g.P.x/T,z:g.P.y/T};far=Math.max(far,Math.hypot(at.x-last.x,at.z-last.z));last=at;
  }
  assert.ok(g.ROOM.inside&&!g.c.active()&&far<.05,`storm entry jumped ${far}`);
}
{ // A held stick is ignored; letting go and pushing again takes control back.
  const g=game();g.c.input.v=[0,1];g.c.startDoorEntry();g.run();
  assert.equal(g.log.entered,1);
  const h=game();h.c.startDoorEntry();h.c.tick();h.c.input.v=[1,0];h.c.tick();
  assert.equal(h.c.active(),false);assert.equal(h.log.entered,0);
}
for(const interrupt of [g=>g.P.atkT=.2,g=>g.P.dashT=.2,g=>g.P.jz=1,g=>g.P.dead=true,
  g=>g.P.stats.lostForest=chapter(),g=>g.P.stats.lostForest.step=2]){
  const g=game();g.c.startDoorEntry();g.c.tick();interrupt(g);g.c.tick();
  assert.equal(g.c.active(),false);assert.equal(g.log.entered,0);
}
{ const g=game({wall:true});g.c.startDoorEntry();assert.equal(g.log.entered,0,'no teleport through an obstruction'); }
{ const g=game({gentle:true});g.c.startDoorEntry();g.run();
  assert.ok(Math.abs(g.P.y-(g.ROOM.exitPoint.y-.8*T))<.001,'reduced motion skips the stride'); }
{ const g=game({escape:'open'});g.c.startDoorEntry();g.c.tick();g.run();
  assert.equal(g.log.entered,1);assert.equal(g.ROOM.house.escape,'open','partial escape keeps its spot'); }
{ // Saving in either stride keeps outdoor coordinates, and reloads there.
  const g=game();g.c.startDoorEntry();g.c.tick();
  let s=g.saved();assert.deepEqual([s.x,s.y],[g.P.x,g.P.y]);assert.ok(!blockedPx(s.x,s.y,4));
  g.toInside();g.c.tick();s=g.saved();
  assert.deepEqual([s.x,s.y],[g.ROOM.out.x,g.ROOM.out.y]);assert.ok(!blockedPx(s.x,s.y,4));
  const back=JSON.parse(JSON.stringify(s));
  assert.ok(entry.stormEntry(back.stats.lostForest));
  assert.equal(chapterDoor({x:back.x,y:back.y,stats:back.stats},T,false)?.chapterRoom,'keeperHome');
  assert.ok(!/doorEntry|armed|foot/.test(JSON.stringify(back)));
}
{
  const g=game();g.P.angle=Math.PI/2;g.c.startDoorEntry();g.c.tick();
  assert.equal(g.P.y,203*T,'turn before walking toward the latch');
  g.run();g.c.tap({job:'respond'});assert.equal(g.log.used,1,'deliberate response accepted');
}
{ // Movement first pushed during the inside stride takes over at once.
  const g=game();g.c.startDoorEntry();g.toInside();g.c.input.v=[0,1];g.c.tick();
  assert.equal(g.c.active(),false);g.c.tap();assert.equal(g.log.used,1,'no tap guard after taking control');
}
{ // Holding toward the door never carries the player back out; Leave still does.
  const g=game();g.c.input.v=[0,1];g.c.startDoorEntry();g.run();
  for(let i=0;i<300;i++){
    if(!g.ROOM.blocked(g.P.x,g.P.y+1.5,4))g.P.y+=1.5;
    g.ROOM.tick(1/60);
  }
  assert.equal(g.ROOM.inside,true);
  g.ROOM.leave(true);assert.ok(!blockedPx(g.P.x,g.P.y,4));
}
{ // Partial answers stay eligible.
  for(const household of [{response:'freeze'},{thread:1}])
    assert.ok(entry.stormEntry({...chapter(),household}));
}
console.log(`door entry: ${starts} approach positions, taps, held stick, interrupts and fallbacks passed`);
