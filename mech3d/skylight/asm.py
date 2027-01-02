import numpy as np,soundfile as sf,sys
sr=24000;gaps=[0.6,0.55,0.6];out=[]
for i in range(4):
    a,_=sf.read(f'raw/c{i}.wav');e=np.abs(a)>0.01;idx=np.where(e)[0];a=a[max(0,idx[0]-(0 if i==0 else 240)):idx[-1]+2400]
    out.append(a)
    if i<3: out.append(np.zeros(int(gaps[i]*sr)))
v=np.concatenate(out);sf.write('vraw.wav',v,sr);print('dur',len(v)/sr)
