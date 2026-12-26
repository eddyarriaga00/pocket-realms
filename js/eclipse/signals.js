// Read only the encounter clocks. A paused frame, checkpoint or skipped
// shot must never leave a separate UI timer running.
const cues={
  quiet:{icon:'stillHand',text:'Stop. It hears you.'},
  catch:{icon:'fieldJar',text:'Tap Catch.'},
  stir:{icon:'hush',text:'He stirs. Tap Soothe.'},
  cry:{icon:'bell',text:'Tap Hush before the bell.'},
  ring:{icon:'bell',text:'Bell ringing. Tap Hush.'},
  decoy:{icon:'stepThrough',text:'It turned. Move now.'},
  footsteps:{icon:'stillHand',text:'Close behind. Stop.'},
  reach:{counter:true,icon:'echoStrike',text:'Open hand. Tap Strike echo.'},
  test:{counter:true,icon:'stillHand',text:'Hold still. It’s listening.'},
  drew:{icon:'bell',text:'It heard you. Stay alert.'},
  lamp:{icon:'stepThrough',text:'Run to the lamp.'},
  post:{icon:'stepThrough',text:'Run to the red post.'}
};
export function fieldSignal(beat,ch,verb){
  if(beat?.bugs){
    if(ch.catch)return null;
    if(verb==='Catch')return cues.catch;
    return ch.alert>.35?cues.quiet:null;
  }
  if(!beat?.hunter||!ch.hunter||ch.caught>0||ch.glance>0||ch.hush>0)return null;
  if(beat.repel){
    if(ch.wind>0)return cues.reach;
    if(ch.counters>=beat.repel)return beat.repel===1?cues.lamp:cues.post;
    if(ch.testing)return cues.test;
    if(ch.betrayed&&ch.counterRest>0)return cues.drew;
  }else{
    if(ch.cry)return ch.heardCry?cues.ring:cues.cry;
    if(ch.warned)return cues.stir;
    if(!ch.decoy&&ch.closeCall&&!ch.byWater&&ch.grace<=0)return cues.footsteps;
  }
  return ch.decoy?cues.decoy:null;
}

// Quantize to keep inline style writes independent of display refresh.
export function timeLeft(signal,ch){
  const ratio=signal===cues.reach?ch.wind/1.25:signal===cues.cry?ch.bellT/1.65:
    signal===cues.stir?ch.cryT/2:null;
  return ratio===null?0:Math.max(1,Math.min(24,Math.ceil(ratio*24)));
}
