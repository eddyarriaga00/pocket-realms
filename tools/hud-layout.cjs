// Isolated mobile WebKit. BASE=http://127.0.0.1:8673 node tools/hud-layout.cjs
const {webkit}=require('playwright'), assert=require('node:assert/strict');
const key='pocketrealms.hudLayout.v1',base=process.env.BASE||'http://127.0.0.1:8673';
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const mode of process.argv.length>2?process.argv.slice(2):['story','left','roam']){
      const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const issues=[];
      p.on('pageerror',e=>issues.push(e.message));
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(({mode,key})=>{
        if(localStorage.getItem('pocketrealms.save.v2'))return;
        localStorage.setItem(key,'{"portrait":{"pad":[3,-4]}}');
        localStorage.setItem('pocketrealms.settings',JSON.stringify({lefty:mode==='left',reduceMotion:mode==='left',stickOp:mode==='left'?0:100,ui:mode==='roam'?115:100}));
        const kid=mode!=='roam';
        const lostForest=kid?{campaign:true,edition:1,age:7,step:0,child:{beat:2,i:0,v:6,intro:1,done:false},mode:'standard',done:false,away:false}:
          {campaign:true,edition:1,age:15,step:11,awakened:true,mode:'standard',done:false,away:true};
        const stats={lostForest,festDay:new Date().toDateString(),wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:(kid?437.5:440.5)*16,y:(kid?258.5:214.4)*16,hp:118,maxHp:118,food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.25,inv:{wood:7},stats}));
      },{mode,key});
      const settle=()=>p.waitForTimeout(310);
      const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+mode+'-'+name+'.png'})};
      async function start(){
        await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
        await p.tap('#start.ready #tapGo',{timeout:60000});
        await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused,null,{timeout:60000});
        await p.waitForSelector('#boot',{state:'hidden',timeout:60000});await settle();
      }
      const rect=async selector=>{
        const b=await p.locator(selector).boundingBox();
        assert(b,selector);
        return {x:b.x+b.width/2,y:b.y+b.height/2};
      };
      const near=(a,b)=>assert(Math.hypot(a.x-b.x,a.y-b.y)<2,JSON.stringify({a,b}));
      const read=()=>p.evaluate(k=>localStorage.getItem(k),key);
      const button=a=>'#layoutEditor [data-action='+a+']';
      const piece=id=>'#layoutEditor [data-piece='+id+']';
      const action=async id=>{await p.tap(button(id));await settle()};
      async function edit(){
        await p.tap('#bKit');await p.tap('#bBag');
        await p.tap('#bag [data-tab=system]');await p.tap('[data-view=settings][data-value=controls]');
        await p.tap('[data-hud-layout]');await settle();
        assert(await p.evaluate(()=>__game.paused));
      }
      const close=async()=>{await p.keyboard.press('Escape');await settle();assert(await p.evaluate(()=>!__game.paused))};
      const drag=async(id,to)=>{
        const q=piece(id);
        let from=await rect(q);
        if(!await p.evaluate(({x,y,id})=>document.elementFromPoint(x,y)?.dataset.piece===id,{...from,id}))await action('dock');
        await p.mouse.move(from.x,from.y);await p.mouse.down();await p.mouse.move(to.x,to.y,{steps:6});await p.mouse.up();await settle();
        near(await rect(q),to);
      };
      await start();
      const normal=await rect('#bJump'),old=await read();
      assert.equal(await p.locator('#hud [style*="translate:"]').count(),0);
      await edit();await shot('portrait');
      const initialStick=await rect(piece('pad'));
      assert(initialStick.y>380 && (mode==='left'?initialStick.x>265:initialStick.x<170),JSON.stringify(initialStick));
      const attack=await rect(piece('bAtk'));
      await drag('bJump',attack);
      assert(await p.isDisabled(button('save')));
      await action('cancel');await close();
      near(await rect('#bJump'),normal);assert.equal(await read(),old);
      const stick={x:mode==='left'?112:300,y:268},jump={x:mode==='left'?374:60,y:311};
      await edit();await drag('pad',stick);await drag('bJump',jump);
      await shot('custom');assert(!await p.isDisabled(button('save')));
      await action('save');await close();
      near(await rect('#bJump'),jump);
      const stored=await read();
      assert(JSON.parse(stored)[mode==='left'?'portrait-left':'portrait'].pad);
      await start();
      near(await rect('#bJump'),jump);
      const moved=await p.evaluate(({x,y})=>{
        const target=document.elementFromPoint(x,y);
        const run=(type,dy)=>{
          const e=new Event('touch'+type,{bubbles:true,cancelable:true});
          const t={target,clientX:x,clientY:y+dy,identifier:11};
          Object.assign(e,{changedTouches:[t],touches:type==='end'?[]:[t]});target.dispatchEvent(e);
        };
        run('start',0);run('move',-43);
        const b=document.getElementById('pad').getBoundingClientRect();
        const state={x:b.left+b.width/2,y:b.top+b.height/2,input:__game.G3.input.y,active:document.getElementById('pad').classList.contains('on')};
        run('end',-43);return state;
      },stick);
      assert(moved.active&&moved.input<-.5,JSON.stringify(moved));near(moved,stick);
      await p.setViewportSize({width:640,height:435});await p.waitForTimeout(900);
      await shot('before');const landscape=await rect('#bJump');
      assert.equal(await p.locator('#bJump').evaluate(e=>e.style.translate),'');
      await edit();await shot('landscape');
      const landJump={x:254,y:297};await drag('bJump',landJump);
      await action('save');await close();near(await rect('#bJump'),landJump);
      await edit();await action('reset');await action('save');await close();
      await shot('after');near(await rect('#bJump'),landscape);assert.equal(await read(),stored);
      await p.setViewportSize({width:435,height:640});await p.waitForTimeout(900);near(await rect('#bJump'),jump);
      await edit();await action('reset');await p.keyboard.press('Escape');await settle();await close();
      assert.equal(await read(),stored);near(await rect('#bJump'),jump);
      await edit();await action('reset');await action('save');await close();
      near(await rect('#bJump'),normal);assert.equal(await read(),null);
      assert.deepEqual(issues,[]);
      console.log(mode,'HUD drag, collision, cancel, touch, reload, rotation and reset passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
