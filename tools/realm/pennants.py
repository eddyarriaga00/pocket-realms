"""Stitched cloth in shallow folds. The poles sit behind the woven faces."""
# A matching socket and twelve brass studs recall the blade guard.
for z,w,h,c in [(.125,.829,.038,brass),(.391,.722,.052,gold)]:
    cone(0,0,z,w,h,c,1,9)
for j in range(12):
    a=j*pi/6
    piece(mesh.primitive_ico_sphere_add,(.778*cos(a),.778*sin(a),.251),(.048,.048,.055),gold,subdivisions=1)
for x in (-1.3,1.3):
    cone(x,0,1.52,.058,3.84,oak,1)
    for z in (.25,.33,3.115,3.337):cone(x,0,z,.079,.049,gold,1,8)
    cone(x,0,3.505,.112,.276,gold,0,6)
    box(x,0,3.22,.98,.11,.09,brass)
    for side in (-1,1):
        box(x+side*.454,0,3.22,.069,.14,.127,gold)

def pennant(x,name,torn=False):
    coords=[]
    polys=[]
    shades=[]
    # Taper the hem around the last gold point. Each side of the radial
    # design is visible on both approaches, even after taking the sword.
    def point(u,t):
        hem=.29*abs(u)+(.22*(1+sin(23*u)) if torn and u>.12 else 0)
        return (x+.396*u,-.102-.037*sin(9.42*u+.6*t)-.044*t,3.22-1.716*t+hem*t**4)
    def panel(a,c,d,e,col,offset=0):
        if offset>0:panel(a,c,d,e,col,-offset)
        i=len(coords)
        for u,t in (a,c,d,e):
            px,py,pz=point(u,t)
            coords.append((px,py-offset,pz))
        polys.append((i,i+1,i+2,i+3))
        shades.append(col)
    for j in range(12):
        u=-1+j/6
        v=u+1/6
        for i in range(12):
            t=i/12
            panel((u,t),(u,t+1/12),(v,t+1/12),(v,t),
                  'edb24a' if i in (1,10) or j in (0,11) else ['952134','be2a41','a81632'][j%3])
    for s in (-1,1):
        for i in range(4):
            u=s*i*.15
            v=u+s*.15
            a=.137-.031*i
            b1=a-.031
            panel((u,.463-a),(u,.463+a),(v,.463+b1),(v,.463-b1),'f5c56b',.018)
            panel((u,.463-a+.024),(u,.463+a-.024),(v,.463+max(0,b1-.024)),(v,.463-max(0,b1-.024)),'233250',.028)
    for y in (.286,.463,.647,.744):
        panel((-.135,y),(0,y+.036),(.135,y),(0,y-.036),'ffe291',.045)
    meshdata=b.data.meshes.new(name)
    meshdata.from_pydata(coords,[],polys)
    obj=b.data.objects.new(name,meshdata)
    sc.collection.objects.link(obj)
    colors=list(dict.fromkeys(shades))
    for c in colors:meshdata.materials.append(material(c))
    for f,c in zip(meshdata.polygons,shades):f.material_index=colors.index(c)
    moving[name]={obj}
pennant(-1.3,'WestPennant')
pennant(1.3,'EastPennant')
pennant(1.3,'TornPennant',True)
