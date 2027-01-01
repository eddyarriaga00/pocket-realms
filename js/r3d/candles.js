// Candle recipe, overnight burn and fixed placements for furnished rooms.
// Callers own the instanced batches. A candle never owns a light or a timer.
import * as T from 'three';
import {sunrise,sunset} from '../eclipse/calendar.js';

const brass=0xf6b75b,bronze=0xb5743c,ivory=0xffe4b2,char=0x341d22;

// Six-sided drops keep their silhouette from either side of the room.
// Both layers share this geometry and one draw, independent of candle count.
export function flameShape(){
  return new T.LatheGeometry([
    new T.Vector2(0,-.5),new T.Vector2(.47,-.32),new T.Vector2(.42,-.09),
    new T.Vector2(.18,.21),new T.Vector2(0,.5)
  ],6);
}

export function addCandle(round,lit,x,y,z,h=.226,r=.056,clustered=false){
  const s=r/.056,flame=Math.min(1,Math.max(.7,s));
  const rod=(u,v,w,radius,height,c)=>round.push([u,v,w,radius,height,radius,c])-1;
  // Clustered tapers have compact dishes so their rims sit side by side.
  const dish=r*(clustered?1.66:1.93);
  rod(x,y+.024,z,dish*.97,.048,brass);
  const wax=rod(x,y+.036+h/2,z,r,h,ivory);
  rod(x,y+.047,z,dish,.014,bronze);
  const wick=rod(x,y+.041+h,z,.008,.036,char);
  const taper={wax,wick,drips:[],fire:lit.length,y,h};
  for(const [dx,dz,len] of [[.016,.052,.085],[-.021,.05,.049],[.052,-.014,.131]].slice(0,clustered?1:3)){
    const run=Math.min(len,h*.6);
    taper.drips.push(rod(x+dx*s,y+h+.033-run*.5,z+dz*s,.012*flame,run,0xffedce));
  }
  lit.push([x,y+h+.087,z,.065*flame,.108*flame,.065*flame,0xffac31,.19*Math.sin(x*29+z*8)]);
  lit.push([x,y+h+.068,z,.066*flame,.065*flame,.066*flame,0xfffbd7]);
  return taper;
}

// Burn from the top down. Bases stay planted; wick, drips and both flame
// layers come down together. Instance colors are left alone.
export function candleBurn(tapers,round,wax,lit,fire){
  let spent=-1;
  return clock=>{
    const season=clock.lightSeason||clock.season,start=sunset(season),end=sunrise(season);
    const afterDusk=clock.t>=start,night=afterDusk||clock.t<end;
    const n=night?Math.floor(40*(clock.t+(afterDusk?0:1)-start)/(1+end-start)):clock.t<.25?40:0;
    if(n===spent||!tapers.length)return;
    spent=n;
    const factor=1-n*.015,m=wax.instanceMatrix.array,b=fire.instanceMatrix.array;
    for(const c of tapers){
      const drop=c.h*(1-factor);
      for(const i of [c.wax,...c.drips]){
        m[i*16+5]=round[i][4]*factor;
        m[i*16+13]=c.y+.036+(round[i][1]-c.y-.036)*factor;
      }
      m[c.wick*16+13]=round[c.wick][1]-drop;
      for(let i=c.fire;i<c.fire+2;i++)b[i*16+13]=lit[i][1]-drop;
    }
    wax.instanceMatrix.needsUpdate=fire.instanceMatrix.needsUpdate=true;
  };
}

// One additive draw of amber pools, laid just above whatever holds the group.
export function candlePools(g,canvasTex,groups){
  if(!groups.length)return;
  const map=canvasTex(64,64,c=>{
    const a=c.createRadialGradient(32,32,0,32,32,32);
    a.addColorStop(0,'#ffb04a66');a.addColorStop(.45,'#e8792a2b');a.addColorStop(1,'#c0501000');
    c.fillStyle=a;c.fillRect(0,0,64,64);
  });
  const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),groups.length);
  const m=new T.Matrix4(),white=new T.Color(0xffffff);
  groups.forEach(({x,y,z,pool:[w,d]},i)=>{
    pools.setMatrixAt(i,m.makeScale(w,1,d).setPosition(x,y+.007,z));
    pools.setColorAt(i,white);
  });
  pools.name='Candle pools';g.add(pools);
  return pools;
}

// [east, south, height, radius] from the group's centre.
const trio=[[-.11,0,.34,.06],[.07,-.08,.22,.052],[.09,.1,.12,.046]];
const pair=[[-.08,.02,.27,.052],[.09,-.03,.15,.044]];
const mirrored=set=>set.map(([x,...rest])=>[-x,...rest]);
const group=(x,y,z,pool,candles)=>({x,y,z,pool,candles});
const floor=(x,z,candles=trio)=>group(x,.022,z,[1.05,1.05],candles);

export function chapterCandles(L){
  const out=[],cottage=L.chapter==='keeperHome',home=cottage||L.chapter==='washHome';
  for(const [id,x,z,w,d] of L.pieces){
    if(id==='hearth'){
      // Mantel shoulders either side of the two old tapers, then the hearthstone.
      for(const s of [-1,1]){
        const set=s<0?pair:mirrored(pair);
        out.push(group(x+s*1.48,1.745,z+.52,[.34,.4],[[0,0,s<0?.17:.25,.044]]));
        out.push(group(x+s*.82,1.745,z+.68,[.55,.5],set));
        out.push(group(x+s*1.4,.154,z+.9,[.5,.34],set));
      }
    }else if(id==='shelf'){
      // Crown of the bookcase, between the crock and the folded linen.
      for(const s of [-1,1])out.push(group(d>w?x:x+s*.22,2.208,d>w?z+s*d*.27:z-.08,
        [.4,.4],[[0,0,s<0?.17:.11,.046]]));
    }else if((id==='altar'||id==='brew')&&x===7&&z<2){
      const top=id==='altar'?1.04:.82;
      for(const s of [-1,1])out.push(group(x+s*1.68,top,z-.36,[.6,.6],s<0?pair:mirrored(pair)));
    }
  }
  // The right sill of the cottage is the escape window. Leave it clear.
  for(const s of cottage?[-1]:[-1,1]){
    const x=7+s*3;
    // Along the front lip, clear of the window frame.
    out.push(group(x-.47,.836,.505,[.34,.1],[[0,0,.27,.032],[.14,0,.13,.028]]));
    out.push(group(x+.45,.836,.505,[.26,.1],[[0,0,.18,.03]]));
  }
  // Ends of the two jar shelves beside the hearth wall.
  if(home)for(const s of [-1,1])for(const v of [-1,1])
    out.push(group(7+s*2.014+v*.455,1.844,.33,[.12,.36],[[0,0,v<0?.16:.1,.028]]));
  // Against the walls, off the aisle, the doors and the mat.
  out.push(floor(.48,9.42),floor(13.52,9.42,mirrored(trio)),floor(.46,4.5,pair),floor(13.54,4.5,mirrored(pair)));
  if(home)out.push(floor(.48,3.1),floor(13.52,3.1,mirrored(trio)),floor(.48,.6),floor(13.52,.6,mirrored(trio)));
  return out;
}

// Village houses, roadside rooms and stores. Only clear anchors are used.
export function lodgingCandles(L){
  const out=[],solid=L.pieces.filter(p=>!p[5].walk&&!p[5].wall);
  const clear=(x,z)=>solid.every(([,u,v,w,d])=>
    Math.hypot(Math.max(0,Math.abs(u-x)-w/2),Math.max(0,Math.abs(v-z)-d/2))>=.4)&&
    (L.people||[]).every(p=>Math.hypot(p[1]-x,p[2]-z)>=.8);
  let n=0;
  for(const [x,z] of [[.48,.55],[13.52,.55],[.48,9.42],[13.52,9.42],[.48,4.6],[13.52,4.6],[5.1,.5],[8.9,.5]]){
    if(n<5&&clear(x,z)){out.push(floor(x,z,n%2?mirrored(trio):trio));n++}
  }
  for(const [type,x,z,w,d,o] of L.pieces){
    // Surface clutter uses the left part of a long counter. Reserve the
    // free end for the light, away from the serving position in the middle.
    if(type==='counter'&&w>=2.2&&d>=.6)out.push(group(x+w/2-.55,.72,z,[.98,.64],trio));
    else if(type==='cupboard')out.push(group(x-w*.25,1.205,z,[.6,d*.8],pair),
      group(x+w*.25,1.205,z,[.6,d*.8],mirrored(pair)));
    else if(type==='shelf'&&!o.bare)for(const s of [-1,1])out.push(group(
      d>w?x:x+s*w*.22,2.08,d>w?z+s*d*.22:z,[.36,.36],[[0,0,s<0?.18:.11,.044]]));
  }
  return out;
}
