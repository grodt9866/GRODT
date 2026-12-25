import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
m,sr=sf.read('base.wav');m=m if m.ndim>1 else np.stack([m,m],1);n=len(m);t=np.arange(n)/sr;rng=np.random.default_rng(4)
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
w=np.select([t<2.98,t<3.93,t<7.9,t<9.85,t<12.6,t<24.4,t<36.2],[1,0,.12,.5,.34*(1-ss((t-9.85)/2.7))+.03,.03*(t<13.6),0],.34+.66*ss((t-39)/2.6))
k=int(.02*sr);w=np.convolve(w,np.ones(k)/k,'same')
ph=2*np.pi*np.cumsum(70+190*w)/sr;s=(np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph+.4)+.14*np.sin(9*ph))*.018*w+bp(rng.standard_normal(n),900,3800)*.007*w
nz=rng.standard_normal(n)
s+=bp(nz,700,4200)*.02*ss((t-8.05)/.15)*ss((9.85-t)/.1)*(1+.4*np.sin(2*np.pi*23*t))          # board being cut
s+=bp(nz,2500,6500)*.05*ss((t-15.05)/.8)*(t<15.95)*(.5+.5*(rng.random(n)>.6))                  # fuse fizz
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def clang(at,g,sl=1):
    d=np.arange(int(1.2*sr))/sr;put(sum(a*np.sin(2*np.pi*f*sl*d)*np.exp(-d*k) for f,a,k in[(410,.7,8),(987,.55,10),(1730,.4,14),(2630,.28,18),(3910,.16,26)])+1.2*np.sin(2*np.pi*np.cumsum(48+95*np.exp(-d*25))/sr)*np.exp(-d*9),at,g)
def crack(at,g):
    d=np.arange(int(.18*sr))/sr;put(bp(rng.standard_normal(len(d)),600,7000)*np.exp(-d*45),at,g)
def zap(at,g):
    d=np.arange(int(.35*sr))/sr;put(np.sign(np.sin(2*np.pi*(900*np.exp(-d*6)+90)*d))*np.exp(-d*9)*.5,at,g)
def thud(at,g):
    d=np.arange(int(.5*sr))/sr;put(np.sin(2*np.pi*np.cumsum(42+70*np.exp(-d*22))/sr)*np.exp(-d*8),at,g)
def spring(at,g):
    d=np.arange(int(.5*sr))/sr;put(np.sin(2*np.pi*(260*d+18*np.sin(2*np.pi*19*d)))*np.exp(-d*10)+.4*np.sin(2*np.pi*1310*d)*np.exp(-d*16),at,g)
clang(2.96,.34);crack(2.96,.6);thud(3.1,.4);zap(13.6,.12);crack(15.95,.45);zap(15.95,.08);spring(16.02,.08)
spring(19.42,.16);thud(19.72,.35);clang(19.72,.12,1.2)
for a in(20.5,21.3,22.1,23.0,23.8):crack(a,.12);thud(a,.1)
clang(24.42,.24,.8);thud(24.42,.3);thud(29.5,.55);clang(29.5,.18,.7);thud(36.85,.3);clang(36.85,.07,1.5)
o=m+s[:,None];f=int(.03*sr);o[-f:]*=np.linspace(1,0,f)[:,None];sf.write('mix.wav',o/max(1,np.abs(o).max()/.95),sr)
