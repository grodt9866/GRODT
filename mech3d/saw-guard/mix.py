import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;DUR=47.6;n=int(DUR*sr);rng=np.random.default_rng(7);t=np.arange(n)/sr
v,vs=sf.read('vot.wav');v=resample_poly(v,sr,vs);v=np.pad(v,(0,max(0,n-len(v))))[:n]
mu,_=sf.read('music.wav');mu=mu[int(2*sr):int(2*sr)+n]
WA=[[0,0],[1.725,1.8],[2.9,3.7],[7.05,7.35],[10.7,11.65],[15.9,16.55],[21.0,19.4],[24.6,24.2],[27.7,24.21],[32.2,29.4],[35.8,32.3],[37.0,33.55],[38.37,34.9],[39.0,35.35],[40.4,35.37],[46.5,42.45],[51.3,45.65],[53.5,47.6]]
RT=lambda x:float(np.interp(x,[a for a,b in WA],[b for a,b in WA]))
TS=np.interp(np.arange(n)/sr,[b for a,b in WA],[a for a,b in WA]);mu=np.pad(mu,((0,max(0,n-len(mu))),(0,0)))
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def ss(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def WF(T):
    o=np.ones_like(T)
    m=(T>=7.55)&(T<10.7);o[m]=np.maximum(0,1-((T[m]-7.55)/2.9)**1.4)
    m=(T>=10.7)&(T<15.9);o[m]=np.maximum(.15,.9-.75*(T[m]-10.7)/5.2)
    m=(T>=15.9)&(T<15.95);o[m]=0
    m=(T>=15.95)&(T<16.3);o[m]=ss((T[m]-15.95)/.35)
    m=(T>=41.9)&(T<51.3);o[m]=np.maximum(0,1-((T[m]-41.9)/2.7)**1.3)
    return o
w=WF(TS)
T=TS;cut=((T<1.25)|((T>=3.4)&(T<6.7))|((T>=10.7)&(T<15.9))|((T>=18.8)&(T<36.4))|(T>=51.3)).astype(float)
cut=np.convolve(cut,np.ones(int(.05*sr))/int(.05*sr),'same')
slow=((TS>=37.0)&(TS<39.0)).astype(float)
# motor: harmonic hum with pitch following blade speed, plus whine; load drops pitch
f0=(95+45*w)*(1-.08*cut)*(1-.45*slow)
ph=2*np.pi*np.cumsum(f0)/sr
hum=sum(a*np.sin(k*ph) for k,a in[(1,.5),(2,.35),(3,.25),(5,.15),(8,.1)])
whine=bp(rng.standard_normal(n),2500,4800)*.5
mot=(hum*.6+whine)*w**1.5*(1-.6*slow)
wood=bp(rng.standard_normal(n),700,4800)*(0.6+.4*np.abs(np.sin(2*np.pi*23*t)))*cut*w*(1-.7*slow)
cont=mot*.5+wood*.6
cont=sosfilt(butter(2,250,'high',fs=sr,output='sos'),cont);cont=sosfilt(butter(4,5000,'low',fs=sr,output='sos'),cont)
s=np.zeros(n)
def put(x,at,g):
    i=int(RT(at)*sr);j=min(n,i+len(x))
    if 0<=i<n:s[i:j]+=g*x[:j-i]
d=lambda q:np.arange(int(q*sr))/sr
def clack(at,g,low=1.0):
    q=d(.6);put((sum(a*np.sin(2*np.pi*f*low*q)*np.exp(-q*k/low) for f,a,k in[(820,.6,22),(1730,.5,30),(2900,.35,40),(4300,.2,55)])+bp(rng.standard_normal(len(q)),600,6000)*np.exp(-q*70/low)*.8),at,g)
def thunk(at,g):
    q=d(.35);put(np.sin(2*np.pi*np.cumsum(80+150*np.exp(-q*30))/sr)*np.exp(-q*13)+bp(rng.standard_normal(len(q)),500,4000)*np.exp(-q*50)*.4,at,g)
def whoosh(at,g=.12):
    q=d(.4);x=bp(rng.standard_normal(len(q)),300,3000)*np.sin(np.pi*q/.4)**2;put(x/np.max(np.abs(x)),at-.2,g)
clack(1.725,.55);clack(1.783,.12);clack(6.978,.45);clack(7.037,.1)
clack(38.37,.6,.55);clack(39.03,.15)
thunk(1.95,.35);thunk(7.3,.25)   # offcut lands
clack(22.8,.06,1.8);clack(22.95,.06,1.8);whoosh(23.3,.08);whoosh(40.6,.08);clack(41.0,.06,1.8)   # screws out, cover fades / back
for c in[1.85,2.9,4.9,7.05,8.3,10.7,13.0,15.9,18.3,21.0,24.5,27.5,29.6,32.2,35.9,37.0,39.0,40.4,43.4,46.5,48.6,51.3]:whoosh(c,.07)
# duck continuous sounds under the voice
env=np.convolve(np.abs(v),np.ones(int(.06*sr))/int(.06*sr),'same');talk=np.clip(env/.02,0,1);talk=np.convolve(talk,np.ones(int(.2*sr))/int(.2*sr),'same')
vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2))
cr=np.sqrt(np.mean(cont[cont!=0]**2))+1e-9
under=np.where(t<15,10**(-28/20),10**(-24/20))
cont=cont/cr*vr*under*(1-.6*talk)
fade=np.clip(t/.3,0,1)*np.clip((DUR-t)/.8,0,1)
m=mu.mean(1)*(1-.5*talk)*fade;mr=np.sqrt(np.mean(m**2))+1e-9;m*=vr/mr*10**(-18/20)
out=v+m+cont+s*.55
out/=max(1,np.max(np.abs(out))/.95)
sf.write('mix.wav',np.stack([out,out],1),sr)
f=int(.02*sr);x=out[:int(15*sr)];fr=x[:len(x)//f*f].reshape(-1,f);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);tot=20*np.log10(np.sqrt((x**2).mean()))
print('quiet10% first15s',round(np.percentile(db,10)-tot,1),'dB under overall')
