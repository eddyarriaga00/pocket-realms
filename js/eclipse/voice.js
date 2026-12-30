import {ELIAS_CUES} from './elias-cues.js';
// Recorded dialogue for Elias. A line only speaks when the speaker
// and every word of its subtitle still match. Files contain only his spoken words.
export const VOICE_LINES = {
  tall: '“Tall enough to reach my best biscuits. Even magic has a limit, but I haven’t found yours yet.” He folds the knife. “Come on. Kasumi’s trough has a leak. She hasn’t had a drink since noon.”',
  why: '“You came up this road seven years ago tonight. I never knew the hour you were born, so this is when we celebrate.” He folds the knife. “Let’s get Kasumi a drink. Then we’ll light the lamp.”',
  flat: '“Flat hand, and let her smell you first. That’s how a horse learns your name.” Kasumi blows warm hay breath into your sleeve, and stays.',
  trough: '“The trough’s dry. Take her east down the deer path. She can drink from the stream by the sea. Kumo and I will follow. When you get up there, keep your heels down and hold the mane.”',
  fast: '“Faster than anything on this road. Which is exactly why you will walk her down to the sea. Coming home, we will see.”',
  mine: '“She is nobody’s. But she comes when you whistle, which is better.”',
  squeak: '“Try a whistle.” It comes out a squeak. Kasumi lifts her head. “See? She knows it’s you.”',
  whistle: '“Whistle when you need her. Give her room to come to you. Now come on. We’ve got a lamp to light.”',
  lace: '“Your lace. Sit.” He ties it the way he does everything. Once, slowly, so it stays done.',
  lock: '“The lock is for the monsters. The lamp is for anyone running from them.”',
  someone: '“Someone did. Seven years ago tonight. Your mother.”',
  inside: '“They do. That’s why I wait till you’re inside. Seven years ago tonight, your mother saw this light. I’d have lit every lamp in the forest for her.”'
};
for (const [id, cue] of Object.entries(ELIAS_CUES)) VOICE_LINES[id] = cue.text;
const names = new Map(Object.entries(VOICE_LINES).map(([name, text]) => [text, name]));
export const voiceName = (speaker, text) => speaker === 'Elias' ? names.get(text) || null : null;

// Boundaries are measured in the final audio, in seconds. Splits use the
// original script so the reader, checkpoint and accessibility text stay intact.
const breaks = {
  tall: [[2.5, 'Even magic'], [5.95, 'He folds']],
  why: [[3.38, 'I never'], [7.4, 'He folds']],
  flat: [[5.86, 'Kasumi blows']],
  trough: [[4.14, 'She can drink'], [8.54, 'When you get']],
  fast: [[2.25, 'Which is'], [5.96, 'Coming home']],
  mine: [[1.9, 'But she comes']],
  squeak: [[1.45, 'It comes'], [3.02, '“See?']],
  whistle: [[4.03, 'Now come']],
  lace: [[1.95, 'He ties']],
  lock: [[2.86, 'The lamp']],
  someone: [[3.78, 'Your mother']],
  inside: [[3.6, 'Seven years'], [7.34, 'I’d have']]
};

for (const [id, cue] of Object.entries(ELIAS_CUES)) breaks[id] = cue.breaks;

// Update only at a phrase change. textContent always contains the whole
// page, so cue changes never reset the reading gate or advance the story.
function phrases(node, name, text) {
  const cues = breaks[name];
  if (!node || !cues) return;
  const offsets = cues.map(([, words]) => text.indexOf(words));
  if (offsets.some((at, i) => at <= (offsets[i - 1] || 0))) return;
  let active = 0;
  const quotedAt = i => i > 0 && text.lastIndexOf('“', i - 1) > text.lastIndexOf('”', i - 1);
  const parts = [0, ...offsets].map((at, i) => {
    const span = document.createElement('span');
    span.textContent = text.slice(at, offsets[i]).trimEnd();
    // Close a quotation on screen at each break without changing its text.
    if (quotedAt(at)) span.classList.add('speechStart');
    if (quotedAt(offsets[i])) span.classList.add('speechEnd');
    span.hidden = i !== 0;
    return span;
  });
  node.replaceChildren(...parts.flatMap((part, i) => i ? [' ', part] : [part]));
  return seconds => {
    if (seconds === null) {
      if (parts[0].parentNode === node) node.textContent = text;
      return;
    }
    while (active < cues.length && seconds >= cues[active][0]) {
      parts[active].hidden = true;
      parts[++active].hidden = false;
    }
  };
}

// Seconds of visible time before an absent or stuck recording gives way to text.
const LOAD_WAIT = 3, STALL_WAIT = 2;
// The opening at seven only. The flashback as Elias and later years stay silent.
const opening = beat => beat?.age === 7 && !beat.asElias;

// output() is null while sound is off or the context has not been unlocked.
export function createVoice(output, load = (url, options) => fetch(url, options)) {
  const cache = new Map();
  let current = null;

  function request(name, ctx) {
    let entry = cache.get(name);
    if (entry) return entry;
    // Optional conversations and branch replies can arrive between preloads.
    // Eviction leaves the currently playing source connected until it finishes.
    if (cache.size >= 6) cache.delete(cache.keys().next().value);
    entry = {buffer: null, failed: false};
    cache.set(name, entry);
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 9000);
    load(new URL('../../sounds/voice/elias/' + name + '.mp3', import.meta.url), {signal: abort.signal})
      .then(response => {
        if (!response.ok) throw Error('Voice unavailable');
        return response.arrayBuffer();
      })
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => { entry.buffer = buffer; })
      .catch(() => {
        entry.failed = true;
        if (cache.get(name) === entry) cache.delete(name);
      })
      .finally(() => clearTimeout(timeout));
    return entry;
  }

  function play(speaker, text, caption) {
    current?.stop();
    const name = voiceName(speaker, text), out = name && output();
    if (!out) return null;
    const show = phrases(caption, name, text);
    const {ctx, bus} = out, entry = request(name, ctx);
    let source = null, done = false, complete = false, waited = 0, stalled = 0, started = 0, clock, last = performance.now();
    function stop(finished = false) {
      if (done) return;
      done = true;
      if (current?.stop === stop) current = null;
      complete = finished;
      // On failure or mute, recover every word, including unseen phrases.
      show?.(finished ? Infinity : null);
      if (!source) return;
      source.onended = null;
      try { source.stop(); } catch { /* Already stopped. */ }
      source.disconnect();
    }
    // Polled by the dialogue's frame loop: true while the line is still being said.
    function held() {
      if (done) return false;
      const now = performance.now();
      const dt = document.hidden ? 0 : Math.max(0, Math.min(.1, (now - last) / 1000));
      last = now;
      if (!output()) stop();
      else if (document.hidden) return true;
      else if (!source) {
        if (entry.buffer) {
          try {
            source = ctx.createBufferSource();
            source.buffer = entry.buffer;
            source.connect(bus);
            source.onended = () => stop(true);
            source.start();
            started = clock = ctx.currentTime;
          } catch { stop(); }
        } else if (entry.failed || (waited += dt) > LOAD_WAIT) stop();
      } else if (ctx.state !== 'running' || ctx.currentTime === clock) {
        // A call or route change can leave the context unable to finish.
        if (ctx.state !== 'running' && !stalled) ctx.resume?.()?.catch(() => {});
        if ((stalled += dt) > STALL_WAIT) stop();
      } else {
        stalled = 0;
        clock = ctx.currentTime;
        show?.(clock - started);
        // Audio time, not wall time: only a lost onended gets this far.
        if (clock - started > entry.buffer.duration + STALL_WAIT) stop();
      }
      return !done;
    }
    current = {held, stop, get time() {
      if (done && !complete) return null;
      return source ? Math.min(ctx.currentTime - started, entry.buffer.duration) : 0;
    }};
    held();
    return current;
  }

  // Keep only the recordings the current beat can say.
  function preload(beat) {
    const rows = opening(beat) ? [...(beat.lines || []), ...Object.values(beat.reply || {})] : [];
    const wanted = new Set(rows.map(row => voiceName(row[1], row[2])).filter(Boolean));
    for (const name of cache.keys()) if (!wanted.has(name)) cache.delete(name);
    const out = output();
    if (out) for (const name of wanted) request(name, out.ctx);
  }

  const api = {play, preload, scope: beat => opening(beat) ? api : undefined};
  return api;
}
