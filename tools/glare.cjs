// Exercise the actual post chain with a small HDR source in front of the sun.
// Only the light changes. Measure the halo outside the source, after bloom.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try {
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(/shader error|context lost/i.test(m.text()))errors.push(m.text())});
   await page.route('**/tools/glare.html',route=>route.fulfill({
     contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"../js/vendor/three.module.min.js"}}</script>'
   }));
   await page.goto('http://127.0.0.1:8175/tools/glare.html');
   const result=await page.evaluate(async()=>{
     const T=await import('three'),{createPost}=await import('../js/r3d/post.js');
     const renderer=new T.WebGLRenderer(),gl=renderer.getContext();
     renderer.setSize(192,384);
     const post=createPost(renderer,false);
     post.setSize(192,384);
     const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10);
     cam.position.z=2;
     const lamp=new T.Mesh(new T.PlaneGeometry(.12,.06),new T.MeshBasicMaterial());
     scene.add(lamp);
     const pixel=new Uint8Array(4);
     function red(on){
       post.U.sp.value.set(.5,.5,on);
       post.render(scene,cam);
       gl.readPixels(96,235,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
       return pixel[0];
     }
     const values={};
     for(const [name,rgb] of Object.entries({
       sun:[3,2.7,2],sunset:[3,1.6,1],cyan:[.05,3,4],pink:[4,.12,2],blue:[.4,.6,4],wall:[.7,.7,.7]
     })){
       lamp.material.color.setRGB(...rgb);
       values[name]=red(1)-red(0);
     }
     post.release();lamp.geometry.dispose();lamp.material.dispose();renderer.dispose();
     return values;
   });
   console.log('Halo red-channel increase',result);
   assert.deepEqual(errors,[]);
   assert.ok(result.sun>40 && result.sunset>40);
   for(const k of ['cyan','pink','blue','wall'])assert.ok(Math.abs(result[k])<=1,k);
 } finally {await browser.close()}
})();
