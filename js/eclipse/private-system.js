// The same mark appears in the awakening and in the player's field record.
// No images, external fonts, frame loop or saved copy of the character stats.
export const eclipseBonus=level=>Math.floor(level/3);

let rays, sequence=0;
export function eclipseMark(){
  const id=++sequence;
  rays??=Array.from({length:96},(_,i)=>{
    const r=i%8===0?61:i%4===0?54:43+6*Math.sin(i*97);
    const a=i*Math.PI/48;
    const point=d=>(Math.sin(a)*d).toFixed(2)+' '+(-Math.cos(a)*d).toFixed(2);
    return 'M'+point(36)+'L'+point(r);
  }).join('');
  return `<svg class="umbra" viewBox="-138 -74 276 148" aria-hidden="true" fill="none">
    <defs>
      <radialGradient id="sunFire-${id}">
        <stop offset=".43" stop-color="#fff6cc"/><stop offset=".5" stop-color="#ffdba3"/>
        <stop offset=".6" stop-color="#ed9058" stop-opacity=".48"/><stop offset="1" stop-color="#bb4363" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="threadFire-${id}">
        <stop stop-color="#ee4d76" stop-opacity="0"/><stop offset=".28" stop-color="#ff849f"/>
        <stop offset=".55" stop-color="#ffe0cf"/><stop offset=".78" stop-color="#ea5378"/><stop offset="1" stop-color="#eb4164" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g stroke="#f6cd91" stroke-width=".6">
      <circle r="56" opacity=".52"/><circle r="59" stroke-dasharray=".6 4" stroke-width="2"/>
      <path d="M-132 0H132M0-72V72M-92 0 0-47 92 0 0 47Z" opacity=".48"/>
      <path d="M-110 0l6-3 6 3-6 3zM110 0l-6-3-6 3 6 3zM0-72l3 6-3 6-3-6zM0 72l3-6-3-6-3 6z" fill="#ffe0a8"/>
      <circle cx="-77" r="4"/><circle cx="77" r="4"/>
      <path opacity=".84" d="${rays}"/>
    </g>
    <circle r="68" fill="url(#sunFire-${id})"/>
    <circle r="35" fill="#ffefc6"/>
    <circle class="moonDisc" cx="-1" cy="-2" r="34.8" fill="#09070e" stroke="#fff2d4" stroke-width=".7"/>
    <path fill="#fff9e4" d="M-23 25 4-3 24-26 1 2Z"/>
    <path class="sunThread" stroke="url(#threadFire-${id})" stroke-width="1.8" pathLength="1" d="M-133 32C-83-11-67 49-6 6S85-2 134-35"/>
    <path fill="#fff5d8" d="M24-37l1.4 9.6L35-26l-9.6 1.4L24-15l-1.4-9.6L13-26l9.6-1.4z"/>
  </svg>`;
}

export const awakeningThought='You close your eyes. The words stay.';
export function revealSystem(dialog,level){
  const article=dialog.querySelector('article');
  dialog.classList.add('systemReveal');
  const title=article.querySelector('h2');
  title.insertAdjacentHTML('beforebegin',eclipseMark()+'<div class="veilLabel">Private System</div>');
  title.textContent='Eclipse';
  const line=article.querySelector('p');
  line.innerHTML=`<span class="veilStats"><span>Level <b></b></span><span>Growth limit <b aria-label="None">∞</b></span></span>
    <i>${awakeningThought}</i>`;
  line.querySelector('b').textContent=level;
}

export function systemRecord({hero,rank,level,xp,next,forest,escape}){
  const first=Number(forest.awakeLevel);
  const power=eclipseBonus(level);
  const thread=forest.seen?.farewell;
  const memory=thread==='wick'?'I left the thread in the lamp. The first time I drew steel, the wick burned white.':
    thread==='wrist'?'I still feel the thread tighten around my wrist. For a breath, I thought he’d pulled back.':
    'Elias taught me where to cut. The grass beneath the shade didn’t bend.';
  return `<div class="veilRecord">
    <div class="veilIdentity">${eclipseMark()}<div class="veilLabel">Private System</div>
      <h2>Eclipse</h2><div class="veilHolder">${escape(hero)}</div>
      ${rank?'<div class="veilTitle">'+escape(rank)+'</div>':''}
    </div>
    <div class="veilGrowth">
      <div class="veilStats"><span>Level <b>${level}</b></span><span>Growth limit <b aria-label="None">∞</b></span></div>
      <div class="veilXP"><span>Experience</span><span>${xp} / ${next} XP</span></div>
      <progress value="${xp}" max="${next}" aria-label="Experience toward next level"></progress>
      <dl><div><dt>Blade damage</dt><dd>+${power}</dd></div>
        <div><dt>Next increase</dt><dd>Level ${(power+1)*3}</dd></div></dl>
      <div class="veilNote">Eclipse adds one point of sword damage every three levels.</div>
      <div class="veilMemory"><b>The first cut${Number.isSafeInteger(first)&&first>0?' · Level '+first:''}</b>${memory}</div>
    </div>
  </div>`;
}
