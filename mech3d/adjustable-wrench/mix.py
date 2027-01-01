import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=54.0;n=int(DUR*sr);rng=np.random.default_rng(7)
v,vs=sf.read('/home/claude/saw/vot.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read('music.wav');mu=mu[:n] if len(mu)>=n else np.pad(mu,((0,n-len(mu)),(0,0)))
t=np.arange(n)/sr
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
s=np.zeros(n)
KN=[[0.0,0],[4.056,4.053],[8.541,8.987],[13.079,13.551],[18.918,19.16],[22.214,22.324],[27.27,27.651],[30.635,30.973],[35.228,35.504],[40.599,40.438],[43.886,43.762],[50.188,50.054],[54.0,53.0]]
def fw(ti):
    for (a,b),(c,d) in zip(KN,KN[1:]):
        if ti<d: return a+(ti-b)/(d-b)*(c-a)
    return ti+.4
def put(x,at,g):
    at=fw(at);i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def tick(at,g=.18):
    q=d(.03);x=bp(rng.standard_normal(len(q)),2500,8000)*np.exp(-q*200);put(x/np.max(np.abs(x)),at,g)
def ratch(a,b,rate=.09,g=.1):  # worm knurl under a thumb: fine clicks
    for k in np.arange(a,b,rate):tick(k,g)
def whoosh(at,g=.1):
    q=d(.4);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/.4)**2;put(x/np.max(np.abs(x)),at-.2,g)
def thunk(at,g):
    q=d(.3);put(np.sin(2*np.pi*np.cumsum(90+160*np.exp(-q*30))/sr)*np.exp(-q*14)+bp(rng.standard_normal(len(q)),800,6000)*np.exp(-q*60)*.5,at,g)
def clank(at,g=.3):
    q=d(.5);x=sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,a,k in[(620,.5,9),(1480,.35,14),(2950,.2,22)])+bp(rng.standard_normal(len(q)),1500,7000)*np.exp(-q*70)*.4;put(x/np.max(np.abs(x)),at,g)
def scrape(at,dur,g=.18):
    q=d(dur);x=bp(rng.standard_normal(len(q)),1500,6000)*(1+.5*np.sin(2*np.pi*23*q))*np.sin(np.pi*q/dur);put(x/np.max(np.abs(x)),at,g)
ratch(.35,1.75);clank(1.92,.3);thunk(2.0,.22)
ratch(4.3,5.85,.08);scrape(6.6,.9,.2);clank(7.3,.3)
ratch(9.5,11.3);thunk(11.3,.2)
scrape(14.1,.6,.1)
thunk(19.9,.25);whoosh(20.2,.15)
ratch(28.0,29.9,.12);thunk(31.6,.3);clank(31.9,.18)
ratch(40.9,42.6);thunk(43.3,.2);scrape(44.75,1.15,.16);clank(45.95,.2)
scrape(46.8,.9,.16);thunk(47.7,.25);ratch(51.7,52.9)
for c in [1.9,3.95,6.05,7.6,8.95,9.95,11.0,13.5,16.2,19.1,22.3,24.6,27.6,30.9,33.2,35.5,37.9,40.4,43.7,44.55,46.5,49.8]:whoosh(c,.07)
env=np.convolve(np.abs(v),np.ones(int(.06*sr))/int(.06*sr),'same');duck=1-.55*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(int(.15*sr))/int(.15*sr),'same')
fade=np.clip(t/.3,0,1)*np.clip((DUR-t)/.8,0,1)
m=mu.mean(1)*duck*fade
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2));mr=np.sqrt(np.mean(m**2))+1e-9
m*=vr/mr*10**(-22/20)
out=v+m+s*.55
out/=max(1,np.max(np.abs(out))/.95)
sf.write('mix.wav',np.stack([out,out],1),sr)
f=int(.02*sr);x=out[:int(15*sr)];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10%',round(np.percentile(db,10)-tot,1),'dB under overall')
