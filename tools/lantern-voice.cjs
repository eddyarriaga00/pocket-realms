// BASE=http://127.0.0.1:48361 node tools/lantern-voice.cjs
// Leave a returning child a few steps behind Elias. Let the actual walking AI
// cycle its prompts and check the playing audio clock on the visible HUD row.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.title==='Walk home with Elias');
  assert(beat>0);
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try {
    for(const width of [435,640]){
      const p=await browser.newPage({viewport:{width,height:1075-width},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const requests=[],errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('request',r=>{if(r.url().includes('/voice/cast/'))requests.push(r.url().split('/').at(-1))});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(beat=>{
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({
          v:3,wv:3,name:'Returning',look:{avatar:1},x:439.4*16,y:211*16,hp:100,maxHp:100,
          food:95,warm:95,inv:{wood:7},lvl:4,floor:1,t:.675,day:1,
          stats:{lostForest:{campaign:true,edition:1,mode:'standard',step:0,age:7,
            child:{beat,i:0,v:6,intro:1,cut7:1,said:{lamp:'why'},lit:true}}}
        }));
      },beat);
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:48361')+'/play.html');
        await p.tap('#start.ready #tapGo',{timeout:60000});
        await p.waitForFunction(()=>Array.from(document.querySelectorAll('#subs .line')).some(row=>
          row.querySelector('b')?.textContent==='Elias'&&row.querySelector('span').textContent==='Mind the roots. Come up beside me.'&&
          row.clip?.live&&row.clip.time>.15&&row.getBoundingClientRect().width>0),null,{timeout:105000});
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/roots-'+width+'.jpg'});
        // Face south across the lamp. The lens must stay behind the child's
        // shoulder rather than lift straight overhead.
        await p.evaluate(()=>{__r3.cam.yaw=Math.PI;__r3.cam.yawTo=null});
        await p.waitForTimeout(1500);
        const tilt=await p.evaluate(()=>{const d=__r3.camera.getWorldDirection(new __r3.T.Vector3());return Math.asin(-d.y)});
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/lamp-'+width+'.jpg'});
        assert(tilt<1,'top-down beside the lamp '+tilt);
        await p.evaluate(()=>{__r3.cam.yaw=0});
        assert.equal(requests.filter(f=>f==='road-roots.mp3').length,1);
        assert(requests.includes('road-trail-47.mp3'));
        // Wait for the next remark. The outbound version tells the child
        // the lamp needs lighting, but the return trip starts with it lit.
        await p.waitForFunction(()=>Array.from(document.querySelectorAll('#subs .line')).some(row=>
          row.clip?.live&&row.clip.time>.1&&row.querySelector('span').textContent==='Stay where the light reaches.'),null,{timeout:50000});
        assert(requests.includes('road-stay.mp3'));
        assert(!requests.includes('road-wait.mp3'));
        assert.deepEqual(errors,[]);
        console.log(width,requests);
      }catch(e){
        console.error(width,requests,errors,await p.locator('body').innerText().then(t=>t.slice(0,350)));
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/error-'+width+'.jpg'});
        throw e;
      }finally{await p.close()}
    }
  } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
