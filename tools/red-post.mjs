import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stroke,advanceStroke,cutContact,impact} from '../js/eclipse/contact.js';
import {morningPractice,postStroke,canStrike,strikePost,humNotes} from '../js/eclipse/red-post.js';
import {practice,forestHit} from '../js/eclipse/forest.js';
import {tempo,beatPower} from '../js/eclipse/tempo.js';

const post={x:100,y:100};
const morning=()=>({campaign:true,edition:1,dawn:{},age:12,step:5,cuts:0,line:null});
const player=(d=30)=>({x:post.x-d,y:post.y,angle:0,stam:100,stats:{},moving:false});

assert.ok(morningPractice(morning()));
for(const other of [{mode:'hardcore'},{dawn:null},{step:15},{age:15},{edition:2},{cuts:3},{line:0},{done:true},{campaign:false}])
  assert.ok(!morningPractice({...morning(),...other}),JSON.stringify(other));

// Drive one tap's stroke to the end on the fixed clock.
const at_post={x:post.x-13,y:post.y};
function swing(f,s,dt=1/60){
  let note=0,at=0;
  while(!s.done){
    const before=f.cuts;
    if(advanceStroke(s,dt)){note=strikePost(s,at_post,f);at=s.age;assert.equal(s.u,cutContact[s.cut])}
    else assert.equal(f.cuts,before);
  }
  return {note,at};
}
for(const dt of [1/60,1/30]){
  const f=morning(),cuts=[],notes=[];
  for(let tap=0;tap<3;tap++){
    const s=postStroke(player(),f,post),had=f.cuts;
    assert.equal(f.cuts,had,'a tap alone counts nothing');
    assert.equal(s.step,17,'the step closes to blade reach');
    const {note,at}=swing(f,s,dt);
    assert.ok(at>=s.contact-1e-8&&at<.25,'contact lands before the next tap can start');
    cuts.push(s.cut);notes.push(humNotes[note-1]);
  }
  assert.deepEqual(cuts,[0,1,2]);
  assert.deepEqual(notes,humNotes);
  assert.equal(f.cuts,3);
}
assert.equal(postStroke(player(10),morning(),post).step,0);
assert.ok(postStroke(player(35),morning(),post).step<=36-13);

// Reload or interrupt mid wind-up, then carry on from the saved count.
let f=morning();
advanceStroke(postStroke(player(),f,post),1/60);
f=JSON.parse(JSON.stringify(f));
assert.equal(f.cuts,0);
swing(f,postStroke(player(),f,post));
f=JSON.parse(JSON.stringify(f));
assert.equal(postStroke(player(),f,post).cut,1);
// A stroke begun on another save cannot mark this one, and nothing exceeds three.
const stale=postStroke(player(),morning(),post);
assert.equal(swing(f,stale).note,0);
assert.equal(f.cuts,1);
f.cuts=2;
const a=postStroke(player(),f,post),b=postStroke(player(),f,post);
swing(f,a);assert.equal(swing(f,b).note,0);assert.equal(f.cuts,3);

// Everything below runs the game's own attack, movement and fixed-step code.
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const game=read(process.env.GAME||'../js/game.js'),audio=read('../js/audio.js'),brawl=read('../js/brawl.js');
const source=name=>game.match(new RegExp('^function '+name+'\\([^]*?^}','m'))?.[0]||'';
const line=start=>{const found=game.split('\n').find(l=>l.trim().startsWith(start));assert.ok(found,start);return found.trim().replace(/^else /,'')};
const loop=[line('if (P.lungeT > 0)'),line('if(activeStroke)tickStroke'),line('P.atkT -= dt;'),
  line('else if(rivals.fighting||P.swim'),'else '+line('else if (BRAWL.hold'),'else '+line('else if ((P.buf > 0')].join('\n');
const charge=brawl.match(/^  function cancelCharge[^\n]+\n  function hold\([^]*?^  }/m)[0];
const TS=16,spot={x:441.9*TS,y:206*TS};
const solid=(x,y)=>forestHit(x/TS,y/TS,4/TS);
function live({d=30,angle=Math.PI,forest=morning(),wep='blade',wall}={}){
  const P={x:spot.x+Math.cos(angle)*d,y:spot.y+Math.sin(angle)*d,angle:0,stam:100,moving:false,
    stats:{lostForest:forest},wep,atkCd:0,atkT:0,comboT:0,combo:0,buf:0,lungeT:0,iT:0,dashCd:0,dashBuf:0,hurtFlash:0};
  const log={taps:[],sounds:[],melee:[],saves:0},noop=()=>{},idle={fighting:false};
  const W={blade:{melee:true},bow:{bow:true}};
  let tick=0;
  const scope={beat:tempo(),beatPower,P,log,Math,Object,T:TS,FLOOR:1,time:0,duel:null,keys:{},rivals:idle,ROOM:{},G3:{},CH:{},clock:{},
    HUNT:{busy:()=>false,press:()=>false},BUS:{},CAB:{},MONO:{},WHEEL:{},BALLOON:{},PUZ:{strike:noop},PARTY:{el:()=>null},EL:{},
    defence:{answer:()=>null,take:()=>null},touches:null,fieldLinks:{reset:noop,start:()=>null},enemies:[],trail:[],
    dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),faceAngle:a=>a,
    wornSword:()=>undefined,swordPerk:()=>({}),
    fieldTiming:()=>false,fieldCombat:()=>false,inForestChapter:()=>!!P.stats.lostForest,
    practice,objective:()=>spot,winterGoal:()=>null,sealReady:()=>false,awakening:()=>false,
    morningPractice,postStroke,canStrike,strikePost,humNotes,stroke,advanceStroke,impact,
    wepId:()=>P.wep,curW:()=>W[P.wep],equip:id=>{P.wep=id},onHorse:()=>false,ride:noop,envHit:noop,
    drawBow:()=>log.sounds.push('bow'),castCharm:noop,shoot:noop,aimTarget:()=>null,spend:()=>true,
    resolveMelee:()=>log.melee.push(tick),contactFeedback:noop,twinContact:noop,
    sfx:n=>{log.sounds.push(n);if(n==='swing'||n==='swing3')log.taps.push(tick)},
    shake:noop,stop:noop,buzz:noop,burst:noop,float:(x,y,text)=>log.sounds.push('popup '+text),
    forestGoal:()=>null,renderQuest:noop,save:()=>log.saves++,cancelStrike:()=>{P.buf=0},
    blocked:(x,y)=>solid(x,y)||!!wall?.(x,y),SKATE:{},horseGround:()=>true,kitPlan:null,buildOn:false,PK:{plunge:()=>false},
    BRAWL:null,started:true,paused:false,stam:()=>P.stam,heavy:()=>log.sounds.push('heavy')};
  const api=new Function('scope',`with(scope){
    let postPress=false,activeStroke=null,fieldForm='',handBeat=0,handIndex=0,replyUntil=0,qtCache,qtT,holdAtk=false;
    let hT=0,charging=false,chK=0,pulse=0;
    const rings=()=>[];
    ${charge}
    BRAWL={hold,counter:()=>false,finisher:()=>false};
    function interruptStroke(){activeStroke=null;P.atkT=P.buf=P.lungeT=0}
    ${['attack','doAttack','tickStroke','resolvePost','morningPostInReach','move','moveStep'].map(source).join('\n')}
    return {
      tap(){attack()},
      press(v){holdAtk=v;if(v)attack()},
      step(dt){${loop}},
      get busy(){return !!activeStroke}
    };
  }`)(scope);
  function run(seconds,taps=[],during=()=>{}){
    for(let end=tick+Math.round(seconds*60);tick<end;tick++){
      if(taps.includes(tick))api.tap();
      during(tick,api);
      api.step(1/60);
    }
    return log;
  }
  return {P,forest,log,api,run};
}

const cadence={quick:[0,4,8],delayed:[0,60,120],steady:[0,18,36]};
const accepted=Object.fromEntries(Object.entries(cadence).map(([k,taps])=>[k,live().run(3,taps).taps]));
console.log('accepted tap ticks',JSON.stringify(accepted));
assert.deepEqual(accepted,{quick:[0,15],delayed:[0,60,120],steady:[0,18,36]});
for(const [name,cuts] of [['quick',2],['delayed',3],['steady',3]]){
  const g=live();g.run(3,cadence[name]);
  assert.equal(g.forest.cuts,cuts,name);
  assert.equal(g.log.saves,cuts);
  assert.ok(!g.log.sounds.some(s=>s.startsWith('popup')||s==='strawHit'));
  assert.deepEqual(g.log.sounds.filter(s=>s.startsWith('lily')),humNotes.slice(0,cuts));
}
// Holding gives one cut. Releasing must not start a heavy attack.
{
  const g=live();
  g.run(2,[],(t,api)=>{if(t===0)api.press(true)});
  assert.equal(g.forest.cuts,1);
  assert.equal(g.log.taps.length,1);
  g.api.press(false);g.run(.7);
  assert.ok(!g.log.sounds.includes('heavy'));
}
// A held button away from the morning post, or in the saddle, still repeats.
for(const setup of [g=>{g.forest.step=15},g=>{g.P.riding=true}]){
  const g=live();setup(g);
  g.run(.4,[],(t,api)=>{if(t===0)api.press(true)});
  assert.equal(g.log.taps.length,2);
}
// Reach: the same 2.25 tiles as before, and every approach to the solid post lands.
assert.equal(live({d:35.9}).run(.5,[0]).saves,1);
assert.equal(live({d:36}).run(.5,[0]).saves,0);
let approaches=0;
for(let a=0;a<72;a++)for(const d of [13,18,24,30,35.9]){
  const g=live({d,angle:a*Math.PI/36});
  if(solid(g.P.x,g.P.y))continue;
  assert.equal(g.run(.5,[0]).saves,1,`angle ${a*5}, distance ${d}`);
  approaches++;
}
// Blocked step, walking away, skip, detour and another save: no mark and no blow.
const cases={
  blocked:{wall:x=>x>spot.x-27},
  walked:{change:g=>{g.P.x-=30}},
  skip:{change:g=>{g.forest.cuts=3}},
  story:{change:g=>{g.forest.line=0}},
  detour:{change:g=>{g.forest.away=true}},
  reload:{change:g=>{g.P.stats.lostForest=morning()}},
  dash:{change:g=>{g.P.dashT=.1}},
};
for(const [name,c] of Object.entries(cases)){
  const g=live({wall:c.wall});
  g.run(1,[0],t=>{if(t===2)c.change?.(g)});
  assert.equal(g.log.saves,0,name);
  assert.deepEqual(g.log.melee,[],name);
  assert.ok(!g.log.sounds.includes('postBite'),name);
}
// Classic has no campaign record; Hardcore keeps its instant cut.
{
  const c=live({forest:null});c.run(1,[0]);
  assert.deepEqual([c.log.melee,c.log.saves],[[0],0]);
  const h=live({forest:{...morning(),mode:'hardcore'}});h.run(1,[0]);
  assert.equal(h.forest.cuts,1);
  assert.deepEqual(h.log.melee,[0]);
  assert.ok(h.log.sounds.includes('popup ✦ 1'));
}
// Both contact sounds start with no scheduled lead.
assert.match(audio,/postBite:\(\)=>\{\n\s+noise\(\{f:/);
assert.doesNotMatch(audio.match(/^function lilyNote[^]*?^}/m)[0],/\bat:/);
console.log(`Red post: timing, cadence, holding, ${approaches} approaches, interruptions and isolation passed`);
