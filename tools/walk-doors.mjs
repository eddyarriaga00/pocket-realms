// node tools/walk-doors.mjs — walking in and out of open doors, with throwaway travellers.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import vm from 'node:vm';
import * as walk from '../js/walk-doors.js';
import {lodgingAt,lodgingName,villageHouses,facadeHouses} from '../js/eclipse/lodgings.js';
import {outlandHit} from '../js/eclipse/outlands.js';
import {genWorld,FLOORS,solidTile} from '../js/world.js';
import {chapterDoor,chapterOpen} from '../js/eclipse/interiors.js';
import {forestHit,inWard} from '../js/eclipse/forest.js';
import {initRooms} from '../js/rooms.js';
import {checkpoint} from '../js/checkpoint.js';

const T=16,world=genWorld(FLOORS[1].seed,1);
assert.deepEqual(world.sites.map(o=>o.id),[0,1,2,3,4,5,6,7]);
const chapter=(extra={})=>({campaign:true,edition:1,mode:'standard',step:4,age:12,away:false,line:null,seen:{},...extra});
// Walls only: the generated blocks under each roadside house and the village plots.
const walls=[...new Set(world.objects.filter(o=>o.type==='block'))];
const solid=(x,y,r)=>walls.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+r)||outlandHit(x/T,y/T,r/T);

const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const slice=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b);assert.ok(i>=0&&j>i,a);return source.slice(i,j)};
const code=slice('function lodgingFree(){','// A wider, read-only door probe.')+
  slice('let doorWalk=null,doorCross=0;','function use(a0) {');

function game(site,{f=chapter(),x=0,dz=2.35}={}){
  const log={stopped:0,recentred:0};
  const P={x:site.x+x*T,y:site.y+dz*T,angle:-Math.PI/2,atkT:0,dashT:0,jz:0,stats:{lostForest:f}};
  const none=()=>{};
  const c={...walk,walkDoor:walk.walkable,doorHeading:walk.heading,nearDoor:walk.approaching,
    T,P,world,lodgingAt,lodgingName,FLOOR:1,boss:null,run:null,trial:null,duel:null,traveling:null,fishing:null,
    buildOn:false,G3:{indoor:false},CH:{},HUNT:null,HOME:{},KON:{},SUB:{},WANTED:{stars:0},SKATE:{on:false},CUTS:{on:false},
    CV:null,BOND:null,sleeping:false,paused:false,talkNpc:null,cine:null,sillCue:null,roadRing:null,
    doorEntry:null,facadeHouses,chapterOpen,nearbyChapterDoor:()=>null,inForestChapter:()=>false,run:null,
    doorTurnFor:walk.doorTurnFor,outsideDoor:walk.outside,
    rivals:{fighting:false},raidInReach:()=>false,childActive:()=>false,childBeat:()=>null,
    faceAngle:()=>'up',renderQuest:none,renderUsePrompt:none,performance:{now:()=>1000}};
  vm.createContext(c);
  vm.runInContext(`let useMoreT=0,doorTapGuard=0;${code}
    this.api={walkedOut,doorStride,openDoorway,strideSafe,lodgingDoor,
      get active(){return !!doorWalk},get cross(){return doorCross}}`,c);
  const ROOM=initRooms({P,T,sfx:none,toast:none,float:none,save:none,gainXP:none,
    walkedOut:o=>c.api.walkedOut(o),stopAtDoor:()=>log.stopped++,recentre:through=>{if(!through)log.recentred++}});
  c.ROOM=ROOM;
  const dt=1/60,speed=4*T;
  // The same order as update(): the stride or the feet, then the room.
  function frame(ix,iy){
    if(!c.api.doorStride(dt,ix,iy)){
      const nx=P.x+ix*speed*dt,ny=P.y+iy*speed*dt;
      const hit=(a,b)=>ROOM.inside?ROOM.blocked(a,b,4):solid(a,b,4);
      if(!hit(nx,P.y))P.x=nx;
      if(!hit(P.x,ny))P.y=ny;
      if(ix||iy)P.angle=Math.atan2(iy,ix);
    }
    ROOM.tick(dt);
  }
  const hold=(ix,iy,until,max=240)=>{for(let i=0;i<max;i++){frame(ix,iy);if(until())return true}return false};
  const offset=()=>({x:(P.x-site.x)/T,z:(P.y-site.y)/T});
  return {c,P,ROOM,log,frame,hold,offset};
}

const doors=[...world.sites,...villageHouses];
assert.equal(villageHouses.length,18);
for(const site of doors){
  const where=lodgingName(site)+' '+site.id;
  // One held push goes all the way through, with no tap.
  const g=game(site,{dz:3.2});
  assert.ok(g.hold(0,-1,()=>g.ROOM.inside),'enters '+where);
  assert.equal(g.c.api.cross,1,where);
  assert.deepEqual([g.log.stopped,g.log.recentred],[0,0],'held stick and view survive '+where);
  const mat=g.P.y;
  for(let i=0;i<20;i++)g.frame(0,-1);
  assert.ok(g.ROOM.inside&&g.P.y<mat,'keeps walking indoors '+where);
  // And the same held push out again, ending clear of the wall.
  assert.ok(g.hold(0,1,()=>!g.ROOM.inside),'leaves '+where);
  assert.ok(g.c.api.active,'walks out over the sill '+where);
  assert.ok(g.hold(0,1,()=>!g.c.api.active),where);
  assert.ok(!solid(g.P.x,g.P.y,4),'ends clear '+where);
  assert.ok(g.offset().z>=2.3&&!g.ROOM.inside,'no bounce '+where);
  for(let i=0;i<30;i++)g.frame(0,1);
  assert.ok(!g.ROOM.inside&&g.offset().z>3,'held stick carries on '+where);
  assert.deepEqual([g.log.stopped,g.log.recentred],[0,0],where);
  // Every angle and lane within the door band reaches the sill.
  for(const x of [-.65,0,.65]){
    const h=game(site,{x,dz:3.1});
    assert.ok(h.hold(x>0?-.1:.1,-1,()=>h.ROOM.inside),`lane ${x} ${where}`);
  }
}

const inn=world.sites.find(o=>o.id===4),press=world.sites.find(o=>o.id===2);
assert.deepEqual([lodgingName(inn),lodgingName(press)],['Sunwheel Lodge','Copperleaf Press']);
{ // Sideways passes, pressed against the front wall, stay outside.
  for(const dir of [-1,1]){
    const g=game(inn,{x:-3*dir,dz:1.85});
    g.hold(dir,0,()=>false,100);
    assert.ok(!g.ROOM.inside&&!g.c.api.cross&&Math.abs(g.offset().x)>1);
    const h=game(inn,{x:-3*dir,dz:2.1});
    h.hold(dir*.9,-.44,()=>false,100);
    assert.ok(!h.ROOM.inside,'a glancing diagonal is a pass');
  }
  const side=game(inn,{x:1.2,dz:3});side.hold(0,-1,()=>false,90);
  assert.ok(!side.ROOM.inside,'the window wall is not a door');
}
const begin=g=>assert.ok(g.hold(0,-1,()=>g.c.api.active),'stride begins');
{ // Letting go finishes the step. Pulling back walks out again.
  const a=game(press,{dz:3});begin(a);
  assert.ok(a.hold(0,0,()=>a.ROOM.inside));
  const b=game(press,{dz:3});begin(b);
  b.frame(0,-1);
  assert.ok(b.hold(0,1,()=>!b.c.api.active));
  assert.ok(!b.ROOM.inside&&!b.c.api.cross&&!solid(b.P.x,b.P.y,4));
}
// A gate that closes mid-stride stops the entry and returns the hero outside.
for(const [why,change] of [
  ['wanted',g=>g.c.WANTED.stars=1],['raid',g=>g.c.raidInReach=()=>true],['duel',g=>g.c.duel={}],
  ['bout',g=>g.c.rivals.fighting=true],['story line',g=>Object.assign(g.P.stats.lostForest,{line:1})],
  ['talking',g=>g.c.talkNpc={}]
]){
  const g=game(inn,{dz:3});begin(g);
  change(g);
  g.hold(0,-1,()=>false,60);
  assert.ok(!g.ROOM.inside&&!g.c.api.cross&&!g.c.api.active,why+' mid-stride');
  assert.ok(!solid(g.P.x,g.P.y,4),why+' leaves clear footing');
}
for(const [ix,iy,why] of [[1,0,'sideways'],[-1,0,'sideways'],[.94,-.34,'steep diagonal'],[0,1,'back']]){
  const g=game(inn,{dz:3});begin(g);
  g.hold(ix,iy,()=>!g.c.api.active,30);
  assert.ok(!g.ROOM.inside&&!g.c.api.cross,'turning away at the threshold: '+why);
}
{ // A small wobble of the thumb still goes in.
  const g=game(inn,{dz:3});begin(g);
  assert.ok(g.hold(.6,-.8,()=>g.ROOM.inside,60));
}
for(const interrupt of [g=>g.P.dead=true,g=>g.P.riding=true,g=>g.P.art={},g=>g.P.atkT=.2,g=>g.P.dashT=.2,g=>g.P.jz=1]){
  const g=game(inn,{dz:3});begin(g);g.frame(0,-1);
  interrupt(g);g.c.api.doorStride(1/60,0,-1);
  assert.equal(g.c.api.active,false);assert.ok(!solid(g.P.x,g.P.y,4),'put back on clear ground');
}
for(const elsewhere of [g=>g.P.x+=200,g=>g.P.stats.lostForest=chapter()]){
  const g=game(inn,{dz:3});begin(g);
  elsewhere(g);const at=[g.P.x,g.P.y];
  const saved=checkpoint(g.P,{t:0,day:1},1,{},[g.ROOM,g.c.api.strideSafe]);
  assert.deepEqual([saved.x,saved.y],at,'immediate save must keep the new location');
  g.c.api.doorStride(1/60,0,0);
  assert.equal(g.c.api.active,false);assert.deepEqual([g.P.x,g.P.y],at,'a move from elsewhere is not undone');
}
{ // A save mid-stride keeps the clear spot outside.
  const g=game(inn,{dz:3});begin(g);g.frame(0,-1);g.frame(0,-1);
  const save=()=>checkpoint(g.P,{t:0,day:1},1,{},[g.ROOM,g.c.api.strideSafe]);
  let s=save();assert.ok(!solid(s.x,s.y,4));
  assert.ok(g.hold(0,-1,()=>g.ROOM.inside));
  s=save();assert.deepEqual([s.x,s.y],[g.ROOM.out.x,g.ROOM.out.y]);
  assert.ok(g.hold(0,1,()=>!g.ROOM.inside));
  s=save();assert.ok(!solid(s.x,s.y,4));
  assert.ok(!/doorWalk|goal|sill/.test(JSON.stringify(s)));
}
// Classic, story beats, menus and the law keep their old behaviour.
for(const [why,options,change] of [
  ['classic',{f:undefined},g=>delete g.P.stats.lostForest],
  ['story line',{f:chapter({away:false,line:1,campaign:true})}],
  ['story step',{f:chapter({away:false,step:3})}],
  ['wanted',{},g=>g.c.WANTED.stars=1],['skating',{},g=>g.c.SKATE.on=true],
  ['talking',{},g=>g.c.talkNpc={}],['riding',{},g=>g.P.riding=true],
  ['duel',{},g=>g.c.rivals.fighting=true],['another floor',{},g=>g.c.FLOOR=2]
]){
  const g=game(inn,{dz:3,...options});change?.(g);
  g.hold(0,-1,()=>false,90);
  assert.ok(!g.ROOM.inside&&!g.c.api.cross,why);
  assert.equal(g.c.api.openDoorway(),null,why+' keeps the door shut');
}
{ // Hardcore travellers have the same doors the Enter button gave them.
  const g=game(inn,{dz:3,f:chapter({mode:'hardcore'})});
  assert.ok(g.hold(0,-1,()=>g.ROOM.inside));
}
{ // Tapping Enter and Leave still cancels the gesture and recentres.
  const g=game(inn);
  g.ROOM.enter(g.c.api.lodgingDoor().room);
  assert.deepEqual([g.log.stopped,g.log.recentred],[1,1]);
  g.ROOM.leave();
  assert.deepEqual([g.log.stopped,g.log.recentred],[2,2]);
  assert.equal(g.c.api.active,false);assert.equal(g.c.api.cross,0);
}
{ // The door opens for someone facing it, and only then.
  const g=game(inn,{dz:3.4});
  assert.ok(g.c.api.openDoorway());
  g.P.angle=0;assert.equal(g.c.api.openDoorway(),null);
  g.P.angle=Math.PI/2;assert.equal(g.c.api.openDoorway(),null);
}
{
  const g=game(inn,{dz:2.3});
  g.c.buildOn=true;
  assert.ok(!g.hold(0,-1,()=>g.ROOM.inside));
}
// Scripted homes and ruins are not walk-through doors.
for(const o of facadeHouses)assert.ok(!walk.walkable(o,chapter()),o.id);
assert.ok(!walk.walkable(inn,{}));

// The active story's four doors, on the real forest collision.
const storySlice=slice('function nearbyChapterDoor(','function flourMemoryAvailable(')+
  slice('function enterChapterRoom(','function stopAtDoor(){');
const stories={
  keeperHome:{f:()=>chapter(),from:[0,1.2],go:[0,-1],turn:0},
  washHome:{f:()=>chapter({step:10}),from:[1.2,0],go:[-1,0],turn:-Math.PI/2},
  herbHall:{f:()=>chapter({step:10}),from:[-1.2,0],go:[1,0],turn:Math.PI/2},
  starHall:{f:()=>chapter({step:10}),from:[0,.9],go:[0,-1],turn:0}
};
function story(kind,{f=stories[kind].f(),from=stories[kind].from}={}){
  const site=facadeHouses.find(o=>o.id===kind),stick=[0,0],none=()=>{};
  const P={x:site.x+from[0]*T,y:site.y+from[1]*T,angle:0,atkT:0,dashT:0,jz:0,stats:{lostForest:f}};
  const hard=(x,y,r)=>forestHit(x/T,y/T,r/T,inWard(P.stats.lostForest),P.stats.lostForest)||
    [[-r,0],[r,0],[0,-r*.6],[0,r*.6]].some(([a,b])=>solidTile(world.tileAt(x+a,y+b)));
  const c={...walk,walkDoor:walk.walkable,doorHeading:walk.heading,nearDoor:walk.approaching,
    doorTurnFor:walk.doorTurnFor,outsideDoor:walk.outside,
    T,P,world,lodgingAt,lodgingName,facadeHouses,chapterDoor,chapterOpen,inWard,
    inForestChapter:()=>!P.stats.lostForest.away&&!P.stats.lostForest.done,passage:()=>null,
    FLOOR:1,boss:null,run:null,trial:null,duel:null,traveling:null,fishing:null,doorEntry:null,
    buildOn:false,G3:{indoor:false},CH:{},HUNT:null,HOME:{},KON:{},SUB:{},WANTED:{stars:0},SKATE:{on:false},CUTS:{on:false},
    CV:null,BOND:null,sleeping:false,paused:false,talkNpc:null,cine:null,sillCue:null,roadRing:null,
    rivals:{fighting:false},raidInReach:()=>false,childActive:()=>false,childBeat:()=>null,
    faceAngle:()=>'up',renderQuest:none,renderUsePrompt:none,performance:{now:()=>1000}};
  vm.createContext(c);
  vm.runInContext(`let useMoreT=0,doorTapGuard=0;${code}${storySlice}
    this.api={walkedOut,doorStride,openDoorway,strideSafe,storyExit,enterChapterRoom,
      get active(){return !!doorWalk},get turn(){return doorTurn},get cross(){return doorCross}}`,c);
  const ROOM=initRooms({P,T,sfx:none,toast:none,float:none,save:none,gainXP:none,recentre:none,
    walkedOut:o=>c.api.walkedOut(o),storyExit:k=>c.api.storyExit(k),stick:()=>stick});
  c.ROOM=ROOM;
  function frame(ix,iy){
    stick[0]=ix;stick[1]=iy;
    if(!c.api.doorStride(1/60,ix,iy)){
      const nx=P.x+ix*4*T/60,ny=P.y+iy*4*T/60;
      const hit=(a,b)=>ROOM.inside?ROOM.blocked(a,b,4):hard(a,b,4);
      if(!hit(nx,P.y))P.x=nx;
      if(!hit(P.x,ny))P.y=ny;
      if(ix||iy)P.angle=Math.atan2(iy,ix);
    }
    ROOM.tick(1/60);
  }
  const hold=(ix,iy,until,max=240)=>{for(let i=0;i<max;i++){frame(ix,iy);if(until())return true}return false};
  const save=()=>checkpoint(P,{t:0,day:1},1,{},[ROOM,c.api.strideSafe]);
  return {c,P,ROOM,site,frame,hold,hard,save};
}
for(const [kind,{go,turn,from}] of Object.entries(stories)){
  const back=[0-go[0],0-go[1]];
  // Every lane of the opening, in and out, on one held push each way.
  for(const lane of [-.55,0,.55]){
    const g=story(kind,{from:[from[0]+Math.abs(go[1])*lane,from[1]+Math.abs(go[0])*lane]});
    assert.ok(!g.hard(g.P.x,g.P.y,4),kind+' starts clear');
    g.P.angle=Math.atan2(go[1],go[0]);
    assert.equal(g.c.api.openDoorway()?.home,kind);
    assert.ok(g.hold(...go,()=>g.ROOM.inside),`${kind} enters, lane ${lane}`);
    assert.deepEqual([g.ROOM.chapter,g.c.api.turn,g.c.api.cross],[kind,turn,1]);
    assert.ok(!g.hard(g.save().x,g.save().y,4),kind+' saves outside');
    g.hold(0,-1,()=>false,10);
    assert.ok(g.hold(0,1,()=>!g.ROOM.inside),kind+' walks out');
    // The cottage floor is continuous: no authored stride carries you out.
    assert.equal(g.c.api.active,kind!=='keeperHome');assert.equal(g.c.api.turn,0-turn);
    assert.ok(g.hold(...back,()=>!g.c.api.active));
    for(let i=0;i<20;i++)g.frame(...back);
    assert.ok(!g.ROOM.inside&&g.c.api.cross===2&&!g.hard(g.P.x,g.P.y,4),kind+' ends clear, no bounce '+[g.ROOM.inside,g.c.api.cross,g.P.x/16,g.P.y/16]);
  }
  // Passing along the wall is not a push into it.
  const pass=story(kind);
  pass.hold(go[1],go[0],()=>false,60);
  assert.ok(!pass.ROOM.inside&&!pass.c.api.cross,kind+' pass');
  for(const [why,change] of [['line',g=>g.P.stats.lostForest.line=0],['step',g=>g.P.stats.lostForest.step=3],
    ['child',g=>g.P.stats.lostForest.child={done:false}],['cutscene',g=>g.c.CH.cutOn=true],
    ['pause',g=>g.c.paused=true],['sleep',g=>g.c.sleeping=true],['conversation',g=>g.c.talkNpc={}],
    ['cine',g=>g.c.cine={}],['cut',g=>g.c.CUTS.on=true],['bond',g=>g.c.BOND={isOpen:()=>true}],
    ['cottage walk',g=>g.c.CH.cottageWalk={}],['step walk',g=>g.c.CH.stepWalk={}],['tap entry',g=>g.c.doorEntry={inside:true}]]){
    const a=story(kind);change(a);a.hold(...go,()=>false,60);
    assert.ok(!a.ROOM.inside&&!a.c.api.cross,`${kind} shut: ${why}`);
    const b=story(kind);assert.ok(b.hold(...go,()=>b.c.api.active));
    change(b);b.hold(...go,()=>false,60);
    assert.ok(!b.ROOM.inside&&!b.hard(b.P.x,b.P.y,4),`${kind} mid-stride: ${why}`);
    const d=story(kind);assert.ok(d.hold(...go,()=>d.ROOM.inside));
    change(d);d.hold(0,1,()=>false,90);
    assert.ok(d.ROOM.inside,`${kind} mat shut: ${why}`);
  }
}
{ // The storm cottage: in and back out on foot, but never out through an escape or the last seal.
  const storm=()=>story('keeperHome',{f:chapter({step:1,dawn:{},seen:{measure:true}})});
  const g=storm();assert.ok(g.hold(0,-1,()=>g.ROOM.inside));
  assert.equal(g.ROOM.house.alarm,true);
  assert.ok(g.hold(0,1,()=>!g.ROOM.inside));
  for(const state of [{escape:'latched'},{escape:'open'},{lastSeal:true}]){
    const h=storm();assert.ok(h.hold(0,-1,()=>h.ROOM.inside));
    Object.assign(h.ROOM.house,state);h.hold(0,1,()=>false,90);
    assert.ok(h.ROOM.inside,JSON.stringify(state));
  }
}
{ // A tapped entry with the stick held toward the mat must be let go first.
  const g=story('keeperHome');
  g.c.api.enterChapterRoom('keeperHome',{x:g.P.x,y:g.P.y});
  g.hold(0,1,()=>false,120);assert.ok(g.ROOM.inside);
  g.frame(0,0);
  assert.ok(g.hold(0,1,()=>!g.ROOM.inside));
  // It steps out at the door, not wherever the room was opened from.
  const far=story('washHome');
  far.c.api.enterChapterRoom('washHome',{x:far.P.x+9*T,y:far.P.y+9*T});
  far.frame(0,0);assert.ok(far.hold(0,1,()=>!far.ROOM.inside));
  assert.ok(Math.hypot(far.P.x-far.site.x,far.P.y-far.site.y)<T);
}
// Free-roam returns: the ward's doors on an outing, the cottage once the story ends.
for(const [kind,extra] of [['washHome',{away:true}],['herbHall',{away:true}],['starHall',{away:true}],
  ['keeperHome',{away:true}],['keeperHome',{done:true}]]){
  const ward=kind!=='keeperHome';
  const g=story(kind,{f:chapter({step:ward?10:5,...extra})}),{go}=stories[kind];
  assert.ok(g.hold(...go,()=>g.ROOM.inside),'returns to '+kind);
  assert.ok(g.ROOM.visiting);
  assert.equal(g.ROOM.placed,!ward,kind+' stands in the forest only for Elias');
  assert.ok(g.hold(0,1,()=>!g.ROOM.inside));
  assert.equal(g.c.api.active,ward);
  assert.ok(g.hold(0-go[0],0-go[1],()=>!g.c.api.active));
  assert.ok(!g.hard(g.P.x,g.P.y,4),kind+' return ends clear');
}

{ // The fallen cottage stays shut to free roam.
  const g=story('keeperHome',{f:chapter({step:4,away:true})});
  g.hold(0,-1,()=>false,60);assert.ok(!g.ROOM.inside);
}

// The leaves and the keeper, built with the real renderer and meshes.
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
const {relayDoors,keeperAt,between}=await import('../js/r3d/doorways.js');
assert.deepEqual(between(0,1,2,3),null);
for(let t=0;t<52;t+=.05){
  const a=keeperAt(t),b=keeperAt(t+.05);
  assert.ok(Math.abs(a.x)<=1.75&&Math.abs(a.x-b.x)<.13,'the keeper walks, never jumps');
}
const doorsMesh=relayDoors();
doorsMesh.rebuild(world.sites,()=>0);
assert.equal(doorsMesh.group.children.length,2,'two draws for every stop');
const at=doorsMesh.stops.find(s=>s.id===4),open={x:at.x,z:at.z};
for(let i=0;i<60;i++)doorsMesh.update(1/60,i/60,at.x,at.z+3,open,true,false);
assert.ok(at.open>.99);assert.ok(doorsMesh.stops.every(s=>s===at||s.open===0));
for(let i=0;i<90;i++)doorsMesh.update(1/60,i/60,at.x,at.z+3,null,true,false);
assert.ok(at.open<.01);
doorsMesh.update(1/60,0,at.x,at.z+3,open,true,true);assert.equal(at.open,1,'reduced motion snaps');
for(const mesh of doorsMesh.group.children)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
doorsMesh.rebuild([],()=>0);assert.equal(doorsMesh.group.children.length,0);
console.log(`walk-through doors: ${doors.length} buildings, both directions, passes, interrupts, saves and gates passed`);
