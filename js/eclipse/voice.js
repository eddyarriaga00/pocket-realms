import {ELIAS_CUES} from './elias-cues.js';
import {CAST_CUES} from './cast-cues.js';
import {NARRATOR_CUES} from './narrator-cues.js';

// Narration is opt-in per presentation. Never infer it from punctuation,
// an absent speaker or player-entered text. No audio is loaded by this index.
const readings = new Map(Object.entries(NARRATOR_CUES).map(([key, cue]) =>
  [cue.text, {route:cue.route, path:'narrator/' + key, breaks:cue.breaks}]));
export const narrated = (route, text) => readings.get(text)?.route === route;

// Some pages show a place or memory as the title. Only redirect an exact
// authored line under that heading, never chat, player input or another scene.
const pageVoices = new Map();
for (const cue of Object.values(CAST_CUES)) {
  if (cue.heading) for (const text of [cue.text, ...(cue.scenes || [])]) pageVoices.set(cue.heading + '\n' + text, cue.speaker);
}
export function pageReader(heading, text) {
  if (narrated('story-page', text)) return 'Narrator';
  return pageVoices.get(heading + '\n' + text) || heading;
}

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

const castKey = (speaker, text, avatar) => speaker + '\n' + (speaker === 'You' ? avatar : '') + '\n' + text;
export const validCast = (stem, cue) => /^[a-z0-9][a-z0-9_-]{0,79}$/.test(stem) &&
  typeof cue?.speaker === 'string' && !!cue.speaker && typeof cue.text === 'string' && !!cue.text &&
  (cue.speaker === 'You' ? [1, 2, 3, 4, 5, 6].includes(cue.avatar) : cue.avatar === undefined);
function indexCast(cues) {
  const found = new Map();
  for (const [stem, cue] of Object.entries(cues)) {
    if (!validCast(stem, cue)) continue;
    const line = {path: 'cast/' + stem, first: cue.first, quotesOnly: cue.quotesOnly,
      breaks: Array.isArray(cue.breaks) ? cue.breaks : null};
    found.set(castKey(cue.speaker, cue.text, cue.avatar), line);
    // An earlier choice may change the action around the exact same speech.
    for (const text of cue.variants || []) found.set(castKey(cue.speaker, text, cue.avatar), line);
    // A page may add action around speech recorded on its own, such as a passing remark.
    for (const text of cue.scenes || []) found.set(castKey(cue.speaker, text, cue.avatar), {...line, quotesOnly: true});
  }
  return found;
}

// Phrase markers and physical actions are authored in studio seconds.
// Cast and Elias masters are shortened offline without changing pitch.
// Keep sound levels, durations, loading and stall detection on the audio clock.
const CAST_TEMPO = 1.12;
const breaks = {
  tall: [[2.5, 'Even magic'], [6.082, 'He folds', 'Narrator'], [8.128, '“Come on', 'Elias']],
  why: [[3.38, 'I never'], [7.482, 'He folds', 'Narrator'], [9.528, '“Let’s get', 'Elias']],
  flat: [[6.07, 'Kasumi blows', 'Narrator']],
  trough: [[4.14, 'She can drink'], [8.54, 'When you get']],
  fast: [[2.25, 'Which is'], [5.96, 'Coming home']],
  mine: [[1.9, 'But she comes']],
  squeak: [[1.557, 'It comes', 'Narrator'], [5.102, '“See?', 'Elias']],
  whistle: [[4.03, 'Now come']],
  lace: [[2.083, 'He ties', 'Narrator']],
  lock: [[2.86, 'The lamp']],
  someone: [[3.78, 'Your mother']],
  inside: [[3.6, 'Seven years'], [7.34, 'I’d have']]
};

for (const [id, cue] of Object.entries(ELIAS_CUES)) breaks[id] = cue.breaks;

// Update only at a phrase change. textContent always contains the whole
// page, so cue changes never reset the reading gate or advance the story.
function phrases(node, cues, text) {
  if (!node || !cues?.length) return;
  const offsets = cues.map(cue => text.indexOf(cue?.[1]));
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

// The visible speaker follows the reading, with split or whole captions. Only
// lines that hand over touch it, so ordinary scene titles stay. Text that a
// page has since rewritten is left alone.
function speakerLabel(node, line, speaker) {
  if (!node || !line.first && !line.breaks?.some(cue => cue[2])) return;
  const title = node.textContent;
  let mark = node.firstChild, next = 0, name = line.first || speaker;
  function write(value) {
    if (node.firstChild !== mark) return;
    if (node.textContent !== value) node.textContent = value;
    mark = node.firstChild;
  }
  return {
    follow(seconds) {
      while (next < (line.breaks?.length || 0) && seconds >= line.breaks[next][0])
        name = line.breaks[next++][2] || name;
      write(name);
    },
    restore: () => write(title)
  };
}

// "Voices only" clears the words of a line that is being heard. The text stays in
// the page, so layout, reading time and prompts do not move. css/options.css
// applies it only in that mode.
const veils = new WeakMap();
const tidy = text => String(text).replace(/\s+/g, ' ').trim();
function veil(node, text) {
  veils.get(node)?.release();
  let on = false, ended = false, released = false;
  const line = tidy(text);
  // A typed page holds the start of its line. Anything else is other text.
  const paint = () => node.classList.toggle('voiceSpoken', on && line.startsWith(tidy(node.textContent)));
  const watch = globalThis.MutationObserver && new MutationObserver(() => ended ? release() : paint());
  function release() {
    if (released) return;
    released = true;
    watch?.disconnect();
    node.classList.remove('voiceSpoken');
    veils.delete(node);
  }
  watch?.observe(node, {childList:true, characterData:true, subtree:true});
  const handle = {release,
    set(value) { if (!released && on !== value) { on = value; paint(); } },
    // After the recording, the next words written here show as text.
    end() { ended = true; if (!on) release(); }
  };
  veils.set(node, handle);
  return handle;
}

// Seconds of visible time before an absent or stuck recording gives way to text.
const LOAD_WAIT = 3, STALL_WAIT = 2, RETURN_WAIT = 1.5;
// Only the original Elias bank is opening-specific. New cast cues also play later.
const opening = beat => beat?.age === 7 && !beat.asElias;
// Home captions and conversations say "Sen"; the body is staged as Examiner Sen.
const bodyName = name => name === 'Sen' ? 'Examiner Sen' : name;

// Read a short window of the decoded dialogue, never the music or sound effects.
// At most 64 samples per rendered frame, once for the whole cast. The same level drives
// mouth movement and conversational emphasis.
export function voiceLevel(samples, rate, seconds) {
  const center = Math.floor(seconds * rate);
  if (!samples || !Number.isFinite(center) || center < 0 || center >= samples.length) return 0;
  const stride = Math.max(1, Math.round(rate * .001));
  const end = Math.min(samples.length, center + 32 * stride);
  let power = 0, count = 0;
  for (let i = Math.max(0, center - 32 * stride); i < end; i += stride) {
    power += samples[i] * samples[i];
    count++;
  }
  const rms = Math.sqrt(power / count);
  return Math.min(1, Math.max(0, (rms - .006) * 5.5));
}

// The one player for pages outside the opening: supplied cast recordings only.
let shared = null;
export const setSceneVoice = voice => shared = voice;
export const sceneVoice = () => shared;

// Offline WebKit can reject a fetch before it reaches the service worker.
// A previously heard line may still be available in the game's asset cache.
// Never retry an aborted page, a server error, or an unrelated URL.
async function fetchVoice(url, options) {
  try { return await fetch(url, options); }
  catch (error) {
    if (!options.signal.aborted) {
      const lookup = {cacheName:'pocketrealms-assets-v1'};
      const cast = !url.pathname.includes('/narrator/');
      const mixed = /\/sounds\/voice\/(?:cast\/(?:tin|kept-lit|brass-bell|go-north|at-the-door|lower-bridge|hearth-(?:46|75|146)|meadow-1379|jar-[a-z]+|trail[1-6]-0(?:-v2)?|h[1-6]-(?:paper|brick|bolts|heel|ferry|door|latch)|lesson-h[1-6]-(?:law|count|span|banners)|hero[1-6]-1505)|elias\/(?:lace|flat|tall|why|squeak|ed2608f1d|e1946590c))\.mp3$/.test(url.pathname);
      const saved = cast
        ? await globalThis.caches?.match(url.href+(mixed?'?speech=235':'?speech=233'), lookup)
        : await globalThis.caches?.match(url.href, {...lookup,ignoreSearch:true});
      if (saved?.ok && !options.signal.aborted) return saved;
      // A previously installed copy can be offline before the first update.
      if (cast && !mixed && !options.signal.aborted) {
        const old = await globalThis.caches?.match(url.href, lookup);
        if (old?.ok && !options.signal.aborted)
          return new Response(old.body, {headers:{'X-Voice-Tempo':'1'}});
      }
    }
    throw error;
  }
}

// output() is null while sound is off or the context has not been unlocked.
// hero() is the chosen portrait; full() asks for whole captions.
// Share only the shipped script index. A player still owns its audio cache,
// current speaker, playback state and hero selection. Custom scripts stay isolated.
let shippedCast;
export function createVoice(output, load = fetchVoice,
  {hero = () => null, full = () => false, starting = () => {}, waits = () => false, cues = CAST_CUES} = {}) {
  const cache = new Map();
  const cast = cues === CAST_CUES ? (shippedCast ??= indexCast(cues)) : indexCast(cues);
  function find(speaker, text, elias) {
    if (speaker === 'Narrator') return readings.get(text);
    const name = elias && voiceName(speaker, text);
    if (name) return {path: 'elias/' + name, first: ELIAS_CUES[name]?.first, breaks: breaks[name]};
    return cast.get(castKey(speaker, text, speaker === 'You' ? Number(hero()) : '')) || null;
  }
  let current = null;
  // Animation frames stop while the app is away, so polling can't see it leave.
  globalThis.document?.addEventListener?.('visibilitychange', () => {
    if (document.hidden) current?.leave();
  });

  function request(name, ctx) {
    let entry = cache.get(name);
    if (entry) return entry;
    // Optional conversations and branch replies can arrive between preloads.
    // Eviction leaves the currently playing source connected until it finishes.
    if (cache.size >= 6) cache.delete(cache.keys().next().value);
    entry = {buffer: null, failed: false, tempo: name.startsWith('narrator/') ? 1 : CAST_TEMPO};
    cache.set(name, entry);
    const abort = new AbortController();
    entry.pending = abort;
    const timeout = setTimeout(() => abort.abort(), 9000);
    load(new URL('../../sounds/voice/' + name + '.mp3', import.meta.url), {signal: abort.signal, cache: 'no-cache'})
      .then(response => {
        if (!response.ok) throw Error('Voice unavailable');
        if (response.headers?.get?.('X-Voice-Tempo') === '1') entry.tempo = 1;
        return response.arrayBuffer();
      })
      .then(bytes => {
        entry.pending = null;
        return ctx.decodeAudioData(bytes);
      })
      .then(buffer => { entry.buffer = buffer; })
      .catch(() => {
        entry.failed = true;
        if (cache.get(name) === entry) cache.delete(name);
      })
      .finally(() => { entry.pending = null; clearTimeout(timeout); });
    return entry;
  }

  // tone places a called line by level and muffling, so it reads on one speaker.
  function play(speaker, text, caption, elias, heading, tone) {
    current?.stop();
    const line = find(speaker, text, elias), out = line && output();
    if (!out) return null;
    const show = phrases(full() ? null : caption, line.breaks, text);
    const label = speakerLabel(heading, line, speaker);
    const spokenBy = speaker === 'You' && Number(hero());
    const {ctx, bus} = out;
    let entry = request(line.path, ctx), away = false;
    // A cold mobile download can outlast the usual three-second grace
    // period. Give long readings more of their existing time on screen.
    const loadWait = line.route === 'chapter' || line.route === 'chronicle' ? 7 : LOAD_WAIT;
    let samples = null, next = 0;
    const face = {speaker:bodyName(line.first || speaker), level: 0};
    // Keep the name for resuming, but don't gesture while loading or interrupted.
    const quiet = {speaker:null, level:0};
    // The render loop and the dialogue loop can run in either order.
    // Advance the face, caption and name together at each recorded cue.
    function followCues(elapsed) {
      const cues = line.breaks;
      if (!cues || next >= cues.length) return;
      const at = elapsed * entry.tempo;
      if (at < cues[next][0]) return;
      while (next < cues.length && at >= cues[next][0]) {
        face.speaker = bodyName(cues[next++][2]) || face.speaker;
      }
      show?.(at);
      label?.follow(at);
    }
    function motion() {
      // A call from out of sight moves nobody's mouth.
      if (tone || !source || done || ctx.state !== 'running') return quiet;
      const elapsed = ctx.currentTime - started;
      followCues(elapsed);
      face.level = voiceLevel(samples, entry.buffer.sampleRate, elapsed);
      return face;
    }
    let placed = [];
    function connect() {
      if (!tone) return source.connect(bus);
      const level = ctx.createGain();
      level.gain.value = tone.gain;
      placed = [level];
      if (tone.lowpass) {
        const muffle = ctx.createBiquadFilter();
        muffle.type = 'lowpass';
        muffle.frequency.value = tone.lowpass;
        placed.unshift(muffle);
      }
      placed.reduce((from, to) => (from.connect(to), to), source);
      level.connect(bus);
    }
    let source = null, done = false, complete = false, waited = 0, stalled = 0, started = 0, clock, last = performance.now();
    // The stall grace is for visible time. A download that dies while the app
    // is away gets one more try when it returns.
    const covered = [];
    let heard = false, missed = false;
    // Follow the audio clock even when no page is polling held(), so a blocked
    // or interrupted recording gives its words back.
    function cover(node, words = text) {
      if (!node?.classList || done) return;
      const handle = veil(node, words);
      covered.push(handle);
      if (covered.length > 1) {
        // All spans on this page share one recording and start together.
        handle.set(ctx.state === 'running');
        return;
      }
      // Suppress a one-frame subtitle flash on cached clips. If the clock
      // doesn't start promptly, show the text while the recording loads.
      const grace = performance.now() + 140;
      handle.set(ctx.state === 'running');
      let seen = 0, moved = 0;
      requestAnimationFrame(function listen() {
        if (done) return;
        const now = performance.now();
        if (source && ctx.currentTime !== seen) { seen = ctx.currentTime; moved = now; }
        // Muted playback runs on unheard: those words stay for the rest of the line.
        missed ||= !!source && !output();
        const audible = !missed && !!source && ctx.state === 'running' && ctx.currentTime > started && now - moved < 500;
        heard ||= audible;
        const starting = !heard && !missed && now < grace && ctx.state === 'running';
        for (const item of covered) item.set(audible || starting);
        requestAnimationFrame(listen);
      });
    }

    function leave() {
      stalled = 0;
      if (!source) { away = true; waited = 0; }
    }
    function stop(finished = false) {
      if (done) return;
      done = true;
      samples = null;
      if (current?.stop === stop) current = null;
      clip.row?.classList?.remove('speaking');
      complete = finished;
      for (const item of covered) { item.set(finished && heard && !missed && !!output()); item.end(); }
      // On failure or mute, recover every word, including unseen phrases.
      show?.(finished ? Infinity : null);
      // A split caption keeps its last speaker beside its last phrase. A whole
      // caption, or a line cut short, gets the page's own title back.
      if (finished) label?.follow(Infinity);
      if (!finished || !show) label?.restore();
      if (!source) return;
      source.onended = null;
      try { source.stop(); } catch { /* Already stopped. */ }
      source.disconnect();
      for (const node of placed) node.disconnect();
    }
    // Polled by the dialogue's frame loop: true while the line is still being said.
    function held() {
      if (done) return false;
      const now = performance.now();
      const dt = document.hidden ? 0 : Math.max(0, Math.min(.1, (now - last) / 1000));
      last = now;
      if (!output() || spokenBy && Number(hero()) !== spokenBy) stop();
      else if (document.hidden) { leave(); return true; }
      else if (!source) {
        if (entry.buffer) {
          try {
            source = ctx.createBufferSource();
            source.buffer = entry.buffer;
            connect();
            source.onended = () => stop(true);
            starting();
            const offset = Math.min(tone?.resume || 0, entry.buffer.duration);
            if (offset) source.start(0, offset);
            else source.start();
            clock = ctx.currentTime;
            started = clock - offset;
            // start() may detach previously obtained channel arrays. Read after it.
            samples = entry.buffer.getChannelData?.(0);
            label?.follow(0);
          } catch { stop(); }
        } else {
          waited += dt;
          // A backgrounded fetch can remain pending past the line's deadline.
          // Give it time to finish on return. Never restart an active decoder.
          if (away && (entry.failed || (entry.pending && waited > RETURN_WAIT))) {
            away = false;
            waited = 0;
            if (cache.get(line.path) === entry) cache.delete(line.path);
            entry.pending?.abort();
            entry = request(line.path, ctx);
          } else if (entry.failed || waited > loadWait) stop();
        }
      } else if (ctx.state !== 'running' || ctx.currentTime === clock) {
        // A call or route change can leave the context unable to finish.
        if (ctx.state !== 'running' && !stalled) ctx.resume?.()?.catch(() => {});
        if ((stalled += dt) > STALL_WAIT) stop();
      } else {
        stalled = 0;
        clock = ctx.currentTime;
        followCues(clock - started);
        // Audio time, not wall time: only a lost onended gets this far.
        if (clock - started > entry.buffer.duration + STALL_WAIT) stop();
      }
      return !done;
    }
    const clip = current = {held, stop, motion, leave, cover, quotesOnly: line.quotesOnly,
      restore: () => label?.restore(),
      // Scene actions use the same clock as the speaker changes, in studio seconds.
      narrationAt: line.first === 'Narrator' ? 0 : line.breaks?.find(cue => cue[2] === 'Narrator')?.[0],
      get actionTime() {
        const elapsed = this.time;
        return elapsed == null ? null : elapsed * entry.tempo;
      },
      get duration() { return entry.buffer?.duration; },
      get live() { return !done; },
      get time() {
        if (done && !complete) return null;
        return source ? Math.min(ctx.currentTime - started, entry.buffer.duration) : 0;
      }
    };
    held();
    return clip;
  }

  // Keep only the opening recordings the current beat can say. Cast files load
  // when their page shows, so no other hero or untaken reply is downloaded.
  function preload(beat) {
    const rows = opening(beat) ? [...(beat.lines || []), ...Object.values(beat.reply || {})] : [];
    const wanted = new Set(rows.map(row => voiceName(row[1], row[2])).filter(Boolean).map(name => 'elias/' + name));
    for (const name of cache.keys()) if (!wanted.has(name)) cache.delete(name);
    const out = output();
    if (out) for (const name of wanted) request(name, out.ctx);
  }

  // A passing subtitle must never cut off a story page or keep talking after
  // the text leaves the screen. No frame loop for unrecorded or muted lines.
  // Ambient barks give way to a recorded line. Other lines stay as text,
  // unless waits() lets them take their turn.
  const queue = [];
  const taken = ambient => !!current && !(current.row && !current.row.isConnected) &&
    !(current.ambient && !ambient);
  // turn asks an answer the player requested to wait rather than stay silent.
  function subtitle(speaker, text, row, ambient = false, elias = false, turn = false) {
    // A reused row starts readable, whether or not this line gets a voice.
    const words = row?.querySelector?.('span');
    if (words) for (const node of [words, ...words.querySelectorAll?.('.callWords') || []]) veils.get(node)?.release();
    if (!row?.isConnected || !find(speaker, text, elias) || !output()) return;
    if (!queue.length && !taken(ambient)) return say(speaker, text, row, ambient, elias);
    if (!ambient && (turn || waits())) return wait(speaker, text, row, elias);
  }
  // A remembered childhood line, spoken from a subtitle outside its own page.
  const recall = (speaker, text, row) => subtitle(speaker, text, row, false, true);

  function wait(speaker, text, row, elias) {
    let clip = null, done = false;
    function stop(drop) {
      done = true;
      const at = queue.indexOf(entry);
      if (at >= 0) queue.splice(at, 1);
      if (clip) return clip.stop();
      // CSS hides a waiting row. One that loses its turn shows as text.
      if (at < 0) return;
      row.classList?.remove('waiting');
      if (drop?.(row)) row.remove();
      else row.unread = true;
    }
    function held() {
      if (clip) return clip.held();
      if (done) return false;
      if (!row.isConnected || !output()) stop();
      else if (queue[0] === entry && !taken(false)) {
        queue.shift();
        row.classList?.remove('waiting');
        clip = say(speaker, text, row, false, elias);
        done = !clip;
      }
      return !done;
    }
    const entry = {held, stop,
      get duration() { return clip?.duration; },
      get live() { return clip ? clip.live : !done; },
      get time() { return clip ? clip.time : done ? null : 0; }
    };
    queue.push(entry);
    row.classList?.add('waiting');
    requestAnimationFrame(function frame() {
      if (!clip && held() && !clip) requestAnimationFrame(frame);
    });
    return entry;
  }

  // A story page has the floor. Lines still waiting stay as text.
  const unqueue = drop => [...queue].forEach(entry => entry.stop(drop));

  function say(speaker, text, row, ambient, elias, tone) {
    // A walking exchange gets the same speaker-by-speaker captions as a page.
    const line = find(speaker, text, elias);
    const mixed = line.first === 'Narrator' || line.breaks?.some(cue => cue[2] === 'Narrator');
    const caption = (mixed || elias) && row.querySelector?.('span');
    const clip = play(speaker, text, caption?.textContent === text ? caption : null, elias, row.querySelector?.('b'), tone);
    if (!clip) return;
    clip.row = row;
    clip.ambient = ambient;
    const words = tone && row.querySelector?.('.callWords');
    if (words) clip.cover(words, words.textContent);
    else {
      const line = row.querySelector?.('span');
      if (clip.quotesOnly && line?.textContent === text && line.replaceChildren) {
        // The narration around a take carries the directions, so veil only the speech.
        const parts = text.split(/(“[^”]+”)/g).map((words, i) => {
          if (i % 2 === 0) return words;
          const span = document.createElement('span');
          span.className = 'callWords';
          span.textContent = words;
          return span;
        });
        line.replaceChildren(...parts);
        for (const part of parts) if (typeof part !== 'string') clip.cover(part, part.textContent);
      } else clip.cover?.(line);
    }
    // Compact layouts keep the row being spoken on screen.
    row.classList?.add('speaking');
    requestAnimationFrame(function frame() {
      if (current !== clip) return;
      if (!row.isConnected) return clip.stop();
      if (clip.held()) requestAnimationFrame(frame);
    });
    return clip;
  }
  // A caption may say more than the recording, so the line is named apart.
  const call = (speaker, text, row, tone) =>
    row?.isConnected && find(speaker, text) && output() ? say(speaker, text, row, false, false, tone) : undefined;
  function warm(speaker, text) {
    const line = find(speaker, text), out = line && output();
    if (out) request(line.path, out.ctx);
  }
  const status = {subtitle, recall, call, warm, speaking: () => !!current || !!queue.length,
    busy: () => !!queue.length || !!current && !current.ambient};
  const page = elias => (speaker, text, caption, heading) => {
    unqueue();
    return play(speaker, text, caption, elias, heading);
  };
  const later = {...status, play: page(false)};
  const api = {...status, unqueue, play: page(true),
    motion: () => current?.motion(), preload, scope: beat => opening(beat) ? api : later};
  return api;
}
