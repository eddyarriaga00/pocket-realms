// The voice clock may pause, resume or be absent. Sample from the arrival
// pose, never integrate from the last frame or touch the journey coordinates.
const span=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const ease=u=>u*u*(3-2*u);
export function threshold(c,t,wide,still){
  const walk=span(t,.12,2.46),step=span(t,5.25,6.88);
  const near=still?1:ease(walk),inside=still?0:ease(step);
  const listen=still?0:ease(span(t,2.06,2.99))*(1-ease(span(t,3.75,4.66)));
  const dx=440.78-c.startX,dz=201.70-c.startZ,len=Math.hypot(dx,dz);
  const face=len>.14?Math.atan2(dx,dz):Math.PI;
  const turn=Math.atan2(Math.sin(face-c.startYaw),Math.cos(face-c.startYaw));
  const finish=Math.atan2(Math.sin(Math.PI-face),Math.cos(Math.PI-face));
  c.face=still?Math.PI:c.startYaw+turn*ease(span(t,0,.63))+finish*ease(span(t,1.51,2.44))-listen*.98;
  c.x=c.startX+near*dx-inside*.25;c.z=c.startZ+near*dz-inside*.97;
  c.speed=still?0:6*(walk*(1-walk)*len/2.34+step*(1-step)*.97/1.63);
  c.open=still?.8:span(t,5.15,6.13);
  c.touch=still?0:ease(span(t,4.22,5.09))*(1-ease(span(t,5.22,5.65)));
  c.listen=listen;
  c.at.x=c.x+.08;c.at.y=c.z-.22+inside*.46;
  c.y=1.06+.12*inside;c.pitch=.12;
  c.yaw=.62-.42*inside;c.dist=(wide?2.89:2.57)-near*.11+inside*.42;
  return c;
}
