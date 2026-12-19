// Replay identical paths with the old frame-by-frame geometry and the
// cached version. No GPU readback or timing threshold required.
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const engine=require('playwright')[process.env.BROWSER||'webkit'];
const old=execFileSync('git',['show','167d956:js/r3d/world3d.js'],{encoding:'utf8'});
const block=old.slice(old.indexOf('  // One instanced mesh for all ground arrows.'),old.indexOf('  const talkOffset'))
  // The quest route was recoloured from amber to pink after that commit; geometry is what this compares.
  .replace('0xffc343','0xff6ad5').replace('0xffe792','0xffb3ea');
const reference=`import * as T from 'three';
export function reference(scene,glowTex,gy,TS) {
 const api={}, G={started:true};
 ${block}
 return {draw(t,route,player){G.route=()=>route;G.P=player;trail(t)},debug:api.trailDbg};
}`;
(async()=>{
  const b=await engine.launch();
  try{
    const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await p.route('**/trail-reference.js',r=>r.fulfill({contentType:'text/javascript',body:reference}));
    await p.goto('http://127.0.0.1:8175/play.html?nodive');
    const report=await p.evaluate(async()=>{
      const T=await import('three');
      const {reference}=await import('./js/r3d/trail-reference.js');
      const {createGuidance}=await import('./js/r3d/guidance.js');
      let terrain={height:2};
      const reads=[0,0], strips=[0,0];
      const player={x:160,y:320};
      const sides=[reference,createGuidance].map((create,i)=>{
        const scene=new T.Scene();
        const gy=(x,z)=>{reads[i]++;return terrain.height+Math.sin(x/32)*Math.cos(z/10)};
        const upload=buffer=>n=>{if(n)buffer.needsUpdate=true};
        const controller=create(scene,new T.Texture(),gy,16,upload);
        const [arrows,beacon,strip]=scene.children;
        return (t,route)=>{
          controller.draw(t,route,player,terrain);
          const attr=strip.geometry.attributes.position;
          strips[i]=attr.version;
          const n=strip.visible?(strip.geometry.drawRange.count/6+1)*6:0;
          return JSON.stringify([controller.debug(),arrows.material.opacity,arrows.material.color,
            arrows.instanceMatrix.array.slice(0,arrows.count*16),attr.array.slice(0,n),
            strip.material.color,beacon.children.map(m=>[m.scale,m.rotation,m.material.opacity,m.material.color])]);
        };
      });
      let frames=0;
      function compare(route,ticks=1){
        for(let i=0;i<ticks;i++){
          const t=frames++/60;
          if(sides[0](t,route)!==sides[1](t,route))throw Error('Geometry changed on frame '+frames);
        }
      }
      const pts=Array.from({length:150},(_,i)=>[10+i*.7,20+Math.sin(i/6)*3]);
      const mark={x:95,y:22,quest:false};
      const route={pts,mark};
      compare(route,60);
      player.car={};
      compare(route,60);
      pts.splice(0,11);
      mark.quest=true;
      compare(route,30);
      terrain={height:7};
      compare(route,10);
      compare(null);
      compare(route);
      compare({pts:null,mark});
      compare({pts:[[1,1],[1,1],[10,9],[150,90]],mark});
      player.car=null;
      compare({pts:[[1,1],[110,90]],mark});
      compare({pts:[[10,20],[10,21]],mark:{x:10,y:21}});
      return {reads,strips,frames};
    });
    console.log(report);
    assert.ok(report.reads[1]<report.reads[0]/5 && report.strips[1]<report.strips[0]/5);
  }finally{await b.close()}
})();
