import sys,json,soundfile as sf,numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8')
out={}
for f in sys.argv[1:]:
    a,sr=sf.read(f)
    if a.ndim>1:a=a.mean(1)
    a=resample_poly(a,16000,sr).astype(np.float32)
    seg,_=m.transcribe(a,word_timestamps=True,language='en')
    out[f]=[(w.word.strip(),round(w.start,2),round(w.end,2)) for s in seg for w in s.words]
    print(f,' '.join(w[0] for w in out[f]));print(out[f])
json.dump(out,open(sys.argv[1]+'.words.json','w'))
