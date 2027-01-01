// The game input layer can swallow movement before it reaches workRun.
// Play through the bridge with real controls, using only an isolated save.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const lineWait=require('./line-wait.cjs');

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await p.route('https://**',r=>r.abort());
    await p.addInitScript(()=>{
      if(localStorage.getItem('pocketrealms.save.v2'))return;
      const child={beat:15,i:2,v:6,intro:1,cut7:1,said:{cricket:'Pip'}};
      const lostForest={child,campaign:true,edition:1,mode:'standard',age:7,step:0};
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({
        v:3,wv:3,name:'Aster',x:440.5*16,y:223.67*16,hp:88,maxHp:100,food:90,warm:100,
        inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}
      }));
    });
    const state=()=>p.evaluate(()=>{
      const c=__game.P.stats.lostForest.child;
      return [c.beat,c.i??0,c.said.cricket]; // childNext clears the previous repair index.
    });
    async function enter(){
      await p.locator('#start.ready #tapGo').tap();
      await p.waitForSelector('#boot',{state:'hidden'});
      await p.waitForFunction(()=>window.__r3?.heroReady());
      await p.evaluate(()=>{Object.assign(__game.P,{x:440.5*16,y:223.67*16,swim:false,jT:0,jz:0,pk:null})});
    }
    async function knock(){
      await p.waitForFunction(()=>document.querySelector('#bUse')?.textContent.includes('Mend'));
      assert.deepEqual(await state(),[15,2,'Pip']);
      await p.tap('#bUse');
      await p.tap('#handWork');
      await p.waitForFunction(()=>__game.G3.storyCam?.id==='hands-knock-pin');
      const buttons=await p.locator('#workStage button').evaluateAll(nodes=>nodes.map(n=>{
        const r=n.getBoundingClientRect();
        return {x:r.x,right:r.right,top:r.top,bottom:r.bottom,fits:n.scrollWidth<=n.clientWidth+1};
      }));
      assert.equal(buttons.length,3);
      const {width,height}=p.viewportSize();
      for(const [i,r] of buttons.entries()){
        assert.ok(r.fits&&r.top>=0&&r.bottom<=height&&r.right<=width&&r.x>=(buttons[i-1]?.right??0));
      }
    }
    await p.goto(new URL('play.html',process.env.BASE||'http://127.0.0.1:8175/').href);
    await enter();
    await knock();
    await p.tap('#handBack');
    await p.waitForSelector('#workStage',{state:'detached'});
    await p.setViewportSize({width:640,height:435});
    await knock();
    await p.keyboard.press('w');
    await p.waitForSelector('#workStage',{state:'detached'});
    await knock();
    await p.reload();
    await enter();
    await knock();
    await lineWait(p,'#handSkip',async()=>[await state(),await p.locator('#handSkip').count()]);
    await p.tap('#handSkip');
    await p.waitForFunction(()=>__game.G3.storyCam?.id==='chase'&&__game.P.stats.lostForest.child.beat===16);
    assert.deepEqual(await state(),[16,0,'Pip']);
    assert.deepEqual(errors,[]);
    console.log('Bridge Back, movement, re-entry, reload, Skip and both layouts passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
