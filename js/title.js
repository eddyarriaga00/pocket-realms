import {openingGuide,saveAdvice} from './eclipse/field-guide.js';
import {openings,wardStart} from './eclipse/starts.js';
import {parseSlot,protectedSlot,usable} from './save-guard.js';
import {roll,recordedSave,remember} from './eclipse/memorial.js';
import {heroAge,heroIcon,ageLabel,chapterFor} from './eclipse/growth.js';
import { HEROES, journeyName } from './party.js';
import { unlock, isMuted, setMuted, music, sfx } from './audio.js';

const $ = s => document.querySelector(s);
const portrait = (id,save) => heroIcon(id,save?heroAge(save.stats?.lostForest):12);
const slotLabel = i => 'Slot 0' + i;
const places = {forest:'The Lost Forest', ward:'Arlen Ward', academy:'Aetheris', coast:'The Lantern Coast'};
function stats(d) {
  const scene = chapterFor(d), level = 'Lv ' + (+d.lvl || 1);
  if (scene === 'coast') return level + ' · Floor ' + (+d.floor || 1) + ' · Day ' + (+d.day || 1);
  const f = d.stats.lostForest;
  const chapter = places[scene] + ' · ' + ageLabel(f, f.done ? 18 : undefined);
  if (f.done) return chapter + ' · ' + level;
  return f.away ? chapter + ' · Exploring' : chapter;
}

function continueDetails(save, blades) {
  const f = save.stats?.lostForest;
  if (!f?.campaign) return stats(save) + ' · ' + (f?.mode==='hardcore' ? 'Hardcore' : blades[save.blade] || blades[1]);
  // The chapter already appears above the name. Don't advertise a weapon
  // before Elias gives it to you or while you're playing as someone else.
  const detail = [ageLabel(f, f.done ? 18 : undefined), 'Lv ' + (+save.lvl || 1)];
  if (f.away && !f.done) detail.push('Exploring');
  if (save.floor > 1 && (f.away || f.done)) detail.push('Floor ' + save.floor);
  if (f.mode === 'hardcore') detail.push('Hardcore');
  return detail.join(' · ');
}

function decodeSave(code) {
  if (!code.startsWith('PR1:') || code.length > 16e6) throw Error();
  const raw = decodeURIComponent(escape(atob(code.slice(4)))), d = parseSlot(raw,true);
  if(!usable(d))throw Error();
  if (!d?.inv || typeof d.inv !== 'object' || raw.length > 3e6) throw Error();
  for (const k of ['x', 'y', 'hp', 'maxHp', 'lvl']) if (!Number.isFinite(d[k])) throw Error();
  if (d.lvl < 1 || !Number.isSafeInteger(d.lvl) || d.maxHp < 1 || d.maxHp > 1e6) throw Error();
  if(d.memorial||d.stats?.lostForest?.mode==='hardcore')throw Error();
  for (const n of Object.values(d.inv)) if (!Number.isFinite(+n)) throw Error();
  return raw;
}

// No world, render loop or model downloads while the player is choosing.
export function chooseJourney(initial, slotKey, vault, version, floors, blades) {
  return new Promise(resolve => {
    let slot = initial, avatar, saved, draft, interrupted, launching = false;
    const menu = $('#start'), input = $('#name'), grid = $('#optAvatar');
    const checking = i => vault.checking?.has(slotKey(i));
    function lockedSlot(i){
      if(vault.unrestored?.has(slotKey(i)))return true;
      try{return protectedSlot(localStorage.getItem(slotKey(i)))}catch{return false}
    }
    // Keep v1 distinct from an empty slot and respect explicit deletions.
    function source(i,strict=false){
      try{
        const key=slotKey(i),raw=localStorage.getItem(key);
        const legacy=raw===null && i===1 && !localStorage.getItem('pocketrealms.gone.'+key);
        return legacy?localStorage.getItem('pocketrealms.save.v1'):raw;
      }catch(error){if(strict)throw error;return null}
    }
    let selectedSource;
    function read(i,raw=source(i)) {
      try {
        if(lockedSlot(i))return null;
        return recordedSave(JSON.parse(raw||'null'));
      } catch { return null; }
    }
    const hero = d => HEROES[+d?.look?.avatar] ? +d.look.avatar : 1;
    function show(id) {
      const from = menu.dataset.page;
      for (const section of menu.querySelectorAll(":scope > section")) section.hidden = section.id !== id;
      menu.dataset.page = id;
      const page = $('#' + id);
      page.scrollTop = 0;
      // Preserve the keyboard's place when switching between menu pages.
      if (!from || from === id || menu.classList.contains('gated')) return;
      const back = from === 'creator' && !$('#editLook').hidden ? '#editLook'
        : from === 'saves' ? '#bSaves' : from === 'helpPop' ? '#bHelp' : '#tapGo';
      (id === 'landing' ? $(back) : page.querySelector('nav button'))?.focus();
    }
    const opening=document.createElement('select');
    opening.id='storyStart';
    opening.setAttribute('aria-label','Starting chapter');
    for(const [key,age,label] of openings) opening.add(new Option('Age '+age+' · '+label,key));
    $('#heroAge').after(opening);
    const summary=document.createElement('span');
    summary.id='openingNote';
    summary.setAttribute('aria-live','polite');
    opening.setAttribute('aria-describedby',summary.id);
    const journeyLabel=$('#creator .nameRow label');
    journeyLabel.after(summary);
    const starts=new Map();
    opening.onchange=()=>{
      starts.set(slot,opening.value);
      previews($('#pickFaces').getAttribute('aria-pressed')==='true');
    };
    let mode;
    function difficulty(value){
      mode=value==='hardcore'?'hardcore':'standard';
      const b=$('#difficulty');
      b.hidden=!!saved;
      b.setAttribute('aria-pressed',String(mode==='hardcore'));
      b.textContent=mode==='hardcore'?'Hardcore ◆':'Standard ◇';
    }
    $('#difficulty').onclick=()=>{
      if(saved)return;
      if(mode==='hardcore')difficulty('standard');
      else if(confirm('Hardcore gives you one life. Death ends this character permanently and leaves a memorial on this device. Backup transfers are disabled. Standard lets you wake at shelter and recover your materials. Enable Hardcore?'))difficulty('hardcore');
    };
    function home(i) {
      slot = i;
      selectedSource=source(i);
      saved=read(i,selectedSource);
      // A killed tab can return to the picker without auto-launching 3D again.
      draft = null;
      if (!saved) try {
        const d = JSON.parse(sessionStorage.getItem(slotKey(i) + '.draft'));
        if (d?.time > Date.now() - 3600000 && HEROES[d.avatar]) draft = d;
      } catch {}
      const locked=!!saved||q.has('nochild');
      opening.hidden=locked;
      $('#heroAge').style.display=locked?'':'none';
      opening.value=starts.get(slot)??(q.has('canon')?'canon':draft?.opening||'child');
      interrupted = !!draft;
      try {
        interrupted ||= !!saved && +sessionStorage.getItem(slotKey(i) + '.active') > Date.now() - 3600000 &&
          (document.wasDiscarded || performance.getEntriesByType('navigation')[0]?.type === 'reload');
      } catch {}
      difficulty(saved?.stats?.lostForest?.mode||draft?.mode);
      avatar = draft?.avatar || hero(saved);
      input.value = journeyName(avatar,saved);
      $('#coverHero').src = portrait(avatar,saved);
      const scene = chapterFor(saved);
      const eclipse = scene !== 'coast';
      menu.classList.toggle('eclipse', eclipse);
      menu.dataset.chapter=scene;
      $('#landing header small').textContent = eclipse ? 'Eclipse' : 'The Lantern Coast';
      const chapter = eclipse ? places[scene] : floors[saved.floor || 1]?.name || 'The coast';
      $('#chapter').textContent = slotLabel(i) + '  ✦  ' + (saved ? chapter : 'Prologue');
      $('#contName').textContent = saved ? journeyName(hero(saved),saved) : 'The Lost Forest';
      $('#contSub').textContent = saved ? continueDetails(saved, blades) : 'Chapter One · Why we leave a light';
      $('#tapTxt').textContent = saved ? interrupted ? 'Resume last save' : 'Continue' : draft ? 'Review your hero' : 'Choose a hero';
      $('#editLook').hidden = !saved||!!saved.memorial;
      if(saved?.memorial){
        $('#chapter').textContent=slotLabel(i)+' ✦ In remembrance';
        $('#contSub').textContent='Hardcore · Age '+saved.memorial.age+' · '+saved.memorial.cause;
        $('#tapTxt').textContent='View journeys';
      }
      $('#tapGo').disabled = !!checking(i);
      if(checking(i)){
        $('#contName').textContent='Checking backups';
        $('#contSub').textContent='Looking for a journey on this device.';
        $('#tapTxt').textContent='Checking…';
      }else if(vault.unrestored?.has(slotKey(i))){
        $('#contName').textContent='Backup protected';
        $('#contSub').textContent='Free up device space and reload to recover this journey.';
        $('#tapTxt').textContent='View journeys';
      }else if(lockedSlot(i)){
        $('#contName').textContent='Save protected';
        $('#contSub').textContent='This save is damaged or needs a newer version. Choose another slot or restore a backup.';
        $('#tapTxt').textContent='View journeys';
      }else if(vault.restored?.has(slotKey(i)))$('#contSub').textContent='Recovered from a local backup. '+$('#contSub').textContent;
      show('landing');
    }
    function select(id) {
      avatar = id;
      input.value = journeyName(avatar,saved);
      for (const b of grid.children) b.setAttribute('aria-pressed', String(+b.dataset.hero === id));
      $('#heroRole').textContent = HEROES[id].name + '  ✦  ' + HEROES[id].role;
    }
    for (const [id,h] of Object.entries(HEROES)) {
      const b = document.createElement('button');
      b.dataset.hero = id;
      b.dataset.element = h.el;
      b.innerHTML = '<img alt=""><b>' + h.name + '</b><span>' + h.el + '</span>';
      b.onclick = () => select(+id);
      grid.append(b);
    }
    function previews(face) {
      const start=opening.hidden?null:openings.find(([key])=>key===opening.value);
      journeyLabel.hidden=!!start;
      summary.hidden=!start;
      if(start){
        const lead=document.createElement('b');
        lead.textContent=start[1]===7?'Full story':start[1]===12?'Skip childhood':'Earlier years skipped';
        summary.replaceChildren(lead,start[3]);
      }
      const chosen=opening.hidden?null:wardStart(opening.value);
      const age=saved?heroAge(saved.stats?.lostForest):chosen?.stage.age??12;
      $('#heroAge').textContent=ageLabel(saved?.stats?.lostForest);
      $('#pickFaces').setAttribute('aria-pressed',String(face));
      $('#pickOutfits').setAttribute('aria-pressed',String(!face));
      for(const button of grid.children){
        const icon=button.querySelector('img');
        const id=button.dataset.hero;
        const src=heroIcon(id,age,face);
        icon.onerror=face?()=>{
          if(icon.getAttribute('src')!==src)return;
          icon.onerror=null;
          icon.classList.remove('closeup');
          icon.src=heroIcon(id,age);
        }:null;
        icon.classList.toggle('closeup',face);
        if(icon.getAttribute('src')!==src)icon.src=src;
      }
    }
    $('#pickFaces').onclick=()=>previews(true);
    $('#pickOutfits').onclick=()=>previews(false);
    function edit() {
      previews(true);
      select(avatar);
      $('#pickSlot').textContent = slotLabel(slot);
      $('#enter').textContent = saved ? 'Save & continue' : 'Begin Eclipse';
      show('creator');
    }
    function launch() {
      if (launching) return;
      if (checking(slot)){sfx('menuWarn');return}
      if (lockedSlot(slot)||read(slot)?.memorial){sfx('menuWarn');slots();return}
      if(source(slot)!==selectedSource){sfx('menuWarn');home(slot);return}
      launching = true;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
      try { unlock(); sfx('menuConfirm'); } catch {}
      try { localStorage.setItem('pocketrealms.slot', slot); } catch {}
      const choice = { slot, avatar, mode, opening: opening.hidden ? undefined : opening.value, name: journeyName(avatar,saved), interrupted };
      if (!saved) try {
        sessionStorage.setItem(slotKey(slot) + '.draft', JSON.stringify({ ...choice, time:Date.now() }));
      } catch {}
      // Boot-only data stays out of draft and checkpoint storage.
      choice.isClassic=!!saved&&!saved.stats?.lostForest?.campaign;
      const snapshot=selectedSource;
      selectedSource=null;
      choice.slotCurrent=()=>source(choice.slot)===snapshot;
      menu.classList.remove('on');
      const scene = wardStart(choice.opening)?'ward':chapterFor(saved), place = places[scene];
      $('#boot').dataset.scene = scene;
      $('#boot .edition').textContent = place;
      $('#bootMsg').textContent = 'Opening ' + place;
      $('#boot').style.display = '';
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(choice)));
    }
    /* One list, as on a Witcher or Elden Ring title: the secondary doors move under Continue. */
    { const list = document.createElement('div'); list.className = 'menuList';
      $('#bSaves').textContent = 'Journeys';
      list.append($('#editLook'), $('#bSaves'), ...menu.querySelectorAll('.optionLinks [data-options]'), $('#bHelp'), $('#pocketLogin'));
      $('#tapGo').after(list); }
    /* Touch to begin: the first touch wakes the sound, the title theme comes in, and the menu rises. */
    const q = new URLSearchParams(location.search);
    const begin = event => {
      if (event.type === 'keydown') {
        if (event.repeat || event.metaKey || event.ctrlKey || event.altKey ||
            !['Enter',' '].includes(event.key) || document.querySelector('dialog[open]')) return;
        event.preventDefault();
      }
      try { const woke = unlock(); music('title'); Promise.resolve(woke).then(() => sfx('menuWake')); } catch {}
      menu.classList.remove('gated');
      menu.classList.add('risen');
      $('#titleGate')?.remove();
      $('#landing').inert = false;
      removeEventListener('keydown', begin);
      if (!event.detail) $('#tapGo').focus({preventScroll:true});
    };
    if (q.has('gate') || !(navigator.webdriver || q.has('nogate'))) {
      const gate = document.createElement('button'); gate.id = 'titleGate'; gate.type = 'button';
      gate.innerHTML = '<span>Every road must carry a stranger home</span><b>Touch to begin</b>';
      $('#landing').inert = true;
      menu.append(gate); menu.classList.add('gated'); gate.onclick = begin; addEventListener('keydown', begin);
    } else menu.addEventListener('pointerdown', () => { try { unlock(); music('title'); } catch {} }, { once: true });
    // Capture: name the button before its own handler changes the page under it.
    menu.addEventListener('click', e => {
      const b = e.target.closest('button');
      if(e.target.closest('summary')){sfx('menuTab');return}
      // Opening a journey speaks for itself once launch() accepts it.
      if (!b || b.id === 'titleGate' || b.id === 'bSnd' || b.hasAttribute('data-options') || b.id === 'enter' || (b.id === 'tapGo' && saved && !lockedSlot(slot))) return;
      const cue = b.matches('[data-back],#pickBack') ? 'menuBack'
        : b.matches('#tapGo,#editLook,#bSaves,#bHelp,#pocketLogin') ? 'menuOpen'
        : b.matches('#pickFaces,#pickOutfits') ? 'menuTab'
        : b.closest('#journeys') ? (/^(Delete|Archive)$/.test(b.textContent) ? 'menuWarn' : 'menuSlot')
        : 'menuTap';
      try { sfx(cue); } catch {}
    }, true);
    $('#tapGo').onclick = () => lockedSlot(slot)?slots():saved ? launch() : edit();
    $('#editLook').onclick = edit;
    $('#enter').onclick = launch;
    $('#shuffle').onclick = () => select((avatar + Math.floor(Math.random()*5)) % 6 + 1);
    $('#pickBack').onclick = () => home(slot);
    $('#bHelp').onclick = () => {
      const f=saved?.stats?.lostForest;
      const key=f?.child&&!f.child.done?'child':f?.age===12?'canon':f?'age'+f.age:opening.value;
      openingGuide($('#helpPop .startGuide'),key);
      $('#guideBackup').textContent=saveAdvice(f?.mode==='hardcore');
      show('helpPop');
    };
    for (const b of menu.querySelectorAll('[data-back]')) b.onclick = () => home(slot);
    const sound = () => { $('#bSnd').textContent = isMuted() ? '♪ Sound off' : '♪ Sound on'; };
    $('#bSnd').onclick = () => { setMuted(!isMuted()); sound(); sfx('menuConfirm'); };
    sound();

    const target = $('#targetSlot'), code = $('#saveCode'), status = $('#codeStatus');
    // The title may be an old Safari tab. Bind actions to the exact
    // checkpoint displayed, including a legacy slot and an empty slot.
    const displayed=new Map(), notice=document.createElement('p');
    notice.setAttribute('role','status');
    $('#journeys').before(notice);
    function unchanged(i,expected=displayed.get(i),message=notice){
      try {
        if(source(i,true)===expected)return true;
        slotRows();
        message.textContent='Slot '+i+' changed. Review the updated journey and try again.';
      }catch{message.textContent='Could not check this slot. Check browser storage.'}
      message.hidden=false;
      return false;
    }
    function slotRows() {
      notice.hidden=true;
      notice.textContent='';
      $('#journeys').replaceChildren();
      for (const i of [1,2,3]) {
        const snapshot=source(i);
        displayed.set(i,snapshot);
        const d = read(i,snapshot), row = document.createElement('div');
        row.className = 'saveEntry';
        if(i===slot)row.dataset.selected='true';
        const b = document.createElement('button');
        b.innerHTML = (d ? '<img alt="" src="' + portrait(hero(d),d) + '">' : '<i>＋</i>') +
          '<span><small>' + slotLabel(i) + (i === slot ? ' · Selected' : '') + '</small><b></b>' +
          '</span>›';
        b.querySelector('span').append(d ? stats(d) : 'Empty slot');
        b.querySelector('b').textContent = d ? journeyName(hero(d),d) : 'New journey';
        if(checking(i)){
          b.disabled=true;
          b.querySelector('b').textContent='Checking backups';
          b.querySelector('span').lastChild.textContent='Please wait…';
        }else if(lockedSlot(i)){
          b.disabled=true;
          b.querySelector('b').textContent='Save protected';
          b.querySelector('span').lastChild.textContent=vault.unrestored?.has(slotKey(i))?'Free up space and reload':'Restore a backup below';
        }else if(d?.memorial){
          b.disabled=true;
          b.querySelector('span').lastChild.textContent='Fallen · Age '+d.memorial.age+' · Hardcore';
        }else if(d?.stats?.lostForest?.mode==='hardcore')b.querySelector('small').textContent+=' · Hardcore';
        b.onclick = () => { if(!unchanged(i,snapshot))return; home(i); if (!d) edit(); };
        row.append(b);
        if (d) {
          const del = document.createElement('button');
          del.textContent = d.memorial?'Archive':'Delete';
          del.setAttribute('aria-label',del.textContent+' '+slotLabel(i));
          del.onclick = () => {
            if(!unchanged(i,snapshot))return;
            const prompt=d.memorial?'Keep the memorial and free this slot for another character?':
              'Delete ' + journeyName(hero(d),d) + ' from slot ' + i + ' permanently?';
            if(!confirm(prompt)||!unchanged(i,snapshot))return;
            try{
              if(d.memorial)remember(d.memorial,vault);
              vault.removeSlot(slotKey(i));
            }catch{
              notice.hidden=false;
              notice.textContent='Could not free this slot. Check browser storage.';
              return;
            }
            try { sessionStorage.removeItem(slotKey(i) + '.draft'); } catch {}
            slots();
          };
          row.append(del);
        }
        $('#journeys').append(row);
      }
    }
    function slots() {
      slotRows();
      target.value = slot;
      code.value = status.textContent = '';
      for(const details of document.querySelectorAll('#saves details'))details.open=false;
      const book=$('#memorialRoll'),records=roll();
      book.hidden=!records.length;
      book.querySelector('div').replaceChildren(...records.map(r=>{
        const p=document.createElement('p');
        p.textContent=r.name+' · Age '+r.age+' · Lv '+r.level+' · '+r.place+' · '+r.cause;
        return p;
      }));
      show('saves');
    }
    $('#bSaves').onclick = slots;
    target.onchange = () => { code.value = status.textContent = ''; };
    $('#copyCode').onclick = async () => {
      const i=+target.value;
      if(!unchanged(i,displayed.get(i),status))return;
      const d = read(i);
      if (!d) { status.textContent = 'This slot is empty.'; return; }
      if(d.stats?.lostForest?.mode==='hardcore'){status.textContent='Hardcore journeys stay on this device.';return}
      code.value = 'PR1:' + btoa(unescape(encodeURIComponent(JSON.stringify(d))));
      code.select();
      try { await navigator.clipboard.writeText(code.value); status.textContent = 'Copied.'; }
      catch { status.textContent = 'Copy the selected code.'; }
    };
    const previous=document.createElement('button');
    previous.textContent='Recover previous save';
    status.before(previous);
    previous.onclick=async()=>{
      const i=+target.value,k=slotKey(i);
      if(checking(i)||vault.unrestored?.has(k)){status.textContent='Finish recovering this slot first.';return}
      previous.disabled=true;
      try{
        const before=displayed.get(i);
        if(!unchanged(i,before,status))return;
        const backups=await vault.all();
        if(i!==+target.value||menu.dataset.page!=='saves'||!unchanged(i,before,status))return;
        const raw=backups[k+'.previous'];
        const current=read(i);
        if(!raw||raw===before||protectedSlot(raw)||localStorage.getItem('pocketrealms.gone.'+k)||
          current?.memorial||current?.stats?.lostForest?.mode==='hardcore'){
          status.textContent='No earlier checkpoint available for this slot.';return;
        }
        const old=parseSlot(raw);
        if(old.memorial||old.stats?.lostForest?.mode==='hardcore'){
          status.textContent='Hardcore journeys cannot be rewound.';return;
        }
        if(!confirm('Replace slot '+i+' with its previous checkpoint? '+stats(old)))return;
        if(!unchanged(i,before,status))return;
        localStorage.setItem(k,raw);
        vault.mirror(k,true);
        vault.restored??=new Set();
        vault.restored.add(k);
        home(i);
      }catch{status.textContent='Could not recover. Check browser storage.'}
      finally{previous.disabled=false}
    };
    $('#restoreCode').onclick = () => {
      let raw;
      try { raw = decodeSave(code.value.trim()); }
      catch { status.textContent = 'Check your backup code.'; return; }
      const i = +target.value, k = slotKey(i);
      if(checking(i)){status.textContent='Checking backups. Try again in a moment.';return}
      if(vault.unrestored?.has(k)){status.textContent='Free up space and reload first.';return}
      const before=displayed.get(i);
      if(!unchanged(i,before,status))return;
      if(read(i)?.memorial){status.textContent='Archive the memorial before reusing this slot.';return}
      if ((read(i)||lockedSlot(i)) && !confirm('Replace the save in slot ' + i + '?')) return;
      if(!unchanged(i,before,status))return;
      try {
        localStorage.setItem(k, raw);
        vault.restored?.delete(k);
        localStorage.removeItem('pocketrealms.gone.' + k);
        vault.mirror(k, true);
      } catch { status.textContent = 'Could not restore. Check storage space.'; return; }
      home(i);
    };
    $('#kick').textContent = version.split(' ')[1];
    window.render_game_to_text = () => JSON.stringify({started:false, screen:menu.dataset.page, slot, avatar});
    window.advanceTime = () => {};
    home(slot);
    vault.discovery?.then(() => {
      if (launching) return;
      if (menu.dataset.page === 'landing') home(slot);
      if (menu.dataset.page === 'saves') slotRows();
    });
    menu.classList.add('ready');
    $('#boot').style.display = 'none';
    if (new URLSearchParams(location.search).has('boss')) launch();
  });
}
