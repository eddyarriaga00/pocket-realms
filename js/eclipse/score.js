import {CHILD} from './childhood.js';
// The opening motif returns in different instruments as the house changes.
export function storyCue(f,room){
  if(!f || f.away || f.done || f.edition!==1)return null;
  if(f.child&&!f.child.done)return CHILD[f.child.beat]?.cue||'forest'; /* each childhood beat names its cue */
  if(f.step===2)return f.household?.escape==='safe'||f.seen?.farewell?'ashes':'breach';
  if(f.step===3||f.step===7)return 'breach';
  if(f.step===1&&f.seen?.measure)return 'breach';
  if(room==='keeperHome'&&f.step>=2&&f.step<8)return 'ashes';
  if(room==='keeperHome'||room==='washHome'||f.step===1&&f.supperWalk==='going')return 'hearth';
  if(f.step===4)return 'ashes';
  if(f.step===1&&f.interlude)return 'hearth';
  if(f.step<=8)return 'forest';
  return null;
}

const cues=new Set(['forest','breach','hearth','ashes','lamp','wars','title']);
export const orchestral=name=>cues.has(name);

// The composition wraps its reverb across the bar line, but MP3 decoding
// can put the last and first samples at different levels. Ease both toward
// their midpoint over 3 ms, preserving timing and the sustained notes.
function joinLoop(buffer){
  const last=buffer.length-1;
  const n=Math.min(Math.round(buffer.sampleRate*.003),Math.floor(last/2));
  for(let c=0;c<buffer.numberOfChannels;c++){
    const samples=buffer.getChannelData(c);
    const offset=(samples[last]-samples[0])*.5;
    for(let i=0;i<n;i++){
      const correction=offset*(.5+.5*Math.cos(Math.PI*i/n));
      samples[i]+=correction;
      samples[last-i]-=correction;
    }
  }
}

// Decode only the requested movement. A change of location invalidates a
// pending download, even if the old decode finishes after the new one.
export function makeScore(ctx,bus){
  let current,retiring,request,miss;
  function fadeOut(seconds){
    if(!current)return;
    if(retiring){
      retiring.source.stop();
      retiring.gain.disconnect();
    }
    retiring=current;
    current=null;
    const t=ctx.currentTime,{gain,source}=retiring;
    gain.gain.setTargetAtTime(0,t,seconds/5);
    source.stop(t+seconds);
    source.onended=()=>{
      source.disconnect();
      gain.disconnect();
      if(retiring?.source===source)retiring=null;
    };
  }
  async function load(name,token){
    const timeout=setTimeout(()=>token.abort(),9000);
    try{
      const response=await fetch(new URL('../../sounds/eclipse/'+name+'.mp3',import.meta.url),{signal:token.signal});
      if(!response.ok)throw Error('Score unavailable');
      const bytes=await response.arrayBuffer();
      if(request!==token)return;
      const buffer=await ctx.decodeAudioData(bytes);
      if(request!==token)return;
      joinLoop(buffer);
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=buffer;
      source.loop=true;
      source.connect(gain).connect(bus);
      const t=ctx.currentTime;
      gain.gain.value=0;
      gain.gain.setTargetAtTime(1.32,t,name==='breach'?.19:.43);
      source.start(t);
      fadeOut(name==='ashes'?.7:1.55);
      current={source,gain,name};
    }catch{
      if(request===token){
        miss=name;
        fadeOut(.65);
      }
    }finally{
      clearTimeout(timeout);
      if(request===token)request=null;
    }
  }
  return {
    select(name){
      if(request&&request.name===name)return;
      request?.abort();
      request=null;
      if(miss!==name)miss=null;
      if(!cues.has(name)){fadeOut(.65);return}
      if(current?.name===name||miss)return;
      const token=new AbortController();
      token.name=name;
      request=token;
      load(name,token);
    },
    failed:name=>miss===name
  };
}
