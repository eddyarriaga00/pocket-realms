import assert from 'node:assert/strict';
import {lightWell,wellDark,wellLamp,wellMemory,restoreExam} from '../js/eclipse/exam.js';
import {memories,passage,sealReady} from '../js/eclipse/passage.js';
import {guideMemory} from '../js/eclipse/field-guide.js';
import {objective} from '../js/eclipse/forest.js';
import {VOICE_LINES,voiceName,createVoice} from '../js/eclipse/voice.js';

import {washhouseMemory} from '../js/eclipse/personal-history.js';
import {roadLine} from '../js/eclipse/settlement.js';
import {NARRATOR_CUES} from '../js/eclipse/narrator-cues.js';
import {pageReader} from '../js/eclipse/voice.js';
import {westRoadShot} from '../js/eclipse/director.js';

const copy=f=>JSON.parse(JSON.stringify(f));
const night=(asked,extra={})=>({campaign:true,edition:1,publicExam:true,step:19,age:18,seen:{},
  ...(asked?{child:{done:true,said:{lamp:asked}}}:{}),...extra});

for(const [asked,key,note] of [['far','someone',/nobody came this far/],['why','inside',/monsters saw our light/],
  [undefined,null,/for the last cart/],['maybe',null,/for the last cart/]]){
  const f=night(asked);
  const before=copy(f),stop=passage(f);
  assert.equal(wellLamp(f),'dark');
  assert.match(objective(f).hint,/well lamp is still dark/);
  assert.equal(wellMemory(f),'');
  assert.equal(lightWell(f,416.5,199.7),null);
  assert.deepEqual(f,before);
  assert.deepEqual(lightWell(f,416.5,205.5),{memory:key});
  if(key)assert.equal(voiceName('Elias',VOICE_LINES[key]),key);
  assert.deepEqual(f,{...before,seen:{wellLamp:true}},'no score, choice or cursor changes');
  assert.deepEqual(passage(f),stop);
  assert.doesNotMatch(objective(f).hint,/well lamp/);
  const saved=copy(f);
  restoreExam(saved);
  assert.equal(wellLamp(saved),'lit');
  assert.equal(lightWell(saved,415,205.5),null,'replay does nothing');
  for(const read of [wellMemory,memories,guideMemory])assert.match(read(saved),note);
  assert.doesNotMatch(wellMemory(saved),/until everyone was inside/);
  if(!asked||asked==='maybe')assert.doesNotMatch(wellMemory(saved),/seven|Elias/);
  assert.doesNotMatch(wellMemory({...saved,sealed:true,step:20,done:true}),/everyone was inside/,'progress alone proves no rescue');
  const sealed={...saved,sealed:true,step:20,seen:{...saved.seen,escort:true}};
  assert.equal(wellLamp(sealed),'lit');
  assert.match(memories(sealed),note);
  assert.equal(/until everyone was inside/.test(wellMemory(sealed)),asked==='why');
  assert.match(memories({...sealed,step:21,done:true,college:{}}),note);
  assert.equal(wellLamp({...sealed,done:true}),null);
}

// Earlier reflections stay beside the lamp.
for(const [seen,earlier] of [[{watch:'rope'},/driver’s rope/],[{watch:'lamp'},/signal lamp at the south gate/],
  [{cart:'wait'},/signalled again/],[{cart:'scout'},/straggler/],[{board:'two'},/two wardens/]])
  for(const step of [19,20]){
    const note=guideMemory(night('far',{step,seen:{...seen,wellLamp:true}}));
    assert.match(note,/nobody came this far/);
    assert.match(note,earlier);
  }

// Interrupted mid-rescue: the lamp is still offered and the open page is untouched.
{
  const f=night('far',{seen:{cart:'wait',watch:'rope'},interlude:true,line:1,dialogueStop:'snag'});
  restoreExam(f);
  assert.ok(lightWell(f,415,205.5));
  assert.equal(f.line,1);
  assert.equal(f.dialogueStop,'snag');
}
// Too late, out of the story, or an old save: nothing is offered or claimed.
for(const extra of [{edition:0},{mode:'hardcore'},{seen:{escort:true}},{sealed:true},{away:true},{done:true},{step:18},{step:20},{publicExam:false},{campaign:false}]){
  const f=night('why',extra);
  assert.ok(!wellDark(f));
  assert.equal(lightWell(f,415,205.5),null);
  assert.equal(wellMemory(f),'');
}
assert.equal(wellLamp(night('why',{step:20})),null);
assert.ok(sealReady(night('far',{seen:{escort:true}})),'an unlit lamp never gates the seal');
// A matching name is not playback: the subtitle must actually fetch the recording.
globalThis.requestAnimationFrame=()=>0;
globalThis.document={hidden:false};
for(const key of ['someone','inside']){
  const asked=[];
  const voice=createVoice(()=>({ctx:{state:'running',currentTime:0,resume:async()=>{}},bus:{}}),
    url=>{asked.push(url.pathname.split('/sounds/')[1]);return Promise.resolve({ok:false})});
  const row={isConnected:true,classList:{add(){},remove(){}},querySelector:()=>null};
  assert.equal(voice.subtitle('Elias',VOICE_LINES[key],row),undefined,'ordinary subtitles cannot reach it');
  const clip=voice.recall('Elias',VOICE_LINES[key],row);
  assert.deepEqual(asked,['voice/elias/'+key+'.mp3']);
  clip.stop();
}

// Arriving at the Arlens' window on a saved final page. No new cursor.
const cart={campaign:true,edition:1,mode:'standard',dawn:{intro:1},age:12,step:9,seen:{safeRoad:true},line:4};
for(const evening of ['hand','light','later',null]){
  const f=copy(evening?{...cart,child:{done:true,said:{evening}}}:cart),before=copy(f);
  const expected=evening==='hand'||evening==='light'?evening:'kettle';
  assert.equal(washhouseMemory(f),expected);
  const [image,title,text]=roadLine(f);
  const cue=NARRATOR_CUES['washhouse-'+expected];
  assert.equal(text,cue.text);
  assert.equal(pageReader(title,text),'Narrator');
  assert.equal(image,'city');
  let last=0,offset=0;
  for(const [at,phrase] of cue.breaks){
    assert.ok(at>last&&text.indexOf(phrase)>offset);
    last=at;offset=text.indexOf(phrase);
  }
  for(const wide of [false,true]){
    const view=(t,still=false)=>westRoadShot(copy(f),image,4,t,still,wide,true);
    assert.deepEqual(view(0,true),view(99,true));
    assert.equal(view(3,true).windowMoth,null);
    if(expected==='hand'){
      const prev=westRoadShot(f,'ticket',3,10,false,wide,true);
      for(const key of ['mark','at','yaw','y','dist','pitch','cup','grip'])assert.deepEqual(view(0)[key],prev[key],key);
      assert.equal(view(0).talk,false);
      assert.equal(view(5.7).release,0);
      assert.ok(view(6.5).release>1-view(6.5).cup);
      assert.equal(view(7.42).cup,0);
      assert.equal(view(7.42).release,1);
      assert.equal(view(7.52).beat,'gate');
    }else if(expected==='light'){
      assert.equal(view(4).windowMoth,null);
      assert.equal(view(4.12).windowMoth,0);
      assert.ok(view(11).at.x<414);
    }else{
      assert.equal(view(6).windowMoth,null);
      assert.ok(view(6).at.x>415);
    }
  }
  assert.deepEqual(f,before);
}
for(const changes of [{mode:'hardcore'},{edition:0},{away:true},{interlude:true},{step:10},{age:13},{seen:{}}])
  assert.equal(washhouseMemory({...cart,...changes}),'');

console.log('Well lamp branches, interruption, replay, unknown answers and old saves passed');
