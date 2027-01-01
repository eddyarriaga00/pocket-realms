// node tools/far-range.mjs: distant range bake and shader budget.
import assert from 'node:assert/strict';
import {ridgePaint,alpinePaint,settleCrags,passPaint,crestHeight} from '../js/r3d/far-range.js';
import * as T from '../js/vendor/three.module.min.js';

const G=4, hs=new Float32Array(25).fill(10);
hs[12]=30; hs[6]=2; hs[0]=40;
const was=hs.slice();
settleCrags(hs,G);
assert.ok(hs[12]<was[12] && hs[12]>10,'a lone tooth is lowered, not removed');
assert.equal(hs[6],2,'hollows are kept');
assert.equal(hs[0],40,'footprint edge is kept');
for(let i=0;i<25;i++)assert.ok(hs[i]<=was[i],'the bake never raises ground');

const {vertexShader,fragmentShader}=T.ShaderLib.basic;
for(const paint of [ridgePaint,alpinePaint]){
  const s={vertexShader,fragmentShader};
  paint(s,512);
  assert.notEqual(s.vertexShader,vertexShader);
  assert.ok(s.fragmentShader.includes('#include <opaque_fragment>'));
  const added=s.fragmentShader.replace(fragmentShader.split('#include <opaque_fragment>')[0],'');
  assert.equal(added.match(/texture2D\(/g).length,1,'one rock sample');
  assert.ok(!/\b(sin|cos|pow|exp|atan|for)\s*\(/.test(added),'no costly fragment math');
}
console.log('Far range bake and shader budget passed');

const crest=[10,10,26,10,10];
assert.ok(crestHeight(crest,2)===22 && crestHeight(crest,0)===10);
let last=crestHeight(crest,0);
for(let i=1;i<=24;i++){const y=crestHeight(crest,i/6);assert.ok(Math.abs(y-last)<3,'no sheer tooth');last=y;}
const wall={vertexShader:T.ShaderLib.lambert.vertexShader,fragmentShader:T.ShaderLib.lambert.fragmentShader};
passPaint(wall);
assert.ok(wall.vertexShader.includes('vPass = position'));
assert.ok(!wall.fragmentShader.includes('#include <fog_fragment>'));
assert.equal(wall.fragmentShader.match(/texture2D\(uDB/g).length,1);
console.log('Pass wall crest and haze passed');

// A redeclared name in the host module silently drops the whole forest.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
for(const file of ['district','world3d','far-range'])
  execFileSync(process.execPath,['--input-type=module','--check'],
    {input:readFileSync(new URL(`../js/r3d/${file}.js`,import.meta.url))});
console.log('Range modules parse');

// Run the host's own compile hooks, so a uniform it forgets to bind fails here.
const source=name=>readFileSync(new URL(`../js/r3d/${name}.js`,import.meta.url),'utf8');
assert.match(source('forest'),/district\(terrain,city,waterTime,frost,wet,patchFade\)/);
for(const [file,material,paint,lib] of [['world3d','farMat',ridgePaint,'basic'],
  ['world3d','alpine',alpinePaint,'basic'],['district','passStone',passPaint,'lambert']]){
  const hook=source(file).match(new RegExp(`${material}\\.onBeforeCompile ?= ?s ?=> ?\\{([\\s\\S]*?)\\n +\\};`));
  assert.ok(hook,material+' hook moved');
  const value={value:0}, shader={...T.ShaderLib[lib],uniforms:{}};
  new Function('s','scene','N','DETAIL','WET','wet','forestRidges','reflection','patchFade',paint.name,hook[1])(
    shader,{fog:{color:0}},512,{B:value},value,value,value,
    {uSolar:value,uRadiance:value,uZenith:value},()=>{},paint);
  const declared=[...(shader.vertexShader+shader.fragmentShader).matchAll(/uniform +\w+ +([^;]+);/g)]
    .flatMap(m=>m[1].split(',').map(n=>n.trim())).filter(n=>/^u[A-Z]/.test(n));
  assert.ok(declared.length);
  for(const name of declared)assert.ok(shader.uniforms[name],material+' leaves '+name+' unbound');
}
console.log('Range uniforms are bound by their hosts');
