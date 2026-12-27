const watchInsert=require('./insert-helper.cjs');
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');

(async()=>{
  const browser=process.env.CHROMIUM
    ? await chromium.launch({executablePath:process.env.CHROMIUM})
    : await webkit.launch({executablePath:process.env.WEBKIT});
  try {
    const page=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',r=>r.abort());
    await page.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    if(process.env.FOCUS)await page.evaluate(()=>document.body.classList.add('hudFocus'));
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
      window.checkSpeech=()=>{
        const subs=document.querySelector('#subs');
        const old=document.body.className;
        subs.innerHTML='<div class="line in">Earlier</div><div class="line in"><b>Elias</b> <span>Twice on the sill. So I know you’re there.</span></div>';
        for(const stage of ['forestPath','termHud','eclipseRoam','forestPath marking','forestPath catching','forestPath catching hunterCut',
          'forestPath readingHand lefty','forestPath huntCine','forestPath breachFarewell','forestPath birchSignal']){
          document.body.className=old+' '+stage;
          const box=subs.lastChild.getBoundingClientRect();
          if(box.top<0||box.top>innerHeight*.25||!box.width||box.left<0||box.right>innerWidth+1||
             getComputedStyle(subs).visibility==='hidden'||subs.firstChild.getBoundingClientRect().height)
            throw Error('Bad top subtitle '+stage+' '+JSON.stringify(box));
        }
        document.body.className=old;
        subs.replaceChildren();
      };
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
              (document.body.classList.contains('hudFocus')&&p.top>innerHeight*.36) ||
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
        const {yearStop,replies,familyLine,yearReply}=window.years;
        const years={edition:1,step:13,dawn:{},seen:{safeRoad:true}};
        for(let stop; (stop=yearStop(years));){
          show(stop.lines,stop.choices);
          years.seen[stop.id]=true;
        }
        // Exercise the actual family question and both pages after each answer.
        const familyPage=(line,family)=>familyLine({...years,step:14,line,family});
        show([familyPage(0)],replies);
        for(const [family] of replies)show([familyPage(1,family),familyPage(2,family)]);
        for(const [id,answers] of Object.entries({homework:['six','seven'],span:['28','32'],
          correction:['seven','rope'],handle:['pair','wrap'],shadowMark:['chalk','leo']})){
          for(const answer of answers)show([yearReply(id,answer)]);
        }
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
    for(const [width,height] of [[435,640],[640,435],[382,580],[594,368],[669,867],[951,585],[385,571],[669,951],[951,669]]){
      await page.setViewportSize({width,height});
      if(process.env.FOCUS)await page.evaluate(()=>window.checkSpeech());
      const failures=await page.evaluate(()=>window.checkPages());
      console.log(width,height,failures.length,failures.slice(0,1));
      if(width===382 || width===594){
        await page.evaluate(memory=>window.board(memory),!!process.env.MEMORY);
        const first=width===382?'mine':'home';
        for(let i=0;i<5;i++)await watchInsert(page,i===0&&first==='home'?1:0);
        assert.equal(await page.evaluate(()=>window.firstBridge),first);
        assert.equal(await page.locator('#childGame').count(),0);
      }
      if(failures.length)errors.push([width,height,failures.length]);
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
