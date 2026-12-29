// Speech text must clear the Duo's top-right status strip, HUD at full opacity or dimmed.
// Game markup over the shipped stylesheets: no server, game state or saves.
const {webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const links=[...fs.readFileSync(path.join(root,'play.html'),'utf8').matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)].map(m=>m[1]);
assert.ok(links.includes("css/eclipse.css"));
const css=links.map(file=>'<style>'+fs.readFileSync(path.join(root,file),'utf8')+'</style>').join('');
const line='The last slice? Well, pass me the knife. Fair’s fair.';
const more='<div id="btns"><div id="useMore" class="on"></div></div>';
const scenes={
  supper:['#forestScene article','<dialog id="forestScene" class="cine live" open><article><header>Age 7</header><h2>Supper</h2><p>Miso soup with daikon, and rice from the iron pot. One paper lantern. On the high shelf, beside the anatomy book, sits a dented tin that Elias has never opened in front of you. “Hands.” You show him both sides. He nods at the kettle. “You are seven. Tonight you pour.”</p></article><footer><button>Continue</button></footer></dialog>'],
  insert:['#storyInsert p','<dialog id="storyInsert" open><header>The last ferry</header><section><p>Our own men burned the ferry. We thought the shades couldn’t follow us across water.</p><footer><button>Skip</button></footer></section></dialog>'],
  tea:['.cg-say','<div id="childGame" class="teaLive"><div class="cg-card"><small>Two cups</small><div class="cg-stage"><div class="cg-pips mk-bar"><u></u></div></div><p class="cg-say"><b>Elias</b><span>'+line+'</span></p><div class="cg-foot"><button>Turn his cup</button><button disabled>Share the daikon</button><button class="mk-hold">Hold to pour</button></div></div></div>'],
  hunter:['#subs .line','<div id="subs"><div class="line in"><b>Elias</b> Don’t look back. It hunts by sound.</div></div>'],
  subs:['#subs .line','<div id="subs"><div class="line in"><b>Elias</b> '+line+'</div></div>'],
  stacked:['#subs .line','<div id="hud">'+more+'</div><div id="subs"><div class="line in"><b>Elias</b> '+line+'</div></div>'],
  hearth:['#hearthVoice','<div id="hud">'+more+'<div id="hearthVoice"><b>Elias</b>'+line+'</div></div>'],
  ring:['#roadRing p','<dialog id="roadRing" open><header><b>Ring</b><button>Leave</button></header><footer><p>Osric draws back for a heavy cut. Call Rin’s next move.</p><nav><button>Slip aside</button><button>Rush straight in</button></nav></footer></dialog>']
};
// [width, height, strip width]; the 230px strip height matches duo-menu-edges.cjs.
const sizes=[[435,640,72],[640,435,72],[382,580,62],[594,368,68],[669,951,80],[951,669,80]];
const insets=[{st:0,sl:0,sr:0},{st:24,sl:44,sr:0},{st:24,sl:0,sr:44}];
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true});
    const issues=[];
    for(const [name,[target,html]] of Object.entries(scenes)){
      await p.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+css+'<body>'+html);
      assert.deepEqual(await p.evaluate(()=>[...document.styleSheets].map(s=>s.cssRules.length>0)),links.map(()=>true));
      for(const [width,height,guard] of sizes){
        await p.setViewportSize({width,height});
        if(width===669||width===951)assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--uiz').trim()),'1.22');
        for(const mode of ['forestPath','eclipseRoam','termHud'])for(const focus of [false,true])for(const lefty of [false,true])
        for(const ui of [.85,1,1.3])for(const inset of insets){
          if((name==='supper'||name==='insert')&&!focus)continue;
          if(name!=='subs'&&name!=='stacked'&&name!=='hearth'&&(lefty||mode!=='forestPath'||ui!==1))continue;
          const bad=await p.evaluate(({target,classes,ui,inset,guard})=>{
            document.body.className=classes;
            const style=document.documentElement.style;
            style.setProperty('--ui',ui);
            for(const [key,value] of Object.entries(inset))style.setProperty('--'+key,value+'px');
            const el=document.querySelector(target),walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange(),rects=[];
            while(walk.nextNode()){range.selectNodeContents(walk.currentNode);rects.push(...range.getClientRects())}
            if(!rects.some(r=>r.width))return 'no rendered text';
            if(document.body.classList.contains('hunterCut')&&el.getBoundingClientRect().height>innerHeight*.34)
              return 'subtitle ink covers the Hunter';
            const r=rects.find(r=>r.left<-.5||r.right>innerWidth+.5||(r.top<230&&r.right>innerWidth-guard+.5));
            return r&&'text '+Math.round(r.left)+'..'+Math.round(r.right)+' at y '+Math.round(r.top);
          },{target,classes:'r3d '+mode+(name==='hunter'?' catching hunterCut':'')+(focus?' hudDim':'')+(lefty?' lefty':''),ui,inset,guard});
          if(bad)issues.push([name,width+'x'+height,mode,focus?'dim':'full',lefty?'lefty':'','ui '+ui,JSON.stringify(inset),bad].join(' '));
        }
      }
    }
    assert.equal(issues.length,0,issues.length+' failures\n'+issues.slice(0,40).join('\n'));
    console.log('Duo speech clears the status strip');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
