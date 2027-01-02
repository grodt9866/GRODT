import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=26.4;n=int(DUR*sr);rng=np.random.default_rng(8);B=10.5;RNG=1
def F(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
v=np.zeros(n)
for f,a0,a1,at in(('sdv/1.wav',0,99,0),('sdv/2.wav',0,99,7.6),('sdv/3.wav',0,99,15.55)):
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
def tap(at,g):clunk(at,g*.7);ting(at,g*.25,1500)
def rat(a,b,n,g):
    for q in np.linspace(a,b,n):click(q,g)
tap(.35,.9);tap(.92,.6);tap(3.42,1.0);tap(3.92,.7);tap(4.3,.7)
creak(0,.35,.06);creak(1.9,2.4,.07);creak(2.9,3.4,.09);creak(6.7,7.4,.08)
whoosh(1.1,.08);click(1.82,.4);whoosh(4.95,.1);whoosh(5.6,.07);click(6.42,.5)
for c in(2.45,4.5,7.5,9.25,11.15,13.45,15.45,16.5,18.0,19.2,20.35,21.6,23.15):whoosh(c,.11)
click(8.02,.9);ting(8.02,.3,2200)
for k in range(2):rat(8.3+.42*k+.22,8.3+.42*(k+1),4,.45)
rat(9.6,10.9,2,.3);rat(11.6,13.0,6,.75)
for k in range(4):rat(13.5+.42*k+.22,13.5+.42*(k+1),5,.5)
click(16.05,1.0);ting(16.05,.25,1800)
for k in range(3):rat(16.55+.42*k+.22,16.55+.42*(k+1),5,.5)
thud(18.45,.5);thud(18.7,.3);click(19.85,1.0);ting(19.85,.3,2000);click(20.25,1.0);ting(20.25,.3,2300);thud(20.98,.5);rat(21.25,21.45,3,.5)
click(22.37,1.1);ting(22.37,.45,2800);whoosh(22.8,.08)
for p in(.05,3.4,4.92,5.96,6.74,8.17,10.12,12.07,13.62,15.62,16.74,18.27,19.42,20.57,22.4,23.2,24.62):pop(p,.13)
# music: Daily Beetle, Kevin MacLeod (incompetech.com), CC BY 4.0
import subprocess
M=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','0','-t',str(DUR),'-i','db.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)[:n];M=np.pad(M,(0,n-len(M)))
t=np.arange(n)/sr;M*=np.clip(t/.15,0,1)*np.clip((DUR-t)/.8,0,1)
env=np.convolve(np.abs(v),np.ones(2880)/2880,'same');duck=1-.42*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(7200)/7200,'same')
rms=lambda x:np.sqrt(np.mean(x**2));vr=rms(v[np.abs(v)>.01])
M=M*duck;M*=vr/rms(M)*10**(-23/20)
S*=1-.35*np.clip(env/.03,0,1)
o=v+M+.5*S;o=np.tanh(o*.95);o*=.9/np.abs(o).max();sf.write('scr/mix.wav',np.stack([o,o],1),sr)
f=960;x=o[:15*sr];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);print('quiet10%',np.percentile(db,10)-20*np.log10(rms(x)))

print('music under voice',20*np.log10(vr/rms(M)))
