"""Walking surfaces, one tile wide and deep, top at zero. Open underside."""
def paver(name,rim,bevel,tints):
    part(name,(0,0,0))
    verts=[]
    faces=[]
    n=len(rim)
    for k,z in [(1,-.155),(1,-.024),(bevel,0)]:
        verts.extend((x*k,y*k,z) for x,y in rim)
    for base in [0,n]:
        for i in range(n):
            j=(i+1)%n
            faces.append((base+i,base+j,base+n+j,base+n+i))
    faces.append(tuple(range(n*2,n*3)))
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    obj=b.data.objects.new(name,mesh)
    sc.collection.objects.link(obj)
    for shade in tints:
        mat=b.data.materials.new(shade)
        mat.diffuse_color=tuple((int(shade[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        mesh.materials.append(mat)
    for i,f in enumerate(mesh.polygons):
        f.material_index=i//n
    group.append(obj)

paver('Fieldstone',[(-.36,-.48),(.12,-.5),(.42,-.43),(.5,-.28),(.475,.32),
        (.28,.486),(-.33,.5),(-.49,.24),(-.5,-.3)],.882,['747965','c3c0aa','f9f8ed'])
# Split slate. The low, dark toe penetrates the soil. The fracture
# runs obliquely across two shelves and ends in a sun-bleached ridge.
part('SplitSlate',(0,0,0))
rim=[(-.51,-.17),(-.24,-.44),(.26,-.5),(.49,-.18),(.42,.27),(.08,.49),(-.39,.35)]
verts,faces,shades=[],[],[]
n=len(rim)
for level,(width,dx,dy,h) in enumerate([(1,0,0,-.62),(.97,.01,0,.31),(.81,.03,.02,.46),(.76,.01,.01,.66),(.51,.09,-.04,.84)]):
    for i,(x,y) in enumerate(rim):
        rise=(.29*x+.12*y+.043*sin(7.91*i+level)) if level else 0
        verts.append((x*width+dx,y*width+dy,h+rise))
        if level:
            a=(level-1)*n+i
            b1=(level-1)*n+(i+1)%n
            faces.extend([(a,b1,b1+n),(a,b1+n,a+n)])
            shades.extend([(level-1)*2+(i%2),(level-1)*2+((i+1)%2)])
verts.append((.12,-.07,1.04))
for i in range(n):
    faces.append((4*n+i,4*n+(i+1)%n,5*n))
    shades.append(8+i%2)
mesh=b.data.meshes.new('SplitSlate')
mesh.from_pydata(verts,[],faces)
obj=b.data.objects.new('SplitSlate',mesh)
sc.collection.objects.link(obj)
for shade in ['44473c','555746','989787','acafa0','6f786f','848579','b8b8a4','cdccba','faf9ef','e9ecde']:
    mat=b.data.materials.new(shade)
    mat.diffuse_color=tuple((int(shade[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    mesh.materials.append(mat)
for f,i in zip(mesh.polygons,shades):f.material_index=i
group.append(obj)

paver('Dressed',[(-.438,-.5),(.463,-.5),(.5,-.436),(.5,.41),(.433,.5),
        (-.45,.5),(-.5,.43),(-.5,-.396)],.924,['6b6265','ddd3c8','fffdf7'])
# Enamel studs, brass rails and North Star for the school road.
part('Waystar',(0,0,0))
for s in (-1,1):
    box(0,s*.105,.005,.44,.012,.009,gold)
    for t in (-1,1):
        box(t*.187,s*.105,.013,.028,.028,.01,bronze).rotation_euler.z=pi/4
for z,w,d,c in [(.009,.133,.134,bronze),(.016,.119,.12,gold),(.022,.096,.097,'156564'),(.028,.042,.042,'f5db94')]:
    box(0,0,z,w,d,.008,c).rotation_euler.z=pi/4

# Bell stars sprout between the mossy verge and the road. Each leaf and
# petal is a folded kite. The instanced stand uses one double-sided draw.
part('Bellstar',(0,0,0))
verts,faces,shades=[],[],[]
def kite(a,w,d,h,rise,color):
    i=len(verts)
    for x,y,z in [(0,0,0),(.46*d,-w,.34*rise),(d,0,rise),(.46*d,w,.34*rise)]:
        verts.append((x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z+h))
    faces.extend([(i,i+1,i+2),(i,i+2,i+3)])
    shades.extend([color,color+1])
for i in range(7):
    kite(i*2*pi/7,.034,.115,-.017,.093 if i%2 else .058,0)
for i in range(5):
    kite(i*2*pi/5,.027,.064,.074,.023,2)
mesh=b.data.meshes.new('Bellstar')
mesh.from_pydata(verts,[],faces)
obj=b.data.objects.new('Bellstar',mesh)
sc.collection.objects.link(obj)
for shade in ['256557','72ae65','edb2dc','fff3f2']:
    mat=b.data.materials.new(shade)
    mat.diffuse_color=tuple((int(shade[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    mesh.materials.append(mat)
for f,i in zip(mesh.polygons,shades):f.material_index=i
group.append(obj)
taper(0,0,.04,.009,.009,.088,'427a40',.76,4)
taper(0,0,.084,.019,.019,.022,'ffd355',.62,6)
