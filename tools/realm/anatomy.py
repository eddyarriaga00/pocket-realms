"""Fit Project Heist topology to the portrait plates and Eclipse bind space.
Original mesh by Blender Studio, Julien Kaspar, CC BY 4.0. See credits.md.
"""
import bmesh,json
from math import exp,copysign

# The source includes recessed sockets and inner mouth walls. Keep the
# eyelid loops and close the openings with convex corneal surfaces.
raw,facets=json.loads(Path('tools/realm/heist-head.json').read_text())
human=bmesh.new()
vertices=[human.verts.new(v) for v in raw]
for face in facets:
    human.faces.new([vertices[i] for i in face])
perimeter=[e for e in human.edges if e.is_boundary]
caps=bmesh.ops.holes_fill(human,edges=perimeter,sides=36)['faces']
for face in caps:
    if len(face.verts)!=32:continue
    center=face.calc_center_median()
    rim=list(face.verts)
    human.faces.remove(face)
    center.y=-.129
    center.z=1.677
    eye=human.verts.new(center)
    for k,p in enumerate(rim):human.faces.new((p,rim[(k+1)%len(rim)],eye))
bmesh.ops.recalc_face_normals(human,faces=list(human.faces))
# Smooth without changing the vertex ordering between the six fits.
for _ in range(3):
    bmesh.ops.smooth_vert(human,verts=list(human.verts),factor=.43,use_axis_x=True,use_axis_y=True,use_axis_z=True)
human.verts.index_update()
# The open 50-edge perimeter belongs to the neck. Preserve its order
# and winding so the throat can share actual vertices with the jaw.
rim_edges=[e.link_loops[0] for e in human.edges if e.is_boundary]
assert len(rim_edges)==50, 'Unexpected neck topology'
next_rim={l.vert.index:l.link_loop_next.vert.index for l in rim_edges}
throat=[min(next_rim)]
while next_rim[throat[-1]]!=throat[0]:
    throat.append(next_rim[throat[-1]])
assert len(throat)==len(rim_edges)
base=[tuple(v.co) for v in human.verts]
faces=[tuple(v.index for v in f.verts) for f in human.faces]
human.free()
def clamp(a):return max(0.,min(1.,a))
def ease(a):
    a=clamp(a)
    return a*a*(3-2*a)
def bell(x,y):return exp(-x*x-y*y)

def face_surface(name,cheeks,chin,bridge,eye,lips):
    index=0 if name=='Face' else int(name.split()[-1])-1
    cx,ey,ny,my,cy,span=landmarks[index]
    female=index in (1,2,3,4)
    start=len(points)
    for x,y,z in base:
        a=abs(x)
        front=ease((-y-.047)/.061)
        jaw=ease((1.672-z)/.103)
        orbit=bell((a-.03)/.023,(z-1.677)/.017)*front
        nasal=bell(x/.019,(z-1.646)/.021)*front
        mouth=bell(x/.029,(z-1.609)/.016)*front
        cheek=bell((a-.038)/.026,(z-1.648)/.024)*front
        # Sculpt the bones independently of the UVs. Preserve the original
        # transition from the jaw to the lower ear, even in profile.
        width=2.16*(cheeks+(chin-cheeks)*jaw)
        X=x*width*(1-(.12 if female else .075)*jaw*front)
        if female:
            # Fill the hollow below the zygoma and bring the mass of the
            # cheek down toward the mouth. Keep the ear and eye loops fixed.
            buccal=bell((a-.049)/.023,(z-1.619)/.026)*front
            X*=1+(.088,.119,.063,.071)[index-1]*buccal-.033*cheek
        X+=orbit*(x-copysign(.03,x))*.31
        X*=1-(.18 if female else .06)*nasal
        if a>.071:X=copysign(.071*width+(a-.071)*1.02,x)
        h=1.931+(z-1.677)*(1.618 if z<1.677 else 1.92)
        h+=lips*jaw+eye*orbit*.48+orbit*(z-1.677)*.11
        h+=.005*mouth
        h-=.009*ease((a-.071)/.023)
        f=(-y-.039)*1.69-.011
        f+=.012*ease((y+.035)/.091)
        nape=ease((1.66-z)/.088)*ease((y+.086)/.066)
        X*=1-.46*nape
        f+=(.013-.31*f)*nape
        h+=.008*nape
        h-=.013*ease((z-1.731)/.069)
        # Fit the hidden vault inside the cap without flattening brows or ears.
        vault=ease((z-1.69)/.045)*ease((y+.115)/.11)
        X*=1-.12*vault
        f+=.012*vault
        f+=.016*orbit+.006*cheek+.005*mouth
        if female:
            f+=.009*buccal-.004*cheek
        f-=.012*jaw*front
        f+=.031*bridge*nasal
        f+=.006*bell(x/.026,(z-1.578)/.017)*front
        # The atlas has nearly one pupil spacing from eye line to lip
        # seam. Recover that length in the bone structure, keeping the
        # first throat ring and the hidden vault in their original places.
        if index!=5:
            lower=ease((1.678-z)/.078)*ease((z-1.555)/.044)
            socket=bell((z-1.679)/.026,0)
            lift=(.006,.004,.008,.008,.008)[index]
            length=(.007,.012,.013,.010,.014)[index]
            h+=front*(lift*socket-length*lower)
            # Eye spacing sets the scale for the length below the nose.
            # Carry the chin forward of the neck attachment. Use a wider
            # rolloff on the underside to avoid folding through the throat.
            fall=ease((1.678-z)/.096)*ease((1.678-z)/.046)
            extension=(.016,.016,.021,.010,.016)[index]
            pad=ease((f-.054)/.072)
            h-=extension*pad*fall
            f+=.006*pad*fall
            # Preserve the cheekbone and narrow the transition below it.
            # Roll the lip forward instead of stretching its UVs vertically.
            X*=1-front*(.025*lower+(.005 if index==0 else .057)*orbit)
            # Soften the V under the mouth while leaving the jaw hinge
            # and the corners of the lips fixed.
            mandible=bell((a-.043)/.023,(z-1.594)/.026)
            X*=1+(.028,.078,.092,.054,.057)[index]*mandible*front
            h-=.004*mandible*front
            # Restore the lift at the lip corners lost when projecting
            # the flat portrait over a convex muzzle.
            corner=bell((a-.021)/.011,(z-1.61)/.013)
            h+=front*corner*(.006 if index==2 else .003)
            f+=front*(.003*mouth-.002*lower)
        # Project from portrait landmarks. The side cheeks and undersides
        # sample skin rather than the background beyond the facial contour.
        if z>=1.677:v=ey-(z-1.677)*1910
        elif z>=1.635:v=ey+(ny-ey)*(1.677-z)/.042
        elif z>=1.61:v=ny+(my-ny)*(1.635-z)/.025
        else:v=my+(cy-my)*(1.61-z)/.05
        v=max(ey-131,min(cy-12,v))
        maxu=span-10-66*ease((v-my+13)/(cy-my+11))
        u=min(maxu,a*2100+orbit*(a-.03)*260)
        if index!=5:
            # Increase space for the corners of the mouth while keeping
            # the philtrum centred and the seam on the jaw animation.
            u*=1-.095*bell((z-1.61)/.021,0)*front*(1-ease((a-.027)/.016))
        if a>.042 or y>-.113:
            blend=max(ease((a-.05)/.019),ease((y+.113)/.044),
                      ease((a-.042)/.015)*ease((1.65-z)/.04))
            v+=(ey+49+(1.64-z)*162-v)*blend
            # Preserve horizontal order at the temple so the outer edge
            # of a scar or eyebrow cannot be mirrored on the cheek.
            u+=max(0.,78-u)*blend
        points.append((X,-f,h))
        uv.append(((cx+copysign(u,x))/1536,1-v/1024))
        rig.append(6*64*128)
        panel.append((1<<index)*32+2)
    loops.extend(tuple(start+k for k in f) for f in faces)
    # Fit a continuous, weighted throat under the collar. The hidden
    # boundary can be uneven, so space the lower loops by their angle.
    from math import atan2
    root=[start+i for i in throat]
    angles=[atan2(base[i][0],-base[i][1]-.029) for i in throat]
    direction=1 if sin(angles[1]-angles[0])>0 else -1
    last=root
    rings=[(1.750,.083,.085,12),(1.732,.071,.075,34),
           (1.713,.064,.069,68),(1.682,.068,.075,94),(1.633,.092,.091,100)]
    if index==0:
        # This head scales down more than the other five on the adult
        # rig. Counter the flare where the neck starts to take its weight.
        rings=[(1.744,.076,.083,8),(1.728,.071,.077,26),
               (1.707,.066,.072,54),(1.677,.069,.075,85),rings[-1]]
    follow=(.83,.51,.22,.22,.22) if index==0 else (.66,.28,.28,.28,.28)
    for row,(height,width,depth,weight) in enumerate(rings):
        current=[]
        for k,v in enumerate(root):
            base_angle=angles[0]+direction*2*pi*k/len(root)
            delta=angles[k]-base_angle
            angle=base_angle+atan2(sin(delta),cos(delta))*follow[row]
            s,c=sin(angle),cos(angle)
            # Paired muscles pass diagonally behind the angle of the jaw.
            muscle=bell((abs(s)-(.91-.112*row))/.19,0)*max(c,0)
            x=(width+.006*muscle)*s
            f=(depth+.009*muscle)*c-.006
            h=height+.003*(1-c)*max(0.,1-row/3)
            if row==0:
                px,py,pz=points[v]
                x=.67*x+.33*px
                f=.67*f-.33*py
                h=min(h,pz-.007)
            # On the lowest chin (Fumiriya and Daniel) the front of
            # the first ring used to dip below its neighbour.
            if row==1:h=min(h,points[last[k]][2]-.005)
            if h>=points[last[k]][2]:
                raise ValueError(f'Folded throat on {name}, ring {row}, sample {k}')
            current.append(len(points))
            points.append((x,-f,h))
            uv.append(((cx+78+12*s)/1536,1-(ey+51+4*row)/1024))
            rig.append((6*64+5)*128+weight)
            panel.append((1<<index)*32+2)
        for k in range(len(root)):
            loops.append((last[k],last[k-1],current[k-1],current[k]))
        last=current
    groups[name]=list(range(start,len(points)))
