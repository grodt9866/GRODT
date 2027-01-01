import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=55.9;n=int(DUR*sr);rng=np.random.default_rng(8);B=15.35
def F(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
v=np.zeros(n)
for f,at in(('mb/a.wav',0),('mb/b.wav',B),('mb/c.wav',23.75),('mb/d.wav',39.55)):
    a,s=sf.read(f);a=a[:int(8.28*s)] if 'b.wav' in f else a;a=resample_poly(a,sr,s);i=int(at*sr);a=a[:n-i];v[i:i+len(a)]+=a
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
def ting(at,g,f=2900):t=T(.5);put(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,16),(1.52,.5,22),(2.31,.3,30))),at,g)
def rip(a,b,g):t=T(b-a);x=F(N(t),[1500,8000],'band')*(.35+.65*(rng.random(len(t)//400+1).repeat(400)[:len(t)]))*np.sin(np.pi*t/(b-a))**.4;put(x/np.abs(x).max(),a,g)
creak(.18,1.45,.16);thud(1.45,.2)
for c in(2.05,3.7,5.35,6.68,9.3,11.75,13.05,B,17.42,19.5,22.72,24.85,26.4,28.72,30.5,33.4,36.2,39.4,41.0,42.5,44.95,47.2,48.5,50.95):whoosh(c,.11)
for q,h in((3.95,.3),(4.22,.2),(4.7,.12),(51.2,.25),(51.7,.15),(52.2,.1)):ting(q,h,3300)
slice_(13.3,14.55,.07);click(14.5,.5);click(B+.3,.4)
creak(17.65,19.1,.1);creak(19.75,22.3,.17);click(22.3,.4);ting(22.78,.5,2500);ting(23.64,.3,2100);ting(23.74,.15,2300)
slice_(27.6,28.5,.1);rip(28.82,30.05,.22);thud(30.2,.2);creak(30.5,31.4,.05);slice_(36.9,37.2,.08);slice_(37.35,38.75,.16);click(43.1,.5);creak(43.6,44.5,.13);click(44.5,.4);ting(48.2,.25,2300);creak(48.65,50.3,.08);click(50.3,.6);ting(50.32,.2,2700)
for p in(2.2,4.0,6.8,7.84,9.6,11.95,13.2,B+1.0,17.6,20.1,22.8,25.0,25.35,25.52,25.69,25.86,26.5,27.4,28.85,30.35,31.5,33.55,34.7,36.35,37.4,38.3,39.55,41.1,42.55,43.8,45.0,47.3,48.6,50.05,51.1,53.23,53.9):pop(p,.14)
# music: Groove Grove, Kevin MacLeod (incompetech.com), CC BY 4.0
import subprocess
M=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','4','-t',str(DUR),'-i','wp.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)[:n];M=np.pad(M,(0,n-len(M)))
t=np.arange(n)/sr;M*=np.clip(t/.15,0,1)*np.clip((DUR-t)/.8,0,1)
env=np.convolve(np.abs(v),np.ones(2880)/2880,'same');duck=1-.42*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(7200)/7200,'same')
rms=lambda x:np.sqrt(np.mean(x**2));vr=rms(v[np.abs(v)>.01])
M=M*duck;M*=vr/rms(M)*10**(-23/20)
S*=1-.35*np.clip(env/.03,0,1)
o=v+M+.5*S;o=np.tanh(o*.95);o*=.9/np.abs(o).max();sf.write('mix.wav',np.stack([o,o],1),sr)
f=960;x=o[:15*sr];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);print('quiet10%',np.percentile(db,10)-20*np.log10(rms(x)))

print('music under voice',20*np.log10(vr/rms(M)))
