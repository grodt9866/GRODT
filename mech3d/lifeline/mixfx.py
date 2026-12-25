import numpy as np,soundfile as sf
m,sr=sf.read('base.wav');n=len(m);t=np.arange(n)/sr
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
w=np.zeros(n);w=np.where(t<2.32,1.0,w);w=np.where((t>=15.3)&(t<20.05),np.clip((t-15.3)/4.2,0,1)**1.6*.75,w);w=np.where((t>=31.75)&(t<32.15),.55,w);w=np.where((t>=32.8),.12+.88*ss((t-34.3)/1.3),w)
k=int(.02*sr);w=np.convolve(w,np.ones(k)/k,'same')
ph=2*np.pi*np.cumsum(45+130*w)/sr;wh=(np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph+.4)+.12*np.sin(7*ph))*.07*w
tick=np.maximum(0,np.sin(2*np.pi*np.cumsum(4+22*w)/sr))**24*np.sin(2*np.pi*1500*t)*.05*np.sqrt(w);s=wh+tick
def clang(at,g,sl=1):
    d=np.arange(int(1.3*sr))/sr;x=sum(a*np.sin(2*np.pi*f*sl*d)*np.exp(-d*k) for f,a,k in[(410,.7,7),(987,.55,9),(1730,.4,12),(2630,.28,16),(3910,.16,24)])+np.sin(2*np.pi*np.cumsum(50+90*np.exp(-d*25))/sr)*np.exp(-d*9)
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
clang(2.32,.33);clang(20.05,.30,.8);clang(32.15,.26,1.08)
q=(t>25.4)&(t<28.6);s+=q*np.sin(2*np.pi*(150-14*(t-25.4))*t+1.5*np.sin(2*np.pi*31*t))*.03*np.sin(np.pi*np.clip((t-25.4)/3.2,0,1))
o=m+s[:,None];f=int(.03*sr);o[-f:]*=np.linspace(1,0,f)[:,None];sf.write('mix.wav',o/max(1,np.abs(o).max()/.95),sr)
