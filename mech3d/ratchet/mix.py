import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=54.6;n=int(DUR*sr);rng=np.random.default_rng(11)
v,vs=sf.read('/home/claude/rat/vot.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read('music.wav');mu=mu[:n] if len(mu)>=n else np.pad(mu,((0,n-len(mu)),(0,0)))
t=np.arange(n)/sr
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
s=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def click(at,g=.5):
    q=d(.05);x=bp(rng.standard_normal(len(q)),2500,9000)*np.exp(-q*160)*.8+sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,a,k in[(3150,.5,90),(4870,.35,120),(6900,.2,150)]);put(x,at,g)
def clank(at,g):
    q=d(.9);put(sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,a,k in[(520,.7,9),(1210,.5,12),(2050,.4,16),(3170,.25,22)])+bp(rng.standard_normal(len(q)),400,5000)*np.exp(-q*40)*.6,at,g)
def whoosh(at,g=.18):
    q=d(.4);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/.4)**2;put(x/np.max(np.abs(x)),at-.2,g)
def thunk(at,g):
    q=d(.3);put(np.sin(2*np.pi*np.cumsum(90+160*np.exp(-q*30))/sr)*np.exp(-q*14)+bp(rng.standard_normal(len(q)),800,6000)*np.exp(-q*60)*.5,at,g)
C=[c for c in json.load(open('/home/claude/saw/three/clk.json')) if c<53.5]
for c in C:click(c,.42)
clank(7.57,.35)   # plain wrench hits the pipe
thunk(9.28,.25)   # wrench drops back on the bolt
for c in[13.32,40.2]:click(c,.55);thunk(c+.05,.12)  # lever detent
thunk(19.4,.3);whoosh(19.6,.2);thunk(53.3,.3)  # cover off / on
for c in[1.9,4.0,6.34,8.45,10.7,13.97,17.9,20.86,22.9,24.7,26.66,29.35,31.85,35.35,38.74,43.44,46.35,49.59,52.5]:whoosh(c,.1)
for c in[2.2,43.9,48.05]:thunk(c,.08)
# voice chain is already processed (voice.py); duck the music under every word
env=np.convolve(np.abs(v),np.ones(int(.06*sr))/int(.06*sr),'same');duck=1-.55*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(int(.15*sr))/int(.15*sr),'same')
fade=np.clip(t/.4,0,1)*np.clip((DUR-t)/1.0,0,1)
m=mu.mean(1)*duck*fade
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2));mr=np.sqrt(np.mean(m**2))+1e-9
m*=vr/mr*10**(-19/20)   # music bed ~23 dB under the voice
out=v+m+s*.6
out/=max(1,np.max(np.abs(out))/.95)
sf.write('mix.wav',np.stack([out,out],1),sr)
# VOICE ALWAYS WINS check: first 15 s, quietest 10% of 20 ms frames vs overall
f=int(.02*sr);x=out[:int(15*sr)];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10%',round(np.percentile(db,10)-tot,1),'dB under overall');print('clicks',len(C))
