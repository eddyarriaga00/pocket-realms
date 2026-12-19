"""The Lamp Is For Anyone Running. Four original cues for Pocket Realms.
Run with Python, numpy, scipy and imageio-ffmpeg. Cache the selected
VSCO CE recordings outside the game directory before rendering."""
from pathlib import Path
import numpy as np, scipy.signal as sig, scipy.io.wavfile as wav
import imageio_ffmpeg as ff, subprocess, warnings
warnings.filterwarnings('ignore',category=wav.WavFileWarning)
R=32000
import urllib.parse, sys
only=set(sys.argv[1:]) # name the cues to render; none renders everything
cache=Path.home()/".cache"/"pocket-realms-vsco"
cache.mkdir(exist_ok=True,parents=True)
dest=Path(__file__).resolve().parents[1]/'sounds/eclipse'
dest.mkdir(parents=True,exist_ok=True)
vsco='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/'
samples={'bd-.wav': 'VSCO 1 Percussion/drums/bass/bdrum3_mp_1.wav',
 'flA3.wav': 'Woodwinds/Flute/susNV/LDFlute_susNV_A3_v1_1.wav',
 'flA4.wav': 'Woodwinds/Flute/susNV/LDFlute_susNV_A4_v1_1.wav',
 'flC3.wav': 'Woodwinds/Flute/susNV/LDFlute_susNV_C3_v1_1.wav',
 'hnA2.wav': 'Brass/F Horn/sus/MOHorn_sus_A2_v1_1.wav',
 'hnC1.wav': 'Brass/F Horn/sus/MOHorn_sus_C1_v1_1.wav',
 'hnD2.wav': 'Brass/F Horn/sus/MOHorn_sus_D2_v1_1.wav',
 'hpA2.wav': 'Strings/Harp/KSHarp_A2_mf.wav',
 'hpA4.wav': 'Strings/Harp/KSHarp_A4_mf.wav',
 'hpB3.wav': 'Strings/Harp/KSHarp_B3_mf.wav',
 'hpC3.wav': 'Strings/Harp/KSHarp_C3_mf.wav',
 'hpC5.wav': 'Strings/Harp/KSHarp_C5_mf.wav',
 'spA2.wav': 'Strings/Cello Section/spic/spic_A2_v1_RR1.wav',
 'spB1.wav': 'Strings/Cello Section/spic/spic_B1_v1_RR1.wav',
 'spC1.wav': 'Strings/Cello Section/spic/spic_C1_v1_RR1.wav',
 'spG1.wav': 'Strings/Cello Section/spic/spic_G1_v1_RR1.wav',
 'vaA3.wav': 'Strings/Viola Section/susvib/ViolaEns_susvib_A3_v1_1.wav',
 'vaB2.wav': 'Strings/Viola Section/susvib/ViolaEns_susvib_B2_v1_1.wav',
 'vaC2.wav': 'Strings/Viola Section/susvib/ViolaEns_susvib_C2_v1_1.wav',
 'vcA2.wav': 'Strings/Cello Section/susvib/susvib_A2_v1_1.wav',
 'vcB1.wav': 'Strings/Cello Section/susvib/susvib_B1_v1_1.wav',
 'vcC1.wav': 'Strings/Cello Section/susvib/susvib_C1_v1_1.wav',
 'vcG1.wav': 'Strings/Cello Section/susvib/susvib_G1_v1_1.wav',
 'vnA3.wav': 'Strings/Violin Section/susVib/VlnEns_susVib_A3_v1.wav',
 'vnB2.wav': 'Strings/Violin Section/susVib/VlnEns_susVib_B2_v1.wav',
 'vnB4.wav': 'Strings/Violin Section/susVib/VlnEns_susVib_B4_v1.wav'}
bank={}
for filename,remote in sorted(samples.items()):
    path=cache/filename
    if not path.exists():
        data=subprocess.run(['curl','-sL','--fail',vsco+urllib.parse.quote(remote)],capture_output=True,check=True).stdout
        if not data.startswith(b'RIFF'):raise ValueError(remote)
        path.write_bytes(data)
    ident=path.stem[:2]
    pitch=path.stem[2:]
    note=0 if ident=='bd' else 12*(int(pitch[1])+(1 if ident=='hp' else 2))+'C D EF G A B'.index(pitch[0])
    rate,x=wav.read(path)
    x=x.astype(float)
    if x.ndim==2:x=x.mean(axis=1)
    x/=abs(x).max()
    start=max(0,np.where(abs(x)>.043)[0][0]-int(.017*rate))
    x=x[start:]
    x/=max(.04,np.sqrt(np.mean(x[:rate]**2)))
    bank.setdefault(ident,{})[note]=rate,x

def compose(title,beat,chords,melody):
    if only and title not in only:return
    rng=np.random.default_rng(745)
    N=round(48*beat*R)
    out=np.zeros((N,2))
    def play(id,n,b,d,v,pan=0,attack=.012):
        src=bank[id]
        base=min(src,key=lambda k:abs(k-n))
        r,s=src[base]
        ratio=r/R*2**((n-base)/12)
        y=np.interp(np.arange(0,min(len(s)-2,d*beat*R*ratio),ratio),np.arange(len(s)),s)
        t=np.arange(len(y))/R
        y*=np.sin(np.pi/2*np.minimum(1,t/attack))**2*np.sin(np.pi/2*np.minimum(1,t[::-1]/min(.65,d*beat*.37)))**2
        a=round((b*beat+rng.uniform(-.014,.014))*R)%N
        stereo=y[:,None]*np.sqrt([1-pan,1+pan])*v*rng.uniform(.94,1.06)
        k=min(len(y),N-a)
        out[a:a+k]+=stereo[:k]
        out[:len(y)-k]+=stereo[k:]
    for j,(lo,mid,hi,top) in enumerate(chords):
        b=j*3
        swell=[.68,.76,.78,.7,.81,.9,.91,.56,.72,.82,.95,1,.95,.79,.73,.57][j]
        play('vc',lo,b-.12,3.74,swell*.5,.16,.36)
        if title!='ashes' or j in (4,5,8,9,10,11,12,13):
            play('va',mid,b+.03,3.56,.27*swell,-.2,.35)
        if title=='breach':
            for t,k,w in [(0,lo,.72),(.5,lo,.33),(1,lo+12,.52),(1.5,lo,.69),(2,mid,.4),(2.5,lo+12,.4)]:
                if j in [3,7,15] and t>=1:break
                play('sp',k,b+t,.79,w*swell,.12)
            if j%2==0 or 8<=j<=13:play('bd',0,b,5,.95)
            if j in [1,5,10,12,13]:play('bd',0,b+1.5,3,.47)
            play('vn',top,b-.11,3.51,.33*swell,-.48,.36)
            if j%2==0:play('hn',lo+12,b,4,.55,.3,.2)
        elif title=='hearth':
            for k,n in enumerate([lo+12,mid,hi,top,hi,mid]):
                if j%4==3 and k>2:break
                play('hp',n,b+k*.5,3.6,[.46,.23,.34,.29,.2,.17][k],-.33)
            if j in [1,3,6,9,10,12,13]:play('vn',hi,b,3.6,.17,-.39,.52)
        elif title=='forest':
            play('hp',lo+12,b,4,.43,-.27)
            if j%4!=3:
                play('hp',hi,b+1.5,3,.24,-.27)
                play('hp',top,b+2,4,.25,-.32)
            if j in [0,4,8,10,12,14]:play('hn',mid,b-.2,5.1,.31,.31,.52)
            if j>=7:play('vn',hi,b,3.75,.29*swell,-.4,.53)
        elif title=='lamp':
            # one flame: a rocking harp in three, a horn under the turns of the phrase
            for k,n in enumerate([lo+12,hi,top,hi+12,top,hi]):
                if j%8==7 and k>3:break
                play('hp',n,b+k*.5,3.2,[.44,.22,.3,.34,.22,.18][k],-.3 if k%2 else .22)
            if j in [0,4,8,12]:play('hn',mid,b-.15,5.4,.24,.32,.6)
            if j>=8:play('vn',hi,b,3.8,.2*swell,-.42,.55)
        elif title=='title':
            # every road: a lone horn over a held cello, then the whole road answers
            if j<8 and j%2==0:play('hp',lo+24,b,4,.3,-.3)
            if j%2==0:play('hn',lo+12,b-.1,6.4,.34 if j<8 else .5,.3,.5)
            if j%4==0 or j>=8:play('bd',0,b,5,.5 if j<8 else .86)
            if j in (10,11):play('bd',0,b+1.5,3,.42)
            if j>=4:play('vn',top,b-.1,3.7,.2*swell,-.46,.5)
            if 8<=j<=13:
                play('vn',hi+12,b-.08,3.6,.27*swell,-.4,.42)
                for t,k,w in [(0,lo,.5),(1,lo+7,.3),(2,lo+12,.36)]:play('sp',k,b+t,.85,w*swell,.14)
        elif title=='wars':
            # sixty winters: a slow march, the drum on every bar, cellos walking under it
            for t,k,w in [(0,lo,.7),(1,lo+7,.4),(1.5,lo+12,.34),(2,lo+7,.46)]:
                if j in [7,15] and t>=1.5:break
                play('sp',k,b+t,.82,w*swell,.14)
            play('bd',0,b,5,.82 if j%2==0 else .5)
            if j>=4:play('bd',0,b+2,3,.3)
            if j%4==0:play('hn',lo+12,b,6,.5,.3,.3)
            if j>=8:play('vn',top,b-.1,3.6,.3*swell,-.46,.4)
        else:
            if j in (0,4,8,12):
                for t in [0,.78]:play('hp',74,b+t,4,.32 if t==0 else .21,-.36)
            if 7<=j<=13:play('vn',hi,b,3.85,.23*swell,-.38,.55)
    for id,b,n,d,v in melody:
        play(id,n,b,d,v,{'va':-.1,'fl':.16,'hn':.3,'hp':-.33,'vn':-.28,'vc':.14}[id],.005 if id=='hp' else min(.24,d*beat*.17))
    # Decorrelated late reflections. Fold the decay back under the first bar.
    for c in (0,1):
        t=np.arange(3*R)/R
        ir=rng.normal(size=t.shape)*np.exp(-2.23*t)*(t>.036)
        ir=sig.sosfilt(sig.butter(2,4100,fs=R,output='sos'),ir)
        wet=sig.fftconvolve(out[:,c],ir/np.linalg.norm(ir))
        wet[:len(wet)-N]+=wet[N:]
        out[:,c]+=.52*wet[:N]
    rms=np.mean(out**2)**.5
    out=.91*np.tanh(out/rms*dict(forest=.138,hearth=.13,breach=.175,ashes=.105,lamp=.128,wars=.16,title=.15)[title])
    print(title,round(N/R,1),round(20*np.log10(np.mean(out**2)**.5),2),flush=True)
    subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','112k',str(dest/(title+'.mp3'))],input=out.astype('<f4').tobytes(),check=True)

D=(38,45,53,64);B=(34,50,53,62);G=(43,50,58,65);F=(41,48,57,65);C=(36,48,55,64);A=(33,45,52,61);S=(33,45,55,62);E=(40,47,55,62)
def line(id,volume,events):
    return [(id,b,n,d,volume) for b,n,d in events]
compose('forest',.84,[D,D,B,G,D,F,C,S,B,F,G,D,E,G,S,A],
 line('hn',.51,[(.1,57,2.4),(2.5,62,3.5),(6,65,2.7),(9,62,3.1)])+
 line('fl',.34,[(13,69,1.6),(14.5,72,2.4),(17,69,1),(18,67,2.2),(20,64,1.5),(21.5,62,2)])+
 line('vn',.4,[(24,65,2.7),(26.5,69,2),(28.5,72,1.6),(30,70,3.3),(33,69,3.2),(36,67,2.6),(38.5,65,2),(40.5,62,3.7)])+
 line('hp',.32,[(43,69,3),(44,64,3),(45,61,3)]))
compose('hearth',.76,[F,C,D,B,F,G,C,C,B,F,G,D,B,G,S,A],
 line('fl',.39,[(.5,69,1.8),(2,72,2.4),(4.25,67,1),(5.25,64,1),(6,65,3.3),(9,62,2.3),(13,65,1.3),(14,69,1.2),(15,70,2.2),(17,69,1.2),(18,67,3.7)])+
 line('va',.51,[(22.5,57,1.7),(24,62,3.3),(27,65,2.4),(29,64,1.3),(30,62,2.2),(32,58,1.3),(33,57,2.8)])+
 line('fl',.33,[(36,65,1.5),(37.5,70,2.4),(39.5,69,1),(40.5,67,1.8),(42,64,2.9),(45,61,1.8)]))
compose('breach',.58,[D,D,(39,46,55,63),D,B,G,S,A,D,(39,46,55,67),G,D,B,G,A,A],
 line('hn',.63,[(.1,57,2.3),(2.5,62,3.7),(6,63,3),(9,62,2),(12,58,3.5),(15,55,2.7),(18,52,3.5),(21,57,2)])+
 line('vn',.54,[(23.5,69,1),(24.5,74,3.3),(27.5,75,2.7),(30,77,3.2),(33,76,1.6),(34.5,74,1.7),(36,70,2.3),(38,69,1.3),(39,67,3.3),(42,64,3),(45,61,1.6)]))
# One Flame: the keeper's rising fourth answered a third higher, then handed to the violas.
compose('lamp',.8,[F,C,D,B,F,C,G,C,B,F,D,G,B,C,F,F],
 line('fl',.38,[(.5,60,1.3),(1.5,65,3),(4.5,69,1.3),(5.5,67,1),(6.5,65,2.6),(9.5,62,1.3),(10.5,67,2.8),(13.5,65,1),(14.5,64,1),(15.5,64,3.2),(19,67,1.3),(20,72,3.3)])+
 line('va',.48,[(24,58,2.6),(26.5,60,1.2),(27.5,65,3.2),(31,62,1.4),(32.5,67,2.8),(35.5,65,2.3)])+
 line('fl',.34,[(36.5,70,1.3),(37.5,69,1.2),(38.5,65,2.4),(41,67,1),(42,69,2.4),(44.5,65,3)])+
 line('hp',.3,[(45,77,3),(46,72,3),(47,69,2)]))
# Sixty Winters: the same fourth, turned down and made to march.
compose('wars',.72,[D,D,B,B,G,G,A,A,D,F,C,S,B,G,A,A],
 line('hn',.6,[(.1,57,2.6),(3,62,3.8),(7,60,1.6),(8.5,58,3.6),(12.5,55,2.4),(15,58,2.6),(18,57,5)])+
 line('vc',.44,[(13,43,2.6),(21,45,2.6)])+
 line('vn',.5,[(24,69,2.6),(27,74,3.6),(31,72,1.6),(32.5,69,2.8),(35.5,65,1),(36.5,67,2.3),(39,65,2.7),(42,64,2.8),(45,61,2.6)])+
 line('fl',.26,[(30,76,2.6),(36,74,2.6),(42,76,2.6)]))
# Every Road: the title. The keeper's fourth alone, then with everyone who ever followed the light.
compose('title',.95,[D,D,B,B,G,G,A,A,D,F,C,G,B,G,S,A],
 line('hn',.6,[(.1,57,2.6),(3,62,5.2),(9,65,2.6),(12,64,1.4),(13.5,62,4.2)])+
 line('vc',.46,[(18,45,2.7),(21,49,2.8)])+
 line('vn',.52,[(24,69,2.6),(27,74,4.6),(33,77,2.7),(36,76,1.4),(37.5,74,3.3),(41,70,1.5),(42.5,69,2.6)])+
 line('fl',.27,[(30.5,77,2.4),(39.5,74,1.6)])+
 line('hp',.32,[(45,74,3),(46,69,3),(47,62,2)]))
compose('ashes',.96,[D,D,B,B,G,G,D,D,F,C,B,G,D,B,S,A],
 line('vc',.43,[(2,45,1.4),(3.5,50,3.2),(7,53,3.4),(10.5,50,2.1),(13,46,2.6),(16,45,1.8),(18,38,4.7)])+
 line('fl',.26,[(26,69,1.5),(27.5,67,3),(30.5,65,2.7),(33,62,3.6),(37,57,3.7)])+
 line('hp',.32,[(41,62,4),(42,57,4),(45,52,3)]))

if only and 'embers' not in only:raise SystemExit
# A seamless near-field fire bed, with irregular resin pops and little
# clusters of sparks. Independent from the music and controlled by Effects.
rng=np.random.default_rng(941)
N=12*R
def filtered(low,high):
    f=np.fft.rfftfreq(N,1/R)
    x=np.fft.irfft(np.fft.rfft(rng.normal(size=N))*np.exp(-(f/high)**4)*(1-np.exp(-(f/low)**4)))
    return x/np.std(x)
fire=(.068*filtered(70,350)+.012*filtered(600,4200))*(1+.17*filtered(.3,2))
for i in range(161):
    j=rng.integers(0,N)
    t=np.arange(2600)/R
    snap=np.exp(-t*rng.uniform(78,510))*rng.normal(size=len(t))
    fire[(np.arange(len(t))+j)%N]+=snap*rng.uniform(.03,.46)
subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a','64k',str(dest/'embers.mp3')],input=np.tanh(fire).astype('<f4').tobytes(),check=True)
