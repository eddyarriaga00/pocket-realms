"""Render a neutral clay closeup in memory. The atelier file stays untouched."""
import bpy
import sys
from math import sin, cos, radians
from mathutils import Vector

name, angle, output, *options = sys.argv[sys.argv.index('--')+1:]
shoulders = options == ['shoulders']
scene = bpy.context.scene
actor = scene.objects[name]
if actor.type != 'MESH' or not actor.find_armature():
    raise ValueError('Expected a cast member')
for collection in bpy.data.collections:
    collection.hide_render = collection.name != name
    if collection.name == name:
        collection.hide_viewport = False

camera = bpy.data.objects.new('Portrait', bpy.data.cameras.new('Portrait'))
scene.collection.objects.link(camera)
camera.data.type = 'ORTHO'
camera.data.ortho_scale = .98 if shoulders else .61
target = actor.location + Vector((0, 0, 1.605 if shoulders else 1.91))
if options == ["boots"]:
    target = actor.location + Vector((0, -.06, .175))
    camera.data.ortho_scale = .54
if options == ["knees"]:
    target = actor.location + Vector((0, -.04, .455))
    camera.data.ortho_scale = .67
if options == ["waist"]:
    target = actor.location + Vector((0, -.02, .96))
    camera.data.ortho_scale = .76
if options == ["helm"]:
    if name != 'Shibu':
        raise ValueError('Only Shibu carries the inspection helmet')
    import bmesh
    parts={'Armet','Visor','Visor hinge','Eye slit','Vent','Brow'}
    ids={g.index for g in actor.vertex_groups if g.name in parts}
    keep={v.index for v in actor.data.vertices if any(g.group in ids for g in v.groups)}
    bm=bmesh.new()
    bm.from_mesh(actor.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.index not in keep],context='VERTS')
    bm.to_mesh(actor.data)
    bm.free()
    target=actor.location + Vector((0,-.015,0))
    camera.data.ortho_scale=.34
yaw = radians(float(angle))
camera.location = target + Vector((1.8*sin(yaw), -1.8*cos(yaw), .62 if shoulders else .12))
camera.rotation_euler = (target-camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera = camera
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.color_type = 'SINGLE'
scene.display.shading.show_cavity = True
scene.render.resolution_percentage = 100
scene.render.resolution_x = scene.render.resolution_y = 600
scene.render.filepath = output
bpy.ops.render.render(write_still=True)
