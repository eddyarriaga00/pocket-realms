// Beds and yard furniture: solid, reachable and never a trap. node tools/furniture.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {register} from 'node:module';
import * as rogues from '../js/eclipse/villains.js';
import * as F from '../js/furniture.js';
import {objectHit,partsHit} from '../js/footprints.js';
import {woodPaths,woodBounds,woodSolid} from '../js/eclipse/woodland-layout.js';
import {walkPoint} from '../js/eclipse/meadow-layout.js';
import {CHILD,ROADSIDE} from '../js/eclipse/childhood.js';
import {woodWorld,woodActions} from '../js/eclipse/woodland.js';
import {restScene,sleepingPlace,ease as restEase,restLength} from '../js/eclipse/rest.js';
import {untilDawn} from '../js/eclipse/calendar.js';
import {encodeFloor,decodeFloor} from '../js/checkpoint.js';
import {placedNearby,holdsItems,spot,repack,unpackFuel,placedBefore} from '../js/camp-kit.js';

const T=16,src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const slice=(from,to)=>{const a=src.indexOf(from),b=src.indexOf(to,a);assert.ok(a>=0&&b>a,from);return src.slice(a,b)};
function game(extra={}){
  const beds=[],toasts=[];
  const c={...F,T,N:2048,FLOOR:1,classic:null,buildOn:false,boss:null,bed:null,walls:[],trailBeds:[],beds,toasts,
    clock:{night:false},P:{x:0,y:0,stats:{lostForest:{campaign:true,mode:'standard',step:1,seen:{}}}},
    rivals:{},HUNT:null,roadsideHands:()=>true,woodOffers:()=>[],path:true,G3:{indoor:false},traveling:false,BUS:{},CAB:{},MONO:{},BALLOON:{},WHEEL:{},
    onForestPath:()=>c.path,inWard:()=>false,
    nearObjects:(x,y,r,fn)=>beds.forEach(fn),...extra};
  vm.createContext(c);
  vm.runInContext(slice('function furnitureAction(','function beginKit(')+
    slice('function outdoorBunk(','function sleepToDawn('),c);
  return c;
}
const cots=F.TRAIL_COTS.map(([x,z,trail])=>({x:x*T,y:z*T,type:'bed',trail}));
const roll={x:100,y:100,type:'bed'},built={x:12*T+8,y:5*T+12,type:'furn',piece:'hbed'};

// Footprints follow the renderer: camp gear on its point, built pieces on the tile's middle.
assert.deepEqual(F.bedBox(built,T),{x:12.5*T,y:5.5*T,hw:.56*T,hh:1.06*T});
for(const o of [...cots,roll,built]){
  const b=F.bedBox(o,T);
  assert.ok(F.bedHit(o,b.x,b.y,4,T),'middle is solid');
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const x=b.x+dx*(b.hw+4.5),y=b.y+dy*(b.hh+4.5);
    assert.ok(!F.bedHit(o,x,y,4,T),'clear beside and past the ends');
    assert.ok(F.bedGap(o,x,y,T)<F.BED_REACH,'usable from every side');
  }
}

{ // By day and on the story walk a bed answers, at night outdoors it offers sleep.
  const c=game();c.beds.push(cots[0]);c.trailBeds.push(cots[0]);
  c.P.x=cots[0].x+13;c.P.y=cots[0].y;
  assert.equal(c.furnitureAction().sub,'Woodpile cot');
  assert.equal(c.furnitureAction().cot,cots[0]);
  assert.equal(c.outdoorBunk(),undefined,'no sleeping through the story');
  c.path=false;
  assert.equal(c.furnitureAction().k,'Rest');
  assert.equal(c.outdoorBunk(),cots[0]);
  c.P.stats.lostForest.mode='hardcore';
  assert.equal(c.outdoorBunk(),undefined);
  assert.equal(c.furnitureAction().k,'Check');
  c.P.x+=240;assert.equal(c.furnitureAction(),undefined);
  c.classic={};c.P.x-=240;assert.equal(c.furnitureAction(),undefined,'Classic is unchanged');
}

{ // The screenshot's neighbours answer from open ground beside them.
  const c=game();
  const by=name=>{const b=woodBounds.find(b=>b.name===name);return [b.x+(name==="block"?.3:0),b.z+b.d+.4]};
  for(const [name,label] of [['rack','Supply rack'],['block','Chopping block'],['herbs','Herb bed']]){
    const [x,z]=by(name);
    assert.ok(woodSolid(x,z-.5,.1),name+' is solid');
    assert.ok(!woodSolid(x,z,.24),name+' has standing room');
    c.P.x=x*T;c.P.y=z*T;
    assert.equal(c.furnitureAction()?.sub,label);
  }
  assert.ok(F.fixtureSolid(c.P.stats.lostForest,443,207.6,.25),'woodpile is solid');
}

{ // Scripted paths stay clear of everything newly solid.
  const hit=(x,z)=>cots.some(o=>F.bedHit(o,x*T,z*T,4,T))||F.fixtureSolid({campaign:true},x,z,.25)||woodSolid(x,z,.25);
  for(const path of woodPaths)for(let i=0;i<=96;i++)assert.ok(!hit(...walkPoint(path,i/96)),'worn path');
  const walk=(a,b,label)=>{for(let i=0;i<=200;i++)assert.ok(!hit(a[0]+(b[0]-a[0])*i/200,a[1]+(b[1]-a[1])*i/200),label)};
  for(const beat of CHILD){
    for(const p of [beat.to,beat.eliasTo,beat.elias,...(beat.pts||[])])
      if(p)assert.ok(!hit(p[0],p[1]),beat.title+' '+p.slice(0,2));
    if(beat.elias&&beat.eliasTo)walk(beat.elias,beat.eliasTo,beat.title+' Elias');
  }
}

{ // A save inside a cot steps out, and movement gets round both ends.
  const c={P:{x:cots[0].x,y:cots[0].y},Math};
  c.blocked=(x,y,r)=>F.bedHit(cots[0],x,y,r,T);
  vm.createContext(c);vm.runInContext(slice('function unstick()','\n'),c);
  assert.equal(c.unstick(),true);
  assert.ok(!c.blocked(c.P.x,c.P.y,4));
  const b=F.bedBox(cots[0],T);
  for(let x=b.x-b.hw-8;x<=b.x+b.hw+8;x++)for(const s of [-1,1])assert.ok(!c.blocked(x,b.y+s*(b.hh+5),4));
}

// The shipped collision, prompt, press, placement, wake and sleep code.
const take=name=>{
  const a=src.search(new RegExp('\\nfunction '+name+'\\('))+1;assert.ok(a>0,name);
  const eol=src.indexOf('\n',a),first=src.slice(a,eol);
  return /\}\s*(\/\/.*)?$/.test(first)?first:src.slice(a,src.indexOf('\n}',a)+2);
};
const line=start=>{const a=src.indexOf('\n'+start)+1;assert.ok(a>0,start);return src.slice(a,src.indexOf('\n',a))};
const names=['nearObjects','blocked','move','moveStep','unstick','recoverStoryPosition','raidInReach','roadsideHands','meadowOffers','woodOffers',
  'sceneHandsBusy','rogueHands','rogueOffer','petAction','animalAction','chatNeighbor','byFurniture','furnitureAction','campReady','outdoorBunk','bunkPrompt',
  'useFurniture','restDanger','sleepToDawn','beginRest','restFrame','returnHome','useAction','useMore','nearbyActions','useLabel','use',
  'turnedPiece','propHit','pickupSpots','pickUpKit','campTarget','confirmKit','buildPlace','byDoor','mkPiece'];
const code=[line('let useSkip'),line('const USE_SOLO'),line('const petKinds'),line('const noStops'),line('const LOW'),
  line('const homeBed'),line('const kindOf'),line('const pieceAt'),...names.map(take)].join('\n');
function session(){
  const objects=[],toasts=[],none=()=>undefined;
  const el={classList:{add:none,remove:none},style:{setProperty:none,removeProperty:none},focus:none,blur:none};
  const env={...F,objectHit,partsHit,rogues,BRAWL:{gang:null},woodActions,woodSolid,woodWorld,restScene,sleepingPlace,restEase,restLength,untilDawn,
    errands:{roadOffers:none},T,N:512,FLOOR:1,classic:null,P:{x:0,y:0,hp:10,maxHp:100,warm:5,inv:{wood:99,hide:99},stats:{walls:0,lostForest:{campaign:true,mode:'standard',away:true,step:5,seen:{}}}},
    CH:{},ROOM:{},G3:{indoor:false},HOME:{view:none},clock:{night:false,day:2},rivals:{fighting:false},r3:{nearbyPets:{}},
    walls:[],fires:[],rings:[],trailBeds:[],npcs:[],enemies:[],cars:[],bed:null,boss:null,sleeping:false,buildOn:false,buildPiece:'hbed',kitPlan:null,
    started:true,paused:false,STUDIO:false,SET:{},ROOM_LABEL:{},USE_LABEL:{},SPIRE:{},WB:{},bridgeSet:new Set(),ice:new Set(),
    world:{add:o=>objects.push(o),tileAt:()=>0,spawn:{x:0,y:0},
      grid:new Proxy({},{get:(_,k)=>objects.filter(o=>Math.floor(o.x/T)+512*Math.floor(o.y/T)===+k)})},
    PIECES:[{k:'hbed',cost:{}}],cityPoles:()=>[],solidTile:()=>false,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
    childActive:()=>false,onForestPath:()=>env.path,nightRules:()=>true,exploringEclipse:()=>true,forestActionReady:()=>env.story,
    passage:()=>({id:'snag',verb:'Listen'}),trail:[],storyTargets:{snag:'Child'},winterActions:()=>[],useOk:null,
    packed:id=>env.P.stats.campKit?.[id]||0,pack:(id,n=1)=>{(env.P.stats.campKit||={})[id]=env.packed(id)+n},
    placedNearby,holdsItems,spot,repack,unpackFuel,placedBefore,buildOk:()=>env.target,
    toast:m=>toasts.push(m),$:()=>el,document:{body:{classList:el.classList},getElementById:none},addEventListener:none};
  for(const [,name] of code.matchAll(/(?<![.\w$])([A-Za-z_]\w*)\(/g))
    if(!/^(if|for|function|return|while|switch|catch)$/.test(name)&&!(name in globalThis)&&!code.includes('function '+name+'('))env[name]??=none;
  for(const [,name] of code.matchAll(/(?<![.\w$])([A-Z][A-Za-z_]*)\??\./g))
    if(!(name in env)&&!['HUNT','CUTS','BOND','CV'].includes(name)&&!(name in globalThis))
      env[name]=new Proxy({},{get:(_,k)=>/^(inside|riding|diving|busy|on|ring|fighting|fight|car)$/.test(k)?undefined:none});
  const scope=new Proxy(env,{has:(_,k)=>k in env||!(k in globalThis),get:(t,k)=>k===Symbol.unscopables?undefined:t[k]});
  const api=new Function('scope',`with(scope){${code}\nreturn {${names},homeBed}}`)(scope);
  return {env,toasts,objects,...api};
}
const cotAt=(s,i=0)=>{const [x,z,trail]=F.TRAIL_COTS[i],o={x:x*T,y:z*T,type:'bed',trail,solid:false,r:0};s.env.trailBeds.push(o);s.env.world.add(o);return o};

// The same movement and save recovery apply to roadside stands.
for(const v of rogues.villains){
  const s=session(),P=s.env.P,x=(v.x+rogues.propX)*T,y=(v.z+rogues.propZ)*T;
  P.x=x;P.y=y+T;s.move(P,0,-2*T);
  assert.ok(P.y>y&&!s.blocked(P.x,P.y,4),v.name+' dash');
  P.x=x;P.y=y;
  assert.ok(s.recoverStoryPosition(P.stats.lostForest));
  assert.ok(Math.hypot(P.x-x,P.y-y)<T&&!s.blocked(P.x,P.y,4));
  s.env.classic=true;
  assert.ok(!s.blocked(x,y,4));
}

{ // Walking and dashing stop at the frame; a save inside it gets out.
  const s=session(),o=cotAt(s),b=F.bedBox(o,T),P=s.env.P;
  P.x=b.x-60;P.y=b.y;s.move(P,120,0);
  assert.ok(P.x<b.x-b.hw&&P.x>b.x-b.hw-9,'one long dash step cannot cross the cot');
  P.x=b.x-60;P.y=b.y+b.hh+5;s.move(P,120,0);assert.equal(P.x,b.x+60,'round the foot');
  P.x=o.x;P.y=o.y;
  assert.ok(s.recoverStoryPosition(P.stats.lostForest));
  assert.ok(!s.blocked(P.x,P.y,4)&&s.env.dist(P,o)<2*T,'legacy player stays beside the cot');
  const [px,pz]=ROADSIDE.herbs;assert.ok(s.blocked(px*T,pz*T,4),'planter');
  s.env.classic={};assert.ok(!s.blocked(o.x,o.y,4),'Classic keeps walk-through beds');
}
{ // Built bed and bedroll survive a save, wake beside the frame and can be re-placed.
  const saved=decodeFloor(JSON.parse(JSON.stringify(encodeFloor([],[{x:built.x,y:built.y,piece:'hbed'}],roll,null))));
  const s=session(),P=s.env.P;
  for(const {x,y,piece} of saved.walls)s.mkPiece(x,y,piece);
  s.env.bed=saved.bed;s.env.world.add(saved.bed);
  for(const o of [s.env.walls[0],saved.bed]){const b=F.bedBox(o,T);assert.ok(s.blocked(b.x,b.y,4),'restored bed is solid')}
  for(const home of ['built','roll']){
    if(home==='roll')s.env.walls[0].gone=true;
    const at=s.returnHome();
    assert.ok(at.bed&&!s.blocked(at.x,at.y,4),'wakes clear of the '+home);
  }
  P.x=saved.bed.x+14;P.y=saved.bed.y+4;
  s.pickUpKit('bed',spot(saved.bed));
  assert.equal(s.env.bed,null);assert.ok(!s.blocked(saved.bed.x,saved.bed.y,4),'picked up bed leaves nothing solid');
  s.env.kitPlan='bed';s.env.target={x:P.x,y:P.y+12};s.confirmKit();
  assert.ok(!s.blocked(P.x,P.y,4),'placing a bedroll does not trap you');
  P.x=300;P.y=300;s.env.target={tx:18,ty:19,x:18*T+8,y:19*T+12};s.buildPlace();
  assert.ok(!s.blocked(P.x,P.y,4),'building a bed does not trap you');
}
{ // Quest first. A short rest preserves the story hour. Night sleep heals.
  const s=session(),o=cotAt(s),P=s.env.P;P.x=o.x+13;P.y=o.y;
  s.env.story=true;
  const first=s.useAction();
  assert.equal(first.forest,true,'quest action keeps the button');
  assert.ok(!s.useMore(first).some(a=>a.prop),'a ready quest step stays uncluttered');
  s.env.story=false;s.env.path=true;
  const rest=s.useAction();assert.equal(rest.k,'Rest');
  s.env.clock.night=true;
  s.use(rest);assert.ok(s.env.sleeping.brief);
  s.restFrame(0,true);
  assert.deepEqual([P.hp,P.warm,P.stam,s.env.clock.day,s.env.clock.night],[10,100,100,2,true]);
  assert.equal(P.stats.restXP,undefined);
  s.env.path=false;s.env.clock.night=false;
  assert.equal(s.useAction().sub,'Woodpile cot');
  s.env.clock.night=true;
  const sleep=s.useAction();assert.equal(sleep.k,'Sleep');
  s.use(sleep);assert.ok(s.env.sleeping,'sleep animation runs');
  for(let i=0;i<100&&s.env.sleeping;i++)s.restFrame(.1);
  assert.deepEqual([P.hp,P.warm],[100,100]);
}
{ // The closer of a bed and a fixture answers.
  const s=session(),herbs=woodBounds.find(b=>b.name==='herbs'),P=s.env.P;
  P.x=herbs.x*T;P.y=(herbs.z+herbs.d)*T+3;
  s.env.bed={x:P.x,y:P.y+F.BED.roll.hl*T+8,type:'bed'};s.env.world.add(s.env.bed);
  assert.equal(s.furnitureAction().sub,'Herb bed');
  P.y+=4;assert.equal(s.furnitureAction().sub,'Bedroll');
}

{ // Crossing the smaller end of a restored roll must not send an old save to the gate.
  const s=session(),P=s.env.P;
  s.env.bed=roll;s.env.world.add(roll);P.x=roll.x;P.y=roll.y+14;
  assert.ok(s.recoverStoryPosition(P.stats.lostForest));
  assert.ok(!s.blocked(P.x,P.y,4)&&s.env.dist(P,roll)<2*T);
}
{ // A saved sprig makes exactly one tonic. Both planters share the limit.
  const s=session(),P=s.env.P,earned=[];
  s.env.give=(id,n)=>earned.push([id,n]);
  const at=(x,z)=>{P.x=x*T;P.y=z*T;return s.furnitureAction()};
  const pick=at(432.61,206.12);
  assert.equal(pick.k,'Pick');
  at(437.74,204.25);s.use(pick);assert.equal(P.stats.yard,undefined,'stale tap');
  s.use(at(432.61,206.12));s.use(pick);
  P.stats.yard=JSON.parse(JSON.stringify(P.stats.yard));
  assert.equal(at(438.59,206.64).k,'Check');
  const brew=at(437.74,204.25);assert.equal(brew.k,'Brew');
  s.use(brew);s.use(brew);assert.deepEqual(earned,[['tonic',1]]);
  assert.equal(at(438.59,206.64).k,'Check');
  s.env.clock.day++;
  assert.equal(at(438.59,206.64).k,'Pick');
  const split=at(434.4,206.22);s.use(split);s.use(split);
  assert.deepEqual(earned,[['tonic',1],['wood',1]]);
}
for(const [piece,action] of [['chair','Sit'],['table','Craft'],['bench','Craft'],['shelf','Read']]){
  const s=session(),P=s.env.P;
  s.env.fieldRecipes=()=>[{}];
  const o=s.mkPiece(328,332,piece),b=F.surfaceBox(o,T);
  P.x=b.x;P.y=b.y+b.hh+5;
  assert.ok(s.blocked(b.x,b.y,4)&&!s.blocked(P.x,P.y,4),piece);
  assert.equal(s.furnitureAction().k,action);
  o.gone=true;assert.equal(s.furnitureAction(),undefined);
}
{ // The drawn frame matches the solid one, through the renderer's own placement code.
  const vendor=new URL('../js/vendor/',import.meta.url).href;
  register('data:text/javascript,'+encodeURIComponent(`
  export async function resolve(s,c,n){
    if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
    if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
    return n(s,c);
  }
  export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
  globalThis.self=globalThis.window=globalThis;globalThis.location={search:''};
  const ink=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:ink,apply:()=>ink,set:()=>true});
  globalThis.document={createElement:()=>({getContext:()=>ink}),createElementNS:()=>({addEventListener(){}})};
  const THREE=await import('three');
  console.warn=()=>{}; // scenery packs cannot fetch here
  THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
  const {buildStruct}=await import('../js/r3d/props.js');
  const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
  const cut=(a,b)=>{const i=world.indexOf(a),j=world.indexOf(b,i);assert.ok(i>=0&&j>i,a);return world.slice(i,j)};
  const attach=new Function('buildStruct','G','TS','gy','hRaw','WL','props','tileMap','structs',
    'let built=0;\n'+cut('  const HAND = {','\n')+'\n'+cut('  function attachStruct(','  function warmStructs(')+'return attachStruct')(
    buildStruct,{},T,()=>0,()=>0,0,new Map(),new Map(),{mount(){}});
  for(const o of [...cots,roll,built]){
    const m=attach(o,'k');m.updateMatrixWorld(true);
    const drawn=new THREE.Box3().setFromObject(m),solid=F.bedBox(o,T);
    // Slack covers the lantern shade, which overhangs the headboard.
    for(const [got,want] of [[drawn.min.x,(solid.x-solid.hw)/T],[drawn.max.x,(solid.x+solid.hw)/T],
      [drawn.min.z,(solid.y-solid.hh)/T],[drawn.max.z,(solid.y+solid.hh)/T]])
      assert.ok(Math.abs(got-want)<.1,`${o.trail||o.piece||'roll'} drawn ${got} solid ${want}`);
  }
}

// Crouching swaps Care and Face/Talk without losing either action.
for(const kind of ['dog','cat']){
  const s=session(),{P,r3}=s.env;
  P.x=440.5*T;P.y=263.36*T;
  const owner=P.stats.trailBonds={[kind]:{level:2,adopted:true,name:'Rowan'}};
  for(const verb of ['Face','Talk']){
    if(verb==='Talk')P.stats.lostForest.villains={lantern:{end:'mended',day:1}};
    P.stance='crouch';
    delete r3.nearbyPets[kind];
    assert.equal(s.useAction().k,verb);
    r3.nearbyPets[kind]={owner,pose:{x:440,z:263},route:[0,kind]};
    const care=s.useAction();
    assert.equal(care.k,'Care');
    const encounter=s.useMore(care)[0];
    assert.equal(encounter.k,verb);
    assert.equal(encounter.villain,'lantern');
    P.stance=null;
    const first=s.useAction();
    assert.equal(first.k,verb);
    assert.ok(s.useMore(first).some(a=>a.k==='Care'&&a.animal===kind));
  }
}

{ // A dog arriving during the approach must not turn Sit into Care.
  const s=session(),{P,r3}=s.env;
  P.x=440.5*T;P.y=232.08*T;
  s.mkPiece(P.x,231.5*T,'chair');
  assert.equal(s.useAction().k,'Sit');
  const owner=P.stats.trailBonds={dog:{level:2,adopted:true,name:'Rowan'}};
  r3.nearbyPets.dog={owner,pose:{x:440,z:232},route:[0,'dog']};
  for(const trail of [null,r3.nearbyPets.dog]){
    r3.trailFriend=trail;
    const first=s.useAction();
    assert.equal(first.k,'Sit');
    assert.ok(s.useMore(first).some(a=>a.k==='Care'&&a.animal==='dog'));
    P.stance='crouch';assert.equal(s.useAction().k,'Care');P.stance=null;
  }
  s.use(s.useAction());assert.ok(P.sit?.chair);
  assert.equal(s.useAction().k,"Stand");s.use(s.useAction());assert.ok(!P.sit);
}
{ // Building and removing turn neighbouring fences, without trapping anyone.
  const at=(tx,ty)=>[tx*T+8,ty*T+8];
  const yard=()=>{
    const s=session(),P=s.env.P;
    s.env.PIECES=[{k:'fence',cost:{}},{k:'wall',cost:{}}];
    for(const [tx,ty] of [[5,5],[6,5],[5,6]])s.mkPiece(...at(tx,ty),'fence');
    s.env.buildPiece='remove';s.env.target={tx:6,ty:5,x:6*T+8,y:5*T+8};
    [P.x,P.y]=[5*T+8,5*T+2];
    assert.ok(!s.blocked(P.x,P.y,4),'clear of the east-west rail');
    return s;
  };
  let s=yard();s.buildPlace();
  assert.equal(s.env.walls.length,2);
  assert.ok(!s.blocked(s.env.P.x,s.env.P.y,4)&&Math.hypot(s.env.P.x-88,s.env.P.y-82)<T,'stepped off the turned rail');

  s=yard();
  const side=s.env.walls[1];side.type='wall';side.piece='wall';
  s.env.campReady=()=>true;s.pickUpKit('wall',spot(side));
  assert.ok(side.gone&&!s.blocked(s.env.P.x,s.env.P.y,4),'packing a wall turns the nearby rail');

  s=yard(); // the 401st piece evicts the oldest, here the east neighbour
  const [first,east,north]=s.env.walls;s.env.walls.splice(0,3,east,first,north);
  for(let i=0;i<397;i++)s.mkPiece(...at(20+i%20,20+(i/20|0)),'wall');
  s.env.buildPiece='wall';s.env.target={tx:60,ty:60,x:60*T+8,y:60*T+8};s.buildPlace();
  assert.ok(east.gone);assert.ok(!s.blocked(s.env.P.x,s.env.P.y,4),'eviction');

  s=yard();s.env.world.tileAt=()=>0;s.env.solidTile=()=>true;s.env.P.swim=true;
  s.env.target={tx:5,ty:6,x:5*T+8,y:6*T+8};
  const before=[s.env.P.x,s.env.P.y];s.buildPlace();
  assert.deepEqual([s.env.P.x,s.env.P.y],before,'a swimmer is not sent ashore');
}
for(const stats of [{},{lostForest:{campaign:true,mode:'hardcore',away:true,step:5,seen:{}}}]){
  // Saved pieces and position go through the save format, then the load recovery.
  const data=JSON.parse(JSON.stringify(encodeFloor([],[{x:88,y:88,piece:'wall'},{x:152,y:88,piece:'furnace'}],null,null)));
  for(const x of [88+11,152]){
    const s=session(),P=s.env.P;P.stats={walls:0,...stats};
    for(const w of decodeFloor(data).walls)s.mkPiece(w.x,w.y,w.piece);
    [P.x,P.y]=[x,88];
    assert.ok(s.blocked(P.x,P.y,4));
    assert.ok(s.recoverStoryPosition(P.stats.lostForest),'recovers in place');
    assert.ok(!s.blocked(P.x,P.y,4)&&Math.hypot(P.x-x,P.y-88)<2*T);
  }
}
{ // The wider basin: solid and recoverable, while Classic keeps the old footprint.
  const s=session(),P=s.env.P,well={type:'well',fountain:true,x:200,y:200,r:18,solid:true};
  s.env.world.add(well);P.x=200;P.y=222;
  assert.ok(s.blocked(P.x,P.y,4));
  assert.ok(s.recoverStoryPosition(P.stats.lostForest)&&!s.blocked(P.x,P.y,4));
  s.env.classic=true;
  assert.ok(!s.blocked(200,222,4),'Classic fountain unchanged');
}
for(const name of ['door','fgate']){
  const s=session(),P=s.env.P;P.x=P.y=88;
  const data=encodeFloor([],[{x:88,y:88,piece:name}],null,null);
  for(const w of decodeFloor(data).walls)s.mkPiece(w.x,w.y,w.piece);
  assert.ok(s.env.walls[0].open&&!s.blocked(88,88,4),'load in doorway before first frame');
  assert.ok(s.blocked(81,88,4)&&s.blocked(95,88,4),'jambs remain solid');
}
// Each landmark still has open ground within its prompt's reach on every side.
for(const [type,r,reach] of [['gate',10,28],['qboard',7,30],['bell',7,24],['shrine',8,44]])
  for(const stats of [{},{lostForest:{campaign:true,mode:'standard',away:true,step:5,seen:{}}}]){
    const s=session();s.env.P.stats=stats;
    s.env.world.add({type,x:200,y:200,r,solid:true});
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])
      assert.ok(Array.from({length:reach},(_,d)=>d).some(d=>!s.blocked(200+dx*d,200+dy*d,4)),type+' '+dx+','+dy);
  }
console.log('furniture: ok');
// "Ring" is also used by yard chimes and winter lessons. Only bell
// actions have world coordinates for the floating boss prompt.
{
  const drawBell = slice('const ua = useAction();','// Pack in projected space');
  for (const action of [F.yardOffer('chimes',{},1),{k:'Ring',winter:true},{k:'Ring',bell:{x:31,y:7}}]) {
    const labels=[];
    vm.runInNewContext(drawBell,{useAction:()=>action,vigilEntry:()=>null,toS:(x,y)=>[x,y],label:(x,y)=>labels.push([x,y])});
    assert.deepEqual(labels,action.bell?[[31,7]]:[]);
  }
}

{ // An old save at either end of a supply run gets a nearby clear spot.
  for(const [x,z] of [[383,220.7],[383,231.3],[408,127.7],[408,140.3]]){
    const s=session(),P=s.env.P;
    Object.assign(P.stats.lostForest,{step:5,away:true});
    P.x=x*T;P.y=z*T;
    assert.ok(s.blocked(P.x,P.y,4));
    assert.ok(s.recoverStoryPosition(P.stats.lostForest));
    assert.ok(!s.blocked(P.x,P.y,4));
    assert.ok(Math.hypot(P.x-x*T,P.y-z*T)<2*T);
    assert(!F.standSolid({campaign:true,step:3},x,z,.25),'no stands during the escape');
    assert(!F.standSolid({},x,z,.25),'no stands in Classic');
  }
}
