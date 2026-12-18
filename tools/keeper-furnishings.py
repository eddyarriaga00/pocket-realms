"""Run from repo root with blender -b -t 4 --python-exit-code 1 -P tools/keeper-furnishings.py.
Set KEEPER_KIT to supper, studies or joinery and KEEPER_SOURCE to an optional editable .blend path.
Author in tabletop coordinates. Bake each independently moving assembly into one vertex-coloured primitive.
"""
import os
import bpy as b
from math import sin, cos, pi
from pathlib import Path

b.ops.wm.read_factory_settings(use_empty=True)
out=Path.cwd()/'models/eclipse'
parts=[]
materials={}
def add(name,c):
    obj=b.context.object
    obj.name=name
    if c not in materials:
        mat=b.data.materials.new(name=c)
        mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
        materials[c]=mat
    obj.data.materials.append(materials[c])
    parts.append(obj)
    return obj

def oval(name,pos,scale,c,turn=0):
    b.ops.mesh.primitive_ico_sphere_add(subdivisions=1 if name in ('Berry','Flower') else 2,location=pos)
    obj=add(name,c)
    obj.scale=scale
    obj.rotation_euler.z=turn
    return obj

def block(name,pos,size,c,angle=0,bevel=0):
    b.ops.mesh.primitive_cube_add(size=1,location=pos)
    obj=add(name,c)
    obj.scale=size
    obj.rotation_euler.z=angle
    if bevel:
        b.ops.object.transform_apply(location=False,rotation=False,scale=True)
        mod=obj.modifiers.new('Eased corners','BEVEL')
        mod.width=bevel
        mod.segments=1 if kit=='joinery' else 2
        b.ops.object.modifier_apply(modifier=mod.name)
    return obj

def lathe(name,x,y,profile,c,n=20):
    verts=[(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),h) for r,h in profile for i in range(n)]
    faces=[]
    for ring in range(len(profile)-1):
        for i in range(n):
            a=ring*n+i
            d=ring*n+(i+1)%n
            faces.append((a,d,d+n,a+n))
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    # Share normals around the circumference. Keep the top of the board
    # flat by leaving the corner rings split at the outer edge.
    if kit=='supper' and name not in ('Ash','Brass hoop'):
        for poly in mesh.polygons:poly.use_smooth=True
    obj=b.data.objects.new(name,mesh)
    b.context.collection.objects.link(obj)
    b.context.view_layer.objects.active=obj
    add(name,c)
    return obj

cream='FFE2AB'
gold='EAAF57'
def supper():
    # Folded linen falls over both long edges.
    block('Woad linen',(0,0,.006),(1.23,1.67,.012),'25465A')
    for s in [-1,1]:
        block('Fringed end',(0,s*.838,-.081),(1.23,.018,.177),'25465A')
        for j in range(19):
            block('Flax tassel',((j-9)*.064,s*.84,-.186),(.027,.015,.05+.019*(j%2)),cream)
        for k in range(2):
            block('Woven border',(s*(.536+.043*k),0,.014),(.014,1.66,.004),cream if k else gold)
        for j in range(7):
            block('Inlay',(s*.557,(j-3)*.235,.017),(.052,.052,.006),gold,pi/4)
    # Scored rye on a cutting board
    start=len(parts)
    block('Alder trencher',(-1.095,-.248,.042),(1.02,.685,.081),'A76539',-.07,.035)
    oval('Dark crust',(-1.18,-.224,.169),(.353,.244,.18),'A14F22',-.11)
    oval('Dusting of flour',(-1.18,-.224,.204),(.333,.229,.157),'DE903D',-.11)
    for i in range(-1,2):
        obj=oval('Score',(-1.18+i*.142,-.224,.36-i*i*.015),(.029,.131,.014),'7D3F21',-.38)
        obj.rotation_euler.y=i*.29
    for i in range(2):
        oval('Slice crust',(-.793+i*.069,-.277,.141+i*.069),(.112,.19,.071),'873D21',-.16)
        oval('Crumb',(-.793+i*.069,-.277,.162+i*.069),(.101,.167,.061),cream,-.16)
    for piece in parts[start:]:piece.location.x-=.148
    # Salt-fired pitcher with a pulled spout, brass collar and swept handle
    x,y=1.18,.302
    jug=lathe('Glazed ewer',x,y,[(.131,.005),(.14,.043),(.205,.144),(.208,.27),(.118,.395),(.104,.47),(.14,.525),(.119,.532),(.089,.46),(.086,.387),(.006,.38)],'237578')
    for v in jug.data.vertices:
        if v.co.z>.52 and v.co.x<x-.085:
            v.co.z+=.057
            v.co.x-=.06
    for h,r in [(.062,.155),(.254,.212),(.29,.198),(.46,.114)]:
        lathe('Slip band',x,y,[(r,h-.011),(r+.005,h),(r,h+.011)],gold)
    b.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=6,major_radius=.141,minor_radius=.024,location=(x+.2,y,.318),rotation=(pi/2,0,0))
    add('Pitcher handle','236163').scale.x=.82
    lathe('Fruit dish',1.1,-.321,[(.13,.002),(.26,.107),(.265,.133),(.242,.138),(.118,.032),(.005,.032)],'9D5938')
    for i in range(3):
        a=i*2*pi/3
        u,v=1.1+.117*cos(a),-.321+.113*sin(a)
        oval('Orchard fruit',(u,v,.155),(.106,.111,.103),['B83426','D5691B','B8A036'][i])
        block('Twig',(u,v,.261),(.016,.019,.056),'44271F',a)
        oval('Leaf',(u+.043,v,.271),(.061,.027,.012),'538348',.21)

def joinery():
    oak='653828'
    edge='3B1D20'
    honey='BB7040'
    # The childhood bed and the keeper's bed share tools, not heraldry.
    for side in [-1,1]:
        x=side*4.98
        dye='24506A' if side<0 else '862C39'
        # Raised, scalloped crest rail. The back of each slat ends at the wall.
        for i in range(-4,5):
            h=.38+.23*cos(i*.394)
            block('Cedar stave',(x+i*.202,-.452,.9+h*.5),(.201,.154,h),oak if i%2 else '76402F',bevel=.012)
            block('Copper cap',(x+i*.202,-.452,.9+h),(.205,.168,.041),honey)
        block('Head rail',(x,-.551,.983),(1.972,.06,.07),honey)
        for s in [-1,1]:
            u=x+s*.97
            lathe('Turned oak',u,-.46,[(.096,.85),(.124,1.09),(.096,1.17),(.069,1.27),(.121,1.364),(.077,1.427),(.004,1.45)],oak,10)
            lathe('Neck bead',u,-.46,[(.093,1.235),(.096,1.246),(.086,1.274)],gold,10)
            oval('Acorn',(u,-.46,1.46),(.063,.063,.082),gold)
            lathe('Foot post',u,-3.676,[(.126,.021),(.126,.114),(.091,.151),(.09,.62),(.137,.679),(.103,.748),(.01,.751)],oak,8)
            lathe('Ferrule',u,-3.676,[(.109,.534),(.106,.6)],gold,8)
            oval('Foot knob',(u,-3.676,.792),(.079,.079,.093),honey)
            for k in range(3):
                block('Raised panel',(x+s*(.154+k*.292),-3.714,.488),(.261,.065,.242),oak,bevel=.022)
                obj=block('Leaf',(x+s*(.154+k*.292),-3.758,.49),(.084,.028,.084),honey if k!=1 else gold)
                obj.rotation_euler.y=pi/4
        block('Footboard',(x,-3.661,.478),(1.87,.106,.298),edge,bevel=.022)
        block('Top rail',(x,-3.676,.65),(1.92,.161,.072),honey,bevel=.012)
        block('Moulding',(x,-3.704,.317),(1.92,.092,.067),oak)
        # Heraldic lozenge and enamel with gold studs.
        for size,c,y in [(.327,gold,-.55),(.262,dye,-.575),(.085,cream,-.6)]:
            boss=block('Lozenge',(x,y,1.261),(size,.032,size),c)
            boss.rotation_euler.y=pi/4
        # A knotted neck roll rests against the existing pillow.
        oval('Feather bolster',(x,-.827,.868),(.722,.225,.156),cream)
        for s in [-1,1]:
            oval('Binding',(x+s*.532,-.827,.868),(.045,.182,.121),dye)
            oval('Knot',(x+s*.729,-.827,.866),(.071,.057,.056),gold)

def studies():
    # The desk is the origin. The apothecary is 2.79 paces toward the fire.
    # Keep the front left corner clear for the measuring thread.
    ink='2B212D'
    teal='285260'
    brass='B8753E'
    def stick(name,a,z,r,c,n=7):
        from mathutils import Vector
        a,z=Vector(a),Vector(z)
        b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=(z-a).length,location=(a+z)/2)
        obj=add(name,c)
        obj.rotation_euler=(z-a).to_track_quat('Z','Y').to_euler()
    # Riveted leather and a quadrant compass open beside the book.
    for x in [-.47,.47]:
        for y in [-.31,.31]:
            block('Corner guard',(x,y,.102),(.105,.09,.021),gold,bevel=.007)
    for j in range(5):
        block('Linen stitch',(0,-.24+j*.12,.112),(.034,.06,.026),cream)
    x,y=1.135,-.276
    lathe('Compass',x,y,[(.185,.006),(.239,.05),(.236,.102),(.21,.126),(.195,.117),(.194,.092),(.001,.092)],brass)
    lathe('Enamel',x,y,[(.196,.094),(.001,.094)],teal)
    for i in range(16):
        a=i*pi/8
        block('Hour',(x+.168*cos(a),y+.168*sin(a),.103),(.05 if i%4==0 else .021,.012,.012),cream,a)
    for s in [-1,1]:
        stick('Needle',(x,y,.124),(x+s*.061,y+s*.138,.124),.018,'D53225' if s>0 else cream)
    oval('Pivot',(x,y,.145),(.034,.034,.022),gold)
    # A feather with gaps in its vane, cut on the right for a left-handed writer.
    lathe('Inkwell',.79,0,[(.123,.012),(.13,.036),(.128,.064),(.101,.083),(.101,.186),(.111,.197),(.109,.214),(.069,.212),(.064,.19)],brass,12)
    stick('Quill',(.79,0,.205),(1.031,.058,.969),.016,cream)
    for j in range(15):
        q=j/15
        for s in [-1,1]:
            if s>0 and j in [3,4,10]:continue
            x=.884+q*.137
            z=.487+q*.427
            r=.025+.092*sin(pi*q)
            stick('Barb',(x,.01+q*.048,z),(x+r*s,.019+q*.048,z+.105-.044*s),.019,('507787' if j<11 else 'D2AB67') if s>0 else '376373',5)
    for i in range(2):
        x=1.02+i*.067
        stick('Scroll', (x-.282,.31+i*.158,.084),(x+.357,.287+i*.158,.084),.079,cream,10)
        stick('Sealing ribbon',(x-.048,.299+i*.158,.084),(x+.048,.295+i*.158,.084),.085,'942237',10)
        oval('Wax seal',(x,.298+i*.158,.164),(.063,.065,.024),'B4311A')
    # Mortar and red berries. The orange peel remains a movable quest item.
    x,y=-.19,2.584
    lathe('Serpentine mortar',x,y,[(.207,0),(.208,.046),(.188,.06),(.211,.115),(.25,.245),(.256,.29),(.209,.29),(.181,.18),(.001,.17)],'39625D',14)
    lathe('Brass band',x,y,[(.242,.208),(.251,.237)],gold,14)
    stick('Pestle',(x+.051,y,.194),(x-.237,y+.016,.555),.043,'CCA976')
    oval('Grip',(x-.23,y+.016,.553),(.055,.057,.065),cream)
    for i in range(7):
        a=i*2*pi/7
        oval('Berry',(x+.119*sin(a),y+.113*cos(a),.214),(.057,.061,.058),'962A37' if i%2 else 'C14427')
    # A small bundle of dried yarrow. Stems bound together at the base.
    for j in range(6):
        a=j*2*pi/6
        u,v=-.981+.15*cos(a),2.493+.105*sin(a)
        stick('Stalk',(-.573,2.68,.042),(u,v,.101),.013,'58643B')
        for i in range(3):
            oval('Flower',(u+.044*cos(i*2.1),v+.043*sin(i*2.1),.13),(.044,.042,.041),gold if j%2 else cream)
    stick('Twine',(-.648,2.63,.061),(-.707,2.615,.068),.058,'A32931')
    for j in range(6):
        x=-.7+j*.284
        z=.28+(j%3)*.103
        lathe('Stopper',x,2.938,[(.05,z-.025),(.055,z+.033),(.043,z+.061),(.001,z+.062)],'A76038',8)
        lathe('Lip',x,2.938,[(.065,z-.058),(.072,z-.045),(.07,z-.026),(.051,z-.02)],gold,8)

# The pair is made on the same wheel, with different glazes. Each vessel
# travels as a rigid unit, including its foot, broth and decoration.
def turntable():
    # Pegged serving board clears the bread board by a finger width.
    lathe('Ash',0,0,[(.001,.025),(.68,.025),(.732,.043),(.74,.076),(.728,.089),(.001,.089)],'754127',40)
    lathe('Brass hoop',0,0,[(.741,.054),(.742,.069),(.728,.09),(.71,.091)],gold,40)
    lathe('Pin',0,0,[(.126,.089),(.119,.109),(.06,.121),(.04,.164),(.057,.174),(.055,.202),(.001,.211)],gold,16)
    for j in range(8):
        a=j*pi/4
        block('Spoke',(.176*cos(a),.176*sin(a),.091),(.066,.066,.005),cream,a+pi/4)
    for s in [-1,1]:
        x,y=s*.327,s*.432
        lathe('Cup',x,y,[(.066,.089),(.073,.106),(.083,.242),(.079,.254),(.066,.25),(.06,.192)],'A85A2A',12)
        lathe('Lip',x,y,[(.083,.238),(.081,.252),(.067,.254),(.066,.246)],cream,12)
        lathe('Tea',x,y,[(.067,.22),(.001,.22)],'452023',12)
        oval('Spoon',(-x,y,.107),(.057,.072,.017),gold)
        block('Spoon handle',(-x,s*.271,.107),(.025,.244,.022),'C27939')
        for j in range(5):
            block('Notch',(s*.593,(j-2)*.097,.091),(.046,.046,.005),gold if j%2 else cream,pi/4)

def porringer(chipped):
    glaze='B35E37' if chipped else '217A91'
    lathe('Stoneware',0,0,[(.001,.016),(.079,.016),(.083,.008),(.105,.008),
        (.112,.032),(.147,.048),(.201,.091),(.226,.135),(.23,.154),
        (.222,.162),(.207,.154),(.197,.131),(.166,.095),(.13,.069),(.001,.057)],glaze,24)
    lathe('Fired lip',0,0,[(.229,.146),(.232,.157),(.221,.164),(.207,.158),(.205,.151)],cream,24)
    lathe('Slip',0,0,[(.193,.083),(.205,.094),(.211,.105)],gold,24)
    for j in range(12):
        angle=2*pi*j/12
        block('Millet',(.217*cos(angle),.217*sin(angle),.12),(.009,.033,.016),cream,angle)
    lathe('Broth',0,0,[(.199,.134),(.197,.14),(.001,.14)],'AF471D',24)
    for i in range(9):
        a=i*2.4
        r=.06+.027*(i%4)
        block('Diced roots',(r*cos(a),r*sin(a),.143),(.042,.032,.018),['CC782B','F5C26A','D9551D'][i%3],a)
    for i in range(4):
        a=i*1.48
        block('Parsley',(.114*cos(a),.114*sin(a),.154),(.057,.015,.007),'779141',a+.91)
    if chipped:
        # Zigzag across the rim and a pair of copper staples below it.
        for r,h,w,d,turn in [(.226,.165,.035,.023,.2),(.231,.146,.017,.041,-.21),
            (.215,.119,.018,.039,.36),(.197,.093,.015,.038,-.19)]:
            piece=block('Fissure',(r,0,h),(w,.013,d),'311F22')
            piece.rotation_euler.x=turn
            piece.rotation_euler.y=.42
        for r,h in [(.233,.14),(.219,.114)]:
            block('Staple',(r,0,h),(.008,.053,.008),'F8B258')

kit=os.getenv('KEEPER_KIT','supper')
{'supper':supper,'joinery':joinery,'studies':studies}[kit]()
sets=[('Veyr '+kit,parts[:])]
if kit=='supper':
    parts.clear()
    turntable()
    sets.append(('ServingBoard',parts[:]))
    for chipped in (True,False):
        parts.clear()
        porringer(chipped)
        sets.append(('Mended' if chipped else 'Whole',parts[:]))
# Leave editable originals in the private workspace, export only the baked set.
if os.environ.get('KEEPER_SOURCE'):
    b.ops.wm.save_as_mainfile(filepath=str(Path(os.environ['KEEPER_SOURCE']).resolve()))
for label,assembly in sets:
    b.ops.object.select_all(action='DESELECT')
    for piece in assembly:piece.select_set(True)
    b.context.view_layer.objects.active=assembly[0]
    b.ops.object.join()
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    obj=b.context.object
    obj.name=label
    mesh=obj.data
    attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    for poly in mesh.polygons:
        rgba=mesh.materials[poly.material_index].diffuse_color
        if len(poly.vertices)==3:poly.use_smooth=True
        for vi in poly.vertices:attr.data[vi].color=rgba
    mesh.materials.clear()
b.ops.export_scene.gltf(filepath=str(out/f'keeper-{kit}.glb'),export_format='GLB',export_texcoords=False,export_vertex_color='ACTIVE',export_materials='NONE')
