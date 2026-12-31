// Runs the game's own transition functions around the chapter openings,
// including a reload from whatever had been saved while the card was up.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createChapterCard,chapterDue} from '../js/eclipse/chapter-card.js';
import {passage} from '../js/eclipse/passage.js';
import {CHILD} from '../js/eclipse/childhood.js';

const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
function cut(from,to){
  const a=game.indexOf(from);assert.ok(a>=0,from);
  const b=game.indexOf(to,a);assert.ok(b>a,to);
  return game.slice(a,b+to.length);
}
const code=['openChapter','chapterCard','childEnter','childNext','childTick','childFinish','showForest','use','beginJourney']
  .map(name=>cut('\nfunction '+name+'(','\n}\n')).join('')+
  cut('const CHAPTER = createChapterCard(',"#ecPause')});")+'\n'+
  cut("addEventListener('keydown', e => {\n  if (document.body.classList.contains('civic-on')",'\n});\n')+
  cut('const childActive=','\n')+cut('const childBeat=','\n');

function world(f){
  const r={queue:[],now:0,saved:null,log:[],scenes:[],key:null,open:new Set()};
  const classes={add(){},remove(){},toggle(){},contains:()=>false};
  const element=()=>({classList:classes,setAttribute(){},querySelector:()=>({}),remove(){},scrollHeight:0,clientHeight:0});
  const note=name=>(...args)=>{r.log.push([name,...args])};
  const env={
    createChapterCard:o=>createChapterCard({...o,doc:env.document,frame:fn=>r.queue.push(fn)}),
    chapterDue,passage,CHILD,chapterReading:n=>({title:'Title '+n,sub:'Sub',text:'A short reading.'}),
    sceneVoice:()=>null,
    addEventListener:(type,fn)=>{r.key=fn},
    document:{hidden:false,body:{classList:classes,appendChild(){}},createElement:element,
      getElementById:()=>null,querySelector:s=>s.split(',').some(q=>r.open.has(q))?element():null},
    P:{x:0,y:0,angle:0,stats:{lostForest:f},look:{}},T:16,CH:{},G3:{},SET:{},clock:{},CH3_AT:99,
    BOOT:{done:true},started:true,paused:false,lost:false,failures:0,had:true,npcs:[],
    sillWalk:null,windowLanding:null,teaWalk:null,springWalk:null,birchSignal:null,sillCue:null,sleeping:false,doorEntry:null,keeperOpen:false,
    chronicleActive:false,photoOn:false,CUTS:null,CV:null,BOND:null,resumeView:null,resumeCellarQuestion:false,classic:false,
    QS:new URLSearchParams(),childOpening:null,staging:{observe(){},arm(){},cover(){}},inTale:()=>false,onForestPath:()=>false,
    ROOM:{inside:false},HUNT:{held:()=>false,busy:()=>false},
    overlayOpen:()=>env.CHAPTER.active,
    save:()=>{r.saved=JSON.stringify(f)},
    forestScene:(page,finish)=>{r.open.add('#forestScene[open]');r.scenes.push({page,finish:()=>{r.open.delete('#forestScene[open]');finish()}})},
    inForestChapter:()=>true,forestActionReady:()=>true,storyFade:(c,fn)=>fn(),
    equip:note('equip'),readChronicle:note('chronicle'),renderUsePrompt(){},
  };
  env.showForest=undefined;env.shown=0;
  const scope=new Proxy(env,{
    has:(o,k)=>k!=='env'&&(k in o||!(k in globalThis)),
    get:(o,k)=>k===Symbol.unscopables?undefined:k in o?o[k]:()=>{}
  });
  // Function declarations stay inside; hand the ones under test back out.
  const api=new Function('env','with(env){'+
    'const showScene=(()=>{'+cut('\nfunction showForest(','\n}\n')+'return showForest})();'+
    code.replace(cut('\nfunction showForest(','\n}\n'),'\n')+
    'env.CHAPTER=CHAPTER;env.showForest=(...a)=>{env.shown++;return showScene(...a)};'+
    'return {childEnter,childTick,childFinish,use,beginJourney}}')(scope);
  const step=()=>{const fn=r.queue.shift();if(!fn)return false;r.now+=100;fn(r.now);return true};
  return Object.assign(r,api,{env,f,
    frames(n=1){while(n--&&step());},
    finish(){for(let i=0;i<400&&step();i++);assert.ok(!env.CHAPTER.active,'the card ends')},
    card:()=>env.CHAPTER.active});
}
// Close the app now: only what was saved comes back.
function reload(r){
  const next=world(JSON.parse(r.saved));
  next.beginJourney();
  return next;
}
function cardHolds(r,n){
  r.frames(5);
  assert.ok(r.card()&&r.env.CHAPTER.showing);
  assert.equal(r.f.chapterDue,n);
  assert.equal(JSON.parse(r.saved).chapterDue,n,'the debt is saved before the card ends');
  assert.equal(r.env.paused,true);
  r.env.paused=false; // a closing menu does this
  r.frames();
  assert.equal(r.env.paused,true,'the world stays still under a card');
  let prevented=0;
  r.key({code:'KeyE',preventDefault(){prevented++},target:null});
  assert.equal(prevented,1);
}
function settled(r){
  assert.equal(r.f.chapterDue,undefined);
  assert.equal(JSON.parse(r.saved).chapterDue,undefined);
  const again=reload(r);assert.ok(!again.card(),'never a second time');
}

// Childhood card: opened once by childTick, replayed after a reload, then moves on.
const beat=CHILD.findIndex(b=>b.kind==='card'&&b.n===1);
for(const interrupted of [false,true]){
  const f={campaign:true,edition:1,step:0,age:7,child:{beat,intro:1}};
  let r=world(f);r.env.CH.live=true;r.childEnter();
  r.childTick(.1);r.childTick(.1);assert.ok(r.card());
  r.frames(5);assert.equal(f.child.beat,beat);
  if(interrupted){
    r=world(JSON.parse(r.saved));r.env.CH.live=true;r.childEnter(true);r.childTick(.1);assert.ok(r.card());
  }
  r.finish();
  assert.equal(r.f.child.beat,beat+1);
}

// Four: after the childhood ends, and again if closed during narration.
{
  let r=world({campaign:true,edition:1,step:0,age:7,child:{beat:CHILD.length,said:{}}});
  r.childFinish();cardHolds(r,4);
  r=reload(r);cardHolds(r,4);
  assert.ok(!r.log.some(e=>e[0]==='chronicle'));
  r.finish();settled(r);
}

// Five: only after the thread gesture has been closed.
for(const interrupted of [false,true]){
  const f={campaign:true,edition:1,mode:'standard',step:2,age:12,line:0,interlude:true,dawn:{intro:1},seen:{},household:{}};
  let r=world(f);r.env.showForest();
  const page=r.scenes[0];page.page.result='wick';page.finish();
  assert.equal(f.seen.farewell,'wick');
  assert.equal(r.scenes.length,2,'the gesture plays first');
  assert.ok(!r.card());
  assert.equal(JSON.parse(r.saved).chapterDue,5);
  if(interrupted)r=reload(r);else r.scenes[1].finish();
  cardHolds(r,5);r.finish();
  assert.equal(r.f.step,2,'the walk for the blade is still ahead');
  settled(r);
}

// Six: the sword is in hand, and the encounter waits for the card.
for(const interrupted of [false,true]){
  const f={campaign:true,edition:1,mode:'standard',step:2,age:12,dawn:{intro:1},seen:{farewell:'wrist'}};
  let r=world(f);r.use({k:'Take',forest:true});
  assert.equal(f.step,3);
  assert.ok(r.log.some(e=>e[0]==='equip'&&e[1]==='blade'));
  assert.ok(!r.env.shown);
  if(interrupted)r=reload(r);
  cardHolds(r,6);assert.ok(!r.env.shown);
  r.finish();
  assert.equal(r.env.shown,1,'the sword scene follows once');
}
console.log('chapter-flow ok');
