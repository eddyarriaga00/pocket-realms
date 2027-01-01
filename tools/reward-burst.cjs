// A rare kill's rewards take turns, stay off the controls and survive a reload.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),path=require('node:path');

// The shipped float loop: text under a top button moves below it, whole and on screen.
const game=readFileSync(path.join(__dirname,'../js/game.js'),'utf8');
const loop=game.match(/  for\(let i=texts\.length-1,drawn=0;[\s\S]*?\n  \}\n/)[0];
const painted=new Function('texts','occupiedTags',
  'const DPR=1,ui={width:435,height:640},ux={},cueBoxes=[],seen=[],hudZone=()=>false,toS=(x,y)=>[x,y],'+
  'overlapsTag=(l,r,top,y)=>{for(let i=0;i<occupiedTags.length;i+=4)if(l<occupiedTags[i+1]&&r>occupiedTags[i]&&top<occupiedTags[i+3]&&y>occupiedTags[i+2])return true;return false},'+
  'label=(x,y,text,col,size)=>seen.push({x,y,text,size});'+loop+'return seen')(
  [{x:313,y:150,text:'Staggered',life:1,pop:0,big:true},{x:430,y:60,text:'Fine Charm of Vigor',life:1,pop:0,big:true}],
  [290,340,140,190, 260,435,50,100]);
assert.equal(painted.length,2,'no cue is dropped');
for(const t of painted){
  const half=(t.text.length*.41+.3)*t.size;
  assert.ok(t.x-half>=0&&t.x+half<=435,t.text+' stays on screen');
}
assert.ok(painted.find(t=>t.text==='Staggered').y-19>=190,'below Gear');

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const custom={portrait:{pad:[.3,.75],bAtk:[.7,.55]},landscape:{pad:[.25,.6],bAtk:[.75,.35]}};
    for(const [layout,width,height,settings,hud] of [
      ['tall',435,640,{}],['wide',640,435,{}],['lefty-tall',435,640,{lefty:true}],['lefty-wide',640,435,{lefty:true}],
      ['large-reduced',435,640,{largeText:true,reduceMotion:true}],['custom-hud',435,640,{},custom]]){
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(22000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('https://**',r=>r.abort());
      await p.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        const source=(await response.text()).replace(/const relicDrop=[^;]+;/,'const relicDrop=true;');
        await r.fulfill({response,body:source+`
          window.burstTest={
            kill(){
              enemies=[];spawnT=90;
              Object.assign(P,{angle:0,atkCd:0,stam:100});
              const e=mkEnemy('wolf',P.x+16,P.y);
              Object.assign(e,{rare:'Greyjaw',hp:1,max:1,frozen:90,fade:1});
              enemies.push(e);
            },
            warn(name){banner('WARNING',name,'','warn',900)},
            say(){chat('Elias','Stay close to me until we are past the water, and keep your lantern low.')},
            rest(){enemies=[];spawnT=90;Object.assign(P,{atkCd:0,atkT:0,stam:100})},
            swung:()=>P.atkCd>0||P.atkT>0,
            stick:()=>Math.hypot(input.x,input.y)
          };`});
      });
      await p.addInitScript(([settings,hud])=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        localStorage.setItem('pocketrealms.settings',JSON.stringify(settings));
        if(hud)localStorage.setItem('pocketrealms.hudLayout.v1',JSON.stringify(hud));
        const lostForest={campaign:true,edition:1,age:15,step:11,awakened:true,awakeLevel:4,
          mode:'standard',away:true,seen:{farewell:'wrist'}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:90,maxHp:108,
          food:92,warm:99,name:'Ash',lvl:8,xp:1,day:4,t:.87,inv:{},
          stats:{lostForest,trinkets:[],festDay:new Date().toDateString()}}));
      },[settings,hud||null]);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.burstTest&&!__game.paused&&document.body.classList.contains('eclipseRoam'));
      };
      const card=p.locator('#relicPop.on');
      const kill=async()=>{await p.evaluate(()=>burstTest.kill());await p.tap('#bAtk');await card.waitFor()};
      // The card never takes a touch. On stock HUDs it also keeps clear of the controls.
      const placed=()=>p.locator('#relicPop').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return {through:!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
          onScreen:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
          clipped:[...el.querySelectorAll('b,em,small')].some(t=>t.scrollWidth>t.clientWidth+1),
          covered:[...document.querySelectorAll('#btns > button,#bPhone,#bKit,#bFocus,.line')].filter(b=>{
            const q=b.getBoundingClientRect();
            return q.width&&getComputedStyle(b).visibility!=='hidden'&&
              Math.min(r.right,q.right)>Math.max(r.left,q.left)&&Math.min(r.bottom,q.bottom)>Math.max(r.top,q.top);
          }).map(b=>b.id||b.textContent)};
      });
      const clear=async(label,strict)=>{
        const got=await placed();
        assert.deepEqual([got.through,got.onScreen,got.clipped],[true,true,false],label);
        if(strict)assert.deepEqual(got.covered,[],label);
      };
      // Real taps on Attack and a drag from the resting joystick.
      const controls=async label=>{
        await p.evaluate(()=>burstTest.rest());
        await p.tap('#bAtk');
        await p.waitForFunction(()=>burstTest.swung(),null,{timeout:3000});
        const moved=await p.evaluate(async()=>{
          const r=document.querySelector('#pad').getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
          const target=document.elementFromPoint(x,y);
          const touch=(type,dx)=>{
            const t={identifier:41,target,clientX:x+dx,clientY:y},e=new Event(type,{bubbles:true,cancelable:true});
            Object.defineProperties(e,{changedTouches:{value:[t]},touches:{value:type==='touchend'?[]:[t]}});
            target.dispatchEvent(e);
          };
          touch('touchstart',0);touch('touchmove',25);touch('touchmove',45);
          const value=burstTest.stick();touch('touchend',45);
          return value;
        });
        assert.ok(moved>0,label+' joystick');
      };
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
      if(hud)await p.waitForFunction(()=>document.querySelector('#bAtk').style.translate&&document.querySelector('#pad').dataset.pinned==='',null,{timeout:5000});
      await kill();
      assert.equal(await p.locator('#banner.on').count(),0,'one reward card at a time');
      assert.doesNotMatch(await p.innerText('#toast'),/Loot:/);
      assert.equal(await p.locator('.line').filter({hasText:'Ash found'}).count(),0);
      await clear(layout,!hud);
      await p.evaluate(()=>burstTest.say());
      await p.waitForSelector('#subs .line.in');await p.waitForTimeout(350);
      await clear(layout+' with speech',!hud);
      await controls(layout);

      // Menus and scenes take the card down, hold it, and hand it back.
      await p.tap('#bPhone');
      await card.waitFor({state:'detached'});
      await p.waitForTimeout(3600);
      await p.tap('#ecPause [data-p=resume]');await card.waitFor();
      await p.evaluate(()=>document.body.classList.add('cut'));
      await card.waitFor({state:'detached',timeout:1000});
      await p.waitForTimeout(3600);
      await p.evaluate(()=>document.body.classList.remove('cut'));await card.waitFor();

      // Consecutive warnings: the newest shows at once and the first returns.
      await p.evaluate(()=>burstTest.warn('GATE BREAK'));
      assert.match(await p.innerText('#banner.warn.on'),/GATE BREAK/i);
      assert.equal(await card.count(),0);
      await p.evaluate(()=>burstTest.warn('ENRAGED'));
      assert.match(await p.innerText('#banner.warn.on'),/ENRAGED/i);
      await p.waitForSelector('#banner.warn.on:has-text("GATE BREAK")');
      await card.waitFor();

      await p.setViewportSize({width:height,height:width});
      await p.evaluate(()=>dispatchEvent(new Event('orientationchange')));
      await p.waitForTimeout(900);
      // Check geometry before taking a screenshot. Capturing a frame can
      // cause WebKit to refresh otherwise stale media queries.
      await card.waitFor();
      await clear(layout+' rotated',!hud);
      await controls(layout+' rotated');
      await p.setViewportSize({width,height});
      await p.evaluate(()=>dispatchEvent(new Event('orientationchange')));
      await p.waitForTimeout(900);

      await p.waitForSelector('#banner.on:has-text("GREYJAW")');
      assert.match(await p.innerText('#banner'),/ of .* · .*Pause → Pack/i);
      await p.waitForSelector('#banner.on:has-text("BESTIARY")');
      await p.waitForSelector('#banner.on',{state:'detached'});
      assert.equal(await card.count(),0);

      // Reload in the middle of a burst: awards stay, nothing is left on screen or replayed.
      const awards=()=>p.evaluate(()=>{
        const s=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
        return [s.stats.trinkets.length,s.stats.relics.bag.length,s.stats.rares,s.inv.meat,s.inv.hide];
      });
      const first=await awards();
      assert.deepEqual([first[0],first[2],first[3],first[4]],[1,1,1,2]);
      await kill();
      const saved=await awards();
      assert.deepEqual(saved,[2,first[1]+1,2,2,4]);
      await p.reload();await start();
      assert.deepEqual(await awards(),saved);
      assert.equal(await p.locator('#relicPop.on,#banner.on').count(),0);
      assert.deepEqual(errors,[]);
      console.log(layout,'passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
