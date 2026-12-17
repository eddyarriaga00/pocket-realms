"""Generate tileable game materials. Run uv run --with numpy --with pillow tools/realm/surfaces.py"""
import numpy as np
from pathlib import Path
from PIL import Image

out=Path(__file__).resolve().parents[2]/'textures'/'eclipse'
out.mkdir(exist_ok=True)
N=256
rng=np.random.default_rng(1318)
y,x=np.mgrid[:N,:N]/N
def value(w,h):
    grid=rng.normal(size=(h,w))
    i,j=(x*w).astype(int),(y*h).astype(int)
    a,b=x*w-i,y*h-j
    a,b=a*a*(3-2*a),b*b*(3-2*b)
    def scan(k):return (1-a)*grid[k,i]+a*grid[k,(i+1)%w]
    return scan(j)*(1-b)+scan((j+1)%h)*b
fine=value(128,128)
cloud=sum(value(k,k)/k**.45 for k in (4,8,16,32,64))
def bake(name,height,tint,grain=5):
    light=np.roll(height,1,0)+np.roll(height,1,1)-2*height
    shade=height+light*.56+grain*fine
    rgb=np.stack([shade*v for v in tint],axis=2)
    Image.fromarray(rgb.clip(0,255).astype('uint8')).save(out/(name+'.webp'),quality=89)
def blocks(rows,cols,roof=False):
    u=x*cols+.017*cloud
    v=y*rows+.022*cloud
    row=np.floor(v).astype(int)
    u+=.5*(row%2)
    cell=rng.normal(size=(rows,cols))[row%rows,np.floor(u).astype(int)%cols]
    a,b=abs(u%1-.5)*2,abs(v%1-.5)*2
    if roof:
        b=abs((v%1-.5)*2-.18*(1-a*a))
    d=1-(a**6+b**6)**(1/6)
    seam=np.clip((.11-d)*10,0,1)
    return 210+cell*13+12*cloud-86*seam+((v%1-.5)*52 if roof else 0)
bake('slate',blocks(8,6,True),(.92,.98,1))
bake('ashlar',blocks(8,4),(1,.985,.93))
bake('lime',218+14*cloud+7*value(48,48),(1,.98,.945))
# Saw cuts and warped growth rings, with darker knots.
v=y*21+.9*value(3,6)+.24*value(7,18)
rings=np.sin(v*2*np.pi)
bake('oak',192+16*value(7,88)+18*rings-34*np.maximum(0,rings)**8,(1,.94,.87))
# A slab is repeated on each paver with an irregular bevel and mineral veins.
edge=np.maximum(abs(x-.5),abs(y-.5))*2+.028*cloud
seam=np.clip((edge-.86)*10,0,1)
veins=np.clip(1-abs(value(5,6)+cloud*.27)*18,0,1)
bake('flags',211+21*cloud-56*seam-33*veins+12*value(68,68),(1,.99,.98),11)
bake('lichen',197+23*cloud-70*seam-32*veins+8*value(86,86),(1,1,.87),10)
