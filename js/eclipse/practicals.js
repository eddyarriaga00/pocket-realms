// The examination and its College counterpart live inside the story dialog.
// Keep the existing two examination outcomes and the saved hall dial.
export function muster(panel, say, button, submit){
  const road=new Set();
  panel.innerHTML=`<svg viewBox="0 0 340 224" aria-hidden="true">
    <defs>
      <linearGradient id="ledger" x2=".2" y2="1"><stop stop-color="#fff0cc"/><stop offset="1" stop-color="#ccae7d"/></linearGradient>
      <pattern id="brick" width="28" height="14" patternUnits="userSpaceOnUse">
        <rect width="28" height="14" fill="#736656"/><path d="M0 0H28M0 7H28M7 0V7M21 7V14" stroke="#b2a183"/>
      </pattern>
    </defs>
    <rect width="340" height="224" rx="5" fill="url(#ledger)"/>
    <rect x="5" y="5" width="330" height="214" rx="3" stroke="#826141" fill="none"/>
    <path d="M10 37H330V53H10Z" fill="url(#brick)"/>
    ${[16,287].map(x=>`<path transform="translate(${x} 0)" d="M0 56V20H7V26H15V20H22V26H30V20H37V56Z" stroke="#594433" fill="url(#brick)"/>`).join('')}
    <path d="M14 155Q99 110 171 141T326 129" stroke="#ac885d" stroke-width="24" fill="none"/>
    <path d="M14 155Q99 110 171 141T326 129" stroke="#f9ddaa" stroke-dasharray="5 4" fill="none"/>
    <g font-family="Georgia,serif" fill="#462e24" text-anchor="middle" font-size="13">
      <text x="170" y="27" class="wallCount"/>
      <text x="170" y="180" class="roadCount"/>
      <path d="M19 188H321" stroke="#926238"/>
      <text x="170" y="207" font-style="italic">Infirmary · two off duty</text>
      <path d="M66 199v8m-4-4h8m204-4v8m-4-4h8" stroke="#923c35" stroke-width="3"/>
    </g></svg>`;
  const counters=Array.from({length:5},(_,i)=>{
    const b=document.createElement('button');
    b.className='warden';
    b.style.left=(18+i*16)+'%';
    b.style.setProperty('--road-y',[60,58,63,68,66][i]+'%');
    b.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="currentColor" stroke="#543627" stroke-width="2"/><circle cx="20" cy="20" r="14" fill="none" stroke="#edc68a"/><path d="M12 14L20 10 28 14Q28 25 20 30Q12 25 12 14" fill="#f8dfad"/><path d="M20 12L26 15Q26 23 20 28Z" fill="#ba8657"/></svg>';
    b.onclick=()=>move(i);
    panel.append(b);
    return b;
  });
  function paint(){
    panel.querySelector('.wallCount').textContent='North wall · '+(5-road.size);
    panel.querySelector('.roadCount').textContent='South road · '+road.size;
    counters.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(road.has(i)));
      b.setAttribute('aria-label','Warden '+(i+1)+(road.has(i)?' on patrol. Return to wall':' at wall. Send on patrol'));
    });
  }
  function move(i){
    if(i===undefined||i<0){
      say.textContent=i<0?'“You’ve left the wall empty. Bring some of them back.”':'“Nobody’s on the road yet. Tap a shield to send someone out.”';
      return;
    }
    if(!road.delete(i))road.add(i);
    paint();
    globalThis.__lessonSound?.('ui');
    say.textContent=road.size===3?'Amelia shoulders her pack. “Three of us for the road. Who’s left to hold the wall?”':
      '“Three on the road,” Sen reminds you. Tap a shield to move it between posts.';
  }
  paint();
  say.textContent='“Seven wardens. Two are ill. The road needs three.” Tap shields to assign the patrol, then give Sen your count.';
  button('To road',()=>move(counters.findIndex((_,i)=>!road.has(i))));
  button('To wall',()=>move([...road].pop()));
  button('Report',()=>{
    if(road.size===0||road.size===3)return submit(road.size?'two':'five');
    say.textContent=road.size<3?'“A cart can lose a wheel out there. Who stays with the passengers while two lift the axle?”':'“That’s more than the patrol needs. Bring the spare hands back to the wall.”';
    globalThis.__lessonSound?.('deny');
  });
}

export function brassSun(panel,h,target,adjust){
  const pins=h.pins||0;
  const inks=['#e39569','#d1e0e9','#f9cf69'];
  panel.innerHTML=`<svg viewBox="0 0 320 232" aria-hidden="true">
    <defs><radialGradient id="skyDisc"><stop stop-color="#284555"/><stop offset="1" stop-color="#0e1421"/></radialGradient></defs>
    <g transform="translate(160 116)">
      <circle r="112" fill="url(#skyDisc)" stroke="#af8854" stroke-width="2"/>
      ${Array.from({length:48},(_,i)=>`<path transform="rotate(${i*7.5})" d="M0-109v${i%3?4:9}" stroke="#d9b881"/>`).join('')}
      <path d="M0-92V92M-92 0H92" stroke="#8faeb7" opacity=".55" stroke-dasharray="2 4"/>
      ${inks.map((ink,i)=>{
        const r=80-i*22;
        const angle=90*(i<pins?target[i]:i===pins?h.dial||0:0);
        return `<g stroke="${ink}" transform="rotate(${angle})" opacity="${i>pins ? .32 : 1}">
          <circle r="${r}" fill="none" stroke-width="${i===pins?5:2}"/>
          <g transform="translate(0 -${r})">
            <path d="M0 -12L8 2 0 9 -8 2Z" fill="${i===pins&&h.miss?'#b24541':ink}" stroke="#181622"/>
            <circle r="3" fill="${i<pins?'#fff':'#282132'}"/>
          </g></g>`;
      }).join('')}
      ${Array.from({length:12},(_,i)=>`<path d="M0-13L3-16 0-26 -3-16Z" transform="rotate(${i*30})" fill="#e4ae56"/>`).join('')}
      <circle r="12" fill="#ffe89b"/>
      ${pins===3?'<path d="M0 0V110" stroke="white" stroke-width="3"/>':''}
    </g></svg>`;
  if(!adjust)return;
  ['North','East','South','West'].forEach((name,i)=>{
    const b=document.createElement('button');
    b.className='bearing';
    b.textContent=name[0];
    b.style.left=[50,91,50,9][i]+'%';
    b.style.top=[10,50,90,50][i]+'%';
    b.setAttribute('aria-label','Face '+name);
    b.setAttribute('aria-pressed',String((h.dial||0)===i));
    b.onclick=()=>{const delta=i-(h.dial||0);if(delta)adjust(delta)};
    panel.append(b);
  });
}
