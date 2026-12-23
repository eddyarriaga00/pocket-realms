// Exercise travel and scene eviction in mobile Chromium.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    p.setDefaultTimeout(120000);
    await p.route('https://**',r=>r.abort());
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    await p.evaluate(()=>{window.drawNow=__r3.render;__r3.render=()=>{}});
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{step:6,age:12,campaign:true});
      Object.assign(P,{x:440.5*16,y:203*16});
      document.getElementById('mini').click();
    });
    await p.getByRole('button',{name:'Region',exact:true}).tap({timeout:10000});
    await p.evaluate(()=>{
      const c=document.querySelector('#survey canvas'),r=c.getBoundingClientRect();
      c.dispatchEvent(new MouseEvent('click',{clientX:r.x+r.width*(383-282)/216,clientY:r.y+r.height*(226-96)/270}));
    });
    assert.match(await p.locator('#survey h3').innerText(),/Reedbank.*Pinned/);
    const rect=await p.locator('#survey canvas').boundingBox();
    await p.touchscreen.tap(rect.x+rect.width*.16,rect.y+rect.height*.14);
    assert.match(await p.locator('#survey h3').innerText(),/Snowbell.*Pinned/);
    if(process.env.SHOTS)await p.screenshot({path:'/tmp/frontier.jpg'});
    await p.locator('#survey footer button').tap();
    for(const [x,z,name,count] of [[383,226,'Reedbank',6],[395,182,'Ash Lodge',1],[443,344,'Kiln End',6],[440,203,'home',0]]){
      const result=await p.evaluate(([x,z,name])=>{
        const {P}=__game;
        Object.assign(P,{x:x*16,y:z*16});
        __r3.cam.yaw=0;drawNow();
        const visible=__r3.scene.children.filter(o=>o.name.startsWith(name+' · '));
        return [visible.length,__r3.scene.children.some(o=>o.name.startsWith('Kiln End · '))];
      },[x,z,name]);
      console.log(name,result);
      if(process.env.SHOTS&&count)await p.screenshot({path:'/tmp/'+name+'.jpg'});
      assert.equal(result[0],count);assert.equal(result[1],name==='Kiln End');
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
