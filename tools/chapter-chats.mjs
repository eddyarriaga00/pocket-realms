import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {conversation} from '../js/eclipse/conversations.js';
import {CHILD} from '../js/eclipse/childhood.js';
import {confidences} from '../js/eclipse/confidences.js';
import {createVoice} from '../js/eclipse/voice.js';
import {roadGreeting,roadTraders} from '../js/eclipse/road-trade.js';
import {replyLine,spokenReply} from '../js/eclipse/hero-reply.js';

// Enter through the same handle-to-name mapping used for a tap on a travelling companion.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const company=Function('return ({'+game.split('const roadCompany={')[1].split('\n};')[0]+'})')();
const orders=Object.values(roadTraders).map(t=>t.order.id);
const rows=new Map();
let hero=1,chapter,url;
globalThis.document={hidden:false,addEventListener(){}};globalThis.requestAnimationFrame=()=>{};
const player=()=>createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),async path=>{
  url=path; return {ok:false};
},{hero:()=>hero});
const regular=['Elias','Old Bram','Kaji','Pell','Nettle','Mei','Ilsa','Reed cutter','Net mender','Pass courier','Kiln porter'];
const roaming=['Tobin','Mira','Duun','Ash','Kestrel'];
function record(speaker,text,kind){
  const id=[chapter,speaker,text,speaker==='You'?hero:''].join('|');
  if(rows.has(id))return;
  url=null;
  const clip=player().play(speaker,text);
  if(clip){
    clip.stop();assert(statSync(url).size>1000);
    if(speaker==='You')assert(url.pathname.includes('reply-'+hero+'-')||url.pathname.includes('-h'+hero+'-'),url.pathname);
  }
  rows.set(id,{chapter,speaker,kind,text,portrait:speaker==='You'?hero:null,file:url?.pathname.split('/voice/').pop()||null});
}
for(chapter of [1,2]){
 for(const [handle,[name,line]] of Object.entries(company)){
  assert(roaming.includes(name));
  for(const id of [null,...orders])for(const clock of [{},{night:true},{rain:true}])for(const turn of [0,1,2]){
    const stats=id?{nq:{done:{[id]:1}}}:{};
    record(name,roadGreeting(handle,stats,clock,line,turn),'greeting');
  }
 }
 const beat=CHILD.findIndex(b=>b.kind==='card'&&b.n===chapter)+1;
 assert(beat>0);
 for(const name of [...regular,...roaming]){
  const role=regular.includes(name)?'trail':'companion';
  const fresh=()=>({campaign:true,child:{beat}});
  const chat=f=>conversation(f,name);
  const check=view=>{
    const {text,options}=view();
    record(name,text,role);
    for(const {label} of options){
      const reply=replyLine(label);
      if(!reply)continue;
      for(hero=1;hero<=6;hero++)record('You',spokenReply(reply,hero),'hero');
      hero=1;
    }
    return options;
  };
  const pick=(view,key)=>{
    const list=check(view);
    const item=typeof key==='number'?list[key]:list.find(o=>o.label===key);
    assert(item,name+' '+key);item.select();check(view);
  };
  const meet=chat(fresh());pick(meet,'How are you?');
  for(let topic=0;topic<5;topic++)for(let response=0;response<5;response++)for(let end=0;end<8;end++){
    const ask=(topic+response)%5;
    const f=fresh(),view=chat(f);
    pick(view,topic+1);
    if(!response&&!end)pick(chat(structuredClone(f)),'Go on');
    for(const step of [ask,response,end>>2,end%4])pick(view,step);
    if(end!==4)continue;
    const saved=chat(structuredClone(f));check(saved);
    pick(saved,'How are you?');
    if(saved().options.some(o=>o.label==='How are you, really?'))pick(saved,'How are you, really?');
  }
  for(const i of [0,1])for(const j of [0,1]){
    const f=fresh(),view=chat(f);
    pick(view,confidences.get(name).title);pick(view,i);
    const next=chat(f);pick(next,'About my advice');pick(next,j);
    const final=chat(f);check(final);
    if(j)pick(final,'Can we start over?');
  }
 }
}
const out=[...rows.values()];
if(process.env.REPORT)writeFileSync(process.env.REPORT,JSON.stringify(out));
const missing=out.filter(row=>!row.file);
const outstanding=JSON.parse(readFileSync(new URL('./opening-gaps.json',import.meta.url),'utf8'));
for(const row of missing)assert(outstanding.some(([name,text])=>row.speaker===name&&row.text===text),JSON.stringify(row));
if(process.argv.includes('--strict'))assert.equal(missing.length,0);
console.log('chapter-chats: '+out.length+' checks, '+new Set(out.filter(r=>r.file).map(r=>r.file)).size+' files, '+missing.length+' unvoiced cases');
