// Held breach, shore and Daniel states must name somewhere to walk to.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {objective,pendingTea,restoreStoryCursor} from '../js/eclipse/forest.js';
import {fieldTip,returnLandmark,buttonLandmark,pauseDismount} from '../js/eclipse/field-guide.js';

const held={campaign:true,edition:1,mode:'standard',age:12,away:true,seen:{}};
const night={dawn:{intro:1}};
function check(state,place,at){
  const f={...held,...state},old=structuredClone(f);
  const goal=objective({...f,away:false});
  assert.equal(returnLandmark(f,goal),place,JSON.stringify(state));
  // The words must agree with the marker they accompany.
  assert.deepEqual([goal.x/16,goal.y/16],at,place);
  const tip=fieldTip(f,{returnGoal:goal})[1];
  assert.ok(tip.includes('Return to '+place),tip);
  assert.deepEqual(f,old,'read-only');
  assert.equal(returnLandmark({...f,mode:'hardcore'},goal),'');
  assert.equal(returnLandmark({...f,away:false},goal),'');
}
check({step:0},'the snare on the east hunting path',[461,204]);
check({step:0,seen:{snare:'free'}},'the lamp by the birches',[439.5,210.5]);
check({step:0,...night},'the path south of the lamp',[440.5,214.5]);
check({step:0,dawn:{road:1}},'the cedars on the old logging road',[444.6,284.4]);
const road={step:0,dawn:{road:1},seen:{}};
for(const [id,name,x,y] of [
  ['waking','the lantern on the old road',442.6,275.4],
  ['lantern','the berry patch beside the road',442.4,265.2],
  ['berries','the prayer cord',441.2,254.4],
  ['tags','the fallen cedar',441.6,245.9],
  ['trunk','the road south of the bridge',440.9,237.4],
  ['reach','the red banners',440.5,216.3],
  ['banners','the lamp by the birches',440.4,210.5]
]){
  road.seen[id]=true;
  check(road,name,[x,y]);
}
check({step:9,...night,seen:{safeRoad:true}},'the ward well',[415,205.5]);
check({step:9,...night,seen:{safeRoad:true,boundary:'teach'}},'the red practice post',[418.2,196.5]);
check({step:9,dawn:{trust:{Daniel:1}},seen:{safeRoad:true,boundary:'teach'}},'the shelter site west of the street',[413.8,200.8]);
check({step:9,...night,seen:{safeRoad:true,shelter:'raise'}},'the Arlen washhouse',[414.5,196.5]);
check({step:1,...night},'the red post',[441.6,206]);
check({step:1,...night,seen:{measure:true}},'the cottage door',[440.5,201.9]);
check({step:1,supperWalk:'going'},'the cottage door',[440.5,201.9]);
check({step:2,...night},'the lamp by the birches',[439.5,210.5]);
check({step:2,...night,household:{escape:'outside'}},'the lamp by the birches',[440.4,210.5]);
// A dialogue page left pending moves the marker to the banners.
check({step:2,...night,line:1},'the red banners',[441.9,216.5]);
check({step:3,...night},'the clearing south of the lamp',[440.5,212.9]);
check({step:4,age:undefined},'the lamp by the birches',[439.5,210.5]);
check({step:6,...night},'the logging bridge south of the birches',[441,236]);
check({step:7,...night},'the road below the logging bridge',[439.5,243]);
check({step:8,...night},'the lamp by the birches',[440.4,210.5]);
check({step:8,...night,seen:{rest:'song'}},'the bend north of the lamp',[440.5,208.5]);
check({step:8,...night,seen:{safeRoad:true,rest:'shoulder'}},'the bend north of the lamp',[440.5,208.5]);

// Chapter Five through the first coat fitting.
const ward=(step,seen)=>({step,...night,seen:{safeRoad:true,...seen}});
check(ward(10),'the linen basket north of the well',[416.6,199.7]);
check(ward(10,{linen:'trade'}),'the infirmary’s white cross',[418.5,202.5]);
check(ward(11),'the ward well',[415,205.5]);
check(ward(12),'the infirmary’s white cross',[418.5,202.5]);
check(ward(13),'the Arlen washhouse',[414.5,196.5]);

// Later years and childhood keep their own landmarks.
for(const state of [{step:10},{step:10,age:15,dawn:{intro:1}},{step:2,age:15},{step:2,child:{beat:1}},{step:2,edition:0},{step:2,done:true}])
  assert.equal(returnLandmark({...held,...state},{id:'farewell'}),'');
// Never offer a task title as though it were a place.
const tip=fieldTip({...held,step:10,storyPlace:{label:'Deliver the linen'}},
  {returnGoal:{title:'Deliver the linen'}})[1];
assert.match(tip,/Return on foot to the marked return point/);
console.log('Held story landmarks match their markers');

// Run the shipped game.js wiring with only the scene-bound services stubbed.
const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
function slice(from,to,keep=true){
  const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
  assert.ok(a>=0&&b>a,'missing '+from);
  return source.slice(a,b+(keep?to.length:0));
}
const fn=name=>slice('\nfunction '+name+'(','\n}\n');
const code=['earlyTrail','storyReturn','storyAnchor','atStoryReturn','returnHint','markStoryRoad','fieldAdvice'].map(fn).join('')+
  'function reload(forest){'+slice('    // Slots without a saved point','\n      }\n    }\n')+'}\n'+
  'function journal(){'+slice('    if(exploringEclipse()){\n      // Free roam','\n    const now = storyNow()',false)+'}\n'+
  'return {reload,storyAnchor,returnHint,markStoryRoad,fieldAdvice,journal};';
function game(forest,{riding=false,at=[400,260],marks}={}){
  const P={x:at[0]*16,y:at[1]*16,riding,stats:{lostForest:forest,marks}};
  const routes=[],blank=()=>'';
  const env={P,T:16,FLOOR:1,G3:{indoor:false},ROOM:{},CHILD:[],CH:{},
    objective,returnLandmark,fieldTip,pauseDismount,pendingTea,
    dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
    exploringEclipse:()=>!!forest.away,childActive:()=>false,childBeat:()=>null,
    markOf:()=>P.stats.marks?.[1],fieldRoute:(spot,label,field)=>routes.push({spot,label,field}),
    jesc:s=>String(s??''),esc:s=>String(s??''),ageLabel:()=>'Age 12',homeHint:blank,
    weatherNote:blank,yearNote:blank,winterNotes:blank,winterSupplies:blank,
    cottageBookmark:blank,roadsidePages:blank,memories:blank,roomNotes:blank,keeperNotes:blank};
  return {P,routes,...new Function(...Object.keys(env),code)(...Object.values(env))};
}
const slot=state=>structuredClone({...held,...night,...state});

// Partial or damaged legacy anchors are rebuilt; whole ones are left alone.
for(const storyPlace of [undefined,{},{x:7040},{y:3248},{x:7040,y:null},{x:'7040',y:3248},{x:NaN,y:3248}]){
  const f=slot({edition:0,step:2,storyPlace}),g=game(f);
  g.reload(f);
  assert.ok([f.storyPlace?.x,f.storyPlace?.y].every(Number.isFinite),JSON.stringify(storyPlace));
}
{
  const f=slot({edition:0,step:2,storyPlace:{x:1,y:2,label:'mine'}});
  game(f).reload(f);
  assert.deepEqual(f.storyPlace,{x:1,y:2,label:'mine'});
}
// A personal pin stays put. The story pin follows the rebuilt point.
for(const [pin,moves] of [[{x:401,y:260,label:'Mine'},false],[{field:'storyRoad',x:401,y:260},true]]){
  const f=slot({step:8}),marks={1:structuredClone(pin)},g=game(f,{marks});
  g.reload(f);
  assert.deepEqual(marks[1],moves?{field:'storyRoad',x:440.4,y:210.5,label:'the lamp by the birches'}:pin);
}
// Old shore slots receive their age from the cursor repair before load resolves a point.
for(const dawn of [{intro:1},{intro:1,road:1}]){
  const f=slot({step:5,age:undefined,dawn,cuts:3,seen:{mareWater:true,mareCare:'hum',eastTrack:true}});
  restoreStoryCursor(f);
  assert.equal(f.age,12);
  game(f).reload(f);
  assert.equal(f.storyPlace.label,'the burned ferry');
}
// Daniel, a skipped or pending page, and a mounted return through HUD, journal, guide and pin.
for(const [state,label] of [
  [{step:8},'the lamp by the birches'],
  [{step:8,seen:{rest:'song'},line:1,dialogueStop:'safeRoad',interlude:true},'the bend north of the lamp'],
  [{step:2,line:1},'the red banners'],
  [{step:5,line:'1',dialogueStop:'wreck',interlude:true,cuts:3,seen:{mareWater:true}},'the burned ferry']
]){
  const f=slot(state),g=game(f);
  g.reload(f);
  const before=structuredClone(f);
  assert.equal(g.returnHint(g.storyAnchor()),'Resume at '+label+'.');
  assert.ok(g.journal().includes('Return to '+label+'. Choose Resume story.'),g.journal());
  assert.ok(g.fieldAdvice().includes(label),g.fieldAdvice());
  g.markStoryRoad();
  assert.equal(g.routes[0].label,label);
  assert.deepEqual(f,before,'reading directions changes nothing');
  const there=game(f,{riding:true,at:[f.storyPlace.x/16,f.storyPlace.y/16]});
  assert.equal(there.returnHint(there.storyAnchor()),'Open Pause and choose Dismount.');
  assert.match(there.journal(),/Pause and choose Dismount/);
  assert.match(there.fieldAdvice(),/Pause and choose Dismount/);
  assert.doesNotMatch(there.journal(),/return marker|Return to /);
  const far=game(f,{riding:true});
  assert.equal(far.returnHint(far.storyAnchor()),'Go to '+label+', then dismount from Pause.');
  for(const text of [far.journal(),far.fieldAdvice()]){
    assert.ok(text.includes(label),text);
    assert.match(text,/Pause and choose Dismount.*choose Resume story/);
    assert.doesNotMatch(text,/Tap Horse|on foot|Resume story.*Dismount/);
  }
  assert.doesNotMatch(g.journal()+g.fieldAdvice(),/Dismount/);
}
// Ward chapters and ageless slots qualify; later years and Hardcore do not.
for(const state of [{step:10},{step:13},{step:8,age:undefined},{step:0,age:undefined}])
  assert.ok(pauseDismount(slot(state)),JSON.stringify(state));
for(const state of [{step:14},{step:13,age:13},{step:8,mode:'hardcore'},{step:2,edition:0},{step:2,done:true},{step:undefined},{step:10,age:undefined,dawn:undefined}])
  assert.ok(!pauseDismount(slot(state)),JSON.stringify(state));
// The step down never carries a returning rider out of the circle.
for(const [from,to] of [[0,.62],[2.3,2.3]]){
  const P={x:(100+from)*16,y:1600,stats:{lostForest:slot({step:8,storyPlace:{x:1600,y:1600}})}};
  const m={t:0,d:1,up:0,a:Math.PI/2};P.mount=m;P.riding=true;
  new Function('P','T','FLOOR','G3','dist','pauseDismount','horseGround','blocked','childActive','storyAnchor',
    fn('atStoryReturn')+fn('mountTick')+'mountTick(1)')
    (P,16,1,{},(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pauseDismount,()=>true,()=>false,()=>false,()=>P.stats.lostForest.storyPlace);
  assert.ok(Math.abs(P.x/16-100-to)<.01,String(P.x/16));
  assert.equal(P.riding,false);
  assert.equal(P.mount,null);
  assert.ok(Math.hypot(P.x-1600,P.y-1600)<2.6*16,'still at the return point');
}
// Hardcore and non-campaign slots keep a saved label that matches the task title.
for(const state of [{mode:'hardcore'},{campaign:false}]){
  const title=objective({...slot({step:2,...state}),away:false}).title;
  const f=slot({step:2,...state,storyPlace:{x:0,y:0,label:title}});
  assert.ok(game(f).fieldAdvice().includes('Return on foot to “'+title+'”'));
}
{
  const f=slot({step:8,mode:'hardcore'}),g=game(f);
  g.reload(f);
  assert.equal(f.storyPlace.label,'Rest Daniel at the lamp');
}
console.log('Held story load, pin, mounted, pending-page and mode wiring passed');

// The return button shortens place names for display only.
for(const step of [0,1,2,3,4,6,7,8,9,10,11,12,13])for(const seen of [{},{safeRoad:true},{safeRoad:true,boundary:'teach'},{safeRoad:true,shelter:'raise'}]){
  const f={...held,...night,step,seen},place=returnLandmark(f,objective({...f,away:false}));
  if(place)assert.ok(buttonLandmark(place).length<=14,place+' needs a button name');
}
for(const [,name] of readFileSync(new URL('../js/eclipse/childhood.js',import.meta.url),'utf8').matchAll(/landmark:'([^']+)'/g))
  assert.ok(buttonLandmark(name).length<=14,name);
assert.equal(buttonLandmark('Rest Daniel at the lamp'),'Rest Daniel at the lamp');
assert.equal(buttonLandmark('constructor'),'constructor');
// Step five and the fallbacks have their own tables.
const guide=readFileSync(new URL('../js/eclipse/field-guide.js',import.meta.url),'utf8');
const tables=guide.slice(guide.indexOf('const winterSites='),guide.indexOf('export function returnLandmark'));
const stepFive=new Function(tables+'return [...Object.values(winterSites),...Object.values(morningStops)];')();
for(const name of [...stepFive,'the red post between the lamp and the cottage','the old logging road','the cricket meadow']){
  assert.notEqual(buttonLandmark(name),name,name);
  assert.ok(buttonLandmark(name).length<=14,name);
}

// Run the shipped prompt update against a stand-in button.
const node=()=>{
  const names=new Set(['idle']),parts={},attrs={};
  return {attrs,parts,offsetWidth:0,
    classList:{contains:n=>names.has(n),add:n=>names.add(n),remove:n=>names.delete(n),
      toggle:(n,on)=>on?names.add(n):names.delete(n)},
    querySelector:q=>parts[q]||={},setAttribute:(k,v)=>attrs[k]=v};
};
const button=node(),prompt={next:null,mode:'standard'};
const update=new Function('prompt','button','node','buttonLandmark',
  "let lastUse='',curUse,useMoreT=0;const document={body:node()},$=()=>button,svgI=String,tracker={},optionalMemory=()=>false,"
  +"P={stats:{lostForest:prompt}},useAction=()=>prompt.next,useLabel=a=>[a.k,a.sub,'book'];"
  +'return ()=>{'+slice('  { const a = useAction(); curUse = a;',"  // Don't wait for the quarter-second",false)+'}');
const render=update(prompt,button,node,buttonLandmark),sub=()=>button.parts['.cv small'].textContent;
const full='the bend north of the lamp',back={k:'Resume story',sub:full,resumeChapter:true};
prompt.next=back;render();
assert.equal(sub(),'north bend');
assert.equal(button.attrs['aria-label'],'Resume story: '+full+' (E)');
assert.ok(button.classList.contains('resumeStory'));
prompt.next={k:'Read',sub:full};render();
assert.equal(sub(),full);
assert.ok(!button.classList.contains('resumeStory'));
prompt.mode='hardcore';prompt.next=back;render();
assert.equal(sub(),full);
assert.ok(!button.classList.contains('resumeStory'));

const css=readFileSync(new URL('../css/eclipse.css',import.meta.url),'utf8');
assert.match(css,/#bUse\.resumeStory\{height:auto;min-height:44px/);
assert.match(css,/#bUse\.resumeStory \.cv :is\(b,small\)\{white-space:normal;overflow:visible/);
console.log('Return button names stay short and the full directions stay spoken');
