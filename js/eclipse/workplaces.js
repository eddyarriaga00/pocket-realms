// Use actual doors from this world's seed, never the old city spawn offsets.
// Visitors take the opposite side of the approach from the shopkeeper.
export const posts={
  ilsa:[5,'Trimming wicks','Checking the road lamps','Keeping the night light'],
  bram:[2,'Sorting offcuts','Fitting bridge planks','Stacking timber under cover'],
  kaji:[3,'Checking the forge','Mending trail gear','Banking the forge'],
  pell:[4,'Opening the lodge','Packing bedrolls','Waiting for late arrivals'],
  mei:[7,'Collecting fish scraps','Setting out water','Calling the strays home'],
  nettle:[6,'Lighting the stove','Serving travelers','Keeping supper warm'],
};
const visitors={Mira:4,tobi_77:2,Kestrel:5,ashfern:7,Duun:0};
export const shift=clock=>clock.night?2:clock.t<.24?0:1;

export function workplace(actor,sites,tile,clear){
  const id=actor.bot?visitors[actor.name]:posts[actor.id]?.[0];
  const site=sites.find(o=>o.id===id);
  if(!site)return null;
  const side=actor.bot?1:-1;
  const route=[];
  for(const [dx,dy] of [[1.94,1.12],[2.32,1.95],[1.55,site.shop==='smith'?1:.56],[1.6,1.4],[2.6,1],[2,2.4]]){
    const x=site.door.x+side*tile*dx,y=site.door.y+tile*dy;
    if(!clear(x,y))continue;
    // Each shift can lead directly to any other after sleep or fast travel.
    if(route.some(a=>{
      for(let i=1;i<6;i++)if(!clear(a.x+(x-a.x)*i/6,a.y+(y-a.y)*i/6))return true;
      return false;
    }))continue;
    route.push({x,y});
    if(route.length===3)break;
  }
  return route.length?{site,route,side}:null;
}

export function station(actor,post,clock){
  const at=post.route[shift(clock)%post.route.length];
  actor.post=post;
  actor.x=at.x;actor.y=at.y;actor.moving=false;
  actor.face=post.side>0?'left':'right';
}

export function workStep(actor,clock,dt,near,clear,shelter=false){
  const {route,side}=actor.post;
  // The last station is under the awning. All paths to it were checked
  // when the post was placed. Resume the current shift after the all-clear.
  const goal=route[shelter?route.length-1:shift(clock)%route.length];
  actor.moving=false;
  if(near)return;
  if(actor.post.retry>0){actor.post.retry-=dt;return}
  const dx=goal.x-actor.x,dy=goal.y-actor.y;
  const d=Math.hypot(dx,dy);
  if(d<1){actor.face=side>0?'left':'right';return}
  const k=Math.min(1,dt*(shelter?36:18)/d),x=actor.x+dx*k,y=actor.y+dy*k;
  if(!clear(x,y)){actor.post.retry=1;return}
  actor.x=x;actor.y=y;actor.moving=true;actor.walk+=dt*7;
  actor.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
}
