// Seed only isolated browser storage. Probe the real simulation and shop rather
// than relying on the fact that a control happens to be hidden by mobile CSS.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const key='pocketrealms.save.v2';
const systems=['RACE','MONO','HEIST','HOOPS','WHEEL','GOLF','SKATE','CAB','WORK','WANTED','SUB'];

async function run(browser,kind){
  const classic=kind==='classic',term=kind==='term';
  const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',
    viewport:term?{width:435,height:640}:{width:640,height:435}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.route('**/game.js*',async r=>{
    const res=await r.fetch();
    const code=(await res.text()).replace(new RegExp('\\b('+systems.join('|')+'|FAUNA)\\.tick\\(','g'),'countTick("$1",$1,');
    await r.fulfill({response:res,body:code+`
      function countTick(name,sys,...args){
        const t=window.calls??={};
        t[name]=(t[name]||0)+1;
        return sys.tick(...args);
      }
      window.boundary={
        check(){
          const q=questById.get('k1'),stock=id=>Object.keys(traderStock(npcs.find(n=>n.id===id)));
          return {calls:window.calls,weapon:WS(),pins:collectPins().map(x=>x[0]),
            credits:nqProg(q),goal:q.goal,kaji:stock('kaji'),mei:stock('mei'),
            echoPin:!!markOf()?.echo,chat:availableApp('lobby'),classic:!G3.eclipseTerrain,board:!!$('#bBoard').getClientRects().length};
        },
        mapHistory(){
          const marks=P.stats.marks,old=marks[FLOOR];
          const visible=(label,field=false)=>{
            marks[FLOOR]={x:44,y:33,label,field};
            return markOf()?.label||null;
          };
          try{return [visible('Hotel'),visible('Bus stop'),visible('Your car'),visible('Bram'),visible('Hotel',true)]}
          finally{marks[FLOOR]=old}
        },
        visit(shop){const n=npcs.find(n=>n.id==='kaji');P.x=n.x;P.y=n.y+16;openTalk(n,shop)},
        board(){openJobs({x:P.x,y:P.y})},
        chapter(){return [actHeading(10),actHeading(10,true),actHeading(50),questById.get('s50').sys]},
        finishWork(){
          fires.push({x:P.x,y:P.y,fuel:80});
          try{craft('roastmeat')}finally{fires.pop()}
          save(true);
        },
        save(){save(true)}
      };`});
  });
  await p.addInitScript(({kind,key})=>{
    if(localStorage.getItem(key))return;
    const stats={festDay:new Date().toDateString(),radioChanges:5,cooked:9,
      echoTracking:true,marks:{1:{x:44,y:33,label:'Echo · Pell',echo:true}},
      wep:{own:['fist','blade','pistol'],cur:'pistol',mag:{pistol:6},res:{pistol:21}},
      nq:{on:{s2:{base:0},k1:{base:"4",heard:{bram:1}}},done:{s1:1}}};
    if(kind!=='classic')stats.lostForest={campaign:true,edition:1,done:true,college:true,step:21,age:18,entry:'lamp',
      mode:kind==='hardcore'?'hardcore':'standard',runId:'test',seen:{dispatch:'sound'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Aster',x:2824,y:3020,hp:100,maxHp:100,
      food:80,warm:80,lvl:8,xp:12,day:4,t:.3,inv:{wood:7,coin:50,meat:1},stats}));
    localStorage.setItem('pocketrealms.phrecent','["ride","work","notes","race"]');
  },{kind,key});
  async function start(){
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.camera && !__game.paused && window.calls?.FAUNA>=15,null,{timeout:50000});
    const d=await p.evaluate(()=>boundary.check());
    for(const name of systems)assert.equal(!!d.calls[name],classic,kind+' '+name);
    assert.equal(d.classic,classic);
    assert.equal(d.chat,classic);
    assert.deepEqual(await p.evaluate(()=>boundary.mapHistory()),[
      classic?'Hotel':null,classic?'Bus stop':null,classic?'Your car':null,'Bram','Hotel'
    ]);
    assert.equal(d.kaji.includes('wep:pistol'),classic);
    assert.equal(d.weapon.cur==='pistol',classic);
    assert.ok(d.weapon.own.includes('pistol'));
    assert.equal(d.weapon.mag.pistol,6);
    assert.equal(d.weapon.res.pistol,21);
    assert.ok(d.mei.includes('pet:cat'));
    if(!classic){
      assert.equal(d.board,false);
      assert.equal(d.echoPin,false);
      assert.ok(d.kaji.includes('iron'));
      assert.match(d.goal,/Cook portions/);
      assert.ok(!d.pins.some(id=>['atm','tune','car','metro','van','heli','scrap'].includes(id)));
    }
    return d.credits;
  }
  await p.goto(base+'/play.html'+(classic?'?nodive':''),{waitUntil:'domcontentloaded'});
  assert.equal(await start(),2);
  if(!classic){
    await p.tap('#bPhone');
    await p.waitForSelector('#phone.open');
    if(process.env.SHOTS){await p.waitForTimeout(950);await p.screenshot({path:process.env.SHOTS+(term?'/satchel.png':'/wide.png')})}
    assert.match(await p.innerText('#phWid'),/Aetheris and the coast/);
    assert.ok(await p.locator('#phWid .wq b').evaluate(b=>b.scrollWidth<=b.clientWidth && b.scrollHeight<=b.clientHeight));
    assert.doesNotMatch(await p.innerText('#phone'),/Garage|Public Chat|Race|\$\d/);
    assert.equal(await p.locator('#phNow [data-go=notes]').count(),1);
  }
  if(term){
    await p.tap('#phone [data-app=notes]');
    await p.waitForSelector('#journal.open');
    assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.phrecent')),'["ride","work","notes","race"]');
    await p.evaluate(()=>boundary.save());
    await p.setViewportSize({width:640,height:435});
    await p.reload({waitUntil:'domcontentloaded'});
    assert.equal(await start(),2);
    await p.evaluate(()=>boundary.visit(true));
    if(process.env.SHOTS){await p.waitForTimeout(950);await p.screenshot({path:process.env.SHOTS+'/shop.png'})}
    await p.tap('#talk [data-buy=iron]');
    await p.tap('#talk [data-talk=bye]');
    await p.evaluate(()=>boundary.finishWork());
    await p.reload({waitUntil:'domcontentloaded'});
    assert.equal(await start(),3);
    const slot=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    assert.equal(slot.stats.radioChanges,5);
    assert.equal(slot.inv.iron,1);
    assert.equal(slot.inv.meat||0,0);
    assert.ok(slot.inv.cooked>=1);
    assert.equal(slot.stats.cooked,10);
    assert.equal(slot.stats.nq.on.k1.heard.bram,1);
    assert.equal(slot.stats.lostForest.entry,'lamp');
    await p.evaluate(()=>boundary.visit(false));
    await p.tap('#talk [data-talk=done]');
    await p.waitForFunction(()=>__game.P.stats.nq.done.k1);
    await p.evaluate(()=>boundary.save());
    const reward=await p.evaluate(()=>[__game.P.inv.coin,__game.P.inv.tonic,__game.P.xp]);
    assert.equal(reward[0],slot.inv.coin+11);
    assert.equal(reward[1],(slot.inv.tonic||0)+1);
    await p.reload({waitUntil:'domcontentloaded'});
    assert.equal(await start(),0);
    assert.deepEqual(await p.evaluate(()=>[__game.P.inv.coin,__game.P.inv.tonic,__game.P.xp]),reward);
    await p.evaluate(()=>boundary.board());
    const board=await p.innerText('#jobbox');
    assert.match(board,/60 mon/);
    assert.doesNotMatch(board,/agency|\$[0-9]/i);
  }
  const [heading,[complete,detail],ending,last]=await p.evaluate(()=>boundary.chapter());
  assert.equal(heading,classic?'Act I · Waking in Aozora':'Act I · Aetheris');
  assert.equal(complete,'ACT I COMPLETE');
  assert.match(detail,/the Unwritten/);
  assert.equal(ending,'Act V · The Gate That Opens Inward');
  assert.equal(last,classic?'The Long Dive is complete.':'Eclipse is complete.');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(kind,'simulation, inventory, requests and merchants passed');
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{for(const kind of ['term','hardcore','classic'])await run(browser,kind)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
