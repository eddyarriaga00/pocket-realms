// A field alarm belongs to a particular doorway. Only the current wave and
// one account per march travel with the player. No off-screen NPC simulation.
import {roadStops} from './road-trade.js';
import {posts} from './workplaces.js';

const routes={
  bram:['iron','The clinic cart','I found a child’s mitten wedged under the brake. I’ve put it on the gatepost.'],
  kaji:['iron','The kiln porters','One of the porters walked back for his brother. Didn’t even put his load down.'],
  pell:['lantern','A family on foot','The little one counted our steps all the way to the lodge.'],
  ilsa:['lantern','The night couriers','They came in carrying the lamp between them. Still lit.'],
  mei:['tide','The ferry passengers','I had to count twice. The smallest was asleep under a coat.'],
  nettle:['tide','The infirmary runners','They held the medicine over their heads. Not a drop spilled.']
};
export const seconds=150;
export const waves=[[['slime',4]],[['wolf',3],['slime',2]],[['wolf',3],['shade',2]]];
export const waveMask=n=>n?(1<<waves[n-1].reduce((total,[,k])=>total+k,0))-1:0;
export const realm=id=>Object.hasOwn(routes,id)?routes[id][0]:null;
export const post=id=>posts[id]?.[0];
export const location=id=>roadStops[post(id)]?.[0];
export const charge=id=>routes[id][1];
export function warning(f,id){
  if(id==='bram'&&f.rescue==='bridge')return 'The clinic cart took the long ford. A pack has cut off the detour.';
  if(id==='bram'&&f.rescue==='straps')return 'The cart crossed the bridge you saved. A pack is after the new fever root.';
  return 'A pack on the road! '+charge(id)+' must reach shelter.';
}
export function pickPost(f,sites,p){
  let best=null,score=Infinity;
  for(const id of Object.keys(routes)){
    const door=sites.find(o=>o.id===post(id))?.door;
    if(!door)continue;
    const d=Math.hypot(door.x-p.x,door.y-p.y);
    // Favour a different neighbour on successive days without sending
    // someone all the way across the island.
    const cost=d+(f.roadWatch?.last===id?1500:0);
    if(cost<score){best=id;score=cost}
  }
  return best;
}
export function eligible(f){
  return !!(f?.campaign&&f.away&&!f.done&&f.mode!=='hardcore'&&
    !(f.child&&!f.child.done)&&(f.age??12)>=12);
}
export function canWatch(f,day){
  return eligible(f)&&!f.roadWatch?.open&&f.roadWatch?.day!==day;
}
export const duration=o=>seconds+(o?.aid==='work'?30:0);
export function begin(f,day,id,suspended=false){
  if(!canWatch(f,day)||!realm(id))return;
  if(!f.roadWatch||typeof f.roadWatch!=='object'||Array.isArray(f.roadWatch))f.roadWatch={};
  const book=f.roadWatch;
  book.day=day;book.last=id;
  const vote=book[realm(id)]?.vote;
  const aid=!suspended&&(vote==='work'||vote==='care')?vote:null;
  return book.open={id,day,aid,elapsed:0,wave:0,down:0,hit:false,warned:false};
}
export function validOpen(o){
  return !!(o&&realm(o.id)&&Number.isInteger(o.day)&&o.day>=1&&
    Number.isInteger(o.wave)&&o.wave>=0&&o.wave<=waves.length&&
    Number.isInteger(o.down)&&o.down>=0&&o.down<=waveMask(o.wave)&&
    typeof o.hit==='boolean'&&typeof o.warned==='boolean'&&
    Number.isFinite(o.elapsed)&&o.elapsed>=0&&o.elapsed<=duration(o));
}
export const helped=o=>o?.result==='held'||o?.result==='warned';
export function finish(f,o,held){
  const book=f.roadWatch,key=realm(o.id);
  if(!key||!book||book.open!==o)return;
  delete book.open;
  if(!book[key]||typeof book[key]!=='object'||Array.isArray(book[key]))book[key]={};
  const log=book[key];
  const result=held&&o.hit?'held':o.warned?'warned':o.hit?'tried':'missed';
  const last=log.last={day:o.day,id:o.id,result,warned:o.warned};
  if(helped(last)){
    log.aid=last;
    if(o.id==='bram')log.cart=last;
    if(result==='held')log.held=true;
  }
  return last;
}
export function news(last){
  const who=charge(last.id);
  switch(last.result){
    case 'held':return who+(last.warned?' sheltered until you cleared the road.':' got through. You held the road.');
    case 'warned':return who+' reached shelter at your signal. Freight will have to wait.';
    case 'tried':return 'You fought the pack. The watch still had to close the road.';
    default:return 'The watch shut the road and sent everyone the long way round.';
  }
}
export function recollect(log,id){
  const a=log?.last;
  if(!a||!realm(a.id))return '';
  if(a.result==='missed')return 'We barred the road at '+location(a.id)+'. Nobody knew where the pack would turn.';
  if(a.result==='tried')return 'Word is you stood against the pack at '+location(a.id)+'. It bought us time.';
  if(a.id!==id)return 'Word came from '+location(a.id)+'. '+(a.result==='held'?'You got the road open again.':'Your warning got them under cover.');
  return (a.result==='held'?'You held them off. ':'I heard your signal. ')+routes[id][2];
}
export function back(f,key,side){
  const log=f?.roadWatch?.[key];
  if(!log||log.vote||!helped(log.aid)||realm(log.aid.id)!==key||!['work','care'].includes(side))return false;
  log.vote=side;
  return true;
}
export function benefit(log){
  return log?.vote==='work'?'Bridgewrights · Extra supplies and 30 more seconds on local watches.':
    log?.vote==='care'?'Hearthkeepers · Better local terms and a lookout to relay your signal from battle.':'';
}
// A local keeper and the competing guilds read the same vote differently.
export function response(f,id){
  const log=f.roadWatch?.[realm(id)];
  if(!log?.vote)return recollect(log,id);
  if(log.last?.day>log.aid?.day)return recollect(log,id);
  const work=log.vote==='work';
  switch(id){
    case 'kaji':return work?'Your wagon brought the timber for a second barricade. It’ll buy us half a minute.':
      'I needed those planks. Still, the porter got a hot meal. I suppose that counts.';
    case 'nettle':return work?'I could have fed the ward for a week with that wagon. Tell the builders I want my wheels back.':
      'My runners will carry your signal now. Give it from the fight and I’ll hear.';
    case 'ilsa':return work?'See the braces under that lamp? I can leave it lit in a gale now.':
      'A stranger slept by our fire last night. I told him whose wagon brought the blankets.';
    case 'pell':return work?'Those new shutters can hold a pack back. I tried them with an axe myself.':
      'I put your name down for a bed. You can come in after the bolts go across.';
    case 'bram':return work?'I tried the new brake with a full load. You can stop that cart with two fingers.':
      'My lads wanted nails. Then they smelled the stew you sent. Funny how quiet a yard can get.';
    case 'mei':return work?'First time in years the stretcher wheels haven’t caught between the boards.':
      'Two blue stitches on every blanket you sent. The sick get the first crossing.';
    default:return recollect(log,id);
  }
}
export function letter(f,key){
  const log=f.roadWatch?.[key];
  if(!helped(log?.aid))return '';
  if(log.vote==='work')return {iron:'The new brake held on the long slope. I kept the old pin for you. ',tide:'Your landing boards carried six stretchers this morning. ',lantern:'Your relay posts got my letter here a day early. '}[key];
  if(log.vote==='care')return {iron:'The porters still leave a bowl for you at the night table. ',tide:'The boat has clean blankets now. Your name is stitched into the first one. ',lantern:'They keep a lamp in the spare room for you now. '}[key];
  return log.aid.result==='held'?'I remember who stood on the road at '+location(log.aid.id)+'. ':
    'That signal of yours at '+location(log.aid.id)+' got everyone in. ';
}
