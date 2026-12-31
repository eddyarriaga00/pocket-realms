// Drawer handover, window seat, porch lean and pasture vault, on the real rooms.
import assert from 'node:assert/strict';
import {initRooms} from '../js/rooms.js';
import {checkpoint,restoreProgress} from '../js/checkpoint.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {meadowSolid} from '../js/eclipse/meadow-layout.js';
import {createTouches,porchSpot,vaultAt,clerkAt,proofTimes,press,windowSeat,hasProof,tributeAt,tributes,hasTribute} from '../js/eclipse/touches.js';

const noop=()=>{},T=16;
const P={stats:{lostForest:{campaign:true,edition:1,age:12,step:0,away:true}},inv:{coin:20},x:0,y:0};
let saves=0,time=0,block=null,someone=null,dusts=0,room,touches;
touches=createTouches({P,T,sfx:noop,save:()=>saves++,dust:()=>dusts++,now:()=>time,
  blocked:(x,z)=>!!block?.(x,z)||!!room.inside&&!!room.blocked(x*T,z*T,4),
  occupied:(x,z)=>!!someone?.(x,z)});
room=initRooms({P,T,day:()=>3,onOpen:noop,sfx:noop,save:noop,float:noop,give:noop,toast:noop,legacy:noop,night:()=>false,
  touch:kind=>{const v=room.view(),at={x:v.x,z:v.y};return kind==='proof'?touches.proof(at):touches.sit(at)}});
const run=(seconds,ix=0,iy=0)=>{for(let t=0;t<seconds;t+=1/30){time+=1000/30;touches.tick(1/30,ix,iy,!!room.inside)}};
const go=(x,z)=>{const v=room.view();P.x=(v.x+x)*T;P.y=(v.y+z)*T};
const local=()=>{const v=room.view();return {x:P.x/T-v.x,z:P.y/T-v.y}};
const save=()=>checkpoint(P,{t:0,day:1},1,{},[room,touches.safe]);
const shop={id:2,type:'relay',shop:'library',door:{x:100,y:100}};
const inn={id:4,type:'relay',shop:'inn',door:{x:200,y:200}};

// Printer: ask, walk into reach, one handover at contact.
room.enter({kind:'library',o:shop});
go(7.95,2.7);
const packed={coin:20,wood:99,stone:99,berries:99,meat:99};
P.inv={...packed};
const act=room.action();
someone=()=>true;
assert.equal(room.use(act),false,'occupied pickup mark');
assert.equal(touches.act,null);
someone=null;
assert.equal(act.k,'Ask for proof');
assert.ok(room.use(act));
assert.equal(room.use(room.action()),false,'rapid second tap');
run(proofTimes.contact-.2);
assert.ok(!hasProof(P)&&!saves);
assert.deepEqual([save().x,save().y],[100,100],'reload before contact stays at the shop');
touches.interrupt();
assert.ok(!hasProof(P),'interrupted before contact: the printer keeps it');
time+=1000;go(6.9,1.5);
assert.ok(touches.proof({x:room.view().x,z:room.view().y}),'drawer works again');
for(let t=0;t<proofTimes.contact+.1;t+=1/30){
  run(1/30);
  assert.ok(!room.blocked(P.x,P.y,3),'no walking through the chest');
}
assert.ok(hasProof(P));assert.equal(saves,1);
touches.interrupt();
assert.ok(hasProof(P),'interrupted after contact: kept');
assert.equal(JSON.parse(JSON.stringify(save())).stats.rooms.proof,1);
assert.ok(Math.hypot(local().x-press.hero.x,local().z-press.hero.z)<.01);
time+=1000;
assert.equal(room.action().k,'Open drawer');
assert.ok(room.use(room.action()));
assert.equal(touches.act.give,false);
run(8);
assert.equal(touches.act,null);assert.equal(saves,1);
assert.deepEqual(P.inv,packed,'the keepsake takes no material slot');
// The clerk starts and finishes behind the counter.
for(const t of [0,proofTimes.end]){
  const c=clerkAt({give:true,t});
  assert.deepEqual([c.x,c.z],[press.clerk[0].x,press.clerk[0].z]);
}
room.leave();

// Window seat: sit, read what is carried, stand on open floor.
time+=1000;
room.enter({kind:'inn',o:inn});
go(windowSeat.stand.x,windowSeat.stand.z+.2);
assert.equal(room.action().sub,'Window seat');
someone=()=>true;
assert.equal(room.use(room.action()),false,'someone on the seat');
assert.equal(touches.act,null);
someone=null;
assert.ok(room.use(room.action()));
assert.equal(touches.prompt().touch,'wait');
assert.equal(touches.read(),false,'still lowering into the seat');
run(.7,0,0);
assert.equal(touches.act.weight,1);
assert.equal(touches.prompt().k,'Read proof');
assert.ok(touches.read());assert.equal(touches.read(),false);
assert.equal(touches.prompt().k,'Stand');
assert.ok(touches.stand());assert.equal(touches.stand(),false);
run(1);
assert.equal(touches.act,null);
assert.ok(!room.blocked(P.x,P.y,4));
// A stick held from before the tap is ignored until released.
time+=1000;room.use(room.action());run(.6,0,1);
assert.equal(touches.act.out,undefined);
run(.1);run(.6,0,1);
assert.equal(touches.act,null);
time+=1000;room.use(room.action());
assert.equal(touches.busyHands(),false,'an attack ends the seat');
assert.equal(touches.act,null);
// Without a proof the seat offers only Stand.
delete P.stats.rooms.proof;time+=1000;room.use(room.action());run(.8);
assert.equal(touches.prompt().k,'Stand');
touches.interrupt();P.stats.rooms.proof=1;
// Leaving the room drops the pose.
time+=1000;room.use(room.action());room.leave();run(.1);
assert.equal(touches.act,null);

// Porch lean.
time+=1000;
const porch=porchSpot(50.5,60.5);
someone=()=>true;assert.equal(touches.lean(porch),false,'spot taken');someone=null;
P.x=(porch.x+.46)*T;P.y=porch.z*T;
assert.ok(touches.lean(porch));
assert.equal(P.x/T,porch.x+.46,'no snap to the wall');
run(.9);assert.equal(touches.act.weight,1);
assert.deepEqual([P.x/T,P.y/T],[porch.x,porch.z]);
touches.stand();run(.6);assert.equal(touches.act,null);

// Pasture fence, from both sides of every rail section.
block=(x,z)=>meadowSolid(x,z,.25);
// The lean-to stands against one side of the western rails: no landing there.
for(const [x,z] of [[434.7,253.9],[433.7,253.6]]){
  time+=1000;P.x=x*T;P.y=z*T;
  assert.equal(touches.vault(vaultAt(x,z)),false);
}
const near=[[446,247.6],[446,246.6],[439.5,256.2],[439.5,257.3]];
for(const [x,z] of near){
  time+=1000;P.x=x*T;P.y=z*T;
  const spot=vaultAt(x,z);
  assert.ok(spot,'rail at '+x+', '+z);
  const side=p=>Math.sign((p.x-spot.mid.x)*spot.nx+(p.z-spot.mid.z)*spot.nz);
  assert.equal(side(spot.from),1);assert.equal(side(spot.to),-1);
  const before=dusts;
  assert.ok(touches.vault(spot),'clear landing at '+x+', '+z);
  assert.equal(touches.vault(spot),false);
  run(.45);
  assert.deepEqual([save().x,save().y],[spot.from.x*T,spot.from.z*T],'reload mid-vault keeps the near side');
  run(1);
  assert.equal(touches.act,null);assert.equal(dusts,before+1);
  assert.ok(Math.hypot(P.x/T-spot.to.x,P.y/T-spot.to.z)<1e-6);
}
const spot=vaultAt(439.5,256.2);
const start=()=>{time+=1000;P.x=spot.from.x*T;P.y=spot.from.z*T;assert.ok(touches.vault(spot))};
someone=(x,z)=>Math.hypot(x-spot.to.x,z-spot.to.z)<.3;
assert.equal(touches.vault(spot),false,'occupied landing');
someone=null;start();run(.2);
someone=(x,z)=>Math.hypot(x-spot.to.x,z-spot.to.z)<.3;
run(1);someone=null;
assert.ok(Math.hypot(P.x/T-spot.from.x,P.y/T-spot.from.z)<1e-6,'turns back');
for(const [at,land] of [[.2,spot.from],[.75,spot.to]]){
  start();run(at);touches.interrupt();
  assert.ok(Math.hypot(P.x/T-land.x,P.y/T-land.z)<1e-6,'interrupted at '+at);
}
// Someone stepping in late still turns the hero back while on the near side.
for(const [at,turns] of [[.52,true],[.72,false]]){
  start();run(at);
  someone=(x,z)=>Math.hypot(x-spot.to.x,z-spot.to.z)<.3;
  run(1.5);someone=null;
  const end=turns?spot.from:{x:spot.to.x-.62*spot.nx,z:spot.to.z-.62*spot.nz};
  assert.ok(Math.hypot(P.x/T-spot.to.x,P.y/T-spot.to.z)>.55,'late arrival has space');
  assert.equal(touches.act,null);
  assert.ok(Math.hypot(P.x/T-end.x,P.y/T-end.z)<1e-6,'occupied at '+at);
}
// Write the slot, then load it into a new player with no action in progress.
const reload=()=>{
  const slot=JSON.parse(JSON.stringify(save()));
  const at=restoreProgress(slot,1,{x:0,y:0,food:100,warm:100});
  return {stats:slot.stats,inv:slot.inv,x:at.x,y:at.y};
};
for(const [at,land] of [[.45,spot.from],[1.17,spot.to]]){
  start();run(at);
  const loaded=reload();
  assert.ok(Math.hypot(loaded.x/T-land.x,loaded.y/T-land.z)<.08,'restored at '+at);
  assert.ok(!block(loaded.x/T,loaded.y/T));
  const next=createTouches({P:loaded,T,sfx:noop,save:noop,dust:noop,now:()=>time,
    blocked:(x,z)=>block(x,z),occupied:()=>false});
  assert.equal(next.act,null);
  assert.ok(next.vault(vaultAt(loaded.x/T,loaded.y/T)),'the rail works after loading');
  touches.interrupt();
}

// The game's own offer: who gets which action, and nothing costly far away.
const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const from=src.indexOf('function touchOffer(){'),to=src.indexOf('function roomTouch(',from);
let gates=0;
let loot=false;
const game={P:{stats:{},x:0,y:0},T,FLOOR:1,GRAVES_AT:20,Math,porchSpot,vaultAt,tributeAt,tributes,hasTribute,groundAction:()=>loot,enemies:[],HUNT:null,rivals:{},
  world:{sites:[{type:'relay',id:4,x:50.5*T,y:60.5*T}]},roadsideHands:()=>(gates++,true),
  lodgingFree:()=>true,touchReady:()=>true,fieldEventActive:()=>false,blocked:()=>false,touchOccupied:()=>false};
vm.createContext(game);vm.runInContext(src.slice(from,to),game);
const offered=(f,x,z)=>{
  Object.assign(game.P,{stats:{lostForest:f},x:x*T,y:z*T});
  return vm.runInContext('touchOffer()?.k',game);
};
const door=porchSpot(50.5,60.5),rail=[439.5,256.2];
for(const mode of ['standard','hardcore'])for(const away of [false,true]){
  assert.equal(offered({campaign:true,mode,away},door.x,door.z),'Lean');
  assert.equal(offered({campaign:true,mode,away},...rail),'Vault');
}
assert.equal(offered({campaign:true,done:true},door.x,door.z),'Lean','the lodge still stands');
assert.equal(offered({campaign:true,done:true},...rail),undefined,'no rails left to climb');
assert.equal(offered({},door.x,door.z),undefined,'Classic');
const fallen={campaign:true,step:3},{x:gx,z:gz}=tributes.parents.stand;
assert.equal(offered(fallen,gx,gz),'Leave flowers');
assert.equal(offered({...fallen,tributes:{parents:1}},gx,gz),'Kneel');
const oldOffer=vm.runInContext('touchOffer()',game);
const placed=[];
Object.assign(game,{touches:{tribute:key=>placed.push(key)},useMoreT:0,renderUsePrompt(){}});
offered(fallen,tributes.elias.stand.x,tributes.elias.stand.z);
game.oldOffer=oldOffer;
vm.runInContext('useTouch(oldOffer)',game);
assert.deepEqual(placed,[],'a late tap cannot leave flowers at the next marker');
vm.runInContext('useTouch(touchOffer())',game);
assert.deepEqual(placed,['elias']);
loot=true;assert.equal(offered(fallen,gx,gz),undefined,'loot underfoot keeps the button');loot=false;
assert.equal(offered({},gx,gz),undefined,'Classic has no markers');
gates=0;offered({campaign:true},100,100);assert.equal(gates,0);

// The open way round: past the end post there is no vault and no wall.
assert.equal(vaultAt(440.6,256.8),null);
assert.ok(!block(440.6,256.2)&&!block(440.6,257.3));
console.log('Proof handover, window seat, porch lean and pasture vault passed');
