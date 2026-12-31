import assert from 'node:assert/strict';
import {createRoutePlanner,findRoute,joinRoute,routeLen} from '../js/map.js';
import {genWorld,FLOORS,N} from '../js/world.js';
import {forestTrails,trailBox} from '../js/eclipse/trails.js';
import {forestHit} from '../js/eclipse/forest.js';
import {rockHit,deerPath} from '../js/eclipse/ridge.js';

const seeded=genWorld(FLOORS[1].seed,1),none=new Set();
const planner=createRoutePlanner(),story={campaign:true};
const plan=(f=story,{world=seeded,walls=none,mode='Walk',...opts}={})=>
  planner(world,1,none,walls,mode,forestTrails(mode,f,opts));
const go=(a,b,grid=plan())=>{
  const r=findRoute(grid,a[0]|0,a[1]|0,b[0]|0,b[1]|0);
  return r&&joinRoute(r,a,b,grid);
};
// The player's own footprint: four tile probes and the scenery around the centre.
function hits(r,grid,ends=[]){
  const bad=[];
  for(let i=1;i<r.length;i++){
    const [ax,ay]=r[i-1],[bx,by]=r[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)*16)||1;
    for(let k=0;k<=n;k++){
      const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;
      // Beside a chosen endpoint a tile can be marked for scenery the feet clear.
      const near=ends.some(([u,v])=>Math.hypot(x-u,y-v)<1.5);
      const solid=[[-.25,0],[.25,0],[0,-.15],[0,.15]].some(([u,v])=>{
        const k=((y+v)|0)*N+((x+u)|0);
        grid.ensure((y+v)|0);return near?seeded.tiles[k]<=1:!grid.cost[k];
      });
      if(solid||forestHit(x,y,.2)||rockHit(x,y,.2))bad.push([+x.toFixed(2),+y.toFixed(2)]);
    }
  }
  return bad;
}
const failures=[];
const check=(name,run)=>{try{run();console.log('ok   '+name)}catch(e){failures.push(name);console.log('FAIL '+name+': '+e.message.split('\n')[0])}};
const safe=(a,b,grid=plan(),ends)=>{
  const r=go(a,b,grid);assert(r,'no route '+a+' > '+b);
  const bad=hits(r,grid,ends);assert.equal(bad.length,0,a+' > '+b+' touches '+bad[0]);
  return r;
};
const places=[[470.5,209.5],[440.5,203.3],[466,207],[437,250],[440.3,210.2],[447.9,292.3],
  [434.5,207],[441.6,206.9],[469.5,208.5],[472.2,217.2],[448,204.7],[437.8,204]];
const sweep=f=>{for(const a of places)for(const b of places)if(a!==b)safe(a,b,plan(f),[a,b])};

check('player footprint on seeded terrain',()=>sweep(story));
check('Hardcore matches Standard',()=>{
  for(const b of places)assert.deepEqual(go(places[0],b,plan({campaign:true,mode:'hardcore'})),go(places[0],b));
});
check('exploration and finished campaigns',()=>{sweep({campaign:true,away:true});sweep({campaign:true,done:true})});
check('walls beside the trail',()=>{
  for(let x=447;x<468;x+=2)for(const side of [-1,1]){
    const walls=new Set([x+','+((deerPath(x+.5)|0)+side)]);
    safe([470.5,209.5],[440.5,203.3],plan(story,{walls}));
  }
});
check('blocked endpoints',()=>{
  // Feet are clear, but the centre of their tile is inside the cottage.
  for(const a of [[443.3,201.5],[437.6,201.6],[440.5,201.7]]){safe(a,[446,205.9],plan(),[a]);safe([446,205.9],a,plan(),[a])}
  const r=go([440.5,210],[440.5,199.5]);
  assert(r&&!forestHit(...r.at(-1),.2),'route ends inside the cottage');
});
check('district boundary',()=>{
  const [l,t,right,bottom]=trailBox;
  for(const [a,b] of [[[l+.5,207],[l-1.5,207]],[[right+.5,210],[right+2.5,210]],
    // Cross north beside the cottage. The old centre line now runs through its hearth.
    [[449.5,t+.5],[449.5,t-1.5]],[[440.5,bottom+.5],[440.5,bottom+2.5]]]){safe(a,b);safe(b,a)}
});
check('short way out and back in',()=>{
  // A fence over the whole district, open one tile past its eastern edge.
  const walls=new Set();
  for(let x=300;x<520;x++)if(x!==trailBox[2]+2&&x<N)walls.add(x+',240');
  const tiles=new Uint8Array(N*N).fill(3),world={tiles,road:new Uint8Array(N*N),objects:[]};
  const r=safe([470,236],[470,244],plan(story,{world,walls}));
  assert(routeLen(r)<40,'length '+routeLen(r).toFixed(1));
});
check('wide detour keeps the trail centre',()=>{
  const walls=new Set();
  for(let x=380;x<N;x++)if(x!==385)walls.add(x+',230');
  const grid=plan(story,{walls}),r=go([440.5,226],[440.5,236],grid);
  assert(r);
  const snapped=r.slice(1,-1).filter(p=>{const q=grid.trails.point(p[0]|0,p[1]|0);return q&&q[0]===p[0]&&q[1]===p[1]});
  assert(snapped.length>2,'snapped '+snapped.length);
});
const ringWalls=()=>{
  const walls=new Set();
  for(let k=-9;k<=9;k++)for(const q of [[455+k,221],[455+k,239],[446,230+k],[464,230+k]])walls.add(q.join());
  return walls;
};
// A fresh planner, so no earlier search has filled rows for this one.
const counted=(walls,world=seeded)=>{
  const grid=createRoutePlanner()(world,1,none,walls,'Walk',forestTrails('Walk',story)),rows=new Set();
  return {...grid,rows,ensure(y){rows.add(y);grid.ensure(y)}};
};
const sealed=(walls,a=[440,210],b=[455,230],limit=200)=>{
  const probe=counted(walls);
  assert.equal(findRoute(probe,...a,...b),null);
  assert(probe.rows.size<limit,'visited '+probe.rows.size+' rows');
  return probe;
};
check('a sealed goal does not search the whole floor',()=>{
  const walls=ringWalls(),open=findRoute(counted(walls),440,210,437,250);
  assert(open);
  const probe=sealed(walls);
  assert.deepEqual(findRoute(probe,440,210,437,250),open,'workspace reused cleanly');
  sealed(walls,[455,230],[440,210],40);
});
check('a corner gap between two walls stays sealed',()=>{
  const walls=ringWalls();walls.delete('446,221');
  sealed(walls);
});
check('a goal region against the map edge stays sealed',()=>{
  const walls=new Set();
  for(let x=446;x<N;x++)for(const y of [221,239])walls.add(x+','+y);
  for(let y=221;y<=239;y++)walls.add('446,'+y);
  sealed(walls);
});
check('a snapped goal still takes the wide detour',()=>{
  const walls=new Set(['455,240']);
  for(let x=380;x<N;x++)if(x!==385)walls.add(x+',230');
  const world={tiles:new Uint8Array(N*N).fill(3),road:new Uint8Array(N*N),objects:[]};
  for(const goal of [[455,240],[455,241]]){
    const probe=counted(walls,world),r=findRoute(probe,440,210,...goal);
    assert(r?.some(([x,y])=>(x|0)===385&&(y|0)===230),'no detour');
    assert.notDeepEqual(r.at(-1),[455.5,240.5]);
    assert(probe.rows.size<=105,'visited '+probe.rows.size+' rows');
  }
});
check('a large open pocket can still lead to an exit outside the district',()=>{
  // Neither bank is sealed. The only crossing is north of the padded window.
  const cost=new Float32Array(N*N).fill(1);
  for(let y=0;y<N;y++)if(y!==162)cost[y*N+445]=0;
  const grid={cost,trails:forestTrails('Walk',story)};
  const path=findRoute(grid,440,210,470,240);
  assert(path?.some(([x,y])=>(x|0)===445&&(y|0)===162));
  assert.deepEqual(findRoute(grid,440,210,470,240),path);
});
check('new campaign and rebuilt scenery replace the overlay',()=>{
  const first=forestTrails('Walk',story,{version:[false,null],extra:()=>true});
  const again=forestTrails('Walk',story,{version:[false,null],extra:()=>true});
  assert.equal(first,again,'same state is reused');
  assert.notEqual(forestTrails('Walk',{campaign:true},{version:[false,null]}),first,'another campaign');
  const a=()=>false,b=()=>true;
  const one=forestTrails('Walk',story,{version:[false,a],extra:a});
  const two=forestTrails('Walk',story,{version:[false,b],extra:b});
  assert.notEqual(one,two,'rebuilt sites');
  assert.equal(two.cost(455,230,1),0);
});
check('phone budget, cold and unreachable',()=>{
  const walls=new Set();
  for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])walls.add((455+x*9)+','+(230+y*9));
  for(let k=-9;k<=9;k++)for(const q of [[455+k,221],[455+k,239],[446,230+k],[464,230+k]])walls.add(q.join());
  let s=performance.now();go([447.9,292.3],[440.5,203.3]);const cold=performance.now()-s;
  const grid=plan(story,{walls});
  s=performance.now();findRoute(grid,440,210,455,230);const none_=performance.now()-s;
  console.log('     cold '+cold.toFixed(1)+' ms, sealed goal '+none_.toFixed(1)+' ms');
  assert(cold<50&&none_<200);
});
assert.equal(failures.length,0,failures.length+' failing');
