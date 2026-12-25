const watchInsert=require('./insert-helper.cjs');
const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = process.env.CHROMIUM
    ? await chromium.launch({executablePath:process.env.CHROMIUM}) : await webkit.launch({executablePath:process.env.WEBKIT});
  try {
    const p = await browser.newPage({hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('https://**', r => r.abort());
    await p.route('**/js/launch.js', r => r.fulfill({contentType:'text/javascript', body:'export const choice=new Promise(()=>{});'}));
    await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    await p.evaluate(async () => {
      const {forestScene} = await import('./js/eclipse/forest.js');
      const {chapterShot,sceneVisit} = await import('./js/eclipse/director.js');
      document.body.classList.add('r3d');
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      window.startLesson = step => {
        const f = window.story = {publicExam:step===21 && innerWidth!==594,seen:{},dawn:{},edition:1,step,line:step===21?3:1,age:step===21?18:step===15?16:12};
        if (step===21 && sceneVisit(f)!==20) throw Error('Missing family at gate');
        window.__chapterShot = (image,title,index) => chapterShot(f,image,title,index,416,193);
        forestScene(f,()=>window.finished=true,()=>{},step<0?{
          id:step===-4?'snag':step===-3?'shaving':'pear',action:'Try the cut',lines:[[],['slash','The first winter','Try the pear.']]
        }:undefined,1);
        window.finished=false;
      };
      await document.fonts.ready;
    });
    for (const [width,height] of [[382,580],[594,368],[669,867],[951,585],[385,571],[669,951],[951,669]]) {
      await p.setViewportSize({width,height});
      for (const [step,name] of [[-4,'snag'],[-3,'shaving'],[-1,'pear'],[15,'knot'],[21,'seal']]) {
        await p.evaluate(n => startLesson(n),step);
        await p.locator('#forestScene.live footer button').tap({timeout:4000});
        assert.equal(await p.locator('#precisionCut').count(),0);
        assert.equal(await p.evaluate(()=>finished),false);
        await watchInsert(p,0,step===21?(width===594?/Ilsa/:/north register/):step===-4?/yellow stitch/:null);
        assert.equal(await p.evaluate(id=>finished && story.dawn.lessons[id],name),1);
      }
      console.log('passed',width,height);
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
