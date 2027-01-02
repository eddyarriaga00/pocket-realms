"""Rebuild the shared motion library. All visible geometry lives in knight.glb."""
import bpy as b, json, base64, struct
from pathlib import Path

b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
out=Path('models/eclipse/growth')
doc=json.loads(Path('tools/realm/motion.json').read_text())
data=bytearray(base64.b64decode(doc.pop('motion')))

# Both Three and Blender need a skinned primitive to instantiate the armature.
# The loader replaces this tiny carrier before drawing. Keep the normalized
# colour channel so older readers can still open the rig during an update.
pos=[(0.,0.,0.),(.001,0.,0.),(0.,.001,0.)]
norm=[(0.,0.,1.)]*3
tags=[(0,0,0)]*3
joints=[(0,0,0,0)]*3
weights=[(255,0,0,0)]*3
indices=[(0,),(1,),(2,)]

def append(rows,typ,fmt,normalized=False):
    offset=len(data)
    data.extend(b''.join(struct.pack('<'+str(len(v))+fmt,*v) for v in rows))
    view=dict(buffer=0,byteOffset=offset,byteLength=len(data)-offset)
    data.extend(bytes(-len(data)%4))
    acc=dict(bufferView=len(doc['bufferViews']),componentType={'f':5126,'B':5121,'H':5123}[fmt],type=typ,count=len(rows))
    if rows is pos:
        acc.update(min=list(map(min,zip(*rows))),max=list(map(max,zip(*rows))))
    if normalized:acc['normalized']=True
    doc['bufferViews'].append(view);doc['accessors'].append(acc)
    return len(doc['accessors'])-1
attrs=dict(POSITION=append(pos,'VEC3','f'),NORMAL=append(norm,'VEC3','f'),COLOR_0=append([(*v,255) for v in tags],'VEC4','B',True),JOINTS_0=append(joints,'VEC4','B'),WEIGHTS_0=append(weights,'VEC4','B',True))
doc['meshes']=[dict(name='Eclipse',primitives=[dict(attributes=attrs,indices=append(indices,'SCALAR','H'))])]
doc['buffers']=[dict(byteLength=len(data))]
header=json.dumps(doc,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
out.with_suffix('.glb').write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(header)+len(data),len(header),0x4e4f534a)+header+struct.pack('<II',len(data),0x004e4942)+data)

b.ops.import_scene.gltf(filepath=str(out.with_suffix('.glb')))
rig=next(o for o in b.context.scene.objects if o.type=='ARMATURE')
assert all(doc['nodes'][j]['name'] in rig.data.bones for j in doc['skins'][0]['joints'])
for obj in list(b.context.scene.objects):
    if obj != rig:
        b.data.objects.remove(obj,do_unlink=True)
for action in b.data.actions:
    action.use_fake_user=True
rig.animation_data_clear()
rig.data.pose_position='REST'
b.ops.wm.save_as_mainfile(filepath=str(out.with_suffix('.blend')),compress=True)
