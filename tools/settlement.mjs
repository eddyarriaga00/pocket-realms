import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {woodSolid} from '../js/eclipse/woodland-layout.js';
import {forestHit} from '../js/eclipse/forest.js';
import {railMemory,restoreSettlement,settle,waitingMare,roadLine,afterMealPage,carryingPail} from '../js/eclipse/settlement.js';
import {fieldTip} from '../js/eclipse/field-guide.js';
import {passage} from '../js/eclipse/passage.js';
import {winterGoal,winterButtons,WINTER_REACH,winterResumeStand,advanceWinter,winterNotes,restoreWinter,winterSupplies,useWinterSupply,cupFlask,provisionAmount} from '../js/eclipse/winter.js';
import {chapterDoor} from '../js/eclipse/interiors.js';

const start=()=>({campaign:true,edition:1,age:12,step:5,cuts:3,seen:{},dawn:{}});
{
  const f=start();
  f.seen.wreck='steps';
  f.dawn.mareAt={x:444.25,y:206};
  assert.equal(passage(f).verb,'Groom');
  f.dawn.mareAt={x:472.2,y:217.2};
  assert.equal(passage(f).verb,'Call');
  assert.equal(waitingMare(f).x,472.2);
  Object.assign(f,{dialogueStop:'railHome',line:0,interlude:true});
  restoreSettlement(f);
  assert.equal(passage(f).verb,'Groom');
  assert.equal(waitingMare(f).x,444.7);
  assert.equal(f.seen.railHome,undefined);
}
// The shore question belongs to the first ride. Neither the flour map nor
// riding from the age-twelve start supplies a missing childhood answer.
for(const shore of ['ears','boat',null,true])for(const firstBridge of ['mine','home',null]){
  const f={...start(),child:{done:true,said:{shore}},seen:{mareCare:'hum'},dawn:{firstBridge}};
  const fork=passage(f);
  assert.equal(fork.id,'eastTrack');
  assert.equal(fork.lines.length,1);
  assert.match(fork.lines[0][2],shore==='ears'?/Kasumi heard/:shore==='boat'?/Our own men/:/trail bends/);
  assert.doesNotMatch(passage({...f,mode:'hardcore'}).lines[0][2],/Kasumi heard|Our own men/);
  f.seen.eastTrack=true;
  const ferry=passage(JSON.parse(JSON.stringify(f)));
  assert.equal(ferry.lines.length,2);
  assert.deepEqual(ferry.choices.map(r=>r[0]),['steps','tide']);
  assert.equal(/knock/.test(ferry.lines[0][2]),shore==='ears');
  assert.equal(/two grains/i.test(ferry.lines[0][2]),!!firstBridge);
  assert.match(ferry.lines[1][2],firstBridge==='mine'?/chisel/:firstBridge==='home'?/two fingers/:/Five steps/);
}
// The flask left at dawn is the one carried for A bitter cup, then put away.
{
  const f={...start(),edition:1,age:12,mode:'standard',cuts:3,dawn:{},seen:{mareWater:true}};
  assert.equal(cupFlask(f),'peg');
  f.winter={active:true,index:1,step:0,beat:0};
  const reload=()=>{const g=JSON.parse(JSON.stringify(f));restoreWinter(g);return g};
  assert.equal(cupFlask(reload()),'peg');
  assert.equal(cupFlask({...reload(),away:true}),'peg');
  // The pail walk and the flask on its hook can overlap.
  const pail={...reload(),winter:undefined};
  assert.ok(carryingPail(pail));
  assert.equal(cupFlask(pail),'peg');
  assert.match(advanceWinter(f,0),/flask came back empty/);
  assert.equal(cupFlask(reload()),'hand');
  for(const change of [{away:true},{line:0},{interlude:true},{age:15},{done:true},
    {mode:'hardcore'},{edition:undefined},{dawn:undefined}])
    assert.equal(cupFlask({...reload(),...change}),null,JSON.stringify(change));
  f.winter.active=false;
  assert.equal(cupFlask(f),null,'a paused errand neither shows nor rehangs it');
  f.winter.active=true;
  assert.match(advanceWinter(f,0),/Cold water/);
  assert.equal(cupFlask(reload()),'hand');
  advanceWinter(f,0);
  assert.match(advanceWinter(f,2),/boils over/);
  assert.equal(cupFlask(f),'hand','a failed brew keeps the flask');
  advanceWinter(f,0);
  const midBrew=reload();
  assert.equal(midBrew.winter.beat,1);
  assert.equal(cupFlask(midBrew),'hand');
  // A save missing its age and cut count is repaired before the flask is placed.
  const thin={...midBrew,age:undefined,cuts:0,dawn:{road:1}};
  restoreWinter(thin);
  assert.equal(cupFlask(thin),'hand');
  for(const input of [1,2])advanceWinter(f,input);
  assert.equal(f.winter.index,2);
  assert.equal(cupFlask(f),null);
  const older={...start(),edition:1,age:12,cuts:3,winter:{active:true,index:1,step:0,beat:0}};
  delete older.dawn;
  assert.doesNotMatch(advanceWinter(older,0),/flask came back/);
}
// Re-read the choice at the rail after loading, both on foot and mounted.
for(const care of ['palm','hum',true,undefined,'other']){
  const f=start();
  Object.assign(f.seen,{wreck:'steps',mareCare:care});
  const known=care==='palm'||care==='hum';
  assert.equal(railMemory(f),known?care:undefined);
  for(const changed of [{age:13},{step:6},{edition:0},{mode:'hardcore'},{campaign:false},{done:true}])
    assert.equal(railMemory({...f,...changed}),undefined);
  for(const call of [true,false]){
    f.dawn.mareAt=call?{x:472.2,y:217.2}:undefined;
    const restored=JSON.parse(JSON.stringify(f));
    restoreSettlement(restored);
    const stop=passage(restored);
    assert.equal(stop.verb,call?'Call':'Groom');
    assert.equal(stop.lines.length,1);
    assert.equal(stop.lines[0][2].includes('leans into your hand'),care==='palm');
    assert.equal(stop.lines[0][2].includes('hoof taps twice'),care==='hum');
    assert.equal(restored.seen.mareCare,care);
  }
}
for(const assisted of [true,false]){
  let f=start();
  f.winter={active:true,index:0,step:0,beat:0};
  for(const site of ['resin','still','home']){
    assert.equal(passage(f),null);
    assert.equal(winterGoal(f).site,site);
    advanceWinter(f,0);
  }
  assert.equal(f.winter.index,1);
  assert.equal(waitingMare(f).x,444.7);
  function resolve(id,answer=true){
    assert.equal(passage(f).id,id);
    f.interlude=true;f.line=0;
    f=JSON.parse(JSON.stringify(f));
    assert.equal(passage(f).id,id);
    delete f.line;delete f.interlude;
    settle(f,id,answer);
    f.seen[id]=answer;
    const trust=JSON.stringify(f.dawn.trust);
    settle(f,id,answer);
    assert.equal(JSON.stringify(f.dawn.trust),trust);
  }
  resolve('mareWater');
  resolve('mareCare','palm');
  resolve('eastTrack');
  resolve('wreck',assisted?'tide':'steps');
  resolve('railHome');
  assert.equal(f.dawn.trust.Kasumi,2);
  assert.equal(passage(f).id,'winterChoice');
  for(const [keepsake,farewell,expected] of [['thread','wick',/spare spool/],['thread','wrist',/curve of your wrist/],
    ['thread',undefined,/between your palms/],['book',undefined,/thumbprint/],['bell','wrist',/single note/]]){
    for(const index of [2,10]){
      const slot={...f,seen:{...f.seen,farewell},winter:{index},keepsake};
      const baseline=passage({...slot,keepsake:undefined});
      const page=passage(slot);
      assert.match(page.lines[0][2],expected);
      assert.deepEqual(page.choices,baseline.choices);
      assert.equal(page.hint,baseline.hint);
      assert.doesNotMatch(passage({...slot,mode:'hardcore'}).lines[0][2],expected);
    }
  }
  f.step=8;
  assert.equal(waitingMare(f),null);
  resolve('rest','song');
  resolve('safeRoad');
  f.step=9;
  assert.equal(roadLine({...f,line:0})[1],'Six in the rain');
  const door=()=>chapterDoor({stats:{lostForest:f},x:414.5*16,y:196.5*16},16,true);
  assert.equal(door(),undefined);
  resolve('boundary','teach');
  if(!assisted)resolve('guyRope');
  resolve('shelter','raise');
  assert.equal(passage(f),null);
  assert.equal(door().chapterRoom,'washHome');
}
const old=start();delete old.dawn;
assert.equal(passage(old),null);
assert.equal(waitingMare(old),null);
old.interlude='winter';old.line=0;
assert.equal(passage(old).id,'winterChoice');
assert.equal(roadLine(old),undefined);

for(const [firstBridge,clue] of [['mine',/chisel/],['home',/stride/],[undefined,/charcoal/]]){
  const f=start();
  f.dawn.firstBridge=firstBridge;
  f.seen={mareWater:true,mareCare:'palm',eastTrack:true};
  const stop=passage({...f,interlude:true,line:1});
  assert.equal(stop.id,'wreck');
  assert.equal(stop.lines.length,2);
  assert.match(stop.lines[1][2],clue);
  if(firstBridge)assert.match(stop.lines[0][2],/two grains of rice/);
  else{
    // A storm shortcut can reach the wreck without ever seeing the flour map.
    assert.doesNotMatch(stop.lines.flat().join(' '),/Elias|the children|his map/);
    assert.match(stop.lines[1][2],/cross on foot/);
  }
  assert.deepEqual(stop.choices.map(c=>c[0]),['steps','tide']);
}

import {memories} from '../js/eclipse/passage.js';
for(const farewell of [undefined,true,'wick','wrist']){
  const f=start();
  if(farewell!==undefined)f.seen.farewell=farewell;
  const reply=passage(f).lines[1][2];
  assert.equal(reply.includes('thread'),farewell==='wrist');
  assert.equal(reply.includes('white flame'),farewell==='wick');
  assert.equal(reply.includes('birches'),typeof farewell!=='string');
}
for(const farewell of ['wick','wrist'])for(const rest of ['song','shoulder'])for(const study of ['healing','bridge']){
  const f={...start(),seen:{farewell},study,promise:'home',household:{peel:3},line:0};
  const cups=roadLine(f)[2];
  assert.match(cups,/got home.*orange peel/);
  assert.equal(cups.includes('white flame'),farewell==='wick');
  assert.equal(passage({...f,line:null}).lines[1][2].includes('white flame'),farewell==='wick');
  f.step=6;
  assert.equal(roadLine(f)[2].includes('anatomy notes'),study==='healing');
  f.step=8;f.line=2;
  assert.equal(roadLine(f)[2].includes('wrist'),farewell==='wrist');
  f.seen.rest=rest;
  const boarding=passage({...f,line:null,child:undefined});
  assert.equal(boarding.lines.length,1);
  for(const lastSupper of ['rag','stool'])
    assert.equal(passage({...f,line:null,child:{said:{lastSupper}}}).lines.length,3);
  for(const lastSupper of [undefined,null,false,true,1,'','chair','Stool',{},'rag','stool']){
    const slot={...f,line:2,interlude:true,dialogueStop:'safeRoad',child:{said:{lastSupper}}};
    const saved=structuredClone(slot),walk=passage(slot);
    assert.deepEqual(slot,saved);
    assert.equal(walk.id,'safeRoad');
    assert.match(walk.hint,rest==='song'?/Count steps/:/lean on you/);
    if(lastSupper==='rag'||lastSupper==='stool'){
      assert.equal(walk.lines.length,3);
      assert.match(walk.lines.flat().join(' '),lastSupper==='rag'?/cloth|rag/i:/stool/i);
    }else assert.deepEqual(walk.lines,boarding.lines);
  }
  assert.match(memories(f),/at the lamp/);
  assert.doesNotMatch(memories(f),/reach the cottage|all the way to the door/);
  f.step=9;f.line=0;f.seen.safeRoad=true;
  assert.equal(roadLine(JSON.parse(JSON.stringify(f)))[2].includes('Counting'),rest==='song');
}

// The bell has already left the door. Pausing mid-tune must keep the next note.
{
  const f=start();
  f.winter={index:2,active:true,step:0,beat:0};
  assert.match(winterGoal(f).hint,/bell hook/);
  assert.match(winterNotes(f),/Pause this task/);
  advanceWinter(f,0);
  advanceWinter(f,1);
  f.winter.active=false;
  assert.equal(passage(f).id,'mareWater');
  assert.match(winterNotes(f),/Resume this task/);
  f.winter.active=true;
  advanceWinter(f,0);
  advanceWinter(f,1);
  assert.equal(winterGoal(f).site,'lamp');
  f.seen={mareWater:true,mareCare:'hum',eastTrack:true,wreck:'steps',railHome:true};
  f.winter={index:9,active:false,step:0,beat:2};
  assert.match(winterNotes(f),/Resume this task/);
  assert.equal(passage(f).choices[0][1],'Help on the forest road');
  f.winter.index=10;
  assert.equal(passage(f).choices[0][1],'Stay in the forest');
  assert.doesNotMatch(winterNotes(f),/data-winter="toggle"/);
}

// The Arlens also award trust for unrelated help. Only the actual rescue
// choice (or its saved item in older slots) should prompt these memories.
for(const [response,escapeItem] of [['warn','scarf'],['freeze','mitten'],['search','pin'],['help','wedge']]){
  for(const household of [{response},{escapeItem}]){
    const f={...start(),line:1,household,dawn:{trust:{Elena:2,Lily:2}}};
    assert.equal(roadLine(f)[2].includes('mitten'),response==='freeze');
    assert.match(roadLine(f)[2],/Lily hums three notes.*three cuts at the red post/);
    f.step=8;
    assert.equal(roadLine(f)[2].includes('scarf'),response==='warn');
  }
}
import {populate,houseHint,houseTarget,houseActions,interact} from '../js/eclipse/household.js';
import {chapterLayout,findScene,roomNotes} from '../js/eclipse/interiors.js';
// The drawing matters even after the player has finished the yard.
for(const wreck of [true,undefined,'steps','tide']){
  for(const name of ['Daniel','Amelia']){
    const f={...start(),step:9,dawn:{trust:{Daniel:1,Amelia:1}},seen:{shelter:'raise',wreck},household:{desk:true,spoon:3}};
    const L=chapterLayout('washHome',f);
    populate(L,f);
    for(let i=0;i<4;i++){
      interact(L,f,{resident:name});
      if(i===1&&name==='Daniel')assert.match(L.house.text,/crates/);
    }
    assert.equal(/rain barrel/.test(L.house.text),name==='Daniel'&&wreck==='tide');
    assert.equal(/steps on paper/.test(L.house.text),name==='Amelia'&&wreck==='steps');
  }
}
for(const desk of [true,false]){
  for(const shelter of ['drip','raise']){
    const f={...start(),step:9,dawn:{trust:{Daniel:1}},seen:{shelter},household:{desk,spoon:3}};
    const L=chapterLayout('washHome',f);
    populate(L,f);
    for(let i=0;i<2;i++)interact(L,f,{resident:'Daniel'});
    assert.match(L.house.text,shelter==='raise'?/crates/:/your knot/);
    assert.equal(afterMealPage(f),1);
    assert.equal(afterMealPage({...f,age:15,dawn:null}),desk?2:1);
    assert.equal(afterMealPage({...f,seen:{}}),desk?2:1);
    const saved=JSON.parse(JSON.stringify({...f,step:10,line:afterMealPage(f)}));
    const reply=roadLine(saved)[2];
    assert.equal(reply.includes('shared desk'),desk);
    assert.match(reply,shelter==='raise'?/crates worked/:/loop you tied/);
  }
}
for(const spoon of [0,1,2,3]){
  const f={...start(),step:9,household:{spoon},roomNotes:{'washHome:supper':true}};
  const table={find:'washHome:supper'};
  assert.equal(roomNotes(f).includes('still needs'),spoon!==3);
  assert.equal(findScene(table,f).lines[0][2].includes('Six places'),spoon===3);
  for(const step of [9,10,16,18]){
    const slot={...f,step,seasons:true,household:{spoon}};
    const L=chapterLayout('washHome',slot);
    populate(L,slot);
    assert.equal(houseActions(L,7,6.26,table).some(a=>a.k==='Set spoon'),step===9&&spoon===2);
    interact(L,slot,{resident:'Lily'});
    if(step===9)continue;
    assert.equal(slot.household.spoon,spoon);
    assert.doesNotMatch(houseHint(L)[1],/spoon|your bowl/i);
    assert.equal(slot.household.linen,step===16?undefined:1);
  }
}
assert.match(findScene({find:'keeperHome:study'},{step:5,household:{tug:true,slack:true}}).lines[0][2],/answer should have been/);

for(const wreck of ['steps','tide',true,undefined]){
  const f={...start(),step:9,line:1,seen:{safeRoad:true,wreck}};
  const line=roadLine(JSON.parse(JSON.stringify(f)))[2];
  assert.equal(line.includes('drawing'),wreck==='steps');
  assert.equal(line.includes('tide mark'),wreck==='tide');
}

for(const [index,step,answer] of [[1,2,[0,1,2]],[2,1,[1,0,1]]]){
  const f={...start(),cuts:0,winter:{index,step,active:true}};
  restoreWinter(f);
  assert.equal(f.cuts,3);
  for(const [beat,input] of answer.entries()){
    assert.equal(f.winter.beat,beat);
    const a=winterGoal(f),labels=winterButtons(f,a.x,a.y);
    assert.ok(winterNotes(f).includes('Next: '+a.choices[input]));
    assert.deepEqual(labels.map(b=>b.k),a.choices);
    assert.equal(labels[input].sub,a.verb+' · '+(beat+1)+'/'+answer.length);
    assert.equal(winterButtons(f,a.x+16,a.y),labels);
    assert.deepEqual(winterButtons(f,a.x+33,a.y),[]);
    assert.deepEqual(winterButtons({...f,away:true},a.x,a.y),[]);
    assert.deepEqual(winterButtons({...f,line:0},a.x,a.y),[]);
    advanceWinter(f,input);
    f.winter=JSON.parse(JSON.stringify(f.winter));
    restoreWinter(f);
  }
  assert.equal(f.winter.beat,0);
  if(index===1)assert.equal(f.winter.tea,2);
  else assert.equal(winterGoal(f).site,'lamp');
}
// The return camera faces the chimes. Clear the kingfisher only for a
// genuinely obstructed approach, across all three songs.
for(const [index,step] of [[2,1],[6,1],[9,3]]){
  const f={...start(),winter:{index,step,active:true,beat:1}},before=structuredClone(f);
  const a=winterGoal(f),at=(x,z)=>winterResumeStand(f,x*16,z*16);
  assert.equal(a.site,'chimes');
  const stand=at(443.3,220.48);
  assert.ok(stand&&Math.hypot(stand.x-a.x,stand.y-a.y)<WINTER_REACH);
  assert.equal(winterResumeStand(f,stand.x,stand.y),null,'only settle once');
  assert.equal(at(443.1,220.1625),null,'clear approach retains its coordinates');
  assert.equal(at(443.3,221),null,'out of reach');
  assert.equal(at(443.1,218.6),null,'no bearing');
  assert.deepEqual(f,before);
  for(const extra of [{away:true},{mode:'hardcore'},{line:0},{winter:{index:3,step:1,active:true}}])
    assert.equal(winterResumeStand({...f,...extra},443.3*16,220.48*16),null);
}
// The porch holds the lens south of the still. Settle only an approach from
// behind it, or a save left inside something solid, on every still errand.
for(const [index,step] of [[0,1],[1,2],[5,2],[9,2]]){
  const f={...start(),winter:{index,step,active:true,beat:index===1?2:0}},before=structuredClone(f);
  const a=winterGoal(f),at=(x,z,stuck)=>winterResumeStand(f,x*16,z*16,stuck);
  assert.equal(a.site,'still');
  for(const [x,z,stuck] of [[437.8,201.9875],[437.425,201.8625],[438.3625,202.3625],[436.7375,204.425,true]]){
    const stand=at(x,z,stuck);
    assert.ok(stand&&stand.x===a.x&&stand.y>a.y&&Math.hypot(stand.x-a.x,stand.y-a.y)<WINTER_REACH);
    assert.equal(winterResumeStand(f,stand.x,stand.y),null,'only settle once');
  }
  for(const [x,z] of [[437.8,204.6125],[437.2375,202.3625],[436.8,202.4],[438.925,202.2375],[437.8,203.95],[438.8,204.4875],[439.175,203.3],[436.3625,203.3],[437.8,205.2375],[436.7375,204.425]])
    assert.equal(at(x,z),null,'good approach retains its coordinates');
  assert.deepEqual(at(437.8,203.3,true),{x:a.x,y:(203.3+1.3)*16},'saved at the centre');
  assert.equal(at(437.8,203.3),null);
  assert.equal(at(437.8,201.2),null,'out of reach behind');
  assert.equal(at(437.8,205.5,true),null,'out of reach, even when stuck');
  assert.equal(at(NaN,203.3,true),null);
  assert.deepEqual(f,before);
  for(const extra of [{away:true},{mode:'hardcore'},{line:0},{winter:{...f.winter,active:false}}])
    assert.equal(winterResumeStand({...f,...extra},437.8*16,201.9875*16,true),null);
}
// The shipped settle step against the real fixtures. Loading first nudges a
// stuck save clear at 4px, which still leaves it pressed against the rack.
{
  const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
  const cut=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)));
  const P={},G3={indoor:false},walls=[];
  const blocked=(x,y,r)=>woodSolid(x/16,y/16,r/16)||forestHit(x/16,y/16,r/16)||walls.some(hit=>hit(x/16,y/16));
  const {unstick,clear}=new Function('P','G3','blocked','winterResumeStand',
    cut('function unstick()','\n')+'\n'+cut('function clearChimeView(f){','function stageGoal(){')+
    'return {unstick,clear:clearChimeView}')(P,G3,blocked,winterResumeStand);
  const f={...start(),winter:{index:1,step:2,beat:2,active:true}},a=winterGoal(f);
  const place=(x,z,extra={})=>Object.assign(P,{x:x*16,y:z*16,riding:false,car:null,dead:false},extra);
  for(const [x,z] of [[436.7375,204.425],[437.8,201.9875],[437.8,203.3]]){
    place(x,z);
    if(blocked(P.x,P.y,4))unstick();
    clear(f);
    assert.ok(P.x===a.x&&P.y>a.y&&!blocked(P.x,P.y,6),'settled clear in front from '+[x,z]);
  }
  const stays=(x,z,g=f,extra)=>{place(x,z,extra);clear(g);assert.deepEqual([P.x,P.y],[x*16,z*16])};
  stays(437.8,204.6125);
  stays(437.8,201.9875,null); // Classic has no story record.
  for(const extra of [{riding:true},{car:{}},{dead:true}])stays(437.8,201.9875,f,extra);
  G3.indoor=true;stays(437.8,201.9875);G3.indoor=false;
  walls.push((x,z)=>z>204);stays(437.8,201.9875);
}
// Carrying a roll proves the basket was collected. A single roll cannot tell
// us whether the other was eaten or left for someone, even after another load.
for(const away of [true,false]){
  const f={...start(),away,winter:{index:8,step:1,bread:'1',active:true}};
  const p={stats:{lostForest:f},hp:50,maxHp:100};
  restoreWinter(f);
  assert.equal(useWinterSupply(p,'bread'),true);
  const reload=JSON.parse(JSON.stringify(f));
  reload.away=false;
  restoreWinter(reload);
  assert.equal(reload.winter.gift,undefined);
  assert.equal(reload.winter.bread,0);
  assert.doesNotMatch(winterNotes(reload),/covered basket|packed both|left a roll/);
  assert.equal(winterGoal(reload).site,'post');
}
for(const gift of [undefined,'share','both']){
  const f={...start(),winter:{index:8,gift}};
  restoreWinter(f);
  assert.match(winterNotes(f),gift==='share'?/left a roll/:gift==='both'?/packed both/:/covered basket/);
}
// A provision belongs to the character after the errand, even away from
// the trail. Loading a partial save may repair a count but never refill it.
for(const later of [{away:true},{age:16,step:14},{age:18,step:21,done:true,college:true}]){
  const f={...start(),...later,winter:{index:9,tea:'1',bread:1,gift:'share'}};
  const p={hp:100,maxHp:100,stats:{lostForest:f}};
  restoreWinter(f);
  assert.match(winterSupplies(f),/Drink fever tea/);
  assert.doesNotMatch(winterSupplies(f),/toggle/);
  assert.equal(useWinterSupply(p,'tea'),false);
  assert.equal(f.winter.tea,1);
  p.hp=60;
  assert.equal(useWinterSupply(p,'tea'),true);
  assert.equal(p.hp,85);
  assert.equal(useWinterSupply(p,'tea'),false);
  assert.equal(useWinterSupply(p,'index'),false);
  assert.equal(f.winter.index,9);
  assert.equal(useWinterSupply(p,'bread'),true);
  restoreWinter(f);
  assert.equal(p.hp,100);
  assert.equal(winterSupplies(f),'');
  assert.equal(f.winter.gift,'share');
}
{
  const f={...start(),winter:{index:6,step:1,active:true,beat:'1',tea:-1}};
  restoreWinter(f);
  assert.equal(winterSupplies(f),'');
  assert.match(winterGoal(f).hint,/^Next: Ice/);
  assert.match(advanceWinter(f,0),/Start again with Violet/);
  assert.equal(f.winter.beat,0);
  assert.match(winterGoal(f).hint,/^Next: Violet/);
  for(const choice of [2,1,2,0]){
    advanceWinter(f,choice);
    restoreWinter(f);
  }
  assert.equal(winterGoal(f).site,'home');
  assert.equal(f.winter.index,6);
}
// A partial road export can be resumed from a detour without replaying
// the breakfast or consuming the player's last provision a second time.
for(const active of [1,'1','true',true]){
  const f={...start(),age:undefined,dawn:{road:1},cuts:'bad',away:true,line:1,
    winter:{active,index:'6',step:'1',beat:'1',tea:'1'}};
  restoreWinter(f);restoreSettlement(f);
  assert.equal(f.age,12);
  assert.equal(f.cuts,3);
  assert.equal(f.line,undefined);
  assert.equal(winterGoal(f),null);
  f.away=false;
  assert.match(winterGoal(f).hint,/^Next: Ice/);
  assert.equal(f.winter.tea,1);
}
for(const active of [false,0,'0','false']){
  const f={...start(),line:1,cuts:0,winter:{active,index:0,step:0}};
  restoreWinter(f);restoreSettlement(f);
  assert.equal(f.cuts,0);
  assert.equal(f.winter.active,false);
  assert.equal(roadLine(f)[1],'Lily');
}
for(const stage of ['bad',{},1]){
  const f={...start(),packing:stage,keepsake:'thread',line:0};
  restoreWinter(f);
  assert.deepEqual([f.packing,f.line,f.keepsake],['study',1,'thread']);
}
for(const mode of ['standard','hardcore']){
  const f={...start(),mode,packing:'healing',keepsake:'unknown',line:1};
  restoreWinter(f);
  assert.equal(f.keepsake,mode==='hardcore'?'unknown':undefined);
  assert.equal(f.packing,'healing');
}
for(const packing of ['study','bridge','healing']){
  const held={...start(),packing,away:true,line:1,keepsake:'bell',cuts:'bad'};
  restoreWinter(held);restoreSettlement(held);
  assert.equal(passage(held),null);
  held.away=false;
  assert.equal(passage(held).id,'winterChoice');
  assert.equal(held.line,1);
  assert.equal(held.keepsake,'bell');
  const f={...start(),cuts:0,packing,keepsake:'bell',winter:{active:true,index:2,step:1,beat:2}};
  restoreWinter(f);
  assert.equal(passage(f).id,'winterChoice');
  assert.equal(f.line,0);
  assert.equal(f.winter.beat,2);
  assert.equal(f.keepsake,'bell');
}
{
  const f={...start(),seen:{railHome:true},winter:{index:10,active:true,tea:1}};
  restoreWinter(f);
  assert.equal(f.winter.active,false);
  assert.equal(f.winter.tea,1);
  assert.equal(passage(f).id,'winterChoice');
}

for(const seen of [{safeRoad:true},{rest:'shoulder',safeRoad:true}]){
  const f={...start(),step:8,seen};
  assert.equal(passage(f).verb,'Lead');
  assert.match(passage(f).lines[0][2],/blankets/);
}
for(const [step,seen,id] of [[9,{boundary:'promise'},'guyRope'],[9,{guyRope:true},'shelter'],[13,{handle:'pair'},'shadowMark']]){
  const f={...start(),step,seen,age:step===13?14:12};
  restoreSettlement(f);
  assert.equal(passage(f).id,id);
  assert.equal(f.seen.rest,undefined);
  assert.equal(f.dawn.trust,undefined);
}
for(const f of [{...start(),step:9,age:15},{...start(),step:9,dawn:null}]){
  restoreSettlement(f);
  assert.equal(f.seen.safeRoad,undefined);
}

// An older boolean confirms construction but not the method.
{
  const f={...start(),step:10,line:1,dawn:{trust:{Daniel:1}},seen:{shelter:true},household:{desk:true}};
  const L=chapterLayout('washHome',f);
  populate(L,f);
  for(let i=0;i<2;i++)interact(L,f,{resident:'Daniel'});
  for(const text of [roadLine(f)[2],L.house.text,memories(f)]){
    assert.match(text,/shelter/);
    assert.doesNotMatch(text,/crates|your knot|loop you tied/);
  }
}

// Interrupted dialogue on a partial route must not move a scene to the next
// landmark, replay a completed answer, or manufacture the missing choices.
for(const [step,dialogueStop] of [[5,'mareCare'],[5,'eastTrack'],[5,'wreck'],[5,'railHome'],
  [8,'rest'],[8,'safeRoad'],[9,'boundary'],[9,'guyRope'],[9,'shelter']]){
  const f={...start(),step,cuts:0,line:'0',dialogueStop};
  restoreSettlement(f);
  assert.equal(passage(f)?.id,dialogueStop);
  assert.equal(f.line,0);
  assert.equal(f.dawn.trust,undefined);
  assert.deepEqual(f.seen,step===9?{safeRoad:true}:{});
  const reloaded=JSON.parse(JSON.stringify(f));
  restoreSettlement(reloaded);
  assert.deepEqual(reloaded,f);
  f.seen[dialogueStop]=true;
  restoreSettlement(f);
  assert.equal(f.line,undefined);
  assert.equal(f.interlude,undefined);
  assert.equal(f.dialogueStop,undefined);
}
{
  const f={...start(),away:true,dialogueStop:'wreck',line:1,winter:{index:2,active:true,beat:1}};
  restoreSettlement(f);
  assert.equal(passage(f),null);
  f.away=false;
  assert.equal(passage(f)?.id,'wreck');
  assert.deepEqual(f.winter,{index:2,active:false,beat:1});
  f.dawn.trust={Kasumi:'1'};
  settle(f,'railHome');
  assert.equal(f.dawn.trust.Kasumi,2);
}
{
  const f={...start(),keepsake:'book',winter:{tea:1,bread:1}};
  const p={hp:10,maxHp:100,stats:{lostForest:f}};
  assert.match(winterSupplies(f),/tea · \+29 HP/);
  assert.match(winterSupplies(f),/roll · \+17 HP/);
  useWinterSupply(p,'tea');
  useWinterSupply(p,'bread');
  assert.equal(p.hp,56);
}

assert.equal(provisionAmount({keepsake:'book'},50),58);
assert.equal(provisionAmount({keepsake:'book'},50,true),75);
assert.equal(provisionAmount({keepsake:'book'},-3,true),-3);
assert.equal(provisionAmount(undefined,50,true),65);
console.log('Winter, restored stops, trust, both shelter routes and legacy saves passed');

{
  const f={...start(),step:10,line:'0',dialogueStop:'linen',household:{spoon:'3',linen:'2',tea:'1',peel:'bad'}};
  restoreSettlement(f);
  assert.equal(passage(f).id,'linen');
  assert.deepEqual(f.household,{spoon:3,linen:2,tea:1});
  f.seen.linen='bridge';
  restoreSettlement(f);
  assert.deepEqual([f.interlude,f.line,f.dialogueStop],[undefined,undefined,undefined]);
  assert.equal(f.household.linen,2);
}
for(const [spoon,linen,label] of [[0,0,'Lily'],[1,0,'Leo'],[2,0,'Table'],[3,0,'Table'],[3,1,'Tubs'],[3,2,'Bed']]){
  const f={...start(),step:9,seen:{boundary:'listen',shelter:'raise'},household:{spoon:String(spoon),linen}};
  restoreSettlement(f);
  const L=chapterLayout('washHome',f);
  populate(L,f);
  const target=houseTarget(L,{});
  assert.equal(target.label,label);
  if(label==='Bed')assert.ok(target.x>7);
  if(spoon<3){
    interact(L,f,{resident:'Leo'});
    assert.match(L.house.text,spoon===0?/Lily/:/bowl/);
  }
}
for(const [seen,pattern] of [[{},/candle/],[{linen:'bridge'},/bridge/],[{linen:'trade'},/needle/],
  [{homework:'six'},/Count again/],[{homework:'seven'},/Seven posts/]]){
  const f={...start(),step:14,age:15,seen,family:'time',roomNotes:{'washHome:quilt':true}};
  const L=chapterLayout('washHome',f);
  const read=id=>findScene(L.pieces.find(p=>p[0]===id&&p[5].act.find)[5].act,f).lines[0][2];
  assert.match(read('study'),pattern);
  assert.match(read('quilt'),/drawer/);
  assert.doesNotMatch(roomNotes(f),/said yes/);
}

// Interrupted main pages and completed stops sometimes share a save.
for(const [step,seen,household,line,expected] of [
  [5,{}, {},1,undefined],[8,{rest:'song'},{},2,undefined],
  [8,{safeRoad:true},{},1,undefined],[8,{farewell:true},{},2,2],
  [9,{safeRoad:true},{},0,0],[9,{boundary:'teach'},{},1,undefined],
  [9,{}, {spoon:'1'},2,undefined],[9,{shelter:'raise'},{},4,undefined],
  [10,{shelter:'drip'},{spoon:3,linen:1},1,1],[10,{linen:'trade'},{},1,undefined],
  [13,{safeRoad:true},{},1,1],[13,{cuffs:'blue'},{},1,undefined]
]){
  const f={...start(),age:undefined,dawn:{road:1,trust:{Daniel:2}},step,seen,household,line};
  restoreSettlement(f);
  assert.equal(f.line,expected);
  assert.deepEqual(f.dawn.trust,{Daniel:2});
  if(step===8&&seen.safeRoad)assert.equal(fieldTip(f)[0],'The handcart');
  const again=structuredClone(f);
  restoreSettlement(again);
  assert.deepEqual(again,f);
}
for(const farewell of [true,undefined,'wick','wrist']){
  const f={...start(),step:8,line:2,seen:{farewell}};
  const text=roadLine(f)[2];
  assert.equal(text.includes('wick'),farewell==='wick');
  assert.equal(text.includes('wrist'),farewell==='wrist');
}
for(const [step,escapeItem,wrong] of [[5,'mitten',/mitten/],[8,'scarf',/scarf/]]){
  assert.doesNotMatch(roadLine({...start(),step,line:1,household:{response:'help',escapeItem}})[2],wrong);
}

// An old completion flag is not an answer. Echo only a recorded promise
// while the player waits with Elias's second cup.
for(const farewell of ['wick','wrist',true])for(const promise of ['light','home',true]){
  const f={...start(),cuts:0,line:0,seen:{farewell},promise};
  const text=roadLine(f)[2];
  assert.equal(text.includes('white flame'),farewell==='wick');
  assert.equal(text.includes('wrist'),farewell==='wrist');
  assert.equal(text.includes('got home'),promise==='home');
  assert.equal(text.includes('I kept the lamp lit'),promise==='light');
}
{
  const f={...start(),dawn:{firstBridge:true},seen:{eastTrack:true},study:true,winter:{index:8,gift:true}};
  assert.doesNotMatch(memories(f),/bridge drawings|anatomy notes|short steps|chisel marks/);
  assert.doesNotMatch(passage(f).lines.flat().join(' '),/rice|flour|chisel/);
  assert.doesNotMatch(winterNotes(f),/covered basket|packed both|left a roll/);
}

// Standard age twelve names the place and the live button, for every
// choice and for older slots that never recorded one.
{
  const {objective,trail}=await import('../js/eclipse/forest.js');
  const slot=(step,seen={},extra={})=>({campaign:true,edition:1,mode:'standard',age:12,step,dawn:{intro:1},seen,...extra});
  const read=(f)=>{const old=structuredClone(f),goal=objective(f),tip=fieldTip(f)[1];assert.deepEqual(f,old,'read-only');return {goal,tip}};
  const bend=/Choose Lead at the bend north of the lamp/;
  for(const [seen,help,extra] of [
    [{rest:'song'},/Count steps/],[{rest:'shoulder'},/lean on you/],
    [{},/take the west road/,{dialogueStop:'safeRoad',interlude:true,line:0}],
    [{rest:true},/take the west road/],[{safeRoad:true},/Meet the cart/]
  ]){
    const {goal,tip}=read(slot(8,seen,extra));
    assert.match(goal.hint,help);
    assert.match(goal.hint,/bend north of the lamp/);
    if(!seen.safeRoad)assert.match(goal.hint,bend);
    if(!seen.rest||seen.rest===true)assert.doesNotMatch(goal.hint,/Count steps|lean on you/);
    assert.match(tip,/bend north of the lamp.*choose Lead/);
  }
  const done={safeRoad:true};
  for(const [step,seen,verb,extra] of [
    [9,done,'Listen'],
    [9,{...done,boundary:'teach'},'Untie'],
    [9,{...done,boundary:'teach'},'Build',{dawn:{trust:{Daniel:1}}}],
    [9,{...done,guyRope:true},'Build'],
    [9,{...done,shelter:'drip'},'Supper'],
    [10,done,'Sort'],[10,{...done,linen:'bridge'},'Deliver'],
    [11,done,'Draw'],[12,done,'Pour'],[13,done,'Fit']
  ]){
    const f=slot(step,seen,extra),{goal,tip}=read(f),name=step+' '+verb;
    assert.equal(goal.verb,verb,name);
    assert.ok(goal.hint.includes(verb),name+': '+goal.hint);
    assert.ok(tip.includes(verb),name+': '+tip);
    assert.notEqual(tip,goal.hint,name);
    assert.doesNotMatch(tip,/Walk up to the person/,name);
    assert.doesNotMatch(goal.hint,/Go northeast|Walk (north|south)/,name);
  }
  const hard={mode:'hardcore'};
  assert.match(objective(slot(9,{...done,boundary:'teach'},hard)).hint,/^Go northeast/);
  assert.match(objective(slot(8,{rest:'song'},hard)).hint,/Walk north/);
  assert.equal(objective(slot(11,done,hard)).hint,trail[11].hint);
  for(const other of [hard,{edition:0},{campaign:false}]){
    assert.doesNotMatch(objective(slot(9,{...done,boundary:'teach'},other)).hint,/Choose Untie/);
    assert.match(fieldTip(slot(9,done,other))[1],/Walk up to the person/);
  }
  assert.match(fieldTip(slot(13,done,{age:13}))[1],/Walk up to the person/);
  console.log('Age-twelve landmarks, action names and older slots passed');
}

// Run the shipped button dispatch at the marker and far from it, then
// compare it with the advice, including slots repaired on load.
{
  const {readFileSync}=await import('node:fs');
  const forest=await import('../js/eclipse/forest.js');
  const {passage,sealReady,lampPaving}=await import('../js/eclipse/passage.js');
  const {returnLandmark}=await import('../js/eclipse/field-guide.js');
  const {objective,trail,practice,inWard}=forest;
  const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
  const cut=(from,to)=>{
    const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
    assert.ok(a>=0&&b>a,'missing '+from);
    return source.slice(a,b);
  };
  const code=cut('const storyTargets=','function useAction()')+cut('function forestActionReady(','function stageForestEnemy(')+
    'return ()=>{const useSkip=false,chapter=P.stats.lostForest;\n'+
    cut('  if(!useSkip&&forestActionReady()','  if(onForestPath()&&!G3.indoor){')+'return null}';
  const promptAt=(f,x,y)=>{
    const env={P:{x,y,jz:0,stats:{lostForest:f}},T:16,CH:{},G3:{indoor:false},traveling:false,run:null,
      HUNT:{busy:()=>false},childActive:()=>false,childReady:()=>false,inForestChapter:()=>true,
      passage,sealReady,practice,winterGoal:()=>null,inWard,trail,lampPaving,
      dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)};
    return new Function(...Object.keys(env),code)(...Object.values(env))();
  };
  const slot=(step,seen={},extra={})=>({campaign:true,edition:1,mode:'standard',age:12,step,dawn:{intro:1},seen,...extra});
  const button=(f,x,y)=>promptAt(f,x,y)?.k;
  const detail={Sort:'Amelia',Deliver:'Linen',Draw:'Ward well',Pour:'Water'};
  function agree(f,verb){
    const before=structuredClone(f),goal=objective(f),tip=fieldTip(f)[1],name=JSON.stringify(f);
    const action=promptAt(f,goal.x,goal.y);
    assert.equal(action?.k,verb,name);
    if(detail[verb])assert.equal(action.sub,detail[verb],name);
    if(verb!=='Supper'&&verb!=='Fit')assert.equal(objective(f),goal,'reuse the unchanging stop for '+verb);
    assert.ok(goal.hint.includes(verb),name+': '+goal.hint);
    assert.ok(tip.includes(verb),name+': '+tip);
    assert.equal(button(f,goal.x,goal.y+40*16),undefined,name);
    // Held and far away: name the marker's place, never a button to press there.
    const held={...f,away:true},place=returnLandmark(held,goal),advice=fieldTip(held,{returnGoal:goal})[1];
    assert.ok(place&&advice.includes('Return to '+place),name+': '+advice);
    assert.doesNotMatch(advice,new RegExp('(Choose|Tap) '+verb),name);
    assert.deepEqual(f,before,'read-only');
  }
  const done={safeRoad:true};
  agree(slot(8,{rest:'song'}),'Lead');
  const cart=slot(8,{rest:'song'},{child:{done:true,said:{lastSupper:'rag'}}});
  const cloth=objective(cart);
  assert.equal(objective(cart),cloth);
  assert.match(cloth.lines.at(-1)[2],/folded cloth/);
  cart.child.said.lastSupper='stool';
  cart.seen.rest='shoulder';
  const wedge=objective(cart);
  assert.match(wedge.lines.at(-1)[2],/cartwheel/);
  assert.match(wedge.hint,/lean on you/);
  assert.match(cloth.hint,/Count steps/);
  for(const [step,seen,verb,extra] of [
    [9,done,'Listen'],[9,{...done,boundary:'teach'},'Untie'],[9,{...done,guyRope:true},'Build'],
    [9,{...done,shelter:'drip'},'Supper'],[9,{},'Supper'],[9,{boundary:'teach'},'Supper'],
    [10,done,'Sort'],[10,{...done,linen:'bridge'},'Deliver'],
    [11,done,'Draw'],[12,done,'Pour'],[13,done,'Fit']
  ])agree(slot(step,seen,extra),verb);

  // Older step nine slots are repaired to the well before anyone reads them.
  const older=slot(9);restoreSettlement(older);agree(older,'Listen');
  // A recorded linen answer wins over its stale page, before and after repair.
  const page={dialogueStop:'linen',interlude:true,line:0};
  const stale=slot(10,{...done,linen:'trade'},page);
  assert.equal(objective(stale).verb,'Deliver');
  assert.ok(objective(stale).hint.includes('Deliver')&&fieldTip(stale)[1].includes('Deliver'));
  assert.equal(button(stale,trail[10].x,trail[10].y),undefined,'no button behind a pending page');
  restoreSettlement(stale);assert.equal(stale.dialogueStop,undefined);agree(stale,'Deliver');
  const unread=slot(10,done,page);restoreSettlement(unread);
  assert.equal(objective(unread).verb,'Sort');
  assert.ok(objective(unread).hint.includes('Sort')&&fieldTip(unread)[1].includes('Sort'));
  delete unread.line;delete unread.interlude;delete unread.dialogueStop;
  agree(unread,'Sort');
  // Answering or restoring the fitting ends the age-twelve washhouse override.
  const fitted=slot(13,done);settle(fitted,'cuffs','blue');fitted.seen.cuffs='blue';
  const repaired=slot(13,{...done,cuffs:'green'});restoreSettlement(repaired);
  for(const f of [fitted,repaired]){
    assert.equal(f.age,13);
    const goal=objective(f);
    assert.equal(goal.id,'handle');
    assert.equal(returnLandmark({...f,away:true},goal),'');
    assert.equal(button(f,goal.x,goal.y),'Mend');
  }
  console.log('Age-twelve buttons, distant advice and repaired slots passed');
}
