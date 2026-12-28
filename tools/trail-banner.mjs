import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('css/eclipse.css'),game=read('js/game.js');

// Touch early-trail discoveries flow under the objective; no fixed horizontal slot.
assert.match(game,/if\(!cls&&touchUI&&earlyTrail\(P\.stats\.lostForest\)\)\$\('#noticeStack'\)\.after\(d\);/);
assert.match(css,/#hud \.tl > #siteBanner\{position:static;width:100%;max-width:calc\(45vw \/ var\(--ui,1\)\)/);
for(const [,selector,body] of css.matchAll(/([^{};]*#hud[^{};]*#siteBanner[^{};,]*)\{([^}]*)\}/g))
  assert.doesNotMatch(body,/(^|;)\s*(left|right|top)\s*:/,selector.trim());
assert.doesNotMatch(css,/& #siteBanner \{left:/);

// The banner follows #noticeStack, so that must remain a direct child of .tl.
const html=read('play.html'),from=html.indexOf('<div class="tl"');
assert.ok(from>=0);
let depth=0,parentDepth;
for(const [tag] of html.slice(from).matchAll(/<\/?div\b[^>]*>/g)){
  if(tag.includes('id="noticeStack"')){parentDepth=depth;break}
  depth+=tag[1]==='/'?-1:1;
  if(!depth)break;
}
assert.equal(parentDepth,1);

// Nothing else repositions the banner inside the HUD column.
for(const [,selector,body] of css.matchAll(/([^{};]*#siteBanner[^{};,]*)\{([^}]*)\}/g))
  if(/#hud/.test(selector))for(const [,value] of body.matchAll(/(?:^|;)\s*position\s*:\s*([^;]+)/g))
    assert.equal(value.trim(),'static',selector.trim());
assert.match(css,/body\.r3d\.lefty\.hudFocus #hud #noticeStack:has\(~ #siteBanner\) > #toast\.trailNotice:not\(\.winterNotice\)\{\s*position:static;transform:none;/);

// Evaluate the real warning, with its newline both kept and collapsed.
const call=game.match(/toast\((\(restoring\?'Watch resumed'.*),5300\);/)[1];
const say=new Function('restoring','place','o','return '+call);
for(const restoring of [false,true])for(const warned of [false,true]){
  const out=say(restoring,'Copperleaf Press',{warned});
  assert.match(out,/Copperleaf Press\.\n(Signal|Travelers)/);
  assert.match(out.replace(/\s+/g,' '),/Copperleaf Press\. (Signal|Travelers)/);
}
console.log('trail banner ok');
