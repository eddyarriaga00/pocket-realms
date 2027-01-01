// The baby run's own childTick and childUse, lifted from game.js with the world stubbed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as childhood from '../js/eclipse/childhood.js';

const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const lift=name=>src.match(new RegExp('^function '+name+'\\([\\s\\S]*?^}$','m'))[0];
const T=16,noop=()=>{};
function world(beat){
  const cues=[];
  const c={beat:0},P={x:0,y:0,vx:0,vy:0,stats:{lostForest:{mode:'classic',child:c}}};
  const hunter=beat.hunter?{x:0,y:-3*T,hp:1,maxHp:1}:null;
  const watch=beat.watcher?{x:0,y:0,hp:1,maxHp:1}:null;
  const CH={live:true,hunter,watch,counters:0,counterRest:0,grace:0,cpI:0,strideT:99,hbT:99,cryT:99,psp:0,seenIt:0,caught:0,glance:0};
  const known={...childhood,CH,P,T,Math,Object,JSON,Number,globalThis:{},window:{},keys:{},rings:[],enemies:[],paused:false,
    windowLanding:null,document:{getElementById:()=>null,body:{classList:{contains:()=>false}}},
    childBeat:()=>beat,childActive:()=>true,childReady:()=>true,earlyTrail:()=>false,
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
    faceAngle:()=>'down',lostAtNight:()=>{CH.hunter=null;CH.caught=0},sfx:n=>{if(n!=='heart')cues.push(n)}};
  // Anything else the two functions touch is presentation: a silent no-op.
  const box=vm.createContext(new Proxy(known,{has:()=>true,get:(o,k)=>k in o?o[k]:k in globalThis?globalThis[k]:noop}));
  vm.runInContext(lift('childTick')+lift('childHold')+lift('childUse'),box);
  const tick=(s=1/60)=>{for(let i=0;i<Math.max(1,Math.round(s*60));i++)box.childTick(1/60)};
  return {CH,P,hunter,watch,tick,use:()=>box.childUse(),heard:(...want)=>assert.deepEqual(cues.splice(0),want)};
}
const run=repel=>world({kind:'run',hunter:1,repel,noBaby:1,cps:[[0,-99]],to:[0,-99],r:1});
const near=w=>{w.hunter.x=0;w.hunter.y=-3*T;w.CH.grace=0;w.CH.closeCall=true;w.CH.seenIt=1};

// Timeout: one windup, one miss, then quiet through the rest.
{const w=run(2);near(w);w.tick();w.heard('hunterWind');
  w.tick(1.3);w.heard('hunterMiss');w.tick(1.5);w.heard();}

// Two counters: each retreats once and never also misses.
{const w=run(2);
  for(let i=1;i<=2;i++){near(w);w.CH.counterRest=0;w.CH.glance=0;w.tick();w.heard('hunterWind');
    w.use();assert.equal(w.CH.wind,0);assert.equal(w.CH.counters,i);w.heard('hunterRetreat','bellFar');
    w.tick(1.5);w.heard();}}

// Catches, repeated after a retry: one lunge and one bite each.
{const w=run(1);
  for(let i=0;i<3;i++){w.CH.hunter=w.hunter;near(w);w.CH.counters=1;w.CH.didBite=false;w.hunter.y=-T;
    w.tick();w.heard('hunterLunge');w.tick(1.6);w.heard('hunterBite');assert.equal(w.CH.hunter,null);}}

// Breathing still marks a close approach, once.
{const w=run(1);near(w);w.CH.counters=1;w.CH.closeCall=false;w.tick();w.tick();w.heard('hunterListen');}

// The banner watcher leaves once.
{const w=world({kind:'walk',watcher:[0,0]});w.P.x=10*T;w.tick();w.heard();
  w.P.x=0;w.tick();w.heard('hunterRetreat');w.tick(1);w.heard();assert.equal(w.CH.watch,null);}

// A beat without a Hunter stays silent.
{const w=world({kind:'walk'});w.tick(2);w.heard();}
console.log('baby run windup, miss, counter, catch, breathing, watcher and quiet-beat cues passed');
