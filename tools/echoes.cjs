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
      window.stage=key=>{
        const f=P.stats.lostForest,c=f.child;
        c.beat=CHILD.findIndex(b=>key==='dusk'?b.repel===1:b[key]&&(key!=='repel'||b.repel===2));
        childEnter();renderUsePrompt();
      };
      window.placeAt=(x,z)=>{forestPlace(x*T,z*T);renderUsePrompt()};
      window.atWash=()=>{
        const f=P.stats.lostForest;
        f.child.done=true;f.step=15;f.age=16;f.seasons=true;f.boardBound=true;
        f.dawn={};f.seen={shelter:1,place:1};
        placeAt(414.5,196.5);use(visitAction());
      };
      window.visitAgain=()=>use(visitAction());
      window.attack=()=>{
        CH.glance=0;CH.grace=0;CH.hunter.y=P.y+T*3;CH.hunter.x=P.x;CH.wind=1.25;renderUsePrompt();
      };
      window.lastState=()=>CH;
      window.stored=()=>recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY))).stats.lostForest;
    `});
  });
  p.setDefaultTimeout(15000);
  await p.goto((process.env.BASE||'http://127.0.0.1:8197')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#chronicle.in',{timeout:90000});await require('./read-intro.cjs')(p);
  await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Listen'),null,{timeout:60000});
  const tap=async text=>{
    console.log(text,await p.locator('#bUse').textContent());
    await p.locator('#bUse').filter({hasText:text}).tap({timeout:7000});
  };
  await p.evaluate(()=>{stage('tracking');placeAt(467,207.7)});
  await p.waitForFunction(()=>__r3.scene.getObjectByName('FrostHare')?.visible);
  await p.screenshot({path:'/tmp/hollow5.png'});
  await tap('Watch hare');
  await p.locator('#forestScene footer button').first().tap();
  await p.waitForTimeout(950);
  await p.locator('#forestScene footer button').first().tap();
  await p.waitForFunction(()=>__game.P.stats.lostForest.child.said?.hare==='wait');
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.said.firstTracks),undefined);
  await p.setViewportSize({width:640,height:435});
  await p.evaluate(()=>{stage('leadHome');placeAt(448.3,207.3)});
  await p.waitForFunction(()=>__r3.scene.getObjectByName('FrostHare').position.x<456);
  await p.waitForTimeout(1600);await p.screenshot({path:'/tmp/home5.png'});
  await p.evaluate(()=>stage('dusk'));
  await tap('Throw voice');
  await p.waitForFunction(()=>Number.isFinite(lastState().hunter.echoYaw));
  await p.waitForFunction(()=>__game.P.stats.lostForest.child.said.drewHunter,null,{timeout:35000});
  await p.evaluate(()=>{stage('repel');attack()});
  await tap('Strike echo');
  await p.waitForFunction(()=>lastState().hunter.testing);
  await p.waitForTimeout(175);await p.screenshot({path:'/tmp/hand5.png'});
  await p.waitForFunction(()=>__game.P.stats.lostForest.child.said.stillHand);
  await p.evaluate(()=>{stage('tracking');placeAt(463,203)});
  await tap('Read tracks');
  assert.equal(await p.evaluate(()=>stored().child.said.snagThread),true);
  await p.evaluate(()=>placeAt(468,207));
  await tap('Watch hare');
  await p.locator('#forestScene footer button').last().tap();
  await p.waitForTimeout(950);
  await p.locator('#forestScene footer button').first().tap();
  await p.waitForFunction(()=>__game.P.stats.lostForest.child.said.hare==='wide');
  await p.evaluate(()=>{stage('leadHome');placeAt(448.3,206)});
  await p.waitForFunction(()=>__r3.scene.getObjectByName('FrostHare').position.x<447);
  await p.evaluate(()=>atWash());
  const choose=async labels=>{for(const label of labels)await p.locator('#betweenBells button').filter({hasText:label}).first().tap()};
  await choose(['The step that wakes Leo','Draw the tread','Tie two','Test with']);
  await p.screenshot({path:'/tmp/family5.png'});
  await choose(['Back to the road']);
  await p.evaluate(()=>visitAgain());
  await choose(['One wet sock','The bare toes','The wet heel','The boot by','Back to the road']);
  assert.deepEqual(await p.evaluate(()=>[stored().dawn.visits.stair.errors,stored().dawn.visits.boots.errors,stored().step]),[0,0,15]);
  assert.deepEqual(errors,[]);
  console.log('Hollow first, returning hare, quiet counter and saved family visits passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
