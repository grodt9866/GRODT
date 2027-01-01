import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=31.9;n=int(DUR*sr);rng=np.random.default_rng(8);B=15.35
def F(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
v=np.zeros(n)
for f,at in(('raw/a.wav',0),('raw/b.wav',B)):
    a,s=sf.read(f);a=resample_poly(a,sr,s);i=int(at*sr);a=a[:n-i];v[i:i+len(a)]+=a
v=F(v,80,'high');v+=.18*F(v,[2500,6500],'band');e=np.sqrt(np.convolve(v**2,np.ones(960)/960,'same'))+1e-5;v*=np.minimum(1,(.13/e))**.35;v/=np.abs(v).max()/.8
T=lambda d:np.arange(int(d*sr))/sr
S=np.zeros(n);M=np.zeros(n)
def put(x,at,g,b=S):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:b[i:j]+=g*x[:j-i]
N=lambda t:rng.standard_normal(len(t))
def clunk(at,g):t=T(.5);put(sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((142,1,20),(410,.5,24),(1870,.35,15),(3120,.22,20)))+F(N(t),[500,5000],'band')*np.exp(-t*80),at,g)
def whoosh(at,g,d=.34):t=T(d);x=F(N(t),[300,3200],'band')*np.sin(np.pi*t/d)**2;put(x/np.abs(x).max(),at-d/2,g)
def click(at,g):t=T(.06);put(F(N(t),[1800,8000],'band')*np.exp(-t*130)+.5*np.sin(2*np.pi*2600*t)*np.exp(-t*110),at,g)
def creak(a,b,g):t=T(b-a);x=F(N(t),[500,2600],'band')*(.55+.45*np.sign(np.sin(2*np.pi*34*t)))*np.sin(np.pi*t/(b-a))**.6;put(x/np.abs(x).max(),a,g)
def slice_(a,b,g):t=T(b-a);x=F(N(t),[2600,9000],'band')*np.sin(np.pi*t/(b-a))**.5*(1+.3*np.sin(2*np.pi*70*t));put(x/np.abs(x).max(),a,g)
def thud(at,g):t=T(.3);put(np.sin(2*np.pi*np.cumsum(85+150*np.exp(-t*30))/sr)*np.exp(-t*15)+.4*F(N(t),[700,5000],'band')*np.exp(-t*60),at,g)
def pop(at,g):t=T(.09);put(np.sin(2*np.pi*np.cumsum(420+700*t/.09)/sr)*np.exp(-t*38),at,g)
clunk(.42,.7);creak(1.0,2.2,.05)
for c in(2.6,4.35,7.0,9.0,10.02,12.42,13.9,15.1,16.65,19.45,20.75,22.25,B+9.05,B+10.75,B+13.5):whoosh(c,.12)
click(4.55,.5);whoosh(4.9,.22,.6);creak(5.5,6.65,.09);click(6.7,.6)
P=[[9.2,9.75,9.85,10.02],[11.0,12.05,12.3,12.4],[12.5,13.0,13.08,13.25],[13.3,13.8,13.88,14.05],[14.1,14.6,14.7,14.9],[16.75,17.6,17.68,17.84],[17.95,18.75,18.8,18.95],[19.0,19.8,20.08,20.3]]
for a,b,c,d in P:creak(a,b,.10);click(d,.35)
click(10.3,.5);slice_(16.75,17.6,.13);slice_(17.95,18.75,.13);slice_(B+8.05,B+8.75,.2);thud(B+9.0,.3)
for p in(7.15,9.2,12.55,14.25,15.4,17.0,20.98,22.5,23.5,24.35,B+10.75,B+11.95,B+13.55,B+14.8):pop(p,.16)
# music: Groove Grove, Kevin MacLeod (incompetech.com), CC BY 4.0
import subprocess
M=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','4','-t',str(DUR),'-i','gg.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)[:n];M=np.pad(M,(0,n-len(M)))
t=np.arange(n)/sr;M*=np.clip(t/.15,0,1)*np.clip((DUR-t)/.8,0,1)
env=np.convolve(np.abs(v),np.ones(2880)/2880,'same');duck=1-.42*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(7200)/7200,'same')
rms=lambda x:np.sqrt(np.mean(x**2));vr=rms(v[np.abs(v)>.01])
M=M*duck;M*=vr/rms(M)*10**(-23/20)
S*=1-.35*np.clip(env/.03,0,1)
o=v+M+.5*S;o=np.tanh(o*.95);o*=.9/np.abs(o).max();sf.write('mix.wav',np.stack([o,o],1),sr)
f=960;x=o[:15*sr];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);print('quiet10%',np.percentile(db,10)-20*np.log10(rms(x)))

print('music under voice',20*np.log10(vr/rms(M)))
