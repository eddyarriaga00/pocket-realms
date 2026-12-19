const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
  const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,deviceScaleFactor:3,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(30000);
  const state=()=>p.evaluate(()=>{const {P}=__game;return [P.x,P.y,P.stats.lostForest,P.name,P.inv.wood]});
  const journal=async()=>{await p.tap('#quest');await p.tap('[data-j=story]');await p.tap('[data-forest]')};
 await require('./legacy-slot.cjs')(p);
  await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
  await p.waitForSelector('#start.ready');await p.tap('#tapGo');
  await p.tap('#opening [data-skip]');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
  await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
  await p.waitForFunction(()=>window.__game && JSON.parse(render_game_to_text()).started);
  const before=await state();
  await journal();
  await p.waitForSelector('#forestScene[open]');
  for(let i=0;i<4;i++)await p.tap('#forestScene button');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel?.includes('Eclipse'));
  await p.keyboard.up('w');await p.tap('#bUse');
  for(let i=0;i<3;i++)await p.tap('#forestScene button');
  await journal();
  const [x,y,f,name,wood]=await state();
  assert.ok(f.away);assert.equal(f.step,1);
  assert.deepEqual([x,y,name,wood],[before[0],before[1],before[3],before[4]]);
  await journal();
  const resumed=await state();assert.equal(resumed[2].step,1);assert.equal(resumed[2].away,false);
  await p.waitForTimeout(800);
  await p.screenshot({path:'/tmp/forest-return.png',scale:'css'});
  assert.deepEqual(errors,[]);
  console.log('Existing slot, compact journal entry, lamp, exit, inventory, position and resume passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
