# YouTube cut: yta (8.5 s) + main [9.4,54.0] + ytb (8.5 s); voice, fx, Inspired bed
import numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
from scipy.ndimage import uniform_filter1d
sr=48000;A0,A1=9.4,54.0;LA=8.5;LB=9.0
def ld(f):
    a,r=sf.read(f);a=a.mean(1) if a.ndim>1 else a;return resample_poly(a,sr,r) if r!=sr else a
vo=ld('vo.wav');fx=ld('fx.wav');ya=ld('yt/ya.wav');yb=ld('yt/yb2.wav')
def fit(x,L):x=x[:int(L*sr)];return np.pad(x,(0,int(L*sr)-len(x)))
n=lambda q:np.arange(int(q*sr))/sr
rng=np.random.default_rng(3)
# yta fx: slow motor while the screw tears 1.95-4.7, whoosh at cuts
fa=np.zeros(int(LA*sr));q=n(2.75);m=(np.sin(2*np.pi*90*q)*.5+rng.standard_normal(len(q))*.3)*np.sin(np.pi*q/2.75);fa[int(1.95*sr):int(1.95*sr)+len(q)]+=m*.05
# ytb fx: main fx from 55.2 placed at 5.3
fb=np.zeros(int(LB*sr));seg=fx[int(55.2*sr):int(58.4*sr)];fb[int(5.5*sr):int(5.5*sr)+len(seg)]+=seg[:len(fb)-int(5.5*sr)]
V=np.concatenate([fit(ya,LA),vo[int(A0*sr):int(A1*sr)],fit(yb,LB)]);F=np.concatenate([fa,fx[int(A0*sr):int(A1*sr)],fb])
N=len(V);t=np.arange(N)/sr;D=N/sr
mu=ld('music2.wav')[:N];mu=np.pad(mu,(0,N-len(mu)))
vr=np.sqrt(np.mean(V[np.abs(V)>.01]**2));venv=uniform_filter1d(np.abs(V),int(.06*sr))
md=uniform_filter1d(1-.55*np.clip(venv/.03,0,1),int(.15*sr));fade=np.clip(t/.4,0,1)*np.clip((D-t)/1.0,0,1)
m=mu*md*fade;m*=vr/(np.sqrt(np.mean(m**2))+1e-9)*10**(-21/20)
o=V+m+F;o/=max(1,np.max(np.abs(o))/.95);sf.write('ytmix.wav',np.stack([o,o],1),sr);print('yt len',round(D,2))
