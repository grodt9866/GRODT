import numpy as np,soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
sr=48000;A=4.9;S0,S1=8.2,55.0;B=8.5;T=A+(S1-S0)+B;n=int(T*sr)
def ld(f):
    a,r=sf.read(f);a=a.mean(1) if a.ndim>1 else a;return resample_poly(a,sr,r) if r!=sr else a
def trim(a):nz=np.where(np.abs(a)>.01)[0];return a[nz[0]:nz[-1]+int(.03*sr)]
vo=ld('/home/claude/saw/vo.wav');fx=ld('fx.wav');y0=trim(ld('../yp_0.wav'));y1=trim(ld('../yp_1.wav'))
v=np.zeros(n);f=np.zeros(n)
def put(o,x,at):i=int(round(at*sr));x=x[:n-i];o[i:i+len(x)]+=x
put(v,y0,0);put(v,vo[int(S0*sr):int(S1*sr)],A);put(v,y1,A+S1-S0+.12)
# fx: rotary rattle under the opening, main fx in the middle, rattle under the take's second half
r=fx[:int(2.7*sr)];put(f,np.concatenate([r,r])[:int(A*sr)],0);put(f,fx[int(S0*sr):int(S1*sr)],A);put(f,fx[int(.0*sr):int(2.7*sr)]*.8,A+S1-S0+3.95);put(f,fx[int(.0*sr):int(1.6*sr)]*.8,A+S1-S0+6.6)
t=np.arange(n)/sr
mu,_=sf.read('beetle.wav');mu=mu.mean(1)[:n];mu=np.pad(mu,(0,max(0,n-len(mu))))
venv=uniform_filter1d(np.abs(v),int(.06*sr));vr=np.sqrt(np.mean(v[np.abs(v)>.01]**2))
md=uniform_filter1d(1-.55*np.clip(venv/.03,0,1),int(.15*sr));fade=np.clip(t/.4,0,1)*np.clip((T-t)/1.0,0,1)
m=mu*md*fade;m*=vr/(np.sqrt(np.mean(m**2))+1e-9)*10**(-21/20)
out=v+m+f;out/=max(1,np.max(np.abs(out))/.95)
sf.write('ytmix.wav',np.stack([out,out],1),sr);print('T',round(T,3),'B at',round(A+S1-S0,3))
x=out[:int(15*sr)];k=int(.02*sr);fr=x[:len(x)//k*k].reshape(-1,k);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);print('quiet10%',round(np.percentile(db,10)-20*np.log10(np.sqrt((x**2).mean())),1))
