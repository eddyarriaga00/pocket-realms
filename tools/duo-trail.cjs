// Run against a local build with BASE set. All saves live in disposable WebKit contexts.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const sizes=[[435,640],[640,435],[382,580],[594,368]];
function measure(){
  const issues=[],boxes=[],hud=document.querySelector('#hud');
  const landscape=getComputedStyle(document.querySelector('#btns')).getPropertyValue('--trail-landscape');
  if(!!landscape!==matchMedia('(orientation:landscape)').matches)issues.push('stale controls');
  for(const el of hud.querySelectorAll('#mini,#bPhone,#bFocus,.pframe,#quest,#clock,#btns button,#banner.placeDiscovery.on')){
    if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
    const b=el.getBoundingClientRect(),id=el.id||el.innerText.trim().split('\n')[0];
    if(!b.width||!b.height)continue;
    if(b.top<(innerWidth>innerHeight?150:230)&&b.right>innerWidth-71)issues.push(id+' under clock');
    if(b.left< -1||b.top< -1||b.right>innerWidth+1||b.bottom>innerHeight+1)issues.push(id+' clipped');
    if(el.closest('#useMore')){
      const parent=el.parentElement.getBoundingClientRect();
      if(b.left<parent.left-1||b.right>parent.right+1||b.top<parent.top-1||b.bottom>parent.bottom+1)
        issues.push(id+' clipped by action stack');
    }
    for(const [name,r] of boxes){
      if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>3&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>3)
        issues.push(name+' overlaps '+id);
    }
    boxes.push([id,b]);
  }
  const focus=document.body.classList.contains('hudFocus'),names=boxes.map(([id])=>id);
  if(!names.includes('quest')||names.includes('mini')===focus||names.includes('pframe')===focus)issues.push('HUD visibility');
  return {issues,focus,quest:document.querySelector('#quest').textContent};
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [step,lefty,away] of [[8,false,true],[9,true,false],[13,false,false],[13,true,false]]){
      const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({step,lefty,away})=>{
        const seen=step===8?{rest:'song'}:{safeRoad:true,boundary:'teach',...(step===13?{shelter:'raise',linen:'bridge'}:{})};
        const lostForest={campaign:true,edition:1,age:12,mode:'standard',step,rescue:'bridge',keepsake:'thread',
          defeated:true,awakened:true,dawn:{intro:1,road:1},seen:{railHome:true,...seen},away};
        const [x,z]=step===13?[414.5,197.9]:step===9?[415,205.5]:[438,224];
        localStorage.setItem('pocketrealms.settings',JSON.stringify({ui:130,largeText:true,lefty}));
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Shibu',x:x*16,y:z*16,hp:91,maxHp:100,
          food:84,warm:92,lvl:5,xp:7,floor:1,t:.36,day:2,inv:{wood:7},stats:{lostForest}}));
      },{step,lefty,away});
      await page.goto(base+'/play.html');
      await page.tap('#start.ready #tapGo',{timeout:45000});
      await page.waitForSelector('body.playing.duoTrail');
      if(step===13)await page.waitForSelector('#useMore.on button:nth-child(2)');
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&
          getComputedStyle(document.documentElement).getPropertyValue('--window-h').trim()===h+'px',[width,height]);
        await page.waitForTimeout(1350);
        const shown=await page.evaluate(measure);
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/shown-'+step+'-'+lefty+'-'+width+'.jpg'});
        await page.tap('#bFocus',{timeout:4000});
        await page.waitForTimeout(520);
        const faded=await page.evaluate(measure);
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+step+'-'+lefty+'-'+width+'.jpg'});
        const label=JSON.stringify({step,lefty,width});
        assert.deepEqual([shown.focus,faded.focus],[false,true],label);
        assert.ok(shown.quest&&shown.quest===faded.quest,label);
        assert.deepEqual(shown.issues,[],label+" shown");
        assert.deepEqual(faded.issues,[],label+" faded");
        await page.tap('#bFocus',{timeout:4000});
      }
      if(away){
        // Discover the next region and take Daniel's prompt before the
        // notice fades. The story HUD used to expand it across his feet.
        const before=await page.evaluate(()=>{
          const {P}=__game,at=P.stats.lostForest.storyPlace;
          Object.assign(P,{x:at.x,y:at.y});
          return P.xp;
        });
        await page.waitForSelector('#banner.placeDiscovery.on');
        await page.tap('#bUse:has-text("Resume story")');
        await page.waitForSelector('body.forestPath');
        await page.waitForTimeout(480);
        const result=await page.evaluate(measure);
        assert.deepEqual(result.issues,[]);
        const xp=await page.evaluate(()=>__game.P.xp);
        assert.ok(xp>before);
        assert.equal(await page.innerText('#banner.placeDiscovery.on span',{timeout:1200}),'+'+(xp-before)+' XP');
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('Duo HUD passed',{step,lefty,away});
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
