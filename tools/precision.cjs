const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = process.env.CHROMIUM
    ? await chromium.launch({executablePath:process.env.CHROMIUM}) : await webkit.launch();
  try {
    const p = await browser.newPage({hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('https://**', r => r.abort());
    await p.route('**/js/launch.js', r => r.fulfill({contentType:'text/javascript', body:'export const choice=new Promise(()=>{});'}));
    await p.goto('http://127.0.0.1:8175/play.html');
    await p.evaluate(async () => {
      const {forestScene} = await import('./js/eclipse/forest.js');
      const {chapterShot,sceneVisit} = await import('./js/eclipse/director.js');
      document.body.classList.add('r3d');
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      window.startLesson = step => {
        const f = window.story = {publicExam:step===21 && innerWidth!==594,seen:{},dawn:{},edition:1,step,line:step===21?3:1,age:step===21?18:step===15?16:12};
        if(step===-2){f.line=0;f.response='search';f.signalled=true}
        if (step===21 && sceneVisit(f)!==20) throw Error('Missing family at gate');
        window.__chapterShot = (image,title,index) => chapterShot(f,image,title,index,416,193);
        forestScene(f,()=>window.finished=true,()=>{},step===-2?{
          id:'farewell',lines:[['escape','Birches',''],['breach','Elias',''],['cairn','Dawn','']],action:'Run'
        }:step<0?{
          id:step===-4?'snag':step===-3?'shaving':'pear',action:'Try the cut',lines:[[],['slash','The first winter','Try the pear.']]
        }:undefined,1);
        window.finished=false;
      };
      await document.fonts.ready;
    });
    for (const [width,height] of [[382,580],[594,368],[669,867],[951,585],[385,571],[669,951],[951,669]]) {
      await p.setViewportSize({width,height});
      for (const [step,name,target] of [[-4,'snag',61],[-3,'shaving',53],[-2,'limb',57],[-1,'pear',36],[15,'knot',69],[21,'seal',48]]) {
        await p.evaluate(n => startLesson(n),step);
        await p.locator('#forestScene.live footer button').tap({timeout:4000});
        const panel=p.locator('#precisionCut');
        const button=panel.locator('button');
        await button.tap({timeout:4000});
        assert.equal(await panel.evaluate(d=>d.classList.contains('clean')),false);
        if (step===15) {
          const point=await panel.locator('.target').evaluate(g=>{
            const p=new DOMPoint(0,0).matrixTransform(g.getScreenCTM());
            return [p.x,p.y];
          });
          await p.touchscreen.tap(...point);
        } else await panel.locator('input').fill(String(target));
        await button.tap();
        assert.ok(await panel.evaluate(d=>d.classList.contains('clean')));
        assert.ok(await panel.evaluate(d=>d.scrollHeight<=d.clientHeight+2 && d.scrollWidth<=d.clientWidth+2 &&
          d.querySelector('button').getBoundingClientRect().height>=44),name+' overflow '+width);
        if(step===21)assert.match(await panel.innerText(),width===594?/Ilsa/:/north register/);
        if(step===-4)assert.match(await panel.innerText(),/yellow stitch/);
        if (process.env.SHOTS && width===382) await p.screenshot({path:'/tmp/'+name+'.png'});
        await button.tap();
        if(step===-2){
          await p.locator('#forestScene footer button').tap();
          assert.match(await p.locator('#forestScene p').innerText(),/Amelia/);
          await p.locator('#forestScene footer button').tap();
        }
        assert.equal(await p.evaluate(id=>finished && story.dawn.lessons[id],name),2);
      }
      console.log('passed',width,height);
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
