// Run with: node tools/menu-sfx.mjs. A counting WebAudio stand-in, no browser or save.
import assert from 'node:assert/strict';
let now=0,voices=[];
const rainLoops=[],timers=[],settle=async()=>{for(let i=0;i<200;i++)await new Promise(r=>setImmediate(r))};
const param=()=>new Proxy({value:0},{get:(o,k)=>k in o?o[k]:(v=>{if(k==='setValueAtTime'&&o.first===undefined)o.first=v}),set:(o,k,v)=>(o[k]=v,true)});
const node=()=>{const n={connect:to=>to,disconnect(){},start(){},stop(){}};for(const k of ['gain','frequency','Q','threshold','ratio','playbackRate','detune','pan'])n[k]=param();return n};
class Ctx{
  state='suspended';currentTime=0;sampleRate=8000;destination=node();
  resume(){return new Promise(r=>setImmediate(()=>{this.state='running';r()}))} // late, as on iOS
  decodeAudioData(data,ok){ok({file:data,duration:1})}
  suspend(){this.state='suspended'}
  createBuffer(c,len,rate){const data=new Float32Array(len);return {duration:len/rate,getChannelData:()=>data}}
  createGain(){return node()}
  createBiquadFilter(){return node()}
  createDynamicsCompressor(){return node()}
  createConvolver(){return node()}
  createOscillator(){const n=node();n.start=()=>voices.push(['tone',n.type,n.frequency.first]);return n}
  createBufferSource(){
    const n=node();
    n.start=()=>{
      if(n.loop&&n.buffer.duration===5)rainLoops.push(n);
      voices.push(n.buffer?.file?['take',n.buffer.file]:['noise',n.playbackRate.value]);
    };
    n.stop=()=>n.stopped=true;
    return n;
  }
}
const store={},fetched=[];
Object.assign(globalThis,{
  window:{AudioContext:Ctx},document:{hidden:false,addEventListener(){}},addEventListener(){},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}},
  requestAnimationFrame:f=>setImmediate(f),
  fetch:async url=>{const file=String(url).split('/').pop();fetched.push(file);return {ok:true,arrayBuffer:async()=>file}},
});
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
globalThis.setTimeout=(run,ms)=>timers.push({run,ms}); // held, then run by hand
const audio=await import('../js/audio.js');
const heard=name=>{now+=200;voices=[];audio.sfx(name);return voices};

assert.equal(heard('menuTap').length,0,'silent before the first touch');
const woke=audio.unlock();
assert.ok(woke?.then,'the first touch reports when the context wakes');
assert.equal(heard('menuTap').length,0,'silent while the context is still waking');
await woke;
assert.ok(heard('menuTap').length,'heard once awake');
await settle();
// The same files the first touch loaded before this pass.
assert.deepEqual([...fetched].sort(),['bell0.mp3','bell1.mp3','book0.mp3','loop_water.mp3','loop_wind.mp3','page0.mp3','page1.mp3','page2.mp3','ui0.mp3','ui1.mp3','ui2.mp3']);
const startup=fetched.length;
for(const [cue,take] of [['menuTap','ui'],['menuTab','page'],['menuOpen','page'],['menuBack','page'],['menuSlot','book']])
  assert.ok(heard(cue).some(([kind,file])=>kind==='take'&&file.startsWith(take)),cue+' layers its take');

const cues=['menuTap','menuBack','menuTab','menuOpen','menuPack','menuSlot','menuConfirm','menuWarn','menuWake','choiceSeal','storyStep','bellLift'];
const shapes=new Set();
for(const cue of cues){
  const v=heard(cue);
  assert.ok(v.length,cue+' makes a sound');
  assert.ok(v.length>1,cue+' is layered');
  assert.ok(v.every(([,type])=>type!=='square'&&type!=='sawtooth'),cue+' has no arcade waves');
  shapes.add(JSON.stringify(v.filter(([kind])=>kind!=='take')));
}
assert.equal(shapes.size,cues.length,'each action sounds different');
await settle();
assert.equal(fetched.length,startup,'menu cues fetch nothing beyond the first-touch takes');

heard('menuConfirm');voices=[];now+=50;audio.sfx('menuConfirm');audio.sfx('menuBack');audio.sfx('ui');
assert.equal(voices.length,0,'rapid and doubled taps are held back');
now+=50;audio.sfx('menuConfirm');assert.ok(voices.length);
for(const deed of ['menuConfirm','choiceSeal','storyStep','bellLift']){
  heard('menuTap');voices=[];now+=20;audio.sfx(deed);assert.ok(voices.length,'a tap does not swallow '+deed);
}

audio.setMuted(true);assert.equal(heard('menuConfirm').length,0,'muted');
audio.setMuted(false);audio.setVolume('sfx',0);assert.equal(heard('menuConfirm').length,0,'effects volume off');
audio.setVolume('sfx',1);document.hidden=true;assert.equal(heard('menuConfirm').length,0,'hidden tab');
document.hidden=false;assert.ok(heard('menuConfirm').length);
audio.rainfall(0,false);
assert.equal(rainLoops.length,0);
audio.rainfall(.8,false);
for(let i=0;i<200;i++)audio.rainfall(.8,i>90);
assert.equal(rainLoops.length,1,'one bed across the doorway');
assert.ok(rainLoops[0].buffer.getChannelData(0).every(x=>Number.isFinite(x)&&Math.abs(x)<1));
audio.rainfall(0,true);
assert.ok(rainLoops[0].stopped);
audio.setMuted(true);audio.rainfall(1,false);
assert.equal(rainLoops.length,1);
audio.setMuted(false);audio.rainfall(.9,false);
assert.equal(rainLoops[1].buffer,rainLoops[0].buffer,'reuse drops');
audio.rainfall(0,false);
const detail=(name,value)=>{now+=200;voices=[];audio.sfx(name,value);return voices};
const pitch=level=>detail('teaPour',level)[0][1];
assert.ok(pitch(.8)>pitch(0));
for(const name of ['cupDown','cupTurn','teaSpill'])assert.ok(heard(name).length>=2);
assert.equal(fetched.length,startup,'no new samples for weather or cups');
assert.ok(detail('step','board').some(v=>v[0]==='tone'));
assert.ok(!detail('step','grass').some(v=>v[0]==='tone'));
await settle();
// The later bank fill must not fetch a layered take twice.
audio.music('day');for(const t of timers.filter(t=>t.ms===12000))t.run();await settle();
assert.equal(new Set(fetched).size,fetched.length,'no file fetched twice');
console.log('menu sfx ok');
process.exit(0); // the score scheduler keeps running
