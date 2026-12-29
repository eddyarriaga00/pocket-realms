// Save only player deposits and the IDs of today's opened street finds.
// Layout is deterministic, independent of render distance and world RNG.
export const droppable = new Set(['wood','stone','iron','berry','meat','cooked','hide','gel','essence','ember','cinder','pepper','fish','cfish','tonic']);
const finds = [
  ['parcel','Parcel','wood'], ['toolbox','Toolbox','iron'], ['grocery','Market bag','berry'],
  ['cans','Recycling','coin'], ['lunch','Lunch box','cooked'], ['basket','Fruit crate','pepper'],
  ['satchel','Satchel','hide'], ['books','Used books','coin']
];

export function streetFinds(world, tile, size, clear) {
  const cells=new Map(), occupied=new Set();
  for(const o of world.objects){
    if(o.gone || !(o.type==='furn' && !o.piece || o.type==='lamppost' && o.city || o.street && o.type==='tree'))continue;
    const i=Math.floor(o.x/tile), j=Math.floor(o.y/tile);
    const seed=((i*73856093)^(j*19349663))>>>0;
    for(let k=0;k<4;k++){
      const side=(seed+k)%4;
      const a=i+[1,0,-1,0][side], b=j+[0,1,0,-1][side], id=b*size+a;
      if(world.road?.[id]!==4 || occupied.has(id))continue;
      const x=(a+.5)*tile, y=(b+.5)*tile;
      if(!clear(x,y))continue;
      const [model,label,item]=finds[(seed>>>5)%finds.length];
      const key=(b>>4)*1024+(a>>4);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push({id,x,y,model,label,item,n:item==='coin'?2:1});
      occupied.add(id);
      break;
    }
  }
  return cells;
}

export function dropSpot(player, piles, clear, side=0) {
  for(const dist of [18,12,7]){
    for(const offset of [0,1,-1,2,-2,3,-3,4]){
      const a=player.angle+side+offset*Math.PI/4;
      const dx=Math.cos(a),dy=Math.sin(a);
      const x=player.x+dx*dist, y=player.y+dy*dist;
      if(piles.some(p=>Math.hypot(p.x-x,p.y-y)<10))continue;
      let ok=true;
      for(let d=dist;d>0;d-=4)if(!clear(player.x+dx*d,player.y+dy*d)){ok=false;break;}
      if(ok)return {x,y};
    }
  }
}

// Keep town pickup IDs across the campaign transition, so a searched bag stays searched.
const fieldGoods={
  parcel:['satchel','Charcoal burner’s bundle','wood'],
  toolbox:['basket','Smith’s offcuts','iron'],
  grocery:['basket','Forager’s basket','berry'],
  cans:['satchel','Stonecutter’s bag','stone'],
  lunch:['satchel','Wrapped trail meal','cooked'],
  basket:['basket','Spice basket','pepper'],
  satchel:['satchel','Leatherworker’s scraps','hide'],
  books:['satchel','Herbalist’s pouch','gel']
};
const trailGoods=[
  ['south-meadow',437,248,'grocery'],['old-wheel-ruts',441,240,'parcel'],
  ['logging-bridge',440,225,'cans'],['red-banners',441,217,'satchel'],
  ['kiln-road',443,344,'toolbox']
];
export function trailFinds(streets,tile,clear){
  const cells=new Map();
  function good(q,type){
    const [model,label,item]=fieldGoods[type];
    return {...q,model,label,item,n:item==='wood'||item==='stone'?2:1,fieldGood:true};
  }
  const landmarks=new Map();
  for(const [id,i,j,type] of trailGoods){
    for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
      const x=(i+dx+.5)*tile,y=(j+dy+.5)*tile;
      if(!clear(x,y))continue;
      const key=((j+dy)>>4)*1024+((i+dx)>>4);
      if(!landmarks.has(key))landmarks.set(key,[]);
      const find=good({id:'trail-'+id,x,y},type);
      // Stow the mason’s pack inside the west rail, clear of the loose
      // board. Retain its ID and the old map pin on returning journeys.
      if(id==='logging-bridge'&&!dx&&!dy&&clear(x-.78*tile,y)){
        find.previousX=x;
        find.x=x-.78*tile;
      }
      landmarks.get(key).push(find);
      break;
    }
  }
  function get(key){
    if(cells.has(key))return cells.get(key);
    const town=streets.get(key), trail=landmarks.get(key);
    if(!town)return trail;
    const list=town.map(q=>good(q,q.model));
    if(trail)list.push(...trail);
    cells.set(key,list);
    return list;
  }
  return {get,*values(){
    for(const key of streets.keys())yield get(key);
    for(const [key,list] of landmarks)if(!streets.has(key))yield list;
  }};
}
