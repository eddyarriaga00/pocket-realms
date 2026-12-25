// The same hand movement, with a smaller margin each time. No reaction timer.
const lessons = {
  limb: {
    name: 'The birches', title: 'Keep the thread', target: 57, tolerance: 9,
    hint: 'Sever the reaching claw at the white joint. Spare the red thread.',
    shallow: 'It still has your sleeve. Reach farther.', deep: 'You feel Elias tug. Pull the edge back.',
    clean: 'The claw falls away. The thread is still warm.',
    object: '<path stroke="#ee584c" fill="none" stroke-width="4" d="M-40 35Q122 5 166 122L228 144"/><g stroke="#cddbea" fill="#080919" stroke-width="2"><path d="M-44 49L67 68L89 53L126 81L119 114L-46 141"/><path class="release" d="M123 80L151 59L177 63L213 39L184 80L155 87L203 85L224 73L205 107L154 111L184 137L166 131L118 115Z"/></g><path stroke="white" stroke-width="4" d="M127 73L116 120"/>'
  },
  pear: {
    name: 'Before you leave', title: 'One curl of skin', target: 36, tolerance: 7,
    hint: 'Guide the white edge through the peel. Leave the flesh whole.',
    shallow: 'A faint scratch. Go a little deeper.', deep: 'Juice on the board. Draw the edge back.',
    clean: 'A single curl falls away. The pear is dry.',
    object: '<path fill="#bca451" d="M102 27Q110 12 131 15Q121 32 102 27"/><path stroke="#815230" stroke-width="6" d="M101 42l-5-25"/><path fill="url(#skin)" d="M81 50C90 23 119 31 123 55C130 88 181 91 159 141C145 177 54 178 39 138C21 92 71 85 81 50Z"/><path class="release" d="M68 89Q33 99 51 134Q27 112 49 98Z" fill="#f4c156"/><path fill="none" stroke="#fff6ac" stroke-width="3" opacity=".58" d="M55 111Q60 95 76 88"/>'
  },
  shaving: {
    name:'The repaired bench',title:'A flush join',target:53,tolerance:5,
    hint:'Trim the pale pine exactly where it meets the dark oak.',
    shallow:'A ridge catches your sleeve. Take off a little more.',
    deep:'The oak starts to split. Ease back and try a fresh strip.',
    clean:'A curl lifts free. You run a finger across the join. Smooth.',
    object:'<rect x="110" y="24" width="78" height="138" rx="5" fill="url(#wood)"/><path fill="#e6b06d" d="M53 31H110V155H53Z"/><path fill="none" stroke="#ac7039" d="M68 33Q60 88 71 151M94 36Q87 105 99 151"/><path class="release" fill="#ffda9e" d="M10 80H110V100H10Z"/><path stroke="#fff0ca" stroke-width="3" d="M110 35V151"/><path fill="none" stroke="#435367" stroke-width="9" d="M42 53H180M42 136H180"/>'
  },
  knot: {
    name: 'Practice yard', title: 'Amelia’s knot', target: 69, tolerance: 5,
    hint: 'Cut the loose red binding where it meets the blue knot.',
    shallow: 'The binding still holds. Reach farther.', deep: 'The blue cord frays. Ease back.',
    clean: 'The ribbon slips free. Amelia tests the knot with her weight. It holds.',
    object: '<rect x="54" y="15" width="92" height="156" rx="9" fill="url(#wood)"/><path stroke="#281714" opacity=".6" fill="none" d="M71 16q12 63 1 152M120 20q-13 46 1 150M129 20l6 149"/><path fill="none" stroke="#bd493e" stroke-width="11" d="M48 71L152 96M48 92L152 68M49 84L150 80"/><path class="release" stroke="#bd493e" stroke-width="11" d="M132 83L156 147"/><path fill="none" stroke="#64b8d2" stroke-width="8" d="M152 84C142 39 196 71 152 84C137 114 179 132 152 84L175 127"/>'
  },
  snag: {
    name:'South road',title:'Spare the sleeve',target:61,tolerance:4,
    hint:'Cut the thorn at the gold mark. Stop before the blue cloth.',
    shallow:'A strand of bark holds. Go a little farther.',
    deep:'The guard catches the edge. Wait for the sleeve to fall back.',
    clean:'The branch lifts free. Every yellow stitch is still in place.',
    object:'<path fill="#417eae" stroke="#b0deee" stroke-width="3" d="M146 19L199 34L176 161L143 147Z"/><path stroke="#f7c477" stroke-width="3" stroke-dasharray="4 4" d="M153 25L151 145"/><path fill="#754332" stroke="#d09760" stroke-width="3" d="M9 65L77 80L57 39L96 78L135 81V99L84 105L51 141L60 102L8 95Z"/><path class="release" fill="#9c6138" d="M134 80L146 66L144 103L134 99Z"/>'
  },
  wardStrand: {
    name:'Ward laboratory',title:'Free the copper loop',target:63,tolerance:3,
    hint:'Cut the copper loop at its join. Leave the lit ward thread intact.',
    shallow:'The loop still grips the nail. Reach a little farther.',
    deep:'The ward thread dims. Draw back until it lights again.',
    clean:'The copper falls free. The thread stays lit between your hands.',
    object:'<path stroke="#a6d8fc" stroke-width="5" fill="none" d="M155 20Q133 82 155 160"/><path class="release" stroke="#ce9067" stroke-width="8" fill="none" d="M141 91C120 139 48 124 55 77C61 42 128 52 141 91Z"/><circle cx="141" cy="91" r="4" fill="#ffe8b6"/>'
  },
  seal: {
    name: 'Aetheris · The gate', title: 'The brass key', target: 48, tolerance: 3,
    hint: 'Release the paper seal. Stop before the teeth of the key.',
    shallow: 'The paper bends. Follow the fold farther.', deep: 'The brass hums. Pull back.',
    clean: 'The paper opens. In brown ink, “Report to Ilsa at the city register.”',
    object: '<rect x="14" y="38" width="172" height="105" rx="3" fill="#dcc99b"/><path d="M14 40L100 101L186 40M14 140L78 86M186 140L120 86" stroke="#8c6746" fill="none"/><circle cx="97" cy="90" r="23" fill="#992c24"/><path class="key" stroke="#ffc868" fill="none" stroke-width="7" d="M122 89H186v12h-11M151 88v12M117 89a14 14 0 1 0 0 -.1"/><path stroke="#edca81" fill="none" d="M97 72L83 90L97 108L111 90Z"/>'
  }
};

export function practiceCut(host, id, done, sound = () => {}, firstClass = false) {
  const l = lessons[id];
  const panel = document.createElement('dialog');
  panel.id = 'precisionCut';
  panel.setAttribute('aria-labelledby', 'precisionTitle');
  panel.innerHTML = `
    <section><small>${l.name}</small><h2 id="precisionTitle">${l.title}</h2>
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <defs>
        <radialGradient id="skin" cx=".32" cy=".3" r=".76"><stop stop-color="#ffdf74"/><stop offset=".67" stop-color="#aa8833"/><stop offset="1" stop-color="#4e301d"/></radialGradient>
        <linearGradient id="wood"><stop stop-color="#43241f"/><stop offset=".38" stop-color="#bc8256"/><stop offset="1" stop-color="#4e2c22"/></linearGradient>
      </defs>
      <ellipse cx="160" cy="166" rx="88" ry="10" fill="#000" opacity=".5"/>
      <g class="subject" transform="translate(60 0)">${l.object}</g>
      <path fill="#090911" stroke="#faf8e9" d="M6 91L278 84L320 90L278 96Z" class="edge"/>
      <g class="target" transform="translate(${l.target * 3.2} 90)" fill="none" stroke="#f6d18d">
        <circle r="12"/><path d="M0-29V-8M0 8V29M-6-19L0-13L6-19"/>
      </g>
    </svg></section>
    <section><p role="status">${l.hint}</p>
      <label>Edge depth <output>0</output> · aim for ${l.target}
        <input type="range" min="0" max="100" value="0" aria-label="Edge depth">
      </label>
      <button>Make the cut</button>
    </section>`;
  host.append(panel);
  const range = panel.querySelector('input'), blade = panel.querySelector('.edge');
  const button = panel.querySelector('button'), status = panel.querySelector('p');
  let tries = 0, complete = false;
  const move = () => {
    blade.setAttribute('transform', 'translate(' + (range.valueAsNumber - 100) * 3.2 + ' 0)');
    panel.querySelector('output').value = range.value;
    panel.classList.toggle('aligned', Math.abs(range.valueAsNumber - l.target) <= l.tolerance);
  };
  const surface = panel.querySelector('svg');
  function aim(event) {
    if (complete) return;
    const local = new DOMPoint(event.clientX,event.clientY).matrixTransform(surface.getScreenCTM().inverse());
    range.valueAsNumber = Math.round(Math.max(0, Math.min(100, local.x / 3.2)));
    move();
  }
  surface.onpointerdown = event => {
    surface.setPointerCapture(event.pointerId);
    aim(event);
  };
  surface.onpointermove = event => {
    if (surface.hasPointerCapture(event.pointerId)) aim(event);
  };
  range.oninput = move;
  move();
  panel.oncancel = e => e.preventDefault();
  panel.onkeydown = e => e.stopPropagation();
  panel.onclick = e => e.stopPropagation();
  button.onclick = () => {
    if (!panel.open || !panel.isConnected) return;
    if (complete) {
      panel.close();
      panel.remove();
      done(tries);
      return;
    }
    tries++;
    const diff = range.valueAsNumber - l.target;
    if (Math.abs(diff) > l.tolerance) {
      status.textContent = diff < 0 ? l.shallow : l.deep;
      sound('cord');
      range.focus();
      return;
    }
    sound('dash');
    complete = true;
    range.disabled = true;
    panel.classList.add('clean');
    status.textContent = id==='seal' && firstClass
      ? 'In Sen’s hand, “Bring the key to the north register. I found another account of the rescue.”'
      : l.clean;
    button.textContent = id==='seal'&&firstClass?'Step inside':'Continue';
  };
  panel.showModal();
  range.focus();
}
