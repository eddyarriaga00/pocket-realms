const browserType=require('playwright')[process.env.WEBKIT?'webkit':'chromium'],assert=require('node:assert/strict');
(async()=>{
 const b=await browserType.launch(process.env.WEBKIT?{}:{executablePath:process.env.CHROMIUM});
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true});
  p.setDefaultTimeout(5000);
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
  await p.goto('http://127.0.0.1:8175/play.html');
  await p.evaluate(async()=>{
    document.querySelector('#boot').style.display='none';
    document.querySelector('#start').style.display='none';
    document.body.classList.add('r3d','scene');
    const {tutorial}=await import('./js/eclipse/tutorials.js');
    window.begin=(id,archive,dispatch="sound")=>tutorial(id,{entry:innerWidth===435?'lamp':'well',child:{said:{door:innerWidth===435?'still':'river'}},signature:innerWidth===435?'name':'moon',seen:{dispatch,archive}},'lamp',()=>window.count++);
    window.count=0;
  });
  let count=0;
  for(const [width,height] of [[320,568],[435,640],[594,368],[951,585]]){
    await p.setViewportSize({width,height});
    for(const [id,seq] of Object.entries({s1:[1,0,2,1],s2:[1,2,2,1],s3:[1,2,2,2,2,2,1],s4:[2,1,0,2],s5:[0,2,1],s6:[1,0,0,0,0,0,0,1],s7:width===435?[0,1,0]:[0,0,1]})){
      await p.evaluate(id=>begin(id),id);
      const btn=p.locator('#forestScene footer button');
      const fits=async()=>assert.ok(await p.locator('#forestScene').evaluate(d=>d.scrollHeight<=d.clientHeight+2&&d.scrollWidth<=d.clientWidth+2),width+id);
      if(width===435)await p.screenshot({path:'/tmp/'+id+'-t.png'});
      await fits();
      if(width===435&&id!=='s5'&&id!=='s7'){
        const r=await p.locator('.evidence svg').boundingBox();
        const taps={s1:[[83,101],[257,101],[170,101]],s2:[[230,110],[230,110]],s3:[[230,100]],s6:[[156,56]],s4:[[170,77],[129,119],[211,119]]};
        for(const [x,y] of taps[id])await p.touchscreen.tap(r.x+x*r.width/340,r.y+y*r.height/210);
        if(id==='s2'||id==='s3'||id==='s6')await btn.nth(1).tap();
      }else for(const k of seq)await btn.nth(k).tap();
      await fits();
      if(id==='s6')await btn.nth(width===435?0:1).tap();
      await fits();
      assert.equal(await btn.count(),1);
      await btn.first().tap();
      assert.equal(await p.evaluate(()=>window.count),++count);
    }
    await p.evaluate(()=>begin('s2'));
    const dial=p.locator('.evidence svg');
    const box=await dial.evaluate(el=>{
      const m=el.getScreenCTM();
      return [m.e+140*m.a,m.f+105*m.d,60*m.a];
    });
    await p.mouse.move(box[0],box[1]);await p.mouse.down();
    await p.mouse.move(box[0]+box[2],box[1],{steps:6});await p.mouse.up();
    assert.equal(await dial.locator('.loose').getAttribute('transform'),'rotate(0 170 105)');
    await p.getByRole('button',{name:'Fit',exact:true}).tap();
    assert.match(await p.locator('#forestScene p').innerText(),width===435?/cottage lamp/:/well/);
    if(width===435)await p.screenshot({path:'/tmp/pin-fit.png'});
    await p.locator('#forestScene footer button').first().tap();
    assert.equal(await p.evaluate(()=>window.count),++count);
    for(const archive of ['cuff','paper']){
      const left=width===435||width===594;
      await p.evaluate(([a,l])=>begin('s1',a,l?'sound':'line'),[archive,left]);
      const btn=p.locator('#forestScene footer button');
      const fits=async()=>assert.ok(await p.locator('#forestScene').evaluate(d=>d.scrollHeight<=d.clientHeight+2&&d.scrollWidth<=d.clientWidth+2));
      for(const i of left?[0,2,1]:[2,0,1])await btn.nth(i).tap();
      await fits();
      if(width===435)await p.screenshot({path:'/tmp/bind-'+archive+'.png'});
      await btn.nth(left?0:1).tap();
      await fits();
      assert.equal(await btn.count(),2);
      assert.equal(await p.evaluate(()=>window.count),count);
      const r=await p.locator('#forestScene svg').boundingBox();
      await p.touchscreen.tap(r.x+r.width*(left?.7:.3),r.y+r.height*.5);
      await fits();
      assert.equal(await btn.first().innerText().then(t=>t.toLowerCase()),'take the book');
      await btn.first().tap();
      assert.equal(await p.evaluate(()=>window.count),++count);
    }
    console.log(width,'passed');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
