"""Aetheris square. Z up, local -Y faces the street. Pivots are in metres."""
slate,rock,cap='3e4153','757488','b1a796'
oak,beam,board='482938','77432f','995738'
brass,patina,roof='d5994f','346666','23394b'
wax,teal,ink='ffe1a0','58dec4','402a34'

def pillar(x,y,h):
    for z,w,d,c in [(.107,.38,.214,slate),(.246,.33,.07,cap),(.32,.28,.08,rock),(h/2+.17,.205,h-.34,oak)]:
        box(x,y,z,w,w,d,c)
    for z in (.41,h-.3,h-.09):
        box(x,y,z,.243,.243,.086,patina)
        box(x,y,z+.05,.25,.25,.021,brass)
    box(x,y-.105,h*.51,.113,.017,h-.98,beam)

def crown(x,y,z):
    taper(x,y,z,.145,.145,.09,brass,1,8)
    taper(x,y,z+.17,.144,.144,.29,roof,0,8)
    egg(x,y,z+.326,.045,.045,.051,gold)

part('Belfry',(0,0,0))
for s in (-1,1):
    pillar(s*.636,0,2.16)
    box(s*.46,0,1.97,.104,.14,.592,beam,s*.79)
    crown(s*.636,0,2.33)
    for y in (-.132,.132):
        box(s*.636,y,1.18,.089,.028,.089,brass,pi/4)
        egg(s*.636,y,2.06,.057,.047,.057,gold)
box(0,0,2.16,1.68,.292,.166,beam)
box(0,0,2.265,1.79,.36,.048,brass)
box(0,0,2.302,1.84,.398,.04,roof)
for s in (-1,1):
    box(s*.226,0,2.427,.54,.3,.091,patina,s*.44)
    box(0,s*.167,2.284,.235,.044,.235,brass,pi/4)
    box(0,s*.195,2.284,.169,.027,.169,teal,pi/4)
part('HollowBell',(0,0,2.08))
taper(0,0,1.92,.061,.061,.345,ink,1)
# Cast shoulder, graduated waist, flared sound bow and rolled lip.
for z,h,r,R,col in [(1.78,.09,.213,.129,gold),(1.68,.12,.29,.212,brass),
                    (1.6,.058,.31,.31,gold),(1.385,.394,.36,.292,'98603a'),
                    (1.218,.042,.373,.373,gold),(1.098,.204,.48,.352,brass),
                    (1.003,.055,.505,.505,gold),(.97,.027,.49,.49,ink)]:
    taper(0,0,z,r,r,h,col,R/r,24)
for j in range(12):
    a=j*pi/6
    o=box(.332*sin(a),-.332*cos(a),1.388,.095,.028,.095,patina,pi/4)
    o.rotation_euler.z=a
part('Clapper',(0,0,1.23))
taper(0,0,1.05,.026,.026,.39,ink,1)
egg(0,0,.866,.093,.093,.125,brass)

part('Vigil',(0,0,0))
for z,w,h,c in [(.075,1.02,.15,slate),(.169,.948,.048,cap),(.26,.802,.14,rock),(.35,.822,.047,brass),
                (.41,.492,.092,slate),(.692,.396,.48,rock),(.96,.476,.097,patina),(1.045,.578,.074,brass),(1.11,.557,.068,slate)]:
    taper(0,0,z,w,w,h,c,1,12)
for i in range(6):
    a=i*pi/3
    x,y=.681*sin(a),-.681*cos(a)
    taper(x,y,.492,.069,.069,.253,brass,1.29,8)
    taper(x,y,.68,.053,.053,.149,wax,1,8)
    taper(x,y,.767,.012,.012,.039,ink,1,6)
    # Six bronze fingers hold the empty space under the eclipse.
    x,y=.427*sin(a),-.427*cos(a)
    taper(x,y,1.224,.066,.066,.183,brass,.7,6)
    taper(x,y,1.373,.053,.053,.128,patina,0,6)
part('VigilLight',(0,0,.79))
egg(0,-.681,.823,.039,.039,.075,'fff1a5')
part('EclipseStone',(0,0,1.732))
for s in (-1,1):
    taper(0,0,1.732+s*.198,.289,.289,.396,teal if s==1 else patina,.001,6).rotation_euler.x=0 if s>0 else pi
taper(0,0,1.732,.303,.303,.042,gold,1,6)

part('Ascent',(0,0,0))
for s in (-1,1):
    for i in range(8):
        box(1.03*s,0,.147+i*.294,.365,.539,.286,rock if i%3 else slate)
    for h in (.125,2.27):
        box(s*1.03,0,h,.523,.663,.232,cap)
        box(s*1.03,0,h+.106,.536,.68,.043,brass)
    crown(s*1.03,0,2.461)
    for y in (-.28,.28):
        box(s*1.03,y,1.21,.138,.049,1.74,patina)
        for z in (.6,1.21,1.82):box(s*1.03,y*1.13,z,.113,.037,.113,gold,pi/4)
    for i in range(7):
        a=(i+.5)*pi/14
        box(s*1.029*cos(a),0,2.256+1.029*sin(a),.388,.535,.246,rock if i%2 else cap,-s*a)
box(0,0,3.237,.397,.625,.397,slate,pi/4)
for s in (-1,1):box(0,s*.32,3.237,.253,.051,.253,gold,pi/4)

part('Notices',(0,0,0))
for s in (-1,1):pillar(s*.79,0,2.02)
for i in range(6):box(0,0,.762+i*.203,1.45,.138,.2,board if i%2 else beam)
for h in (.617,1.95):box(0,0,h,1.81,.24,.096,oak)
for s in (-1,1):
    box(0,s*.177,2.074,2.04,.432,.067,roof).rotation_euler.x=-s*.416
    for i in range(5):
        x=(i-2)*.262
        z=1.411+.119*sin(i*4)
        box(x,s*.086,z,.232,.026,.56,'ecd0a1' if i%2 else 'f7dfa6',.043*cos(i))
        for j in range(4):box(x,s*.103,z+.144-.058*j,.162-.022*((i+j)%3),.011,.012,ink)
        egg(x,s*.114,z-.164,.042,.016,.046,red if i%2 else patina)
box(0,0,2.178,2.1,.078,.062,brass)
