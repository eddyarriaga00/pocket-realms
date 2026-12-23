const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage();
  await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
  await p.route('https://**',r=>r.abort());
  await p.goto('http://127.0.0.1:8175/play.html');
  console.log(await p.evaluate(async()=>{
    const T=await import('three'),{streamOutlands}=await import('./js/r3d/outlands.js'),{outposts}=await import('./js/eclipse/outlands.js');
    const s=new T.Scene(),load=streamOutlands(s,()=>0);
    let created=0,deleted=0,peak=0;
    s.addEventListener('childadded',e=>{created++;e.child.addEventListener('dispose',()=>deleted++)});
    for(let pass=0;pass<10;pass++)for(const {name,x,z,ruin} of outposts){
      load(true,x,z,{x,z:z+6});
      const active=s.children.filter(m=>m.name.startsWith(name+' · '));
      if(active.length!==(ruin?1:6))throw Error(name);
      peak=Math.max(peak,s.children.length);
      if(!ruin){
        load(true,x-5,z-10,{x:x-5,z:z-1});
        if(active[0].visible)throw Error('occlusion');
      }
      load(false,x,z,{x,z});
      if(s.children.length||created!==deleted)throw Error('eviction');
    }
    if(!created)throw Error('No stream lifecycle events');return {created,deleted,peak}
  }));
 }finally{await browser.close()}
})();
