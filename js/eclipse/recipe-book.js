// One open method at a time keeps the tools, ingredients and result together on a phone.
const sections = [['camp','Shelter'],['provisions','Provisions'],['tools','Tools'],['forge','Arms & armour']];
export function recipeBook({recipes, inventory, names, selected, filter, pinned, packed, icon}){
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
    const result=kit?`Backpack · ${packed(kit)} packed`:output?`Makes ${output[1]} × ${names[output[0]]}`:'Permanent equipment upgrade';
    const status=owned?'Owned':blocked?'Locked':batches?'Ready':'Gather';
    const header=`<button class="bookRecipe" data-rsel="${r.id}" aria-expanded="${open}">${icon(r.id)}<b>${r.name}</b><small>${status}</small></button>`;
    if(!open)return header;
    const items=materials.map(([k,n])=>`<button data-part="${k}">${names[k]} <b>${inventory[k]||0} / ${n}</b></button>`).join('');
    const qty=Math.min(5,batches);
    return header+`<div class="bookMethod"><p>${r.note}</p><small>${result}</small><div class="bookMats">${items}</div>${blocked?'<p>'+r.requirement+'</p>':''}<div class="bookActions"><button data-craft="${r.id}" ${batches?'':'disabled'}>${owned?'Already made':'Make one'}</button>${qty>1?`<button data-craft="${r.id}" data-n="${qty}">Make ${qty}</button>`:''}${!owned?`<button data-plan="${r.id}" aria-pressed="${pinned===r.id}">${pinned===r.id?'Unpin':'Pin ingredients'}</button>`:''}${kit&&packed(kit)?'<button data-openkit="1">Open backpack</button>':''}</div></div>`;
  }
  const groups=sections.flatMap(([key,label])=>{
    if(!['ready','all',key].includes(filter))return [];
    const list=[...entries.values()].filter(e=>e.r.section===key&&(filter!=='ready'||e.batches));
    return list.length?[`<section><h3>${label}</h3>${list.map(page).join('')}</section>`]:[];
  });
  return `<div class="recipeBook"><h2>Field recipes</h2><nav aria-label="Recipe categories">${tabs}</nav>${groups.join('')||'<p>No recipes ready. <button data-filter="all">Browse ingredients</button></p>'}</div>`;
}
