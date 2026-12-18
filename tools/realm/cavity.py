"""Blender background helper for bake-kits.mjs. Units are normalized per mesh."""
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sqrt, cos, sin
from pathlib import Path
import json,sys

file=Path(sys.argv[-1])
output=bytearray()
# Cosine-weighted hemisphere, shared deterministic disk for adjacent vertices.
disk=[]
for i in range(16):
    r=sqrt((i+.5)/16)
    disk.append((r*cos(i*2.39996),r*sin(i*2.39996),sqrt(1-r*r)))
for parts in json.loads(file.read_text()):
    verts=[]
    triangles=[]
    for part in parts:
        offset=len(verts)
        verts.extend(Vector(p) for p in part['points'])
        # Alpha-cut cards cannot occlude an entire solid rectangle.
        if not part['cut']:
            ix=part['indices']
            triangles.extend((offset+ix[i],offset+ix[i+1],offset+ix[i+2]) for i in range(0,len(ix),3))
    tree=BVHTree.FromPolygons(verts,triangles,all_triangles=True) if triangles else None
    offset=0
    for part in parts:
        for i,normal in enumerate(part['normals']):
            p=verts[offset+i]
            n=Vector(normal).normalized()
            u=n.orthogonal().normalized()
            v=n.cross(u)
            origin=p+n*.002
            loss=0
            if tree:
                for x,y,z in disk:
                    distance=tree.ray_cast(origin,u*x+v*y+n*z,.285)[3]
                    if distance is not None:
                        loss+=1-distance/.285
            # Protect dark base colours and avoid hard black seams at thin joints.
            output.append(round(255*(1-min(.32,loss*.029))))
        offset+=len(part['normals'])
file.with_suffix('.bin').write_bytes(output)
