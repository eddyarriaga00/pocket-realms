// node tools/offline-files.mjs
// Checks offline-files.json against the game itself, without the generator's folder list.
import {execFileSync} from 'node:child_process';
import {readFileSync, existsSync} from 'node:fs';
import {posix} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(root + path, 'utf8');
const manifest = JSON.parse(read('offline-files.json'));
assert.equal(JSON.parse(read('offline-version.json')).id, manifest.id, 'version marker does not match the file list');
const listed = new Set(manifest.files.map(f => f[0]));
const RUNTIME = 'js|mjs|wasm|css|html|json|webmanifest|glb|mp3|ogg|png|jpg|webp|svg|woff2';
// Not part of play: tools, notes, work-in-progress captures, the old archive page and its pictures.
const OUTSIDE = /^(tools|docs)\/|^anim_|^at\.png$|^archive\.html$|^css\/site\.css$|^shots\/(?!eclipse\/)|^offline-(files|version)\.json$|^sw\.js$/;

const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'],
  {cwd:root, encoding:'utf8'}).split('\n').filter(p => new RegExp('\\.(' + RUNTIME + ')$').test(p));
const unlisted = tracked.filter(p => !OUTSIDE.test(p) && !listed.has(p));
assert.deepEqual(unlisted, [], 'game files missing from the offline list');

// Every literal path a listed page, script or stylesheet names must be listed too.
const literal = new RegExp('["\'`(]((?:\\.{1,2}/)*[\\w@-][\\w@./-]*\\.(?:' + RUNTIME + '))(?:\\?[^"\'`)\\s]*)?["\'`)]', 'g');
const missing = [];
let references = 0;
for (const from of listed) {
  if (!/\.(html|js|mjs|css|webmanifest)$/.test(from) || from.startsWith('js/vendor/')) continue;
  for (const [, to] of read(from).matchAll(literal)) {
    const found = [posix.join(posix.dirname(from), to), posix.normalize(to)].filter(p => existsSync(root + p));
    if (!found.length || found.every(p => OUTSIDE.test(p))) continue;
    references++;
    if (!found.some(p => listed.has(p))) missing.push(from + ' -> ' + to);
  }
}
assert.deepEqual(missing, [], 'referenced files missing from the offline list');

// Voice takes are named from cue tables, not written out as paths.
const {VOICE_LINES} = await import('../js/eclipse/voice.js');
const {CAST_CUES} = await import('../js/eclipse/cast-cues.js');
const {NARRATOR_CUES} = await import('../js/eclipse/narrator-cues.js');
const takes = [...Object.keys(CAST_CUES).map(k => 'cast/' + k), ...Object.keys(NARRATOR_CUES).map(k => 'narrator/' + k),
  ...Object.keys(VOICE_LINES).map(k => 'elias/' + k)].map(k => 'sounds/voice/' + k + '.mp3');
const silent = takes.filter(p => !listed.has(p));
console.log(tracked.length, 'repo files,', references, 'references,', takes.length, 'voice cues checked; cues without a listed take:', silent.length);
assert.deepEqual(silent, []);
