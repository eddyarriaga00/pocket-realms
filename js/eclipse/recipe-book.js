// One open method at a time keeps the tools, ingredients and result together on a phone.
const sections = [['camp','Shelter'],['provisions','Provisions'],['tools','Tools'],['armour','Armour'],['forge','Forge']];
export function recipeBook({recipes,worn,summary,lessons,armourIcon,compareArmour, inventory, names, selected, filter, pinned, packed, icon}){
  const entries = new Map(recipes.map(r=>{
    const materials=Object.entries(r.cost);
    const available=Math.min(...materials.map(([k,n])=>Math.floor((inventory[k]||0)/n)));
    const owned=!!r.once?.(), blocked=!!r.need&&!r.need();
    const batches=owned||blocked?0:r.once?Math.min(1,available):available;
    return [r.id,{r,materials,owned,blocked,batches}];
  }));
  const ready=[...entries.values()].filter(e=>e.batches>0).length;
  const filters=[['all','All'],['ready','Can make · '+ready],...sections.map(([k,label])=>[k,label])];
  const tabs=filters.map(([k,label])=>`<button data-filter="${k}" aria-pressed="${k===filter}">${label}</button>`).join('');
  function page({r,materials,owned,blocked,batches}){
    const open=r.id===selected, kit=r.kit, output=r.output;
    const armour=r.section==='armour',equipped=armour&&r.id===worn;
    const comparison=armour&&open?`<div class="compareArmour">${compareArmour(r.id)}</div>`:'';
    const result=armour?(owned?'Kept in your field kit':'Craft once, then equip from this page'):kit?`Backpack · ${packed(kit)} packed`:output?`Makes ${output[1]} × ${names[output[0]]}`:'Permanent equipment upgrade';
    const short=materials.filter(([k,n])=>(inventory[k]||0)<n);
    const bill=materials.map(([k,n])=>n+' '+names[k]).join(' · ');
    const need=short.map(([k,n])=>(n-(inventory[k]||0))+' '+names[k]).join(' · ');
    const status=equipped?'Worn':owned?'Owned':blocked?r.requirement:batches?bill:'Need '+need;
    const quick=batches&&!open?`<button class="quickMake" data-craft="${r.id}" aria-label="Make ${r.name} for ${bill}">Make</button>`:'';
    const header=`<div class="recipeRow"><button class="bookRecipe" data-rsel="${r.id}" aria-expanded="${open}">${armour?armourIcon(r):icon(r.id)}<span><b>${pinned===r.id?'◆ ':''}${r.name}${output?.[1]>1?' × '+output[1]:''}</b><small>${status}</small></span><i aria-hidden="true">${open?'−':'+'}</i></button>${quick}</div>`;
    if(!open)return header;
    const items=materials.map(([k,n])=>`<button data-part="${k}" ${(inventory[k]||0)<n?'data-lack':''}>${names[k]} <b>${inventory[k]||0} / ${n}</b></button>`).join('');
    const qty=Math.min(5,batches);
    if(armour&&owned)return header+`<div class="bookMethod">${comparison}<p>${r.note}</p><div class="bookActions"><button data-equip-armour="${r.id}" aria-pressed="${equipped}">${equipped?'Unequip':'Equip'} ${r.name}</button></div></div>`;
    return header+`<div class="bookMethod">${comparison}<p>${r.note}</p><small>${result}</small><div class="bookMats">${items}</div><p class="partTip" role="status">Tap an ingredient to find it.</p>${blocked?'<p>'+r.requirement+'</p>':''}<div class="bookActions"><button data-craft="${r.id}" ${batches?'':'disabled'}>${owned?'Already made':'Make'}</button>${qty>1?`<button data-craft="${r.id}" data-n="${qty}">Make ${qty} batches</button>`:''}${!owned?`<button data-plan="${r.id}" aria-pressed="${pinned===r.id}">${pinned===r.id?'Unpin':'Pin ingredients'}</button>`:''}${kit&&packed(kit)?'<button data-openkit="1">Open backpack</button>':''}</div></div>`;
  }
  // Show a pinned plan once, even when it is still missing supplies.
  const all=filter==='all', rows=[...entries.values()];
  const groups=[];
  function section(label,list){
    if(list.length)groups.push(`<section><h3>${label}</h3>${list.map(page).join('')}</section>`);
  }
  if(all&&entries.has(pinned))section('Pinned',[entries.get(pinned)]);
  if(all||filter==='ready')section('Ready now',rows.filter(e=>e.batches&&(!all||e.r.id!==pinned)));
  for(const [key,label] of sections){
    if(!all&&filter!==key)continue;
    section(label,rows.filter(e=>e.r.section===key&&(!all||!e.batches&&e.r.id!==pinned)));
  }
  return `<div class="recipeBook"><h2>${lessons?'Field armour':'Field recipes'}</h2>
    ${lessons?'':`<nav aria-label="Recipe categories">${tabs}</nav>`}
    ${filter==='armour'?`<div class="armourSummary" role="status"><strong>${summary}</strong><p>Wear one piece at a time. Protects against combat hits while exploring. Each hit still deals at least 1 damage.</p>${lessons?'<p>Wander off the trail to gather materials. Tap an ingredient to see where to find it.</p>':''}</div>`:''}${groups.join('')||'<p>No recipes ready. <button data-filter="all">Browse ingredients</button></p>'}</div>`;
}
