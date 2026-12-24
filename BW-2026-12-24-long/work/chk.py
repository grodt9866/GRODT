import json,re,difflib,sys
from faster_whisper import WhisperModel
m=WhisperModel('base.en',device='cpu',compute_type='int8')
import soundfile as sf,numpy as np
def ld(i):
    a,r=sf.read(f"raw_{i}.wav",dtype="float32")
    a=a if a.ndim==1 else a.mean(1)
    return np.interp(np.arange(0,len(a),r/16000),np.arange(len(a)),a).astype("float32")
L=[json.loads(x) for x in open('lines.jsonl')]
n=lambda x:re.sub(r'[^a-z ]','',x.lower())
bad=[]
for l in L:
    if len(sys.argv)>1 and str(l['i']) not in sys.argv[1:]: continue
    h=' '.join(s.text for s in m.transcribe(ld(l["i"]),beam_size=1)[0])
    r=difflib.SequenceMatcher(None,n(l['text']),n(h)).ratio()
    if r<0.75: bad.append(l['i']); print('BAD',l['i'],round(r,2),'|',l['text'][:50],'|',h[:60])
print('bad',bad)
