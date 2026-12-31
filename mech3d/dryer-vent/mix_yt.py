import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
sr=48000;DUR=41.86;n=int(DUR*sr);t=np.arange(n)/sr;rng=np.random.default_rng(5)
subprocess.run(['ffmpeg','-v','error','-y','-ss','2','-t',str(DUR),'-i','mus/Inspired.mp3','-ac','2','-ar',str(sr),'/tmp/mus.wav'],check=True)
mu,_=sf.read('/tmp/mus.wav');mu=mu[:n];mu=np.pad(mu,((0,n-len(mu)),(0,0)))
v,vsr=sf.read('../yt/vot.wav');v=resample_poly(v,2,1) if vsr==24000 else v;v=v[:n];v=np.pad(v,(0,n-len(v)))
env=uniform_filter1d(np.abs(v),int(.15*sr));duck=np.where(env>.01,.5,1.0);duck=uniform_filter1d(duck,int(.25*sr))
fade=np.clip(t/1.0,0,1)*np.clip((DUR-t)/1.2,0,1)
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def whoosh(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3000)*np.sin(np.pi*d/dur)**2,at,g)
def rumble(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),120,900)*np.sin(np.pi*d/dur),at,g)
def click(at,g,f=2500):
    d=np.arange(int(.05*sr))/sr;put(np.sin(2*np.pi*f*d)*np.exp(-d*120),at,g)
def zip_(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),1500,4800)*(1+.8*np.sign(np.sin(2*np.pi*38*d)))*np.sin(np.pi*d/dur),at,g)
def rip(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),900,4500)*(.6+.4*rng.random(len(d)))*np.minimum(1,(dur-d)/.1),at,g)
def flap(at,g):
    d=np.arange(int(.06*sr))/sr;put(bp(rng.standard_normal(len(d)),300,1800)*np.exp(-d*80),at,g)
whoosh(4.2,.8,.10)                    # strip back
rumble(11.9,.8,.10);click(12.15,.12,1800);rumble(17.0,.8,.09)
whoosh(17.05,.9,.12)                  # foil -> metal
zip_(21.75,.5,.05);zip_(24.4,.5,.04);rip(24.95,.55,.05)
whoosh(31.4,.9,.11)                   # long -> short
[flap(33.5+i*.19+rng.random()*.05,.05) for i in range(10)]
[flap(35.5+i*.21+rng.random()*.05,.035) for i in range(9)]
whoosh(40.3,1.3,.08)
s=sosfilt(butter(2,[250,5000],'band',fs=sr,output='sos'),s)
s*=np.where(env>.01,.55,1.0)
music=mu*.07*(duck*fade)[:,None]
o=music+(v+s)[:,None]
sf.write('premix_yt.wav',o/max(1,np.abs(o).max()/.95),sr)
