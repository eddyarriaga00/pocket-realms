// Render real instanced trees against a solid sky. Count fragments over the
// player independently of lighting, animation, and the rest of the game.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.text().includes('Shader Error')) errors.push(m.text()); });
    await page.route('**/js/launch.js', route => route.fulfill({
      contentType: 'text/javascript', body: 'export const choice = new Promise(() => {});',
    }));
    await page.goto((process.argv[2] || 'http://127.0.0.1:8175') + '/play.html');
    const {reports,cedar} = await page.evaluate(async () => {
      const T = await import('three');
      const { KitSet, kitLoad } = await import('./js/r3d/kit.js');
      const { CAMHERO, CAMFADE, TREE_FOCUS, patchValleyTrees } = await import('./js/r3d/character.js');
      const { district } = await import('./js/r3d/district.js');
      const { dressFirs } = await import('./js/r3d/forest.js');
      const valley = district(() => .22, false);
      dressFirs(valley, { value: .5 }, patchValleyTrees);
      await kitLoad;
      const renderer = new T.WebGLRenderer();
      const scene = new T.Scene();
      scene.background = new T.Color(0xff00ff);
      scene.add(new T.AmbientLight(0xffffff, 1));
      const camera = new T.PerspectiveCamera(60, 1, 0.05, 100);
      // A marker at player depth prevents leaves behind the player from
      // counting as foreground obstructions.
      const target = new T.Mesh(new T.PlaneGeometry(3,3), new T.MeshBasicMaterial({color:0xff00ff}));
      scene.add(target);
      const reports = [];
      for (const name of ['Pine_1', 'CommonTree_1', 'TwistedTree_1', 'DeadTree_1',
        'Eastern firs', 'Western firs', 'Northern firs']) {
        const firs = valley.getObjectByName(name);
        let tree, origin;
        if (firs) {
          // The first 24 vertices form the first trunk in each static grove.
          const box = new T.Box3();
          for (let i = 0; i < 24; i++) {
            box.expandByPoint(new T.Vector3().fromBufferAttribute(firs.geometry.attributes.position, i));
          }
          origin = box.getCenter(new T.Vector3());
          scene.add(firs);
        } else {
          tree = new KitSet(name, 1, {value: 0}, {tree: true}).addTo(scene);
          tree.setColorAt(0, null);
          tree.count = 1;
        }
        for (const [w,h,y,angle,dist] of [[191,290,0.9,0,5],[290,191,1.5,1.3,9],[191,290,5.7,3,6]]) {
          renderer.setSize(w,h);
          camera.aspect = w/h;
          camera.clearViewOffset();
          if (angle === 1.3) camera.setViewOffset(w,h,58,0,w,h);
          camera.updateProjectionMatrix();
          const dir = new T.Vector3(Math.sin(angle),0,Math.cos(angle));
          camera.position.copy(dir).multiplyScalar(dist);
          camera.position.y = y;
          camera.lookAt(0,y,0);
          camera.updateMatrixWorld();
          CAMHERO.value.set(0,y,0).applyMatrix4(camera.matrixWorldInverse);
          TREE_FOCUS.value.copy(CAMHERO.value);
          CAMFADE.value = Math.min(6, dist - .22);
          target.position.set(0,y,0);
          target.quaternion.copy(camera.quaternion);
          const center = target.position.clone().project(camera);
          function cover(offset, withPlayer = false) {
            target.visible = withPlayer;
            if (firs) {
              firs.position.set(dir.x*offset-origin.x,0,dir.z*offset-origin.z);
            } else {
              tree.setMatrixAt(0, new T.Matrix4().makeTranslation(dir.x*offset,0,dir.z*offset));
              tree.instanceMatrix.needsUpdate = true;
            }
            renderer.render(scene,camera);
            const gl = renderer.getContext(), pixels = new Uint8Array(24*36*4);
            gl.readPixels(Math.floor((center.x+1)*w/2)-12,(h-36)>>1,24,36,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
            let count = 0;
            for (let i=0;i<pixels.length;i+=4) if (pixels[i] !== 255 || pixels[i+2] !== 255) count++;
            return count;
          }
          TREE_FOCUS.value.set(0,0,0);
          const blocked = cover(.6,true);
          TREE_FOCUS.value.copy(CAMHERO.value);
          const behind = cover(-2), front = cover(.6,true), lens = cover(dist-.4,true), restored = cover(-2);
          reports.push({name,y,blocked,behind,front,lens,restored});
        }
        if (firs) scene.remove(firs);
        else tree.removeFrom(scene);
      }
      // Looking back over the fallen cedar from Daniel’s road. Isolate its
      // raised boughs above the trunk, where they used to cover the player.
      const { makeLongRoad } = await import('./js/r3d/long-road.js');
      const { ROAD } = await import('./js/eclipse/hunt.js');
      const { root } = makeLongRoad(() => 0);
      scene.add(root);
      target.visible = false;
      renderer.setSize(191,290);
      camera.aspect = 191/290;
      camera.updateProjectionMatrix();
      const [cx,z] = ROAD.trunk, x = cx-2.4;
      camera.position.set(x,1.02,z+2);
      camera.lookAt(x,1.02,z-4);
      camera.updateMatrixWorld();
      const samples = () => {
        renderer.render(scene,camera);
        const gl=renderer.getContext(), data=new Uint8Array(40*12*4);
        gl.readPixels(75,139,40,12,gl.RGBA,gl.UNSIGNED_BYTE,data);
        let count=0;
        for(let i=0;i<data.length;i+=4) if(data[i]!==255 || data[i+2]!==255) count++;
        return count;
      };
      TREE_FOCUS.value.set(0,0,0);
      const blocked=samples();
      TREE_FOCUS.value.set(0,0,-6);
      const front=samples();
      TREE_FOCUS.value.set(0,0,-1);
      const behind=samples();
      // Keep the solid obstacle and its vault surface below the branches.
      camera.position.y=.32;
      camera.lookAt(x,.32,z-4);
      camera.updateMatrixWorld();
      TREE_FOCUS.value.set(0,0,-6);
      const trunk=samples();
      return {reports,cedar:{blocked,front,behind,trunk}};
    });
    console.log('Fallen cedar',cedar);
    assert(cedar.blocked > 0);
    assert.equal(cedar.behind,cedar.blocked);
    assert.equal(cedar.front,0);
    assert(cedar.trunk > 0);
    console.table(reports);
    assert.deepEqual(errors, []);
    for (const row of reports) {
      assert.equal(row.behind, row.restored);
      if (row.y < 2) assert(row.blocked > 0 && row.behind > 0, row.name);
      assert.equal(row.front + row.lens, 0, row.name);
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
