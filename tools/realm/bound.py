"""The first bound shade, based on the game's beast and slash plates.
Executed by keepers.py. Blender's -Y faces forward, with feet at Z zero.
"""
from mathutils import Vector
coal,black,fur,rim='10111b','090914','25273c','383953'
amethyst,facet,tip='3d3c62','646796','a299c5'

def shaft(a,bottom,r,r2,c,facets=8,smooth=True):
    va,vb=Vector(a),Vector(bottom)
    axis=vb-va
    piece=taper(*((va+vb)*.5),r,r,axis.length,c,r2/r,facets)
    piece.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    if smooth:
        for f in piece.data.polygons:f.use_smooth=len(f.vertices)==4
    return piece

def shard(a,d,r,shade):
    # Asymmetrical six-sided crystals with a bright bevel on one edge.
    start=Vector(a)
    direction=Vector(d)
    q=direction.to_track_quat('Z','Y')
    verts=[]
    for h,w in [(0,.56),(.61,1)]:
        for k in range(6):
            angle=(k+.15)*pi/3
            verts.append(start+direction*h+q@Vector((r*w*cos(angle),.68*r*w*sin(angle),0)))
    verts.append(start+direction)
    faces=[(k,(k+1)%6,6+(k+1)%6,6+k) for k in range(6)]
    faces.extend((6+k,6+(k+1)%6,12) for k in range(6))
    data=b.data.meshes.new('Glass')
    data.from_pydata(verts,[],faces)
    piece=b.data.objects.new('Obsidian',data)
    sc.collection.objects.link(piece)
    group.append(piece)
    for color in [coal,shade,facet,tip]:
        if color not in palette:
            paint=b.data.materials.new(color)
            paint.diffuse_color=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
            palette[color]=paint
        data.materials.append(palette[color])
    for f,i in zip(data.polygons,(1,1,0,0,1,2,2,1,1,0,2,3)):f.material_index=i

part('Withers',(0,0,.97))
egg(0,-.233,1.026,.412,.67,.473,coal)
egg(0,.251,.965,.316,.69,.324,black)
egg(0,.634,.989,.356,.37,.366,coal)
egg(0,-.59,1.119,.368,.474,.395,fur)
for j in range(10):
    u=j/9
    shard((.035*(-1)**j,-.61+1.35*u,1.33-.16*u),(.046*(-1)**j,.31,.56-.23*u+.085*sin(27*u)),.137-.038*u,amethyst)
for side in (-1,1):
    for row in range(3):
        for j in range(7-row):
            y=-.68+.211*j
            x=.165+.089*row+.061*cos(y*4+1)
            z=1.29-.127*row-.147*max(0,y)
            shard((x*side,y,z),((.139+.051*row)*side,.3+.052*row,.387-.153*row+.089*sin(j*2.7)),.129-.016*row,amethyst if j%3 else fur)
    for j in range(5):
        shaft((side*.202,-.62+.057*j,.972),(side*(.28+.019*j),-.51+.076*j,.606+.04*j),.095,0,fur if j%2 else coal,6)
part('Mask',(0,-.694,1.209))
egg(0,-.911,1.178,.367,.337,.332,coal)
egg(0,-1.114,1.094,.275,.223,.235,black)
egg(0,-1.284,1.034,.131,.185,.143,fur)
egg(0,-1.304,.905,.151,.126,.089,black)
for s in (-1,1):
    egg(.107*s,-1.225,.983,.137,.165,.132,coal)
    egg(.088*s,-1.355,.978,.107,.11,.087,fur)
    egg(.163*s,-1.23,1.18,.146,.077,.088,black,-s*.41)
    # Brow swept out to the temple, layered cheek fur below the socket.
    shaft((.037*s,-1.286,1.174),(.264*s,-1.18,1.322),.029,.087,coal)
    shaft((.205*s,-1.203,1.265),(.385*s,-.998,1.423),.092,.004,fur)
    for j in range(5):
        u=j/4
        shaft((s*(.183+.067*u),-1.197,1.117+.13*u),(s*(.343+.106*u),-1.066,.941+.267*u),.059,0,rim if j==2 else fur,6)
        shaft((s*(.035+.05*u),-1.144,1.242+.038*u),(s*(.097+.057*u),-1.035,1.473+.083*u),.062,0,fur if j%2 else coal,6)
    shaft((.276*s,-.927,1.307),(.465*s,-.735,1.52),.133,.009,black,6)
    for j in range(4):
        shaft((s*.261,-1.011,1.209-.05*j),(s*(.472-.036*j),-.864,.996-.07*j),.109,0,fur if j%2 else coal,6)
    for j in range(3):
        shaft((s*.131,-1.358,.983+j*.018),(s*(.434-.028*j),-1.278,.9+j*.078),.005,.001,'696478',5)
    shaft((s*.128,-1.377,.932),(s*.143,-1.404,.836),.029,0,'ddd5bc',7)
    # Thick swept horns with ridges, narrowing and hooking back inward.
    curve=[(.154,-.96,1.353,.129),(.237,-.938,1.546,.109),(.365,-.934,1.702,.088),
           (.515,-.915,1.833,.064),(.542,-.837,1.95,.047),(.489,-.745,2.103,.023),(.422,-.682,2.224,0)]
    for j,((x,y,z,r),(a,u,v,w)) in enumerate(zip(curve,curve[1:])):
        start=Vector((s*x,y,z));end=Vector((s*a,u,v))
        # Lap adjacent rings so there are no cracks at the bends.
        shaft(start.lerp(end,-.06),start.lerp(end,1.08 if w else 1),r,w,coal if j%2 else fur,10)
        if j<5:shaft(start,start.lerp(end,.19),r*1.08,r*.983,rim,10)
egg(0,-1.46,1.019,.108,.049,.062,black)
for s in (-1,1):
    egg(s*.046,-1.501,1.029,.021,.012,.011,rim,s*.39)
part('Embers',(0,-.694,1.209))
for s in (-1,1):
    egg(.165*s,-1.299,1.176,.09,.022,.025,'fb7912',-s*.46)
    egg(.164*s,-1.317,1.176,.036,.013,.023,'fff1a0',-s*.46)
    egg(.163*s,-1.329,1.178,.006,.006,.022,'301415')
# The legs articulate at the shoulders, hips and hocks.
for s in (-1,1):
    for front in (True,False):
        tag=('Fore' if front else 'Hind')+('L' if s<0 else 'R')
        x=s*(.316 if front else .258)
        y=-.479 if front else .602
        knee=y+(.1 if front else -.191)
        ankle=y+(.018 if front else .143)
        part(tag,(x,y,1.033))
        egg(x,y,.929,.182,.224,.311,fur)
        for k in range(3):
            shaft((x+.109*s,y-.031*k,.942-.046*k),(x+.174*s,y+.139,.65-.058*k),.062,.002,coal if k%2 else fur,6)
        shaft((x,y,.95),(x,knee,.595),.175,.119,coal,10)
        egg(x,knee,.618,.13,.129,.158,coal)
        if front:
            for j in range(3):
                shard((s*.416,y+.014,.793+j*.129),(s*.132,.322,.133+j*.022),.11,amethyst)
        part(tag+'Paw',(x,knee,.61))
        shaft((x,knee,.63),(x,ankle,.284),.125,.084,fur,10)
        shaft((x,ankle,.31),(x,y,.118),.096,.105,coal,9)
        egg(x,ankle,.288,.094,.093,.127,fur)
        egg(x,y-.037,.11,.139,.176,.099,coal)
        for j in range(-1,2):
            egg(x+.077*j,y-.153,.079,.052,.089,.059,fur)
            shaft((x+.077*j,y-.194,.08),(x+.088*j,y-.32+.033*abs(j),.019),.034,0,facet,7)
part('Tail',(0,.883,1.083))
curve=[(0,.835,1.088),(.03,1.19,1.16),(.171,1.497,1.098),(.386,1.703,.959),(.626,1.742,.986),(.842,1.667,1.219)]
for j,(p,q) in enumerate(zip(curve,curve[1:])):
    shaft(p,q,.097-.009*j,.09-.009*j,coal)
    egg(*q,.09-.009*j,.09-.009*j,.09-.009*j,coal)
shard(curve[-1],(.119,-.186,.31),.093,amethyst)
