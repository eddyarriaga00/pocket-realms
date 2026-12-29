// Sleep uses a presentation clock. Neither the camera pose nor a half-finished
// time skip belongs in a checkpoint. One transaction at the darkest frame.
export const sunriseBeat = 4.45, restLength = 8.8;
export const ease = (t,a,b) => {
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
};
const cues=[
  [.07,'cricketFar'],[.53,'restBuckle'],[1.23,'rustle'],[1.96,'owl'],
  [2.66,'restCloth'],[3.18,'restBreath'],[4.05,'cricketFar'],
  [4.85,'dawnBird'],[5.34,'restBreath'],[6.18,'restCloth'],
  [6.81,'dawnBird'],[7.69,'rustle'],[8.31,'restBuckle']
];

export function restScene(place,commit,sound){
  let cue=0;
  return {
    ...place,t:0,morning:false,done:false,
    advance(dt,skip=false){
      if(this.done)return;
      this.t=skip?restLength:Math.min(restLength,this.t+dt);
      if(!this.morning&&this.t>=sunriseBeat){
        this.morning=true;
        this.message=commit();
      }
      this.done=this.t>=restLength;
      if(this.done)return;
      while(cue<cues.length&&cues[cue][0]<=this.t){
        const [,id]=cues[cue++];
        sound(id==='restBuckle'&&!this.armed?'rustle':id);
      }
    }
  };
}

// Room fixtures use tiles. Outside, a construction piece snaps to its tile,
// whereas camping gear is anchored at the exact saved world coordinates.
export function sleepingPlace(bunk,room,home,tile){
  if(home)return {kind:'home',x:home.x+12.69,z:home.y+2.04,yaw:-Math.PI/2,top:.60,edge:.62};
  if(room){
    const piece=room.L.pieces.find(p=>p[5]?.act===bunk);
    if(!piece)return null;
    const [,x,z,w,d]=piece;
    return {kind:'room',bed:{inside:true,x:room.x+x,z:room.y+z,width:w,length:d,y:.73,side:1},x:room.x+x+.22,z:room.y+z-d*.31+.69,yaw:0,
      top:room.L.chapter==='keeperHome'?.795:.736,edge:w/2-.22};
  }
  const built=bunk.piece==='hbed';
  const anchor=p=>built?Math.floor(p/tile)+.5:p/tile;
  const x=anchor(bunk.x),z=anchor(bunk.y);
  const top=(built||bunk.trail)?.635:.235;
  return {bed:{inside:false,x,z,width:1.02,length:1.95,y:top},kind:built?'built':bunk.trail?'cot':'roll',x,z,
    yaw:0,top,edge:.5};
}
