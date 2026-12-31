import {benefit} from './road-watch.js';
import {roadTraders,roadStops} from './road-trade.js';
import {houses} from './standing.js';
import {standingFrom,bookEntry,shortage} from './timber-writ.js';
import {standing as shelterRegard,bonus as shelterBonus} from './wayhouse.js';

// The marches are trading jurisdictions. They span several exploration cells.
export const marches={
  lantern:{name:'Lantern March',house:'House Orrel',lord:'Lady Ysra',seats:['ilsa','pell'],sites:[5,4,1],
    custom:'A lit window promises shelter until dawn. Elias refused to let the court charge for that light.',
    oath:'Keep the last lamp for the stranger who cannot pay.',
    work:'Build a covered relay for the night couriers.',care:'Keep the lodge open to families without papers.',
    outcome:['The courier hangs a dry mailbag under the new roof.','Pell leaves a key beneath a folded blanket. Nobody asks for a name.']},
  iron:{name:'Iron Vale',house:'House Dain',lord:'Lord Edric',seats:['bram','kaji'],sites:[0,2,3],
    custom:'After the war the foundry cast its last shields into bells. The first one still hangs above the logging road.',
    oath:'Leave a crossing safer than you found it.',
    work:'Reinforce the cart bridge with iron straps.',care:'Fit a low handrail for children crossing on foot.',
    outcome:['The kiln cart crosses without the old sideways lurch.','Bram runs his palm down the rail. “The height of that cottage step.”']},
  tide:{name:'Heron Shore',house:'House Selwyn',lord:'Dame Alis',seats:['mei','nettle'],sites:[6,7,8,9],
    custom:'The infirmary boat carries a white cloth with two blue stitches. On this shore even a noble ferry must give it way.',
    oath:'Give the sick the first place on the boat.',
    work:'Mend the landing so loaded boats can tie up at night.',care:'Keep soup and clean linen aboard the infirmary boat.',
    outcome:['A rope slaps the new timber. The ferryman can unload in the dark again.','A folded cloth waits on every bench. Two blue stitches mark the clean side.']}
};
export const guilds={
  work:{name:'Bridgewrights',cost:{wood:4,iron:1},bill:'4 wood and 1 iron',trade:'kaji'},
  care:{name:'Hearthkeepers',cost:{cooked:2,berry:3},bill:'2 cooked meals and 3 berries',trade:'nettle'}
};
export const seats=Object.keys(houses);
const bySeat={},byStop={};
for(const [key,m] of Object.entries(marches)){
  for(const seat of m.seats)bySeat[seat]=key;
  for(const site of m.sites)byStop[site]=key;
}
export const realmOf=id=>bySeat[id];
export const stopRealm=id=>byStop[id];
const walkers={'Reed cutter':'iron','Pass courier':'lantern','Net mender':'tide','Kiln porter':'iron'};
export const districtFor=name=>walkers[name]||bySeat[name];
export const witnessName=id=>houses[id]?.[0]||id;

// Called only at a deed. Check both participants and sample the path so
// proximity across a cottage wall doesn't make someone an eyewitness.
export function witnesses(player,subject,actors,tile,blocked){
  const seen=[];
  for(const a of actors){
    const key=a.npc?a.id:a.name;
    if(!districtFor(key)||a===subject||key===subject.id||a.dead||a.hide||seen.includes(key))continue;
    let clear=true;
    for(const target of [player,subject]){
      const dx=target.x-a.x,dy=target.y-a.y,d=Math.hypot(dx,dy)/tile;
      if(!Number.isFinite(d)||d>5){clear=false;break}
      const steps=Math.ceil(d*4);
      for(let i=1;i<steps;i++){
        if(blocked(a.x+dx*i/steps,a.y+dy*i/steps,1)){clear=false;break}
      }
      if(!clear)break;
    }
    if(clear)seen.push(key);
  }
  return seen;
}
export function testimony(stats,id,act,day,seen){
  const deeds=stats.testimony||={};
  const book=deeds[id]||={};
  if(book[act])return;
  book[act]={day,seen};
}
export function witnessedThreat(stats,key){
  if(!stats.testimony)return;
  for(const id of seats){
    const record=stats.testimony?.[id],m=stats.houseWord?.[id];
    if(!m?.paid&&record?.take?.seen.includes(key))return id;
  }
}
export function witnessRecall(stats,key){
  const victim=witnessedThreat(stats,key);
  if(victim)return {fear:true,line:'I saw you take '+houses[victim][0]+'’s coin. Keep your distance.'};
  for(const id of seats){
    const record=stats.testimony?.[id];
    if(!record)continue;
    const name=houses[id][0];
    if(record.repay?.seen.includes(key))return {line:'I watched you put the silver back in '+name+'’s hand. That took nerve.'};
    if(record.give?.seen.includes(key))return {line:'I was there when you gave '+name+' those five mon. They went toward '+houses[id][2]+'.'};
    if(record.order?.seen.includes(key))return {line:'I saw what you carried in for '+name+'. The road needs more hands like yours.'};
  }
}
export function roots(stats,key){
  const f=stats.lostForest||{};
  if(key==='iron'&&f.cutterCrossed)return 'The reed cutter testified that your repair held.';
  if(key==='lantern'&&stats.roadVoices?.ilsa)return 'Ilsa recorded how Elias checked his window from the road.';
  if(key==='tide'&&f.seen?.cuffs)return f.seen.cuffs==='green'?
    'Elena told the infirmary why she kept Elias’s green stitches on your cuffs.':
    'The infirmary recognizes Lily’s blue stitches on your cuffs.';
  return '';
}
export function region(stats,key,day){
  const m=marches[key],charter=stats.charters?.[key];
  let respect=roots(stats,key)?1:0,fear=0,orders=0;
  const warrants=[];
  for(const id of m.seats){
    const entry=stats.houseWord?.[id];
    if(stats.nq?.done?.[roadTraders[id].order.id]){orders++;respect+=2}
    if(entry?.gift)respect+=2;
    if(entry?.paid)fear++;
    else if(entry?.took){
      const publicAct=stats.testimony?.[id]?.take?.seen.length>0;
      if(publicAct||day>entry.took){fear+=3;warrants.push(id)}
    }
  }
  const watch=stats.lostForest?.roadWatch?.[key];
  if(watch?.aid)respect+=watch.held?2:1;
  if(charter)respect+=2;
  const crossing=standingFrom(stats,key,day);
  respect+=crossing.respect+shelterRegard(stats,key);fear+=crossing.fear;
  const status=warrants.length?'Wanted':respect>=6?'Honoured':respect>=3?'Trusted':respect?'Known':'Stranger';
  return {respect,fear,warrants,orders,status,seal:!warrants.length&&stats.patron===key,project:charter?.guild};
}
export function loyalty(stats,side){
  let votes=0;
  for(const key of Object.keys(marches)){
    const pick=stats.charters?.[key]?.guild;
    if(pick)votes+=pick===side?1:-1;
    const vote=stats.lostForest?.roadWatch?.[key]?.vote;
    if(vote==='work'||vote==='care')votes+=vote===side?1:-1;
  }
  return votes;
}
export function commission(p,key,side,day){
  const guild=guilds[side],stats=p.stats;
  if(!stats.lostForest?.away||!Object.hasOwn(marches,key)||!Object.hasOwn(guilds,side))return false;
  const local=region(stats,key,day);
  if(!local.orders||local.warrants.length||local.project)return false;
  for(const [item,n] of Object.entries(guild.cost))if(!(p.inv[item]>=n))return false;
  for(const [item,n] of Object.entries(guild.cost))p.inv[item]-=n;
  (stats.charters||={})[key]={guild:side,day};
  return true;
}
export function pledge(stats,key,day){
  if(!stats.lostForest?.away||!Object.hasOwn(marches,key)||stats.patronDay===day)return false;
  const local=region(stats,key,day);
  if(!local.project||local.respect<5||local.warrants.length)return false;
  stats.patron=stats.patron===key?null:key;stats.patronDay=day;
  return true;
}
export function storeBonus(stats,id,day){
  const key=stopRealm(id);
  if(!key)return 0;
  const local=region(stats,key,day);
  if(local.warrants.length)return 0;
  return Number(!!local.project)+Number(local.seal)+Number(stats.lostForest?.roadWatch?.[key]?.vote==='work')+shelterBonus(stats,id,day);
}
export function terms(stats,id,day,base){
  const key=realmOf(id);
  if(!key||base<0)return base;
  const local=region(stats,key,day);
  if(local.warrants.length)return -1;
  const side=id==='kaji'?'work':id==='nettle'?'care':null;
  const guild=side?Math.sign(loyalty(stats,side)):0;
  return Math.min(3,Math.max(base,Number(local.respect>=6))+Number(local.seal)+guild+Number(stats.lostForest?.roadWatch?.[key]?.vote==='care'));
}
// In passing, describe what the traveler experienced. Keep the general account in the journal.
const projectRemarks={
  "Reed cutter": [
    "I used to feel that bridge shake through my boots. Since you had it braced, even the kiln cart rolls right over.",
    "You should’ve seen the little ones try that low rail. All the way across without a hand to hold."
  ],
  "Kiln porter": [
    "You got them to brace the bridge. First time I’ve come across with every pot still in the cart.",
    "A little boy raced my cart across the bridge. One hand on your new rail the whole way. He won."
  ],
  "Pass courier": [
    "I slept under that roof you got built. Woke up to rain on the shingles and a bag of dry letters.",
    "A family came in after dark. No papers. Pell just put the key in their hands. You made that possible."
  ],
  "Net mender": [
    "I tied up at the new landing last night. Didn’t have to wade in once. My socks were dry!",
    "They had hot soup on the infirmary boat. My daughter had two bowls. I told her who to thank."
  ]
};
export function report(stats,key,day,speaker){
  const local=region(stats,key,day),m=marches[key];
  if(local.warrants.length)return m.lord+' has a complaint against you. Make amends with '+local.warrants.map(witnessName).join(' and ')+'.';
  if(key==='iron'&&shortage(stats,day))return speaker?'':m.custom;
  if(local.project){
    const outcomes=walkers[speaker]===key?projectRemarks[speaker]:m.outcome;
    return outcomes[local.project==='work'?0:1];
  }
  if(key==='iron'&&stats.lostForest?.cutterCrossed){
    if(speaker==='Reed cutter')return 'I told them about your repair. I walked across with a full bundle, and the boards held.';
    if(speaker==='Kiln porter')return 'The reed cutter told me your repair held, even with a full bundle.';
  }
  return roots(stats,key)||m.custom;
}
export function societyBook(stats,day){
  const votes=loyalty(stats,'work');
  let text='<details class="marchBook"><summary>Houses and guilds</summary><p>Visit a representative through Journal → Tasks. Complete a local order to hear both guilds. Each district funds one project.</p>';
  text+='<p>'+(votes?(votes>0?'Bridgewrights lead by '+votes+'. Kaji offers a discount. Nettle charges more.':'Hearthkeepers lead by '+(-votes)+'. Nettle offers a discount. Kaji charges more.'):'The guilds hold equal influence.')+'</p>';
  for(const [key,m] of Object.entries(marches)){
    const r=region(stats,key,day);
    text+='<details><summary>'+m.name+'<small>'+r.status+'</small></summary><p><b>'+m.house+'</b> · '+m.lord+(stats.patron===key?(r.seal?' · Your patron':' · Seal suspended'):'')+'</p><p>Respect '+r.respect+' · Fear '+r.fear+' · '+m.seats.map(witnessName).join(' &amp; ')+'</p><p>'+report(stats,key,day)+'</p>';
    const relief=benefit(stats.lostForest?.roadWatch?.[key]);
    if(relief)text+='<p>Relief vote · '+relief+(r.warrants.length?' Suspended until restitution.':'')+'</p>';
    if(r.project)text+='<p>'+guilds[r.project].name+' · '+m.sites.map(i=>roadStops[i][0]).join(', ')+'</p>';
    for(const id of m.seats){
      const book=stats.testimony?.[id];
      if(!book)continue;
      for(const [act,label] of [['order','Order delivered'],['give','Donation'],['take','Threat'],['repay','Restitution']]){
        const rec=book[act];
        if(!rec)continue;
        const names=rec.seen.filter(k=>Object.hasOwn(houses,k)||Object.hasOwn(walkers,k)).map(witnessName);
        text+='<p class="accountEntry"><b>Day '+Number(rec.day)+' · '+witnessName(id)+' · '+label+'</b>'+(names.length?'Witnessed by '+names.join(', '):'No other witness')+'</p>';
      }
    }
    text+='</details>';
  }
  return text+bookEntry(stats,day)+'</details>';
}
