// node tools/road-lines.mjs [out.json] — every playable Road Story line, found by
// playing each save state rather than by listing sentences.
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {stories,roadTalk,sites,roadOffers,chooseStep} from '../js/eclipse/road-stories.js';
import {storyPages} from '../js/eclipse/road-reader.js';
import {nellReply} from '../js/eclipse/woodland.js';
import {roadTraders,roadFavors,roadMemory} from '../js/eclipse/road-trade.js';
import {pageReader} from '../js/eclipse/voice.js';
import {voices} from '../js/eclipse/voices.js';

import {villains,scene,choose,win} from '../js/eclipse/villains.js';

// Walk real outcomes, including paying the money back and returning after
// midnight. A shared journal entry is one take, a shared quote is one per NPC.
export function encounterInventory(){
  const rows=new Map();
  for(const v of villains){
    const fresh=()=>({campaign:true,done:true,step:20,age:18});
    const id=v.id,mended=fresh(),deal=fresh(),[item,count]=v.reason.cost;
    const paid=choose(mended,id,'reason',5,{[item]:count});
    const cut=choose(deal,id,'cut',5);
    const branches={
      meet:scene(fresh(),id,5).line,child:scene({campaign:true,away:true,step:5,age:12},id,5).line,
      reason:paid.reply,report:choose(fresh(),id,'report',5).reply,cut:cut.reply,
      fight:choose(fresh(),id,'fight',5).reply,won:win(fresh(),id,5).reply,taunt:v.taunt,
      mended:scene(mended,id,6).line,after:choose(mended,id,'thanks',6).reply,
      bargain:scene(deal,id,6).line,tomorrow:scene({...fresh(),villains:{[id]:{end:'mended',day:5}}},id,5).line,
      short:choose(fresh(),id,'reason',5).reply,spent:choose(deal,id,'repay',6).reply,
      repaid:choose(deal,id,'repay',6,{coin:v.cut.coin}).reply,
    };
    for(const [branch,text] of Object.entries(branches)){
      const speaker=v.voices?.[branch]||(branch==='taunt'||text.includes('“')?v.name:'Narrator');
      const route=branch==='taunt'||branch==='won'?'subtitle':'story-page';
      const key=JSON.stringify([route,speaker,text]);
      if(!rows.has(key))rows.set(key,{story:id,speaker,branch,text,route});
    }
  }
  return [...rows.values()];
}

export function tradeInventory(){
  const lines=[];
  for(const [id,{idle,order}] of Object.entries(roadTraders)){
    const speaker=id==='bram'?'Old Bram':id[0].toUpperCase()+id.slice(1);
    const {offer,wait,ready,done}=order;
    const after=roadFavors.find(f=>f?.from===id).line,memory=roadMemory(id)[1];
    for(const [branch,text] of Object.entries({idle,offer,wait,ready,done,after,memory}))
      lines.push({story:order.title,speaker,branch,text,route:'talk-panel'});
  }
  return lines;
}

const axes={
  step:[1,2,3,4,5,6,7,8],rescue:[undefined,'bridge','straps'],hollow:[undefined,{seen:1},{seen:2}],
  woods:[undefined,{paid:true},{corvinFled:true},{paid:true,corvinFled:true}],
  meadow:[undefined,{comb:'left',paid:true},{comb:'left',day:1},{comb:'left',day:9},{comb:'taken',paid:true}]
};
const DAY=5;
const product=entries=>entries.reduce((rows,[key,values])=>
  rows.flatMap(row=>values.map(value=>({...row,[key]:value}))),[{}]);
// The net mender reads her own note. The narrator reads the remaining journal prose.
const reader=speaker=>speaker==='Net mender’s note'?'Net mender':speaker==='You'||speaker==='Nell'||speaker.endsWith(' note')?'Narrator':speaker;

// watch(save) lets a test see which save fields the story code reads.
export function roadInventory(watch=f=>f){
  const lines=new Map(),summaries=new Map(),journal=new Set(),unplayed=new Set(),tokens={};
  const add=(story,speaker,text,route)=>{
    const key=speaker+'\n'+text;
    if(!lines.has(key))lines.set(key,{story,speaker,text,route});
  };
  const worlds=product(Object.entries(axes)).map(w=>({campaign:true,away:true,...w}));
  for(const q of stories){
    const seen=tokens[q.id]=new Set([undefined]);
    for(const world of worlds){
      const todo=[undefined],done=new Set;
      while(todo.length){
        const token=todo.pop();
        const errands=token===undefined?{}:{[q.id]:token,...(q.id==='mile'&&{posted:DAY})};
        const f={...world,errands};
        const s=q.step(watch(f),DAY);
        // Read the same summary and lead that appear on a journal card.
        if(!s){
          if(q.id==='thread'&&token===undefined){
            const html=storyPages(f,DAY,null,true,String);
            const clue=html.match(/<h3>Red knots<\/h3><p>([^<]+)<\/p>/)?.[1];
            if(clue)summaries.set(clue,q.id);
          }
          continue;
        }
        summaries.set(s.done?s.line:s.hint,q.id);
        if(s.done){
          journal.add(s.line);
          if(q.id==='mile'){
            const note=nellReply(f,DAY+1);
            add(q.id,reader('Nell'),note,'story-page');
            journal.add(q.step(watch(f),DAY+1).line);
            summaries.set(note,q.id);
          }
          continue;
        }
        add(q.id,pageReader(s.speaker,s.line)==='You'?'You':reader(s.speaker),s.line,'story-page');
        unplayed.add(s.hint).add(s.subject);
        const {x,z}=sites[s.at];
        for(const a of s.actions){
          unplayed.add(a.label);
          const next={...f,errands:{...errands}};
          // Ask for this story's offer: two stories can share a stop.
          const offer=roadOffers(next,x,z,DAY,o=>o.roadStory===q.id);
          const result=chooseStep(next,x,z,DAY,offer,a.next);
          if(!result)throw Error('Unplayable action '+q.id+' '+a.next);
          add(q.id,'Narrator',result.reply,'story-page');
          seen.add(a.next);
          if(!done.has(a.next)){done.add(a.next);todo.push(a.next)}
        }
      }
    }
  }
  const saves=product(stories.map(q=>[q.id,[...tokens[q.id]]]));
  const talkers=[...voices.keys()];
  for(const errands of saves)for(const step of [1,2,3,9])for(const corvinFled of [false,true])
    for(const posted of [undefined,DAY-1,DAY]){
      const f={campaign:true,step,woods:{corvinFled},errands:{...errands,posted}};
      for(const name of talkers){
        const said=roadTalk(watch(f),name,DAY);
        if(!said)continue;
        const story={'Pass courier':'mile',Elias:'mile','Net mender':'thread'}[name]||
          (name==='Kiln porter'&&errands.bell?'bell':'ledger');
        add(story,name,said[1],'talk');
        unplayed.add(said[0]);
      }
    }
  const count=id=>[...lines.values()].filter(l=>l.story===id).length;
  const pages=[...summaries].filter(([text])=>!lines.has('Narrator\n'+text))
    .map(([text,story])=>({text,story,speaker:'Narrator',route:'story-page'}));
  return {pages,journal,unplayed,tokens,axes,
    lines:[...lines.values()].sort((a,b)=>count(a.story)-count(b.story)||a.story.localeCompare(b.story))};
}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const {lines:scenes,pages}=roadInventory();
  const lines=scenes.concat(pages,tradeInventory(),encounterInventory());
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(lines,null,1)+'\n');
  const by={};
  for(const l of lines)by[l.story+' / '+l.speaker]=(by[l.story+' / '+l.speaker]||0)+1;
  console.log(lines.length,'lines',by);
}
