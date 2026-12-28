// Menus after the breach (Chapters 4–5, age twelve) stay left of the Duo status strip.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await (process.env.CHROMIUM?chromium:webkit).launch({executablePath:process.env.CHROMIUM||process.env.WEBKIT,
    args:process.env.CHROMIUM?['--use-angle=metal','--ignore-gpu-blocklist']:[]});
  const base=process.env.BASE||'http://127.0.0.1:8203',failures=[];
  // name, width, height, touch, whether the status strip column applies
  const screens=[['duo',640,435,true,true],['duo-tall',435,640,true,true],['duo-small',594,368,true,true],['duo-narrow',382,580,true,true],
    ['phone',390,844,true,false],['phone-wide',844,390,true,false],['desktop',1280,800,false,false]];
  try{
    // name, lostForest overrides, keeps the column, also checks phones
    const journeys=[['story',{},true,true],['held',{away:true},true],['held-arlen',{away:true,step:11},true],['story-arlen',{step:11},true],
      ['age7',{step:0,age:7,awakened:false,rescue:undefined,keepsake:undefined,study:undefined,child:{v:6,intro:1,beat:2,i:0,said:{cricket:'Pip'}}},true],
      ['step6',{away:true,step:6},true],['step12',{away:true,step:12},true],['step13',{step:13,seen:{safeRoad:true,shelter:'raise'}},true],
      ['hardcore',{away:true,mode:'hardcore'},false,true],['classic',null,false]];
    for(const [journey,over,column,phones] of journeys){
      if(process.argv[2]&&!process.argv.slice(2).includes(journey))continue;
      const p=await browser.newPage({viewport:{width:640,height:435},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.on('pageerror',e=>failures.push(journey+' '+e.message));
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(over=>{
        const lostForest=over&&{campaign:true,edition:1,step:7,age:12,mode:'standard',dawn:{intro:1,road:1},seen:{railHome:true,rest:'song'},
          rescue:'bridge',keepsake:'thread',study:'bridge',awakened:true,away:false,storyPlace:{x:440*16,y:220*16,label:'the bend north of the lamp'},...over};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:(over?.step===13?414.5:438)*16,y:(over?.step===13?198.5:224)*16,hp:100,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:over?{lostForest}:{}}));
      },over);
      await p.goto(base+'/play.html?nogate');
      await p.tap('#start.ready #tapGo',{timeout:90000});
      await p.waitForSelector('body.playing',{timeout:90000});
      await p.evaluate(()=>document.fonts.ready);
      if(journey==='step13')await p.waitForFunction(()=>/Room to grow/i.test(document.querySelector('#quest').textContent));
      if(!over){
        await p.keyboard.press('l');
        await p.waitForSelector('#journal.open');
        assert.equal(await p.locator('.duoColumn').count(),0,'Classic');
      }else for(const [screen,width,height,touch,duo] of screens){
        if(!touch||!duo&&!phones)continue;
        await check(p,journey,screen,width,height,duo,column);
      }
      if(journey==='story'){
        // A fine pointer at a Duo-like size must not get the column.
        const desk=await browser.newPage({viewport:{width:640,height:435},serviceWorkers:'block'});
        await desk.setContent('<link rel="stylesheet" href="'+base+'/css/eclipse.css"><div id="journal" class="open duoColumn"></div>',{waitUntil:'load'});
        assert.equal(await desk.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--menu-edge')),'');
        await desk.close();
      }
      await p.close();
    }
    assert.deepEqual(failures,[]);
    console.log('Duo crossing and Arlen menus passed');
  }finally{await browser.close()}

  async function check(p,journey,screen,width,height,duo,column){
    await p.setViewportSize({width,height});
    for(const large of [false,true]){
      await p.evaluate(large=>document.body.classList.toggle('largeText',large),large);
      // Elias's childhood has no private System yet.
      for(const menu of ['pause','guide','system','journal','pets'].filter(m=>journey!=='age7'||m!=='system')){
        await p.tap('#bPhone');
        await p.waitForSelector('#ecPause .epIn');
        let root='#ecPause',close='#ecPause [data-p=resume]';
        if(menu!=='pause'){
          await p.tap('#ecPause [data-p='+(menu==='system'?'eclipse':menu)+']');
          if(menu==='guide')root='.trailHelp',close='.trailHelp [data-p=resume]';
          if(menu==='system')root='#ecPause [data-return-to]',close=root+' [data-p=resume]';
          if(menu==='journal')root='#journal',close='#journal #jClose';
          if(menu==='pets')root='#ecPause .petBook',close=root+' [data-act=close]';
        }
        await p.waitForSelector(root);
        await p.waitForTimeout(450);
        const at=[journey,screen,large?'large':'normal',menu].join(' ');
        const result=await p.evaluate(({root,duo})=>{
          const el=document.querySelector(root),host=el.closest('#ecPause,#journal'),issues=new Set();
          // Without the column, content must still fit the viewport.
          const limit=innerWidth-(duo?72:0);
          const scrollers=[host,...host.querySelectorAll('*')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY));
          for(const d of el.querySelectorAll('details'))d.open=true;
          for(const node of el.querySelectorAll('button,summary,input,textarea,p,h1,h2,h3,h4,small,b,em')){
            if(!node.checkVisibility())continue;
            node.scrollIntoView({block:'nearest'});
            const box=node.getBoundingClientRect(),name=(node.innerText||node.tagName).slice(0,24);
            if(box.left<-.5||box.right>limit+.5)issues.add(name+' x '+Math.round(box.left)+'..'+Math.round(box.right)+' limit '+limit);
            let top=0,bottom=innerHeight;
            for(let a=node.parentElement;a&&host.contains(a);a=a.parentElement){
              const y=getComputedStyle(a).overflowY;
              if(y==='visible')continue;
              const clip=a.getBoundingClientRect();
              top=Math.max(top,clip.top);bottom=Math.min(bottom,clip.bottom);
              if((y==='hidden'||y==='clip')&&a.scrollTop)issues.add(name+' only reachable by script');
            }
            // Text taller than its scroller is read by scrolling; controls must fit whole.
            if(node.matches('button,summary,input,textarea')||box.height<=bottom-top){
              if(box.top<top-1||box.bottom>bottom+1)issues.add(name+' clipped y '+Math.round(box.top)+'..'+Math.round(box.bottom)+' in '+Math.round(top)+'..'+Math.round(bottom));
            }
            if(/hidden|clip/.test(getComputedStyle(node).overflowY)&&node.scrollHeight>node.clientHeight+2)issues.add(name+' text cut off below');
            if(!node.matches('input,textarea')&&node.clientWidth&&node.scrollWidth>node.clientWidth+2)issues.add(name+' text cut off');
            if(node.matches('button,summary')){
              const hit=document.elementFromPoint(box.x+box.width/2,box.y+Math.min(box.height/2,innerHeight-box.y-1));
              if(!node.contains(hit))issues.add(name+' covered');
            }
          }
          for(const s of scrollers){if(s.scrollWidth>s.clientWidth+1)issues.add('sideways scroll '+(s.id||s.className));s.scrollTop=0}
          const padding=parseFloat(getComputedStyle(host).paddingRight);
          return {issues:[...issues],padding,tagged:host.classList.contains('duoColumn')};
        },{root,duo:duo&&column});
        assert.equal(result.tagged,column,at);
        if(result.issues.length)failures.push(at+': '+result.issues.join('; '));
        if(!duo)assert.ok(result.padding<72,at+' padding '+result.padding);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+at.replaceAll(' ','-')+'.png'});
        await p.locator(close).tap();
        // Journal and Pets may return to Pause.
        await p.waitForTimeout(150);
        if(await p.locator('#ecPause [data-p=resume]').isVisible())await p.tap('#ecPause [data-p=resume]');
        await p.waitForFunction(()=>!__game.paused);
      }
    }
  }
})().catch(e=>{console.error(e);process.exitCode=1});
