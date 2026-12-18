"""blender -b --factory-startup --python-exit-code 1 -P tools/realm/bake-landmarks.py -- /path/to/source
Use fresh Atelier exports or extract models/eclipse from fed2cbd. Bake each
moving assembly separately so rotating paws never carry a floor shadow.
"""
import json,struct,sys,tempfile,runpy
from pathlib import Path

source=Path(sys.argv[-1])
names='arlen beacon belfry bound college cottage font infirmary iven lanework measure oath post quill rime'
pack=struct.pack
def bake(name,path):
    raw=(source/(name+'.glb')).read_bytes()
    end=20+struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:end])
    assert not doc.get('skins') and not doc['asset'].get('extras',{}).get('keeperBake')
    data=bytearray(raw[end+8:])
    views=doc['bufferViews']
    accessors=doc['accessors']
    def read(key):
        a=accessors[key]
        view=views[a['bufferView']]
        fmt='<'+{'SCALAR':'','VEC3':'3'}[a['type']]+{5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']]
        stride=view.get('byteStride',struct.calcsize(fmt))
        start=view.get('byteOffset',0)+a.get('byteOffset',0)
        return [struct.unpack_from(fmt,data,start+stride*i) for i in range(a['count'])]
    groups=[]
    primitives=[]
    for mesh in doc['meshes']:
        parts=[]
        for p in mesh['primitives']:
            a=p['attributes']
            if doc['materials'][p['material']]['name'].endswith('*'):continue
            primitives.append(a)
            parts.append(dict(points=read(a['POSITION']),normals=read(a['NORMAL']),
                indices=[i for i, in read(p['indices'])],cut=False))
        if not parts:continue
        # Keep the contact radius small on tall buildings.
        span=max(max(axis)-min(axis) for axis in zip(*(v for part in parts for v in part['points'])))
        for part in parts:
            part['points']=[[c*2/max(.3,min(2.6,span)) for c in xyz] for xyz in part['points']]
        groups.append(parts)
    path.write_text(json.dumps(groups))
    sys.argv[-1]=str(path)
    runpy.run_path(str(Path(__file__).with_name('cavity.py')))
    ao=path.with_suffix('.bin').read_bytes()
    cursor=0
    seen=set()
    for a in primitives:
        count=accessors[a['POSITION']]['count']
        shade=ao[cursor:cursor+count]
        cursor+=count
        if 'COLOR_0' in a:
            key=a['COLOR_0']
            assert key not in seen
            seen.add(key)
            ac=accessors[key]
            view=views[ac['bufferView']]
            start=view.get('byteOffset',0)+ac.get('byteOffset',0)
            for i,rgb in enumerate(read(key)):
                # Keep the dark tones of the hand-painted costumes legible.
                f=.45+.55*shade[i]/255
                struct.pack_into('<3f',data,start+i*view.get('byteStride',12),*(c*f for c in rgb))
        elif min(shade)<255:
            data.extend(bytes(-len(data)%4))
            views.append(dict(buffer=0,byteOffset=len(data),byteLength=count*4,target=34962))
            for c in shade:data.extend((c,c,c,255))
            a['COLOR_0']=len(accessors)
            accessors.append(dict(bufferView=len(views)-1,componentType=5121,type='VEC4',count=count,normalized=True))
    assert cursor==len(ao)
    doc['asset'].setdefault('extras',{})['keeperBake']=1
    doc['buffers'][0]['byteLength']=len(data)
    header=json.dumps(doc,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    out=raw[:8]+pack('<II',28+len(header)+len(data),len(header))+b'JSON'+header+pack('<I',len(data))+b'BIN\0'+data
    Path('models/eclipse',name+'.glb').write_bytes(out)
    print(name,len(ao),sum(v<254 for v in ao),len(out)-len(raw))
with tempfile.TemporaryDirectory() as folder:
    for name in names.split():bake(name,Path(folder)/'mesh.json')
