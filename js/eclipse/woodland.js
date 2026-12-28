// An optional free-roam trouble: a false toll keeper and his accomplice.
// Positions are in tiles; nothing here owns the story cursor.
export const woodSites={
  yard:{x:435.6,z:205.3},
  bend:{x:436,z:218.6},
  camp:{x:446.6,z:233.6}
};
export const woodPeople={bend:'Corvin Rusk',camp:'Dessa Pike'};
const toll=2,reach=2.4,sites=Object.values(woodSites),ids=Object.keys(woodSites),none=Object.freeze([]);

export const brokenRoad=f=>f.step>=3;
// Saves from before modes existed have none and play as Standard.
export const woodWorld=f=>!!(f?.campaign&&!f.done&&(f.mode===undefined||f.mode==='standard'));
const active=f=>woodWorld(f)&&f.away;
export function underRack(f,x,z){
  return Math.abs(x-woodSites.yard.x)<1.24&&Math.abs(z-woodSites.yard.z)<1.32&&
    active(f)&&(f.woods?.rack===true||f.woods?.goods==='returned');
}
const record=f=>f?.woods&&typeof f.woods==='object'&&!Array.isArray(f.woods)?f.woods:{};
const goodsOf=m=>m.goods==='carried'||m.goods==='returned'?m.goods:null;
const sealed=f=>f.errands?.ledger==='shielded'||f.errands?.ledger==='exposed';
const proof=m=>m.rack===true||m.slate===true||!!goodsOf(m);

// Read-only view for the renderer. A fled villain never comes back.
export function woodState(f){
  const m=record(f),goods=goodsOf(m),on=active(f);
  const fled={bend:m.corvinFled===true,camp:m.dessaFled===true};
  return {
    fled,
    present:{bend:on&&!fled.bend,camp:on&&!fled.camp},
    barrier:fled.bend?'down':'up',
    cache:goods?'taken':'hidden',
    rack:goods==='returned'?'stocked':'stripped',
    goods,
    shelter:m.rack===true||goods==='returned',
    paid:m.paid===true
  };
}

// The drawing changes overnight in both the notebook and the garden.
export function nellReply(f,day){
  const m=f.errands;
  if(!Number.isFinite(m?.posted)||!(day>m.posted))return;
  if(m.mile==='warm')return 'A thumbprint for a flame. Under it, in crooked letters: “I lit it again on the way back. So you could come home too. — Nell”';
  if(m.mile==='wool')return 'Three loops of white wool hold a note: “I counted all the knots in the dark. I added a fourth one. That’s where the puddle is. — Nell”';
}
export function woodActions(f,x,z,day,berries=0){
  if(!active(f))return none;
  let at;
  for(let i=0;i<sites.length;i++){
    const p=sites[i];
    if((x-p.x)**2+(z-p.z)**2<=reach*reach){at=ids[i];break}
  }
  if(!at)return none;
  const m=record(f),goods=goodsOf(m),out=[];
  const act=(k,sub,job)=>out.push({k,sub,woods:job});
  if(at==='yard'){
    if(nellReply(f,day))act('Read','Nell’s reply','nell');
    if(m.rack!==true&&!goods)act('Search','Supply rack','search');
    if(goods==='carried')act('Restock','Supply rack','restock');
    if(goods==='returned'&&day>m.day&&m.thanks!==true)act('Read','Chalk note','thanks');
  }else if(at==='bend'){
    if(m.corvinFled!==true){
      if(m.demanded===true){
        if(proof(m)||sealed(f))act('Call bluff',sealed(f)?'Free-road seal':'Show proof','bluff');
        // A second press of Listen must never pay the toll.
        else act('Inspect','Three cuts','demand');
        if(m.paid!==true&&berries>=toll)act('Pay '+toll+' berries','Toll','pay');
      }
      if(!out.length)act('Listen','Toll collector','demand');
    }else if(m.paid===true&&m.refunded!==true)act('Search','Toll barrier','refund');
  }else if(m.dessaFled!==true){
    if(proof(m)||m.corvinFled===true)act('Confront',woodPeople.camp,'confront');
    if((!proof(m)||m.corvinFled===true&&m.slate===true)&&m.warned!==true)act('Listen','Lookout','warn');
    if(m.slate!==true)act('Read','Pine slate','slate');
  }else if(!goods)act('Recover','Stolen stores','recover');
  return out;
}

export function workWoods(f,x,z,day,job,berries=0){
  if(!woodActions(f,x,z,day,berries).some(a=>a.woods===job))return;
  if(job==='nell')return {line:nellReply(f,day)};
  const m=f.woods={...record(f)};
  switch(job){
    case 'search':
      m.rack=true;
      return {line:'Three sacks gone. Someone pried off a board with three cuts. You find a dry spot here to warm up.',xp:4};
    case 'demand':
      if(m.paid===true)return {line:'Corvin counts your berries. “Dessa can wait.” He keeps glancing south, across the bridge.'};
      if(m.demanded===true)return {line:'“Try the garden by the cottage, then.” He taps the three cuts on his board.'};
      m.demanded=true;
      if(sealed(f))return {line:'“Two berries.” Corvin stands in front of the seal. You can call his bluff.'};
      return {line:proof(m)?
        'Corvin Rusk: “Two berries, or I come knocking after dark.” His toll board has three notches. You’ve seen whose it is.':
        'Corvin Rusk: “Two berries, or I come knocking after dark.” Three cuts, like the cottage rack. You can walk away.'};
    case 'pay':
      m.paid=true;
      return {line:'Corvin drops your two berries in a tin. “Wise. Same again next time, maybe.”',cost:toll};
    case 'bluff':
      m.corvinFled=true;
      if(sealed(f))return {line:f.errands.ledger==='exposed'?
        'I read out the first three tolls. By the fourth, Corvin is running.':
        '“Walkers pass free.” He reaches for the names. All he finds is a burnt edge. He drops the bar and runs.',xp:8};
      return {line:'“That’s the keeper’s board. There’s no toll.” Corvin looks at the three notches, drops the bar and runs.',xp:8};
    case 'refund':
      m.refunded=true;
      return {line:'Corvin left his tin by the post. You take back your two berries.',berries:toll};
    case 'warn':
      m.warned=true;
      return {line:m.corvinFled===true?
        'Dessa Pike: “Corvin ran? Those sacks are still mine.”':
        'Dessa Pike: “Touch a sack and Corvin hears which door is yours.”'};
    case 'slate':
      m.slate=true;
      return {line:'The slate reads “Corvin, two shares. D., what’s left.” It lists the keeper’s stores and a toll nobody allowed.',xp:4};
    case 'confront':
      m.dessaFled=true;
      return {line:m.corvinFled===true?
        '“Corvin’s gone, Dessa. There’s nobody to fetch.” She flees, leaving the sacks.':
        m.slate===true?'You read Dessa her share aloud. “What’s left?” She swears, then runs.':
        'You name the keeper’s mark on every sack. Dessa backs away, then runs.',xp:8};
    case 'recover':
      m.goods='carried';
      return {line:'You shoulder the keeper’s stores. The rack by the cottage is waiting.'};
    case 'restock':
      m.goods='returned';m.day=day;m.rack=true;
      return {line:'You put the sacks back. Under the lid of the berry jar, an old promise. “Two for your trouble.”',berries:2,xp:8};
    case 'thanks':
      m.thanks=true;
      return {line:m.paid===true?
        'New chalk: “Paying him kept you whole. Coming back kept us fed.”':
        'New chalk: “Three sacks back. Enough to see us through the winter.”'};
  }
}

export function woodNote(f){
  const m=record(f),goods=goodsOf(m);
  if(goods==='returned'){
    if(m.corvinFled!==true)return 'The stores are back. Corvin’s still collecting his false toll west of the north bank.';
    if(m.paid===true&&m.refunded!==true)return 'The stores are home. I left two berries in Corvin’s tin by the gate.';
    return 'The keeper’s stores are home. I can warm up under the roof of the rack.';
  }
  if(goods)return 'I have the stolen stores. They belong on the supply rack by the cottage.';
  if(m.corvinFled===true&&m.dessaFled===true)return 'Corvin and Dessa are gone. Their cache is still at the camp.';
  if(m.dessaFled===true)return 'Dessa Pike ran from the camp. The stolen stores are still there.';
  if(m.corvinFled===true)return 'The toll was a lie and Corvin Rusk ran. His partner camps east of the trail across the bridge.';
  if(m.slate===true)return 'Dessa’s slate shows the toll is false. Corvin takes two shares.';
  if(m.paid===true)return 'I paid Corvin two berries. He keeps looking south, across the bridge. I’ll check the east bank.';
  if(m.demanded===true)return 'Corvin wants a toll. I can walk away. His board looks like the rack west of the cottage.';
  if(m.rack===true)return 'A board with three cuts is missing. I’ll look for that mark on the trail south.';
  if(m.warned===true)return 'Dessa guards three marked sacks. There’s a slate by her tent.';
}
