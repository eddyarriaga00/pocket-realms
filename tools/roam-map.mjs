// Free roam keeps the chapter maps on their sheet. Runs the shipped source against stubs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {inWard,inClearing} from '../js/eclipse/forest.js';
import {forestBounds,wardBounds} from '../js/eclipse/atlas.js';
import {forestTrails} from '../js/eclipse/trails.js';
import {findRoute,joinRoute,trailProfile} from '../js/map.js';
import {N} from '../js/world.js';
import {frontier} from '../js/eclipse/outlands.js';

const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const cut=(from,to)=>{
  const a=source.indexOf(from),b=source.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);return source.slice(a,b);
};
const code=cut('// Free roam keeps the chapter','  const cx=P.x/T, cy=P.y/T, car=P.car;')+'}\n'+
  cut('function toggleMap(','function mapZoomLimits')+
  cut('function storyAnchor(','function markStoryRoad(')+
  cut('function exploringEclipse(','function chapterHint(')+
  cut('function onStorySheet(','/* tools/studio.cjs')+
  cut('function inForestChapter(','// A bag can be far')+
  cut('function surveyRoute(','// a route for a car')+
  cut('let showTrail','const mapMetres');

let log=[],plans=0,clock=0;
const el=()=>{const set=new Set();return {classList:{
  contains:k=>set.has(k),toggle:(k,v)=>v?set.add(k):set.delete(k)},
  clientWidth:172,style:{},hidden:false,after(n){log.push(['button',n.textContent]);this.added=n},
  replaceChildren(){},blur(){},setAttribute(){}}};
const nodes=new Map(),$=q=>nodes.get(q)||nodes.set(q,el()).get(q);
// A save from before storyPlace existed, stepped out of the story near the cottage.
let f={campaign:true,away:true,age:12,step:5,line:null};
// Real trail pricing and pathfinding over flat ground.
const flat=()=>trailProfile({cost:new Uint8Array(N*N).fill(10)},forestTrails('Walk',f));
let grid=flat();
const c={
  $,document:{createElement:()=>({}),body:el()},devicePixelRatio:1,
  T:16,FLOOR:1,P:{x:440.5*16,y:214.5*16,stats:{lostForest:f}},G3:{indoor:false},ROOM:{inside:false},HOME:{inside:false},
  RACE:{on:false},SET:{guidance:true},MAP:{guide:null,route:null,view:{},ptr:new Map()},
  mini:{width:172},mx:{},miniWidth:172,warpTarget:null,world:{},clock:{day:1,season:'',front:null},
  mark:null,paused:false,mapAt:0,phoneBack:false,performance:{now:()=>clock},
  inWard,forestBounds,wardBounds,findRoute,joinRoute,
  navigationProfile:()=>grid,mobility:()=>'Walk',markOf:()=>c.mark,
  inClearing,frontier,outlandPin:null,earlyTrail:()=>false,atStoryReturn:()=>false,dist:()=>99,
  forestGoal:()=>({x:440.5*16,y:203*16}),storyRouteTo:()=>null,
  qtCache:null,qtT:0,grave:null,WORK:{},traveling:false,historyTrail:{record(){}},
  directMode:()=>false,routeTolerance:()=>1,advanceRoute:()=>false,questTarget:()=>null,setMark:()=>{},toast:()=>{},
  storyMini:(...a)=>log.push(['mini',a]),openSurvey:(...a)=>log.push(['survey',a]),
  openRegion:()=>log.push(['region']),openHallPlan:()=>{},blocked:()=>false,playerMark:()=>{},
  inTale:()=>true,ageLabel:()=>'',regionTitle:()=>'',mapCard:()=>{},
  drawBigMap:()=>log.push(['atlas']),drawInterior:()=>log.push(['interior']),
  phoneOpen:()=>false,pauseForMenu:()=>{},sfx:()=>{},releaseMapCanvas:()=>{},
  toggleBag:()=>{},dismissMap:()=>{},openJournal:()=>{},
};
vm.createContext(c);vm.runInContext(code,c);
const run=js=>{log=[];vm.runInContext(js,c);return log};

// Count planning passes without replacing the real route search.
c.findRoute=(...a)=>{plans++;return findRoute(...a)};
const route=()=>run('drawMini()')[0][1][6];
const at=p=>[p.x/16,p.y/16];

let [mini]=run('drawMini()');
const spot=mini[1][3];
assert.deepEqual(at(spot),[440.5,203]);
const first=mini[1][6];
assert.deepEqual([...first[0]],at(c.P));assert.ok(Math.hypot(first.at(-1)[0]-440.5,first.at(-1)[1]-203)<2.6,'ends within reach of Resume');
clock+=1000;assert.equal(route(),first);assert.equal(plans,1,'no replanning while standing still');
c.P.y+=16;route();assert.equal(plans,2,'new tile');
grid=flat();clock+=1000;route();assert.equal(plans,3,'new ground rules');
f={...f,storyPlace:{x:441.5*16,y:220*16}};c.P.stats.lostForest=f;grid=flat();clock+=1000;
const moved=route().at(-1);assert.ok(Math.hypot(moved[0]-441.5,moved[1]-220)<1,'another save');assert.equal(plans,4);

// The real guidance pass: manual pins survive guidance off, quest routes and the way back do not.
c.SET.guidance=false;c.qtCache={x:445*16,y:230*16};
run('mapRoute(1)');assert.equal(c.MAP.guide,null);assert.equal(route(),null);
c.mark={x:441,y:230,label:'pin'};
run('mapRoute(1)');assert.equal(c.MAP.guide,c.mark);
[mini]=run('drawMini()');
assert.equal(mini[1][5],c.mark);assert.equal(mini[1][6],c.MAP.route);assert.ok(Math.hypot(mini[1][6].at(-1)[0]-441,mini[1][6].at(-1)[1]-230)<1);
c.SET.guidance=true;

let out=run('toggleMap(true)');
assert.equal(out[0][0],'survey');assert.equal(out[0][1][2].returning,true);
assert.deepEqual(at(out[0][1][2]),[441.5,220]);assert.equal(out[0][1][7],c.mark);
assert.deepEqual(out[1],['button','Region']);
assert.deepEqual(run("$('#survey footer button').added.onclick()"),[['region']]);
run('toggleMap(false)');
c.P.stats.lostForest={campaign:true,away:true,age:15,step:9};
Object.assign(c.P,{x:416.5*16,y:205*16});
assert.deepEqual(run('toggleMap(true)')[1],['button','Atlas']);
out=run("$('#survey footer button').added.onclick()");
assert.deepEqual(out,[['atlas']]);assert.ok(!$('#map').classList.contains('surveyOpen'));
run('toggleMap(false)');

const keeps=(name,state,x,y)=>{
  c.P.stats.lostForest=state;Object.assign(c.P,{x:x*16,y:y*16});
  assert.equal(vm.runInContext('roamingSheet()',c),true,name);
};
keeps('clearing',f,440.5,214);
keeps('ward',{campaign:true,away:true,age:15,step:9},416.5,205);

const legacy=(name,set)=>{
  c.P.stats.lostForest=f;Object.assign(c.P,{x:440.5*16,y:214*16});
  c.FLOOR=1;c.ROOM={inside:false};c.HOME={inside:false};c.RACE.on=false;
  set();
  assert.equal(vm.runInContext('roamingSheet()',c),false,name);
  assert.deepEqual(run('toggleMap(true)').map(a=>a[0]),['atlas'],name);
  run('toggleMap(false)');
};
c.P.stats.lostForest=f;c.P.y=300*16;
assert.deepEqual(run('toggleMap(true)'),[['region']],'preserve the regional map south of the meadow');
run('toggleMap(false)');
legacy('off regional map',()=>c.P.y=370*16);
legacy('ward chapter, standing in the clearing',()=>c.P.stats.lostForest={campaign:true,away:true,age:15,step:9});
legacy('room',()=>c.ROOM={inside:true});
legacy('home',()=>c.HOME={inside:true});
legacy('race',()=>c.RACE.on=true);
legacy('upper floor',()=>c.FLOOR=2);
legacy('finished chapter',()=>c.P.stats.lostForest={...f,done:true});
legacy('outside the campaign',()=>c.P.stats.lostForest={away:true});
legacy('never began',()=>c.P.stats.lostForest=undefined);
console.log('Free-roam map checks passed');
