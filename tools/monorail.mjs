import assert from 'node:assert/strict';
import {initMono} from '../js/mono.js';

for(const fps of [30,60]){
  const P={stats:{},inv:{coin:20}},T=16;
  const towns=[{name:'Bay',road:Array.from({length:160},(_,i)=>5120+i)}];
  let busy=false;
  const mono=initMono({P,T,N:512,towns:()=>towns,sfx(){},toast(){},save(){},cash:String,busy:()=>busy});
  const line=mono.view().lines[0];
  Object.assign(P,{x:line.A.x*T,y:line.A.y*T});
  line.s=50;
  mono.use();
  assert(mono.near().waiting);
  mono.use();
  assert(!mono.near().waiting);
  mono.use();
  busy=true;mono.tick(1/fps);busy=false;
  assert(!mono.near().waiting);
  const eta=mono.near().eta;
  mono.use();
  let frames=0;
  while(!mono.riding && frames<fps*20){mono.tick(1/fps);frames++;}
  assert(mono.riding);
  assert(Math.abs(frames/fps-eta)<1);
  assert.equal(P.inv.coin,12);
  assert.match(mono.status,/Departs/);
  for(let i=0;i<10*fps;i++)mono.tick(1/fps);
  assert.match(mono.status,/Bay/);
  for(let i=0;i<20*fps;i++)mono.tick(1/fps);
  assert(!mono.riding);
  assert.equal(mono.near().st,line.B);
  assert.equal(P.inv.coin,12);
  console.log({fps,eta,arrived:frames/fps});
}
