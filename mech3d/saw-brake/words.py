import json,sys,soundfile as sf,numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
a,sr=sf.read(sys.argv[1],dtype='float32')
if a.ndim>1:a=a.mean(1)
from math import gcd
g=gcd(sr,16000);a=resample_poly(a,16000//g,sr//g).astype('float32')
m=WhisperModel('small.en',compute_type='int8');s,_=m.transcribe(a,word_timestamps=True)
W=[[round(float(w.start),2),round(float(w.end),2),w.word.strip()] for x in s for w in x.words]
json.dump(W,open(sys.argv[2],'w'));print(' '.join(f"{a}:{w}" for a,b,w in W))
