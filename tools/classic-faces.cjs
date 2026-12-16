const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try {
    const p=await browser.newPage({viewport:{width:390,height:640},isMobile:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const base=process.argv[2]||'http://127.0.0.1:8175';
    await p.goto(base+'/tools/char3d.html?cx=1.25&tx=1.25&cy=1.55&ty=1.55&cz=1.15&ry=.06');
    await p.waitForFunction(()=>window.__ready);
    const results=await p.evaluate(async()=>{
      const {animate}=await import('/js/r3d/character.js');
      const materials=new Set();
      return __chars.map((ch,index)=>{
        const hz=[30,60,120,30,60][index];
        const rest=ch.restMouth;
        let open=0,paused=0;
        for(let i=0;i<2*hz;i++){
          animate(ch,1/hz,{talk:true});
          if(ch.mouth.material===rest)paused++;
          else {open++;materials.add(ch.mouth.material);}
        }
        for(let i=0;i<hz;i++)animate(ch,1/hz,{});
        const restored=ch.mouth.material===rest && ch.mouth.scale.y===.035;
        for(let i=0;i<hz;i++){
          animate(ch,1/hz,{talk:true,gentle:true});
          if(ch.mouth.material!==rest)throw Error('Unexpected motion in gentle mode');
        }
        return {hz,open,paused,restored,materials:materials.size};
      });
    });
    console.log(results);
    for(const r of results)assert.ok(r.restored && r.open>0 && r.paused>0 && r.materials===1);
    await p.waitForFunction(()=>__chars[3].speech>.5);
    await p.screenshot({path:'/tmp/classic-speaker.png'});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
