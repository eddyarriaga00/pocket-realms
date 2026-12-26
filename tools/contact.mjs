import assert from 'node:assert/strict';
import {advanceStroke,stroke,registerContact,impact} from '../js/eclipse/contact.js';
import {circuit} from '../js/eclipse/rivalries.js';
import {punchForm} from '../js/eclipse/boxing.js';
import {fixedSteps} from '../js/simulation.js';

const player={moving:false,stam:100,stats:{},angle:Math.PI/2};
function play(s,fps,result){
  const trace=[];
  let count=0,hold=0;
  const sim=fixedSteps(dt=>{
    if(hold>0){hold-=dt;return}
    if(s.done)return;
    if(advanceStroke(s,dt)){
      assert.equal(s.u,s.target);
      assert.ok(s.age>=s.contact-1e-8);
      count++;
      if(result!=='miss')registerContact(s,result);
      hold=impact(s)?.stop||0;
    }
    trace.push(s.u);
  });
  for(let frame=0;frame<90&&!s.done;frame++)sim.advance(fps?1/fps:frame%3?.01:.17);
  assert.equal(count,1);
  assert.ok(s.done&&trace.every(n=>n>=0&&n<=1));
  if(result==='block'){
    assert.equal(Math.max(...trace),s.target);
    assert.equal(s.u,0);
    assert.equal(impact(s).kick,0);
  }else assert.equal(s.u,1);
  if(result==='miss')assert.equal(impact(s),null);
  return trace;
}
let count=0;
for(const moving of [false,true])for(const id of ['fist','blade','twin']){
  for(let n=0;n<(id==='fist'?6:4);n++){
    const build=()=>stroke({...player,moving},id,id==='fist'?punchForm(n,moving):'',n%4);
    for(const result of ['hit','block','miss','break']){
      const expected=play(build(),60,result);
      for(const rate of [30,0])assert.deepEqual(play(build(),rate,result),expected);
      count+=3;
    }
  }
}
const swing=(cut,p=player)=>stroke(p,'blade','',cut);
assert.ok(swing(2).contact>swing(0).contact);
assert.ok(swing(0).contact>stroke(player,'twin','',0).contact);
assert.ok(swing(0,{...player,stam:9}).recovery>swing(0).recovery);
assert.ok(swing(0,{...player,moving:true,stats:{footwork:{xp:18,school:'wind'}}}).contact<swing(0).contact);
const s=swing(0);
registerContact(s,'break');registerContact(s,'block');assert.equal(s.result,'break');
registerContact(s,'hit');registerContact(s,'block');assert.equal(impact(s).sound,'edgeBite');
console.log(count,'stationary and moving traces at 60, 30 and uneven frame rates passed');

for(const wep of ['blade','twin','fist']){
  const p={x:4,y:0,wep,angle:0,stats:{}},sound=[],noop=()=>{};
  const ring=circuit({tile:16,blocked:()=>false,signal:noop,say:noop,sound:id=>sound.push(id),save:noop,reward:noop,random:()=>1});
  const npcs=[{id:wep==='fist'?'ilsa':'bram',x:0,y:0}];
  const tick=(commit=false)=>ring.tick(p,1/60,1,npcs,true,commit);
  tick();ring.clear(0);tick();
  const b=ring.ring;
  p.x=b.site.x;p.y=b.site.y+10;
  ring.enter(p,ring.prompt(p).bout);
  p.x=b.foe.x-15;p.y=b.foe.y;b.rest=0;b.wind=.6;
  const early=ring.read(p,wep);
  b.wind=.39;
  assert.equal(ring.strike(p,1,wep,early),'block');
  assert.equal(b.score,0);assert.ok(b.foe.brace>0);
  ring.parry(p);
  for(let i=0;i<24;i++)tick();
  assert.ok(b.counter&&b.cover.u>0);
  assert.ok(sound.includes(wep==='fist'?'guardCatch':'bladeBind'));
  b.open=.001;
  const read=ring.read(p,wep);
  assert.equal(read,'hit');
  for(let i=0;i<10;i++)tick(true);
  assert.equal(ring.strike(p,1,wep,read),'hit');
  assert.equal(b.score,1);
  assert.equal(ring.strike(p,1,wep,read),'miss');
  b.rest=0;b.wind=.15;
  p.x+=98;
  assert.equal(ring.strike(p,1,wep,read),'miss');
  assert.equal(b.score,1);
}
console.log('Early guards, timed parries, last-frame counters, range and duplicate scoring passed');
