// A disposable age-seven free-roam save. Stand on either side of the Press
// door to share the secondary action row with an adopted hound and Old Bram.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',e=>{if(/frame failed|shader error/i.test(e.text()))errors.push(e.text())});
    await p.route('https://**',r=>r.abort());
    await p.addInitScript(()=>{
      // Observe the real caption paint. Leave the game's canvas and timing intact.
      const fill = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function(text,...args){
        if(['Listen to that hinge.','Ash for the handle, I think.','One more heat should do it.'].includes(text))
          window.bramFont = this.font;
        return fill.call(this,text,...args);
      };
      const lostForest={away:true,campaign:true,edition:1,age:7,step:0,mode:'standard',
        child:{v:6,intro:1,beat:2,i:0,said:{cricket:'Pip'}}};
      const trailBonds={dog:{adopted:true,name:'Hound',order:'follow',level:2,signal:'tap',affection:3,day:1}};
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:441*16,y:222*16,
        hp:100,maxHp:100,food:90,warm:100,day:3,t:.44,lvl:10,floor:1,inv:{cooked:2},stats:{lostForest,trailBonds}}));
    });
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
    await p.tap('#start.ready #tapGo',{timeout:60000});
    await p.waitForFunction(()=>window.__r3?.nearbyPets?.dog&&!__game.paused);
    const approach=async talk=>{
      await p.evaluate(talk=>{
        const {P,world}=__game,d=world.sites.find(s=>s.id===2).door;
        Object.assign(P,{x:d.x-(talk?16:0),y:d.y+(talk?20:10),iT:90});
        Object.assign(__r3.cam,{yaw:talk?1.52:0,yawTo:null,pitch:.39});
      },talk);
      await p.waitForFunction(want=>{
        const more=document.querySelector('#useMore').innerText;
        return more.includes('Care')&&more.includes(want)&&document.querySelector('#bUse').innerText.includes('Copperleaf Press');
      },talk?'Talk':'Enter',{timeout:12000});
    };
    const check=async label=>{
      await p.waitForTimeout(600);
      const issues=await p.evaluate(()=>{
        const issues=[],buttons=document.querySelectorAll('#bUse.hot,#useMore.on button');
        if(buttons.length<3)issues.push('missing actions');
        for(const el of buttons){
          const icon=el.querySelector('i'),b=el.querySelector('b'),r=el.getBoundingClientRect();
          if(!icon.querySelector('svg')||parseFloat(getComputedStyle(icon).borderRadius)>3)issues.push('badge '+el.innerText);
          if(!getComputedStyle(b).fontFamily.includes('Cinzel')||b.scrollWidth>b.clientWidth+1)issues.push('label '+b.innerText);
          if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push('covered '+b.innerText);
          if(r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight)issues.push('edge '+b.innerText);
        }
        return issues;
      });
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+label+'.jpg',quality:95});
      assert.deepEqual(issues,[],label);
    };
    await approach(true);
    await p.waitForTimeout(9000); // let the shore discovery finish
    await p.waitForFunction(()=>window.bramFont);
    assert.match(await p.evaluate(()=>window.bramFont),/Garamond/i);
    await check('bram');
    await p.setViewportSize({width:640,height:435});
    await check('bram-wide');
    await p.tap('#bFocus');
    await check('dim-wide');
    await p.tap('#bFocus');
    await approach(false);
    await check('press-wide');
    await p.setViewportSize({width:435,height:640});
    await check('press');
    await p.evaluate(()=>document.body.classList.add('largeText'));
    await check('press-large');
    await p.evaluate(()=>document.body.classList.add('contrast'));
    await check('press-contrast');
    await p.evaluate(()=>document.body.classList.remove('contrast','largeText'));
    await p.tap('#bSprint');
    await p.waitForSelector('#bSprint.on');
    await check('sprint');
    await p.tap('#bSprint');
    await p.tap('#useMore button:has-text("Care")');
    assert.equal(await p.inputValue('.petBook input'),'Hound');
    await p.tap('.petBook [data-act=close]');
    await p.tap('#bUse');
    await p.waitForFunction(()=>__game.P.stats.roadVisits?.[2]===__game.clock.day);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.said.cricket),'Pip');
    assert.deepEqual(errors,[]);
    console.log('Copperleaf Press, Bram, pet care, dim HUD, large text and collection passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
