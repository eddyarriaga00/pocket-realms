// Each fixture has two independent slots. Only taken bits enter a save.
// A new game day replaces the ledger rather than accumulating floor history.
const stock = {
  fridge:['Fridge',['cfish','cooked','fish','meat'],['berry','pepper']],
  cupboard:['Kitchen cabinet',['wood','berry','gel'],['pepper','cooked']],
  wardrobe:['Wardrobe',['hide'],['coin','gel']],
  desk:['Desk drawer',['coin'],['berry','gel','iron']],
  locker:['Locker',['hide','iron'],['coin','tonic','berry']],
  shelf:['Supply shelf',['wood','gel'],['berry','hide','iron']],
  crate:['Supply crate',['wood','stone'],['iron','hide']],
  counter:['Counter cabinet',['coin','wood'],['berry','pepper']],
  car:['Car trunk',['wood','hide','iron','stone'],['coin','berry','cooked','gel']],
  truck:['Cargo bay',['iron','wood'],['stone','hide']]
};
function hash(text){
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  return h>>>0;
}
export function contents(kind,id,day){
  const [,first,second]=stock[kind], seed=hash(id+'@'+day);
  return [first,second].map((pool,i)=>{
    const item=pool[(seed>>>(i*12))%pool.length];
    const n=item==='coin'?2+seed%6:item==='wood'||item==='stone'?2:1;
    return {item,n,bit:1<<i};
  });
}

// World-space shelf positions use the same tile origins and heights as the
// actual rooms. No separate renderer, textures or per-frame world scan.
export function storage({P,T,day,home,room,ready,icons,names,grant,found,checkpoint,pause,resume}){
  let owner,fixtures=[],current=null,carCache=null;
  const sheet=document.createElement('dialog');
  sheet.id='findBox';
  sheet.setAttribute('aria-label','Search storage');
  document.body.append(sheet);
  function fixture(kind,id,x,z,w,d,top,dx=0,dz=0,alongZ=false,scale=.76){
    const slots=contents(kind,id,day());
    for(const [i,q] of slots.entries()){
      const offset=(i-.5)*.53*scale;
      Object.assign(q,{x:(x+dx+(alongZ?0:offset))*T,y:(z+dz+(alongZ?offset:0))*T,top,scale});
    }
    return {id,kind,label:stock[kind][0],x,z,w,d,slots,day:day()};
  }
  function refresh(){
    const h=home(),r=room(),place=h?.out||r?.out;
    if(place===owner && (!fixtures.length || fixtures[0].day===day()))return;
    owner=place;fixtures=[];
    if(!place)return;
    const v=(h||r).view();
    if(v.L?.noSearch)return;
    const prefix=(h?'home':v.key)+'/'+place.x+'/'+place.y+'/';
    function add(kind,x,z,w,d,height,dx,dz,vertical,scale){
      fixtures.push(fixture(kind,prefix+kind+'/'+x+'/'+z,v.x+x,v.y+z,w,d,height,dx,dz,vertical,scale));
    }
    if(h){
      add('fridge',4.47,8.38,.95,.75,1.8,0,0,false,.78);
      add('cupboard',2.075,8.45,3.65,.6,.93,-.15,0,false,.76);
      add('wardrobe',.65,1.6,.8,2.4,2.05,0,0,true);
      add('desk',.7,5.2,.9,2.2,.765,.17,.7,true,.55);
      add('shelf',12.175,8.55,3.15,.4,.48,0,0,false,.63);
      return;
    }
    for(const [type,x,z,w,d,o] of v.L.pieces){
      if(o.walk||o.wall||o.act?.do==='search')continue;
      switch(type){
        case 'fridge':add(type,x,z,w,d,o.h||1.85,0,0,d>w,.7);break;
        case 'cupboard':add(type,x,z,w,d,.61,0,.035,false,.88);break;
        case 'coldcase':add('fridge',x,z,w,d,.82,0,.025,false,.88);break;
        case 'counter':add(type,x,z,w,d,1.01,w>d?w/2-.5:0,d>w?d/2-.5:0,d>w,.68);break;
        case 'desk':add(type,x,z,w,d,.765,-w*.24,-.04,false,.58);break;
        case 'locker':add(type,x,z,w,d,1.9,0,0,true,.65);break;
        case 'crate':add(type,x,z,w,d,Math.min(w,.9),0,0,false,.72);break;
        case 'shelf':add(type,x,z,w,d,2,0,0,d>w,.62);break;
      }
    }
  }
  function mask(f){
    const log=P.stats.searchedStorage;
    return log?.day===day()?log.taken[f.id]||0:0;
  }
  function distance(f){
    return Math.hypot(Math.max(0,Math.abs(P.x/T-f.x)-f.w/2),Math.max(0,Math.abs(P.y/T-f.z)-f.d/2));
  }
  function available(f){
    if(!ready() || f.day!==day())return false;
    if(f.car)return !f.car.gone && !home() && !room() && Math.hypot(f.car.x-P.x,f.car.y-P.y)<32;
    refresh();
    return fixtures.includes(f) && distance(f)<1.05;
  }
  function action(car){
    if(!ready())return null;
    let best;
    if(car){
      if(!car.lootId || car.mine || car.courtesy || car.gone)return null;
      if(carCache?.car!==car || carCache.day!==day()){
        const kind=/truck|van/.test(car.model)?'truck':'car';
        carCache=fixture(kind,car.lootId,car.x/T,car.y/T,0,0,null);
        carCache.car=car;
        const a=car.yaw||0;
        carCache.tray={item:'cargoTray',car,x:car.x,y:car.y,angle:a,scale:1};
        for(const [i,q] of carCache.slots.entries()){
          const side=(i-.5)*.65;
          q.car=car; q.x=car.x+T*Math.cos(a)*side;
          q.y=car.y-T*Math.sin(a)*side;
          q.scale=1.08;
        }
      }
      best=carCache;
    }else{
      refresh();
      let reach=1.05;
      for(const f of fixtures){
        const d=distance(f);
        if(d<reach && mask(f)!==3){best=f;reach=d;}
      }
    }
    return best && mask(best)!==3?{k:'Search',sub:best.label,fixture:best}:null;
  }
  function draw(){
    const f=current,taken=mask(f);
    sheet.innerHTML=`<header><div><small>SCAVENGE · DAY ${day()}</small><h2>${f.label}</h2></div>
      <button data-done aria-label="Close search">×</button></header>
      ${f.slots.filter(q=>!(taken&q.bit)).map(q=>`<button class="findSlot" data-bit="${q.bit}"><img alt="" src="${icons[q.item]}"><b>${names[q.item]} ×${q.n}</b><span>Take</span></button>`).join('')}
      <button class="findAll" data-bit="3">Take all</button><small>Restocks next day · Unclaimed items stay here</small>`;
  }
  function close(){
    if(!current)return;
    current=null;sheet.close();resume();
  }
  function open(f){
    if(current || !available(f) || mask(f)===3)return;
    current=f;pause();draw();sheet.showModal();
  }
  sheet.addEventListener('cancel',e=>{e.preventDefault();close();});
  sheet.addEventListener('keydown',e=>e.stopPropagation());
  sheet.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button || !current)return;
    if(button.hasAttribute('data-done') || !available(current)){close();return;}
    const f=current;
    let log=P.stats.searchedStorage;
    if(log?.day!==day())log=P.stats.searchedStorage={day:day(),taken:{}};
    const bits=Number(button.dataset.bit)&~mask(f)&3;
    if(!bits)return;
    const fresh=!mask(f);
    log.taken[f.id]=mask(f)|bits;
    for(const q of f.slots)if(q.bit&bits)grant(q);
    if(fresh)found?.();
    checkpoint();
    if(mask(f)===3)close();
    else{
      draw();
      if(e.detail===0)sheet.querySelector('.findSlot').focus();
    }
  });
  function visible(put){
    if(current?.car){
      if(!available(current))return;
      const taken=mask(current);
      put(current.tray);
      for(const q of current.slots)if(!(taken&q.bit))put(q);
    }else if(home()||room()){
      refresh();
      for(const f of fixtures){
        const taken=mask(f);
        for(const q of f.slots)if(!(taken&q.bit))put(q);
      }
    }
  }
  function markers(put){
    refresh();
    for(const f of fixtures)if(mask(f)!==3)put(f.x,f.z);
  }
  return {action,open,visible,markers,get interior(){return !!(home()||room());}};
}
