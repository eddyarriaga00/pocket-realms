// Free everyday items live with the current save. The phone only builds the
// preview while this app is open.
export const INKS=['#ffc053','#55e3dc','#ff759c','#af9aff'];
const styles={chain:['Chain','Gold crystal pendant'],watch:['Watch','Ocean dial'],socks:['Socks','Striped cuffs'],makeup:['Makeup','Rose cheek stars']};
const desk={keyboard:['Keyboard','Backlit keys'],mouse:['Mouse','Matching mouse pad'],charger:['Charger','Charging dock'],lights:['Lights','LED task lamp'],pins:['Thumbtacks','Pin up a print'],markers:['Markers','Four-color set']};
const arsenal={luna:['Moonbell','Fast lunar wand',35],nova:['Nova Bloom','Heavy star staff',65]};
const tabs=['Play','Desk','Style','Magic'];
export function kitbag({P,save,sfx,toast,nearest,mark,launch,owned,give,equip,time}){
  let tab=0;
  const state=()=>P.stats.kitbag ||= {ink:1,desk:0};
  const button=(id,name,note,badge,on=false)=>`<button data-kit="${id}" aria-pressed="${on}"><span>${name}<small>${note}</small></span><b>${badge}</b></button>`;
  function view(){
    const s=state(),ink=INKS[s.ink]||INKS[1];
    let html='';
    if(!tab){
      const a=nearest();
      html=button('baseball','⚾ Baseball','High toss · soft bounce','Toss')+button('golf','⛳ Golf ball','Low drive · long roll','Roll')+
        '<p>Stand outdoors on foot. Balls travel toward the center of the screen and return automatically.</p>'+
        button('atm','ATM finder',a?a.name+' · '+a.d+' m':'Available outside on Floor 1',a?'GPS':'—');
    }else if(tab===3){
      html='<p>Choose a relic for your hotbar. Your normal blade still carries your arts.</p>';
      for(const [id,[name,note,cost]] of Object.entries(arsenal))html+=button(id,name,note,owned(id)?P.wep===id?'Held':'Equip':'$'+cost,P.wep===id);
      html+='<p>Wild sightings · Look for Skip Jellies by day, Moonveil Wolves at night and Spiral Wisps in the wilds.</p>';
    }else{
      if(tab===1){
        html=button('desk','Home desk',['Oak','Midnight','Porcelain'][s.desk]+' · tap to switch','Swap')+
          button('paint','Paints','Keyboard, lamp and stationery','<i style="background:'+ink+'"></i> Mix');
      }else html='<p>Accessories follow your hero. Your watch reads '+time()+'.</p>';
      for(const [id,[name,note]] of Object.entries(tab===1?desk:styles))html+=button(id,name,note,s[id]?'On':tab===1?'Place':'Wear',!!s[id]);
    }
    return `<section class="kitbag" style="--ink:${ink}">
      <div class="kitSky"><small>AOZORA &nbsp; / &nbsp; PERSONAL KIT</small><strong>${['After school','Studio desk','Street style','Starlight'][tab]}</strong>
      <span>${tab===1?'Changes appear at home':tab===2?'Mix and match':tab===3?'Wallet · $'+(P.inv.coin||0):'Ready to play'}</span></div>
      <nav>${tabs.map((name,i)=>`<button data-kit="tab${i}" aria-pressed="${i===tab}">${name}</button>`).join('')}</nav>${html}</section>`;
  }
  function click(key){
    const s=state();
    if(/^tab[0-3]$/.test(key)){tab=Number(key[3]);return 'tab';}
    if(key==='atm'){
      const a=nearest();if(!a){toast('Go outside on Floor 1 to find an ATM.');return;}
      mark({x:a.x,y:a.y,label:'ATM · '+a.name});return 'close';
    }
    if(key==='baseball'||key==='golf')return launch(key)?'close':null;
    if(Object.hasOwn(arsenal,key)){
      if(owned(key))equip(key,true);
      else{
        const cost=arsenal[key][2];
        if((P.inv.coin||0)<cost){toast('You need $'+cost+'.');return;}
        P.inv.coin-=cost;give(key);
      }
    }else if(key==='paint')s.ink=(s.ink+1)%INKS.length;
    else if(key==='desk')s.desk=(s.desk+1)%3;
    else if(Object.hasOwn(styles,key)||Object.hasOwn(desk,key))s[key]=!s[key];
    else return;
    save();sfx('ui');
  }
  return {view,click};
}
