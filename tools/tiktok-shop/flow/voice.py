#!/usr/bin/env python3
"""Lay a narration over a finished shop video (Kai, Dec 20, 2026: "add narration to all the videos").
Usage: voice.py finished.mp4 voice.wav out.mp4 CUT1 CUT2 [RAW_CLIP TRACK.mp3 START]
With RAW_CLIP and TRACK the old music is replaced: the clip's own job-site sound (from 0.5 s, as finish.py cuts it) plus the track from START seconds (a downbeat).
CUT1, CUT2: seconds in voice.wav, inside the pauses between the hook, the facts and the price line.
Add --quiet-bed when the bed is job-site sound only (the normal case now): keeps it low and even, so it does not swell between lines (Audrey, Dec 22, 2026).
Each part lands on its caption (0, 2.4, 4.8 s), the music drops under the voice, the picture is copied untouched. Stops if a part doesn't fit: shorten the line, never speed it up."""
import subprocess,sys,wave,tempfile,os,numpy as np
from scipy.signal import butter,sosfilt
R=48000; QUIET="--quiet-bed" in sys.argv
if QUIET: sys.argv.remove("--quiet-bed")
vid,vo,out=sys.argv[1:4]; c1,c2=map(float,sys.argv[4:6])
def load(p,ch): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-vn","-ac",str(ch),"-ar",str(R),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).astype(float)
bed=load(vid,2)
if len(sys.argv)>6:
    raw,trk,at=sys.argv[6],sys.argv[7],float(sys.argv[8]); N=len(bed); i=int(at*R); fit=lambda x:np.pad(x[:N],((0,max(0,N-len(x[:N]))),(0,0))); lv=lambda x:x/(np.sqrt(np.mean(x**2))+1e-9)
    m=sosfilt(butter(2,90,"high",fs=R,output="sos"),fit(load(trk,2)[i:]),axis=0); k=int(.45*R); m[-k:]*=np.linspace(1,0,k)[:,None]; m[:96]*=np.linspace(0,1,96)[:,None]
    bed=lv(m)+.42*lv(fit(load(raw,2)[R//2:]))
v=load(vo,1)[:,0]; v=sosfilt(butter(2,80,"high",fs=R,output="sos"),v); v/=np.abs(v).max()
def trim(x):
    e=np.where(np.convolve(np.abs(x),np.ones(480)/480,"same")>.008)[0]; x=x[max(e[0]-960,0):e[-1]+2400].copy(); n=480; x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); return x
p=[trim(v[:int(c1*R)]),trim(v[int(c1*R):int(c2*R)]),trim(v[int(c2*R):])]; L=[len(x)/R for x in p]; D=len(bed)/R
t1=.05; t2=min(2.42,4.72-L[1]); t3=min(4.88,D-.12-L[2])
print("parts",[round(x,2) for x in L],"start",[round(t,2) for t in(t1,t2,t3)])
assert t2>=t1+L[0]+.12 and t3>=t2+L[1]+.1 and t3>=4.6,"narration too long for the cuts: shorten the line"
n=np.zeros(len(bed))
for t,x in zip((t1,t2,t3),p): i=int(t*R); x=x[:len(n)-i]; n[i:i+len(x)]+=x
# duck: music about 10 dB down while he talks, smooth in and out
a=(np.abs(n)>.01).astype(float); w=int(.25*R); env=np.convolve(np.minimum(np.convolve(a,np.ones(w),"same"),1),np.hanning(w)/np.hanning(w).sum(),"same")
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12); n*=.16/rms(n[np.abs(n)>.01]); bed*=(.034 if QUIET else .10)/rms(bed); mix=bed*(1-(.15 if QUIET else .62)*env)[:,None]+n[:,None]
mix=np.tanh(mix*1.1)
f=tempfile.mktemp(suffix=".wav"); wv=wave.open(f,"wb"); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(R); wv.writeframes((np.clip(mix,-1,1)*32767).astype("<i2").tobytes()); wv.close()
subprocess.run(["ffmpeg","-v","error","-y","-i",vid,"-i",f,"-map","0:v","-map","1:a","-c:v","copy","-af","loudnorm=I=-15:TP=-2:LRA=9","-c:a","aac","-b:a","160k","-ar","48000","-t",str(D),"-movflags","+faststart",out],check=True); os.remove(f)
