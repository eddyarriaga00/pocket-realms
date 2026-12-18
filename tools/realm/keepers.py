"""Blender builds for Iven and Quill. Local +Z is up, -Y faces the player.
Keep the editable primitives and bake each articulated part to one vertex-colour mesh.
"""
import bpy as b
from math import pi,sin,cos
from pathlib import Path
import sys
kind=sys.argv[-1]
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
m=b.ops.mesh
palette={}
parts={}
def part(label,pivot):
    global group
    group=[]
    parts[label]=(pivot,group)
def shape(fn,x,y,z,w,d,h,c,rot=(0,0,0),**kwargs):
    fn(location=(x,y,z),rotation=rot,**kwargs)
    o=b.context.object
    o.scale=(w,d,h)
    if c not in palette:
        mat=b.data.materials.new(c)
        mat.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        palette[c]=mat
    o.data.materials.append(palette[c])
    group.append(o)
    return o
def egg(x,y,z,w,d,h,c,r=0):
    o=shape(m.primitive_ico_sphere_add,x,y,z,w,d,h,c,(0,r,0),subdivisions=1 if max(w,d,h)<.066 else 2)
    for f in o.data.polygons:f.use_smooth=True
    return o
def box(x,y,z,w,d,h,c,r=0):
    return shape(m.primitive_cube_add,x,y,z,w/2,d/2,h/2,c,(0,r,0))
def taper(x,y,z,w,d,h,c,top=0,n=12,r=0):
    return shape(m.primitive_cone_add,x,y,z,w,d,h,c,(0,r,0),radius1=1,radius2=top,depth=1,vertices=n)
gold,bronze,ice,shadow,steel,bright,night,red='f5bb54','a86836','99fff9','14152c','586487','a8b8ce','202641','942448'
if kind in ('iven','quill','snowhare'):
    exec(Path('tools/realm/woodland.py').read_text())
elif kind=='footway':
    exec(Path('tools/realm/footway.py').read_text())
elif kind=='measure':
    exec(Path('tools/realm/measure.py').read_text())
elif kind=='lanework':
    exec(Path('tools/realm/lanework.py').read_text())
elif kind=='belfry':
    exec(Path('tools/realm/belfry.py').read_text())
elif kind=='rime':
    exec(Path('tools/realm/rime.py').read_text())
elif kind=='bound':
    exec(Path('tools/realm/bound.py').read_text())
else:raise ValueError(kind)
target=Path.cwd()/'models/eclipse'/kind
b.context.preferences.filepaths.save_version=0
for label,(pivot,objects) in parts.items():
    for i,o in enumerate(objects):o.name=f'{label}-{i:02}'
b.ops.wm.save_as_mainfile(filepath=str(target.with_suffix('.blend')),compress=True)
mat=b.data.materials.new('Enamel')
mat.use_nodes=True
nodes=mat.node_tree.nodes
vertex=nodes.new('ShaderNodeVertexColor')
vertex.layer_name='Color'
shader=nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value=.57
mat.node_tree.links.new(vertex.outputs[0],shader.inputs['Base Color'])
for label,(pivot,objects) in parts.items():
    b.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    b.context.view_layer.objects.active=objects[0]
    b.ops.object.join()
    o=b.context.object
    sc.cursor.location=pivot
    b.ops.object.origin_set(type='ORIGIN_CURSOR')
    b.ops.object.transform_apply(location=False,rotation=True,scale=True)
    colors=o.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for face in o.data.polygons:
        color=o.data.materials[face.material_index].diffuse_color
        for i in face.loop_indices:
            if kind in ('snowhare','quill'):
                v=o.data.loops[i].vertex_index
                # Stable per-vertex flecking follows the animated part.
                k=.95+.19*sin(v*183.14)
                colors.data[i].color=(*(channel*k for channel in color[:3]),1)
            else:colors.data[i].color=color
        face.material_index=0
    o.data.materials.clear()
    o.data.materials.append(mat)
    o.name=label
b.ops.export_scene.gltf(filepath=str(target.with_suffix('.glb')),export_format='GLB',export_yup=True,export_texcoords=False)
