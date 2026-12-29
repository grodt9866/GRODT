import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt
sr=48000;DUR=45.0;n=int(DUR*sr);t=np.arange(n)/sr;rng=np.random.default_rng(11)
subprocess.run(['ffmpeg','-v','error','-y','-ss','12','-t',str(DUR),'-i','mus/Inspired.mp3','-ac','2','-ar',str(sr),'/tmp/mus.wav'],check=True)
mu,_=sf.read('/tmp/mus.wav');mu=mu[:n];mu=np.pad(mu,((0,n-len(mu)),(0,0)))
v,vsr=sf.read('vot.wav');from scipy.signal import resample_poly;v=resample_poly(v,sr//24000*1,1) if vsr==24000 else v;v=resample_poly(v,2,1) if False else v
v=v[:n];v=np.pad(v,(0,n-len(v)))
# duck music under the voice
env=np.abs(v);k=int(.15*sr);ma=lambda x,k:(lambda c:np.concatenate([(c[k:]-c[:-k])/k,np.zeros(k)]))(np.concatenate([[0],np.cumsum(x)]))[:len(x)]
env=ma(env,k);duck=np.where(env>.01,.55,1.0);duck=ma(duck,int(.25*sr))
fade=np.clip(t/1.0,0,1)*np.clip((DUR-t)/1.2,0,1)
music=mu*(10**(-24/20)/max(1e-6,np.sqrt(np.mean(mu**2)))*np.sqrt(np.mean(v[v!=0]**2)) if False else 1)
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def creak(at,dur,g,f0=110):
    d=np.arange(int(dur*sr))/sr;ph=np.cumsum(f0*(1+.25*np.sin(2*np.pi*3*d))+rng.standard_normal(len(d))*30)/sr
    put(bp(np.sign(np.sin(2*np.pi*ph))*(rng.random(len(d))>.3),300,2500)*np.minimum(1,d/.1)*np.exp(-d*1.2),at,g)
def whoosh(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3000)*np.sin(np.pi*d/dur)**2,at,g)
def clink(at,g,f=1800):
    d=np.arange(int(.4*sr))/sr;put(sum(a*np.sin(2*np.pi*f*m*d)*np.exp(-d*kk) for m,a,kk in[(1,.6,14),(2.7,.35,20),(5.1,.2,30)]),at,g)
def thud(at,g):
    d=np.arange(int(.5*sr))/sr;put(np.sin(2*np.pi*np.cumsum(50+80*np.exp(-d*22))/sr)*np.exp(-d*8),at,g)
def knock(at,g):
    d=np.arange(int(.15*sr))/sr;put(bp(rng.standard_normal(len(d)),250,1800)*np.exp(-d*40)+.6*np.sin(2*np.pi*180*d)*np.exp(-d*30),at,g)
def drip(at,g):
    d=np.arange(int(.08*sr))/sr;put(np.sin(2*np.pi*(900+1400*d/.08)*d)*np.exp(-d*60),at,g)
creak(0.0,2.5,.12);thud(.45,.18);thud(1.2,.25);creak(44.2,.8,.08)
whoosh(7.6,1.2,.18);[knock(7.9+i*.07,.06) for i in range(8)]
for i in range(26):drip(11.4+rng.random()*4.6,.05)
whoosh(16.4,.9,.15);clink(18.6,.12,1500);for_=[drip(19.4+rng.random()*2,.05) for i in range(14)]
creak(22.0,2.0,.10,85);clink(24.4,.05,900)
for i in range(8):clink(25.35+i*.12,.06,2400);knock(25.4+i*.12,.05)
whoosh(34.3,1.0,.12);thud(35.3,.2);thud(36.55,.3);knock(36.6,.1)
for i in range(5):clink(37.55+i*.08,.08,2100)
for i in range(14):knock(40.4+i*.07,.06)
music=mu*.09*(duck*fade)[:,None]
o=music+(v+s*.6)[:,None]
sf.write('premix.wav',o/max(1,np.abs(o).max()/.95),sr)
