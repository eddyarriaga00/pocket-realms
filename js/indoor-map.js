import {hallStation} from './eclipse/first-class.js';
import { HW, HH, HDOOR, HRECTS } from './home.js';
import { RW, RH, RDOOR } from './rooms.js';

// Use the collision layout, not the remote sea coordinates of the interior.
// Reuse the HUD canvas and orient north exactly like the outdoor minimap.
export function drawInterior(ctx,size,player,tile,view,home,storage,playerMark){
  const width=home?HW:RW,height=home?HH:RH;
  const scale=size/(Math.hypot(width,height)+2);
  const left=(size-width*scale)/2,top=(size-height*scale)/2;
  ctx.save();
  ctx.clearRect(0,0,size,size);
  ctx.fillStyle='#111d35';
  ctx.fillRect(0,0,size,size);
  ctx.translate(left,top);
  ctx.scale(scale,scale);
  ctx.fillStyle='#324b67';
  ctx.fillRect(0,0,width,height);
  ctx.strokeStyle='#bcdaef';
  ctx.lineWidth=.26;
  ctx.strokeRect(0,0,width,height);
  ctx.fillStyle='#172942';
  if(home){
    for(const [x,y,right,bottom] of HRECTS)ctx.fillRect(x,y,right-x,bottom-y);
  }else{
    for(const [kind,x,y,w,h,o] of view.L.pieces){
      if(!o.walk && !o.wall && (kind!=='stool'||view.L.loft))ctx.fillRect(x-w/2,y-h/2,w,h);
    }
  }
  if(view.L?.loft){
    ctx.fillStyle='#f0c782';
    for(let i=0;i<7;i++)ctx.fillRect(6.2,3.55+i*.61,1.6,.22);
  }
  // One gold pip per container, even if both stacks remain.
  ctx.fillStyle='#ffcf67';
  storage.markers((x,y)=>ctx.fillRect(x-view.x-.38,y-view.y-.38,.76,.76));
  const door=home?HDOOR:RDOOR;
  ctx.fillStyle='#83ffe3';
  ctx.fillRect(door-1,height-.18,2,.36);
  ctx.beginPath();
  ctx.moveTo(door-1,height+.65);
  ctx.lineTo(door+1,height+.65);
  ctx.lineTo(door,height+1.7);
  ctx.fill();
  for(const [kind,x,z,w,d,o] of view.L?.pieces||[]){
    if(kind!=='portal'&&!o?.act?.course)continue;
    ctx.fillStyle=kind==='portal'?'#b6e9ff':'#ffda85';
    ctx.fillRect(x-w/2-.16,z-d/2-.16,w+.32,d+.32);
  }
  const hall=player.stats?.lostForest?.hall;
  if(view.L?.chapter==='starHall'&&hall){
    const goal=hallStation(hall);
    ctx.fillStyle='#ffda85';ctx.strokeStyle='#251b38';ctx.lineWidth=.18;
    const mark=(x,y)=>{
      ctx.beginPath();ctx.moveTo(x,y-.73);ctx.lineTo(x+.73,y);
      ctx.lineTo(x,y+.73);ctx.lineTo(x-.73,y);ctx.closePath();ctx.fill();ctx.stroke();
    };
    if(goal==='exit')mark(door,height-.45);
    else for(const [kind,x,y] of view.L.pieces)if(kind===goal)mark(x,y);
  }
  ctx.restore();
  playerMark(ctx,left+(player.x/tile-view.x)*scale,top+(player.y/tile-view.y)*scale,size/135);
}
