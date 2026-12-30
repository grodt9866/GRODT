import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=45.25;n=int(DUR*sr);rng=np.random.default_rng(11)
v,vs=sf.read('/home/claude/saw/vot.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read('music.wav');mu=mu[:n] if len(mu)>=n else np.pad(mu,((0,n-len(mu)),(0,0)))
t=np.arange(n)/sr
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
s=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def click(at,g=.5):
    q=d(.05);x=bp(rng.standard_normal(len(q)),2500,9000)*np.exp(-q*160)*.8+sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,a,k in[(3150,.5,90),(4870,.35,120),(6900,.2,150)]);put(x,at,g)
def clack(at,g):  # hook slams the case: plastic knock + metal ring
    q=d(.5);put(np.sin(2*np.pi*np.cumsum(180+400*np.exp(-q*40))/sr)*np.exp(-q*22)+sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,a,k in[(1850,.35,18),(3300,.25,25)])+bp(rng.standard_normal(len(q)),600,7000)*np.exp(-q*70)*.7,at,g)
def zipp(a,b,g):  # blade rushing in: rising rattly noise
    q=d(b-a);u=q/(b-a);x=bp(rng.standard_normal(len(q)),1200,7000)*(0.3+u**1.5)*(1+.5*np.sign(np.sin(2*np.pi*(40+220*u)*q)));put(x/np.max(np.abs(x)),a,g)
def slide(a,b,g):  # blade sliding out, soft
    q=d(b-a);x=bp(rng.standard_normal(len(q)),900,5000)*np.sin(np.pi*q/(b-a))**.5*(1+.4*np.sign(np.sin(2*np.pi*55*q)));put(x/np.max(np.abs(x)),a,g)
def whoosh(at,g=.18):
    q=d(.4);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/.4)**2;put(x/np.max(np.abs(x)),at-.2,g)
def thunk(at,g):
    q=d(.3);put(np.sin(2*np.pi*np.cumsum(90+160*np.exp(-q*30))/sr)*np.exp(-q*14)+bp(rng.standard_normal(len(q)),800,6000)*np.exp(-q*60)*.5,at,g)
AN=[[0,0],[2.95,2.68],[4.06,3.75],[5.14,4.55],[6.96,5.65],[9.46,7.95],[10.96,9.5],[11.55,11.95],[13.65,14.95],[15.5,16.55],[17.75,19.0],[20.38,21.95],[22.26,24.0],[25.5,26.9],[26.66,28.6],[28.44,30.35],[30.84,33.1],[32.6,34.4],[34.2,36.0],[37.45,39.0],[37.75,39.5],[40.8,43.45],[41.54,44.35],[45.25,49.6]]
def M(t4):
    for i in range(1,len(AN)):
        if t4<=AN[i][1] or i==len(AN)-1:
            (a,b),(c,d)=AN[i-1],AN[i];return a+(c-a)*max(0,min(1,(t4-b)/(d-b)))
zipp(M(.3),M(.95),.22);clack(M(.95),.55);zipp(M(9.0),M(9.55),.25);clack(M(9.55),.6);zipp(M(41.5),M(43.45),.12);clack(M(43.45),.5)
slide(M(2.8),M(3.95),.08);slide(M(14.95),M(16.45),.07);slide(M(30.45),M(35.6),.06);slide(M(46.6),M(48.6),.06)
for c in[.17,4.0,6.0,8.6,14.9,36.2,39.25,48.68,48.95]:click(M(c),.45)
thunk(M(17.8),.3);whoosh(M(18.0),.2);thunk(M(44.8),.3)
for c in[.95,2.68,3.75,4.55,5.65,7.95,8.98,9.55,11.95,14.85,16.55,18.6,21.95,23.7,26.7,28.2,30.35,34.3,36.0,39.0,43.95,46.4,48.6]:whoosh(M(c),.09)
env=np.convolve(np.abs(v),np.ones(int(.06*sr))/int(.06*sr),'same');duck=1-.55*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(int(.15*sr))/int(.15*sr),'same')
fade=np.clip(t/.4,0,1)*np.clip((DUR-t)/1.0,0,1)
m=mu.mean(1)*duck*fade
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2));mr=np.sqrt(np.mean(m**2))+1e-9
m*=vr/mr*10**(-19.5/20)
out=v+m+s*.6
out/=max(1,np.max(np.abs(out))/.95)
sf.write('mix.wav',np.stack([out,out],1),sr)
f=int(.02*sr);x=out[:int(15*sr)];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10%',round(np.percentile(db,10)-tot,1),'dB under overall')
