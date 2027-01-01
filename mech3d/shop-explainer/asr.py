import sys,json,wave,numpy as np
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
m=WhisperModel('small.en',compute_type='int8')
for f in sys.argv[1:]:
    w=wave.open(f);sr=w.getframerate();a=np.frombuffer(w.readframes(10**9),dtype=np.int16).astype('float32')/32768
    a=resample_poly(a,2,3) if sr==24000 else a
    W=[(round(x.start,2),round(x.end,2),x.word.strip()) for s in m.transcribe(a.astype('float32'),word_timestamps=True)[0] for x in s.words]
    json.dump(W,open(f+'.json','w'));print(f,len(a)/16000,' '.join(f'{x[2]}@{x[0]}-{x[1]}' for x in W))
import parselmouth
for f in sys.argv[1:]:
    p=parselmouth.Sound(f).to_pitch(pitch_floor=70,pitch_ceiling=400).selected_array['frequency'];print(f,np.median(p[p>0]))
