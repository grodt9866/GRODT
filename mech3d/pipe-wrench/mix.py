import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=47.0;n=int(DUR*sr);rng=np.random.default_rng(7)
v,vs=sf.read('/home/claude/saw/vot.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read('music.wav');mu=mu[:n] if len(mu)>=n else np.pad(mu,((0,n-len(mu)),(0,0)))
t=np.arange(n)/sr
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
s=np.zeros(n)
KN=__import__('json').load(open('knots.json'))
def inv(o):
    for (a,b),(c,d) in zip(KN,KN[1:]):
        if b<=o<d:
            return a if c-a<.01 else a+(o-b)/(d-b)*(c-a)
    return o-KN[-1][1]+KN[-1][0] if o>=KN[-1][1] else None
def put(x,at,g):
    at=inv(at)
    if at is None:return
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def bite(at,g=.4):  # teeth crunch into steel: short gritty burst + metallic ring
    q=d(.25);x=bp(rng.standard_normal(len(q)),1200,7000)*np.exp(-q*35)*(1+.6*np.sin(2*np.pi*55*q))+sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,a,k in[(1850,.3,30),(3300,.2,40)]);put(x/np.max(np.abs(x)),at,g)
def scrape(at,dur,g=.18):
    q=d(dur);x=bp(rng.standard_normal(len(q)),1500,6000)*(1+.5*np.sin(2*np.pi*23*q))*np.sin(np.pi*q/dur);put(x/np.max(np.abs(x)),at,g)
def tick(at,g=.18):
    q=d(.03);x=bp(rng.standard_normal(len(q)),2500,8000)*np.exp(-q*200);put(x/np.max(np.abs(x)),at,g)
def whoosh(at,g=.1):
    q=d(.4);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/.4)**2;put(x/np.max(np.abs(x)),at-.2,g)
def thunk(at,g):
    q=d(.3);put(np.sin(2*np.pi*np.cumsum(90+160*np.exp(-q*30))/sr)*np.exp(-q*14)+bp(rng.standard_normal(len(q)),800,6000)*np.exp(-q*60)*.5,at,g)
def creak(at,dur,g=.12):
    q=d(dur);f=180+60*q/dur;x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*bp(rng.standard_normal(len(q)),400,3000)*.5;x=bp(x,300,2500)*np.sin(np.pi*q/dur);put(x/np.max(np.abs(x)),at,g)
for a in [2.9,17.0,27.6,40.0,46.7]:bite(a,.38)
bite(29.6,.42);creak(24.7,4.2,.1)
scrape(3.55,.5,.12);scrape(4.8,.6,.16);scrape(6.15,1.0,.22);thunk(7.0,.2)
for k in np.arange(7.9,9.6,.13):tick(k,.12)
thunk(12.0,.26);tick(11.25,.2)
thunk(19.45,.3);whoosh(19.6,.2);thunk(39.8,.22)
scrape(23.7,.55,.12);scrape(31.6,1.8,.14);scrape(40.9,.7,.16);scrape(44.2,.5,.12);scrape(44.9,.55,.12)
for c in [4.5,6.1,7.8,9.3,10.85,12.9,15.12,16.5,18.35,19.4,20.53,22.3,24.5,27.4,29.05,31.45,34.13,36.9,39.07,40.95,42.5,44.77]:whoosh(c,.08)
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
