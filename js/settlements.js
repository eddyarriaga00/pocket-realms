// Tile-space bounds shared by the atlas, minimap and monster simulation.
// Index by row so a projectile checks only settlements at its latitude.
export function settlements(town,coast,sites,N) {
  const zones=[],rows=Array.from({length:N},()=>[]);
  function add(x,y,rx,ry,name,kind){
    const z={x,y,rx,ry,name,kind};
    zones.push(z);
    for(let i=Math.max(0,Math.floor(y-ry)-6);i<=Math.min(N-1,Math.ceil(y+ry)+6);i++)rows[i].push(z);
  }
  const c=town.city;
  if(town.vigil)add(town.vigil.x,town.vigil.y,8,8,'The Vigil','shrine');
  if(c)add(c.si+.5,c.sj+.5,c.EXT+2,c.EXT+2,'City','city');
  for(const h of town.hamlets)add(h.i+.5,h.j+.5,15,12,h.name,'town');
  for(const q of coast){
    const store=sites.find(o=>o.id===q.id);
    const x=q.i+.5,y=q.j+.5;
    let l=x-9,r=x+9,t=y-9,b=y+9;
    if(store){
      l=Math.min(l,store.bay.x-5);r=Math.max(r,store.bay.x+5);
      t=Math.min(t,store.bay.y-8);b=Math.max(b,store.bay.y+4);
    }
    add((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,q.name,'coast');
  }
  for(const o of sites)if(o.id>=coast.length)add(o.bay.x,o.bay.y-2,3.75,6,o.name,'shop');
  function at(x,y,pad=0){
    const line=rows[Math.floor(y)];
    if(line)for(const z of line)if(Math.abs(x-z.x)<z.rx+pad && Math.abs(y-z.y)<z.ry+pad)return z;
    return null;
  }
  return {zones,at};
}

// Use the same rounded centreline for the road mesh and collision audit.
export function roadPath(rd,N){
  const raw=rd.map(k=>[k%N+1,Math.floor(k/N)+1]);
  return raw.map((p,i)=>{
    let x=0,z=0,c=0;
    for(let q=Math.max(0,i-3);q<=Math.min(raw.length-1,i+3);q++){
      x+=raw[q][0];z+=raw[q][1];c++;
    }
    return [x/c,z/c];
  });
}
