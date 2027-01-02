"""Read-only Blender checks for the exported player and story rig collections."""
import bpy
import json
from math import sin, cos, pi, isfinite, exp
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def check_sleeves(actor):
    # The cuff is the only intentional boundary on either sleeve.
    from collections import Counter
    group=actor.vertex_groups['Gathered sleeve'].index
    vertices={v.index for v in actor.data.vertices if any(g.group==group for g in v.groups)}
    edges=Counter(edge for f in actor.data.polygons if f.vertices[0] in vertices for edge in f.edge_keys)
    cuffs=set()
    for (i,j),count in edges.items():
        if count==2:continue
        x=actor.data.vertices[i].co.x
        if count!=1 or abs(abs(x)-.469)>.001:
            raise ValueError(f'Open shoulder or invalid sleeve edge on {actor.name}: {i}, {j}')
        cuffs.add(x>0)
    if len(cuffs)!=2:raise ValueError('Expected two sleeve cuffs on '+actor.name)
    # A closed sleeve can still sit outside the torso. Every point on
    # the inner cap must be tucked inside the jerkin in the bind pose.
    mesh=actor.data
    jerkin=actor.vertex_groups['Fitted jerkin'].index
    cloth={v.index for v in mesh.vertices if any(g.group==jerkin for g in v.groups)}
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],
        [f.vertices[:] for f in mesh.polygons if f.vertices[0] in cloth])
    caps=[f for f in mesh.polygons if f.vertices[0] in vertices and len(f.vertices)>4]
    if len(caps)!=2:raise ValueError('Missing sleeve cap on '+actor.name)
    for cap in caps:
        for i in cap.vertices:
            p=mesh.vertices[i].co
            direction=Vector((1 if p.x>0 else -1,0,0))
            depth=tree.ray_cast(p,direction,.15)[3]
            if depth is None or depth<.005:
                raise ValueError(f'Loose sleeve root on {actor.name} at {p}')

def check_clasp(actor):
    # Sample the full backing ring against the wool along the pin axis.
    mesh=actor.data
    def members(label):
        idx=actor.vertex_groups[label].index
        return [v.index for v in mesh.vertices if any(g.group==idx for g in v.groups)]
    scarf=set(members('Hearth scarf'))
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],
        [f.vertices[:] for f in mesh.polygons if f.vertices[0] in scarf])
    pin=members('Forest clasp')
    side=1 if mesh.vertices[pin[0]].co.x>0 else -1
    axis=Vector((side*.5,-.866,0)).normalized()
    for i in pin[:24]:
        origin=mesh.vertices[i].co+.1*axis
        distance=tree.ray_cast(origin,-axis,.1)[3]
        if distance is None or distance>.099:
            raise ValueError('Clasp backing clear of scarf on '+actor.name)

def check_regalia(actor):
    # Measure the actual gap to the fitted robe, including the belt
    # beneath the ends of the examiner's stole.
    mesh=actor.data
    def group(label):
        index=actor.vertex_groups[label].index
        return [v for v in mesh.vertices if any(g.group==index for g in v.groups)]
    if actor.name=='Vivi':
        # Each embossed fastener should straddle the plate surface,
        # even when the plates are re-cut with a different arc.
        plates={v.index for v in group('Flame scales')}
        shell=BVHTree.FromPolygons([v.co for v in mesh.vertices],
            [p.vertices[:] for p in mesh.polygons if p.vertices[0] in plates])
        studs=group('Scale rivet')
        if not studs or max(shell.find_nearest(v.co)[3] for v in studs)>.009:
            raise ValueError('Loose duelist pauldron rivet')
        return
    robe={v.index for name in ('Bodice 4','Waistband 4') for v in group(name)}
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],
        [p.vertices[:] for p in mesh.polygons if p.vertices[0] in robe])
    def gap(v):
        return tree.find_nearest(v.co)[3]
    if actor.name=='Sen':
        # A pin must traverse the core, with its end ornament seated
        # on the shaft outside the swept strands on the right.
        core=group('Chignon')
        pin=group('Hairpin')
        center=sum((v.co for v in core),Vector())/len(core)
        if min((v.co-center).length for v in pin)>.03:
            raise ValueError('Hairpin misses the knot on '+actor.name)
        if min((a.co-b.co).length for a in pin for b in group('Pin finial'))>.016:
            raise ValueError('Detached hairpin finial on '+actor.name)
        if max(map(gap,group('Academic stole')))>.046:
            raise ValueError('Academic stole is hanging clear of the robe')
        if max(map(gap,group('College seal')[:24]))>.018:
            raise ValueError('Seal backing is hanging clear of the robe')
    else:
        studs=group('Wing stud')
        for side in (-1,1):
            if min(gap(v) for v in studs if side*v.co.x>0)>.004:
                raise ValueError('Wing stud is hanging clear of the robe')

def check_cowl(actor):
    mesh=actor.data
    def members(name):
        index=actor.vertex_groups[name].index
        return [v for v in mesh.vertices if any(g.group==index for g in v.groups)]
    scarf={v.index for v in members('Cowl')}
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],
        [f.vertices[:] for f in mesh.polygons if f.vertices[0] in scarf])
    clasps=members('Sun clasp')
    for side in (-1,1):
        rim=[v for v in clasps if side*v.co.x>0][:24]
        if len(rim)!=24 or min(tree.find_nearest(v.co)[3] for v in rim)>.003:
            raise ValueError('Detached sun clasp on '+actor.name)
    if actor.vertex_groups.get('Mantle') is None:return
    # The cloak and wrap are separate UV islands. At their join their
    # bind positions and bone weights must coincide through the stride.
    bones=actor.find_armature().data.bones
    indices={g.index for g in actor.vertex_groups if g.name in bones}
    def skin(v):
        return {g.group: g.weight for g in v.groups if g.group in indices}
    mantle=members('Mantle')
    wrap=members('Shoulder wrap')
    flap=members('Storm flap')
    def seam(first,second):
        if len(first)!=81:raise ValueError('Missing cloak columns on '+actor.name)
        for a,b in zip(first,second,strict=True):
            if (a.co-b.co).length>1e-6 or skin(a)!=skin(b):
                raise ValueError('Separated cloak seam on '+actor.name)
    seam(mantle[-81:],wrap[:81])
    seam(mantle[-81:],flap[:81])
    seam(mantle[-4*81:-3*81],flap[-81:])
    # Each raised fold should clear the underlying pleat in bind space.
    for row in range(1,4):
        for col in range(81):
            inner=mantle[-(row+1)*81+col]
            outer=flap[row*81+col]
            if outer.co.y-inner.co.y<.005 or skin(outer)!=skin(inner):
                raise ValueError('Storm flap crosses the mantle on '+actor.name)

def check_throat(actor):
    # Check the finished actor as well as the unposed source. The editable
    # college sculpt has its own jaw offsets, and story rigs share faces.
    group=next(g.index for g in actor.vertex_groups
               if g.name=='Face' or g.name.startswith('Profile '))
    mesh=actor.data
    face=[v.index for v in mesh.vertices if any(g.group==group for g in v.groups)]
    rings=face[-250:]
    ring_set=set(rings)
    connected={i:set() for i in rings}
    for edge in mesh.edges:
        a,b=edge.vertices
        if a in ring_set:connected[a].add(b)
        if b in ring_set:connected[b].add(a)
    for k,i in enumerate(rings):
        # Each ring is closed around the neck. The first is stitched to
        # the head, the last is the only free boundary under the collar.
        row,col=divmod(k,50)
        prev=rings[row*50+(col-1)%50]
        nxt=rings[row*50+(col+1)%50]
        links=connected[i]-{prev,nxt}
        if row<4:links.discard(rings[k+50])
        if len(links)!=1 or len(connected[i])!=(3 if row==4 else 4):
            raise ValueError(f'Open throat on {actor.name}, row {row}, sample {col}')
        above=links.pop()
        if ((row and above!=rings[k-50]) or (not row and above not in face[:-250])
                or mesh.vertices[above].co.z<=mesh.vertices[i].co.z):
            raise ValueError(f'Folded throat on {actor.name}, row {row}, sample {col}')

def check_boots(actor):
    # Each upper and sole is a closed shell. A collapsed edge or flipped
    # end cap can turn into a black notch under the in-game highlights.
    from collections import Counter
    mesh=actor.data
    shells={actor.vertex_groups[n].index for n in ('Boot','Outsole')}
    vertices={v.index:g.group for v in mesh.vertices for g in v.groups if g.group in shells}
    edges=Counter()
    volume=Counter()
    for f in mesh.polygons:
        if f.vertices[0] not in vertices:continue
        group=vertices[f.vertices[0]]
        if f.area<=1e-12 or any(vertices.get(i)!=group for i in f.vertices):
            raise ValueError('Degenerate boot panel on '+actor.name)
        ring=list(f.vertices)
        edges.update(zip(ring,ring[1:]+ring[:1]))
        volume[group,f.center.x>0]+=f.normal.dot(f.center)*f.area/3
    if len(volume)!=4 or min(volume.values())<=0 or any(n!=1 or edges[b,a]!=1 for (a,b),n in edges.items()):
        raise ValueError('Open or inverted footwear on '+actor.name)

def check_knee_shells(actor):
    # At a high step the bottom of each thigh faces the camera. Its
    # only permitted open boundary is up inside the waist garment.
    from collections import Counter
    mesh=actor.data
    names=('Forest trousers','Leggings','Knee lining','Knee 3','Knee 5')
    shells={g.index for g in actor.vertex_groups if g.name in names}
    owners={v.index:g.group for v in mesh.vertices for g in v.groups if g.group in shells}
    if not owners:raise ValueError('No knee shell on '+actor.name)
    edges=Counter()
    ends=set()
    for f in mesh.polygons:
        if f.vertices[0] not in owners:continue
        ring=list(f.vertices)
        if f.area<1e-12:raise ValueError('Collapsed knee panel on '+actor.name)
        if len(ring)>4 and f.center.z<.58:
            if f.normal.z>-.99:raise ValueError('Reversed knee cap on '+actor.name)
            patch=[mesh.uv_layers.active.data[i].uv for i in f.loop_indices]
            area=sum(a.x*b.y-a.y*b.x for a,b in zip(patch,patch[1:]+patch[:1]))
            if abs(area)<1e-7:raise ValueError('Collapsed knee UV on '+actor.name)
            ends.add((owners[ring[0]],f.center.x>0))
        edges.update(zip(ring,ring[1:]+ring[:1]))
    if len(ends)!=2*len(shells):raise ValueError('Missing knee caps on '+actor.name)
    for (a,b),count in edges.items():
        if count!=1 or (mesh.vertices[a].co.z<1 and edges[b,a]!=1):
            raise ValueError('Open or reversed knee edge on '+actor.name)

def check_poleyn(actor):
    # A trim vertex can be close to the wrong overlapping plate at
    # rest. Measure only against faces driven by the same rigid joint.
    mesh=actor.data
    bones=actor.find_armature().data.bones
    joints={g.index for g in actor.vertex_groups if g.name in bones}
    plate=actor.vertex_groups['Poleyn'].index
    trim=actor.vertex_groups['Knee trim'].index
    owners={}
    edges={}
    for v in mesh.vertices:
        groups={g.group for g in v.groups}
        if plate not in groups and trim not in groups:continue
        joint=groups&joints
        if len(joint)!=1:raise ValueError('Soft knee armor on '+actor.name)
        owner=joint.pop()
        if plate in groups:owners[v.index]=owner
        else:edges.setdefault(owner,[]).append(v.co)
    if len(edges)!=4:raise ValueError('Missing knee trim on '+actor.name)
    surfaces={joint:[] for joint in edges}
    for f in mesh.polygons:
        owner=owners.get(f.vertices[0])
        if owner is not None:surfaces[owner].append(f.vertices[:])
    coords=[v.co for v in mesh.vertices]
    for joint,points in edges.items():
        tree=BVHTree.FromPolygons(coords,surfaces[joint])
        if max(tree.find_nearest(v)[3] for v in points)>.0016:
            raise ValueError('Detached knee trim on '+actor.name)

def check_visor(actor):
    # Raycast through each breath and its adjacent web. Exclude the
    # boots, which share the detached helmet's origin in the bind pose.
    parts={'Armet','Visor','Visor hinge','Eye slit','Vent','Brow'}
    labels={g.index:g.name for g in actor.vertex_groups if g.name in parts}
    mesh=actor.data
    tags={v.index:labels[g.group] for v in mesh.vertices for g in v.groups if g.group in labels}
    faces=[p.vertices[:] for p in mesh.polygons if p.vertices[0] in tags]
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],faces)
    def probe(a,h,expected):
        r=.119+.266*min(0,h+.004)
        normal=Vector((sin(a),-cos(a),0))
        point=r*normal+Vector((0,-.038*cos(a)**6,h+.026*abs(sin(a))))
        _,_,index,distance=tree.ray_cast(point+.03*normal,-normal,.06)
        if index is None or tags[faces[index][0]]!=expected:
            raise ValueError(f'Visor ray missed {expected} at {a}, {h}')
        if expected=='Eye slit' and distance<.036:
            raise ValueError('Shallow inner visor')
    for side in (-1,1):
        for k in range(5):
            for h in (-.079,-.05,-.021):probe(side*(.09+.18*k),h,'Eye slit')
            probe(side*(.18+.18*k),-.05,'Visor')
            probe(side*(.09+.18*k),.009,'Eye slit')

def check_spectacles(actor):
    # Mirror knightMaterial's rest-to-age offsets in local head space.
    # Skull scaling and the head joint transform are common to both parts.
    mesh=actor.data
    def points(label):
        index=actor.vertex_groups[label].index
        return [v.co for v in mesh.vertices if any(g.group==index for g in v.groups)]
    wire=points('Reading frames')
    pads=[v for v in points('Bridge') if v.z<1.926]
    if not wire or not pads:raise ValueError('Incomplete glasses on '+actor.name)
    coords=[v.co for v in mesh.vertices]
    hair=BVHTree.FromPolygons(coords,[p.vertices[:] for p in mesh.polygons if p.material_index==3])
    if min(hair.find_nearest(v)[3] for v in wire)<.004:
        raise ValueError('Hair crosses glasses on '+actor.name)
    if (actor.vertex_groups.get('Tide pin') is not None)!=(actor.name=='Shino'):
        raise ValueError('Silver blossom on the wrong costume for '+actor.name)
    if actor.name=='Shino':
        pin=points('Tide pin')
        if min(hair.find_nearest(v)[3] for v in pin)>.004:
            raise ValueError('Blossom does not meet the temple hair')
        if min((v-w).length for v in pin for w in wire)<.008:
            raise ValueError('Silver drops cross the spectacles')
    if actor.name=='Amelia':
        slide=points('Ribbon slide')
        if min(hair.find_nearest(v)[3] for v in slide)>.004:
            raise ValueError('Barrette does not meet the temple hair')
        if min((v-k).length for v in slide for k in points('Blue knot'))>.012:
            raise ValueError('Loose knot on the practice ribbon')
        if min((v-w).length for v in points('Ribbon ends') for w in wire)<.008:
            raise ValueError('Ribbon tail reaches the glasses')
    faces=[p.vertices[:] for p in mesh.polygons if p.material_index==1]
    def smooth(a,b,x):
        q=min(1,max(0,(x-a)/(b-a)))
        return q*q*(3-2*q)
    def age_face(v):
        x,y,h=v
        z=-y
        front=smooth(.055,.128,z)
        jaw=(1-smooth(1.75,1.94,h))*smooth(1.736,1.774,h)
        cheek=exp(-((abs(x)-.079)/.066)**2-((h-1.86)/.047)**2)*front
        lower=smooth(1.736,1.774,h)*(1-smooth(1.796,1.876,h))*smooth(.026,.1,z)
        side=smooth(.029,.107,abs(x))
        x*=(1+youth*(.079*cheek+.005*jaw))*(1-.033*jaw)
        h+=youth*(.004*jaw-.004*smooth(1.736,1.774,h)-.002*front*(1-smooth(0,.072,abs(h-1.935))))
        z+=youth*(.016*cheek-.006*jaw*front-.38*max(0,z-.15))-.007*smooth(.148,.195,z)
        if actor.name!='Amelia':
            junior=youth*(1.5-.5*youth)
            x*=1+lower*side*(.046*junior-.055*(1-junior))
            h+=lower*(.009*junior-.005*(1-junior))
            z+=lower*(.003*junior*side+(1-junior)*(.006-.011*side))
        return x,-z,h
    def gap(v):
        x,y,h=v
        y+=.0025*youth*smooth(.04,.18,-y)
        h+=.004-.002*youth
        hit=tree.ray_cast(Vector((x,-.32,h)),Vector((0,1,0)))[0]
        if hit is None:raise ValueError('Spectacles outside face on '+actor.name)
        return hit.y-y
    ages=[16] if actor.name=='Amelia' else [12] if 'forest_avatar' in actor else [15,16,17,18]
    for age in ages:
        youth=(18-age)/6
        posed=list(coords)
        bind=mesh.attributes.get("Spectacle bind")
        if actor.name!='Amelia' and bind is None:
            raise ValueError('Missing neutral face on '+actor.name)
        for i in {i for face in faces for i in face}:
            posed[i]=age_face(bind.data[i].vector if bind else coords[i])
            if bind and age in (12,18) and (coords[i]-Vector(posed[i])).length>.00001:
                raise ValueError(f'Face study differs from spectacle pose on {actor.name} at {i}')
        tree=BVHTree.FromPolygons(posed,faces)
        if min(map(gap,wire))<.002:
            raise ValueError(f'Rim clips face on {actor.name} at {age}')
        for side in (-1,1):
            if abs(min(gap(v) for v in pads if v.x*side>0))>.002:
                raise ValueError(f'Pad off nose on {actor.name} at {age}')

def check_ponytail(actor):
    # Cast through the ferrule across its tilted axis. Its entrance
    # touches the crown, so only sample the clear section and back lip.
    mesh=actor.data
    coords=[v.co for v in mesh.vertices]
    def members(name):
        index=actor.vertex_groups[name].index
        return {v.index for v in mesh.vertices if any(g.group==index for g in v.groups)}
    def surface(ids):
        return BVHTree.FromPolygons(coords,[p.vertices[:] for p in mesh.polygons if p.vertices[0] in ids])
    locks=members('Locks')
    hair=surface(locks)
    tie=surface(members('Ponytail tie'))
    for station in (.04,.063,.077):
        center=Vector((0,.159+station,2.091+.34*station))
        for j in range(24):
            a=j*pi/12
            d=Vector((cos(a),-.32*sin(a),.94*sin(a))).normalized()
            origin=center+.115*d
            sleeve=tie.ray_cast(origin,-d,.115)[3]
            bundle=hair.ray_cast(origin,-d,.115)[3]
            if sleeve is None or bundle is None or bundle-sleeve<.002:
                raise ValueError(f'Unseated ponytail on {actor.name}, ring {station}, ray {j}')
    # A projection along the slanted axis can also select the low curve
    # of the tail. Guard against pulling the ends up to the fastener.
    ends=[coords[i] for i in locks if coords[i].z<1.575]
    if not ends or min(v.y for v in ends)<.26:
        raise ValueError('Ponytail ends lost their trailing arc on '+actor.name)

def portrait_fit(actor):
    """Measure the eye-to-lip distance in units of pupil spacing."""
    # Use the projected adult atlas on the five uncovered hero faces.
    # Sample inside triangles so a change in tessellation cannot move
    # a landmark to the nearest vertex. Use the outermost hit if UVs
    # overlap inside the eye socket or on the underside of the nose.
    avatar=actor.get('avatar')
    if not avatar or avatar==6:return None
    from mathutils.geometry import barycentric_transform,intersect_point_tri_2d
    cx,eye,lip,span=[(264,202,345,63),(772,214,348,63),(1286,214,342,63),
                     (266,723,862,64),(774,724,862,67)][avatar-1]
    mesh=actor.data
    uv=mesh.uv_layers.active.data
    targets=[Vector((x/1536,1-y/1024,0)) for x,y in
             [(cx-span,eye),(cx+span,eye),(cx,lip)]]
    hits=[[],[],[]]
    for tri in mesh.loop_triangles:
        if tri.material_index!=1:continue
        surface=[uv[k].uv.to_3d() for k in tri.loops]
        for target,group in zip(targets,hits):
            if intersect_point_tri_2d(target,*surface):
                point=barycentric_transform(target,*surface,*(mesh.vertices[i].co for i in tri.vertices))
                if point.y<-.09:group.append(point)
    if not all(hits):raise ValueError('Missing projected landmark on '+actor.name)
    left,right,mouth=[min(g,key=lambda p:p.y) for g in hits]
    spacing=right.x-left.x
    if spacing<=0 or abs(left.z-right.z)>.005:
        raise ValueError('Misaligned pupils on '+actor.name)
    actual=(.5*(left.z+right.z)-mouth.z)/spacing
    target=(lip-eye)/(2*span)
    # Allow expression and stylisation without accepting the earlier
    # compressed fit. This is one proportion, not a likeness score.
    if abs(actual/target-1)>.08:
        raise ValueError(f'Check lip placement on {actor.name}: {actual:.3f} versus {target:.3f}')
    return dict(mesh=round(actual,3),reference=round(target,3))

def check_flower(actor):
    mesh=actor.data
    def members(label):
        index=actor.vertex_groups[label].index
        return [v.co for v in mesh.vertices if any(g.group==index for g in v.groups)]
    hair=BVHTree.FromPolygons([v.co for v in mesh.vertices],
        [p.vertices[:] for p in mesh.polygons if p.material_index==3])
    stem=members('Flower pin')
    jewel=members('Flower centre')
    petals=members('Linen flower')
    if min(hair.find_nearest(v)[3] for v in stem)>.006:
        raise ValueError('Healer pin detached from hair')
    if min((k-v).length for v in stem for k in jewel)>.006:
        raise ValueError('Healer jewel detached from pin')
    if len(petals)!=150 or any(min((v-k).length for v in petals[i:i+5] for k in jewel)>.005
                               for i in range(0,150,30)):
        raise ValueError('Loose linen petal')

def check_rigid_kit(actor):
    # All parts inside the case must follow the same pair of spine joints.
    names=('Tool roll','Folded leather','Keeper tab','Roll stud','Awl handle','Spool') if actor.name=='Daniel' else (
        'Remedy case','Case piping','Case strap','Strap rivet','Rolled dressing','Tincture','Cork','Tincture label','Case hanger')
    indices={actor.vertex_groups[n].index for n in names}
    joints={group.index for group in actor.vertex_groups if group.name.startswith('DEF-')}
    weights={tuple((g.group,g.weight) for g in v.groups if g.group in joints)
             for v in actor.data.vertices if any(g.group in indices for g in v.groups)}
    if len(weights)!=1 or len(next(iter(weights)))!=2:
        raise ValueError('Inconsistent pack weights on '+actor.name)

def check_satchel(actor):
    mesh=actor.data
    coords=[v.co for v in mesh.vertices]
    def members(label):
        index=actor.vertex_groups[label].index
        return {v.index for v in mesh.vertices if any(g.group==index for g in v.groups)}
    tabs=members('Keeper tab')
    # Both straps must touch the leather on each side of the flap edge.
    for part in ('Tool roll','Folded leather','Roll stud'):
        ids=members(part)
        shell=BVHTree.FromPolygons(coords,[p.vertices[:] for p in mesh.polygons if p.vertices[0] in ids])
        for x in (0,.11):
            near=[coords[i] for i in tabs if abs(coords[i].x-x)<.02]
            if not near or min(shell.find_nearest(v)[3] for v in near)>.002:
                raise ValueError(f'Detached keeper at {x} on {part}')

def check_hood(actor):
    index=actor.vertex_groups['Hood'].index
    hood=[v.co for v in actor.data.vertices if any(g.group==index for g in v.groups)]
    # Facing and shell have separate UV islands but must meet along the lip.
    if len(hood)<53*26 or any((hood[i]-hood[53*21+i]).length>.0001 for i in range(53)):
        raise ValueError('Open hood facing on '+actor.name)

def check_keeper_wool(actor):
    # A seam duplicates position and weights, but not texture coordinates.
    # If either endpoint detaches, the cuff opens on elbow flexion.
    for name,rows in [('Keeper sleeve',18),('Keeper shoulder',10)]:
        group=actor.vertex_groups[name].index
        verts=[v for v in actor.data.vertices if any(g.group==group for g in v.groups)]
        if len(verts)!=2*rows*33:raise ValueError('Incomplete '+name)
        for i in range(0,len(verts),33):
            a,b=verts[i],verts[i+32]
            weights=lambda v:{g.group:g.weight for g in v.groups}
            if (a.co-b.co).length>.00001 or weights(a)!=weights(b):
                raise ValueError(f'Open {name} seam at ring {i//33}')
    for name in ('Fluted pauldron','Mail binding','Cuirass','Etched rim','Acorn chasing'):
        if actor.vertex_groups.get(name) is not None:raise ValueError('Keeper still wears '+name)

def measure(actor):
    if actor.name=='Elias':check_keeper_wool(actor)
    if actor.name in ('Elena','Daniel'):check_rigid_kit(actor)
    if actor.name=='Daniel':check_satchel(actor)
    if 'Hood' in actor.vertex_groups:check_hood(actor)
    if actor.name=='Elena':check_flower(actor)
    if actor.name=='Shibu':check_visor(actor)
    if 'Ponytail tie' in actor.vertex_groups:check_ponytail(actor)
    if 'Reading frames' in actor.vertex_groups:check_spectacles(actor)
    if actor.vertex_groups.get('Poleyn') is not None:check_poleyn(actor)
    check_boots(actor)
    check_knee_shells(actor)
    check_throat(actor)
    if actor.vertex_groups.get('Cowl') is not None:check_cowl(actor)
    if actor.name in ('Vita','Sen','Vivi'):check_regalia(actor)
    if 'forest_avatar' in actor or actor.name in ('Leo','Lily'):
        check_sleeves(actor)
        check_clasp(actor)
    mesh=actor.data
    arm=actor.find_armature()
    joints={g.index for g in actor.vertex_groups if g.name in arm.data.bones}
    bad=0
    for v in mesh.vertices:
        weights=[a.weight for a in v.groups if a.group in joints]
        if not (1<=len(weights)<=2 and abs(sum(weights)-1)<1e-5 and all(map(isfinite,v.co))):
            bad+=1
    # Check hair occlusion from outside the skull. Deliberately exclude
    # the forehead, ears and nape, where skin should show on some cuts.
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[p.vertices[:] for p in mesh.polygons])
    center=Vector((0,.016,1.941))
    exposed=[]
    missed=0
    count=0
    for latitude in range(10,91,5):
        b=latitude*pi/180
        for angle in range(-180,180,5):
            if latitude<49 and abs(angle)<75:continue
            a=angle*pi/180
            normal=Vector((cos(b)*sin(a),-cos(b)*cos(a),sin(b)))
            hit,_,k,_=tree.ray_cast(center+.55*normal,-normal,.55)
            count+=1
            if hit is None:missed+=1
            elif mesh.polygons[k].material_index==1:
                exposed.append((angle,latitude))
    return dict(name=actor.name,avatar=actor.get('avatar',actor.get('forest_avatar')),forest='forest_avatar' in actor,vertices=len(mesh.vertices),
                triangles=sum(len(p.vertices)-2 for p in mesh.polygons),
                invalid_vertices=bad,scalp_rays=count,misses=missed,
                exposed=len(exposed),example_angles=exposed[:4],portrait=portrait_fit(actor))

actors=[]
for key in ['avatar','forest_avatar']:
    cohort=sorted([o for o in bpy.context.scene.objects if key in o],key=lambda a:a[key])
    if [a[key] for a in cohort]!=list(range(1,7)):raise ValueError('Expected six rigs for '+key)
    actors.extend(cohort)
actors.extend(o for o in bpy.context.scene.objects if 'story_actor' in o)
print('ECLIPSE_CHECK '+json.dumps([measure(actor) for actor in actors]))
