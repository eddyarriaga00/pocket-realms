// Age eight, Lead Elias home. Run against BASE with the normal WebKit fixture env.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8241';
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
    await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await page.addInitScript(beat=>{
      const key='pocketrealms.save.v2'; if(localStorage.getItem(key))return;
      const f={campaign:true,edition:1,age:8,step:0,mode:'standard',child:{v:6,intro:1,beat,cut7:1,i:0,said:{hare:'wide'}}};
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:470.5*16,y:209.5*16,hp:100,maxHp:100,food:90,warm:100,day:1,t:.44,lvl:5,floor:1,inv:{},stats:{lostForest:f}}));
    },CHILD.findIndex(b=>b.leadHome));
    async function resume(){
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForFunction(()=>window.__game?.map.route?.length>1);
      await page.waitForTimeout(1000);
    }
    await page.goto(base+'/play.html');
    await resume();
    const at=async(label,x,z)=>{
      if(x)await page.evaluate(([x,z])=>{
        Object.assign(__game.P,{x:x*16,y:z*16,vx:0,vy:0});
        Object.assign(__r3.cam,{yaw:1.35,pitch:.3,yawTo:null,pitchTo:null,manualAt:performance.now()});
      },[x,z]);
      await page.waitForTimeout(1100);
      const data=await page.evaluate(async()=>{
        const {map,P,blk,questTarget}=__game,t=questTarget(),path=map.route||[];
        const {deerPath}=await import('./js/eclipse/ridge.js');
        const scores={steps:0,trail:0,blocked:0,dist:0};
        const here=[P.x/16,P.y/16];
        for(let i=1;i<path.length;i++){
          const [x,y]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-y);
          scores.dist+=len;
          const n=Math.ceil(len*8);
          for(let j=0;j<n;j++){
            const a=x+(u-x)*j/n,b=y+(v-y)*j/n;
            if(blk(a,b)){scores.first??=[a,b];scores.blocked++}
            if(a>444&&a<469){scores.steps++;if(Math.abs(b-deerPath(a))<.53)scores.trail++}
          }
        }
        const q=document.querySelector('#quest .gps'),angle=parseFloat(q.querySelector('i').style.transform.slice(7));
        const cam=__r3.camera.matrixWorld.elements;
        return {...scores,here,angle,face:Math.atan2(-cam[10],-cam[8]),meters:parseInt(q.innerText),end:path.at(-1),goal:[t.x/16,t.y/16],path:path.slice(0,4)};
      });
      const {steps,trail,blocked,dist,here,angle,face,meters,end,goal,path}=data;
      console.log(label,meters+' m',trail+'/'+steps,'on path',blocked,'blocked',here);
      assert.deepEqual(end,goal,label+' destination');
      assert.deepEqual(goal,[440.5,203.3],'Lead Elias home');
      assert.equal(blocked,0,label+' obstacle '+data.first);
      assert(steps>0&&trail/steps>=(label==='off' ? .55 : label==='shore' ? .8 : .92),label+' bridleway');
      // The first point can be a stride behind while the GPS trims the route.
      const behind=Math.hypot(path[0][0]-here[0],path[0][1]-here[1]);
      assert(Math.abs(meters-dist*1.6)<1+1.6*behind,label+' walking distance');
      const [u,v]=path[2];
      const delta=Math.atan2(v-here[1],u-here[0])-face-angle;
      assert(Math.cos(delta)>.9,label+' bearing '+delta);
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+label+'.jpg'});
      return data;
    };
    await at('shore');
    const road=await at('road',457.5,209.5);
    assert.equal(road.meters,30);
    await page.keyboard.down('w');
    try{await page.waitForFunction(()=>__game.P.x/16<455.7,null,{timeout:6000})}
    finally{await page.keyboard.up('w')}
    const walk=await at('walking');
    assert(walk.meters<road.meters,'walking toward home');
    await page.setViewportSize({width:640,height:435});
    await at('turn',452.4,208.7);
    await at('off',453.5,214.5);
    const back=await at('return',449.5,207.8);
    await page.tap('#mini');await page.waitForTimeout(600);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/survey.jpg'});
    const card=await page.locator('#survey section').innerText();
    assert(card.includes('Lead Elias home')&&card.includes(back.meters+' m'),card);
    await page.reload();await resume();
    const loaded=await at('reload');
    assert(Math.hypot(loaded.here[0]-back.here[0],loaded.here[1]-back.here[1])<1,'position restored');
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
