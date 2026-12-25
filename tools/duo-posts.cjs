const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  p.setDefaultTimeout(35000);
  await p.route('**/js/game.js*',async route=>{
    const res=await route.fetch();
    await route.fulfill({response:res,body:(await res.text()).replace('window.__game = {','window.ringTest={bots,clock,practiceGround,blocked,clearPost,assignRoadPosts,workStep,station,useAction,gpsPlaces,rivals};window.__game = {')});
  });
  await p.goto((process.argv[2]||'http://127.0.0.1:8198')+'/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#forestScene[open] footer button',{timeout:90000});
  await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
  await p.waitForFunction(()=>window.__r3&&!__game.paused);
  const result=await p.evaluate(()=>{
    const {P}=__game,g=ringTest;
    Object.assign(P.stats.lostForest,{age:15,away:true,step:11,defeated:true});
    g.assignRoadPosts();
    if(g.gpsPlaces().filter(o=>o.sub.includes(" · ")).length!==6)throw Error("Missing GPS posts");
    return [...__game.npcs(),...g.bots].map(a=>{
      const post=a.post;
      if(!post)return [a.name,'missing'];
      const {site,route}=post;
      const test={...a};
      let ok=true;
      for(const clock of [{t:.42},{night:true},{t:0}]){
        for(let i=0;i<120;i++){
          g.workStep(test,clock,1/30,false,g.clearPost);
          if(!g.clearPost(test.x,test.y)||Math.hypot(test.x-site.door.x,test.y-site.door.y)<20)ok=false;
        }
      }
      return [a.name,site.id,route.length,ok,!!g.practiceGround(a,P,16,g.blocked)];
    });
  });
  console.log(result);
  for(const id of ['ilsa','bram','pell','mei','nettle','kaji']){
    if(id==='mei')await p.setViewportSize({width:640,height:435});
    await p.evaluate(id=>{
      const n=__game.npcs().find(a=>a.id===id);
      Object.assign(__game.P,{x:n.x,y:n.y+15,iT:90});
    },id);
    await p.waitForTimeout(850);
    assert.deepEqual(await p.evaluate(()=>[ringTest.useAction()?.k,ringTest.useAction()?.np?.id]),['Talk',id]);
    await p.screenshot({path:'/tmp/post-'+id+'.png'});
  }
  assert.equal(result.length,11);
  for(const [name,id,count,ok,ring] of result){
    assert.equal(count,3,name);
    assert.ok(ok,name);
    if(result.findIndex(a=>a[0]===name)<6)assert.ok(ring,name);
  }
  await p.evaluate(()=>{
    __game.P.stats.lostForest.done=true;
    ringTest.assignRoadPosts();
    if([...__game.npcs(),...ringTest.bots].some(a=>a.post))throw Error('Stale workplace after graduation');
  });
  assert.deepEqual(errors,[]);
  console.log('Six traders, five visitors, all Talk prompts and return to the city passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
