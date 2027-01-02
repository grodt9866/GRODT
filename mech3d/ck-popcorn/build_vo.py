import soundfile as sf,numpy as np,json
sr=24000
vo,_=sf.read('vo.wav');fa,_=sf.read('raw3/fa.wav');fb,_=sf.read('raw3/fb.wav')
def S(a,t0,t1):
    x=a[int(t0*sr):int(t1*sr)].copy();f=int(.01*sr);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);return x
def tr(a):
    nz=np.where(np.abs(a)>.01)[0];return a[max(0,nz[0]-int(.02*sr)):nz[-1]+int(.08*sr)]
fa=tr(fa);fb=tr(fb)
fa2=np.concatenate([S(fa,0,2.5),S(fa,2.84,len(fa)/sr)])
G=lambda d:np.zeros(int(d*sr))
parts=[S(vo,0,2.55),G(.28),fa2,G(.3),S(vo,6.16,7.72),G(.38),S(vo,8.14,9.0),G(.4),S(vo,9.44,10.56),G(.42),S(vo,11.14,18.52),G(.38),fb,G(.34),S(vo,21.46,27.0),G(.38),S(vo,27.40,34.05)]
v=np.concatenate(parts+[G(.5)]);sf.write('vo2.wav',v,sr);print('dur',len(v)/sr)
