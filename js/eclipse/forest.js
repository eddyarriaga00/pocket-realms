// The clearing is part of the seeded Floor 1 terrain. Coordinates are in tiles.
export const landmarks=[
  ['cottage',440.5,199.5,2.6,1.86],
  ['beacon',439.5,210.5,.45,.45],
  ['oath',440.5,216.5,.8,.68]
];
export function forestHit(x,y,r){
  for(const [name,u,v,w,h] of landmarks){
    if(Math.abs(x-u)<w+r && Math.abs(y-v)<h+r)return true;
    if(name==='oath'&&Math.abs(Math.abs(x-u)-1.3)<.07+r&&Math.abs(y-v)<.07+r)return true;
  }
  return false;
}
const point=(x,y)=>({x:x*16,y:y*16});
export const trail=[
  {...point(439.5,210.5),title:'Find the wayside lamp',hint:'Follow the gold arrow through the Lost Forest.',action:'Follow the lamplight',lines:[
    ['war','The road wars','Two kings fought over the last bridge out of the Lost Forest. When the soldiers finally went home, the people who kept the road made an oath.'],
    ['crossing','The oath','Give a stranger shelter. Leave a light for those who follow. The night your parents died, a knight named Elias Veyr carried you across that bridge.'],
    ['boots','Elias · Five years ago','“The lock is for the monsters. The lamp is for anyone running from them.”'],
    ['home','Age 12 · The Lost Forest','You’re late getting back from the snares. The lamp beside the road has gone out. Elias never lets that happen.']
  ]},
  {...point(440.5,201.9),title:'Get to Elias’s cottage',hint:'Walk up to the front steps.',action:'Run home',lines:[
    ['bell','The empty hook','You strike a spark. In the new light you see a brass bell hanging inside the lamp. It belongs above your door.'],
    ['measure','Elias · Yesterday','“If the bell rings, take the north window. Run to the birches.” You asked him what to do if you were outside. He laughed. “Stay there.”'],
    ['spoon','The first toll','The bell rings in your hand. From the cottage comes the sound of every dish in the house breaking at once.']
  ]},
  {...point(440.5,216.5),title:'Find the buried sword',hint:'Go back past the lamp to the red banners.',action:'Search for the sword',lines:[
    ['breach','Beneath the cottage','The floor has opened. Elias stands knee-deep in darkness, holding the two edges of the breach together. One strand of it reaches for your shadow.'],
    ['knot','Elias','“My sword is under the red banners. If anything follows you, cut the part that touches the ground.”'],
    ['escape','Your last words','His hands are shaking. You have time to say one thing.'],
    ['cairn','Daybreak','Elias held the breach shut from underneath. The house is still standing. He is gone.']
  ]},
  {...point(440.5,212.9),title:'Defeat the bound shade',hint:'Use your attack button or J. Dodge when it winds up.',action:'Draw your blade',lines:[
    ['ravine','The order of the road','Two red pennants. A sword sunk to the hilt. On the guard you find the same twelve marks Elias cut into your door.'],
    ['beast','The thing that followed','Your shadow rises from the grass. A white edge runs through it. You know exactly where to cut.']
  ]},
  {...point(439.5,210.5),title:'Return to the lamp',hint:'Take the safe road back to the light.',action:'Carry the flame',lines:[
    ['slash','Eclipse','Black on one side. White on the other. Your cut parts the shade and stops a hair’s breadth above the grass.'],
    ['bank','A record only you can see','Affinity · Eclipse. Growth limit · ∞. You close your eyes. The writing is still there.']
  ]},
  {action:'Return to the coast',lines:[
    ['tea','Two places at the table','You set out two cups before you remember. You pour his tea into a flask and carry it to the road.'],
    ['home','The second cup','A stranger has left a bundle of fever root under the lamp. You set the flask beside it. By morning it will be empty.']
  ]}
];
export function forestScene(state,finish,save){
  const part=trail[state.step];
  const d=document.createElement('dialog');
  d.id='forestScene';
  d.setAttribute('aria-label','Eclipse · The Lost Forest');
  d.innerHTML='<img alt=""><article aria-live="polite"><small></small><h2></h2><p></p></article><footer></footer>';
  const el=q=>d.querySelector(q);
  function button(label,fn){
    const b=document.createElement('button');
    b.textContent=label;b.onclick=fn;el('footer').append(b);
  }
  function advance(){
    if(++state.line<part.lines.length){save();draw();return;}
    delete state.line;
    d.close();d.remove();finish();
  }
  function draw(){
    const [image,title,line]=part.lines[state.line];
    el('img').src='icons/eclipse/'+image+'.webp';
    el('small').textContent='ECLIPSE   ·   '+(state.line+1)+' / '+part.lines.length;
    el('h2').textContent=title;
    el('p').textContent=state.step===2&&state.line===3?
      (state.promise==='light'?'“I know you will,” he says. ':'“You already have,” he says. ')+line:
      state.step===5&&state.line===1&&state.promise==='home'?'You carry the flask to the lamp. “I got home, Elias.” Somewhere down the road a tired voice asks if there’s enough for two.':line;
    el('footer').replaceChildren();
    if(state.step===2&&state.line===2){
      button('“I’ll keep the lamp lit.”',()=>{state.promise='light';advance();});
      button('“You gave me a home.”',()=>{state.promise='home';advance();});
    }else button(state.line===part.lines.length-1?part.action:'Continue',advance);
    el('button').focus({preventScroll:true});
  }
  d.oncancel=e=>e.preventDefault();
  d.onkeydown=e=>e.stopPropagation();
  document.body.append(d);draw();d.showModal();
}
