import {restScene,sleepingPlace,ease as restEase,restLength} from '../js/eclipse/rest.js';
import {bedside} from '../js/r3d/bedside.js';
import {untilDawn, dark, sunrise, sunset, seasonOf} from '../js/eclipse/calendar.js';
import assert from 'node:assert/strict';
import {BED_REACH,bedGap} from '../js/furniture.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHunterWatch,wildMonster,HUNTERS} from '../js/eclipse/night-watch.js';

for(const kind of ['slime','shade','wolf','boar','ember','drone'])assert.ok(wildMonster({kind}),kind);
for(const keep of ['hunter','forestShade','gang','fromBoss','wb','wbPart','ramp','trial','rift','spire','kilnWrit','raid'])
  assert.equal(wildMonster({kind:'shade',[keep]:true}),false,keep);
assert.equal(wildMonster({kind:'hare'}),false);
assert.equal(wildMonster({kind:'thug'}),false);
assert.equal(wildMonster({kind:'oni',great:true,site:0},0),false,'accepted contract');
assert.equal(wildMonster({kind:'oni',great:true,site:0},null),true);

function watch({safe=()=>false}={}){
  const w={enemies:[],hits:0,warned:0};
  w.api=createHunterWatch({T:16,random:()=>.25,enemies:()=>w.enemies,
    make(x,y){const e={x,y,kind:'shade'};w.enemies.push(e);return e},
    remove(e){w.enemies=w.enemies.filter(o=>o!==e)},
    move(e,dx,dy){e.x+=dx;e.y+=dy},open:()=>true,safe,hit:()=>w.hits++,warn:()=>w.warned++,sfx(){}});
  w.player={x:0,y:0,moving:false,quiet:false,dashing:false,riding:false};
  w.run=(seconds,o={})=>{for(let i=0;i<seconds*20;i++)w.api.step(.05,{allowed:true,night:false,player:w.player,...o})};
  return w;
}
// A grace period, then one by day and at most two by night.
let w=watch();w.run(HUNTERS.first-1);assert.equal(w.enemies.length,0);
w.run(3);assert.equal(w.enemies.length,1);
assert.ok(w.enemies[0].hunter&&w.enemies[0].roam,'real Hunter body, marked as roaming');
assert.ok(Math.hypot(w.enemies[0].x,w.enemies[0].y)>=11*16,'never appears on top of the player');
for(let i=0;i<20;i++){w.run(10);assert.ok(w.enemies.length<=1)}
for(let i=0;i<20;i++){w.run(10,{night:true});assert.ok(w.enemies.length<=2)}
assert.equal(w.hits,0,'standing still away from it is safe');

// Disallowed: story, indoors, bosses. Gone at once.
w.run(.1,{allowed:false});assert.equal(w.enemies.length,0);
w=watch({safe:()=>true});w.run(200);assert.equal(w.enemies.length,0,'never arrives in a safe place');

const near=(extra={})=>{
  const s=watch();s.enemies=[{x:40,y:0,kind:'shade',hunter:true,roam:'roam',fade:1,st:5,heading:0}];
  Object.assign(s.player,extra);return s;
};
const until=(s,state)=>{for(let i=0;i<400&&s.enemies[0]?.roam!==state;i++)s.run(.05);assert.equal(s.enemies[0]?.roam,state)};
// It listens first, opens its hand, then strikes once and withdraws.
w=near({moving:true});until(w,'listen');assert.equal(w.warned,1);
until(w,'wind');assert.ok(w.enemies[0].openArm);assert.equal(w.hits,0);
until(w,'recover');assert.equal(w.hits,1);
until(w,'leave');w.run(4);assert.equal(w.enemies.length,0);assert.equal(w.hits,1);
// Getting clear or rolling after the tell avoids it.
w=near({moving:true});until(w,'wind');w.player.x=-60;until(w,'recover');assert.equal(w.hits,0);
w=near({moving:true});until(w,'wind');w.player.y=19;assert.ok(Math.hypot(w.enemies[0].x,w.enemies[0].y-19)<2.2*16);
until(w,'recover');assert.equal(w.hits,0,'a sidestep inside arm’s reach still dodges');
w=near({moving:true});until(w,'wind');w.player.dashing=true;until(w,'recover');assert.equal(w.hits,0);
// It follows sound: still or crouched players go unheard at a distance.
for(const extra of [{},{moving:true,quiet:true}]){
  w=near(extra);w.enemies[0].x=100;w.run(1);assert.equal(w.enemies[0].roam,'roam');
}
w=near({moving:true,riding:true});w.run(.1);assert.equal(w.enemies[0].roam,'leave');

// The shipped game.js wiring, against a stubbed field.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const cut=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert.ok(a>=0&&b>a,from);return game.slice(a,b)};
const retire=cut('// Dawn, a rest or any other jump','function spawnEnemies(');
function dawn(raid,contract=null){
  const c={raid,boss:null,wildMonster,MAP:{},tells:[],orbs:[],spikes:[],dist:()=>999,burst(){},ended:0,
    P:{stats:{contract}},enemies:[{kind:'shade'},{kind:'wolf'},{kind:'hare'},{kind:'shade',hunter:true,roam:'roam'},
      {kind:'wolf',forestShade:true},{kind:'slime',raid:true},{kind:'oni',great:true,site:1},{kind:'glassback',great:true,site:2}]};
  c.endRaid=()=>{c.ended++;c.raid=null;c.enemies=c.enemies.filter(e=>!e.raid)};
  c.P.target=c.enemies[0];
  // One attack per owner, one from an owner already gone and one from a floor boss.
  const owners=[...c.enemies,{kind:'ember'}];
  for(const pool of ['orbs','spikes','tells'])c[pool]=[...owners.map(by=>({by})),{floorBoss:true,fire:true}];
  vm.createContext(c);vm.runInContext(retire+'retireWild()',c);
  return c;
}
let s=dawn(null);
assert.deepEqual([...s.enemies.map(e=>e.kind)],['hare','shade','wolf','slime']);
assert.equal(s.P.target,null);
s=dawn({});assert.equal(s.ended,1);assert.ok(!s.enemies.some(e=>e.raid));
assert.ok(!s.orbs.some(o=>o.by?.raid));
s=dawn({watch:{down:1}});assert.equal(s.raid,null);assert.equal(s.ended,0,'watch is suspended, not lost');
s=dawn({quest:true});assert.ok(s.raid&&s.enemies.some(e=>e.raid),'story gate break stays');
assert.ok(s.orbs.some(o=>o.by?.raid));
s=dawn(null,1);assert.deepEqual([...s.enemies.filter(e=>e.great).map(e=>e.site)],[1],'only the accepted contract stays by day');
for(const pool of ['orbs','spikes','tells']){
  assert.deepEqual([...s[pool].filter(a=>a.by?.great).map(a=>a.by.site)],[1],pool+' of the kept fight stay');
  assert.ok(!s[pool].some(a=>a.by?.kind==='ember'),pool+' of a vanished owner go');
  assert.ok(s[pool].some(a=>a.floorBoss),pool+' without a wild owner stay');
}
for(const [kind,n] of [['fire: true',1],['laser: true',1],['life: 1.7',1]])
  assert.equal(game.split('\n').filter(l=>l.includes(kind)&&l.includes('by: e }')).length,n,kind+' records its owner');

// The shipped clock and bed: dawn and a rest clear the field at once.
const clockSource=cut('function updateClock(dt) {','function updateScore(');
const bed=cut('function beginRest(','function campReady(){');
function world(t){
  const none=()=>{},c={wildMonster,dark,sunrise,sunset,seasonOf,untilDawn,dayLength:()=>100,
    paused:false,STUDIO:null,sceneHandsBusy:()=>false,run:null,duel:null,trial:null,rift:null,SPIRE:{},WB:{},RMPG:null,rivals:{},
    bed:{x:0,y:0},trailBeds:[],T:16,BED_REACH,bedGap,campReady:()=>true,raidInReach:()=>false,releaseControls:none,
    restScene,sleepingPlace,restEase,restLength,dropQueuedActions:none,beforeSword:()=>false,
    HOME:{view:()=>null},resetTiming:none,renderUsePrompt:none,
    SET:{},ptrLocked:()=>false,addEventListener:none,document:{body:{classList:{add:none,remove:none}}},
    clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),framePhase:'',r3:{render:none},
    onForestPath:()=>false,nightRules:()=>true,clock:{t,day:1,night:true,lightSeason:'Spring',season:'Spring',raidRoll:true},
    P:{x:0,y:0,dead:false,lvl:1,maxHp:100,stats:{nights:0,lostForest:{}}},FLOOR:1,started:true,duskWarned:true,time:0,
    raid:null,boss:null,sleeping:false,enemies:[],orbs:[],spikes:[],tells:[],walls:[],LINES:{},bots:[],
    dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),setTimeout:f=>f(),$:()=>({
      addEventListener:none,style:{setProperty:none,removeProperty:none},classList:{add:none,remove:none},focus:none,blur:none
    }),
    toast:m=>c.said=m,LIFE:{slept:none},updateFront:none,updateScore:none,localEvent:none,gainXP:none,checkQuest:none,
    checkFeats:none,chat:none,sfx:none,music:none,banner:none,save:none,burst:none,botSay:none,pick:none,vigilEntry:none};
  vm.createContext(c);vm.runInContext(retire+clockSource+bed,c);
  return c;
}
let c=world(.024);c.enemies=[{kind:'shade',x:20,y:0}];c.orbs=[{by:c.enemies[0]}];
c.updateClock(.05);assert.equal(c.clock.night,true);assert.equal(c.enemies.length,1);
c.updateClock(.1);assert.deepEqual([c.clock.night,c.enemies.length,c.orbs.length],[false,0,0],'gone on the dawn frame');
const step=game.match(/^ {2}updateClock\(dt\);.*updateEnemies\(fdt\);.*$/m)[0];
assert.ok(step.indexOf('updateClock(')<step.indexOf('updateEnemies('),'cleared before monsters act');
// A roaming Hunter in reach keeps you up; farther off, rest clears old attacks.
c=world(.8);c.enemies=[{kind:'shade',hunter:true,roam:'roam',x:100,y:0}];
c.sleepToDawn({bunk:c.bed});assert.match(c.said,/dangerous/);assert.equal(c.clock.t,.8);
c=world(.8);const far={kind:'ember',x:300,y:0};c.enemies=[far];c.orbs=[{by:far}];
c.sleepToDawn({bunk:c.bed});
const scene=c.sleeping;
assert.ok(scene.bed.night);
for(let i=0;i<40;i++)c.restFrame(.1);
assert.equal(c.clock.night,true);
c.sleepToDawn({bunk:c.bed});assert.equal(c.sleeping,scene,'duplicate tap cannot restart bedtime');
for(let i=0;i<10;i++)c.restFrame(.1);
assert.deepEqual([c.clock.night,c.enemies.length,c.orbs.length],[false,0,0]);

assert.equal(c.clock.day,2);
assert.equal(c.P.stats.restXP,80);
c.sleepToDawn({bunk:c.bed});assert.equal(c.clock.day,2,'duplicate tap');
assert.equal(c.P.hp,c.P.maxHp);
assert.equal(scene.bed.night,false);
assert.equal(c.sleeping,scene);
c.restFrame(0,true);c.restFrame(0,true);
assert.equal(c.sleeping,false);
assert.equal(c.clock.day,2);
for(const reduced of [true,false]){
  const game=world(.8);game.SET.reduceMotion=reduced;
  game.sleepToDawn({bunk:game.bed});
  for(let n=0;n<(reduced?16:92)&&game.sleeping;n++)game.restFrame(.1);
  assert.equal(game.sleeping,false);
  assert.equal(game.clock.day,2);
}
const room={x:2.02,z:2.02,width:2.12,length:3.36,side:1,inside:true,t:0};
const dog={},cat={};
for(const [actor,x,feline] of [[dog,6.42,false],[cat,7.97,true]]){
  room.t=0;
  const pose=bedside(room,actor,x,8.62,feline);
  assert.deepEqual([pose.x,pose.z],[x,8.62]);
  for(let i=1;i<=70;i++){
    room.t=i/10;
    assert.equal(bedside(room,actor,x,8.62,feline),pose);
    assert.ok(pose.x>6||pose.z<4.18,'pet rounds the supper table');
    if(i===32)assert.ok(pose.sleep&&pose.x>3.08&&pose.x<4);
  }
  assert.deepEqual([pose.x,pose.z,pose.sleep,pose.sit],[x,8.62,false,false]);
}
assert.equal(room.guests.size,2);
for(const side of [-1,1]){
  const cot={x:0,z:0,width:1.02,length:1.95,side},dog={};
  for(let i=0;i<=140;i++){
    cot.t=i/20;
    const p=bedside(cot,dog,-side*1.3,.1,false);
    assert.ok(Math.abs(p.x)>.7||Math.abs(p.z)>1.17,'hound walks around the cot both ways');
    if(i===70)assert.ok(p.sleep&&side*p.x>0);
    if(i===140)assert.equal(p.x,-side*1.3);
  }
}
c=world(.01);c.sleepToDawn({bunk:c.bed});c.restFrame(0,true);assert.equal(c.clock.day,1,'already past 06:00');
c=world(.8);c.bed.gone=true;c.sleepToDawn({bunk:c.bed});assert.equal(c.clock.t,.8,'removed bed');
c=world(.8);c.P.stats.lostForest.mode='hardcore';assert.equal(c.outdoorBunk(),undefined);
c.walls=[{x:0,y:4,piece:'hbed'}];assert.equal(c.outdoorBunk(),c.walls[0]);
c=world(.8);c.raid={quest:true};c.sleepToDawn({bunk:c.bed});assert.equal(c.clock.t,.8,'accepted watch');

// Scripted walks have no extra Hunters. Detours use the wilderness rules.
const watcher=cut('function nightWatch(dt) {','// Dawn, a rest or any other jump');
for(const [away,expected] of [[false,0],[true,1]])for(const night of [false,true]){
  const field=watch(),off={inside:false},v={nightRules:()=>true,hunterWatch:field.api,onForestPath:()=>!away,
    started:true,traveling:false,boss:null,trial:null,duel:null,raid:null,rift:null,clock:{night},G3:{},KON:off,SUB:off,HOME:off,ROOM:off,
    SPIRE:{},WB:{},RMPG:null,rivals:{},sceneHandsBusy:()=>false,
    P:{x:0,y:0,dashT:0,rollT:0,stats:{lostForest:{campaign:true,away,age:7,child:{done:false}}}}};
  if(!expected)field.enemies=[{x:40,y:0,hunter:true,roam:'roam'}];
  vm.createContext(v);vm.runInContext(watcher,v);
  for(let i=0;i<800;i++)v.nightWatch(.05);
  assert.equal(Math.min(field.enemies.length,1),expected,'detour '+away);
}

// Blades, arrows and arts never wound a Hunter.
const hurtFoe=vm.runInNewContext('('+game.match(/^function damage\(e, n, a[\s\S]*?^\}/m)[0]+')',{});
const hunter={hunter:true,roam:'roam',hp:9};
hurtFoe(hunter,999,0,{fin:true});assert.equal(hunter.hp,9);assert.ok(!hunter.dead);

// Every ordinary spawn goes through one gate; animals still arrive by day.
const gate=game.match(/^ {4}if \(kind !== 'hare' && !clock\.night && nightRules\(\)\) return;$/m);
assert.ok(gate);
const spawns=(kind,night,eclipse)=>new Function('kind','clock','nightRules',gate[0]+'return true')(kind,{night},()=>eclipse)===true;
assert.equal(spawns('slime',false,true),false);
assert.equal(spawns('hare',false,true),true);
assert.equal(spawns('slime',true,true),true);
assert.equal(spawns('slime',false,false),true,'Classic unchanged');

const roll=cut('  if (!clock.raidRoll && clock.t > 0.36) {','  // Let a wayside memory finish.');
function gateBreak({night,eclipse=true,called=false}){
  const clock={t:.4,day:3,season:'Spring',raidRoll:false};
  const raid=new Function('clock','nightRules','dark','storyNow','nq','Math',`let raid=null;const startRaid=()=>{raid={}};${roll}return raid`)(
    clock,()=>eclipse,()=>night,()=>called?{id:'s9'}:null,()=>({on:{s9:1}}),{random:()=>0});
  return {raid,rolled:clock.raidRoll};
}
assert.deepEqual(gateBreak({night:false}),{raid:null,rolled:false},'waits for dusk');
assert.ok(gateBreak({night:true}).raid);
assert.ok(gateBreak({night:false,eclipse:false}).raid,'Classic unchanged');
assert.equal(gateBreak({night:false,called:true}).raid.quest,true);

assert.match(game,/e\.kind==='hare'\|\|e\.hunter&&!e\.roam\|\|/,'returning to the story retires roaming Hunters');
console.log('night watch ok');
