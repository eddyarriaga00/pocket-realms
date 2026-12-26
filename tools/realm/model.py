"""Lost Forest props. World X = east, Y = north. One Blender unit per tile."""
import bpy as b, random, sys
from pathlib import Path
from math import sin,cos,pi
kind=sys.argv[-1]
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
rng=random.Random(717)
mats={}
moving={}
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
        wood=rng.choice(['925032','884927','733822'])
        z=.38+j*.205
        if 3<=j<=8:
            # Recess between the jambs. Keep the full log course at the back.
            box(-.725,0,z,3.65,3.4,.201,wood)
            box(2.355,0,z,.39,3.4,.201,wood)
            box(1.63,.56,z,1.06,2.28,.201,wood)
        else:
            box(0,0,z,5.1,3.4,.201,wood)
    for x in (-2.5,-.73,.73,2.5):
        box(x,-1.74,1.47,.18,.23,2.47,oak)
    for x in (-1.63,1.63):
        before=set(sc.objects)
        box(x,-1.73,1.5,1.17 if x<0 else .966,.14,1.24 if x<0 else 1.08,oak)
        for a in (-1,1):
            for j in (-1,1):box(x+a*.231,-1.82,1.5+j*.249,.39,.06,.43,'ffad33*')
        if x>0:
            moving['EscapeSash']=set(sc.objects)-before
            for sign in (-1,1):
                box(x+sign*.544,-1.67,1.5,.094,.28,1.24,oak)
                box(x,-1.64,1.5+sign*.575,1.09,.24,.08,oak)
                # Two folds of dark cloth set back from the sill.
                for i in range(2):
                    box(x+sign*(.43-i*.034),-1.39+i*.045,1.49,.083,.083,1.16,'49253a')
            box(x,-.63,1.5,1.06,.08,1.25,'49253a')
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
    exec(Path('tools/realm/hearth.py').read_text())
elif kind in ('beacon','post'):
    exec(Path('tools/realm/wayside.py').read_text())
elif kind=='oath':
    for i in range(3):cone(0,0,-.15+i*.21,.91-.12*i,.26,'474863',.91,8)
    gem(0,0,.48,.68,.61,.62,'667084')
    pedestal=set(sc.objects)
    box(0,0,1.58,.24,.12,1.6,steel)
    box(0,-.07,1.67,.042,.02,1.35,'a9fcfe*')
    box(0,0,2.3,1,.23,.12,gold)
    # Six cuts on either quillon, repeated on both faces.
    for side in (-1,1):
        for i in range(6):
            box(side*(.18+.052*i),0,2.3,.018,.242,.081,'382935')
    cone(0,0,2.66,.094,.7,oak,1,8)
    for i in range(5):cone(0,0,2.41+i*.125,.102,.035,gold,1,8)
    gem(0,0,3.04,.15,.15,.18,gold)
    gem(0,-.13,2.32,.13,.08,.16,'a9fcfe*')
    blade=set(sc.objects)-pedestal
    exec(Path('tools/realm/pennants.py').read_text())
elif kind in ('arlen','college','infirmary'):
    # Street fronts face south. The two trades use different rooflines and signs.
    school=kind=='college'
    clinic=kind=='infirmary'
    slate='283754' if school else '266067' if clinic else '823142'
    wall='b9b2a4' if school else 'f1cf97'
    stone='645c70'
    dark='302539'
    def window(x,z):
        box(x,-1.86,z,.71,.18,1.2,dark)
        box(x,-1.96,z,.51,.06,1,'ffd27a*')
        box(x,-2,z,.075,.06,1.04,brass)
        box(x,-2,z+.16,.57,.06,.074,brass)
        box(x,-2,z-.62,.9,.3,.12,oak)
        box(x,-1.91,z+.57,.49,.14,.49,dark,0,pi/4)
        gem(x,-2,z+.61,.12,.05,.12,gold)
    box(0,0,.15,5.35,3.65,1.6,stone)
    box(0,0,2.37,5.12,3.5,3.81,wall)
    for z in (.6,2.26,4.13):
        box(0,0,z,5.4,3.78,.19,oak)
    for x in (-2.5,-1.08,1.08,2.5):
        box(x,0,2.42,.17,3.75,3.74,oak)
    for s in (-1,1):
        for z in (1.43,3.22):window(1.77*s,z)
        box(s*1.44,0,5.25,3.88,4.29,.22,slate,0,s*.655)
        for j in range(6):
            box(s*(.25+j*.49),0,6.30-j*.38,.13,4.36,.11,dark,0,s*.655)
        box(s*1.42,-2.14,5.25,3.84,.16,.18,oak,0,s*.655)
        lantern(s*.94,-2,1.35)
    for j in range(10):
        box(0,0,4.21+j*.21,5.2-.52*j,3.55,.216,wall)
    box(0,0,5.18,.15,3.78,2.18,oak)
    box(0,0,6.41,.19,4.48,.19,gold)
    box(0,-1.9,1,1.55,.26,2.23,dark)
    for j in range(7):box((j-3)*.19,-2.05,1,.17,.08,2,'925032')
    for z in (.33,1.64):box(0,-2.1,z,1.39,.08,.09,brass)
    gem(.47,-2.16,1,.08,.08,.08,gold)
    box(0,-1.9,3.26,1.21,.16,1.93,slate)
    if clinic:
        for w,t in ((.8,.22),(.22,1.05)):box(0,-2,3.26,w,.11,t,'ffedd4*')
    else:
        box(0,-2,3.26,.73,.1,.73,gold,0,pi/4)
        box(0,-2.08,3.26,.49,.1,.49,dark,0,pi/4)
        box(0,-2.14,3.26,.087,.11,1.48,'99edff*')
    if school:
        for x in (-3.56,3.56):
            cone(x,0,3,1.46,7.6,stone,1,12)
            for z in (.4,3.54,6.5):cone(x,0,z,1.58,.3,wall,1,12)
            for j in range(8):
                a=j*pi/4
                box(x+1.44*sin(a),-1.44*cos(a),5.19,.29,.12,1.35,'96eaff*',a)
            cone(x,0,8.54,1.92,3.97,slate,0,12)
            cone(x,0,10.54,.08,1.55,gold,1)
            box(x+.57,0,11,1.1,.07,.53,red)
            gem(x,0,11.41,.12,.12,.18,gold)
        cone(0,0,6.5,1.46,2.1,wall,1,8)
        cone(0,0,9.84,1.82,5.21,slate,0,8)
        gem(0,0,12.62,.24,.24,.48,'99edff*')
    else:
        box(-1,1,5.44,.64,.58,2.78,stone)
        box(-1,1,6.86,.84,.74,.32,dark)
        if not clinic:
            for s in (-1,1):box(s*2.28,-2,1.21,.07,.07,2.42,oak)
            box(0,-2.19,2.31,5,.045,.045,oak)
            for i in range(5):box(i*.85-1.72,-2.22,1.95,.66,.04,.72,['f0dcb5','558da7','ba5961'][i%3])
    exec(Path('tools/realm/ward_fronts.py').read_text())
elif kind=='font':
    for j in range(12):
        a=j*pi/6
        box(.92*sin(a),.92*cos(a),.24,.47,.3,.92,'645c70' if j%2 else '8c8492',-a)
    cone(0,0,.55,.85,.08,'62ccdc*',1,12)
    for x in (-.9,.9):box(x,0,1.26,.16,.16,2.31,oak)
    box(0,0,2.42,2.42,.24,.22,brass)
    cone(0,0,2.92,1.62,1.07,'283754',0,8)
    lantern(0,0,1.65)
elif kind=='still':
    # Copper alembic, a cooling coil and three stoppered tinctures.
    for x in (-.63,.63):
        for y in (-.25,.25):box(x,y,.32,.13,.13,.94,oak)
    for k in (-1,0,1):box(0,k*.26,.8,1.6,.254,.1,'925032')
    cone(-.38,0,1.07,.26,.44,brass,.72,12)
    cone(-.38,0,1.33,.21,.13,gold,.2,12)
    box(-.11,0,1.38,.6,.06,.06,gold)
    for j in range(4):cone(.16,0,1.33-.075*j,.102,.043,gold,1,10)
    for j,h in enumerate(('64edce*','fab245*','c663aa*')):
        x=.23+j*.18
        cone(x,-.17,.97,.081,.24,h,.8,8)
        cone(x,-.17,1.13,.04,.09,oak,1)
elif kind=='spring':
    cone(0,0,.26,.77,.18,'469fbb*',1,14)
    for i in range(14):
        a=i*pi/7
        box(.8*cos(a),.8*sin(a),.16,.27,.35,.56,'646d89' if i%2 else '84849c',a)
    for i in range(5):
        x=(i-2)*.24
        gem(x,.59,.54,.27,.27,.88-abs(x),'48556e')
    cone(0,.38,.76,.19,.72,'80fdfa*',0,5)
    for i in range(7):
        a=i*2.4
        gem(.49*cos(a),.44*sin(a),.36,.11,.1,.022,'70ad72')
elif kind=='resin':
    cone(0,0,.45,.57,1.23,oak,.77,11)
    cone(0,0,1.07,.39,.025,'d09460',1,11)
    for j in range(7):
        a=2*pi*j/7
        box(.49*cos(a),.49*sin(a),.19,.62,.23,.36,'733822',a,.5)
    for j in range(4):gem(.17*sin(j*2),-.46,.85-.12*j,.083,.062,.15,'ffa52f*')
    for j in range(5):
        x=.47+.07*cos(j)
        cone(x,.18*sin(j*2),.39+.103*j,.135,.08,red,.36)
elif kind=='chimes':
    for x in (-.74,.74):
        box(x,0,1,.15,.17,2.5,oak)
        cone(x,0,2.32,.17,.29,gold)
    box(0,0,2,1.82,.24,.17,'925032')
    for j,h in enumerate(('f18050*','aae4ff*','c998ff*')):
        x=(j-1)*.47
        cone(x,0,1.69,.02,.56,brass,1,5)
        cone(x,0,1.36-j*.1,.166,.48+j*.21,gold,.52,8)
        gem(x,0,1.1-j*.2,.09,.09,.14,h)
elif kind=='loom':
    for x in (-.58,.58):
        box(x,0,.81,.12,.24,2.03,'733822')
        box(x,0,.09,.2,.84,.23,oak)
    for z in (.43,1.7):box(0,0,z,1.43,.19,.17,brass)
    for j in range(15):
        x=(j-7)*.072
        box(x,0,1.06,.017,.02,1.29,'edd8b1')
        box(x,-.042,.68,.071,.055,.57,'294963' if j%3 else '306075')
        box(x,-.075,.84-abs(j-7)*.049,.072,.02,.07,gold)
    lantern(.58,0,1.84)
else:raise ValueError(kind)
b.ops.object.select_all(action='SELECT')
b.context.preferences.filepaths.save_version=0
target=Path.cwd()/'models/eclipse'/kind
b.ops.wm.save_as_mainfile(filepath=str(target.with_suffix('.blend')),compress=True)
def combine(objects,name):
    b.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    b.context.view_layer.objects.active=objects[0]
    b.ops.object.join()
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    b.context.object.name=name
runtime_maps=bool(moving) or kind in ('arlen','infirmary')
if runtime_maps:
    # The in-game loader projects the shared swatches. Keep Heartwood
    # inside the editable scene but skip its pixels and UVs on the phone.
    for key in (oak,brass,'925032','884927','733822','49253a'):
        if key not in mats:continue
        shader=mats[key].node_tree.nodes.get('Principled BSDF')
        for link in list(shader.inputs['Base Color'].links):mats[key].node_tree.links.remove(link)
if moving:
    pieces=set().union(*moving.values())
    if kind=='oath':
        pieces.update(blade)
        combine([o for o in sc.objects if o in blade],'EliasBlade')
    combine([o for o in sc.objects if o not in pieces],kind)
    # One vertex-colour draw per moving object, including the wool and trim.
    mat=b.data.materials.new('Wayside')
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    vertex=nodes.new('ShaderNodeVertexColor')
    vertex.layer_name='Color'
    mat.node_tree.links.new(vertex.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
    for label,objects in moving.items():
        combine(sorted(objects,key=lambda o:o.name),label)
        if label=='EscapeSash':continue  # use the same oak and firelight as the west sash
        obj=b.context.object
        colors=obj.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
        for face in obj.data.polygons:
            col=obj.data.materials[face.material_index].diffuse_color
            for i in face.loop_indices:colors.data[i].color=col
            face.material_index=0
        obj.data.materials.clear()
        obj.data.materials.append(mat)
else:
    combine(list(sc.objects),kind)
b.ops.export_scene.gltf(filepath=str(target.with_suffix('.glb')),export_format='GLB',export_yup=True,export_texcoords=not runtime_maps)
