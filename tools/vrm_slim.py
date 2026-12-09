#!/usr/bin/env python3
"""Shrink a VRoid .vrm for phones: smaller WebP textures, no normal maps, only the face shapes the game uses.
usage: vrm_slim.py in.vrm out.vrm"""
import io, json, struct, sys
from PIL import Image

KEEP = {'blink', 'blink_l', 'blink_r', 'a', 'joy', 'angry', 'sorrow', 'fun'}
src, dst = sys.argv[1], sys.argv[2]
d = open(src, 'rb').read()
jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + jl]); bin0 = d[20 + jl + 8:]
bvs, accs = j['bufferViews'], j['accessors']
vrm = j['extensions']['VRM']

# 1. face shapes: keep only the morph targets behind the expressions we use
keep_idx = {}
for g in vrm['blendShapeMaster']['blendShapeGroups']:
    if g.get('presetName') in KEEP:
        for b in g['binds']: keep_idx.setdefault(b['mesh'], set()).add(b['index'])
remap = {}
for mi, m in enumerate(j['meshes']):
    ks = sorted(keep_idx.get(mi, ())); remap[mi] = {o: n for n, o in enumerate(ks)}
    for p in m['primitives']:
        if 'targets' in p:
            p['targets'] = [p['targets'][k] for k in ks if k < len(p['targets'])]
            if not p['targets']: del p['targets']
    if 'weights' in m: m['weights'] = [0] * len(ks)
    ex = m.get('extras', {})
    if 'targetNames' in ex: ex['targetNames'] = [ex['targetNames'][k] for k in ks]
    for p in m['primitives']:
        ex = p.get('extras', {})
        if 'targetNames' in ex: ex['targetNames'] = [ex['targetNames'][k] for k in ks if k < len(ex['targetNames'])]
groups = []
for g in vrm['blendShapeMaster']['blendShapeGroups']:
    g['binds'] = [dict(b, index=remap[b['mesh']][b['index']]) for b in g['binds'] if b['index'] in remap.get(b['mesh'], {})]
    g['materialValues'] = []
    if g.get('presetName') in KEEP or g.get('presetName') == 'neutral': groups.append(g)
vrm['blendShapeMaster']['blendShapeGroups'] = groups

# 2. textures
def slim(img):
    name = img.get('name', ''); bv = bvs[img['bufferView']]; raw = bin0[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    im = Image.open(io.BytesIO(raw)); im.load()
    if '_nml' in name or 'Normal' in name: im = Image.new('RGB', (4, 4), (128, 128, 255))
    else:
        cap = 1024 if any(k in name for k in ('Body', 'Tops', 'Bottoms', 'Onepiece', 'Hair', 'Face_00')) else 512
        if 'Shader_None' in name or 'Matcap' in name: cap = 64
        if max(im.size) > cap: im = im.resize((max(1, im.width * cap // max(im.size)), max(1, im.height * cap // max(im.size))), Image.LANCZOS)
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA')
    if im.mode == 'RGBA' and im.getextrema()[3][0] == 255: im = im.convert('RGB')
    o = io.BytesIO(); im.save(o, 'WEBP', quality=84, method=6); return o.getvalue()

# 3. rebuild the binary with only what is still referenced
out = bytearray(); new_bv = []; bv_map = {}
def put(data, proto):
    while len(out) % 4: out.append(0)
    nb = {k: v for k, v in proto.items() if k not in ('byteOffset', 'byteLength', 'buffer')}; nb.update(buffer=0, byteOffset=len(out), byteLength=len(data)); out.extend(data); new_bv.append(nb); return len(new_bv) - 1
def use_bv(i):
    if i not in bv_map: bv = bvs[i]; o = bv.get('byteOffset', 0); bv_map[i] = put(bin0[o:o + bv['byteLength']], bv)
    return bv_map[i]
used = set()
for m in j['meshes']:
    for p in m['primitives']:
        used.update(p['attributes'].values())
        if 'indices' in p: used.add(p['indices'])
        for t in p.get('targets', []): used.update(t.values())
for s in j.get('skins', []):
    if 'inverseBindMatrices' in s: used.add(s['inverseBindMatrices'])
for a in j.get('animations', []):
    for s in a['samplers']: used.update((s['input'], s['output']))
acc_map = {}; new_acc = []
for i, a in enumerate(accs):
    if i in used:
        a = dict(a)
        if 'bufferView' in a: a['bufferView'] = use_bv(a['bufferView'])
        acc_map[i] = len(new_acc); new_acc.append(a)
for m in j['meshes']:
    for p in m['primitives']:
        p['attributes'] = {k: acc_map[v] for k, v in p['attributes'].items()}
        if 'indices' in p: p['indices'] = acc_map[p['indices']]
        if 'targets' in p: p['targets'] = [{k: acc_map[v] for k, v in t.items()} for t in p['targets']]
for s in j.get('skins', []):
    if 'inverseBindMatrices' in s: s['inverseBindMatrices'] = acc_map[s['inverseBindMatrices']]
j.pop('animations', None)
for img in j['images']:
    data = slim(img); img['bufferView'] = put(data, {}); img['mimeType'] = 'image/webp'
j['accessors'] = new_acc; j['bufferViews'] = new_bv
while len(out) % 4: out.append(0)
j['buffers'] = [{'byteLength': len(out)}]
js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode()
while len(js) % 4: js += b' '
total = 12 + 8 + len(js) + 8 + len(out)
open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(out)) + b'BIN\0' + bytes(out))
print(src.split('/')[-1], round(len(d) / 1e6, 1), 'MB ->', round(total / 1e6, 2), 'MB')
