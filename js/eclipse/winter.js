import {birds} from './forest-secrets.js';

// Persist only the quest and action cursors. Materials belong to the current
// errand, so selling ordinary inventory can never strand a young character.
export const stations={
  still:[437.8,203.3,.81,.4], spring:[443.4,213.2,.96,.96],
  resin:[437.6,215.8,.7,.7], chimes:[443.1,218.6,.88,.22], loom:[437.8,208,.72,.43]
};
const sites={...stations, home:[440.5,201.9], lamp:[439.5,210.5], sword:[441.9,216.5], post:[441.9,206]};
const note=['Amber','Ice','Violet'];
const fibre=['Over','Under'];
const mix=['Root','Water','Heat'];
const work=(site,verb,hint,choices,answer)=>({site,verb,hint,choices,answer});
const cut=(site,hint,finish=false)=>({...work(site,'Cut',hint),cut:true,finish});
const quests=[
  ['The leaking roof','Rain drips through the porch roof. The corners of Elias’s notes are starting to curl.',[
    work('resin','Scrape','Take amber pitch from the split stump.'),
    work('still','Soften','Melt the pitch over the copper still.'),
    work('home','Seal','Seal the split shingles over the cottage steps.')],
    'The dripping stops. You spread the damp pages across the dry step.'],
  ['A bitter cup','A pencilled recipe in the flask lid says “Root first. Water next. Fire last.”',[
    work('lamp','Gather','Collect the stranger’s fever root under the lamp.'),
    work('spring','Fill','Fill the flask at the blue spring.'),
    work('still','Brew','Brew in order · root, water, heat.',mix,[0,1,2])],
    'You save two doses of fever tea. Drink from the journal when hurt.'],
  ['A bell for the living','The cottage bell rang once for danger. What did it sound like for a friend?',[
    work('home','Read','Read the three notes Elias carved by the bell hook on the doorframe.'),
    work('chimes','Ring','Play the welcome · ice, amber, ice.',note,[1,0,1]),
    work('lamp','Listen','Wait by the lamp for a reply.')],
    'Three notes come back from beyond the trees. Someone heard you.'],
  ['The red thread','You find a red thread caught on a nail. The southern pennant is coming apart.',[
    cut('sword','Use your sword at the banners to free the tangled cloth.'),
    work('loom','Weave','Mend the edge · over, under, under, over.',fibre,[0,1,1,0]),
    work('sword','Tie','Tie the repaired pennant to the cairn.')],
    'A clean line of red points back to the road.'],
  ['Still water','“To cut the ripple,” Elias wrote, “let the first two strokes miss.”',[
    work('spring','Watch','Study the three rings in the water.'),
    cut('post','Land a finisher at the post. Tap attack three times in rhythm.',true),
    work('spring','Breathe','Steady your breathing beside the spring.')],
    'Still water learned. Sword finishers that hit monsters give extra charge.'],
  ['Ash on the sill','A small hand has drawn a sun in the soot. Beside it, a question mark.',[
    work('home','Trace','Copy the drawing on the window.'),
    work('resin','Gather','Pick amber for a sun-coloured dye.'),
    work('still','Grind','Grind the amber into a paste.'),
    work('lamp','Paint','Paint the sun on the lamp for the child to find.')],
    'By dusk a second, smaller sun sits beside yours.'],
  ['Weather glass','The water tastes of iron. The old warning song is scratched into the ice.',[
    work('spring','Study','Break the thin ice to read the song.'),
    work('chimes','Ring','Warn the road · violet, ice, violet, amber.',note,[2,1,2,0]),
    work('home','Bar','Brace the door before the storm.')],
    'A cart turns back before the ford floods.'],
  ['A stranger’s coat','A soaked coat hangs by the lamp. One sleeve is pinned up short.',[
    work('lamp','Take','Bring the little coat in from the rain.'),
    work('loom','Weave','Patch the sleeve · under, over, under, over, over.',fibre,[1,0,1,0,0]),
    work('home','Dry','Hang the coat under the mended porch roof to dry.'),
    work('lamp','Hang','Leave it beside the painted suns.')],
    'The coat is gone by morning. Two warm rolls sit in its place.'],
  ['The black edge','Your reflection draws its blade a heartbeat after you do.',[
    cut('spring','Cut the shadow on the spring with your sword.'),
    cut('post','At the post, tap Attack three times in rhythm.',true),
    cut('sword','At the red banners, tap Attack three times in rhythm.',true)],
    'For once your shadow sheathes its sword first.'],
  ['Keep a light','The road is almost snowed in. You have enough oil for one last light.',[
    work('resin','Tap','Draw fresh resin from the stump.'),
    work('loom','Twist','Twist a wick · over, over, under, under.',fibre,[0,0,1,1]),
    work('still','Distil','Distil a bottle of slow-burning lamp oil.'),
    work('chimes','Ring','Call the traveller · ice, amber, ice.',note,[1,0,1]),
    work('lamp','Light','Light the lamp for the next child on the road.')],
    'A pair of small boots stands beside a larger pair in the snow. Both sets of tracks go home.']
];
export const winterComplete=f=>f?.winter?.index>=quests.length;
const winterStage=f=>f?.campaign && !f.done && f.age===12 && f.step===5 && f.line==null && f.cuts>=3;
export const available=f=>winterStage(f) && !f.away;
// The dawn flask waits on its hook until the recipe is taken up again.
export function cupFlask(f){
  if(!winterStage(f)||f.edition!==1||!f.dawn||f.interlude||f.mode==='hardcore')return null;
  const w=f.winter,index=w?.index||0;
  if(index<1||index===1&&!w.step)return 'peg';
  return index===1&&w.active&&!f.away?'hand':null;
}
function restoreWinterSupplies(w){
  // Consumables can outlive the quest. A missing count never implies a refill.
  if(w&&typeof w==='object'){
    for(const key of ['tea','bread']){
      if(!(key in w))continue;
      const count=Number(w[key]);
      w[key]=Number.isInteger(count)?Math.max(0,Math.min(count,2)):0;
    }
  }
}
export const basketPending=w=>w?.index===8&&!w.gift&&!w.basketOpened;
export function restoreWinter(f){
  const w=f.winter;
  restoreWinterSupplies(w);
  // Repair only the cursor. Never replay a reward or infer a player’s choices.
  if(f.done||f.edition!==1||f.step!==5)return;
  // Older road saves can omit the age. Repair it before reading task progress.
  if(f.age==null&&f.dawn?.road)f.age=12;
  if(f.age!==12)return;
  const packing=f.packing||f.dialogueStop==='winterChoice';
  if(packing&&f.dawn&&f.mode!=='hardcore'){
    // A damaged stage used to select bridges and then save an unknown
    // subject. Ask for the missing answer, preserving any intact choice.
    if(!['thread','bell','book'].includes(f.keepsake))delete f.keepsake;
    if(f.packing&&!['study','bridge','healing'].includes(f.packing)){
      f.packing='study';
      f.line=1;
    }
  }
  if(packing){
    if(f.dawn)(f.seen??={}).railHome??=true;
    // Keep the named scene while roaming. Resume uses it to interpret line 1.
    f.interlude=f.dawn?true:'winter';
    f.line??=0;
    f.cuts=3;
  }
  if(!w||typeof w!=='object')return;
  const cursor=(n,length)=>Number.isInteger(+n)&&+n>=0&&+n<length?+n:0;
  w.index=w.index>=quests.length?quests.length:cursor(w.index,quests.length);
  // A carried roll proves the basket was opened, but not which choice was made.
  // Retain that evidence after the last roll is eaten on an incomplete save.
  if(f.mode!=='hardcore'&&basketPending(w)&&w.bread>0)w.basketOpened=true;
  const steps=quests[w.index]?.[2];
  w.active=!!steps&&!packing&&[true,1,'1','true'].includes(w.active);
  w.step=cursor(w.step,steps?.length);
  w.beat=cursor(w.beat,steps?.[w.step]?.answer?.length);
  if(w.active||w.index>0||w.step>0||w.beat>0)f.cuts=3;
}
function winterHint(a,w){
  if(!a.answer)return a.hint;
  const beat=w.beat??0;
  return 'Next: '+a.choices[a.answer[beat]]+' ('+(beat+1)+'/'+a.answer.length+'). '+a.hint;
}
// For a story return or a slot without a saved view, step clear of the
// kingfisher behind the chimes or the blind side of the copper still.
const perch=birds.find(b=>b.id==='fisher');
export function winterResumeStand(f,x,y,stuck=false){
  const site=f.mode==='hardcore'?null:winterGoal(f)?.site;
  if(site!=='chimes'&&site!=='still')return null;
  const [cx,cz,w,h]=stations[site];
  const dx=x/16-cx,dz=y/16-cz,length=Math.hypot(dx,dz);
  if(!(length*16<=WINTER_REACH))return null;
  // The cottage clamps the camera toward the door behind the still.
  // Half a tile west the orbit clears the porch. Leave side views in place.
  if(site==='still'){
    const behind=dz < -h && dx >= -.5 && dx <= w;
    return stuck||behind?{x:cx*16,y:(cz+1.3)*16}:null;
  }
  if(!length)return null;
  const bx=perch.x-x/16,bz=perch.z-y/16;
  const along=(bx*dx+bz*dz)/length,across=Math.abs(bx*dz-bz*dx)/length;
  return along>0&&along<1&&across<.22?{x:cx*16,y:(cz+1.5)*16}:null;
}

// Only button copy is reusable. Recheck the live cursor and reach even
// between drawing a button and receiving the tap. No save is retained.
export const WINTER_REACH=2.05*16;
const noButtons=[];
let lastWork,lastBeat,buttons;
export function winterButtons(f,x,y){
  const w=f?.winter;
  if(!w?.active||!available(f))return noButtons;
  const a=quests[w.index]?.[2][w.step];
  if(!a||a.cut)return noButtons;
  const [u,v]=sites[a.site];
  if(!(Math.hypot(x-u*16,y-v*16)<=WINTER_REACH))return noButtons;
  if(lastWork!==a||lastBeat!==w.beat){
    const sub=a.choices?a.verb+' · '+(w.beat+1)+'/'+a.answer.length:'Winter';
    buttons=(a.choices||[a.verb]).map((k,input)=>({k,sub,winter:true,sequence:!!a.choices,input}));
    lastWork=a;lastBeat=w.beat;
  }
  return buttons;
}
export function winterGoal(f){
  const w=f?.winter;
  if(!w?.active||!available(f))return null;
  const q=quests[w.index],a=q?.[2][w.step];
  if(!a)return null;
  const [x,y]=sites[a.site];
  return {...a,hint:winterHint(a,w),x:x*16,y:y*16,title:q[0]+' · '+(w.step+1)+'/'+q[2].length};
}
const button=(k,label)=>'<button class="jbtn" data-winter="'+k+'">'+label+'</button>';
const supplies={tea:['Drink fever tea',25],bread:['Eat a honey roll',15]};
// Apply both bonuses before rounding. Integer percentages keep 50 × 115%
// from rounding down because of floating-point error.
export function provisionAmount(f,base,trained=false){
  return base>0?Math.round(base*(trained?130:100)*(f?.keepsake==='book'?115:100)/10000):base;
}
export const supplyHealth=(f,key)=>provisionAmount(f,supplies[key][1]);
export function useWinterSupply(player,key){
  const w=player.stats.lostForest?.winter;
  if(!w||!Object.hasOwn(supplies,key)||!(w[key]>0)||player.dead)return false;
  if(player.hp>=player.maxHp)return false;
  player.hp=Math.min(player.maxHp,player.hp+supplyHealth(player.stats.lostForest,key));
  w[key]--;
  return true;
}
// The journal pauses play. Refresh just these rows so an empty stack cannot
// move a quest control under a second tap or collapse an open memory.
export function updateProvisionCard(panel,player,before=player.hp){
  const f=player.stats.lostForest, full=player.hp>=player.maxHp;
  let status=panel.querySelector('[role=status]');
  if(!status){
    status=document.createElement('p');
    status.setAttribute('role','status');
    panel.querySelector('h3').after(status);
  }
  const hp=Math.ceil(player.hp),gain=hp-Math.ceil(before);
  status.textContent=hp+' / '+player.maxHp+' HP'+(gain?' · +'+gain+' HP':'')+(full?' · Full health':'');
  for(const row of panel.querySelectorAll('[data-winter]')){
    const key=row.dataset.winter,count=f.winter[key];
    row.disabled=full||!count;
    if(!count){
      row.removeAttribute('data-winter');
      row.textContent=key==='tea'?'No fever tea left':'No honey rolls left';
      continue;
    }
    const amount=Math.min(supplyHealth(f,key),player.maxHp-hp);
    row.textContent=supplies[key][0]+(full?'':' · +'+(amount||'<1')+' HP')+' ('+count+')';
  }
}
// Show only the carried items on a detour or after leaving the forest.
// Starting or resuming an errand still requires the actual winter chapter.
export function winterSupplies(f){
  const w=f?.winter;
  if(!w)return '';
  const items=Object.entries(supplies).map(([key,[label]])=>
    w[key]>0?button(key,label+' · +'+supplyHealth(f,key)+' HP ('+Number(w[key])+')'):'').join('');
  return items?'<article class="jentry winterSupplies"><h3>Winter provisions</h3>'+items+'</article>':'';
}
export function winterNotes(f){
  const w=f.winter||{index:0}, q=quests[w.index],food=winterSupplies(f);
  if(!available(f)&&!w.index)return food;
  const entries=quests.slice(0,w.index).map(([name,,,result],i)=>{
    // The completion prompt names the original reward, not today's supplies.
    const note=i===1&&f.edition===1&&f.mode!=='hardcore'?'You brewed two doses of fever tea from Elias’s recipe.':result;
    return '<h3>✓ '+name+'</h3><p>'+note+'</p>';
  }).reverse().join('');
  const gift=w.gift==='both'||w.gift==='share'?'<p>'+(w.gift==='share'?'You left a roll under the cloth for the next traveller.':'You packed both rolls for the road.')+'</p>':'';
  // Keep finished entries readable on a detour without activating the
  // unfinished errand or burying the cottage pages under the entire winter.
  if(f.away&&f.edition===1&&f.mode!=='hardcore')return food+
    '<details class="jentry"><summary>First winter · '+w.index+' / '+quests.length+'</summary>'+gift+entries+'</details>';
  return food+'<article class="jentry"><h3>First winter · '+w.index+' / '+quests.length+'</h3>'+
    (basketPending(w)&&available(f)?'<p>There’s a covered basket at the wayside lamp. Unwrap it before you finish The black edge.</p>':'')+
    gift+
    (f.campaign&&f.edition===1&&f.mode!=='hardcore'&&(w.index||w.step||w.active)?'<p>What you learn this winter may come back to you.</p>':'')+
    (available(f)&&q?'<h3>'+q[0]+'</h3><p>'+q[1]+'</p>'+(q[2][w.step]?'<p>'+winterHint(q[2][w.step],w)+'</p>':'')+button('toggle',w.active?'Pause this task':w.step||w.beat?'Resume this task':'Begin this task')+
    (f.dawn?'<p>Pause anytime. Pack at the cottage '+(f.seen?.railHome&&f.mode!=='hardcore'?'when you’re ready':'after bringing Kasumi home')+'. Leaving ends unfinished errands.</p>':
    '<p>Pause anytime. Rest at the cottage to leave childhood and end unfinished tasks.</p>'):'')+entries+'</article>';
}
export function advanceWinter(f,input){
  const a=winterGoal(f),w=f.winter;
  if(!a)return;
  const emptied=a.site==='lamp'&&w.index===1&&cupFlask(f)==='peg';
  const filled=a.site==='spring'&&w.index===1&&cupFlask(f)==='hand';
  if(a.answer){
    if(input!==a.answer[w.beat]){
      w.beat=0;
      const first=a.choices[a.answer[0]];
      if(a.site==='still')return 'The tea boils over. Start with the root.';
      return (a.site==='loom'?'A slipped thread.':'A sour note.')+' Start again with '+first+'.';
    }
    if(++w.beat<a.answer.length)return a.choices[input]+' · '+w.beat+' / '+a.answer.length;
  }
  w.beat=0;
  const q=quests[w.index];
  if(++w.step<q[2].length){
    if(a.site==='chimes')return w.index===6?'The warning carries across the ford.':'The last note fades into the trees.';
    if(a.site==='loom')return a.verb==='Twist'?'The wick holds its shape.':'The stitches hold.';
    // The tracker already gives the next target and button sequence.
    if(w.index===8)return a.site==='spring'?'The water clears. Your shadow runs up the road.':'Three cuts in the post. A fourth rings out behind you.';
    if(emptied)return 'Elias’s flask came back empty.';
    if(filled)return 'Cold water beads on the flask.';
    return q[2][w.step].hint;
  }
  w.index++;
  w.active=false;
  w.step=0;
  if(w.index===2)w.tea=2;
  return q[3];
}
