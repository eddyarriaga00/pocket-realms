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
