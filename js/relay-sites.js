// A public counter, a local runner and a parcel for the next stop.
export const district = [
  ['Bell & Bearing','smith','Lumi','Frost courier','The cable up to the bell keeps icing over.','Clockwork spring','The orchard lost its irrigation timer. Keep the spring dry.','I can hear the sprinklers clicking again!'],
  ['Paper Crane Tea','cafe','Jun','Tea picker','Grandma folds a bird for every new regular.','A box of cranes','Our leaves stain paper pink. These are for the printers.','Look at the wings. Each one has a different poem.'],
  ['Copperleaf Press','library','Nao','Typesetter','I print the tide tables on the back of old menus.','The missing page','One chart missed the evening edition. Get it to the docks.','There’s the reef we missed on the first proof.'],
  ['Moonpool Motors','smith','Ivo','Night mechanic','I count the lights offshore while the kettle boils.','Lost master key','Found this in the last rental. It opens the lodge.','We’ve been crawling through the kitchen window all week.'],
  ['Sunwheel Lodge','inn','Sol','Night porter','Our upstairs window looks straight into the sunrise.','Room six mixtape','A guest left this tape with a note for the DJ.','That’s my first set! I lost it six summers ago.'],
  ['Iris Replay','arcade','Aya','Record collector','One of our machines still takes ferry tokens.','A field recording','Take these marsh sounds back to the person who recorded them.','That little whistle is a chick calling for its mother.'],
  ['Heron Noodles','ramen','Rei','Broth cook','We hang little bells on the nets to warn the birds.','Night shift supper','Two bowls for the cape. One without onions, please.','They remembered! Hand me the one with the blue lid.'],
  ['Last Light Post','library','Paz','Post rider','The last mailboat waits for my lantern.','Return to sender','This letter has circled the coast for eleven years. Try the west depot.','That’s my dad’s handwriting. I thought this was gone.'],
  ['Westline Garage','smith','Max','Recovery driver','We keep a spare sedan for anyone stranded.','First ignition','Bring this spare relay across town. The east crew has a bus to start.','Hear that idle? First time it’s run since May.'],
  ['East End Coffee','cafe','Kit','Barista','The early shift names every stray cat on the avenue.','The dawn thermos','Hot ginger tea for the bell keeper before the next freeze.','Still warm. You can see your breath up here.']
];
export function buildSites(w,N,T,add){
  const sites=[], city=w.town.city;
  if(!city)return sites;
  const clear=(x,y)=>{
    for(let j=y-2;j<=y+6;j++)for(let i=x-3;i<=x+3;i++){
      const k=j*N+i;
      if(w.tiles[k]<2 || w.lot[k] || (j<=y+1 && w.road[k]) ||
        w.grid[k].some(o=>!o.gone && !['tree','rock','bush'].includes(o.type)))return false;
    }
    return true;
  };
  for(let id=0;id<district.length;id++){
    const q=w.coast[id], cx=q?q.i:city.si+(id===8?-1:1)*(city.EXT+5), cy=q?q.j:city.sj;
    let best=Infinity, pad;
    for(let j=cy-16;j<=cy+16;j++)for(let i=cx-16;i<=cx+16;i++){
      const dist=Math.hypot(i-cx,j+4-cy);
      if(q && (dist<7 || Math.hypot(i-q.x,j-q.y)<7 || Math.hypot(i-q.tx,j-q.ty)<7)) continue;
      if(!q && Math.abs(i-city.si)<city.EXT+4) continue;
      const score=dist+(w.road[(j+6)*N+i]?0:5);
      if(score<best && clear(i,j)){pad=[i,j];best=score;}
    }
    if(!pad) continue;
    const [i,j]=pad,[name,shop]=district[id],x=i+.5,y=j+.5;
    const o={type:'relay',id,x:x*T,y:y*T,rect:[i-2,j-1,5,3],door:{x:x*T,y:(y+2.35)*T},
      shop,name,tint:q?.color || (id===8?'#ff9878':'#65ffdf'),bay:{x,y:y+4.6},solid:false};
    sites.push(o);add(o);
    for(let b=j-2;b<=j+6;b++)for(let a=i-3;a<=i+3;a++){
      const k=b*N+a;
      for(const prop of w.grid[k])if(['tree','rock','bush'].includes(prop.type)){prop.gone=prop.cleared=true;prop.solid=false;}
      if(Math.abs(a-i)<=2 && Math.abs(b-j)<=1){
        w.lot[k]=1;add({type:'block',x:(a+.5)*T,y:(b+.5)*T,r:8,solid:true});
      }
    }
  }
  return sites;
}
