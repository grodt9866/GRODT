import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=25.5;n=int(DUR*sr);rng=np.random.default_rng(23)
def F(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
v=np.zeros(n)
for f,at in(('w1.wav',0),('w2.wav',7.2)):
    a,sr0=sf.read(f);a=resample_poly(a,sr,sr0);a/=np.sqrt(np.mean(a[np.abs(a)>.01]**2))/.1;k=240;a[:k]*=np.linspace(0,1,k);a[-k:]*=np.linspace(1,0,k);i=int(at*sr);a=a[:n-i];v[i:i+len(a)]+=a
v=F(v,80,'high');v+=.18*F(v,[2500,6500],'band');e=np.sqrt(np.convolve(v**2,np.ones(960)/960,'same'))+1e-5;v*=np.minimum(1,(.13/e))**.35;v/=np.abs(v).max()/.8
T=lambda d:np.arange(int(d*sr))/sr;N=lambda t:rng.standard_normal(len(t))
S=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:S[i:j]+=g*x[:j-i]
def whoosh(at,g,d=.34):t=T(d);x=F(N(t),[300,3200],'band')*np.sin(np.pi*t/d)**2;put(x/np.abs(x).max(),at-d/2,g)
def click(at,g):t=T(.06);put(F(N(t),[1800,8000],'band')*np.exp(-t*130)+.5*np.sin(2*np.pi*2600*t)*np.exp(-t*110),at,g)
def clang(at,g):t=T(.5);put((np.sin(2*np.pi*1350*t)+.6*np.sin(2*np.pi*2210*t)+.4*np.sin(2*np.pi*3480*t))*np.exp(-t*9)+F(N(t),[800,6000],'band')*np.exp(-t*60),at,g)
def clack(at,g):t=T(.12);put(F(N(t),[600,4000],'band')*np.exp(-t*60)+.6*np.sin(2*np.pi*700*t)*np.exp(-t*50),at,g)
def roll(a,b,g):t=T(b-a);x=F(N(t),[200,1500],'band')*(.6+.4*np.sin(2*np.pi*9*t))*np.clip((b-a-t)/.4,0,1);put(x/np.abs(x).max(),a,g)
def rat(a,b,g):
    for q in np.arange(a,b,.09):click(q,g)
for q in(1.2,2.75):clang(q,.35)
roll(2.9,4.7,.22);rat(5.0,6.4,.18);clack(7.95,1.0);click(7.97,.8);click(8.9,.7);click(14.6,.7);rat(11.1,12.7,.25)
for c in(2.9,4.8,7.2,8.9,10.9,12.9,14.6,18.0,21.0):whoosh(c,.1)
# music: Funkorama, Kevin MacLeod (incompetech.com), CC BY 4.0
M=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','0','-t',str(DUR),'-i','funk.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)[:n];M=np.pad(M,(0,n-len(M)))
t=np.arange(n)/sr;M*=np.clip(t/.15,0,1)*np.clip((DUR-t)/.8,0,1);M=F(M,120,'high')
env=np.convolve(np.abs(v),np.ones(2880)/2880,'same');duck=1-.42*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(7200)/7200,'same')
rms=lambda x:np.sqrt(np.mean(x**2));vr=rms(v[np.abs(v)>.01])
M=M*duck;M*=vr/rms(M)*10**(-23/20)
S*=1-.35*np.clip(env/.03,0,1)
o=v+M+.8*S;o=np.tanh(o*.95);o*=.9/np.abs(o).max();sf.write('mixw.wav',np.stack([o,o],1),sr)
print('music under voice dB',20*np.log10(vr/rms(M)))
