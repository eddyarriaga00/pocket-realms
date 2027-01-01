// Isolated first-term slot. Check the full book and trade with the same
// people before and after a reload. No player data or remote services.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  const url=(process.env.BASE||'http://127.0.0.1:8203')+'/play.html?nodive';
  try{
    const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(15000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.addInitScript(()=>{
      if(localStorage.getItem('pocketrealms.save.v2'))return;
      const lostForest={campaign:true,edition:1,age:18,step:18,college:true,done:true,awakened:true,mode:'standard'};
      const stats={lostForest,festDay:new Date().toDateString(),bonds:{bram:{p:60,n:0,d:-1,num:1,gift:2,name:'Old Bram',topics:{story:3}}}};
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:440*16,y:214*16,hp:94,maxHp:108,food:94,warm:97,
        name:'Shibu',lvl:9,xp:32,day:2,t:.25,inv:{wood:2,stone:13,berry:6,coin:98,iron:7,hide:12,tonic:2},stats}));
    });
    async function start(){
      await p.goto(url,{waitUntil:'domcontentloaded'});
      await p.tap('#start.ready #tapGo',{timeout:60000});
      await p.waitForFunction(()=>window.__game&&window.__r3?.camera&&!__game.paused,null,{timeout:60000});
      await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
      await p.evaluate(()=>document.body.classList.add('largeText'));
    }
    const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
    async function check(root,name){
      await p.waitForSelector(root);
      await p.waitForTimeout(255);
      const defects=await p.locator(root).evaluate(r=>{
        const limit=innerWidth-Math.max(72,Math.min(84,Math.min(innerHeight,innerWidth)*.17))+1;
        const errors=[],seen=[];
        for(const el of [r,...r.querySelectorAll('button,summary,input,select,small,p,h2,b')]){
          if(!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')continue;
          const bounds=el.getBoundingClientRect(),label=el.id||el.innerText.slice(0,25)||el.tagName;
          // Compare painted boxes. A scrollable catalogue can extend behind
          // its footer without painting or intercepting a tap there.
          const rect={left:bounds.left,right:bounds.right,top:bounds.top,bottom:bounds.bottom};
          for(let a=el.parentElement;a&&a!==r.parentElement;a=a.parentElement){
            if(getComputedStyle(a).overflowY==='visible')continue;
            const clip=a.getBoundingClientRect();
            rect.top=Math.max(rect.top,clip.top);rect.bottom=Math.min(rect.bottom,clip.bottom);
          }
          if(el.id!=='tabbody'&&(rect.right>limit||rect.left<-.5))errors.push(label+' outside safe column '+rect.right);
          if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)errors.push(label+' overflows by '+(el.scrollWidth-el.clientWidth));
          if(el.tagName!=='BUTTON'||rect.bottom<=rect.top)continue;
          for(const [other,box] of seen)
            if(Math.min(rect.right,box.right)-Math.max(rect.left,box.left)>1&&Math.min(rect.bottom,box.bottom)-Math.max(rect.top,box.top)>1)
              errors.push(label+' overlaps '+other);
          seen.push([label,rect]);
        }
        return errors;
      });
      await shot(name);
      assert.deepEqual(defects,[],name+' '+defects.join(', '));
    }
    const visit=async id=>p.evaluate(id=>{
      const g=__game,n=g.npcs().find(n=>n.id===id);
      Object.assign(g.P,{x:n.x+4,y:n.y,iT:80});g.openTalk(n);
    },id);
    const pick=async text=>{
      await p.waitForSelector('#cvSheet.open .cvOpts.in');
      await p.locator('#cvSheet button').filter({hasText:text}).first().tap();
    };
    await start();
    await p.tap('#bKit');await p.tap('#bBag');
    for(const [width,height] of [[435,640],[640,435],[382,580],[594,368]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(300);
      for(const tab of ['arts','craft','feats','system']){
        await p.tap('#bag [data-tab="'+tab+'"]');
        await check('#bag[data-tab="'+tab+'"] #tabbody',width+'-'+tab);
      }
      for(const pane of ['controls','account','help','play']){
        await p.tap('[data-view=settings][data-value="'+pane+'"]');
        await check('#tabbody',width+'-'+pane);
        if(pane==='help')assert.doesNotMatch(await p.innerText('#tabbody'),/pink ring|Phone →|the arc of three/i);
      }
    }
    await p.tap('#bagClose');
    for(const [width,height] of [[435,640],[640,435],[382,580],[594,368]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(350);
      await visit('pell');await check('#talk.open',width+'-merchant');
      await p.tap('[data-talk=shop]');await check('#talk.open',width+'-trade');
      assert.equal(await p.locator('#bPhone:visible,#bA1:visible').count() > 0,false,'No gameplay controls behind the shop');
      assert.ok(await p.locator('[data-talk=bye]').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.bottom<=innerHeight && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }),'Goodbye must stay in reach');
      const last=p.locator('.sgrid .sitem').last();
      await last.scrollIntoViewIfNeeded();
      assert.ok(await last.evaluate(el=>{
        const r=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }),'Last item must be tappable');
      await p.tap('[data-view=trade][data-value=sell]');await check('#talk.open',width+'-sell');
      await p.tap('[data-talk=bye]');
      await p.waitForSelector('#bPhone:visible');
      await visit('bram');await p.tap('[data-talk=social]');
      await check('#bondSheet.open .bdCard',width+'-friend');
      assert.equal(await p.locator('#bondSheet [data-b=num]').count(),0);
      await p.tap('[data-b=story]');await check('#bondSheet .bdCard',width+'-story');
      assert.doesNotMatch(await p.innerText('#bondSheet'),/the trains|station|phone|first shift|drive/i);
      await p.tap('[data-b=x]');
      await visit('bram');await p.tap('[data-talk=convo]');
      await p.evaluate(()=>{
        for (const sel of ['.cvThem p','[data-cv="0"]','[data-cv="x"]','#cvSheet']) document.querySelector(sel).click();
      });
      for (const key of ['e','Escape','Space']) await p.keyboard.press(key);
      assert(await p.locator('#cvSheet.open .cvOpts[inert]').count());
      await p.waitForSelector('#cvSheet .cvOpts.in');await check('#cvSheet.open .cvCard',width+'-bram');
      await p.tap('[data-cv=x]');
    }
    await visit('bram');await p.tap('[data-talk=convo]');
    await pick(/what about you/i);await pick(/family/i);await pick(/written/i);
    await p.waitForSelector('#cvSheet.open .cvOpts.in');
    await p.tap('[data-cv=x]');
    const state=()=>p.evaluate(()=>[__game.P.inv.wood,__game.P.stats.cv.bram.f.bram1,__game.P.stats.bonds.bram.num]);
    assert.deepEqual(await state(),[14,1,1]);
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.cv?.bram?.f?.bram1);
    await start();assert.deepEqual(await state(),[14,1,1]);
    await visit('bram');await p.tap('[data-talk=convo]');await pick(/Hana/);await pick(/wonderful/);
    const reward=()=>p.evaluate(()=>[__game.P.inv.stone,__game.P.stats.cv.bram.f.bram2]);
    // Bram hands the stone over once he has finished speaking.
    assert.equal((await reward())[0],13);
    await p.waitForSelector('#cvSheet.open .cvOpts.in');
    assert.deepEqual(await reward(),[28,1]);
    await p.tap('[data-cv=x]');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.cv?.bram?.f?.bram2);
    await start();assert.deepEqual(await reward(),[28,1]);
    assert.deepEqual(errors,[]);
    console.log('Duo book, trade, conversation, old contact and earned rewards passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
