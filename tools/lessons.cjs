const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(4500);
    await p.route('https://**',r=>r.abort());
    await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await p.goto('http://127.0.0.1:8175/play.html');
    await p.evaluate(async()=>{
      const {GAMES}=await import('./js/eclipse/childhood.js');
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      document.body.classList.add('r3d');
      window.lesson=(name,gentle=false)=>GAMES[name]({sfx:()=>{},gentle},()=>window.finished++);
      window.finished=0;
    });
    const snap=async name=>{
      const card=p.locator('.cg-card');
      if(process.env.SHOTS)await card.screenshot({path:'/tmp/'+name+'.png'});
      assert.ok(await card.evaluate(c=>c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1),name);
    };
    for(const [width,height] of [[435,640],[382,580],[594,368],[320,568],[951,585]]){
      await p.setViewportSize({width,height});
      await p.evaluate(()=>lesson('map'));
      await snap('board'+width);
      await p.tap('.cg-foot button');
      await snap('bridges'+width);
      await p.evaluate(()=>lesson('anatomy'));
      await snap('arm'+width);
      const tap=i=>p.locator(width===435?'.spots g':'.cg-foot button').nth(i).tap();
      await tap(1);
      await tap(2);
      await tap(0);
      for(let q=0;q<3;q++){
        await snap('done'+q+'-'+width);
        await p.tap('.cg-foot button');
        if(q<2){
          await snap('plate'+q+'-'+width);
          await tap(0);await tap(1);
        }
      }
      assert.equal(await p.locator('#childGame').count(),0);
      await p.evaluate(()=>lesson('measure'));
      await snap('meadow'+width);
      const cord=async x=>p.evaluate(x=>{
        const svg=document.querySelector('.cord');
        const pt=new DOMPoint(x,106).matrixTransform(svg.getScreenCTM());
        return [pt.x,pt.y];
      },x);
      await p.touchscreen.tap(...await cord(35));
      assert.equal(await p.locator('.peg.tied').count(),0);
      let start=30;
      for(const x of [112,194,276]){
        await p.mouse.move(...await cord(start));
        await p.mouse.down();
        await p.mouse.move(...await cord(x),{steps:3});
        await p.mouse.up();
        assert.equal(await p.locator('.peg.tied').count(),(x-30)/82);
        start=x;
      }
      await snap('knots'+width);
      await p.tap('.cg-foot button');
      await p.evaluate(()=>lesson('measure',true));
      for(let i=0;i<4;i++)await p.tap('.cg-foot button');
      assert.equal(await p.locator('#childGame').count(),0);
    }
    await p.evaluate(()=>lesson('measure'));
    for(const x of [112,194,276]){
      await p.waitForFunction(goal=>{
        const bead=document.querySelector('.bobbin');
        if(Math.abs(bead.transform.baseVal.getItem(0).matrix.e-goal)>8)return false;
        document.querySelector('.cg-foot button').click();
        return true;
      },x);
    }
    await p.tap('.cg-foot button');
    assert.equal(await p.evaluate(()=>window.finished),16);
    console.log('Five touch layouts, incorrect answers, wrist first and all three plates, cord dragging and gentle mode passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
