"""Lost Forest props. World X = east, Y = north. One Blender unit per tile."""
import bpy as b, random, sys
from pathlib import Path
from math import sin,cos,pi
kind=sys.argv[-1]
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
rng=random.Random(717)
mats={}
def grain():
    # Seamless growth rings warped around knots, packed into the editable file.
    img=b.data.images.new('Heartwood',width=128,height=128,alpha=False)
    values=[]
    for y in range(128):
        for x in range(128):
            u,v=2*pi*x/128,2*pi*y/128
            ring=sin(11*v+1.3*sin(u+2*sin(v))+.6*sin(3*u+v)+.3*sin(19*v))
            k=.75+.12*ring+.06*sin(31*v+ring)+.05*sin(7*u+13*v)
            values.extend((k,k,k,1))
    img.pixels.foreach_set(values)
    img.pack()
    return img
wood_texture=grain()

def material(h):
    if h in mats:return mats[h]
    m=b.data.materials.new(h)
    rgb=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    m.diffuse_color=rgb
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=rgb
    if h in ('582e23','925032','884927','733822','49253a','966037'):
        tex=m.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image=wood_texture
        tex.location=(-680,310)
        mul=m.node_tree.nodes.new('ShaderNodeMixRGB')
        mul.location=(-370,310)
        mul.blend_type='MULTIPLY'
        mul.inputs[0].default_value=1
        mul.inputs[2].default_value=tuple(min(1,c*1.5) for c in rgb)
        m.node_tree.links.new(tex.outputs[0],mul.inputs[1])
        m.node_tree.links.new(mul.outputs[0],shader.inputs['Base Color'])
    if h.endswith('*'):
        shader.inputs['Emission Color'].default_value=rgb
        shader.inputs['Emission Strength'].default_value=.65
    if h in ('edb24a','b5cadc'):shader.inputs['Metallic'].default_value=.6
    mats[h]=m
    return m
def piece(op,loc,size,h,rot=(0,0,0),**kw):
    op(location=loc,rotation=rot,**kw)
    o=b.context.object
    o.scale=size
    o.data.materials.append(material(h))
    return o
mesh=b.ops.mesh
def box(x,y,z,w,d,t,h,a=0,r=0):
    return piece(mesh.primitive_cube_add,(x,y,z),(w/2,d/2,t/2),h,(0,r,a))
def cone(x,y,z,w,t,h,top=0,n=9):
    return piece(mesh.primitive_cone_add,(x,y,z),(w,w,t),h,radius1=1,radius2=top,vertices=n,depth=1)
def gem(x,y,z,w,d,t,h):
    return piece(mesh.primitive_ico_sphere_add,(x,y,z),(w,d,t),h,subdivisions=2)
def lantern(x,y,z):
    cone(x,y,z,.17,.15,gold,1,6)
    cone(x,y,z+.24,.135,.36,'ffad33*',1,6)
    cone(x,y,z+.52,.24,.22,brass,0,6)


gold,brass,oak,red,steel='edb24a','966037','582e23','bf2036','b5cadc'
# All dimensions are in game tiles. Face the road to the south.
if kind=='cottage':
    for j in range(4):
        for i in range(9):
            box((i-4)*.59,0,-.54+j*.22,.58,3.45,.215,rng.choice(['586073','454961','7b7485']))
    for j in range(10):
        box(0,0,.38+j*.205,5.1,3.4,.201,rng.choice(['925032','884927','733822']))
    for x in (-2.5,-.73,.73,2.5):
        box(x,-1.74,1.47,.18,.23,2.47,oak)
    for x in (-1.63,1.63):
        box(x,-1.73,1.5,1.17,.14,1.24,oak)
        for a in (-1,1):
            for j in (-1,1):box(x+a*.231,-1.82,1.5+j*.249,.39,.06,.43,'ffad33*')
        box(x,-1.87,.86,1.35,.37,.14,brass)
    for i in range(7):box((i-3)*.178,-1.77,1.19,.17,.16,1.96,'49253a')
    for z in (.46,1.8):box(0,-1.88,z,1.29,.11,.11,brass)
    gem(.39,-1.98,1,.09,.09,.09,gold)
    for i in range(10):box(0,0,2.42+i*.19,5.2-i*.5,3.4,.21,brass)
    for z in (.05,.18):box(0,-2.05+z*1.8,z,1.8,.83,.16,brass)
    for sign in (-1,1):
        for i in range(10):
            for j in range(8):
                box(sign*(.17+i*.31),-1.94+j*.55,4.62-i*.25,.491,.544,.13,rng.choice(['324475','243657','473a69','454b76']),0,sign*.67)
        box(sign*1.54,-2.255,3.4,4.01,.17,.17,oak,0,sign*.67)
    box(0,0,4.795,.28,4.6,.19,oak)
    box(1.64,.6,4.04,.62,.68,2.26,'695a6c')
    box(1.64,.6,5.12,.79,.84,.28,'45364c')
    box(0,-2,2.64,.08,.98,.1,oak)
    lantern(0,-2.34,2.17)
elif kind=='beacon':
    for i in range(3):cone(0,0,-.07+i*.19,.54-i*.08,.22,'5b5872',.91,8)
    cone(0,0,1.04,.17,1.48,oak,.81,8)
    for z in (.61,1.59,1.78):cone(0,0,z,.226,.12,gold,1,8)
    lantern(0,0,1.91)
    for a in range(4):
        box(.22*cos(a*pi/2),.22*sin(a*pi/2),2.14,.045,.045,.58,oak)
    cone(0,0,2.5,.39,.33,'2f3655',0,8)
    gem(0,0,2.71,.08,.08,.12,gold)
elif kind=='oath':
    for i in range(3):cone(0,0,-.15+i*.21,.91-.12*i,.26,'474863',.91,8)
    gem(0,0,.48,.68,.61,.62,'667084')
    box(0,0,1.58,.24,.12,1.6,steel)
    box(0,-.07,1.67,.042,.02,1.35,'a9fcfe*')
    box(0,0,2.3,1,.23,.12,gold)
    cone(0,0,2.66,.094,.7,oak,1,8)
    for i in range(5):cone(0,0,2.41+i*.125,.102,.035,gold,1,8)
    gem(0,0,3.04,.15,.15,.18,gold)
    gem(0,-.13,2.32,.13,.08,.16,'a9fcfe*')
    for x in (-1.3,1.3):
        cone(x,0,1.52,.058,3.84,oak,1)
        gem(x,0,3.48,.075,.075,.19,gold)
        box(x,0,3.22,.98,.11,.09,brass)
        box(x,0,2.46,.78,.06,1.53,red)
        box(x,-.04,1.94,.55,.03,.55,red,0,pi/4)
        box(x,-.066,2.55,.38,.04,.38,gold,0,pi/4)
        box(x,-.088,2.55,.24,.04,.24,'351d43',0,pi/4)
        box(x,-.094,2.31,.054,.04,.83,gold)
else:raise ValueError(kind)
b.ops.object.select_all(action='SELECT')
b.context.preferences.filepaths.save_version=0
target=Path.cwd()/'models/eclipse'/kind
b.ops.wm.save_as_mainfile(filepath=str(target.with_suffix('.blend')),compress=True)
b.context.view_layer.objects.active=sc.objects[0]
b.ops.object.select_all(action="SELECT")
b.ops.object.join()
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
b.context.object.name=kind
b.ops.export_scene.gltf(filepath=str(target.with_suffix('.glb')),export_format='GLB',export_yup=True)
