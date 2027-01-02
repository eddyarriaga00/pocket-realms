// The game's own chat() and trailReading(), cut from game.js, on stand-in nodes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {narrated} from '../js/eclipse/voice.js';

const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
export const cut=(from,to)=>{
  const at=game.indexOf(from),end=game.indexOf(to,at+from.length);
  assert(at>=0&&end>at,from);return game.slice(at,end);
};
export const element=(textContent='')=>{
  const names=new Set();
  return {textContent,names,replaceChildren(){},classList:{add:n=>names.add(n),remove:n=>names.delete(n),
    contains:n=>names.has(n),toggle:(n,on)=>on?names.add(n):names.delete(n)}};
};
// voice() is the player a call without its own would reach.
export function storyChat(voice){
  const rows=[];
  const row=()=>{
    const parts={},node={...element(),dataset:{},isConnected:false,set innerHTML(html){},
      querySelector:s=>s==='b'||s==='span'?parts[s]??=element():null,
      remove(){const i=rows.indexOf(node);if(i>=0)rows.splice(i,1);node.isConnected=false}};
    return node;
  };
  const subs={style:{},get children(){return rows},get lastChild(){return rows.at(-1)},
    appendChild(node){rows.push(node);node.isConnected=true},querySelector:()=>null};
  const document={createElement:row,getElementById:()=>null,body:{classList:{contains:()=>false}}};
  const made=new Function('P','exploringEclipse','document','$','sceneVoice','SET','requestAnimationFrame',
    'afterTrailDelay','setTimeout','chatLog','renderHist','gameHeight','UIZ','narrated',
    cut('function trailReading(','// chat history')+'return {chat,trailReading}')
    ({stats:{}},()=>false,document,s=>s==='#subs'?subs:s==='#chatbar'?{classList:{contains:()=>false}}:null,
      voice,{},()=>{},()=>{},()=>{},[],()=>{},800,1,narrated);
  return {...made,rows};
}
