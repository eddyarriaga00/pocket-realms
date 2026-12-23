import assert from 'node:assert/strict';
import {trail} from '../js/eclipse/forest.js';
import {chapterShot,movingShot,springShot,railShot} from '../js/eclipse/director.js';

let pages=0;
trail.forEach((part,step)=>{
  if(!step)return;
  part.lines.forEach(([image,title],index)=>{
    const shot=chapterShot({step,seen:{},age:12,dawn:{}},image,title,index,440,205,[]);
    for(const interior of [false,true]){
      const view=t=>movingShot(shot,t,false,interior);
      assert.notDeepEqual(view(9),view(15));
      assert.deepEqual(movingShot(shot,0,true,interior),movingShot(shot,15,true,interior));
      for(const t of [0,3,15,3600]){
        const {yaw,pitch,dist}=view(t);
        assert([yaw,pitch,dist].every(Number.isFinite)&&dist>0);
        assert(Math.abs(yaw-(shot.yaw??0))<.2);
      }
    }
    pages++;
  });
});
assert(pages>0);
const mare={x:442,y:213};
assert.equal(springShot(0,1,mare,false).action,'wash');
assert.equal(springShot(0,4,mare,false).action,'knock');
assert.equal(springShot(0,4,mare,true).action,'wash');
assert.equal(springShot(1,0,mare,false).action,'listen');
console.log(pages,'trail pages and spring cuts passed');
for(const [part,actions] of [['firstMare',['graze','offer']],['mareCare',['drink','burr']],['railHome',['brush']]]){
  actions.forEach((action,index)=>{
    const shot=railShot(part,index,2,mare);
    assert.equal(shot.action,action);
    assert.ok(Number.isFinite(shot.at.x+shot.at.y+shot.yaw+shot.pitch+shot.dist));
    assert.equal(movingShot(shot,12).action,action);
  });
}
assert.equal(railShot('mareCare',1,4,mare).key,'listen');
assert.equal(railShot('mareCare',1,4,mare,true).key,'burr');
