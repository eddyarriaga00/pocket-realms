// The route is reconstructed from existing save fields. A player can enter
// the cottage early, leave during an errand, or skip the room by knocking.
import assert from 'node:assert/strict';
import {firstNight,objective,restoreStoryCursor} from '../js/eclipse/forest.js';
import {guideMemory} from '../js/eclipse/field-guide.js';
import {storyCue} from '../js/eclipse/score.js';
const f={edition:1,step:0,seen:{},household:{}};
import {passage,memories,restoreAwakening} from '../js/eclipse/passage.js';
// The guide and notebook must agree after packing, including on a held save.
for(const [farewell,expected] of [['wick',/spare spool/],['wrist',/rest of the thread from my wrist/],[undefined,/measuring spool/]]){
  const saved={campaign:true,edition:1,mode:'standard',step:5,dawn:{},age:12,cuts:3,
    seen:{railHome:true,farewell},keepsake:'thread'};
  const note=guideMemory(saved);
  assert.match(note,expected);
  assert.ok(memories(saved).includes(note));
  const held={...JSON.parse(JSON.stringify(saved)),away:true};
  assert.equal(guideMemory(held),note);
  assert.ok(memories(held).includes(note));
  // Taking the cottage notes along must not erase which spool this was.
  assert.ok(memories({...held,step:6,study:'bridge'}).includes(note));
  assert.match(guideMemory({...saved,mode:'hardcore'}),/used to measure me/);
  assert.match(guideMemory({...saved,study:'bridge'}),/drawings/);
}
for(const firstBridge of [undefined,'mine']){
  const night={edition:1,age:12,step:1,dawn:{road:1,firstBridge},seen:{}};
  const post=passage(night);
  assert.equal(post.lines.length,3);
  assert.match(post.lines[2][2],/Stay outside/);
  assert.match(objective(night).hint,/Recall/);
  assert.doesNotMatch(firstNight(night),/choose Supper/);
  night.supperWalk='going';
  assert.match(objective(night).title,/Yesterday/);
  night.supperWalk='back';
  assert.match(firstNight(night,'keeperHome'),/Yesterday/);
  assert.match(objective(night).title,/Tonight/);
  delete night.supperWalk;
  night.seen.measure=true;
  assert.match(objective(night).hint,/Elias.*red thread.*Enter cottage/);
  assert.match(firstNight(night),/Elias.*red thread.*Enter cottage/);
  night.household={thread:2};
  assert.match(objective(night).hint,/back inside/);
}
for(const road of [false,true]){
  const old={edition:1,step:1,dawn:{road},seen:{waking:true,measure:true}};
  const html=firstNight(old);
  assert.equal(html.match(/aria-current/g)?.length,1);
  assert.match(html,/Reach the cottage/);
  assert.doesNotMatch(html,/old road north|Escape the roots/);
  assert.doesNotMatch(memories(old),/on the sill/);
  for(const sillReply of [false,true]){
    old.dawn.sillReply=sillReply;
    assert.match(memories(old),sillReply?/There you are/:/never finished/);
    if(!sillReply){
      for(const [n,line] of [[0,/stayed quiet/],[1,/knocked once/],['1',/never finished/]]){
        old.dawn.sillKnocks=n;
        assert.match(memories(old),line);
      }
      delete old.dawn.sillKnocks;
    }
  }
}
const bypass=firstNight({edition:1,step:0,dawn:{road:true},seen:{waking:true,lantern:true,tags:true,berries:true,trunk:'passed'}});
assert.match(bypass,/Pass the fallen cedar/);
assert.doesNotMatch(bypass,/Climb the fallen cedar/);
const h=f.household;
const check=(match,inside=false)=>{
  const json=JSON.stringify(f);
  const html=firstNight(f,inside?'keeperHome':null);
  assert.equal(JSON.stringify(f),json);
  assert.doesNotMatch(html,/undefined|null/);
  assert.equal(html.match(/aria-current/g)?.length,1);
  assert.match(html.split('aria-current')[1].split('</li>')[0],match);
  return html;
};
assert.doesNotMatch(check(/hare/),/Elias|Arlen|sword|window/);
f.seen.snare='track';
assert.doesNotMatch(check(/lamp/),/Free the hare|choose Supper/);
assert.match(firstNight({...f,step:1}),/choose Supper/);
h.peel=3;
assert.match(check(/south mat/,true),/good bowl/);
f.step=1;check(/twelfth/);
const notch=objective(f);
assert.equal(storyCue(f),'forest');
f.supperWalk='going';check(/Walk home/);
assert.equal(storyCue(f),'hearth');
assert.deepEqual([objective(f).x,objective(f).y],[440.5*16,201.9*16]);
f.supperWalk='back';check(/twelfth/);
assert.equal(storyCue(f,'keeperHome'),'hearth');
assert.equal(storyCue(f),'forest');
assert.deepEqual([objective(f).x,objective(f).y],[notch.x,notch.y]);
delete f.supperWalk;
f.seen.measure=true;
check(/Reach the cottage/);
check(/Speak to Elias/,true);
h.thread=1;
check(/Take the measuring cord/,true);
check(/Go back through/);
h.thread=2;check(/Bind/,true);
h.thread=3;check(/answer/,true);
h.escape='latched';f.promise='light';check(/latch/,true);
h.escape='open';check(/Climb out/,true);
f.step=2;h.escape='outside';check(/Pull the cord/);
h.tug=true;check(/Pull again/);
h.escape='safe';check(/Look back/);
f.seen.farewell='wick';check(/red banners/);
f.household={};delete f.seen.farewell;
assert.doesNotMatch(check(/Look back/),/window|Bind|cord/);
console.log('First night tasks passed for both routes, indoor errands and two tugs');

// A practice visit can be interrupted at either pull without consuming the
// measuring thread. The real window latch is reserved for the escape.
const {populate,houseActions,houseHint,interact,tickHouse}=await import('../js/eclipse/household.js');
const {chapterLayout,roomNotes,findScene}=await import('../js/eclipse/interiors.js');
const visit=state=>{
  const layout=chapterLayout('keeperHome',state);
  populate(layout,state);
  return layout;
};
for(const practiced of [false,true]){
  const state={step:0,edition:1,seen:{},household:{peel:2}};
  let L=visit(state);
  const byWindow=()=>houseActions(L,10,1.2);
  const use=job=>{
    const action=byWindow().find(a=>a.job===job);
    assert.ok(action,job);
    interact(L,state,action);
  };
  assert.ok(!houseActions(L,4,1.2).some(a=>a.job==='practice'));
  use('practice');use('firstPull');
  tickHouse(L,10,10,1.2);
  assert.match(houseHint(L)[1],/Tug again/);
  assert.deepEqual(state.household,{peel:2});
  tickHouse(L,.1,7,3.2);
  assert.equal(L.house.drill,0);
  use('practice');use('firstPull');
  if(practiced){
    use('replyPull');
    assert.match(roomNotes(state),/I heard you/);
    assert.equal(byWindow().length,0);
  }
  L=visit(JSON.parse(JSON.stringify(state)));
  assert.equal(!!byWindow().find(a=>a.job==='practice'),!practiced);
  assert.equal(L.house.drill,undefined);
  state.step=1;state.seen.measure=true;
  L=visit(state);
  assert.equal(byWindow().length,0);
  const act=L.pieces.find(([key])=>key==='study')[5].act;
  assert.match(findScene(act,state).lines[0][2],/Pull twice/);
  L.house.escape='latched';
  use('latch');
  assert.equal(!!houseHint(L)[1].includes('practiced'),practiced);
  assert.equal(byWindow()[0].k,'Climb out');
  state.step=5;
  L=visit(state);
  assert.equal(byWindow().length,0);
  assert.doesNotMatch(findScene(act,state).lines[0][2],/second pull|practice by the window/);
}
console.log('Optional window lesson, interrupted practice, old saves, real latch and quiet return passed');

const {outsidePull,slackDrop}=await import('../js/eclipse/thread.js');
{
  const f={edition:1,step:0,seen:{},household:{}};
  const L=visit(f),h=L.house;
  function pull(job){
    const action=houseActions(L,10,1.1).find(a=>a.job===job);
    assert.ok(action,job);interact(L,f,action);
  }
  pull('practice');pull('firstPull');pull('replyPull');
  tickHouse(L,.56,10,1.1);assert.equal(h.answered,1);
  tickHouse(L,.41,10,1.1);assert.equal(h.answered,2);
  tickHouse(L,1,10,1.1);
  pull('repeatPull');pull('replyPull');
  tickHouse(L,1.6,10,1.1);assert.equal(h.answered,0);
  tickHouse(L,.6,10,1.1);assert.equal(h.answered,1);
  tickHouse(L,.42,10,1.1);assert.equal(h.answered,2);
  tickHouse(L,1,10,1.1);
  pull('repeatPull');pull('replyPull');
  tickHouse(L,.12,5,4);tickHouse(L,3,10,1.1);
  assert.equal(h.drill,0);assert.equal(h.answered,0);
  assert.deepEqual(f.household,{practiced:true});
  f.step=2;f.household.escape='outside';
  assert.equal(outsidePull(f.household),'first');
  f.household.tug=true;
  assert.equal(outsidePull(f.household),'second');
  assert.match(objective(f).hint,/lamp.*pull once more/);
  f.household.slack=true;
  const restored=JSON.parse(JSON.stringify(f));
  assert.equal(outsidePull(restored.household),'look');
  assert.match(objective(restored).hint,/lamp.*Look back/);
  assert.equal(slackDrop(0),0);assert.equal(slackDrop(.72),1);
  assert.ok(slackDrop(.4)<slackDrop(.6));
  assert.equal(outsidePull({escape:'safe'}),null);
}
console.log('Window replies, interrupted waits and restored slack thread passed');

import {landmarkNote} from '../js/eclipse/atlas.js';
{
  const storm={campaign:true,edition:1,step:1,age:12,dawn:{road:1},seen:{}};
  for(const id of ['cottage','post']){
    assert.match(landmarkNote(id,storm)[1],/Tonight/);
    assert.match(landmarkNote(id,{...storm,supperWalk:'going'})[1],/Yesterday/);
    assert.match(landmarkNote(id,{...storm,seen:{measure:true}})[1],/Enter cottage/);
  }
  assert.doesNotMatch(firstNight(storm),/Remember Elias/);
  storm.seen.measure=true;
  assert.match(firstNight(storm),/Optional memory · Remember Elias/);
  assert.doesNotMatch(firstNight(storm,'keeperHome'),/Remember Elias/);
  for(const response of ['warn','search','help','freeze'])
    assert.doesNotMatch(firstNight({...storm,household:{response}}),/Remember Elias/);
  storm.dawn.firstBridge='home';
  assert.doesNotMatch(firstNight(storm),/Remember Elias/);
}

// The second shot is optional. A bookmark never advances the quest or
// claims a memory the player hasn't filed in the notebook yet.
{
  const {pillowPending,cottageHint}=await import('../js/eclipse/interiors.js');
  const bed='keeperHome:quilt',desk='keeperHome:study';
  const f={campaign:true,edition:1,dawn:{road:1},step:5,age:12,cuts:1,cottagePage:'moon',
    roomNotes:{[bed]:true,[desk]:true},household:{tug:true}};
  const copy=JSON.parse(JSON.stringify(f));
  restoreStoryCursor(copy);
  assert.equal(pillowPending(copy),true);
  assert.match(cottageHint(copy)[1],/Resume/);
  assert.match(objective(copy).title,/1 \/ 3/);
  assert.doesNotMatch(roomNotes(copy),/watching over me|two back/);
  for(const step of [0,1,8])assert.equal(pillowPending({...copy,step}),false);
  assert.doesNotMatch(findScene({find:desk},copy).lines[0][2],/second pull|answer should/);
  assert.match(roomNotes(copy),/pull of the cord/);
  assert.match(roomNotes({...copy,household:{}}),/ink has turned brown/);
  assert.doesNotMatch(roomNotes(copy),/make for the birches/);
  // Once filed, the drawing remains a memory on the way out of the
  // forest. A partial slot doesn't prove the second pull.
  for(const household of [{},{tug:true},{slack:true},{escape:'safe'}]){
    const atDawn=roomNotes({...copy,household});
    const packed=JSON.parse(JSON.stringify({...copy,step:6,household}));
    restoreStoryCursor(packed);
    assert.equal(roomNotes(packed),atDawn);
  }
  for(const prior of [{step:1},{mode:'hardcore'},{edition:0},{dawn:null}])
    assert.match(roomNotes({...copy,...prior}),/make for the birches/);
  copy.household={escape:'safe'};
  assert.match(findScene({find:desk},copy).lines[0][2],/answer should/);
  assert.match(roomNotes(copy),/two back/);
  delete copy.cottagePage;
  copy.pillowRead=true;
  assert.match(roomNotes(copy),/watching over me/);
  assert.doesNotMatch(cottageHint(copy)[1],/Resume/);
  // A reader who found everything before the breach still has a new
  // sightline at dawn. Update the original page without a sixth collectible.
  const priorNotes=Object.fromEntries(['quilt','shelf','study','supper','brew'].map(id=>['keeperHome:'+id,true]));
  for(const step of [4,5]){
    const full={...copy,step,roomNotes:priorNotes,pillowRead:undefined};
    assert.match(cottageHint(full)[1],/Revisit Elias’s bed/);
    assert.equal(findScene({find:bed},full).action,'Update notebook');
    assert.match(cottageHint({...full,cottagePage:'moon'})[1],/Resume/);
    for(const done of [{pillowRead:true},{mode:'hardcore'},{edition:0}]){
      const stable={...full,...done};
      assert.match(cottageHint(stable)[1],/Five memories/);
      assert.equal(findScene({find:bed},stable).action,'Close notebook');
    }
  }
  // A supper entry from age seven is not proof the bowl was turned at twelve.
  for(const step of [4,5])for(const goodBowl of [false,true]){
    const supper={find:'keeperHome:supper'};
    const home={...copy,step,household:{goodBowl},roomNotes:priorNotes};
    const scene=findScene(supper,home);
    assert.equal(scene.action,'Update notebook');
    assert.match(scene.lines[0][2],goodBowl?/traded bowls/:/second spoon/);
    for(const older of [{step:1},{mode:'hardcore'},{edition:0}])
      assert.equal(findScene(supper,{...home,...older}).action,'Close notebook');
    const kept=JSON.parse(JSON.stringify({...home,bowlTurned:true}));
    restoreStoryCursor(kept);
    assert.equal(findScene(supper,kept).action,'Close notebook');
    assert.match(findScene(supper,kept).lines[0][2],/facing his chair/);
    assert.match(roomNotes(kept),goodBowl?/did it myself/:/second spoon/);
    assert.equal(roomNotes({...kept,step:6}),roomNotes(kept));
    assert.equal(Object.keys(kept.roomNotes).length,5);
  }
  copy.roomNotes=[];copy.cottageRest='invalid';
  restoreStoryCursor(copy);
  assert.deepEqual(copy.roomNotes,{});
  assert.equal(copy.cottageRest,undefined);
}

// Optional readings use the saved visit, never the player's current bed
// position or avatar. A repeat must not count as a new room note.
{
  const {cottageHint,cottageView}=await import('../js/eclipse/interiors.js');
  const f={step:5,roomNotes:{'washHome:quilt':true},household:{slack:true,goodBowl:true,peel:3}};
  const discoveries=chapterLayout('keeperHome',f).pieces.map(p=>p[5].act).filter(a=>a?.find);
  assert.equal(discoveries.length,5);
  assert.match(cottageHint(f)[0],/0\/5/);
  for(const act of discoveries){
    assert.equal(findScene(act,f).action,'Keep in notebook');
    assert.ok(cottageView(act.find,0,true));
    f.roomNotes[act.find]=true;
    assert.equal(findScene(act,f).action,'Close notebook');
  }
  assert.match(cottageHint(f)[1],/Five memories/);
  assert.match(roomNotes(f),/two back/);
  assert.match(roomNotes(f),/chip on mine/);
  const bed='keeperHome:quilt';
  assert.equal(cottageView(bed,0,true),'boots');
  assert.equal(cottageView(bed,1,false),'dawn');
  assert.equal(cottageView(bed,1,true),'moon');
  assert.match(findScene({find:bed},f).lines[1][1],/his pillow/);
  assert.match(findScene({find:'keeperHome:brew'},f).lines[0][2],/One curl/);
}

// The two Kasumi cameras consume different save shapes. Preserve an actual
// dismount on the eastern trail until a specific shot takes over at the rail.
{
  const {restoreSettlement,waitingMare}=await import('../js/eclipse/settlement.js');
  for(const mareAt of [[461.6,210.2],{x:'461.6',y:'210.2'}]){
    const f={edition:1,step:5,age:12,dawn:{road:1,mareAt},seen:{mareCare:'hum'},child:{mareAt}};
    restoreStoryCursor(f,498);
    restoreSettlement(f);
    assert.deepEqual(waitingMare(f),{x:461.6,y:210.2});
    assert.deepEqual(f.child.mareAt,[461.6,210.2]);
    f.dialogueStop='mareCare';
    restoreSettlement(f);
    assert.equal(waitingMare(f).x,461.6);
  }
  for(const mareAt of [{},{x:null,y:205},['',203],['bad',200],[472],[-1,220],[498,230]]){
    const f={edition:1,step:5,dawn:{mareAt},child:{mareAt}};
    restoreStoryCursor(f,498);
    assert.equal(f.child.mareAt,undefined);
    assert.equal(waitingMare(f).x,444.7);
  }
}

// Partial dawn saves from before the logging road must not replay the
// old stranger scene, suggest turning fifteen or reset the practice post.
{
  const {restoreSettlement,roadLine}=await import('../js/eclipse/settlement.js');
  const {restoreWinter}=await import('../js/eclipse/winter.js');
  const base={campaign:true,edition:1,dawn:{intro:1},step:5,line:'1',seen:{farewell:'wick'}};
  for(const extra of [{},{cuts:'1'},{winter:{index:'6',step:1,active:true,beat:'1',tea:'1'}}]){
    const copy=structuredClone({...base,...extra});
    restoreStoryCursor(copy);
    restoreWinter(copy);
    restoreAwakening(copy,4);
    restoreSettlement(copy);
    assert.equal(copy.age,12);
    assert.equal(copy.dawn.road,undefined);
    if(copy.cuts){
      assert.equal(copy.line,undefined);
      if(copy.winter){
        assert.match(objective(copy).hint,/Next: Ice/);
        assert.equal(copy.winter.tea,1);
      }else assert.match(objective(copy).title,/1 \/ 3/);
    }else{
      assert.equal(roadLine(copy)[1],'Lily');
      assert.equal(objective(copy).title,'Tea at the birches');
    }
  }
  for(const step of [0,1,2,3,4]){
    const copy=structuredClone({...base,step,child:{done:true}});
    restoreStoryCursor(copy);
    assert.equal(copy.age,12);
  }
  for(const extra of [{mode:'hardcore'},{age:15},{dawn:null},{done:true},{edition:0},{step:6},{child:{beat:1}}]){
    const copy=structuredClone({...base,...extra});
    restoreStoryCursor(copy);
    assert.equal(copy.age,extra.age);
  }
}

// A detour can show completed errands and rolls without starting a task.
{
  const {winterNotes}=await import('../js/eclipse/winter.js');
  for(const gift of ['both','share',undefined]){
    const held={campaign:true,edition:1,age:12,step:5,away:true,cuts:3,
      winter:{index:8,active:true,step:1,beat:1,bread:1,gift}};
    const before=structuredClone(held);
    const note=winterNotes(held);
    assert.match(note,/First winter · 8/);
    assert.equal(note.match(/data-winter="bread"/g)?.length,1);
    assert.doesNotMatch(note,/data-winter="toggle"|covered basket/);
    assert.equal(note.includes('packed both rolls'),gift==='both');
    assert.equal(note.includes('left a roll'),gift==='share');
    assert.deepEqual(held,before);
  }
}

// Staying to help after Kasumi is home must not ask for her return again.
{
  const {winterNotes}=await import('../js/eclipse/winter.js');
  const home={campaign:true,edition:1,mode:'standard',dawn:{},age:12,step:5,cuts:3,
    seen:{railHome:true},winter:{index:0,step:0,active:false}};
  const before=structuredClone(home);
  assert.match(winterNotes(home),/Pack at the cottage when you’re ready\. Leaving ends/);
  assert.doesNotMatch(winterNotes(home),/bringing Kasumi home/);
  assert.deepEqual(home,before);
  for(const extra of [{seen:{}},{mode:'hardcore'}])
    assert.match(winterNotes({...home,...extra}),/after bringing Kasumi home/);
  assert.match(winterNotes({...home,dawn:undefined}),/Rest at the cottage to leave childhood/);
}
