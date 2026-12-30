// Each puff leaves the animated face once, then drifts in world space.
// Share the weather point stream. No per-frame geometry or random seeds.
export function winterBreath(delay,period){
  const mist=Array.from({length:3},()=>({age:1,x:0,y:0,z:0,dx:0,dz:0}));
  let last,wait=delay,index=0;
  return function tick(ch,dt,wind,color,put){
    if(!ch?.face||!ch.root.visible||!ch.root.parent)ch=null;
    if(ch!==last){
      last=ch;wait=delay;index=0;
      for(let i=0;i<3;i++)mist[i].age=1;
    }
    if(!ch)return;
    wait-=dt;
    if(wait<=0){
      // The face attachment uses the same rest space as the mouth card.
      ch.face.updateWorldMatrix(true,false);
      const m=ch.face.matrixWorld.elements,p=mist[index];
      p.x=m[12]+1.83*m[4]+.21*m[8];
      p.y=m[13]+1.83*m[5]+.21*m[9];
      p.z=m[14]+1.83*m[6]+.21*m[10];
      const reach=(.38-index*.05)/Math.max(.01,Math.hypot(m[8],m[10]));
      p.dx=m[8]*reach;p.dz=m[10]*reach;p.age=0;
      index=(index+1)%3;
      wait+=index?.095:period-.19;
    }
    for(let i=0;i<3;i++){
      const p=mist[i];
      if(p.age>=1)continue;
      const u=p.age=Math.min(1,p.age+dt*1.16);
      const travel=u*(2-u);
      p.x+=wind.x*dt*.18*u;p.z+=wind.y*dt*.18*u;
      const x=p.x+p.dx*travel,z=p.z+p.dz*travel;
      if((x-ch.root.position.x)**2+(z-ch.root.position.z)**2>4){p.age=1;continue}
      put(x,p.y+.19*u*u+.055*u,z,color,.13+.34*u,Math.min(1,7*u)*(1-u)*.29);
    }
  };
}
