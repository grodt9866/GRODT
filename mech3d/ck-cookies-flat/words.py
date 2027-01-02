from faster_whisper import WhisperModel
import json,sys
m=WhisperModel('small.en',device='cpu',compute_type='int8')
import soundfile as sf,numpy as np,scipy.signal as sg
a,r=sf.read(sys.argv[1]);a=a if a.ndim==1 else a.mean(1);a=sg.resample_poly(a,16000,r).astype(np.float32)
seg,_=m.transcribe(a,word_timestamps=True,language='en',initial_prompt='Three-fifty. Parchment.')
W=[[w.word.strip(),round(w.start,2),round(w.end,2)] for s in seg for w in s.words]
json.dump(W,open(sys.argv[2],'w'));print(' '.join(w[0] for w in W));print(len(W),'words')
