// Inline linework keeps the field menu usable offline, without a font or sprite fetch.
const marks = {
  notes:'M4 17 17 4l3 3L7 20l-4 1zM14 7l3 3M12 20h9',
  relic:'M12 2l8 8-8 12-8-12zM4 10h16M12 2 9 10l3 12 3-12z',
  cup:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 6 5 6m9-6h4q0 6-5 6M12 14v6m-5 1h10',
  guide:'M12 2l9 10-9 10-9-10ZM9 15l2-4 4-2-2 4z',
  eclipse:'M21 11a9 9 0 1 1-8-8A8 8 0 0 0 21 11ZM18 2v6m-3-3h6',
  resume:'M6 3l14 9-14 9z',
  journal:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17m6-14v17',
  pack:'M9 5V3h6v2M4 10q0-5 5-5h6q5 0 5 5v11H4zM4 10l8 4 8-4M12 14v3',
  ride:'M6 21c3-4 6-5 6-10l-6 4-3-3 6-7 1-3 3 3c6 1 8 9 8 16H6ZM9 9h1M5 10l3 3',
  pets:'M7 21q-6-1 0-7 5-7 10 0 6 6 0 7l-5-1zM3 8l1 2m4-7 1 3m7-3-1 3m6 2-1 2',
  craft:'M3 20L15 8m-5-2 4-4 8 8-4 4zM4 4l5 5m6 6 6 6',
  armour:'M12 2l9 4q0 11-9 16Q3 17 3 6zM12 6v11',
  arts:'M12 1l3 8 7 3-7 3-3 8-3-8-7-3 7-3z',
  home:'M1 12L12 2l11 10M5 9v12h14V9M10 21v-7h4v7',
  beast:'M3 3l7 5h4l7-5-2 12-7 7-7-7zM7 12l2 2m8-2-2 2',
  med:'M21 15A10 10 0 0 1 9 3a10 10 0 1 0 12 12Z',
  self:'M12 3a4 4 0 1 0 .01 0M3 21q1-7 9-7t9 7z',
  set:'M2 7h4m5 0h11M6 4h5v6H6zM2 17h11m5 0h4m-9-3h5v6h-5z'
};

export function pauseMenu({esc,rows,name,portrait,clock,hardcore,level,hp,maxHp,xp,next,title,hint,armour,pin,ready,dialogue=''}) {
  const meter = (label,value,total) => `<div class="epStat">${label}
    <i style="--fill:${Math.max(0,Math.min(100,value/total*100))}%"></i>
    <span>${Math.ceil(value)} / ${total}</span></div>`;
  return `<div class="epIn"><section>
    <small>Paused${hardcore?' · Hardcore':''}</small>
    <header><img src="${esc(portrait)}" alt=""><div>
      <h2>${esc(name)}</h2><p>${esc(clock)}</p>
      ${level ? meter('HP',hp,maxHp)+meter('Lv '+level+' · XP',xp,next) : ''}
    </div></header>
    <div id="epSave" role="status"></div>
    ${title?`<p class="epObj"><b>${esc(title)}</b><span>${esc(hint)}</span></p>`:''}
    ${armour?`<div class="epGear">${esc(armour)}
      ${pin?`<button data-p="plan">Pinned · ${esc(pin.name)} ›<span class="epCount">${esc(pin.progress)}</span></button>`:''}
    </div>`:''}
    ${dialogue}
  </section><nav aria-label="Journey">${rows.map(([key,label])=>`
    <button data-p="${key}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${marks[key]}"/></svg>
      <span>${label}${key==='craft'&&ready?`<span class="epCount">${ready} ready</span>`:''}</span>
    </button>`).join('')}</nav></div>`;
}

// The academy keeps the field menu's ink and icons. These keys also identify
// saved shortcuts, so earlier journeys can reopen their last pages.
const chapters = [
  ['Journey', [['msg','journal','Journal'],['map','map','Map'],['quest','guide','Tasks'],['notes','notes','Notes']]],
  ['Equipment', [['bag','pack','Pack'],['craft','craft','Craft'],['relic','relic','Relics'],['skill','arts','Skills']]],
  ['Company', [['me','self','Character'],['pets','pets','Pets'],['beast','beast','Bestiary'],['cup','cup','Deeds']]]
];
export const fieldPages = chapters.flatMap(([,rows])=>rows.map(([key])=>key));
export function fieldIndex(){
  const link = ([key,icon,label]) => `<button data-app="${key}">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${marks[icon]}"/></svg>
    <span>${label}</span><em class="badge"></em></button>`;
  return `<div class="folio">
    <div id="phHome">
      <section id="phWid"></section>
      <nav aria-label="Field journal">
        ${chapters.map(([heading,rows])=>`<section><h3>${heading}</h3>${rows.map(link).join('')}</section>`).join('')}
      </nav>
    </div>
    <footer>${link(['set','set','Settings'])}
      <details hidden><summary>Recent</summary><div id="phNow"></div></details>
      <button id="phHomeBar">Resume ›</button></footer>
  </div>`;
}
