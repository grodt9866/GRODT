#!/usr/bin/env python3
"""words.py voice.wav "exact script" words.json : trims pauses over 0.22 s into voice.trim.wav and times every script word on it."""
import sys,json,re,difflib,subprocess,numpy as np,wave
from faster_whisper import WhisperModel
f,text,out=sys.argv[1:4]; o=f.rsplit(".",1)[0]+".trim.wav"
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","48000","-f","s16le","-"],capture_output=True,check=True).stdout,np.int16)
W=480; k=[]; run=0
for i in range(0,len(a),W):
    run=run+1 if np.abs(a[i:i+W]).max()<400 else 0
    if run<=22 and (k or run==0): k.append(a[i:i+W])
a=np.concatenate(k); w=wave.open(o,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(a.tobytes()); w.close()
s=[x for g in WhisperModel("base.en",device="cpu",compute_type="int8").transcribe((np.interp(np.arange(0,len(a),3),np.arange(len(a)),a)/32768).astype(np.float32),word_timestamps=True)[0] for x in g.words]
n=lambda t:re.sub(r"[^a-z0-9]","",t.lower()); T=text.split(); m=difflib.SequenceMatcher(None,[n(t) for t in T],[n(x.word) for x in s],autojunk=False); R=[None]*len(T)
for A,B,L in m.get_matching_blocks():
    for j in range(L): R[A+j]=(s[B+j].start,s[B+j].end)
D=len(a)/48000; i=0
while i<len(T):
    if R[i]: i+=1; continue
    j=i
    while j<len(T) and not R[j]: j+=1
    p=R[i-1][1] if i else 0; q=R[j][0] if j<len(T) else D; c=[len(T[z]) for z in range(i,j)]; t=p
    for z in range(i,j): e=t+(q-p)*c[z-i]/sum(c); R[z]=(t,e); t=e
    i=j
json.dump([{"w":t,"s":round(float(r[0]),3),"e":round(float(r[1]),3)} for t,r in zip(T,R)],open(out,"w")); print(round(D,2),"s heard:"," ".join(x.word.strip() for x in s)); print(" ".join(f"{t}@{r[0]:.2f}" for t,r in zip(T,R)))
