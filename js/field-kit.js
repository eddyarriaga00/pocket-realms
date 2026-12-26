// Inventory operations stay separate from give(): moving a stack isn't a harvest.
const traits = {
  light:['Light eater','Food lasts longer. Hunger drains 25% slower.'],
  mend:['Fast healer','Recover 50% faster while warm and well fed.'],
  hardy:['Cold hardy','Lose 25% less warmth in cold weather.'],
  scout:['Scavenger','Find one extra material in each non-cash street container.']
};
const weight={stone:12,wood:8,iron:10,cinder:8,berry:1,pepper:1,hide:4,meat:4,cooked:3,fish:4,cfish:3,tonic:3,gel:2,essence:1,ember:1};
const mass=inv=>Object.keys(weight).reduce((n,k)=>n+(inv[k]||0)*weight[k],0);
const kg=n=>(n/10).toFixed(1)+' kg';
export function transferCargo(bag,cargo,key,amount,take,limit){
  if(!Object.hasOwn(weight,key))return 0;
  const from=take?cargo:bag, to=take?bag:cargo;
  const available=from[key]||0;
  const wanted=amount==='one'?1:amount==='half'?Math.ceil(available/2):available;
  const room=take?available:Math.floor((limit-mass(cargo))/weight[key]);
  const count=Math.min(available,wanted,room);
  if(count<=0)return 0;
  from[key]-=count;
  to[key]=(to[key]||0)+count;
  return count;
}
export function recoveryCount(stats,key,n){
  return stats.fieldNotes?.protected===key?Math.min(n,5):0;
}

export function fieldKit({P,trail=()=>false,names,icons,materials,nearby,collect,quantity,route,scrap,trunk,day,life,weather,save,sfx,refresh}){
  let page='local', amount='all', note='', targets=[];
  const state=()=>P.stats.fieldNotes ||= {stars:{}};
  const btn=(key,title,on=false,disabled=false)=>`<button data-field="${key}" aria-pressed="${on}" ${disabled?'disabled':''}>${title}</button>`;
  const image=k=>`<img src="${icons[k]}" alt="">`;
  const row=(k,name,detail,action)=>`<div class="fkRow">${image(k)}<div><b>${name}</b><small>${detail}</small></div>${action}</div>`;
  function local(){
    targets=nearby();
    const reach=`<h4>Within reach · ${targets.length}</h4>`+(targets.length?
      targets.map(({q,label},i)=>{
        const part=scrap(q);
        return row(q.item,label,names[q.item]+' ×'+quantity(q),btn('pick/'+i,'Take'))+
          (part?btn('scrap/'+i,'Dismantle '+label.toLowerCase()+' for 1 × '+names[part]+' instead'):'');
      }).join('')+
      btn('sweep','Take all nearby'):trail()?'<p>Stand beside a trail cache, a fallen foe or an item you dropped to pick it up.</p>':'<p>Stand beside street finds, fallen enemies or dropped items. Street finds return each morning.</p>');
    return reach+(trail()?'<h4>Scout the trail</h4><p>Mark a cache on your map. Take what’s inside or break it down for materials. Caches refill at dawn.</p>':
      '<h4>Scout the streets</h4><p>Route to an unopened container. Take its contents or break it down for parts.</p>')+`
      <div class="fkWrap">${btn('route/supply','Nearest find')}${btn('route/food','Food')}${btn('route/iron','Metal')}${btn('route/wood','Wood')}</div>`;

  }
  function storage(){
    const car=trunk();
    if(!car)return '<h4>Trunk out of reach</h4><p>Stop your own car or stand beside it. Call it from Garage to access its cargo. Each model has its own saved storage.</p>';
    const {label,inv,limit}=car;
    const list=(from,op)=>Object.keys(weight).filter(k=>from[k]>0).map(k=>
      row(k,names[k]+' ×'+from[k],kg(weight[k]*from[k]),btn(op+'/'+k,op==='take'?'Take':'Store'))).join('');
    return `<h4>${label} · ${kg(mass(inv))} / ${kg(limit)}</h4>
      <progress value="${mass(inv)}" max="${limit}" aria-label="Trunk load"></progress>
      <div class="fkTabs">${['one','half','all'].map((v,i)=>btn('amount/'+v,['One','Half','Stack'][i],amount===v)).join('')}</div>
      <h4>Trunk</h4>${list(inv,'take')||'<p>Empty</p>'}
      <h4>Backpack · ${kg(mass(P.inv))}</h4><p>Tracked supplies only. Carrying weight never slows you down.</p>
      ${list(P.inv,'store')||'<p>No supplies to store.</p>'}
      ${btn('sort','Store matching · skip stars')}`;
  }
  function journal(){
    const s=state(), items=materials.filter(k=>P.inv[k]>0||s.protected===k);
    return `<h4>Recovery journal</h4>
      <p>Choose one supply to keep up to five units when you wake at a bed or shrine. The rest stays at your grave. A rescue leaves your entry intact.</p>
      ${s.protected?'<p>Recorded · '+names[s.protected]+'</p>':'<p>No entry recorded.</p>'}
      <div class="fkWrap">${items.map(k=>btn('record/'+k,names[k]+' ×'+(P.inv[k]||0),s.protected===k)).join('')||'Collect materials to write an entry.'}</div>
      <h4>Survival trait</h4><p>Choose one bonus. Tap it again to remove it.</p>
      ${Object.entries(traits).map(([id,[name,desc]])=>btn('trait/'+id,name+'<small>'+(id==='scout'&&trail()?'Take one extra supply from each trail cache.':desc)+'</small>',s.trait===id)).join('')}`;
  }
  function view(){
    const tabs=[['local','Nearby'],['journal','Journal']];
    if(!trail()||trunk())tabs.splice(1,0,['trunk','Trunk']);
    else if(page==='trunk')page='local';
    const {nrg,hyg}=life();
    const stats=[['Food',P.food],['Heat',P.warm],['Energy',nrg],['Clean',hyg]];
    return `<section class="fieldKit">
      <div class="fkHead"><small>FIELD KIT &nbsp; / &nbsp; DAY ${day()}</small><b>${weather()}</b>
        <div class="fkMeters">${stats.map(([name,n])=>`<div class="${n<25?'fkLow':''}">${name}<strong>${Math.round(n)}%</strong><progress aria-label="${name}" value="${n}" max="100"></progress></div>`).join('')}</div>
      </div>
      <div class="fkTabs">${tabs.map(([id,label])=>btn('page/'+id,label,page===id)).join('')}</div>
      <div role="status">${note}</div>
      ${page==='local'?local():page==='trunk'?storage():journal()}
    </section>`;
  }
  function click(key){
    const [op,k]=key.split('/'), s=state();
    note='';
    if(op==='page'){page=k;}
    else if(op==='amount')amount=k;
    else if(op==='trait' && Object.hasOwn(traits,k)){
      s.trait=s.trait===k?'':k;
      note=s.trait?traits[k][0]+' active':'Trait removed';
    }else if(op==='record' && materials.includes(k)){
      if(s.protected===k)delete s.protected;
      else if(P.inv[k]>0)s.protected=k;
      note=s.protected?'Entry saved for one respawn':'Entry erased';
    }else if(op==='star' && Object.hasOwn(weight,k)){
      s.stars[k]=!s.stars[k];
    }else if(op==='route'){
      if(route(k))return;
      note=trail()?'No matching cache found. Try again outdoors or after dawn.':'No matching street finds here. Look outdoors on Floor 1.';
    }else if(op==='scrap'){
      const q=targets[Number(k)]?.q, part=q && scrap(q);
      if(part && nearby().some(v=>v.q===q)){
        collect(q,true,part);
        note='Recovered 1 × '+names[part];
      }
    }else if(op==='pick'||op==='sweep'){
      const selection=op==='pick'?[targets[Number(k)]]:targets;
      const live=new Set(nearby().map(v=>v.q));
      const items=selection.filter(v=>v && live.has(v.q));
      for(const {q} of items)collect(q,true);
      note=items.length?'Collected '+items.length+(items.length===1?' stack':' stacks'):'Nothing left in reach';
    }else if(['store','take','sort'].includes(op)){
      const car=trunk();
      if(car){
        const keys=op==='sort'?Object.keys(weight).filter(id=>car.inv[id]>0 && !s.stars[id]):[k];
        let moved=0;
        for(const id of keys)moved+=transferCargo(P.inv,car.inv,id,op==='sort'?'all':amount,op==='take',car.limit);
        note=moved?(op==='take'?'Took ':'Stored ')+moved+(moved===1?' item':' items'):'No matching items or insufficient room';
      }
    }
    if(op!=='page' && op!=='amount')save();
    sfx('ui'); refresh(op==='page');
  }
  return {view,click,reset(){note='';targets=[];page='local';amount='all';}};
}
