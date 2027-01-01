import numpy as np,soundfile as sf,sys
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
sr=48000;DUR=58.4;n=int(DUR*sr);rng=np.random.default_rng(7)
v,vs=sf.read('vo.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read(sys.argv[1] if len(sys.argv)>1 else 'music.wav');mu=mu[:n] if len(mu)>=n else np.pad(mu,((0,n-len(mu)),(0,0)))
t=np.arange(n)/sr
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
s=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def whoosh(at,g=.06,L=.4):
    q=d(L);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/L)**2;put(x/np.max(np.abs(x)),at-L/2,g)
def click(at,g=.35):
    q=d(.05);x=bp(rng.standard_normal(len(q)),1800,5000)*np.exp(-q*160)+np.sin(2*np.pi*2400*q)*np.exp(-q*220)*.5;put(x,at,g)
def thunk(at,g=.3):
    q=d(.2);put(np.sin(2*np.pi*np.cumsum(120+200*np.exp(-q*30))/sr)*np.exp(-q*18),at,g)
spinI=[[0,1.1,14],[4.9,6.9,18],[14.6,15.2,10],[19.6,19.95,10],[20.2,20.55,10],[20.8,21.15,10],[21.4,21.62,10],[27.0,27.85,16],[35.2,41.9,4],[41.9,42.9,1.5],[55.2,56.2,12]]
slipI=[[1.1,1.85,7],[15.2,15.9,7],[18.6,19.4,7],[19.95,20.15,7],[20.55,20.75,7],[21.15,21.35,7],[21.62,21.9,7],[42.9,46.45,.55],[46.45,49.7,.55],[56.2,57.2,7]]
def sp(L,tt):
    for a,b,vv in L:
        if a<=tt<b:return vv*min(1,(tt-a)/.08)*min(1,(b-tt)/.08)
    return 0
# motor: running while spinning or slipping; pitch by load
mot=np.zeros(n);f=np.zeros(n)
for a,b,vv in spinI+slipI:
    m=(t>=a)&(t<b);env=np.clip((t-a)/.06,0,1)*np.clip((b-t)/.06,0,1);slow=vv<5 and a>35
    if slow: continue
    mot+=m*env;f+=m*(260 if vv>12 else 200)
ph=np.cumsum(np.maximum(f,1))/sr
motor=(np.sin(2*np.pi*ph)*.5+np.sin(4*np.pi*ph)*.25+bp(rng.standard_normal(n),500,3500)*.6)*mot
# slow-mo internal hum (35-49.7)
hum=np.sin(2*np.pi*70*t)*.4*((t>=35.2)&(t<49.7))*np.clip((t-35.2)/.5,0,1)*np.clip((49.7-t)/.5,0,1)
cont=sosfilt(butter(4,[250,5000],'band',fs=sr,output='sos'),motor+hum)
# clicks from the ring angle (same math as main.js)
NB=10;ra=0;prev=None
for i in range(int(DUR*200)):
    tt=i/200;p=(ra-np.pi/NB)*NB/(2*np.pi)+.5
    if prev is not None and np.floor(p)!=np.floor(prev):click(tt,.5 if 41<tt<50 else .35)
    prev=p;ra+=sp(slipI,tt)/200
for c in [1.9,4.5,6.9,9.6,13.6,14.5,15.96,18.6,21.75,23.2,26.8,29.1,31.7,33.9,35.2,38.2,41.5,43.3,45.2,46.45,49.7,52.2,54.3,55.6]:whoosh(c)
thunk(27.85,.35);whoosh(34.0,.12,.6);whoosh(54.4,.1,.6)
for c in [13.75,13.9,14.05,16.05,16.2,16.35,16.5,19.45,20.05,20.65,21.25,23.35,23.5,23.65,23.8,49.95,50.15,50.35,50.55,50.75]:click(c,.18)
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2));venv=uniform_filter1d(np.abs(v),int(.06*sr))
duck=uniform_filter1d(1-.85*np.clip(venv/.02,0,1),int(.12*sr))
cr=np.sqrt(np.mean(cont[np.abs(cont)>1e-6]**2))+1e-9
lvl=np.where(t<15,10**(-27/20),10**(-23/20));cont=cont/cr*vr*lvl*duck
s*=.6*(1-.5*np.clip(venv/.03,0,1))
fade=np.clip(t/.4,0,1)*np.clip((DUR-t)/1.0,0,1)
mduck=uniform_filter1d(1-.55*np.clip(venv/.03,0,1),int(.15*sr))
m=mu.mean(1)*mduck*fade;mr=np.sqrt(np.mean(m**2))+1e-9;m*=vr/mr*10**(-21/20)
out=v+m+s+cont;out/=max(1,np.max(np.abs(out))/.95)
sf.write('fx.wav',s+cont,sr)
sf.write('mix.wav',np.stack([out,out],1),sr)
fr=int(.02*sr);x=out[:int(15*sr)];F=x[:len(x)//fr*fr].reshape(-1,fr);db=20*np.log10(np.sqrt((F**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10%',round(np.percentile(db,10)-tot,1),'dB under overall')
