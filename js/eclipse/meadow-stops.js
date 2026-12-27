// Two optional stops in the south meadow. Positions are in tiles; nothing
// here owns the story cursor.
export const meadowStops={
  hollow:{x:447.4,z:248.4,r:1.85,name:'Beekeepers’ hollow'},
  leanto:{x:432.5,z:253.1,r:1.85,name:'Wayfarers’ lean-to'}
};
const near=(s,x,z)=>(x-s.x)**2+(z-s.z)**2<=s.r*s.r;

// Leave the two little footpaths to pollinators and hares. Existing foes
// can still pursue a player into the meadow, as can scripted encounters.
export function quietMeadow(f,x,z){
  return !!(f?.away&&f.campaign&&!f.done&&f.mode==='standard'&&
    ((x-439.6)/13)**2+((z-253.2)/8.4)**2<1);
}
export function underMeadowEaves(f,x,z){
  const l=meadowStops.leanto;
  return Math.abs(x-l.x)<1.3&&z>l.z&&z<l.z+1.65&&
    !!(f?.campaign&&f.away&&!f.done&&f.mode==='standard');
}

// Read-only view for the renderer and notes. Older saves have no record.
export function meadowState(f,day){
  const m=f?.meadow||{};
  const comb=['held','left','eaten'].includes(m.comb)?m.comb:null;
  const bundle=comb==='left'&&!m.paid&&day>m.day;
  return {
    skep:comb?'upright':'tipped',
    comb,
    shelf:bundle?'bundle':comb==='left'&&!m.paid?'comb':'bare'
  };
}
export function meadowActions(f,x,z,day){
  if(!f?.campaign||f.done)return [];
  const m=f.meadow||{},s=meadowState(f,day);
  const act=(k,sub,job)=>({k,sub,meadow:job});
  if(near(meadowStops.hollow,x,z)){
    if(!s.comb)return [act('Set upright','Straw hive','right')];
    if(s.comb!=='held'&&!m.back)return [act('Look back','Straw hive','recall')];
  }
  if(near(meadowStops.leanto,x,z)){
    if(s.comb==='held')return [act('Leave comb','For a traveler','leave'),act('Eat comb','Food & health','eat')];
    if(s.shelf==='bundle')return [act('Unwrap','Left for you','bundle')];
    if(!s.comb&&!m.seen)return [act('Search','Lean-to','search')];
  }
  return [];
}
export function workMeadow(f,x,z,day,age,job){
  if(!meadowActions(f,x,z,day).some(a=>a.meadow===job))return;
  const m=f.meadow??={};
  switch(job){
    case 'right':
      m.comb='held';
      return {line:'You right the hive and save a broken comb. Purple flowers lead west to the shelter.',xp:6};
    case 'search':
      m.seen=true;
      return {line:'“Take what you need. Leave what you can.” Bees follow the yellow flowers east.'};
    case 'leave':
      m.comb='left';m.day=day;m.age=age;
      return {line:'You leave the comb for the next traveler. Check the shelf tomorrow.'};
    case 'eat':
      m.comb='eaten';m.age=age;
      return {line:'You eat the honey in the shade. Wax sticks to your teeth.',food:20,hp:10};
    case 'bundle':
      m.paid=true;
      return {line:'Someone took the honey and left three berries tied in a leaf.',berries:3};
    case 'recall':
      m.back=true;
      return {line:m.comb==='left'?
        'The hive still stands. A bee lands on the hand that gave its comb away, then goes back to work.':
        'The hive still stands. There’s new wax at the door. They’ve begun again.'};
  }
}
export function meadowNote(f){
  const m=f?.meadow;
  if(!m)return;
  if(m.comb==='held')return 'I saved a broken comb. Follow the purple flowers west to the shelter.';
  const when=m.age===7?'At seven, I':'I';
  if(m.comb==='left')return when+' left the comb on the shelf for whoever came next.'+(m.paid?' Someone left berries in return.':'');
  if(m.comb==='eaten')return when+' ate the comb under the lean-to. The bees were already building more.';
  if(m.seen)return '“Take what you need. Leave what you can.” The bees by the lean-to fly east.';
}
