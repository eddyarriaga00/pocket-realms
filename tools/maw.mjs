import assert from 'node:assert/strict';
import {stepMaw} from '../js/maw.js';

for(const fps of [20,30,60,120]){
  for(const dodge of [false,true]){
    const e={x:0,y:0,air:0,hop:0};
    const t={x:12,y:0},sounds=[];
    let hits=0;
    for(let i=0;i<fps;i++){
      if(dodge&&i>=fps*.18)t.y=12;
      const hit=stepMaw(e,1/fps,t,Math.hypot(e.x-t.x,e.y-t.y),
        (m,x,y)=>{m.x+=x;m.y+=y},()=>.55,k=>sounds.push(k));
      if(hit){
        assert.ok(i/fps>=.36);
        hits++;
      }
    }
    assert.equal(hits,dodge?0:1);
    assert.ok(Math.abs(e.x-20.3)<1e-6);
    assert.equal(e.y,0);
    assert.deepEqual(sounds,['mawCoil','mawLand']);
  }
}
console.log('Committed heading, sidestep, one bite, recovery and cues passed at 20–120 Hz');
