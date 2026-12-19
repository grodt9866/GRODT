#!/usr/bin/env python3
"""Original stomp-clap and steel-guitar bed for shop videos (no outside music, no voice). 100 bpm, so cuts at 2.4 and 4.8 s land on the beat.
Usage: music.py clip.mp4 out.wav seed      Mixes the bed over the clip's own job-site sound. A new seed gives a new key, riff and groove."""
import subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt
SR=48000;B=.6;src,out,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]);r=np.random.default_rng(seed)
amb=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",src,"-vn","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float)
D=float(subprocess.run(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=duration","-of","csv=p=0",src],capture_output=True,text=True,check=True).stdout);n=int(D*SR)
amb=np.pad(amb[:n],(0,max(0,n-len(amb))))
filt=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output="sos"),x)
mus=np.zeros((n,2))
def put(s,at,g=1,p=0):
    i=int(at*SR);j=min(n,i+len(s))
    if 0<=i<n: mus[i:j,0]+=g*(1-max(0,p))*s[:j-i];mus[i:j,1]+=g*(1+min(0,p))*s[:j-i]
def pluck(f,d=1.3,br=.5):
    N=int(SR/f);m=int(d*SR);b=r.uniform(-1,1,N);b=filt(np.r_[b,b],2600+2500*br,"low")[N:];o=np.zeros(m);o[:N]=b
    for q in range(N,m,N-1):
        k=np.arange(q,min(m,q+N-1));o[k]=.4985*(o[k-N]+o[np.maximum(k-N-1,0)])
    o=np.tanh(1.8*o/np.abs(o).max())*np.exp(-np.arange(m)/SR*1.6);o[-400:]*=np.linspace(1,0,400);return o
def stomp():
    t=np.arange(int(.35*SR))/SR;return np.sin(2*np.pi*np.cumsum(48+70*np.exp(-t*32))/SR)*np.exp(-t*11)+.25*filt(r.standard_normal(len(t)),900,"low")*np.exp(-t*45)
def clap():
    t=np.arange(int(.22*SR))/SR;return filt(r.standard_normal(len(t)),[900,5200],"band")*sum(np.where(t>=o,np.exp(-(t-o)*55),0) for o in(0,.011,.023))*.6
root=82.41*2**(r.choice([0,-2,3,5])/12);n_=lambda s:root*2**(s/12);beats=int(D/B);last=beats-1;pick=int(r.integers(3))
for b in range(beats):
    if b%2: put(clap(),b*B,.75,.1)
    else: put(stomp(),b*B,.85)
    if (b%4==3,b%4==1,b%2==1)[pick]: put(stomp(),b*B+B/2,.5)
R=[[0,12,10,12,3,5,6,5],[0,7,10,12,10,7,5,3],[0,0,3,5,0,7,5,3],[0,12,7,10,5,7,3,5]]
a,b_=r.choice(4,2,replace=False);steps=R[a]+R[b_]+R[a]
for i in range(last*2):
    f=n_(steps[i%24]);g=1 if i%8==0 else float(r.uniform(.6,.85));put(pluck(f*2,br=g),i*B/2,.34*g,-.15);put(pluck(f,br=.2),i*B/2,.22*g,.15)
for s in(0,12,19,24): put(pluck(n_(s),1.0,.7),last*B,.3)
put(stomp(),last*B,.9)
mus*=np.clip((D-np.arange(n)/SR)/.25,0,1)[:,None]
x=mus/np.sqrt((mus**2).mean())*.10+(amb/max(1e-6,np.sqrt((amb**2).mean())))[:,None]*.055;x*=.9/max(.9,np.abs(x).max())
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-",out],input=x.astype(np.float32).tobytes(),check=True)
