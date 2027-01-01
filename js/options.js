import { DIALOGUE, getDialogue, setDialogue, isMuted, setMuted } from './audio.js';

// Use the same controls before starting a journey and while paused.
export function dialoguePicker(quick = false) {
  const current = getDialogue();
  return `<div class="dialoguePick" role="group" aria-label="Dialogue">
    <div class="dialogueHead"><b>Dialogue</b>${quick ? `<button type="button" data-quick-sound role="switch" aria-label="Game sound" aria-checked="${!isMuted()}">Sound ${isMuted()?'off':'on'}</button>` : ''}</div>
    <div class="dialogueModes">${DIALOGUE.map(([key,name]) =>
      `<button type="button" data-dialogue="${key}" aria-pressed="${key === current}">${name}</button>`).join('')}</div>
    <div class="dialogueMuted" role="status">Sound is off. Subtitles will show.</div>
    <div class="dialogueQuiet" role="status">Raise Effects in Settings to hear voices.</div>
  </div>`;
}

function changeDialogue(button) {
  if (button.dataset.dialogue) {
    setDialogue(button.dataset.dialogue);
    for (const b of document.querySelectorAll('[data-dialogue]'))
      b.setAttribute('aria-pressed', String(b.dataset.dialogue === getDialogue()));
    return;
  }
  setMuted(!isMuted());
  const label = isMuted() ? 'Sound off' : 'Sound on';
  for (const b of document.querySelectorAll('[data-quick-sound]')) {
    b.setAttribute('aria-checked', String(!isMuted()));
    b.textContent = label;
  }
  const titleSound = document.querySelector('#bSnd');
  if (titleSound) titleSound.textContent = '♪ ' + label;
  const toggle = document.querySelector('[data-set="sound"]');
  toggle?.classList.toggle('on', !isMuted());
  toggle?.setAttribute('aria-checked', String(!isMuted()));
}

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
    form.innerHTML = dialoguePicker(true) + fields.map(([group,rows]) =>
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

  // The menu and automatic updater share a single installer. Title and game
  // startup never wait for a network request or for offline storage.
  const installedKey = 'pocketrealms.offlineVersion';
  const shortcut = document.querySelector('#landing [data-options="offline"]');
  const connection = navigator.connection;
  const unknown = () => !connection?.type || connection.type === 'unknown';
  const allowed = () => navigator.onLine !== false && !connection?.saveData &&
    (connection?.type === 'wifi' || (unknown() && settings.offlineAny === true));
  const label = text => { if (shortcut) shortcut.textContent = text; };
  const format = bytes => bytes < 1e6 ? Math.ceil(bytes / 1000) + ' KB' : (bytes / 1e6).toFixed(1) + ' MB';
  let instance, job, checking, view, paused = false, seq = 0, lastCheck = -Infinity;
  function installer() {
    return instance ??= import('./offline-pack.js').then(m => m.createOfflinePack()).catch(e => {
      instance = null;
      throw e;
    });
  }
  function render(s) {
    const update = s.state === 'update';
    const partial = s.state === 'partial';
    label(update ? 'Update offline' : partial ? 'Resume download' : 'Play offline');
    if (!view) return;
    const {status, hint, size, action, bar} = view;
    action.hidden = false;
    bar.hidden = true;
    status.textContent = update ? 'Update available' : s.offlineReady ? 'Ready offline' : partial ? 'Download paused' : 'Take the world with you';
    hint.textContent = update ? 'Your offline copy stays playable until the new files are ready.' :
      s.offlineReady ? 'All chapters are saved here. Reopen after an update to use the new files.' :
      'Save every chapter, voice and song here. Keep the game open while downloading.';
    size.textContent = update && Number.isFinite(s.updateBytes) ? 'Changes · ' + format(s.updateBytes) :
      s.totalBytes ? 'Full game · ' + format(s.totalBytes) : '';
    action.textContent = update ? 'Download update' : s.offlineReady ? 'Check and repair' : partial ? 'Resume download' : 'Download game';
    action.disabled = false;
    if (s.state === 'unsupported') {
      status.textContent = 'Storage unavailable';
      hint.textContent = 'Open the secure game link in a browser that allows offline storage.';
      action.hidden = true;
    }
  }
  function progress() {
    if (!view || !job) return;
    const {status, hint, action, bar, size} = view;
    const p = job.progress;
    status.textContent = job.auto ? 'Updating offline copy…' : !p || p.phase === 'checking' ? 'Checking files…' : 'Saving the game…';
    hint.textContent = job.auto ? 'You can keep playing. Only new or changed files need downloading.' :
      'Keep the game open. You can pause and resume here.';
    action.hidden = false;
    action.textContent = 'Pause';
    action.disabled = job.controller.signal.aborted;
    bar.hidden = false;
    if (p?.totalBytes) {
      bar.max = p.totalBytes;
      bar.value = p.doneBytes;
      size.textContent = p.fetchedBytes != null && job.auto
        ? format(p.fetchedBytes) + ' downloaded · ' + Math.floor(100 * p.doneBytes / p.totalBytes) + '% checked'
        : format(p.doneBytes) + ' of ' + format(p.totalBytes) + ' checked';
    } else {
      bar.removeAttribute('value');
      size.textContent = '';
    }
  }
  async function run(auto, previouslyInstalled = false) {
    if (job || (auto && (!allowed() || paused))) return;
    const controller = new AbortController();
    const signal = controller.signal;
    job = {controller, auto};
    seq++;
    progress();
    let next = 0;
    try {
      const pack = await installer();
      if (signal.aborted) throw signal.reason;
      const opts = {signal, previouslyInstalled, onProgress(p) {
        if (signal.aborted || performance.now() < next) return;
        next = performance.now() + 120;
        job.progress = p;
        if (auto) label('Updating…');
        progress();
      }};
      let saved = auto ? await pack.update(opts) : await pack.download(opts);
      if (saved.deferred) {
        label('Update offline');
        if (view) {
          view.status.textContent = 'Update waiting';
          view.hint.textContent = 'Close older game tabs, then reopen the game to update safely.';
          view.bar.hidden = view.action.hidden = true;
          view.size.textContent = '';
        }
        return;
      }
      if (saved.result === 'busy' || saved.result === 'none') {
        if (!view) return;
        saved = await pack.status({check:false});
      }
      if (saved?.offlineReady && saved.state === 'ready') {
        try { localStorage.setItem(installedKey,current); } catch {}
      }
      render(saved);
    } catch (e) {
      const stopped = signal.aborted || e?.code === 'cancelled';
      if (auto) label('Update offline');
      if (view) {
        view.status.textContent = stopped ? 'Download paused' : 'Download incomplete';
        view.hint.textContent = stopped ? 'Resume when you’re ready. Finished files will be reused.' : e.message;
        view.bar.hidden = true;
        view.size.textContent = '';
        view.action.textContent = stopped ? 'Resume download' : 'Try again';
        view.action.disabled = false;
      }
    } finally {
      job = null;
      // Wi-Fi can return before a previous request has finished cancelling.
      if (auto && signal.aborted && !paused && allowed()) setTimeout(automatic, 0);
    }
  }
  async function automatic() {
    if (!allowed()) {
      if (job?.auto) job.controller.abort();
      return;
    }
    if (checking || job || paused || document.hidden) return;
    checking = true;
    try {
      // Fresh players and partially downloaded first installs stay manual.
      let previouslyInstalled = false;
      try { previouslyInstalled = !!localStorage.getItem(installedKey); } catch {}
      if (previouslyInstalled || await caches.match('pack-active.json',{cacheName:'pocketrealms-pack-meta'})) {
        lastCheck = performance.now();
        await run(true, previouslyInstalled);
      }
    } catch { /* Offline storage may be unavailable. Local play is independent. */ }
    finally { checking = false; }
  }
  try {
    const installed = localStorage.getItem(installedKey);
    if (installed && installed !== current) label('Update offline');
  } catch {}
  // A change event can also mean a slight variation in connection speed.
  let eligible = allowed();
  function networkChanged() {
    view?.network();
    const ok = allowed();
    if (ok === eligible) return;
    eligible = ok;
    automatic();
  }
  addEventListener('online', networkChanged);
  addEventListener('offline', networkChanged);
  connection?.addEventListener?.('change', networkChanged);
  // Returning to a Home Screen app may restore a page without a fresh launch.
  const resume = () => { if (!document.hidden && performance.now() - lastCheck > 60000) automatic(); };
  document.addEventListener('visibilitychange', resume);
  addEventListener('pageshow', e => { if (e.persisted) resume(); });
  automatic();

  async function offline() {
    const panel = document.createElement('section');
    panel.className = 'offlineGame';
    panel.innerHTML = `
      <h3 role="status">Checking this device…</h3>
      <p></p>
      <progress aria-label="Offline files" hidden></progress>
      <div></div>
      <button disabled>Download game</button>
      <p class="network"></p>
      <label><span>Automatic updates<small>May use cellular data.</small></span>
        <input type="checkbox" role="switch"></label>
      <p>Sign-in and chat need internet. Clearing site data can erase saves.</p>`;
    content.replaceChildren(panel);
    const [status, hint, bar, size, action, note, permission] = panel.children;
    const toggle = permission.querySelector('input');
    function network() {
      permission.hidden = !unknown();
      toggle.checked = settings.offlineAny === true;
      note.textContent = connection?.saveData ? 'Data Saver has paused automatic updates.' :
        unknown() ? 'This browser can’t tell Wi-Fi from cellular.' :
        'Updates run on Wi-Fi when you open the game. Data Saver pauses them.';
    }
    view = {status, hint, bar, size, action, network};
    network();
    toggle.onchange = () => {
      settings.offlineAny = toggle.checked;
      networkChanged();
      if (!persist()) note.textContent = 'This choice applies for this session only.';
    };
    action.onclick = () => {
      if (job) {
        paused = true;
        action.disabled = true;
        job.controller.abort();
      } else {
        paused = false;
        run(false);
      }
    };
    if (job) return progress();
    const request = ++seq;
    try {
      const s = await (await installer()).status();
      if (seq === request) render(s);
    } catch {
      if (seq !== request) return;
      status.textContent = 'Couldn’t check this device';
      hint.textContent = 'Check your connection and allow site storage.';
      action.disabled = false;
      action.textContent = 'Try again';
      action.onclick = offline;
    }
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
    const pick = e.target.closest('[data-dialogue],[data-quick-sound]');
    if (pick) {
      changeDialogue(pick);
      if (!dialog.open) sound?.('ui');
      return;
    }
    const button = e.target.closest('[data-options]');
    if (!button || dialog.open) return;
    opener = button;
    const section = button.dataset.options;
    title.textContent = section === 'offline' ? 'Play offline' : section === 'news' ? 'What’s new' : 'Accessibility';
    dialog.showModal();
    sound?.('menuOpen');
    if (section === 'offline') offline();
    else if (section === 'news') news();
    else access();
    content.scrollTop = 0;
    dialog.querySelector('button').focus({preventScroll:true});
  });
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target.closest('summary')||content.contains(e.target.closest('button')))sound?.('menuTab');
  });
  dialog.addEventListener('close',()=>{
    if (dialog.open) return;
    view = null;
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
