import numpy as np, scipy.io.wavfile as w, json, subprocess, re
from faster_whisper import WhisperModel
m=WhisperModel("base.en",device="cpu",compute_type="int8")
GAP=2.4  # beat between chapters
allw=[];chap=[];pieces=[];t0=0.4;SR=24000
pieces.append(np.zeros(int(t0*SR)))
for k in range(10):
    sr,a=w.read(f"raw_{k}.wav"); a=a.astype(np.float32)
    if a.ndim>1:a=a.mean(1)
    # find silences via energy, shrink any >0.25s to 0.24s
    win=int(.01*sr); e=np.sqrt(np.convolve(a**2,np.ones(win)/win,'same'))
    quiet=e<250
    out=[];i=0;n=len(a)
    # trim lead/tail
    nz=np.where(~quiet)[0]; a=a[max(0,nz[0]-int(.03*sr)):nz[-1]+int(.08*sr)]; quiet=quiet[max(0,nz[0]-int(.03*sr)):nz[-1]+int(.08*sr)]
    n=len(a);i=0;seg_start=0
    while i<n:
        if quiet[i]:
            j=i
            while j<n and quiet[j]: j+=1
            if (j-i)/sr>0.25:
                keep=int(.24*sr); out.append(a[seg_start:i+keep//2]); seg_start=j-keep//2
            i=j
        else: i+=1
    out.append(a[seg_start:]); c=np.concatenate(out)
    w.write(f"vo_{k}.wav",sr,c.astype(np.int16))
    a16=subprocess.run(["ffmpeg","-loglevel","error","-i",f"vo_{k}.wav","-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout
    segs,_=m.transcribe(np.frombuffer(a16,np.float32),word_timestamps=True)
    st=sum(len(p) for p in pieces)/SR
    for s in segs:
        for x in s.words: allw.append([x.word.strip(),round(st+x.start,3),round(st+x.end,3),k])
    chap.append([k,round(st,3),round(st+len(c)/sr,3)])
    pieces.append(c); pieces.append(np.zeros(int(GAP*SR)))
full=np.concatenate(pieces); w.write("vo_full.wav",SR,full.astype(np.int16))
json.dump({"words":allw,"chapters":chap,"dur":len(full)/SR},open("timing.json","w"))
print(len(full)/SR, chap)
