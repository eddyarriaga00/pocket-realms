import * as errands from '../js/eclipse/road-stories.js';
import {woodActions} from '../js/eclipse/woodland.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {companion,cottagePets,restoreTrailBonds} from '../js/eclipse/trail-life.js';
import {checkpoint} from '../js/checkpoint.js';

const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const take=name=>{
  const at=source.search(new RegExp('function '+name+'\\('));
  assert.ok(at>=0,name);
  return source.slice(at,source.indexOf('\n}',at)+2);
};

function world(){
  const bonds={dog:{adopted:true,level:1,order:'follow'},cat:{adopted:true,level:1,order:'home',name:'Moss'}};
  const near=(x,z,task='With you')=>({owner:bonds,pose:{x,z},task});
  const c={
    T:1,paused:false,traveling:false,fishing:null,boss:null,run:null,raid:null,trial:null,duel:null,HUNT:null,busy:false,
    rivals:{fighting:false},enemies:[],raidAt:()=>c.raid.at,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
    P:{x:0,y:0,stats:{trailBonds:bonds,lostForest:{}}},CH:{},ROOM:{chapter:null},G3:{indoor:false},
    r3:{nearbyPets:{dog:near(1,0)}},petKinds:['dog','cat'],near,house:{},
    sceneHandsBusy:()=>c.busy,
    USE_SOLO:new Set(['Eat','Stand','Exit']),useKey:a=>a.k+'|'+a.sub,
    nearbyActions:()=>[],chatNeighbor:()=>({k:'Chat',sub:'Elias'})
  };
  c.ROOM.view=()=>({L:{house:c.house}});
  vm.createContext(c);
  vm.runInContext(take('raidInReach')+'\n'+take('petAction')+'\n'+take('useMore'),c);
  return c;
}

{
  const c=world();
  c.raid={at:{x:261,y:0}};
  assert.equal(c.petAction().animal,'dog','a distant raid cannot hide Care');
  c.enemies.push({raid:true,x:80,y:5});
  assert.equal(c.petAction(),undefined,'a nearby attacker blocks Care');
  c.enemies.length=0;
  c.raid.at.x=25;
  assert.equal(c.petAction(),undefined,'no Care at a contested gate');
  c.raid=null;
  // Standing beside an adopted follower is enough.
  assert.equal(c.petAction().animal,'dog');
  assert.equal(c.petAction().sub,'Hound');
  // A story or Chat prompt keeps the main button; Care stacks with it.
  for(const first of [{k:'Chat',sub:'Elias',chatWith:'Elias'},{k:'Light',forest:true},{k:'Visit',visits:[]}])
    assert.equal(c.useMore(first).map(a=>a.k).join(),'Care');
  assert.equal(c.useMore({k:'Care',sub:'Hound',care:true,animal:'dog'})[0].k,'Chat');
  assert.equal(c.useMore({k:'Listen',listenBug:true}).length,0);
  assert.equal(c.useMore({k:'Ring',sequence:true}).length,0);
}
{
  const c=world();
  c.r3.nearbyPets={cat:c.near(.5,0)};
  assert.equal(c.petAction().sub,'Moss');
  assert.equal(c.petAction('dog'),undefined);
  c.r3.nearbyPets={dog:c.near(1,0),cat:c.near(.5,0)};
  assert.equal(c.petAction().animal,'cat');
  assert.equal(c.petAction('dog').animal,'dog');
  c.r3.nearbyPets={dog:c.near(2.3,0)};
  assert.equal(c.petAction(),undefined);
  c.r3.nearbyPets={dog:{owner:{},pose:{x:0,z:0}}};
  assert.equal(c.petAction(),undefined);
  c.r3.nearbyPets={dog:c.near(1,0)};
  c.P.stats.trailBonds.dog.adopted=false;
  assert.equal(c.petAction(),undefined);
}
for(const block of [
  c=>c.paused=true,c=>c.busy=true,c=>c.CH.fade=1,c=>c.CH.hunter=true,c=>c.CH.sat=true,
  c=>c.P.moving=true,c=>c.P.riding=true,c=>c.P.dead=true,c=>c.boss={},c=>c.rivals.fighting=true,
  c=>c.G3.indoor=true
]){
  const c=world();block(c);
  assert.equal(c.petAction(),undefined,String(block));
}
{
  const c=world();
  c.ROOM.chapter='keeperHome';c.G3.indoor=true;
  c.r3.nearbyPets={dog:c.near(1,0,'')};
  assert.equal(c.petAction(),undefined,'leftover trail entry');
  c.r3.nearbyPets={dog:c.near(1,0)};
  assert.equal(c.petAction().animal,'dog');
  for(const flag of ['alarm','escape','drill','choosing']){
    c.house={[flag]:true};
    assert.equal(c.petAction(),undefined,flag);
  }
  c.house={};c.r3.nearbyPets={dog:c.near(1.6,0)};
  assert.equal(c.petAction(),undefined);
  c.ROOM.chapter='washHome';
  assert.equal(c.petAction(),undefined);
}
console.log('Owned hound and cat stay reachable; priority and scene gates passed');

// Integration: the real prompt, menu and press functions over real companion and save code.
const line=start=>{
  const at=source.indexOf('\n'+start)+1;
  assert.ok(at>0,start);
  return source.slice(at,source.indexOf('\n',at));
};
const code=[
  line('let useSkip'),line('const USE_SOLO'),line('const petKinds'),line('const noStops'),
  ...['raidInReach','roadsideHands','meadowOffers','woodOffers','sceneHandsBusy','petAction','animalAction','chatNeighbor','byFurniture','useAction','useMore','nearbyActions','useLabel','useDisplayed','use'].map(take)
].join('\n');
// Every other game system reads as out of reach: its calls return nothing.
function game(env){
  for(const [,name] of code.matchAll(/(?<![.\w])([A-Za-z_]\w*)\(/g))
    if(!/^(if|for|function|return)$/.test(name)&&!(name in globalThis)&&!code.includes('function '+name+'('))
      env[name]??=()=>undefined;
  for(const [,name] of code.matchAll(/(?<![.\w])([A-Z][A-Za-z_]*)\??\./g))
    if(!['CH','ROOM','G3','P','HUNT','CUTS','BOND','CV'].includes(name)&&!(name in globalThis))
      env[name]??=new Proxy({},{get:(_,key)=>/^(inside|riding|diving|busy|on|ring|fighting)$/.test(key)?undefined:()=>undefined});
  const scope=new Proxy(env,{
    has:(_,key)=>key in env||!(key in globalThis),
    get:(target,key)=>key===Symbol.unscopables?undefined:target[key]
  });
  return new Function('scope',`with(scope){${code}\nreturn {useAction,useMore,useDisplayed,useKey}}`)(scope);
}
// A save from before this change: adopted, no new fields.
function loaded(kind){
  const bond={signal:kind==='dog'?'tap':'blink',metAt:7,level:'1',adopted:true,order:'follow'};
  const stats=JSON.parse(JSON.stringify(checkpoint({stats:{trailBonds:{[kind]:bond},lostForest:{campaign:true,step:1}}},{day:2},1,{},[]))).stats;
  restoreTrailBonds(stats,1000);
  return stats;
}
function session(kind){
  const stats=loaded(kind),log=[];
  const env={
    errands,T:1,FLOOR:1,P:{x:0,y:0,stats,inv:{},look:{}},CH:{},ROOM:{},G3:{indoor:false},clock:{day:2},
    r3:{nearbyPets:{}},walls:[],npcs:[],world:{},cars:[],
    started:true,paused:false,rivals:{fighting:false},ROOM_LABEL:{},USE_LABEL:{},
    nearbyObjects:()=>[],overlayOpen:()=>false,document:{getElementById:()=>null},
    childActive:()=>true,childBeat:()=>({kind:'walk',age:8}),childReady:()=>false,
    forestActionReady:()=>env.story,childVerb:()=>'Lead',onForestPath:()=>true,
    exploringEclipse:()=>false,inForestChapter:()=>false,winterActions:()=>[],
    openTrailPets:animal=>log.push('care '+animal),chatWith:name=>log.push('chat '+name),
    renderUsePrompt:()=>log.push('redraw'),toast:()=>{}
  };
  return {env,stats,log,...game(env)};
}
const labels=list=>list.map(a=>a.k).join();

for(const kind of ['dog','cat']){
  // Follow: the player walks away, the real companion code catches up.
  const s=session(kind),{env,stats,log}=s;
  const entry={route:['',kind],pose:{},clear:()=>true};
  const walk=(px,seconds)=>{
    for(let i=0;i<seconds*60;i++){
      Object.assign(entry.pose,{x:0,z:0});
      companion(entry,kind,px,0,true,1/60,stats.trailBonds,2);
    }
    // world3d publishes a friendly animal within 2.2 tiles.
    env.r3.nearbyPets=Math.hypot(px-entry.pose.x,entry.pose.z)<2.2&&entry.friendly?{[kind]:entry}:{};
  };
  env.P.x=6;walk(6,8);
  env.CH.el={x:7,y:0};
  assert.equal(env.r3.nearbyPets[kind],entry,'follower caught up');

  // Age 8 beside Elias: Chat stays primary, Care stacks and opens the right pet.
  let first=s.useAction();
  assert.equal(first.k,'Chat');
  let care=s.useMore(first).find(a=>a.k==='Care');
  assert.equal(care.animal,kind);
  s.useDisplayed(s.useKey(care),true);
  assert.deepEqual(log.splice(0),['care '+kind]);

  // A ready story step keeps the main button.
  env.story=true;
  first=s.useAction();
  assert.equal(first.k,'Lead');
  assert.match(labels(s.useMore(first)),/Care/);
  env.story=false;

  // Free roam with nothing else in reach.
  env.childActive=()=>false;
  first=s.useAction();
  assert.equal(first.animal,kind);
  // A prompt drawn before the pet left is rejected.
  const key=s.useKey(first);
  env.r3.nearbyPets={};
  s.useDisplayed(key);
  assert.deepEqual(log.splice(0),['redraw']);
  walk(6,1);
  // Or before a cutscene-like activity began.
  for(const flag of ['game','mark','flint','catch','fade','cutOn']){
    env.CH[flag]=true;
    s.useDisplayed(key);
    assert.ok(!log.splice(0).includes('care '+kind),flag);
    delete env.CH[flag];
  }

  // Cottage: the same save visits indoors through the real guest code.
  const house={people:[{name:'Elias',x:0,z:0}]};
  let fixture=null;
  env.ROOM={chapter:'keeperHome',view:()=>({x:0,y:0,L:{house}}),household:()=>[],action:()=>fixture};
  env.G3.indoor=true;
  const room=cottagePets(house,stats.trailBonds,1/60,false,0,0),guest=room[kind];
  Object.assign(guest.pose,{x:guest.x,z:guest.z});
  env.r3.nearbyPets={[kind]:guest};
  env.P.x=guest.x+.5;env.P.y=guest.z;
  Object.assign(house.people[0],{x:env.P.x,z:env.P.y});
  first=s.useAction();
  assert.equal(first.k,'Chat');
  assert.equal(labels(s.useMore(first)),'Care');
  fixture={k:'Look',sub:'Quilt',act:{}};
  assert.equal(s.useAction().k,'Look','standing never displaces a fixture');
  assert.equal(labels(s.useMore(fixture)),'Chat,Care');
  // Crouching asks for the pet; the replaced prompts stay in the menu.
  env.P.stance='crouch';
  first=s.useAction();
  assert.equal(first.k,'Care');
  assert.equal(labels(s.useMore(first)),'Look,Chat');
  const crouched=s.useKey(first);
  house.alarm=true;
  s.useDisplayed(crouched);
  assert.ok(!log.splice(0).includes('care '+kind));
}
console.log('Save load, follow, Elias, free roam, cottage and stale prompts passed for hound and cat');

// The cutter's patrol passes Corvin on the north bank. Talk stays in
// reach without replacing the action the player came here to use.
{
  const {env,stats,useAction,useMore}=session('dog');
  Object.assign(stats.lostForest,{away:true,mode:'standard'});
  Object.assign(env.P,{x:436,y:220,inv:{berry:3}});
  Object.assign(env,{woodActions,childActive:()=>false,onForestPath:()=>false,
    exploringEclipse:()=>true,HUNT:{busy:()=>false,held:()=>false,onRoad:()=>false}});
  env.r3.trailSpeaker='Reed cutter';
  assert.equal(useAction().woods,'demand');
  assert.equal(labels(useMore(useAction())),'Chat');
  stats.lostForest.woods={demanded:true};
  assert.equal(useAction().k,'Inspect');
  assert.equal(labels(useMore(useAction())),'Pay 2 berries,Chat');
  env.r3.nearbyPets.dog={owner:stats.trailBonds,friendly:true,route:['','dog'],pose:{x:436,z:220}};
  assert.equal(labels(useMore(useAction())),'Pay 2 berries,Care');
  env.P.stance='crouch';
  assert.equal(useAction().k,'Care');
  assert.equal(labels(useMore(useAction())),'Inspect,Pay 2 berries');
  env.r3.trailFriend=env.r3.nearbyPets.dog;
  assert.equal(labels(useMore(useAction())),'Inspect,Pay 2 berries');
  env.r3.trailFriend=null;
  stats.lostForest.woods={corvinFled:true};
  assert.equal(useAction().k,'Chat');
  env.P.stance=null;
  stats.lostForest.errands={ledger:'private'};
  assert.equal(useAction().roadStory,'ledger');
  env.P.stance='crouch';
  env.r3.trailFriend=env.r3.nearbyPets.dog;
  assert.equal(useAction().k,'Care');
  assert.ok(useMore(useAction()).some(a=>a.roadStory==='ledger'));
}
