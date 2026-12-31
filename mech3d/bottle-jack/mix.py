import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
sr=48000;DUR=49.7;n=int(DUR*sr);rng=np.random.default_rng(11)
v,vs=sf.read('/home/claude/saw/vo.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read('music.wav');mu=mu[:n] if len(mu)>=n else np.pad(mu,((0,n-len(mu)),(0,0)))
t=np.arange(n)/sr
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
s=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def click(at,g=.4):
    q=d(.04);put(bp(rng.standard_normal(len(q)),1500,7000)*np.exp(-q*180)+.4*np.sin(2*np.pi*2400*q)*np.exp(-q*120),at,g)
def thunk(at,g):
    q=d(.35);put(np.sin(2*np.pi*np.cumsum(70+140*np.exp(-q*28))/sr)*np.exp(-q*12)+bp(rng.standard_normal(len(q)),300,4000)*np.exp(-q*50)*.5,at,g)
def whoosh(at,g=.1):
    q=d(.4);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/.4)**2;put(x/np.max(np.abs(x)),at-.2,g)
def hiss(a,b,g):
    q=d(b-a);x=bp(rng.standard_normal(len(q)),900,4500)*np.clip(q/.15,0,1)*np.clip((b-a-q)/.2,0,1);put(x/np.max(np.abs(x)),a,g)
def squish(at,dur,g):
    q=d(dur);x=bp(rng.standard_normal(len(q)),250,1400)*np.sin(np.pi*q/dur);put(x/np.max(np.abs(x)),at,g)
# pump strokes: down half = squish of oil + click at bottom; up half = small click
CYC=[[-.18,.75,4],[2.3,.78,4],[9.9,.75,3],[20.95,1.5,3],[26.4,3.8,1],[31.9,2.0,1],[33.7,1.4,1],[35.3,.78,4]]
for t0,p,k in CYC:
    for i in range(k):
        a=t0+i*p
        if a>=0:squish(a,p/2,.12);click(a+p/2,.22);click(a+p,.12)
squish(38.7,.5,.12);click(39.2,.25);click(41.75,.15);click(40.0,.3)
hiss(42.8,46.4,.07)
thunk(13.3,.35);click(13.28,.5);thunk(46.1,.35);thunk(17.5,.2);whoosh(17.6,.12);whoosh(19.9,.16)
for c in[2.3,4.2,5.9,8.1,9.7,10.9,12.3,14.1,17.0,19.6,20.9,22.8,24.6,26.2,28.5,30.9,33.6,35.2,36.8,38.6,41.0,42.4,44.0,45.6,47.0]:whoosh(c,.07)
env=uniform_filter1d(np.abs(v),int(.06*sr));duck=1-.55*np.clip(env/.03,0,1);duck=uniform_filter1d(duck,int(.15*sr))
fade=np.clip(t/.4,0,1)*np.clip((DUR-t)/1.0,0,1)
m=mu.mean(1)*duck*fade
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2));mr=np.sqrt(np.mean(m**2))+1e-9
m*=vr/mr*10**(-19/20)
# keep sfx under voice
s*=.5*(1-.6*np.clip(env/.03,0,1))
out=v+m+s
out/=max(1,np.max(np.abs(out))/.95)
sf.write('mix.wav',np.stack([out,out],1),sr)
f=int(.02*sr);x=out[:int(15*sr)];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10%',round(np.percentile(db,10)-tot,1),'dB under overall')
