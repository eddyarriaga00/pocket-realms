const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');

(async()=>{
  const browser=process.env.CHROMIUM
    ? await chromium.launch({executablePath:process.env.CHROMIUM})
    : await webkit.launch();
  try {
    const page=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',r=>r.abort());
    await page.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await page.goto('http://127.0.0.1:8175/play.html');
    await page.evaluate(async()=>{
      const {forestScene}=await import('./js/eclipse/forest.js');
      const {passage}=await import('./js/eclipse/passage.js');
      const {lampLines}=await import('./js/eclipse/prologue.js');
      const {CHILD,GAMES,homecoming,lastEvening}=await import('./js/eclipse/childhood.js');
      window.board=memory=>{
        GAMES.map({memory,sfx:()=>{}},key=>{window.firstBridge=key});
      };
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      document.body.classList.add('r3d');
      window.__cineShot=()=>true;
      window.firstClass=await import('./js/eclipse/first-class.js');
      window.years=await import('./js/eclipse/years.js');
      window.checkPages=()=>{
        const failures=[];
        const show=(lines,choices)=>{
          forestScene({step:-1,line:0,age:7},()=>{},()=>{},{id:'child',lines,choices,action:'Continue'},1);
          for(const [,name,line] of lines){
            const dialog=document.querySelector('#forestScene');
            const box=q=>dialog.querySelector(q).getBoundingClientRect();
            const p=box('p'),title=box('h2'),header=box('header');
            const buttons=[...dialog.querySelectorAll('button')];
            if(title.top<header.bottom || p.bottom>box('footer').top+1 ||
              buttons.some(b=>{const r=b.getBoundingClientRect();return r.height<43.9||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1}) ||
              dialog.scrollHeight>dialog.clientHeight+1)
              failures.push([name,line.slice(0,14),title.top,header.bottom,buttons[0].offsetHeight]);
            buttons[0].click();
          }
        };
        const {hallScene,fieldStop,dialText}=window.firstClass;
        for(const index of [0,1]){
          const f={step:21,hall:{},seen:{}};
          for(const key of ['shelf','study','orrery','altar']){
            const s=hallScene(f.hall,'starHall:'+key);
            show(s.lines,s.choices);
            f.hall[s.id]=s.choices?.[index][0]||true;
          }
          for(let i=0;i<4;i++){
            const s=fieldStop(f);
            show(s.lines,s.choices);
            f.seen[s.id]=s.choices?.[index][0]||true;
          }
        }
        show([['exam','The brass sun',dialText({pins:1,dial:2,miss:true})]],[[0,'Left'],[1,'Lock'],[2,'Right']]);
        const {yearStop,replies,answers}=window.years;
        const years={edition:1,step:13,dawn:{},seen:{safeRoad:true}};
        for(let stop; (stop=yearStop(years));){
          show(stop.lines,stop.choices);
          years.seen[stop.id]=true;
        }
        show([['table','Elena','“Would you like us to make it official?” Daniel has set six bowls out already.']],replies);
        for(const answer of Object.values(answers))show([['table',...answer]]);
        for(const index of [0,1]){
          const exam={edition:1,publicExam:true,score:index?96:100,seen:{},dawn:{}};
          for(const step of [18,19,20]){
            exam.step=step;
            for(let n=0;n<8;n++){
              const scene=passage(exam);
              if(!scene)break;
              show(scene.lines,scene.choices);
              exam.seen[scene.id]=scene.choices?.[index][0]||true;
            }
          }
        }
        for(const step of [14,15,16]){
          const term={step,edition:1,seasons:true,dawn:{},seen:{},cuts:2};
          for(let i=0;i<6;i++){
            const scene=passage(term);
            if(!scene)break;
            show(scene.lines,scene.choices);
            term.seen[scene.id]=scene.choices?.[1][0]||true;
          }
        }
        const f={step:0,dawn:{},edition:1,seen:{}};
        for(const id of ['waking','reach']){
          const stop=passage(f);
          if(stop.id!==id)throw Error('Unexpected trail stop');
          show(stop.lines);
          f.seen[id]=true;
        }
        if(passage(f))throw Error('Lamp is blocked');
        show(lampLines);
        f.step=1;
        show(passage(f).lines);
        f.seen.measure=true;
        if(passage(f))throw Error('Cottage is blocked');
        for(const assisted of [true,false]){
          const road={step:5,edition:1,age:12,cuts:3,seen:{},dawn:{trust:assisted?{Daniel:1}:{}}};
          for(const step of [5,8,9]){
            road.step=step;
            for(let n=0;n<8;n++){
              const scene=passage(road);
              if(!scene)break;
              show(scene.lines,scene.choices);
              if(scene.id==='winterChoice')break;
              road.seen[scene.id]=true;
            }
          }
        }
        for(const tin of ['tin','mother']){
          const scene=lastEvening({said:{tin}});
          show(scene.lines,scene.choices);
          for(const reply of Object.values(scene.reply))show([reply,scene.last]);
        }
        for(const b of CHILD){
          if(b.n===3)break;
          if(b.lines)show(b.lines,b.choices);
          if(b.pre)show(b.pre);
          if(b.shore){
            show(b.shore.lines,b.shore.choices);
            for(const reply of Object.values(b.shore.reply))show([reply]);
          }
          if(b.reply)for(const reply of Object.values(b.reply))show([reply]);
          if(b.returnHome)for(const shore of ['boat','ears'])for(const tin of ['tin','mother']){
            show(homecoming(b,{heardStream:true,said:{tin,shore}}));
          }
          if(b.graves)for(const point of b.pts)show([['graves','First light',point[2]]]);
        }
        return failures;
      };
      await document.fonts.ready;
    });
    for(const [width,height] of [[382,580],[594,368],[669,867],[951,585],[385,571],[669,951],[951,669]]){
      await page.setViewportSize({width,height});
      const failures=await page.evaluate(()=>window.checkPages());
      console.log(width,height,failures.length,failures.slice(0,1));
      if(width===382 || width===594){
        await page.evaluate(memory=>window.board(memory),!!process.env.MEMORY);
        await page.waitForTimeout(500);
        const points=await page.evaluate(()=>{
          const svg=document.querySelector('#childGame svg');
          return [[36,44],[96,95],[150,124],[214,160],[268,184]].map(([x,y])=>{
            const p=svg.createSVGPoint();
            p.x=x;p.y=y;
            const screen=p.matrixTransform(svg.getScreenCTM());
            return [screen.x,screen.y];
          });
        });
        await page.mouse.move(...points[0]);
        await page.mouse.down();
        for(const point of points.slice(1))await page.mouse.move(...point,{steps:4});
        await page.mouse.up();
        assert.equal(await page.locator('.fm.lay').count(),1,'river trace '+width);
        const bridge=async key=>{
          const r=await page.locator('.fm-b[data-b='+key+'] rect').first().boundingBox();
          await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
        };
        const first=width===382?'home':'mine';
        await bridge(first);
        await bridge(first==='home'?'mine':'home');
        const turn=page.locator('.flourBoard .cg-foot button');
        await turn.tap({timeout:4000});
        await bridge('home');
        assert.equal(await page.locator('.fm-b.burnt').count(),0);
        await bridge('mine');
        for(let i=0;i<8;i++){
          const bounds=await page.locator('.flourBoard .cg-card').evaluate(el=>[el.scrollHeight,el.clientHeight]);
          assert.ok(bounds[0]<=bounds[1]+1,'Flour board overflow '+width+' '+bounds);
          if(process.env.SHOTS&&[4,6,7].includes(i)){
            await page.waitForTimeout(i===6?2300:600);
            await page.screenshot({path:'/tmp/map-'+width+'-'+i+'.png'});
          }
          if(width===382&&i===0)await page.tap('.ferryTarget',{timeout:4000});
          else if(width===382&&i===4)await bridge('home');
          else if(width===382&&i===5)await page.tap('.lampTarget',{timeout:4000});
          else await turn.tap({timeout:4000});
          if(i===4)assert.equal(await page.locator('.fm.opened').count(),1);
          if(i===5)assert.equal(await page.locator('.fm.lit').count(),1);
          if(process.env.MEMORY&&i===6)assert.equal(await page.locator('.fm.showSteps .latePair ellipse').count(),2);
        }
        assert.equal(await page.evaluate(()=>window.firstBridge),first);
        assert.equal(await page.locator('#childGame').count(),0);
      }
      if(failures.length)errors.push([width,height,failures.length]);
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
