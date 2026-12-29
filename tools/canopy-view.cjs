// Isolated mobile WebKit playthrough. Observe the submitted instances rather
// than assuming that an active cell means its trees were rendered.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');

function inspectTrees(){
  const trees=new Map(),point=new T.Vector3();
  for(const [name,g] of Object.entries(NAT)){
    if(!/^(pine|oak|blossom|willow|maple|birch|charred)/.test(name))continue;
    for(const level of g.lod||[g.s]){
      const count=level.shown??level.count;
      for(let i=0;i<count;i++){
        point.fromArray(level.instanceMatrix.array,16*i+12);
        point.y+=3;
        trees.set(point.x+','+point.z,point.clone());
      }
    }
  }
  return trees;
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',r=>r.abort());
    await page.route('**/world3d.js*',async route=>{
      const res=await route.fetch();
      const body=(await res.text()).replace('api.scene = scene;',
        'api.scene = scene;api.inspectTrees='+inspectTrees.toString()+';api.aim=yaw=>{cam.yaw=yaw;cam.yawTo=null;cam.pitch=.17;cam.pitchTo=null};');
      await route.fulfill({response:res,body});
    });
    await page.route('**/game.js*',async route=>{
      const res=await route.fetch();
      await route.fulfill({response:res,body:(await res.text())+'\nwindow.visit={P,SET};'});
    });
    await page.addInitScript(()=>{
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Ren',x:440.5*16,y:231*16,
        floor:1,t:.33,day:1,hp:67,maxHp:100,food:92,warm:50,lvl:4,inv:{wood:7},stats:{lostForest:{
          campaign:true,edition:1,age:7,step:0,mode:'standard',seen:{},away:true,sky:{season:'Autumn',t:.33,days:0}}}}));
    });
    await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html?nogate');
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('body.playing #boot.out',{state:'attached'});
    await page.waitForFunction(()=>window.__r3?.scene.getObjectByName('Last crossing')&&__r3.inspectTrees().size);
    for(const [width,height] of [[435,640],[640,435]]){
      await page.setViewportSize({width,height});
      const report=await page.evaluate(async()=>{
        const {P,SET}=visit,{scene,camera,inspectTrees,aim}=__r3;
        const tick=()=>new Promise(r=>requestAnimationFrame(r));
        function shown(name){
          for(let o=scene.getObjectByName(name);o;o=o.parent){
            if(!o.visible)return false;
            if(o===scene)return true;
          }
          return false;
        }
        const gaps=[],crossings=[];
        let checked=0;
        for(const view of [32,46,64]){
          SET.view=view;
          let previous;
          for(let i=0;i<70;i++){
            Object.assign(P,{x:441*16,y:(226+i*.5)*16,vx:0,vy:0});
            aim(0);
            await tick();
            const trees=inspectTrees();
            if(i>5)for(const [id,point] of previous){
              const depth=-point.clone().applyMatrix4(camera.matrixWorldInverse).z;
              if(depth<8||depth>scene.fog.far-2)continue;
              point.project(camera);
              if(Math.abs(point.x)>.92||Math.abs(point.y)>.92)continue;
              checked++;
              if(!trees.has(id))gaps.push({view,i,id,depth});
            }
            previous=trees;
          }
        }
        for(const done of [false,true])for(const broken of [false,true]){
          Object.assign(P.stats.lostForest,{done,rescue:broken?'bridge':undefined});
          for(let i=0;i<=20;i++){
            P.x=440.5*16;P.y=(229-i*.5)*16;
            aim(i*Math.PI/10);
            await tick();await tick();
            if(shown('Last crossing')===broken||shown('Old slate steps')!==broken)
              crossings.push({done,broken,i});
          }
        }
        Object.assign(P.stats.lostForest,{done:false,rescue:undefined});
        return {checked,gaps:gaps.slice(0,4),crossings:crossings.slice(0,4)};
      });
      console.log(width,report);
      assert.ok(report.checked>100);
      assert.deepEqual(report.gaps,[]);
      assert.deepEqual(report.crossings,[]);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
