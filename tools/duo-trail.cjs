// Run against a local build with BASE set. All saves live in disposable WebKit contexts.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const sizes=[[435,640],[640,435],[382,580],[594,368]];
function measure(quiet){
  const issues=[],boxes=[],hud=document.querySelector('#hud');
  const landscape=getComputedStyle(document.querySelector('#btns')).getPropertyValue('--trail-landscape');
  if(!!landscape!==matchMedia('(orientation:landscape)').matches)issues.push('stale controls');
  for(const el of hud.querySelectorAll('#mini,#bPhone,#bFocus,#bCraft,#bKit,#bStow,.pframe,#quest,#clock,#btns button,#banner.placeDiscovery.on')){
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
  const focus=document.body.classList.contains('hudDim'),names=boxes.map(([id])=>id);
  if(!names.includes('quest')||!names.includes('mini')||!names.includes('pframe')||!names.includes('bKit')||names.includes('bStow')||names.includes('bCraft')||getComputedStyle(document.querySelector('#quest')).opacity!==(focus?'0.6':'1'))issues.push('HUD visibility');
  if(document.body.classList.contains('quietHud')!==quiet)issues.push('unexpected quietHud');
  // The idle Eat placeholder can still be fading, but cannot receive taps.
  const actions=()=>[...hud.querySelectorAll('#btns button:not(#bUse.idle)')]
    .filter(el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&el.getBoundingClientRect().width)
    .map(el=>[el.id,el.innerText.trim()]);
  // Compare the same simulation frame. A traveller can leave Chat range
  // during a screenshot or the subsequent wait for the opacity transition.
  if(!focus){
    const button=document.querySelector('#bFocus');
    window.actionCheck=null;
    button.addEventListener('click',()=>{window.actionCheck={before:actions()}},{capture:true,once:true});
    button.addEventListener('click',()=>{window.actionCheck.after=actions()},{once:true});
  }
  return {issues,focus,actions:actions(),quest:document.querySelector('#quest').textContent};
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const {CHILD}=await import('file://'+process.cwd()+'/js/eclipse/childhood.js');
    const at=title=>{const i=CHILD.findIndex(b=>b.title===title);assert.ok(i>=0,title);return i};
    const crickets=at('The meadow singers'),home=at('Home from the meadow'),lead=at('Lead Elias home');
    // Early quiet scenes keep the same vitals and shortcuts as a detour.
    const chapterThree=CHILD.findIndex(b=>b.kind==='card'&&b.n===3);
    assert.ok(chapterThree>0);
    // [step, lefty, away, childhood age, beat, spot]; childhood saves are all step 0.
    for(const [step,lefty,away,age,beat,spot] of [[8,false,true],[9,true,false],[13,false,false],[13,true,false],
      [0,false,false,7,crickets,[437.5,258.5]],[0,false,false,7,home,[437.5,258.5]],
      [0,true,true,7,home,[437.5,258.5]],[0,true,false,8,lead,[470.5,209.5]],[0,false,true,8,lead,[470.5,209.5]],
      [0,false,false,9,at('Anatomy · The broken arm'),[440,216]],
      [0,true,false,10,at('Measures · The south meadow'),[440,216]],[0,false,true,11,at('The bell above the door'),[440,216]],
      [0,true,false,12,at('Two cups before dark'),[440,216]]]){
      const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({step,lefty,away,age,beat,spot})=>{
        const seen=step===8?{rest:'song'}:{safeRoad:true,boundary:'teach',...(step===13?{shelter:'raise',linen:'bridge'}:{})};
        const lostForest=age?{campaign:true,edition:1,age:12,step,mode:'standard',away,done:false,
          child:{v:6,intro:1,beat,i:0,done:false,...(age>=8?{cut7:1,horse:1,said:{hare:'wide'}}:{})}}:
          {campaign:true,edition:1,age:12,mode:'standard',step,rescue:'bridge',keepsake:'thread',
          defeated:true,awakened:true,dawn:{intro:1,road:1},seen:{railHome:true,...seen},away};
        const [x,z]=spot||(step===13?[414.5,197.9]:step===9?[415,205.5]:[438,224]);
        localStorage.setItem('pocketrealms.settings',JSON.stringify({ui:130,largeText:true,lefty}));
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Shibu',x:x*16,y:z*16,hp:91,maxHp:100,
          food:84,warm:92,lvl:5,xp:7,floor:1,t:.36,day:2,inv:{wood:7},stats:{lostForest}}));
      },{step,lefty,away,age,beat,spot});
      await page.goto(base+'/play.html');
      await page.tap('#start.ready #tapGo',{timeout:45000});
      await page.waitForSelector('body.playing.duoTrail');
      const quiet=!!age&&!away&&beat<chapterThree;
      if(age)assert.deepEqual(await page.evaluate(()=>{const f=__game.P.stats.lostForest;return [f.child.ageNow,f.step,f.child.beat]}),[age,0,beat]);
      if(step===13)await page.waitForSelector('#useMore.on button:nth-child(2)');
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&
          getComputedStyle(document.documentElement).getPropertyValue('--window-h').trim()===h+'px',[width,height]);
        await page.waitForTimeout(1350);
        const shown=await page.evaluate(measure,quiet);
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/shown-'+[step,age,beat,lefty,away,width].join('-')+'.jpg'});
        await page.tap('#bFocus',{timeout:4000});
        await page.waitForTimeout(520);
        const faded=await page.evaluate(measure,quiet);
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+[step,age,beat,lefty,away,width].join('-')+'.jpg'});
        const label=JSON.stringify({step,age,beat,lefty,width});
        assert.deepEqual([shown.focus,faded.focus],[false,true],label);
        assert.ok(shown.quest&&shown.quest===faded.quest,label);
        const check=await page.evaluate(()=>window.actionCheck);
        assert.ok(check,label+' focus tap');
        assert.deepEqual(check.after,check.before,label+' actions');
        if(beat===crickets)assert.ok(shown.actions.some(([id,text])=>id==='bUse'&&/listen/i.test(text)),label+' Listen');
        assert.deepEqual(shown.issues,[],label+" shown");
        assert.deepEqual(faded.issues,[],label+" faded");
        await page.tap('#bFocus',{timeout:4000});
      }
      if(away&&!age){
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
        const result=await page.evaluate(measure,quiet);
        assert.deepEqual(result.issues,[]);
        const xp=await page.evaluate(()=>__game.P.xp);
        assert.ok(xp>before);
        assert.equal(await page.innerText('#banner.placeDiscovery.on span',{timeout:1200}),'+'+(xp-before)+' XP');
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('Duo HUD passed',{step,age,beat,lefty,away});
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
