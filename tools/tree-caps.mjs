// An overfull instance set drops trees by row order, so turning changes which ones show.
// Count every seeded floor at the widest view setting against the renderer's caps.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {genWorld,N,T,FLOORS} from '../js/world.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const source=read('../js/r3d/world3d.js');
assert.match(read('../js/game.js'),/\[\[32, 'Near'\], \[46, 'Normal'\], \[64, 'Far'\]\]/);
// Both the model trees and the drawn fallback need the same room.
const caps=name=>{
  const found=[...source.matchAll(new RegExp(`(?:kitNat|nat)\\(${name}[^\\n]*?, (\\d+), true`,'g'))].map(m=>+m[1]);
  assert.equal(found.length,2,`no cap for ${name}`);
  return Math.min(...found);
};
const species=o=>o.charred?'charred':o.kind==='willow'?'willow':['maple','blossom','birch'].includes(o.kind)?o.kind:o.oak?'oak':o.snowy?'pineS':'pine';
const limit={};
for(const name of ['willow','charred'])limit[name]=caps(`'${name}'`);
for(const name of ['maple','blossom','birch','oak','pine','pineS'])limit[name]=caps(`'${name}' \\+ v`);
// Compute a conservative bound for every player tile using summed areas.
// A terrain patch can reach 32 tiles beyond the 80-tile fog + 8-tile apron.
// Count the entire square, even behind the lens, with both LODs combined.
const radius=80+8+32, stride=N+1;
for(const floor of Object.keys(FLOORS)){
  const counts=new Map();
  for(const o of genWorld(FLOORS[floor].seed,+floor).objects){
    if(o.type!=='tree')continue;
    const hash=Math.sin((o.y+31)*12.9898+(o.x+7)*78.233)*43758.5453;
    const dead=+floor===1&&!o.oak&&!o.kind&&!o.charred&&!o.snowy&&hash-Math.floor(hash)<.085;
    const name=dead?'charred':species(o);
    const key=name==='willow'||name==='charred'?name:name+o.v%2;
    if(!counts.has(key))counts.set(key,new Uint32Array(stride*stride));
    counts.get(key)[(1+Math.floor(o.y/T))*stride+1+Math.floor(o.x/T)]++;
  }
  for(const [key,a] of counts){
    for(let z=1;z<=N;z++)for(let x=1;x<=N;x++){
      const i=z*stride+x;
      a[i]+=a[i-1]+a[i-stride]-a[i-stride-1];
    }
    let peak=0;
    for(let z=0;z<N;z++){
      const top=Math.max(0,z-radius)*stride,bottom=Math.min(N,z+radius+1)*stride;
      for(let x=0;x<N;x++){
        const left=Math.max(0,x-radius),right=Math.min(N,x+radius+1);
        peak=Math.max(peak,a[bottom+right]-a[bottom+left]-a[top+right]+a[top+left]);
      }
    }
    const cap=limit[key.replace(/[01]$/,'')];
    assert.ok(peak<=cap,`floor ${floor}: ${peak} ${key}, room for ${cap}`);
  }
}
console.log('tree caps: ok');
