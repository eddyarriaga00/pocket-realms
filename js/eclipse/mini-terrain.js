import {cottageSite} from './cottage-place.js';
import {caveEntrances} from './cave-map.js';
// The storybook sheet behind the small minimap. North up, distances in world tiles.
import {inWard,inClearing,clearingClutter} from './forest.js';
import {trails} from './trails.js';
import {ford,bend} from './ford.js';
import {headland,crag,deerPath} from './ridge.js';
import {collapsedHome} from './house-fall.js';
import {woodWorld} from './woodland.js';
import {woodClutter} from './woodland-layout.js';
import {fences,meadowClutter} from './meadow-layout.js';
import {meadowStops} from './meadow-stops.js';
import {N,WATER,SHORE,FOREST,STONE} from '../world.js';
import {radius as R} from './compass.js';

// The survey, the eastern bridleway and the road down to the meadow,
// plus one compass radius of bleed. Keep a single 576 × 928 canvas.
const left=418,top=183,W=72,H=116,PX=8;
const INK='#1d2c25';
let sheet;

function paint(state,world){
  // Read the loaded island once. Keep the ground under a tree independent
  // of the tree, so clearing the approach does not change the shoreline.
  const groups=new Map();
  function add(kind,x,z){
    if(!groups.has(kind))groups.set(kind,[]);
    groups.get(kind).push([x+.5,z+.5]);
  }
  for(let z=top;z<top+H;z++)for(let x=left;x<left+W;x++){
    const i=z*N+x,t=world.tiles[i];
    add(world.road[i]===1?'road':t<=WATER?'sea':t===SHORE?'sand':t===FOREST?'wood':t===STONE?'stone':'field',x,z);
    for(const o of world.grid[i])if(o.type==='tree'||o.type==='rock'||o.type==='bush')add(o.type,x,z);
  }
  const cells=kind=>groups.get(kind)||[];
  const canvas=document.createElement('canvas');canvas.width=W*PX;canvas.height=H*PX;
  const c=canvas.getContext('2d');c.scale(PX,PX);c.translate(-left,-top);
  c.lineCap='round';c.lineJoin='round';
  let seed=91;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const line=(pts,width,color)=>{
    c.beginPath();for(const [x,z] of pts)c.lineTo(x,z);
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  };
  const shape=(pts,fill,ink=.16)=>{
    c.beginPath();for(const [x,z] of pts)c.lineTo(x,z);c.closePath();
    c.fillStyle=fill;c.fill();
    if(ink){c.lineWidth=ink;c.strokeStyle=INK;c.stroke()}
  };
  const disc=(x,z,r,color)=>{c.beginPath();c.arc(x,z,r,0,7);c.fillStyle=color;c.fill()};
  // Overlapping washes soften the tile corners; the wider ink pass rims them.
  const wash=(kind,color,r,rim)=>{
    const found=cells(kind);
    // Use short runs to limit path complexity on WebKit.
    function fill(radius,paint){
      c.fillStyle=paint;
      for(let i=0;i<found.length;i+=96){
        c.beginPath();
        for(let j=i;j<Math.min(found.length,i+96);j++){
          const [x,z]=found[j];c.moveTo(x+radius,z);c.arc(x,z,radius,0,Math.PI*2);
        }
        c.fill();
      }
    }
    if(rim)fill(r+.16,rim);
    fill(r,color);
  };
  c.fillStyle='#8fa171';c.fillRect(left,top,W,H);
  for(let i=0;i<520;i++)disc(left+rand()*W,top+rand()*H,.5+rand()*1.3,i%2?'#a9b47c38':'#72895f38');
  wash('wood','#5d7a58',.78,'#47624a');
  wash('stone','#989887',.72,'#4d554a');
  wash('sand','#d3c492',.74,'#6d735a');
  wash('sea','#438b8c',.76,'#9fd3bd');
  for(const [x,z] of cells('sea'))if(rand()<.3)line([[x-.35,z],[x+.25,z-.05]],.12,'#bfe8d6');

  // The eastern headland is lit from the north-west, with its true height.
  for(let x=446;x<left+W;x+=.5)for(let z=189;z<222;z+=.5){
    const h=headland(x,z);
    if(!h)continue;
    const slope=headland(x+.5,z+.5)-headland(x-.5,z-.5);
    c.fillStyle=slope>.04?`rgba(230,230,178,${Math.min(.34,slope*.4)})`:`rgba(24,45,36,${Math.min(.44,-slope*.42+h*.025)})`;
    c.fillRect(x-.25,z-.25,.5,.5);
  }
  for(const [x,z] of cells('stone'))if(rand()<.55){
    shape([[x-.65,z+.4],[x,z-.65],[x+.65,z+.4]],'#b6b39b',0);
    shape([[x,z-.65],[x+.65,z+.4],[x+.08,z+.4]],'#6f776a',0);
    line([[x-.65,z+.4],[x,z-.65],[x+.65,z+.4]],.13,INK);
  }
  for(const [x,z] of cells('field'))if(rand()<.11)
    line([[x-.25,z-.2],[x,z+.15],[x+.25,z-.22]],.1,'#54704a');
  // The long grass south of the bridge, gold among the sage.
  for(let i=0;i<150;i++){
    const x=437+(rand()-.5)*9,z=251+(rand()-.5)*12;
    line([[x,z],[x+.08,z-.42]],.11,i%5?'#cfc27c':'#f2e3b0');
  }

  const road=cells('road');
  for(const [r,color] of [[.82,INK],[.62,'#d9bd83']])for(const [x,z] of road)disc(x,z,r,color);
  // Trails follow the lines that guide the player's feet. Short work lanes stay slim.
  for(const casing of [true,false])for(const path of trails){
    const small=path.length<20&&path[0][1]<221;
    line(path,(small?.62:1.3)+(casing?.46:0),casing?'#3d3a28':small?'#d8c08a':'#edd69c');
  }
  for(const path of trails)if(path.length>=20){
    c.setLineDash([.45,1.25]);line(path,.14,'#a98a55');c.setLineDash([]);
  }

  // The stream: pale shallows, deep channel, then the fan into the sea.
  const flow=side=>{
    const pts=[];
    for(let j=-ford.span;j<=ford.span;j++){
      const fan=1+.14*Math.max(0,j-12)*.5;
      pts.push([ford.x+j,ford.z+bend(j)+side*fan]);
    }
    // Fade the channel into the shallows instead of outlining a square end.
    pts.push([ford.x+ford.span+1.2,ford.z+side*1.22]);
    return pts;
  };
  const band=(a,b,color,ink)=>shape([...flow(a),...flow(b).reverse()],color,ink);
  band(ford.banks[0]-.15,ford.banks.at(-1)+.15,'#77bfa9',.26);
  band(-1.05,1.15,'#2f7482',0);
  disc(ford.x+ford.span+.45,ford.z,1.55,'#438b8c');
  disc(ford.x+ford.span-.6,ford.z,1.1,'#438b8c');
  for(let j=-13;j<14;j+=2){
    const z=ford.z+bend(j),off=rand()-.5;
    line([[ford.x+j,z+off],[ford.x+j+.55,z+off-.08],[ford.x+j+1,z+off]],.14,(j+13)%4?'#a7e2cf':'#effbe4');
  }
  for(let j=-13;j<-5;j+=2)line([[ford.x+j,ford.z+bend(j)-1.2],[ford.x+j+.25,ford.z+bend(j)+1.2]],.22,'#d8f2e4');

  const plank=(z,half,color)=>shape([[ford.x-half,z-.21],[ford.x+half,z-.21],[ford.x+half,z+.21],[ford.x-half,z+.21]],color,.11);
  for(let i=-6;i<=6;i++){
    const dz=i*.48;
    if(state.broken&&Math.abs(dz)<1.09)shape([[ford.x-.5,ford.z+dz],[ford.x-.1,ford.z+dz-.22],[ford.x+.48,ford.z+dz],[ford.x+.05,ford.z+dz+.2]],'#c9cbb6',.1);
    else plank(ford.z+dz,1.2,i%2?'#d8ad6c':'#e8c283');
  }
  for(const x of [ford.x-1.28,ford.x+1.28])for(const [a,b] of state.broken?[[-3,-1.15],[1.15,3]]:[[-3,3]])
    line([[x,ford.z+a],[x,ford.z+b]],.24,'#57402c');

  for(const [x,z,dx,dz,n] of fences){
    line([[x,z],[x+dx*(n-1),z+dz*(n-1)]],.2,'#5d4a30');
    for(let j=0;j<n;j++)disc(x+dx*j,z+dz*j,.22,'#e2c78f');
  }
  // Gull Rock stands proud of the headland.
  const {x:gx,z:gz}=crag;
  shape([[gx-2.7,gz],[gx-2.2,gz-2.4],[gx-.6,gz-3.9],[gx+1,gz-3],[gx+2.7,gz-1.6],[gx+2.5,gz]],'#a4a28c',.22);
  shape([[gx-.6,gz-3.9],[gx+1,gz-3],[gx+2.7,gz-1.6],[gx+2.5,gz],[gx+.2,gz]],'#6b7267',0);

  const fir=(x,z,s,tone)=>{
    disc(x+.3*s,z+.35*s,.62*s,'#1b302455');
    shape([[x,z-1.15*s],[x+.45*s,z-.25*s],[x+.24*s,z-.22*s],[x+.72*s,z+.55*s],[x-.72*s,z+.55*s],[x-.24*s,z-.22*s],[x-.45*s,z-.25*s]],tone,.13);
    line([[x-.05*s,z-.85*s],[x-.45*s,z+.36*s]],.11,'#9db78a');
  };
  const standing=type=>cells(type).filter(([x,z])=>{
    const o={type,x:x*16,y:z*16};
    return !(state.clear&&clearingClutter(o)||state.wood&&woodClutter(o)||state.glade&&meadowClutter(o));
  });
  const trees=[];
  for(const [x,z] of standing('tree')){
    trees.push([x+(rand()-.5)*.3,z+(rand()-.5)*.3,.82+rand()*.28]);
  }
  // The renderer's own fir walls flank the valley from the cottage to the stream.
  for(const side of [-1,1])for(let i=0;i<38;i++){
    let x=ford.x+side*(11.8+rand()*4.5),z=189+i+rand();
    if(Math.abs(z-ford.z)<2.6)z+=z<ford.z?-2.65:2.65;
    if(side>0&&x>454.6&&z>202&&z<214)x-=2.1;
    if(side>0&&Math.abs(z-deerPath(x))<2.65)z=deerPath(x)+(z<deerPath(x)?-1:1)*(2.7+.4*(i%3));
    trees.push([x,z,.85+rand()*.35]);
  }
  for(const [x,z,s] of trees.sort((a,b)=>a[1]-b[1]))fir(x,z,s,['#2e4d3b','#3d624a','#496f52'][rand()*3|0]);
  for(const [x,z] of standing('rock'))shape([[x-.45,z+.3],[x-.25,z-.3],[x+.2,z-.38],[x+.48,z+.28]],'#c0bda6',.13);
  for(const [x,z] of standing('bush')){disc(x,z,.42,INK);disc(x,z,.3,'#6f9468')}

  const roof=(x,z,w,d,tile)=>{
    shape([[x-w+.4,z-d+.6],[x+w+.5,z-d+.6],[x+w+.5,z+d+.6],[x-w+.4,z+d+.6]],'#1b302470',0);
    shape([[x-w,z],[x-w+.45,z-d],[x+w-.45,z-d],[x+w,z]],tile,.22);
    shape([[x-w,z],[x+w,z],[x+w,z+d],[x-w,z+d]],'#8c4a37',.22);
    line([[x-w+.2,z],[x+w-.2,z]],.2,'#f3cf94');
  };
  if(state.fallen){
    shape([[437.9,197.7],[440,198.3],[439.4,199.2],[440.5,200],[439.6,201.3],[437.9,201.3]],'#8c4a37',.24);
    shape([[443.1,197.7],[441.2,198],[441.8,199.4],[440.9,200.4],[441.7,201.3],[443.1,201.3]],'#b66b4c',.24);
    for(const [a,b] of [[[439.2,199],[441.6,200.7]],[[441.5,198.6],[439.8,200.2]]])line([a,b],.3,INK);
    shape([[439.3,201.3],[441.7,201.3],[441.7,202.1],[439.3,202.1]],'#d8ad6c',.16);
  }else{
    roof(cottageSite.x,cottageSite.z,cottageSite.halfW,cottageSite.halfD,'#c77b56');
    shape([[441.6,197],[442.3,197],[442.3,198.5],[441.6,198.5]],'#c9c3a8',.18);
    disc(440.5,200.8,.32,'#ffe3a0');
  }
  roof(meadowStops.leanto.x,meadowStops.leanto.z-.37,1.5,.8,'#b98d5a');
  // The wayside light and the two standards on the home road.
  for(const x of [439,442]){
    line([[x,215.8],[x,217.2]],.25,INK);
    shape([[x,215.8],[x+.82,215.8],[x+.82,216.76],[x,216.5]],'#bd483f',.2);
  }
  disc(439.5,210.5,.99,INK);disc(439.5,210.5,.66,'#ffb649');disc(439.5,210.5,.36,'#fff3b9');
  disc(443.4,213.2,1.05,INK);disc(443.4,213.2,.82,'#85d0c4');

  for(const [x,z] of caveEntrances(world)){
    if(x<left||x>left+W||z<top||z>top+H)continue;
    shape([[x-1.32,z+.65],[x-.96,z-.45],[x-.44,z-1],[x+.55,z-.88],[x+1.29,z+.65]],'#cec09e');
    shape([[x-.79,z+.65],[x-.51,z-.17],[x,z-.49],[x+.54,z-.1],[x+.75,z+.65]],'#172026',0);
    disc(x+.31,z+.34,.2,'#88e5dc');
  }

  for(let i=0;i<4200;i++){
    c.fillStyle=i%2?'#fff6cf1c':'#14251d1c';
    c.fillRect(left+rand()*W,top+rand()*H,.08+rand()*.16,.09);
  }
  return canvas;
}

// c is clipped to the dial, centred on the player, one unit to a tile.
export function miniTerrain(c,p,world){
  const f=p.stats.lostForest,x=p.x/16,z=p.y/16;
  if(x<left+R||x>left+W-R||z<top+R||z>top+H-R||inWard(f))return false;
  const broken=f?.rescue==='bridge',fallen=collapsedHome(f),clear=inClearing(f),wood=woodWorld(f),glade=!!(f?.campaign&&!f.done);
  const key=+broken|fallen<<1|clear<<2|wood<<3|glade<<4;
  const mouths=caveEntrances(world);
  if(sheet?.key!==key||sheet.tiles!==world.tiles||sheet.mouths!==mouths){
    sheet={key,mouths,tiles:world.tiles,canvas:paint({broken,fallen,clear,wood,glade},world)};
  }
  c.drawImage(sheet.canvas,(x-R-left)*PX,(z-R-top)*PX,2*R*PX,2*R*PX,-R,-R,2*R,2*R);
  return true;
}
