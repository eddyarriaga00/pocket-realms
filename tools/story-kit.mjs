// Node check: unchanged gear still redraws across story transitions, and scene locks close the kit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const take=(from,to)=>{
  const a=src.indexOf(from),b=src.indexOf(to,a+from.length);
  assert(a>=0&&b>a,'missing '+from);
  return src.slice(a,b);
};
const node=()=>({innerHTML:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
  setAttribute(){},querySelector:()=>null,childElementCount:0,scrollWidth:0,clientWidth:0});
const nodes={'#hbW':node(),'#hbName':node(),'#bAtk':node()};
const gear={cur:'fist',own:['fist','blade','twin','bow','charm'],mag:{},res:{}};
const game={child:false,unarmed:false,elias:false,busy:false,
  P:{blade:1,reloadT:0,dead:false},CH:{},started:true,paused:false,r3:{},rivals:{fighting:false},
  WEP:Object.fromEntries(gear.own.map(k=>[k,{}])),WRAR:Array(5).fill(['','','','']),
  stowButton:node(),WS:()=>gear,$:s=>nodes[s]||null,
  inTale:()=>true,fitsStory:()=>true,childActive:()=>game.child,beforeSword:()=>game.unarmed,
  playingElias:()=>game.elias,sceneHandsBusy:()=>game.busy,overlayOpen:()=>false,
  wepName:k=>k,wepSvg:()=>'',svgI:()=>'',wepArt:()=>'',wepRar:()=>0,setTimeout,clearTimeout};
vm.createContext(game);
vm.runInContext(take('let hbState,','function attack()')+take('function canUseKit()','function kitAction'),game);
const draw=()=>{
  game.hotbar();
  return [[...nodes['#hbW'].innerHTML.matchAll(/data-wep="(\w+)"/g)].map(m=>m[1]).join(),game.stowButton.dataset.to];
};
const all=['blade,twin,bow,charm','blade'];
assert.deepEqual(draw(),all);
for(const [state,seen] of [[{unarmed:true},['bow','bow']],[{child:true},['','']],[{child:false,unarmed:false},all]]){
  Object.assign(game,state);
  assert.deepEqual(draw(),seen,JSON.stringify(state));
}
assert.equal(game.canUseKit(),true);
for(const key of ['elias','busy','paused']){
  game[key]=true;assert.equal(game.canUseKit(),false,key);game[key]=false;
}
for(const key of ['cottageWalk','stepWalk']){
  game.CH[key]={};assert.equal(game.canUseKit(),false,key);delete game.CH[key];
}
console.log('story kit: ok');
