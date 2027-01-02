import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=33.55;n=int(DUR*sr);rng=np.random.default_rng(8);B=10.5
def F(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
v=np.zeros(n)
for f,a0,a1,at in(('ham/h.wav',0,99,0),('ham/a.wav',5.68,99,9.28),('ham/b.wav',0,99,B+3.6),('ham/d.wav',0,4.36,26.1),('ham/d.wav',8.15,99,30.5)):
    a,sr0=sf.read(f);a=resample_poly(a,sr,sr0)[int(a0*sr):int(min(a1,99)*sr)].copy();a/=np.sqrt(np.mean(a[np.abs(a)>.01]**2))/.1;k=240;a[:k]*=np.linspace(0,1,k);a[-k:]*=np.linspace(1,0,k);i=int(at*sr);a=a[:n-i];v[i:i+len(a)]+=a
v=F(v,80,'high');v+=.18*F(v,[2500,6500],'band');e=np.sqrt(np.convolve(v**2,np.ones(960)/960,'same'))+1e-5;v*=np.minimum(1,(.13/e))**.35;v/=np.abs(v).max()/.8
T=lambda d:np.arange(int(d*sr))/sr
S=np.zeros(n);M=np.zeros(n)
RAW=False
def mp(t):
    if RAW: return t
    for lo,hi,o in((3.42,22.5,3.6),(34.8,39.2,-8.7),(42.95,47,-12.45)):
        if lo-.2<=t<hi: return t+o
    return -1
def put(x,at,g,b=S):
    at=mp(at)
    if at<0 and not RAW: return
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
def ting(at,g,f=2900):t=T(.5);put(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,16),(1.52,.5,22),(2.31,.3,30))),at,g)
def rip(a,b,g):t=T(b-a);x=F(N(t),[1500,8000],'band')*(.35+.65*(rng.random(len(t)//400+1).repeat(400)[:len(t)]))*np.sin(np.pi*t/(b-a))**.4;put(x/np.abs(x).max(),a,g)
C=22.5;DD=34.8
RAW=True
clunk(.35,.8);clunk(1.3,.8);clunk(5.3,.75);clunk(5.72,.8);clunk(6.25,.95);creak(3.5,4.85,.16)
for c in(5.32,5.74,6.27):rip(c,c+.22,.13)
for c in(1.9,3.5,4.95,7.02):whoosh(c,.11)
for c in(.08,2.0,2.55,3.6,5.5):pop(c,.14)
RAW=False
pop(3.74,.14);pop(44.45,.14)
for c in(1.7,3.42,7.45,8.85,B,B+1.7,B+3.3,B+5.85,B+7.5,B+10.62,C,C+1.25,C+4.1,C+6.2,C+8.0,C+9.6,DD,DD+1.3,DD+2.65,39.2,42.0,44.35):whoosh(c,.11)
for c in(5.2,5.95,6.34,6.72,7.15,7.8,8.65,43.15,43.6,44.15):click(c,.6);ting(c,.1,1900)
slice_(B+.1,B+1.1,.05);slice_(B+1.85,B+2.85,.09);click(B+2.85,.5)
creak(B+4.6,B+5.6,.11);creak(B+6.15,B+7.45,.12);creak(B+7.8,B+10.3,.16);creak(B+10.6,B+11.1,.2);click(B+11.05,.5);ting(B+11.5,.3,2700);ting(B+11.7,.18,2300)
click(C+4.9,.7);ting(C+4.9,.35,2600);whoosh(C+6.75,.12)
for c,q in((C+7.22,.9),(C+10.55,1.0),(C+10.98,1.0),(C+11.42,1.15)):clunk(c,q);ting(c,.22,1700)
slice_(DD+1.3,DD+2.3,.12);creak(DD+2.65,DD+3.85,.22);click(DD+3.4,.5)
for p in(.1,1.97,4.72,5.8,7.95,9.1,B+.6,B+1.95,B+3.5,B+4.1,B+6.1,B+7.85,B+9.1,B+10.75,C+.3,C+1.5,C+3.0,C+4.95,C+6.5,C+8.15,C+10.0,C+11.44,DD+.05,DD+1.4,DD+2.7,DD+3.56,39.35,40.85,41.46,43.1,44.38,44.65):pop(p,.14)
# music: Groove Grove, Kevin MacLeod (incompetech.com), CC BY 4.0
import subprocess
M=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','4','-t',str(DUR),'-i','gg.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)[:n];M=np.pad(M,(0,n-len(M)))
t=np.arange(n)/sr;M*=np.clip(t/.15,0,1)*np.clip((DUR-t)/.8,0,1)
env=np.convolve(np.abs(v),np.ones(2880)/2880,'same');duck=1-.42*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(7200)/7200,'same')
rms=lambda x:np.sqrt(np.mean(x**2));vr=rms(v[np.abs(v)>.01])
M=M*duck;M*=vr/rms(M)*10**(-23/20)
S*=1-.35*np.clip(env/.03,0,1)
o=v+M+.5*S;o=np.tanh(o*.95);o*=.9/np.abs(o).max();sf.write('ham/mix.wav',np.stack([o,o],1),sr)
f=960;x=o[:15*sr];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);print('quiet10%',np.percentile(db,10)-20*np.log10(rms(x)))

print('music under voice',20*np.log10(vr/rms(M)))
