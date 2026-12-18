"""Run from the repo root with Blender in background mode. Reads the
original editable parts and exports six pivoted meshes in the game basis."""
from pathlib import Path
import bpy
from math import exp
from mathutils import Vector, Matrix

folder=Path.cwd()/'models/eclipse'
bpy.ops.wm.open_mainfile(filepath=str(folder/'snowhare.blend'),use_scripts=False)
scene=bpy.context.scene
groups={'Hare':(0,0,0),'HareHead':(0,-.108,.247),'EarL':(-.04,-.133,.387),
        'EarR':(.04,-.133,.387),'Forefeet':(0,-.048,.23),'Hindfeet':(0,.123,.189)}
parts={name:[] for name in groups}
# Pale winter undercoat on the jaw, throat and inside the hind legs.
dyes={'836957':'93806D','cabda6':'E9DFCF','917861':'AA8E73','67453e':'905C52',
      'b9a48c':'DEC6AA','b09671':'C6AB84','151419':'09090E','e5decc':'FFF9E9'}
def colour(code):
    return Vector(tuple((v/255)**2.2 for v in bytes.fromhex(code)))

for obj in list(scene.objects):
    name,num=obj.name.split('-')
    i=int(num)
    if name=='Hare' and i>=3:
        name='Hindfeet' if i in (3,4,10,11) else 'Forefeet'
    parts[name].append(obj)
    mesh=obj.data
    key=mesh.materials[0].name
    base=colour(dyes.get(key,key))
    attr=mesh.color_attributes.new(name='Coat',type='BYTE_COLOR',domain='POINT')
    transform=obj.matrix_world.copy()
    for vertex in mesh.vertices:
        p=transform@vertex.co
        x,y,z=p
        pigment=base.copy()
        if name=='HareHead':
            # Short nasal bridge and a fuller jaw. Carry the whisker pads
            # and nose through the same deformation to keep the lips closed.
            snout=max(0,-y-.211)
            p.y+=.338*snout
            p.z+=.057*snout
            if i in (0,1,3,10):
                p.x*=1+.39*min(1,snout/.078)
                if i in (3,10):
                    p.x*=.79
                    p.y=-.271+(p.y+.271)*1.47-.005
                    p.z=.287+(p.z-.287)*1.13
                    pigment=base.lerp(colour('A38A71'),max(0,min(1,(p.y+.289)*32)))
                if i==0:
                    cheek=exp(-((y+.245)/.053)**2-((z-.304)/.032)**2)
                    p.x*=1+.11*cheek
                    pigment=base.lerp(colour('E7D8BA'),max(0,min(.74,(.315-z)*10+.23*cheek)))
            elif i==2:
                p.x*=1.19
                p.y-=.008
            elif i in (4,5,6,7,8,11,12,13,14,15):
                p.x+=.002 if x>0 else -.002
                p.y=-.223+(p.y+.223)*1.12
                p.z=.346+(p.z-.346)*1.12
        elif name.startswith('Ear'):
            p.x+=(-1 if name=='EarL' else 1)*max(0,z-.4)*.058
            if i==1:pigment*=.85+.3*max(0,1-abs(z-.53)*6)
        elif name in ('Hare','Hindfeet') and key=='836957':
            pigment=base.lerp(colour('D7C3A2'),max(0,min(.73,(.201-z)*4)))
        vertex.co=p
        attr.data[vertex.index].color=(*pigment,1)
    obj.matrix_world=Matrix.Identity(4)
    mesh.materials.clear()
    for face in mesh.polygons:face.use_smooth=True
    mesh.update()

bpy.context.view_layer.update()
for name,pivot in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    objects=parts[name]
    for obj in objects:obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    obj=bpy.context.object
    obj.name=name
    scene.cursor.location=pivot
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    obj.data.update()
bpy.ops.export_scene.gltf(filepath=str(folder/'snowhare.glb'),export_format='GLB',
    export_materials='NONE',export_vertex_color='ACTIVE',export_texcoords=False)
