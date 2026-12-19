// Sample the real CSS animation without racing the game's announcement queue.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try {
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await p.route('**/*',r=>r.request().resourceType()==='script'?r.abort():r.continue());
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    for(const [width,height] of [[320,568],[390,844]]){
      await p.setViewportSize({width,height});
      const samples=await p.evaluate(async()=>{
        document.body.className='r3d';
        const card=document.querySelector('#banner'), title=card.querySelector('b'), toast=document.querySelector('#toast');
        card.className='';
        void card.offsetHeight;
        card.querySelector('small').textContent='THE LONG DIVE · CHAPTER 1';
        title.textContent='FORTY DAYS LATE';
        card.querySelector('span').textContent='Defeat 3 static slimes';
        toast.textContent='Quest accepted';
        toast.className=card.className='on';
        const anim=title.getAnimations()[0];
        anim.pause();
        await document.fonts.ready;
        return [0,80,180,300,490].map(ms=>{
          anim.currentTime=ms;
          return [card.offsetHeight,toast.offsetTop,title.offsetHeight];
        });
      });
      console.log(width,samples);
      assert.ok(samples[0][0]>0 && samples[0][2]>0);
      for(const sample of samples)assert.deepEqual(sample,samples[0]);
      const duration=await p.evaluate(()=>{
        document.body.classList.add('reduceMotion');
        return getComputedStyle(document.querySelector('#banner b')).animationDuration;
      });
      assert.ok(parseFloat(duration)<=.001);
    }
  }finally{await browser.close()}
})();
