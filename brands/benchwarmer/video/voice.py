import json, re, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/kk/kokoro-v1.0.onnx", "/home/claude/kk/voices-v1.0.bin")
s = json.load(open(sys.argv[1])); voice = sys.argv[2] if len(sys.argv) > 2 else 'am_michael'
# one TTS call per sentence so each line gets its own intonation
lines = [x.strip() for x in re.split(r'(?<=[.?!])\s+', s['narration']) if x.strip()]
say = {"Fifty-three feet, four inches apart.": "Fifty three feet, four inches apart.",
       "Wide-side run or short-side throw?": "Wide side run, or short side throw?",
       "Comment what your school runs, and send this to your O.C.": "Comment what your school runs, and send this to your O C."}
pauses = [0.18,0.32,0.38,0.28,0.42,0.30,0.22,0.36,0.30,0.44,0.26,0.40,0.34,0.30,0.28]
out=[]; t=0.12; sr=24000; seg=[]; audio=[np.zeros(int(0.12*sr),np.float32)]
for i,l in enumerate(lines):
    a, sr = k.create(say.get(l,l), voice=voice, speed=1.06, lang="en-us")
    a = a.astype(np.float32)
    # trim leading/trailing silence
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0,nz[0]-240):nz[-1]+480]
    seg.append({'i':i,'text':l,'start':round(t,3),'end':round(t+len(a)/sr,3)}); audio.append(a); t += len(a)/sr
    p = pauses[i % len(pauses)]; audio.append(np.zeros(int(p*sr),np.float32)); t += p
a = np.concatenate(audio); sf.write('vo.wav', a, sr)
json.dump(seg, open('lines.json','w'), indent=1); print(len(lines),'lines', round(len(a)/sr,2),'s')
