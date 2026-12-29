import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,correlate
sr=48000;T=24.42;n=int(T*sr);v,vs=sf.read('vo2.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
or_,_=sf.read('orig.wav');lem,_=sf.read('lemon.wav');rng=np.random.default_rng(3)
# where the old mix sits in the song, so the music runs straight through the join
a=or_[:int(20*sr),0];lo=butter(4,[2000,9000],'band',fs=sr,output='sos');q=8
A=sosfilt(lo,a);L=sosfilt(lo,lem[:int(90*sr),0]);c=correlate(L,A,'valid',method='fft');nrm=np.sqrt(np.convolve(L**2,np.ones(1),'same').sum());k=int(np.argmax(np.abs(c)));print('song offset',k/sr,'peak/med',np.abs(c).max()/np.median(np.abs(c)))
start=k-n
rms=lambda x:np.sqrt(np.mean(x**2))
d=lambda s:np.arange(int(s*sr))/sr
s=np.zeros(n+sr)
def put(x,at,g):
    i=int(at*sr);j=min(len(s),i+len(x));s[i:j]+=g*x[:j-i]
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def clang(at,g,sl=1):
    t=d(.7);put(sum(a*np.sin(2*np.pi*f*sl*t)*np.exp(-t*k) for f,a,k in[(410,.7,12),(987,.55,16),(1730,.4,20),(2630,.28,26)]),at,g)
def crack(at,g):
    t=d(.18);put(bp(rng.standard_normal(len(t)),600,7000)*np.exp(-t*45),at,g)
def thud(at,g):
    t=d(.4);put(np.sin(2*np.pi*np.cumsum(42+70*np.exp(-t*22))/sr)*np.exp(-t*8),at,g)
def whoosh(at,g):
    t=d(.35);put(bp(rng.standard_normal(len(t)),400,3000)*np.sin(np.pi*t/.35)**2,at,g)
def tick(at,g):
    t=d(.04);put(np.sin(2*np.pi*1900*t)*np.exp(-t*140),at,g)
def pop(at,g):
    t=d(.08);put(np.sin(2*np.pi*(900-5000*t)*t)*np.exp(-t*50),at,g)
def click(at):crack(at,.5);clang(at,.16,1.6)
click(1.51);click(21.81)
for i in range(8):crack(3.7+i*.33,.09)
clang(4.75,.05,1.8);crack(7.38,.7);clang(7.38,.22,1.2);thud(7.4,.4)
for t in(3.6,5.72,10.66,16.95,20.64,23.3):whoosh(t,.22)
pop(8.43,.2);pop(13.25,.2);thud(11.3,.25);clang(11.3,.05,1.4);pop(18.0,.2);pop(20.0,.2)
for i in range(9):tick(17.05+i*.11,.09)
for i in range(6):tick(18.75+i*.2,.11)
s=s[:n]
m=lem[start:start+n] if start>=0 else np.vstack([lem[start%int(1)-0:0],lem[:0]]) if False else None
if start<0:
    # song had not started that early: use a later bar-aligned stretch that ends exactly where the old mix picks up
    best=None
    seg=lem[:,0];env=lambda x:sosfilt(butter(2,30,'low',fs=sr,output='sos'),np.abs(x))[::480]
    E=env(seg);ref=E[int(k/480):int(k/480)+400]
    sc=[(np.corrcoef(E[i:i+400],ref)[0,1],i) for i in range(int(n/480)+int(k/480)+5,len(E)-420)];best=max(sc);print('repeat of the join found',best[0],best[1]/100)
    p=best[1]*480;m=lem[p-n:p]
env=np.convolve(np.abs(v),np.ones(int(.08*sr))/int(.08*sr),'same');duck=1-.55*np.clip(env/.04,0,1);duck=np.convolve(duck,np.ones(int(.12*sr))/int(.12*sr),'same')
m=m/rms(m)*rms(v)*10**(-21/20);m[:int(.05*sr)]*=np.linspace(0,1,int(.05*sr))[:,None]
o=v[:,None]+m*duck[:,None]*1.3+s[:,None]*.5
# match loudness of the voice to the second half
r=lambda x:np.sqrt(np.mean(np.sort(x.mean(1)**2)[-len(x)//3:]))
o*=r(or_[:int(24*sr)])/r(o);x=int(.04*sr);j=np.vstack([o[:-x],o[-x:]*np.linspace(1,0,x)[:,None]+or_[:x]*0,or_]);j[len(o):len(o)+x]*=np.linspace(.3,1,x)[:,None]
sf.write('mix.wav',j/max(1,np.abs(j).max()/.95),sr);print(len(j)/sr)
f=np.abs(o[:int(15*sr)].mean(1)).reshape(-1,960) if int(15*sr)%960==0 else None
e=20*np.log10(np.sqrt((o[:int(15*sr)//960*960].mean(1).reshape(-1,960)**2).mean(1))+1e-9);print('quiet10 vs overall',np.percentile(e,10)-20*np.log10(rms(o[:15*sr].mean(1))))
