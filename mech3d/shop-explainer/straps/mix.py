import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=25.0;n=int(DUR*sr);rng=np.random.default_rng(11)
def F(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
v=np.zeros(n)
for f,at in(('1c.wav',0),('2.wav',7.5),('3n.wav',16.3)):
    a,sr0=sf.read(f);a=resample_poly(a,sr,sr0);a/=np.sqrt(np.mean(a[np.abs(a)>.01]**2))/.1;k=240;a[:k]*=np.linspace(0,1,k);a[-k:]*=np.linspace(1,0,k);i=int(at*sr);a=a[:n-i]
    if f=='2.wav':a=a[:int((16.25-7.5)*sr)];a[-480:]*=np.linspace(1,0,480)
    v[i:i+len(a)]+=a
i0=int(7.5*sr);i1=int(10.85*sr);v[i0:i1]*=0
a,sr0=sf.read('2a.wav');a=resample_poly(a,sr,sr0);a/=np.sqrt(np.mean(a[np.abs(a)>.01]**2))/.1;a[-240:]*=np.linspace(1,0,240);a=a[:i1-i0];v[i0:i0+len(a)]+=a
v=F(v,80,'high');v+=.18*F(v,[2500,6500],'band');e=np.sqrt(np.convolve(v**2,np.ones(960)/960,'same'))+1e-5;v*=np.minimum(1,(.13/e))**.35;v/=np.abs(v).max()/.8
T=lambda d:np.arange(int(d*sr))/sr;N=lambda t:rng.standard_normal(len(t))
S=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:S[i:j]+=g*x[:j-i]
def whoosh(at,g,d=.34):t=T(d);x=F(N(t),[300,3200],'band')*np.sin(np.pi*t/d)**2;put(x/np.abs(x).max(),at-d/2,g)
def click(at,g):t=T(.06);put(F(N(t),[1800,8000],'band')*np.exp(-t*130)+.5*np.sin(2*np.pi*2600*t)*np.exp(-t*110),at,g)
def clack(at,g):t=T(.12);put(F(N(t),[600,4000],'band')*np.exp(-t*60)+.6*np.sin(2*np.pi*900*t)*np.exp(-t*50),at,g)
def pop(at,g):t=T(.09);put(np.sin(2*np.pi*np.cumsum(420+700*t/.09)/sr)*np.exp(-t*38),at,g)
def zipper(a,b,g):t=T(b-a);x=F(N(t),[1200,6000],'band')*(.5+.5*np.sign(np.sin(2*np.pi*55*t)))*np.sin(np.pi*t/(b-a))**.5;put(x/np.abs(x).max(),a,g)
def wind(a,b,g):t=T(b-a);x=F(N(t),[150,900],'band')*(.6+.4*np.sin(2*np.pi*.7*t))*np.clip(t/.3,0,1)*np.clip((b-a-t)/.3,0,1);put(x/np.abs(x).max(),a,g)
def flap(at,g):t=T(.08);put(F(N(t),[400,3000],'band')*np.exp(-t*70),at,g)
wind(0,7.4,.16)
for q in np.arange(.05,2.9,.13):flap(q,.3)
for q in np.arange(.05,7.3,.23):flap(q+.03*np.sin(q*7),.25)
for q in np.arange(3.05,5.0,.25):click(q,.7)      # old ratchet cranking
for c in(2.9,5.05,7.4,10.8,13.0,14.3,16.2,17.35,19.4,20.6,21.6):whoosh(c,.1)
zipper(7.7,10.7,.4);zipper(10.9,12.4,.5);zipper(14.3,15.45,.45);zipper(16.05,16.2,.3)
for q in list(np.arange(14.35,15.4,.11))+list(np.arange(16.0,16.2,.11)):click(q,.3)
for q in np.arange(7.75,10.7,.16):click(q,.22)
for k in range(4):clack(13.2+k*.8+.4,.6);click(13.2+k*.8+.42,.5)
click(16.75,.8);clack(18.08,1.0);click(18.1,.9)
for p in(.05,3.0,5.1,8.35,9.3,10.9,11.8,13.1,14.3,16.3,17.4,19.45,20.6,21.65,22.9):pop(p,.13)
# music: Hep Cats, Kevin MacLeod (incompetech.com), CC BY 4.0
M=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','0','-t',str(DUR),'-i','hep.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)[:n];M=np.pad(M,(0,n-len(M)))
t=np.arange(n)/sr;M*=np.clip(t/.15,0,1)*np.clip((DUR-t)/.8,0,1);M=F(M,120,'high')
env=np.convolve(np.abs(v),np.ones(2880)/2880,'same');duck=1-.42*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(7200)/7200,'same')
rms=lambda x:np.sqrt(np.mean(x**2));vr=rms(v[np.abs(v)>.01])
M=M*duck;M*=vr/rms(M)*10**(-23/20)
S*=1-.35*np.clip(env/.03,0,1)
o=v+M+.8*S;o=np.tanh(o*.95);o*=.9/np.abs(o).max();sf.write('mix.wav',np.stack([o,o],1),sr)
print('music under voice dB',20*np.log10(vr/rms(M)))
