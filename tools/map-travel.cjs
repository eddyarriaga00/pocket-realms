// Run against a local game on port 8175. Optionally pass a trusted git ref
// to compare pixels and cold minimap costs against an earlier map renderer.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const ref = process.argv[2] || 'HEAD';
const baseline = execFileSync('git', ['show', '--end-of-options', ref + ':js/map.js'], {encoding:'utf8'});

(async () => {
  const browser = await webkit.launch();
  try {
    const p = await browser.newPage({
      viewport:{width:390,height:844}, isMobile:true, hasTouch:true, serviceWorkers:'block'
    });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(120000);
    await p.route('**/map-reference.js', r => r.fulfill({body:baseline, contentType:'text/javascript'}));
    await p.goto('http://127.0.0.1:8175/play.html?nodive');
    await p.waitForSelector('#start.ready');
    await p.tap('#tapGo');
    await p.tap('#enter');
    await p.waitForFunction(() => window.__r3?.gy && JSON.parse(render_game_to_text()).started);
    const times = await p.evaluate(async () => {
      const libs = await Promise.all([import('./js/map-reference.js'), import('./js/map.js')]);
      const {T} = await import('./js/world.js');
      const world = __game.G3.world, height = (i,j) => __r3.gy(i*T,j*T);
      const stops = [[186,184],[258,258],[309,300],[388,312],[215,357],
                     [80,118],[0,0],[511,511],[110,231],[230,190]];
      // Replay departure from the city spawn. One small upload per spare
      // frame should cover the first northbound view with no repaint.
      {
        const atlas=libs[1].createAtlas(world,1,height);
        const x=world.spawn.x/T,y=world.spawn.y/T;
        const cv=atlas(x,y,20,20), ctx=cv.getContext('2d'), put=ctx.putImageData;
        const buffers=new Set();
        let writes=0;
        ctx.putImageData=function(im,...args){
          if(im.width*im.height>128*128)throw Error('Oversized departure upload');
          buffers.add(im);
          writes++;
          return put.call(this,im,...args);
        };
        for(let i=0;i<10;i++){
          const before=writes;
          if(!atlas.prepareOne(x,y,26,26))break;
          if(writes!==before+1)throw Error('Expected one block per preparation');
        }
        if(buffers.size!==1 || writes<2)throw Error('Expected departure buffer reuse');
        const before=writes;
        atlas(x,y,26,26);
        if(writes!==before)throw Error('Departure area was not ready');
        delete ctx.putImageData;
        atlas.release();
      }
      const results = [];
      // Alternate order to balance warmup. Both palettes use the same terrain.
      for (let run=0; run<4; run++) {
        let base;
        const floor = run<2 ? 1 : 2;
        for (const idx of (run%2 ? [1,0] : [0,1])) {
          const atlas = libs[idx].createAtlas(world, floor, height);
          let cv;
          const samples = [];
          for (const [x,y] of stops) {
            const start = performance.now();
            cv = atlas(x,y,20,20);
            samples.push(performance.now()-start);
          }
          // End on the same blocks after approaching them at sports-car speed.
          const ctx=cv.getContext('2d'), put=ctx.putImageData;
          let pixels=0, peak=0;
          ctx.putImageData=function(image,...args){
            pixels+=image.width*image.height;
            return put.call(this,image,...args);
          };
          for (let y=135; y<=240; y++) {
            pixels=0;
            cv = atlas(186,y,20,20,0,idx && y<=232 ? 8 : 0);
            if(y>135)peak=Math.max(peak,pixels);
          }
          delete ctx.putImageData;
          if(idx && peak>128*128)throw Error('Multiple blocks painted on a driving frame');
          // Compare the entire atlas too, including rows sharing a pixel buffer.
          if (run%2) cv = atlas();
          const data = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
          atlas.release();
          if (base) {
            if (base.length !== data.length) throw Error('Map dimensions changed');
            for (let i=0; i<data.length; i++) {
              if (base[i] !== data[i]) throw Error('Map differs at byte '+i+' on palette '+floor);
            }
          } else base = data;
          results.push({floor,peak, renderer:idx?'current':'reference',
            totalMs:Math.round(samples.reduce((a,b)=>a+b)), maxMs:Math.round(Math.max(...samples))});
        }
      }
      return results;
    });
    assert.deepEqual(errors, []);
    console.table(times);
  } finally {
    await browser.close();
  }
})();
