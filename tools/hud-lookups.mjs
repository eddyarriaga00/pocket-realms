// Node check: permanent HUD nodes are looked up once; open state and dynamic menus are read live.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const game=read('../js/game.js'),html=read('../play.html');
const cut=(from,to)=>{
  const a=game.indexOf(from),b=game.indexOf(to,a+from.length);
  assert(a>=0&&b>a,'missing '+from);
  return game.slice(a,b);
};
for(const id of ['bag','map','journal','phone','bRide','bA1','bA2','bA3'])
  assert.equal(html.split(`id="${id}"`).length,2,id+' is one static node');

const node=()=>{const on=new Set();return{classList:{contains:k=>on.has(k)},on}};
const ids=Object.fromEntries(['bag','map','journal','phone'].map(id=>[id,node()]));
const panels=[];
let lookups=0;
const document={
  getElementById:id=>{lookups++;return ids[id]??null},
  getElementsByClassName:cls=>{assert.equal(cls,'open');return panels},
};
const {overlayOpen,busyUi,phoneOpen}=new Function('document','storyPageActive',
  'const CHAPTER={active:false};let roadRing=null,keeperOpen=false,springWalk=null,CUTS=null;\n'+
  cut('const menuNodes = ','// Reserve only the lower movement corner.')+'\n'+
  cut('const busyUi = ','\n')+'\n'+cut('const phoneOpen = ','\n')+
  '\nreturn {overlayOpen,busyUi,phoneOpen};')(document,()=>false);
assert.equal(lookups,4);

// Changes made from outside show on the very next call.
assert.equal(busyUi(),false);
for(const [id,el] of Object.entries(ids)){
  el.on.add('open');assert.equal(overlayOpen(),true,id);
  assert.equal(phoneOpen(),id==='phone');
  el.on.delete('open');assert.equal(overlayOpen(),false,id);
}
// Simulate live collection changes inside one input handler, including
// menus added after initialization, unrelated panels and replacements.
panels.push({id:'other'});
for(const id of ['eats','metro','kon','atm','subSheet','homeSheet','roomSheet','gymSheet','bondSheet','cvSheet','shiftSheet',
                 'talk','pmenu','chatbar','jobbox','chestbox','gatebox']){
  const sheet=!['talk','pmenu','chatbar','jobbox','chestbox','gatebox'].includes(id);
  for(let n=0;n<2;n++){
    panels.push({id});
    assert.equal(overlayOpen(),sheet,id);
    assert.equal(busyUi(),true,id);
    panels.pop();
    assert.equal(busyUi(),false,id);
  }
}
for(const id of ['ecPause','findBox','metroRide']){
  const panel=ids[id]=node();
  panel.hasAttribute=k=>panel.on.has(k);
  if(id!=='ecPause'){
    assert.equal(busyUi(),false);
    panel.on.add(id==='findBox'?'open':'on');
  }
  assert.equal(overlayOpen(),true,id);
  assert.equal(busyUi(),true,id);
  delete ids[id];
  assert.equal(busyUi(),false,id);
}
lookups=0;busyUi();assert.equal(lookups,3,'only the special cases require ID lookups');

// The frame loop's hidden-world test reads the same cached menus.
const covered=new Function('menuNodes','phoneOpen','document','let keeperOpen=false,G3={};\n'+
  cut('const atlas = ','\n')+'\n'+cut('const covered = ','\n')+'\nreturn covered;');
const frame=()=>covered(ids,phoneOpen,{body:{classList:{contains:()=>false}}});
assert.equal(frame(),false);
for(const [id,el] of Object.entries(ids)){
  el.on.add('open');assert.equal(frame(),true,id);
  el.on.delete('open');assert.equal(frame(),false,id);
}

// A replaced art label is found again; an unchanged one is not.
const art=new Function('b','return '+/em = (b\._em[^;]+);/.exec(game)[1]);
let queries=0,label;
const button={querySelector:()=>{queries++;return label}};
label={parentNode:button};
assert.equal(art(button),label);assert.equal(art(button),label);assert.equal(queries,1);
label.parentNode=null;label={parentNode:button};
assert.equal(art(button),label);assert.equal(queries,2);
console.log('hud-lookups ok');
