"""Shared Blender vertex-paint helpers for the woodland exports."""
import bpy
from math import pi, cos, sin, tau
from mathutils import Vector as V
from random import Random
rand=Random(9212)
verts,faces,colors=[],[],[]

def point(p,dye,k=1):
    verts.append(tuple(p))
    colors.append(tuple(min(1,(v/255)**2.2*k) for v in bytes.fromhex(dye))+(1,))
    return len(verts)-1

def publish(name):
    m=bpy.data.meshes.new(name)
    m.from_pydata(verts,[],faces)
    m.update()
    attr=m.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
    for i,c in enumerate(colors):attr.data[i].color=c
    for f in m.polygons:f.use_smooth=True
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    print(name,len(verts),'vertices',sum(len(f)-2 for f in faces),'triangles')
    verts.clear()
    colors.clear()
    faces.clear()
    return ob

up=V((0,0,1))
def radial(a):
    return V((cos(a),sin(a),0))

def lathe(origin,rings,n,rough=0):
    previous=None
    for h,r,dye in rings:
        row=[]
        for j in range(n):
            v=radial(tau*j/n)
            row.append(point(origin+h*up+v*r*(1+rough*rand.uniform(-1,1)),dye,rand.uniform(.86,1.11)))
        if previous:
            for j in range(n):faces.append((previous[j-1],previous[j],row[j],row[j-1]))
        previous=row
    faces.append(tuple(row))

def twig(coords,radii,dye,sides=5):
    previous=None
    for i,(p,r) in enumerate(zip(coords,radii)):
        tangent=(coords[min(i+1,len(coords)-1)]-coords[max(0,i-1)]).normalized()
        # Transport the ring frame through bends. Abrupt axis switches
        # twist the bark at forks and fold the narrow ridges inside out.
        if previous is None or abs(tangent.dot(u))>.995:
            u=tangent.cross(V((1,0,0)) if abs(tangent.x)<.85 else up).normalized()
        else:
            u=(u-tangent*u.dot(tangent)).normalized()
        v=tangent.cross(u)
        ring=[point(p+r*(cos(a*tau/sides)*u+sin(a*tau/sides)*v),dye,.64+.46*i/(len(coords)-1)) for a in range(sides)]
        if previous:
            for j in range(sides):faces.append((previous[j-1],previous[j],ring[j],ring[j-1]))
        previous=ring
    faces.append(tuple(ring))

def blade(base,end,span,bend,dark,light):
    mid=(base+end)*.5
    a=point(base,dark,.62)
    b=point(mid-span+bend*.4,dark)
    c=point(mid+bend,light,.92)
    d=point(mid+span+bend*.4,dark,1.16)
    e=point(end,light)
    faces.extend([(a,b,c),(a,c,d),(b,e,c),(c,e,d)])
