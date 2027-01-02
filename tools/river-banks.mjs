// The river art stays in its one batch: tagged banks, live sky, frost and rain.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';

registerHooks({resolve:(spec,context,next)=>spec==='three'
  ?{url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true}
  :next(spec,context)});
const blank=()=>({style:{},addEventListener(){},removeEventListener(){},getContext:()=>new Proxy({},{
  get:(_,key)=>key==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):()=>({addColorStop(){}})})});
globalThis.document={createElement:blank,createElementNS:blank};
const {district}=await import('../js/r3d/district.js');
const {reflection}=await import('../js/r3d/atmosphere.js');

const time={value:0},frost={value:0},wet={value:0};
const valley=district(()=>0,false,time,frost,wet);
const river=valley.getObjectByName('River current');
const {position,flow,rise,normal}=river.geometry.attributes;
assert.equal(flow.count,position.count);
assert.equal(rise.count,position.count);
assert.ok(rise.array.every(Number.isFinite));
assert.deepEqual([...new Set(flow.array)].sort(),[0,1,2,3],'work, water, slate and earth are tagged apart');
const banks=[...flow.array.keys()].filter(i=>flow.getX(i)===3).map(i=>rise.getX(i));
assert.ok(banks.some(v=>v<0)&&banks.some(v=>v>.035),'banks run from under the water to dry crest');
assert.ok(normal.array.every(Number.isFinite));

const shader={uniforms:{},vertexShader:T.ShaderLib.lambert.vertexShader,fragmentShader:T.ShaderLib.lambert.fragmentShader};
river.material.onBeforeCompile(shader);
assert.equal(river.material.customProgramCacheKey(),'keeper-river-3');
const u=shader.uniforms;
assert.equal(u.uFlowTime,time,'gentle mode and pause hold the water by holding this clock');
assert.equal(u.uRiverFrost,frost);
assert.equal(u.uRiverRain,wet);
for(const [name,key] of [['uRiverSky','uHorizon'],['uRiverTop','uZenith'],['uRiverSun','uSolar'],['uRiverGlow','uRadiance']])
  assert.equal(u[name],reflection[key],'day, dusk, night and weather come from the sky');
assert.match(shader.vertexShader,/attribute float flow,rise/);
const body=shader.fragmentShader;
const ripples=body.indexOf('normal=normalize((viewMatrix'),lighting=body.indexOf('#include <lights_lambert_fragment>');
assert.ok(ripples>=0&&lighting>=0&&ripples<lighting,'ripples are lit');
assert.equal(body.split('texture2D(uCurrent').length-1,3,'one painted map, three reads');
assert.doesNotMatch(body,/discard|gl_FragColor\.a|diffuseColor\.a/,'the surface stays opaque');
assert.ok(river.material.transparent===false);
const source=name=>readFileSync(new URL('../js/r3d/'+name,import.meta.url),'utf8');
assert.match(source('world3d.js'),/if\(!G\.gentle&&[^\n]*waterTime\.value\+=dt;/,'gentle mode never advances the water clock');
assert.match(source('world3d.js'),/forestSet\([^\n]*waterTime,WET,finishLane\)/);
assert.match(source('forest.js'),/district\(terrain,city,waterTime,frost,wet,patchFade\)/);
// Rendering a broken crossing must not restore its reflection after a
// save, and a sinking span must follow the live transform every frame.
const deck=valley.getObjectByName('Last crossing');
river.onBeforeRender();
assert.equal(u.uDeckY.value,.42);
deck.position.y=-.34;
river.onBeforeRender();
assert.ok(Math.abs(u.uDeckY.value-.08)<1e-6);
deck.visible=false;
river.onBeforeRender();
assert.ok(u.uDeckY.value < -100);
const oak={uniforms:{},vertexShader:T.ShaderLib.lambert.vertexShader,fragmentShader:T.ShaderLib.lambert.fragmentShader};
deck.material.onBeforeCompile(oak);
assert.equal(oak.uniforms.uWetTime,time);
assert.equal(oak.uniforms.uTimberWet,wet);
assert.equal(oak.uniforms.uTimberFrost,frost);
assert.equal(oak.uniforms.uHorizon,reflection.uHorizon);
assert.equal(deck.material,valley.getObjectByName('Loose board').material);
const {rainfall,reflectTrails}=await import('../js/r3d/wet-surfaces.js');
assert.equal(u.uFalling,rainfall);
assert.equal(oak.uniforms.uFalling,rainfall);
assert.notEqual(u.uFalling,wet,'rain impacts can stop while the boards dry');
const canopy={value:null};
for(const keeper of [true,false]){
  const terrain={uniforms:{},fragmentShader:T.ShaderLib.lambert.fragmentShader};
  reflectTrails(terrain,reflection,time,canopy,keeper);
  assert.equal(terrain.uniforms.uWetTime,time);
  assert.equal(terrain.uniforms.uBedMap,canopy);
  assert.equal(terrain.uniforms.uFalling,rainfall);
  assert.equal(terrain.fragmentShader.includes('rut.x'),keeper);
  assert.match(terrain.fragmentShader,/pointLights/);
  assert.equal(terrain.fragmentShader.split('textureLod(uBedMap').length-1,1);
}
console.log('river banks ok');
