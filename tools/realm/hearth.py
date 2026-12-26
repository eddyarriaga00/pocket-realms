"""Detail on the southern wall of Elias's cottage. The doorstep stays clear."""
def rivet(x,y,z,r,h=gold):
    piece(mesh.primitive_ico_sphere_add,(x,y,z),(r,r*.48,r),h,subdivisions=1)

def diamond(x,y,z,w,h):
    box(x,y,z,w,.022,w,h,r=pi/4)

# A braced gable and a little leaded sun window above the lamp.
box(0,-1.782,2.374,5.39,.205,.148,oak)
box(0,-1.785,3.524,.171,.164,2.17,oak)
for s in (-1,1):
    box(s*1.3,-1.82,3.38,3.32,.202,.155,oak,r=s*.677)
    box(s*1.47,-1.825,2.856,.177,.205,1.12,oak,r=s*.64)
    box(s*.751,-1.792,3.14,.124,.185,1.46,oak)
    for x in (.72,1.9,2.48):rivet(s*x,-1.897,2.374,.048)
    box(s*1.54,-2.361,3.4,4,.058,.037,brass,r=s*.67)
    for j in range(6):
        x=.34+.436*j
        rivet(s*x,-2.391,4.604-.802*x,.035)
for w,y,c in [(.864,-1.915,oak),(.71,-1.937,brass),(.594,-1.961,'ffad33*')]:
    diamond(0,y,3.457,w,c)
for a in (0,pi/2,pi/4,-pi/4):
    box(0,-1.983,3.457,.037,.023,.882 if abs(a)!=pi/4 else .64,oak,r=a)
diamond(0,-2.01,3.457,.187,oak)
diamond(0,-2.038,3.457,.109,gold)

# Iron straps, brass bosses and twelve pale cuts in the doorpost.
for z in (.46,1.8):
    for x in (-.526,-.234,.234,.526):rivet(x,-1.945,z,.035)
for z in (.705,1.587):
    box(-.453,-1.872,z,.414,.052,.057,'49253a')
    diamond(-.247,-1.912,z,.089,brass)
    rivet(-.247,-1.943,z,.028)
for i in range(12):
    z=.608+.086*i
    box(.745,-1.862,z,.161 if i in (5,11) else .103,.015,.024,'49253a',r=-.073)
    box(.745,-1.871,z+.005,.147 if i in (5,11) else .097,.01,.009,gold,r=-.073)
for x in (-1.63,1.63):
    box(x,-1.866,2.124,1.31,.256,.086,brass)
    for sx in (-1,1):
        for sy in (-1,1):
            u=x+sx*.231
            v=1.5+sy*.249
            for a in (-.72,.72):
                slat=box(u,-1.859,v,.019,.018,.561,oak,r=a)
                if x>0:moving['EscapeSash'].add(slat)
        box(x+sx*.503,-1.847,1.5,.057,.085,1.15,brass)
        rivet(x+sx*.503,-1.9,1.97,.03)
    for i in range(5):
        box(x+.22*(i-2),-2.016,.849,.187,.093,.183,oak)
        rivet(x+.22*(i-2),-2.072,.842,.022)
    # Dried rowan and the last green leaves of the year.
    for i in range(7):
        u=x+(i-3)*.157
        box(u,-1.957,.976,.058,.066,.172,oak,r=sin(i*6.8)*.73)
        rivet(u,-1.997,1.016+.04*cos(i*5),.055,'bf2036')
for s in (-1,1):
    box(s*.756,-1.89,1.999,.207,.119,.119,brass)
    rivet(s*.756,-1.966,2,.05)
    box(s*.14,-2.34,2.413,.021,.021,.384,oak)

before=set(sc.objects)
box(-.352,-1.972,2.297,.021,.07,.167,brass)
cone(-.352,-1.98,2.174,.069,.12,gold,.51,10)
cone(-.352,-1.98,2.101,.099,.036,gold,.73,10)
rivet(-.352,-1.98,2.057,.037,brass)
moving['DoorBell']=set(sc.objects)-before
before=set(sc.objects)
box(0,-1.98,1.273,1.67,.139,.168,'995434',r=.082)
for s in (-1,1):
    box(.736*s,-2.023,1.273-.06*s,.123,.15,.258,'343242')
    rivet(.736*s,-2.112,1.273-.06*s,.041)
moving['StormBrace']=set(sc.objects)-before

# The bent shingle is replaced by the warm cedar patch when the pitch sets.
before=set(sc.objects)
for i in range(3):
    box(-1.548-.236*i,-2.308,3.407-.19*i,.332,.16,.156,'ba7243',r=-.671)
    rivet(-1.548-.236*i,-2.4,3.407-.19*i,.031)
moving['PitchPatch']=set(sc.objects)-before

# A thumb-sized sun and a question mark, traced through ash.
before=set(sc.objects)
u,v=-1.86,1.747
box(u,-1.879,v,.374,.015,.406,'403432')
for i in range(8):
    a=i*pi/4
    box(u-.05+.098*sin(a),-1.895,v+.098*cos(a),.014,.01,.061,'ffe3a8',r=a)
rivet(u-.05,-1.9,v,.057,'ffe3a8')
for x,z,r,h in [(.08,.076,.6,.054),(.115,.078,-.6,.049),(.116,.036,.69,.065),(.097,.001,0,.034)]:
    box(u+x,-1.894,v+z,.015,.011,h,'ffe3a8',r=r)
rivet(u+.097,-1.904,v-.056,.014,'ffe3a8')
moving['SootSun']=set(sc.objects)-before
