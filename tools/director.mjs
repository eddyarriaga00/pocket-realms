import assert from 'node:assert/strict';
import {crossingShot,ford} from '../js/eclipse/ford.js';
import {trail} from '../js/eclipse/forest.js';
import {postShot} from '../js/eclipse/seventh-mark.js';
import {ferryBeat,arlenShot,walkHome,echoCounter,sillFall,sillWeight,windowImpact,windowRelease,dropShot,signalShot,charcoalProgress,lastSealShot,jarSongShot,jarRhythm,burrShot,chapterShot,gripShot,splintShot,steadyShot,lampReplyShot,laundryShot,wardArrivalShot,westRoadShot,movingShot,springShot,railShot,firstRideShot,firstMount} from '../js/eclipse/director.js';

// The wrist stays in place between taps (including a restored first pull).
for(const wide of [false,true]){
  const ground={x:442.15,z:202.94};
  const falling=t=>dropShot(ground,t,wide);
  const feet=falling(.47);
  assert.equal(sillFall(-.1),0);
  assert.equal(sillFall(.47),1);
  assert.equal(feet.lift,0);
  assert.equal(feet.k,1);
  assert.equal(falling(windowRelease).k,0);
  assert.ok(gripShot(442.15,216.94,0,-1,wide).yaw<0);
  assert.ok(gripShot(440.5,214.4,0,-1,wide).yaw>0);
  assert.equal(sillWeight(windowImpact),0);
  assert.equal(sillWeight(.7),1);
  assert.equal(sillWeight(windowRelease),0);
  for(const fps of [20,30,60,120]){
    for(let i=1;i<=windowRelease*fps;i++){
      const t=i/fps,last=t-1/fps;
      assert.ok(Math.abs(sillWeight(t)-sillWeight(last))<=7.2/fps);
      assert.ok(Math.abs(falling(t).y-falling(last).y)<=6.1/fps);
    }
  }
  assert.equal(feet.at.y,ground.z);
  assert.equal(falling(1.24).lift,0);
  assert.ok(falling(1.24).dist>feet.dist);
  for(let i=1;i<=47;i++)assert.ok(falling(i/100).lift<falling((i-1)/100).lift);
  const tug=(beat,still=false)=>signalShot(440.4,210.5,beat,wide,still);
  assert.deepEqual(tug({t:.55}),tug(null));
  assert.deepEqual(tug(null),tug({second:true,t:0}));
  assert.ok(tug({second:true,t:1}).y>tug(null).y);
  assert.deepEqual(tug({t:0},true),tug({second:true,t:1},true));
  const mark=(ph,t)=>postShot({mp:{x:0,y:0,fx:0,fy:1},ph,t},!wide,true);
  assert.ok(mark(4,2).dist<mark(5,0).dist);
  for(const ph of [4,5])assert.deepEqual({...mark(ph,6),elapsed:0},mark(ph,0));
  const active=(ph,t)=>postShot({mp:{x:0,y:0,fx:0,fy:1},ph,t},!wide,false);
  const end=active(4,5),reply=active(5,0);
  for(const k of ['dist','yaw','pitch','y'])assert.ok(Math.abs(end[k]-reply[k])<1e-6);
  assert.deepEqual(end.at,reply.at);
}

// The impact follows the fall. The last line reads before his eyes close.
// A reduced-motion reader gets one fixed view through both lines.
for(const wide of [false,true]){
  const shot=(t,still=false)=>lastSealShot(20,40,t,wide,still);
  assert.equal(shot(0).pose.sink,0);
  assert.equal(shot(1.52).pose.sink,1);
  assert.equal(shot(1.52).pose.impact,1);
  assert.equal(shot(2.6).pose.breath,1);
  assert.equal(shot(3.8).pose.shut,0);
  assert.equal(shot(5.36).pose.shut,1);
  assert.equal(shot(5.36).pose.bow,1);
  for(const key of ['yaw','pitch','at','dist','y'])
    assert.deepEqual(shot(0,true)[key],shot(5.4,true)[key]);
  let last=0;
  for(let i=0;i<=625;i++){
    const {pose}=shot(i/100);
    assert.ok(last<=pose.close&&pose.close<=1);
    last=pose.close;
  }
  assert.equal(last,1);
}

// The hand and cricket trade places on the sound cues, even if the
// intervening frames never ran. Both cameras hold during a long read.
for(const wide of [false,true]){
  const song=(t,still=false)=>jarSongShot(441,235,-1.7,t,wide,still);
  const burr=(t,still=false)=>burrShot(441,206,{x:440.4,y:205.8},t,wide,still);
  for(const [i,t] of jarRhythm.entries()){
    const reply=i===1||i===4;
    const frame=song(t);
    assert.equal(frame.tap,reply?0:1);
    assert.equal(frame.answer,reply?1:0);
    assert.equal(frame.lift,1);
    if(!reply)assert.equal(frame.reach,1);
  }
  assert.equal(song(5).reach,0);
  assert.equal(song(2).listen,1);
  assert.equal(song(5.2).listen,1);
  assert.equal(burr(.93).offer,1);
  assert.equal(burr(.93).pick,1);
  assert.equal(burr(.93).pull,0);
  assert.equal(burr(1.5).pull,1);
  assert.equal(burr(1.5).drop,0);
  assert.equal(burr(2.5).drop,1);
  assert.equal(burr(2.5).pick,0);
  for(const get of [song,burr]){
    assert.deepEqual({...get(get===song?7:5),elapsed:90},get(90));
    for(const field of ['dist','at','yaw','pitch','y'])
      assert.deepEqual(get(0,true)[field],get(1.1,true)[field]);
  }
}

for(const wide of [false,true]){
  const shot=t=>gripShot(440,214,1,t,wide);
  assert.deepEqual(shot(-1),shot(0));
  assert.equal(shot(.2).k,1);
  assert.equal(shot(1).k,0);
  assert.ok(shot(.4).dist>shot(0).dist);
  for(let i=1;i<=90;i++)assert.ok(shot(i/100).k<=shot((i-1)/100).k);
}
// The shot does not depend on the player's checkpoint or mutate the choice.
for(const wide of [false,true]){
  for(const choice of ['straps','bridge']){
    const view=(page,seconds,still=false)=>crossingShot(page,choice,seconds,still,wide);
    for(let i=0;i<=4;i++){
      const a=view(i,0,true),b=view(i,8,true);
      for(const key of ['at','yaw','dist','pitch','y'])assert.deepEqual(a[key],b[key]);
      assert.ok(Math.abs(a.at.x-ford.x)<1 && Math.abs(a.at.y-ford.z)<3);
      if(i)assert.equal(view(i,0).walk,view(i-1,8).walk);
      if(i<4)assert.equal(view(i,8).fall,0);
    }
    assert.equal(view(4,0).fall,0);
    assert.equal(view(4,.15).release,0);
    for(let i=0;i<4;i++){
      assert.equal(view(i,0,true).sway,0);
      assert.equal(view(i,4).sway,view(i+1,0).sway);
    }
    assert.equal(view(4,.45).drop,choice==='bridge');
    assert.ok(view(4,.45).release>0);
    assert.equal(view(4,.45).fall>0,choice==='bridge');
    assert.ok(view(4,1.3).spray>0&&view(4,1.3).spray<1);
    for(const key of ['release','fall','spray'])assert.equal(view(4,3)[key],1);
  }
}
for(const wide of [false,true]){
  for(let page=0;page<3;page++){
    const shot=(seconds,still=false)=>splintShot(page,seconds,still,wide);
    assert.deepEqual(shot(0,true),shot(5,true));
    assert.equal(shot(0).bind,page===0?0:1);
    assert.equal(shot(2).bind,1);
    assert.equal(shot(2).listen,page===0?0:1);
    assert.equal(shot(1.5).wrist,page===2?1:0);
    assert.equal(shot(1.5).release,0);
    assert.equal(shot(3).release,page===2?1:0);
    if(page!==2)assert.ok(shot(0).dist>shot(4).dist);
    else{
      assert.ok(shot(4).dist>shot(0).dist);
      assert.equal(shot(2).rise,0);
      assert.ok(shot(3).rise>shot(3).assist);
      assert.equal(shot(4.2).assist,1);
      for(let i=1;i<300;i++){
        const a=shot((i-1)/60),b=shot(i/60);
        for(const field of ['rise','assist','yaw','dist','pitch','y'])assert.ok(Math.abs(a[field]-b[field])<.04);
      }
    }
  }
}
for(const wreck of ['steps','tide']){
  const f={step:5,age:12,dawn:{},seen:{wreck}};
  const shot=chapterShot(f,'shoreNote','',0,472,217,[]);
  assert.equal(shot.note,wreck);
  assert.equal(shot.action,'ferry');
  assert.equal(shot.snap,true);
  assert.deepEqual(movingShot(shot,0,true),movingShot(shot,4,true));
}
assert.equal(charcoalProgress(.23,false),0);
assert.ok(charcoalProgress(2.94,false)>=1);
assert.ok(charcoalProgress(0,true)>1.26);
assert.equal(charcoalProgress(0,true),charcoalProgress(3,true));
let pages=0;
trail.forEach((part,step)=>{
  if(!step)return;
  part.lines.forEach(([image,title],index)=>{
    const shot=chapterShot({step,seen:{},age:12,dawn:{}},image,title,index,440,205,[]);
    for(const interior of [false,true]){
      const view=t=>movingShot(shot,t,false,interior);
      assert.notDeepEqual(view(9),view(15));
      assert.deepEqual(movingShot(shot,0,true,interior),movingShot(shot,15,true,interior));
      for(const t of [0,3,15,3600]){
        const {yaw,pitch,dist}=view(t);
        assert([yaw,pitch,dist].every(Number.isFinite)&&dist>0);
        assert(Math.abs(yaw-(shot.yaw??0))<.2);
      }
    }
    pages++;
  });
});
assert(pages>0);
const mare={x:442,y:213};
assert.equal(springShot(0,1,mare,false).action,'wash');
assert.equal(springShot(0,4,mare,false).action,'knock');
assert.equal(springShot(0,4,mare,true).action,'wash');
assert.equal(springShot(1,0,mare,false).action,'listen');
assert.equal(springShot(0,0,mare,false).dip,0);
assert.equal(springShot(0,1.5,mare,false).dip,1);
assert.equal(springShot(0,4,mare,true).dip,1);
assert.equal(springShot(1,0,mare,true).mareYaw,springShot(0,4,mare,false).mareYaw);
console.log(pages,'trail pages and spring cuts passed');
// Visit, reply and clock rewind all reuse a shot. Never carry one cue
// across a caption boundary or replay a twitch in reduced motion.
{
  const shot={};
  ferryBeat(shot,'salt',1.9,false);
  assert.equal(shot.taste,.96);
  ferryBeat(shot,'salt',2.58,false);
  assert.equal(shot.snort,1);
  ferryBeat(shot,'salt',2.58,true);
  assert.equal(shot.snort,0);
  ferryBeat(shot,'salt',8,false);
  assert.equal(shot.beams,1);
  ferryBeat(shot,'boat',8,false);
  assert.equal(shot.beams,0);
  assert.equal(shot.tar,1);
  assert.notEqual(shot.rub,0);
  ferryBeat(shot,'boat',8,true);
  assert.equal(shot.rub,0);
  for(const [part,t] of [['ears',8],['salt',0],['salt',10.373],['boat',11]]){
    ferryBeat(shot,part,t,false);
    for(const key of ['taste','snort','beams','tar','rub'])assert.equal(shot[key],0);
  }
}
// No camera, pose or gaze reset on Continue, a choice, or restoring the reply.
for(const wide of [false,true]){
  const rail=[444.7,205.1],heading=1.1;
  const take=(index,t,back=false,still=false)=>firstRideShot({at:{}},back,index,t,still,wide,rail);
  const frame=s=>[s.at.x,s.at.y,s.dist,s.pitch,s.yaw,s.y];
  function same(a,b){
    assert.equal(a.length,b.length);
    a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-7,[v,b[i]]));
  }
  for(const i of [0,1,2]){
    const pose=s=>[...frame(s),s.palm,s.muzzle,s.nuzzle,s.step,s.pace,s.turn,s.point];
    same(pose(take(i,14)),pose(take(i+1,0)));
    assert.deepEqual(take(i,0,false,true),take(i,15,false,true));
  }
  assert.equal(take(1,3.5).palm,1);
  assert.ok(take(1,4.9).nuzzle>.95);
  assert.equal(take(2,2.6).point,1);
  assert.equal(take(3,0).turn,1);
  assert.equal(take(0,1.8,true).whistle,1);
  assert.equal(take(0,1.8,true).attention,0);
  assert.equal(take(0,3.3,true).attention,1);
  assert.equal(take(0,3.3,true).whistle,0);
  assert.deepEqual(take(0,9,true),take(1,0,true));
  assert.deepEqual(take(0,0,true,true),take(1,5,true,true));
  const first=firstMount(0,heading,wide,rail),last=firstMount(3.14,heading,wide,rail);
  same(frame(first),frame(take(3,12)));
  same([first.hx,first.hz,first.ex,first.ez,first.horseYaw],[-1.06,.63,-.97,-.82,-1.03]);
  same([last.hx,last.hz,last.ex,last.ez,last.horseYaw,last.rideYaw,last.up,last.lift],[0,0,0,0,heading,heading,1,1]);
  for(const fps of [24,30,60]){
    let prev=first;
    for(let i=1;i<3.14*fps;i++){
      const s=firstMount(i/fps,heading,wide,rail);
      for(const key of ['hx','hz','ex','ez','lift','up','horseYaw','rideYaw','yaw'])
        assert.ok(Math.abs(s[key]-prev[key])*fps<5,key);
      assert.ok(Math.hypot(s.hx-s.ex-.9,s.hz-s.ez-1.7)>.75);
      prev=s;
    }
  }
}
for(const [part,actions] of [['mareCare',['drink','burr']],['railHome',['brush']]]){
  actions.forEach((action,index)=>{
    const shot=railShot(part,index,2,mare);
    assert.equal(shot.action,action);
    assert.ok(Number.isFinite(shot.at.x+shot.at.y+shot.yaw+shot.pitch+shot.dist));
    assert.equal(movingShot(shot,12).action,action);
  });
}
assert.equal(railShot('mareCare',1,4,mare).key,'listen');
assert.equal(railShot('mareCare',1,4,mare,true).key,'burr');
const callAt=t=>railShot('railHome',0,t,mare,false,true);
assert.equal(callAt(.3).action,'comeHome');
assert.ok(callAt(.3).x>callAt(1).x&&callAt(1).x>callAt(2.4).x);
assert.ok(callAt(1).speed>0);
assert.equal(callAt(2.4).speed,0);
assert.deepEqual(callAt(2.66),railShot('railHome',0,0,mare));
assert.deepEqual(railShot('railHome',0,.3,mare,true,true),railShot('railHome',0,.3,mare,true));
assert.equal(railShot('marePalm',0,2,mare).action,'palm');
assert.deepEqual([.5,1.42,2.18,3].map(t=>railShot('mareHum',0,t,mare).key),['hum','hoof','hoof','hum']);
const stillHum=railShot('mareHum',0,0,mare,true);
assert.deepEqual(railShot('mareHum',0,2,mare,true),{...stillHum,elapsed:2});

// Standing between Lily and the washhouse door used to put the lens inside the wall.
for(const [name,v] of [['Lily',197.35],['Leo',195.6],['Daniel',195.8],['Elena',197.3]]){
  for(const x of [414.5,415.7])for(const index of [0,1]){
    const shot=chapterShot({step:16,seasons:true,interlude:true,seen:{}},'tea',name,index,x,196.5,
      [[{name,height:1},414.6,v]]);
    assert.equal(shot.speaker,name);
    for(const t of [0,4,30]){
      const {yaw,dist,pitch}=movingShot(shot,t,false,false);
      assert(shot.at.x+Math.sin(yaw)*Math.cos(pitch)*dist>415.5);
    }
  }
}
for(const dialogueStop of ['fever','vigil']){
  const shot=chapterShot({step:16,seasons:true,interlude:true,dialogueStop,seen:{}},'tea','Lily',0,414.5,196.5,[]);
  assert.equal(shot.speaker,'Lily');
  assert(Math.abs(shot.at.y-196.5)<.1&&shot.dist>4);
}

// Daniel buckles once. A long pause on the choice should hold the
// recovered pose, and reduced motion should start in that pose.
for(const wide of [false,true]){
  const shot=t=>steadyShot(t,false,wide);
  assert.deepEqual(steadyShot(0,true,wide),steadyShot(99,true,wide));
  assert.equal(shot(0).reach,0);
  assert.ok(shot(.4).stride>shot(.4).step&&shot(.4).step>0);
  assert.ok(shot(.4).pace>0&&shot(.4).close>0&&shot(.4).dip===0);
  assert.equal(shot(1.2).reach,1);
  assert.equal(shot(1.2).dip,1);
  assert.ok(shot(2.24).dip<.5&&shot(2.24).dip>0);
  assert.ok(shot(2.08).breath>shot(2.76).breath);
  assert.ok(shot(3.34).breath>shot(2.76).breath);
  for(const choice of ['song','shoulder']){
    const answer=t=>lampReplyShot(choice,t,wide);
    for(const [key,value] of Object.entries(shot(4)))assert.deepEqual(answer(0)[key],value);
    assert.equal(answer(.55).count,choice==='song'?1:0);
    assert.equal(answer(.8).count,0);
    assert.equal(answer(1.12).count,choice==='song'?1:0);
    assert.equal(answer(1.68).count,0);
    assert.equal(answer(1.68).turnSpeed,0);
    assert.equal(answer(1.68).join,1);
    assert.equal(answer(0).k,1);
    assert.equal(answer(3).k,0);
    for(let i=1;i<=90;i++)assert.ok(answer(i/30).k<=answer((i-1)/30).k);
  }
  assert.deepEqual(shot(4),shot(120));
}

// Boarding, both old supper memories and direct replies after a reload.
for(const wide of [false,true]){
  const f={campaign:true,step:8,age:12,dawn:{},seen:{rest:'song'},dialogueStop:'safeRoad',interlude:true};
  const view=(image,index,t=0,still=false)=>westRoadShot(f,image,index,t,still,wide);
  assert.equal(view('home',0).settle,0);
  assert.equal(view('home',0,2).settle,1);
  assert.equal(view('lantern',0).beat,'banner');
  assert.equal(view('home',1).beat,'board');
  for(const lastSupper of ['rag','stool']){
    f.child={said:{lastSupper}};
    assert.equal(view('home',2).beat,lastSupper==='rag'?'cloth':'chock');
  }
  f.seen.safeRoad=true;
  assert.equal(view('home',0).beat,'ready');
  f.step=9;
  assert.equal(view('tea',0),undefined);
  delete f.interlude;delete f.dialogueStop;
  const before=JSON.stringify(f);
  for(const [i,image] of ['tea','ticket','ticket','ticket','city'].entries()){
    const shot=view(image,i);
    assert.equal(shot.beat,['tea','daniel','child','elena','gate'][i]);
    assert.equal(shot.mark.x<420,i>0);
    assert.deepEqual(view(image,i,0,true),view(image,i,40,true));
    assert.deepEqual(view(image,i,5),view(image,i,120));
  }
  assert.equal(JSON.stringify(f),before);
  assert.equal(view('tea',0,1).grip,0);
  assert.equal(view('tea',0,2.4).grip,1);
  for(let frame=0;frame<=180;frame++){
    const shot=view('tea',0,frame/60);
    assert.ok(!shot.letGo||(shot.take===1&&shot.cup===1));
    assert.ok(!shot.lift||shot.cup===1);
    assert.ok(shot.squeeze>=0&&shot.squeeze<=1);
  }
  assert.equal(view('tea',0,0,true).steady,1);
  assert.equal(view('tea',0,0,true).letGo,1);
  assert.equal(view('tea',0,0,true).lift,0);
  assert.ok(westRoadShot(f,'ticket',3,2,false,wide,true).y>view('ticket',3,2).y);
  delete f.dawn;
  assert.equal(view('tea',0),undefined);
}

for(const wide of [false,true])for(const arm of [-1,1]){
  const h={x:32,y:48,counterY:65.6,openArm:arm,counterYaw:0},p={x:32,y:0};
  const frame=gentle=>echoCounter(h,p,16,wide,gentle);
  const fixed=frame(true),start=frame(false);
  assert.equal(start.arm,-arm);
  h.y+=35.2;h.counterTime=0;h.returnOffset=35.2;
  assert.deepEqual(frame(false),start);
  h.returnOffset=0;h.counterTime=1;
  const end=frame(true);
  for(const key of ['at','dist','pitch','yaw','rim'])assert.deepEqual(end[key],fixed[key]);
  assert.ok(frame(false).at.y>start.at.y);
  assert.ok(Math.abs(frame(false).yaw-start.yaw)<.06);
}

// The ward interludes own their actors only while their saved stop is open.
// The props must be reconstructed from a single page after a skip or reload.
for(const wide of [true,false]){
  for(const [step,part,image,index,beat] of [
    [10,undefined,'stairs',2,'basket'],[10,'linen','stairs',0,'stitches'],
    [11,undefined,'roots',0,'deliver'],[11,undefined,'kitchen',1,'pitcher'],
    [12,undefined,'river',0,'pump'],[12,undefined,'siblings',1,'share'],
    [13,undefined,'tea',0,'pour'],[13,undefined,'form',1,'watch']
  ]){
    const f=Object.freeze({campaign:true,age:12,dawn:{},step,interlude:!!part,dialogueStop:part});
    const frame=(t,still=false,focus=false)=>laundryShot(f,part,image,index,t,still,wide,focus);
    assert.equal(frame(0).beat,beat);
    const settled=frame(6);
    if(beat==='watch')settled.breath=0;
    assert.deepEqual(frame(0,true),settled);
    if(beat==='pour'){
      assert.equal(frame(1.6).pour,1);
      assert.equal(frame(1.6).sip,0);
      assert.equal(frame(4).sip,1);
      assert.equal(frame(4).pour,0);
      assert.equal(settled.fill,1);
      assert.equal(settled.sip,0);
    }
    if(beat==='watch')assert.equal(settled.sit,1);
    assert.ok(frame(1,false,true).y>frame(1).y);
    if(beat==='pump'){
      assert.equal(frame(1.4).stroke,1);
      assert.equal(frame(1.4).flow,1);
      assert.equal(frame(3).flow,0);
    }
    for(const stale of [{age:13},{step:9},{away:true},{done:true},{interlude:!part},{dawn:null},{campaign:false}]){
      assert.equal(laundryShot({...f,...stale},part,image,index,1,false,wide),undefined);
    }
  }
}

for(const wide of [true,false]){
  const f={campaign:true,age:12,dawn:{},step:9,interlude:true,dialogueStop:'boundary',seen:{safeRoad:true}};
  const frame=(index,t,still=false,focus=false)=>wardArrivalShot(f,f.dialogueStop,index,t,still,wide,focus);
  const last=frame(0,5),question=frame(1,0);
  assert.deepEqual(last.at,question.at);
  for(const k of ['yaw','pitch','dist','y','approach','boy','guide'])assert.equal(last[k],question[k]);
  for(const k of ['press','wave','point','turn','join','clasp'])assert.equal(last[k],question[k]);
  assert.ok(frame(0,1.77).wave>0&&frame(0,1.77).wave<1);
  for(const stop of ['boundary','guyRope','shelter']){
    f.dialogueStop=stop;
    assert.equal(frame(0,0).approach,1);
    assert.ok(frame(0,.45).pace>0);
    assert.equal(frame(0,1).pace,0);
    for(const hz of [30,60]){
      let distance=0;
      for(let n=0;n<hz;n++)distance+=frame(0,(n+.5)/hz).pace/hz;
      assert.ok(Math.abs(distance-1)<.002);
    }
    assert.equal(wardArrivalShot(f,'safeRoad',0,1,false,wide),undefined);
    assert.deepEqual(frame(0,0,true),frame(0,6));
    assert.ok(frame(0,1,false,true).y>frame(0,1).y);
    for(const stale of [{age:13},{step:10},{away:true},{done:true},{interlude:false},{dawn:null}]){
      assert.equal(wardArrivalShot({...f,...stale},stop,0,1,false,wide),undefined);
    }
  }
  assert.equal(frame(0,0).assisted,true);
  f.seen.guyRope=true;
  assert.equal(frame(0,0).assisted,false);
}

// No new story flags are required by the two walks or the family responses.
for(const age of [12,15]){
  const f={step:13,campaign:true,age,dawn:{},seen:{safeRoad:true,place:age===15}};
  const before=JSON.stringify(f);
  const z=age===12?202.5:199.7;
  let walk=walkHome(f,416.6,z,1/60);
  const first=walk.z;
  for(let i=0;i<75;i++)walkHome(f,416.6,z-1,1/60,walk);
  assert.ok(walk.z<first-1);
  for(let i=0;i<90;i++)walkHome(f,420,196,1/60,walk);
  assert.ok(walk.z>196.5);
  assert.equal(walkHome({...f,away:true},416,198,1/60,walk),undefined);
  assert.equal(JSON.stringify(f),before);
  const part=age===12?'cuffs':'place';
  const stop={...f,interlude:true,dialogueStop:part};
  assert.equal(arlenShot(stop,part,0,0,false,false,false).beat,age===12?'fit':'lastInch');
  assert.equal(arlenShot(stop,'handle',0,0,false,true,true),undefined);
}
for(const family of ['accept','time','elias']){
  const f={campaign:true,dawn:{},step:14,age:15,seen:{place:true},seasons:true,family};
  for(const wide of [true,false]){
    const answer=arlenShot(f,null,1,0,true,wide,true);
    assert.equal(answer.beat,family);
    assert.equal(answer.talk,false);
    assert.equal(answer.second,1);
    assert.deepEqual(answer,arlenShot(f,null,1,8,true,wide,true));
    assert.equal(arlenShot(f,null,2,1,false,wide,false).beat,'call');
    assert.equal(arlenShot({...f,interlude:true},'brace',1,1,false,wide,false),undefined);
    assert.equal(arlenShot({...f,family:'both'},null,1,0,false,wide,false),undefined);
  }
}
for(const hz of [24,30,60,120]){
  const f={campaign:true,dawn:{},step:13,age:12,seen:{safeRoad:true}};
  let walk;
  for(let frame=0;frame<2.1*hz;frame++){
    const shift=Math.max(0,frame/hz-.8)*3;
    const x=418.5-shift,z=201.57-shift;
    const yaw=walk?.yaw;
    walk=walkHome(f,x,z,1/hz,walk);
    if(frame)assert.ok(Math.abs(yaw-walk.yaw)<=4.201/hz,'No frame-sized spins on the way home');
    assert.ok(Math.hypot(walk.x-x,walk.z-z)>.44,'Give the diagonal shortcut room at '+hz+' fps');
  }
}

for(const age of [12,15]){
  const f={age,step:13,seen:{safeRoad:true,place:age===15}};
  const x=age===12?418.5:416.6,z=age===12?202.5:199.35;
  let w=walkHome(f,x,z,1/60);
  for(let i=0;i<180;i++){
    const yaw=w.yaw;
    w=walkHome(f,x,z,1/60,w);
    assert.ok(Math.abs(yaw-w.yaw)<.071);
    if(i<24)assert.ok(Math.cos(w.yaw)<0,'Keep facing home during a brief pause');
  }
  assert.ok(Math.cos(Math.atan2(x-w.x,z-w.z)-w.yaw)>.99,'Turn to wait after stopping');
  const facing=w.yaw;
  for(let i=0;i<20;i++)walkHome(f,x,z,i%2?1/120:1/24,w);
  assert.ok(Math.abs(w.yaw-facing)<.01,'Stand still while waiting');
}

// The two middle years keep their old page indices. A committed answer
// changes the age in the save before the final shot leaves the screen.
for(const [age,id,a,b] of [[13,'handle','pair','wrap'],[14,'shadowMark','chalk','leo']]){
  const stop={campaign:true,dawn:{},step:13,age,interlude:true,dialogueStop:id,seen:{}};
  const shot=(f,part,i,t,still=false)=>arlenShot(f,part,i,t,still,false,true);
  for(const i of [0,1]){
    assert.equal(shot(stop,id,i,0).yearAge,age);
    assert.deepEqual(shot(stop,id,i,0,true),shot(stop,id,i,9,true));
    assert.equal(shot({...stop,away:true},id,i,1),undefined);
  }
  assert.equal(shot(stop,id,2,0),undefined);
  for(const choice of [a,b]){
    const after={campaign:true,dawn:{},step:13,age:age+1,seen:{[id]:choice}};
    const reply=id+'Reply';
    assert.equal(shot(after,id,1,0),undefined);
    assert.equal(shot(after,reply,0,1).beat,choice);
    assert.equal(shot(after,reply,0,1).yearAge,age);
    assert.deepEqual(shot(after,reply,0,1,true),shot(after,reply,0,8,true));
  }
}

// The first assignment and the practice post both say Study. Do not
// mistake a detour, a stale page, or an open autumn errand for the lesson.
for(const [step,id,beats] of [[14,'thaw',['rinse','roll']],[14,'homework',['measure']],[15,undefined,['tie','lesson']]]){
  for(const [line,beat] of beats.entries()){
    const f={campaign:true,dawn:{},step,age:id==='thaw'?15:16,line,interlude:!!id,dialogueStop:id};
    const shot=(state,t,still)=>arlenShot(state,id,line,t,still,true,true);
    assert.equal(shot(f,0).beat,beat);
    assert.deepEqual(shot(f,0,true),shot(f,7,true));
    assert.equal(shot({...f,away:true},0),undefined);
    assert.equal(shot({...f,interlude:!id},0),undefined);
    assert.equal(shot({...f,done:true},0),undefined);
  }
}
for(const homework of ['six','seven',true]){
  const f={campaign:true,dawn:{},step:14,age:16,seen:{homework}};
  assert.equal(arlenShot(f,'homeworkReply',0,1)?.beat,homework===true?undefined:homework);
}

// Autumn has two transient replies. Completed, unknown and older saves
// must never start one unless the corresponding dialogue is playing.
{
  const f={campaign:true,seasons:true,dawn:{},step:15,cuts:2,age:16};
  for(const [id,answer,beat] of [['span','28','exact'],['span','32','long'],['correction','seven','seven'],['correction','rope','rope']]){
    const state={...f,seen:{[id]:answer}};
    assert.equal(arlenShot(state,id+'Reply',0,2).beat,beat);
    assert.equal(arlenShot({...state,seen:{[id]:true}},id+'Reply',0,2),undefined);
    const active={...f,dialogueStop:id,interlude:true,line:0};
    assert.equal(arlenShot(active,id,0,1).beat,id);
    assert.equal(arlenShot({...active,away:true},id,0,1),undefined);
    assert.equal(arlenShot(active,id+'Reply',0,1),undefined);
  }
  for(const [line,beat] of ['register','report','invite'].entries()){
    const state={...f,step:16,line,seen:{homework:'six',correction:true}};
    const shot=arlenShot(state,null,line,0,true,true,true);
    assert.deepEqual([shot.beat,shot.resultAge,shot.math,shot.grade,shot.answer],[beat,line?17:16,97,98,'']);
    assert.deepEqual(shot,arlenShot(state,null,line,10,true,true,true));
    assert.equal(arlenShot({...state,interlude:true},'fever',line,0),undefined);
    assert.equal(arlenShot({...state,seasons:false},null,line,1),undefined);
    assert.equal(arlenShot({...state,line:line+1},null,line,1),undefined);
  }
}
