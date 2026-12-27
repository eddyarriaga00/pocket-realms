// The right-hand status strip in the Duo capture starts near x=364 at 435px.
// Recheck at multiple scroll offsets even when WebKit reports zero insets.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const base=process.env.BASE||'http://127.0.0.1:8203';
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:435,height:640},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const key='pocketrealms.save.v2';
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Shibu',x:300,y:400,lvl:6,inv:{},look:{avatar:1},stats:{lostForest:{campaign:true,step:2,age:12}}}));
      window.initial=localStorage.getItem(key);
    });
    await p.goto(base+'/play.html?nogate',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#start.ready #tapGo');
    await p.evaluate(()=>document.fonts.ready);
    const menus=[
      ['','#landing',''],
      ['#bHelp','#helpPop','[data-back]'],
      ['#bSaves','#saves','[data-back]'],
      ['#landing [data-options=news]','#options','header button'],
      ['#landing [data-options=access]','#options','header button'],
      ['#pocketLogin','#pocketAccount','.dismiss'],
      ['#editLook','#creator','#pickBack']
    ];
    for(const [open,id,close] of menus){
      if(open)await p.tap(open);
      await p.waitForSelector(id);
      if(process.env.LARGE)await p.evaluate(()=>document.body.classList.add('largeText'));
      if(id==='#helpPop')await p.locator('#helpPop details').evaluateAll(rows=>rows.forEach(row=>row.open=true));
      if(id==='#saves')await p.tap('#saves details:not([hidden]) summary');
      if(id==='#options')await p.waitForSelector('#options article :is(summary,label)');
      if(id==='#pocketAccount')await p.waitForSelector('#pocketAccount .providers button:enabled:visible');
      for(const [width,height,guard] of [[435,640,72],[640,435,72],[382,580,62],[594,368,68],[669,951,80],[951,669,80],[435,585,72]]){
        await p.setViewportSize({width,height});
        await p.waitForTimeout(135);
        const issues=await p.evaluate(({id,guard})=>{
          const root=document.querySelector(id),scroll=root.querySelector('article')||root;
          const out=new Set(),limit=innerWidth-guard;
          if(scroll.scrollWidth>scroll.clientWidth+1)out.add('horizontal overflow');
          for(const top of [0,52,scroll.scrollHeight]){
            scroll.scrollTop=top;
            for(const el of root.querySelectorAll('button,summary,select,input,label,textarea,p,h1,h2,td,small,strong,a,b')){
              const box=el.getBoundingClientRect();
              if(!box.width||el.matches('[aria-hidden=true],details:not([open]) > :not(summary)')||box.top>innerHeight||box.bottom<0)continue;
              if(id==='#landing'&&el.matches('header small'))continue;
              if(box.left<-.5||box.right>innerWidth+.5||(box.top<230&&box.right>limit+.5))
                out.add((el.id||el.tagName)+' '+Math.round(box.right)+' > '+limit);
              if(el.clientWidth&&!el.matches("textarea,[data-hero]")&&el.scrollWidth>el.clientWidth+2)out.add('overflow '+(el.id||el.innerText.slice(0,20))+' '+el.clientWidth+' vs '+el.scrollWidth);
            }
          }
          scroll.scrollTop=0;
          return [...out];
        },{id,guard});
        if(issues.length)errors.push([open,width,issues]);
        if(process.env.SHOTS&&[435,640].includes(width)&&height!==585){
          await p.screenshot({path:process.env.SHOTS+'/'+(open.includes('access')?'access':id.slice(1))+width+'.jpg'});
        }
      }
      if(close)await p.tap(id+' '+close);
    }
    assert.ok(await p.evaluate(()=>localStorage.getItem('pocketrealms.save.v2')===window.initial));
    assert.deepEqual(errors,[]);
    console.log('Duo menu edges, scrolling, rotation and save preservation passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
