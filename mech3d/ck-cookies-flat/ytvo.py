# YouTube cut voice (run 53279768101): yt_0 opening, main vo 5.5-8.3 and 10.24-26.92 (drops "It should dent, not smear."), yt_4 ending. 34.17 s.
import numpy as np,soundfile as sf
sr=24000
def trim(f,lead=True):
    a,_=sf.read(f);idx=np.where(np.abs(a)>.012)[0];s=idx[0] if lead else max(0,idx[0]-int(.02*sr));return a[s:min(len(a),idx[-1]+int(.12*sr))]
v,_=sf.read('vo.wav');o=trim('raw/yt_0.wav');e=trim('raw/yt_4.wav',False)
y=np.concatenate([o,v[int(5.5*sr):int(8.3*sr)],v[int(10.24*sr):int(26.92*sr)],e]);sf.write('ytvo.wav',y,sr)
