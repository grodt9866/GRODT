import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
sr=48000;DUR=42.6;n=int(DUR*sr);t=np.arange(n)/sr;rng=np.random.default_rng(11)
subprocess.run(['ffmpeg','-v','error','-y','-ss','4','-t',str(DUR),'-i','mus/Wallpaper.mp3','-ac','2','-ar',str(sr),'/tmp/mus.wav'],check=True)
mu,_=sf.read('/tmp/mus.wav');mu=mu[:n];mu=np.pad(mu,((0,n-len(mu)),(0,0)))
v,vsr=sf.read('../vot.wav');v=resample_poly(v,2,1) if vsr==24000 else v;v=v[:n];v=np.pad(v,(0,n-len(v)))
env=uniform_filter1d(np.abs(v),int(.15*sr));duck=np.where(env>.01,.5,1.0);duck=uniform_filter1d(duck,int(.25*sr))
fade=np.clip(t/1.0,0,1)*np.clip((DUR-t)/1.2,0,1)
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def whoosh(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3000)*np.sin(np.pi*d/dur)**2,at,g)
def rush(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),300,2500)*np.minimum(1,d/.3)*np.minimum(1,(dur-d)/.6)*(1+.3*np.sin(2*np.pi*7*d)),at,g)
def drip(at,g):
    d=np.arange(int(.08*sr))/sr;put(np.sin(2*np.pi*(700+1300*d/.08)*d)*np.exp(-d*60),at,g)
def gulp(at,g):
    d=np.arange(int(.18*sr))/sr;put(np.sin(2*np.pi*np.cumsum(120+260*d/.18)/sr)*np.sin(np.pi*d/.18),at,g)
def clink(at,g,f=1800):
    d=np.arange(int(.4*sr))/sr;put(sum(a*np.sin(2*np.pi*f*m*d)*np.exp(-d*kk) for m,a,kk in[(1,.6,14),(2.7,.35,20),(5.1,.2,30)]),at,g)
def hiss(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),2000,5000)*np.sin(np.pi*d/dur),at,g)
whoosh(8.95,.9,.14);[drip(10.8+rng.random()*1.2,.05) for i in range(12)]
rush(15.4,2.9,.07);[gulp(16.6+i*.22,.10) for i in range(5)]
clink(19.75,.06,1400);whoosh(20.0,1.2,.12);[drip(20.35+rng.random()*.8,.04) for i in range(8)]
rush(22.0,1.7,.06);hiss(22.0,1.8,.03)
[drip(27.6+i*.25,.02) for i in range(6)];whoosh(28.9,.8,.06)
rush(32.9,1.0,.06);[drip(32.9+rng.random()*1.0,.04) for i in range(10)]
s=sosfilt(butter(2,[250,5000],'band',fs=sr,output='sos'),s)
s*=np.where(env>.01,.55,1.0)
music=mu*.085*(duck*fade)[:,None]
o=music+(v+s)[:,None]
sf.write('premix.wav',o/max(1,np.abs(o).max()/.95),sr)
