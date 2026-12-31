// One dispute, one saved record. Everything after the signature is read from
// its date, so sleep, travel and reload all arrive at the same morning.
export const PRESS=2,LODGE=4;
export const PRICE_CAP=12;
export const AMENDS=4;

export const laws={
  iron:['Iron Vale · House Dain','Crossing timber moves only under the house seal. Once repairs are done, the toll is at most 2 mon per cart. Healers walk free.'],
  lantern:['Lantern March · House Orrel','A lit window owes shelter until dawn. Wood carried to shelter is not theft.'],
  tide:['Heron Shore · House Selwyn','The sick go first. No gate holds a healer overnight.']
};

export const choices={
  cross:{title:'Open a footpath',sign:'Sign the shared order',reopen:3,
    mark:'M3 11h26M5 11v14h3a8 8 0 0 1 16 0h3V11M7 7v6m18-6v6M3 7h26',
    plan:'Four to the bridge, four to the lodge',
    stakes:'Sefa crosses before dawn. Two rooms at the lodge stay warm. Carts wait three days, then pay up to 2 mon.',
    law:'Warden Dain will seal the order. Healers cross for free.',
    lamps:2,free:2,wood:3,price:10,queue:3},
  shelter:{title:'Shelter the guests',sign:'Sign the shelter order',reopen:4,
    mark:'M2 16 16 4l14 12M7 13v14h18V13M16 14l4 5-4 5-4-5Z',
    plan:'All eight to Sunwheel Lodge',
    stakes:'Three rooms stay warm. Sefa takes the long ford and arrives after noon. Carts wait four days.',
    law:'Legal in Lantern March. In Iron Vale a witness can report you for moving unsealed timber.',
    lamps:3,free:1,wood:2,price:12,queue:5},
  close:{title:'Keep the bridge closed',sign:'Sign the closure',reopen:2,
    mark:'M6 11h20v16H6zM10 11V8a6 6 0 0 1 12 0v3M16 17v4',
    plan:'All eight to the bridge',
    stakes:'Carts can cross in two days. Sefa has to wait with them. Only one room at the lodge stays warm.',
    law:'Iron Vale backs the closure. On Heron Shore, stopping a healer breaks the law.',
    lamps:1,free:1,wood:2,price:10,queue:4}
};

const judgments={
  cross:{
    iron:'Accepted: the house seal is on the order and its toll is capped.',
    lantern:'Two rooms stayed warm. The lodge kept its promise.',
    tide:'Praised: the healer walked through before dawn.'
  },
  shelter:{
    iron:'Moving bridge timber without a seal broke the law.',
    lantern:'Honoured: wood taken to shelter is not theft here.',
    tide:'Regretted: the detour kept medicine from a sick child.'
  },
  close:{
    iron:'Upheld: the house keeps its timber until the crossing is whole.',
    lantern:'Faulted: a lit window went short of shelter.',
    tide:'Faulted: a gate held a healer overnight.'
  }
};
export const judge=(choice,key)=>judgments[choice]?.[key]||'';

export function record(stats){
  const w=stats?.timberWrit;
  return w&&Object.hasOwn(choices,w.choice)&&Number.isInteger(w.day)&&Array.isArray(w.saw)?w:null;
}
export function eligible(f){
  return !!(f?.campaign&&(f.away||f.done)&&!(f.child&&!f.child.done));
}
export function sign(stats,choice,day,saw){
  if(!eligible(stats?.lostForest)||!Object.hasOwn(choices,choice)||record(stats))return false;
  const f=stats.lostForest;
  stats.timberWrit={choice,day,saw:[...saw],told:day,family:!!(f.family||f.step>=15||f.age>=16)};
  return true;
}
export const reopens=w=>w.day+choices[w.choice].reopen;
export const phase=(w,day)=>day<=w.day?'posted':day<reopens(w)?'short':'open';
// Null means ordinary stock, prices and lights.
export function shortage(stats,day){
  const w=record(stats);
  return w&&phase(w,day)==='short'?choices[w.choice]:null;
}
export function kindling(stats,day){
  const s=shortage(stats,day);
  return s?{count:s.wood,price:Math.min(PRICE_CAP,s.price)}:{count:3,price:9};
}
// The free basket shrinks but never empties.
export function basket(stats,site,day,base){
  const s=site===PRESS&&shortage(stats,day);
  return s?Math.max(1,Math.min(base,s.free)):base;
}

// Iron Vale acts only on a named witness. A short count names nobody.
export function complaint(stats,day){
  const w=record(stats);
  if(!w||w.choice!=='shelter'||!w.saw.length||day<=w.day)return null;
  return {closed:!!w.amends,sale:!w.contested};
}
export function standingFrom(stats,key,day){
  const none={respect:0,fear:0},w=record(stats);
  if(!w||day<=w.day)return none;
  if(key==='iron'){
    const c=complaint(stats,day);
    if(c)return {respect:0,fear:c.closed?0:c.sale?2:1};
    return {respect:w.choice==='shelter'?0:1,fear:0};
  }
  if(key==='lantern')return {respect:{shelter:2,cross:1,close:0}[w.choice],fear:0};
  if(key==='tide'&&day>w.day+1)return {respect:w.choice==='cross'?2:0,fear:0};
  return none;
}

export function collectReceipt(stats,day){
  const w=record(stats);
  if(!w||w.choice!=='shelter'||day<=w.day||w.receipt)return false;
  w.receipt=day;
  return true;
}
export function contest(stats,day){
  const w=record(stats),c=complaint(stats,day);
  if(!c||c.closed||!c.sale||!w.receipt)return false;
  w.contested=day;
  return true;
}
export function amend(p,day){
  const c=complaint(p.stats,day);
  if(!c||c.closed||!(p.inv.wood>=AMENDS))return false;
  p.inv.wood-=AMENDS;
  record(p.stats).amends=day;
  return true;
}

// Each paper has an author, a date, a strength and a place it has reached.
export function reports(stats,day,name=id=>id){
  const w=record(stats);
  if(!w)return [];
  const out=[],add=(on,from,reliability,text,at='Copperleaf Press')=>{
    if(on<=day)out.push({day:on,at,from,reliability,text});
  };
  const seen=w.saw.map(name).join(' and '),d=w.day;
  add(d,'Order board','Signed by you',choices[w.choice].title+'. '+choices[w.choice].plan+'.');
  if(w.choice==='shelter'){
    if(w.saw.length)add(d+1,'Toll Warden Corin Dain','Statement from '+seen+', who was there. “Sold” is the warden’s own addition.',
      'Timber was taken without the house seal and sold for coin. Answer the charge here.');
    else add(d+1,'Toll Warden Corin Dain','Yard count only. No witness.',
      'Eight timbers missing. No name. The patrol will search the road.');
    add(d+2,'Dawn Infirmary, Heron Shore','Signed by the night nurse',
      'Sefa Onn came by the long ford after noon. We welcomed her lamp-charm at the harbour. The child’s fever ran all morning.');
  }else if(w.choice==='cross'){
    add(d+1,'Bridge patrol','Entry by the patrol on duty',
      'Sefa Onn crossed before light. Stopped and questioned for the blue flame in her hand. Name taken, no toll.');
    add(d+1,'Pell, Sunwheel Lodge','Signed, carried by the lodge carter','Four braces in. Two windows boarded, two lamps lit.');
    add(d+2,'Dawn Infirmary, Heron Shore','Signed by the night nurse',
      'Sefa Onn reached us before dawn. Her lamp-charm was a welcome sight at the harbour. The child is sleeping.');
  }else{
    add(d+1,'Bridge patrol','Entry by the patrol on duty',
      'Sefa Onn held at the barrier. Lit a blue flame to show her medicine. Questioned and turned back.');
    add(d+3,'Dawn Infirmary, Heron Shore','Signed by the night nurse',
      'Sefa Onn arrived two days late. We welcomed her and her lamp-charm. Neighbours sat up with the child.');
  }
  if(w.saw.length&&w.family)add(d+2,'A note from home','Second hand, by courier from '+seen,
    w.choice==='shelter'?'We heard you took wood to the lodge. Whatever the warden decides, there’s always a bed for you here.':
    w.choice==='cross'?'We heard you split the braces and got the healer over. You found a way to keep the guests warm too.':
    'We heard you kept the bridge shut. Write and tell us what you saw. We will not judge it from a stranger’s account.');
  if(w.receipt)add(w.receipt,'Pell, Sunwheel Lodge','Signed receipt you carried here',
    'Eight braces received for the shutters and roof. No coin paid by anyone.');
  if(w.contested)add(w.contested,'Lord Edric, House Dain','Signed ruling',
    'Pell’s receipt proves the wood was a gift. Only the charge of moving it without a seal remains.');
  if(w.amends)add(w.amends,'Lord Edric, House Dain','Signed ruling',
    'Four replacement braces counted in. The complaint is closed.'+(w.contested?'':' No finding on any sale.'));
  return out.sort((a,b)=>a.day-b.day);
}
export function freshReports(stats,day){
  const w=record(stats);
  if(!w||day<=(w.told??w.day))return 0;
  const since=w.told??w.day;
  w.told=day;
  return reports(stats,day).filter(r=>r.day>since).length;
}

export function patrol(actor,time){
  const [a,b]=actor.path,u=((time*actor.rate+actor.lag)%2+2)%2;
  const k=u<1?u:2-u,dir=u<1?1:-1;
  actor.x=a[0]+(b[0]-a[0])*k;
  actor.z=a[1]+(b[1]-a[1])*k;
  actor.yaw=Math.atan2((b[0]-a[0])*dir,(b[1]-a[1])*dir);
  return actor;
}

// Offsets are tiles from the Press door. Figures never block the road.
export function scene(stats,day,time=0){
  const w=record(stats);
  if(!w||day<=w.day)return null;
  const s=shortage(stats,day),c=complaint(stats,day),folk=[];
  const pace=(a,b,speed,lag=0)=>patrol({path:[a,b],rate:speed/Math.hypot(b[0]-a[0],b[1]-a[1]),lag,moving:true},time);
  const stand=(x,z,yaw)=>({x,z,yaw,moving:false});
  const guard=(key,at)=>folk.push({key,role:'guard',...at});
  if(!s)guard('guard0',pace([1.8,2.6],[4.8,2.6],.45));
  else{
    for(let i=0;i<s.queue;i++){
      const healer=w.choice==='close'&&!i;
      folk.push({key:healer?'healer':'queue'+i,role:healer?'healer':'carter',...stand(2.4+i*.72,3.25+[0,.18,.07,.34,.21][i],-Math.PI/2+[0,.18,-.2,.12,-.29][i])});
    }
    if(w.choice==='cross')guard('guard0',pace([1.7,1.9],[1.7,3.1],.55));
    else if(w.choice==='close'){guard('guard0',stand(1.45,2.75,Math.PI/2));guard('guard1',stand(1.45,3.65,Math.PI/2))}
    else if(c&&!c.closed){guard('guard0',stand(-.85,1.8,0));guard('guard1',pace([-3,4.2],[5.5,4.2],.9))}
    else if(c)guard('guard0',pace([1.8,2.6],[4.8,2.6],.45));
    else{guard('guard0',pace([-3,4.2],[5.5,4.2],.9));guard('guard1',pace([-3,5],[5.5,5],.9,1))}
  }
  return {folk,braces:s?{cross:4,shelter:0,close:8}[w.choice]:0,
    barrier:!!s&&w.choice!=='cross',lamps:s?s.lamps:null};
}

const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function board(p,day,yard,name=id=>id){
  const stats=p.stats,w=record(stats);
  let h='<header><div><small>Iron Vale · Flood order</small><h2 id="writTitle">Copperleaf Crossing</h2></div><button data-writ="shut" aria-label="Close notice">✕</button></header>';
  if(!w){
    const guild=stats.charters?.iron?.guild;
    const damage=guild==='work'?'The iron straps you paid for held, but the flood tore up the planks.':guild==='care'?'The handrail you paid for survived. The planks washed away.':'The bridge and lodge need repairs.';
    h+='<p>'+damage+(guild?' The lodge lost its shutters too.':'')+' Healer Sefa must reach a sick child tonight.</p>'+
      '<p class="writYard">'+(yard.length?esc(yard.map(name).join(' and '))+' can report your order.':
        'No witnesses. The warden won’t know who moved the wood.')+'</p>'+
      '<h3>Eight timbers · Sign one order</h3>';
    for(const [key,c] of Object.entries(choices))h+='<details name="writOrders"><summary><svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+c.mark+'"/></svg><span>'+c.title+'<small>'+c.plan+'</small></span></summary>'+
      '<section><p>'+c.stakes+'</p><p><i>'+c.law+'</i></p><p>Tomorrow at the Press · '+c.wood+' wood for '+c.price+' mon.</p><button data-writ="'+key+'">'+c.sign+'</button></section></details>';
    h+='<details class="writLaws"><summary>Read the three laws</summary>';
    for(const [title,text] of Object.values(laws))h+='<p class="writLaw"><b>'+title+'</b>'+text+'</p>';
    return h+'<p>To answer a complaint here, bring a receipt from the lodge or replace the timber.</p></details>';
  }
  const now=phase(w,day),c=complaint(stats,day),k=kindling(stats,day);
  h+='<p><b>'+choices[w.choice].title+'</b> · signed Day '+w.day+'</p><p class="writYard">'+
    (now==='posted'?'The carpenters will work through the night. Check this board in the morning.':now==='short'?'Kindling '+k.count+' wood · '+k.price+' mon. Carts return on Day '+reopens(w)+'.':
      'The bridge is repaired. Kindling is back to 3 wood · 9 mon.')+'</p>';
  if(c&&!c.closed){
    h+='<section><h3>Answer the complaint</h3><p>'+(c.sale?'The warden claims you sold the wood. '+(w.receipt?'Pell’s receipt proves no coin changed hands.':'Read the guest book upstairs at Sunwheel Lodge. Bring Pell’s signed receipt back here.'):'The receipt proved you never sold the wood. You still moved it without a seal.')+'</p>';
    if(c.sale)h+='<button data-writ="contest"'+(w.receipt?'':' disabled')+'>Contest the sale</button>';
    h+='<button data-writ="amends"'+(p.inv.wood>=AMENDS?'':' disabled')+'>Replace the braces · '+AMENDS+' wood</button></section>';
  }
  h+='<h3>Signed reports</h3>';
  for(const r of reports(stats,day,name).reverse())h+='<article><small>'+esc(r.at)+' · Day '+r.day+'</small><b>'+esc(r.from)+'</b><p>'+esc(r.text)+'</p><small>'+esc(r.reliability)+'</small></article>';
  if(now==='posted')return h;
  h+='<h3>One order, three laws</h3>';
  for(const [key,[title]] of Object.entries(laws))if(key!=='tide'||day>=w.day+(w.choice==='close'?3:2))h+='<p class="writLaw"><b>'+title+'</b>'+judge(w.choice,key)+'</p>';
  return h;
}
export function bookEntry(stats,day){
  const w=record(stats);
  if(!w)return '';
  const c=complaint(stats,day);
  return '<details><summary>Copperleaf Crossing<small>'+(c&&!c.closed?'Complaint open':phase(w,day)==='open'?'Repaired':'Order signed')+'</small></summary><p>'+choices[w.choice].title+' · Day '+w.day+'</p>'+
    (day>w.day?'<p><b>Iron Vale</b> · '+judge(w.choice,'iron')+'</p><p><b>Lantern March</b> · '+judge(w.choice,'lantern')+'</p>':'<p>Work is under way overnight.</p>')+'</details>';
}
