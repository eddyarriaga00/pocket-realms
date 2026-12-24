const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.supper=age=>{
        const c=P.stats.lostForest.child;
        c.beat=CHILD.findIndex(b=>b.mid==='tea'&&b.age===age);
        childEnter();forestPlace(440.5*T,203.3*T);renderUsePrompt();
      };
      window.savedAge=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.lostForest.child.threadAge;
    `});
  });
  p.setDefaultTimeout(15000);
  await p.goto((process.env.BASE||'http://127.0.0.1:8197')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in',{timeout:90000});await p.tap('.ch-skip');
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'),null,{timeout:60000});
  const age=Number(process.env.AGE||7);
  if(age===12)await p.setViewportSize({width:640,height:435});
  await p.evaluate(age=>supper(age),age);
  await p.locator('#bUse').filter({hasText:age===7?'Go in':'Come in'}).tap();
  for(let i=0;i<2;i++){
    await p.waitForTimeout(900);await p.locator('#forestScene footer button').first().tap();
  }
  await p.waitForSelector('.teaLive');
  console.log('At table',age);
  for(let i=0;i<2;i++){
    await p.evaluate(()=>document.querySelector('.mk-hold').dispatchEvent(new PointerEvent('pointerdown')));
    await p.waitForFunction(i=>__tea.lv[i]>.76,i);
    await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup')));
  }
  const tap=text=>p.getByRole('button',{name:text,exact:true}).tap();
  await tap('Tug the thread');await tap('Tug again');
  await p.waitForTimeout(1300);
  if(age===12)assert.equal(await p.evaluate(()=>savedAge()),undefined);
  await p.waitForFunction(()=>document.querySelector('.cg-foot button')?.textContent==='Once more');
  assert.equal(await p.evaluate(()=>savedAge()),age);
  await p.screenshot({path:'/tmp/thread-'+age+'.png'});
  await tap('Once more');await tap('Continue');
  await p.waitForSelector('#forestScene');
  assert.deepEqual(errors,[]);
  console.log('Two cups, answer, save, repeat and leave passed',age);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
