import numpy as np,soundfile as sf
sr=24000
def trim(f,lead=True):
    a,_=sf.read(f);idx=np.where(np.abs(a)>.012)[0];s=idx[0] if lead else max(0,idx[0]-int(.02*sr));return a[s:min(len(a),idx[-1]+int(.12*sr))]
v,_=sf.read('vo.wav');o=trim('raw/yt_0.wav');e=trim('raw/yt_4.wav',False)
# main: cut at 5.5 s (between clip0 and clip1), keep main up to clip4 start 26.92
Lo=7.6
mid=v[int(5.5*sr):int(26.92*sr)]
y=np.concatenate([o,np.zeros(int(7.6*sr)-len(o)),mid,e]);sf.write('ytvo.wav',y,sr)
print('Lo',round(Lo,3),'shift',round(Lo-5.5,3),'end clip start',round(Lo+(26.92-5.5),3),'total',round(len(y)/sr,3))
