import soundfile as sf,numpy as np
sr=24000
v,_=sf.read('/home/claude/saw/vo.wav')
def trim(f):
    a,s=sf.read(f);nz=np.where(np.abs(a)>.01)[0];return a[nz[0]:nz[-1]+600]
y0=trim('y_0p.wav');y1=trim('y_1p.wav')
# same voice chain as vo.wav
A=3.9;o1=68/30;c1=12.2;B=13.3;c2=17.0
T=A+(c1-o1)+B+(49.7-c2);n=int(T*sr)+10;out=np.zeros(n)
def put(x,at):i=int(round(at*sr));out[i:i+len(x)]+=x[:n-i]
put(y0,0);put(v[int(o1*sr):int(c1*sr)],A);put(y1,A+(c1-o1));put(v[int(c2*sr):],A+(c1-o1)+B)
sf.write('ytvo.wav',out,sr);print('total',round(T,3),'B at',round(A+c1-o1,4),'rest at',round(A+c1-o1+B,4))
