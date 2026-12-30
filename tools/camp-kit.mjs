// Picking placed field kit back up. node tools/camp-kit.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {placedNearby,holdsItems,spot,repack,unpackFuel,placedBefore} from '../js/camp-kit.js';
import {encodeFloor,decodeFloor,restoreSupplies} from '../js/checkpoint.js';

const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const slice=(from,to)=>src.slice(src.indexOf(from),src.indexOf(to,src.indexOf(from)));
function camp(){
  const P={x:100,y:104,stats:{walls:0}},fires=[],walls=[],log=[];
  const c={P,fires,walls,classic:null,bed:null,boss:null,chestOpen:null,roomsDirty:false,qtT:9,skills:0,log,
    kind:false,path:false,ready:true,kitPlan:null,targetTile:null,
    placedNearby,holdsItems,spot,repack,unpackFuel,placedBefore,
    childActive:()=>c.kind,onForestPath:()=>c.path,campReady:()=>c.ready,overlayOpen:()=>false,
    packed:id=>P.stats.campKit?.[id]||0,pack:(id,n=1)=>{(P.stats.campKit||={})[id]=c.packed(id)+n},
    buildOk:()=>({x:100,y:100}),world:{add(){}},mkPiece:(x,y,piece)=>{const w={x,y,piece};walls.push(w);return w},
    skillUp:()=>c.skills++,kitName:id=>id,closeChest:()=>{c.chestOpen=null},
    unstick(){},sfx(){},toast:m=>log.push(m),renderBag(){},renderInv(){},renderBuild(){},toggleBuild(){},checkQuest(){},checkFeats(){},save(){}};
  P.stats.lostForest={college:1,mode:'story'};
  vm.createContext(c);
  vm.runInContext(slice('function pickupSpots(','function campTarget(')+slice('function confirmKit(','function selectGround('),c);
  c.place=id=>{c.pack(id);c.kitPlan=id;c.confirmKit()};
  return c;
}

{ // fuel survives a repack, and the cap returns the oldest fire
  const c=camp();
  c.place('fire');c.fires[0].fuel=37;
  c.pickUpKit('fire',spot(c.fires[0]));
  assert.equal(c.fires.length,0);assert.equal(c.packed('fire'),1);
  c.kitPlan='fire';c.confirmKit();
  assert.equal(c.fires[0].fuel,37);assert.equal(c.packed('fire'),0);
  c.fires[0].fuel=12;
  for(let i=0;i<4;i++)c.place('fire');
  assert.equal(c.fires.length,4);assert.equal(c.packed('fire'),1);
  c.place('fire');
  assert.equal(c.fires.at(-1).fuel,100,'a returned fire waits behind');
  assert.equal(c.packed('fire'),2);
  c.fires.length=0;
  const again=[1,2].map(()=>{c.kitPlan='fire';c.confirmKit();return c.fires.at(-1).fuel});
  assert.ok(again.includes(12),'the returned fire keeps its fuel');
  assert.equal(c.packed('fire'),0);
}
{ // boards come back, and a tap never takes a replacement on the same spot
  const c=camp();
  c.place('floor');
  const old=spot(c.walls[0]);
  c.pickUpKit('floor',old);
  assert.equal(c.walls.length,0);assert.equal(c.packed('floor'),1);
  c.kitPlan='floor';c.confirmKit();
  c.pickUpKit('floor',old);
  assert.equal(c.walls.length,1);assert.equal(c.packed('floor'),0);
}
{ // a save made while packed and placed restores both
  const c=camp();
  c.place('fire');c.fires[0].fuel=23;c.pickUpKit('fire',spot(c.fires[0]));
  c.place('wall');c.pickUpKit('wall',spot(c.walls[0]));
  c.place('bed');c.place('fire');
  const saved=JSON.parse(JSON.stringify({stats:c.P.stats,floor:encodeFloor(c.fires,c.walls,c.bed,null)}));
  saved.stats.got={};
  restoreSupplies({inv:{},stats:saved.stats},[],['fire','wall','bed']);
  const floor=decodeFloor(saved.floor);
  assert.deepEqual([floor.fires.length,floor.walls.length,!!floor.bed],[1,0,true]);
  assert.equal(floor.fires[0].fuel,23,'the repacked fire is redeployed first, with its fuel');
  assert.equal(saved.stats.campKit.fire,1);assert.equal(saved.stats.campKit.wall,1);
  assert.equal(placedBefore(saved.stats,'wall'),true);
}
{ // repeat pickup never counts a piece or grants build XP twice
  const c=camp();
  c.place('wall');
  for(let i=0;i<5;i++){
    const at=spot(c.walls[0]);
    c.pickUpKit('wall',at);
    c.pickUpKit('wall',at); // stale second tap
    assert.equal(c.packed('wall'),1);
    c.kitPlan='wall';c.confirmKit();
  }
  assert.equal(c.P.stats.walls,1);assert.equal(c.skills,1);assert.equal(c.walls.length,1);
}
{ // locks, reach, authored beds and chest contents
  const c=camp();
  const chest={x:100,y:100,piece:'chest',inv:{wood:3}},far={x:300,y:300,piece:'floor'},built={x:100,y:100,piece:'hbed'};
  c.walls.push(chest,far,built);c.bed={x:100,y:100,type:'bed'};
  assert.deepEqual(Array.from(c.pickupSpots(),h=>h.id).sort(),['bed','chest']);
  c.pickUpKit('chest',spot(chest));
  assert.ok(!chest.gone);assert.deepEqual(chest.inv,{wood:3});
  c.pickUpKit('floor',spot(far));assert.ok(!far.gone);
  for(const lock of ['kind','path','boss']){
    c[lock]=true;c.pickUpKit('bed',spot(c.bed));assert.ok(c.bed,lock);c[lock]=false;
  }
  c.ready=false;c.pickUpKit('bed',spot(c.bed));assert.ok(c.bed);c.ready=true;
  chest.inv.wood=0;c.chestOpen=chest;
  c.pickUpKit('chest',spot(chest));assert.ok(chest.gone);assert.equal(c.chestOpen,null);
  c.pickUpKit('bed',spot(c.bed));assert.equal(c.bed,null);assert.equal(c.packed('bed'),1);
  assert.ok(!built.gone);
}
{ // old saves load; packed fuel round-trips
  const old={inv:{},stats:{got:{},campKit:{fire:'2'}}};
  restoreSupplies(old,['wood'],['fire']);
  assert.equal(unpackFuel(old.stats),100);assert.equal(placedBefore(old.stats,'wall'),false);
  const stats={};repack(stats,'fire',{fuel:0});
  assert.equal(unpackFuel(JSON.parse(JSON.stringify(stats))),0);
  const f={x:1,y:2,fuel:40};
  assert.equal(decodeFloor(encodeFloor([f],[],{x:1,y:2,gone:true},null)).bed,null);
  assert.equal(placedNearby({x:1,y:6},[{...f,gone:true}],[],null).length,0);
}
console.log('camp kit ok');
