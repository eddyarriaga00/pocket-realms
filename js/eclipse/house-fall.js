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
  return {id:'falling-house',gnd:true,snap:true,roofAge:t,at:{x:440.5-.24*open,y:201.23-.76*open},
    yaw:-.11-.25*open+.095*settle,pitch:.045+.079*open-.043*settle,
    dist:(3.63+1.16*(1-wide))*(1-open)+pull*open-.51*settle,
    y:2.28+1.49*open-.56*settle};
}

// For a beat he waits for an answer against his palm. The next shot opens
// on the same folded arms before he turns toward whoever made it out.
export function noReply(t,aspect,still,x,z){
  const age=t-listenAt,down=still?1:fallEase(age,.51,1.74);
  const wide=aspect>1;
  return {id:'birch-return',gnd:true,snap:true,roofAge:t,quietCord:down,
    at:{x:x+.035,y:z-.078},yaw:2.69+.083*down,
    dist:(wide?1.11:.86)-.14*down,pitch:.025+.095*down,
    y:(wide?1.036:1.015)-.018*down};
}
