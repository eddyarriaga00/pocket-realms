// Saved per device, not per hero. Keep the game's own responsive positions
// for every item the player hasn't moved. No observers for the default layout.
const KEY = 'pocketrealms.hudLayout.v1';
const groups = {vitals:'.tl', map:'.miniwrap'};
const pieces = {
  vitals: 'Vitals and objective', map: 'Map',
  bFocus: 'Dim HUD', bPhone: 'Pause', bKit: 'Gear',
  pad: 'Joystick', bAtk: 'Attack', bJump: 'Jump',
  bDash: 'Dash', bCrouch: 'Crouch', bSprint: 'Sprint',
  bRide: 'Horse', bSeal: 'Seal', bStorm: 'Storm strike',
  bA1: 'First skill', bA2: 'Second skill', bA3: 'Third skill'
};
const profiles = ['portrait','landscape','portrait-left','landscape-left'];
const limit = (v,min,max) => Math.min(Math.max(min,max), Math.max(min,v));

export function readLayouts(raw) {
  const clean = {};
  let data;
  try { data = JSON.parse(raw); } catch { return clean; }
  for (const profile of profiles) {
    for (const id of Object.keys(pieces)) {
      const pos = data?.[profile]?.[id];
      if (Array.isArray(pos) && pos.length === 2 && pos.every(n => Number.isFinite(n) && n >= 0 && n <= 1))
        (clean[profile] ||= {})[id] = pos;
    }
  }
  return clean;
}

// Values describe the fraction of available travel. This keeps a control
// parked against the same edge across changes in viewport size or HUD scale.
export function travel(box, bounds) {
  return {
    x: bounds.left, y: bounds.top,
    w: Math.max(0, bounds.right - bounds.left - box.w),
    h: Math.max(0, bounds.bottom - bounds.top - box.h)
  };
}
export function place(box, bounds, pos) {
  const t = travel(box, bounds);
  let x = t.x + t.w * pos[0], y = t.y + t.h * pos[1];
  // The Duo status rail only occupies the upper-right corner.
  if (y < bounds.railEnd && x + box.w > bounds.rail)
    x = Math.max(t.x,bounds.rail - box.w);
  return {...box, x, y};
}
function intersect(a,b) {
  return Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1 &&
         Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1;
}

// Context actions come and go. Temporarily yield to them or newly unlocked
// controls on the default layout without deleting the player's arrangements.
export function targets(boxes, layout, bounds, editing) {
  const moves = boxes.map(b => layout[b.id] && place(b,bounds,layout[b.id]));
  if (!editing) {
    let changed;
    do {
      changed = false;
      for (let i=0;i<moves.length;i++) {
        if (!moves[i]) continue;
        if (boxes.some((b,j)=>i!==j && intersect(moves[i],moves[j] || b))) {
          moves[i] = null;
          changed = true;
        }
      }
    } while (changed);
  }
  return moves;
}

export function createHudLayout(setStick) {
  let saved = {};
  try { saved = readLayouts(localStorage.getItem(KEY)); } catch {}
  const hud = document.getElementById('hud');
  let dialog, draft, selected, drag, frame, observer, promptObserver, lastProfile, boxes, bounds;
  const offsets = new Map();
  const reserved = [...hud.querySelectorAll('#bUse,#useMore,#zoomPill,#hotbar')];
  const profile = () => (innerWidth > innerHeight ? 'landscape' : 'portrait') +
    (document.body.classList.contains('lefty') ? '-left' : '');
  const items = Object.entries(pieces).map(([id,name]) =>
    ({id,name,el:hud.querySelector(groups[id] || '#'+id)}));

  // Measure the safe area in CSS pixels, including WebKit's dynamic bottom inset.
  const guide = document.createElement('div');
  guide.className = 'layoutBounds';
  function measure() {
    const r = guide.getBoundingClientRect();
    bounds = {left:r.left,top:r.top,right:r.right,bottom:r.bottom,
      rail:r.right - guide.offsetWidth + guide.clientWidth,railEnd:r.top + guide.clientTop};
    const result = [];
    for (const item of items) {
      const {id,el} = item;
      if (!el || (id==='bKit' && !el.closest('.hudTools'))) continue;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const scale = rect.width / el.offsetWidth || 1;
      const old = offsets.get(el);
      // The thumbstick is pinned with CSS while its inline coordinates
      // still describe its resting position. Use the latter for fallback.
      const anchored = id==='pad' && old && el.style.left && el.style.top;
      const x = anchored ? parseFloat(el.style.left)*scale-rect.width/2 : rect.left - (old?.dx || 0)*scale;
      const y = anchored ? parseFloat(el.style.top)*scale-rect.height/2 : rect.top - (old?.dy || 0)*scale;
      result.push({...item,x,y,w:rect.width,h:rect.height,scale});
    }
    for (const el of reserved) {
      if (el.classList.contains('idle') || el.id==='hotbar' && !el.classList.contains('open')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width && rect.height && getComputedStyle(el).visibility==='visible')
        result.push({el,x:rect.left,y:rect.top,w:rect.width,h:rect.height});
    }
    return result;
  }

  function clear(el) {
    if (!offsets.delete(el)) return;
    if (el.id==='pad') {
      el.removeAttribute('data-pinned');
      el.style.removeProperty('--pad-x');
      el.style.removeProperty('--pad-y');
    } else el.style.removeProperty('translate');
  }
  function position(box, target) {
    const {id,el,scale} = box;
    if (!target) { clear(el); return; }
    if (id==='pad') {
      const x = target.x + box.w/2, y = target.y + box.h/2;
      el.style.setProperty('--pad-x',x/scale+'px');
      el.style.setProperty('--pad-y',y/scale+'px');
      el.dataset.pinned = '';
      offsets.set(el,{});
      setStick({x,y,r:box.w/2+18});
    } else {
      const dx = (target.x - box.x)/scale, dy = (target.y - box.y)/scale;
      el.style.translate = dx+'px '+dy+'px';
      offsets.set(el,{dx,dy});
    }
  }
  function refresh() {
    frame = 0;
    const key = profile(), layout = (draft || saved)[key] || {};
    if (key !== lastProfile) {
      if (dialog && lastProfile && boxes?.some(a=>draft[lastProfile]?.[a.id] && boxes.some(b=>a!==b && intersect(a,b)))) {
        if (saved[lastProfile]) draft[lastProfile] = {...saved[lastProfile]};
        else delete draft[lastProfile];
      }
      lastProfile = key; drag = selected = null;
      dialog?.classList.remove('dragging');
    }
    for (const el of offsets.keys()) {
      const item = items.find(i=>i.el===el);
      if (!layout[item.id]) clear(el);
    }
    setStick(null);
    boxes = measure();
    // A hidden resting stick still needs a touch target. Its size comes from
    // the player's actual stick setting, even before their first touch.
    if (!boxes.some(b=>b.id==='pad') && layout.pad) {
      const el = hud.querySelector('#pad');
      const css = getComputedStyle(el), scale = parseFloat(css.getPropertyValue('--uiz')) || 1;
      const w = (2 * parseFloat(css.getPropertyValue('--R')) + 14) * scale;
      if (w>0) boxes.push({id:'pad',el,w,h:w,x:0,y:0,scale});
    }
    const moves = targets(boxes,layout,bounds,!!dialog);
    for (const [i,box] of boxes.entries()) {
      if (!box.id) continue;
      const target = moves[i];
      position(box,target);
      if (target) Object.assign(box,target);
    }
    if (dialog) render();
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  function watch() {
    if (observer) return;
    document.body.append(guide);
    observer = new ResizeObserver(queue);
    observer.observe(guide);
    for (const {el} of items) if (el) observer.observe(el);
    for (const el of reserved) observer.observe(el);
    // The interaction button can switch between idle and active without resizing.
    promptObserver = new MutationObserver(queue);
    promptObserver.observe(hud.querySelector('#bUse'),{attributes:true,attributeFilter:['class']});
    for (const ev of ['resize','realmsviewport','pageshow']) addEventListener(ev,queue);
    queue();
  }
  function restore() {
    cancelAnimationFrame(frame);
    refresh();
    if (Object.keys(saved).length) return;
    observer.disconnect(); observer = null; promptObserver.disconnect();
    for (const ev of ['resize','realmsviewport','pageshow']) removeEventListener(ev,queue);
    guide.remove();
  }

  function conflicts() {
    return boxes.find(a => draft[profile()]?.[a.id] && boxes.some(b => a!==b && intersect(a,b)));
  }
  function status() {
    const conflict = conflicts();
    const note = dialog.querySelector('output');
    const message = conflict ? 'Move '+conflict.name+' clear of other controls' :
      selected ? pieces[selected] : 'Drag a control to move it';
    if (note.textContent!==message) note.textContent=message;
    note.classList.toggle('warning',!!conflict);
    dialog.querySelector('[data-action=save]').disabled = !!conflict;
  }
  function render() {
    const layer = dialog.querySelector('.layoutTargets');
    const active = new Set();
    for (const b of boxes) {
      if (!b.id) continue;
      active.add(b.id);
      let handle = layer.querySelector('[data-piece="'+b.id+'"]');
      if (!handle) {
        handle = document.createElement('button');
        handle.dataset.piece = b.id;
        handle.setAttribute('aria-label','Move '+b.name);
        layer.append(handle);
      }
      handle.classList.toggle('chosen',b.id===selected);
      Object.assign(handle.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
    }
    for (const el of [...layer.children]) if (!active.has(el.dataset.piece)) el.remove();
    dialog.querySelector('strong').textContent = innerWidth>innerHeight ? 'Landscape' : 'Portrait';
    status();
    if (!drag) dock();
  }
  function dock() {
    // Choose an open band on the current screen. The arrow swaps halves
    // when a player wants to place a control where the panel is sitting.
    const panel = dialog.querySelector('section');
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const half = dialog.dataset.dock;
    const mid = (bounds.top + bounds.bottom)/2;
    const min = half==='lower' ? mid : bounds.top, max = half==='upper' ? mid-h : bounds.bottom-h;
    let best = Infinity, pick;
    for (let i=0;i<=24;i++) {
      const y = min + Math.max(0,max-min)*i/24;
      const right = y < bounds.railEnd ? bounds.rail : bounds.right;
      for (const f of [.5,0,1]) {
        const x = bounds.left + Math.max(0,right-bounds.left-w)*f;
        const area = {x:x-4,y:y-4,w:w+8,h:h+8};
        const score = boxes.filter(b=>intersect(area,b)).length*100 + Math.abs(y+h*.5 - mid*(half==='lower'?1.36:.77))/bounds.bottom*12 + Math.abs(f-.5);
        if (score<best) { best=score; pick={x,y}; }
      }
    }
    panel.style.left = pick.x+'px';
    panel.style.top = pick.y+'px';
  }
  function move(id,x,y) {
    const b = boxes.find(box=>box.id===id);
    if (!b) return;
    const t = travel(b,bounds), key = profile();
    (draft[key] ||= {})[id] = [limit((x-t.x)/(t.w||1),0,1),limit((y-t.y)/(t.h||1),0,1)];
    queue();
  }
  function edit(trigger) {
    if (dialog) return;
    draft = readLayouts(JSON.stringify(saved));
    dialog = document.createElement('dialog');
    dialog.id = 'layoutEditor';
    dialog.tabIndex = -1;
    dialog.setAttribute('aria-label','Customize HUD. Drag controls or use arrow keys to position them.');
    dialog.innerHTML = `<div class="layoutTargets"></div>
      <section><header><strong></strong><output aria-live="polite"></output></header>
        <div><button data-action="dock" aria-label="Move this panel" title="Move panel">↕</button>
        <button data-action="reset">Reset</button><button data-action="cancel">Cancel</button>
        <button data-action="save">Save</button></div>
      </section>`;
    document.body.classList.add('editingHud');
    document.body.append(dialog);
    dialog.showModal();
    dialog.focus({preventScroll:true});
    watch();
    queue();
    function finish() {
      const el = dialog;
      dialog = draft = selected = drag = null;
      document.body.classList.remove('editingHud');
      el.close(); el.remove();
      restore();
      trigger.focus({preventScroll:true});
    }
    dialog.oncancel = e => { e.preventDefault(); finish(); };
    dialog.onclick = e => {
      const action = e.target.dataset.action;
      if (drag) return;
      if (action==='dock') {
        const r = dialog.querySelector('section').getBoundingClientRect();
        dialog.dataset.dock = r.top+r.height/2 > innerHeight/2 ? 'upper' : 'lower';
        dock();
      }
      if (action==='reset') { delete draft[profile()]; selected = null; queue(); }
      if (action==='cancel') finish();
      if (action==='save') {
        if (frame) { cancelAnimationFrame(frame); refresh(); }
        if (conflicts()) return;
        try {
          if (Object.keys(draft).length) localStorage.setItem(KEY,JSON.stringify(draft));
          else localStorage.removeItem(KEY);
        } catch {
          dialog.querySelector('output').textContent = 'Unable to save on this device';
          return;
        }
        saved = draft;
        finish();
      }
    };
    dialog.onpointerdown = e => {
      const id = e.target.dataset.piece;
      if (!id || drag || e.button!==0) return;
      const box = boxes.find(b=>b.id===id);
      if (!box) return;
      e.target.setPointerCapture(e.pointerId);
      selected = id;
      drag = {pointer:e.pointerId,dx:e.clientX-box.x,dy:e.clientY-box.y};
      dialog.classList.add('dragging');
      render();
    };
    dialog.onpointermove = e => {
      if (drag?.pointer===e.pointerId) move(selected,e.clientX-drag.dx,e.clientY-drag.dy);
    };
    dialog.onlostpointercapture = dialog.onpointerup = dialog.onpointercancel = e => {
      if (drag?.pointer!==e.pointerId) return;
      drag = null;
      delete dialog.dataset.dock;
      dialog.classList.remove('dragging');
      queue();
    };
    dialog.onkeydown = e => {
      e.stopPropagation();
      const id = e.target.dataset.piece, step = e.shiftKey ? 10 : 2;
      if (!id || !e.key.startsWith('Arrow')) return;
      const box = boxes.find(b=>b.id===id);
      if (!box) return;
      e.preventDefault();
      selected = id;
      move(id,box.x+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
        box.y+step*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
    };
    dialog.onkeyup = e => e.stopPropagation();
    for (const type of ['touchstart','touchmove','touchend','click','pointerdown'])
      dialog.addEventListener(type,e=>e.stopPropagation());
  }
  if (Object.keys(saved).length) watch();
  return {edit,resize:()=>{ if (observer) queue(); }};
}
