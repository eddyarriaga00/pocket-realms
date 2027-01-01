import {threshold} from '../js/eclipse/fourth.js';
import {objective} from '../js/eclipse/forest.js';
import * as charter from '../js/eclipse/charters.js';
import {honours,earned,standing,reputation,houses} from '../js/eclipse/standing.js';
import {signals} from '../js/eclipse/trail-life.js';
import {wornArmour} from '../js/eclipse/armour.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {parentArrive,parentLeave,routHunter,keeperPockets,supperPages,homeHint,postCall,bannerMemory,cricketGreeting,freedSpot,cricketCall,lastEvening,lanternStart,lanternPace,followRide,KUMO_RAIL,MARE,BRIDGE, underBridgeCover, chaseMarker, CHILD, prepareChild, childGoal, homecoming, hunterPace, echoSeconds} from '../js/eclipse/childhood.js';

const ride = CHILD.findIndex(b => b.ride);
// The keeper must not wait behind a player who beat him to either
// end of the lantern walk, even with an old save or a stale wait flag.
for(const b of CHILD.filter(b=>b.lantern&&b.eliasTo)){
  const [x,y]=b.to,[u,v]=b.eliasTo;
  const start=lanternStart(b,...b.elias);
  assert.equal(lanternPace(b,start,x,y,true),'catch');
  assert.equal(lanternPace(b,start,...b.elias,true),'walk');
  assert.equal(lanternPace(b,start,460,220,false),'wait');
  const restored=lanternStart(b,x,y);
  assert.deepEqual(restored,{x:u,y:v});
  assert.equal(lanternPace(b,restored,x,y,true),'there');
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,px=x+.99*b.r*Math.cos(a),py=y+.99*b.r*Math.sin(a);
    assert.equal(lanternPace(b,start,px,py,true),'catch');
    assert.deepEqual(lanternStart(b,px,py),restored);
  }
}
const hints = CHILD[ride].pts.map(([x,y], i) => {
  const g = childGoal({child:{beat:ride,i}});
  assert.deepEqual([g.x,g.y], [16*x,16*y]);
  assert.ok(g.hint.length < 80);
  return g.hint;
});
assert.equal(new Set(hints).size, 4);
assert.match(hints.at(-1), /west/);

// Answers stay short enough for a phone and apart from one another.
for(const b of CHILD.filter(b=>b.choices||b.shore)){
  const labels=(b.choices||b.shore.choices).map(c=>c[1]);
  assert.equal(new Set(labels).size,labels.length);
  for(const label of labels)assert.ok(label.length<=45,label);
}
const label=(key,value)=>CHILD.find(b=>b.key===key).choices.find(c=>c[0]===value)[1];
assert.match(label('mark','why'),/measure/);
assert.match(label('tin','mother'),/Mother saw the lamp/);
assert.match(CHILD[ride].shore.choices[0][1],/ferry/);
// The catch warning names the cue the meadow really shows.
const bugs=CHILD.find(b=>b.bugs);
assert.match(bugs.steps[1],/dots turn pink/);
for(const step of bugs.steps)assert.ok(step.length<80,step);

// Remembered and uninterrupted crossings must converge on the same marks.
for(const hz of [20,30,60,120]){
  const step=1/hz,parents=CHILD.find(b=>b.cast).cast.map(([who,x0,y0])=>({who,x0,y0,run:0}));
  for(const q of parents){
    parentArrive(q,0);
    assert.ok(q.x>q.x0);
    for(let i=0;i<3*hz&&q.run!=null;i++){
      const before=q.x;
      parentArrive(q,step);
      assert.ok(q.x<=before&&q.x>=q.x0);
    }
    assert.deepEqual([q.x,q.y,q.run],[q.x0,q.y0,undefined]);
    for(let i=0;i<hz*.6;i++)parentLeave(q,step,false);
  }
  assert.equal(parents[0].x,parents[0].x0);
  assert.ok(parents[1].x>parents[1].x0);
  const h={x:3,y:4,fade:1},from={x:0,y:0};
  for(let i=1;i<=hz*1.5;i++){
    const before=h.fade;
    assert.equal(routHunter(h,from,i/hz,step,1),i===hz*1.5);
    assert.ok(h.fade<=before&&h.fade>=0);
  }
  assert.equal(h.fade,0);
  assert.ok(Math.hypot(h.x,h.y)>7.9);
}

const ending = CHILD.find(b => b.returnHome);
for (const [tin, shot] of [['tin','bell'], ['mother','home']]) {
  const pages = homecoming(ending, {said:{tin}});
  assert.equal(pages[1][0], shot);
  assert.equal(pages.at(-1), ending.lines.at(-1));
}
assert.equal(homecoming(ending, {}), ending.lines);
// Optional replies change the page number. The action must follow the
// actual answer, even on a save missing every earlier question.
const recallActions=said=>homecoming(ending,{said}).slice(1,-1).map(row=>row[3]);
assert.deepEqual(recallActions({shore:'boat'}),['dots']);
// Only Shino trades the spoken question for a point.
for(let hero=1;hero<=6;hero++){
  const row=homecoming(ending,{said:{shore:'boat'}},hero)[1];
  assert.deepEqual([row[1],row[3]],hero===2?['Elias','dotsPoint']:['You','dots']);
}
assert.deepEqual(recallActions({tin:'mother',door:'still',firstBridge:'home',shore:'boat',evening:'hand'}),
  ['lamp','scar','bridge','dots','clasp']);
assert.deepEqual(recallActions({tin:'tin',door:'river',firstBridge:'mine',shore:'ears',evening:'light'}),
  ['sleeve','river','thumb','laugh','light']);
for(const [x,z,yaw] of [[440.5,203.3,0],[439.4,203.4,-2.9],[441.6,203.1,Math.PI]]){
  const shot={at:{},startX:x,startZ:z,startYaw:yaw};
  threshold(shot,0,false,false);
  assert.deepEqual([shot.x,shot.z,shot.speed,shot.open],[x,z,0,0]);
  threshold(shot,3.33,false,false);
  assert.deepEqual([shot.listen,shot.speed,shot.open],[1,0,0]);
  threshold(shot,5.13,true,false);
  assert.deepEqual([shot.touch,shot.open],[1,0]);
  const contact=JSON.stringify(shot);
  threshold(shot,6.99,true,false);
  assert.ok(shot.z<201&&shot.open===1&&shot.touch===0&&shot.speed===0);
  threshold(shot,5.13,true,false);
  assert.equal(JSON.stringify(shot),contact);
  threshold(shot,1,false,true);
  const still=JSON.stringify(shot);
  threshold(shot,6,false,true);
  assert.equal(JSON.stringify(shot),still);
}

assert.equal(ending.lines.length, 2);
assert.equal(hunterPace(0,4,8,null,false,0), 0);
assert.equal(hunterPace(.3,4,8,null,false,0), .55);
assert.ok(hunterPace(1,4,8,null,false,0) > 4);
assert.equal(hunterPace(0,0,8,null,true,1), 0);
assert.ok(hunterPace(0,0,8,null,true,0) > 0);
assert.equal(hunterPace(0,0,8,{},false,0), 5.4);

// Run the menu renderers without booting WebGL.
const game = readFileSync(new URL('../js/game.js', import.meta.url),'utf8');
// Following the frost prints stays optional.
assert.match(CHILD.find(b=>b.tracking).hint,/or find her by the shore/);
assert.match(game,/\['river','Throw the bell’s sound downriver'\]/);
const start = game.indexOf('function titleBook()');
const end = game.indexOf('\n}',game.indexOf('function kidPockets()'))+2;
const child = {};
// Exercise the same escaping function the profile uses in the game.
const escapeLine = game.split('\n').find(line=>line.startsWith('const esc = '));
const {kidProfile,kidPockets} = runInNewContext(escapeLine+'\n'+game.slice(start,end)+'\n({kidProfile,kidPockets})',{
  signals,wornArmour,armourSummary:()=> 'Birchguard vest',
  honours,earned,standing,reputation,houses,charter,clock:{day:1},inTale:()=>true,
  P:{name:'Ren & Kai',lvl:3,stats:{lostForest:{child,campaign:true},armour:{barkVest:true},wornArmour:'barkVest'},look:{}}, childBeat:()=>CHILD[child.beat],
  keeperPockets,CH3_AT:CHILD.findIndex(b=>b.n===3), CH2_AT:CHILD.findIndex(b=>b.n===2),
  GRAVES_AT:CHILD.findIndex(b=>b.graves), kidCard:(name,text)=>name+' '+text,
  ageLabel:()=>'', heroIcon:()=>'', heroAge:()=>7
});
for (const [i,b] of CHILD.entries()) {
  child.beat=i;
  if(i===0)assert.match(kidProfile(),/Ren &amp; Kai/);
  assert.equal(kidProfile().includes('Titles · Hired Hand'), !b.asElias);
  assert.equal(kidPockets().includes('Birchguard vest'), !b.asElias);
  assert.equal(kidPockets().includes('Brass bell'), !!b.hunter&&!b.noBaby || i>=CHILD.findIndex(x=>x.age===11));
  assert.equal(kidProfile().includes('You went back to the crossing alone.'), b.chapterDay>=2);
  if(b.asElias){
    assert.equal(kidPockets().includes('Tucked inside your coat'),b.chapterDay===1&&b.kind==='run');
    assert.equal(kidProfile().includes('You held the crossing.'),b.chapterDay===4);
  }
  if (b.returnHome) assert.match(kidProfile(),/This evening/);
  if (b.ride) assert.doesNotMatch(kidProfile(),/Soup, and tea/);
}
console.log('Childhood goals, choices, hearing and all '+CHILD.length+' menu states passed.');

const chase = CHILD.find(b => b.hunter);
for (const index of [0,1,2]) assert.equal(chaseMarker(chase,index),index);
for (const bad of [undefined,-1,3,1.5,'2']) assert.equal(chaseMarker(chase,bad),0);
assert.ok(underBridgeCover(...BRIDGE));
assert.ok(!underBridgeCover(...chase.cps[2]));
assert.equal(hunterPace(.3,4,8,null,false,0,true),0);
assert.ok(hunterPace(.9,4,8,null,false,0,true)>0);
assert.ok(hunterPace(0,0,8,null,true,0,true)>0);
assert.equal(hunterPace(0,0,8,{},false,0,true),5.4);
const memory=homecoming(ending,{said:{tin:'mother'},heardStream:true});
assert.match(memory[2][2],/cricket/);
assert.equal(memory.at(-1),ending.lines.at(-1));
console.log('Bridge cover, memory and chase marker checks passed.');

import {groundPace,stanceGain,horseGait,RIDE_EASE} from '../js/locomotion.js';
const shape=runInNewContext('('+game.slice(game.indexOf('function shapeStick'),game.indexOf('function pollPad'))+')');
assert.equal(groundPace('',true,true),52);
assert.equal(groundPace('',true,true,1),96);
assert.equal(groundPace('',true,false,1),84);
assert.equal(groundPace('',false,false),64);
assert.equal(groundPace('',false,false,0,1),64*1.1);
assert.deepEqual([0,1,52/16,96/16].map(horseGait),[0,1,2,3]);
for(const args of [[.08,.92,1.65],[.16,.9,1.3]]){
  let prev=0;
  for(let i=0;i<=100;i++){
    const r=i/100,m=shape(r,0,...args)[0];
    const low=m<=.02?0:m*stanceGain(m);
    assert(low>=prev&&low<=1);
    if(r<=args[0])assert.equal(low,0);
    if(r===.5)assert(low>.4&&low<.6);
    assert(Math.abs(Math.hypot(...shape(.6*r,.8*r,...args).slice(0,2))-m)<1e-8);
    prev=low;
  }
}
assert.equal(groundPace('crawl',false,false,0,1),7);
assert.equal(groundPace('crouch',false,false,0,1),14);
console.log('Horse walk, gallop, elk and on-foot speeds passed.');
// Story travel is 15% slower on foot and 20% slower on horseback. Stealth and elk keep their pace.
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
near(groundPace('',false,false,0,0,true),64*.85);
near(groundPace('',false,false,0,1,true),64*1.1*.85);
near(groundPace('',true,true,0,0,true),52*.8);
near(groundPace('',true,true,1,0,true),96*.8);
assert.equal(groundPace('',true,false,0,0,true),84);
assert.equal(groundPace('crawl',false,false,0,0,true),7);
assert.equal(groundPace('crouch',false,false,0,0,true),14);
// The eased mare keeps trot and gallop distinct, including float error at the boundary.
assert.equal(horseGait(groundPace('',true,true,0,0,true)/16/RIDE_EASE),2);
assert.equal(horseGait(groundPace('',true,true,1,0,true)/16/RIDE_EASE),3);
// Attack and boxing steps keep their original reach. Run the game's own speed line.
const speedLine=game.match(/^ *let sp = groundPace\(.*$/m)[0].replace('let sp =','');
const moveSpeed=(eased,state={},boxing=false)=>runInNewContext(speedLine,{groundPace,boxing,road:false,clock:{},
  P:{stance:'',riding:false,gallopK:0,sprintK:0,atkT:0,atkCd:0,stats:{},...state},
  easedTravel:()=>eased,onHorse:()=>true,bonus:()=>0,RELIC:{spd:()=>0},perk:()=>false,nearFire:()=>false});
near(moveSpeed(true),64*.85);
near(moveSpeed(true,{atkT:.2}),moveSpeed(false,{atkT:.2}));
near(moveSpeed(true,{atkCd:.2},true),moveSpeed(false,{atkCd:.2},true));
// Run the game's own follow step while the child sprints away, then stops.
const followStep=game.slice(game.indexOf('const to=CH.elVia||'),game.indexOf('else CH.elV=0;',game.indexOf('const to=CH.elVia||'))+'else CH.elV=0;'.length);
function follow(eased){
  const dt=1/60,P={x:0,y:0},CH={el:{x:-1.3,y:-.9}},world={CH,P,T:1,b:{follow:true},dt,elHold:false,catchingUp:false,Math};
  const step=()=>runInNewContext('{'+followStep+'}',world),gap=()=>Math.hypot(CH.el.x-P.x,CH.el.y-P.y);
  for(let i=0;i<600;i++){P.x+=moveSpeed(eased,{sprintK:1})/16*dt;step();}
  const far=gap();
  for(let i=0;i<1200;i++)step();
  return {far,rest:gap()};
}
const eased=follow(true),before=follow(false);
assert.ok(eased.far<before.far,`${eased.far} ${before.far}`);
assert.ok(eased.rest<Math.hypot(1.3,.9)+.91,String(eased.rest)); // his resting spot behind the child
console.log(`Elias trails a 10 s sprint by ${eased.far.toFixed(1)} tiles (was ${before.far.toFixed(1)}) and closes up.`);
console.log('Eased story travel speeds passed.');

const shore=CHILD[ride].shore;
for(const [answer] of shore.choices){
  assert.ok(shore.reply[answer][2]);
  for(const tin of ['mother','tin']){
    const pages=homecoming(ending,{said:{shore:answer,tin},heardStream:true});
    assert.match(pages[2][2],answer==='boat'?/draw people/:/chain/);
    assert.match(pages[3][2],/cricket/);
    assert.equal(pages.at(-1),ending.lines.at(-1));
  }
}
const burial=CHILD.findIndex(b=>b.graves);
for(const [i,step] of CHILD[burial].steps.entries()){
  assert.ok(childGoal({child:{beat:burial,i}}).hint.endsWith(step));
}
console.log('Shore and supper branches, first-light directions passed.');

for (const fps of [20,30,60,120]){
  const elias={x:KUMO_RAIL[0],y:KUMO_RAIL[1]}, trail=[];
  let [x,y]=MARE;
  for(const [tx,ty] of CHILD[ride].pts){
    const dx=tx-x,dy=ty-y;
    const frames=Math.ceil(Math.hypot(dx,dy)*fps/7.6);
    for(let frame=0;frame<frames+fps*2;frame++){
      if(frame<frames){x+=dx/frames;y+=dy/frames}
      followRide(elias,trail,x,y,1/fps);
      const gap=Math.hypot(elias.x-x,elias.y-y);
      assert.ok(gap>=1.17 && gap<6,'Kumo spacing '+gap);
    }
    assert.ok(Math.hypot(elias.x-x,elias.y-y)<3);
    const parked={...elias};
    followRide(elias,trail,x,y,1/fps);
    assert.deepEqual(elias,parked);
  }
}
console.log('Elias followed all four legs, stopped and returned at 20–120 fps.');

for(const said of [undefined,{tin:'unknown'}]){
  const line=lastEvening({said}).lines.at(-1)[2];
  assert.match(line,/mother could see it/);
  assert.doesNotMatch(line,/You asked/);
}
for(const tin of ['tin','mother']){
  const scene=lastEvening({said:{tin}});
  assert.match(scene.lines.at(-1)[2],tin==='tin'?/bell/:/lamp/);
  for(const [evening] of scene.choices){
    assert.ok(scene.reply[evening]);
    const pages=homecoming(ending,{said:{tin,evening}});
    assert.equal(pages.at(-2)[1],'Narrator');
    assert.equal(scene.reply[evening][1],evening==='hand'?'Elias':'Narrator');
    assert.match(pages.at(-2)[2],evening==='hand'?/finger/:/moth/);
    assert.equal(pages.at(-1),ending.lines.at(-1));
  }
}
console.log('Both supper questions and both last-evening callbacks passed.');
for(const [firstBridge,detail] of [['mine',/charcoal marks your thumb/],['home',/two fingers/]]){
  const saved=JSON.parse(JSON.stringify({boardDone:true,said:{tin:'tin',firstBridge}}));
  const pages=homecoming(ending,saved);
  assert.ok(pages.some(page=>detail.test(page[2])));
}
const meadow=CHILD.findIndex(b=>b.bugs);
for(const [i,call,dir] of [[0,'One chirp','northeast'],[1,'Two chirps','northwest'],[2,'Three chirps','northeast']]){
  const [x,y]=CHILD[meadow].pts[i];
  const [px,py]=i?CHILD[meadow].pts[i-1]:CHILD[0].at;
  const clue=cricketCall(i,x-px,y-py);
  assert.ok(clue.text.includes(call)&&clue.bearing===dir,clue.text);
  assert.ok(childGoal({child:{beat:meadow,i}}).title.includes((i+1)+' of 3'));
}
// Exercise the return marker and resume path without rendering the scene.
// Stop at the next beat's entry so the walk itself needs no world or HUD.
const gameFunction=name=>{
  const start=game.indexOf('function '+name+'(');
  assert.ok(start>=0,name);
  return game.slice(start,game.indexOf('\n}',start)+2);
};
for(const cricket of [undefined,'Pip','Thimble']){
  const child={v:'6',beat:String(meadow),i:'3',keptJar:true,said:{cricket}};
  prepareChild(child);
  const held={child,away:true};
  const marker=runInNewContext(gameFunction('storyReturn')+';storyReturn(held)',{held,CHILD,objective});
  const goal=objective(held);
  assert.deepEqual(goal,objective({...held,away:false})); // Journal preview
  const [x,y]=CHILD[meadow].pts[2];
  assert.deepEqual([marker.x,marker.y,marker.title],[16*x,16*y,goal.title]);
  assert.equal(goal.verb,cricket?'Continue':'Name');
  assert.match(goal.hint,cricket?/meadow/:/name/);
  assert.equal(child.said.cricket,cricket);

  const P={stats:{lostForest:{...held,away:false}}};
  let scene,entered=0;
  const childNext=runInNewContext(gameFunction('childNext')+';childNext',{
    P,CHILD,childEnter(){entered++}
  });
  runInNewContext(gameFunction('nameCricket')+'\n'+gameFunction('childEnter')+';childEnter(true,true)',{
    P,CHILD,prepareChild,childNext,CHAPTER:{stop(){}},CH:{},CH3_AT:CHILD.findIndex(b=>b.n===3),
    document:{body:{classList:{toggle(){}}}},sfx(){},
    childScene(lines,choices,choose){scene={lines,choices,choose}}
  });
  if(cricket)assert.equal(scene,undefined);
  else{
    assert.equal(child.beat,meadow);
    assert.equal(scene.lines[0][1],goal.title);
    assert.match(scene.lines[0][2],/One chirp.*twice.*Still just one.*What shall I call you/);
    assert.deepEqual(Array.from(scene.choices,choice=>choice[0]),['Pip','Thimble']);
    scene.choose('Thimble');
  }
  assert.equal(entered,1);
  assert.equal(CHILD[child.beat].mid,'mark');
  assert.equal(child.said.cricket,cricket??'Thimble');
}
// A paused objective must agree with the same beat after rejoining. Preserve
// the last completed step while its choice or dismount scene is still open.
for(const [beat,b] of CHILD.entries()){
  for(let i=0;i<=(b.pts?.length||0);i++){
    const c={v:'6',beat:String(beat),i:String(i),said:{cricket:'Pip'},seen:{'2.2':1},
      dialogue:{beat:String(beat),part:'question',line:'1'}};
    prepareChild(c);
    const snapshot=JSON.stringify(c);
    prepareChild(c);
    assert.equal(JSON.stringify(c),snapshot);
    assert.deepEqual([c.beat,c.i,c.dialogue.beat,c.dialogue.line,c.said.cricket,c.seen['2.2']],[beat,i,beat,1,'Pip',1]);
    const goal=childGoal({child:c});
    assert.ok(Number.isFinite(goal.x)&&Number.isFinite(goal.y));
  }
}
const old={v:'2',beat:'1',dialogue:{beat:'1',line:'0'},practice:{beat:'1',stage:'hold'},said:[],seen:[]};
prepareChild(old);
assert.equal(CHILD[old.beat].mid,'mark');
assert.deepEqual([old.dialogue.beat,old.practice.beat],[old.beat,old.beat]);
old.said.cricket='Thimble';
old.seen['2.2']=1;
assert.deepEqual(JSON.parse(JSON.stringify(old)).said,{cricket:'Thimble'});
assert.deepEqual(JSON.parse(JSON.stringify(old)).seen,{'2.2':1});
for(const o of [[0],[null,242],[3,2],[435,248]]){
  const c={v:6,beat:meadow,i:'2',o};
  prepareChild(c);
  const goal=childGoal({child:c});
  const [x,y]=o[0]===435?o:CHILD[meadow].pts[2];
  assert.deepEqual([goal.x,goal.y],[16*x,16*y]);
}
const moved=childGoal({child:{beat:meadow,i:1,o:[435,248]}});
assert.deepEqual([moved.x,moved.y],[435*16,248*16]);
assert.match(moved.hint,/jumped/);
assert.equal(cricketGreeting({}),null);
for(const cricket of ['Pip','Thimble'])assert.ok(cricketGreeting({said:{cricket}})[2].includes(cricket));
console.log('Meadow directions, moved targets and both cricket names passed.');

import {inStream} from '../js/eclipse/ford.js';
const dry=(x,z)=>![[0,0],[0,.33],[0,-.33],[.33,0],[-.33,0]].some(([a,b])=>inStream(x+a,z+b,false));
for(const fps of [20,30,60,120]){
  for(const [from,to] of [[221,229],[227,220]]){
    const elias={x:445,y:from+.4},trail=[];
    let x=445,z=from;
    for(const [u,v] of [[440.5,from],[440.5,to],[446,to]]){
      const a=x,b=z,n=Math.ceil(Math.hypot(u-a,v-b)*fps/6);
      for(let i=1;i<=n+fps;i++){
        x=a+(u-a)*Math.min(i/n,1);
        z=b+(v-b)*Math.min(i/n,1);
        followRide(elias,trail,x,z,1/fps,dry);
        assert.ok(dry(elias.x,elias.y),'Kumo entered the river');
      }
    }
    assert.ok(Math.hypot(elias.x-x,elias.y-z)<3,'Kumo stuck at the bridge');
  }
}
console.log('Kumo crossed on the deck in both directions at 20–120 fps.');

for(const fps of [20,30,60,120]){
  // Include the starting head start. Running continuously should lose before the cottage.
  let gap=9+4*2.75;
  for(let i=0;i<19*fps&&gap>1.25;i++)gap+=(4-hunterPace(1,4,gap,null,false,0))/fps;
  assert.ok(gap<=1.25,'Runner escaped without using a lure');
  assert.ok(hunterPace(.4,2,2,null,false,0)<2);
}
assert.ok(echoSeconds(1)>echoSeconds(2)&&echoSeconds(2)>echoSeconds(3));
assert.ok(echoSeconds(10)>1);
console.log('Runner catch, soft steps and repeated decoys passed');

for(const tin of ['mother','tin'])for(const [door,detail] of [['river',/river rose/],['still',/bolts/]]){
  const pages=homecoming(ending,{said:{tin,door}});
  assert.equal(pages.some(page=>page[2].includes('bell stayed here')),door==='river');
  assert.ok(pages.some(page=>detail.test(page[2])));
  assert.equal(pages.at(-1),ending.lines.at(-1));
}
console.log('Both cottage-door memories passed');

// A held stick must earn the sprint again after crouching or stopping.
for(const hz of [20,30,60,120]){
  const ctx={SET:{},keys:{},stick:{tilt:1},padTilt:0,sprintHold:0,sprintIdle:0};
  const want=runInNewContext(game.slice(game.indexOf('function sprintWant'),game.indexOf('let sprintLock'))+'let sprintLock=false; sprintWant',ctx);
  for(let i=0;i<hz;i++)want(1/hz,1);
  assert.ok(want(1/hz,1));
  assert.equal(want(1/hz,1,false),false);
  assert.equal(want(1/hz,1),false);
  assert.equal(want(1/hz,0),false);
  assert.equal(ctx.sprintHold,0);
}

const call=CHILD.find(b=>b.mid==='mark').say[0][1];
assert.equal(postCall({},440,245,call),undefined);
assert.equal(postCall({},440,220,call),call);
assert.match(postCall({},440,204,call),/past me/);
assert.match(postCall({},441.5,206.7,call),/Both heels/);
for(const state of [{waved:true},{calledHome:true}])assert.equal(postCall(state,441,208,call),undefined);
assert.match(homeHint(441.5,206.7),/seventh mark/);
assert.match(homeHint(440,220),/banners/);
assert.equal(homeHint(440,235),'');
assert.equal(bannerMemory({},'original'),'original');
assert.match(bannerMemory({said:{banner:'loose'}}),/guide a stranger/);
assert.match(bannerMemory({said:{banner:'tuck'}}),/tiptoe/);
console.log('Homeward landmarks, one greeting and both banner callbacks passed');

// Shared scripts survive switching slots and independent supper choices.
for(const age of [7,12]){
  const lines=CHILD.find(b=>b.mid==='tea'&&b.age===age).lines;
  const original=JSON.stringify(lines);
  assert.equal(supperPages(lines,age),lines);
  for(const turnedCup of [false,true])for(const sharedDaikon of [false,true]){
    const pages=supperPages(lines,age,{turnedCup,sharedDaikon});
    assert.equal(pages.length,lines.length);
    assert.equal(pages[0][2].includes(age===7?'You did it':'Seven years old'),turnedCup);
    assert.equal(pages[0][2].includes(age===7?'back in your bowl':'My turn'),sharedDaikon);
    assert.equal(JSON.stringify(lines),original);
  }
}

// A landmark belongs to the old beat's number, even after leaving the chapter.
for(const [v,before,after] of [[0,5,9],[2,1,2],[3,11,19],[4,3,5],[5,13,18],[5,17,22]]){
  const c={v,beat:String(before),dialogue:{beat:String(before),part:'question'},
    practice:{beat:after,stage:2},seen:{[before+'.0']:1,[before+'.3']:2,unrelated:true}};
  prepareChild(c);
  assert.equal(c.beat,after);
  assert.equal(c.dialogue.beat,after);
  assert.equal(c.practice,undefined);
  assert.deepEqual(c.seen,{[after+'.0']:1,[after+'.3']:2,unrelated:true});
  const snapshot=JSON.stringify(c);
  prepareChild(c);
  assert.equal(JSON.stringify(c),snapshot);
}
const sparse={v:2,beat:11,seen:{'1.0':1,'2.0':2},said:{firstBridge:'home',cricket:true}};
prepareChild(sparse);
assert.deepEqual(sparse.seen,{'2.0':1,'5.0':2});
assert.equal(cricketGreeting(sparse),null);
const remembered=homecoming(ending,sparse).flat().join(' ');
assert.match(remembered,/red brick/);
assert.match(remembered,/lower bridge/);
assert.doesNotMatch(remembered,/a piece of my sleeve|you asked if she/i);
const frost=CHILD.findIndex(b=>b.tracking);
for(const [part,answer,i,expect] of [['hare',null,0,3],['hareReply','wait',1,3],
  [undefined,'wide',0,3],['firstTracks',null,2,0],[undefined,null,2,2]]){
  const child={v:6,beat:frost,dialogue:{beat:frost,part},i,said:{hare:answer,firstTracks:'away'}};
  prepareChild(child);
  const goal=childGoal({child});
  assert.deepEqual([goal.x,goal.y],CHILD[frost].pts[expect].slice(0,2).map(n=>n*16));
}
console.log('Legacy stops, partial homecoming memories and hare shortcuts passed.');

for(const [part,index] of [['shore',2],['shoreReply',2],['rideEnd',CHILD[ride].pts.length]]){
  const c={v:6,beat:ride,dialogue:{beat:ride,part,line:0}};
  prepareChild(c);
  assert.equal(c.i,index);
  const goal=childGoal({child:c});
  assert.deepEqual([goal.x,goal.y],CHILD[ride].pts[Math.min(index,CHILD[ride].pts.length-1)].slice(0,2).map(x=>x*16));
}
child.beat=CHILD.findIndex(b=>b.key==='mark');
child.said={cricket:true};
assert.match(kidPockets(),/One cricket sings/);
child.beat=frost+1;
for(const [hare,text] of [['wide',/around the hollow/],['wait',/sat still/]]){
  child.said={hare};
  assert.match(kidProfile(),text);
}
child.beat=CHILD.findIndex(b=>b.age===11);
assert.doesNotMatch(kidPockets(),/Hung above the door/);
child.beat++;
assert.match(kidPockets(),/Hung above the door/);

{
  const pts=CHILD.find(b=>b.bugs).pts.map(p=>p[2]);
  assert.match(pts[0],/gold cricket.*come home with me/,'the kept cricket is named as kept');
  assert.match(pts[2],/into the tall grass.*gold cricket.*jar/,'the third leaves and the first stays');
  const c={v:6,beat:CHILD.findIndex(b=>b.mid==='mark'),freed:[439,239]};
  prepareChild(c);
  assert.deepEqual(freedSpot(JSON.parse(JSON.stringify(c))),[439,239],'a reload keeps the landing');
  const old={v:6,beat:c.beat,freed:'bad'};
  prepareChild(old);
  assert.equal(old.freed,undefined);
  const fallback=freedSpot(old);
  assert.ok(fallback.every(Number.isFinite),'an older save still has him outside');
  old.freed=[2,9000];
  prepareChild(old);
  assert.deepEqual(freedSpot(old),fallback,'an impossible landing falls back to the meadow');
  console.log('Catch, release and naming agree on which cricket stays.');
}

// The real rig: slower riding keeps each gait's leg swing and slows only its beat.
const {registerHooks}=await import('node:module');
registerHooks({resolve:(spec,context,next)=>spec==='three'
  ?{url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true}:next(spec,context)});
const {horse}=await import('../js/r3d/horse.js');
function stride(speed,ride){
  const rig=horse(),dt=1/240;let last,beats=0,low=0,high=0;
  for(let i=0;i<240*30;i++){
    rig.tick(null,dt,i*dt,speed,{ride});
    if(i<240*10)continue;
    const a=rig.legs[0].rotation.x;
    if(last<0&&a>=0)beats++;
    last=a;low=Math.min(low,a);high=Math.max(high,a);
  }
  return {rate:beats/20,swing:high-low};
}
for(const gallop of [0,1]){
  const full=stride(groundPace('',true,true,gallop)/16,1),slow=stride(groundPace('',true,true,gallop,0,true)/16,RIDE_EASE);
  assert.ok(Math.abs(slow.swing-full.swing)<.01,`swing ${slow.swing} ${full.swing}`);
  assert.ok(Math.abs(slow.rate/full.rate-RIDE_EASE)<.07,`rate ${slow.rate} ${full.rate}`);
  console.log(`Horse ${gallop?'gallop':'trot'}: ${full.rate.toFixed(2)} -> ${slow.rate.toFixed(2)} strides/s, swing ${full.swing.toFixed(2)} -> ${slow.swing.toFixed(2)}.`);
}
