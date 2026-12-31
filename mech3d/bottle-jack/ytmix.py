import os,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
os.chdir('/home/claude/saw/three')
src=open('mix.py').read();src=src[:src.index('out=v+m+s')]
G={};exec(src,G);S=G['s'];sr=48000;os.chdir('/home/claude/saw/yt')
v,vs=sf.read('ytvo.wav');v=resample_poly(v,sr,vs);n=len(v);t=np.arange(n)/sr;D=n/sr
s=np.zeros(n)
def seg(a,b,at):
    i=int(a*sr);j=int(b*sr);k=int(at*sr);L=min(j-i,n-k);s[k:k+L]+=S[i:i+L]
seg(68/30,12.2,3.9);seg(17.5,49.7,27.1333)
rng=np.random.default_rng(5)
from scipy.signal import butter,sosfilt
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
d=lambda q:np.arange(int(q*sr))/sr
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def whoosh(at,g=.05):
    q=d(.4);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/.4)**2;put(x/np.max(np.abs(x)),at-.2,g)
def thunk(at,g):
    q=d(.35);put(np.sin(2*np.pi*np.cumsum(70+140*np.exp(-q*28))/sr)*np.exp(-q*12)+bp(rng.standard_normal(len(q)),300,4000)*np.exp(-q*50)*.5,at,g)
B0=13.8333
for c in [3.9,B0,B0+2.0,B0+9.8,27.1333]:whoosh(c)
thunk(B0+6.8,.2)
mu,_=sf.read('ytmusic.wav');mu=mu[:n].mean(1)
env=uniform_filter1d(np.abs(v),int(.06*sr));duck=1-.55*np.clip(env/.03,0,1);duck=uniform_filter1d(duck,int(.15*sr))
fade=np.clip(t/.4,0,1)*np.clip((D-t)/1.0,0,1)
m=mu*duck*fade
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2));mr=np.sqrt(np.mean(m**2))+1e-9
m*=vr/mr*10**(-19/20)
out=v+m+s;out/=max(1,np.max(np.abs(out))/.95)
sf.write('ytmix.wav',np.stack([out,out],1),sr);print('dur',D)
