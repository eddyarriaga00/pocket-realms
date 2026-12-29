// Run the renderer's own lighting statements on the game's own ambient colour.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';
import {solarTime} from '../js/eclipse/calendar.js';
import {storyMood,forestBalance} from '../js/r3d/story-mood.js';

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const world=read('../js/r3d/world3d.js'),game=read('../js/game.js');
function cut(src,from,to){
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return src.slice(a,b);
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ambient=new Function('solarTime','clamp','clock','FLOOR','boss',
  cut(game,'const AMB = [[','function stepMark')+'return ambient();');

const env={T,clamp,solarTime,storyMood,forestBalance,
  sC:(c,r,g,b)=>c.setRGB(r,g,b,T.SRGBColorSpace),colOf:s=>new T.Color(s),
  SKY:{1:['#0765ed','#9bf3ff']},followSun(){},liveCity:()=>env.city};
const names=['G','FL','ind','chapter','frameChild','woodland','crossingNight','storyCamera','season','frost','outdoorFill','borough','px','pz','city','show'];
const block=cut(world,"// light and sky from the game's clock",'skyU.uTop.value.copy(cTop)');
const run=new Function('env',...names,`
  with(env){
    const NIGHT={},canopyLight={value:0},sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();
    const sunDir=new T.Vector3(),moonDir=new T.Vector3(-.45,.8,.35).normalize(),moonLight=new T.Color('#8fa8ff');
    const cTop=new T.Color(),cHor=new T.Color(),cA=new T.Color(),forestTint=new T.Color(),forestLight={},balance={};
    let cityK=0,moonRim=0,scenicRim=0;
    ${block}
    return {sun:sun.intensity,hemi:hemi.intensity,rim:moonRim,edge:scenicRim,color:[...sun.color.toArray(),...hemi.color.toArray()]};
  }`);

function light({t,rain=0,storm=false,blizzard=false,boss=null,city=null,...state}={}){
  const clock={t,intensity:rain,storm,blizzard,lightSeason:'Scene'};
  env.city=city;
  const G={clock,boss,storm:false,studio:null,ambient:()=>ambient(solarTime,clamp,clock,1,boss)};
  const s={G,FL:1,ind:false,chapter:undefined,frameChild:null,woodland:false,crossingNight:false,
    storyCamera:null,show:false,season:'Spring',frost:{value:0},outdoorFill:0,borough:{visible:false},px:0,pz:0,city,...state};
  return run(env,...names.map(n=>s[n]));
}
const story={campaign:true,edition:1,step:0,child:{done:true}};

// Dawn, dusk and midnight never step, clear or wet, with or without the story mood.
for(const chapter of [undefined,story])for(const rain of [0,.5,1]){
  let prior=light({t:.9995,chapter,rain,storm:rain>0});
  for(let i=0;i<=2000;i++){
    const t=i%2000/2000,next=light({t,chapter,rain,storm:rain>0});
    for(const k of ['sun','hemi','rim','edge'])
      assert.ok(Math.abs(next[k]-prior[k])<.09,`${k} at ${t}, rain ${rain}`);
    assert.ok(next.sun>.2&&next.hemi>.9&&next.rim>=0&&next.rim<=1,`readable at ${t}`);
    prior=next;
  }
}
// Weather fades in without a step at noon, dusk and night.
for(const chapter of [undefined,story])for(const t of [.3,.6,.85]){
  let prior=light({t,chapter,storm:true});
  for(let i=1;i<=100;i++){
    const next=light({t,chapter,storm:true,rain:i/100});
    for(const k of ['sun','hemi','rim','edge'])assert.ok(Math.abs(next[k]-prior[k])<.06,`${k} rain ${i}`);
    prior=next;
  }
}
assert.equal(light({t:.85}).rim,1);
assert.equal(light({t:.3}).rim,0);

// Overlapping special states suppress the rim and give the same light with the story mood as without.
const special={blizzard:{blizzard:true},boss:{boss:{kind:'stag'}},crossing:{crossingNight:true},
  storm:{chapter:{...story,step:2,household:{escape:'outside'}}},
  murk:{frameChild:{murk:true}},dawn:{frameChild:{dawn:true}},indoors:{ind:true}};
for(const [name,state] of Object.entries(special)){
  const both=light({t:.85,chapter:story,...state});
  assert.equal(both.rim,0,name);
  if(name!=='storm')assert.deepEqual(both,light({t:.85,...state}),name+' suppresses mood');
}
// The storm has one light at any hour, so the hour-driven mood cannot be leaking in.
assert.deepEqual(light({t:.85,...special.storm}),light({t:.3,...special.storm}));

// City lamps cancel the open-country rim. The early story mood still applies
// there, and in the snare woods, as it did before this change.
const city={EXT:100,si:0,sj:0};
assert.equal(light({t:.85,city}).rim,0);
assert.notDeepEqual(light({t:.85,city,chapter:story}),light({t:.85,city}));
assert.notDeepEqual(light({t:.6,woodland:true,chapter:story}),light({t:.6,woodland:true,chapter:{...story,step:6}}));

// The people's edge light: outdoor campaign play only, softer in rain and at night.
const played={edition:1,campaign:true,step:4};
assert.ok(light({t:.3,chapter:played}).edge>light({t:.85,chapter:played}).edge);
assert.ok(light({t:.3,chapter:played,rain:.8}).edge<light({t:.3,chapter:played}).edge);
for(const off of [{chapter:undefined},{storyCamera:{id:'x'}},{show:true},{ind:true},{blizzard:true},{boss:{}}])
  assert.equal(light({t:.3,chapter:played,...off}).edge,0);

const snare={t:.6,woodland:true,chapter:{...played,step:1}};
assert.ok(light(snare).edge>0);
for(const off of [{storyCamera:{id:'x'}},{show:true},{blizzard:true},{crossingNight:true},{ind:true},{frameChild:{dawn:true}},{frameChild:{murk:true}}])
  assert.equal(light({...snare,...off}).edge,0);

// A winter return uses the winter sunset. No daylight during the breach,
// even if an older save resumes the alarm at noon.
const windows=new Function('G','L','last','T','solarTime',
  cut(world,'const sky=G.clock, hour=solarTime','fx.air?.(')+'return {sunlit,clear};');
const panes=(t,season='Winter',intensity=0,alarm=false,last=false,storm=false)=>
  windows({clock:{t,lightSeason:season,intensity},storm},{house:{alarm}},last,T,solarTime);
assert.equal(panes(.28).sunlit,1);
assert.equal(panes(.54).sunlit,0);
assert.ok(panes(.54,'Summer').sunlit>.8);
assert.ok(panes(.28,'Winter',1).sunlit<.6);
assert.ok(panes(.28,'Winter',1).clear<.3);
for(const args of [[true,false,false],[false,true,false],[false,false,true]])
  assert.equal(panes(.28,'Spring',0,...args).sunlit,0);
assert.deepEqual(panes(0),panes(.999));

// A failed draw must not leave the rim on for portraits or inserts.
const draw=new Function('MOONLIT','moonRim','SCENIC','scenicRim','post','R','scene','camera',
  cut(world,'MOONLIT.value=moonRim;','if(!openingDrawn){'));
const flag={value:0},edge={value:0},fail=()=>{assert.equal(flag.value,.8);assert.equal(edge.value,.6);throw Error('draw')};
assert.throws(()=>draw(flag,.8,edge,.6,{on:true,render:fail},{}),/draw/);
assert.deepEqual([flag.value,edge.value],[0,0]);
assert.throws(()=>draw(flag,.8,edge,.6,null,{setRenderTarget(){},render:fail}),/draw/);
assert.deepEqual([flag.value,edge.value],[0,0]);
console.log('sky light ok');
