// World positions are in tiles. Both visits are optional and never own a
// chapter checkpoint. Closing the book preserves even an unfinished puzzle.
export const keepers={
  iven:{x:442.35,z:209.3,name:'Sir Iven',title:'The last watch',subtitle:'Knight of the road'},
  quill:{x:414.85,z:200.2,name:'Quill',title:'The undelivered letter',subtitle:'Aetheris · Night post'}
};
export function visitor(f){
  if(!f?.campaign||f.done||f.line!=null||(f.child&&!f.child.done))return null;
  if(f.step<9)return null; /* the knight of the road is gone: the story has one knight, and it is you */
  return f.quill?.won?null:'quill';
}
export function nearKeeper(P){
  const id=visitor(P.stats.lostForest);
  if(!id||P.dead||P.jz>0||P.car||P.pk||P.riding)return null;
  const {x,z}=keepers[id];
  return Math.hypot(P.x/16-x,P.y/16-z)<1.85?id:null;
}
export const guardReady=f=>!!(f?.iven?.won&&f.iven.charged);
export const courier=f=>!!(f?.quill?.won&&!f.quill.resting);
export function keeperNotes(f){
  if(!f?.campaign)return '';
  const notes=[];
  if(f.iven?.won)notes.push('<h3>✧ Iven’s ward · '+(guardReady(f)?'Ready':'Spent')+'</h3><p>Blocks one monster hit. A perfect dodge restores it.</p>');
  else if(f.step>=9)notes.push('<h3>The last watch</h3><p>In the lining of Elias’s coat you find a rubbing of Iven’s seals.</p><button class="jbtn" data-memory="iven">Study the seals</button>');
  else if(f.step<9&&!(f.child&&!f.child.done))notes.push('<h3>Sir Iven · Optional</h3><p>Look east of the wayside lamp for the knight with a red plume. Read the three seals on his shield.</p>');
  if(f.quill?.won)notes.push('<h3>Quill · '+(courier(f)?'Flying':'Resting')+'</h3><p>Fetch monster remains within four tiles while on foot. Your dropped items stay where you put them.</p><button class="jbtn" data-courier>'+(courier(f)?'Let Quill rest':'Call Quill')+'</button>');
  else if(f.college)notes.push('<h3>The undelivered letter</h3><p>A small envelope is caught in your door. A tiny map is folded inside.</p><button class="jbtn" data-memory="quill">Follow Quill’s route</button>');
  else if(f.step>=9&&!f.done)notes.push('<h3>Quill · Optional</h3><p>Follow the west side of the street south from the washhouse. Look for an owl carrying a leather satchel.</p>');
  return notes.map(note=>'<article class="jentry">'+note+'</article>').join('');
}
const signs=['Bell','Door','Flame'];
const glyphs=[
  '<path d="M6 10a6 6 0 0 1 12 0v4l2 3H4l2-3zM10 20q2 3 4 0M12 2v2"/>',
  '<path d="M5 21V10a7 7 0 0 1 14 0v11H5zm7-17v16M6 13h12M14 15v1"/>',
  '<path d="M12 2c5 6 2 7 5 10l2-3c5 14-15 17-14 5 0-2 1-5 3-7 0 4 1 4 2 5 3-3 1-6 2-10zm0 12q-5 6 0 7 5-1 0-7z"/>'
];
const places=['Gate','Ink','Wall','Home','Arch','Lane','Steps','Seal','Well','Mill','Yard','Wall','Wall','Paper','Bridge','Wall'];
export function nextFlight(path,i){
  const last=path.at(-1);
  if(Math.abs(last%4-i%4)+Math.abs((last>>2)-(i>>2))!==1)return 'Choose a square beside Quill.';
  if(places[i]==='Wall')return 'The wind is too strong above these walls.';
  if(i===3&&![1,13,7].every(n=>path.includes(n)))return 'Collect ink, paper and the seal before going home.';
  if(path.includes(i))return 'The wind has shifted. Undo a step or start again.';
  return '';
}
export function meetKeeper(id,f,save,sound,finish,inPerson=false){
  const who=keepers[id],knight=id==='iven';
  const state=f[id]??=(knight?{dials:[0,0,0]}:{path:[0]});
  const d=document.createElement('dialog');
  d.id='keeperBook';d.setAttribute('aria-labelledby','keeperTitle');
  d.innerHTML='<header><small>'+who.subtitle+'</small><button aria-label="Close">×</button></header><h2 id="keeperTitle">'+who.title+'</h2><p class="voice"></p><section></section><p role="status"></p><footer></footer>';
  const board=d.querySelector('section'),bar=d.querySelector('footer'),status=d.querySelector('[role=status]');
  if(inPerson)d.dataset.visitor=id;
  const say=line=>{
    d.pageStart=performance.now();
    d.querySelector('.voice').textContent=who.name+'  ·  '+line;
  };
  function button(parent,label,act){
    const b=document.createElement('button');b.textContent=label;b.onclick=act;parent.append(b);return b;
  }
  function close(){d.close();d.remove();finish()}
  d.querySelector('header button').onclick=close;
  d.oncancel=e=>{e.preventDefault();close()};
  d.onkeydown=e=>e.stopPropagation();
  function prize(){
    board.replaceChildren();bar.replaceChildren();
    if(knight){
      say(f.promise==='home'?'“He gave me a home, too. The first night I slept here, he stood watch. Now it’s my turn.”':'“Elias wore this shield until the leather gave out. I kept the oath. You keep the light.”');
      status.textContent=guardReady(f)?'Ward ready. Your next monster hit is blocked. A perfect dodge recharges the shield.':'Ward spent. Perfectly dodge a strike to recharge it.';
    }else{
      say(f.family==='both'?'“I needed two lines for your family name. I used the margin. There was room.”':'“For six years this letter had no address. Now I know the way to your door.”');
      status.textContent='Quill joins you. Use Fetch to recover monster remains up to four tiles away. You can let Quill rest in the story journal.';
    }
    button(bar,'Return to the road',close).focus();
  }
  function win(){
    state.won=true;
    if(knight)state.charged=true;
    save();sound('quest');prize();
  }
  function seals(){
    say('“The first thing I carried lit the road. The last thing I shut kept the beast outside. Between them, I rang once for Elias.”');
    board.className='seals';
    const draw=()=>state.dials.forEach((v,i)=>{
      const b=board.children[i];
      b.innerHTML='<small>'+['I','II','III'][i]+'</small><svg viewBox="0 0 24 24" aria-hidden="true">'+glyphs[v]+'</svg>'+signs[v];
      b.setAttribute('aria-label','Seal '+(i+1)+', '+signs[v]+'. Tap to turn.');
    });
    for(let i=0;i<3;i++)button(board,'',()=>{
      state.dials[i]=(state.dials[i]+1)%3;
      sound('ui');save();draw();status.textContent='Turn the seals, then bind them.';
    });
    draw();
    status.textContent='Tap a seal to change it. Read from left to right.';
    button(bar,'Hint',()=>{status.textContent='Flame lights the road. The bell rings. A door keeps danger out.'});
    button(bar,'Bind the oath',()=>{
      const correct=state.dials.filter((v,i)=>v===[2,0,1][i]).length;
      if(correct===3)return win();
      status.textContent=correct+' of 3 seals are in place. Try again.';sound('deny');
    });
  }
  function flight(){
    say('“Ink, paper, a seal. I can carry all three, but the wind won’t let me cross my own trail.”');
    board.className='flight';
    const draw=()=>{
      const path=state.path;
      for(let i=0;i<16;i++){
        const b=board.children[i],here=path.at(-1)===i,visited=path.includes(i);
        b.className=here?'here':visited?'past':[1,7,13,3].includes(i)?'goal':'';
        b.textContent=here?'Quill':visited?'✓':places[i];
        b.setAttribute('aria-label',places[i]+(here?', Quill is here':visited?', visited':''));
      }
      status.textContent=['Ink','Paper','Seal'].map((s,i)=>(path.includes([1,13,7][i])?'✓ ':'○ ')+s).join('   ·   ');
    };
    for(let i=0;i<16;i++){
      const b=button(board,'',()=>{
        const error=nextFlight(state.path,i);
        if(error){status.textContent=error;return;}
        state.path.push(i);
        if(i===3)return win();
        save();sound('ui');draw();
      });
      b.disabled=places[i]==='Wall';
    }
    draw();
    const back=()=>{save();draw()};
    button(bar,'Undo',()=>{if(state.path.length>1)state.path.pop();back()});
    button(bar,'Reset',()=>{state.path=[0];back()});
    button(bar,'Hint',()=>{status.textContent='Start with ink. Fly through the mill to the paper, then over the bridge to the seal.'});
    status.textContent='Tap adjacent squares. Collect all three items and reach Home.';
  }
  if(knight&&inPerson){
    d.dataset.watch='talk';
    const toggle=button(d.querySelector('header'),'View knight',()=>{
      d.pageStart=performance.now();
      const full=d.dataset.watch==='talk';
      d.dataset.watch=full?'full':'talk';
      toggle.textContent=full?'Back to oath':'View knight';
      toggle.setAttribute('aria-expanded',String(full));
    });
    toggle.setAttribute('aria-expanded','false');
    d.querySelector('header small').after(toggle);
  }
  document.body.append(d);
  if(state.won)prize();else if(knight)seals();else flight();
  d.showModal();
}
