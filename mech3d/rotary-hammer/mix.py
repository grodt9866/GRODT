import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
import sys
sr=48000;DUR=57.2;n=int(DUR*sr);rng=np.random.default_rng(7)
v,vs=sf.read('/home/claude/saw/vo.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read(sys.argv[1] if len(sys.argv)>1 else 'music.wav');mu=mu[:n] if len(mu)>=n else np.pad(mu,((0,n-len(mu)),(0,0)))
t=np.arange(n)/sr
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
s=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def thunk(at,g):
    q=d(.25);put(np.sin(2*np.pi*np.cumsum(90+160*np.exp(-q*30))/sr)*np.exp(-q*16)+bp(rng.standard_normal(len(q)),400,4500)*np.exp(-q*60)*.6,at,g)
def whoosh(at,g=.1,L=.4):
    q=d(L);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/L)**2;put(x/np.max(np.abs(x)),at-L/2,g)
def click(at,g=.3):
    q=d(.04);put(bp(rng.standard_normal(len(q)),1500,4800)*np.exp(-q*180),at,g)
# continuous: hammer rattle (mode 2), drill-only whine, hammer-drill buzz
def seg(a,b):return (t>=a)&(t<b)
env=lambda a,b:np.clip((t-a)/.08,0,1)*np.clip((b-t)/.08,0,1)
ham=np.zeros(n)
for a,b in[(0,2.75),(13.4,21.5),(22.7,27.0),(43.6,47.6),(54.8,DUR)]:ham+=env(a,b)*seg(a-.1,b+.1)
rat=bp(rng.standard_normal(n),300,4800)*(.55+.45*np.sign(np.sin(2*np.pi*68*t)))*ham
whine=(np.sin(2*np.pi*310*t)*.3+bp(rng.standard_normal(n),600,3000))*(env(2.75,8.2)*seg(2.6,8.3))
buzz=bp(rng.standard_normal(n),400,4500)*(.5+.5*np.sign(np.sin(2*np.pi*140*t)))*(env(52.3,54.8)*seg(52.2,54.9))+bp(rng.standard_normal(n),400,3000)*(.5+.5*np.sign(np.sin(2*np.pi*12*t)))*(env(49.1,52.3)*seg(49,52.4))*.6
cont=rat+whine*.7+buzz
cont=sosfilt(butter(4,[250,5000],'band',fs=sr,output='sos'),cont)
# slow-mo impacts (same phase function as main.js)
def slowU(tt):
    if tt<35.8:return (tt-30.3)*.42
    u0=(35.8-30.3)*.42
    if tt<40.6:return u0+(tt-35.8)*.22
    return None
prev=None
for tt in np.arange(30.3,40.6,.005):
    u=slowU(tt)
    if prev is not None and (prev%1)<.55<=(u%1):thunk(tt,.8)
    if prev is not None and (prev%1)<.3<=(u%1):whoosh(tt+.1,.12,.6)
    prev=u
thunk(29.2,.25);whoosh(29.1,.15)
for c in[1.0,1.95,2.75,3.8,6.3,8.2,10.3,11.5,13.4,15.6,18.4,21.4,22.8,25.3,27.1,30.3,32.86,34.45,35.8,37.4,39.0,40.65,43.6,46.4,47.7,49.1,50.7,52.3,54.85]:whoosh(c,.06)
for c in[2.7,3.3,10.4,10.8,11.6,13.3]:click(c,.25)
click(18.6,.4);thunk(18.65,.3);click(21.5,.3)
venv=uniform_filter1d(np.abs(v),int(.06*sr));vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2))
duck=1-.85*np.clip(venv/.02,0,1);duck=uniform_filter1d(duck,int(.12*sr))
cr=np.sqrt(np.mean(cont[np.abs(cont)>1e-6]**2))+1e-9
lvl=np.where(t<15,10**(-27/20),10**(-23/20))
cont=cont/cr*vr*lvl*duck
s*=.6*(1-.5*np.clip(venv/.03,0,1))
fade=np.clip(t/.4,0,1)*np.clip((DUR-t)/1.0,0,1)
mduck=1-.55*np.clip(venv/.03,0,1);mduck=uniform_filter1d(mduck,int(.15*sr))
m=mu.mean(1)*mduck*fade;mr=np.sqrt(np.mean(m**2))+1e-9;m*=vr/mr*10**(-21/20)
sf.write('fx.wav',s+cont,sr)
out=v+m+s+cont
out/=max(1,np.max(np.abs(out))/.95)
sf.write('mix.wav',np.stack([out,out],1),sr)
f=int(.02*sr);x=out[:int(15*sr)];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10%',round(np.percentile(db,10)-tot,1),'dB under overall')
