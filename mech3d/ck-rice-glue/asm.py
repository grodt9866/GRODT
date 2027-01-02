import numpy as np,soundfile as sf,json
sr=24000;gaps=[0.55,0.7,0.75];out=[];starts=[]
for i in range(4):
    x,_=sf.read(f'raw/raw_{i}.wav');e=np.abs(x)>.012;a=np.argmax(e);b=len(x)-np.argmax(e[::-1])
    x=x[max(0,a-(0 if i==0 else int(.03*sr))):min(len(x),b+int(.12*sr))]
    if i==3:
        a0=int(1.5*sr);seg=np.abs(x[a0:int(2.05*sr)]);k=a0+int(np.argmin(np.convolve(seg,np.ones(480),'valid')))+240
        x=np.concatenate([x[:k],np.zeros(int(1.3*sr)),x[k:]]);print('ins at',k/sr)
    starts.append(sum(len(o) for o in out)/sr);out.append(x)
    if i<3: out.append(np.zeros(int(gaps[i]*sr)))
v=np.concatenate(out);sf.write('vo.wav',v,sr);print('dur',len(v)/sr,'starts',starts)
