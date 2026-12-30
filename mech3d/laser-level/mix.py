import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=54.1;n=int(DUR*sr);rng=np.random.default_rng(11)
v,vs=sf.read('/home/claude/las/vot.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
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
def beep(at,g=.18,f=3000,l=.12):
    q=d(l);put(np.sin(2*np.pi*f*q)*np.clip(q/.005,0,1)*np.clip((l-q)/.01,0,1),at,g)
for a,b in[(10.7,11.7),(15.5,16.3),(18.9,19.7),(26.2,27.1),(27.4,28.4)]:
    for c in np.arange(a,b,.09):click(c,.16)
beep(12.07,.15,1800,.08);beep(12.17,.15,2400,.1)
for k in range(66,80):
    tt=k*.25
    if k%2==1 and 16.25<tt<19.6:beep(tt,.16)
for b in[29.5,35.95]:thunk(b,.4)
thunk(21.45,.25);whoosh(21.7,.15);thunk(50.8,.25);whoosh(50.2,.12)
for c in[45.85,50.55]:click(c,.6);thunk(c+.02,.1)
for c in[2.35,4.55,7.1,10.4,12.75,15.2,17.45,19.85,23.0,25.6,27.3,29.3,31.75,34.3,36.0,38.2,40.85,43.1,45.5,47.0,48.6,50.95]:whoosh(c,.08)
env=np.convolve(np.abs(v),np.ones(int(.06*sr))/int(.06*sr),'same');duck=1-.55*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(int(.15*sr))/int(.15*sr),'same')
fade=np.clip(t/.4,0,1)*np.clip((DUR-t)/1.0,0,1)
m=mu.mean(1)*duck*fade
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2));mr=np.sqrt(np.mean(m**2))+1e-9
m*=vr/mr*10**(-21/20)
out=v+m+s*.6
out/=max(1,np.max(np.abs(out))/.95)
sf.write('mix.wav',np.stack([out,out],1),sr)
f=int(.02*sr);x=out[:int(15*sr)];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10%',round(np.percentile(db,10)-tot,1),'dB under overall')
