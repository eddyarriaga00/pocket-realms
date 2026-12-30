// Available before the renderer starts and from the paused Settings menu.
const fields = [
  ['Reading', [
    ['largeText','Larger text','Increase dialogue, journal, item descriptions and settings text.'],
    ['contrast','High contrast','Darken panels and brighten text, outlines and keyboard focus.'],
    ['instant','Instant dialogue','Show the whole line at once. Continue unlocks after its reading time.'],
    ['longMessages','Extra reading time','Keep notifications, chat and objective hints visible twice as long.'],
    ['quietHUD','Hide floating chat','Keep messages in chat history without showing them over the world.']
  ]],
  ['Time and weather', [
    ['longDays','Longer days','A full day takes twelve minutes instead of six. Story scenes keep their intended light.'],
    ['lightWeather','Lighter weather effects','Show fewer raindrops, flakes and drifting leaves. Weather still affects play.']
  ]],
  ['Motion and light', [
    ['reduceMotion','Reduce motion','Skip dives and cinematic camera moves, stop shake and limit menu motion.'],
    ['calm','Gentle flashes','Soften damage, lightning and burst effects.'],
    ['steady','Steady camera','Stop impact shake and recoil without changing the rest of the animations.']
  ]],
  ['Touch and feedback', [
    ['tapSight','One-tap Elemental Sight','Use the Sight button beside zoom instead of holding the minimap. Tap again to stop.'],
    ['lefty','Left-handed controls','Move the stick to the right and actions to the left.'],
    ['vib','Vibration','Haptic feedback on supported phones.']
  ]]
];

export function installOptions(settings, version, persist, sound) {
  const dialog = document.querySelector('#options');
  const content = dialog.querySelector('article');
  const title = dialog.querySelector('h2');
  const current = version.split(' ')[1];
  const seenKey = 'pocketrealms.readUpdates';
  let fetched, onChange, opener;
  function apply() {
    for (const key of ['largeText','contrast','reduceMotion','quietHUD','calm','tapSight'])
      document.body.classList.toggle(key, !!settings[key]);
  }
  apply();
  function badge() {
    let unread = true;
    try { unread = localStorage.getItem(seenKey) !== current; } catch {}
    for (const b of document.querySelectorAll('[data-options="news"]')) {
      b.classList.toggle('unread',unread);
      b.setAttribute('aria-label', unread ? 'What’s new, unread update' : 'What’s new');
    }
  }
  badge();

  function access() {
    const form = document.createElement('div');
    form.innerHTML = fields.map(([group,rows]) =>
      `<fieldset><legend>${group}</legend>${rows.map(([key,name,hint])=>
        `<label><span><b>${name}</b><small id="hint-${key}">${hint}</small></span>
          <span class="optionToggle"><input type="checkbox" role="switch" aria-describedby="hint-${key}" name="${key}" ${settings[key]?'checked':''} aria-label="${name}">
            <span aria-hidden="true">${settings[key]?'On':'Off'}</span></span></label>`
      ).join('')}</fieldset>`
    ).join('') + '<p role="status">Changes apply immediately to all save slots on this device.</p>';
    form.onchange = e => {
      const input = e.target;
      settings[input.name] = input.checked;
      input.nextElementSibling.textContent = input.checked ? 'On' : 'Off';
      sound?.('menuTap');
      apply();
      form.querySelector('[role=status]').textContent = persist() ? 'Saved for all slots on this device.' : 'Applied for this session. Storage is unavailable.';
      onChange?.(input.name);
    };
    content.replaceChildren(form);
  }

  function release(row, expanded) {
    const card = document.createElement('details');
    card.open = expanded;
    const head = document.createElement('summary'), tag = document.createElement('small');
    tag.textContent = 'v' + row.v + '  ·  ' + row.date;
    head.append(tag, row.name);
    card.append(head);
    if(row.id==='2026-12-18a'){
      const art=document.createElement('img');
      art.src='icons/eclipse/thread-home.svg';
      art.alt='';art.width=720;art.height=218;
      art.style.cssText='width:100%;height:auto;border-radius:9px;margin:0 0 12px';
      card.append(art);
    }
    for (const line of row.lines) { const [category,value] = typeof line === 'string' ? ['new', line] : line; /* notes are stored either as plain sentences or as [kind, text] pairs */
      const [kind, text] = Array.isArray(value) ? value : [category,value];
      const item = document.createElement('p'), label = document.createElement('b');
      label.textContent = kind;
      item.append(label,text);
      card.append(item);
    }
    return card;
  }
  async function news() {
    const panel = document.createElement('div');
    content.replaceChildren(panel);
    panel.textContent = 'Loading release notes…';
    try {
      fetched ||= fetch('updates.json',{cache:'no-cache'}).then(r=>{
        if (!r.ok) throw Error();
        return r.json();
      });
      const rows = await fetched;
      if (!panel.isConnected || !dialog.open) return;
      if (!rows.length) throw Error();
      const more = document.createElement('button');
      more.textContent = 'Show earlier updates';
      let index = 0;
      more.onclick = () => {
        for (const row of rows.slice(index,index+5)) more.before(release(row,index++===0));
        if (index>=rows.length) more.remove();
      };
      panel.replaceChildren(more);
      more.onclick();
      if ('v'+rows[0].v === current) {
        try { localStorage.setItem(seenKey,current); } catch {}
        badge();
      }
    } catch {
      fetched = null;
      const retry = document.createElement('button');
      retry.textContent = 'Try again';
      retry.onclick = news;
      panel.replaceChildren('Release notes unavailable. Check your connection.',retry);
    }
  }

  document.addEventListener('click',e=>{
    const button = e.target.closest('[data-options]');
    if (!button || dialog.open) return;
    opener = button;
    const updates = button.dataset.options === 'news';
    title.textContent = updates ? 'What’s new' : 'Accessibility';
    dialog.showModal();
    sound?.('menuOpen');
    if (updates) news(); else access();
    content.scrollTop = 0;
    dialog.querySelector('button').focus({preventScroll:true});
  });
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target.closest('summary')||content.contains(e.target.closest('button')))sound?.('menuTab');
  });
  dialog.addEventListener('close',()=>{
    if (dialog.open) return;
    content.replaceChildren();
    sound?.('menuBack');
    if (opener?.isConnected && !document.querySelector('dialog[open]')) opener.focus({preventScroll:true});
    opener = null;
  });
  // Keep native Escape, Space and tab navigation out of gameplay key bindings.
  for (const event of ['keydown','keyup']) window.addEventListener(event,e=>{
    if (dialog.open) e.stopImmediatePropagation();
  },true);
  return {badge, listen(fn) { onChange = fn; }};
}
