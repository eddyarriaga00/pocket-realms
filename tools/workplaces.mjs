import assert from 'node:assert/strict';
import {posts,workplace,station,workStep} from '../js/eclipse/workplaces.js';
import {realmOf,stopRealm} from '../js/eclipse/charters.js';
import {practiceGround} from '../js/eclipse/school-ring.js';

const sites=Array.from({length:8},(_,id)=>({id,door:{x:1000*id,y:500},shop:id===3?'smith':'house'}));
const clear=()=>true, blocked=()=>false;
const morning={t:.06}, noon={t:.36}, night={night:true};
for(const id in posts){
  const actor={id,walk:0},post=workplace(actor,sites,16,clear);
  assert.equal(realmOf(id),stopRealm(post.site.id));
  assert.equal(post.route.length,3);
  station(actor,post,morning);
  const at=(point)=>Math.hypot(point.x-actor.x,point.y-actor.y);
  const door=post.site.door;
  workStep(actor,noon,.1,true,clear);
  assert.equal(at(post.route[0]),0);
  for(const [i,clock] of [[1,noon],[2,night],[0,morning]]){
    for(let n=0;n<100;n++){
      workStep(actor,clock,.02,false,clear);
      assert.ok(at(door)>20);
      assert.ok(actor.y>door.y+7);
    }
    assert.ok(at(post.route[i])<=1);
  }
  const yard=practiceGround(actor,door,16,blocked);
  assert.ok(yard.y>=door.y+64);
  assert.equal(practiceGround(actor,door,16,clear),null);
  assert.equal(workplace(actor,sites,16,blocked),null);
  assert.equal(workplace(actor,[],16,clear),null);
}
console.log('Workplaces, district matches, shifts, clear paths and safe sparring yards passed');
