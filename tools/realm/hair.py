"""Continuous hair volumes under the free locks, in the head's bind space."""
# Keep the surface just below the main locks. The edge undulates so it
# disappears into individual ends instead of reading as a straight seam.
def foundation(i,t,q):
    length={1:.203,2:.268,5:.233,6:.177}[i]
    a=(.985 if i==2 else 1.38)
    a+=t*(2*pi-2*a)
    swing=sin(a*6.7+1.1)
    if i==2:
        a+=.077*q
    else:
        a+=.12*sin(3*a)*q
    s,c=sin(a),cos(a)
    ripple=.006*sin(16*a+q*4)+.003*cos(a*27-2*q)
    taper=.031*q**3
    w=.175-.073*max(0,1-q*3)**2-taper+ripple
    depth=.189-.081*max(0,1-q*3)**2+ripple
    fall=length+.02*swing+.008*sin(24*a)
    if i in (1,3,6):fall-=.09*s**4
    if i==5:fall-=.032*s**4+.012*swing+.006*sin(24*a)
    x=w*s
    y=2.115-(.128+fall)*q
    z=depth*c-.017-.012*q
    if i==5:
        # The nape turns inward under the braided crown. Keep the upper
        # layer broad enough to cover the ear cutouts below the temples.
        x*=1-.084*q**5
        z+=.079*q**4
    elif i==2:z+=.026*q**4
    else:z+=.066*q**3
    return x,y,z,0,0

fibres=Random(9234)
for i in (1,2,4,5,6):
    wear=heroes(i)
    if i==4:
        # Preserve the separate random stream of the braided style.
        for _ in range(50):fibres.random()
        exec(compile(Path('tools/realm/moon.py').read_text(),'moon.py','exec'),globals().copy())
        continue
    # Shibu wears an extra coat of loose waves. Budget fewer vertices
    # for the occluded inner shell underneath them.
    cols,rows=(49,11) if i==1 else (65,15)
    def lining(r,t):
        q=1-r/(rows-1)
        if i==1:
            # Keep the inner edge inside the loose tips behind the ears.
            rear=sin(pi*t)**5
            x,h,z,u,v=foundation(i,t,(.73+.132*rear)*q)
            return x*(1-.24*q**4),h+.056*q**3*abs(2*t-1)**4,z*(1-.18*q**4)-(.038+.047*rear)*q**3,u,v
        if i==5:
            x,h,z,u,v=foundation(i,t,q*.91)
            return x*(1-.19*q**4),h,z+.021*q**4,u,v
        if i!=2:return foundation(i,t,q)
        # Turn the inner layer under well before the tapered outer ends.
        # A continuous inner edge should never be the final silhouette.
        x,h,z,u,v=foundation(i,t,q*(.829+.018*sin(31*t)))
        roll=ease((q-.68)/.32)
        return x*(1-.139*roll),h,z*(1-.114*roll),u,v
    grid('Lower hair',cols,rows,lining,6,3,False)
    # Offset and twirl the top layers. Four or five differently weighted
    # guides form each lock. Leave a few strands free of the main silhouette.
    if i==6:continue
    for j in range(25):
        t=(j+.5)/25
        phase=fibres.random()*2*pi
        guide=[]
        for k in range(6):
            q=k/5
            a=t+.017*q*sin(5*q+phase)
            x,h,z,*_=foundation(i,a,q)
            w=1+.081*sin(pi*q)+.053*cos(phase+q*6)*q
            if i==2:
                # Chin-length bob. Turn under at the nape, then separate
                # the fine ends before they reach the shoulder wrap.
                end=ease((q-.65)/.35)
                tuck=.11+.036*sin(phase)
                x=x*w*(1-tuck*end)+.012*q*sin(phase+q*8)
                z=z*w+end*(.031+.015*cos(phase))
                h+=end*(.026*sin(t*pi)+.009*sin(phase)+.003)
                guide.append((x,h,z))
            elif i==5:
                # Comb the back into the side plaits and taper at the nape.
                gather=ease((q-.53)/.47)
                guide.append((x*w*(1-.16*gather),h+gather*(.012*cos(phase)+.016*abs(2*t-1)),
                              z*w+gather*(.029+.012*sin(phase))))
            else:
                # Brush the nape away from the neck and past the ear.
                end=q**3
                guide.append((x*w+.012*end*sin(phase),h+end*(.031-.014*cos(phase)+.039*abs(2*t-1)**3),
                              z*w-end*(.04+.019*sin(phase)+.049*sin(pi*t)**5)))
        thickness=.018+.014*fibres.random()
        if i in (2,5):
            sweep('Locks',guide,lambda u:thickness*1.32*ease(6*u)*(.02+1-u**5),6,3,.38,2,5)
        else:
            curl(guide,thickness)
        if j%4==0 and i!=5:
            curl([(x*1.083,y+.007,z*1.053) for x,y,z in guide],.005)
    if i==2:
        exec(compile(Path('tools/realm/scholar.py').read_text(),'scholar.py','exec'),globals().copy())
    # Follow the rounded crown from a part displaced from the midline.
    # Share only the upper volume of the loose cuts.
    if i!=1:continue
    wear=heroes(1,2)
    for side in (-1,1):
        for j in range(19):
            a=.63+j*.133
            s,c=side*sin(a),cos(a)
            d=.011*sin(j*2)
            curl([(-.018,2.125,.038),(.068*s,2.153+d,.095*c),
                  (.131*s,2.107+d,.155*c-.009),
                  (.182*s,2.016+d,.196*c-.023),
                  (.188*s,1.91+.064*cos(a)+d*3,.205*c-.013)],.012+.01*fibres.random())
wear=ALL

def groom_normals(mesh,source=None):
    # Combine local detail with a broader radial normal, following the
    # curvature of the skull. Preserve the winding of each swept surface.
    mesh.update()
    normals=[(0.,0.,0.)]*len(mesh.vertices)
    for v in mesh.vertices:
        i=v.index if source is None else source[v.index]
        if panel[i]%32!=3:continue
        x,y,h=v.co
        if y>.253:continue
        direction=Vector((x,y-.017,max(-.034,h-1.952))).normalized()
        n=v.normal
        if n.dot(direction)<0:direction.negate()
        blend=.18+.49*ease((h-1.79)/.28)
        normals[v.index]=tuple(n.lerp(direction,blend).normalized())
    mesh.normals_split_custom_set_from_vertices(normals)

wear=heroes(5)
exec(compile(Path('tools/realm/laurel.py').read_text(),'laurel.py','exec'),globals().copy())
wear=heroes(3)
exec(compile(Path('tools/realm/ember.py').read_text(),'ember.py','exec'),globals().copy())
wear=ALL
