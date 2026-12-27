// Real run, supper, reload and wolf on throwaway synthetic slots.
// WebKit (or CHROMIUM=path) against a local static server: BASE=http://127.0.0.1:8203 node tools/night-carry.cjs
const playwright=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const base=process.env.BASE||'http://127.0.0.1:8203';
  const supper=CHILD.findIndex(b=>b.key==='lastSupper');
  const flight=CHILD.findIndex(b=>b.hunter&&!b.noBaby);
  const browser=await (process.env.CHROMIUM?playwright.chromium.launch({executablePath:process.env.CHROMIUM,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']}):
    playwright.webkit.launch({executablePath:process.env.WEBKIT}));
  async function open(lostForest,at){
    const page=await browser.newPage({viewport:lostForest.child.said?.carry==='quiet'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.setDefaultTimeout(45000);
    page.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)});
    page.on('console',m=>{if(/frame failed|save could not/i.test(m.text()))errors.push(m.text());
      if(process.env.DEBUG_PAGE&&m.type()==='error')console.log(m.text())});
    await page.route('https://**',r=>r.abort());
    await page.addInitScript(({lostForest,at})=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
        hp:100,maxHp:100,food:90,warm:100,inv:{},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
    },{lostForest,at});
    await page.goto(base+'/play.html');
    await enter(page);
    return {page,errors};
  }
  async function enter(page){
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('#boot',{state:'hidden'});
  }
  const forest=page=>page.evaluate(()=>__game.P.stats.lostForest);
  const text=(page,part)=>page.waitForFunction(t=>document.querySelector('#forestScene')?.textContent.includes(t),part);
  const child=(beat,extra)=>({campaign:true,edition:1,mode:'standard',step:0,age:CHILD[beat].age,
    child:{beat,v:6,intro:1,cut7:1,i:0,...extra}});
  try{
    // The bell, thrown on the real button, is remembered at the door.
    for(const [throwIt,mode] of [[true,'standard'],[false,'standard'],[true,'hardcore']]){
      const b=CHILD[flight];
      const {page,errors}=await open({...child(flight,{}),mode},b.at);
      await page.locator('#bUse:has-text("Throw voice")').waitFor();
      if(throwIt){
        await page.locator('#bUse:has-text("Throw voice")').tap();
        await page.waitForTimeout(200);
      }
      // Walk the checkpoints by moving the player, then open the door.
      for(const [i,[x,y]] of [...b.cps.slice(1),b.to].entries()){
        if(i===1&&throwIt){
          await page.waitForFunction(()=>__game.P.stats.lostForest.child.chase===1);
          await page.reload();await enter(page);
          await page.locator('#bUse:has-text("Throw voice")').waitFor();
        }
        await page.evaluate(([x,y])=>Object.assign(__game.P,{x:x*16,y:y*16,vx:0,vy:0}),[x,y]);
        await page.waitForTimeout(400);
      }
      await page.waitForSelector('#forestScene');
      const c=(await forest(page)).child;
      assert.equal(c.said?.carry,mode==='hardcore'?undefined:throwIt?'bell':'quiet');assert.equal(c.carry,undefined);
      assert.deepEqual(errors,[]);await page.close();
      console.log('Carried home',mode,c.said?.carry);
    }
    // Supper: recorded memories are told and survive a reload; absent ones add no page.
    for(const [said,mode='standard'] of [[{carry:'bell',door:'still'}],[{carry:'quiet',door:'river'}],[{}],[{carry:'bell',door:'still'},'hardcore']]){
      const told=said.carry&&mode!=='hardcore';
      const b=CHILD[supper];
      const {page,errors}=await open({...child(supper,{said,dialogue:{beat:supper,part:'question',line:b.lines.length-1}}),mode},b.to);
      const stool=said.carry==='quiet';
      await page.locator('#forestScene.choice footer button').nth(stool?1:0).tap();
      await text(page,stool?'Under the short leg':'two floury thumbprints');
      if(stool){
        await page.waitForFunction(()=>__r3.scene.getObjectByName('Folded paper wedge')?.visible);
        // Interrupt the handoff. A held answer should already be at rest on reload.
        await page.reload();await enter(page);
        await text(page,'Under the short leg');
        await page.waitForFunction(()=>{
          const {scene}=__r3,p=scene.getObjectByName('Folded paper wedge');
          return p?.visible&&p.position.y<.001&&scene.getObjectByName('Rocking supper stool')?.visible;
        });
        assert.equal((await forest(page)).child.said.lastSupper,'stool');
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/wedged.jpg'});
      }
      await page.tap('#forestScene footer button');
      if(told){
        await text(page,'You won’t remember');
        await page.waitForTimeout(800);
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/supper-'+said.carry+'.png'});
        await page.reload();await enter(page);
        await text(page,'You won’t remember');
        assert.ok(!(await forest(page)).child.said.toldNight,'an unfinished telling is not remembered');
        await page.tap('#forestScene footer button');
        await text(page,said.door==='still'?'held the bolt':'downriver');
        await page.waitForTimeout(700);
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/door-'+said.carry+'.png'});
        await page.reload();await enter(page);
        await text(page,said.door==='still'?'held the bolt':'downriver');
        await page.tap('#forestScene footer button');
      }
      await page.waitForFunction(()=>__game.P.stats.lostForest.child.done);
      const c=(await forest(page)).child;
      assert.equal(c.said.toldNight,told?true:undefined);
      assert.equal(c.said.lastSupper,stool?'stool':'rag');
      assert.deepEqual(errors,[]);await page.close();
      console.log('Supper',mode,said.carry||'absent');
    }
    // The wolf on the age-twelve road.
    for(const [carry,label,mode='standard'] of [['bell','Call away'],['quiet','Go still'],[undefined,null],['bell',null,'hardcore']]){
      const said=carry?{carry,toldNight:true}:{};
      const {page,errors}=await open({campaign:true,edition:1,mode,step:7,age:12,
        dawn:{intro:1,road:1},seen:{},child:{done:true,beat:CHILD.length,v:6,said}},[439.5,239.6]);
      if(label){
        const button=page.locator('#bUse:has-text("'+label+'")');
        await button.waitFor();
        await page.waitForTimeout(600);
        assert.ok(await page.evaluate(()=>{
          const {camera,T}=__r3, w=__game.G3.enemies.find(e=>e.forestShade);
          const look=camera.getWorldDirection(new T.Vector3()),p=__game.P;
          return look.x*(w.x-p.x)+look.z*(w.y-p.y)>0;
        }),'Wolf must be ahead of the camera on a cold start');
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/wolf-'+carry+'.png'});
        await page.evaluate(carry=>{
          const {P,G3,use}=__game;
          const wolf=G3.enemies.find(e=>e.forestShade);
          const stale={k:'Old prompt',roadTrick:carry,wolf};
          const x=P.x;
          P.x+=200;use(stale);P.x=x;
          if(wolf.tricked)throw Error('out of reach');
          // Interrupt the actual lunge rather than testing only an idle approach.
          wolf.state='lunge';wolf.la=Math.atan2(P.y-wolf.y,P.x-wolf.x);wolf.st=.36;
        },carry);
        await button.tap();
        await page.waitForTimeout(460);
        const trick=await page.evaluate(()=>{
          const w=__game.G3.enemies.find(e=>e.forestShade&&e.kind==='wolf');
          const rig=__r3.scene.getObjectByName('RimeWolf');
          return [w.tricked,w.state,w.listenUntil>w.t,w.listenYaw,rig?.parent.rotation.y,w.scentUntil>w.t];
        });
        assert.deepEqual(trick.slice(0,3),[true,carry==='bell'?'recover':'stalk',carry==='bell']);
        assert.equal(trick[5],carry==='quiet');
        assert.ok(trick[4]!=null,'the detailed wolf must be visible');
        if(carry==='bell')assert.ok(Math.cos(trick[3]-trick[4])>.95,JSON.stringify(trick));
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/heard-'+carry+'.png'});
        if(carry==='quiet'){
          await page.waitForTimeout(1950);
          assert.ok(await page.evaluate(()=>{
            const w=__game.G3.enemies.find(e=>e.forestShade);
            return w.state==='stalk'&&(w.x-w.scentX)*Math.cos(w.scentAngle)+(w.y-w.scentY)*Math.sin(w.scentAngle)>0;
          }),'wolf searches the original side of the road');
        }
        assert.ok(!(await page.innerText('#bUse')).includes(label),'the lesson is spent');
      }else{
        await page.waitForTimeout(2500);
        assert.doesNotMatch(await page.innerText('#bUse'),/Call away|Go still/);
      }
      assert.deepEqual(errors,[]);await page.close();
      console.log('Road',mode,carry||'absent');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
