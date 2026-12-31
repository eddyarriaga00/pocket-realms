// The simulation already eases input. Keep a shorter speed filter for the
// feet than for banking and facing, or the boots run on after a stop.
export function groundStride(c,st,dt,speed,yawWas,reset,gentle){
  const ch=c.ch;
  if(reset||st.settle||st.pitch||st.still||st.directed||st.chore||st.unarmedScene||st.grip||st.ring||st.ride||st.art||st.splint||
     st.crouch||st.crawl||st.air||st.aerial||st.swim||st.cast||st.aim||st.dance||st.skating||st.pick>0||
     st.boxing||st.roll||st.brace||st.seated||st.kneel||st.down||st.dash||st.jog||ch.swingT>0||ch.hookT>0){
    c.footSpeed=null;c.travelLead=c.brake=0;
    return;
  }
  const previous=c.footSpeed??speed;
  const weight=-Math.expm1(-28*dt);
  c.footSpeed=previous+(speed-previous)*weight;
  if(gentle||st.talk||st.listening||st.look){
    c.travelLead=c.brake=0;
    return;
  }
  // The head leads through corners. On release the chest settles back
  // over the hips, then recovers. Leave the legs to the clips and slope IK.
  const step=Math.max(dt,.005),turn=c.yaw-yawWas;
  const lead=Math.max(-.4,Math.min(.4,(turn-Math.round(turn/(2*Math.PI))*2*Math.PI)*.055/step));
  const brake=Math.max(0,Math.min(1,(previous-c.footSpeed)/step/26));
  const w=Math.min(1,c.footSpeed/2.4);
  c.travelLead=(c.travelLead||0)+(w*lead-(c.travelLead||0))*(-Math.expm1(-14*dt));
  c.brake=(c.brake||0)+(brake-(c.brake||0))*(-Math.expm1(-dt*(brake>c.brake?18:10)));
}

export function stridePose(c){
  const B=c.ch.bones,lead=c.travelLead,brake=c.brake;
  if(Math.abs(lead)>.002){
    B['DEF-spine003'].rotateY(.22*lead);
    B['DEF-neck'].rotateY(.32*lead);
    B['DEF-head'].rotateY(.46*lead);
  }
  if(brake>.005){
    B['DEF-spine002'].rotateX(-.13*brake);
    B['DEF-neck'].rotateX(.075*brake);
  }
}
