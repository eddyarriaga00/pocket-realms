// Timeline for the last pear at the packing bench, in world units.
export const PACK_END=3.7;

const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);

export const SPOT=[.532,.16,-.18];
const CENTER=[0,.16,0],FIRST=[.5,.26,-.8],LAST=[.86,.26,-.69];
// Left palm, measured from the base of the pear it holds.
const PALM=[.14,.17,-.09];
const palm=base=>base.map((v,i)=>v+PALM[i]);
const BOARD=[.74,.205,-.43];

const carry=(from,to,u)=>{
  const p=mix(from,to,u);p[1]+=.32*Math.sin(Math.PI*u);return p;
};

// [time, palm, grip]: 0 rests on the board, 1 is wrapped round a pear.
const keys=[[0,[.74,.33,-.43],0],[.4,palm(FIRST),1],[1.25,palm(SPOT),1],[1.7,palm(LAST),1],
  [2.4,palm(LAST),1],[3.2,palm(CENTER),1],[PACK_END,BOARD,0]];

export function packingAction(t){
  const first=carry(FIRST,SPOT,ease(t,.4,1.25)),last=carry(LAST,CENTER,ease(t,2.4,3.2));
  let left=BOARD,grip=0;
  for(let i=1;i<keys.length;i++)if(t<keys[i][0]){
    const [a,p,g]=keys[i-1],[b,q,h]=keys[i],u=ease(t,a,b);
    left=mix(p,q,u);grip=g+(h-g)*u;
    // Stay on the pear while carrying it, and lift clear between pears.
    if(a===.4)left=palm(first);
    else if(a===2.4)left=palm(last);
    else if(a===1.25||a===3.2)left[1]+=.3*Math.sin(Math.PI*u);
    break;
  }
  return {
    book:ease(t,0,1.05),        // dragged aside by the right hand
    bookHeld:1-ease(t,1.05,1.4),
    raise:ease(t,1.05,1.5),     // right hand lifts to cast,
    flick:ease(t,1.55,1.75),    // cuts,
    settle:ease(t,2,2.7),       // and waits in the lesson pose
    cleave:t>=1.82,
    part:ease(t,1.85,2.55),
    lean:ease(t,0,.42)-ease(t,3.2,PACK_END), // in over the bench, then upright
    first,last,left,grip
  };
}
