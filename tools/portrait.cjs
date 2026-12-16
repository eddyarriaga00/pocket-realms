const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:1366,height:768}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
    await p.route('**/game.js*',async r=>{
      const res=await r.fetch();
      await r.fulfill({response:res,body:await res.text()+'\nbeginJourney();window.testControls={readKeys};'});
    });
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
    const f=p.frames().find(frame=>frame.parentFrame());
    await f.click('#tapGo');
    await f.click('#enter');
    await f.waitForFunction(()=>window.testControls);
    await f.evaluate(()=>{
      document.querySelector('#boot').style.display='none';
    });
    const screen=()=>p.locator('iframe').boundingBox();
    let box=await screen();
    assert.ok(Math.abs(box.width-432)<1 && box.height===768);
    await p.keyboard.down('w');
    assert.ok(await f.evaluate(()=>testControls.readKeys()[1]<0));
    await p.keyboard.up('w');
    await p.keyboard.press('p');
    await f.waitForSelector('#phone.open');
    await f.locator('#phHomeBar').click();
    await f.locator('#mini').click();
    await f.waitForSelector('#map.open');
    await p.keyboard.press('m');
    await f.waitForSelector('#map.open',{state:'hidden'});
    await f.evaluate(()=>window.resizeToken=17);
    await p.setViewportSize({width:1536,height:960});
    box=await screen();
    assert.ok(Math.abs(box.width-540)<1);
    assert.equal(await f.evaluate(()=>window.resizeToken),17);
    assert.deepEqual(errors,[]);
    console.log('Portrait viewport, WASD, phone, mouse clicks, map and resize passed');
  }finally{await b.close()}
})();
