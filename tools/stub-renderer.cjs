// Exercise the game simulation and DOM without a GPU.
module.exports = async function stubRenderer(page) {
  await page.route('https://**', route => route.abort());
  await page.route('**/world3d.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export function createR3D(game) {
      window.game = game;
      return {
        render() {}, cam: { yaw: 0 }, heroReady: () => true, skinOk: () => true,
        portrait: () => document.createElement('canvas'), rot: (x,y) => [x,y],
        inView: () => false, toS: () => [-100,-100,10],
      };
    }`,
  }));
};
