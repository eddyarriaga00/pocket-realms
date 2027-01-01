// node tools/flashback.mjs
// Chapter two's arrival, departure and rout clocks at mobile and desktop frame rates.
import assert from 'node:assert/strict';
import {CHILD,parentArrive,parentLeave,routHunter,ROUT} from '../js/eclipse/childhood.js';

const cast=CHILD.find(b=>b.cast).cast,leave=CHILD.find(b=>b.leave).leave;
// The run picks the parents up exactly where the crossing left them.
assert.deepEqual(leave,cast.map(([who,x,y])=>[who,x,y]));

const parent=([who,x,y])=>({who,x,y,x0:x,y0:y});
for(const hz of [20,30,60,120]){
  const dt=1/hz;
  for(const row of cast){
    const q={...parent(row),run:0};
    parentArrive(q,0);
    assert.ok(q.x-q.x0>5.9,'starts out on the road');
    let t=0,last=q.x;
    while(q.run!=null){
      parentArrive(q,dt);t+=dt;
      assert.ok(q.x<=last+1e-9&&last-q.x<5*dt+1e-9,'runs in without doubling back or jumping');
      last=q.x;assert.ok(t<4);
    }
    assert.deepEqual([q.x,q.y],[q.x0,q.y0]);
  }
  for(const gentle of [false,true]){
    const [mother,father]=leave.map(parent);
    const speed={mother:0,father:0};
    for(let i=0;i<hz*.5;i++)for(const q of [mother,father]){
      const x=q.x;parentLeave(q,dt,gentle);
      const now=(q.x-x)/dt;
      if(!gentle)assert.ok(now-speed[q.who]<=3.1*1.5/.6*dt+1e-6,'eases into the run');
      speed[q.who]=now;
    }
    if(gentle)assert.ok(mother.x>mother.x0+1);
    else{assert.equal(mother.x,mother.x0,'she looks back first');assert.ok(father.x>father.x0)}
    for(let i=0;i<hz*12;i++)for(const q of [mother,father])parentLeave(q,dt,gentle);
    assert.ok(mother.gone&&father.gone);
  }
  const from={x:0,y:0},h={x:0,y:64,fade:1};
  let t=0,done=false,far=64,fade=1;
  while(!done){
    done=routHunter(h,from,t+=dt,dt,16);
    assert.ok(h.y>=far&&h.fade<=fade,'only ever gives ground and thins');
    far=h.y;fade=h.fade;
  }
  assert.ok(Math.abs(t-ROUT)<=dt+1e-9&&h.fade===0&&h.y>64+2*16);
}
console.log('chapter two arrival, departure and rout clocks passed');
