"""Editable inspection scene. Run after the single shared game mesh is exported."""
import json
from collections import defaultdict

motion=json.loads(Path('tools/realm/motion.json').read_text())
joint_names=[motion['nodes'][j]['name'] for j in motion['skins'][0]['joints']]
b.ops.import_scene.gltf(filepath=str(out.with_name('growth.glb')))
skeleton=next(o for o in b.context.scene.objects if o.type=='ARMATURE')
for other in list(b.context.scene.objects):
    if other not in (skeleton,obj):
        b.data.objects.remove(other,do_unlink=True)
assert all(name in skeleton.data.bones for name in joint_names)
# Leave the action library in the file. Each displayed rig starts in rest pose.
for action in b.data.actions:action.use_fake_user=True
skeleton.animation_data_clear()
skeleton.data.pose_position='REST'
names=('Shibu','Shino','Vivi','Vita','Victoria','Fumiriya')
palette=[('292223','552025'),('283250','174d70'),('9e3622','a42c13'),
         ('cab6d7','502678'),('542619','215041'),('2e1b2b','342438')]
stories=[('Elias',1,('d2cebf','292944')),('Elena',5,('683926','186268')),('Daniel',6,('463733','863931'))]
stories.extend([('Amelia',2,('a45530','374a75')),('Sen',4,('d6ccc5','20283c')),
                ('Leo',7,('71391e','95522d')),('Lily',8,('4e3023','386253'))])
def college_face(point):
    # Adult facial offsets from knightMaterial, evaluated before posing
    # or head scaling. Keep the shared runtime mesh in its neutral state.
    x,y,h=point
    z=-y
    a=abs(x)
    adult=ease((h-1.736)/.038)
    jaw=(1-ease((h-1.75)/.19))*adult
    front=ease((z-.055)/.073)
    cheek=bell((a-.079)/.066,(h-1.86)/.047)*front
    ridge=(1-ease((a-.007)/.036))*(1-ease(abs(h-1.891)/.072))
    outer=ease((a-.026)/.076)
    plane=1-ease(abs(h-1.812)/.069)
    brow=(1-ease(abs(h-1.956)/.026))*front
    chin=adult*(1-ease((h-1.76)/.177))
    bridge=ridge*front
    x*=(1-adult*.019*cheek)*(1+.069*adult*jaw)
    x*=1-adult*(.043*outer*plane+.16*bridge)
    z+=adult*front*(.009*ridge+.006*cheek+.014*jaw)
    z+=adult*(.002*bridge-.005*front*outer*plane+.004*brow)
    h-=.016*chin*ease((-y-.056)/.059)
    h-=adult*(.006*jaw*front*(1-outer)+.001*bridge)
    return x,-z,h

def stage_face(point,order,young):
    if order==1 and not young:return college_face(point)
    x,y,h=point
    z=-y
    face=ease((h-1.736)/.038)
    jaw=(1-ease((h-1.75)/.19))*face
    front=ease((z-.055)/.073)
    cheek=bell((abs(x)-.079)/.066,(h-1.86)/.047)*front
    orbit=1-ease(abs(h-1.935)/.072)
    lower=face*(1-ease((h-1.796)/.08))*ease((z-.026)/.074)
    side=ease((abs(x)-.029)/.078)
    masked=order==6
    if young:
        x*=1+(.079-.039*masked)*cheek+.005*jaw
        h+=(.004+.007*masked)*jaw-(.004+.002*masked)*face-(.002+.006*masked)*front*orbit
        z+=(.016-.004*masked)*cheek-.006*jaw*front-.38*max(0,z-.15)
    if 1<order<6:
        z-=.007*ease((-y-.148)/.047)
        x*=1-.033*jaw
    if not masked:
        taper=(0,.055,.045,.073,.022)[order-1]
        x*=1+lower*side*(.046 if young else -taper)
        h+=lower*((.005 if order==1 else .009) if young else -.005)
        z+=lower*(.003*side if young else .006-.011*side)
    return x,-z,h

for variant in range(12+len(stories)):
    keeper=variant>=12
    number=variant%6
    young=6<=variant<12
    if keeper:
        name,owner,dyes=stories[variant-12]
        number={7:0,8:3}.get(owner,owner-1)
    else:name=names[number]+(' • Forest' if young else '')
    collection=b.data.collections.new(name)
    b.context.scene.collection.children.link(collection)
    bones=skeleton.copy()
    bones.data=skeleton.data.copy()
    bones.name=name+' • Rig'
    collection.objects.link(bones)
    bones.location.x=(number-2.5)*2.06
    bones.display_type='WIRE'
    bones.hide_render=True
    bones.hide_set(True)
    bit=1<<number
    worn=(COMMON,FOREST,BELL) if young else (COMMON,ADULT,HELM,CASE,HILT)
    if keeper:worn=(COMMON,FOREST) if owner in (7,8) else (COMMON,ADULT)
    source=[i for i,tag in enumerate(panel) if (tag>>5)&bit and layers[i] in worn]
    if keeper:
        toggles={i for i,id in story_switch.items() if id==owner}
        source=sorted(set(source)^toggles)
    remap={i:j for j,i in enumerate(source)}
    actor_mesh=b.data.meshes.new(name)
    def dressed(i):
        if not keeper and panel[i]%32==2:return stage_face(points[i],number+1,young)
        if name=='Amelia' and panel[i]%32==2:
            # A softer jaw below the shared spectacle and nose-pad seats.
            x,y,h=points[i]
            lower=ease((h-1.736)/.038)*(1-ease((h-1.795)/.087))*ease((-y-.026)/.074)
            return x*(1+.076*lower),y-.005*lower,h+.009*lower
        if name=='Daniel' and panel[i]%32==3:
            x,y,h=points[i]
            brush=ease((-y-.094)/.053)*ease((h-1.89)/.055)*(1-ease((h-1.984)/.069))
            tuck=ease((abs(x)-.109)/.046)*(1-ease((h-1.86)/.131))
            return x*(1-.046*tuck),y+.063*brush+.042*tuck,h+.039*brush+.044*tuck
        if name=='Lily' and panel[i]%32==3:
            x,y,h=points[i]
            cut=1-ease((h-1.36)/.638)
            # The low tips curl under at the nape below the two green bows.
            curl=cut**3*ease(y/.15)
            return x*(1-.077*cut-.105*curl),y-cut*(.074+.18*y)-.05*curl,h+.214*cut+.03*curl
        if name!='Sen' or panel[i]%32!=3:return points[i]
        # Match the folded hair in knightMaterial before the head offset.
        x,y,h=points[i]
        sweep_back=ease((.18-y)/.299)
        tuck=1-ease((h-.105*sweep_back-1.52)/.415)
        return x*(1-.71*tuck),y*(1-tuck)+.245*tuck,h+(1.887-h)*tuck
    actor_mesh.from_pydata([dressed(i) for i in source],[],
         [tuple(remap[i] for i in f) for f in loops if f[0] in remap])
    if number==1 and not keeper:
        # Repose from neutral for intermediate spectacle fit tests.
        bind=actor_mesh.attributes.new("Spectacle bind","FLOAT_VECTOR","POINT")
        for j,i in enumerate(source):
            if panel[i]%32==2:bind.data[j].vector=points[i]
    actor=b.data.objects.new(name,actor_mesh)
    collection.objects.link(actor)
    actor.location.x=bones.location.x
    for material in mesh.materials:actor_mesh.materials.append(material)
    for label,hexcolor in zip(('Hair','Cloak'),(dyes if keeper else palette[number])):
        m=b.data.materials.new(name+' • '+label)
        m.diffuse_color=tuple((int(hexcolor[j:j+2],16)/255)**2.2 for j in (0,2,4))+(1,)
        actor_mesh.materials.append(m)
    uv_layer=actor_mesh.uv_layers.new()
    for loop in actor_mesh.loops:uv_layer.data[loop.index].uv=uv[source[loop.vertex_index]]
    for f in actor_mesh.polygons:
        code=panel[source[f.vertices[0]]]%32
        f.material_index=1 if code==2 else 2 if code in (18,19) else 3 if code in (3,25,28) else 4 if code in (1,6,11,31) else 0
        f.use_smooth=True
    groom_normals(actor_mesh,source)
    for part,indices in groups.items():
        members=[remap[i] for i in indices if i in remap]
        if members:actor.vertex_groups.new(name=part).add(members,1,'REPLACE')
    skin=defaultdict(list)
    for j,i in enumerate(source):
        code=rig[i]
        w=code%128
        if w<100:skin[code>>13,100-w].append(j)
        if w:skin[(code>>7)&63,w].append(j)
    joints=[actor.vertex_groups.new(name=n) for n in joint_names]
    for (joint,weight),indices in skin.items():joints[joint].add(indices,weight/100,'REPLACE')
    actor.modifiers.new('Eclipse rig','ARMATURE').object=bones
    if keeper:actor['story_actor']=name
    else:actor['forest_avatar' if young else 'avatar']=number+1
    if young or keeper:
        collection.hide_viewport=True
        collection.hide_render=True
b.data.objects.remove(obj,do_unlink=True)
b.data.objects.remove(skeleton,do_unlink=True)
for screen in b.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.overlay.show_overlays=False
            space.shading.color_type='TEXTURE'
            space.region_3d.view_location=(0,0,1)
            space.region_3d.view_distance=9
            space.region_3d.view_rotation=(.70710678,.70710678,0,0)
            space.region_3d.view_perspective='ORTHO'
b.ops.wm.save_as_mainfile(filepath=str(out.with_suffix('.blend')),compress=True,relative_remap=True)
