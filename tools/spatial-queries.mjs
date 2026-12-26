// Compare camera and clearing queries with the previous whole-world scans.
import assert from 'node:assert/strict';
import {genWorld,FLOORS,T,N,someInBox,clearOfProps,scanRoom,GRASS,WATER} from '../js/world.js';
import {initBrawl} from '../js/brawl.js';

let queries=0, full=0, candidates=0;
for(const id of Object.keys(FLOORS)){
  const world=genWorld(FLOORS[id].seed,Number(id));
  for(const o of world.objects){
    assert.ok(world.grid[Math.floor(o.y/T)*N+Math.floor(o.x/T)].includes(o));
  }
  for(const cell of world.grid)for(const o of cell)assert.ok(!o.later);
  const {x,y}=world.spawn;
  const points=[[x,y],[0,0],[N*T-1,N*T-1],[x+14*T,y],[x+44,y+40]];
  for(let i=0;i<100;i++){
    const o=world.objects[(i*271)%world.objects.length];
    points.push([o.x+i%4*.5,o.y]);
  }
  for(const [px,py] of points){
    const expected=new Set(world.objects.filter(o=>!o.gone&&Math.abs(o.x-px)<=14*T&&Math.abs(o.y-py)<=14*T));
    someInBox(world,px,py,14*T,14*T,o=>{
      assert.ok(expected.delete(o));
      candidates++;
    });
    full+=world.objects.length;
    assert.equal(expected.size,0);
    for(const [rx,ry] of [[44,40],[96,90]]){
      const clear=!world.objects.some(o=>!o.gone&&(o.solid||/tree|pine|oak|birch|willow|rock/.test(o.type||''))&&Math.abs(o.x-px)<rx&&Math.abs(o.y-py)<ry);
      assert.equal(clearOfProps(world,px,py,rx,ry),clear);
    }
    queries++;
  }
}
console.log({queries,full,candidates});

const P={x:0,y:0},foes=[];
const combat=initBrawl({P,enemies:()=>foes,dist:o=>o.x});
const target={x:45,stag:1};
foes.push({x:46,stag:1},{x:1,stag:1,wb:true},{x:1,stag:1,wbPart:true},
  {x:2,stag:1,state:'down'},{x:3,stag:1,dead:true},{x:4,stag:0});
assert.equal(combat.finisherTarget(),null);
foes.push(target);
assert.equal(combat.finisherTarget(),target);
for(const k of ['dead','car','swim']){
  P[k]=true;
  assert.equal(combat.finisherTarget(),null);
  P[k]=false;
}

// Roof and shelter queries share the 60-tile boundary. Wall keys use tile
// coordinates, but the terrain sampler expects the center in world pixels.
{
  const land={tileAt:(x,y)=>{
    assert.equal(Math.abs(x%T),T/2);
    assert.equal(Math.abs(y%T),T/2);
    return GRASS;
  }};
  const perimeter=new Set();
  for(let x=0;x<=11;x++)for(let y=0;y<=7;y++)
    if(x===0||x===11||y===0||y===7)perimeter.add(x+','+y);
  const scan=()=>scanRoom(land,perimeter,5,3);
  const room=scan();
  assert.equal(room.enclosed,true);
  assert.equal(room.tiles.size,60);
  assert.ok(room.tiles.has('1,1')&&room.tiles.has('10,6'));
  perimeter.delete('5,0');
  perimeter.add('5,-1');
  assert.equal(scan().enclosed,false); // enclosed but one tile too large
  perimeter.delete('5,-1');
  assert.equal(scan().enclosed,false); // open to the outdoors
  const river={tileAt:(x,y)=>y<T?WATER:GRASS};
  assert.deepEqual(scanRoom(river,perimeter,5,3),room);
  assert.equal(scanRoom(land,new Set(),0,0).enclosed,false);
}
