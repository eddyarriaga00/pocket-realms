// node tools/walk-doors.mjs — walking in and out of open doors, with throwaway travellers.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import vm from 'node:vm';
import * as walk from '../js/walk-doors.js';
import {lodgingAt,lodgingName,villageHouses,facadeHouses} from '../js/eclipse/lodgings.js';
import {outlandHit} from '../js/eclipse/outlands.js';
import {genWorld,FLOORS} from '../js/world.js';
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
