import sys,json
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8')
out=[]
for f in sys.argv[2:]:
    import soundfile as sf,numpy as np,scipy.signal as sg;x,sr=sf.read(f);x=sg.resample_poly(x,2,3).astype(np.float32) if sr==24000 else x.astype(np.float32);segs,_=m.transcribe(x,word_timestamps=True)
    ws=[(w.word.strip(),round(w.start,2),round(w.end,2)) for s in segs for w in s.words]
    print(f,' '.join(w[0] for w in ws));out.append(ws)
json.dump(out,open(sys.argv[1],'w'))
