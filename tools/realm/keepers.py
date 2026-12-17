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
if kind=='iven':
    part('Guard',(0,0,0))
    # Hauberk, surcoat, sabatons and articulated greaves.
    for s in (-1,1):
        x=s*.119
        egg(x,-.044,.066,.09,.146,.068,night)
        egg(x,-.099,.085,.088,.115,.055,steel)
        taper(x,0,.283,.057,.072,.373,steel,1.36)
        box(x,-.075,.3,.026,.017,.302,bright)
        egg(x,-.056,.48,.093,.092,.107,bright)
        taper(x,0,.576,.08,.093,.21,night,1.14)
        for z in (.156,.393,.547):taper(x,0,z,.085,.092,.022,bronze,1)
    taper(0,0,.706,.267,.19,.34,night,.68)
    for j in range(3):
        taper(0,0,.617+j*.083,.278-j*.022,.197-j*.016,.079,steel,.87)
    box(0,-.201,.642,.173,.018,.38,red)
    box(0,-.215,.604,.078,.012,.078,gold,pi/4)
    taper(0,0,1.028,.192,.159,.377,steel,1.36)
    for j in range(3):
        taper(0,0,.901+j*.066,.214+j*.01,.17+j*.01,.045,night,1.04)
    taper(0,0,.838,.208,.18,.085,'562e2b',1)
    box(0,-.19,.838,.097,.032,.084,gold)
    egg(0,-.203,1.114,.082,.022,.098,bronze)
    box(0,-.226,1.115,.077,.013,.077,ice,pi/4)
    for s in (-1,1):
        for j in range(3):
            box(s*(.111+.047*j),-.198+j*.01,1.124+.015*j,.074,.024,.023,gold,-s*.44)
    for j in range(7):
        box((j-3)*.085,.183,.783,.095,.05,.894+.046*cos(j*2),red if j%2 else '611f42',-(j-3)*.048)
    for side in (-1,1):
        x=.289*side
        part('Shield' if side<0 else 'Lance',(x,0,1.16))
        taper(x,0,.962,.075,.087,.362,night,1.15)
        egg(x,0,1.166,.15,.187,.143,steel)
        for i in range(2):taper(x,0,1.094+i*.086,.151,.19,.035,gold if i else bright,.96)
        egg(x,-.034,.828,.086,.085,.09,bronze)
        taper(x,-.062,.751,.069,.077,.17,bright,1.31)
        egg(x,-.09,.635,.068,.082,.073,night)
    x=.348
    taper(x,-.097,.909,.024,.024,1.77,'673629',1)
    for z in (.065,.512,.74,1.565,1.71):taper(x,-.097,z,.038,.038,.038,gold,1)
    taper(x,-.097,1.849,.077,.033,.242,bright,0,4)
    box(x,-.133,1.78,.055,.014,.055,ice,pi/4)
    box(x+.135,-.09,1.622,.256,.017,.123,red)
    part('Buckler',(-.289,0,1.16))
    for size,y,c in ((1,-.193,gold),(.91,-.22,night),(.81,-.23,'324969')):
        shape(m.primitive_cylinder_add,-.29,y,.803,.268*size,.334*size,.035,c,(pi/2,0,0),vertices=8,depth=1)
    for size,c,y in ((.208,gold,-.257),(.153,shadow,-.273),(.084,ice,-.293)):
        box(-.29,y,.803,size,.019,size,c,pi/4)
    for i in range(8):egg(-.29+.233*sin(i*pi/4),-.241,.803+.29*cos(i*pi/4),.016,.013,.016,gold)
    part('Visor',(0,0,1.273))
    taper(0,0,1.273,.203,.189,.125,red,.94)
    egg(0,0,1.479,.19,.189,.223,steel)
    taper(0,-.024,1.437,.151,.189,.22,night,1.18)
    for s in (-1,1):
        box(s*.08,-.204,1.504,.125,.026,.026,ice,-s*.177)
        box(s*.091,-.197,1.539,.153,.055,.032,gold,-s*.177)
        for j in range(3):box(s*(.043+.033*j),-.217,1.41,.014,.01,.087,steel,-s*.125)
        taper(s*.191,0,1.617,.052,.061,.279,gold,0,5,s*.412)
    box(0,-.227,1.47,.036,.035,.195,bright)
    box(0,-.199,1.607,.1,.044,.1,gold,pi/4)
    box(0,-.23,1.607,.055,.023,.055,ice,pi/4)
    for j in range(8):
        egg(0,j*.044,1.761+.092*sin(.56*j)-j*.011,.044,.07,.101,red if j%2 else 'd84c56')
elif kind=='quill':
    ivory,plum,sea='ffe3ae','583659','26747e'
    part('Breast',(0,0,0))
    egg(0,0,0,.195,.178,.25,plum)
    egg(0,-.093,-.032,.158,.111,.196,ivory)
    for j in range(3):
        for i in range(3-j):
            x=(i-1+j*.5)*.069
            for s in (-1,1):box(x+s*.013,-.208+j*.008,-.057*j,.036,.011,.012,bronze,-s*.477)
    for s in (-1,1):
        for j in range(3):egg(s*.084+(j-1)*.027,-.09,-.234,.018,.052,.026,gold)
    taper(0,0,.115,.226,.196,.064,sea,.92)
    box(0,-.224,.099,.077,.03,.077,gold,pi/4)
    box(0,-.246,.099,.043,.02,.043,ice,pi/4)
    box(0,.195,-.132,.31,.064,.178,'7d412c')
    box(0,.234,-.098,.302,.015,.04,gold)
    for s in (-1,1):
        part('WingL' if s==-1 else 'WingR',(.147*s,0,.097))
        for j in range(6):
            x=(.21+j*.065)*s
            egg(x,.015*j,.041+.026*j,.073,.09,.214-j*.013,[sea,plum,night][j%3],s*.48)
            egg(x+.035*s,.014*j,.119+.022*j,.063,.099,.097,bronze if j%2 else gold,s*.48)
    part('OwlHead',(0,0,.148))
    egg(0,0,.294,.273,.21,.216,plum)
    for s in (-1,1):
        taper(s*.199,0,.47,.076,.071,.215,sea,0,6,s*.45)
        egg(s*.105,-.129,.282,.136,.101,.145,ivory)
        for y,r,c in ((-.209,.099,bronze),(-.226,.084,night),(-.243,.061,gold),(-.257,.038,shadow)):
            egg(s*.103,y,.298,r,.029,r,c)
        egg(s*.103-.014,-.285,.317,.014,.009,.014,'ffffff')
        box(s*.125,-.233,.392,.176,.03,.032,sea,-s*.26)
    taper(0,-.245,.232,.045,.044,.095,gold,0,5,pi)
    box(0,-.201,.41,.061,.038,.061,gold,pi/4)
elif kind=='snowhare':
    # A winter coat, dark ear tips, white eye rings and a divided muzzle.
    fur,cream,umber,ear='b39780','fff1d9','493637','da9884'
    part('Hare',(0,0,0))
    egg(0,.049,.172,.149,.213,.155,fur)
    egg(0,-.042,.174,.129,.142,.14,cream)
    egg(0,.255,.198,.063,.064,.065,cream)
    for s in [-1,1]:
        egg(s*.098,.083,.133,.075,.132,.125,fur)
        egg(s*.109,.028,.042,.051,.125,.036,cream)
        egg(s*.059,-.111,.092,.036,.036,.082,fur)
        egg(s*.056,-.139,.034,.037,.066,.026,cream)
    part('HareHead',(0,-.108,.247))
    egg(0,-.152,.289,.116,.123,.115,fur)
    egg(0,-.227,.263,.087,.064,.056,cream)
    for s in [-1,1]:
        egg(.088*s,-.216,.309,.025,.029,.031,cream)
        egg(.092*s,-.226,.311,.02,.023,.027,umber)
        egg(.099*s,-.242,.322,.007,.007,.007,'ffffff')
        egg(s*.029,-.259,.26,.036,.036,.03,cream)
    egg(0,-.294,.281,.016,.011,.012,umber)
    for s,label in [(-1,'EarL'),(1,'EarR')]:
        part(label,(s*.05,-.124,.356))
        egg(.077*s,-.125,.466,.042,.04,.131,fur,s*.24)
        egg(.078*s,-.156,.465,.026,.016,.109,ear,s*.24)
        egg(.101*s,-.126,.567,.024,.026,.041,umber,s*.24)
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
        for i in face.loop_indices:colors.data[i].color=color
        face.material_index=0
    o.data.materials.clear()
    o.data.materials.append(mat)
    o.name=label
b.ops.export_scene.gltf(filepath=str(target.with_suffix('.glb')),export_format='GLB',export_yup=True,export_texcoords=False)
