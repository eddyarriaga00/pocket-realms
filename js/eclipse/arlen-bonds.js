import {distant,visiting as open,parcelOwner,parcelNote,parcelMemory,confidence,account} from './ward-memory.js';
import {gainTrust} from './cellar.js';

// Start in person, then carry the decision to another place in the ward.
// IDs, never dialogue or array offsets, are stored with this journey.
const sites={
  post:{site:'Red post',x:418.2,z:196.5},
  home:{site:'Washhouse',x:414.5,z:196.5},
  well:{site:'Well',x:415,z:205.5}
};
// Label, destination, person there, action, result, greeting and notebook entry.
const promises={
  Daniel:{
    title:'The little grip',from:'post',ready:f=>!!f.seen.handle||f.age>=14,
    opening:f=>f.seen.handle==='pair'?'I watched you cut that little grip for Leo. He wants to try the rasp. Will you show him how, or shall we bind the wood first?':
      f.seen.handle==='wrap'?'That binding we put on together still holds. Shall we bind another together, or let Leo shape his own?':
      'Leo can barely get his fingers round this pail. I’ve a spare piece of ash. What would you do?',
    branches:{
      teach:['Let Leo try the rasp','well','Leo','Set the pail between his knees',
        'You guide the first stroke. Leo waves you off for the second. “I left a bit for when my hands get bigger.”',
        'He carried the water up himself. I’ve put your name beside mine on the tool rack.',
        'Leo brings his own rasp now. Daniel lets me take out the tools.'],
      bind:['Bind the wood together','home','Daniel','Take the loose end',
        'Daniel pulls against you until the cord sings. He lets go. The knot holds. “Next time I’ll set the head. You drive the wedge.”',
        'I’ve seated the axe head for you. I trust your hands with the wedge.',
        'Daniel seats the axe head for me at the red post.']
    }
  },
  Amelia:{
    title:'The long measure',from:'well',ready:f=>!!f.seen.shadowMark||f.age>=15,
    opening:f=>f.seen.shadowMark==='chalk'?'See our chalk under the moss? The line has moved a finger’s width. Will you check my figures?':
      f.seen.shadowMark==='leo'?'You called Leo back before I could get a measure. Good. Shall we try with a length of wool instead?':
      'The ward shifts a little every winter. I’m making a new survey. Want the other end of my string?',
    branches:{
      study:['Work it out together','post','Amelia','Hold the string at the first post',
        'She slides a bead along the string for each gap. “There. If you lose count in class, look at my hand.”',
        'I saved you the window seat. You can see the posts from there. I’ll count the gaps with you.',
        'Amelia and I share a desk. She gives me clues in the race.'],
      race:['Race you to the answer','post','Amelia','Compare the two measurements',
        'You both reach for the last knot. Her thumb lands on yours. “A tie. Fine. Next time, no round numbers.”',
        'I stayed up making harder questions. If you beat me, I want to know how.',
        'Amelia is my rival. We race on a harder set of sums.']
    }
  },
  Elena:{
    title:'A key of your own',from:'home',ready:f=>!!f.family||f.step>=15||f.age>=16,
    opening:f=>f.family==='time'?'The form stays in the drawer. This is a key, nothing to sign. Where would you like to keep it?':
      f.family==='elias'?'I asked the smith for a lamp like Elias’s on the bow. It opens our door. Where will you keep it?':
      f.family==='accept'?'The ink came off your thumb at last. There’s a key for you now. Where will you keep it?':
      'I had a spare key cut. I’d like you to have it. Where should it go?',
    branches:{
      pocket:['Sew it into my coat','post','Lily','Hold out the lining',
        'Lily stitches a little pocket over your heart. “Jump.” The key makes no sound. She nods. “Now you won’t wake Leo.”',
        'Come in as late as you like. I leave the broth covered. You know where to find the bowls.',
        'My key lies against my heart. Elena leaves the broth out for me.'],
      share:['Leave it for the night watch','well','Elena','Lift the loose stone',
        'A pair of wet gloves lies beneath it. Elena tucks the key inside one. “I’ll have the herbs washed by the time you get in.”',
        'The watch got in out of that rain. I’ve washed the herbs. Will you finish the broth?',
        'The watch has a warm kitchen. Elena rinses the herbs for me.']
    }
  },
  Leo:{
    title:'One bell between us',from:'well',ready:f=>!!f.seen.handle||f.age>=14,
    opening:f=>f.seen.fever==='watch'?'I knew you stayed. You snore when you sit up. Want to know which bell I heard first?':
      f.seen.shadowMark==='leo'?'You called me back at the well. What if you’re too far away to shout next time?':
      f.seen.handle==='pair'?'I can reach the bell if I stand on our bucket. What shall I ring if I see something?':
      'Sometimes the echo rings before I do. We should have a signal only we know.',
    branches:{
      answer:['Two taps. Wait for my answer.','home','Leo','Knock twice on the landing',
        'Two small knocks come back through the floor. Leo opens the door a crack. “I waited. Just like you said.”',
        'You ring west. I’ll answer from the middle. Even if it’s dark.',
        'Leo and I answer each other in pairs.'],
      lead:['You call it. I’ll follow.','post','Leo','Wait for his signal',
        'East, then west. You follow his finger across the lane. Leo stands a little taller. “Next time I’ll take first watch.”',
        'I’m taking the east bell first. Follow me, all right?',
        'Leo leads the watch from the east bell.']
    }
  },
  Lily:{
    title:'A scrap of lining',from:'home',ready:f=>!!f.seen.cuffs||f.age>=13,
    opening:f=>f.seen.fever==='cover'?'I never thanked you for doing my washing while Leo was ill. I saved you the last dry scrap.':
      f.seen.cuffs==='blue'?'There’s enough blue left from that border you wanted. I could make something small.':
      f.seen.cuffs==='green'?'Remember the green stitches you wanted to keep? I unpicked one loose end. There’s enough to sew a little star.':
      'I saved a scrap from the last coat I let out. Pick somewhere for a little star.',
    branches:{
      sleeve:['On my sleeve','well','Lily','Wet the loose thread',
        'She knots the star above your wrist. “When you pull a sleeve over your hand, I’ll know you want to go home.”',
        'Show me the star if you need an excuse to leave. I’m very good at inventing chores.',
        'A star on my sleeve means I want Lily to walk me home.'],
      flag:['On the road marker','post','Lily','Tie the star above the post',
        'Lily stands where the path bends. “I can see it from here!” She runs back to tie a second knot against the wind.',
        'Someone tied another star under ours. I’m saving them all a place on the next strip.',
        'Lily and I left a star at the turn for anyone coming home.']
    }
  }
};
const names=Object.keys(promises);
// Cache the finite set of stops outside the HUD proximity loop.
const stops=new Map();
for(const owner of names){
  const {from,title,branches}=promises[owner];
  const make=(where,person,path,action)=>({...sites[where],id:'bond-'+owner+'-'+(path||'offer'),owner,path,person,title,action});
  const returns=new Map();
  for(const [path,[,where,who,action]] of Object.entries(branches))returns.set(path,make(where,who,path,action));
  stops.set(owner,{first:make(from,owner),returns});
}
export function bond(f,name){
  const record=f?.dawn?.bonds?.[name];
  if(!record)return null;
  const paths=promises[name]?.branches;
  return record.done===true&&paths&&Object.hasOwn(paths,record.path)?record.path:null;
}
// A rift can suspend voluntary help. Keep the deed, trust and story
// callbacks intact so making amends never requires repeating the task.
export function helpFrom(f,name){
  return distant(f,name)?null:bond(f,name);
}
const withdrawn={
  Daniel:'You can use the bench. I’ll be working on the other side of the room.',
  Elena:'Your place is set. We can talk about what happened after supper.',
  Leo:'I’ll take my turn at the bell. Can we leave it at that?',
  Lily:'I’d like to do my sewing on my own today.',
  Amelia:'I’m keeping my figures to myself today.'
};
export function greeting(f,name){
  if(!f)return '';
  if(distant(f,name))return withdrawn[name]||'';
  const parcel=parcelMemory(f,name);
  if(parcel&&f.dawn.parcel.state==='carried')return parcel;
  const path=bond(f,name);
  if(path)return promises[name].branches[path][5];
  const p=promises[name],record=f.dawn?.bonds?.[name];
  if(!p?.branches||!open(f)||!p.ready(f))return parcel||confidence(f,name)||account(f,name);
  if(record&&Object.hasOwn(p.branches,record.path)){
    const [,where,who]=p.branches[record.path];
    return (who===name?'I’ll meet you':'Look for '+who)+' at the '+sites[where].site.toLowerCase()+'.';
  }
  return parcel||confidence(f,name)||p.opening(f);
}
export function invitation(f,name){
  const p=promises[name];
  if(!p?.branches||!open(f)||!p.ready(f)||distant(f,name)||f.dawn.bonds?.[name])return;
  return {title:p.title,text:p.opening(f),options:Object.entries(p.branches).map(([path,[label,where,who]])=>({
    label:name==='Daniel'&&path==='bind'&&f.seen.handle==='wrap'?'Use our old knot again':
      name==='Daniel'&&path==='teach'&&f.seen.handle==='pair'?'Let Leo try the rasp on his grip':label,
    select(){
      if(!open(f)||distant(f,name)||f.dawn.bonds?.[name])return;
      (f.dawn.bonds??={})[name]={path};
      return (who===name?'Meet me':'Find '+who)+' at the '+sites[where].site.toLowerCase()+'. Choose Visit there.';
    }
  }))};
}
export function finishBond(f,name,path){
  const p=promises[name],record=f.dawn?.bonds?.[name];
  if(!open(f)||!record||record.done||record.path!==path||!p?.branches||!Object.hasOwn(p.branches,path))return;
  record.done=true;
  gainTrust(f,name);
  if(name==='Daniel'&&path==='bind'&&f.seen.handle==='wrap')
    return 'Daniel holds out both ends. “Your knot this time.” He checks the binding once. “I’ll seat the axe head. You can drive the wedge.”';
  if(name==='Daniel'&&path==='teach'&&f.seen.handle==='pair')
    return 'Leo turns the little grip you carved until his knuckles fit. “You hold it. I’ll do the cutting.” Daniel slides his own rasp across to you.';
  return p.branches[path][4];
}

const runs=new Map(names.map(owner=>{
  const base={title:'The clinic run',owner,person:owner};
  return [owner,{
    start:{...sites.home,...base,id:'clinic-start'},
    finish:{...sites.well,...base,id:'clinic-finish',path:'deliver'}
  }];
}));
// Reuse the three existing proximity checks. No new actors or tick jobs.
export function addBonds(f,list,x,z){
  if(!open(f))return;
  if(x!==undefined&&(x<412.9||x>419.8||z<194.9||z>207.1))return;
  const parcel=f.dawn.parcel;
  if(parcel?.state==='carried'){
    const finish=runs.get(parcel.owner)?.finish;
    if(finish&&(x===undefined||(x-finish.x)**2+(z-finish.z)**2<2.56))list.push(finish);
  }else if(!parcel&&(x===undefined||(x-sites.home.x)**2+(z-sites.home.z)**2<2.56)){
    const start=runs.get(parcelOwner(f))?.start;
    if(start)list.push(start);
  }
  for(const name of names){
    const p=promises[name],record=f.dawn.bonds?.[name];
    if(record?.done||!p.ready(f))continue;
    if(!record&&distant(f,name))continue;
    const routes=stops.get(name);
    const site=record?routes.returns.get(record.path):routes.first;
    if(!site)continue;
    if(x!==undefined&&((x-site.x)**2+(z-site.z)**2>=2.56))continue;
    list.push(site);
  }
}
export function bondNotes(f){
  const notes=[],note=parcelNote(f);
  if(note)notes.push(note);
  for(const name of names){
    const path=bond(f,name);
    if(path)notes.push(name+' · '+promises[name].branches[path][6]);
  }
  return notes;
}
