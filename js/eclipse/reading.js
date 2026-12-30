import {lineSeconds} from '../line-time.js';

// Holds a dialogue's buttons until the caption on screen has had time to be
// read. Only foreground frames count, and new words start the wait again.
export function readingGate(text,alive,change){
  let shown,left=0,open=false,last=0;
  function read(dt=0){
    const now=text();
    if(now!==shown){shown=now;left=lineSeconds(now)}else left-=dt;
    return left<=1e-6;
  }
  const gate={
    // Set while another caption or a moment of the shot is still to come.
    pending:()=>false,
    // A recording still being said. Asked first so it starts without delay.
    hold:()=>false,
    // The caption itself, whether or not more is pending.
    read:()=>read(),
    check(dt=0){
      const held=gate.hold(),ready=read(dt)&&!held&&!gate.pending();
      if(ready!==open){open=ready;change(ready)}
      return ready;
    },
    restart(){shown=undefined;open=false;last=performance.now();gate.pending=()=>false;gate.hold=()=>false},
    start(){
      last=performance.now();
      requestAnimationFrame(function frame(){
        if(!alive())return;
        const now=performance.now();
        gate.check(document.hidden?0:Math.max(0,Math.min(.1,(now-last)/1000)));
        last=now;
        requestAnimationFrame(frame);
      });
    }
  };
  return gate;
}
