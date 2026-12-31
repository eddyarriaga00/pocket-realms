// node tools/offline-manifest.mjs          write offline-files.json and offline-version.json (after every release edit)
// node tools/offline-manifest.mjs --check  fail if it is stale
// Cache keys come from sw.js itself, so the pack and the worker cannot disagree.
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, writeFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import vm from 'node:vm';

const PAGES = ['play.html', 'index.html', 'forest.html', '404.html', 'manifest.webmanifest', 'updates.json'];
const FOLDERS = ['css', 'js', 'models', 'sounds', 'textures', 'icons', 'fonts', 'shots/eclipse'];
// Leaves out model sources (.blend) and notes.
const SHIPPED = /\.(js|mjs|wasm|css|json|glb|mp3|ogg|png|jpg|webp|svg|woff2)$/;

function walk(root, folder) {
  if (!existsSync(join(root, folder))) return [];
  return readdirSync(join(root, folder), {withFileTypes:true}).flatMap(entry => {
    if (entry.name.startsWith('.')) return [];
    const path = folder + '/' + entry.name;
    return entry.isDirectory() ? walk(root, path) : SHIPPED.test(path) ? [path] : [];
  });
}

export function buildManifest(root) {
  const worker = {self:{location:{}, addEventListener() {}}, URL};
  vm.runInNewContext(readFileSync(join(root, 'sw.js'), 'utf8'), worker);
  const paths = [...PAGES.filter(p => existsSync(join(root, p))), ...FOLDERS.flatMap(f => walk(root, f))].sort();
  let bytes = 0;
  const files = paths.map(path => {
    const body = readFileSync(join(root, path));
    bytes += body.length;
    const entry = [path, createHash('sha256').update(body).digest('hex').slice(0, 16), body.length];
    const version = worker.packKey('/pocket-realms/' + path);
    return version === null ? entry : [...entry, version];
  });
  const id = createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 12);
  // One line per file keeps a release diff to the files that changed.
  return '{"version":1,"id":"' + id + '","bytes":' + bytes + ',"files":[\n' +
    files.map(f => JSON.stringify(f)).join(',\n') + '\n]}\n';
}

// A few bytes an installed copy can ask for on every launch.
export const buildMarker = manifest => JSON.stringify({version:1, id:JSON.parse(manifest).id}) + '\n';

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const next = buildManifest(root);
  const outputs = [['offline-files.json', next], ['offline-version.json', buildMarker(next)]];
  if (process.argv.includes('--check')) {
    for (const [name, body] of outputs) {
      const out = join(root, name);
      if (!existsSync(out) || readFileSync(out, 'utf8') !== body) {
        console.error(name + ' is stale: run node tools/offline-manifest.mjs');
        process.exit(1);
      }
    }
    console.log('offline-files.json and offline-version.json are current');
  } else {
    for (const [name, body] of outputs) writeFileSync(join(root, name), body);
    const {files, bytes, id} = JSON.parse(next);
    console.log(id, files.length, 'files', (bytes / 1e6).toFixed(1), 'MB');
  }
}
