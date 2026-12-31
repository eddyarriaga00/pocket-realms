// Last frame of the cutaway and first frame on the path share one clock.
// Leaving the cutaway is visual only. The witness is still saved on page 2.
export const outsideAt=5.83, listenAt=4.37, houseFallEnd=outsideAt+listenAt+2.61;
export function fallEase(t,a,b){
  const k=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return k*k*(3-2*k);
}
export function collapsedHome(f){
  return !!(f?.campaign&&f.edition===1&&f.mode!=='hardcore'&&f.step>=2&&f.step<5&&
    (f.step>2||f.seen?.farewell||f.dialogueStop==='farewell'&&f.line>=2));
}
export function fallingHouseShot(t,aspect,still){
  // Start close on the same sun the keeper held, then give the rafters
  // headroom. The red lamp post is to camera right on this side of the path.
  const open=still?1:fallEase(t,.18,1.92);
  const settle=still?0:fallEase(t,2.4,4.93);
  const wide=Math.min(1,Math.max(0,(aspect-.68)/.63));
  const fit=Math.min(1.45,Math.max(1,.68/aspect));
  const pull=(9.65-2.01*wide)*fit;
  // A short compression as the west wall lands, then one softer recovery.
  const land=still?0:fallEase(t,2.33,2.51)-fallEase(t,2.51,2.94);
  return {id:'falling-house',gnd:true,snap:true,roofAge:t,at:{x:440.5-.24*open,y:201.23-.76*open},
    yaw:-.11-.25*open+.095*settle,pitch:.045+.079*open-.043*settle+.012*land,
    dist:(3.63+1.16*(1-wide))*(1-open)+pull*open-.51*settle,
    y:2.28+1.49*open-.56*settle-.082*land};
}

// For a beat he waits for an answer against his palm. The next shot opens
// on the same folded arms before he turns toward whoever made it out.
export function noReply(t,aspect,still,x,z){
  const age=t-listenAt,down=still?1:fallEase(age,1.04,2.08);
  // The child tries the signal twice. The second pull is smaller.
  const tug=a=>fallEase(age,a,a+.13)-fallEase(age,a+.13,a+.36);
  const pull=still?0:tug(.22)+.72*tug(.68);
  const wide=aspect>1;
  return {id:'birch-return',gnd:true,snap:true,roofAge:t,quietCord:down,pull,
    at:{x:x+.035,y:z-.078},yaw:2.69+.083*down,
    dist:(wide?1.11:.86)-.14*down,pitch:.025+.095*down,
    y:(wide?1.036:1.015)-.018*down};
}

// The witness enters from the road. The child hears the approach, then
// looks up from the cord before turning. No saved actor positions change.
export function lampArrival(name,t){
  const step=fallEase(t,.04,1.8);
  const settle=fallEase(t,1.03,1.76);
  const left=1-step;
  return {name,t,dx:.72+1.13*left,dz:-.09+.62*left,
    yaw:-2.073+.627*settle,notice:fallEase(t,.38,1.15),turn:fallEase(t,.68,1.87),planted:step===1};
}

// Continue from the last close shot without a jump in framing, even
// when the witness comes from a restored page with no prior camera.
export function witnessShot(t,aspect,still,x,z,name){
  const adult=name==='Daniel'||name==='Elena';
  const open=still?1:fallEase(t,0,1.31);
  const ease=still?1:fallEase(t,1.68,4.13);
  const wide=aspect>1;
  const start=noReply(houseFallEnd-outsideAt,aspect,still,x,z);
  const mix=(a,b)=>a+(b-a)*open;
  return {id:'birch-return',snap:true,gnd:true,
    at:{x:mix(start.at.x,x+.41),y:mix(start.at.y,z-.05)},
    yaw:mix(start.yaw,3.12)-.15*ease,pitch:mix(start.pitch,.13),
    dist:mix(start.dist,(wide?2.08:2.56)+(adult?.24:0))-.17*ease,
    y:mix(start.y,(wide?.79:.85)+(adult?.19:0)),
    witnessLight:mix(1.28,5.4)};
}
