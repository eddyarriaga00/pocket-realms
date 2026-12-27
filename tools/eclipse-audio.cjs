// Run with Playwright and a local game server. Use an isolated browser
// context so preferences, offline simulation and the test never reach a save.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
async function verify(engine){
  const b=await engine.launch(engine===chromium&&process.platform==='darwin'?{args:['--use-gl=angle','--use-angle=metal']}:{});
  try{
    const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[],loads=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.url().includes('sounds/eclipse/'))loads.push(r.url().split('/').pop())});
    await p.addInitScript(()=>{
      localStorage.setItem('pocketrealms.muted','1');
      window.starts=[];
      window.tones=0;
      const start=AudioBufferSourceNode.prototype.start,osc=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(...args){tones++;return osc.apply(this,args)};
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.loop&&this.buffer?.duration>25){
          const source=this,entry={duration:source.buffer.duration,ended:false};
          entry.edge=0;
          for(let c=0;c<source.buffer.numberOfChannels;c++){
            const samples=source.buffer.getChannelData(c);
            entry.edge=Math.max(entry.edge,Math.abs(samples[0]-samples.at(-1)));
          }
          starts.push(entry);
          source.addEventListener('ended',()=>entry.ended=true);
        }
        return start.apply(this,args);
      };
    });
    await p.goto((process.argv[2]||'http://127.0.0.1:8176')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open]');
    assert.deepEqual(loads,[]);
    await p.evaluate(async()=>{
      window.mix=await import('./js/audio.js');
      mix.setVolume('music',0);
      mix.setMuted(false);
    });
    await p.waitForTimeout(280);
    assert.deepEqual(loads,[]);
    // The child and both return pulls are on the effects bus. Music
    // volume zero must still leave a pair of answers after the first pluck.
    const plucks=await p.evaluate(()=>{
      const osc=OscillatorNode.prototype.start,when=[];
      OscillatorNode.prototype.start=function(at){when.push(at-this.context.currentTime);return osc.call(this,at)};
      try{mix.sfx('answerCord')}finally{OscillatorNode.prototype.start=osc}
      return when;
    });
    for(const t of [0,.55,.96])assert.ok(plucks.some(a=>Math.abs(a-t)<.03));
    await p.evaluate(()=>mix.setVolume('music',.6));
    await p.waitForFunction(()=>starts.length===1);
    await p.evaluate(()=>{for(let i=0;i<160;i++)mix.music('forest')});
    assert.deepEqual(loads,['forest.mp3']);
    await p.route('**/sounds/eclipse/hearth.mp3',async r=>{
      await new Promise(resolve=>setTimeout(resolve,650));
      await r.continue().catch(()=>{});
    });
    await p.evaluate(()=>mix.music('hearth'));
    await p.waitForTimeout(80);
    await p.evaluate(()=>mix.music('breach'));
    await p.waitForFunction(()=>starts.length>=2&&starts[0].ended);
    assert.deepEqual(await p.evaluate(()=>starts.map(s=>Math.floor(s.duration))),[40,27]);
    await p.route('**/sounds/eclipse/ashes.mp3',r=>r.abort());
    await p.evaluate(()=>{tones=0;mix.music('ashes')});
    await p.waitForFunction(()=>starts[1].ended&&tones>0);
    await p.evaluate(()=>mix.music('forest'));
    await p.waitForFunction(()=>starts.length===3);
    assert.ok(await p.evaluate(()=>starts.every(s=>s.edge<.000001)),'Loop edges differ after decode');
    await p.evaluate(()=>mix.setMuted(true));
    await p.waitForFunction(()=>starts[2].ended);
    assert.equal(await p.evaluate(()=>{const before=tones;mix.sfx('answerCord');return tones-before}),0);
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.tap('#bPhone');
    await p.tap('#ecPause [data-p="set"]');
    const score=p.locator('[data-set=storyScore]');
    assert.equal(await score.getAttribute('aria-checked'),'true');
    await score.tap();
    assert.equal(await score.getAttribute('aria-checked'),'false');
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.settings')).storyScore),false);
    await score.tap();
    assert.equal(await score.getAttribute('aria-checked'),'true');
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'silent launch, volume, stale request, fade, failed score fallback, mute passed');
  }finally{await b.close()}
}
(async()=>{await verify(webkit);await verify(chromium)})().catch(e=>{console.error(e);process.exitCode=1});
