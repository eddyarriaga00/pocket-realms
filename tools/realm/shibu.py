"""Adult Shibu in bind space. Preserve the shared apprentice and keeper head."""
def shibu_face(point):
    x,y,h=point
    z=-y
    a=abs(x)
    front=ease((z-.031)/.079)
    face=ease((h-1.705)/.05)
    jaw=1-ease((h-1.764)/.123)
    orbit=bell((a-.061)/.042,(h-1.938)/.028)*front
    cheek=bell((a-.082)/.055,(h-1.877)/.046)*front
    nose=bell(x/.027,(h-1.892)/.053)*front
    tip=bell(x/.024,(h-1.875)/.021)*ease((z-.151)/.043)
    lip=bell(x/.048,(h-1.813)/.026)*front
    angle=bell((a-.088)/.051,(h-1.802)/.044)
    # Lift the long lower third, retaining a distinct chin pad and a
    # continuous underside from the mental crease to the throat.
    height=h+front*face*(.067*min(.18,max(0,1.938-h))-.003*jaw)
    # Leave space between the nose and the resting lip. Support the
    # mouth corners and shape the underside of the nasal tip.
    corner=bell((a-.044)/.014,(h-1.818)/.026)*front
    height+=.001*corner-.009*lip-.008*tip+.001*orbit
    height-=.004*jaw*face*front
    # Widen the jaw angle behind the mouth. Leave the ears and hairline
    # seated while the cheekbone turns into the temple.
    width=1-.028*orbit+.022*cheek+.062*angle+.026*jaw*face
    width+=.148*(1-ease((h-1.708)/.079))
    width-=.18*nose+.042*jaw*front*face
    width+=.036*lip
    depth=z+.005*orbit+.004*cheek+.003*lip
    depth+=.008*nose-.006*tip-.008*jaw*front*face
    # A flatter glabella and a shallow break beneath the lower lip.
    depth+=.004*bell(x/.045,(h-1.953)/.019)*front
    depth-=.003*bell(x/.039,(h-1.789)/.011)*front
    depth+=.009*(1-ease((h-1.715)/.078))
    return x*width,-depth,height

# Zero outfit mask and owner 9 reserve a replacement surface. Older clients
# skip it. Both versions retain the same atlas, facial loops and bone weights.
adult_head={}
for old in groups['Face']:
    assert panel[old]==34
    adult_head[old]=len(points)
    points.append(shibu_face(points[old]))
    rig.append(rig[old])
    uv.append(uv[old])
    layers.append(COMMON)
    story_switch[len(panel)]=9
    panel.append(2)
loops.extend([tuple(adult_head[v] for v in face) for face in loops if face[0] in adult_head])
groups['Shibu adult']=list(adult_head.values())
