import numpy as np,soundfile as sf,json
sr=24000;GAP=[0.45,0.4,0.4,0.4]  # between clips
out=[];t=0;marks=[]
for i in range(5):
    a,_=sf.read(f'raw/raw_{i}.wav');e=np.abs(a)>0.012
    idx=np.where(e)[0];s=max(0,idx[0]-int(.02*sr)) if i else idx[0];en=min(len(a),idx[-1]+int(.12*sr))
    a=a[s:en];marks.append([round(t,3),round(t+len(a)/sr,3)]);out.append(a);t+=len(a)/sr
    if i<4:out.append(np.zeros(int(GAP[i]*sr)));t+=GAP[i]
v=np.concatenate(out);sf.write('vo.wav',v,sr);json.dump(marks,open('marks.json','w'));print(marks,len(v)/sr)
