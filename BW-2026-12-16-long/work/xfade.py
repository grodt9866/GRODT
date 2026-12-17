import numpy as np,soundfile as sf
M=[sf.read(f'mix{k}.wav',dtype='float32')[0] for k in range(3)];SR=48000;n=len(M[0])
seg=[(0, 0), (41.61, 1), (142.78, 2), (263.33, 0), (357.97, 1), (435.41, 2), (493.87, 1), (551.43, 0)]
w=np.zeros((3,n));X=int(0.6*SR)
for i,(t,k) in enumerate(seg):
    a=int(t*SR); b=int(seg[i+1][0]*SR) if i+1<len(seg) else n
    w[k,a:b]=1
def ma(x):
    c=np.cumsum(np.r_[np.zeros(X//2+1),x,np.repeat(x[-1],X//2)]);r=(c[X:]-c[:-X])/X;return r[:n]
for k in range(3): w[k]=ma(w[k])
out=sum(M[k]*w[k][:,None].astype(np.float32) for k in range(3))
sf.write('mix_raw.wav',out,SR);print('ok',n/SR)
