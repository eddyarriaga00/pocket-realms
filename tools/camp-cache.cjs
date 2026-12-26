// Run against a disposable WebKit profile. Record canvas allocation on first
// use and check that restoring a different camp invalidates the same tile.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',r=>r.abort());
    await page.route('**/js/game.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:await response.text()+`
        window.testCamp=()=>{
          const original=document.createElement;
          let canvases=0;
          document.createElement=function(tag,...args){
            if(tag==='canvas')canvases++;
            return original.call(this,tag,...args);
          };
          const icons=PIECES.map(({k})=>{
            const before=canvases, url=PIECE_URL[k];
            return [k,url?.startsWith('data:image/'),url===PIECE_URL[k],canvases-before];
          });
          document.createElement=original;
          let reads=0;
          world.tileAt=()=>{reads++;return GRASS};
          const x=P.x=100*T+8, y=P.y=100*T+8;
          const sides=[[x-T,y],[x+T,y],[x,y+T,'door'],[x,y-T,'window']];
          restoreFloor({walls:sides});
          const enclosed=checkIndoor();
          const before=reads;
          for(let i=0;i<100;i++)checkIndoor();
          const repeat=reads-before;
          const noRoof=rooms.length===0;
          mkPiece(x,y,'floor');
          const roof=checkIndoor()&&rooms.length===1;
          P.x+=T;
          const wall=checkIndoor();
          P.x-=T;
          const back=checkIndoor();
          restoreFloor({walls:sides.slice(0,3)});
          const open=checkIndoor();
          mkPiece(x,y-T,'wall');
          const closed=checkIndoor();
          restoreFloor({});
          return {icons,enclosed,repeat,noRoof,roof,wall,back,open,closed,empty:checkIndoor()};
        };`});
    });
    const base=process.argv[2]||'http://127.0.0.1:8203';
    await page.goto(base+'/play.html');
    await page.tap('#start.ready #tapGo');
    await page.selectOption('#storyStart','age13');
    await page.tap('#enter');
    await page.waitForFunction(()=>window.testCamp&&window.__r3?.camera&&!__game.paused,null,{timeout:60000});
    const {icons,...camp}=await page.evaluate(()=>window.testCamp());
    assert.deepEqual(camp,{enclosed:true,repeat:0,noRoof:true,roof:true,wall:false,back:true,open:false,closed:true,empty:false});
    for(const [key,image,cached,count] of icons){
      assert.ok(image&&cached,key);
      if(key!=='remove')assert.equal(count,1,key);
    }
    await page.goto(base+'/archive.html',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('#map')?.width===498);
    assert.deepEqual(errors,[]);
    console.log(icons.length,'icons, repeated shelter checks, floor changes and archive passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
